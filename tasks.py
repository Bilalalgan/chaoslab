"""İstek modelleri + analiz görev kayıt defteri.

Aynı görev hem doğrudan HTTP ucu (main.py) hem arka plan işi (jobs_worker.py) tarafından çalıştırılır.
"""
from __future__ import annotations

from typing import Any, Callable, Literal

from pydantic import BaseModel, Field

from chaos_engine import (
    basin_analysis, bifurcation_analysis, butterfly_window, compare_systems, full_analysis, lyapunov_extend,
    poincare_analysis, timeseries_window,
)
from data_engine import identify_system, load_table
from data_prep import is_epoch, prepare
from extra_engine import lyapunov_map_map, lyapunov_map_ode, nonlinear_analysis, special_analysis
from map_engine import (
    map_basin, map_bifurcation, map_butterfly_window, map_compare, map_full_analysis, map_lyapunov_extend, map_window,
)

WindowOutput = Literal["ts", "phase", "spectrum", "fractal"]

Method = Literal["DOP853", "RK45", "LSODA", "Radau"]


class AnalyzeRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    t_max: float = Field(100.0, gt=0)
    dt: float = Field(0.01, gt=0)
    delta0: float = Field(1e-5, gt=0, le=1)
    lyap_t: float = Field(300.0, gt=0)
    lyap_dt: float = Field(0.01, gt=0)
    lyap_transient: float = Field(20.0, ge=0)
    compute_lyapunov: bool = True
    method: Method = "DOP853"


class BifurcationRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    param: str
    p_min: float
    p_max: float
    steps: int = Field(200, ge=2)
    var: str = "x"
    t_transient: float = Field(50.0, ge=0)
    t_total: float = Field(150.0, gt=0)
    dt: float = Field(0.01, gt=0)


class PoincareRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    plane_var: str = "z"
    plane_value: float = 0.0
    direction: int = Field(1, ge=-1, le=1)
    t_transient: float = Field(50.0, ge=0)
    t_max: float = Field(1000.0, gt=0)
    from_t: float | None = None
    from_state: list[float] | None = Field(None, max_length=10)
    max_points: int = Field(20000, ge=100, le=500_000)


class BasinRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    var_a: str = "x"
    var_b: str = "y"
    a_min: float
    a_max: float
    b_min: float = 0.0
    b_max: float = 1.0
    res: int = Field(80, ge=10)
    t_total: float = Field(30.0, gt=0)
    dt: float = Field(0.01, gt=0)
    n_iter: int = Field(300, ge=10)
    override: str = ""


class CompareRequest(BaseModel):
    keys: list[str] = Field(..., min_length=1)


class WindowRequest(BaseModel):
    """Zaman aralığı inceleme (ODE): [t_start, t_end]; from_* verilirse o durumdan devam."""
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    t_start: float = Field(..., ge=0)
    t_end: float = Field(..., gt=0)
    dt: float = Field(0.01, gt=0)
    method: Method = "DOP853"
    from_t: float | None = None
    from_state: list[float] | None = Field(None, max_length=10)
    max_points: int = Field(12000, ge=1000, le=200_000)
    outputs: list[WindowOutput] = Field(default_factory=lambda: ["ts"], max_length=4)


class ButterflyWindowRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    delta0: float = Field(1e-5, gt=0, le=1)
    t_start: float = Field(..., ge=0)
    t_end: float = Field(..., gt=0)
    dt: float = Field(0.01, gt=0)
    method: Method = "DOP853"
    from_t: float | None = None
    from_state: list[float] | None = Field(None, max_length=10)
    from_state2: list[float] | None = Field(None, max_length=10)
    max_points: int = Field(8000, ge=1000, le=100_000)


class LyapResume(BaseModel):
    t: float
    t_start: float
    y: list[float] = Field(..., max_length=110)
    sums: list[float] = Field(..., max_length=10)
    renorm_time: float = 0.1


class LyapExtendRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    t_total: float = Field(..., gt=0)
    dt: float = Field(0.01, gt=0)
    resume: LyapResume | None = None
    initial: list[float] | None = Field(None, max_length=10)
    transient: float = Field(0.0, ge=0)


class MapAnalyzeRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    n_iter: int = Field(5000, ge=20)
    transient: int = Field(200, ge=0)
    delta0: float = Field(1e-8, gt=0, le=1)
    lyap_n: int = Field(20000, ge=10)
    compute_lyapunov: bool = True


class MapBifurcationRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    param: str
    p_min: float
    p_max: float
    steps: int = Field(800, ge=2)
    var: str = "x"
    transient: int = Field(500, ge=0)
    keep: int = Field(200, ge=1)


class MapWindowRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    n_start: int = Field(..., ge=0)
    n_end: int = Field(..., gt=0)
    from_n: int | None = None
    from_state: list[float] | None = Field(None, max_length=10)
    max_points: int = Field(12000, ge=1000, le=200_000)
    outputs: list[WindowOutput] = Field(default_factory=lambda: ["ts"], max_length=4)


class MapButterflyWindowRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    delta0: float = Field(1e-8, gt=0, le=1)
    n_start: int = Field(..., ge=0)
    n_end: int = Field(..., gt=0)
    from_n: int | None = None
    from_state: list[float] | None = Field(None, max_length=10)
    from_state2: list[float] | None = Field(None, max_length=10)
    max_points: int = Field(8000, ge=1000, le=100_000)


class MapLyapResume(BaseModel):
    n_done: int = Field(..., ge=0)
    x: list[float] = Field(..., max_length=10)
    Q: list[float] = Field(..., max_length=100)
    sums: list[float] = Field(..., max_length=10)


class MapLyapExtendRequest(BaseModel):
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    n_total: int = Field(..., gt=0)
    resume: MapLyapResume | None = None
    initial: list[float] | None = Field(None, max_length=10)
    transient: int = Field(0, ge=0)


class DataFileRequest(BaseModel):
    filename: str = Field(..., max_length=255)
    content: str = Field(..., description="Dosya içeriği (base64)")
    sheet: str | None = None


class PrepOptions(BaseModel):
    time_unit: Literal["auto", "raw", "s", "min", "h", "day"] = "auto"
    fill: Literal["interp", "drop"] = "interp"
    outlier_z: float = Field(0.0, ge=0)
    aggregate: int = Field(1, ge=1)
    deseason: int = Field(0, ge=-1)
    detrend: Literal["none", "linear", "diff"] = "none"
    smooth: int = Field(0, ge=0)
    normalize: Literal["none", "zscore", "minmax"] = "none"


class DataPrepareRequest(DataFileRequest):
    time_col: str | None = None
    cols: list[str] = Field(..., min_length=1)
    prep: PrepOptions = PrepOptions()


class DataIdentifyRequest(DataFileRequest):
    time_col: str | None = None
    state_cols: list[str] = Field(..., min_length=1, max_length=10)
    system_type: Literal["auto", "ode", "map"] = "auto"
    degree: int = Field(0, ge=0, le=8)
    trig: bool = False
    threshold: float | None = Field(None, gt=0)
    window: int | None = Field(None, ge=5)
    dt: float | None = Field(None, gt=0)
    t_start: float | None = None
    t_end: float | None = None
    embed_dim: int | None = Field(None, ge=2, le=4)
    prep: PrepOptions | None = None


class LyapMapRequest(BaseModel):
    """2-parametreli Lyapunov haritası (ODE: t_transient/t_total/dt; harita: transient/n_iter)."""
    equations: list[str] = Field(..., min_length=1, max_length=10)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=10)
    px: str
    x_min: float
    x_max: float
    nx: int = Field(60, ge=2, le=250)
    py: str
    y_min: float
    y_max: float
    ny: int = Field(60, ge=2, le=250)
    t_transient: float = Field(50.0, ge=0)
    t_total: float = Field(200.0, gt=0)
    dt: float = Field(0.01, gt=0)
    transient: int = Field(300, ge=0)
    n_iter: int = Field(1000, ge=10)


class SpecialRequest(BaseModel):
    """Gecikmeli (dde) veya kesirli mertebeden (frac) sistem."""
    equations: list[str] = Field(..., min_length=1, max_length=6)
    params: str = ""
    initial: list[float] = Field(..., min_length=1, max_length=6)
    kind: Literal["dde", "frac"] = "dde"
    tau: float = Field(1.0, gt=0)
    q: str = Field("0.98", max_length=80)
    t_max: float = Field(200.0, gt=0)
    dt: float = Field(0.01, gt=0)
    transient: float = Field(0.0, ge=0)
    memory: int = Field(20000, ge=100, le=400_000)


