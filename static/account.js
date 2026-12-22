/* ChaosLab – hesap, Çalışmalarım, arka plan işleri */
"use strict";

Object.assign(DICT.tr, {
  phHead: "Faz portresi aralığı — [t₀, t₁] penceresindeki yörünge (devamı dâhil)", phHeadMap: "Yörünge aralığı — [n₀, n₁] penceresindeki noktalar",
  swHead: "Spektrum aralığı — PSD yalnız [t₀, t₁] penceresinden", swHeadMap: "Spektrum aralığı — PSD yalnız [n₀, n₁] penceresinden",
  fwHead: "Fraktal boyut aralığı — D₂ / D₀ yalnız [t₀, t₁] çekici noktalarından", fwHeadMap: "Fraktal boyut aralığı — D₂ / D₀ yalnız [n₀, n₁] noktalarından",
  bwHead: "Kelebek etkisi aralığı — x₀ ve x₀+δ₀ yörüngeleri [t₀, t₁] penceresinde", bwHeadMap: "Kelebek etkisi aralığı — x₀ ve x₀+δ₀ yörüngeleri [n₀, n₁] penceresinde",
  segInfo: "Bu sekme kendi hesabını yapar; ana analiz yeniden çalışmaz. Hesap en yakın kayıtlı durumdan devam eder.",
  swInfo: "Pencere içindeki eşit aralıklı örneklerden Welch PSD. Uzun pencerede (≥ 2 milyon örnek) adım atlanır ve Nyquist düşer.",
  fwInfo: "Pencereden en fazla 60 000 nokta alınır; D₂ (Grassberger–Procaccia) ve D₀ (kutu sayma) yeniden hesaplanır. Geçici rejimi dışarıda bırakmak için t₀'ı büyük seçin.",
  bwInfo: "İki yörünge birlikte devam ettirilir (çift durum kaydı), ln‖Δx‖ pencere boyunca çizilir. Doyduktan sonraki davranışı görmek için ilerleyin.",
  trMainBtn: "Ana analiz", swStepNote: " · her {b}. örnek kullanıldı (Nyquist düştü)",
  lxHead: "Lyapunov spektrumunu uzat — hesap kaldığı yerden devam eder (QR durumu saklı)", lxHeadMap: "Lyapunov spektrumunu uzat — kaldığı iterasyondan devam",
  lxNewT: "Yeni toplam T", lxNewN: "Yeni toplam N", lxGo: "Devam et",
  lxInfo: "Yakınsama grafiği yeni bölümle uzar, üsler güncellenir. Ana analizi yeniden çalıştırmaya gerek yok.",
  lxRunning: "Uzatılıyor: {a} → {b}…", lxDone: "{s} sn · toplam {t}", lxNoBase: "Önce sol menüden bir analiz çalıştır.", lxFresh: "Önceki Lyapunov durumu yok, baştan hesaplanıyor: 0 → {b}…",
  lxSysChanged: "Sistem / parametreler analizden sonra değişmiş: önce yeniden analiz edin.", lxErrT: "Yeni değer mevcut süreden ({t}) büyük olmalı.",
  pcExt: "Ek süre ΔT", pcCont: "Devam et (+ΔT, noktalar eklenir)", pcContRunning: "Kesit sürdürülüyor: t {a} → {b}…",
  pcContDone: "{s} sn · +{k} nokta · toplam {n} · t_max = {t}", pcNoBase: "Önce kesiti hesaplayın.",
  pcTrunc: "Nokta sınırına ulaşıldı; daha fazla devam için kesiti yeniden hesaplayın.", pcEnded: "Yörünge ıraksadı / entegrasyon durdu.",
  download: "İndir", importWork: "İçe aktar (.chaoslab)", importDone: "İçe aktarıldı: {t}", importing: "Yükleniyor…",
  downloadTitle: "Kayıtlı son hâli .chaoslab dosyası olarak indirir (veri dosyası dâhil). Önce Kaydet'e basın.",
  login: "Giriş", register: "Kayıt ol", logout: "Çıkış", loginRegister: "Giriş / Kayıt",
  username: "Kullanıcı adı", usernameOrEmail: "Kullanıcı adı veya e-posta", password: "Parola", password2: "Parola (tekrar)",
  emailOpt: "E-posta (isteğe bağlı)", displayName: "Görünen ad (isteğe bağlı)",
  pwHint: "En az 8 karakter; harf + rakam / büyük harf karışımı.", pwMismatch: "Parolalar aynı değil.",
  myWorks: "Çalışmalarım", jobs: "İşler", save: "Kaydet", saveAs: "Farklı kaydet", newWork: "Yeni (boş) çalışma",
  saved: "Kaydedildi: {t}", savePrompt: "Çalışma adı", open: "Aç", rename: "Yeniden adlandır", del: "Sil",
  delConfirm: "Silinsin mi?", cancel: "İptal", cancelJob: "Durdur", ok: "Tamam", search: "Ara…",
  noWorks: "Henüz kayıtlı çalışma yok. Bir analiz yapıp “Kaydet”e basın.", noJobs: "Henüz arka plan işi yok.",
  kind_ode: "ODE", kind_map: "Harita", kind_data: "Veri",
  st_queued: "Sırada", st_running: "Çalışıyor", st_done: "Bitti", st_error: "Hata", st_cancelled: "Durduruldu",
  bgRun: "Arka planda çalıştır (sunucuda sürer, tarayıcıyı kapatabilirsiniz)", bgShort: "Arka planda çalıştır (İşler panelinde izlenir, çalışmaya kaydedilir)",
  guestHint: "Giriş yapınca: çalışmaları kaydetme, arka plan işleri, ilerleme takibi.",
  jobQueued: "İş sıraya alındı · {t}", jobRunning: "Arka planda: %{p} · {e}", jobDone: "İş tamamlandı: {t}",
  jobFailed: "İş başarısız: {t}", jobAuto: "Uzun hesap: arka plan işi olarak gönderildi.",
  jobLoginNeeded: "Bu kadar uzun hesap için giriş yapıp arka planda çalıştırmanız önerilir (tarayıcı kapanırsa kaybolmaz).",
  currentWork: "Çalışma", unsaved: "yeni, henüz kaydedilmedi", unsavedTip: "Bu sonuçlar henüz hesabına kaydedilmedi. 💾 Kaydet (Ctrl+S) ile isim verip kaydet.", newWorkDone: "Yeni çalışma başlatıldı. Kaydet'e basınca isim sorulacak; önceki çalışma Çalışmalarım'da duruyor.", workersInfo: "Eşzamanlı iş: {n}", profile: "Profil",
  changePw: "Parola değiştir", oldPw: "Mevcut parola", newPw: "Yeni parola", pwChanged: "Parola değişti.",
  profileSaved: "Profil kaydedildi.", accountTitle: "Hesap", memberSince: "Üyelik", stage_integrate: "entegrasyon",
  stage_symbolic: "sembolik analiz", stage_butterfly: "kelebek etkisi", stage_lyapunov: "Lyapunov", stage_spectrum: "spektrum / fraktal",
  stage_restart: "sunucu yeniden başladı", workDeleted: "Silindi.", loadedWork: "Açıldı: {t}", loadedJob: "İş sonucu açıldı: {t}",
  statusRestored: "Kayıttan yüklendi · {n} nokta", untitled: "Adsız çalışma", customSys: "Özel sistem",
  sessionLost: "Oturum sona erdi, tekrar giriş yapın.", sizeLbl: "boyut", updated: "güncellendi", running: "çalışan",
  trHead: "Zaman aralığı inceleme — istediğin [t₀, t₁] penceresi (simülasyonun ötesi dâhil)",
  trHeadMap: "İterasyon aralığı inceleme — istediğin [n₀, n₁] penceresi",
  trStart: "t başlangıç", trEnd: "t bitiş", trStartN: "n başlangıç", trEndN: "n bitiş", trRes: "Çizim noktası",
  trGo: "Aralığı incele", trFullBtn: "Tam seri", trRefine: "Yakınlaşınca detay yükle", trFull: "tam seri",
  trPrevTitle: "Önceki pencere", trNextTitle: "Sonraki pencere", trDecim: "min–max seyreltilmiş",
  trInfoIdle: "Pencere gir: entegrasyon en yakın kayıtlı durumdan (ana yörünge / önceki pencereler) devam eder. Grafikte fareyle alan seçip yakınlaştırınca o aralık tam çözünürlükte yeniden hesaplanır; çift tık geri alır.",
  trInfoIdleMap: "Pencere gir: iterasyon en yakın kayıtlı durumdan devam eder. Yakınlaşınca tam çözünürlük; çift tık geri alır.",
  trRunning: "Hesaplanıyor… (devam noktası {f})", trDone: "{s} sn · {n} adım · {p} çizim noktası · devam noktası {f}",
  trDecimNote: " · her {b} noktadan min+max (tepeler korunur)", trDecimNoteMap: " · her {b}. iterasyon çizildi", trDecimMap: "seyreltilmiş", trErrRange: "Bitiş başlangıçtan büyük olmalı.",
});
Object.assign(DICT.en, {
  phHead: "Phase-portrait range — trajectory in the [t₀, t₁] window (beyond too)", phHeadMap: "Orbit range — points in the [n₀, n₁] window",
  swHead: "Spectrum range — PSD from the [t₀, t₁] window only", swHeadMap: "Spectrum range — PSD from the [n₀, n₁] window only",
  fwHead: "Fractal-dimension range — D₂ / D₀ from [t₀, t₁] attractor points", fwHeadMap: "Fractal-dimension range — D₂ / D₀ from [n₀, n₁] points",
  bwHead: "Butterfly-effect range — x₀ and x₀+δ₀ trajectories in [t₀, t₁]", bwHeadMap: "Butterfly-effect range — x₀ and x₀+δ₀ orbits in [n₀, n₁]",
  segInfo: "This tab computes on its own; the main analysis is not re-run. Computation continues from the nearest stored state.",
  swInfo: "Welch PSD from uniform samples inside the window. Very long windows (≥ 2 M samples) are strided and Nyquist drops.",
  fwInfo: "Up to 60 000 window points; D₂ (Grassberger–Procaccia) and D₀ (box counting) recomputed. Pick a larger t₀ to drop the transient.",
  bwInfo: "Both trajectories are continued together (paired state), ln‖Δx‖ is drawn over the window. Move forward to see post-saturation behaviour.",
  trMainBtn: "Main analysis", swStepNote: " · every {b}th sample used (lower Nyquist)",
  lxHead: "Extend the Lyapunov spectrum — continues where it stopped (QR state stored)", lxHeadMap: "Extend the Lyapunov spectrum — continues from the last iterate",
  lxNewT: "New total T", lxNewN: "New total N", lxGo: "Continue",
  lxInfo: "The convergence plot grows with the new part and exponents update. No need to re-run the main analysis.",
  lxRunning: "Extending: {a} → {b}…", lxDone: "{s} s · total {t}", lxNoBase: "Run an analysis from the left menu first.", lxFresh: "No previous Lyapunov state, computing from scratch: 0 → {b}…",
  lxSysChanged: "System / parameters changed since the analysis: re-run it first.", lxErrT: "New value must exceed current ({t}).",
  pcExt: "Extra time ΔT", pcCont: "Continue (+ΔT, points appended)", pcContRunning: "Continuing section: t {a} → {b}…",
  pcContDone: "{s} s · +{k} points · total {n} · t_max = {t}", pcNoBase: "Compute the section first.",
  pcTrunc: "Point limit reached; recompute the section to continue further.", pcEnded: "Trajectory diverged / integration stopped.",
  download: "Download", importWork: "Import (.chaoslab)", importDone: "Imported: {t}", importing: "Uploading…",
  downloadTitle: "Downloads the last saved state as a .chaoslab file (data file included). Press Save first.",
  login: "Sign in", register: "Sign up", logout: "Sign out", loginRegister: "Sign in / Sign up",
  username: "Username", usernameOrEmail: "Username or e-mail", password: "Password", password2: "Password (again)",
  emailOpt: "E-mail (optional)", displayName: "Display name (optional)",
  pwHint: "At least 8 characters; mix letters + digits / upper case.", pwMismatch: "Passwords do not match.",
  myWorks: "My work", jobs: "Jobs", save: "Save", saveAs: "Save as", newWork: "New (empty) work",
  saved: "Saved: {t}", savePrompt: "Work name", open: "Open", rename: "Rename", del: "Delete",
  delConfirm: "Delete?", cancel: "Cancel", cancelJob: "Stop", ok: "OK", search: "Search…",
  noWorks: "No saved work yet. Run an analysis and press “Save”.", noJobs: "No background jobs yet.",
  kind_ode: "ODE", kind_map: "Map", kind_data: "Data",
  st_queued: "Queued", st_running: "Running", st_done: "Done", st_error: "Error", st_cancelled: "Stopped",
  bgRun: "Run in background (continues on server, you may close the browser)", bgShort: "Run in background (tracked in Jobs, saved to the work)",
  guestHint: "Sign in to save work, run background jobs and track progress.",
  jobQueued: "Job queued · {t}", jobRunning: "Background: {p}% · {e}", jobDone: "Job finished: {t}",
  jobFailed: "Job failed: {t}", jobAuto: "Long computation: submitted as a background job.",
  jobLoginNeeded: "For computations this long, sign in and run in background (survives closing the browser).",
  currentWork: "Work", unsaved: "new, not saved yet", unsavedTip: "These results are not saved to your account yet. Use 💾 Save (Ctrl+S) to name and save them.", newWorkDone: "New work started. Save will ask for a name; the previous work stays in My work.", workersInfo: "Parallel jobs: {n}", profile: "Profile",
  changePw: "Change password", oldPw: "Current password", newPw: "New password", pwChanged: "Password changed.",
  profileSaved: "Profile saved.", accountTitle: "Account", memberSince: "Member since", stage_integrate: "integration",
  stage_symbolic: "symbolic analysis", stage_butterfly: "butterfly effect", stage_lyapunov: "Lyapunov", stage_spectrum: "spectrum / fractal",
  stage_restart: "server restarted", workDeleted: "Deleted.", loadedWork: "Opened: {t}", loadedJob: "Job result opened: {t}",
  statusRestored: "Loaded from save · {n} points", untitled: "Untitled work", customSys: "Custom system",
  sessionLost: "Session expired, please sign in again.", sizeLbl: "size", updated: "updated", running: "running",
  trHead: "Time-range inspection — any [t₀, t₁] window (beyond the simulation too)",
  trHeadMap: "Iteration-range inspection — any [n₀, n₁] window",
  trStart: "t start", trEnd: "t end", trStartN: "n start", trEndN: "n end", trRes: "Plot points",
  trGo: "Inspect range", trFullBtn: "Full series", trRefine: "Load detail on zoom", trFull: "full series",
  trPrevTitle: "Previous window", trNextTitle: "Next window", trDecim: "min–max decimated",
  trInfoIdle: "Enter a window: integration continues from the nearest stored state (main trajectory / earlier windows). Box-zoom on the plot recomputes that range at full resolution; double-click goes back.",
  trInfoIdleMap: "Enter a window: iteration continues from the nearest stored state. Zoom loads full resolution; double-click goes back.",
  trRunning: "Computing… (continuing from {f})", trDone: "{s} s · {n} steps · {p} plot points · continued from {f}",
  trDecimNote: " · min+max of every {b} points (peaks kept)", trDecimNoteMap: " · every {b}th iterate plotted", trDecimMap: "decimated", trErrRange: "End must be greater than start.",
});

