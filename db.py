"""ChaosLab kalıcılık katmanı: SQLite + SQLAlchemy, büyük JSON'lar diskte (gzip)."""
from __future__ import annotations

import gzip
import json
import os
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import (
    Boolean, DateTime, Float, ForeignKey, Integer, String, Text, create_engine, event, select,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("CHAOSLAB_DATA") or (BASE_DIR / "data")).resolve()
WORKS_DIR = DATA_DIR / "works"
JOBS_DIR = DATA_DIR / "jobs"
for _d in (DATA_DIR, WORKS_DIR, JOBS_DIR):
    _d.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    f"sqlite:///{(DATA_DIR / 'chaoslab.db').as_posix()}",
    connect_args={"check_same_thread": False, "timeout": 30},
    pool_pre_ping=True,
)


@event.listens_for(engine, "connect")
def _sqlite_pragmas(dbapi_conn, _rec) -> None:  # noqa: ANN001
    cur = dbapi_conn.cursor()
    cur.execute("PRAGMA journal_mode=WAL")
    cur.execute("PRAGMA synchronous=NORMAL")
    cur.execute("PRAGMA foreign_keys=ON")
    cur.close()


SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


def now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def iso(dt: datetime | None) -> str | None:
    return dt.replace(tzinfo=timezone.utc).isoformat() if dt else None


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(32))
    username_lc: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    email: Mapped[str | None] = mapped_column(String(254), nullable=True)
    display_name: Mapped[str | None] = mapped_column(String(64), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    last_login: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class AuthSession(Base):
    __tablename__ = "sessions"
    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    user_agent: Mapped[str | None] = mapped_column(String(255), nullable=True)


class Work(Base):
    __tablename__ = "works"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    kind: Mapped[str] = mapped_column(String(16))  # ode | map | data
    summary: Mapped[str | None] = mapped_column(String(500), nullable=True)
    size: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class Job(Base):
    __tablename__ = "jobs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(32))  # tasks.TASKS anahtarı
    title: Mapped[str] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(16), default="queued", index=True)  # queued|running|done|error|cancelled
    progress: Mapped[float] = mapped_column(Float, default=0.0)
    stage: Mapped[str | None] = mapped_column(String(64), nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    work_id: Mapped[int | None] = mapped_column(ForeignKey("works.id", ondelete="SET NULL"), nullable=True)
    slot: Mapped[str | None] = mapped_column(String(16), nullable=True)
    merged: Mapped[bool] = mapped_column(Boolean, default=False)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    started_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    elapsed: Mapped[float | None] = mapped_column(Float, nullable=True)


class Share(Base):
    """Salt okunur paylaşım bağlantısı: /?share=<token>."""
    __tablename__ = "shares"
    token: Mapped[str] = mapped_column(String(48), primary_key=True)
    work_id: Mapped[int] = mapped_column(ForeignKey("works.id", ondelete="CASCADE"), index=True, unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)


def init_db() -> None:
    Base.metadata.create_all(engine)


# --------------------------------------------------------------------------- dosyalar
_file_lock = threading.Lock()


def write_gz(path: Path, obj: Any) -> int:
    tmp = path.with_suffix(f"{path.suffix}.{os.getpid()}.{threading.get_ident()}.tmp")
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")
    with gzip.open(tmp, "wb", compresslevel=5) as fh:
        fh.write(raw)
    os.replace(tmp, path)
    return path.stat().st_size


def read_gz(path: Path) -> Any:
    with gzip.open(path, "rb") as fh:
        return json.loads(fh.read().decode("utf-8"))


def work_path(work_id: int) -> Path:
    return WORKS_DIR / f"{int(work_id)}.json.gz"


def job_in_path(job_id: str) -> Path:
    return JOBS_DIR / f"{job_id}.in.json.gz"


def job_out_path(job_id: str) -> Path:
    return JOBS_DIR / f"{job_id}.out.json.gz"


def merge_into_work(s: Session, work_id: int, slot: str, result: Any, state: Any | None = None) -> bool:
    """İş sonucunu ilgili çalışmanın `results[slot]` alanına yazar."""
    w = s.get(Work, work_id)
    if w is None:
        return False
    with _file_lock:
        p = work_path(work_id)
        data = read_gz(p) if p.exists() else {"state": None, "results": {}}
        data.setdefault("results", {})[slot] = result
        if state is not None and not data.get("state"):
            data["state"] = state
        w.size = write_gz(p, data)
    w.updated_at = now()
    return True


def save_work_data(work_id: int, data: Any) -> int:
    with _file_lock:
        return write_gz(work_path(work_id), data)


def load_work_data(work_id: int) -> Any:
    p = work_path(work_id)
    if not p.exists():
        return {"state": None, "results": {}}
    with _file_lock:
        return read_gz(p)


__all__ = [
    "AuthSession", "Base", "DATA_DIR", "Job", "JOBS_DIR", "SessionLocal", "User", "Work", "WORKS_DIR", "engine",
    "init_db", "iso", "job_in_path", "job_out_path", "load_work_data", "merge_into_work", "now", "read_gz",
    "save_work_data", "select", "work_path", "write_gz",
]
