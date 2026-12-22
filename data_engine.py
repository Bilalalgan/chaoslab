"""
ChaosLab - Veriden sistem tanımlama (Excel / CSV zaman serisi → denklemler)
==========================================================================
- Okuma        : .xlsx/.xlsm (openpyxl), .csv/.tsv/.txt/.dat (ayraç ve ondalık virgül otomatik)
- Sütun tespiti: zaman sütunu (ad + monotonluk), durum sütunları
- SINDy        : Θ(X) polinom (+ isteğe bağlı sin/cos) kütüphanesi, STLSQ seyrek regresyon,
                 eşik taraması + doğrulama hatasına göre otomatik model seçimi
                 ODE   : Ẋ = Θ(X) Ξ   (Savitzky–Golay türevleri)
                 Harita: X_{n+1} = Θ(X_n) Ξ
- Tek sütun    : gecikme gömmesi (τ: AMI ilk minimum, m: FNN), türev koordinatlarında
                 jerk formu ẋ = y, ẏ = z, ż = f(x, y, z) (tek değil, uyarı verilir)
- Göstergeler  : en büyük Lyapunov (Rosenstein), 0–1 testi (Gottwald–Melbourne),
                 korelasyon boyutu D2, güç spektrumu
- Eşleştirme   : tanımlanan katsayılar ↔ hazır sistemler (değişken permütasyonları ile)
"""
from __future__ import annotations

import base64
import csv
import io
import itertools
import math
import re
from typing import Any

import numpy as np
import sympy as sp
from scipy.integrate import solve_ivp
from scipy.signal import savgol_filter
from scipy.spatial import cKDTree

from analysis_tools import correlation_dimension, power_spectrum
from chaos_engine import PRESETS, ChaosError, parse_params, state_names

MAX_ROWS = 5_000_000
MAX_FIT_ROWS = 40_000
MAX_PLOT = 3000
MAX_BYTES = 500 * 1024 * 1024
TIME_NAMES = re.compile(
    r"^\s*(t|time|zaman|s[uü]re|tiempo|zeit|temps|timestamp|t\s*[\[(].*[\])]|time\s*[\[(].*[\])]|zaman\s*[\[(].*[\])])\s*$",
    re.IGNORECASE,
)
INDEX_NAMES = re.compile(r"^\s*(n|k|i|index|idx|step|ad[ıi]m|iter|iteration|iterasyon|no|#|sample)\s*$", re.IGNORECASE)


def _f(v: Any, digits: int = 6) -> float | None:
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return float(f"{v:.{digits}g}") if math.isfinite(v) else None


def _ds(n: int, limit: int = MAX_PLOT) -> np.ndarray:
    return np.unique(np.linspace(0, n - 1, min(n, limit)).astype(int)) if n > 0 else np.array([], dtype=int)


def _clean_list(a: np.ndarray, digits: int = 7) -> list:
    a = np.asarray(a, dtype=float)
    return [float(f"{v:.{digits}g}") if math.isfinite(v) else None for v in a.ravel()]


# ---------------------------------------------------------------------------
# Dosya okuma
# ---------------------------------------------------------------------------
def _to_float(v: Any) -> float:
    if v is None:
        return math.nan
    if isinstance(v, bool):
        return float(v)
    if isinstance(v, (int, float)):
        return float(v)
    if hasattr(v, "timestamp"):  # datetime
        try:
            return float(v.timestamp())
        except Exception:  # noqa: BLE001
            return math.nan
    s = str(v).strip().replace("−", "-").replace(" ", "").replace(" ", "")
    if not s:
        return math.nan
    if "," in s and "." not in s:
        s = s.replace(",", ".")
    elif "," in s and "." in s:  # 1.234,56  veya 1,234.56
        s = s.replace(".", "").replace(",", ".") if s.rfind(",") > s.rfind(".") else s.replace(",", "")
    try:
        return float(s)
    except ValueError:
        return _parse_time_str(str(v).strip())


def _parse_time_str(s: str) -> float:
    """'12:00:01.5' → saniye, ISO tarih/saat → epoch saniye; aksi halde NaN."""
    m = re.fullmatch(r"(\d{1,3}):(\d{2})(?::(\d{2}(?:[.,]\d+)?))?", s)
    if m:
        h, mi, se = m.group(1), m.group(2), m.group(3)
        if se is None:  # mm:ss
            return int(h) * 60 + float(mi)
        return int(h) * 3600 + int(mi) * 60 + float(se.replace(",", "."))
    if re.search(r"\d{4}-\d{2}-\d{2}|\d{2}[./]\d{2}[./]\d{4}", s):
        from datetime import datetime
        for fmt in (None, "%d.%m.%Y %H:%M:%S", "%d.%m.%Y %H:%M", "%d/%m/%Y %H:%M:%S", "%d.%m.%Y", "%d/%m/%Y"):
            try:
                dtm = datetime.fromisoformat(s.replace(",", ".")) if fmt is None else datetime.strptime(s, fmt)
                return dtm.timestamp()
            except ValueError:
                continue
    return math.nan