const ACCOUNT = {
  user: null,
  current: { ode: null, map: null, data: null }, /* {id, title} */
  jobs: [],
  workers: 1,
  seenDone: new Set(),
  pollTimer: null,
};
const KIND_OF_TASK = (k) => k.split(".")[0];

function curMode() { try { return localStorage.getItem("chaoslab-mode") || "ode"; } catch (e) { return "ode"; } }
function labOf(kind) { return kind === "data" ? DATALAB : LABS[kind]; }
function fmtBytes(n) { return n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} kB`; }
function fmtDate(iso) { return iso ? new Date(iso).toLocaleString(nloc(), { dateStyle: "short", timeStyle: "short" }) : "—"; }
function fmtDur(s) {
  if (s === null || s === undefined || !Number.isFinite(s)) return "—";
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}sa ${m}dk`.replace("sa", I18N.lang === "en" ? "h" : "sa").replace("dk", I18N.lang === "en" ? "m" : "dk") : m ? `${m}${I18N.lang === "en" ? "m" : "dk"} ${x}s` : `${x}s`;
}
function jobElapsed(j) {
  if (j.elapsed && j.status !== "running") return j.elapsed;
  if (j.started_at) return (Date.now() - new Date(j.started_at).getTime()) / 1000;
  return null;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================================================================ toast */
function toast(msg, kind = "info", action = null) {
  let host = $("toast-host");
  if (!host) { host = document.createElement("div"); host.id = "toast-host"; document.body.appendChild(host); }
  const div = document.createElement("div");
  div.className = `toast-lab ${kind}`;
  div.innerHTML = `<span>${escapeHtml(msg)}</span>`;
  if (action) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-sm btn-outline-info ms-2"; b.textContent = action.label;
    b.addEventListener("click", () => { action.fn(); div.remove(); });
    div.appendChild(b);
  }
  const x = document.createElement("button");
  x.type = "button"; x.className = "toast-x"; x.textContent = "×";
  x.addEventListener("click", () => div.remove());
  div.appendChild(x);
  host.appendChild(div);
  setTimeout(() => div.remove(), action ? 15000 : 5000);
}

