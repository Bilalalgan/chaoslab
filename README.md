# ChaosLab – Kaotik Sistem Analiz Laboratuvarı

N boyutlu (1–10) sürekli zamanlı (ODE) ve ayrık zamanlı (harita) doğrusal olmayan sistemlerin sembolik ve sayısal analizi için web uygulaması.

**Analizler:** faz portreleri, zaman serileri ve kelebek etkisi, denge/sabit noktalar ve Jacobian, Lyapunov spektrumu, Kaplan–Yorke boyutu, çatallaşma / yörünge diyagramı, Poincaré kesiti, çekim havzası, güç spektrumu, fraktal boyut (D₂, D₀), sistem karşılaştırma.
**Veriden tanımlama:** Excel (.xlsx) / CSV zaman serisi yükle → SINDy ile denklemleri çıkar (ODE veya harita), model–veri karşılaştırması, veriden Lyapunov (Rosenstein), 0–1 testi, D₂, hazır sistemlerle eşleştirme ve parametre kestirimi. Tek sütunda gecikme gömmesi + jerk modeli.
**Arayüz:** karanlık/aydınlık tema, Türkçe/İngilizce. Tüm kütüphaneler yerel (`static/vendor`), harici bağlantı yok.
**Hesaplar:** kayıt / giriş / çıkış, profil, parola değiştirme. Parolalar PBKDF2-SHA256 (390k iterasyon, tuzlu) ile saklanır; oturum sunucu tarafında, HttpOnly + SameSite=Lax çerez (30 gün, kayan). Başarısız girişte 15 dk / 10 deneme sınırı.
**Çalışmalarım:** sistem, parametreler, tüm form ayarları, analiz sonuçları (analiz, çatallaşma, Poincaré, havza, karşılaştırma, zaman penceresi) ve yüklenen veri dosyası kaydedilir; aç / yeniden adlandır / sil. Ctrl+S = kaydet.
**Arka plan işleri:** "Arka planda çalıştır" açıkken analizler sunucuda ayrı süreçte koşar; ilerleme yüzdesi + süre görünür, tarayıcı kapatılabilir. Sonuç otomatik olarak ilgili çalışmaya eklenir, İşler panelinden açılır. Sunucu kapanırsa yarım işler sonraki başlatmada baştan çalışır.
**Sekme bazlı aralık / devam:** Faz portresi, Zaman serileri, Kelebek etkisi (x₀ ve x₀+δ₀ birlikte), Güç spektrumu ve Fraktal boyut sekmelerinde kendi [t₀, t₁] / [n₀, n₁] penceresi (◀ ▶ kaydırma, "Ana analiz" ile dönüş); Lyapunov spektrumu kaldığı yerden yeni T / N'ye uzatılır (QR durumu saklı); Poincaré kesiti +ΔT ile sürdürülür (noktalar eklenir). Ana analiz yeniden çalışmaz; uzun hesaplar giriş yapılmışsa otomatik arka plan işi olur.
**Dışa / içe aktarma:** Çalışmalarım → "İndir" tek `.chaoslab` dosyası (gzip JSON: durum + sonuçlar + yüklenen veri); "İçe aktar" dosyayı doğrulayıp (biçim, sürüm, tür, alanlar, boyut sınırı) yeni çalışma olarak ekler.
**Zaman aralığı inceleme:** Zaman Serileri sekmesinde [t₀, t₁] (haritada [n₀, n₁]) penceresi; simülasyonun ötesi dâhil. Entegrasyon en yakın kayıtlı durumdan devam eder, uzun pencereler min–max seyreltme ile çizilir; grafikte alan seçip yakınlaştırınca o aralık tam çözünürlükte yeniden hesaplanır (çift tık geri).

**Ek analizler:** 2-parametreli Lyapunov haritası (ODE + harita, haritaya tıklayınca parametreler kenar menüye yazılır); zorlamalı (t-bağımlı) hazır sistemler (Duffing, Van der Pol, Ueda) + stroboskopik Poincaré kesiti (xₖ = t, c = periyot); Gecikmeli / Kesirli sekmesi: DDE (`x_d` = x(t−τ)) ve Caputo kesirli mertebe (Grünwald–Letnikov), λ Rosenstein ile. Veriden Tanımlama → "Gömme & RQA": AMI ile τ, FNN ile m, Rosenstein λ, recurrence plot + RQA (RR, DET, L, LAM, TT…), permütasyon entropisi (mertebe 3–7 + kayan pencere). ODE/harita zaman serisi "Veri laboratuvarına gönder" ile bu analizlere aktarılır.
**Rapor / dışa aktarma:** üst çubukta "📄 Rapor": PDF (yazdır → PDF), LaTeX (.zip: rapor.tex + figs/), HTML. Her grafiğin araç çubuğunda SVG, PNG 4× ve CSV indirme.
**Paylaşım / karşılaştırma:** Çalışmalarım → "🔗 Paylaş" salt okunur bağlantı (`/?share=…`, giriş gerekmez, kaldırılabilir); "⇆ Karşılaştır" ile 2–4 çalışma yan yana (denklemler, λ, D_KY, D₂, faz portreleri, λ₁ yakınsaması).

## Yerel çalıştırma (Windows)

```
baslat.bat
```

veya

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --port 8000
```

Tarayıcı: http://127.0.0.1:8000

## Veri ve ayarlar

- Tüm kalıcı veri `data/` klasöründe: `chaoslab.db` (SQLite: kullanıcılar, oturumlar, çalışma/iş kayıtları), `works/*.json.gz` (çalışma içerikleri), `jobs/*.json.gz` (iş girdisi / sonucu). Yedek = bu klasörü kopyala.
- Ortam değişkenleri: `CHAOSLAB_DATA` (veri klasörü), `CHAOSLAB_WORKERS` (eşzamanlı iş, varsayılan çekirdek/2), `CHAOSLAB_MAX_JOBS_PER_USER` (varsayılan 6).
- E-posta doğrulama / parola sıfırlama e-postası yok (yerel kullanım). Parola unutulursa: `data/chaoslab.db` içindeki kullanıcı silinip yeniden kayıt olunur.

## Render

`render.yaml` hazır: Render → New → Blueprint → bu repo. Başlatma komutu `uvicorn main:app --host 0.0.0.0 --port $PORT`.
Not: ücretsiz planda disk kalıcı değil; hesaplar/çalışmalar için kalıcı disk ekleyip `CHAOSLAB_DATA` ile oraya yönlendir.

## Yapı

- `main.py` – FastAPI uçları (analiz, hesap, çalışmalar, işler)
- `tasks.py` – istek modelleri + görev kayıt defteri (doğrudan uç ve arka plan işi aynı kodu çalıştırır)
- `db.py` – SQLAlchemy modelleri, gzip JSON dosyaları
- `auth.py` – parola özeti, oturum, deneme sınırı
- `jobs.py`, `jobs_worker.py` – iş kuyruğu ve alt süreç
- `progress.py` – motorlardan ilerleme bildirimi
- `chaos_engine.py` – sürekli sistemler (SymPy + SciPy)
- `map_engine.py` – ayrık haritalar
- `analysis_tools.py` – spektrum, fraktal boyut, havza kümeleme
- `extra_engine.py` – Lyapunov haritası, gömme + RQA + PE, DDE / kesirli çözücü, stroboskopik kesit
- `data_engine.py` – Excel/CSV okuma, SINDy sistem tanımlama, veriden kaos göstergeleri
- `static/` – arayüz (`app.js`, `data_lab.js`, `account.js`, `i18n.js`, `style.css`, `vendor/`)
