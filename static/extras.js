/* ChaosLab – ek analizler ve kullanım özellikleri
   Lyapunov haritası · gecikmeli / kesirli sistemler · stroboskopik kesit · gömme + RQA + PE (veri) ·
   grafik dışa aktarma (PNG/SVG/CSV) · PDF / LaTeX rapor · paylaşım bağlantısı · çalışma karşılaştırma */
"use strict";

Object.assign(DICT.tr, {
  tabLmap: "Lyapunov Haritası", tabSpecial: "Gecikmeli / Kesirli", tabNl: "Gömme & RQA",
  lmapHead: "2-parametreli Lyapunov haritası — her ızgara noktası için λ_max (teğet vektör)",
  lmapPx: "Parametre (yatay)", lmapPy: "Parametre (dikey)", lmapRes: "Çözünürlük", lmapRun: "Haritayı hesapla",
  lmapInfo: "Kırmızı: λ > 0 (kaos), mavi: λ < 0 (denge / periyodik), beyaz ≈ 0 (sınır / yarı-periyodik), gri: ıraksak. Haritada bir noktaya tıklayınca o parametre değerleri kenar menüye yazılır.",
  lmapRunning: "Hesaplanıyor: {n} parametre noktası…", lmapDone: "{s} sn · {n} nokta · kaotik oran %{c} · ıraksak %{d}",
  lmapPicked: "Seçildi: {a} = {x}, {b} = {y} → kenar menüdeki parametreler güncellendi. 'Analiz et' ile inceleyin.",
  lmapNeed2: "Lyapunov haritası için sistemde en az iki parametre olmalı.",
  spHead: "Gecikmeli (DDE) ve kesirli mertebeden (Caputo) sistemler",
  spInfo: "DDE: gecikmeli değişkeni <code>x_d</code>, <code>y_d</code> … ile yazın (x(t − τ)); t ≤ 0 için geçmiş = başlangıç koşulu, sabit adımlı RK4. Kesirli: D<sup>q</sup>x = f(x, t), Grünwald–Letnikov açık şeması (kısa bellek ilkesi). En büyük Lyapunov üssü çıkan seriden Rosenstein yöntemiyle (model-bağımsız) kestirilir.",
  spType: "Tür", spDde: "Gecikmeli (DDE)", spFrac: "Kesirli mertebe", spTau: "Gecikme τ", spQ: "Mertebe q (tek değer veya her denklem için)",
  spMem: "Bellek (adım)", spEqs: "Denklemler (her satıra bir tane: dx/dt, dy/dt, …)", spParams: "Parametreler", spIc: "Başlangıç (virgülle)",
  spPreset: "Hazır örnek", spLoad: "Yükle", spFromSide: "Kenar menüdeki sistemi al", spRun: "Çöz ve analiz et",
  spRunning: "Çözülüyor…", spDone: "{s} sn · {n} adım", spTs: "Zaman serileri", spPhase: "Faz portresi", spRos: "Rosenstein: ⟨ln d(k)⟩",
  spDelayPlot: "x(t) – x(t − τ) gömmesi",
  nlHead: "Model-bağımsız analiz: gecikme gömmesi, Lyapunov (Rosenstein), recurrence plot + RQA, permütasyon entropisi",
  nlCol: "Sütun", nlState: "Çok sütunlu: durum uzayını doğrudan kullan", nlKind: "Veri türü", nlOde: "Sürekli (akış)", nlMap: "Ayrık (harita)",
  nlTau: "τ (örnek)", nlM: "m", nlTheiler: "Theiler", nlRR: "Hedef RR %", nlN: "RQA nokta", nlRun: "Analiz et",
  nlInfo: "Sol menüdeki dosya, zaman sütunu, Δt, t aralığı ve veri hazırlama ayarları kullanılır. τ: karşılıklı bilginin (AMI) ilk minimumu; m: yanlış en yakın komşu (FNN) oranının ~0'a indiği boyut. Boş bırakılan alanlar otomatik seçilir.",
  nlRunning: "Analiz ediliyor…", nlDone: "{s} sn · {n} örnek · τ = {tau} · m = {m}",
  nlAmi: "Karşılıklı bilgi I(τ)", nlFnn: "Yanlış en yakın komşu (FNN)", nlAttr: "Yeniden kurulan çekici", nlRos: "Rosenstein: ⟨ln d(k)⟩",
  nlRp: "Recurrence plot", nlRqa: "RQA ölçüleri", nlPe: "Permütasyon entropisi (normalize)", nlPeT: "Kayan pencere PE",
  nlNoFile: "Önce bir veri dosyası yükleyin ve sütun seçin.",
  rqaRR: "Yineleme oranı", rqaDET: "Determinizm", rqaL: "Ort. köşegen uzunluğu", rqaLmax: "En uzun köşegen", rqaENTR: "Köşegen entropisi",
  rqaLAM: "Laminerlik", rqaTT: "Tuzaklanma süresi", rqaVmax: "En uzun dikey", rqaEps: "Eşik ε (σ birimi)",
  strobeOpt: "t (stroboskopik: c = periyot)", strobeTitle: "Stroboskopik kesit: t = k·T, T =",
  expPng1: "PNG indir (ekrandaki görünüm)", expSvg: "SVG indir", expPng: "PNG indir (4×, yüksek çözünürlük)", expCsv: "Verileri CSV indir",
  report: "Rapor", reportTitle: "Rapor oluştur", reportPdf: "PDF (yazdır → PDF olarak kaydet)", reportTex: "LaTeX (.zip: .tex + şekiller)",
  reportHtml: "HTML dosyası", reportFigs: "Grafikleri ekle", reportNoRes: "Önce bir analiz çalıştırın.", reportBuilding: "Rapor hazırlanıyor… ({n} şekil)",
  reportName: "Rapor adı", reportGo: "Oluştur", reportPopup: "Açılır pencere engellendi: tarayıcıda bu site için açılır pencerelere izin verin.",
  repSystem: "Sistem", repParams: "Parametreler", repIc: "Başlangıç koşulu", repSummary: "Özet göstergeler", repLyap: "Lyapunov üsleri",
  repEq: "Denge / sabit noktalar", repFigs: "Şekiller", repData: "Veri", repIdent: "Tanımlanan denklemler", repNl: "Model-bağımsız analiz",
  repGenerated: "ChaosLab ile oluşturuldu", repSpecial: "Gecikmeli / kesirli sistem",
  share: "Paylaş", shareTitle: "Salt okunur paylaşım bağlantısı", shareMake: "Bağlantı oluştur", shareCopy: "Kopyala", shareRemove: "Paylaşımı kaldır",
  shareInfo: "Bağlantıyı açan herkes bu çalışmayı (kayıtlı son hâli) salt okunur görür; giriş gerekmez. Sunucunun erişilebildiği her yerde çalışır (yerelde yalnız bu bilgisayar / ağ).",
  shareRemoved: "Paylaşım kaldırıldı.", shareCopied: "Bağlantı kopyalandı.", sharedBadge: "paylaşılıyor",
  shareView: "Salt okunur paylaşım", shareBy: "paylaşan", shareSaveCopy: "Kopyasını hesabıma kaydet", shareClose: "Kapat",
  shareNotFound: "Paylaşım bulunamadı veya kaldırıldı.", shareSavedCopy: "Kopya kaydedildi: {t}",
  cmpWorks: "Karşılaştır", cmpWorksTitle: "Çalışmaları karşılaştır", cmpPick: "2–4 çalışma seçin", cmpGo: "Seçilenleri karşılaştır",
  cmpKind: "Tür", cmpSys: "Sistem / dosya", cmpEqs: "Denklemler", cmpParams: "Parametreler", cmpClass: "Sınıf", cmpL1: "λ₁ (en büyük)",
  cmpSpec: "Lyapunov spektrumu", cmpDky: "D_KY", cmpD2: "D₂", cmpK: "0–1 testi K", cmpDet: "RQA DET", cmpPe: "PE (m = 5)",
  cmpPhase: "Faz portresi", cmpLconv: "λ₁ yakınsaması", cmpBars: "Göstergeler", cmpNone: "Bu çalışmada analiz sonucu yok.",
  toData: "Veri laboratuvarına gönder", toDataDone: "Zaman serisi Veriden Tanımlama'ya aktarıldı (simülasyon_{k}.csv).",
});
Object.assign(DICT.en, {
  tabLmap: "Lyapunov Map", tabSpecial: "Delay / Fractional", tabNl: "Embedding & RQA",
  lmapHead: "Two-parameter Lyapunov map — λ_max for each grid point (tangent vector)",
  lmapPx: "Parameter (horizontal)", lmapPy: "Parameter (vertical)", lmapRes: "Resolution", lmapRun: "Compute map",
  lmapInfo: "Red: λ > 0 (chaos), blue: λ < 0 (equilibrium / periodic), white ≈ 0 (boundary / quasi-periodic), grey: diverged. Click a point to copy its parameter values into the side menu.",
  lmapRunning: "Computing: {n} parameter points…", lmapDone: "{s} s · {n} points · chaotic {c}% · diverged {d}%",
  lmapPicked: "Picked: {a} = {x}, {b} = {y} → side-menu parameters updated. Press 'Analyze' to inspect.",
  lmapNeed2: "The system needs at least two parameters for a Lyapunov map.",
  spHead: "Delay (DDE) and fractional-order (Caputo) systems",
  spInfo: "DDE: write delayed variables as <code>x_d</code>, <code>y_d</code> … (x(t − τ)); history = initial condition for t ≤ 0, fixed-step RK4. Fractional: D<sup>q</sup>x = f(x, t), explicit Grünwald–Letnikov scheme (short-memory principle). The largest Lyapunov exponent is estimated from the output series with Rosenstein's model-free method.",
  spType: "Type", spDde: "Delay (DDE)", spFrac: "Fractional order", spTau: "Delay τ", spQ: "Order q (one value or one per equation)",
  spMem: "Memory (steps)", spEqs: "Equations (one per line: dx/dt, dy/dt, …)", spParams: "Parameters", spIc: "Initial (comma separated)",
  spPreset: "Example", spLoad: "Load", spFromSide: "Take system from side menu", spRun: "Solve and analyze",
  spRunning: "Solving…", spDone: "{s} s · {n} steps", spTs: "Time series", spPhase: "Phase portrait", spRos: "Rosenstein: ⟨ln d(k)⟩",
  spDelayPlot: "x(t) – x(t − τ) embedding",
  nlHead: "Model-free analysis: delay embedding, Lyapunov (Rosenstein), recurrence plot + RQA, permutation entropy",
  nlCol: "Column", nlState: "Multi-column: use the state space directly", nlKind: "Data type", nlOde: "Continuous (flow)", nlMap: "Discrete (map)",
  nlTau: "τ (samples)", nlM: "m", nlTheiler: "Theiler", nlRR: "Target RR %", nlN: "RQA points", nlRun: "Analyze",
  nlInfo: "Uses the file, time column, Δt, t range and data-preparation settings from the left menu. τ: first minimum of mutual information (AMI); m: dimension where the false-nearest-neighbour (FNN) ratio drops to ~0. Empty fields are chosen automatically.",
  nlRunning: "Analyzing…", nlDone: "{s} s · {n} samples · τ = {tau} · m = {m}",
  nlAmi: "Mutual information I(τ)", nlFnn: "False nearest neighbours (FNN)", nlAttr: "Reconstructed attractor", nlRos: "Rosenstein: ⟨ln d(k)⟩",
  nlRp: "Recurrence plot", nlRqa: "RQA measures", nlPe: "Permutation entropy (normalized)", nlPeT: "Sliding-window PE",
  nlNoFile: "Load a data file and select columns first.",
  rqaRR: "Recurrence rate", rqaDET: "Determinism", rqaL: "Mean diagonal length", rqaLmax: "Longest diagonal", rqaENTR: "Diagonal entropy",
  rqaLAM: "Laminarity", rqaTT: "Trapping time", rqaVmax: "Longest vertical", rqaEps: "Threshold ε (σ units)",
  strobeOpt: "t (stroboscopic: c = period)", strobeTitle: "Stroboscopic section: t = k·T, T =",
  expPng1: "Download PNG (as shown)", expSvg: "Download SVG", expPng: "Download PNG (4×, high resolution)", expCsv: "Download data as CSV",
  report: "Report", reportTitle: "Create report", reportPdf: "PDF (print → save as PDF)", reportTex: "LaTeX (.zip: .tex + figures)",
  reportHtml: "HTML file", reportFigs: "Include plots", reportNoRes: "Run an analysis first.", reportBuilding: "Building report… ({n} figures)",
  reportName: "Report name", reportGo: "Create", reportPopup: "Pop-up blocked: allow pop-ups for this site in your browser.",
  repSystem: "System", repParams: "Parameters", repIc: "Initial condition", repSummary: "Summary indicators", repLyap: "Lyapunov exponents",
  repEq: "Equilibria / fixed points", repFigs: "Figures", repData: "Data", repIdent: "Identified equations", repNl: "Model-free analysis",
  repGenerated: "Generated with ChaosLab", repSpecial: "Delay / fractional system",
  share: "Share", shareTitle: "Read-only share link", shareMake: "Create link", shareCopy: "Copy", shareRemove: "Remove sharing",
  shareInfo: "Anyone opening the link sees this work (last saved state) read-only; no sign-in needed. Works wherever the server is reachable (locally: this computer / network only).",
  shareRemoved: "Sharing removed.", shareCopied: "Link copied.", sharedBadge: "shared",
  shareView: "Read-only share", shareBy: "shared by", shareSaveCopy: "Save a copy to my account", shareClose: "Close",
  shareNotFound: "Share not found or removed.", shareSavedCopy: "Copy saved: {t}",
  cmpWorks: "Compare", cmpWorksTitle: "Compare works", cmpPick: "Select 2–4 works", cmpGo: "Compare selected",
  cmpKind: "Kind", cmpSys: "System / file", cmpEqs: "Equations", cmpParams: "Parameters", cmpClass: "Class", cmpL1: "λ₁ (largest)",
  cmpSpec: "Lyapunov spectrum", cmpDky: "D_KY", cmpD2: "D₂", cmpK: "0–1 test K", cmpDet: "RQA DET", cmpPe: "PE (m = 5)",
  cmpPhase: "Phase portrait", cmpLconv: "λ₁ convergence", cmpBars: "Indicators", cmpNone: "This work has no analysis result.",
  toData: "Send to data lab", toDataDone: "Time series sent to Identify-from-data (simulation_{k}.csv).",
});
TR_EN.push(
  ["Zorlamalı Duffing Osilatörü (otonom değil)", "Forced Duffing Oscillator (non-autonomous)"],
  ["Zorlamalı Van der Pol (otonom değil)", "Forced Van der Pol (non-autonomous)"],
  ["Ueda Osilatörü (zorlamalı, otonom değil)", "Ueda Oscillator (forced, non-autonomous)"],
  ["Mackey–Glass (gecikmeli, 1B)", "Mackey–Glass (delay, 1D)"], ["Ikeda gecikmeli sistemi (1B)", "Ikeda delay system (1D)"],
  ["Kesirli Lorenz", "Fractional Lorenz"], ["Kesirli Chen", "Fractional Chen"], ["Kesirli (Caputo)", "Fractional (Caputo)"],
  ["Kaotik (λ > 0, veriden)", "Chaotic (λ > 0, from data)"], ["Düzenli (λ ≈ 0)", "Regular (λ ≈ 0)"],
  ["λ > 0: yakın yörüngeler üstel ayrışıyor", "λ > 0: nearby trajectories separate exponentially"],
  ["λ ≈ 0 / < 0: üstel ayrışma yok", "λ ≈ 0 / < 0: no exponential separation"],
  ["DET yüksek: deterministik yapı", "High DET: deterministic structure"], ["DET düşük: gürültü / stokastik baskın", "Low DET: noise / stochastic dominated"],
  ["DET orta düzey", "Medium DET"], ["PE ≈ 1: beyaz gürültüye yakın düzensizlik", "PE ≈ 1: irregularity close to white noise"],
  ["PE düşük: düzenli / periyodik", "Low PE: regular / periodic"], ["PE orta: karmaşık ama yapılı", "Medium PE: complex but structured"],
  ["Uyarı: gürültü de λ > 0 verir; düşük DET ile birlikte kaos kanıtı sayılmaz", "Note: noise also yields λ > 0; together with low DET this is not evidence of chaos"],
  ["Denklemlerde gecikmeli değişken (x_d, y_d, …) yok: sistem sıradan ODE olarak çözüldü.", "No delayed variable (x_d, y_d, …) in the equations: solved as an ordinary ODE."],
  ["Kısa bellek ilkesi: son", "Short-memory principle: last"], ["adım (", "steps ("], ["zaman birimi) kullanıldı.", "time units) used."],
  ["civarında ıraksadı.", "diverged around."], ["Yörünge t ≈", "Trajectory t ≈"],
  ["Paylaşım bulunamadı veya kaldırıldı.", "Share not found or removed."],
);

