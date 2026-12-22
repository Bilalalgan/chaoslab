"""Kimlik doğrulama: PBKDF2-SHA256 parola özeti + sunucu tarafı oturum (HttpOnly çerez)."""
from __future__ import annotations

import base64
import hashlib
import hmac
import re
import secrets
import threading
import time
from collections import defaultdict, deque
from datetime import timedelta

from fastapi import Depends, HTTPException, Request, Response

import db

COOKIE = "chaoslab_session"
SESSION_DAYS = 30
PBKDF2_ITER = 390_000
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.\-]{3,32}$")
EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$")


def hash_password(pw: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), salt, PBKDF2_ITER)
    return f"pbkdf2_sha256${PBKDF2_ITER}${base64.b64encode(salt).decode()}${base64.b64encode(dk).decode()}"


def verify_password(pw: str, stored: str) -> bool:
    try:
        algo, it, salt_b64, dk_b64 = stored.split("$")
        if algo != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), base64.b64decode(salt_b64), int(it))
        return hmac.compare_digest(dk, base64.b64decode(dk_b64))
    except Exception:  # noqa: BLE001
        return False


_DUMMY_HASH = hash_password(secrets.token_hex(8))  # kullanıcı yokken de aynı süre (zamanlama sızıntısı yok)


def validate_password(pw: str) -> None:
    if len(pw) < 8:
        raise HTTPException(400, "Parola en az 8 karakter olmalı.")
    if len(pw) > 256:
        raise HTTPException(400, "Parola çok uzun.")
    if pw.isdigit() or pw.isalpha() and pw.lower() == pw:
        raise HTTPException(400, "Parola zayıf: harf ve rakam / büyük harf karışımı kullanın.")


# --------------------------------------------------------------------------- deneme sınırı
_fail: dict[str, deque] = defaultdict(deque)
_fail_lock = threading.Lock()
FAIL_WINDOW = 15 * 60
FAIL_MAX = 10


def _client_key(request: Request, username: str) -> list[str]:
    ip = request.client.host if request.client else "?"
    return [f"ip:{ip}", f"u:{username.lower()}"]


def check_rate(request: Request, username: str) -> None:
    t = time.time()
    with _fail_lock:
        for k in _client_key(request, username):
            q = _fail[k]
            while q and t - q[0] > FAIL_WINDOW:
                q.popleft()
            if len(q) >= FAIL_MAX:
                raise HTTPException(429, "Çok fazla başarısız deneme. 15 dakika sonra tekrar deneyin.")


def note_fail(request: Request, username: str) -> None:
    t = time.time()
    with _fail_lock:
        for k in _client_key(request, username):
            _fail[k].append(t)


def clear_fail(request: Request, username: str) -> None:
    with _fail_lock:
        for k in _client_key(request, username):
            _fail.pop(k, None)


# --------------------------------------------------------------------------- oturum
def _th(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(s, user: db.User, request: Request, response: Response) -> None:  # noqa: ANN001
    token = secrets.token_urlsafe(32)
    s.add(db.AuthSession(
        token_hash=_th(token), user_id=user.id, expires_at=db.now() + timedelta(days=SESSION_DAYS),
        user_agent=(request.headers.get("user-agent") or "")[:255],
    ))
    user.last_login = db.now()
    s.commit()
    response.set_cookie(
        COOKIE, token, max_age=SESSION_DAYS * 86400, httponly=True, samesite="lax",
        secure=request.url.scheme == "https", path="/",
    )


def destroy_session(s, request: Request, response: Response) -> None:  # noqa: ANN001
    tok = request.cookies.get(COOKIE)
    if tok:
        s.query(db.AuthSession).filter(db.AuthSession.token_hash == _th(tok)).delete()
        s.commit()
    response.delete_cookie(COOKIE, path="/")


def get_db():  # noqa: ANN201
    s = db.SessionLocal()
    try:
        yield s
    finally:
        s.close()


def current_user(request: Request, s=Depends(get_db)) -> db.User | None:  # noqa: ANN001
    tok = request.cookies.get(COOKIE)
    if not tok:
        return None
    sess = s.get(db.AuthSession, _th(tok))
    if sess is None or sess.expires_at < db.now():
        return None
    user = s.get(db.User, sess.user_id)
    if user is None or not user.is_active:
        return None
    # kayan süre: son 1 günden eskiyse uzat
    if sess.expires_at - db.now() < timedelta(days=SESSION_DAYS - 1):
        sess.expires_at = db.now() + timedelta(days=SESSION_DAYS)
        s.commit()
    return user


def require_user(user: db.User | None = Depends(current_user)) -> db.User:
    if user is None:
        raise HTTPException(401, "Giriş gerekli.")
    return user


def user_json(u: db.User) -> dict:
    return {"id": u.id, "username": u.username, "email": u.email, "display_name": u.display_name,
            "created_at": db.iso(u.created_at)}
