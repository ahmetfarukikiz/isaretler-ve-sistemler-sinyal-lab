# BSM307 İşaretler ve Sistemler — İnteraktif Ders Kitabı ve Sinyal Stüdyosu

Sakarya Üniversitesi Bilgisayar Mühendisliği **BSM307 İşaretler ve Sistemler** (Dr. Seçkin Arı) dersi için geliştirilen, **L01'den L13'e kadar tüm 13 ders konusunu**, örnek ara sınav & final sorularını, etkileşimli 2D/3D laboratuvarları ve sınav Formül Kağıdını tek yerde toplayan ücretsiz web uygulaması.

> [!TIP]
> **Canlı Uygulamayı Aç (Kurulum Gerekmez):**
> **[https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/)**
>
> Doğrudan hızlı bağlantılar:
> - **[Sinyal & Fourier Stüdyosu (Ana Sayfa)](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/)** — Fazör, 2D/3D Spektrum & Sarmal, Kendi İşaretini Çöz
> - **[L01–L13 Sınav Formül Kağıdı](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/formulas.html)** — Tüm temel formüller tek sayfada (+ Yazdır / PDF)
> - **[Ünite 1'den Başla (L01–L03)](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/signals-conv.html)** — Konuları baştan sona sırayla çalış

---

## Siteye Girince Ne Yapabilirsin? (Hızlı Rehber)

1. **Sağ üstten `≡ İçindekiler` (veya klavyeden `M`) tuşuna bas:** `L01–L13` arasındaki tüm 7 ders ünitesi, **Sinyal & Fourier Stüdyosu** ve **Formül Kağıdı** arasında tek tıkla geçiş yapabilirsin.
2. **Her ders ünitesinde 4 standart sekme bulunur** (klavyeden `1`–`4` ile geçebilirsin):
   - **Sekme 1 — Çalışma Notu:** Konunun ana formülleri, gerçek dünya sezgisi, sınav tuzakları ve özet tabloları.
   - **Sekme 2 & 3 — Etkileşimli Laboratuvarlar:** Sürgüleri oynatarak konvolüsyon, fark/durum denklemleri, sürüklenebilir kutup–sıfır & YB (ROC) düzlemi, Fourier yakınsaması, ideal filtre, SSB modülasyon ve Nyquist örtüşmesini (aliasing) canlı gözlemle.
   - **Sekme 4 — Slayt Örnekleri & Sınav Soruları:** Ders slaytlarındaki tüm örnekler ile ara sınav/final soruları; **İpucu**, **Adım Adım Çözüm** ve **`↗ Grafikte Gör`** (soruyu direkt ilgili grafikte açar) butonlarıyla.
3. **Ana Sayfadaki Sinyal & Fourier Stüdyosu'nu keşfet:**
   - **Fazör Lab (Sekme 1):** Fazör uçlarını fareyle sürükle, Euler eşlenik çiftini ve çoklu harmonik fazör zincirini izle.
   - **Fourier Serisi (Sekme 2 · L10):** Periyodik işaretlerde $a_k$ analiz integralini, $x_N(t)$ sentez yakınsamasını, Gibbs olayını ve $2\pi a_k$ spektrumunu canlı incele.
   - **FT, Ters FT & Konvolüsyon–Çarpma (Sekme 3 · L12):** Analiz integrandı ile $X(\omega)$ spektral yoğunluğunu, kısmi Ters FT sentezini ($\omega_{\max}$ ve $\Delta\omega$ şeridi), $T \to \infty$ köprüsünü (`T·aₖ` vs ham `aₖ`) ve iki işareti canlı çarpıştırıp kaydıran **Konvolüsyon ↔ Çarpma İkilik Laboratuvarı**nı ($x * h \leftrightarrow X \cdot H$ ve $x_1 \cdot x_2 \leftrightarrow \frac{1}{2\pi}X_1 * X_2$, ayrı $X_1/X_2$ spektrumları ve adım adım genlik–faz rehberiyle) deneyimle.
   - **Slayt 10, 11 & 12 Örnekleri (Sekme 4):** Tüm L10 (Ö1–Ö9), L11 (Ö1–Ö8b) ve L12 (Ö1–Ö19) örneklerini **fareyle döndürülebilir 3D Karmaşık Spektrum** (dürtülü ve sürekli CTFT eğrileri) ve **3D Zaman Sarmalı** (ayrı bileşen sarmallarıyla) olarak incele.
   - **Kendi İşaretini Çöz:** `cos(2t)*sin(2t)` veya `3*cos(4t) - sin(6t + pi/3) + 1` gibi kendi ifadeni yaz, adım adım kesirli KaTeX çözümünü al ve tek tıkla L11 özellikleri (öteleme, ters çevirme, ölçekleme, türev, integral) uygula.
4. **Temanı seç:** Sağ üstteki tema menüsünden gözüne en rahat gelen **9 temadan** birini (*Aydınlık*, *Defter*, *Defter Koyu*, *Yakut Koyu*, *Obsidian*, *VS Code Dark+*, *Catppuccin Mocha*, *Nord*, *Sıcak Grafit*) seçebilirsin.

---

## Ders Üniteleri ve Doğrudan Bağlantılar (`L01–L13`)

| Bölüm | Canlı Sayfa | Neler Var? |
| :--- | :--- | :--- |
| **Stüdyo (`LAB`)** | [Sinyal & Fourier Stüdyosu](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/) | Sürükle-bırak Fazör & Epicycle, Fourier Serisi Analiz/Sentez, FT & Ters FT (yoğunluk, kısmi sentez, canlı Konvolüsyon ↔ Çarpma ikiliği), 3D Spektrum & Zaman Sarmalı (L10–L12 tüm örnekler) + Sembolik Özel Çözücü. |
| **Hızlı Özet (`ÖZT`)** | [Formül Kağıdı (L01–L13)](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/formulas.html) | Tüm sınav formülleri, `#` bölüm içi hızlı geçiş ve Yazdır / PDF çıktısı. |
| **Ünite 1 (`L01–03`)** | [İşaretler, Sistemler & Konvolüsyon](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/signals-conv.html) | İşaret dönüşümleri, sistem testleri, 3 kanvaslı canlı ayrık konvolüsyon labı; L01–L03 tüm örnekler + Ara Sınav S1–S3, S11. |
| **Ünite 2 (`L04–05`)** | [Fark & Durum Denklemleri](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/diff-state.html) | 1. ve 2. derece fark denklemi çözücü ($y_d, y_{\text{ö}}, y_z, y_t, h[n]$), 1. & 2. yöntem durum matrisleri ve Direct Form II blok diyagramı; L04–L05 tüm örnekler + Ara Sınav S4–S9, S15. |
| **Ünite 3 (`L06–09`)** | [z-Dönüşümü & Sistem Analizi](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/z-transform.html) | Sürüklenebilir kutup–sıfır (`×`/`○`) & Yakınsama Bölgesi (YB/ROC) düzlemi, Ters z (EKDT bölme & basit kesirler) ve $\mathbf{A,B,C,D}\to H(z)$; L06–L09 tüm örnekler + Ara Sınav S10–S19 & Final 2015 S1. |
| **Ünite 4 (`L10`)** | [Fourier Serisi Ders Notu & Sorular](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/fourier-l10.html) | Periyodik dalga yakınsama ($x_N(t)$, Gibbs, RMSE) ve ideal filtre geçişi ($Y(\omega)=H(\omega)X(\omega)$, yeni $\omega_{0,y}$); L10 Ö1–Ö9 + Final 2015–2016 S1–S3. |
| **Ünite 5 (`L11`)** | [Fourier Serisi Özellikleri](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/fourier-props.html) | 7 Fourier serisi özelliği, öteleme/ölçekleme faz analizi, üçgen–kare türev köprüsü ($1/k^2$ vs $1/k$) ve çarpma konvolüsyonu; L11 Ö1–Ö8b + Final kısayolları. |
| **Ünite 6 (`L12`)** | [Sürekli-Zaman Fourier Dönüşümü](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/fourier-transform.html) | 17 temel CTFT çifti, 11 özellik, çift taraflılık (duality) ve 5 aşamalı SSB modülasyon / senkron demodülasyon simülatörü; L12 Ö1–Ö19 + Final 2015–2016 S3–S6. |
| **Ünite 7 (`L13`)** | [Örnekleme Teoremi & Nyquist](https://ahmetfarukikiz.github.io/isaretler-ve-sistemler-sinyal-lab/pages/sampling.html) | Spektrum kopyalanması $X_s(\omega)$, Nyquist şartı ($\omega_s > 2\omega_0$), örtüşme (aliasing), faz terslenmesi ve sıfır geçiş iptali; L13 Ö1–Ö5 + Final 2015 S6, Final 2016 S7–S8. |

---

## Akademik Notasyon Standardı

Tüm formüller KaTeX ile kesirli/köklü gerçek matematik dizgisinde yazılmıştır ve ders slaytları / Oppenheim & Willsky standardını izler:
- **Ayrık Konvolüsyon:** $y[n] = x[n] * h[n] = \sum_{k=-\infty}^{\infty} x[k]\,h[n-k]$
- **z-Dönüşümü & Sistem:** $X(z) = \sum_{n=-\infty}^{\infty} x[n]\,z^{-n}$, $H(z) = \mathbf{C}(z\mathbf{I}-\mathbf{A})^{-1}\mathbf{B} + \mathbf{D}$
- **Sürekli-Zaman Fourier Serisi (L10–L11):** $x(t) = \sum_{k=-\infty}^{\infty} a_k e^{jk\omega_0 t}$, $a_k = \frac{1}{T_0} \int_{T_0} x(t) e^{-jk\omega_0 t}\,dt$
- **Fourier Dönüşümü (L12) & Örnekleme (L13):** $X(\omega) = \int_{-\infty}^{\infty} x(t) e^{-j\omega t}\,dt$, $X_s(\omega) = \frac{1}{T_s}\sum_{k=-\infty}^{\infty} X_a(\omega - k\omega_s)$

---

## Yerel Bilgisayarda Çalıştırma & Doğrulama

Depoyu bilgisayarına indirdiğinde herhangi bir paket kurulumu veya derleme adımı gerekmez:
- `index.html` (veya `pages/` altındaki herhangi bir `.html`) dosyasını doğrudan tarayıcıda açabilirsin (`file://` uyumlu, yerel KaTeX 0.16.11 dahil).
- İstersen yerel statik sunucuyla da çalıştırabilirsin (ör. `python -m http.server 8000`).

Kod geliştirdikten sonra tüm 18 JS dosyasının sözdizimini, 9 HTML sayfasındaki varlık/bağlantı tutarlılığını, katı KaTeX dizgisini ve `L01–L13` sayısal/analitik birim testlerini tek komutla çalıştırmak için:

```powershell
node tests/verify.mjs
```

---

## Proje Yapısı
- `index.html` — Ana giriş sayfası · 4 sekmeli Sinyal & Fourier Stüdyosu
- `pages/` — Formül Kağıdı (`formulas.html`) ve 7 ders ünitesi (`signals-conv.html`, `diff-state.html`, `z-transform.html`, `fourier-l10.html`, `fourier-props.html`, `fourier-transform.html`, `sampling.html`)
- `css/style.css` — Ders kitabı tasarım sistemi ve 9 tema değişkeni
- `js/` — 18 modüler JS dosyası (`math-engine.js`, `shell.js`, `notes-renderer.js`, `viz3d.js`, `custom-solver.js`, stüdyo ve ünite modülleri)
- `vendor/katex/` — Yerel KaTeX 0.16.11 kütüphanesi ve fontları
- `tests/verify.mjs` — 294 testlik Node.js otomatik doğrulama paketi
- `.nojekyll` — GitHub Pages hızlı statik yayını için

> **Not:** Ders PDF'leri (`*.pdf`, `slaytlar/`, `ders-sorular/`) telif ve depo boyutu nedeniyle `.gitignore` ile hariç tutulur.