/* ================================================================ 1) grafik dışa aktarma */
const ICON_SVG = { width: 1000, height: 1000, path: "M200 150h450l150 150v550H200zM650 150v150h150M300 450h400M300 600h400M300 750h250", transform: "matrix(1 0 0 -1 0 1000)" };
const ICON_CSV = { width: 1000, height: 1000, path: "M150 150h700v700H150zM150 383h700M150 616h700M383 150v700M616 150v700", transform: "matrix(1 0 0 -1 0 1000)" };
const ICON_HI = { width: 1000, height: 1000, path: "M150 250h700v500H150zM250 650l150-200 120 140 90-90 140 150", transform: "matrix(1 0 0 -1 0 1000)" };

function plotFileName(gd) {
  const L = gd.layout || {};
  let n = (L.title && (L.title.text || L.title)) || "";
  if (!n || typeof n !== "string") {
    const head = gd.closest(".card-lab") && gd.closest(".card-lab").querySelector(".card-head");
    n = head ? head.textContent : gd.id;
  }
  n = String(n).replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}\-_. ]+/gu, "_").trim().slice(0, 60) || "chaoslab";
  return n.replace(/\s+/g, "_");
}
function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function csvCell(v) {
  if (v === null || v === undefined || (typeof v === "number" && !Number.isFinite(v))) return "";
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
// Grafikteki bir dizinin hangi zaman dizisine ait olduğunu laboratuvar durumundan bul (kimlik eşleşmesi)
function csvTimeSources() {
  const src = [];
  const add = (t, states, vars) => { if (isArrLike(t) && t.length) src.push({ t, states, vars }); };
  const labs = [...Object.values(typeof LABS !== "undefined" ? LABS : {}), typeof DATALAB !== "undefined" ? DATALAB : null];
  labs.forEach((lab) => {
    if (!lab) return;
    const d = lab.result;
    const vars = (d && d.variables) || [];
    if (lab.phw && lab.phw.phase) add(lab.phw.phase.t, lab.phw.phase.states, lab.phw.variables || vars);
    if (d && d.trajectory) add(d.trajectory.t, d.trajectory.states, vars);
    if (lab.tsr && lab.tsr.series) lab.tsr.series.forEach((s) => add(s.t, null, null));
    if (lab.special && lab.special.t) add(lab.special.t, lab.special.states || null, lab.special.variables || null);
  });
  return src;
}
function isArrLike(a) { return a && a.length !== undefined && typeof a !== "string"; }
function csvTimeFor(traces) {
  const src = csvTimeSources();
  for (const tr of traces) {
    for (const a of ["x", "y", "z"]) {
      const arr = tr[a];
      if (!isArrLike(arr)) continue;
      for (const S of src) {
        if (arr === S.t) return { t: S.t };
        if (S.states && S.states.includes(arr)) {
          const full = S.vars && S.vars.length === S.states.length && S.states.every((s) => s.length === S.t.length);
          return full ? S : { t: S.t };
        }
      }
    }
  }
  return null;
}
function gdAxisTitle(gd, a, tr) {
  const L = gd._fullLayout || gd.layout || {};
  const axObj = a === "z" || (tr && tr.type === "scatter3d")
    ? (L[tr.scene || "scene"] || {})[`${a}axis`]
    : L[(tr && tr[`${a}axis`] ? tr[`${a}axis`].replace(/^([xy])(\d*)$/, "$1axis$2") : `${a}axis`)];
  const ttl = axObj && axObj.title;
  const txt = typeof ttl === "string" ? ttl : ttl && ttl.text;
  return txt ? String(txt).replace(/<[^>]+>/g, "").replace(/\$/g, "").trim() : "";
}
function plotToCSV(gd) {
  const data = gd.data || [];
  const heat = data.find((tr) => tr.type === "heatmap" || tr.type === "contour");
  if (heat) {
    const xs = heat.x || (heat.z[0] || []).map((_, i) => i);
    const ys = heat.y || heat.z.map((_, i) => i);
    const rows = [["y \\ x", ...xs].map(csvCell).join(",")];
    heat.z.forEach((row, i) => rows.push([ys[i], ...row].map(csvCell).join(",")));
    return rows.join("\n");
  }
  const isArr = (a) => a && a.length !== undefined && typeof a !== "string";
  const len = (tr) => Math.max(0, ...["x", "y", "z"].map((a) => (isArr(tr[a]) ? tr[a].length : 0)));
  const nMax = Math.max(0, ...data.map(len));
  // Kısa izler (denge noktaları, işaretler) ana tabloya girmez; uzun izler aynı uzunlukta olmalı
  const main = data.filter((tr) => len(tr) >= Math.max(2, 0.5 * nMax));
  const T = csvTimeFor(main);
  if (T && T.states && main.length === 1) {
    // Tek yörünge: tüm durum değişkenleri + gerçek t (tam çözünürlük)
    const out = [["t", ...T.vars].map(csvCell).join(",")];
    for (let i = 0; i < T.t.length; i++) out.push([T.t[i], ...T.states.map((s) => s[i])].map(csvCell).join(","));
    return out.join("\n");
  }
  const cols = T ? [["t", Array.from(T.t)]] : [];
  main.forEach((tr, k) => {
    const nm = String(tr.name || `trace${k + 1}`).replace(/<[^>]+>/g, "");
    const axs = ["x", "y", "z"].filter((a) => isArr(tr[a]) && !(T && tr[a] === T.t));
    axs.forEach((a) => {
      const ax = gdAxisTitle(gd, a, tr);
      const label = main.length === 1 ? (ax || a) : axs.length === 1 ? nm : `${nm}:${ax || a}`;
      cols.push([label, Array.from(tr[a])]);
    });
  });
  if (!cols.length) return "";
  const n = Math.max(...cols.map((c) => c[1].length));
  const out = [cols.map((c) => csvCell(c[0])).join(",")];
  for (let i = 0; i < n; i++) out.push(cols.map((c) => csvCell(c[1][i])).join(","));
  return out.join("\n");
}
function printableFigure(gd, light = true) {
  const layout = screenFigure(gd).layout;
  if (light) {
    const fix = (axObj) => {
      if (!axObj || typeof axObj !== "object") return;
      axObj.gridcolor = "#dddddd"; axObj.zerolinecolor = "#999999"; axObj.linecolor = "#666666";
      axObj.tickfont = { ...(axObj.tickfont || {}), color: "#222222" };
      if (axObj.title && typeof axObj.title === "object") axObj.title.font = { ...(axObj.title.font || {}), color: "#111111" };
      if ("backgroundcolor" in axObj) axObj.backgroundcolor = "#f6f6f6";
    };
    Object.keys(layout).forEach((k) => {
      if (/^[xy]axis\d*$/.test(k)) fix(layout[k]);
      if (/^scene\d*$/.test(k)) ["xaxis", "yaxis", "zaxis"].forEach((a) => fix(layout[k][a]));
    });
    layout.paper_bgcolor = "#ffffff";
    layout.plot_bgcolor = "#ffffff";
    layout.font = { ...(layout.font || {}), color: "#111111" };
    if (layout.legend) layout.legend.bgcolor = "rgba(255,255,255,0.85)";
    if (layout.title && typeof layout.title === "object") layout.title.font = { ...(layout.title.font || {}), color: "#111111" };
  }
  delete layout.width; delete layout.height;
  return { data: gd.data, layout };
}
/* Ekranda görünen hâliyle dışa aktarım: döndürülmüş 3B kamera(lar) + tema arka planı (saydam değil) */
function screenFigure(gd) {
  const layout = JSON.parse(JSON.stringify(gd.layout || {}));
  const fl = gd._fullLayout || {};
  Object.keys(fl).filter((k) => /^scene\d*$/.test(k)).forEach((k) => {
    let cam = null;
    try { cam = fl[k]._scene && fl[k]._scene.getCamera ? fl[k]._scene.getCamera() : null; } catch (e) { cam = null; }
    cam = cam || (fl[k].camera ? JSON.parse(JSON.stringify(fl[k].camera)) : null);
    if (cam) { layout[k] = layout[k] || {}; layout[k].camera = cam; }
    if (fl[k].aspectratio && layout[k]) { layout[k].aspectmode = "manual"; layout[k].aspectratio = { ...fl[k].aspectratio }; }
  });
  const bg = cssVar("--panel") || "#111c33";
  if (!layout.paper_bgcolor || /rgba\(0, ?0, ?0, ?0\)|transparent/.test(layout.paper_bgcolor)) layout.paper_bgcolor = bg;
  delete layout.width; delete layout.height;
  return { data: gd.data, layout };
}
function exportImage(gd, format, scale) {
  const w = gd.clientWidth || 1000, h = gd.clientHeight || 600;
  Plotly.downloadImage(screenFigure(gd), { format, filename: plotFileName(gd), width: w, height: h, scale: scale || 1 });
}
PLOT_CONFIG.modeBarButtonsToRemove = [...(PLOT_CONFIG.modeBarButtonsToRemove || []), "toImage"];
PLOT_CONFIG.modeBarButtonsToAdd = [
  { name: "chaoslab-png", title: "PNG", icon: Plotly.Icons.camera, click: (gd) => exportImage(gd, "png", 2) },
  { name: "chaoslab-svg", title: "SVG", icon: ICON_SVG, click: (gd) => exportImage(gd, "svg", 1) },
  { name: "chaoslab-png4", title: "PNG 4×", icon: ICON_HI, click: (gd) => exportImage(gd, "png", 4) },
  { name: "chaoslab-csv", title: "CSV", icon: ICON_CSV, click: (gd) => {
    const csv = plotToCSV(gd);
    if (csv) downloadBlob(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), `${plotFileName(gd)}.csv`);
  } },
];
function relabelModebar() {
  PLOT_CONFIG.modeBarButtonsToAdd[0].title = t("expPng1");
  PLOT_CONFIG.modeBarButtonsToAdd[1].title = t("expSvg");
  PLOT_CONFIG.modeBarButtonsToAdd[2].title = t("expPng");
  PLOT_CONFIG.modeBarButtonsToAdd[3].title = t("expCsv");
}

