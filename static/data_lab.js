/* ChaosLab – Veriden sistem tanımlama (Excel / CSV → SINDy denklemleri + kaos göstergeleri) */
"use strict";

Object.assign(DICT.tr, {
  modeData: "Veriden Tanımlama",
  sampleGrpChaos: "Kaotik sistemler",
  sampleGrpRegular: "Kaotik olmayan sistemler",
  sampleGrpMap: "Ayrık haritalar",
  dataFile: "Veri Dosyası",
  dropHint: "Excel (.xlsx) veya CSV dosyasını sürükleyin ya da tıklayıp seçin",
  dropFormats: "Sütunlar: t (isteğe bağlı), x, y, z … · ayraç ve ondalık virgül otomatik",
  sampleData: "Örnek veri",
  noisePct: "Gürültü %",
  loadSample: "Yükle",
  downloadSample: "CSV indir",
  columns: "Sütunlar",
  sheet: "Sayfa",
  timeCol: "Zaman sütunu",
  noTimeCol: "— yok (satır indeksi) —",
  dtOverride: "Δt (boşsa zaman sütunundan)",
  stateCols: "Durum sütunları (sıra = x, y, z, w)",
  modelSettings: "Model Ayarları",
  systemType: "Sistem tipi",
  typeAuto: "Otomatik",
  typeOde: "Sürekli (ODE)",
  typeMap: "Ayrık (harita)",
  polyDegree: "Polinom derecesi",
  trigTerms: "sin / cos terimleri",
  threshold: "Seyreklik eşiği λ",
  sgWindow: "Türev penceresi",
  auto: "otomatik",
  tRange: "Zaman aralığı",
  embedDim: "Gömme boyutu (tek sütun)",
  identifyBtn: "Sistemi Tanımla",
  prepTitle: "Veri Hazırlama (gerçek veri)",
  prepOn: "Hazırlamayı uygula",
  prepAuto: "Otomatik öner",
  prepDl: "Hazır CSV indir",
  prepUnit: "Zaman birimi",
  unitRaw: "ham", unitS: "saniye", unitMin: "dakika", unitH: "saat", unitDay: "gün",
  prepFill: "Eksik değer",
  fillInterp: "enterpolasyon", fillDrop: "satırı at",
  prepOutlier: "Aykırı kırpma |z| (0 = yok)",
  prepAgg: "Toplama (blok)",
  prepSeason: "Mevsimsellik periyodu (0 yok, −1 oto)",
  prepDetrend: "Trend",
  detrendNone: "yok", detrendLinear: "doğrusal", detrendDiff: "birinci fark",
  prepSmooth: "Hareketli ort. (0 = yok)",
  prepNorm: "Normalizasyon",
  normNone: "yok", normZ: "z-skor", normMinMax: "min–max",
  prepHint: "Tarih sütunlu ham veriler (ör. ETTh1) için: göreli zaman, mevsimsellik / trend çıkarma ve ölçekleme. Simülasyon verisine dönüşüm önerilmez.",
  prepSuggestNone: "Öneri yok: veri olduğu gibi kullanılabilir.",
  prepApplied: "Uygulanan hazırlama",
  surrTitle: "Yerine koyma (surrogate) testi",
  surrNote: "H0: veri doğrusal-Gauss gürültü (aynı spektrum + dağılım, IAAFT). Orijinal veri 19 yerine koyma serisinin hepsinden daha öngörülebilirse deterministik yapı vardır (p = 0.05). Gürültü de 0–1 testinde K ≈ 1 ve λ > 0 verebildiği için bu test ayırt edicidir.",
  surrNA: "Test uygulanmadı (düzenli dinamik veya veri çok kısa).",
  surrRes: "Tahmin hatası: veri {e} · yerine koyma ort. {m} (min {mn}) · {s}σ · p = {p} → {v}",
  surrSig: "deterministik yapı VAR",
  surrNot: "gürültüden ayırt edilemiyor",
  dataHint: "SINDy: Ẋ = Θ(X)Ξ seyrek regresyonu. Türevler Savitzky–Golay ile, eşik ve pencere doğrulama hatasıyla otomatik seçilir.",
  kpiData: "Veri",
  kpiModel: "Model",
  kpiLamData: "λ_max (veri)",
  kpi01: "0–1 Testi K",
  tabEqs: "Tanımlanan Denklemler",
  tabFit: "Model – Veri Karşılaştırma",
  tabChaos: "Kaos Göstergeleri",
  tabData: "Veri Önizleme",
  identifiedEqs: "Tanımlanan Denklemler",
  presetMatch: "Bilinen Sistemle Eşleşme",
  coefTable: "Katsayılar Ξ",
  pareto: "Model seçimi: terim sayısı – doğrulama hatası",
  openInOde: "ODE laboratuvarında aç",
  openInMap: "Harita laboratuvarında aç",
  copyEqs: "Denklemleri kopyala",
  copied: "Kopyalandı.",
  trajCompare: "Zaman serisi: veri ve tanımlanan model (aynı başlangıç koşulu)",
  derivCompare: "Türev uyumu: veri ve Θ(X)Ξ",
  derivCompareMap: "Bir adım uyumu: x(n+1) veri ve model",
  attrCompare: "Çekici: veri ve model",
  rosenstein: "En büyük Lyapunov üssü (Rosenstein): ⟨ln d(t)⟩",
  zeroOne: "0–1 testi (Gottwald–Melbourne): p–q düzlemi",
  spectrumData: "Güç spektrumu (veri)",
  fnnPlot: "Yanlış en yakın komşu oranı (FNN)",
  colInfo: "Sütun bilgisi",
  preview: "İlk satırlar",
  noFile: "Dosya seçilmedi.",
  fileLoaded: "{name} · {n} satır · {c} sayısal sütun",
  statusIdent: "Tanımlanıyor…",
  statusIdentDone: "Tamamlandı ({s} s) · {n} örnek",
  errNoState: "En az bir durum sütunu seçin.",
  errNoFile: "Önce bir veri dosyası yükleyin.",
  errOldServer: "Sunucu eski sürümle çalışıyor (veri uç noktası yok). baslat.bat penceresini kapatıp yeniden açın, sonra sayfayı Ctrl+F5 ile yenileyin.",
  dataEmpty: "Bir Excel / CSV dosyası yükleyin veya örnek veri ile deneyin.",
  matchSame: "Veri büyük olasılıkla <b>{name}</b> sistemine ait (yapı ve parametreler uyumlu).",
  matchStruct: "Yapı <b>{name}</b> ile aynı; parametreler farklı.",
  matchPartial: "En yakın bilinen sistem: <b>{name}</b> (kısmi yapı benzerliği).",
  matchNone: "Hazır sistemlerden biriyle belirgin eşleşme yok — yeni / farklı bir sistem olabilir.",
  matchCol: "Sistem", structSim: "Yapı benzerliği", coefErr: "Katsayı hatası", estParams: "Kestirilen parametreler", varMap: "Değişken eşleşmesi",
  validTime: "Geçerli tahmin süresi",
  validTimeNote: "Kaotik sistemde küçük katsayı hataları bile yörüngeyi üstel ayrıştırır; bu nedenle uzun süreli örtüşme beklenmez. Asıl ölçüt türev uyumu (R²) ve çekici şeklidir.",
  lyapTimes: "Lyapunov zamanı",
  embedInfo: "Gömme: τ = {tau} örnek ({tt}), m = {m} (FNN)",
  r2: "R²", terms: "terim",
  data: "veri", model: "model",
  zeroOneNote: "K ≈ 1: kaotik, K ≈ 0: düzenli. Kaotik veride p–q yörüngesi Brown hareketi gibi dağılır, düzenli veride sınırlı kalır.",
  rosNote: "Doğrusal bölgenin eğimi λ_max'tır (1 / zaman birimi). Yatay doyum, ayrışmanın çekici boyutuna ulaştığını gösterir.",
  mappingNote: "Değişken eşleşmesi",
  lambdaSel: "λ", valErr: "doğrulama hatası",
  fnnOnlySingle: "Gömme analizi yalnızca tek sütunlu veride yapılır (çok değişkenli veride durum uzayı doğrudan kullanılır).",
});
Object.assign(DICT.en, {
  modeData: "Identify from Data",
  sampleGrpChaos: "Chaotic systems",
  sampleGrpRegular: "Non-chaotic systems",
  sampleGrpMap: "Discrete maps",
  dataFile: "Data File",
  dropHint: "Drop an Excel (.xlsx) or CSV file here, or click to choose",
  dropFormats: "Columns: t (optional), x, y, z … · delimiter and decimal comma auto-detected",
  sampleData: "Sample data",
  noisePct: "Noise %",
  loadSample: "Load",
  downloadSample: "Download CSV",
  columns: "Columns",
  sheet: "Sheet",
  timeCol: "Time column",
  noTimeCol: "— none (row index) —",
  dtOverride: "Δt (empty = from time column)",
  stateCols: "State columns (order = x, y, z, w)",
  modelSettings: "Model Settings",
  systemType: "System type",
  typeAuto: "Automatic",
  typeOde: "Continuous (ODE)",
  typeMap: "Discrete (map)",
  polyDegree: "Polynomial degree",
  trigTerms: "sin / cos terms",
  threshold: "Sparsity threshold λ",
  sgWindow: "Derivative window",
  auto: "auto",
  tRange: "Time range",
  embedDim: "Embedding dim (single column)",
  identifyBtn: "Identify System",
  prepTitle: "Data Preparation (real data)",
  prepOn: "Apply preparation",
  prepAuto: "Auto suggest",
  prepDl: "Download prepared CSV",
  prepUnit: "Time unit",
  unitRaw: "raw", unitS: "second", unitMin: "minute", unitH: "hour", unitDay: "day",
  prepFill: "Missing values",
  fillInterp: "interpolate", fillDrop: "drop row",
  prepOutlier: "Outlier clip |z| (0 = off)",
  prepAgg: "Aggregate (block)",
  prepSeason: "Seasonal period (0 off, −1 auto)",
  prepDetrend: "Trend",
  detrendNone: "none", detrendLinear: "linear", detrendDiff: "first difference",
  prepSmooth: "Moving avg. (0 = off)",
  prepNorm: "Normalization",
  normNone: "none", normZ: "z-score", normMinMax: "min–max",
  prepHint: "For raw data with a date column (e.g. ETTh1): relative time, seasonality / trend removal and scaling. No transforms are suggested for simulation data.",
  prepSuggestNone: "No suggestion: the data can be used as is.",
  prepApplied: "Applied preparation",
  surrTitle: "Surrogate data test",
  surrNote: "H0: the data is linear Gaussian noise (same spectrum + distribution, IAAFT). If the original is more predictable than all 19 surrogates there is deterministic structure (p = 0.05). Noise can also give K ≈ 1 in the 0–1 test and λ > 0, so this test is the discriminating one.",
  surrNA: "Test not applied (regular dynamics or data too short).",
  surrRes: "Prediction error: data {e} · surrogate mean {m} (min {mn}) · {s}σ · p = {p} → {v}",
  surrSig: "deterministic structure PRESENT",
  surrNot: "indistinguishable from noise",
  dataHint: "SINDy: sparse regression Ẋ = Θ(X)Ξ. Derivatives via Savitzky–Golay; threshold and window chosen automatically by validation error.",
  kpiData: "Data",
  kpiModel: "Model",
  kpiLamData: "λ_max (data)",
  kpi01: "0–1 Test K",
  tabEqs: "Identified Equations",
  tabFit: "Model vs Data",
  tabChaos: "Chaos Indicators",
  tabData: "Data Preview",
  identifiedEqs: "Identified Equations",
  presetMatch: "Match with Known Systems",
  coefTable: "Coefficients Ξ",
  pareto: "Model selection: number of terms vs validation error",
  openInOde: "Open in ODE lab",
  openInMap: "Open in Map lab",
  copyEqs: "Copy equations",
  copied: "Copied.",
  trajCompare: "Time series: data and identified model (same initial condition)",
  derivCompare: "Derivative fit: data and Θ(X)Ξ",
  derivCompareMap: "One-step fit: x(n+1) data and model",
  attrCompare: "Attractor: data and model",
  rosenstein: "Largest Lyapunov exponent (Rosenstein): ⟨ln d(t)⟩",
  zeroOne: "0–1 test (Gottwald–Melbourne): p–q plane",
  spectrumData: "Power spectrum (data)",
  fnnPlot: "False nearest neighbours (FNN)",
  colInfo: "Column info",
  preview: "First rows",
  noFile: "No file selected.",
  fileLoaded: "{name} · {n} rows · {c} numeric columns",
  statusIdent: "Identifying…",
  statusIdentDone: "Done ({s} s) · {n} samples",
  errNoState: "Select at least one state column.",
  errNoFile: "Load a data file first.",
  errOldServer: "The server is running the old version (no data endpoint). Close the baslat.bat window, start it again, then reload the page with Ctrl+F5.",
  dataEmpty: "Load an Excel / CSV file or try the sample data.",
  matchSame: "The data most likely comes from the <b>{name}</b> (structure and parameters agree).",
  matchStruct: "Same structure as <b>{name}</b>; parameters differ.",
  matchPartial: "Closest known system: <b>{name}</b> (partial structural similarity).",
  matchNone: "No clear match with the preset systems — this may be a new / different system.",
  matchCol: "System", structSim: "Structural similarity", coefErr: "Coefficient error", estParams: "Estimated parameters", varMap: "Variable mapping",
  validTime: "Valid prediction time",
  validTimeNote: "In a chaotic system even tiny coefficient errors separate trajectories exponentially, so long overlap is not expected. The real criteria are the derivative fit (R²) and the attractor shape.",
  lyapTimes: "Lyapunov times",
  embedInfo: "Embedding: τ = {tau} samples ({tt}), m = {m} (FNN)",
  r2: "R²", terms: "terms",
  data: "data", model: "model",
  zeroOneNote: "K ≈ 1: chaotic, K ≈ 0: regular. For chaotic data the p–q path spreads like Brownian motion; for regular data it stays bounded.",
  rosNote: "The slope of the linear region is λ_max (1 / time unit). The plateau shows the separation reaching the attractor size.",
  mappingNote: "Variable mapping",
  lambdaSel: "λ", valErr: "validation error",
  fnnOnlySingle: "Embedding analysis is done only for single-column data (multivariate data uses the state space directly).",
});
TR_EN.unshift(
  ["Kaotik Değil – Sabit Noktaya Yakınsıyor", "Not Chaotic – Converges to a Fixed Point"],
  ["Kaotik Değil – Yarı-Periyodik (Tor)", "Not Chaotic – Quasi-Periodic (Torus)"],
  ["Kaotik Değil – Periyodik", "Not Chaotic – Periodic"],
  ["Kaotik Değil – Düzenli (Periyodik / Yarı-Periyodik)", "Not Chaotic – Regular (Periodic / Quasi-Periodic)"],
  ["(periyot-", "(period-"],
  ["Yörünge sabit noktaya yakınsıyor. Denklemler yalnızca geçici (yakınsama) bölümündeki veriden çıkarılabilir; veri sabit noktada uzun süre kalıyorsa tanımlama zayıflar.",
    "The trajectory converges to a fixed point. Equations can only be extracted from the transient (approach) part; if the data stays at the fixed point for long, identification weakens."],
  ["0–1 testi yüksek K verdi, ancak yörünge az sayıda noktaya geri dönüyor ve λ ≈ 0: periyodik sinyallerde örnekleme rezonansı 0–1 testini yanıltabilir.",
    "The 0–1 test gave a high K, but the orbit returns to a few points and λ ≈ 0: sampling resonance can mislead the 0–1 test on periodic signals."],
  ["Düzenli (Periyodik / Yarı-Periyodik)", "Regular (Periodic / Quasi-Periodic)"],
  ["Muhtemelen Kaotik", "Probably Chaotic"],
  ["Belirsiz", "Inconclusive"],
  ["Zaman adımları eşit değil → doğrusal enterpolasyonla eşit aralığa yeniden örneklendi.", "Time steps are not uniform → resampled to a uniform grid by linear interpolation."],
  ["Tek sütun: Takens teoremi çekiciyi gömme ile yeniden kurar, ancak orijinal denklemler tek biçimde elde edilemez. Bulunan model türev koordinatlarında (x, ẋ, ẍ) eşdeğer bir jerk modelidir.",
    "Single column: Takens' theorem reconstructs the attractor by embedding, but the original equations cannot be recovered uniquely. The model found is an equivalent jerk model in derivative coordinates (x, ẋ, ẍ)."],
  ["Tek sütun (harita): 1B harita x_{n+1} = f(x_n) varsayıldı. Sistem daha yüksek boyutluysa model eksik kalır; gömme boyutu (FNN) bunu gösterir.",
    "Single column (map): a 1D map x_{n+1} = f(x_n) is assumed. If the system is higher dimensional the model is incomplete; the embedding dimension (FNN) indicates this."],
);
TR_EN_REGEX.unshift(
  [/Yörünge yalnızca (\d+) farklı durumu ziyaret ediyor \(periyodik\)\. Bu kadar az noktadan polinom harita tek biçimde belirlenemez; bulunan denklem bu noktalardan geçen birçok eğriden biridir\./g,
    "The orbit visits only $1 distinct states (periodic). A polynomial map cannot be determined uniquely from so few points; the equation found is one of many curves through them."],
  [/(\d+) eksik \/ sayısal olmayan satır atıldı\./g, "$1 missing / non-numeric rows dropped."],
  [/(\d+) yinelenen zaman değeri atıldı\./g, "$1 duplicate time values dropped."],
  [/Veri çok uzun → her (\d+)\. örnek alındı\./g, "Data too long → every $1th sample used."],
  [/Model simülasyonu t ≈ (.+?) anında ıraksadı \/ durdu\./g, "Model simulation diverged / stopped at t ≈ $1."],
  [/Model iterasyonu n = (\d+) adımında ıraksadı\./g, "Model iteration diverged at n = $1."],
);

