# Yeni Sohbet İçin Başlangıç (Handoff) Promptu

Aşağıdaki bloğu yeni klasörde açacağın yeni sohbette doğrudan kopyalayıp yapıştırabilirsin:

---

```markdown
Merhaba! Sakarya Üniversitesi Bilgisayar Mühendisliği **BSM307 İşaretler ve Sistemler** (Dr. Seçkin Arı) dersi için geliştirdiğimiz **Sinyal Lab** etkileşimli web uygulamasını yeni klasöre ve Git repository yapısına taşıdım. Projeye kaldığımız yerden adım adım, temiz Git akışıyla devam edeceğiz.

## 1. Çalışma Kurallarım ve Tercihlerim (ÇOK ÖNEMLİ)
- **Tasarımı/görselliği değiştirmeden önce MUTLAKA bana sor ve kesinleştir.** Kendi öngördüğün görsel değişiklikleri sormadan uygulama; seçenek sunup onayımı aldıktan sonra kodla.
- **İnternet erişimi serbest:** Siteyi offline çalışacak diye kısıtlamana gerek yok. CDN kütüphaneleri (Plotly.js, Three.js, MathLive, Google Fonts vb.) veya internet kaynakları rahatça kullanılabilir.
- **Görsel dil tercihim:** Sade, ferah, ders kitabı stili (2 sütunlu yerleşim, gereksiz rozet/ipucu/iç içe çerçeve kalabalığı yok, sol çizgili temiz KaTeX denklem blokları, numaralı ve ince ayırıcılı çözüm adımları, koyu/açık tema).
- **Matematiksel gösterim tercihim:**
  - Tüm formüller **KaTeX** ile gerçek LaTeX dizgisinde olmalı (küçük düz unicode semboller değil).
  - Sayılar mümkün oldukça ondalık küsürat (`0.5`, `0.3536`) yerine **kesirli ve köklü** (`1/2`, `√2/4`, `2π/3`) yazılmalı.
  - Akademik notasyon: Dr. Seçkin Arı / Oppenheim sürekli-zaman standardı:
    - $x(t) = \sum a_k e^{jk\omega_0 t}$, $a_k = \frac{1}{T_0}\int_{T_0} x(t)e^{-jk\omega_0 t}dt$
    - Periyodik işaret FT spektrumu: $X(\omega) = \sum 2\pi a_k \delta(\omega - k\omega_0)$
  - **Fazör izdüşüm tutarlılığı:** Hem `cos` hem `sin` (`cos - 90°`) fazörleri ortak **Re** eksenine izdüşürülür. `Im{z₁}` yalnızca isteğe bağlı bir katmandır (varsayılan kapalı). Sinüsü `Im` eksenine, kosinüsü `Re` eksenine izdüşürmek gibi tutarsız gösterimler yapma.
- **Konu kapsamı:** Şu an Slayt 10'dayız; Slayt 11–13 konularını (ör. Fourier Seri Özellikleri, ileri FT konuları) ben "geçelim" demeden ana akışa karıştırma, planlı/ayrı modül olarak tut.
- **Dil:** Tüm arayüz ve iletişim dili Türkçe olsun.

## 2. Projenin Mevcut Durumu (v1.0)
Klasördeki `PROJECT_PLAN.md` dosyasını ve mevcut kodu inceleyebilirsin. Özetle:
- `index.html`, `css/style.css`, `vendor/katex/` ve `js/` altında 8 modül var (`app.js`, `math-engine.js`, `phasor-lab.js`, `fourier-series-lab.js`, `fourier-transform-lab.js`, `examples-lab.js`, `custom-solver.js`, `viz3d.js`).
- **4 Sekme aktif:**
  1. **Fazör & Faz Farkı:** Tek/Çift Fazör + sürükle-bırak + Euler Eşlenik Çifti + Çoklu Harmonik Fazör Zinciri (Örnek 1–9 ve özel ifade).
  2. **Fourier Serisi (L10):** Analiz ($a_k$ integrali, integrand, RMSE, katsayı tablosu, $2\pi a_k$ spektrumu) ve Sentez oluşturucu.
  3. **FT & Ters FT (L12+):** İleri FT, Ters FT ve $T \to \infty$ köprüsü.
  4. **Slayt 10 Örnekleri:** `BSM307_L10.pdf`'teki 9 örneğin tamamı (dinamik parametreli KaTeX adım adım çözümler) + 10. kart `Kendi İşaretini Çöz` (gömülü sembolik sinüzoidal Fourier serisi çözücü) + 2D/3D grafikler + tüm örneklerde `Fazör Lab'da Aç` butonu.