/* ================================================================ yardımcılar */
function xEl(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }
function addTab(view, p, key, labelKey, afterKey, paneHTML) {
  const nav = view.querySelector(".lab-tabs");
  const li = xEl(`<li class="nav-item" role="presentation"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#${p}-tab-${key}" type="button" role="tab" data-i18n="${labelKey}"></button></li>`);
  const after = afterKey ? nav.querySelector(`[data-bs-target="#${p}-tab-${afterKey}"]`) : null;
  if (after) after.parentElement.after(li); else nav.appendChild(li);
  const pane = xEl(`<div class="tab-pane fade" id="${p}-tab-${key}" role="tabpanel">${paneHTML}</div>`);
  const afterPane = afterKey ? $(`${p}-tab-${afterKey}`) : null;
  if (afterPane) afterPane.after(pane); else $(`${p}-content`).appendChild(pane);
  applyI18n(li); applyI18n(pane); renderStaticTex(pane);
  li.querySelector("button").addEventListener("shown.bs.tab", resizeVisiblePlots);
  return pane;
}
function divergingScale(lo, hi) {
  /* 0'da beyaz: negatif mavi, pozitif kırmızı */
  if (!(hi > 0)) return [[0, "#1d4ed8"], [1, "#e0f2fe"]];
  if (!(lo < 0)) return [[0, "#fff1f2"], [1, "#b91c1c"]];
  const z = -lo / (hi - lo);
  return [[0, "#1e3a8a"], [Math.max(0.0001, z * 0.6), "#3b82f6"], [z, "#f8fafc"], [Math.min(0.9999, z + (1 - z) * 0.35), "#f97316"], [1, "#b91c1c"]];
}
function setParamValue(text, name, val) {
  const re = new RegExp(`(^|[,\\n;]\\s*)${name}\\s*=\\s*[^,\\n;]*`);
  return re.test(text) ? text.replace(re, `$1${name}=${val}`) : `${text}${text.trim() ? ", " : ""}${name}=${val}`;
}
function paramValues(text) {
  const out = {};
  String(text || "").split(/[,\n;]/).forEach((s) => {
    const m = s.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.+?)\s*$/);
    if (m) { const v = Number(m[2]); out[m[1]] = Number.isFinite(v) ? v : (() => { try { return Function(`"use strict";return (${m[2].replace(/\^/g, "**").replace(/[^0-9+\-*/(). e]/g, "")})`)(); } catch (e) { return NaN; } })(); }
  });
  return out;
}

/* ================================================================ 2) Lyapunov haritası (ODE + harita) */
function lmapPane(p, ode) {
  return `
    <div class="card-lab">
      <div class="card-head">${T("lmapHead")}</div>
      <form id="${p}-lm-form" class="row g-2 align-items-end" novalidate>
        <div class="col-6 col-md-2"><label class="form-label" for="${p}-lm-px">${T("lmapPx")}</label><select id="${p}-lm-px" class="form-select form-select-sm mono"></select></div>
        <div class="col-3 col-md-1">${numIn(`${p}-lm-xmin`, "min")}</div>
        <div class="col-3 col-md-1">${numIn(`${p}-lm-xmax`, "max")}</div>
        <div class="col-6 col-md-2"><label class="form-label" for="${p}-lm-py">${T("lmapPy")}</label><select id="${p}-lm-py" class="form-select form-select-sm mono"></select></div>
        <div class="col-3 col-md-1">${numIn(`${p}-lm-ymin`, "min")}</div>
        <div class="col-3 col-md-1">${numIn(`${p}-lm-ymax`, "max")}</div>
        <div class="col-6 col-md-1">${numIn(`${p}-lm-res`, T("lmapRes"), 'min="2" max="250" step="1" value="40"')}</div>
        ${ode ? `<div class="col-6 col-md-1">${numIn(`${p}-lm-tr`, T("transient"), 'min="0" value="30"')}</div>
        <div class="col-6 col-md-1">${numIn(`${p}-lm-tt`, T("totalT"), 'min="0" value="100"')}</div>
        <div class="col-6 col-md-1">${numIn(`${p}-lm-dt`, "Δt (RK4)", 'min="0" value="0.01"')}</div>`
        : `<div class="col-6 col-md-1">${numIn(`${p}-lm-tr`, T("transientIter"), 'min="0" value="300"')}</div>
        <div class="col-6 col-md-1">${numIn(`${p}-lm-n`, "N", 'min="10" value="1000"')}</div>`}
        <div class="col-12 col-md-2"><button type="submit" id="${p}-lm-btn" class="btn btn-analyze btn-sm w-100"><span class="spinner-border spinner-border-sm me-1 d-none" role="status"></span>${T("lmapRun")}</button></div>
      </form>
      ${bgSw()}
      <div class="detail mt-2" id="${p}-lm-info" data-i18n="lmapInfo"></div>
    </div>
    ${plotCard(`${p}-plot-lm`, "plot-xl").replace('class="card-lab"', 'class="card-lab mt-3"')}`;
}

Lab.prototype.fillLmap = function (force) {
  const names = this.paramNames();
  const px = this.$("lm-px"), py = this.$("lm-py");
  const cx = px.value, cy = py.value;
  fillSelect(px, names, names.includes(cx) ? cx : this.$("bif-param").value || names[0]);
  const second = names.find((n) => n !== px.value) || names[0];
  fillSelect(py, names, names.includes(cy) && cy !== px.value ? cy : second);
  if (force || !this.$("lm-xmin").value) {
    const pv = paramValues(this.$("params").value);
    const setR = (sel, a, b) => {
      const n = sel.value;
      if (n === this.$("bif-param").value && this.$("bif-min").value) { this.$(a).value = this.$("bif-min").value; this.$(b).value = this.$("bif-max").value; return; }
      const v = pv[n];
      const span = Number.isFinite(v) && v !== 0 ? Math.abs(v) * 0.5 : 1;
      const c = Number.isFinite(v) ? v : 0;
      this.$(a).value = Number((c - span).toPrecision(4)); this.$(b).value = Number((c + span).toPrecision(4));
    };
    setR(px, "lm-xmin", "lm-xmax");
    setR(py, "lm-ymin", "lm-ymax");
  }
};

Lab.prototype.runLmap = async function (ev) {
  if (ev) ev.preventDefault();
  this.clearAlerts();
  let payload;
  try {
    if (this.paramNames().length < 2) throw new Error(t("lmapNeed2"));
    const res = Math.round(this.num("lm-res", t("lmapRes")));
    payload = {
      ...this.collectSystem(), px: this.$("lm-px").value, py: this.$("lm-py").value,
      x_min: this.num("lm-xmin", "min"), x_max: this.num("lm-xmax", "max"), nx: res,
      y_min: this.num("lm-ymin", "min"), y_max: this.num("lm-ymax", "max"), ny: res,
    };
    if (this.ode) Object.assign(payload, { t_transient: this.num("lm-tr", t("transient")), t_total: this.num("lm-tt", t("totalT")), dt: this.num("lm-dt", "Δt") });
    else Object.assign(payload, { transient: Math.round(this.num("lm-tr", t("transient"))), n_iter: Math.round(this.num("lm-n", "N")) });
  } catch (err) { this.alert(err.message); return; }
  const work = payload.nx * payload.ny * (this.ode ? payload.t_total / payload.dt : payload.transient + payload.n_iter);
  setBusy(this.$("lm-btn"), true);
  this.say("lm-info", "lmapRunning", { n: payload.nx * payload.ny });
  try {
    const data = await runTask(this, `${this.kind}.lyapmap`, `${this.base}/lyapmap`, payload, "lmap", this.$("lm-info"), { autoBg: work > (this.ode ? 4e7 : 4e8) });
    this.lmap = data;
    this.plotLmap();
    this.say("lm-info", "lmapDone", { s: (data.elapsed || 0).toFixed(2), n: data.nx * data.ny, c: fmt(100 * (data.chaotic_frac || 0), 3), d: fmt(100 * (data.diverged_frac || 0), 3) });
  } catch (err) {
    this.alert(err.message);
    this.$("lm-info").textContent = `${t("error")} ${err.message}`;
  } finally { setBusy(this.$("lm-btn"), false); }
};

Lab.prototype.plotLmap = function () {
  const d = this.lmap;
  if (!d) return;
  const th = TH();
  const lo = d.lam_min ?? -1, hi = d.lam_max ?? 1;
  const tr = {
    type: "heatmap", x: d.x, y: d.y, z: d.lam, zsmooth: false, colorscale: divergingScale(lo, hi), zmin: lo, zmax: hi,
    colorbar: { title: { text: "λ<sub>max</sub>" }, thickness: 14, tickfont: { color: th.tick, size: FS.tick } },
    hovertemplate: `${d.px}=%{x:.5g}<br>${d.py}=%{y:.5g}<br>λ=%{z:.4f}<extra></extra>`, hoverongaps: false,
  };
  const L = baseLayout({ title: ttl(`${t("tabLmap")} — λ<sub>max</sub>(${d.px}, ${d.py})`), xaxis: ax(d.px), yaxis: ax(d.py), plot_bgcolor: "#6b7280" });
  const id = `${this.p}-plot-lm`;
  Plotly.react(id, [tr], L, PLOT_CONFIG);
  const gd = $(id);
  if (!gd._lmClick) {
    gd._lmClick = true;
    gd.on("plotly_click", (ev) => {
      const pt = ev.points && ev.points[0];
      if (!pt || !this.lmap) return;
      const x = Number(Number(pt.x).toPrecision(6)), y = Number(Number(pt.y).toPrecision(6));
      let txt = this.$("params").value;
      txt = setParamValue(txt, this.lmap.px, x);
      txt = setParamValue(txt, this.lmap.py, y);
      this.$("params").value = txt;
      this.$("preset").value = "custom";
      this.say("lm-info", "lmapPicked", { a: this.lmap.px, x, b: this.lmap.py, y });
    });
  }
};

/* ---------------------------------------------------------------- stroboskopik kesit */
const _fillVarSel = Lab.prototype.fillVarSelectors;
Lab.prototype.fillVarSelectors = function (axes) {
  const prev = this.ode ? this.$("pc-var").value : null;
  _fillVarSel.call(this, axes);
  if (!this.ode) return;
  const sel = this.$("pc-var");
  if (![...sel.options].some((o) => o.value === "t")) {
    const o = document.createElement("option");
    o.value = "t"; o.textContent = t("strobeOpt");
    sel.appendChild(o);
  }
  if (prev === "t") { sel.value = "t"; this.fillPcAxes(); }
};
const _useMean = Lab.prototype.useMean;
Lab.prototype.useMean = function () {
  if (this.ode && this.$("pc-var").value === "t") return;
  _useMean.call(this);
};
const _plotPc = Lab.prototype.plotPoincare;
Lab.prototype.plotPoincare = function () {
  _plotPc.call(this);
  const d = this.pc;
  if (d && d.stroboscopic) Plotly.relayout(`${this.p}-plot-pc`, { title: ttl(`${t("strobeTitle")} ${fmt(d.plane_value, 6)}`) });
};