TR_EN.unshift(
  ["Stokastik / Gürültü Baskın (deterministik kaos kanıtı yok)", "Stochastic / Noise-Dominated (no evidence of deterministic chaos)"],
  ["Belirsiz – Gürültü Baskın (zayıf deterministik yapı)", "Inconclusive – Noise-Dominated (weak deterministic structure)"],
  ["Zaman sütunu tarih değil → ham veri korunuyor (dönüşüm önerilmedi).", "Time column is not a date → raw data kept (no transforms suggested)."],
  ["Sütun ölçekleri farklı → z-skor normalizasyonu.", "Column scales differ → z-score normalization."],
  ["Doğrusal trend çıkarıldı.", "Linear trend removed."],
  ["z-skor normalizasyonu (ortalama 0, std 1).", "z-score normalization (mean 0, std 1)."],
  ["min–max normalizasyonu (0–1).", "min–max normalization (0–1)."],
  ["Birinci fark alındı: x(t) − x(t − Δt).", "First difference taken: x(t) − x(t − Δt)."],
  ["Bu tek başına kaos kanıtı değildir (durağan olmama da bu sonucu verebilir).", "This alone is not proof of chaos (non-stationarity can give the same result)."],
  ["0–1 testi ve λ > 0 gürültüde de 'kaotik' gibi görünür; bu veride deterministik kaos kanıtı yok.", "The 0–1 test and λ > 0 also look 'chaotic' for noise; there is no evidence of deterministic chaos in this data."],
  ["Zayıf doğrusal olmayan yapı / durağan olmama; kaos için yeterli kanıt değil.", "Weak nonlinear structure / non-stationarity; not sufficient evidence of chaos."],
  ["'Veri Hazırlama' panelinden mevsimsellik / trend / normalizasyon önerilerini uygulayın.", "apply the seasonality / trend / normalization suggestions from the 'Data Preparation' panel."],
  ["Tarih sütunu göreli zamana çevrildi", "Date column converted to relative time"],
  ["Gerçek veri için", "For real data,"],
);
TR_EN_REGEX.unshift(
  [/Yerine koyma testi: veri, aynı spektrum ve dağılıma sahip (\d+) doğrusal-Gauss serisinden daha öngörülebilir değil \(tahmin hatası (\S+) vs ort\. (\S+), p = (\S+)\)\./g,
    "Surrogate test: the data is not more predictable than $1 linear-Gaussian series with the same spectrum and distribution (prediction error $2 vs mean $3, p = $4)."],
  [/Yerine koyma testi: veri doğrusal-Gauss gürültüden anlamlı biçimde daha öngörülebilir \(p = (\S+), (\S+)σ\) → doğrusal olmayan deterministik yapı var\./g,
    "Surrogate test: the data is significantly more predictable than linear-Gaussian noise (p = $1, $2σ) → nonlinear deterministic structure present."],
  [/Yerine koyma testi: veri doğrusal-Gauss gürültüden biraz daha öngörülebilir \(p = (\S+), (\S+)σ\), ancak kazanç küçük \(tahmin hatası (\S+) vs (\S+); deterministik kaosta hata yerine koyma serilerinin yarısından çok daha azdır\)\./g,
    "Surrogate test: the data is slightly more predictable than linear-Gaussian noise (p = $1, $2σ), but the gain is small (prediction error $3 vs $4; for deterministic chaos the error is far below half of the surrogates')."],
  [/Zaman sütunu tarih\/saat → göreli zaman, birim: (\S+)\./g, "Time column is date/time → relative time, unit: $1."],
  [/Belirgin periyodik bileşen: (\d+) örnek \(ACF = (\S+?)(, ≈ \d+ \S+)?\) → mevsimsellik çıkarma\./g, "Clear periodic component: $1 samples (ACF = $2$3) → remove seasonality."],
  [/ACF tepesi (\d+) örnekte \(ACF = (\S+)\) ama takvim periyodu değil → mevsimsellik çıkarılmadı \(dinamiğin kendisine ait olabilir\)\./g, "ACF peak at $1 samples (ACF = $2) but not a calendar period → seasonality not removed (may belong to the dynamics)."],
  [/Doğrusal trend \(R² en fazla (\S+)\) → trend çıkarma\./g, "Linear trend (R² up to $1) → detrend."],
  [/(\d+) aykırı değer \(\|z\| > 6\) → kırpma\./g, "$1 outliers (|z| > 6) → clip."],
  [/(\d+) eksik değer → doğrusal enterpolasyon\./g, "$1 missing values → linear interpolation."],
  [/Zaman: göreli, birim (\S+) \(t = 0 ilk satır\)\./g, "Time: relative, unit $1 (t = 0 at first row)."],
  [/Mevsimsellik: (\d+) örneklik periyodik ortalama profil çıkarıldı \(profil genliği: (.*?)\)\./g, "Seasonality: $1-sample periodic mean profile removed (profile amplitude: $2)."],
);