class DataNonlinearRequest(DataFileRequest):
    time_col: str | None = None
    cols: list[str] = Field(..., min_length=1, max_length=10)
    col: str | None = None
    use_state: bool = False
    is_map: bool = False
    tau: int | None = Field(None, ge=1, le=5000)
    m: int | None = Field(None, ge=1, le=12)
    theiler: int | None = Field(None, ge=0, le=100000)
    rr: float = Field(0.05, gt=0, lt=0.5)
    eps: float | None = Field(None, gt=0)
    n_rqa: int = Field(1500, ge=200, le=4000)
    dt: float | None = Field(None, gt=0)
    t_start: float | None = None
    t_end: float | None = None
    prep: PrepOptions | None = None


# --------------------------------------------------------------------------- görevler
def _ode_analyze(r: AnalyzeRequest) -> dict:
    return full_analysis(r.equations, r.params, r.initial, r.t_max, r.dt, r.delta0, r.lyap_t, r.lyap_dt,
                         r.lyap_transient, r.compute_lyapunov, r.method)


def _ode_bif(r: BifurcationRequest) -> dict:
    return bifurcation_analysis(r.equations, r.params, r.initial, r.param, r.p_min, r.p_max, r.steps, r.var,
                                r.t_transient, r.t_total, r.dt)


def _ode_pc(r: PoincareRequest) -> dict:
    return poincare_analysis(r.equations, r.params, r.initial, r.plane_var, r.plane_value, r.direction,
                             r.t_transient, r.t_max, r.from_t, r.from_state, r.max_points)


def _ode_basin(r: BasinRequest) -> dict:
    return basin_analysis(r.equations, r.params, r.initial, r.var_a, r.var_b, r.a_min, r.a_max, r.b_min, r.b_max,
                          r.res, r.t_total, r.dt, r.override)


def _ode_window(r: WindowRequest) -> dict:
    return timeseries_window(r.equations, r.params, r.initial, r.t_start, r.t_end, r.dt, r.method,
                             r.from_t, r.from_state, r.max_points, list(r.outputs))


def _ode_bfw(r: ButterflyWindowRequest) -> dict:
    return butterfly_window(r.equations, r.params, r.initial, r.delta0, r.t_start, r.t_end, r.dt, r.method,
                            r.from_t, r.from_state, r.from_state2, r.max_points)


def _ode_lyx(r: LyapExtendRequest) -> dict:
    return lyapunov_extend(r.equations, r.params, r.t_total, r.dt, r.resume.model_dump() if r.resume else None,
                           r.initial, r.transient)


def _map_bfw(r: MapButterflyWindowRequest) -> dict:
    return map_butterfly_window(r.equations, r.params, r.initial, r.delta0, r.n_start, r.n_end, r.from_n,
                                r.from_state, r.from_state2, r.max_points)


def _map_lyx(r: MapLyapExtendRequest) -> dict:
    return map_lyapunov_extend(r.equations, r.params, r.n_total, r.resume.model_dump() if r.resume else None,
                               r.initial, r.transient)


def _map_analyze(r: MapAnalyzeRequest) -> dict:
    return map_full_analysis(r.equations, r.params, r.initial, r.n_iter, r.transient, r.delta0, r.lyap_n,
                             r.compute_lyapunov)


def _map_bif(r: MapBifurcationRequest) -> dict:
    return map_bifurcation(r.equations, r.params, r.initial, r.param, r.p_min, r.p_max, r.steps, r.var,
                           r.transient, r.keep)


def _map_basin(r: BasinRequest) -> dict:
    return map_basin(r.equations, r.params, r.initial, r.var_a, r.var_b, r.a_min, r.a_max, r.b_min, r.b_max,
                     r.res, r.n_iter, r.override)


def _map_window(r: MapWindowRequest) -> dict:
    return map_window(r.equations, r.params, r.initial, r.n_start, r.n_end, r.from_n, r.from_state, r.max_points,
                      list(r.outputs))