/* ================================================================ görev çalıştırma */
/* Doğrudan HTTP veya (giriş + "arka planda" açıksa) sunucu işi. İş seçilirse sonuç gelene kadar
   ilerleme gösterilir; sekme kapansa da iş sürer, sonuç İşler / Çalışmalarım'da kalır. */
async function runTask(lab, kind, path, payload, slot, infoEl, opts = {}) {
  const bgBox = $(`${lab.p}-bg`);
  let bg = !!(ACCOUNT.user && bgBox && bgBox.checked);
  if (!bg && opts.autoBg) {
    if (ACCOUNT.user) { bg = true; lab.alert(t("jobAuto"), "warn"); } else lab.alert(t("jobLoginNeeded"), "warn");
  }
  if (!bg) return api(path, payload);
  const mode = KIND_OF_TASK(kind);
  const work = await ensureWork(mode, lab);
  const title = `${work.title} · ${taskLabel(kind)}`;
  const { job } = await api("/api/jobs", { kind, params: payload, title, work_id: work.id, slot, state: lab.captureState() });
  toast(t("jobQueued", { t: title }));
  ACCOUNT.seenDone.add(job.id); /* bu sekme sonucu zaten gösterecek */
  refreshJobs();
  const write = (j) => {
    if (!infoEl) return;
    infoEl.removeAttribute("data-i18n");
    const stage = j.stage ? ` · ${t("stage_" + j.stage) !== "stage_" + j.stage ? t("stage_" + j.stage) : j.stage}` : "";
    infoEl.textContent = j.status === "queued" ? `${t("st_queued")}…` : `${t("jobRunning", { p: (100 * j.progress).toFixed(1), e: fmtDur(jobElapsed(j)) })}${stage}`;
  };
  write(job);
  for (;;) {
    await sleep(1500);
    let j;
    try { ({ job: j } = await api(`/api/jobs/${job.id}`)); } catch (e) { continue; }
    write(j);
    if (j.status === "done") {
      const res = await api(`/api/jobs/${job.id}/result`);
      refreshJobs();
      return res;
    }
    if (j.status === "error") throw new Error((j.error || "").split("\n")[0]);
    if (j.status === "cancelled") throw new Error(t("st_cancelled"));
  }
}
function taskLabel(kind) {
  const k = kind.split(".")[1];
  const map = { analyze: "analyzeBtn", bifurcation: "tabBif", poincare: "tabPoincare", basin: "tabBasin", compare: "tabCompare", window: "trGo", identify: "identifyBtn", butterfly: "bwHead", lyapunov: "lxGo" };
  return t(map[k] || k);
}