/* Örnek veri setleri: [anahtar, TR ad, EN ad] — grup: kaotik / kaotik olmayan / harita */
const SAMPLE_GROUPS = [
  ["sampleGrpChaos", [
    ["lorenz", "Lorenz", "Lorenz"], ["rossler", "Rössler", "Rössler"], ["chen", "Chen", "Chen"], ["lu", "Lü", "Lü"],
    ["halvorsen", "Halvorsen", "Halvorsen"], ["dadras3", "Dadras–Momeni", "Dadras–Momeni"], ["rossler4", "Rössler 4B (hiperkaotik)", "Rössler 4D (hyperchaotic)"]]],
  ["sampleGrpRegular", [
    ["harmonic", "Harmonik osilatör (periyodik)", "Harmonic oscillator (periodic)"],
    ["damped", "Sönümlü osilatör (sabit nokta)", "Damped oscillator (fixed point)"],
    ["vanderpol", "Van der Pol (limit çevrimi)", "Van der Pol (limit cycle)"],
    ["torus", "İki frekanslı osilatör (yarı-periyodik)", "Two-frequency oscillator (quasi-periodic)"],
    ["lorenz_fp", "Lorenz ρ = 15 (kararlı denge)", "Lorenz ρ = 15 (stable equilibrium)"],
    ["rossler_p1", "Rössler c = 2.5 (periyot-1)", "Rössler c = 2.5 (period-1)"],
    ["rossler_p2", "Rössler c = 3.5 (periyot-2)", "Rössler c = 3.5 (period-2)"]]],
  ["sampleGrpMap", [
    ["logistic_p2", "Lojistik r = 3.2 (periyot-2)", "Logistic r = 3.2 (period-2)"],
    ["logistic_p4", "Lojistik r = 3.5 (periyot-4)", "Logistic r = 3.5 (period-4)"],
    ["logistic_chaos", "Lojistik r = 3.9 (kaotik)", "Logistic r = 3.9 (chaotic)"],
    ["henon_p", "Hénon a = 1.0 (periyodik)", "Hénon a = 1.0 (periodic)"],
    ["henon", "Hénon a = 1.4 (kaotik)", "Hénon a = 1.4 (chaotic)"]]],
];
function fillSampleSelect(sel) {
  const cur = sel.value || "lorenz";
  const en = I18N.lang === "en";
  sel.innerHTML = SAMPLE_GROUPS.map(([g, items]) => `<optgroup label="${escapeHtml(t(g))}">${
    items.map(([k, tr, e]) => `<option value="${k}">${escapeHtml(en ? e : tr)}</option>`).join("")}</optgroup>`).join("");
  sel.value = cur;
  if (!sel.value) sel.value = "lorenz";
}

