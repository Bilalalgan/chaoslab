"""Uzun analizler için ilerleme bildirimi (arka plan işleri).

Motorlar `report(frac)` çağırır; geri çağırma yoksa (doğrudan HTTP isteği) maliyet ~0.
`span(a, b)` iç içe aşamaları üst aralığa eşler: span(0.5, 0.9) içinde report(0.5) → 0.7.
"""
from __future__ import annotations

from contextlib import contextmanager
from typing import Callable, Iterator

_cb: Callable[[float, str | None], None] | None = None
_stack: list[tuple[float, float]] = [(0.0, 1.0)]


def set_callback(cb: Callable[[float, str | None], None] | None) -> None:
    global _cb
    _cb = cb
    _stack[:] = [(0.0, 1.0)]


def active() -> bool:
    return _cb is not None


def report(frac: float, msg: str | None = None) -> None:
    if _cb is None:
        return
    lo, hi = _stack[-1]
    f = 0.0 if frac != frac else max(0.0, min(1.0, float(frac)))
    _cb(lo + (hi - lo) * f, msg)


@contextmanager
def span(a: float, b: float, msg: str | None = None) -> Iterator[None]:
    lo, hi = _stack[-1]
    _stack.append((lo + (hi - lo) * a, lo + (hi - lo) * b))
    try:
        report(0.0, msg)
        yield
    finally:
        _stack.pop()
        report_raw = _cb
        if report_raw is not None:
            report_raw(lo + (hi - lo) * b, None)