function defaultTitle(mode, lab) {
  const d = new Date().toLocaleString(nloc(), { dateStyle: "short", timeStyle: "short" });
  if (mode === "data") return `${lab.file ? lab.file.name : t("untitled")} · ${d}`;
  const st = lab.captureState();
  return `${st.presetName ? trB(st.presetName).replace(/\s*\(.*\)$/, "") : t("customSys")} · ${d}`;
}

async function ensureWork(mode, lab) {
  if (ACCOUNT.current[mode]) return ACCOUNT.current[mode];
  const title = defaultTitle(mode, lab);
  const { work } = await api("/api/works", { title, kind: mode, data: { state: lab.captureState(), results: lab.getResults() } });
  ACCOUNT.current[mode] = { id: work.id, title: work.title };
  renderCurrent();
  return ACCOUNT.current[mode];
}

/* ================================================================ kaydet / aç */
async function saveCurrent(asNew = false) {
  if (!ACCOUNT.user) { openAuth("login"); return; }
  const mode = curMode();
  const lab = labOf(mode);
  try {
    let cur = asNew ? null : ACCOUNT.current[mode];
    const data = { state: lab.captureState(), results: lab.getResults() };
    if (!cur) {
      const title = await promptText(t("savePrompt"), defaultTitle(mode, lab));
      if (!title) return;
      const { work } = await api("/api/works", { title, kind: mode, data });
      cur = ACCOUNT.current[mode] = { id: work.id, title: work.title };
    } else {
      await api2("PUT", `/api/works/${cur.id}`, { data });
    }
    renderCurrent();
    toast(t("saved", { t: cur.title }), "good");
    if ($("works-pane").classList.contains("show")) loadWorks();
  } catch (err) { toast(err.message, "bad"); }
}

async function openWork(id) {
  try {
    const { work, data } = await api(`/api/works/${id}`);
    await loadIntoLab(work.kind, data.state, data.results);
    ACCOUNT.current[work.kind] = { id: work.id, title: work.title };
    renderCurrent();
    toast(t("loadedWork", { t: work.title }), "good");
    hideOffcanvas("works-pane");
  } catch (err) { toast(err.message, "bad"); }
}

async function loadIntoLab(kind, state, results) {
  showMode(kind);
  const lab = labOf(kind);
  await lab.init();
  if (state) lab.restoreState(state);
  lab.setResults(results || {});
  setTimeout(resizeVisiblePlots, 80);
}

async function openJob(j) {
  try {
    const [inp, res] = await Promise.all([api(`/api/jobs/${j.id}/input`), api(`/api/jobs/${j.id}/result`)]);
    const mode = KIND_OF_TASK(j.kind);
    const lab = labOf(mode);
    if (j.work_id) {
      const { work, data } = await api(`/api/works/${j.work_id}`);
      await loadIntoLab(mode, data.state || inp.state, data.results);
      ACCOUNT.current[mode] = { id: work.id, title: work.title };
    } else {
      await loadIntoLab(mode, inp.state, {});
    }
    const slot = j.slot || "result";
    const r = {}; r[slot] = res;
    if (slot === "result" && mode !== "data") res._sig = res._sig || lab.sigOf(inp.params);
    if (mode !== "data" && SEG_SLOTS.includes(slot)) res._sig = lab.sigOf(inp.params);
    lab.setResults(r);
    if (mode !== "data") {
      const key = Object.keys(SEGS).find((k) => SEGS[k].slot === slot);
      if (key && lab.result) { lab[SEGS[key].render](); lab.renderRangeBadge(key); }
    }
    renderCurrent();
    toast(t("loadedJob", { t: j.title }), "good");
    hideOffcanvas("jobs-pane");
  } catch (err) { toast(err.message, "bad"); }
}