function b64FromText(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function buildDataView() {
  const p = "d";
  const sidebar = `
  <aside class="sidebar">
    <form id="d-form" autocomplete="off" novalidate>
      <section class="panel">
        <div class="panel-title">${T("dataFile")}</div>
        <label id="d-drop" class="drop-zone" for="d-file">
          <input id="d-file" type="file" accept=".xlsx,.xlsm,.csv,.tsv,.txt,.dat" hidden>
          <div class="drop-icon">⇪</div>
          <div data-i18n="dropHint"></div>
          <div class="hint" data-i18n="dropFormats"></div>
        </label>
        <div id="d-file-info" class="status-line" data-i18n="noFile"></div>
        <div class="panel-title mt-3">${T("sampleData")}</div>
        <div class="d-flex gap-2 align-items-end">
          <select id="d-sample" class="form-select form-select-sm"></select>
          <div style="width:84px"><label class="form-label" for="d-sample-noise">${T("noisePct")}</label><input id="d-sample-noise" type="number" min="0" max="20" step="0.5" value="0" class="form-control form-control-sm mono"></div>
        </div>
        <div class="d-flex gap-2 mt-2">
          <button type="button" id="d-sample-load" class="btn btn-outline-info btn-sm flex-fill">${T("loadSample")}</button>
          <button type="button" id="d-sample-dl" class="btn btn-outline-secondary btn-sm flex-fill">${T("downloadSample")}</button>
        </div>
      </section>
      <section class="panel">
        <div class="panel-title">${T("columns")}</div>
        <div id="d-sheet-row" class="mb-2 d-none"><label class="form-label" for="d-sheet">${T("sheet")}</label><select id="d-sheet" class="form-select form-select-sm"></select></div>
        <label class="form-label" for="d-time">${T("timeCol")}</label>
        <select id="d-time" class="form-select form-select-sm"></select>
        <div class="mt-2">${numIn("d-dt", T("dtOverride"), 'min="0" placeholder="—"')}</div>
        <div class="form-label mt-2">${T("stateCols")}</div>
        <div id="d-cols" class="col-list"></div>
      </section>
      <section class="panel">
        <div class="panel-title d-flex justify-content-between align-items-center"><span>${T("prepTitle")}</span>
          <span class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" id="d-prep-on"><label class="form-check-label small" for="d-prep-on">${T("prepOn")}</label></span></div>
        <div class="row g-2">
          <div class="col-6"><label class="form-label" for="d-prep-unit">${T("prepUnit")}</label>
            <select id="d-prep-unit" class="form-select form-select-sm"><option value="auto" data-i18n="auto"></option><option value="raw" data-i18n="unitRaw"></option><option value="s" data-i18n="unitS"></option><option value="min" data-i18n="unitMin"></option><option value="h" data-i18n="unitH"></option><option value="day" data-i18n="unitDay"></option></select></div>
          <div class="col-6"><label class="form-label" for="d-prep-fill">${T("prepFill")}</label>
            <select id="d-prep-fill" class="form-select form-select-sm"><option value="interp" data-i18n="fillInterp"></option><option value="drop" data-i18n="fillDrop"></option></select></div>
          <div class="col-6">${numIn("d-prep-out", T("prepOutlier"), 'min="0" step="0.5" value="0"')}</div>
          <div class="col-6">${numIn("d-prep-agg", T("prepAgg"), 'min="1" step="1" value="1"')}</div>
          <div class="col-6">${numIn("d-prep-season", T("prepSeason"), 'min="-1" step="1" value="0"')}</div>
          <div class="col-6"><label class="form-label" for="d-prep-detrend">${T("prepDetrend")}</label>
            <select id="d-prep-detrend" class="form-select form-select-sm"><option value="none" data-i18n="detrendNone"></option><option value="linear" data-i18n="detrendLinear"></option><option value="diff" data-i18n="detrendDiff"></option></select></div>
          <div class="col-6">${numIn("d-prep-smooth", T("prepSmooth"), 'min="0" step="1" value="0"')}</div>
          <div class="col-6"><label class="form-label" for="d-prep-norm">${T("prepNorm")}</label>
            <select id="d-prep-norm" class="form-select form-select-sm"><option value="none" data-i18n="normNone"></option><option value="zscore" data-i18n="normZ"></option><option value="minmax" data-i18n="normMinMax"></option></select></div>
        </div>
        <div class="d-flex gap-2 mt-2">
          <button type="button" id="d-prep-auto" class="btn btn-outline-info btn-sm flex-fill">${T("prepAuto")}</button>
          <button type="button" id="d-prep-dl" class="btn btn-outline-secondary btn-sm flex-fill">${T("prepDl")}</button>
        </div>
        <ul id="d-prep-why" class="detail small mt-2 mb-0 ps-3"></ul>
        <div class="hint" data-i18n="prepHint"></div>
      </section>
      <section class="panel">
        <div class="panel-title">${T("modelSettings")}</div>
        <div class="row g-2">
          <div class="col-6"><label class="form-label" for="d-type">${T("systemType")}</label>
            <select id="d-type" class="form-select form-select-sm"><option value="auto" data-i18n="typeAuto"></option><option value="ode" data-i18n="typeOde"></option><option value="map" data-i18n="typeMap"></option></select></div>
          <div class="col-6"><label class="form-label" for="d-degree">${T("polyDegree")}</label>
            <select id="d-degree" class="form-select form-select-sm"><option value="0" selected data-i18n="auto"></option>${[1, 2, 3, 4, 5, 6, 7, 8].map((d) => `<option value="${d}">${d}</option>`).join("")}</select></div>
          <div class="col-6">${numIn("d-thr", T("threshold"), 'min="0" placeholder="auto"')}</div>
          <div class="col-6">${numIn("d-win", T("sgWindow"), 'min="5" step="2" placeholder="auto"')}</div>
          <div class="col-6">${numIn("d-t0", `${T("tRange")} t₀`, 'placeholder="—"')}</div>
          <div class="col-6">${numIn("d-t1", "t₁", 'placeholder="—"')}</div>
          <div class="col-6"><label class="form-label" for="d-embed">${T("embedDim")}</label>
            <select id="d-embed" class="form-select form-select-sm"><option value="" data-i18n="auto"></option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div>
          <div class="col-6 d-flex align-items-end"><div class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" id="d-trig"><label class="form-check-label small" for="d-trig">${T("trigTerms")}</label></div></div>
        </div>
        <div class="hint" data-i18n="dataHint"></div>
      </section>
      <button type="submit" id="d-run" class="btn btn-analyze w-100"><span class="spinner-border spinner-border-sm me-2 d-none" role="status"></span>${T("identifyBtn")}</button>
      <div id="d-status" class="status-line" data-i18n="ready"></div>
      <div class="bg-toggle need-auth form-check form-switch mt-2"><input class="form-check-input bg-switch" type="checkbox" id="d-bg"><label class="form-check-label small" for="d-bg">${T("bgRun")}</label></div>
      <div class="hint need-guest mt-1" data-i18n="guestHint"></div>
    </form>
  </aside>`;

  const kpis = `
  <section class="kpi-grid">
    <div class="kpi"><div class="kpi-label">${T("kpiData")}</div><div class="kpi-value" id="d-kpi-n">—</div><div class="kpi-sub" id="d-kpi-n-sub">—</div></div>
    <div class="kpi"><div class="kpi-label">${T("kpiModel")}</div><div class="kpi-value" id="d-kpi-model">—</div><div class="kpi-sub" id="d-kpi-model-sub">—</div></div>
    <div class="kpi"><div class="kpi-label">${T("kpiClass")}</div><div class="kpi-value" id="d-kpi-class">—</div><div class="kpi-sub" id="d-kpi-class-sub">—</div></div>
    <div class="kpi"><div class="kpi-label">${T("kpiLamData")}</div><div class="kpi-value" id="d-kpi-lam">—</div><div class="kpi-sub">Rosenstein</div></div>
    <div class="kpi"><div class="kpi-label">${T("kpi01")}</div><div class="kpi-value" id="d-kpi-k">—</div><div class="kpi-sub" id="d-kpi-k-sub">Gottwald–Melbourne</div></div>
    <div class="kpi"><div class="kpi-label">${T("kpiD2")}</div><div class="kpi-value" id="d-kpi-d2">—</div><div class="kpi-sub" data-tex="D_2"></div></div>
  </section>`;

  const tabs = [["eqs", "tabEqs"], ["fit", "tabFit"], ["chaos", "tabChaos"], ["data", "tabData"]];
  const tabNav = `<ul class="nav nav-tabs lab-tabs" role="tablist">${tabs.map(([k, key], i) =>
    `<li class="nav-item" role="presentation"><button class="nav-link ${i === 0 ? "active" : ""}" data-bs-toggle="tab" data-bs-target="#d-tab-${k}" type="button" role="tab" data-i18n="${key}"></button></li>`).join("")}</ul>`;

  return `
  <div class="app-shell view d-none" id="view-data">
  ${sidebar}
  <main class="main">
    <div id="d-alerts"></div>
    ${kpis}
    ${tabNav}
    <div class="tab-content lab-content" id="d-content">
      <div class="tab-pane fade show active" id="d-tab-eqs" role="tabpanel">
        <div class="row g-3">
          <div class="col-xl-7">
            <div class="card-lab h-100">
              <div class="card-head d-flex justify-content-between flex-wrap gap-2"><span>${T("identifiedEqs")}</span>
                <span class="d-flex gap-2">
                  <button type="button" id="d-copy" class="btn btn-outline-secondary btn-sm" disabled>${T("copyEqs")}</button>
                  <button type="button" id="d-open" class="btn btn-analyze btn-sm" disabled><span id="d-open-lbl" data-i18n="openInOde"></span></button>
                </span></div>
              <div id="d-eqs" class="tex-block"><div class="detail" data-i18n="dataEmpty"></div></div>
              <div id="d-mapping" class="chips mt-2"></div>
              <div id="d-eq-meta" class="detail mt-2"></div>
            </div>
          </div>
          <div class="col-xl-5">
            <div class="card-lab h-100"><div class="card-head">${T("presetMatch")}</div>
              <div id="d-match" class="detail">—</div>
              <div class="scroll-x"><table class="table table-sm table-lab mt-2 mb-0" id="d-match-table"></table></div>
            </div>
          </div>
        </div>
        <div class="row g-3 mt-0">
          <div class="col-xl-6"><div class="card-lab h-100"><div class="card-head">${T("coefTable")}</div><div class="scroll-x"><table class="table table-sm table-lab mb-0" id="d-coef"></table></div></div></div>
          <div class="col-xl-6">${plotCard("d-plot-pareto", "plot-mid", T("pareto"))}</div>
        </div>
      </div>
      <div class="tab-pane fade" id="d-tab-fit" role="tabpanel">
        <div class="card-lab mb-3"><div class="detail" id="d-valid">—</div></div>
        ${plotCard("d-plot-traj", "plot-tall", T("trajCompare"))}
        <div class="row g-3 mt-0">
          <div class="col-xl-6"><div class="card-lab"><div class="card-head" id="d-deriv-head">${T("derivCompare")}</div><div id="d-plot-deriv" class="plot plot-tall"></div></div></div>
          <div class="col-xl-6">${plotCard("d-plot-attr", "plot-tall", T("attrCompare"))}</div>
        </div>
      </div>
      <div class="tab-pane fade" id="d-tab-chaos" role="tabpanel">
        <div class="row g-3">
          <div class="col-xl-6">${plotCard("d-plot-ros", "plot-mid", T("rosenstein"))}<div class="detail mt-2 px-1" data-i18n="rosNote"></div></div>
          <div class="col-xl-6">${plotCard("d-plot-01", "plot-mid", T("zeroOne"))}<div class="detail mt-2 px-1" data-i18n="zeroOneNote"></div></div>
        </div>
        <div class="row g-3 mt-0">
          <div class="col-xl-8">${plotCard("d-plot-spec", "plot-mid", T("spectrumData"))}</div>
          <div class="col-12 order-last"><div class="card-lab"><div class="card-head">${T("surrTitle")}</div><div id="d-surr" class="detail">—</div><div class="detail mt-1" data-i18n="surrNote"></div></div></div>
          <div class="col-xl-4"><div class="card-lab h-100"><div class="card-head">${T("fnnPlot")}</div><div id="d-embed-info" class="detail">—</div><div id="d-plot-fnn" class="plot" style="height:300px"></div></div></div>
        </div>
      </div>
      <div class="tab-pane fade" id="d-tab-data" role="tabpanel">
        <div class="card-lab"><div class="card-head">${T("colInfo")}</div><div class="scroll-x"><table class="table table-sm table-lab mb-0" id="d-colinfo"></table></div></div>
        <div class="card-lab mt-3"><div class="card-head">${T("preview")}</div><div class="scroll-x"><table class="table table-sm table-lab mb-0" id="d-preview"></table></div></div>
      </div>
    </div>
    <footer class="foot">ChaosLab · SINDy (STLSQ) · Savitzky–Golay · Rosenstein · 0–1 test · <span data-i18n="offline"></span></footer>
  </main>
  </div>`;
}

class DataLab {
  constructor() {
    this.p = "d";
    this.file = null;
    this.info = null;
    this.result = null;
    this.initialized = false;
  }
  $(s) { return $(`d-${s}`); }
  alert(msg, kind = "error") { Lab.prototype.alert.call(this, msg, kind); }
  clearAlerts() { this.$("alerts").innerHTML = ""; }
  say(id, key, vars) { Lab.prototype.say.call(this, id, key, vars); }
  resay() { Lab.prototype.resay.call(this); }

  optNum(id) {
    const v = this.$(id).value.trim();
    if (!v) return null;
    const x = parseFloat(v.replace(",", "."));
    if (!Number.isFinite(x)) { this.$(id).classList.add("is-invalid"); throw new Error(t("errNumber", { name: id })); }
    this.$(id).classList.remove("is-invalid");
    return x;
  }

  init() {
    if (this.initialized) return Promise.resolve();
    this.initialized = true;
    fillSampleSelect(this.$("sample"));
    const drop = this.$("drop");
    this.$("file").addEventListener("change", (e) => {
      const f = e.target.files[0];
      e.target.value = ""; /* aynı dosya tekrar seçilince de tetiklensin */
      if (f) this.readFile(f);
    });
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) this.readFile(f); });
    this.$("sample-load").addEventListener("click", () => this.loadSample());
    this.$("sample-dl").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = this.sampleUrl();
      a.download = "";
      document.body.appendChild(a); a.click(); a.remove();
    });
    this.$("sheet").addEventListener("change", () => this.inspect(this.$("sheet").value));
    this.$("time").addEventListener("change", () => this.renderColumns());
    this.$("form").addEventListener("submit", (e) => this.run(e));
    this.$("open").addEventListener("click", () => this.openInLab());
    this.$("prep-auto").addEventListener("click", () => this.suggestPrep());
    this.$("prep-dl").addEventListener("click", () => this.downloadPrepared());
    this.$("copy").addEventListener("click", () => this.copyEqs());
    document.querySelectorAll('#view-data button[data-bs-toggle="tab"]').forEach((b) => b.addEventListener("shown.bs.tab", resizeVisiblePlots));
    return Promise.resolve();
  }

  sampleUrl() {
    const noise = Math.max(0, Math.min(20, parseFloat(this.$("sample-noise").value) || 0)) / 100;
    const sys = this.$("sample").value;
    /* süre ve Δt sistem başına sunucuda tanımlı */
    return `/api/data/sample?system=${encodeURIComponent(sys)}&noise=${noise}`;
  }

  async loadSample() {
    this.clearAlerts();
    try {
      const res = await fetch(this.sampleUrl());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const noise = parseFloat(this.$("sample-noise").value) || 0;
      this.file = { name: `${this.$("sample").value}_noise${noise}.csv`, b64: b64FromText(text) };
      await this.inspect(null, true);
    } catch (err) { this.alert(err.message); }
  }

  readFile(f) {
    this.clearAlerts();
    
    this.$("file-info").removeAttribute("data-i18n");
    this.$("file-info").textContent = `${f.name} …`;
    const rd = new FileReader();
    rd.onload = () => { this.file = { name: f.name, b64: String(rd.result).split(",", 2)[1] || "" }; this.inspect(null, true); };
    rd.onerror = () => this.alert(String(rd.error));
    rd.readAsDataURL(f);
  }

  async inspect(sheet, autoRun = false) {
    if (!this.file) return;
    this.$("status").removeAttribute("data-i18n");
    this.say("status", "statusRunning");
    try {
      const info = await api("/api/data/inspect", { filename: this.file.name, content: this.file.b64, sheet: sheet || null });
      this.applyInfo(info);
      this.say("status", "ready");
    } catch (err) {
      const old = /HTTP 404|HTTP 405|Not Found/i.test(err.message);
      this.alert(old ? t("errOldServer") : err.message);
      this.say("status", "error");
      this.$("file-info").textContent = `${this.file.name} · ${t("error")}`;
      return;
    }
    if (autoRun) await this.suggestPrep(true);
    if (autoRun && this.selected.length) this.run();
  }

  /* ------------------------------------------------------------ veri hazırlama */
  prepOptions() {
    const num = (id, d) => { const v = parseFloat(String(this.$(id).value).replace(",", ".")); return Number.isFinite(v) ? v : d; };
    return {
      time_unit: this.$("prep-unit").value, fill: this.$("prep-fill").value,
      outlier_z: Math.max(0, num("prep-out", 0)), aggregate: Math.max(1, Math.round(num("prep-agg", 1))),
      deseason: Math.max(-1, Math.round(num("prep-season", 0))), detrend: this.$("prep-detrend").value,
      smooth: Math.max(0, Math.round(num("prep-smooth", 0))), normalize: this.$("prep-norm").value,
    };
  }

  setPrepOptions(o) {
    this.$("prep-unit").value = o.time_unit; this.$("prep-fill").value = o.fill;
    this.$("prep-out").value = o.outlier_z; this.$("prep-agg").value = o.aggregate;
    this.$("prep-season").value = o.deseason; this.$("prep-detrend").value = o.detrend;
    this.$("prep-smooth").value = o.smooth; this.$("prep-norm").value = o.normalize;
  }

  prepPayload() {
    if (!this.file || !this.info) throw new Error(t("errNoFile"));
    if (!this.selected || !this.selected.length) throw new Error(t("errNoState"));
    return { filename: this.file.name, content: this.file.b64, sheet: this.info.sheet || null,
      time_col: this.$("time").value || null, cols: this.selected, prep: this.prepOptions() };
  }

  /* silent: dosya yüklenirken otomatik çağrı — öneri varsa uygular, hata sessiz */
  async suggestPrep(silent = false) {
    const why = this.$("prep-why");
    try {
      const r = await api("/api/data/suggest", this.prepPayload());
      this.setPrepOptions(r.options);
      const d = r.options;
      const changed = d.time_unit !== "auto" || d.outlier_z || d.aggregate > 1 || d.deseason || d.detrend !== "none" || d.smooth || d.normalize !== "none";
      this.$("prep-on").checked = !!changed;
      this.prepWhy = r.why || [];
      why.innerHTML = (this.prepWhy.length ? this.prepWhy : [t("prepSuggestNone")]).map((w) => `<li>${escapeHtml(trB(w))}</li>`).join("");
    } catch (err) {
      if (!silent) this.alert(err.message);
    }
  }

  async downloadPrepared() {
    this.clearAlerts();
    try {
      const r = await api("/api/data/prepare", this.prepPayload());
      const blob = new Blob([r.csv], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (this.file.name.replace(/\.[^.]+$/, "") || "veri") + "_hazir.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      this.alert(`${t("prepApplied")}: ${(r.report.steps || []).map(trB).join(" · ") || "—"} (${r.n_rows} × ${this.selected.length})`, "info");
    } catch (err) { this.alert(err.message); }
  }

  applyInfo(info) {
    {
      this.info = info;
      this.say("file-info", "fileLoaded", { name: this.file ? this.file.name : "—", n: info.n_rows, c: info.column_names.length });
      const sr = this.$("sheet-row");
      sr.classList.toggle("d-none", !(info.sheets && info.sheets.length > 1));
      if (info.sheets && info.sheets.length) fillSelect(this.$("sheet"), info.sheets, info.sheet);
      fillSelect(this.$("time"), ["", ...info.column_names], info.time_col || "", [t("noTimeCol"), ...info.column_names]);
      this.selected = [...info.state_cols];
      this.renderColumns();
      this.renderDataTables();
    }
  }

  /* ------------------------------------------------------------ kayıt / geri yükleme */
  captureState() {
    const vals = {};
    $("view-data").querySelectorAll("input[id], select[id], textarea[id]").forEach((el) => {
      if (el.type === "file" || el.id === "d-bg") return;
      vals[el.id] = el.type === "checkbox" ? el.checked : el.value;
    });
    return { v: 1, kind: "data", values: vals, file: this.file, info: this.info, selected: this.selected || [] };
  }

  getResults() { return this.result ? { result: this.result } : {}; }

  restoreState(st) {
    if (!st) return;
    this.result = null;
    this.file = st.file || null;
    if (st.info) this.applyInfo(st.info);
    Object.entries(st.values || {}).forEach(([id, v]) => {
      const el = $(id);
      if (!el || el.type === "file") return;
      if (el.type === "checkbox") el.checked = !!v;
      else if (el.tagName === "SELECT" && ![...el.options].some((o) => o.value === String(v))) return;
      else el.value = v;
    });
    this.selected = [...(st.selected || [])];
    this.renderColumns();
    this.clearAlerts();
  }

  setResults(r) {
    if (r && r.result) {
      this.result = r.result;
      this.renderAll();
      this.$("status").removeAttribute("data-i18n");
      this.say("status", "statusIdentDone", { s: (r.result.elapsed || 0).toFixed(2), n: r.result.n_samples });
    }
  }

  renderColumns() {
    if (!this.info) return;
    const tcol = this.$("time").value;
    this.selected = (this.selected || []).filter((c) => c !== tcol);
    const cols = this.info.column_names.filter((c) => c !== tcol);
    const names = (n) => varNames(Math.max(1, n));
    const box = this.$("cols");
    const draw = () => {
      const vn = names(this.selected.length);
      box.innerHTML = cols.map((c) => {
        const k = this.selected.indexOf(c);
        return `<label class="col-item ${k >= 0 ? "on" : ""}"><input type="checkbox" data-c="${escapeHtml(c)}" ${k >= 0 ? "checked" : ""}>
          <span class="col-name">${escapeHtml(c)}</span><span class="col-var">${k >= 0 ? `→ ${vn[k]}` : ""}</span></label>`;
      }).join("");
      box.querySelectorAll("input").forEach((el) => el.addEventListener("change", () => {
        const c = el.dataset.c;
        if (el.checked) { if (this.selected.length < 10) this.selected.push(c); } else this.selected = this.selected.filter((x) => x !== c);
        draw();
      }));
    };
    draw();
  }

  renderDataTables() {
    const info = this.info;
    if (!info) return;
    this.$("colinfo").innerHTML = `<thead><tr><th>#</th><th>${escapeHtml(t("columns"))}</th><th>N</th><th>min</th><th>max</th><th>μ</th><th>σ</th><th>${I18N.lang === "en" ? "monotonic" : "monoton"}</th><th>${I18N.lang === "en" ? "uniform Δt" : "eşit Δt"}</th></tr></thead><tbody>` +
      info.columns.map((c, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(c.name)}</td><td>${c.n_valid}</td><td>${fmt(c.min)}</td><td>${fmt(c.max)}</td><td>${fmt(c.mean)}</td><td>${fmt(c.std)}</td><td>${c.monotonic ? "✓" : ""}</td><td>${c.uniform ? "✓" : ""}</td></tr>`).join("") + "</tbody>";
    this.$("preview").innerHTML = `<thead><tr>${info.column_names.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead><tbody>` +
      info.preview.map((r) => `<tr>${r.map((v) => `<td>${fmt(v, 6)}</td>`).join("")}</tr>`).join("") + "</tbody>";
  }

  async run(ev) {
    if (ev) ev.preventDefault();
    this.clearAlerts();
    let payload;
    try {
      if (!this.file || !this.info) throw new Error(t("errNoFile"));
      if (!this.selected || !this.selected.length) throw new Error(t("errNoState"));
      const win = this.optNum("win");
      payload = {
        filename: this.file.name, content: this.file.b64, sheet: this.info.sheet || null,
        time_col: this.$("time").value || null, state_cols: this.selected,
        system_type: this.$("type").value, degree: parseInt(this.$("degree").value, 10), trig: this.$("trig").checked,
        threshold: this.optNum("thr"), window: win === null ? null : Math.round(win), dt: this.optNum("dt"),
        t_start: this.optNum("t0"), t_end: this.optNum("t1"),
        embed_dim: this.$("embed").value ? parseInt(this.$("embed").value, 10) : null,
        prep: this.$("prep-on").checked ? this.prepOptions() : null,
      };
    } catch (err) { this.alert(err.message); return; }
    setBusy(this.$("run"), true);
    this.$("status").removeAttribute("data-i18n");
    this.say("status", "statusIdent");
    this.$("content").classList.add("loading-veil");
    try {
      const r = await runTask(this, "data.identify", "/api/data/identify", payload, "result", this.$("status"));
      this.result = r;
      this.renderAll();
      this.say("status", "statusIdentDone", { s: r.elapsed.toFixed(2), n: r.n_samples });
      if (r.prep_report && r.prep_report.steps && r.prep_report.steps.length)
        this.alert(`${t("prepApplied")}: ${r.prep_report.steps.map(trB).join(" · ")}`, "info");
      (r.warnings || []).forEach((w) => this.alert(trB(w), "warn"));
    } catch (err) {
      this.alert(err.message);
      this.say("status", "error");
    } finally {
      setBusy(this.$("run"), false);
      this.$("content").classList.remove("loading-veil");
    }
  }

  rerender() {
    fillSampleSelect(this.$("sample"));
    this.resay();
    this.renderDataTables();
    if (this.info) this.renderColumns();
    if (this.result) this.renderAll();
  }

  lhs(v) {
    const r = this.result;
    if (r.system_type === "map") return v.length > 1 ? `${vtex(v)}^{(n+1)}` : `${v}_{n+1}`;
    return `\\dot{${vtex(v)}}`;
  }

  renderAll() {
    const r = this.result;
    const th = TH();
    // KPI
    this.$("kpi-n").textContent = `${r.n_samples.toLocaleString(nloc())} × ${r.names.length}`;
    this.$("kpi-n-sub").textContent = r.system_type === "map" ? "n" : `Δt = ${fmt(r.dt)}`;
    const modeLbl = { sindy: "SINDy · ODE", map: I18N.lang === "en" ? "SINDy · Map" : "SINDy · Harita", jerk: "Jerk (Takens)" }[r.mode];
    this.$("kpi-model").textContent = modeLbl;
    this.$("kpi-model-sub").textContent = `${t("polyDegree")} ${r.degree}${r.degree_auto ? ` (${t("auto")})` : ""} · ${r.library_size} ${t("terms")}`;
    const cls = this.$("kpi-class");
    cls.textContent = trB(r.verdict);
    cls.className = `kpi-value small-class ${r.verdict_tone}`;
    this.$("kpi-class-sub").textContent = r.best_match ? trB(r.best_match.name) : "—";
    const lam = r.lyapunov && r.lyapunov.available ? r.lyapunov.lambda_max : null;
    const kl = this.$("kpi-lam");
    kl.textContent = fmt(lam, 4);
    kl.className = `kpi-value ${lam > 0 ? "chaos" : "info"}`;
    const K = r.zero_one && r.zero_one.available ? r.zero_one.K : null;
    const kk = this.$("kpi-k");
    kk.textContent = fmt(K, 3);
    kk.className = `kpi-value ${K > 0.8 ? "chaos" : K < 0.3 ? "good" : "warn"}`;
    this.$("kpi-k-sub").textContent = r.zero_one && r.zero_one.var ? `Gottwald–Melbourne · ${r.zero_one.var}` : "Gottwald–Melbourne";
    this.$("kpi-d2").textContent = r.D2 && r.D2.available ? fmt(r.D2.D2, 4) : "—";

    // denklemler
    const lines = r.names.map((v, i) => `${this.lhs(v)} &= ${r.latex[i]}`).join(" \\\\ ");
    tex(this.$("eqs"), `\\begin{aligned} ${lines} \\end{aligned}`, true);
    this.$("mapping").innerHTML = r.mapping.map((m) => `<span class="chip">${escapeHtml(m.var)} ↔ ${escapeHtml(m.col)}</span>`).join("");
    this.$("eq-meta").innerHTML = r.names.map((v, i) => {
      const s = r.selection[i] || {};
      return `<code>${escapeHtml(v)}</code>: ${t("r2")} = <b>${fmt(r.r2[i], 6)}</b> · ${r.n_terms[i]} ${t("terms")}${s.fixed ? "" : ` · ${t("lambdaSel")} = ${fmt(s.lambda, 3)} · ${t("valErr")} = ${fmt(s.val_err, 3)}`}`;
    }).join("<br>") + (r.window ? `<br>Savitzky–Golay: ${r.window} · ${I18N.lang === "en" ? "noise" : "gürültü"} ≈ ${fmt((r.noise || 0) * 100, 3)}%` : "");
    this.$("open").disabled = false;
    this.$("copy").disabled = false;
    this.$("open-lbl").dataset.i18n = r.system_type === "map" ? "openInMap" : "openInOde";
    this.$("open-lbl").textContent = t(this.$("open-lbl").dataset.i18n);

    this.renderMatch();
    this.renderCoef();
    const su = r.surrogate;
    this.$("surr").innerHTML = su && su.available
      ? escapeHtml(t("surrRes", { e: fmt(su.error, 3), m: fmt(su.surr_mean, 3), mn: fmt(su.surr_min, 3), s: fmt(su.sigma, 3), p: fmt(su.p, 2),
          v: su.significant ? t("surrSig") : t("surrNot") }))
      : escapeHtml(t("surrNA"));
    this.plotPareto();
    this.plotFit();
    this.plotChaos();
    setTimeout(resizeVisiblePlots, 30);
    void th;
  }

  renderMatch() {
    const r = this.result;
    const box = this.$("match");
    const tbl = this.$("match-table");
    if (!r.matches || !r.matches.length) {
      box.innerHTML = r.mode === "jerk" ? "—" : t("matchNone");
      tbl.innerHTML = "";
      return;
    }
    const b = r.best_match;
    let html;
    if (b && b.same_params) html = t("matchSame", { name: escapeHtml(trB(b.name)) });
    else if (b && b.same_structure) html = t("matchStruct", { name: escapeHtml(trB(b.name)) });
    else if (b) html = t("matchPartial", { name: escapeHtml(trB(b.name)) });
    else html = t("matchNone");
    if (b && b.params_est) {
      const pe = b.params_est;
      html += `<div class="mt-2">${t("estParams")}: ${Object.entries(pe.values).map(([k, v]) => `<code>${escapeHtml(k)} ≈ ${fmt(v, 5)}</code> <span class="text-secondary-lab small">(${fmt(pe.preset[k], 4)})</span>`).join(" · ")}</div>`;
    }
    if (b) html += `<div class="mt-1 small">${t("varMap")}: ${b.perm.map((m) => `${escapeHtml(m.data)} → ${escapeHtml(m.preset)}`).join(", ")}</div>`;
    box.innerHTML = html;
    tbl.innerHTML = `<thead><tr><th>${t("matchCol")}</th><th class="text-end">${t("structSim")}</th><th class="text-end">${t("coefErr")}</th><th class="text-end">score</th></tr></thead><tbody>` +
      r.matches.map((m) => `<tr><td>${escapeHtml(trB(m.name))}</td><td class="text-end">${fmt(m.jaccard, 3)}</td><td class="text-end">${fmt(m.rel_err, 3)}</td><td class="text-end ${m.score > 0.8 ? "pos" : ""}">${fmt(m.score, 3)}</td></tr>`).join("") + "</tbody>";
  }

  renderCoef() {
    const r = this.result;
    const head = `<thead><tr><th>${I18N.lang === "en" ? "term" : "terim"}</th>${r.names.map((v) => `<th class="text-end" data-tex="${this.lhs(v)}"></th>`).join("")}</tr></thead>`;
    const body = r.coefficients.map((row) => `<tr><td>${escapeHtml(row.term)}</td>${row.coef.map((c) => `<td class="text-end ${c > 0 ? "pos" : c < 0 ? "neg" : "text-secondary-lab"}">${c ? fmt(c, 5) : "·"}</td>`).join("")}</tr>`).join("");
    this.$("coef").innerHTML = head + `<tbody>${body}</tbody>`;
    renderStaticTex(this.$("coef"));
  }

  plotPareto() {
    const r = this.result;
    const th = TH();
    const traces = r.selection.filter((s) => s.pareto).map((s, i) => ({
      type: "scatter", mode: "lines+markers", name: s.var, x: s.pareto.map((p) => p.k), y: s.pareto.map((p) => Math.max(p.err, 1e-12)),
      line: { color: colorOf(th, s.var, i), width: 2, shape: "hv" }, marker: { size: 7 },
    }));
    r.selection.forEach((s, i) => {
      if (s.pareto) traces.push({ type: "scatter", mode: "markers", showlegend: false, x: [r.n_terms[r.names.indexOf(s.var)]], y: [Math.max(s.val_err, 1e-12)],
        marker: { size: 15, symbol: "star", color: colorOf(th, s.var, i), line: { color: th.title, width: 1 } }, hovertemplate: `${s.var}: λ=${fmt(s.lambda, 3)}<extra></extra>` });
    });
    Plotly.react("d-plot-pareto", traces, baseLayout({
      xaxis: ax(I18N.lang === "en" ? "number of terms" : "terim sayısı", { dtick: 1 }),
      yaxis: ax(t("valErr"), { type: "log" }), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 },
    }), PLOT_CONFIG);
  }

  plotFit() {
    const r = this.result;
    const th = TH();
    const map = r.system_type === "map";
    const P0 = r.plot;
    /* haritada yoğun çizgi okunmaz: ilk 300 iterasyon */
    const cut = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.slice(0, 300)]));
    const P = map ? { t: P0.t.slice(0, 300), data: cut(P0.data), model: cut(P0.model), deriv_data: cut(P0.deriv_data), deriv_model: cut(P0.deriv_model) } : P0;
    const n = r.names.length;
    const tlab = map ? "n" : "t";
    // geçerli tahmin süresi
    let vt = `${t("validTime")}: <b>${fmt(r.valid_time, 4)}</b> ${map ? (I18N.lang === "en" ? "iterations" : "iterasyon") : ""}`;
    if (r.valid_time_lyap) vt += ` ≈ <b>${fmt(r.valid_time_lyap, 3)}</b> ${t("lyapTimes")}`;
    this.$("valid").innerHTML = `${vt}<div class="mt-1">${t("validTimeNote")}</div>`;
    // zaman serileri (alt alta)
    const traces = [];
    const layout = baseLayout({ showlegend: true, legend: { orientation: "h", y: 1.06, x: 0 }, margin: { t: 40 } });
    const gap = 0.04;
    const h = (1 - gap * (n - 1)) / n;
    r.names.forEach((v, i) => {
      const ya = i === 0 ? "y" : `y${i + 1}`;
      const xa = i === 0 ? "x" : `x${i + 1}`;
      traces.push({ type: "scatter", mode: map ? "lines+markers" : "lines", marker: { size: 4 }, name: `${v} ${t("data")}`, x: P.t, y: P.data[v], xaxis: xa, yaxis: ya, line: { color: colorOf(th, v, i), width: 1.6 }, legendgroup: "d", showlegend: i === 0 ? true : false });
      traces.push({ type: "scatter", mode: "lines", name: `${v} ${t("model")}`, x: P.t, y: P.model[v], xaxis: xa, yaxis: ya, line: { color: th.title, width: 1.2, dash: "dot" }, legendgroup: "m", showlegend: i === 0 });
      const top = 1 - i * (h + gap);
      layout[i === 0 ? "yaxis" : `yaxis${i + 1}`] = deepMerge(axisStyle(), { domain: [top - h, top], title: { text: v } });
      layout[i === 0 ? "xaxis" : `xaxis${i + 1}`] = deepMerge(axisStyle(), { anchor: ya, matches: i ? "x" : undefined, showticklabels: i === n - 1, title: { text: i === n - 1 ? tlab : "" } });
    });
    traces[0].name = t("data");
    traces[1].name = t("model");
    Plotly.react("d-plot-traj", traces, layout, PLOT_CONFIG);
    // türev uyumu
    this.$("deriv-head").textContent = t(map ? "derivCompareMap" : "derivCompare");
    const dtr = [];
    const dl = baseLayout({ showlegend: false, margin: { t: 20 } });
    r.names.forEach((v, i) => {
      const ya = i === 0 ? "y" : `y${i + 1}`;
      const xa = i === 0 ? "x" : `x${i + 1}`;
      dtr.push({ type: "scatter", mode: "lines", x: P.t, y: P.deriv_data[v], xaxis: xa, yaxis: ya, line: { color: colorOf(th, v, i), width: 1.6 }, name: t("data") });
      dtr.push({ type: "scatter", mode: "lines", x: P.t, y: P.deriv_model[v], xaxis: xa, yaxis: ya, line: { color: th.title, width: 1, dash: "dot" }, name: t("model") });
      const top = 1 - i * (h + gap);
      dl[i === 0 ? "yaxis" : `yaxis${i + 1}`] = deepMerge(axisStyle(), { domain: [top - h, top], title: { text: map ? `${v}(n+1)` : `d${v}/dt` } });
      dl[i === 0 ? "xaxis" : `xaxis${i + 1}`] = deepMerge(axisStyle(), { anchor: ya, matches: i ? "x" : undefined, showticklabels: i === n - 1, title: { text: i === n - 1 ? tlab : "" } });
    });
    Plotly.react("d-plot-deriv", dtr, dl, PLOT_CONFIG);
    // çekici (tüm veri)
    const PA = P0;
    const [a, b, c] = r.names;
    if (n >= 3) {
      Plotly.react("d-plot-attr", [
        { type: "scatter3d", mode: map ? "markers" : "lines", name: t("data"), x: PA.data[a], y: PA.data[b], z: PA.data[c], line: { color: th.accent, width: 2 }, marker: { size: 1.5, color: th.accent } },
        { type: "scatter3d", mode: map ? "markers" : "lines", name: t("model"), x: PA.model[a], y: PA.model[b], z: PA.model[c], line: { color: th.pink, width: 2 }, marker: { size: 1.5, color: th.pink }, opacity: 0.75 },
      ], baseLayout({ margin: { l: 0, r: 0, t: 10, b: 0 }, legend: { orientation: "h", y: 1.02, x: 0 },
        scene: { xaxis: sceneAxis(a), yaxis: sceneAxis(b), zaxis: sceneAxis(c), aspectmode: "cube" } }), PLOT_CONFIG);
    } else {
      const xs = n === 2 ? PA.data[a] : PA.data[a].slice(0, -1);
      const ys = n === 2 ? PA.data[b] : PA.data[a].slice(1);
      const xm = n === 2 ? PA.model[a] : PA.model[a].slice(0, -1);
      const ym = n === 2 ? PA.model[b] : PA.model[a].slice(1);
      Plotly.react("d-plot-attr", [
        { type: "scatter", mode: map ? "markers" : "lines", name: t("data"), x: xs, y: ys, line: { color: th.accent, width: 1.4 }, marker: { color: th.accent, size: 3 } },
        { type: "scatter", mode: map ? "markers" : "lines", name: t("model"), x: xm, y: ym, line: { color: th.pink, width: 1.2 }, marker: { color: th.pink, size: 3 }, opacity: 0.75 },
      ], baseLayout({ xaxis: ax(n === 2 ? a : `${a}(n)`), yaxis: ax(n === 2 ? b : `${a}(n+1)`), legend: { orientation: "h", y: 1.08, x: 0 } }), PLOT_CONFIG);
    }
  }

  plotChaos() {
    const r = this.result;
    const th = TH();
    const map = r.system_type === "map";
    const ros = r.lyapunov;
    if (ros && ros.available) {
      const tr = [{ type: "scatter", mode: "lines", name: "⟨ln d⟩", x: ros.t, y: ros.lnd, line: { color: th.accent, width: 2 } }];
      if (ros.lambda_max > 0) {
        const [t0, t1] = ros.fit;
        tr.push({ type: "scatter", mode: "lines", name: `λ = ${fmt(ros.lambda_max, 4)}`, x: [t0, t1], y: [ros.fit_y0, ros.fit_y0 + ros.lambda_max * (t1 - t0)], line: { color: th.pink, width: 3, dash: "dash" } });
      }
      Plotly.react("d-plot-ros", tr, baseLayout({ xaxis: ax(map ? "n" : "t"), yaxis: ax("⟨ln d⟩"), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
    } else Plotly.purge("d-plot-ros");
    const zo = r.zero_one;
    if (zo && zo.available) {
      Plotly.react("d-plot-01", [{ type: "scatter", mode: "lines", x: zo.p, y: zo.q, line: { color: K_color(zo.K, th), width: 1 }, name: `K = ${fmt(zo.K, 3)}` }],
        baseLayout({ xaxis: ax("p(n)"), yaxis: ax("q(n)", { scaleanchor: "x" }), showlegend: true, legend: { x: 0, y: 1.1, orientation: "h" }, margin: { t: 50 } }), PLOT_CONFIG);
    } else Plotly.purge("d-plot-01");
    const sp = r.spectrum;
    if (sp && sp.available) {
      const traces = r.names.map((v, i) => ({ type: "scatter", mode: "lines", name: v, x: sp.freq.slice(1), y: sp.vars[v].psd_db.slice(1), line: { color: colorOf(th, v, i), width: 1.4 } }));
      Plotly.react("d-plot-spec", traces, baseLayout({ xaxis: ax(map ? "f (1/n)" : "f", { type: "log" }), yaxis: ax("PSD (dB)"), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
    } else Plotly.purge("d-plot-spec");
    const em = r.embedding;
    if (em) {
      this.$("embed-info").textContent = t("embedInfo", { tau: em.tau, tt: fmt(em.tau_time), m: em.m });
      Plotly.react("d-plot-fnn", [{ type: "bar", x: em.fnn.map((_, i) => i + 1), y: em.fnn.map((v) => v * 100), marker: { color: em.fnn.map((_, i) => (i + 1 === em.m ? th.pink : th.accent)) } }],
        baseLayout({ xaxis: ax("m", { dtick: 1 }), yaxis: ax("FNN %"), showlegend: false, margin: { t: 10 } }), PLOT_CONFIG);
    } else {
      this.$("embed-info").textContent = t("fnnOnlySingle");
      Plotly.purge("d-plot-fnn");
    }
  }

  copyEqs() {
    const r = this.result;
    if (!r) return;
    const lhs = (v) => (r.system_type === "map" ? `${v}(n+1)` : `d${v}/dt`);
    const text = r.names.map((v, i) => `${lhs(v)} = ${r.equations[i]}`).join("\n");
    const done = () => this.alert(t("copied"), "warn");
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => window.prompt("", text));
    else window.prompt("", text);
  }

  async openInLab() {
    const r = this.result;
    if (!r) return;
    const kind = r.system_type === "map" ? "map" : "ode";
    showMode(kind);
    const lab = LABS[kind];
    await lab.init();
    const ex = r.export || {};
    lab.applyCustom({
      equations: ex.equations || r.equations, params: ex.params || "", initial: ex.initial || r.initial,
      bif: ex.bif, poincare: ex.poincare,
      t_max: Math.max(50, (r.t_span[1] - r.t_span[0]) || 50),
      dt: Math.min(0.05, Math.max(0.001, r.dt || 0.01)),
    });
  }
}

function K_color(K, th) { return K > 0.8 ? th.pink : K < 0.3 ? th.good : th.amber; }