/* ---------------------------------------------------------------- gecikmeli / kesirli (ODE) */
function specialPane(p) {
  return `
    <div class="card-lab">
      <div class="card-head">${T("spHead")}</div>
      <div class="detail mb-2" data-i18n-html="spInfo"></div>
      <form id="${p}-sp-form" class="row g-2 align-items-end" novalidate>
        <div class="col-12 col-md-4"><label class="form-label" for="${p}-sp-preset">${T("spPreset")}</label>
          <div class="input-group input-group-sm"><select id="${p}-sp-preset" class="form-select form-select-sm"></select><button type="button" id="${p}-sp-load" class="btn btn-outline-info">${T("spLoad")}</button></div></div>
        <div class="col-6 col-md-2"><label class="form-label" for="${p}-sp-kind">${T("spType")}</label>
          <select id="${p}-sp-kind" class="form-select form-select-sm"><option value="dde" data-i18n="spDde"></option><option value="frac" data-i18n="spFrac"></option></select></div>
        <div class="col-6 col-md-2 sp-dde">${numIn(`${p}-sp-tau`, T("spTau"), 'min="0" value="17"')}</div>
        <div class="col-6 col-md-3 sp-frac d-none"><label class="form-label" for="${p}-sp-q">${T("spQ")}</label><input id="${p}-sp-q" class="form-control form-control-sm mono" value="0.98"></div>
        <div class="col-6 col-md-2 sp-frac d-none">${numIn(`${p}-sp-mem`, T("spMem"), 'min="100" step="100" value="20000"')}</div>
        <div class="col-12 col-md-6"><label class="form-label" for="${p}-sp-eqs">${T("spEqs")}</label><textarea id="${p}-sp-eqs" class="form-control form-control-sm mono" rows="3" spellcheck="false"></textarea></div>
        <div class="col-12 col-md-3"><label class="form-label" for="${p}-sp-params">${T("spParams")}</label><textarea id="${p}-sp-params" class="form-control form-control-sm mono" rows="3" spellcheck="false"></textarea></div>
        <div class="col-12 col-md-3"><label class="form-label" for="${p}-sp-ic">${T("spIc")}</label><input id="${p}-sp-ic" class="form-control form-control-sm mono">
          <button type="button" id="${p}-sp-side" class="btn btn-outline-secondary btn-sm mt-2 w-100">${T("spFromSide")}</button></div>
        <div class="col-4 col-md-2">${numIn(`${p}-sp-tmax`, "t<sub>max</sub>", 'min="0" value="1000"')}</div>
        <div class="col-4 col-md-2">${numIn(`${p}-sp-dt`, "Δt", 'min="0" value="0.1"')}</div>
        <div class="col-4 col-md-2">${numIn(`${p}-sp-tr`, T("transient"), 'min="0" value="100"')}</div>
        <div class="col-12 col-md-3"><button type="submit" id="${p}-sp-btn" class="btn btn-analyze btn-sm w-100"><span class="spinner-border spinner-border-sm me-1 d-none" role="status"></span>${T("spRun")}</button></div>
      </form>
      ${bgSw()}
      <div class="detail mt-2" id="${p}-sp-info"></div>
      <div class="chips mt-2" id="${p}-sp-chips"></div>
      <div id="${p}-sp-tex" class="tex-block mt-2"></div>
    </div>
    ${plotCard(`${p}-plot-sp-ts`, "plot-mid", T("spTs")).replace('class="card-lab"', 'class="card-lab mt-3"')}
    <div class="row g-3 mt-0">
      <div class="col-xl-6"><div class="card-lab"><div class="card-head" id="${p}-sp-phase-head">${T("spPhase")}</div><div id="${p}-plot-sp-ph" class="plot plot-tall"></div></div></div>
      <div class="col-xl-6">${plotCard(`${p}-plot-sp-ros`, "plot-tall", T("spRos"))}</div>
    </div>`;
}

Lab.prototype.initSpecial = async function () {
  const sel = this.$("sp-preset");
  try { this.spPresets = await api("/api/special/presets"); } catch (e) { this.spPresets = {}; }
  Object.entries(this.spPresets).forEach(([k, v]) => { const o = document.createElement("option"); o.value = k; o.dataset.name = v.name; o.textContent = trB(v.name); sel.appendChild(o); });
  const kindSync = () => this.spKindSync();
  this.$("sp-kind").addEventListener("change", kindSync);
  this.$("sp-load").addEventListener("click", () => {
    const pr = this.spPresets[sel.value];
    if (!pr) return;
    this.$("sp-kind").value = pr.kind;
    this.$("sp-eqs").value = pr.equations.join("\n");
    this.$("sp-params").value = pr.params;
    this.$("sp-ic").value = pr.initial.join(", ");
    if (pr.tau) this.$("sp-tau").value = pr.tau;
    if (pr.q) this.$("sp-q").value = pr.q;
    this.$("sp-tmax").value = pr.t_max; this.$("sp-dt").value = pr.dt; this.$("sp-tr").value = pr.transient;
    kindSync();
  });
  this.$("sp-side").addEventListener("click", () => {
    const v = this.vars();
    this.$("sp-eqs").value = v.map((x) => this.$(`eq-${x}`).value.trim()).join("\n");
    this.$("sp-params").value = this.$("params").value;
    this.$("sp-ic").value = v.map((x) => this.$(`ic-${x}`).value).join(", ");
  });
  this.$("sp-form").addEventListener("submit", (e) => this.runSpecial(e));
  if (!this.$("sp-eqs").value) { this.$("sp-load").click(); }
  kindSync();
};

Lab.prototype.spKindSync = function () {
  const f = this.$("sp-kind").value === "frac";
  $(`view-${this.kind}`).querySelectorAll(".sp-frac").forEach((e) => e.classList.toggle("d-none", !f));
  $(`view-${this.kind}`).querySelectorAll(".sp-dde").forEach((e) => e.classList.toggle("d-none", f));
};

Lab.prototype.runSpecial = async function (ev) {
  if (ev) ev.preventDefault();
  this.clearAlerts();
  let payload;
  try {
    const equations = this.$("sp-eqs").value.split("\n").map((s) => s.trim()).filter(Boolean);
    const initial = this.$("sp-ic").value.split(/[,;\s]+/).filter(Boolean).map(Number);
    if (!equations.length) throw new Error(t("errEmptyEq", { v: "x" }));
    if (initial.length !== equations.length || initial.some((v) => !Number.isFinite(v))) throw new Error(t("errNumber", { name: t("spIc") }));
    payload = {
      equations, initial, params: this.$("sp-params").value.trim(), kind: this.$("sp-kind").value,
      tau: this.num("sp-tau", t("spTau")), q: this.$("sp-q").value.trim() || "1",
      t_max: this.num("sp-tmax", "t_max"), dt: this.num("sp-dt", "Δt"), transient: this.num("sp-tr", t("transient")),
      memory: Math.round(this.num("sp-mem", t("spMem"))),
    };
  } catch (err) { this.alert(err.message); return; }
  setBusy(this.$("sp-btn"), true);
  this.say("sp-info", "spRunning");
  try {
    const steps = payload.t_max / payload.dt;
    const data = await runTask(this, "ode.special", "/api/special", payload, "special", this.$("sp-info"),
      { autoBg: payload.kind === "frac" ? steps * Math.min(steps, payload.memory) > 3e9 : steps > 2e6 });
    this.special = data;
    this.plotSpecial();
    this.say("sp-info", "spDone", { s: (data.elapsed || 0).toFixed(2), n: data.n_points });
    (data.warnings || []).forEach((w) => this.alert(trB(w), "warn"));
  } catch (err) {
    this.alert(err.message);
    this.$("sp-info").textContent = `${t("error")} ${err.message}`;
  } finally { setBusy(this.$("sp-btn"), false); }
};