async function api2(method, path, body) {
  const res = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) {
    if (res.status === 401) onAuthLost();
    throw new Error(data && data.detail ? (Array.isArray(data.detail) ? data.detail.map((d) => d.msg).join(" | ") : data.detail) : `HTTP ${res.status}`);
  }
  return data;
}

function onAuthLost() {
  if (!ACCOUNT.user) return;
  ACCOUNT.user = null;
  renderAuthState();
  toast(t("sessionLost"), "bad");
}

/* ================================================================ arayüz */
function buildAccountUI() {
  const top = document.querySelector(".top-actions");
  const area = document.createElement("div");
  area.id = "acct-area";
  area.className = "acct-area";
  top.prepend(area);
  document.body.insertAdjacentHTML("beforeend", `
  <div class="modal fade" id="auth-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content lab-modal">
      <div class="modal-header">
        <ul class="nav nav-pills auth-tabs">
          <li class="nav-item"><button type="button" class="nav-link active" data-auth="login" data-i18n="login"></button></li>
          <li class="nav-item"><button type="button" class="nav-link" data-auth="register" data-i18n="register"></button></li>
        </ul>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="×"></button>
      </div>
      <div class="modal-body">
        <form id="login-form" novalidate autocomplete="on">
          <label class="form-label" for="li-user" data-i18n="usernameOrEmail"></label>
          <input id="li-user" class="form-control" autocomplete="username" required>
          <label class="form-label mt-2" for="li-pw" data-i18n="password"></label>
          <input id="li-pw" type="password" class="form-control" autocomplete="current-password" required>
          <div class="auth-err" id="li-err"></div>
          <button type="submit" class="btn btn-analyze w-100 mt-3" data-i18n="login"></button>
        </form>
        <form id="reg-form" class="d-none" novalidate autocomplete="on">
          <label class="form-label" for="rg-user" data-i18n="username"></label>
          <input id="rg-user" class="form-control" autocomplete="username" required minlength="3" maxlength="32">
          <label class="form-label mt-2" for="rg-email" data-i18n="emailOpt"></label>
          <input id="rg-email" type="email" class="form-control" autocomplete="email">
          <label class="form-label mt-2" for="rg-name" data-i18n="displayName"></label>
          <input id="rg-name" class="form-control" autocomplete="name" maxlength="64">
          <label class="form-label mt-2" for="rg-pw" data-i18n="password"></label>
          <input id="rg-pw" type="password" class="form-control" autocomplete="new-password" required>
          <label class="form-label mt-2" for="rg-pw2" data-i18n="password2"></label>
          <input id="rg-pw2" type="password" class="form-control" autocomplete="new-password" required>
          <div class="hint" data-i18n="pwHint"></div>
          <div class="auth-err" id="rg-err"></div>
          <button type="submit" class="btn btn-analyze w-100 mt-3" data-i18n="register"></button>
        </form>
      </div>
    </div></div>
  </div>
  <div class="modal fade" id="prompt-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content lab-modal">
      <form id="prompt-form" novalidate>
        <div class="modal-header"><div class="modal-title" id="prompt-title"></div><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body"><input id="prompt-input" class="form-control" maxlength="200"></div>
        <div class="modal-footer"><button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal" data-i18n="cancel"></button><button type="submit" class="btn btn-analyze btn-sm" data-i18n="ok"></button></div>
      </form>
    </div></div>
  </div>
  <div class="modal fade" id="profile-modal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><div class="modal-content lab-modal">
      <div class="modal-header"><div class="modal-title" data-i18n="accountTitle"></div><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <div class="small text-secondary-lab mb-2" id="pf-meta"></div>
        <form id="pf-form" novalidate>
          <label class="form-label" for="pf-email" data-i18n="emailOpt"></label><input id="pf-email" type="email" class="form-control">
          <label class="form-label mt-2" for="pf-name" data-i18n="displayName"></label><input id="pf-name" class="form-control" maxlength="64">
          <button type="submit" class="btn btn-outline-info btn-sm mt-2" data-i18n="save"></button>
        </form>
        <hr>
        <form id="pw-form" novalidate>
          <div class="panel-title" data-i18n="changePw"></div>
          <label class="form-label" for="pw-old" data-i18n="oldPw"></label><input id="pw-old" type="password" class="form-control" autocomplete="current-password">
          <label class="form-label mt-2" for="pw-new" data-i18n="newPw"></label><input id="pw-new" type="password" class="form-control" autocomplete="new-password">
          <div class="hint" data-i18n="pwHint"></div>
          <button type="submit" class="btn btn-outline-info btn-sm mt-2" data-i18n="changePw"></button>
        </form>
        <div class="auth-err" id="pf-err"></div>
      </div>
    </div></div>
  </div>
  <div class="offcanvas offcanvas-end lab-offcanvas" tabindex="-1" id="works-pane">
    <div class="offcanvas-header"><h5 class="offcanvas-title" data-i18n="myWorks"></h5><button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button></div>
    <div class="offcanvas-body">
      <div class="d-flex gap-2 mb-2"><button type="button" class="btn btn-sm btn-outline-info flex-fill" id="works-import" data-i18n="importWork"></button><input id="works-file" type="file" accept=".chaoslab,.json,.gz" hidden></div>
      <div class="d-flex gap-2 mb-2"><input id="works-q" class="form-control form-control-sm"><select id="works-kind" class="form-select form-select-sm" style="max-width:110px"><option value="">*</option><option value="ode">ODE</option><option value="map" data-i18n="kind_map"></option><option value="data" data-i18n="kind_data"></option></select></div>
      <div id="works-list" class="works-list"></div>
    </div>
  </div>
  <div class="offcanvas offcanvas-end lab-offcanvas" tabindex="-1" id="jobs-pane">
    <div class="offcanvas-header"><h5 class="offcanvas-title" data-i18n="jobs"></h5><button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button></div>
    <div class="offcanvas-body"><div class="small text-secondary-lab mb-2" id="jobs-meta"></div><div id="jobs-list" class="works-list"></div></div>
  </div>`);

  document.querySelectorAll("[data-auth]").forEach((b) => b.addEventListener("click", () => switchAuth(b.dataset.auth)));
  $("login-form").addEventListener("submit", doLogin);
  $("reg-form").addEventListener("submit", doRegister);
  $("pf-form").addEventListener("submit", doProfile);
  $("pw-form").addEventListener("submit", doPassword);
  $("works-q").addEventListener("input", renderWorks);
  $("works-import").addEventListener("click", () => $("works-file").click());
  $("works-file").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) importWork(f); });
  $("works-kind").addEventListener("change", renderWorks);
  $("works-pane").addEventListener("show.bs.offcanvas", loadWorks);
  $("jobs-pane").addEventListener("show.bs.offcanvas", () => { refreshJobs(); });
  document.querySelectorAll(".bg-switch").forEach((el) => {
    try { el.checked = localStorage.getItem("chaoslab-bg") === "1"; } catch (e) { /* yok say */ }
    el.addEventListener("change", () => {
      document.querySelectorAll(".bg-switch").forEach((o) => { o.checked = el.checked; });
      try { localStorage.setItem("chaoslab-bg", el.checked ? "1" : "0"); } catch (e) { /* yok say */ }
    });
  });
  ["mode-ode", "mode-map", "mode-data"].forEach((id) => $(id).addEventListener("click", () => setTimeout(renderCurrent, 0)));
  $("lang-btn").addEventListener("click", () => { renderAuthState(); renderWorks(); renderJobs(); });
  applyI18n(document);
}

