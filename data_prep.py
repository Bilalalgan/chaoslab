"""
ChaosLab - Gerçek veri hazırlama (ham CSV / Excel → kaos analizine hazır zaman serisi)
====================================================================================
Adımlar (sırayla):
  1. Zaman ekseni   : tarih/saat sütunu → göreli zaman (s / dk / saat / gün; otomatik birim)
  2. Sütun seçimi   : sayısal, sabit olmayan sütunlar
  3. Eksik değerler : doğrusal enterpolasyon (veya satır atma); eşit aralığa yeniden örnekleme
  4. Aykırı değerler: |z| > k olanlar kırpılır (winsorize)
  5. Toplama        : k örneklik blok ortalaması (ör. saatlik → günlük için 24)
  6. Mevsimsellik   : periyot p için faz ortalaması profili çıkarılır (ör. saatlik veride p = 24)
  7. Trend          : doğrusal trend çıkarma veya birinci fark
  8. Düzgünleştirme : hareketli ortalama (isteğe bağlı)
  9. Ölçekleme      : z-skor veya min–maks
Her adım rapora yazılır; otomatik öneri (suggest_options) veriye bakarak ayarları seçer.
"""
from __future__ import annotations

import csv
import io
import math
from typing import Any

import numpy as np

from chaos_engine import ChaosError

UNITS = {"s": 1.0, "min": 60.0, "h": 3600.0, "day": 86400.0}
UNIT_TR = {"s": "saniye", "min": "dakika", "h": "saat", "day": "gün", "raw": "ham"}

DEFAULTS: dict[str, Any] = {
    "time_unit": "auto",   # auto | s | min | h | day | raw
    "fill": "interp",      # interp | drop
    "outlier_z": 0.0,      # 0: kapalı, aksi hâlde |z| eşiği
    "aggregate": 1,        # blok ortalaması (örnek sayısı)
    "deseason": 0,         # 0: kapalı, p > 1: periyot (örnek), -1: otomatik
    "detrend": "none",     # none | linear | diff
    "smooth": 0,           # hareketli ortalama penceresi (0: kapalı)
    "normalize": "none",   # none | zscore | minmax
}


def _f(v: Any, d: int = 6) -> Any:
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return float(f"{v:.{d}g}") if math.isfinite(v) else None


def is_epoch(t: np.ndarray) -> bool:
    """Tarih sütunları okunurken epoch saniyesine çevrilir (≈ 1e9)."""
    t = t[np.isfinite(t)]
    return len(t) > 1 and float(np.median(t)) > 3e8


def auto_unit(t: np.ndarray) -> str:
    if not is_epoch(t):
        return "raw"
    d = np.diff(np.sort(t[np.isfinite(t)]))
    d = d[d > 0]
    if not len(d):
        return "s"
    med = float(np.median(d))
    if med >= 86400 * 0.99:
        return "day"
    if med >= 3600 * 0.99:
        return "h"
    if med >= 60 * 0.99:
        return "min"
    return "s"


def _acf(x: np.ndarray, max_lag: int) -> np.ndarray:
    x = x - x.mean()
    n = len(x)
    f = np.fft.rfft(x, 2 * n)
    ac = np.fft.irfft(f * np.conj(f))[: max_lag + 1]
    return ac / (ac[0] or 1.0)