Lab.prototype.plotSpecial = function () {
  const d = this.special;
  if (!d) return;
  const th = TH();
  const vars = d.variables;
  const L = d.lyapunov || {};
  const lam = L.available ? L.lambda_max : null;
  const tone = d.verdict.startsWith("Kaotik") ? "" : d.verdict.startsWith("Iraksak") ? "amber" : "violet";
  this.$("sp-chips").innerHTML = [`<span class="chip ${tone}">${escapeHtml(trB(d.verdict))}</span>`, `<span class="chip">${escapeHtml(trB(d.label))}</span>`,
    `<span class="chip">λ ≈ ${fmt(lam, 4)}</span>`, d.mean_period ? `<span class="chip violet">⟨T⟩ ≈ ${fmt(d.mean_period, 4)}</span>` : "",
    d.embedding ? `<span class="chip">${d.embedding.state ? "state" : `τ = ${d.embedding.tau}, m = ${d.embedding.m}`}</span>` : ""].join("");
  tex(this.$("sp-tex"), `\\begin{aligned} ${d.latex.map((s) => s.replace(" = ", " &= ")).join(" \\\\ ")} \\end{aligned}`, true);
  Plotly.react(`${this.p}-plot-sp-ts`, vars.map((v, i) => ({ type: "scatter", mode: "lines", name: v, x: d.t, y: d.states[i], line: { width: 1.3, color: colorOf(th, v, i) } })),
    baseLayout({ xaxis: ax("t"), yaxis: ax(vars.join(", ")), legend: { orientation: "h", y: 1.1, x: 0 }, margin: { t: 40 } }), PLOT_CONFIG);
  let ph;
  if (vars.length >= 3) {
    ph = [{ type: "scatter3d", mode: "lines", x: d.states[0], y: d.states[1], z: d.states[2], line: { width: 2, color: th.accent } }];
    Plotly.react(`${this.p}-plot-sp-ph`, ph, baseLayout({ margin: { l: 0, r: 0, t: 10, b: 0 }, showlegend: false,
      scene: { xaxis: sceneAxis(vars[0]), yaxis: sceneAxis(vars[1]), zaxis: sceneAxis(vars[2]), aspectmode: "cube" } }), PLOT_CONFIG);
    this.$("sp-phase-head").textContent = t("spPhase");
  } else if (vars.length === 2) {
    Plotly.react(`${this.p}-plot-sp-ph`, [{ type: "scatter", mode: "lines", x: d.states[0], y: d.states[1], line: { width: 1.2, color: th.accent } }],
      baseLayout({ xaxis: ax(vars[0]), yaxis: ax(vars[1]), showlegend: false }), PLOT_CONFIG);
    this.$("sp-phase-head").textContent = t("spPhase");
  } else {
    /* 1B: x(t) – x(t−τ) (DDE) veya x(t) – x(t+1 örnek) */
    const dtp = d.t.length > 1 ? d.t[1] - d.t[0] : 1;
    const lag = Math.max(1, Math.round((d.kind === "dde" ? (Number(this.$("sp-tau").value) || 1) : (d.embedding ? d.embedding.tau * (d.dt || 0.01) : dtp)) / dtp));
    const x = d.states[0];
    const k0 = d.t.findIndex((tt) => tt >= (d.transient || 0));
    Plotly.react(`${this.p}-plot-sp-ph`, [{ type: "scatter", mode: "lines", x: x.slice(Math.max(k0, lag)), y: x.slice(Math.max(k0, lag) - lag, x.length - lag), line: { width: 1.2, color: th.accent } }],
      baseLayout({ xaxis: ax("x(t)"), yaxis: ax("x(t − τ)"), showlegend: false }), PLOT_CONFIG);
    this.$("sp-phase-head").textContent = t("spDelayPlot");
  }
  if (L.available) {
    const tr = [{ type: "scatter", mode: "lines", name: "⟨ln d⟩", x: L.t, y: L.lnd, line: { color: th.accent, width: 2 } }];
    if (L.lambda_max > 0) tr.push({ type: "scatter", mode: "lines", name: `λ = ${fmt(L.lambda_max, 4)}`, x: L.fit, y: [L.fit_y0, L.fit_y0 + L.lambda_max * (L.fit[1] - L.fit[0])], line: { color: th.pink, width: 3, dash: "dash" } });
    Plotly.react(`${this.p}-plot-sp-ros`, tr, baseLayout({ xaxis: ax("Δt"), yaxis: ax("⟨ln d⟩"), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
  } else Plotly.purge(`${this.p}-plot-sp-ros`);
};

/* ---------------------------------------------------------------- sonuç yuvaları + kayıt */
ALL_SLOTS.push("lmap", "special");
const _labSetResults = Lab.prototype.setResults;
Lab.prototype.setResults = function (r) {
  _labSetResults.call(this, r);
  if (this.lmap) { this.plotLmap(); this.say("lm-info", "statusRestored", { n: this.lmap.nx * this.lmap.ny }); }
  if (this.special && this.ode) { this.plotSpecial(); this.say("sp-info", "statusRestored", { n: this.special.n_points }); }
};
const _labRestore = Lab.prototype.restoreState;
Lab.prototype.restoreState = function (st) {
  _labRestore.call(this, st);
  ["lm", ...(this.ode ? ["sp-ts", "sp-ph", "sp-ros"] : [])].forEach((k) => { const el = this.$(`plot-${k}`); if (el) Plotly.purge(el); });
  if (this.ode && this.$("sp-chips")) { this.$("sp-chips").innerHTML = ""; this.$("sp-tex").innerHTML = ""; this.spKindSync(); }
};
const _labRerender = Lab.prototype.rerender;
Lab.prototype.rerender = function () {
  _labRerender.call(this);
  if (this.lmap) this.plotLmap();
  if (this.special) this.plotSpecial();
};
const _loadPreset = Lab.prototype.loadPreset;
Lab.prototype.loadPreset = function (key) {
  _loadPreset.call(this, key);
  if (this.$("lm-px")) { this.lmap = null; Plotly.purge(this.$("plot-lm")); this.fillLmap(true); }
};

/* ODE / harita zaman serisini veri laboratuvarına gönder (gömme, RQA, PE için) */
Lab.prototype.sendToData = async function () {
  const d = this.result;
  if (!d) { this.alert(t("reportNoRes")); return; }
  const tr = d.trajectory;
  const vars = d.variables;
  const rows = [["t", ...vars].join(",")];
  const n = tr.t.length;
  for (let i = 0; i < n; i++) rows.push([tr.t[i], ...vars.map((_, j) => tr.states[j][i])].map(csvCell).join(","));
  const csv = rows.join("\n");
  const name = `simulasyon_${this.kind}.csv`;
  showMode("data");
  await DATALAB.init();
  DATALAB.file = { name, b64: b64FromText(csv) };
  DATALAB.$("file-info").removeAttribute("data-i18n");
  DATALAB.$("file-info").textContent = name;
  await DATALAB.inspect(null, true);
  toast(t("toDataDone", { k: this.kind }), "good");
};

/* ================================================================ 3) veri: gömme + RQA + PE */
function nlPane() {
  const p = "d";
  return `
    <div class="card-lab">
      <div class="card-head">${T("nlHead")}</div>
      <form id="d-nl-form" class="row g-2 align-items-end" novalidate>
        <div class="col-6 col-md-2"><label class="form-label" for="d-nl-col">${T("nlCol")}</label><select id="d-nl-col" class="form-select form-select-sm mono"></select></div>
        <div class="col-6 col-md-2"><label class="form-label" for="d-nl-kind">${T("nlKind")}</label>
          <select id="d-nl-kind" class="form-select form-select-sm"><option value="auto" data-i18n="auto"></option><option value="ode" data-i18n="nlOde"></option><option value="map" data-i18n="nlMap"></option></select></div>
        <div class="col-4 col-md-1">${numIn(`${p}-nl-tau`, T("nlTau"), 'min="1" step="1" placeholder="auto"')}</div>
        <div class="col-4 col-md-1">${numIn(`${p}-nl-m`, T("nlM"), 'min="1" max="12" step="1" placeholder="auto"')}</div>
        <div class="col-4 col-md-1">${numIn(`${p}-nl-th`, T("nlTheiler"), 'min="0" step="1" placeholder="auto"')}</div>
        <div class="col-4 col-md-1">${numIn(`${p}-nl-rr`, T("nlRR"), 'min="0.1" max="40" step="0.5" value="5"')}</div>
        <div class="col-4 col-md-1">${numIn(`${p}-nl-n`, T("nlN"), 'min="200" max="4000" step="100" value="1500"')}</div>
        <div class="col-12 col-md-2"><button type="submit" id="d-nl-btn" class="btn btn-analyze btn-sm w-100"><span class="spinner-border spinner-border-sm me-1 d-none" role="status"></span>${T("nlRun")}</button></div>
      </form>
      <div class="form-check form-switch small mt-1"><input class="form-check-input" type="checkbox" id="d-nl-state2"><label class="form-check-label" for="d-nl-state2">${T("nlState")}</label></div>
      <div class="detail mt-2" data-i18n="nlInfo"></div>
      <div class="detail mt-1" id="d-nl-info"></div>
      <div class="chips mt-2" id="d-nl-chips"></div>
    </div>
    <div class="row g-3 mt-0">
      <div class="col-xl-4">${plotCard("d-plot-nl-ami", "plot-mid", T("nlAmi"))}</div>
      <div class="col-xl-4">${plotCard("d-plot-nl-fnn", "plot-mid", T("nlFnn"))}</div>
      <div class="col-xl-4">${plotCard("d-plot-nl-ros", "plot-mid", T("nlRos"))}</div>
    </div>
    <div class="row g-3 mt-0">
      <div class="col-xl-6">${plotCard("d-plot-nl-rp", "plot-tall", T("nlRp"))}</div>
      <div class="col-xl-6">${plotCard("d-plot-nl-attr", "plot-tall", T("nlAttr"))}</div>
    </div>
    <div class="row g-3 mt-0">
      <div class="col-xl-4"><div class="card-lab h-100"><div class="card-head">${T("nlRqa")}</div><table class="table table-sm table-lab mb-0" id="d-nl-rqa"></table></div></div>
      <div class="col-xl-3">${plotCard("d-plot-nl-pe", "plot-mid", T("nlPe"))}</div>
      <div class="col-xl-5">${plotCard("d-plot-nl-pet", "plot-mid", T("nlPeT"))}</div>
    </div>`;
}

DataLab.prototype.fillNlCols = function () {
  if (!this.info) return;
  const tcol = this.$("time").value;
  const cols = (this.selected && this.selected.length ? this.selected : this.info.column_names.filter((c) => c !== tcol));
  const sel = this.$("nl-col");
  fillSelect(sel, cols, cols.includes(sel.value) ? sel.value : cols[0]);
};

DataLab.prototype.runNonlinear = async function (ev) {
  if (ev) ev.preventDefault();
  this.clearAlerts();
  let payload;
  try {
    if (!this.file || !this.info) throw new Error(t("nlNoFile"));
    this.fillNlCols();
    const col = this.$("nl-col").value;
    if (!col) throw new Error(t("nlNoFile"));
    const useState = this.$("nl-state2").checked;
    const cols = useState && this.selected && this.selected.length >= 2 ? [...this.selected] : [col];
    if (!cols.includes(col)) cols.unshift(col);
    const kind = this.$("nl-kind").value;
    const isMap = kind === "map" || (kind === "auto" && (this.$("type").value === "map" || (this.result && this.result.system_type === "map")));
    const int = (id) => { const v = this.optNum(id); return v === null ? null : Math.round(v); };
    payload = {
      filename: this.file.name, content: this.file.b64, sheet: this.info.sheet || null,
      time_col: this.$("time").value || null, cols, col, use_state: useState, is_map: isMap,
      tau: int("nl-tau"), m: int("nl-m"), theiler: int("nl-th"), rr: (this.optNum("nl-rr") || 5) / 100, n_rqa: int("nl-n") || 1500,
      dt: this.optNum("dt"), t_start: this.optNum("t0"), t_end: this.optNum("t1"),
      prep: this.$("prep-on").checked ? this.prepOptions() : null,
    };
  } catch (err) { this.alert(err.message); return; }
  setBusy(this.$("nl-btn"), true);
  this.$("nl-info").textContent = t("nlRunning");
  try {
    const r = await runTask(this, "data.nonlinear", "/api/data/nonlinear", payload, "nonlin", this.$("nl-info"));
    this.nonlin = r;
    this.plotNonlinear();
    this.$("nl-info").textContent = t("nlDone", { s: (r.elapsed || 0).toFixed(2), n: r.n.toLocaleString(nloc()), tau: r.tau, m: r.m });
    (r.warnings || []).forEach((w) => this.alert(trB(w), "warn"));
  } catch (err) {
    this.alert(err.message);
    this.$("nl-info").textContent = `${t("error")} ${err.message}`;
  } finally { setBusy(this.$("nl-btn"), false); }
};

DataLab.prototype.plotNonlinear = function () {
  const r = this.nonlin;
  if (!r) return;
  const th = TH();
  const L = r.lyapunov || {};
  const q = r.rqa || {};
  const pe5 = r.pe && r.pe.values ? r.pe.values[2] : null;
  this.$("nl-chips").innerHTML = [
    `<span class="chip">${escapeHtml(r.col)}${r.state_space ? ` + ${r.cols.length - 1}` : ""}</span>`,
    `<span class="chip violet">τ = ${r.tau}${r.tau !== r.tau_auto ? ` (auto ${r.tau_auto})` : ""} · m = ${r.m}${r.m !== r.m_auto ? ` (auto ${r.m_auto})` : ""}</span>`,
    `<span class="chip ${L.lambda_max > 0 ? "" : "violet"}">λ ≈ ${fmt(L.available ? L.lambda_max : null, 4)}</span>`,
    `<span class="chip amber">DET = ${fmt(q.DET, 3)}</span>`, `<span class="chip">PE₅ = ${fmt(pe5, 3)}</span>`,
    ...(r.notes || []).map((n) => `<span class="chip">${escapeHtml(trB(n))}</span>`),
  ].join("");
  const lagX = r.ami.map((_, i) => i * (r.is_map ? 1 : 1));
  Plotly.react("d-plot-nl-ami", [
    { type: "scatter", mode: "lines", x: lagX, y: r.ami, line: { color: th.accent, width: 2 }, name: "I(τ)" },
    { type: "scatter", mode: "markers", x: [r.tau], y: [r.ami[r.tau]], marker: { size: 12, color: th.pink, symbol: "diamond" }, name: `τ = ${r.tau}` },
  ], baseLayout({ xaxis: ax(r.is_map ? "τ (n)" : `τ (${I18N.lang === "en" ? "samples" : "örnek"}, Δt = ${fmt(r.dt)})`), yaxis: ax("I(τ) [nat]"), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
  Plotly.react("d-plot-nl-fnn", [{ type: "bar", x: r.fnn.map((_, i) => i + 1), y: r.fnn.map((v) => 100 * v), marker: { color: r.fnn.map((_, i) => (i + 1 === r.m ? th.pink : th.accent)) } }],
    baseLayout({ xaxis: ax("m", { dtick: 1 }), yaxis: ax("FNN %"), showlegend: false, margin: { t: 20 } }), PLOT_CONFIG);
  if (L.available) {
    const tr = [{ type: "scatter", mode: "lines", name: "⟨ln d⟩", x: L.t, y: L.lnd, line: { color: th.accent, width: 2 } }];
    if (L.lambda_max > 0) tr.push({ type: "scatter", mode: "lines", name: `λ = ${fmt(L.lambda_max, 4)}`, x: L.fit, y: [L.fit_y0, L.fit_y0 + L.lambda_max * (L.fit[1] - L.fit[0])], line: { color: th.pink, width: 3, dash: "dash" } });
    Plotly.react("d-plot-nl-ros", tr, baseLayout({ xaxis: ax(r.is_map ? "k" : "k·Δt"), yaxis: ax("⟨ln d⟩"), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
  } else Plotly.purge("d-plot-nl-ros");
  if (q.available) {
    const nimg = q.image.length;
    const ticks = (k) => k * q.block * q.stride;
    Plotly.react("d-plot-nl-rp", [{ type: "heatmap", z: q.image, x: q.image.map((_, i) => ticks(i)), y: q.image.map((_, i) => ticks(i)), colorscale: [[0, th.bg || "#0b1220"], [1, th.accent]], showscale: false, zsmooth: false, hovertemplate: "i=%{x}<br>j=%{y}<extra></extra>" }],
      baseLayout({ xaxis: ax(I18N.lang === "en" ? "sample i" : "örnek i", { constrain: "domain" }), yaxis: ax(I18N.lang === "en" ? "sample j" : "örnek j", { scaleanchor: "x" }), margin: { t: 20 } }), PLOT_CONFIG);
    void nimg;
    const rows = [["rqaRR", q.RR], ["rqaDET", q.DET], ["rqaL", q.L], ["rqaLmax", q.Lmax], ["rqaENTR", q.ENTR], ["rqaLAM", q.LAM], ["rqaTT", q.TT], ["rqaVmax", q.Vmax], ["rqaEps", q.eps]];
    this.$("nl-rqa").innerHTML = `<tbody>${rows.map(([k, v]) => `<tr><td>${escapeHtml(t(k))}</td><td class="text-end mono">${fmt(v, 4)}</td></tr>`).join("")}
      <tr><td class="text-secondary-lab small" colspan="2">N = ${q.N}${q.stride > 1 ? ` (×${q.stride})` : ""} · Theiler = ${q.theiler} · l<sub>min</sub> = ${q.lmin}</td></tr></tbody>`;
  } else { Plotly.purge("d-plot-nl-rp"); this.$("nl-rqa").innerHTML = ""; }
  const P = r.proj;
  if (P.c) {
    Plotly.react("d-plot-nl-attr", [{ type: "scatter3d", mode: r.is_map ? "markers" : "lines", x: P.a, y: P.b, z: P.c, line: { color: th.accent, width: 2 }, marker: { size: 1.5, color: th.accent } }],
      baseLayout({ margin: { l: 0, r: 0, t: 10, b: 0 }, showlegend: false, scene: { xaxis: sceneAxis(r.state_space ? r.cols[0] : "x(t)"), yaxis: sceneAxis(r.state_space ? r.cols[1] : "x(t+τ)"), zaxis: sceneAxis(r.state_space ? r.cols[2] : "x(t+2τ)"), aspectmode: "cube" } }), PLOT_CONFIG);
  } else {
    Plotly.react("d-plot-nl-attr", [{ type: "scatter", mode: r.is_map ? "markers" : "lines", x: P.a, y: P.b || P.a, line: { color: th.accent, width: 1.2 }, marker: { size: 3, color: th.accent } }],
      baseLayout({ xaxis: ax(r.state_space ? r.cols[0] : "x(t)"), yaxis: ax(r.state_space ? r.cols[1] : "x(t+τ)"), showlegend: false }), PLOT_CONFIG);
  }
  const pe = r.pe;
  Plotly.react("d-plot-nl-pe", [{ type: "bar", x: pe.orders.map((o) => `m=${o}`), y: pe.values, marker: { color: th.violet } }],
    baseLayout({ yaxis: ax("H / ln m!", { range: [0, 1.05] }), showlegend: false, margin: { t: 20 } }), PLOT_CONFIG);
  const w = pe.window;
  Plotly.react("d-plot-nl-pet", [
    { type: "scatter", mode: "lines", x: r.series.t, y: r.series.x, name: r.col, line: { color: th.faint, width: 1 }, yaxis: "y2" },
    { type: "scatter", mode: "lines+markers", x: w.t || w.idx, y: w.pe, name: `PE (m=${w.order})`, line: { color: th.pink, width: 2 }, marker: { size: 4 } },
  ], baseLayout({ xaxis: ax(r.is_map ? "n" : "t"), yaxis: ax("PE", { range: [0, 1.05] }), yaxis2: deepMerge(axisStyle(), { overlaying: "y", side: "right", showgrid: false, title: { text: r.col } }), legend: { orientation: "h", y: 1.12, x: 0 }, margin: { t: 50, r: 60 } }), PLOT_CONFIG);
};

const _dGetRes = DataLab.prototype.getResults;
DataLab.prototype.getResults = function () { const o = _dGetRes.call(this); if (this.nonlin) o.nonlin = this.nonlin; return o; };
const _dSetRes = DataLab.prototype.setResults;
DataLab.prototype.setResults = function (r) {
  _dSetRes.call(this, r);
  if (r && r.nonlin) { this.nonlin = r.nonlin; this.fillNlCols(); this.plotNonlinear(); this.$("nl-info").textContent = t("statusRestored", { n: r.nonlin.n }); }
};
const _dRestore = DataLab.prototype.restoreState;
DataLab.prototype.restoreState = function (st) {
  _dRestore.call(this, st);
  this.nonlin = null;
  ["ami", "fnn", "ros", "rp", "attr", "pe", "pet"].forEach((k) => Plotly.purge(`d-plot-nl-${k}`));
  if (this.$("nl-chips")) { this.$("nl-chips").innerHTML = ""; this.$("nl-rqa").innerHTML = ""; }
  this.fillNlCols();
};
const _dRerender = DataLab.prototype.rerender;
DataLab.prototype.rerender = function () { _dRerender.call(this); if (this.nonlin) this.plotNonlinear(); };
const _dRenderCols = DataLab.prototype.renderColumns;
DataLab.prototype.renderColumns = function () { _dRenderCols.call(this); if (this.$("nl-col")) this.fillNlCols(); };

/* ================================================================ 4) rapor (PDF / LaTeX / HTML) */
function texEsc(s) {
  const map = { "\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", $: "\\$", "#": "\\#", _: "\\_", "{": "\\{", "}": "\\}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}" };
  const greek = { "λ": "$\\lambda$", "τ": "$\\tau$", "σ": "$\\sigma$", "δ": "$\\delta$", "ε": "$\\varepsilon$", "μ": "$\\mu$", "Δ": "$\\Delta$", "∇": "$\\nabla$", "·": "$\\cdot$",
    "≈": "$\\approx$", "≤": "$\\le$", "≥": "$\\ge$", "→": "$\\to$", "⟨": "$\\langle$", "⟩": "$\\rangle$", "×": "$\\times$", "−": "-", "–": "--", "—": "---", "₀": "$_0$", "₁": "$_1$", "₂": "$_2$", "₅": "$_5$", "²": "$^2$", "∑": "$\\sum$", "‖": "$\\|$", "π": "$\\pi$", "ω": "$\\omega$", "≠": "$\\neq$", "∞": "$\\infty$", "°": "$^\\circ$", "ᵢ": "$_i$", "Σ": "$\\Sigma$", "⁺": "$^+$" };
  return String(s ?? "").replace(/[\\&%$#_{}~^]/g, (c) => map[c]).replace(/[λτσδεμΔ∇·≈≤≥→⟨⟩×−–—₀₁₂₅²∑‖πω≠∞°ᵢΣ⁺]/g, (c) => greek[c]);
}
function htmlTable(rows, head) {
  return `<table class="rt">${head ? `<thead><tr>${head.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function texTable(rows, head) {
  const n = Math.max(...rows.map((r) => r.length), head ? head.length : 0);
  return `\\begin{center}\\begin{tabular}{${"l".repeat(1)}${"r".repeat(Math.max(0, n - 1))}}\\hline\n${head ? `${head.map((h) => `\\textbf{${texEsc(h)}}`).join(" & ")} \\\\ \\hline\n` : ""}${rows.map((r) => r.map(texEsc).join(" & ") + " \\\\").join("\n")}\n\\hline\\end{tabular}\\end{center}\n`;
}

/* KaTeX içeren başlığı metin/LaTeX parçalarına ayırır (textContent MathML + LaTeX + HTML kopyasını birlikte verir) */
function texParts(el) {
  const parts = [];
  const walk = (n) => {
    if (n.nodeType === 3) { if (n.textContent) parts.push({ text: n.textContent }); return; }
    if (n.nodeType !== 1) return;
    let tx = n.getAttribute("data-tex");
    if (!tx && n.classList.contains("katex")) { const an = n.querySelector("annotation"); tx = an ? an.textContent : ""; }
    if (tx) { parts.push({ tex: tx.trim() }); return; }
    n.childNodes.forEach(walk);
  };
  walk(el);
  return trimParts(parts);
}
function trimParts(parts) {
  const out = [];
  parts.forEach((q) => {
    if (q.tex !== undefined) { out.push(q); return; }
    const txt = q.text.replace(/\s+/g, " ");
    const last = out[out.length - 1];
    if (last && last.tex === undefined) last.text += txt; else out.push({ text: txt });
  });
  if (out.length && out[0].tex === undefined) out[0].text = out[0].text.trimStart();
  if (out.length && out[out.length - 1].tex === undefined) out[out.length - 1].text = out[out.length - 1].text.trimEnd();
  return out.filter((q) => q.tex !== undefined || q.text);
}
function partsHtml(parts) {
  return parts.map((q) => {
    if (q.tex === undefined) return escapeHtml(q.text);
    try { return katex.renderToString(q.tex, { displayMode: false, throwOnError: false, strict: "ignore" }); } catch (er) { return escapeHtml(q.tex); }
  }).join("");
}
function partsTex(parts) {
  return parts.map((q) => (q.tex === undefined ? texEsc(q.text) : `$${q.tex}$`)).join("");
}

/* Etkin görünümden rapor modeli: bölümler (başlık, metin, denklemler, tablolar) + şekiller */
function collectReport(mode) {
  const lab = labOf(mode);
  const view = $(`view-${mode}`);
  const secs = [];
  const subText = (el) => {
    if (!el) return "";
    const an = el.querySelector("annotation");
    if (an) return an.textContent.replace(/\\;/g, " ").replace(/\\,/g, "").replace(/[{}]/g, "").replace(/_/g, "").replace(/\s+/g, " ").trim();
    return el.textContent.trim();
  };
  const kpis = [...view.querySelectorAll(".kpi")].map((k) => [k.querySelector(".kpi-label").textContent.trim(), k.querySelector(".kpi-value").textContent.trim(), subText(k.querySelector(".kpi-sub"))]).filter((r) => r[1] && r[1] !== "—");
  if (mode === "data") {
    const r = lab.result;
    if (lab.file) secs.push({ h: t("repData"), text: `${lab.file.name} · ${(lab.selected || []).join(", ")}${r ? ` · N = ${r.n_samples} · Δt = ${fmt(r.dt)}` : ""}` });
    if (r) {
      secs.push({ h: t("repIdent"), eqs: r.names.map((v, i) => `${lab.lhs(v)} = ${r.latex[i]}`), text: `${trB(r.verdict)}${r.best_match ? ` · ${trB(r.best_match.name)}` : ""}` });
      secs.push({ h: t("repSummary"), table: { rows: kpis.map((k) => [k[0], `${k[1]} ${k[2] && k[2] !== "—" ? `(${k[2]})` : ""}`.trim()]) } });
    }
    const q = lab.nonlin;
    if (q) {
      const rq = q.rqa || {};
      secs.push({ h: t("repNl"), text: `${q.col} · τ = ${q.tau} · m = ${q.m} · λ ≈ ${fmt(q.lyapunov && q.lyapunov.lambda_max, 4)} · ${(q.notes || []).map(trB).join("; ")}`,
        table: { head: ["", ""], rows: [["RR", fmt(rq.RR, 4)], ["DET", fmt(rq.DET, 4)], ["L", fmt(rq.L, 4)], ["Lmax", fmt(rq.Lmax, 4)], ["ENTR", fmt(rq.ENTR, 4)], ["LAM", fmt(rq.LAM, 4)], ["TT", fmt(rq.TT, 4)],
          ...q.pe.orders.map((o, i) => [`PE (m = ${o})`, fmt(q.pe.values[i], 4)])] } });
    }
  } else {
    const d = lab.result;
    const s = d.symbolic;
    secs.push({ h: t("repSystem"), eqs: s.equations_latex, text: s.params_latex ? "" : "", texLine: s.params_latex || "" });
    secs.push({ h: t("repIc"), text: `x₀ = (${lab.vars().map((v) => lab.$(`ic-${v}`).value).join(", ")})` });
    secs.push({ h: t("repSummary"), table: { rows: kpis.map((k) => [k[0], `${k[1]} ${k[2] && k[2] !== "—" ? `(${k[2]})` : ""}`.trim()]) } });
    const l = d.lyapunov;
    if (l && !l.diverged) {
      secs.push({ h: t("repLyap"), table: { head: ["i", "λᵢ"], rows: [...l.exponents.map((v, i) => [`λ${i + 1}`, v.toFixed(6)]), ["Σλ", l.sum.toFixed(6)], ["D_KY", fmt(l.kaplan_yorke, 6)]] },
        text: `${trB(l.classification)} · ${lab.ode ? `T = ${fmt(l.t_total)}, Δt = ${fmt(l.dt)}` : `N = ${l.t_total}`}` });
    }
    const eqs = lab.eqPoints();
    if (eqs.length) secs.push({ h: t("repEq"), table: { head: ["x*", t("cmpClass"), "Re λ max"], rows: eqs.slice(0, 20).map((e) => [`(${e.point.map((v) => fmt(v, 5)).join(", ")})`, trB(e.type), fmt(e.eigenvalues && e.eigenvalues[0] ? e.eigenvalues[0].re : null, 5)]) } });
    if (lab.lmap) secs.push({ h: t("tabLmap"), text: `${lab.lmap.px} ∈ [${fmt(lab.lmap.x[0])}, ${fmt(lab.lmap.x[lab.lmap.x.length - 1])}], ${lab.lmap.py} ∈ [${fmt(lab.lmap.y[0])}, ${fmt(lab.lmap.y[lab.lmap.y.length - 1])}] · ${lab.lmap.nx}×${lab.lmap.ny} · λ ∈ [${fmt(lab.lmap.lam_min, 4)}, ${fmt(lab.lmap.lam_max, 4)}] · kaotik %${fmt(100 * (lab.lmap.chaotic_frac || 0), 3)}` });
    if (lab.special) secs.push({ h: t("repSpecial"), eqs: lab.special.latex, text: `${trB(lab.special.label)} · ${trB(lab.special.verdict)} · λ ≈ ${fmt(lab.special.lyapunov && lab.special.lyapunov.lambda_max, 4)}` });
  }
  /* şekiller: sekme sırasıyla, verisi olan tüm grafikler */
  const figs = [];
  view.querySelectorAll(".tab-pane").forEach((pane) => {
    const tabBtn = view.querySelector(`[data-bs-target="#${pane.id}"]`);
    const tabName = tabBtn ? tabBtn.textContent.trim() : "";
    pane.querySelectorAll(".js-plotly-plot").forEach((gd) => {
      if (!gd.data || !gd.data.length || !gd.data.some((tr) => (tr.x && tr.x.length) || (tr.z && tr.z.length) || (tr.y && tr.y.length))) return;
      const head = gd.closest(".card-lab") && gd.closest(".card-lab").querySelector(".card-head");
      const ltitle = gd.layout && gd.layout.title && (gd.layout.title.text || "");
      const capParts = ltitle ? [{ text: String(ltitle).replace(/<[^>]+>/g, "") }] : head ? texParts(head) : [];
      const parts = trimParts([{ text: tabName }, ...(capParts.length ? [{ text: " — " }, ...capParts] : [])]);
      const caption = parts.map((q) => (q.tex !== undefined ? q.tex : q.text)).join("");
      figs.push({ gd, caption, parts, is3d: gd.data.some((tr) => /3d/.test(tr.type || "")) });
    });
  });
  return { secs, figs };
}

async function figImages(figs, fmtName) {
  const out = [];
  for (const f of figs) {
    try {
      const fig = printableFigure(f.gd, true);
      const url = await Plotly.toImage(fig, { format: fmtName, width: 1100, height: f.is3d ? 800 : 600, scale: fmtName === "png" ? 2 : 1 });
      out.push({ ...f, url });
    } catch (e) { /* çizilemeyen grafik atlanır */ }
  }
  return out;
}

function reportTitleText(mode) {
  const c = ACCOUNT && ACCOUNT.current ? ACCOUNT.current[mode] : null;
  if (c) return c.title;
  const lab = labOf(mode);
  if (mode === "data") return lab.file ? lab.file.name : "ChaosLab";
  const st = lab.captureState();
  return st.presetName ? trB(st.presetName) : t("customSys");
}

async function buildReport(format, withFigs, name) {
  const mode = curMode();
  const lab = labOf(mode);
  if (!(mode === "data" ? (lab.result || lab.nonlin) : lab.result)) { toast(t("reportNoRes"), "bad"); return; }
  const { secs, figs } = collectReport(mode);
  const date = new Date().toLocaleString(nloc(), { dateStyle: "long", timeStyle: "short" });
  const title = name || reportTitleText(mode);
  toast(t("reportBuilding", { n: withFigs ? figs.length : 0 }));
  const imgs = withFigs ? await figImages(figs, "png") : [];
  if (format === "tex") {
    const files = {}, images = {};
    let body = "";
    secs.forEach((s) => {
      body += `\\section*{${texEsc(s.h)}}\n`;
      if (s.eqs && s.eqs.length) body += `\\begin{align*}\n${s.eqs.map((e) => e.replace(/=/, "&=")).join(" \\\\\n")}\n\\end{align*}\n`;
      if (s.texLine) body += `\\[ ${s.texLine} \\]\n`;
      if (s.text) body += `${texEsc(s.text)}\n\n`;
      if (s.table && s.table.rows.length) body += texTable(s.table.rows, s.table.head && s.table.head.some(Boolean) ? s.table.head : null);
    });
    if (imgs.length) {
      body += `\\section*{${texEsc(t("repFigs"))}}\n`;
      imgs.forEach((f, i) => {
        const fn = `figs/fig${String(i + 1).padStart(2, "0")}.png`;
        images[fn] = f.url;
        body += `\\begin{figure}[htbp]\\centering\n\\includegraphics[width=0.95\\linewidth]{${fn}}\n\\caption{${f.parts ? partsTex(f.parts) : texEsc(f.caption)}}\n\\end{figure}\n`;
      });
    }
    files["rapor.tex"] = `% ${t("repGenerated")} — ${date}\n% pdflatex rapor.tex  (veya Overleaf'e yükleyin)\n\\documentclass[11pt,a4paper]{article}\n\\usepackage[utf8]{inputenc}\n\\usepackage[T1]{fontenc}\n\\usepackage{lmodern}\n\\usepackage{amsmath,amssymb}\n\\usepackage{graphicx}\n\\usepackage[margin=2.2cm]{geometry}\n\\usepackage{float}\n\\title{${texEsc(title)}}\n\\author{ChaosLab}\n\\date{${texEsc(date)}}\n\\begin{document}\n\\maketitle\n${body}\n\\end{document}\n`;
    const res = await fetch("/api/report/zip", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: title, files, images }) });
    if (!res.ok) { toast(`HTTP ${res.status}`, "bad"); return; }
    downloadBlob(await res.blob(), `${title.replace(/[^\p{L}\p{N}\-_. ]+/gu, "_").slice(0, 80)}.zip`);
    return;
  }
  /* HTML / PDF */
  const katexCss = `${location.origin}/static/vendor/katex/katex.min.css`;
  const eqHtml = (list) => `<div class="eqs">${list.map((e) => { try { return katex.renderToString(e, { displayMode: true, throwOnError: false, strict: "ignore" }); } catch (er) { return escapeHtml(e); } }).join("")}</div>`;
  let body = "";
  secs.forEach((s) => {
    body += `<h2>${escapeHtml(s.h)}</h2>`;
    if (s.eqs && s.eqs.length) body += eqHtml(s.eqs);
    if (s.texLine) body += eqHtml([s.texLine]);
    if (s.text) body += `<p>${escapeHtml(s.text)}</p>`;
    if (s.table && s.table.rows.length) body += htmlTable(s.table.rows, s.table.head && s.table.head.some(Boolean) ? s.table.head : null);
  });
  if (imgs.length) body += `<h2>${escapeHtml(t("repFigs"))}</h2>` + imgs.map((f, i) => `<figure><img src="${f.url}" alt=""><figcaption>${i + 1}. ${f.parts ? partsHtml(f.parts) : escapeHtml(f.caption)}</figcaption></figure>`).join("");
  const html = `<!DOCTYPE html><html lang="${I18N.lang}"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${format === "pdf" ? katexCss : "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"}">
<style>body{font-family:"Segoe UI",system-ui,sans-serif;color:#111;max-width:900px;margin:24px auto;padding:0 20px;line-height:1.45}
h1{font-size:1.6rem;margin:0 0 4px}h2{font-size:1.15rem;border-bottom:1px solid #ccc;padding-bottom:3px;margin-top:22px}
.meta{color:#555;font-size:.9rem}.eqs{overflow-x:auto}table.rt{border-collapse:collapse;margin:8px 0;font-size:.9rem}
table.rt td,table.rt th{border:1px solid #ccc;padding:3px 8px;text-align:left}table.rt td:not(:first-child){text-align:right;font-family:Consolas,monospace}
figure{margin:14px 0;page-break-inside:avoid;text-align:center}figure img{max-width:100%;border:1px solid #ddd}figcaption{font-size:.85rem;color:#444;margin-top:4px}
@media print{body{margin:0;max-width:none}h2{page-break-after:avoid}}</style></head>
<body><h1>${escapeHtml(title)}</h1><div class="meta">${escapeHtml(t("repGenerated"))} · ${escapeHtml(date)}</div>${body}</body></html>`;
  if (format === "html") { downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), `${title.replace(/[^\p{L}\p{N}\-_. ]+/gu, "_").slice(0, 80)}.html`); return; }
  const w = window.open("", "_blank");
  if (!w) { toast(t("reportPopup"), "bad"); return; }
  w.document.open(); w.document.write(html); w.document.close();
  const go = () => setTimeout(() => { w.focus(); w.print(); }, 400);
  if (w.document.readyState === "complete") go(); else w.addEventListener("load", go);
}

function buildReportUI() {
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal fade" id="report-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content lab-modal">
      <form id="report-form" novalidate>
        <div class="modal-header"><div class="modal-title" data-i18n="reportTitle"></div><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body">
          <label class="form-label" for="rep-name" data-i18n="reportName"></label><input id="rep-name" class="form-control form-control-sm" maxlength="120">
          <div class="mt-3 d-flex flex-column gap-1">
            <label class="form-check"><input class="form-check-input" type="radio" name="rep-fmt" value="pdf" checked> <span data-i18n="reportPdf"></span></label>
            <label class="form-check"><input class="form-check-input" type="radio" name="rep-fmt" value="tex"> <span data-i18n="reportTex"></span></label>
            <label class="form-check"><input class="form-check-input" type="radio" name="rep-fmt" value="html"> <span data-i18n="reportHtml"></span></label>
          </div>
          <div class="form-check form-switch mt-3"><input class="form-check-input" type="checkbox" id="rep-figs" checked><label class="form-check-label" for="rep-figs" data-i18n="reportFigs"></label></div>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal" data-i18n="cancel"></button><button type="submit" class="btn btn-analyze btn-sm" data-i18n="reportGo"></button></div>
      </form>
    </div></div>
  </div>`);
  const btn = xEl(`<button type="button" id="report-btn" class="icon-btn report-btn" data-i18n-title="reportTitle">📄 <span data-i18n="report"></span></button>`);
  const top = document.querySelector(".top-actions");
  top.insertBefore(btn, $("lang-btn"));
  btn.addEventListener("click", () => {
    $("rep-name").value = reportTitleText(curMode());
    bootstrap.Modal.getOrCreateInstance($("report-modal")).show();
  });
  $("report-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fmtSel = document.querySelector('input[name="rep-fmt"]:checked').value;
    bootstrap.Modal.getOrCreateInstance($("report-modal")).hide();
    buildReport(fmtSel, $("rep-figs").checked, $("rep-name").value.trim()).catch((err) => toast(err.message, "bad"));
  });
  applyI18n($("report-modal")); applyI18n(btn);
}

/* ================================================================ 5) paylaşım + karşılaştırma */
function shareUrl(token) { return `${location.origin}/?share=${encodeURIComponent(token)}`; }

async function openShareDialog(w) {
  let token = null;
  try { ({ token } = await api(`/api/works/${w.id}/share`)); } catch (e) { toast(e.message, "bad"); return; }
  const m = $("share-modal");
  $("share-title").textContent = w.title;
  const draw = () => {
    $("share-link").value = token ? shareUrl(token) : "";
    $("share-link-row").classList.toggle("d-none", !token);
    $("share-make").classList.toggle("d-none", !!token);
    $("share-remove").classList.toggle("d-none", !token);
  };
  draw();
  $("share-make").onclick = async () => { try { ({ token } = await api(`/api/works/${w.id}/share`, {})); draw(); loadWorks(); } catch (e) { toast(e.message, "bad"); } };
  $("share-remove").onclick = async () => { try { await api2("DELETE", `/api/works/${w.id}/share`); token = null; draw(); toast(t("shareRemoved")); loadWorks(); } catch (e) { toast(e.message, "bad"); } };
  $("share-copy").onclick = () => { const v = $("share-link").value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(t("shareCopied"), "good"), () => { $("share-link").select(); document.execCommand("copy"); toast(t("shareCopied"), "good"); }); };
  bootstrap.Modal.getOrCreateInstance(m).show();
}

async function openSharedFromUrl() {
  const token = new URLSearchParams(location.search).get("share");
  if (!token) return;
  let r;
  try { r = await api(`/api/share/${encodeURIComponent(token)}`); } catch (e) { toast(t("shareNotFound"), "bad"); return; }
  const { work, data } = r;
  await loadIntoLab(work.kind, data.state, data.results);
  if (ACCOUNT.current) ACCOUNT.current[work.kind] = null;
  if (typeof renderCurrent === "function") renderCurrent();
  const bar = xEl(`<div class="share-banner"><span>🔗 <b>${escapeHtml(t("shareView"))}</b>: ${escapeHtml(work.title)} · ${escapeHtml(t("shareBy"))} ${escapeHtml(work.owner)} · ${escapeHtml(fmtDate(work.updated_at))}</span>
    <span class="d-flex gap-2"><button type="button" class="btn btn-sm btn-outline-info" id="share-savecopy">${escapeHtml(t("shareSaveCopy"))}</button><button type="button" class="btn btn-sm btn-outline-secondary" id="share-close">${escapeHtml(t("shareClose"))}</button></span></div>`);
  document.querySelector(".topbar").after(bar);
  $("share-close").addEventListener("click", () => { bar.remove(); history.replaceState(null, "", location.pathname); });
  $("share-savecopy").addEventListener("click", async () => {
    if (!ACCOUNT.user) { openAuth("login"); return; }
    try {
      const { work: nw } = await api("/api/works", { title: `${work.title} (${t("shareView").toLowerCase()})`, kind: work.kind, data });
      ACCOUNT.current[work.kind] = { id: nw.id, title: nw.title };
      renderCurrent();
      toast(t("shareSavedCopy", { t: nw.title }), "good");
    } catch (e) { toast(e.message, "bad"); }
  });
}

/* çalışma karşılaştırma */
const CMP = { on: false, sel: new Set() };
function workSummary(work, data) {
  const st = data.state || {};
  const res = data.results || {};
  const vals = st.values || {};
  const out = { title: work.title, kind: work.kind, rows: {}, phase: null, lconv: null, l1: null, d2: null, dky: null };
  if (work.kind === "data") {
    const r = res.result;
    const nl = res.nonlin;
    out.rows.cmpSys = st.file ? st.file.name : "—";
    if (r) {
      out.rows.cmpEqs = r.names.map((v, i) => `${r.system_type === "map" ? `${v}_{n+1}` : `\\dot{${v}}`} = ${r.latex[i]}`);
      out.rows.cmpClass = trB(r.verdict);
      out.l1 = r.lyapunov && r.lyapunov.available ? r.lyapunov.lambda_max : null;
      out.rows.cmpK = fmt(r.zero_one && r.zero_one.available ? r.zero_one.K : null, 3);
      out.d2 = r.D2 && r.D2.available ? r.D2.D2 : null;
      const n = r.names;
      out.phase = { x: r.plot.data[n[0]], y: n.length > 1 ? r.plot.data[n[1]] : r.plot.data[n[0]].slice(1), a: n[0], b: n[1] || `${n[0]}⁺` };
      if (r.lyapunov && r.lyapunov.available) out.lconv = { x: r.lyapunov.t, y: r.lyapunov.lnd, ros: true };
    }
    if (nl) {
      out.rows.cmpDet = fmt(nl.rqa && nl.rqa.DET, 3);
      out.rows.cmpPe = fmt(nl.pe && nl.pe.values[2], 3);
      if (out.l1 === null && nl.lyapunov && nl.lyapunov.available) out.l1 = nl.lyapunov.lambda_max;
    }
  } else {
    const p = work.kind === "ode" ? "o" : "m";
    out.rows.cmpSys = st.presetName ? trB(st.presetName) : t("customSys");
    const r = res.result;
    if (r) {
      out.rows.cmpEqs = r.symbolic.equations_latex;
      out.rows.cmpParams = r.symbolic.params_latex ? [r.symbolic.params_latex] : null;
      const l = r.lyapunov;
      if (l && !l.diverged) {
        out.rows.cmpClass = trB(l.classification);
        out.rows.cmpSpec = l.exponents.map((v) => fmt(v, 4)).join(", ");
        out.l1 = l.exponents[0];
        out.dky = l.kaplan_yorke;
        out.lconv = { x: l.time, y: l.history[0] };
      }
      const fr = r.fractal || {};
      out.d2 = fr.correlation && fr.correlation.available ? fr.correlation.D2 : null;
      const s = r.trajectory.states;
      out.phase = { x: s[0], y: s[1] || s[0].slice(1), a: r.variables[0], b: r.variables[1] || `${r.variables[0]}⁺`, map: work.kind === "map" };
    } else out.rows.cmpParams = vals[`${p}-params`] ? [vals[`${p}-params`]] : null;
  }
  return out;
}

async function compareWorks(ids) {
  const items = [];
  for (const id of ids) {
    try { const { work, data } = await api(`/api/works/${id}`); items.push(workSummary(work, data)); } catch (e) { toast(e.message, "bad"); }
  }
  if (items.length < 2) return;
  hideOffcanvas("works-pane");
  const th = TH();
  const rowKeys = ["cmpKind", "cmpSys", "cmpEqs", "cmpParams", "cmpClass", "cmpL1", "cmpSpec", "cmpDky", "cmpD2", "cmpK", "cmpDet", "cmpPe"];
  const cell = (it, k) => {
    if (k === "cmpKind") return escapeHtml(t("kind_" + it.kind));
    if (k === "cmpL1") return fmt(it.l1, 5);
    if (k === "cmpDky") return fmt(it.dky, 5);
    if (k === "cmpD2") return fmt(it.d2, 4);
    const v = it.rows[k];
    if (v === undefined || v === null) return "—";
    if (Array.isArray(v)) return `<div class="cmp-tex" data-tex-list="${escapeHtml(JSON.stringify(v))}"></div>`;
    return escapeHtml(v);
  };
  const used = rowKeys.filter((k) => ["cmpKind", "cmpSys", "cmpL1"].includes(k) || items.some((it) => (k === "cmpDky" ? it.dky !== null : k === "cmpD2" ? it.d2 !== null : it.rows[k] !== undefined && it.rows[k] !== null)));
  $("cmpw-body").innerHTML = `
    <div class="scroll-x"><table class="table table-sm table-lab cmpw-table"><thead><tr><th></th>${items.map((it) => `<th>${escapeHtml(it.title)}</th>`).join("")}</tr></thead>
    <tbody>${used.map((k) => `<tr><td class="text-secondary-lab">${escapeHtml(t(k))}</td>${items.map((it) => `<td>${cell(it, k)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="row g-3 mt-1">${items.map((it, i) => `<div class="col-md-${Math.max(3, 12 / items.length)}"><div class="card-lab"><div class="card-head">${escapeHtml(it.title)} · ${escapeHtml(t("cmpPhase"))}</div><div id="cmpw-ph-${i}" class="plot" style="height:300px"></div></div></div>`).join("")}</div>
    <div class="row g-3 mt-1"><div class="col-lg-7"><div class="card-lab"><div class="card-head">${escapeHtml(t("cmpLconv"))}</div><div id="cmpw-lc" class="plot" style="height:320px"></div></div></div>
      <div class="col-lg-5"><div class="card-lab"><div class="card-head">${escapeHtml(t("cmpBars"))}</div><div id="cmpw-bars" class="plot" style="height:320px"></div></div></div></div>`;
  $("cmpw-body").querySelectorAll("[data-tex-list]").forEach((el) => {
    const list = JSON.parse(el.dataset.texList);
    el.innerHTML = list.map(() => "<div></div>").join("");
    list.forEach((s, i) => tex(el.children[i], s, false));
  });
  bootstrap.Modal.getOrCreateInstance($("cmpw-modal")).show();
  setTimeout(() => {
    items.forEach((it, i) => {
      const P = it.phase;
      if (!P) { $(`cmpw-ph-${i}`).innerHTML = `<div class="detail p-3">${escapeHtml(t("cmpNone"))}</div>`; return; }
      Plotly.react(`cmpw-ph-${i}`, [{ type: "scattergl", mode: P.map ? "markers" : "lines", x: P.x, y: P.y, line: { color: th.pal[i % th.pal.length], width: 1 }, marker: { size: 2, color: th.pal[i % th.pal.length] } }],
        baseLayout({ xaxis: ax(P.a), yaxis: ax(P.b), showlegend: false, margin: { l: 55, r: 10, t: 10, b: 45 } }), PLOT_CONFIG);
    });
    Plotly.react("cmpw-lc", items.filter((it) => it.lconv).map((it, i) => ({ type: "scatter", mode: "lines", name: `${it.title}${it.lconv.ros ? " (Rosenstein ⟨ln d⟩)" : ""}`, x: it.lconv.x, y: it.lconv.y, line: { width: 1.6, color: th.pal[items.indexOf(it) % th.pal.length] } })),
      baseLayout({ xaxis: ax("t / n"), yaxis: ax("λ₁"), legend: { orientation: "h", y: 1.15, x: 0 }, margin: { t: 50 } }), PLOT_CONFIG);
    const names = items.map((it) => it.title.slice(0, 28));
    Plotly.react("cmpw-bars", [
      { type: "bar", name: "λ₁", x: names, y: items.map((it) => it.l1), marker: { color: th.pink } },
      { type: "bar", name: "D₂", x: names, y: items.map((it) => it.d2), marker: { color: th.violet } },
      { type: "bar", name: "D_KY", x: names, y: items.map((it) => it.dky), marker: { color: th.accent } },
    ], baseLayout({ barmode: "group", legend: { orientation: "h", y: 1.15, x: 0 }, margin: { t: 50, b: 90 }, xaxis: { tickangle: -20 } }), PLOT_CONFIG);
  }, 250);
}

function buildShareCompareUI() {
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal fade" id="share-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content lab-modal">
      <div class="modal-header"><div class="modal-title"><span data-i18n="shareTitle"></span> · <span id="share-title"></span></div><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <div class="detail mb-2" data-i18n="shareInfo"></div>
        <div class="input-group input-group-sm d-none" id="share-link-row"><input id="share-link" class="form-control mono" readonly><button type="button" class="btn btn-outline-info" id="share-copy" data-i18n="shareCopy"></button></div>
        <div class="d-flex gap-2 mt-3"><button type="button" class="btn btn-analyze btn-sm" id="share-make" data-i18n="shareMake"></button><button type="button" class="btn btn-outline-danger btn-sm d-none" id="share-remove" data-i18n="shareRemove"></button></div>
      </div>
    </div></div>
  </div>
  <div class="modal fade" id="cmpw-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-fullscreen"><div class="modal-content lab-modal">
      <div class="modal-header"><div class="modal-title" data-i18n="cmpWorksTitle"></div><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body" id="cmpw-body"></div>
    </div></div>
  </div>`);
  applyI18n($("share-modal")); applyI18n($("cmpw-modal"));
  /* Çalışmalarım: karşılaştırma araç çubuğu */
  const list = $("works-list");
  const bar = xEl(`<div class="cmpw-bar d-flex gap-2 mb-2 align-items-center">
    <button type="button" class="btn btn-sm btn-outline-info" id="cmpw-toggle">⇆ <span data-i18n="cmpWorks"></span></button>
    <button type="button" class="btn btn-sm btn-analyze d-none" id="cmpw-go" disabled><span data-i18n="cmpGo"></span> (<span id="cmpw-n">0</span>)</button>
    <span class="small text-secondary-lab d-none" id="cmpw-hint" data-i18n="cmpPick"></span></div>`);
  list.before(bar);
  applyI18n(bar);
  const sync = () => {
    $("cmpw-go").classList.toggle("d-none", !CMP.on); $("cmpw-hint").classList.toggle("d-none", !CMP.on);
    $("cmpw-n").textContent = CMP.sel.size; $("cmpw-go").disabled = CMP.sel.size < 2 || CMP.sel.size > 4;
    $("cmpw-toggle").classList.toggle("active", CMP.on);
  };
  $("cmpw-toggle").addEventListener("click", () => { CMP.on = !CMP.on; CMP.sel.clear(); sync(); renderWorks(); });
  $("cmpw-go").addEventListener("click", () => compareWorks([...CMP.sel]));
  /* renderWorks sonrası: paylaş düğmesi, rozet, seçim kutusu */
  const decorate = () => {
    list.querySelectorAll(".work-item").forEach((el) => {
      if (el.dataset.dec) return;
      el.dataset.dec = "1";
      const id = Number(el.dataset.id);
      const w = (typeof WORKS !== "undefined" ? WORKS : []).find((x) => x.id === id);
      if (!w) return;
      const acts = el.querySelector(".work-actions");
      const sb = xEl(`<button type="button" class="btn btn-sm btn-outline-info" data-act="share">🔗 ${escapeHtml(t("share"))}</button>`);
      sb.addEventListener("click", () => openShareDialog(w));
      acts.insertBefore(sb, acts.querySelector('[data-act="del"]'));
      if (w.shared) el.querySelector(".work-top").insertAdjacentHTML("beforeend", `<span class="chip violet ms-auto">🔗 ${escapeHtml(t("sharedBadge"))}</span>`);
      if (CMP.on) {
        const cb = xEl(`<input type="checkbox" class="form-check-input cmpw-cb me-1" ${CMP.sel.has(id) ? "checked" : ""}>`);
        cb.addEventListener("change", () => { if (cb.checked) CMP.sel.add(id); else CMP.sel.delete(id); sync(); });
        el.querySelector(".work-top").prepend(cb);
      }
    });
  };
  new MutationObserver(decorate).observe(list, { childList: true });
  sync();
}

/* ================================================================ başlatma */
document.addEventListener("DOMContentLoaded", () => {
  relabelModebar();
  ["ode", "map"].forEach((kind) => {
    const p = kind === "ode" ? "o" : "m";
    const view = $(`view-${kind}`);
    addTab(view, p, "lmap", "tabLmap", "bif", lmapPane(p, kind === "ode"));
    if (kind === "ode") addTab(view, p, "special", "tabSpecial", "lmap", specialPane(p));
    /* zaman serileri sekmesine: veri laboratuvarına gönder */
    const tsCard = $(`${p}-tr-form`);
    if (tsCard) {
      const b = xEl(`<button type="button" class="btn btn-outline-secondary btn-sm" id="${p}-to-data">⇢ <span data-i18n="toData"></span></button>`);
      tsCard.querySelector(".d-flex").appendChild(b);
      applyI18n(b);
    }
  });
  addTab($("view-data"), "d", "nl", "tabNl", "chaos", nlPane());
  /* Lab başlatma sonrası olay bağlama */
  ["ode", "map"].forEach((kind) => {
    const lab = LABS[kind];
    const orig = lab._init.bind(lab);
    lab._init = async () => {
      await orig();
      lab.$("lm-form").addEventListener("submit", (e) => lab.runLmap(e));
      lab.$("lm-px").addEventListener("change", () => lab.fillLmap(true));
      lab.$("lm-py").addEventListener("change", () => lab.fillLmap(true));
      lab.$("params").addEventListener("change", () => lab.fillLmap(false));
      lab.fillLmap(!lab.$("lm-xmin").value);
      lab.$("to-data").addEventListener("click", () => lab.sendToData().catch((e) => lab.alert(e.message)));
      if (kind === "ode") await lab.initSpecial();
    };
    /* boot sırasında init zaten başladıysa (aktif mod) sonradan bağla */
    if (lab._initP) lab._initP = lab._initP.then(async () => {
      lab._init = null;
      lab.$("lm-form").addEventListener("submit", (e) => lab.runLmap(e));
      lab.$("lm-px").addEventListener("change", () => lab.fillLmap(true));
      lab.$("lm-py").addEventListener("change", () => lab.fillLmap(true));
      lab.$("params").addEventListener("change", () => lab.fillLmap(false));
      lab.fillLmap(!lab.$("lm-xmin").value);
      lab.$("to-data").addEventListener("click", () => lab.sendToData().catch((e) => lab.alert(e.message)));
      if (kind === "ode") await lab.initSpecial();
    });
  });
  const dOrig = DATALAB.init.bind(DATALAB);
  DATALAB.init = function () {
    const first = !this.initialized;
    const r = dOrig();
    if (first) {
      this.$("nl-form").addEventListener("submit", (e) => this.runNonlinear(e));
      this.fillNlCols();
    }
    return r;
  };
  if (DATALAB.initialized) {
    DATALAB.$("nl-form").addEventListener("submit", (e) => DATALAB.runNonlinear(e));
    DATALAB.fillNlCols();
  }
  buildReportUI();
  $("lang-btn").addEventListener("click", () => {
    relabelModebar();
    Object.values(LABS).forEach((l) => {
      if (!l.ode) return;
      const o = [...l.$("pc-var").options].find((x) => x.value === "t"); if (o) o.textContent = t("strobeOpt");
      l.$("sp-preset").querySelectorAll("option[data-name]").forEach((x) => { x.textContent = trB(x.dataset.name); });
    });
  });
  setTimeout(() => {
    if ($("works-list")) buildShareCompareUI();
    openSharedFromUrl();
  }, 300);
});