def _data_identify(r: DataIdentifyRequest) -> dict:
    tab = load_table(r.filename, r.content, r.sheet)
    time_col, report = r.time_col, None
    epoch = bool(time_col and time_col in tab["columns"]
                 and is_epoch(tab["data"][:, tab["columns"].index(time_col)]))
    if r.prep is not None or epoch:
        # Tarih sütunu ham epoch saniyesiyle tanımlamaya girmesin: en azından göreli zamana çevrilir.
        tab, report = prepare(tab, time_col, list(r.state_cols), r.prep.model_dump() if r.prep else None)
        time_col = "t"
    res = identify_system(
        tab, time_col, r.state_cols, system_type=r.system_type, degree=r.degree, trig=r.trig,
        threshold=r.threshold, window=r.window, dt_manual=r.dt, t_start=r.t_start, t_end=r.t_end,
        embed_dim=r.embed_dim,
    )
    if report is not None:
        res["prep_report"] = report
        if r.prep is None:
            res.setdefault("warnings", []).insert(
                0, "Tarih sütunu göreli zamana çevrildi (" + report["time_unit"] + "). Gerçek veri için "
                "'Veri Hazırlama' panelinden mevsimsellik / trend / normalizasyon önerilerini uygulayın.")
    return res


def _lyapmap(r: LyapMapRequest, ode: bool) -> dict:
    if ode:
        return lyapunov_map_ode(r.equations, r.params, r.initial, r.px, r.x_min, r.x_max, r.nx, r.py, r.y_min, r.y_max,
                                r.ny, r.t_transient, r.t_total, r.dt)
    return lyapunov_map_map(r.equations, r.params, r.initial, r.px, r.x_min, r.x_max, r.nx, r.py, r.y_min, r.y_max,
                            r.ny, r.transient, r.n_iter)


def _special(r: SpecialRequest) -> dict:
    return special_analysis(r.equations, r.params, r.initial, r.kind, r.tau, r.q, r.t_max, r.dt, r.transient, r.memory)


def _data_nonlinear(r: DataNonlinearRequest) -> dict:
    tab = load_table(r.filename, r.content, r.sheet)
    time_col, report = r.time_col, None
    epoch = bool(time_col and time_col in tab["columns"]
                 and is_epoch(tab["data"][:, tab["columns"].index(time_col)]))
    if r.prep is not None or epoch:
        tab, report = prepare(tab, time_col, list(r.cols), r.prep.model_dump() if r.prep else None)
        time_col = "t"
    res = nonlinear_analysis(tab, time_col, list(r.cols), r.col, r.use_state, r.is_map, r.tau, r.m, r.theiler,
                             r.rr, r.eps, r.n_rqa, r.t_start, r.t_end, r.dt)
    if report is not None:
        res["prep_report"] = report
    return res


TASKS: dict[str, tuple[type[BaseModel], Callable[[Any], dict]]] = {
    "ode.analyze": (AnalyzeRequest, _ode_analyze),
    "ode.bifurcation": (BifurcationRequest, _ode_bif),
    "ode.poincare": (PoincareRequest, _ode_pc),
    "ode.basin": (BasinRequest, _ode_basin),
    "ode.compare": (CompareRequest, lambda r: compare_systems(r.keys)),
    "ode.window": (WindowRequest, _ode_window),
    "ode.butterfly": (ButterflyWindowRequest, _ode_bfw),
    "ode.lyapunov": (LyapExtendRequest, _ode_lyx),
    "map.analyze": (MapAnalyzeRequest, _map_analyze),
    "map.bifurcation": (MapBifurcationRequest, _map_bif),
    "map.basin": (BasinRequest, _map_basin),
    "map.compare": (CompareRequest, lambda r: map_compare(r.keys)),
    "map.window": (MapWindowRequest, _map_window),
    "map.butterfly": (MapButterflyWindowRequest, _map_bfw),
    "map.lyapunov": (MapLyapExtendRequest, _map_lyx),
    "data.identify": (DataIdentifyRequest, _data_identify),
    "ode.lyapmap": (LyapMapRequest, lambda r: _lyapmap(r, True)),
    "map.lyapmap": (LyapMapRequest, lambda r: _lyapmap(r, False)),
    "ode.special": (SpecialRequest, _special),
    "data.nonlinear": (DataNonlinearRequest, _data_nonlinear),
}


def validate(kind: str, params: dict) -> BaseModel:
    if kind not in TASKS:
        raise KeyError(kind)
    model, _ = TASKS[kind]
    return model.model_validate(params)


def run_task(kind: str, params: dict) -> dict:
    model, fn = TASKS[kind]
    return fn(model.model_validate(params))
