# BSM307 Sinyal Lab — Proje Planı ve Yol Haritası

**Ders:** BSM307 İşaretler ve Sistemler (Sakarya Üniversitesi Bilgisayar Mühendisliği — Dr. Seçkin Arı)  
**Referans Notasyon:** Oppenheim & Willsky sürekli-zaman radyan frekans standardı  
**Hedef:** Fazör gösterimi, Fourier serisi, Fourier dönüşümü ve ders slaytı örneklerini yüksek okunurlukla (KaTeX + etkileşimli 2D/3D grafikler + ses sentezi) incelemeye yarayan modüler web laboratuvarı.

---

## 1. Mevcut Durum Envanteri (v1.0 — Tamamlananlar)

Proje şu an kurulum gerektirmeyen (tarayıcıda `index.html` açılarak doğrudan `file://` üzerinden de çalışabilen) modüler HTML/CSS/Vanilla JS yapısındadır. Tüm JS modülleri `window.SinyalLab` ad alanı altında classic `<script defer>` ile yüklenir (yerel `file://` CORS engeli oluşmaz).

### Dosya Haritası
| Dosya | Boyut / Satır | Sorumluluk |
| :--- | ---: | :--- |
| `index.html` | 708 satır | 4 sekmeli ana iskelet, KaTeX + Google Fonts (`Inter`, `JetBrains Mono`), statik `data-tex` formülleri, 3D sarmal hız/zaman kontrolleri |
| `css/style.css` | 780 satır | Sadeleştirilmiş ders kitabı teması (Koyu & Açık tema), 2 sütunlu yerleşim, `.eq-block` sol çizgili denklem blokları, numaralı `.solution-steps` |
| `js/math-engine.js` | 574 satır | Karmaşık sayı aritmetiği, sayısal Fourier serisi, HiDPI canvas yardımcısı, kesirli/köklü formatlayıcılar (`fmtFrac`, `texFrac`, `texComplexFrac`), KaTeX render yardımcıları |
| `js/phasor-lab.js` | 1140 satır | **Sekme 1:** Tek/Çift Fazör & Faz Farkı (`Re` eksenine tutarlı izdüşüm, sürükle-bırak fazör ucu), Euler Eşlenik Çifti, Çoklu Harmonik Fazör Zinciri / Episikl (Örnek 1–9 + özel ifade) |
| `js/fourier-series-lab.js` | 477 satır | **Sekme 2:** Slayt 10 Analiz ($a_k$ integrali, integrand grafiği, RMSE, katsayı tablosu, $2\pi a_k$ spektrumu) ve Sentez harmonik oluşturucu |
| `js/fourier-transform-lab.js` | 339 satır | **Sekme 3:** İleri FT, Ters FT ve Periyodik → Periyodik Olmayan ($T \to \infty$) geçiş köprüsü (`L12+`) |
| `js/examples-lab.js` | 1200 satır | **Sekme 4:** `BSM307_L10.pdf` içindeki **9 örneğin tamamı** + 10. kart (`Kendi İşaretini Çöz`), dinamik parametreli KaTeX adım adım çözümler, 2D zaman/spektrum, tüm örneklerde `Fazör Lab'da Aç` köprüsü |
| `js/viz3d.js` | 481 satır | 2D Canvas tabanlı 3D projeksiyon motoru: **3D Karmaşık Spektrum** $(\omega, \text{Re}, \text{Im})$ ve **3D Zaman Sarmalı** $(t, \text{Re}, \text{Im})$, açılıp kapanabilen Re arka duvar & Im taban izdüşümleri |
| `js/custom-solver.js` | 438 satır | Gömülü sembolik sinüzoidal Fourier serisi çözücü (DC, `cos`, `sin`, `cos^2`, `sin^2`, kesirler, `pi`, derece `°`/`deg` desteği) ve KaTeX ders kitabı adımları |
| `js/app.js` | 85 satır | Sekme yönetimi, tema kalıcılığı, pencere boyutu yenileme, klavye kısayolları ve başlangıçta `renderStaticMath()` |
| `vendor/katex/` | KaTeX 0.16.11 | `katex.min.js`, `katex.min.css` ve `fonts/` (hızlı açılış ve ağ kesintisine dayanıklılık için yerel kopya) |