def detect_period(x: np.ndarray, max_lag: int | None = None) -> tuple[int, float]:
    """ACF'nin ilk sıfır geçişinden sonraki en yüksek tepesi → (periyot, ACF değeri)."""
    n = len(x)
    max_lag = max_lag or min(n // 4, 1000)
    if max_lag < 4:
        return 0, 0.0
    ac = _acf(np.asarray(x, float), max_lag)
    neg = np.nonzero(ac < 0)[0]
    start = int(neg[0]) if len(neg) else 2
    if start >= max_lag - 1:
        return 0, 0.0
    seg = ac[start:]
    pk = np.nonzero((seg[1:-1] > seg[:-2]) & (seg[1:-1] >= seg[2:]))[0] + 1
    if not len(pk):
        return 0, 0.0
    j = pk[np.argmax(seg[pk])]
    return int(start + j), float(seg[j])


_CAL_PERIODS = [60.0, 3600.0, 86400.0, 7 * 86400.0, 365.2425 * 86400.0 / 12, 365.2425 * 86400.0]


def _is_calendar_period(sec: float) -> bool:
    """Periyot (saniye) dakika/saat/gün/hafta/ay/yıl ile ≈ eşleşiyor mu (±%5)."""
    return sec > 0 and any(abs(sec / c - 1) <= 0.05 for c in _CAL_PERIODS)


def choose_period(X: np.ndarray) -> tuple[int, float]:
    """Sütunlar üzerinden ortak periyot seçimi → (periyot, ortalama ACF). Yoksa (0, 0)."""
    n = X.shape[0]
    if n < 16:
        return 0, 0.0
    max_lag = min(n // 4, 1000)
    D = np.diff(X, axis=0)
    acd = [_acf(D[:, j], max_lag) for j in range(X.shape[1])]
    acx = [_acf(X[:, j], max_lag) for j in range(X.shape[1])]
    cands = set()
    for j in range(X.shape[1]):
        for s in (X[:, j], D[:, j]):
            p, _ = detect_period(s, max_lag)
            if p >= 2:
                cands.add(p)
    if not cands:
        return 0, 0.0
    score = {p: float(np.mean([a[p] for a in acd if p < len(a)])) for p in cands}
    best = max(score, key=score.get)
    for k in (4, 3, 2):
        if best % k == 0 and best // k >= 2:
            q = best // k
            sq = float(np.mean([a[q] for a in acd]))
            if sq >= 0.8 * score[best]:
                best = q
                score[best] = sq
                break
    if score[best] < 0.1:
        return 0, 0.0
    araw = float(np.mean([a[best] for a in acx]))
    return int(best), araw


def suggest_options(tab: dict[str, Any], time_col: str | None, cols: list[str]) -> dict[str, Any]:
    """Veriye bakarak hazırlama ayarı önerir (+ gerekçeler)."""
    names, M = tab["columns"], tab["data"]
    opts = dict(DEFAULTS)
    why: list[str] = []
    t = M[:, names.index(time_col)] if time_col in names else None
    calendar = t is not None and is_epoch(t)
    if calendar:
        u = auto_unit(t)
        opts["time_unit"] = u
        why.append(f"Zaman sütunu tarih/saat → göreli zaman, birim: {UNIT_TR[u]}.")
    X = M[:, [names.index(c) for c in cols if c in names]] if cols else np.zeros((0, 0))
    if X.size == 0:
        return {"options": opts, "why": why}
    miss = int(np.sum(~np.isfinite(X)))
    if miss:
        why.append(f"{miss} eksik değer → doğrusal enterpolasyon.")
    Xf = np.where(np.isfinite(X), X, np.nanmean(X, axis=0))
    z = np.abs((Xf - Xf.mean(0)) / (Xf.std(0) + 1e-300))
    n_out = int(np.sum(z > 6))
    if not calendar:
        # Simülasyon / laboratuvar verisi: dinamiği bozacak dönüşümler önerilmez
        # (sivri uçlar ve salınımlar sistemin kendisine ait olabilir).
        why.append("Zaman sütunu tarih değil → ham veri korunuyor (dönüşüm önerilmedi).")
        return {"options": opts, "why": why}
    if n_out:
        opts["outlier_z"] = 6.0
        why.append(f"{n_out} aykırı değer (|z| > 6) → kırpma.")
    # mevsimsellik: adaylar ham ve farkı alınmış serinin ACF tepeleri; skor = farkı alınmış
    # serilerin (yavaş trendden arınmış) ortalama ACF'si; taban periyot katlarına tercih edilir.
    p, a = choose_period(Xf)
    step = float(np.median(np.diff(t))) if t is not None and len(t) > 1 else 0.0
    if p and not _is_calendar_period(p * step):
        why.append(f"ACF tepesi {p} örnekte (ACF = {a:.2f}) ama takvim periyodu değil → "
                   "mevsimsellik çıkarılmadı (dinamiğin kendisine ait olabilir).")
        p = 0
    if p:
        opts["deseason"] = p
        unit = UNIT_TR.get(opts["time_unit"], "örnek")
        why.append(f"Belirgin periyodik bileşen: {p} örnek (ACF = {a:.2f}"
                   + (f", ≈ {p} {unit}" if opts["time_unit"] in UNITS else "") + ") → mevsimsellik çıkarma.")
    # trend
    tt = np.arange(len(Xf))
    r2s = []
    for j in range(Xf.shape[1]):
        c = np.polyfit(tt, Xf[:, j], 1)
        res = Xf[:, j] - np.polyval(c, tt)
        r2s.append(1 - res.var() / (Xf[:, j].var() + 1e-300))
    if max(r2s) > 0.05:
        opts["detrend"] = "linear"
        why.append(f"Doğrusal trend (R² en fazla {max(r2s):.2f}) → trend çıkarma.")
    if X.shape[1] > 1:
        opts["normalize"] = "zscore"
        why.append("Sütun ölçekleri farklı → z-skor normalizasyonu.")
    return {"options": opts, "why": why}


def _block_mean(x: np.ndarray, k: int) -> np.ndarray:
    n = (len(x) // k) * k
    return x[:n].reshape(-1, k, *x.shape[1:]).mean(axis=1)


def prepare(tab: dict[str, Any], time_col: str | None, cols: list[str], options: dict[str, Any] | None) -> tuple[dict[str, Any], dict[str, Any]]:
    """Seçilen sütunları hazırlar. Dönüş: (yeni tablo {"columns": ["t", ...], "data"}, rapor)."""
    o = {**DEFAULTS, **(options or {})}
    names, M = tab["columns"], tab["data"]
    if not cols:
        raise ChaosError("Hazırlama için en az bir sütun seçin.")
    for c in cols + ([time_col] if time_col else []):
        if c not in names:
            raise ChaosError(f"Sütun bulunamadı: {c}")
    steps: list[str] = []
    X = M[:, [names.index(c) for c in cols]].astype(float)
    n0 = len(X)
    if time_col:
        t = M[:, names.index(time_col)].astype(float)
    else:
        t = np.arange(n0, dtype=float)
    # 1. zaman ekseni
    unit = o["time_unit"]
    if unit == "auto":
        unit = auto_unit(t) if time_col else "raw"
    ok_t = np.isfinite(t)
    t, X = t[ok_t], X[ok_t]
    order = np.argsort(t, kind="stable")
    t, X = t[order], X[order]
    keep = np.concatenate([[True], np.diff(t) > 0])
    if np.sum(~keep):
        steps.append(f"{int(np.sum(~keep))} yinelenen zaman damgası atıldı.")
    t, X = t[keep], X[keep]
    if unit in UNITS:
        t0 = t[0]
        t = (t - t0) / UNITS[unit]
        steps.append(f"Zaman: göreli, birim {UNIT_TR[unit]} (t = 0 ilk satır).")
    # 2. sabit sütunlar
    const = [c for j, c in enumerate(cols) if np.nanstd(X[:, j]) == 0]
    if const:
        raise ChaosError(f"Sabit (değişmeyen) sütun: {', '.join(const)}")
    # 3. eksik değerler + eşit aralık
    miss = int(np.sum(~np.isfinite(X)))
    if miss:
        if o["fill"] == "drop":
            ok = np.all(np.isfinite(X), axis=1)
            t, X = t[ok], X[ok]
            steps.append(f"{miss} eksik değer içeren satırlar atıldı.")
        else:
            for j in range(X.shape[1]):
                m = np.isfinite(X[:, j])
                X[:, j] = np.interp(t, t[m], X[m, j])
            steps.append(f"{miss} eksik değer doğrusal enterpolasyonla dolduruldu.")
    if len(t) < 20:
        raise ChaosError("Hazırlama sonrası çok az satır kaldı.")
    d = np.diff(t)
    dt = float(np.median(d))
    if float(np.std(d)) > 0.01 * dt:
        tu = np.arange(t[0], t[-1] + 0.5 * dt, dt)
        X = np.column_stack([np.interp(tu, t, X[:, j]) for j in range(X.shape[1])])
        t = tu
        steps.append(f"Eşit olmayan aralıklar → Δt = {dt:g} ile yeniden örneklendi (boşluklar enterpole edildi).")
    # 4. aykırı değerler
    zk = float(o["outlier_z"] or 0)
    if zk > 0:
        mu, sd = X.mean(0), X.std(0) + 1e-300
        lo, hi = mu - zk * sd, mu + zk * sd
        n_out = int(np.sum((X < lo) | (X > hi)))
        X = np.clip(X, lo, hi)
        steps.append(f"Aykırı değerler: |z| > {zk:g} olan {n_out} değer kırpıldı.")
    # 5. toplama
    k = int(o["aggregate"] or 1)
    if k > 1:
        X = _block_mean(X, k)
        t = _block_mean(t, k)
        dt *= k
        steps.append(f"Toplama: {k} örneklik blok ortalaması (yeni Δt = {dt:g}).")
    # 6. mevsimsellik
    p = int(o["deseason"] or 0)
    if p == -1:
        p, _ = choose_period(X)
    if p > 1:
        if p >= len(X) // 3:
            raise ChaosError(f"Mevsimsellik periyodu ({p}) veri uzunluğuna göre çok büyük.")
        phase = np.arange(len(X)) % p
        prof = np.vstack([X[phase == i].mean(0) for i in range(p)])
        X = X - prof[phase]
        amp = np.ptp(prof, axis=0)
        steps.append(f"Mevsimsellik: {p} örneklik periyodik ortalama profil çıkarıldı (profil genliği: "
                     + ", ".join(f"{c}={_f(a, 3)}" for c, a in zip(cols, amp)) + ").")
    # 7. trend
    if o["detrend"] == "linear":
        tt = np.arange(len(X))
        for j in range(X.shape[1]):
            X[:, j] -= np.polyval(np.polyfit(tt, X[:, j], 1), tt)
        steps.append("Doğrusal trend çıkarıldı.")
    elif o["detrend"] == "diff":
        X = np.diff(X, axis=0)
        t = t[1:]
        steps.append("Birinci fark alındı: x(t) − x(t − Δt).")
    # 8. düzgünleştirme
    w = int(o["smooth"] or 0)
    if w > 1:
        ker = np.ones(w) / w
        X = np.column_stack([np.convolve(X[:, j], ker, mode="valid") for j in range(X.shape[1])])
        t = t[(w - 1) // 2: (w - 1) // 2 + len(X)]
        steps.append(f"{w} örneklik hareketli ortalama uygulandı.")
    # 9. ölçekleme
    if o["normalize"] == "zscore":
        X = (X - X.mean(0)) / (X.std(0) + 1e-300)
        steps.append("z-skor normalizasyonu (ortalama 0, std 1).")
    elif o["normalize"] == "minmax":
        X = (X - X.min(0)) / (np.ptp(X, axis=0) + 1e-300)
        steps.append("Min–maks ölçekleme (0–1).")
    out = {"columns": ["t", *cols], "data": np.column_stack([t, X]), "sheets": [], "sheet": None}
    report = {"steps": steps, "options": o, "time_unit": unit, "n_in": int(n0), "n_out": int(len(X)), "dt": _f(dt)}
    return out, report


def to_csv(tab: dict[str, Any]) -> str:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(tab["columns"])
    for row in tab["data"]:
        w.writerow([f"{v:.10g}" for v in row])
    return buf.getvalue()
