# BSM307 İşaretler ve Sistemler — İnteraktif Ders Kitabı ve Sinyal Stüdyosu

Sakarya Üniversitesi Bilgisayar Mühendisliği **BSM307 İşaretler ve Sistemler** (Dr. Seçkin Arı) dersi için geliştirilen, **L01'den L13'e kadar tüm 13 ders slaytını**, örnek ara sınav ve final sorularını, etkileşimli 2D/3D laboratuvarları ve tam kapsamlı Formül Kağıdını bir arada sunan web tabanlı çalışma platformu.

Akademik notasyon, ders slaytları ve Oppenheim & Willsky standardına uygundur:
- **Ayrık Konvolüsyon:** $y[n] = x[n] * h[n] = \sum_{k=-\infty}^{\infty} x[k]\,h[n-k]$
- **z-Dönüşümü & Sistem:** $X(z) = \sum_{n=-\infty}^{\infty} x[n]\,z^{-n}$, $H(z) = \mathbf{C}(z\mathbf{I}-\mathbf{A})^{-1}\mathbf{B} + \mathbf{D}$
- **Sürekli-Zaman Fourier Serisi (L10–L11):** $x(t) = \sum_{k=-\infty}^{\infty} a_k e^{jk\omega_0 t}$, $a_k = \frac{1}{T_0} \int_{T_0} x(t) e^{-jk\omega_0 t}\,dt$
- **Fourier Dönüşümü (L12) & Örnekleme (L13):** $X(\omega) = \int_{-\infty}^{\infty} x(t) e^{-j\omega t}\,dt$, $X_s(\omega) = \frac{1}{T_s}\sum_{k=-\infty}^{\infty} X_a(\omega - k\omega_s)$

---

## Uygulama Sayfaları (9 Modüler Sayfa)

Sağ üstteki **≡ İçindekiler** (`M`) panelinden tüm sayfalar arasında kesintisiz geçiş yapılabilir.

### Stüdyo & Hızlı Özet
1. **Sinyal & Fourier Stüdyosu (`index.html`):**
   - **Fazör & Faz Farkı:** Sürükle-bırak fazör diyagramı (ortak `Re` ekseni izdüşümü), Euler eşlenik çifti ve çoklu harmonik fazör zinciri (epicycle).
   - **Fourier Serisi (L10):** Analiz paneli ($a_k$ integrali, integrand, RMSE, katsayı tablosu, $2\pi a_k$ spektrumu) ve Sentez harmonik oluşturucu.
   - **FT & Ters FT (L12+):** İleri FT, Ters FT ve $T \to \infty$ periyodik–aperiyodik geçiş köprüsü.
   - **Slayt 10 & 11 Örnekleri + Kendi İşaretini Çöz:** `L10` (Ö1–Ö9) ve `L11` (Ö1–Ö8b) örneklerinin tamamı için dinamik sürgülü KaTeX çözümleri, etkileşimli **3D Karmaşık Spektrum**, **3D Zaman Sarmalı** (bileşen sarmallarıyla) ve `↗ Fazör Lab'da Aç` bağlantısı; ayrıca sinüzoid çarpımı (`cos(2t)*sin(2t)` vb.) ve anlık L11 dönüşümleri (öteleme, ters çevirme, ölçekleme, türev, integral) destekli gömülü sembolik çözücü.
2. **Formül Kağıdı (`pages/formulas.html`):** `L01–L13` tüm temel sınav denklemleri, sayfa içi `#` hızlı geçiş şeridi ve **Yazdır / PDF** desteği.

### Ders Üniteleri (`L01–L13`)
Her ünite 4 standart sekmeden oluşur: **Çalışma Notu** · **2 Etkileşimli Laboratuvar** · **Slayt Örnekleri & Sınav Soruları**.