### Akademik Notasyon Standardı (BSM307)
- Sentez: $x(t) = \sum_{k=-\infty}^{\infty} a_k e^{jk\omega_0 t}$
- Analiz: $a_k = \frac{1}{T_0} \int_{T_0} x(t) e^{-jk\omega_0 t} \, dt$
- Periyodik işaretin FT spektrumu: $X(\omega) = \sum_{k=-\infty}^{\infty} 2\pi a_k \, \delta(\omega - k\omega_0)$
- Fazör gösterimi: Hem $\cos$ hem $\sin$ (`cos - 90°`) fazörleri ortak **Re** eksenine izdüşürülür; `Im{z₁}` isteğe bağlı ve varsayılan olarak kapalıdır.
- Sayısal çıktı tercihi: Ondalık küsürat yerine mümkün olduğunca **tam kesirli / köklü** gösterim ($\frac{1}{2}, -\frac{\sqrt{2}}{4}, \frac{2\pi}{3}$).

---

## 2. Yeni Repository ve Git İş Akışı (Faz 0)

Projenin ders PDF'lerinin bulunduğu klasörden ayrılıp bağımsız bir Git deposuna taşınması planlanmıştır.

### Önerilen Dizin Yapısı
```text
bsm307-sinyal-lab/
├── .gitignore
├── README.md
├── PROJECT_PLAN.md
├── HANDOFF_PROMPT.md
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── math-engine.js
│   ├── phasor-lab.js
│   ├── fourier-series-lab.js
│   ├── fourier-transform-lab.js
│   ├── examples-lab.js
│   ├── custom-solver.js
│   └── viz3d.js
├── vendor/
│   └── katex/
└── tests/                  # (Yeni) Node tabanlı otomatik doğrulama scriptleri
    └── verify.mjs
```

### Git Stratejisi
- `main`: Her zaman çalışan, testten geçmiş kararlı sürüm.
- `v1.0.0` etiketi: Mevcut çalışan hal ilk commit olarak etiketlenir (`git commit -m "chore: import v1.0 baseline (KaTeX + Slide 10 examples + 3D canvas)"`).
- Her yeni özellik ayrı bir `feat/...` dalında geliştirilir, görsel onay alındıktan sonra `main` dalına birleştirilir:
  - `feat/tests-and-dev-setup`
  - `feat/webgl-3d-plotly` (veya `threejs`)
  - `feat/web-audio-synth`
  - `feat/mathlive-input`
  - `feat/slide-11-properties`
  - `feat/export-and-ai-assistant`
- **Ders PDF'leri:** İhtiyaç olursa `slides/` klasörüne kopyalanabilir; `.gitignore` içine `*.pdf` eklenerek Git deposu hafif tutulur (orijinal klasör: `C:\Users\ahmet\Desktop\SakaryaUniversityCeng\3-sinif\5-yariyil\isaretler-ve-sistemler\slaytlar-sabis\`).

---

## 3. Planlanan Yeni Özellikler (İnternet Destekli Yol Haritası)

> **Önemli Kural:** Herhangi bir görsel/tasarım veya yeni özellik değişikliğine başlanmadan önce kullanıcıya seçenekler ve taslak sunulup onay alınır.

### Faz 1 — Otomatik Doğrulama & Geliştirici Altyapısı
- `tests/verify.js`: Tüm JS dosyaları için sözdizimi (`node --check`), HTML ID tutarlılığı, katı KaTeX (`throwOnError: true`) testi ve `CustomSolver` doğruluk testlerini tek komutla çalıştıran test paketi.
- İsteğe bağlı yerel önizleme sunucusu (`npx serve` veya `python -m http.server`) ile CDN kütüphanelerini sorunsuz test etme (aynı zamanda `file://` uyumluluğunu mümkün mertebe koruma).

### Faz 2 — Gerçek WebGL 3D Grafikler (Plotly.js veya Three.js)
- Mevcut `viz3d.js` yerine (veya alternatif mod olarak) GPU hızlandırmalı 3D grafik motoru.
- **Hedef yetenekler:**
  - İmleç dürtü (impulse) veya sarmal üzerine geldiğinde canlı tooltip ($k$, $\omega$, $a_k$, $2\pi a_k$, genlik ve faz).
  - Akıcı kamera döndürme/yakınlaştırma, önceden tanımlı kamera açıları (İzometrik, Re Düzlemi, Im Düzlemi, Fazör Uçtan Bakış).
  - Re arka duvar ve Im taban izdüşümlerinin temiz açılıp kapanması.
  - 3D Zaman Sarmalı animasyonu (hız kontrolü + zaman sürgüsü).
  - Tek tıkla yüksek çözünürlüklü PNG dışa aktarma.