function renderAuthState() {
  const area = $("acct-area");
  const u = ACCOUNT.user;
  document.body.classList.toggle("authed", !!u);
  if (!u) {
    area.innerHTML = `<button type="button" class="btn btn-sm btn-analyze acct-login" id="acct-login">${escapeHtml(t("loginRegister"))}</button>`;
    $("acct-login").addEventListener("click", () => openAuth("login"));
    stopPolling();
    return;
  }
  const active = ACCOUNT.jobs.filter((j) => j.status === "queued" || j.status === "running").length;
  area.innerHTML = `
    <span class="cur-work" id="cur-work"></span>
    <div class="btn-group btn-group-sm">
      <button type="button" class="btn btn-outline-info" id="acct-save" title="Ctrl+S">💾 ${escapeHtml(t("save"))}</button>
      <button type="button" class="btn btn-outline-info dropdown-toggle dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false"></button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><button class="dropdown-item" type="button" id="acct-saveas">${escapeHtml(t("saveAs"))}</button></li>
        <li><button class="dropdown-item" type="button" id="acct-new">${escapeHtml(t("newWork"))}</button></li>
      </ul>
    </div>
    <button type="button" class="btn btn-sm btn-outline-info" data-bs-toggle="offcanvas" data-bs-target="#works-pane">📁 ${escapeHtml(t("myWorks"))}</button>
    <button type="button" class="btn btn-sm btn-outline-info position-relative" data-bs-toggle="offcanvas" data-bs-target="#jobs-pane">⏱ ${escapeHtml(t("jobs"))}<span class="job-badge ${active ? "" : "d-none"}" id="job-badge">${active}</span></button>
    <div class="dropdown">
      <button type="button" class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">👤 ${escapeHtml(u.display_name || u.username)}</button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><button class="dropdown-item" type="button" id="acct-profile">${escapeHtml(t("profile"))}</button></li>
        <li><hr class="dropdown-divider"></li>
        <li><button class="dropdown-item" type="button" id="acct-logout">${escapeHtml(t("logout"))}</button></li>
      </ul>
    </div>`;
  $("acct-save").addEventListener("click", () => saveCurrent(false));
  $("acct-saveas").addEventListener("click", () => saveCurrent(true));
  $("acct-new").addEventListener("click", () => { ACCOUNT.current[curMode()] = null; renderCurrent(); toast(t("newWorkDone")); });
  $("acct-logout").addEventListener("click", doLogout);
  $("acct-profile").addEventListener("click", openProfile);
  renderCurrent();
}

function renderCurrent() {
  const el = $("cur-work");
  if (!el) return;
  const c = ACCOUNT.current[curMode()];
  el.innerHTML = `<span class="text-secondary-lab">${escapeHtml(t("currentWork"))}:</span> ${c ? escapeHtml(c.title) : `<em class="unsaved">${escapeHtml(t("unsaved"))}</em>`}`;
  el.title = c ? c.title : t("unsavedTip");
}

function openAuth(which) {
  switchAuth(which);
  bootstrap.Modal.getOrCreateInstance($("auth-modal")).show();
  setTimeout(() => $(which === "login" ? "li-user" : "rg-user").focus(), 300);
}
function switchAuth(which) {
  document.querySelectorAll("[data-auth]").forEach((b) => b.classList.toggle("active", b.dataset.auth === which));
  $("login-form").classList.toggle("d-none", which !== "login");
  $("reg-form").classList.toggle("d-none", which !== "register");
  $("li-err").textContent = ""; $("rg-err").textContent = "";
}
function hideOffcanvas(id) { const oc = bootstrap.Offcanvas.getInstance($(id)); if (oc) oc.hide(); }

