"""
ChaosLab - FastAPI sunucusu
Çalıştırma:  uvicorn main:app   (veya)   python main.py
Veri: ./data (CHAOSLAB_DATA ile değiştirilebilir) — chaoslab.db + works/ + jobs/
"""
from __future__ import annotations

import os
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ValidationError

import auth
import db
import tasks
from chaos_engine import PRESETS, ChaosError
from data_engine import inspect_table, load_table, sample_csv, sample_list
from data_prep import prepare, suggest_options, to_csv
from jobs import MAX_ACTIVE_PER_USER, manager
from map_engine import MAP_PRESETS
from tasks import (  # noqa: F401  (geriye dönük içe aktarım)
    AnalyzeRequest, BasinRequest, BifurcationRequest, CompareRequest, DataFileRequest, DataIdentifyRequest, DataPrepareRequest,
    MapAnalyzeRequest, MapBifurcationRequest, MapWindowRequest, PoincareRequest, WindowRequest,
)

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


@asynccontextmanager
async def lifespan(_app: FastAPI):  # noqa: ANN201
    db.init_db()
    manager.start()
    try:
        yield
    finally:
        manager.stop()


app = FastAPI(
    title="ChaosLab – Kaotik Sistem Analiz Laboratuvarı",
    version="2.0.0",
    description="N boyutlu (1–10) sürekli ve ayrık zamanlı doğrusal olmayan sistemlerin sembolik ve sayısal analizi.",
    lifespan=lifespan,
)
app.add_middleware(GZipMiddleware, minimum_size=2048)


