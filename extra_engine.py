"""
ChaosLab – ek analizler
  * 2-parametreli Lyapunov haritası (ODE ve harita; vektörize RK4 / iterasyon + teğet vektör)
  * Model-bağımsız zaman serisi analizi: AMI (τ), FNN (m), Rosenstein λ, recurrence plot + RQA,
    permütasyon entropisi
  * Gecikmeli (DDE) ve kesirli mertebeden (Caputo, Grünwald–Letnikov) sistemler
  * Zorlamalı sistemler: hazır örnekler + stroboskopik Poincaré kesiti (plane_var = "t", c = periyot)
"""
from __future__ import annotations

import math
from typing import Any

import numpy as np
import sympy as sp
from scipy.spatial.distance import cdist
from sympy.parsing.sympy_parser import parse_expr

import progress
from chaos_engine import (
    ALLOWED_PATTERN, FUNCTIONS, PRESETS, T_SYM, TRANSFORMS, ChaosError, ChaosSystem, clean, fnum, parse_params,
    state_names,
)
from data_engine import _resample_uniform, embed, fnn_dim, mean_period, rosenstein
from map_engine import DiscreteMap

MAX_GRID = 250  # Lyapunov haritası: eksen başına en fazla nokta


# =========================================================================== yardımcılar
def _lam_grid(lam: np.ndarray, nx: int, ny: int) -> list[list[float | None]]:
    L = lam.reshape(ny, nx)
    return [[fnum(float(v), 5) if np.isfinite(v) else None for v in row] for row in L]


def _check_axis(name: str, lo: float, hi: float, n: int) -> None:
    if hi <= lo:
        raise ChaosError(f"'{name}' aralığı geçersiz (max > min olmalı).")
    if not 2 <= n <= MAX_GRID:
        raise ChaosError(f"Izgara çözünürlüğü 2–{MAX_GRID} olmalı.")


def _summary(lam: np.ndarray) -> dict[str, Any]:
    fin = lam[np.isfinite(lam)]
    return {
        "lam_min": fnum(float(fin.min()), 5) if fin.size else None,
        "lam_max": fnum(float(fin.max()), 5) if fin.size else None,
        "chaotic_frac": fnum(float(np.mean(fin > 0.01)), 4) if fin.size else None,
        "diverged_frac": fnum(float(np.mean(~np.isfinite(lam))), 4),
    }