- Ders PDF'lerinin orijinal konumu (gerekirse referans için):
  `C:\Users\ahmet\Desktop\SakaryaUniversityCeng\3-sinif\5-yariyil\isaretler-ve-sistemler\slaytlar-sabis\` (`BSM307_L01.pdf` – `BSM307_L13.pdf`).

## 3. Geçmişte Yaşanan ve Çözülen Kritik Hatalar (Tekrar Düşmeyelim!)
1. **HiDPI Canvas dikey uzama ve sekme çökmesi:** `setupCanvas` her animasyon karesinde `canvas.getAttribute('height')` okuyup `dpr` ile çarpıyordu → yükseklik katlanarak tarayıcıyı çökertiyordu. Çözüm: ilk CSS yüksekliğini `canvas.dataset.cssHeight` içinde tek seferde sakla ve `canvas.style.height = cssH + 'px'` sabitle.
2. **Fazör Re/Im tutarsızlığı:** İki dalga karşılaştırılırken `sin` dalgası `Im` eksenine yansıyormuş gibi etiketlenmişti; oysa fazör gösteriminde ikisi de `Re` eksenine izdüşürülür (`sin(ωt) = cos(ωt - 90°)`). Bu kuralı koru.
3. **3D Re/Im izdüşüm aç/kapa çalışmaması:** Sadece hem Re hem Im sıfırdan farklıysa çizim yapılıyordu ve 3D Sarmal modunda toggle göz ardı ediliyordu. Her dürtü ve sarmal için Re arka duvar + Im taban izdüşümü toggle'a bağlı çalışmalı.
4. **3D `im` kamera yönü:** `+Im` ekseninin ters (aşağı) bakmaması için `pitch = -PI/2 + 0.02`, `phasor` görünümünde `yaw = +PI/2` kullanıldı.
5. **3D Zaman Sarmalı hızı:** Varsayılan animasyon çok hızlıydı; varsayılan hız `0.25x` + hız sürgüsü + zaman scrub sürgüsü + sıfırlama eklendi.
6. **Kesir formatlayıcı (`fmtFrac`/`texFrac`) öncelik hatası:** `Math.SQRT2 / 4` değeri `√2/4` yerine `6/17` olarak yakınsanmıştı. Çözüm: önce küçük paydalar (`q <= 12`, tol `2e-4`), sonra `√2`/`√3` köklü oranlar (`2e-4`), en son `13 <= q <= 24` (`8e-5`) kontrol edilir.
7. **CustomSolver sözdizimi kenar durumu:** Sonda kalan tek `+` veya `-` katsayı `1` gibi parse ediliyordu; `parseScalar` sıkılaştırıldı.
8. **Windows PowerShell 5.1 notu:** Bu makinede `&&` çalışmaz (`;` kullanılır) ve `npm.ps1` execution policy ile engelli olabilir; Node testlerinde `node` doğrudan çağrılır.

## 4. Planlanan Yeni Özellikler (`PROJECT_PLAN.md` detayında)
1. **Git Repo & Otomatik Doğrulama:** Temiz ilk commit (`v1.0.0`), `.gitignore`, `README.md`, tek komutlu test scripti (`node --check`, DOM ID eşleşme, katı KaTeX doğrulama, CustomSolver unit testleri).
2. **WebGL 3D Grafikler (Plotly.js veya Three.js):** Hover tooltip'li ($k, \omega, a_k, 2\pi a_k$), akıcı ve PNG indirilebilir 3D spektrum & sarmal.
3. **Web Audio API (Harmonikleri Ses Olarak Dinleme):** $N$ arttıkça tını değişimini ve faz farkını kulakla test etme.
4. **MathLive Görsel Matematik Editörü:** `Kendi İşaretini Çöz` için görsel formül girişi.
5. **Slayt 11 (Fourier Seri Özellikleri) Modülü:** Derse geçtiğimizde eklenecek ayrı sekme.
6. **Dışa Aktarma (PDF/PNG çalışma notu) & Opsiyonel BYOK Gemini API Asistanı.**

## 5. İlk Adımımız Ne Olsun?
Önce klasördeki dosyaları ve `PROJECT_PLAN.md`'yi hızlıca incele, sonra benimle birlikte:
1. Git repository kurulumu (`.gitignore`, ilk commit `v1.0.0`, test scripti) yapalım,
2. Yukarıdaki yeni özelliklerden hangisinden başlayacağımızı ve tasarım detaylarını bana sorarak kararlaştıralım.
```