- **Başlamadan önce karar verilecek:** Plotly.js (bilimsel grafik/eksen/tooltip hazır) vs. Three.js (özel animasyon/sarmal performansı daha esnek).

### Faz 3 — Web Audio API: Harmonikleri Ses Olarak Dinleme
- Harici kütüphane gerektirmeden tarayıcının yerleşik `AudioContext` + `PeriodicWave` / osilatör yapısıyla:
  - Fourier Serisi (Sekme 2) ve Slayt 10 Örnekleri (Sekme 4) için **Sesle Dinle (Oynat / Durdur)** düğmesi.
  - Temel frekans seçici (ör. 220 Hz / 440 Hz duyulabilir skala) ve ses seviyesi kontrolü (güvenli limiter / yumuşak fade-in-out ile kulak koruması).
  - Harmonik sayısı $N$ artırıldıkça kare dalga / darbe / özel işaretin tınısının canlı değişimini duyma; tekil harmonikleri susturma/açma (mute/solo) ve faz farkının duyuma etkisini test etme.

### Faz 4 — MathLive Görsel Matematik Editörü (`Kendi İşaretini Çöz`)
- `examples-lab.js` içindeki 10. kartta düz metin kutusu yerine (veya yanında senkronize) CDN üzerinden **MathLive** (`<math-field>`) editörü.
- Kesir, üs ($\cos^2$, $\sin^2$), $\pi$, derece ve parantezleri görsel klavyeyle yazma.
- MathLive'ın LaTeX çıktısını mevcut `CustomSolver.solveExpression()` motoruna çeviren güvenilir LaTeX → ifade dönüştürücü köprüsü.

### Faz 5 — Slayt 11 Modülü: Fourier Serisi Özellikleri
- Kaynak: `BSM307_L11.pdf` (ders bu konuya geçtiğinde etkinleştirilecek).
- Kapsam:
  - Doğrusallık, Zamanda Öteleme ($e^{-jk\omega_0 t_0}$), Zamanda Ters Çevirme ($a_{-k}$), Zaman Ölçekleme, Çarpma (Frekans Konvolüsyonu), Türev ($jk\omega_0 a_k$), İntegral ($\frac{a_k}{jk\omega_0}$), Eşlenik Simetri.
  - Özellik öncesi ve sonrası zaman + spektrum karşılaştırmalı etkileşimli grafikler ve slayt örneklerinin KaTeX çözümleri.

### Faz 6 — Dışa Aktarma & Opsiyonel Gemini API Çalışma Asistanı
- **Not / PDF Dışa Aktarma:** Seçili örneğin grafikleri + KaTeX çözüm adımlarını temiz yazdırılabilir çalışma kağıdı (`@media print` / PDF) veya PNG olarak kaydetme.
- **Opsiyonel AI Asistanı (BYOK — Bring Your Own Key):** Kullanıcının yalnızca isterse tarayıcı `localStorage` içine kendi Gemini API anahtarını girip, sembolik motorun kapsamadığı parçalı/integral sorularını adım adım çözdürebileceği isteğe bağlı yardımcı panel (ana uygulama API anahtarı olmadan %100 çalışmaya devam eder).

### Faz 7 — Gelecek Slaytlar (L12–L13 Genişlemesi)
- `BSM307_L12.pdf` ve `BSM307_L13.pdf` işlendiğinde Sekme 3 (FT & Ters FT) içine slayt örnekleri, FT özellikleri, LTI sistem frekans cevabı $H(\omega)$ ve filtreleme modüllerinin eklenmesi.

---

## 4. Kalite ve Tasarım İlkeleri
1. **Önce Onay, Sonra Tasarım Değişikliği:** Yeni UI bileşenleri veya stil değişiklikleri uygulanmadan önce kullanıcıya kısa seçenekler sunulup netleştirilir.
2. **Temiz Ders Kitabı Estetiği:** Aşırı rozet, iç içe çerçeve ve gürültülü renk vurgularından kaçınılır; boşluk (whitespace) ve tipografi hiyerarşisi önceliklidir.
3. **Matematiksel Tutarlılık:** BSM307 ders notasyonu (özellikle $2\pi a_k$ dürtü ağırlıkları ve ortak `Re` fazör izdüşümü) tüm sekmelerde korunur.
4. **Sıfır Sessiz Hata:** Her PR/commit öncesi `node --check`, DOM ID kontrolü ve katı KaTeX doğrulaması çalıştırılır.