async function afterLogin(user) {
  ACCOUNT.user = user;
  bootstrap.Modal.getOrCreateInstance($("auth-modal")).hide();
  renderAuthState();
  await refreshJobs(true);
}
async function doLogin(ev) {
  ev.preventDefault();
  $("li-err").textContent = "";
  try {
    const r = await api2("POST", "/api/auth/login", { username: $("li-user").value.trim(), password: $("li-pw").value });
    $("li-pw").value = "";
    await afterLogin(r.user);
  } catch (err) { $("li-err").textContent = trB(err.message); }
}
async function doRegister(ev) {
  ev.preventDefault();
  $("rg-err").textContent = "";
  if ($("rg-pw").value !== $("rg-pw2").value) { $("rg-err").textContent = t("pwMismatch"); return; }
  try {
    const r = await api2("POST", "/api/auth/register", {
      username: $("rg-user").value.trim(), password: $("rg-pw").value,
      email: $("rg-email").value.trim() || null, display_name: $("rg-name").value.trim() || null,
    });
    $("rg-pw").value = ""; $("rg-pw2").value = "";
    await afterLogin(r.user);
  } catch (err) { $("rg-err").textContent = trB(err.message); }
}
async function doLogout() {
  try { await api2("POST", "/api/auth/logout"); } catch (e) { /* yok say */ }
  ACCOUNT.user = null;
  ACCOUNT.current = { ode: null, map: null, data: null };
  ACCOUNT.jobs = [];
  renderAuthState();
}
function openProfile() {
  const u = ACCOUNT.user;
  $("pf-meta").textContent = `${u.username} · ${t("memberSince")}: ${fmtDate(u.created_at)}`;
  $("pf-email").value = u.email || "";
  $("pf-name").value = u.display_name || "";
  $("pf-err").textContent = "";
  bootstrap.Modal.getOrCreateInstance($("profile-modal")).show();
}
async function doProfile(ev) {
  ev.preventDefault();
  try {
    const r = await api2("PUT", "/api/auth/profile", { email: $("pf-email").value.trim() || null, display_name: $("pf-name").value.trim() || null });
    ACCOUNT.user = r.user;
    $("pf-err").textContent = t("profileSaved");
    renderAuthState();
  } catch (err) { $("pf-err").textContent = trB(err.message); }
}
async function doPassword(ev) {
  ev.preventDefault();
  try {
    await api2("POST", "/api/auth/password", { old_password: $("pw-old").value, new_password: $("pw-new").value });
    $("pw-old").value = ""; $("pw-new").value = "";
    $("pf-err").textContent = t("pwChanged");
  } catch (err) { $("pf-err").textContent = trB(err.message); }
}

function promptText(title, value) {
  return new Promise((resolve) => {
    const m = $("prompt-modal");
    $("prompt-title").textContent = title;
    const inp = $("prompt-input");
    inp.value = value || "";
    let done = false;
    const form = $("prompt-form");
    const onSubmit = (e) => { e.preventDefault(); done = true; modal.hide(); resolve(inp.value.trim() || null); };
    const onHide = () => { form.removeEventListener("submit", onSubmit); m.removeEventListener("hidden.bs.modal", onHide); if (!done) resolve(null); };
    form.addEventListener("submit", onSubmit);
    m.addEventListener("hidden.bs.modal", onHide);
    const modal = bootstrap.Modal.getOrCreateInstance(m);
    modal.show();
    setTimeout(() => { inp.focus(); inp.select(); }, 300);
  });
}

/* ---------------------------------------------------------------- Çalışmalarım */
let WORKS = [];
async function loadWorks() {
  $("works-q").placeholder = t("search");
  try { WORKS = (await api("/api/works")).works; } catch (err) { WORKS = []; $("works-list").textContent = err.message; return; }
  renderWorks();
}
function renderWorks() {
  const host = $("works-list");
  if (!host || !ACCOUNT.user) return;
  const q = ($("works-q").value || "").toLowerCase();
  const k = $("works-kind").value;
  const list = WORKS.filter((w) => (!k || w.kind === k) && (!q || w.title.toLowerCase().includes(q)));
  if (!list.length) { host.innerHTML = `<div class="detail">${escapeHtml(t("noWorks"))}</div>`; return; }
  host.innerHTML = list.map((w) => `
    <div class="work-item ${ACCOUNT.current[w.kind] && ACCOUNT.current[w.kind].id === w.id ? "current" : ""}" data-id="${w.id}">
      <div class="work-top"><span class="kind-badge ${w.kind}">${escapeHtml(t("kind_" + w.kind))}</span>
        <span class="work-title">${escapeHtml(w.title)}</span></div>
      <div class="work-meta">${escapeHtml(t("updated"))}: ${fmtDate(w.updated_at)} · ${fmtBytes(w.size)}${w.active_jobs ? ` · <span class="chip amber">${w.active_jobs} ${escapeHtml(t("running"))}</span>` : ""}</div>
      <div class="work-actions">
        <button type="button" class="btn btn-sm btn-analyze" data-act="open">${escapeHtml(t("open"))}</button>
        <button type="button" class="btn btn-sm btn-outline-info" data-act="rename">${escapeHtml(t("rename"))}</button>
        <a class="btn btn-sm btn-outline-info" data-act="dl" href="/api/works/${w.id}/export" download title="${escapeHtml(t("downloadTitle"))}">⬇ ${escapeHtml(t("download"))}</a>
        <button type="button" class="btn btn-sm btn-outline-danger" data-act="del">${escapeHtml(t("del"))}</button>
      </div>
    </div>`).join("");
  host.querySelectorAll(".work-item").forEach((el) => {
    const id = Number(el.dataset.id);
    const w = WORKS.find((x) => x.id === id);
    el.querySelector('[data-act="open"]').addEventListener("click", () => openWork(id));
    el.querySelector('[data-act="rename"]').addEventListener("click", () => renameInline(el, w));
    const del = el.querySelector('[data-act="del"]');
    del.addEventListener("click", async () => {
      if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = t("delConfirm"); setTimeout(() => { if (del.isConnected) { delete del.dataset.armed; del.textContent = t("del"); } }, 4000); return; }
      try {
        await api2("DELETE", `/api/works/${id}`);
        Object.keys(ACCOUNT.current).forEach((m) => { if (ACCOUNT.current[m] && ACCOUNT.current[m].id === id) ACCOUNT.current[m] = null; });
        renderCurrent();
        toast(t("workDeleted"));
        loadWorks();
      } catch (err) { toast(err.message, "bad"); }
    });
  });
}
async function importWork(file) {
  const btn = $("works-import");
  btn.disabled = true;
  btn.textContent = t("importing");
  try {
    const { work } = await api2Raw("/api/works/import", file);
    toast(t("importDone", { t: work.title }), "good");
    await loadWorks();
  } catch (err) { toast(err.message, "bad"); } finally {
    btn.disabled = false;
    btn.textContent = t("importWork");
  }
}

async function api2Raw(path, blob) {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: blob });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) {
    if (res.status === 401) onAuthLost();
    throw new Error(data && data.detail ? (Array.isArray(data.detail) ? data.detail.map((d) => d.msg).join(" | ") : data.detail) : `HTTP ${res.status}`);
  }
  return data;
}

