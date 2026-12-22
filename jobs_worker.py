"""Arka plan işi alt süreci: tek bir işi çalıştırır, ilerlemeyi ve sonucu kaydeder.

Ayrı süreç (multiprocessing, spawn) → sunucu bloklanmaz, iş iptal edilebilir (terminate), tarayıcı
kapansa da devam eder.
"""
from __future__ import annotations

import os
import time
import traceback


def _watch_parent() -> None:
    """Sunucu süreci ölürse (ör. zorla kapatma) bu iş süreci de sonlanır; yetim süreç kalmaz."""
    import multiprocessing as mp
    import threading

    parent = mp.parent_process()
    if parent is None:
        return

    def loop() -> None:
        while True:
            time.sleep(2.0)
            if not parent.is_alive():
                os._exit(3)

    threading.Thread(target=loop, daemon=True).start()


def run_job(job_id: str, data_dir: str, attempt: int = 0) -> None:
    os.environ["CHAOSLAB_DATA"] = data_dir
    _watch_parent()
    import db
    import progress
    import tasks
    from chaos_engine import ChaosError

    s = db.SessionLocal()
    job = s.get(db.Job, job_id)
    if job is None:
        return
    inp = db.read_gz(db.job_in_path(job_id))
    last = [0.0, -1.0, None]

    def cb(frac: float, msg: str | None) -> None:
        t = time.monotonic()
        new_msg = msg is not None and msg != last[2]
        if not new_msg:
            if t - last[0] < 1.0 and frac < 1.0:
                return
            if abs(frac - last[1]) < 1e-4:
                return
        last[0], last[1] = t, frac
        if new_msg:
            last[2] = msg
        try:
            s.query(db.Job).filter(db.Job.id == job_id, db.Job.status == "running", db.Job.attempts == attempt).update(
                {"progress": round(min(0.999, frac), 4), **({"stage": msg[:64]} if msg else {})})
            s.commit()
        except Exception:  # noqa: BLE001
            s.rollback()

    progress.set_callback(cb)
    t0 = time.perf_counter()
    status, err, out = "done", None, None
    try:
        out = tasks.run_task(job.kind, inp["params"])
        out["elapsed"] = round(time.perf_counter() - t0, 3)
        if s.query(db.Job.attempts).filter(db.Job.id == job_id).scalar() != attempt:
            return  # bu çalıştırma geçersiz (iş yeniden başlatıldı)
        db.write_gz(db.job_out_path(job_id), out)
    except ChaosError as exc:
        status, err = "error", str(exc)
    except MemoryError:
        status, err = "error", "Bellek yetersiz: çözünürlüğü / süreyi küçültün."
    except Exception as exc:  # noqa: BLE001
        status, err = "error", f"Beklenmeyen hata: {type(exc).__name__}: {exc}\n{traceback.format_exc(limit=4)}"
    progress.set_callback(None)
    s.query(db.Job).filter(db.Job.id == job_id, db.Job.status == "running", db.Job.attempts == attempt).update({
        "status": status, "error": err, "progress": 1.0 if status == "done" else last[1] if last[1] >= 0 else 0.0,
        "finished_at": db.now(), "elapsed": round(time.perf_counter() - t0, 3),
    })
    s.commit()
    s.close()
