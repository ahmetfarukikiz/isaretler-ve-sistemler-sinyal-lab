# BSM307 İşaretler ve Sistemler — Sinyal Lab

Sakarya Üniversitesi Bilgisayar Mühendisliği **BSM307 İşaretler ve Sistemler** (Dr. Seçkin Arı) dersi için geliştirilen etkileşimli web tabanlı sinyal ve Fourier analiz laboratuvarı.

Akademik notasyon, Oppenheim & Willsky sürekli-zaman radyan frekans standardına uygundur:
- **Sentez:** $x(t) = \sum_{k=-\infty}^{\infty} a_k e^{jk\omega_0 t}$
- **Analiz:** $a_k = \frac{1}{T_0} \int_{T_0} x(t) e^{-jk\omega_0 t}\,dt$
- **Periyodik İşaret FT Spektrumu:** $X(\omega) = \sum_{k=-\infty}^{\infty} 2\pi a_k\,\delta(\omega - k\omega_0)$

## Mevcut Özellikler (v1.0)
1. **Fazör & Faz Farkı:** Tek/Çift fazör diyagramı (fareyle sürükle-bırak), ortak `Re` ekseni izdüşümü, Euler eşlenik çifti ve çoklu harmonik fazör zinciri (epicycle).
2. **Fourier Serisi (Slayt 10):** Analiz paneli ($a_k$ integrali, integrand grafiği, RMSE, katsayı tablosu, $2\pi a_k$ spektrumu) ve Sentez harmonik oluşturucu.
3. **FT & Ters FT (Slayt 12+ Ön İzleme):** İleri FT, Ters FT ve $T \to \infty$ periyodik-aperiyodik geçiş köprüsü.
4. **Slayt 10 Örnekleri:** `BSM307_L10.pdf` içindeki 9 örneğin tamamı (dinamik parametreli KaTeX adım adım çözümler) + 10. kart **Kendi İşaretini Çöz** sembolik sinüzoidal Fourier serisi çözücü + etkileşimli 2D/3D spektrum ve zaman sarmalı + tüm örneklerde `Fazör Lab'da Aç` köprüsü.

## Çalıştırma
Uygulama kurulum gerektirmez:
- `index.html` dosyasını doğrudan tarayıcıda açabilirsiniz (`file://` uyumlu).
- İsterseniz yerel bir statik sunucu üzerinden de çalıştırabilirsiniz (ör. `python -m http.server 8000`).

## Otomatik Doğrulama
Kod değişikliklerinden sonra tüm JS sözdizimini, DOM ID eşleşmelerini, katı KaTeX dizgisini, kesirli/köklü formatlayıcıyı ve `CustomSolver` birim testlerini tek komutla çalıştırmak için:

```powershell
node tests/verify.mjs
```

## Proje Yapısı
- `index.html` — 4 sekmeli ana arayüz iskeleti
- `css/style.css` — Ders kitabı stili (koyu/açık tema)
- `js/` — Modüler uygulama dosyaları (`window.SinyalLab`)
- `vendor/katex/` — Yerel KaTeX 0.16.11 kütüphanesi
- `tests/verify.mjs` — Node.js otomatik doğrulama paketi
- `PROJECT_PLAN.md` — Detaylı faz planı ve yol haritası

> **Not:** Ders PDF'leri `.gitignore` ile hariç tutulur (`*.pdf`, `slaytlar/`).