@app.middleware("http")
async def same_origin_guard(request: Request, call_next):  # noqa: ANN001, ANN201
    """Durum değiştiren API isteklerinde Origin başka siteyse reddet (CSRF; çerez SameSite=Lax ile birlikte)."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.url.path.startswith("/api/"):
        origin = request.headers.get("origin")
        if origin and origin != "null":
            host = request.headers.get("host", "")
            if urlparse(origin).netloc != host:
                return JSONResponse({"detail": "Geçersiz kaynak (Origin)."}, status_code=403)
    return await call_next(request)


def _run(fn, *args, **kwargs) -> dict:
    t0 = time.perf_counter()
    try:
        result = fn(*args, **kwargs)
    except ChaosError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Beklenmeyen hata: {type(exc).__name__}: {exc}") from exc
    result["elapsed"] = round(time.perf_counter() - t0, 3)
    return result


def _task(kind: str, req: BaseModel) -> dict:
    return _run(tasks.TASKS[kind][1], req)


# =========================================================================== analiz uçları (doğrudan)
@app.get("/api/presets")
def get_presets() -> dict:
    return PRESETS


@app.post("/api/analyze")
def analyze(req: AnalyzeRequest) -> dict:
    return _task("ode.analyze", req)


@app.post("/api/bifurcation")
def bifurcation(req: BifurcationRequest) -> dict:
    return _task("ode.bifurcation", req)


@app.post("/api/poincare")
def poincare(req: PoincareRequest) -> dict:
    return _task("ode.poincare", req)


@app.post("/api/basin")
def basin(req: BasinRequest) -> dict:
    return _task("ode.basin", req)


@app.post("/api/compare")
def compare(req: CompareRequest) -> dict:
    return _task("ode.compare", req)


@app.post("/api/window")
def window(req: WindowRequest) -> dict:
    return _task("ode.window", req)


@app.post("/api/butterfly")
def butterfly_ep(req: tasks.ButterflyWindowRequest) -> dict:
    return _task("ode.butterfly", req)


@app.post("/api/lyapunov/extend")
def lyap_extend_ep(req: tasks.LyapExtendRequest) -> dict:
    return _task("ode.lyapunov", req)


@app.post("/api/map/butterfly")
def map_butterfly_ep(req: tasks.MapButterflyWindowRequest) -> dict:
    return _task("map.butterfly", req)


@app.post("/api/map/lyapunov/extend")
def map_lyap_extend_ep(req: tasks.MapLyapExtendRequest) -> dict:
    return _task("map.lyapunov", req)


@app.get("/api/map/presets")
def get_map_presets() -> dict:
    return MAP_PRESETS


@app.post("/api/map/analyze")
def map_analyze(req: MapAnalyzeRequest) -> dict:
    return _task("map.analyze", req)


@app.post("/api/map/bifurcation")
def map_bif(req: MapBifurcationRequest) -> dict:
    return _task("map.bifurcation", req)


@app.post("/api/map/basin")
def map_basin_ep(req: BasinRequest) -> dict:
    return _task("map.basin", req)


@app.post("/api/map/compare")
def map_compare_ep(req: CompareRequest) -> dict:
    return _task("map.compare", req)


@app.post("/api/map/window")
def map_window_ep(req: MapWindowRequest) -> dict:
    return _task("map.window", req)


@app.post("/api/data/inspect")
def data_inspect(req: DataFileRequest) -> dict:
    return _run(lambda: inspect_table(load_table(req.filename, req.content, req.sheet)))


@app.post("/api/data/prepare")
def data_prepare(req: DataPrepareRequest) -> dict:
    def go() -> dict:
        tab = load_table(req.filename, req.content, req.sheet)
        new, report = prepare(tab, req.time_col, list(req.cols), req.prep.model_dump())
        return {"csv": to_csv(new), "report": report, "n_rows": int(len(new["data"]))}
    return _run(go)


@app.post("/api/data/suggest")
def data_suggest(req: DataPrepareRequest) -> dict:
    def go() -> dict:
        tab = load_table(req.filename, req.content, req.sheet)
        return suggest_options(tab, req.time_col, list(req.cols))
    return _run(go)


@app.post("/api/data/identify")
def data_identify(req: DataIdentifyRequest) -> dict:
    return _task("data.identify", req)


@app.get("/api/data/samples")
def data_samples() -> list:
    return sample_list()


@app.post("/api/lyapmap")
def lyapmap_ep(req: tasks.LyapMapRequest) -> dict:
    return _task("ode.lyapmap", req)


@app.post("/api/map/lyapmap")
def map_lyapmap_ep(req: tasks.LyapMapRequest) -> dict:
    return _task("map.lyapmap", req)


@app.post("/api/special")
def special_ep(req: tasks.SpecialRequest) -> dict:
    return _task("ode.special", req)


@app.get("/api/special/presets")
def special_presets() -> dict:
    from extra_engine import SPECIAL_PRESETS
    return SPECIAL_PRESETS


@app.post("/api/data/nonlinear")
def data_nonlinear_ep(req: tasks.DataNonlinearRequest) -> dict:
    return _task("data.nonlinear", req)


@app.get("/api/data/sample")
def data_sample(system: str = "lorenz", noise: float = 0.0, t_max: float | None = None, dt: float | None = None) -> Response:
    if not (noise >= 0 and (t_max is None or t_max > 0) and (dt is None or dt > 0)
            and (t_max is None or dt is None or t_max / dt <= 20_000_000)):
        raise HTTPException(status_code=400, detail="Geçersiz örnek veri ayarları.")
    try:
        text = sample_csv(system, noise, t_max, dt)
    except ChaosError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    fname = f"{system}_noise{noise:g}.csv"
    return Response(text, media_type="text/csv", headers={"Content-Disposition": f'attachment; filename="{fname}"'})


# =========================================================================== hesap
class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=32)
    password: str = Field(..., min_length=1, max_length=256)
    email: str | None = Field(None, max_length=254)
    display_name: str | None = Field(None, max_length=64)


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=254)
    password: str = Field(..., min_length=1, max_length=256)


class PasswordChangeRequest(BaseModel):
    old_password: str = Field(..., max_length=256)
    new_password: str = Field(..., max_length=256)


class ProfileRequest(BaseModel):
    email: str | None = Field(None, max_length=254)
    display_name: str | None = Field(None, max_length=64)


def _check_email(email: str | None) -> str | None:
    email = (email or "").strip() or None
    if email and not auth.EMAIL_RE.match(email):
        raise HTTPException(400, "E-posta adresi geçersiz.")
    return email


@app.post("/api/auth/register")
def register(req: RegisterRequest, request: Request, response: Response, s=Depends(auth.get_db)) -> dict:
    name = req.username.strip()
    if not auth.USERNAME_RE.match(name):
        raise HTTPException(400, "Kullanıcı adı 3–32 karakter olmalı (harf, rakam, _ . -).")
    auth.validate_password(req.password)
    email = _check_email(req.email)
    if s.query(db.User).filter(db.User.username_lc == name.lower()).first():
        raise HTTPException(409, "Bu kullanıcı adı alınmış.")
    if email and s.query(db.User).filter(db.User.email == email).first():
        raise HTTPException(409, "Bu e-posta ile kayıtlı bir hesap var.")
    u = db.User(username=name, username_lc=name.lower(), email=email,
                display_name=(req.display_name or "").strip() or None, password_hash=auth.hash_password(req.password))
    s.add(u)
    s.commit()
    auth.create_session(s, u, request, response)
    return {"user": auth.user_json(u)}


@app.post("/api/auth/login")
def login(req: LoginRequest, request: Request, response: Response, s=Depends(auth.get_db)) -> dict:
    key = req.username.strip()
    auth.check_rate(request, key)
    q = s.query(db.User)
    u = (q.filter(db.User.email == key).first() if "@" in key else q.filter(db.User.username_lc == key.lower()).first())
    ok = auth.verify_password(req.password, u.password_hash if u else auth._DUMMY_HASH)
    if not u or not ok or not u.is_active:
        auth.note_fail(request, key)
        raise HTTPException(401, "Kullanıcı adı veya parola hatalı.")
    auth.clear_fail(request, key)
    auth.create_session(s, u, request, response)
    return {"user": auth.user_json(u)}


@app.post("/api/auth/logout")
def logout(request: Request, response: Response, s=Depends(auth.get_db)) -> dict:
    auth.destroy_session(s, request, response)
    return {"ok": True}


@app.get("/api/auth/me")
def me(user=Depends(auth.current_user)) -> dict:
    return {"user": auth.user_json(user) if user else None}


@app.put("/api/auth/profile")
def profile(req: ProfileRequest, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    u = s.get(db.User, user.id)
    email = _check_email(req.email)
    if email and email != u.email and s.query(db.User).filter(db.User.email == email).first():
        raise HTTPException(409, "Bu e-posta ile kayıtlı bir hesap var.")
    u.email = email
    u.display_name = (req.display_name or "").strip() or None
    s.commit()
    return {"user": auth.user_json(u)}


@app.post("/api/auth/password")
def change_password(req: PasswordChangeRequest, request: Request, response: Response,
                    user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    u = s.get(db.User, user.id)
    if not auth.verify_password(req.old_password, u.password_hash):
        raise HTTPException(400, "Mevcut parola hatalı.")
    auth.validate_password(req.new_password)
    u.password_hash = auth.hash_password(req.new_password)
    s.query(db.AuthSession).filter(db.AuthSession.user_id == u.id).delete()  # diğer oturumları kapat
    s.commit()
    auth.create_session(s, u, request, response)
    return {"ok": True}


# =========================================================================== çalışmalar
KINDS = ("ode", "map", "data")


class WorkCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    kind: str = Field(..., pattern="^(ode|map|data)$")
    summary: str | None = Field(None, max_length=500)
    data: dict[str, Any] = Field(default_factory=dict)


class WorkUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    summary: str | None = Field(None, max_length=500)
    data: dict[str, Any] | None = None


def _work_json(w: db.Work, active_jobs: int = 0) -> dict:
    return {"id": w.id, "title": w.title, "kind": w.kind, "summary": w.summary, "size": w.size,
            "created_at": db.iso(w.created_at), "updated_at": db.iso(w.updated_at), "active_jobs": active_jobs}


def _own_work(s, user, work_id: int) -> db.Work:  # noqa: ANN001
    w = s.get(db.Work, work_id)
    if w is None or w.user_id != user.id:
        raise HTTPException(404, "Çalışma bulunamadı.")
    return w


@app.get("/api/works")
def list_works(user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    ws = s.query(db.Work).filter(db.Work.user_id == user.id).order_by(db.Work.updated_at.desc()).all()
    active: dict[int, int] = {}
    for (wid,) in s.query(db.Job.work_id).filter(db.Job.user_id == user.id, db.Job.status.in_(["queued", "running"])):
        if wid:
            active[wid] = active.get(wid, 0) + 1
    shared = {wid for (wid,) in s.query(db.Share.work_id).filter(db.Share.user_id == user.id)}
    out = []
    for w in ws:
        j = _work_json(w, active.get(w.id, 0))
        j["shared"] = w.id in shared
        out.append(j)
    return {"works": out}


@app.post("/api/works")
def create_work(req: WorkCreate, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    w = db.Work(user_id=user.id, title=req.title.strip(), kind=req.kind, summary=req.summary)
    s.add(w)
    s.commit()
    try:
        w.size = db.save_work_data(w.id, {"state": req.data.get("state"), "results": req.data.get("results") or {}})
    except ValueError as exc:
        s.delete(w)
        s.commit()
        raise HTTPException(400, f"Kaydedilemedi: {exc}") from exc
    s.commit()
    return {"work": _work_json(w)}


@app.get("/api/works/{work_id}")
def get_work(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    w = _own_work(s, user, work_id)
    return {"work": _work_json(w), "data": db.load_work_data(w.id)}


@app.put("/api/works/{work_id}")
def update_work(work_id: int, req: WorkUpdate, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    w = _own_work(s, user, work_id)
    if req.title is not None:
        w.title = req.title.strip()
    if req.summary is not None:
        w.summary = req.summary
    if req.data is not None:
        old = db.load_work_data(w.id)
        results = dict(old.get("results") or {})
        results.update(req.data.get("results") or {})
        for k in req.data.get("drop") or []:
            results.pop(k, None)
        try:
            w.size = db.save_work_data(w.id, {"state": req.data.get("state", old.get("state")), "results": results})
        except ValueError as exc:
            raise HTTPException(400, f"Kaydedilemedi: {exc}") from exc
    w.updated_at = db.now()
    s.commit()
    return {"work": _work_json(w)}


@app.delete("/api/works/{work_id}")
def delete_work(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    w = _own_work(s, user, work_id)
    for j in s.query(db.Job).filter(db.Job.work_id == w.id, db.Job.status.in_(["queued", "running"])).all():
        manager.cancel(j.id)
    s.query(db.Job).filter(db.Job.work_id == w.id).update({"work_id": None})
    s.query(db.Share).filter(db.Share.work_id == w.id).delete()
    s.delete(w)
    s.commit()
    db.work_path(work_id).unlink(missing_ok=True)
    return {"ok": True}


# --------------------------------------------------------------------------- dışa / içe aktarma
EXPORT_FORMAT = "chaoslab-work"
EXPORT_VERSION = 1
IMPORT_MAX_BYTES = 600 * 1024 * 1024        # sıkıştırılmış dosya
IMPORT_MAX_RAW = 2 * 1024 * 1024 * 1024     # açılmış JSON (sıkıştırma bombası koruması)
RESULT_SLOTS = {"result", "bif", "pc", "basin", "cmp", "tsr", "phw", "spw", "fdw", "bfw", "lyx", "pcx", "lmap", "special", "nonlin"}


def _safe_name(title: str) -> str:
    import re as _re
    base = _re.sub(r"[^\w\-. ]+", "_", title, flags=_re.UNICODE).strip(" ._") or "calisma"
    return base[:80]


@app.get("/api/works/{work_id}/export")
def export_work(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> Response:
    import gzip
    import json
    from urllib.parse import quote

    w = _own_work(s, user, work_id)
    doc = {"format": EXPORT_FORMAT, "version": EXPORT_VERSION, "app": "ChaosLab", "exported_at": db.iso(db.now()),
           "title": w.title, "kind": w.kind, "summary": w.summary, "data": db.load_work_data(w.id)}
    raw = gzip.compress(json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), compresslevel=6)
    fname = f"{_safe_name(w.title)}.chaoslab"
    return Response(raw, media_type="application/octet-stream", headers={
        "Content-Disposition": f"attachment; filename=\"{fname.encode('ascii', 'replace').decode()}\"; filename*=UTF-8''{quote(fname)}",
        "Cache-Control": "no-store",
    })


def _validate_import(doc: Any) -> tuple[str, str, str | None, dict]:
    if not isinstance(doc, dict) or doc.get("format") != EXPORT_FORMAT:
        raise HTTPException(400, "Bu bir ChaosLab çalışma dosyası değil.")
    ver = doc.get("version")
    if not isinstance(ver, int) or ver < 1 or ver > EXPORT_VERSION:
        raise HTTPException(400, f"Desteklenmeyen dosya sürümü: {ver!r} (bu sürüm ≤ {EXPORT_VERSION} okur).")
    kind = doc.get("kind")
    if kind not in KINDS:
        raise HTTPException(400, "Dosyadaki çalışma türü geçersiz.")
    title = doc.get("title")
    if not isinstance(title, str) or not title.strip():
        title = "İçe aktarılan çalışma"
    summary = doc.get("summary") if isinstance(doc.get("summary"), str) else None
    data = doc.get("data")
    if not isinstance(data, dict):
        raise HTTPException(400, "Dosyada çalışma verisi yok.")
    state = data.get("state")
    results = data.get("results") or {}
    if state is not None and not isinstance(state, dict):
        raise HTTPException(400, "Çalışma durumu bozuk.")
    if not isinstance(results, dict):
        raise HTTPException(400, "Sonuçlar bozuk.")
    if state is not None:
        if state.get("kind", kind) != kind:
            raise HTTPException(400, "Durum ile çalışma türü uyuşmuyor.")
        vals = state.get("values")
        if vals is not None and (not isinstance(vals, dict) or len(vals) > 2000 or any(
                not isinstance(k, str) or len(k) > 64 or not isinstance(v, (str, bool, int, float, type(None)))
                or (isinstance(v, str) and len(v) > 20000) for k, v in vals.items())):
            raise HTTPException(400, "Form değerleri geçersiz.")
    results = {k: v for k, v in results.items() if k in RESULT_SLOTS and isinstance(v, dict)}
    return title.strip()[:200], kind, (summary or None) and summary[:500], {"state": state, "results": results}


@app.post("/api/works/import")
async def import_work(request: Request, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    import gzip
    import io
    import json

    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > IMPORT_MAX_BYTES:
            raise HTTPException(413, "Dosya çok büyük.")
    if not body:
        raise HTTPException(400, "Boş dosya.")
    raw: bytes
    if body[:2] == b"\x1f\x8b":
        try:
            with gzip.GzipFile(fileobj=io.BytesIO(bytes(body))) as gz:
                raw = gz.read(IMPORT_MAX_RAW + 1)
        except (OSError, EOFError) as exc:
            raise HTTPException(400, "Dosya açılamadı (bozuk gzip).") from exc
        if len(raw) > IMPORT_MAX_RAW:
            raise HTTPException(413, "Açılmış içerik çok büyük.")
    else:
        raw = bytes(body)
    try:
        doc = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError, RecursionError) as exc:
        raise HTTPException(400, "Dosya okunamadı (geçersiz JSON).") from exc
    title, kind, summary, data = _validate_import(doc)
    w = db.Work(user_id=user.id, title=title, kind=kind, summary=summary)
    s.add(w)
    s.commit()
    try:
        w.size = db.save_work_data(w.id, data)
    except (ValueError, TypeError) as exc:
        s.delete(w)
        s.commit()
        raise HTTPException(400, f"İçe aktarılamadı: {exc}") from exc
    s.commit()
    return {"work": _work_json(w)}


# =========================================================================== paylaşım (salt okunur) + rapor
@app.get("/api/works/{work_id}/share")
def get_share(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    _own_work(s, user, work_id)
    sh = s.query(db.Share).filter(db.Share.work_id == work_id).first()
    return {"token": sh.token if sh else None}


@app.post("/api/works/{work_id}/share")
def create_share(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    import secrets

    _own_work(s, user, work_id)
    sh = s.query(db.Share).filter(db.Share.work_id == work_id).first()
    if sh is None:
        sh = db.Share(token=secrets.token_urlsafe(18), work_id=work_id, user_id=user.id)
        s.add(sh)
        s.commit()
    return {"token": sh.token}


@app.delete("/api/works/{work_id}/share")
def delete_share(work_id: int, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    _own_work(s, user, work_id)
    s.query(db.Share).filter(db.Share.work_id == work_id).delete()
    s.commit()
    return {"ok": True}


@app.get("/api/share/{token}")
def open_share(token: str, s=Depends(auth.get_db)) -> dict:
    if not 8 <= len(token) <= 48:
        raise HTTPException(404, "Paylaşım bulunamadı.")
    sh = s.get(db.Share, token)
    w = s.get(db.Work, sh.work_id) if sh else None
    if w is None:
        raise HTTPException(404, "Paylaşım bulunamadı veya kaldırıldı.")
    owner = s.get(db.User, w.user_id)
    return {"work": {"title": w.title, "kind": w.kind, "summary": w.summary, "updated_at": db.iso(w.updated_at),
                     "owner": (owner.display_name or owner.username) if owner else "?"},
            "data": db.load_work_data(w.id)}


class ReportZip(BaseModel):
    name: str = Field("rapor", max_length=120)
    files: dict[str, str] = Field(default_factory=dict)   # yol → metin
    images: dict[str, str] = Field(default_factory=dict)  # yol → base64 (PNG / SVG)


@app.post("/api/report/zip")
def report_zip(req: ReportZip) -> Response:
    """İstemcinin hazırladığı LaTeX raporu + şekilleri tek .zip olarak döndürür."""
    import base64
    import io
    import re as _re
    import zipfile
    from urllib.parse import quote

    total = sum(len(v) for v in req.files.values()) + sum(len(v) for v in req.images.values())
    if total > 80 * 1024 * 1024:
        raise HTTPException(413, "Rapor çok büyük.")
    ok = _re.compile(r"^[\w\-. /]{1,120}$")
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for path, txt in req.files.items():
            if not ok.match(path) or ".." in path:
                raise HTTPException(400, f"Geçersiz dosya adı: {path}")
            z.writestr(path, txt)
        for path, b64 in req.images.items():
            if not ok.match(path) or ".." in path:
                raise HTTPException(400, f"Geçersiz dosya adı: {path}")
            try:
                z.writestr(path, base64.b64decode(b64.split(",", 1)[-1], validate=False))
            except (ValueError, TypeError) as exc:
                raise HTTPException(400, f"Görsel çözülemedi: {path}") from exc
    fname = f"{_safe_name(req.name)}.zip"
    return Response(buf.getvalue(), media_type="application/zip", headers={
        "Content-Disposition": f"attachment; filename=\"{fname.encode('ascii', 'replace').decode()}\"; filename*=UTF-8''{quote(fname)}",
        "Cache-Control": "no-store",
    })


# =========================================================================== arka plan işleri
class JobCreate(BaseModel):
    kind: str = Field(..., max_length=32)
    params: dict[str, Any]
    title: str = Field("Analiz", max_length=200)
    work_id: int | None = None
    slot: str | None = Field(None, max_length=16)
    state: dict[str, Any] | None = None


def _job_json(j: db.Job) -> dict:
    return {"id": j.id, "kind": j.kind, "title": j.title, "status": j.status, "progress": j.progress,
            "stage": j.stage, "error": j.error, "work_id": j.work_id, "slot": j.slot,
            "created_at": db.iso(j.created_at), "started_at": db.iso(j.started_at),
            "finished_at": db.iso(j.finished_at), "elapsed": j.elapsed}


def _own_job(s, user, job_id: str) -> db.Job:  # noqa: ANN001
    j = s.get(db.Job, job_id)
    if j is None or j.user_id != user.id:
        raise HTTPException(404, "İş bulunamadı.")
    return j


@app.post("/api/jobs")
def create_job(req: JobCreate, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    if req.kind not in tasks.TASKS:
        raise HTTPException(400, f"Bilinmeyen iş türü: {req.kind}")
    try:
        tasks.validate(req.kind, req.params)
    except ValidationError as exc:
        raise HTTPException(422, " | ".join(f"{'.'.join(map(str, e['loc']))}: {e['msg']}" for e in exc.errors())) from exc
    active = s.query(db.Job).filter(db.Job.user_id == user.id, db.Job.status.in_(["queued", "running"])).count()
    if active >= MAX_ACTIVE_PER_USER:
        raise HTTPException(429, f"Aynı anda en fazla {MAX_ACTIVE_PER_USER} iş: bitmesini bekleyin veya iptal edin.")
    if req.work_id is not None:
        _own_work(s, user, req.work_id)
    jid = uuid.uuid4().hex
    db.write_gz(db.job_in_path(jid), {"params": req.params, "state": req.state})
    j = db.Job(id=jid, user_id=user.id, kind=req.kind, title=req.title.strip() or req.kind,
               work_id=req.work_id, slot=req.slot)
    s.add(j)
    s.commit()
    return {"job": _job_json(j)}


@app.get("/api/jobs")
def list_jobs(user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    js = s.query(db.Job).filter(db.Job.user_id == user.id).order_by(db.Job.created_at.desc()).limit(100).all()
    return {"jobs": [_job_json(j) for j in js], "workers": manager.workers}


@app.get("/api/jobs/{job_id}")
def get_job(job_id: str, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    return {"job": _job_json(_own_job(s, user, job_id))}


@app.get("/api/jobs/{job_id}/result")
def job_result(job_id: str, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> Any:
    j = _own_job(s, user, job_id)
    p = db.job_out_path(j.id)
    if j.status != "done" or not p.exists():
        raise HTTPException(409, "Sonuç henüz hazır değil.")
    return db.read_gz(p)


@app.get("/api/jobs/{job_id}/input")
def job_input(job_id: str, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> Any:
    j = _own_job(s, user, job_id)
    return db.read_gz(db.job_in_path(j.id))


@app.post("/api/jobs/{job_id}/cancel")
def cancel_job(job_id: str, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    j = _own_job(s, user, job_id)
    if j.status in ("queued", "running"):
        manager.cancel(j.id)
    s.refresh(j)
    return {"job": _job_json(j)}


@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: str, user=Depends(auth.require_user), s=Depends(auth.get_db)) -> dict:
    j = _own_job(s, user, job_id)
    if j.status in ("queued", "running"):
        manager.cancel(j.id)
    s.delete(j)
    s.commit()
    db.job_in_path(job_id).unlink(missing_ok=True)
    db.job_out_path(job_id).unlink(missing_ok=True)
    return {"ok": True}


# =========================================================================== statik
@app.get("/", include_in_schema=False)
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-cache"})


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=os.environ.get("HOST", "127.0.0.1"), port=int(os.environ.get("PORT", "8000")))