def _rows_to_table(rows: list[list[Any]]) -> dict[str, Any]:
    rows = [r for r in rows if r is not None and any(c not in (None, "") for c in r)]
    if not rows:
        raise ChaosError("Dosyada veri bulunamadı.")
    width = max(len(r) for r in rows)
    rows = [list(r) + [None] * (width - len(r)) for r in rows]
    # başlık: ilk satır(lar)da sayısal olmayan hücre çoğunluktaysa
    header_idx = -1
    for i in range(min(5, len(rows))):
        vals = [c for c in rows[i] if c not in (None, "")]
        if not vals:
            continue
        nonnum = sum(1 for c in vals if not math.isfinite(_to_float(c)))
        if nonnum >= max(1, len(vals) // 2):
            header_idx = i
        else:
            break
    if header_idx >= 0:
        header = [str(c).strip() if c not in (None, "") else f"col{j + 1}" for j, c in enumerate(rows[header_idx])]
        body = rows[header_idx + 1:]
    else:
        header = [f"col{j + 1}" for j in range(width)]
        body = rows
    if len(body) > MAX_ROWS:
        body = body[:MAX_ROWS]
    M = np.array([[_to_float(c) for c in r] for r in body], dtype=float) if body else np.zeros((0, width))
    # sayısal sütunlar (≥ %80 sonlu)
    keep = [j for j in range(width) if M.shape[0] and np.mean(np.isfinite(M[:, j])) >= 0.8]
    if not keep:
        raise ChaosError("Sayısal sütun bulunamadı.")
    # yinelenen başlıkları ayır
    names, seen = [], {}
    for j in keep:
        nm = header[j] or f"col{j + 1}"
        if nm in seen:
            seen[nm] += 1
            nm = f"{nm}_{seen[nm]}"
        else:
            seen[nm] = 0
        names.append(nm)
    return {"columns": names, "data": M[:, keep]}


def _read_csv(raw: bytes) -> list[list[Any]]:
    text = None
    for enc in ("utf-8-sig", "cp1254", "latin-1"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        raise ChaosError("Metin dosyası çözümlenemedi.")
    sample = "\n".join(text.splitlines()[:50])
    delim = None
    try:
        delim = csv.Sniffer().sniff(sample, delimiters=",;\t| ").delimiter
    except csv.Error:
        pass
    if delim is None:
        counts = {d: sample.count(d) for d in (";", "\t", ",", "|")}
        delim = max(counts, key=counts.get) if max(counts.values()) > 0 else None
    if delim in (None, " "):
        return [re.split(r"\s+", ln.strip()) for ln in text.splitlines() if ln.strip()]
    return [r for r in csv.reader(io.StringIO(text), delimiter=delim)]


def _read_xlsx(raw: bytes, sheet: str | None) -> tuple[list[list[Any]], list[str], str]:
    try:
        import openpyxl
    except ImportError as exc:  # pragma: no cover
        raise ChaosError("Excel okumak için 'openpyxl' gerekli: pip install openpyxl") from exc
    try:
        wb = openpyxl.load_workbook(io.BytesIO(raw), read_only=True, data_only=True)
    except Exception as exc:  # noqa: BLE001
        raise ChaosError(f"Excel dosyası açılamadı: {exc}") from exc
    sheets = wb.sheetnames
    order = [sheet] if sheet in sheets else []
    order += [s for s in sheets if s not in order]
    for name in order:
        ws = wb[name]
        rows = []
        for i, r in enumerate(ws.iter_rows(values_only=True)):
            if i > MAX_ROWS + 10:
                break
            rows.append(list(r))
        if any(any(c not in (None, "") for c in r) for r in rows):
            wb.close()
            return rows, sheets, name
    wb.close()
    raise ChaosError("Excel dosyasında veri içeren sayfa yok.")


def load_table(filename: str, content_b64: str, sheet: str | None = None) -> dict[str, Any]:
    try:
        raw = base64.b64decode(content_b64.split(",", 1)[-1], validate=False)
    except Exception as exc:  # noqa: BLE001
        raise ChaosError("Dosya içeriği çözülemedi (base64).") from exc
    if len(raw) > MAX_BYTES:
        raise ChaosError(f"Dosya çok büyük (> {MAX_BYTES // (1024 * 1024)} MB).")
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    sheets: list[str] = []
    used_sheet = None
    if ext in ("xlsx", "xlsm", "xltx", "xltm") or raw[:2] == b"PK":
        rows, sheets, used_sheet = _read_xlsx(raw, sheet)
    elif ext == "xls":
        raise ChaosError("Eski .xls biçimi desteklenmiyor. Dosyayı Excel'de .xlsx veya .csv olarak kaydedin.")
    else:
        rows = _read_csv(raw)
    tab = _rows_to_table(rows)
    tab["sheets"] = sheets
    tab["sheet"] = used_sheet
    return tab


# ---------------------------------------------------------------------------
# Sütun analizi
# ---------------------------------------------------------------------------
def _is_time_like(col: np.ndarray) -> tuple[bool, bool]:
    c = col[np.isfinite(col)]
    if len(c) < 5:
        return False, False
    d = np.diff(c)
    mono = bool(np.all(d > 0))
    uniform = mono and float(np.std(d)) <= 0.01 * float(np.mean(d))
    return mono, uniform


def inspect_table(tab: dict[str, Any]) -> dict[str, Any]:
    cols, M = tab["columns"], tab["data"]
    info = []
    time_guess = None
    for j, nm in enumerate(cols):
        c = M[:, j]
        fin = c[np.isfinite(c)]
        mono, uni = _is_time_like(c)
        info.append({
            "name": nm, "n_valid": int(len(fin)), "min": _f(fin.min()) if len(fin) else None,
            "max": _f(fin.max()) if len(fin) else None, "mean": _f(fin.mean()) if len(fin) else None,
            "std": _f(fin.std()) if len(fin) else None, "monotonic": mono, "uniform": uni,
        })
        if time_guess is None and mono and (TIME_NAMES.match(nm) or INDEX_NAMES.match(nm)):
            time_guess = nm
    if time_guess is None and info and info[0]["monotonic"] and len(cols) > 1:
        time_guess = cols[0]
    state = [c for c in cols if c != time_guess][:4]
    preview = [[_f(v, 6) for v in row] for row in M[:8]]
    return {
        "columns": info, "n_rows": int(M.shape[0]), "time_col": time_guess, "state_cols": state,
        "sheets": tab.get("sheets", []), "sheet": tab.get("sheet"), "preview": preview,
        "column_names": cols,
    }


# ---------------------------------------------------------------------------
# Kütüphane Θ(X)
# ---------------------------------------------------------------------------
def build_library(names: list[str], degree: int, trig: bool) -> list[dict[str, Any]]:
    d = len(names)
    terms: list[dict[str, Any]] = [{"kind": "poly", "pow": (0,) * d}]
    for deg in range(1, degree + 1):
        for combo in itertools.combinations_with_replacement(range(d), deg):
            p = [0] * d
            for i in combo:
                p[i] += 1
            terms.append({"kind": "poly", "pow": tuple(p)})
    if trig:
        for i in range(d):
            terms.append({"kind": "sin", "i": i})
            terms.append({"kind": "cos", "i": i})
    for tm in terms:
        tm["str"], tm["sym"] = _term_repr(tm, names)
    return terms


def _term_repr(tm: dict[str, Any], names: list[str]) -> tuple[str, sp.Expr]:
    syms = [sp.Symbol(n) for n in names]
    if tm["kind"] == "poly":
        parts, expr = [], sp.Integer(1)
        for i, e in enumerate(tm["pow"]):
            if e == 0:
                continue
            parts.append(names[i] if e == 1 else f"{names[i]}^{e}")
            expr *= syms[i] ** e
        return ("*".join(parts) or "1"), expr
    fn = sp.sin if tm["kind"] == "sin" else sp.cos
    return f"{tm['kind']}({names[tm['i']]})", fn(syms[tm["i"]])


def eval_library(terms: list[dict[str, Any]], X: np.ndarray) -> np.ndarray:
    n = X.shape[0]
    out = np.empty((n, len(terms)))
    for k, tm in enumerate(terms):
        if tm["kind"] == "poly":
            col = np.ones(n)
            for i, e in enumerate(tm["pow"]):
                if e:
                    col = col * X[:, i] ** e
            out[:, k] = col
        elif tm["kind"] == "sin":
            out[:, k] = np.sin(X[:, tm["i"]])
        else:
            out[:, k] = np.cos(X[:, tm["i"]])
    return out


# ---------------------------------------------------------------------------
# STLSQ + model seçimi
# ---------------------------------------------------------------------------
def _lstsq(A: np.ndarray, b: np.ndarray, ridge: float = 1e-10) -> np.ndarray:
    if A.shape[1] == 0:
        return np.zeros(0)
    s = np.sqrt(np.mean(A ** 2, axis=0))
    s[s == 0] = 1.0
    As = A / s
    if ridge > 0:
        As = np.vstack([As, math.sqrt(ridge) * np.eye(As.shape[1])])
        b = np.concatenate([b, np.zeros(As.shape[1])])
    c, *_ = np.linalg.lstsq(As, b, rcond=None)
    return c / s


def stlsq(Theta: np.ndarray, y: np.ndarray, lam: float, scale: np.ndarray, y_rms: float, max_iter: int = 25) -> np.ndarray:
    """Göreli katkı eşiği: |ξ_j|·rms(Θ_j)/rms(y) < λ olan terimler sıfırlanır."""
    p = Theta.shape[1]
    active = np.ones(p, dtype=bool)
    xi = np.zeros(p)
    for _ in range(max_iter):
        xi = np.zeros(p)
        if not active.any():
            break
        xi[active] = _lstsq(Theta[:, active], y)
        contrib = np.abs(xi) * scale / (y_rms or 1.0)
        new = active & (contrib >= lam)
        if np.array_equal(new, active):
            break
        active = new
    xi[~active] = 0.0
    if active.any():
        xi[active] = _lstsq(Theta[:, active], y)
    return xi


def select_model(Theta: np.ndarray, y: np.ndarray, lam_fixed: float | None) -> tuple[np.ndarray, dict[str, Any]]:
    n = len(y)
    split = int(n * 0.8)
    Tr, Va = Theta[:split], Theta[split:]
    yr, yv = y[:split], y[split:]
    scale = np.sqrt(np.mean(Theta ** 2, axis=0))
    y_rms = float(np.sqrt(np.mean(y ** 2))) or 1.0
    var_v = float(np.mean((yv - yv.mean()) ** 2)) or 1e-300
    lams = [lam_fixed] if lam_fixed is not None else list(np.logspace(-4, 0, 33))
    cands = []
    seen = set()
    for lam in lams:
        xi = stlsq(Tr, yr, lam, scale, y_rms)
        key = tuple(np.nonzero(xi)[0])
        if key in seen and lam_fixed is None:
            continue
        seen.add(key)
        err = float(np.mean((Va @ xi - yv) ** 2)) / var_v
        cands.append({"lam": float(lam), "xi": xi, "k": int(np.count_nonzero(xi)), "err": err})
    if not cands:
        raise ChaosError("Model seçilemedi.")
    if lam_fixed is not None:
        best = cands[0]
    else:
        valid = [c for c in cands if c["k"] > 0] or cands
        e_min = min(c["err"] for c in valid)
        tol = max(e_min * 1.5, e_min + 2e-4)
        ok = [c for c in valid if c["err"] <= tol]
        best = min(ok, key=lambda c: (c["k"], c["err"]))
    # son katsayılar: seçilen destek üzerinde tüm veriyle
    xi = np.zeros(Theta.shape[1])
    sup = np.nonzero(best["xi"])[0]
    if len(sup):
        xi[sup] = _lstsq(Theta[:, sup], y)
    pareto = sorted([{"k": c["k"], "err": _f(c["err"], 4), "lam": _f(c["lam"], 3)} for c in cands], key=lambda c: c["k"])
    return xi, {"lambda": _f(best["lam"], 4), "val_err": _f(best["err"], 4), "pareto": pareto}


# ---------------------------------------------------------------------------
# Türev, yeniden örnekleme
# ---------------------------------------------------------------------------
def _odd(n: int) -> int:
    n = int(n)
    return n if n % 2 else n + 1


def noise_level(X: np.ndarray) -> float:
    """Göreli gürültü tahmini: ham veri – SG(11,6) farkı rms / std (eğrilik büyük ölçüde korunur)."""
    if len(X) < 25:
        return 0.0
    sm = savgol_filter(X, 11, 6, axis=0)
    r = np.sqrt(np.mean((X - sm) ** 2, axis=0)) / (np.std(X, axis=0) + 1e-300)
    return float(np.max(r))


def derivatives(X: np.ndarray, dt: float, window: int | None) -> tuple[np.ndarray, np.ndarray, int]:
    n = len(X)
    if window is None:
        nl = noise_level(X)
        window = 7 if nl < 1e-4 else 11 if nl < 1e-3 else 21 if nl < 1e-2 else 41 if nl < 5e-2 else 81
    window = _odd(max(5, min(window, n // 3 if n >= 15 else 5)))
    order = 2 if window <= 5 else 3 if window <= 9 else 5
    Xs = savgol_filter(X, window, order, axis=0)
    dX = savgol_filter(X, window, order, deriv=1, delta=dt, axis=0)
    return Xs, dX, window


def _resample_uniform(t: np.ndarray, X: np.ndarray) -> tuple[np.ndarray, np.ndarray, bool]:
    d = np.diff(t)
    dt = float(np.median(d))
    if float(np.std(d)) <= 0.01 * dt:
        return t, X, False
    tu = np.arange(t[0], t[-1] + 0.5 * dt, dt)
    Xu = np.column_stack([np.interp(tu, t, X[:, i]) for i in range(X.shape[1])])
    return tu, Xu, True


# ---------------------------------------------------------------------------
# Gömme (tek değişken)
# ---------------------------------------------------------------------------
def ami_tau(x: np.ndarray, max_lag: int = 200, bins: int = 32) -> int:
    x = np.asarray(x, dtype=float)
    n = len(x)
    max_lag = min(max_lag, n // 4)
    edges = np.histogram_bin_edges(x, bins=bins)
    q = np.clip(np.digitize(x, edges[1:-1]), 0, bins - 1)
    prev = None
    mis = []
    for lag in range(1, max_lag + 1):
        a, b = q[:-lag], q[lag:]
        h = np.zeros((bins, bins))
        np.add.at(h, (a, b), 1)
        p = h / h.sum()
        pa, pb = p.sum(1), p.sum(0)
        nz = p > 0
        mi = float(np.sum(p[nz] * np.log(p[nz] / (pa[:, None] * pb[None, :])[nz])))
        mis.append(mi)
        if prev is not None and len(mis) >= 3 and mis[-2] < mis[-3] and mis[-2] <= mi:
            return lag - 1
        prev = mi
    # yedek: otokorelasyon 1/e
    xc = x - x.mean()
    ac = np.correlate(xc[: min(n, 20000)], xc[: min(n, 20000)], mode="full")[min(n, 20000) - 1:]
    ac /= ac[0] or 1.0
    below = np.nonzero(ac < 1 / math.e)[0]
    return int(below[0]) if len(below) else max(1, max_lag // 4)


def embed(x: np.ndarray, m: int, tau: int) -> np.ndarray:
    n = len(x) - (m - 1) * tau
    return np.column_stack([x[i * tau: i * tau + n] for i in range(m)])


def fnn_dim(x: np.ndarray, tau: int, m_max: int = 8, rtol: float = 15.0, atol: float = 2.0) -> tuple[int, list[float]]:
    x = np.asarray(x, dtype=float)
    idx = _ds(len(x), 6000)
    x = x[idx] if len(x) > 6000 else x
    ra = float(np.std(x)) or 1.0
    fr = []
    for m in range(1, m_max + 1):
        E = embed(x, m + 1, tau)
        Em = E[:, :m]
        tree = cKDTree(Em)
        dd, ii = tree.query(Em, k=2)
        d1, j = dd[:, 1], ii[:, 1]
        ok = d1 > 0
        extra = np.abs(E[ok, m] - E[j[ok], m])
        false = (extra / d1[ok] > rtol) | (np.sqrt(d1[ok] ** 2 + extra ** 2) / ra > atol)
        fr.append(float(np.mean(false)) if ok.any() else 0.0)
        if fr[-1] < 0.01:
            return m, fr
    return int(np.argmin(fr)) + 1, fr


# ---------------------------------------------------------------------------
# Kaos göstergeleri
# ---------------------------------------------------------------------------
def rosenstein(P: np.ndarray, dt: float, theiler: int, k_max: int | None = None, n_ref: int = 1500, skip: int = 0) -> dict[str, Any]:
    P = np.asarray(P, dtype=float)
    P = (P - P.mean(0)) / (P.std(0) + 1e-300)
    n = len(P)
    if n < 300:
        return {"available": False, "reason": "too_short"}
    k_max = k_max or min(max(30, 6 * theiler), n // 5)
    usable = n - k_max
    if usable < 100:
        return {"available": False, "reason": "too_short"}
    tree = cKDTree(P[:usable])
    refs = _ds(usable, n_ref)
    kq = min(usable - 1, 2 * theiler + 12)
    dd, ii = tree.query(P[refs], k=kq)
    pairs = []
    for r, (drow, irow) in enumerate(zip(dd, ii)):
        i = refs[r]
        for dist, j in zip(drow[1:], irow[1:]):
            if abs(int(j) - int(i)) > theiler and dist > 0:
                pairs.append((i, int(j)))
                break
    if len(pairs) < 30:
        return {"available": False, "reason": "degenerate"}
    pi = np.array(pairs)
    curve = np.empty(k_max)
    for k in range(k_max):
        d = np.linalg.norm(P[pi[:, 0] + k] - P[pi[:, 1] + k], axis=1)
        d = d[d > 0]
        curve[k] = float(np.mean(np.log(d))) if len(d) else np.nan
    kk = np.arange(k_max)
    s0 = int(min(max(0, skip), k_max // 4))  # gürültü / düzgünleştirme kaynaklı ilk sıçramayı atla
    y0 = curve[s0]
    plateau = float(np.nanmean(curve[-max(3, k_max // 5):]))
    rise = plateau - y0
    if not np.isfinite(rise) or rise <= 0.3:
        lam, fit = 0.0, (0, min(k_max - 1, 10))
    else:
        end = int(np.argmax(curve[s0:] >= y0 + 0.6 * rise)) + s0
        end = max(end, s0 + 5)
        start = s0 + (1 if end - s0 > 8 else 0)
        A = np.vstack([kk[start:end], np.ones(end - start)]).T
        slope = float(np.linalg.lstsq(A, curve[start:end], rcond=None)[0][0])
        lam, fit = slope / dt, (start, end)
    idx = _ds(k_max, 600)
    return {
        "available": True, "lambda_max": _f(lam, 4), "t": _clean_list(kk[idx] * dt), "lnd": _clean_list(curve[idx]),
        "fit": [_f(fit[0] * dt), _f(fit[1] * dt)], "fit_y0": _f(curve[fit[0]]), "theiler": theiler, "n_pairs": len(pairs),
    }


def zero_one_test(x: np.ndarray, n_c: int = 60, seed: int = 0) -> dict[str, Any]:
    x = np.asarray(x, dtype=float)
    x = x[np.isfinite(x)]
    N = len(x)
    if N < 400:
        return {"available": False, "reason": "too_short"}
    x = (x - x.mean()) / (x.std() + 1e-300)
    rng = np.random.default_rng(seed)
    cs = rng.uniform(math.pi / 5, 4 * math.pi / 5, n_c)
    ncut = N // 10
    nn = np.arange(1, ncut + 1)
    Ks = []
    pq_c = None
    jj = np.arange(1, N + 1)
    Ex2 = float(np.mean(x)) ** 2
    for ci, c in enumerate(cs):
        p = np.cumsum(x * np.cos(jj * c))
        q = np.cumsum(x * np.sin(jj * c))
        M = np.array([np.mean((p[n:] - p[:-n]) ** 2 + (q[n:] - q[:-n]) ** 2) for n in nn])
        D = M - Ex2 * (1 - np.cos(nn * c)) / (1 - math.cos(c))
        if np.std(D) > 0:
            Ks.append(float(np.corrcoef(nn, D)[0, 1]))
        if ci == 0:
            pq_c = (p, q)
    K = float(np.median(Ks)) if Ks else math.nan
    idx = _ds(N, 2500)
    return {"available": True, "K": _f(K, 3), "p": _clean_list(pq_c[0][idx], 5), "q": _clean_list(pq_c[1][idx], 5), "n": N}


def mean_period(x: np.ndarray, dt: float) -> float | None:
    """Ortalama periyot: ortalamanın yukarı yönde kesişimleri arası ortalama süre."""
    xc = x - np.mean(x)
    up = np.nonzero((xc[:-1] < 0) & (xc[1:] >= 0))[0]
    if len(up) < 3:
        return None
    return float(np.mean(np.diff(up))) * dt


def _zero_one_series(x: np.ndarray, dt: float, period: float | None) -> np.ndarray:
    """0–1 testi aşırı örneklemeye duyarlı: ortalama periyot başına ~8 örnek olacak şekilde seyrelt."""
    stride = max(1, int(round(period / dt / 8))) if period and period > 0 else 1
    stride = min(stride, max(1, len(x) // 500))
    y = x[::stride]
    if len(y) > 6000:
        y = y[-6000:]
    return y


# ---------------------------------------------------------------------------
# Yerine koyma (surrogate) testi: deterministik yapı mı, doğrusal-Gauss gürültü mü?
# ---------------------------------------------------------------------------
def iaaft(X: np.ndarray, rng: np.random.Generator, n_iter: int = 100) -> np.ndarray:
    """Çok değişkenli IAAFT (Schreiber–Schmitz 2000): her sütunun genlik dağılımı ve güç spektrumu ile
    sütunlar arası çapraz spektrum (göreli fazlar) korunur; ortak rastgele faz kayması eklenir."""
    X = X if X.ndim == 2 else X[:, None]
    n, d = X.shape
    F0 = np.fft.rfft(X, axis=0)
    amp, ph0 = np.abs(F0), np.angle(F0)
    srt = np.sort(X, axis=0)
    Y = np.column_stack([rng.permutation(X[:, j]) for j in range(d)])
    for _ in range(n_iter):
        F = np.fft.rfft(Y, axis=0)
        # en iyi ortak faz kayması: arg Σ_j F_j · conj(e^{iφ0_j})
        delta = np.angle(np.sum(F * np.exp(-1j * ph0), axis=1, keepdims=True))
        Y = np.fft.irfft(amp * np.exp(1j * (ph0 + delta)), n, axis=0)
        for j in range(d):
            Y[:, j] = srt[np.argsort(np.argsort(Y[:, j])), j]
    return Y


def _nl_pred_error(E: np.ndarray, target: np.ndarray, theiler: int, k: int = 5) -> float:
    """Durum uzayında (E) en yakın k komşu ortalaması ile ileri tahmin; bileşen ortalamalı NRMSE."""
    from scipy.spatial import cKDTree
    n = len(E)
    if n < 50:
        return float("nan")
    tree = cKDTree(E)
    kq = min(k + 2 * theiler + 1, n - 1)
    _, idx = tree.query(E, k=kq)
    ok = np.abs(idx - np.arange(n)[:, None]) > theiler
    pred = np.empty_like(target)
    for i in range(n):
        nb = idx[i][ok[i]][:k]
        pred[i] = target[nb].mean(0) if len(nb) else target.mean(0)
    nr = np.sqrt(np.mean((target - pred) ** 2, axis=0)) / (target.std(0) + 1e-300)
    return float(np.mean(nr))


def _state_and_target(Z: np.ndarray, tau: int, h: int, m: int) -> tuple[np.ndarray, np.ndarray]:
    if Z.shape[1] > 1:  # çok değişkenli: ölçülen durum doğrudan
        n = len(Z) - h
        return Z[:n], Z[h:h + n]
    x = Z[:, 0]
    n = len(x) - (m - 1) * tau - h
    E = np.column_stack([x[i * tau:i * tau + n] for i in range(m)])
    return E, x[(m - 1) * tau + h:(m - 1) * tau + h + n, None]


def surrogate_test(X: np.ndarray, is_map: bool, n_surr: int = 19, n_max: int = 4000, seed: int = 0) -> dict[str, Any]:
    """H0: veri, statik dönüşümlü doğrusal Gauss süreç (çok değişkenli). İstatistik: doğrusal olmayan
    tahmin hatası. Orijinal hata 19 yerine koyma serisinin hepsinden küçükse H0 p = 0.05 ile reddedilir."""
    try:
        Z = (X - X.mean(0)) / (X.std(0) + 1e-300)
        Z = Z[:, : min(Z.shape[1], 8)]
        big = int(np.argmax(X.std(0)))
        tau = 1 if is_map else max(1, ami_tau(Z[:, big]))
        step = 1 if is_map else max(1, tau // 2)  # aşırı örneklemeyi azalt: τ ≈ 2 örnek
        Z = Z[::step]
        tau = 1 if is_map else max(1, round(tau / step))
        Z = Z[-n_max:]
        # uç uyumsuzluğu (IAAFT'de sahte yüksek frekans) → başlangıca en yakın bitiş noktası
        tail = max(1, len(Z) // 10)
        e = len(Z) - tail + int(np.argmin(np.sum((Z[-tail:] - Z[0]) ** 2, axis=1)))
        Z = Z[:e + 1]
        if len(Z) < 200:
            return {"available": False, "reason": "too_short"}
        m = 3 if is_map else 4
        h = 1 if is_map else tau
        th = 1 if is_map else 2 * tau
        e0 = _nl_pred_error(*_state_and_target(Z, tau, h, m), th)
        rng = np.random.default_rng(seed)
        es = np.array([_nl_pred_error(*_state_and_target(iaaft(Z, rng), tau, h, m), th) for _ in range(n_surr)])
        es = es[np.isfinite(es)]
        if not np.isfinite(e0) or len(es) < 5:
            return {"available": False, "reason": "failed"}
        rank = int(np.sum(es <= e0))  # 0 → orijinal en öngörülebilir
        p = (rank + 1) / (len(es) + 1)
        sigma = float((es.mean() - e0) / (es.std() + 1e-300))
        return {"available": True, "error": _f(e0, 4), "surr_mean": _f(float(es.mean()), 4),
                "surr_min": _f(float(es.min()), 4), "n_surr": int(len(es)), "p": _f(p, 3),
                "sigma": _f(sigma, 3), "significant": bool(rank == 0 and sigma > 2.0),
                "tau": int(tau), "m": m if Z.shape[1] == 1 else int(Z.shape[1]), "horizon": int(h), "n": int(len(Z))}
    except Exception as exc:  # noqa: BLE001
        return {"available": False, "reason": str(exc)}


def _verdict(lam: float | None, K: float | None, mean_period: float | None, kind: str | None = None) -> tuple[str, str]:
    """kind: veri geometrisinden gelen düzenli tip (fixed / periodic / quasi / None)."""
    if kind == "fixed":
        return "Kaotik Değil – Sabit Noktaya Yakınsıyor", "good"
    lam_rel = lam * mean_period if (lam is not None and mean_period) else lam
    chaotic_l = lam_rel is not None and lam_rel > 0.05
    chaotic_k = K is not None and K > 0.8
    regular_k = K is not None and K < 0.3
    if chaotic_l and chaotic_k and kind not in ("periodic", "quasi"):
        return "Kaotik", "chaos"
    if kind == "periodic" and not (chaotic_l and chaotic_k):
        return "Kaotik Değil – Periyodik", "good"
    if kind == "quasi" and not chaotic_k:
        return "Kaotik Değil – Yarı-Periyodik (Tor)", "good"
    if (chaotic_l or chaotic_k) and kind is None:
        return "Muhtemelen Kaotik", "warn"
    if regular_k and not chaotic_l:
        return "Kaotik Değil – Düzenli (Periyodik / Yarı-Periyodik)", "good"
    return "Belirsiz", "info"


def _periodic_clusters(P: np.ndarray, max_k: int = 32) -> int | None:
    """P: normalize (0–1) kesit / harita noktaları. Az sayıda SIKI küme varsa küme sayısı (periyot), yoksa None.
    Kaotik küme tek bağlantılı kümelemede zincirlenir → küme çapı büyük çıkar ve reddedilir."""
    from scipy.cluster.hierarchy import fcluster, linkage

    if len(P) < 6:
        return None
    Z = linkage(P, method="single")
    for tol in (0.003, 0.01, 0.03, 0.06):
        lab = fcluster(Z, t=tol, criterion="distance")
        k = int(lab.max())
        if k > max_k or len(P) < 3 * k:
            continue
        diam = max(float(np.max(np.ptp(P[lab == c], axis=0))) for c in range(1, k + 1))
        counts = np.bincount(lab)[1:]
        # periyodik yörünge her kümeyi eşit sıklıkta ziyaret eder; gürültü parçaları eşit değildir
        if diam <= 4 * tol and counts.min() >= 0.5 * counts.mean():
            _periodic_clusters.last_diam = diam
            return k
    return None


def regular_kind(X: np.ndarray, is_map: bool, noise: float = 0.0) -> tuple[str | None, dict[str, Any]]:
    """Kaos testlerinden bağımsız geometrik ön sınıflama.
    - fixed   : son %30'luk kısımdaki salınım genliği, toplam genliğin %1'inden küçük ve sönümleniyor
    - periodic: (harita) az sayıda farklı durum; (ODE) ardışık yerel maksimumlar az sayıda değerde kümeleniyor
    - quasi   : yerel maksimumlar sürekli dağılıyor ama korelasyon boyutu ~2 ve maksimumlar arası dönüş haritası düzgün eğri
    """
    info: dict[str, Any] = {}
    n = len(X)
    rng_all = np.ptp(X, axis=0) + 1e-300
    tail = X[int(n * 0.7):]
    head = X[: max(10, int(n * 0.3))]
    tail_amp = float(np.max(np.ptp(tail, axis=0) / rng_all))
    head_amp = float(np.max(np.ptp(head, axis=0) / rng_all))
    info["tail_amp"] = _f(tail_amp, 3)
    if tail_amp < 0.01 or (tail_amp < 0.1 and head_amp > 5 * tail_amp and not is_map):
        return "fixed", info
    j = int(np.argmax(np.std(X, axis=0)))
    if is_map:
        P = (X[-600:] - X.min(0)) / rng_all
        k = _periodic_clusters(P, 64)
        info["n_states"] = k
        if k:
            info["period"] = k
            return "periodic", info
        return None, info
    x = X[:, j]
    pk = np.nonzero((x[1:-1] > x[:-2]) & (x[1:-1] >= x[2:]))[0] + 1
    if len(pk) < 8:
        return None, info
    pk = pk[len(pk) // 4:]  # geçici rejimi at
    # Poincaré benzeri kesit: x_j'nin yerel maksimumlarındaki TÜM durum vektörü (normalize).
    # Periyodik yörünge → az sayıda sıkı küme; tor / kaos → sürekli dağılım.
    P = (X[pk] - X.min(0)) / rng_all
    if len(P) > 600:
        P = P[-600:]
    k = _periodic_clusters(P, 16)
    info["n_section_clusters"] = k
    if k:
        info["section_diam"] = _f(getattr(_periodic_clusters, "last_diam", 0.0), 4)
        info["period"] = k
        return "periodic", info
    return None, info


# ---------------------------------------------------------------------------
# Hazır sistemlerle eşleştirme (+ parametre kestirimi)
# ---------------------------------------------------------------------------
def _preset_symbolic(preset: dict[str, Any], names: list[str], terms: list[dict[str, Any]]):
    """Hazır sistemin katsayı matrisi: G[i][k] = parametrelerin sembolik ifadesi. Kütüphane dışı terim → None."""
    try:
        pars = parse_params(preset.get("params", ""))
    except Exception:  # noqa: BLE001
        return None
    syms = [sp.Symbol(n) for n in names]
    psyms = {k: sp.Symbol(k) for k in pars}
    loc = {**{n: s for n, s in zip(names, syms)}, **psyms, "pi": sp.pi}
    index = {sp.srepr(sp.expand(tm["sym"])): k for k, tm in enumerate(terms)}
    G = [[sp.Integer(0)] * len(terms) for _ in names]
    for i, eq in enumerate(preset["equations"]):
        try:
            e = sp.expand(sp.sympify(eq.replace("^", "**"), locals=loc))
        except Exception:  # noqa: BLE001
            return None
        if e.has(sp.Symbol("t")):
            return None
        for term in sp.Add.make_args(e):
            coeff, rest = sp.Integer(1), sp.Integer(1)
            for f in sp.Mul.make_args(term):
                if f.free_symbols & set(syms):
                    rest *= f
                else:
                    coeff *= f
            key = sp.srepr(sp.expand(rest))
            if key not in index:
                return None
            G[i][index[key]] += coeff
    plist = list(pars)
    p0 = np.array([float(pars[k]) for k in plist]) if plist else np.zeros(0)
    fG = sp.lambdify([psyms[k] for k in plist], sp.Matrix(G), "numpy")
    C0 = np.array(fG(*p0), dtype=float)
    return {"plist": plist, "p0": p0, "fG": fG, "C0": C0}


def match_presets(Xi: np.ndarray, names: list[str], terms: list[dict[str, Any]], scales: np.ndarray, is_map: bool) -> list[dict[str, Any]]:
    from scipy.optimize import least_squares

    from map_engine import MAP_PRESETS

    d = len(names)
    out = []
    for key, p in (MAP_PRESETS if is_map else PRESETS).items():
        if len(p["equations"]) != d:
            continue
        S = _preset_symbolic(p, names, terms)
        if S is None:
            continue
        C = S["C0"]
        best = None
        perms = list(itertools.permutations(range(d))) if d <= 4 else [tuple(range(d))]
        for perm in perms:
            Xp = _permute_model(Xi, terms, perm)
            if Xp is None:
                continue
            sa, sb = Xp != 0, np.abs(C) > 1e-12
            jac = float(np.sum(sa & sb) / max(1, np.sum(sa | sb)))
            err = float(np.linalg.norm((Xp - C) * scales) / (np.linalg.norm(C * scales) + 1e-300))
            if best is None or (jac, -err) > (best["jaccard"], -best["rel_err"]):
                best = {"key": key, "name": p["name"], "jaccard": jac, "rel_err": err, "perm": perm, "Xp": Xp}
        if not best:
            continue
        # parametre kestirimi: G(p) ≈ Ξ (katkı ağırlıklı en küçük kareler)
        est = None
        if S["plist"] and best["jaccard"] >= 0.6:
            def res(pv, Xp=best["Xp"]):
                return ((np.array(S["fG"](*pv), dtype=float) - Xp) * scales).ravel()
            try:
                ls = least_squares(res, S["p0"], method="lm" if res(S["p0"]).size >= len(S["p0"]) else "trf")
                Cf = np.array(S["fG"](*ls.x), dtype=float)
                fit_err = float(np.linalg.norm((Cf - best["Xp"]) * scales) / (np.linalg.norm(best["Xp"] * scales) + 1e-300))
                est = {"values": {k: _f(v, 5) for k, v in zip(S["plist"], ls.x)},
                       "preset": {k: _f(v, 5) for k, v in zip(S["plist"], S["p0"])}, "fit_err": _f(fit_err, 3)}
            except Exception:  # noqa: BLE001
                est = None
        same_struct = best["jaccard"] >= 0.999
        fit_err = est["fit_err"] if est else best["rel_err"]
        score = best["jaccard"] * max(0.0, 1.0 - min(1.0, fit_err or 0))
        perm = best["perm"]
        out.append({
            "key": key, "name": p["name"], "score": _f(score, 3), "jaccard": _f(best["jaccard"], 3),
            "rel_err": _f(best["rel_err"], 3), "same_structure": same_struct,
            "same_params": bool(same_struct and best["rel_err"] < 0.05),
            # veri değişkeni → hazır sistem değişkeni
            "perm": [{"data": names[i], "preset": names[perm[i]]} for i in range(d)],
            "params_est": est, "equations": p["equations"], "params": p["params"],
        })
    out.sort(key=lambda r: -(r["score"] or 0))
    return out[:5]


def _permute_model(Xi: np.ndarray, terms: list[dict[str, Any]], perm: tuple[int, ...]) -> np.ndarray | None:
    """Veri değişkeni i → hazır sistem değişkeni perm[i]. Katsayı matrisini yeni koordinatlara taşır."""
    d = len(perm)
    idx = {}
    for k, tm in enumerate(terms):
        idx[_term_key(tm)] = k
    out = np.zeros_like(Xi)
    for i in range(d):
        for k, tm in enumerate(terms):
            if Xi[i, k] == 0:
                continue
            if tm["kind"] == "poly":
                newp = [0] * d
                for a, e in enumerate(tm["pow"]):
                    newp[perm[a]] += e
                nk = idx.get(("poly", tuple(newp)))
            else:
                nk = idx.get((tm["kind"], perm[tm["i"]]))
            if nk is None:
                return None
            out[perm[i], nk] = Xi[i, k]
    return out


def _term_key(tm: dict[str, Any]) -> tuple:
    return ("poly", tm["pow"]) if tm["kind"] == "poly" else (tm["kind"], tm["i"])


# ---------------------------------------------------------------------------
# Denklem metni
# ---------------------------------------------------------------------------
def _num(v: float, sig: int = 4) -> str:
    s = f"{v:.{sig}g}"
    if "e" in s:
        m, e = s.split("e")
        return f"{m}*10^({int(e)})"
    return s


def equation_strings(Xi: np.ndarray, terms: list[dict[str, Any]], names: list[str], sig: int = 4) -> tuple[list[str], list[str]]:
    strs, texs = [], []
    syms = {n: sp.Symbol(n) for n in names}
    for i in range(Xi.shape[0]):
        parts = []
        expr = sp.Integer(0)
        for k in np.nonzero(Xi[i])[0]:
            c = float(Xi[i, k])
            tm = terms[k]
            cs = _num(abs(c), sig)
            body = cs if tm["str"] == "1" else (tm["str"] if cs == "1" else f"{cs}*{tm['str']}")
            parts.append(("- " if c < 0 else "+ ") + body)
            c4 = float(f"{c:.{sig}g}")
            expr += (sp.Integer(int(c4)) if c4.is_integer() else sp.Float(c4, sig)) * tm["sym"]
        s = " ".join(parts).lstrip("+ ").strip() if parts else "0"
        if s.startswith("- "):
            s = "-" + s[2:]
        strs.append(s)
        texs.append(sp.latex(expr, full_prec=False) if parts else "0")
    _ = syms
    return strs, texs


# ---------------------------------------------------------------------------
# Simülasyon
# ---------------------------------------------------------------------------
def _simulate_ode(Xi: np.ndarray, terms: list[dict[str, Any]], x0: np.ndarray, t: np.ndarray, bound: float) -> tuple[np.ndarray, str | None]:
    def rhs(_t, s):
        return eval_library(terms, s[None, :])[0] @ Xi.T

    def blow(_t, s):
        return bound - float(np.max(np.abs(s)))

    blow.terminal = True
    try:
        sol = solve_ivp(rhs, (t[0], t[-1]), x0, t_eval=t, method="LSODA", rtol=1e-8, atol=1e-10, events=blow)
    except Exception as exc:  # noqa: BLE001
        return np.full((len(t), len(x0)), np.nan), f"Simülasyon başarısız: {exc}"
    Y = np.full((len(t), len(x0)), np.nan)
    Y[: sol.y.shape[1]] = sol.y.T
    warn = None
    if sol.status == 1 or sol.y.shape[1] < len(t):
        tt = sol.t[-1] if len(sol.t) else t[0]
        warn = f"Model simülasyonu t ≈ {tt:.4g} anında ıraksadı / durdu."
    return Y, warn


def _simulate_map(Xi: np.ndarray, terms: list[dict[str, Any]], x0: np.ndarray, n: int, bound: float) -> tuple[np.ndarray, str | None]:
    Y = np.full((n, len(x0)), np.nan)
    s = x0.copy()
    for k in range(n):
        Y[k] = s
        s = eval_library(terms, s[None, :])[0] @ Xi.T
        if not np.all(np.isfinite(s)) or np.max(np.abs(s)) > bound:
            return Y, f"Model iterasyonu n = {k + 1} adımında ıraksadı."
    return Y, None


def _valid_time(Xd: np.ndarray, Xm: np.ndarray, t: np.ndarray, thr: float = 0.3) -> float | None:
    sd = Xd.std(0) + 1e-300
    e = np.sqrt(np.nanmean(((Xd - Xm) / sd) ** 2, axis=1))
    bad = np.nonzero(~(e < thr))[0]
    if len(bad) == 0:
        return float(t[-1] - t[0])
    return float(t[bad[0]] - t[0])



# ---------------------------------------------------------------------------
# Laboratuvara aktarım: parametreli denklemler + çatallaşma / Poincaré ayarları
# ---------------------------------------------------------------------------
def build_export(Xi: np.ndarray, terms: list[dict[str, Any]], names: list[str], Xfit: np.ndarray, tfit: np.ndarray,
                 dt: float, is_map: bool, best_match: dict[str, Any] | None, mean_per: float | None) -> dict[str, Any]:
    from map_engine import MAP_PRESETS

    d = len(names)
    means = Xfit.mean(0)
    span = float(tfit[-1] - tfit[0]) if not is_map else float(len(tfit))
    exp: dict[str, Any] | None = None
    if best_match and best_match.get("same_structure") and best_match.get("params_est"):
        p = (MAP_PRESETS if is_map else PRESETS)[best_match["key"]]
        d2p = {m["data"]: m["preset"] for m in best_match["perm"]}
        p2d = {v: k for k, v in d2p.items()}
        est = best_match["params_est"]["values"]
        pars = parse_params(p.get("params", ""))
        loc = {**{n: sp.Symbol(n) for n in names}, **{k: sp.Symbol(k) for k in pars}, "pi": sp.pi}
        sub = {sp.Symbol(pv): sp.Symbol("__" + dv) for pv, dv in p2d.items()}
        back = {sp.Symbol("__" + dv): sp.Symbol(dv) for dv in names}
        pres_idx = {n: i for i, n in enumerate(names)}
        eqs = []
        try:
            for dv in names:
                e = sp.sympify(p["equations"][pres_idx[d2p[dv]]].replace("^", "**"), locals=loc)
                eqs.append(sp.sstr(e.xreplace(sub).xreplace(back)))
            exp = {"source": "preset", "equations": eqs,
                   "params": ", ".join(f"{k}={_num(v, 6) if v is not None else pars[k]}" for k, v in est.items())}
            b = p.get("bif") or {}
            if b.get("param") in est:
                bp, v0 = b["param"], float(est[b["param"]] or 0)
                lo, hi = float(b["min"]), float(b["max"])
                if not (lo <= v0 <= hi):
                    lo, hi = min(lo, 0.5 * v0), max(hi, 1.5 * v0)
                exp["bif"] = {**b, "param": bp, "min": _f(lo), "max": _f(hi), "var": p2d.get(b.get("var"), names[-1])}
        except Exception:  # noqa: BLE001
            exp = None
    if exp is None:
        # genel form: her sıfır olmayan katsayı bir parametre (p1, p2, …)
        eqs, plist, k = [], [], 0
        for i in range(Xi.shape[0]):
            parts = []
            for j in np.nonzero(Xi[i])[0]:
                k += 1
                pn = f"p{k}"
                plist.append((pn, float(Xi[i, j])))
                tm = terms[j]["str"]
                parts.append(pn if tm == "1" else f"{pn}*{tm}")
            eqs.append(" + ".join(parts) if parts else "0")
        exp = {"source": "generic", "equations": eqs, "params": ", ".join(f"{n}={_num(v, 6)}" for n, v in plist)}
        if plist:
            # kontrol parametresi: en büyük katkılı doğrusal (köşegen olmayan) terim, yoksa ilk parametre
            n0, v0 = plist[0]
            lo, hi = sorted([0.5 * v0, 1.5 * v0]) if v0 != 0 else (-1.0, 1.0)
            exp["bif"] = {"param": n0, "min": _f(lo), "max": _f(hi), "var": names[-1]}
    # Poincaré düzlemi: en büyük varyanslı değişken değil, son değişken; değer = veri ortalaması (çekicinin içinden geçer)
    if not is_map:
        pv = (exp.get("bif") or {}).get("var") or names[-1]
        pj = names.index(pv) if pv in names else d - 1
        per = mean_per or span / 20
        exp["poincare"] = {"var": names[pj], "value": _f(float(means[pj]), 5), "dir": 1,
                           "t_transient": _f(min(max(5 * per, 10.0), 100.0)), "t_max": _f(min(max(200 * per, 300.0), 2000.0))}
        b = exp.get("bif")
        if b is not None:
            b.update({"steps": 200, "t_transient": _f(min(max(10 * per, 30.0), 100.0)),
                      "t_total": _f(min(max(30 * per, 100.0), 300.0)), "dt": _f(min(0.02, max(0.001, dt)))})
    elif exp.get("bif") is not None:
        exp["bif"].update({"steps": 800, "transient": 500, "keep": 200})
    exp["initial"] = [_f(v, 6) for v in Xfit[0]]
    return exp

# ---------------------------------------------------------------------------
# Ana fonksiyon
# ---------------------------------------------------------------------------
def identify_system(tab: dict[str, Any], *args: Any, degree: int = 0, **kw: Any) -> dict[str, Any]:
    """degree = 0 → otomatik: önce 2. derece; türev uyumu zayıfsa 3. derece de denenir, daha iyisi seçilir."""
    if degree and degree > 0:
        return _identify(tab, *args, degree=degree, **kw)
    r2 = _identify(tab, *args, degree=2, **kw)
    worst = min((v for v in r2["r2"] if v is not None), default=1.0)
    if worst >= 0.995 or r2.get("mode") == "jerk" or worst < 0.3:
        # worst < 0.3: polinom yapı yok (gürültü baskın) → 3. derece yalnız süre harcar
        r2["degree_auto"] = True
        return r2
    r3 = _identify(tab, *args, degree=3, **kw)
    worst3 = min((v for v in r3["r2"] if v is not None), default=1.0)
    best = r3 if (1 - worst3) < 0.5 * (1 - worst) else r2
    best["degree_auto"] = True
    return best


def _identify(
    tab: dict[str, Any],
    time_col: str | None,
    state_cols: list[str],
    system_type: str = "auto",
    degree: int = 2,
    trig: bool = False,
    threshold: float | None = None,
    window: int | None = None,
    dt_manual: float | None = None,
    t_start: float | None = None,
    t_end: float | None = None,
    embed_dim: int | None = None,
) -> dict[str, Any]:
    cols, M = tab["columns"], tab["data"]
    if not state_cols:
        raise ChaosError("En az bir durum sütunu seçin.")
    for c in state_cols + ([time_col] if time_col else []):
        if c not in cols:
            raise ChaosError(f"Sütun bulunamadı: {c}")
    if len(state_cols) > 10:
        raise ChaosError("En fazla 10 durum sütunu seçilebilir.")
    if time_col in state_cols:
        raise ChaosError("Zaman sütunu durum sütunu olarak da seçilemez.")
    warnings: list[str] = []
    X = M[:, [cols.index(c) for c in state_cols]]
    if time_col:
        t = M[:, cols.index(time_col)]
    else:
        t = np.arange(len(X), dtype=float) * (dt_manual or 1.0)
    ok = np.all(np.isfinite(X), axis=1) & np.isfinite(t)
    if np.sum(~ok):
        warnings.append(f"{int(np.sum(~ok))} eksik / sayısal olmayan satır atıldı.")
    X, t = X[ok], t[ok]
    order = np.argsort(t, kind="stable")
    t, X = t[order], X[order]
    keep = np.concatenate([[True], np.diff(t) > 0])
    if np.sum(~keep):
        warnings.append(f"{int(np.sum(~keep))} yinelenen zaman değeri atıldı.")
    t, X = t[keep], X[keep]
    if t_start is not None or t_end is not None:
        m = np.ones(len(t), dtype=bool)
        if t_start is not None:
            m &= t >= t_start
        if t_end is not None:
            m &= t <= t_end
        t, X = t[m], X[m]
    if len(t) < 50:
        raise ChaosError("Yetersiz veri: en az 50 satır gerekli.")
    if time_col and dt_manual:
        t = t[0] + (t - t[0]) * (dt_manual / float(np.median(np.diff(t))))
    t, X, resampled = _resample_uniform(t, X)
    if resampled:
        warnings.append("Zaman adımları eşit değil → doğrusal enterpolasyonla eşit aralığa yeniden örneklendi.")
    if len(t) > MAX_FIT_ROWS * 4:
        stride = int(math.ceil(len(t) / (MAX_FIT_ROWS * 4)))
        t, X = t[::stride], X[::stride]
        warnings.append(f"Veri çok uzun → her {stride}. örnek alındı.")
    dt = float(np.median(np.diff(t)))
    n_raw, d_raw = X.shape

    # ---- sistem tipi
    roughness = float(np.median(np.std(np.diff(X, axis=0), axis=0) / (np.std(X, axis=0) + 1e-300)))
    if system_type == "auto":
        system_type = "map" if roughness > 0.5 else "ode"
    is_map = system_type == "map"
    if not is_map and not time_col and not dt_manual:
        warnings.append(
            "Zaman sütunu yok ve Δt girilmedi → Δt = 1 varsayıldı. Denklem katsayıları ve λ bu birimde ölçeklenir "
            "(gerçek Δt = 0.01 ise katsayılar ~100 kat küçük çıkar). Zaman sütununu seçin ya da Δt değerini girin.")
    if (not is_map or time_col) and roughness > 0.2:
        warnings.append(
            f"Örnekleme seyrek: ardışık örnekler arasındaki değişim sinyal genliğinin ~%{100 * roughness:.0f}'i. "
            + ("Bu yüzden veri ayrık harita olarak ele alındı; sürekli (ODE) model için daha sık örneklenmiş veri "
               "kullanın ya da sistem tipini 'ODE' seçin." if is_map else
               "Türev tahmini ve denklem katsayıları hatalı olabilir; mümkünse daha sık örneklenmiş veri kullanın."))

    # ---- tek sütun: gömme
    single = d_raw == 1
    embedding: dict[str, Any] | None = None
    x1 = X[:, 0]
    if single:
        tau = ami_tau(x1)
        m_fnn, fnn = fnn_dim(x1, tau)
        embedding = {"tau": tau, "tau_time": _f(tau * dt), "m": m_fnn, "fnn": [_f(v, 3) for v in fnn]}
        warnings.append(
            "Tek sütun (harita): 1B harita x_{n+1} = f(x_n) varsayıldı. Sistem daha yüksek boyutluysa model eksik kalır; "
            "gömme boyutu (FNN) bunu gösterir." if is_map else
            "Tek sütun: Takens teoremi çekiciyi gömme ile yeniden kurar, ancak orijinal denklemler tek "
            "biçimde elde edilemez. Bulunan model türev koordinatlarında (x, ẋ, ẍ) eşdeğer bir jerk modelidir."
        )

    if single and not is_map:
        m_use = int(embed_dim or min(3, max(2, m_fnn)))
        m_use = max(2, min(m_use, 4))
        w = window
        cols_d = [x1]
        Xs = x1
        for _ in range(m_use):
            Xs_s, dX, w = derivatives(cols_d[-1][:, None], dt, w)
            cols_d.append(dX[:, 0])
        trim = 2 * (w or 7)
        Z = np.column_stack(cols_d[:m_use])[trim:-trim]
        dZ_last = cols_d[m_use][trim:-trim]
        tz = t[trim:-trim]
        names = state_names(m_use)
        terms = build_library(names, degree, trig)
        Theta = eval_library(terms, Z)
        Xi = np.zeros((m_use, len(terms)))
        for i in range(m_use - 1):  # ẋ_i = x_{i+1}
            Xi[i, [k for k, tm in enumerate(terms) if tm["kind"] == "poly" and tm["pow"] == tuple(int(j == i + 1) for j in range(m_use))][0]] = 1.0
        xi_last, sel = select_model(Theta, dZ_last, threshold)
        Xi[-1] = xi_last
        Xfit, dXfit, tfit = Z, np.column_stack([*[Z[:, i + 1] for i in range(m_use - 1)], dZ_last]), tz
        mode = "jerk"
        sel_info = [{"var": names[i], "fixed": True} for i in range(m_use - 1)] + [{"var": names[-1], **sel}]
        win_used = w
        mapping = [{"var": names[0], "col": state_cols[0]}] + [{"var": names[i], "col": f"d{'' if i == 1 else i}{state_cols[0]}/dt{'' if i == 1 else i}"} for i in range(1, m_use)]
    else:
        names = state_names(d_raw)
        terms = build_library(names, degree, trig)
        if len(terms) > 3000:
            raise ChaosError(f"Kütüphane çok büyük ({len(terms)} terim). Derece veya değişken sayısını azaltın.")
        if is_map:
            Xfit, Y = X[:-1], X[1:]
            tfit = t[:-1]
            win_used = None
            dXfit = Y
        else:
            Xfit = dXfit = tfit = None
        best = None
        cands = [window] if (window or is_map) else [w for w in (7, 11, 15, 21, 31, 41, 61) if w <= max(7, len(X) // 10)]
        worse = 0
        for w in cands:
            if not is_map:
                Xs, dX, w_eff = derivatives(X, dt, w)
                trim = w_eff
                Xf, dXf, tf = Xs[trim:-trim], dX[trim:-trim], t[trim:-trim]
            else:
                Xf, dXf, tf, w_eff = Xfit, dXfit, tfit, None
            sub = _ds(len(Xf), MAX_FIT_ROWS) if len(Xf) > MAX_FIT_ROWS else slice(None)
            Th = eval_library(terms, Xf[sub])
            Xi_w = np.zeros((d_raw, len(terms)))
            sel_w = []
            for i in range(d_raw):
                Xi_w[i], sel = select_model(Th, dXf[sub][:, i], threshold)
                sel_w.append({"var": names[i], **sel})
            score = float(np.mean([s["val_err"] or 0 for s in sel_w]))
            if best is None or score < best[0]:
                best = (score, Xi_w, sel_w, Xf, dXf, tf, w_eff)
                worse = 0
            else:
                worse += 1
                if worse >= 2:  # hata büyümeye başladı
                    break
        _, Xi, sel_info, Xfit, dXfit, tfit, win_used = best
        mode = "map" if is_map else "sindy"
        mapping = [{"var": names[i], "col": state_cols[i]} for i in range(d_raw)]

    # ---- uyum metrikleri (türev / bir adım)
    Theta_all = eval_library(terms, Xfit)
    pred = Theta_all @ Xi.T
    r2 = []
    for i in range(Xi.shape[0]):
        ss_res = float(np.sum((dXfit[:, i] - pred[:, i]) ** 2))
        ss_tot = float(np.sum((dXfit[:, i] - dXfit[:, i].mean()) ** 2)) or 1e-300
        r2.append(_f(1 - ss_res / ss_tot, 6))
    eq_str, eq_tex = equation_strings(Xi, terms, names)
    n_terms = [int(np.count_nonzero(Xi[i])) for i in range(Xi.shape[0])]

    # ---- simülasyon karşılaştırma
    bound = 1e3 * float(np.max(np.abs(Xfit))) + 1e3
    if is_map:
        Ysim, sim_warn = _simulate_map(Xi, terms, Xfit[0].copy(), len(Xfit), bound)
    else:
        Ysim, sim_warn = _simulate_ode(Xi, terms, Xfit[0].copy(), tfit, bound)
    if sim_warn:
        warnings.append(sim_warn)
    vt = _valid_time(Xfit, Ysim, tfit)

    # ---- kaos göstergeleri (veriden)
    spec = power_spectrum(Xfit, dt, names, discard_frac=0.0) if not is_map else power_spectrum(Xfit, 1.0, names, discard_frac=0.0)
    big = int(np.argmax(np.std(Xfit, axis=0)))
    dom_period = mean_period(Xfit[:, big], 1.0 if is_map else dt)
    if single:
        tau, m_e = embedding["tau"], max(2, embedding["m"])
        P = embed(x1, m_e, tau)
        theiler = max(tau * m_e, int((dom_period or 0) / dt) if dom_period else 0, 10)
    else:
        P = Xfit
        theiler = max(10, int((dom_period or 0) / (1.0 if is_map else dt)) if dom_period else 10)
    theiler = min(theiler, len(P) // 10)
    ros = rosenstein(P, 1.0 if is_map else dt, theiler, skip=(win_used or 0) if (not is_map and noise_level(X) > 1e-3) else 0)
    zo = {"available": False, "reason": "too_short"}
    for j in range(Xfit.shape[1]):  # en yüksek K (faz-tutarlı değişkenler, ör. Rössler x, düşük K verebilir)
        xs = Xfit[-6000:, j] if is_map else _zero_one_series(Xfit[:, j], dt, mean_period(Xfit[:, j], dt))
        z = zero_one_test(xs)
        if z.get("available") and (not zo.get("available") or (z["K"] or -1) > (zo["K"] or -1)):
            z["var"] = names[j]
            zo = z
    d2 = correlation_dimension(P)
    lam = ros.get("lambda_max") if ros.get("available") else None
    K = zo.get("K") if zo.get("available") else None
    rkind, rinfo = regular_kind(Xfit, is_map, noise_level(X))
    lam_rel = (lam * dom_period) if (lam is not None and dom_period) else lam
    if (rkind is None and not is_map and d2.get("available") and K is not None and K < 0.3
            and (lam_rel is None or lam_rel <= 0.05)):
        D2v = d2.get("D2") or 0
        if 1.6 <= D2v <= 2.4:
            rkind = "quasi"
    # Gevşek kesit kümeleri (ör. Lorenz'in 3 kollu maksimum eğrisi) + güçlü kaos işaretleri → periyodik değil
    if (rkind == "periodic" and not is_map and lam_rel is not None and lam_rel > 0.05 and K is not None and K > 0.8
            and (rinfo.get("section_diam") or 0) > 0.03 + 2 * noise_level(X)):
        rkind, rinfo = None, {**rinfo, "rejected_periodic": True}
    verdict, tone = _verdict(lam, K, dom_period, rkind)
    sur = surrogate_test(x1[:, None] if single else Xfit, is_map) if rkind is None else {"available": False, "reason": "regular"}
    weak = bool(sur.get("available") and sur.get("significant")
                and (sur.get("error") or 0) > 0.85 * (sur.get("surr_mean") or 1e300))
    if weak and rkind is None:
        verdict, tone = "Belirsiz – Gürültü Baskın (zayıf deterministik yapı)", "warn"
        warnings.append(
            f"Yerine koyma testi: veri doğrusal-Gauss gürültüden biraz daha öngörülebilir (p = {sur['p']}, "
            f"{sur['sigma']}σ), ancak kazanç küçük (tahmin hatası {sur['error']} vs {sur['surr_mean']}; deterministik "
            "kaosta hata yerine koyma serilerinin yarısından çok daha azdır). "
            "Zayıf doğrusal olmayan yapı / durağan olmama; kaos için yeterli kanıt değil."
        )
    elif sur.get("available") and not sur.get("significant") and rkind is None:
        verdict, tone = "Stokastik / Gürültü Baskın (deterministik kaos kanıtı yok)", "warn"
        warnings.append(
            f"Yerine koyma testi: veri, aynı spektrum ve dağılıma sahip {sur['n_surr']} doğrusal-Gauss serisinden "
            f"daha öngörülebilir değil (tahmin hatası {sur['error']} vs ort. {sur['surr_mean']}, p = {sur['p']}). "
            "0–1 testi ve λ > 0 gürültüde de 'kaotik' gibi görünür; bu veride deterministik kaos kanıtı yok."
        )
    elif sur.get("available") and sur.get("significant") and rkind is None:
        warnings.append(
            f"Yerine koyma testi: veri doğrusal-Gauss gürültüden anlamlı biçimde daha öngörülebilir "
            f"(p = {sur['p']}, {sur['sigma']}σ) → doğrusal olmayan deterministik yapı var. "
            "Bu tek başına kaos kanıtı değildir (durağan olmama da bu sonucu verebilir)."
        )
    if rkind == "periodic" and rinfo.get("period") and (is_map or noise_level(X) < 1e-3):
        verdict += f" (periyot-{rinfo['period']})"  # gürültülü ODE verisinde küme sayısı güvenilmez
        if K is not None and K > 0.8:
            warnings.append("0–1 testi yüksek K verdi, ancak yörünge az sayıda noktaya geri dönüyor ve λ ≈ 0: "
                            "periyodik sinyallerde örnekleme rezonansı 0–1 testini yanıltabilir.")
    if rkind == "periodic" and is_map and rinfo.get("period", 99) <= 4 * max(1, Xfit.shape[1]) and degree >= 2:
        warnings.append(
            f"Yörünge yalnızca {rinfo['period']} farklı durumu ziyaret ediyor (periyodik). Bu kadar az noktadan "
            "polinom harita tek biçimde belirlenemez; bulunan denklem bu noktalardan geçen birçok eğriden biridir."
        )
    if rkind == "fixed":
        warnings.append(
            "Yörünge sabit noktaya yakınsıyor. Denklemler yalnızca geçici (yakınsama) bölümündeki veriden çıkarılabilir; "
            "veri sabit noktada uzun süre kalıyorsa tanımlama zayıflar."
        )

    # ---- hazır sistem eşleştirme
    scales = np.sqrt(np.mean(Theta_all ** 2, axis=0))
    matches = match_presets(Xi, names, terms, scales, is_map) if (is_map or not single) else []
    best_match = matches[0] if matches and (matches[0]["jaccard"] or 0) >= 0.75 and (matches[0]["score"] or 0) >= 0.5 else None

    try:
        export = build_export(Xi, terms, names, Xfit, tfit, dt, is_map, best_match, dom_period)
    except Exception:  # noqa: BLE001
        export = None

    # ---- grafik verisi
    idx = _ds(len(tfit))
    plot = {
        "t": _clean_list(tfit[idx]),
        "data": {n: _clean_list(Xfit[idx, i]) for i, n in enumerate(names)},
        "model": {n: _clean_list(Ysim[idx, i]) for i, n in enumerate(names)},
        "deriv_data": {n: _clean_list(dXfit[idx, i]) for i, n in enumerate(names)},
        "deriv_model": {n: _clean_list(pred[idx, i]) for i, n in enumerate(names)},
    }
    coef_table = [{"term": tm["str"], "coef": [_f(Xi[i, k], 6) for i in range(Xi.shape[0])]}
                  for k, tm in enumerate(terms) if np.any(Xi[:, k] != 0)]
    ic = [_f(v, 6) for v in Xfit[0]]
    if lam is not None and lam > 0 and vt is not None and not is_map:
        vt_lyap = _f(vt * lam, 3)
    else:
        vt_lyap = None

    return {
        "mode": mode, "system_type": "map" if is_map else "ode", "names": names, "mapping": mapping,
        "n_samples": int(len(tfit)), "n_raw": int(n_raw), "dt": _f(dt), "t_span": [_f(tfit[0]), _f(tfit[-1])],
        "roughness": _f(roughness, 3), "window": win_used, "noise": _f(noise_level(X), 3),
        "degree": degree, "trig": trig, "library_size": len(terms),
        "equations": eq_str, "latex": eq_tex, "n_terms": n_terms, "r2": r2, "selection": sel_info,
        "coefficients": coef_table, "initial": ic, "valid_time": _f(vt, 4), "valid_time_lyap": vt_lyap,
        "embedding": embedding, "lyapunov": ros, "zero_one": zo, "D2": d2, "spectrum": spec, "surrogate": sur,
        "verdict": verdict, "verdict_tone": tone, "regular_kind": rkind, "regular_info": rinfo, "matches": matches, "best_match": best_match,
        "plot": plot, "warnings": warnings, "export": export,
    }


# ---------------------------------------------------------------------------
# Örnek veri
# ---------------------------------------------------------------------------
# Kaotik olmayan (ve harita) örnek veri setleri: tanımlama ve kaos göstergelerinin tepkisini görmek için
SAMPLE_EXTRA: dict[str, dict[str, Any]] = {
    "harmonic": {"name": "Harmonik osilatör (periyodik, korunumlu)", "equations": ["y", "-om^2*x"], "params": "om=2",
                 "initial": [1.0, 0.0], "transient": 0.0, "t_max": 60.0, "dt": 0.01},
    "damped": {"name": "Sönümlü osilatör (sabit noktaya yakınsar)", "equations": ["y", "-k*x - c*y"], "params": "k=4, c=0.3",
               "initial": [2.0, 0.0], "transient": 0.0, "t_max": 40.0, "dt": 0.01},
    "vanderpol": {"name": "Van der Pol (limit çevrimi)", "equations": ["y", "mu*(1 - x^2)*y - x"], "params": "mu=1.5",
                  "initial": [0.5, 0.0], "transient": 30.0, "t_max": 100.0, "dt": 0.01},
    "torus": {"name": "İki frekanslı osilatör (yarı-periyodik tor)", "equations": ["y", "-x", "w", "-2*z"], "params": "",
              "initial": [1.0, 0.0, 1.0, 0.0], "transient": 0.0, "t_max": 300.0, "dt": 0.02},
    "lorenz_fp": {"name": "Lorenz ρ = 15 (kararlı denge)", "equations": ["sigma*(y - x)", "x*(rho - z) - y", "x*y - beta*z"],
                  "params": "sigma=10, rho=15, beta=8/3", "initial": [1.0, 1.0, 1.0], "transient": 0.0, "t_max": 40.0, "dt": 0.01},
    "rossler_p1": {"name": "Rössler c = 2.5 (periyot-1)", "equations": ["-y - z", "x + a*y", "b + z*(x - c)"],
                   "params": "a=0.2, b=0.2, c=2.5", "initial": [1.0, 1.0, 0.0], "transient": 100.0, "t_max": 300.0, "dt": 0.02},
    "rossler_p2": {"name": "Rössler c = 3.5 (periyot-2)", "equations": ["-y - z", "x + a*y", "b + z*(x - c)"],
                   "params": "a=0.2, b=0.2, c=3.5", "initial": [1.0, 1.0, 0.0], "transient": 200.0, "t_max": 300.0, "dt": 0.02},
    "logistic_p2": {"name": "Lojistik r = 3.2 (periyot-2)", "map": True, "equations": ["r*x*(1 - x)"], "params": "r=3.2",
                    "initial": [0.3], "transient": 200, "n": 2000},
    "logistic_p4": {"name": "Lojistik r = 3.5 (periyot-4)", "map": True, "equations": ["r*x*(1 - x)"], "params": "r=3.5",
                    "initial": [0.3], "transient": 200, "n": 2000},
    "logistic_chaos": {"name": "Lojistik r = 3.9 (kaotik)", "map": True, "equations": ["r*x*(1 - x)"], "params": "r=3.9",
                       "initial": [0.3], "transient": 200, "n": 3000},
    "henon": {"name": "Hénon (kaotik harita)", "map": True, "equations": ["1 - a*x^2 + y", "b*x"], "params": "a=1.4, b=0.3",
              "initial": [0.1, 0.1], "transient": 200, "n": 3000},
    "henon_p": {"name": "Hénon a = 1.0 (periyodik harita)", "map": True, "equations": ["1 - a*x^2 + y", "b*x"], "params": "a=1.0, b=0.3",
                "initial": [0.1, 0.1], "transient": 500, "n": 2000},
}


def sample_list() -> list[dict[str, Any]]:
    out = [{"key": k, "name": p["name"], "group": "chaotic"} for k, p in PRESETS.items()
           if k in ("lorenz", "rossler", "chen", "lu", "halvorsen", "dadras3", "rossler4")]
    for k, p in SAMPLE_EXTRA.items():
        grp = "map" if p.get("map") else "regular"
        out.append({"key": k, "name": p["name"], "group": grp})
    return out


def sample_csv(system: str = "lorenz", noise: float = 0.0, t_max: float | None = None, dt: float | None = None, seed: int = 1) -> str:
    extra = SAMPLE_EXTRA.get(system)
    p = extra or PRESETS.get(system)
    if p is None:
        raise ChaosError(f"Bilinmeyen sistem: {system}")
    if extra and extra.get("map"):
        return _sample_map_csv(extra, noise, seed)
    if extra:
        t_max = extra["t_max"] if t_max is None else t_max
        dt = extra["dt"] if dt is None else dt
    slow = system in ("rossler", "rossler4")
    t_max = (300.0 if slow else 60.0) if t_max is None else t_max
    dt = (0.02 if slow else 0.01) if dt is None else dt
    d = len(p["equations"])
    names = state_names(d)
    pars = parse_params(p["params"])
    syms = sp.symbols(names)
    loc = {n: s for n, s in zip(names, syms)}
    loc["t"] = sp.Symbol("t")
    exprs = [sp.sympify(e.replace("^", "**"), locals={**loc, **{k: sp.Symbol(k) for k in pars}}).subs(pars) for e in p["equations"]]
    f = sp.lambdify([loc["t"], *syms], exprs, "numpy")
    tr = float(extra["transient"]) if extra else 20.0
    te = np.arange(0, t_max + tr + 0.5 * dt, dt)
    sol = solve_ivp(lambda tt, s: np.asarray(f(tt, *s), dtype=float), (0, te[-1]), np.asarray(p["initial"], float),
                    t_eval=te, method="DOP853", rtol=1e-10, atol=1e-12)
    Y = sol.y.T
    tt = sol.t
    m = tt >= tr
    Y, tt = Y[m], tt[m] - tr
    if noise > 0:
        rng = np.random.default_rng(seed)
        Y = Y + noise * Y.std(0) * rng.standard_normal(Y.shape)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["t", *names])
    for i in range(len(tt)):
        w.writerow([f"{tt[i]:.6g}", *[f"{v:.8g}" for v in Y[i]]])
    return buf.getvalue()


def _sample_map_csv(p: dict[str, Any], noise: float, seed: int) -> str:
    d = len(p["equations"])
    names = state_names(d)
    pars = parse_params(p["params"])
    syms = sp.symbols(names)
    loc = {**{n: s for n, s in zip(names, syms)}, **{k: sp.Symbol(k) for k in pars}}
    exprs = [sp.sympify(e.replace("^", "**"), locals=loc).subs(pars) for e in p["equations"]]
    f = sp.lambdify(syms, exprs, "numpy")
    s = np.asarray(p["initial"], float)
    rows = []
    for k in range(int(p["transient"]) + int(p["n"])):
        s = np.asarray(f(*s), dtype=float).ravel()
        if k >= p["transient"]:
            rows.append(s.copy())
    Y = np.array(rows)
    if noise > 0:
        Y = Y + noise * (Y.std(0) + 1e-12) * np.random.default_rng(seed).standard_normal(Y.shape)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["n", *names])
    for i, r in enumerate(Y):
        w.writerow([i, *[f"{v:.10g}" for v in r]])
    return buf.getvalue()