| Ünite | Sayfa | Kapsam & Etkileşimli Laboratuvarlar |
| :--- | :--- | :--- |
| **Ünite 1 (`L01–L03`)** | `pages/signals-conv.html` | İşaret dönüşümleri, sistem özellikleri (hafıza, nedensellik, kararlılık, doğrusallık, ZD), 3 kanvaslı canlı ayrık konvolüsyon labı; tüm L01–L03 slayt örnekleri + Ara Sınav S1–S3, S11. |
| **Ünite 2 (`L04–L05`)** | `pages/diff-state.html` | 1. ve 2. derece fark denklemi çözücü ($y_d, y_{\text{ö}}, y_z, y_t, h[n]$, kök çakışması), 1. & 2. yöntem durum denklemleri ve Direct Form II kanonik blok diyagramı; tüm L04–L05 örnekleri + Ara Sınav S4–S9, S15. |
| **Ünite 3 (`L06–L09`)** | `pages/z-transform.html` | Sürüklenebilir kutup–sıfır (`×`/`○`) & Yakınsama Bölgesi (YB/ROC) düzlemi, Ters z-Dönüşümü (EKDT polinom bölme & basit kesirler) ve $\mathbf{A,B,C,D} \to H(z)$ labı; tüm L06–L09 örnekleri + Ara Sınav S10–S19 & Final 2015 S1. |
| **Ünite 4 (`L10`)** | `pages/fourier-l10.html` | Periyodik dalga yakınsama ($x_N(t)$, Gibbs, RMSE) ve ideal filtre geçişi ($Y(\omega)=H(\omega)X(\omega)$, yeni $\omega_{0,y}$ yeniden indeksleme); tüm L10 örnekleri (Ö1–Ö9) + Final 2015–2016 S1–S3. |
| **Ünite 5 (`L11`)** | `pages/fourier-props.html` | 7 Fourier serisi özelliği (öteleme, ters çevirme, ölçekleme, çarpma, türev, integral, doğrusallık), üçgen–kare dalga türev köprüsü ($1/k^2$ vs $1/k$); tüm L11 örnekleri (Ö1–Ö8b) + Final kısayolları. |
| **Ünite 6 (`L12`)** | `pages/fourier-transform.html` | 17 standart CTFT çifti, 11 özellik, çift taraflılık (duality) ve **5 aşamalı SSB modülasyon / senkron demodülasyon** ($Y(\omega)=\frac{1}{4}X(\omega)$) simülatörü; tüm L12 örnekleri (Ö1–Ö19) + Final 2015–2016 S3–S6. |
| **Ünite 7 (`L13`)** | `pages/sampling.html` | Bant-sınırlı spektrum kopyalanması ($X_s(\omega)$), Nyquist sınırı ($\omega_s > 2\omega_0$), örtüşme (aliasing), faz terslenmesi, sıfır geçiş iptali ve eşdeğer analog frekanslar; tüm L13 örnekleri (Ö1–Ö5) + Final 2015 S6, Final 2016 S7–S8. |

---

## Öne Çıkan Arayüz Özellikleri
- **9 Tema Koleksiyonu:** *Aydınlık*, *Defter*, *Defter (Koyu)*, *Yakut Koyu*, *Obsidian*, *VS Code Dark+*, *Catppuccin Mocha*, *Nord* ve *Sıcak Grafit*.
- **Yerel & Sıfır Kurulum:** Tüm JS modülleri `window.SinyalLab` üzerinden klasik `<script defer>` ile yüklenir; yerel KaTeX 0.16.11 sayesinde doğrudan `file://` üzerinden CORS hatası olmadan çalışır.
- **Kesin Kesirli/Köklü Matematik:** Ondalık küsüratlar yerine kesirli ve köklü gösterimler ($\frac{1}{2}$, $\frac{\sqrt{2}}{4}$, $\frac{2\pi}{3}$) ve katı KaTeX dizgisi.
- **Klavye Kısayolları:** `1`–`4` sekmeler, `M` sağ içindekiler çekmecesi, `Space` animasyon oynat/duraklat.

---

## Çalıştırma
Kurulum veya derleme adımı gerekmez:
- `index.html` (veya doğrudan herhangi bir ünite `.html` dosyasını) tarayıcıda açabilirsiniz (`file://` uyumlu).
- İsteğe bağlı olarak yerel statik sunucu üzerinden de açabilirsiniz (ör. `python -m http.server 8000`).

## Otomatik Doğrulama
Tüm 18 JS dosyasının sözdizimini, 9 HTML sayfasındaki yerel varlık & DOM ID eşleşmelerini, katı KaTeX (`throwOnError: true`) dizgisini, `CustomSolver` birim testlerini ve `L01–L13` sayısal/analitik matematiksel doğrulamalarını tek komutla çalıştırmak için:

```powershell
node tests/verify.mjs
```

---

## Proje Yapısı
- `index.html` — Ana giriş sayfası (GitHub Pages uyumlu) · 4 sekmeli Sinyal & Fourier Stüdyosu
- `pages/` — Formül Kağıdı (`formulas.html`) ve 7 ders ünitesi (`signals-conv.html`, `diff-state.html`, `z-transform.html`, `fourier-l10.html`, `fourier-props.html`, `fourier-transform.html`, `sampling.html`)
- `css/style.css` — Ders kitabı tasarım sistemi ve 9 tema değişkeni
- `js/` — 18 modüler JS dosyası (`math-engine.js`, `shell.js`, `notes-renderer.js`, `viz3d.js`, `custom-solver.js`, stüdyo ve ünite modülleri)
- `vendor/katex/` — Yerel KaTeX 0.16.11 kütüphanesi ve fontları
- `tests/verify.mjs` — 250+ testlik Node.js otomatik doğrulama paketi

> **Not:** Ders PDF'leri (`*.pdf`, `slaytlar/`, `ders-sorular/`) ve yerel geliştirme notları `.gitignore` ile depo dışında tutulur.
