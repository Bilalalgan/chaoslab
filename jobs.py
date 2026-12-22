"""Arka plan iş yöneticisi: kuyruk (SQLite), eşzamanlı süreç sınırı, iptal, sunucu yeniden başlarken devam."""
from __future__ import annotations

import logging
import multiprocessing as mp
import os
import threading

import db
from jobs_worker import run_job

log = logging.getLogger("chaoslab.jobs")
_CTX = mp.get_context("spawn")
MAX_WORKERS = max(1, int(os.environ.get("CHAOSLAB_WORKERS") or max(1, (os.cpu_count() or 2) // 2)))
MAX_ACTIVE_PER_USER = int(os.environ.get("CHAOSLAB_MAX_JOBS_PER_USER") or 6)
MAX_ATTEMPTS = 3


class JobManager:
    def __init__(self, workers: int = MAX_WORKERS) -> None:
        self.workers = workers
        self.procs: dict[str, mp.process.BaseProcess] = {}
        self._lock = threading.Lock()
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None

    # ------------------------------------------------------------------ yaşam döngüsü
    def start(self) -> None:
        with db.SessionLocal() as s:
            # Sunucu kapanırken yarım kalan işler kuyruğa geri alınır (baştan çalışır).
            n = s.query(db.Job).filter(db.Job.status == "running").update(
                {"status": "queued", "progress": 0.0, "stage": "restart", "started_at": None})
            s.commit()
            if n:
                log.info("%d yarım iş yeniden kuyruğa alındı", n)
        self._thread = threading.Thread(target=self._loop, name="chaoslab-jobs", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        with self._lock:
            ids = list(self.procs)
            for jid, p in self.procs.items():
                if p.is_alive():
                    p.terminate()
            for p in self.procs.values():
                p.join(timeout=5)
            self.procs.clear()
        if ids:
            with db.SessionLocal() as s:
                s.query(db.Job).filter(db.Job.id.in_(ids), db.Job.status == "running").update(
                    {"status": "queued", "progress": 0.0, "stage": "restart", "started_at": None},
                    synchronize_session=False)
                s.commit()

    # ------------------------------------------------------------------ işlemler
    def cancel(self, job_id: str) -> None:
        with self._lock:
            p = self.procs.pop(job_id, None)
        if p is not None and p.is_alive():
            p.terminate()
            p.join(timeout=5)
        with db.SessionLocal() as s:
            s.query(db.Job).filter(db.Job.id == job_id, db.Job.status.in_(["queued", "running"])).update(
                {"status": "cancelled", "finished_at": db.now()}, synchronize_session=False)
            s.commit()

    def running_count(self) -> int:
        with self._lock:
            return len(self.procs)

    # ------------------------------------------------------------------ döngü
    def _loop(self) -> None:
        while not self._stop.is_set():
            try:
                self._reap()
                self._merge_done()
                self._spawn()
            except Exception:  # noqa: BLE001
                log.exception("iş döngüsü hatası")
            self._stop.wait(1.0)

    def _reap(self) -> None:
        with self._lock:
            dead = [(jid, p) for jid, p in self.procs.items() if not p.is_alive()]
            for jid, _ in dead:
                self.procs.pop(jid, None)
        for jid, p in dead:
            p.join(timeout=1)
            with db.SessionLocal() as s:
                job = s.get(db.Job, jid)
                if job is not None and job.status == "running":  # süreç sonuç yazmadan öldü
                    job.status = "error"
                    job.error = f"İşlem beklenmedik şekilde sonlandı (çıkış kodu {p.exitcode}). Bellek yetersiz olabilir."
                    job.finished_at = db.now()
                    s.commit()

    def _merge_done(self) -> None:
        with db.SessionLocal() as s:
            jobs = s.query(db.Job).filter(db.Job.status == "done", db.Job.merged.is_(False)).limit(20).all()
            for job in jobs:
                job.merged = True
                if job.work_id and job.slot:
                    try:
                        out = db.read_gz(db.job_out_path(job.id))
                        inp = db.read_gz(db.job_in_path(job.id))
                        db.merge_into_work(s, job.work_id, job.slot, out, inp.get("state"))
                    except Exception:  # noqa: BLE001
                        log.exception("iş sonucu çalışmaya eklenemedi: %s", job.id)
                s.commit()

    def _spawn(self) -> None:
        free = self.workers - self.running_count()
        if free <= 0:
            return
        with db.SessionLocal() as s:
            queued = (s.query(db.Job).filter(db.Job.status == "queued").order_by(db.Job.created_at).limit(free).all())
            for job in queued:
                if job.attempts >= MAX_ATTEMPTS:
                    job.status, job.error, job.finished_at = "error", "İş çok kez yeniden başlatıldı.", db.now()
                    s.commit()
                    continue
                job.status, job.started_at, job.progress = "running", db.now(), 0.0
                job.attempts += 1
                s.commit()
                p = _CTX.Process(target=run_job, args=(job.id, str(db.DATA_DIR), job.attempts), name=f"job-{job.id}", daemon=True)
                p.start()
                with self._lock:
                    self.procs[job.id] = p


manager = JobManager()