# =========================================================================== 1) Lyapunov haritası
def lyapunov_map_ode(
    equations: list[str], params: str, initial: list[float],
    px: str, x_min: float, x_max: float, nx: int,
    py: str, y_min: float, y_max: float, ny: int,
    t_transient: float, t_total: float, dt: float, renorm: int = 10,
) -> dict[str, Any]:
    """Her (px, py) ızgara noktası için en büyük Lyapunov üssü: durum + teğet vektör tek vektörize RK4'te."""
    sysm = ChaosSystem(equations, params)
    for p in (px, py):
        if p not in sysm.params:
            raise ChaosError(f"'{p}' parametresi sistemde tanımlı değil.")
    if px == py:
        raise ChaosError("İki farklı parametre seçin.")
    _check_axis(px, x_min, x_max, nx)
    _check_axis(py, y_min, y_max, ny)
    if t_total <= t_transient:
        raise ChaosError("Toplam süre geçici rejimden büyük olmalı.")
    ic = np.asarray([float(v) for v in initial[: sysm.dim]], dtype=float)
    if ic.size != sysm.dim:
        raise ChaosError(f"{sysm.dim} adet başlangıç koşulu gerekli.")
    d = sysm.dim
    names = list(sysm.params.keys())
    psyms = [sysm.param_syms[k] for k in names]
    J = sp.Matrix(sysm.exprs).jacobian(sysm.vars)
    f = sp.lambdify((T_SYM, *sysm.vars, *psyms), sysm.exprs, modules="numpy", cse=True)
    jf = sp.lambdify((T_SYM, *sysm.vars, *psyms), [J[i, j] for i in range(d) for j in range(d)], modules="numpy", cse=True)
    xs, ys = np.linspace(x_min, x_max, nx), np.linspace(y_min, y_max, ny)
    PX, PY = np.meshgrid(xs, ys)
    M = nx * ny
    pargs = [PX.ravel() if k == px else PY.ravel() if k == py else float(sysm.params[k]) for k in names]
    shape = (M,)

    def G(t: float, X: np.ndarray, V: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        fx = np.stack([np.broadcast_to(np.asarray(o, dtype=float), shape) for o in f(t, *X, *pargs)])
        je = [np.broadcast_to(np.asarray(o, dtype=float), shape) for o in jf(t, *X, *pargs)]
        jv = np.stack([sum(je[i * d + j] * V[j] for j in range(d)) for i in range(d)])
        return fx, jv

    X = np.tile(ic[:, None], (1, M))
    rng = np.random.default_rng(1)
    V = rng.normal(size=(d, 1)) * np.ones((1, M))
    V /= np.linalg.norm(V, axis=0)
    n_steps = int(round(t_total / dt))
    n_tr = int(round(t_transient / dt))
    sums = np.zeros(M)
    alive = np.ones(M, dtype=bool)
    h, t = dt, 0.0
    with np.errstate(all="ignore"):
        for i in range(n_steps):
            k1x, k1v = G(t, X, V)
            k2x, k2v = G(t + 0.5 * h, X + 0.5 * h * k1x, V + 0.5 * h * k1v)
            k3x, k3v = G(t + 0.5 * h, X + 0.5 * h * k2x, V + 0.5 * h * k2v)
            k4x, k4v = G(t + h, X + h * k3x, V + h * k3v)
            X = X + (h / 6.0) * (k1x + 2 * k2x + 2 * k3x + k4x)
            V = V + (h / 6.0) * (k1v + 2 * k2v + 2 * k3v + k4v)
            t += h
            if (i + 1) % renorm == 0:
                nrm = np.linalg.norm(V, axis=0)
                bad = ~np.isfinite(nrm) | (nrm == 0) | ~np.all(np.isfinite(X), axis=0) | (np.max(np.abs(X), axis=0) > 1e8)
                alive &= ~bad
                nrm = np.where(bad, 1.0, nrm)
                if i >= n_tr:
                    sums += np.log(nrm)
                V = V / nrm
                if bad.any():
                    X[:, bad] = 0.0
                    V[:, bad] = 1.0 / math.sqrt(d)
            if i % 200 == 0:
                progress.report(i / n_steps)
    T = (n_steps - n_tr) * dt
    lam = np.where(alive, sums / max(T, 1e-12), np.nan)
    return {
        "kind": "ode", "px": px, "py": py, "x": clean(xs), "y": clean(ys), "lam": _lam_grid(lam, nx, ny),
        "nx": nx, "ny": ny, "t_transient": t_transient, "t_total": t_total, "dt": dt, **_summary(lam),
        "params_used": {k: fnum(float(v), 8) for k, v in sysm.params.items()},
    }


def lyapunov_map_map(
    equations: list[str], params: str, initial: list[float],
    px: str, x_min: float, x_max: float, nx: int,
    py: str, y_min: float, y_max: float, ny: int,
    transient: int, n_iter: int,
) -> dict[str, Any]:
    m = DiscreteMap(equations, params)
    for p in (px, py):
        if p not in m.params:
            raise ChaosError(f"'{p}' parametresi sistemde tanımlı değil.")
    if px == py:
        raise ChaosError("İki farklı parametre seçin.")
    _check_axis(px, x_min, x_max, nx)
    _check_axis(py, y_min, y_max, ny)
    if n_iter < 10:
        raise ChaosError("İterasyon sayısı en az 10 olmalı.")
    ic = np.asarray([float(v) for v in initial[: m.dim]], dtype=float)
    if ic.size != m.dim:
        raise ChaosError(f"{m.dim} adet başlangıç koşulu gerekli.")
    d = m.dim
    names = list(m.params.keys())
    psyms = [m.param_syms[k] for k in names]
    J = sp.Matrix(m.exprs).jacobian(m.vars)
    f = sp.lambdify((*m.vars, *psyms), m.exprs, modules="numpy", cse=True)
    jf = sp.lambdify((*m.vars, *psyms), [J[i, j] for i in range(d) for j in range(d)], modules="numpy", cse=True)
    xs, ys = np.linspace(x_min, x_max, nx), np.linspace(y_min, y_max, ny)
    PX, PY = np.meshgrid(xs, ys)
    M = nx * ny
    shape = (M,)
    pargs = [PX.ravel() if k == px else PY.ravel() if k == py else float(m.params[k]) for k in names]
    X = np.tile(ic[:, None], (1, M))
    V = np.ones((d, M)) / math.sqrt(d)
    sums = np.zeros(M)
    alive = np.ones(M, dtype=bool)
    total = transient + n_iter
    with np.errstate(all="ignore"):
        for i in range(total):
            je = [np.broadcast_to(np.asarray(o, dtype=float), shape) for o in jf(*X, *pargs)]
            V = np.stack([sum(je[a * d + b] * V[b] for b in range(d)) for a in range(d)])
            X = np.stack([np.broadcast_to(np.asarray(o, dtype=float), shape) for o in f(*X, *pargs)])
            nrm = np.linalg.norm(V, axis=0)
            bad = ~np.isfinite(nrm) | ~np.all(np.isfinite(X), axis=0) | (np.max(np.abs(X), axis=0) > 1e10)
            alive &= ~bad
            zero = (nrm == 0) & ~bad  # süper kararlı nokta: ln 0 → çok negatif
            nrm = np.where(bad | zero, 1.0, nrm)
            if i >= transient:
                sums += np.log(nrm) + np.where(zero, -50.0, 0.0)
            V = V / nrm
            if (bad | zero).any():
                V[:, bad | zero] = 1.0 / math.sqrt(d)
                X[:, bad] = 0.0
            if i % 100 == 0:
                progress.report(i / total)
    lam = np.where(alive, sums / n_iter, np.nan)
    return {
        "kind": "map", "px": px, "py": py, "x": clean(xs), "y": clean(ys), "lam": _lam_grid(lam, nx, ny),
        "nx": nx, "ny": ny, "transient": transient, "n_iter": n_iter, **_summary(lam),
        "params_used": {k: fnum(float(v), 8) for k, v in m.params.items()},
    }


# =========================================================================== 2) model-bağımsız analiz
def ami_curve(x: np.ndarray, max_lag: int, bins: int = 32) -> tuple[list[float], int]:
    x = np.asarray(x, dtype=float)
    max_lag = max(2, min(max_lag, len(x) // 4))
    edges = np.histogram_bin_edges(x, bins=bins)
    q = np.clip(np.digitize(x, edges[1:-1]), 0, bins - 1)
    mis = []
    for lag in range(0, max_lag + 1):
        a, b = (q, q) if lag == 0 else (q[:-lag], q[lag:])
        h = np.zeros((bins, bins))
        np.add.at(h, (a, b), 1)
        p = h / h.sum()
        pa, pb = p.sum(1), p.sum(0)
        nz = p > 0
        mis.append(float(np.sum(p[nz] * np.log(p[nz] / (pa[:, None] * pb[None, :])[nz]))))
    tau = None
    for k in range(2, len(mis)):
        if mis[k - 1] < mis[k - 2] and mis[k - 1] <= mis[k]:
            tau = k - 1
            break
    if tau is None:  # yedek: 1/e altına ilk düşüş
        below = [k for k, v in enumerate(mis) if v < mis[0] / math.e]
        tau = below[0] if below else max(1, max_lag // 4)
    return mis, int(max(1, tau))


def _runs(b: np.ndarray) -> np.ndarray:
    """1B bool dizideki ardışık True blok uzunlukları."""
    if not b.any():
        return np.empty(0, dtype=int)
    p = np.concatenate([[0], b.astype(np.int8), [0]])
    d = np.diff(p)
    return np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]


def _hist_entropy(lengths: np.ndarray) -> float:
    if lengths.size == 0:
        return 0.0
    _, c = np.unique(lengths, return_counts=True)
    p = c / c.sum()
    return float(-np.sum(p * np.log(p)))


def rqa(P: np.ndarray, theiler: int = 1, rr_target: float = 0.05, eps: float | None = None,
        lmin: int = 2, vmin: int = 2, n_max: int = 1500, display: int = 400) -> dict[str, Any]:
    P = np.asarray(P, dtype=float)
    if P.ndim == 1:
        P = P[:, None]
    P = (P - P.mean(0)) / (P.std(0) + 1e-300)
    stride = int(math.ceil(len(P) / n_max)) if len(P) > n_max else 1
    Q = P[::stride]
    N = len(Q)
    if N < 50:
        return {"available": False, "reason": "too_short"}
    w = max(1, int(math.ceil(theiler / stride)))
    D = cdist(Q, Q)
    iu = np.triu_indices(N, k=w)
    dv = D[iu]
    if eps is None:
        eps = float(np.quantile(dv, rr_target))
    R = D <= eps
    band = np.abs(np.subtract.outer(np.arange(N), np.arange(N))) < w
    Rm = R & ~band
    n_rec = int(Rm[iu].sum())
    rr = n_rec / max(1, dv.size)
    diag = []
    for k in range(w, N):
        diag.append(_runs(np.diagonal(R, k)))
    dl = np.concatenate(diag) if diag else np.empty(0, dtype=int)
    dl_long = dl[dl >= lmin]
    det = float(dl_long.sum() / max(1, dl.sum()))
    vl = np.concatenate([_runs(Rm[:, j]) for j in range(N)])
    vl_long = vl[vl >= vmin]
    lam = float(vl_long.sum() / max(1, vl.sum()))
    # gösterim: blok-max ile en fazla `display` × `display`
    b = int(math.ceil(N / display))
    nb = int(math.ceil(N / b))
    pad = np.zeros((nb * b, nb * b), dtype=bool)
    pad[:N, :N] = R
    img = pad.reshape(nb, b, nb, b).any(axis=(1, 3)).astype(np.int8)
    return {
        "available": True, "N": N, "stride": stride, "eps": fnum(eps, 5), "theiler": w,
        "RR": fnum(rr, 4), "DET": fnum(det, 4), "L": fnum(float(dl_long.mean()) if dl_long.size else 0.0, 4),
        "Lmax": int(dl_long.max()) if dl_long.size else 0, "DIV": fnum(1.0 / dl_long.max(), 4) if dl_long.size else None,
        "ENTR": fnum(_hist_entropy(dl_long), 4), "LAM": fnum(lam, 4),
        "TT": fnum(float(vl_long.mean()) if vl_long.size else 0.0, 4), "Vmax": int(vl_long.max()) if vl_long.size else 0,
        "lmin": lmin, "image": img.tolist(), "block": b,
        "diag_hist": _hist_list(dl_long), "vert_hist": _hist_list(vl_long),
    }


def _hist_list(lengths: np.ndarray, top: int = 60) -> dict[str, list[int]]:
    if lengths.size == 0:
        return {"l": [], "n": []}
    u, c = np.unique(np.minimum(lengths, top), return_counts=True)
    return {"l": u.tolist(), "n": c.tolist()}


def permutation_entropy(x: np.ndarray, order: int, delay: int) -> float | None:
    x = np.asarray(x, dtype=float)
    n = len(x) - (order - 1) * delay
    if n < 10 * math.factorial(order) and n < 2000:
        return None
    E = np.column_stack([x[i * delay: i * delay + n] for i in range(order)])
    ranks = np.argsort(E, axis=1, kind="stable")
    code = np.zeros(n, dtype=np.int64)
    for i in range(order):
        code = code * order + ranks[:, i]
    _, c = np.unique(code, return_counts=True)
    p = c / c.sum()
    return float(-np.sum(p * np.log(p)) / math.log(math.factorial(order)))


def pe_profile(x: np.ndarray, delay: int, orders: tuple[int, ...] = (3, 4, 5, 6, 7)) -> dict[str, Any]:
    x = np.asarray(x, dtype=float)
    if len(x) > 300_000:
        x = x[: 300_000]
    vals = [permutation_entropy(x, o, delay) for o in orders]
    order = 5 if vals[2] is not None else 3
    win = max(10 * math.factorial(order) + (order - 1) * delay, len(x) // 40)
    step = max(1, win // 4)
    tw, pw = [], []
    for s in range(0, max(1, len(x) - win + 1), step):
        v = permutation_entropy(x[s: s + win], order, delay)
        if v is not None:
            tw.append(s + win // 2)
            pw.append(fnum(v, 4))
    return {"orders": list(orders), "values": [fnum(v, 4) for v in vals], "delay": delay,
            "window": {"order": order, "size": win, "idx": tw, "pe": pw}}


def _series(tab: dict[str, Any], time_col: str | None, cols: list[str], t_start: float | None, t_end: float | None,
            dt_manual: float | None) -> tuple[np.ndarray, np.ndarray, list[str]]:
    names, M = tab["columns"], tab["data"]
    if not cols:
        raise ChaosError("En az bir sütun seçin.")
    for c in cols + ([time_col] if time_col else []):
        if c not in names:
            raise ChaosError(f"Sütun bulunamadı: {c}")
    X = M[:, [names.index(c) for c in cols]].astype(float)
    t = M[:, names.index(time_col)].astype(float) if time_col else np.arange(len(X), dtype=float) * (dt_manual or 1.0)
    ok = np.all(np.isfinite(X), axis=1) & np.isfinite(t)
    X, t = X[ok], t[ok]
    o = np.argsort(t, kind="stable")
    t, X = t[o], X[o]
    keep = np.concatenate([[True], np.diff(t) > 0])
    t, X = t[keep], X[keep]
    if t_start is not None:
        X, t = X[t >= t_start], t[t >= t_start]
    if t_end is not None:
        X, t = X[t <= t_end], t[t <= t_end]
    if len(t) < 100:
        raise ChaosError("Yetersiz veri: en az 100 satır gerekli.")
    if time_col and dt_manual:
        t = t[0] + (t - t[0]) * (dt_manual / float(np.median(np.diff(t))))
    t, X, res = _resample_uniform(t, X)
    warn = ["Zaman adımları eşit değil → eşit aralığa yeniden örneklendi."] if res else []
    return t, X, warn


def nonlinear_analysis(
    tab: dict[str, Any], time_col: str | None, cols: list[str], col: str | None = None,
    use_state: bool = False, is_map: bool = False, tau: int | None = None, m: int | None = None,
    theiler: int | None = None, rr: float = 0.05, eps: float | None = None, n_rqa: int = 1500,
    t_start: float | None = None, t_end: float | None = None, dt_manual: float | None = None,
) -> dict[str, Any]:
    t, X, warnings = _series(tab, time_col, cols, t_start, t_end, dt_manual)
    if len(t) > 400_000:
        s = int(math.ceil(len(t) / 400_000))
        t, X = t[::s], X[::s]
        warnings.append(f"Veri çok uzun → her {s}. örnek alındı.")
    dt = float(np.median(np.diff(t)))
    step = 1.0 if is_map else dt
    j = cols.index(col) if col in cols else 0
    x = X[:, j]
    progress.report(0.05, "embedding")
    mis, tau_auto = ami_curve(x, 200 if not is_map else 20)
    tau_use = int(tau or (1 if is_map else tau_auto))
    m_auto, fnn = fnn_dim(x, tau_use, m_max=10)
    m_use = int(m or max(2, m_auto))
    state = bool(use_state and X.shape[1] >= 2)
    P = X if state else embed(x, m_use, tau_use)
    per = mean_period(x, step)
    th_auto = max(10, tau_use * m_use if not state else 10, int(per / step) if per else 0)
    th = int(theiler if theiler is not None else th_auto)
    th = min(th, max(1, len(P) // 10))
    progress.report(0.25, "lyapunov")
    ros = rosenstein(P, step, max(th, 1))
    progress.report(0.5, "rqa")
    rq = rqa(P, theiler=th, rr_target=rr, eps=eps, n_max=n_rqa)
    progress.report(0.85, "pe")
    pe = pe_profile(x, tau_use)
    if pe["window"]["idx"]:
        pe["window"]["t"] = [fnum(float(t[i]), 6) for i in pe["window"]["idx"]]
    idx = np.unique(np.linspace(0, len(t) - 1, min(len(t), 6000)).astype(int))
    proj = {"a": clean(P[: len(P), 0][:: max(1, len(P) // 6000)]),
            "b": clean(P[:, 1][:: max(1, len(P) // 6000)]) if P.shape[1] > 1 else None,
            "c": clean(P[:, 2][:: max(1, len(P) // 6000)]) if P.shape[1] > 2 else None}
    lam = ros.get("lambda_max") if ros.get("available") else None
    det = rq.get("DET") if rq.get("available") else None
    pe5 = pe["values"][2]
    notes = []
    if lam is not None:
        notes.append("λ > 0: yakın yörüngeler üstel ayrışıyor" if lam > 0.01 * (1 if is_map else 1) else "λ ≈ 0 / < 0: üstel ayrışma yok")
    if det is not None:
        notes.append("DET yüksek: deterministik yapı" if det > 0.7 else "DET düşük: gürültü / stokastik baskın" if det < 0.3 else "DET orta düzey")
    if lam is not None and lam > 0.01 and det is not None and det < 0.3:
        notes.append("Uyarı: gürültü de λ > 0 verir; düşük DET ile birlikte kaos kanıtı sayılmaz")
    if pe5 is not None:
        notes.append("PE ≈ 1: beyaz gürültüye yakın düzensizlik" if pe5 > 0.95 else "PE düşük: düzenli / periyodik" if pe5 < 0.4 else "PE orta: karmaşık ama yapılı")
    return {
        "col": cols[j], "cols": cols, "state_space": state, "is_map": is_map, "n": int(len(t)), "dt": fnum(dt),
        "tau": tau_use, "tau_auto": tau_auto, "tau_time": fnum(tau_use * step), "m": m_use, "m_auto": m_auto,
        "ami": [fnum(v, 5) for v in mis], "fnn": [fnum(v, 4) for v in fnn], "theiler": th,
        "lyapunov": ros, "rqa": rq, "pe": pe, "proj": proj,
        "series": {"t": clean(t[idx]), "x": clean(x[idx])}, "notes": notes, "warnings": warnings,
    }


# =========================================================================== 3) gecikmeli / kesirli sistemler
class _SpecialSystem:
    def __init__(self, equations: list[str], params: str) -> None:
        eqs = [e.strip() for e in equations if e is not None and str(e).strip()]
        if not 1 <= len(eqs) <= 6:
            raise ChaosError("1–6 denklem girin.")
        self.dim = len(eqs)
        self.var_names = state_names(self.dim)
        self.vars = sp.symbols(" ".join(self.var_names), real=True, seq=True)
        self.dvars = sp.symbols(" ".join(f"{v}_d" for v in self.var_names), real=True, seq=True)
        self.params = parse_params(params)
        psy = {k: sp.Symbol(k, real=True) for k in self.params}
        local: dict[str, Any] = dict(FUNCTIONS)
        local.update(dict(zip(self.var_names, self.vars)))
        local.update({f"{v}_d": s for v, s in zip(self.var_names, self.dvars)})
        local["t"] = T_SYM
        local.update(psy)
        allowed = set(self.vars) | set(self.dvars) | set(psy.values()) | {T_SYM}
        exprs = []
        for n, e in zip(self.var_names, eqs):
            if not ALLOWED_PATTERN.match(e) or "__" in e:
                raise ChaosError(f"d{n}/dt denkleminde geçersiz karakter var.")
            try:
                ex = sp.sympify(parse_expr(e, local_dict=local, transformations=TRANSFORMS))
            except Exception as exc:  # noqa: BLE001
                raise ChaosError(f"d{n}/dt = '{e}' ayrıştırılamadı: {exc}") from exc
            bad = ex.free_symbols - allowed
            if bad:
                raise ChaosError(f"d{n}/dt denkleminde tanımsız sembol(ler): {', '.join(sorted(map(str, bad)))}")
            exprs.append(ex.subs({psy[k]: v for k, v in self.params.items()}))
        self.exprs = exprs
        self.delayed = any(ex.free_symbols & set(self.dvars) for ex in exprs)
        self._f = sp.lambdify((T_SYM, *self.vars, *self.dvars), exprs, modules="numpy", cse=True)

    def f(self, t: float, x: np.ndarray, xd: np.ndarray) -> np.ndarray:
        return np.asarray(self._f(t, *x, *xd), dtype=float)


def simulate_dde(s: _SpecialSystem, ic: np.ndarray, tau: float, t_max: float, dt: float) -> tuple[np.ndarray, np.ndarray, float]:
    if tau <= 0:
        raise ChaosError("Gecikme τ > 0 olmalı.")
    L = max(1, int(round(tau / dt)))
    dt = tau / L  # τ/Δt tam sayı
    n = int(round(t_max / dt))
    if n > 4_000_000:
        raise ChaosError("Çok fazla adım: Δt'yi büyütün veya t_max'ı küçültün.")
    Y = np.empty((n + 1, s.dim))
    Y[0] = ic

    def hist(k: float) -> np.ndarray:  # k: adım indeksi (yarım olabilir), k ≤ 0 → sabit geçmiş
        if k <= 0:
            return ic
        a = int(math.floor(k))
        if a == k:
            return Y[a]
        return 0.5 * (Y[a] + Y[a + 1])

    with np.errstate(all="ignore"):
        for i in range(n):
            t = i * dt
            x = Y[i]
            k1 = s.f(t, x, hist(i - L))
            k2 = s.f(t + dt / 2, x + dt / 2 * k1, hist(i - L + 0.5))
            k3 = s.f(t + dt / 2, x + dt / 2 * k2, hist(i - L + 0.5))
            k4 = s.f(t + dt, x + dt * k3, hist(i - L + 1))
            Y[i + 1] = x + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
            if not np.all(np.isfinite(Y[i + 1])) or np.max(np.abs(Y[i + 1])) > 1e8:
                Y = Y[: i + 1]
                break
            if i % 2000 == 0:
                progress.report(0.8 * i / n)
    return np.arange(len(Y)) * dt, Y, dt


def simulate_fractional(s: _SpecialSystem, ic: np.ndarray, q: list[float], t_max: float, dt: float,
                        memory: int) -> tuple[np.ndarray, np.ndarray]:
    """Caputo D^q x = f(x, t), Grünwald–Letnikov açık şeması (kısa bellek ilkesi ile)."""
    if any(not 0 < v <= 1 for v in q):
        raise ChaosError("Kesirli mertebe 0 < q ≤ 1 olmalı.")
    n = int(round(t_max / dt))
    if n > 400_000:
        raise ChaosError("Çok fazla adım (≤ 400 000): Δt'yi büyütün veya t_max'ı küçültün.")
    Lm = int(min(n, memory))
    qv = np.asarray(q, dtype=float)
    C = np.empty((Lm + 1, s.dim))
    C[0] = 1.0
    for j in range(1, Lm + 1):
        C[j] = (1.0 - (1.0 + qv) / j) * C[j - 1]
    hq = dt ** qv
    Z = np.zeros((n + 1, s.dim))  # z = x - x0
    with np.errstate(all="ignore"):
        for k in range(1, n + 1):
            x_prev = Z[k - 1] + ic
            fx = s.f((k - 1) * dt, x_prev, x_prev)
            m = min(k, Lm)
            mem = np.einsum("ij,ij->j", C[1: m + 1], Z[k - 1: k - m - 1 if k - m - 1 >= 0 else None: -1])
            Z[k] = fx * hq - mem
            if not np.all(np.isfinite(Z[k])) or np.max(np.abs(Z[k])) > 1e8:
                Z = Z[:k]
                break
            if k % 1000 == 0:
                progress.report(0.8 * k / n)
    return np.arange(len(Z)) * dt, Z + ic


def special_analysis(equations: list[str], params: str, initial: list[float], kind: str, tau: float = 1.0,
                     q: str = "0.98", t_max: float = 200.0, dt: float = 0.01, transient: float = 0.0,
                     memory: int = 20000) -> dict[str, Any]:
    s = _SpecialSystem(equations, params)
    ic = np.asarray([float(v) for v in initial[: s.dim]], dtype=float)
    if ic.size != s.dim:
        raise ChaosError(f"{s.dim} adet başlangıç koşulu gerekli.")
    if dt <= 0 or t_max <= dt:
        raise ChaosError("t_max > Δt > 0 olmalı.")
    warnings: list[str] = []
    if kind == "dde":
        if not s.delayed:
            warnings.append("Denklemlerde gecikmeli değişken (x_d, y_d, …) yok: sistem sıradan ODE olarak çözüldü.")
        t, Y, dt = simulate_dde(s, ic, tau, t_max, dt)
        label = f"DDE · τ = {fnum(tau, 6)}"
    elif kind == "frac":
        if s.delayed:
            raise ChaosError("Kesirli modda gecikmeli değişken (…_d) kullanılamaz.")
        try:
            qs = [float(v) for v in str(q).replace(";", ",").split(",") if v.strip()]
        except ValueError as exc:
            raise ChaosError("Mertebe q sayı(lar) olmalı, ör. 0.95 veya 0.95, 0.95, 0.9") from exc
        if len(qs) == 1:
            qs = qs * s.dim
        if len(qs) != s.dim:
            raise ChaosError(f"{s.dim} adet mertebe gerekli (veya tek değer).")
        t, Y = simulate_fractional(s, ic, qs, t_max, dt, memory)
        label = "Kesirli (Caputo) · q = " + ", ".join(str(fnum(v, 4)) for v in qs)
        if memory < int(round(t_max / dt)):
            warnings.append(f"Kısa bellek ilkesi: son {memory} adım ({fnum(memory * dt, 5)} zaman birimi) kullanıldı.")
    else:
        raise ChaosError("Tür 'dde' veya 'frac' olmalı.")
    diverged = len(t) < int(round(t_max / dt)) + 1
    if diverged:
        warnings.append(f"Yörünge t ≈ {fnum(float(t[-1]), 5)} civarında ıraksadı.")
    progress.report(0.85, "lyapunov")
    keep = t >= transient
    tt, YY = t[keep], Y[keep]
    lyap = {"available": False, "reason": "too_short"}
    emb = None
    per_s = None
    if len(tt) >= 500 and not diverged:
        sub = max(1, len(tt) // 20000)
        Ys, ts = YY[::sub], tt[::sub]
        ds = float(ts[1] - ts[0]) if len(ts) > 1 else dt
        x = Ys[:, 0]
        mis, tau_e = ami_curve(x, 200)
        m_e, _ = fnn_dim(x, tau_e, m_max=8)
        m_e = max(3 if s.delayed else 2, m_e)
        P = Ys if (s.dim >= 3 and not s.delayed) else embed(x, m_e, tau_e)
        emb = {"tau": tau_e, "m": m_e, "state": bool(s.dim >= 3 and not s.delayed)}
        lyap = rosenstein(P, ds, max(10, tau_e * (m_e - 1)))
        per_s = mean_period(x, ds)
    idx = np.unique(np.linspace(0, len(t) - 1, min(len(t), 15000)).astype(int))
    lam = lyap.get("lambda_max") if lyap.get("available") else None
    if diverged:
        verdict = "Iraksak"
    elif lam is None:
        verdict = "Belirsiz"
    elif lam > 0 and lam * (per_s or 1.0) > 0.05:
        verdict = "Kaotik (λ > 0, veriden)"
    else:
        verdict = "Düzenli (λ ≈ 0)"
    return {
        "kind": kind, "label": label, "variables": s.var_names, "dt": fnum(dt), "t_max": t_max, "transient": transient,
        "n_points": int(len(t)), "t": clean(t[idx]), "states": [clean(Y[idx, i]) for i in range(s.dim)],
        "lyapunov": lyap, "embedding": emb, "mean_period": fnum(per_s) if per_s else None, "verdict": verdict, "diverged": diverged, "warnings": warnings,
        "latex": [(rf"D^{{q}} {v}" if kind == "frac" else rf"\dot{{{v}}}") + " = " + sp.latex(e)
                  for v, e in zip(s.var_names, s.exprs)],
    }


SPECIAL_PRESETS: dict[str, dict[str, Any]] = {
    "mackey_glass": {"name": "Mackey–Glass (gecikmeli, 1B)", "kind": "dde", "equations": ["beta*x_d/(1 + x_d^n) - gamma*x"],
                     "params": "beta=0.2, gamma=0.1, n=10", "initial": [1.2], "tau": 17.0, "t_max": 3000.0, "dt": 0.1,
                     "transient": 300.0},
    "ikeda_dde": {"name": "Ikeda gecikmeli sistemi (1B)", "kind": "dde", "equations": ["-x + mu*sin(x_d)"],
                  "params": "mu=4", "initial": [0.5], "tau": 5.0, "t_max": 800.0, "dt": 0.02, "transient": 100.0},
    "frac_lorenz": {"name": "Kesirli Lorenz (q = 0.99)", "kind": "frac", "equations": ["sigma*(y - x)", "x*(rho - z) - y", "x*y - beta*z"],
                    "params": "sigma=10, rho=28, beta=8/3", "initial": [1.0, 1.0, 1.0], "q": "0.99", "t_max": 60.0, "dt": 0.005,
                    "transient": 10.0},
    "frac_chen": {"name": "Kesirli Chen (q = 0.9)", "kind": "frac", "equations": ["a*(y - x)", "(c - a)*x - x*z + c*y", "x*y - b*z"],
                  "params": "a=35, b=3, c=28", "initial": [-9.0, -5.0, 14.0], "q": "0.9", "t_max": 40.0, "dt": 0.002,
                  "transient": 5.0},
}


# =========================================================================== 4) zorlamalı sistemler
FORCED_PRESETS: dict[str, dict[str, Any]] = {
    "duffing": {
        "name": "Zorlamalı Duffing Osilatörü (otonom değil)",
        "equations": ["y", "-delta*y - alpha*x - beta*x^3 + gamma*cos(omega*t)"],
        "params": "delta=0.3, alpha=-1, beta=1, gamma=0.5, omega=1.2",
        "initial": [1.0, 0.0], "t_max": 300.0, "dt": 0.01, "delta0": 1e-5,
        "lyap_t": 1500.0, "lyap_dt": 0.01, "lyap_transient": 100.0,
        "bif": {"param": "gamma", "min": 0.2, "max": 0.65, "steps": 200, "var": "x", "t_transient": 200.0, "t_total": 400.0, "dt": 0.02},
        "axes": ["x", "y", "x"],
        "poincare": {"var": "t", "value": 5.235987755982989, "dir": 1, "t_transient": 100.0, "t_max": 30000.0},
        "basin": {"a": "x", "b": "y", "a_range": [-2, 2], "b_range": [-2, 2], "res": 60, "t": 60.0, "dt": 0.02, "override": "gamma=0.2"},
    },
    "vdp_forced": {
        "name": "Zorlamalı Van der Pol (otonom değil)",
        "equations": ["y", "mu*(1 - x^2)*y - x + A*sin(omega*t)"],
        "params": "mu=8.53, A=1.2, omega=0.6283185307",
        "initial": [0.1, 0.1], "t_max": 400.0, "dt": 0.01, "delta0": 1e-5,
        "lyap_t": 2000.0, "lyap_dt": 0.01, "lyap_transient": 100.0,
        "bif": {"param": "A", "min": 0.5, "max": 2.0, "steps": 150, "var": "x", "t_transient": 300.0, "t_total": 600.0, "dt": 0.01},
        "axes": ["x", "y", "x"],
        "poincare": {"var": "t", "value": 10.0, "dir": 1, "t_transient": 200.0, "t_max": 40000.0},
        "basin": {"a": "x", "b": "y", "a_range": [-3, 3], "b_range": [-10, 10], "res": 50, "t": 100.0, "dt": 0.01, "override": ""},
    },
    "ueda": {
        "name": "Ueda Osilatörü (zorlamalı, otonom değil)",
        "equations": ["y", "-k*y - x^3 + B*cos(t)"],
        "params": "k=0.05, B=7.5",
        "initial": [2.5, 0.0], "t_max": 300.0, "dt": 0.01, "delta0": 1e-5,
        "lyap_t": 1500.0, "lyap_dt": 0.01, "lyap_transient": 100.0,
        "bif": {"param": "B", "min": 5.0, "max": 12.0, "steps": 150, "var": "x", "t_transient": 300.0, "t_total": 500.0, "dt": 0.02},
        "axes": ["x", "y", "x"],
        "poincare": {"var": "t", "value": 6.283185307179586, "dir": 1, "t_transient": 100.0, "t_max": 30000.0},
        "basin": {"a": "x", "b": "y", "a_range": [-4, 4], "b_range": [-6, 6], "res": 50, "t": 100.0, "dt": 0.02, "override": ""},
    },
}
for _k, _v in FORCED_PRESETS.items():
    PRESETS.setdefault(_k, _v)


def _strobe(self: ChaosSystem, ic, period: float, t_transient: float, t_max: float, max_points: int,
            from_t: float | None, from_state) -> dict[str, Any]:
    from scipy.integrate import solve_ivp

    if period <= 0:
        raise ChaosError("Stroboskopik kesit için periyot c > 0 olmalı (ör. 2π/ω).")
    if from_state is not None:
        t0 = float(from_t)
        x = np.asarray(from_state, dtype=float)
    else:
        t0 = 0.0
        x = np.asarray(ic, dtype=float)
    k0 = int(math.ceil(max(t_transient, t0) / period - 1e-9))
    k1 = int(math.floor(t_max / period + 1e-9))
    if k1 - k0 < 1:
        raise ChaosError("Süre en az bir periyot içermeli.")
    if k1 - k0 + 1 > max_points:
        k1 = k0 + max_points - 1
    times = np.arange(k0, k1 + 1) * period
    pts = []
    tt = t0
    n_seg = max(1, min(50, len(times) // 20))
    chunks = np.array_split(times, n_seg)
    status = 0
    with np.errstate(all="ignore"):
        for ci, ch in enumerate(chunks):
            if not len(ch):
                continue
            sol = solve_ivp(self.rhs, (tt, float(ch[-1])), x, method="DOP853", t_eval=ch[ch >= tt],
                            rtol=1e-9, atol=1e-11)
            if sol.status != 0 or not sol.y.shape[1] or not np.all(np.isfinite(sol.y)) or np.max(np.abs(sol.y)) > 1e8:
                status = 1
                break
            pts.append(sol.y.T)
            x, tt = sol.y[:, -1], float(sol.t[-1])
            progress.report((ci + 1) / n_seg)
    P = np.concatenate(pts) if pts else np.empty((0, self.dim))
    tev = times[: len(P)]
    return {
        "plane_var": "t", "plane_value": period, "direction": 1, "n_points": int(len(P)), "stroboscopic": True,
        "points": {v: clean(P[:, i]) for i, v in enumerate(self.var_names)}, "t": clean(tev),
        "others": list(self.var_names), "mean_return_time": fnum(period), "diverged": bool(status == 1),
        "truncated": False, "t_transient": t_transient, "t_max": float(tev[-1]) if len(tev) else t_max,
        "from_t": float(from_t) if from_state is not None else None,
        "final": [float(tt), [float(v) for v in x]] if status == 0 and len(P) else None,
    }


_orig_poincare = ChaosSystem.poincare


def _poincare(self: ChaosSystem, ic, plane_var, plane_value, direction, t_transient, t_max, max_points=20000,
              from_t=None, from_state=None):  # noqa: ANN001, ANN202
    if plane_var == "t":
        return _strobe(self, ic, float(plane_value), float(t_transient), float(t_max), int(max_points), from_t, from_state)
    return _orig_poincare(self, ic, plane_var, plane_value, direction, t_transient, t_max, max_points=max_points,
                          from_t=from_t, from_state=from_state)


ChaosSystem.poincare = _poincare  # type: ignore[method-assign]