function renameInline(el, w) {
  const tEl = el.querySelector(".work-title");
  const inp = document.createElement("input");
  inp.className = "form-control form-control-sm";
  inp.value = w.title;
  inp.maxLength = 200;
  tEl.replaceWith(inp);
  inp.focus(); inp.select();
  let finished = false;
  const finish = async (ok) => {
    if (finished) return;
    finished = true;
    const v = inp.value.trim();
    if (ok && v && v !== w.title) {
      try {
        await api2("PUT", `/api/works/${w.id}`, { title: v });
        Object.values(ACCOUNT.current).forEach((c) => { if (c && c.id === w.id) c.title = v; });
        renderCurrent();
      } catch (err) { toast(err.message, "bad"); }
    }
    loadWorks();
  };
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") finish(true); if (e.key === "Escape") finish(false); });
  inp.addEventListener("blur", () => finish(true));
}

/* ---------------------------------------------------------------- İşler */
async function refreshJobs(first = false) {
  if (!ACCOUNT.user) return;
  let r;
  try { r = await api("/api/jobs"); } catch (e) { return; }
  const prev = new Map(ACCOUNT.jobs.map((j) => [j.id, j.status]));
  ACCOUNT.jobs = r.jobs;
  ACCOUNT.workers = r.workers;
  r.jobs.forEach((j) => {
    if (first) { if (j.status !== "queued" && j.status !== "running") ACCOUNT.seenDone.add(j.id); return; }
    const was = prev.get(j.id);
    if ((j.status === "done" || j.status === "error") && was && was !== j.status && !ACCOUNT.seenDone.has(j.id)) {
      ACCOUNT.seenDone.add(j.id);
      if (j.status === "done") toast(t("jobDone", { t: j.title }), "good", { label: t("open"), fn: () => openJob(j) });
      else toast(t("jobFailed", { t: j.title }), "bad");
    }
  });
  const active = r.jobs.filter((j) => j.status === "queued" || j.status === "running").length;
  const badge = $("job-badge");
  if (badge) { badge.textContent = active; badge.classList.toggle("d-none", !active); }
  renderJobs();
  schedulePoll(active > 0 || $("jobs-pane").classList.contains("show"));
}
function schedulePoll(on) {
  clearTimeout(ACCOUNT.pollTimer);
  if (on && ACCOUNT.user) ACCOUNT.pollTimer = setTimeout(() => refreshJobs(), $("jobs-pane").classList.contains("show") ? 2000 : 5000);
}
function stopPolling() { clearTimeout(ACCOUNT.pollTimer); }

function renderJobs() {
  const host = $("jobs-list");
  if (!host || !ACCOUNT.user) return;
  $("jobs-meta").textContent = t("workersInfo", { n: ACCOUNT.workers });
  if (!ACCOUNT.jobs.length) { host.innerHTML = `<div class="detail">${escapeHtml(t("noJobs"))}</div>`; return; }
  host.innerHTML = ACCOUNT.jobs.map((j) => {
    const pct = (100 * (j.progress || 0)).toFixed(1);
    const active = j.status === "queued" || j.status === "running";
    const stage = j.stage && t("stage_" + j.stage) !== "stage_" + j.stage ? t("stage_" + j.stage) : (j.stage || "");
    return `<div class="work-item job ${j.status}" data-id="${j.id}">
      <div class="work-top"><span class="kind-badge ${KIND_OF_TASK(j.kind)}">${escapeHtml(t("kind_" + KIND_OF_TASK(j.kind)))}</span><span class="work-title">${escapeHtml(j.title)}</span></div>
      <div class="work-meta"><span class="st ${j.status}">${escapeHtml(t("st_" + j.status))}</span> · ${fmtDate(j.created_at)} · ⏱ ${fmtDur(jobElapsed(j))}${stage && active ? ` · ${escapeHtml(stage)}` : ""}</div>
      ${active ? `<div class="progress lab-progress"><div class="progress-bar ${j.status === "queued" ? "" : "progress-bar-striped progress-bar-animated"}" style="width:${j.status === "queued" ? 0 : pct}%">${j.status === "queued" ? "" : pct + "%"}</div></div>` : ""}
      ${j.status === "error" && j.error ? `<div class="job-err">${escapeHtml(j.error.split("\n")[0])}</div>` : ""}
      <div class="work-actions">
        ${j.status === "done" ? `<button type="button" class="btn btn-sm btn-analyze" data-act="open">${escapeHtml(t("open"))}</button>` : ""}
        ${active ? `<button type="button" class="btn btn-sm btn-outline-warning" data-act="cancel">${escapeHtml(t("cancelJob"))}</button>` : `<button type="button" class="btn btn-sm btn-outline-danger" data-act="del">${escapeHtml(t("del"))}</button>`}
      </div></div>`;
  }).join("");
  host.querySelectorAll(".work-item").forEach((el) => {
    const j = ACCOUNT.jobs.find((x) => x.id === el.dataset.id);
    const b = (a) => el.querySelector(`[data-act="${a}"]`);
    if (b("open")) b("open").addEventListener("click", () => openJob(j));
    if (b("cancel")) b("cancel").addEventListener("click", async () => { try { await api2("POST", `/api/jobs/${j.id}/cancel`); refreshJobs(); } catch (err) { toast(err.message, "bad"); } });
    if (b("del")) b("del").addEventListener("click", async () => { try { await api2("DELETE", `/api/jobs/${j.id}`); refreshJobs(); } catch (err) { toast(err.message, "bad"); } });
  });
}

/* ================================================================ başlat */
async function bootAccount() {
  buildAccountUI();
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && ACCOUNT.user) { e.preventDefault(); saveCurrent(false); }
  });
  try {
    const r = await api("/api/auth/me");
    ACCOUNT.user = r.user;
  } catch (e) { ACCOUNT.user = null; }
  renderAuthState();
  if (ACCOUNT.user) refreshJobs(true);
}
document.addEventListener("DOMContentLoaded", () => setTimeout(bootAccount, 0));
