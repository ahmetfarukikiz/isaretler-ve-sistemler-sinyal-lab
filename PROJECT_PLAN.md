# BSM307 İşaretler ve Sistemler — İnteraktif Ders Kitabı ve Çalışma Laboratuvarı
## Modüler Proje Planı ve Yol Haritası (v2.1)

**Ders:** BSM307 İşaretler ve Sistemler (Sakarya Üniversitesi Bilgisayar Mühendisliği — Dr. Seçkin Arı)  
**Mimari Karar:** Mevcut 4 sekmeli **Sinyal & Fourier Analiz Stüdyosu** bağımsız bir modül olarak %100 korunur. Sol taraftan açılıp kapanan **İçindekiler Çekmecesi** üzerinden hem bu stüdyoya hem de `BSM307_L01–L13` ders ünitelerine (Çalışma Notu + Laboratuvar + Slayt Örnekleri + Sınav Soruları) tek tıkla geçilir.

> **Temel İlkeler:**
> 1. **Mevcut Stüdyo Bağımsız Kalır:** Şu anki 4 sekme (`Fazör & Faz Farkı`, `Fourier Serisi L10`, `FT & Ters FT`, `Slayt 10 Örnekleri + Özel Motor`), 9 tema ve `viz3d.js` 3D motoru bozulmadan **"Sinyal & Fourier Stüdyosu"** modülü altında yaşamaya devam eder.
> 2. **Önce Onay, Sonra Tasarım:** Her yeni ünite ve görsel düzen değişikliğine başlamadan önce seçenekler kullanıcıya sunulup netleştirilir.
> 3. **Matematiksel Standart:** Katı KaTeX (`throwOnError: true`), kesirli/köklü sayılar, ana denklemlerde kırmızı defter oku vurgusu, Dr. Seçkin Arı / Oppenheim notasyonu.
> 4. **Temiz Git Akışı:** Her faz ayrı `feat/...` dalında geliştirilir, Türkçe anlaşılır commit mesajları atılır, onay ve `node tests/verify.mjs` sonrası `main` dalına birleştirilir.

---

## 1. Sol Açılıp Kapanabilir İçindekiler Çekmecesi Yapısı

```text
[≡ İçindekiler]  (Soldan açılıp kapanır; kapalıyken mevcut tam genişlikli ekran korunur)
│
├── ETKİLEŞİMLİ STÜDYO
│   └── Sinyal & Fourier Stüdyosu         ← Mevcut 4 sekme (birebir korunur)
│
├── DERS ÜNİTELERİ & SINAV ÇALIŞMA KİTABI
│   ├── Ünite 1 · İşaretler, Sistemler & Konvolüsyon (L01–L03)
│   ├── Ünite 2 · Fark & Durum Denklemleri (L04–L05)
│   ├── Ünite 3 · z-Dönüşümü & Sistem Analizi (L06–L09)
│   ├── Ünite 4 · Fourier Serisi Ders Notu & Sorular (L10)
│   ├── ── İleri Konular (Derse Geçildiğinde) ──
│   ├── Ünite 5 · Fourier Serisi Özellikleri (L11)
│   ├── Ünite 6 · Fourier Dönüşümü (L12)
│   └── Ünite 7 · Örnekleme & Nyquist (L13)
```

---

## 2. Her Ders Ünitesinin Standart 4 Sekmeli Yapısı

Her yeni ders ünitesi aynı temiz 4 sekme şablonunu kullanır:
1. **Çalışma Notu & Temel Formüller:** Konunun mantığı, gerçek dünyada ne anlattığı, kırmızı ok işaretli temel denklemler, özellik tabloları ve sınav ipuçları.
2. **Etkileşimli Laboratuvar:** Sürükle-bırak 2D/3D grafikler ve canlı parametre simülasyonları.
3. **Slayt Örnekleri (`slaytlar/BSM307_Lxx.pdf`):** Ders slaytlarındaki çözümlü örneklerin dinamik parametreli KaTeX + görsel çözümleri.
4. **Sınav Soruları (`ders-sorular/`):** Ara Sınav (1–3) ve Final (1–2) soru havuzundan o üniteye ait soruların ipucu + adım adım KaTeX + görselli çözümleri.

---

## 3. Slayt Sırasına Göre Uygulama Fazları (`L01–L10`, ardından `L11–L13`)

| Faz | Dal | Kapsam |
| :--- | :--- | :--- |
| **Faz A** | `feat/unit-architecture` | **Çekmece & Ders Kitabı Altyapısı:** Çok sayfalı ortak shell (`js/shell.js`), sağdan push açılan kitap/Obsidian stili `İçindekiler` listesi, mevcut 4 sekmenin `Sinyal & Fourier Stüdyosu` olarak bağımsız korunması, ortak `notes-renderer.js` (Çalışma Notu, gerçek hayat kutusu, kırmızı oklu temel formül, etkileşimli Sınav Soru Kartı). |
| **Faz B** | `feat/unit-signals-conv` | **Ünite 1 — Temel İşaretler, Sistem Özellikleri & Konvolüsyon (`L01–L03`):** Çalışma Notu, $x(at+b)$ dönüşüm & Çift/Tek ayrışım aracı, sistem özellikleri laboratuvarı, **Canlı Konvolüsyon animasyonu** (ayrık $x[n]*h[n]$ & sürekli $x(t)*h(t)$), `L01–L03` slayt örnekleri + Ara Sınav soruları. |
| **Faz C** | `feat/unit-diff-state` | **Ünite 2 — Fark Denklemleri & Durum Denklemleri (`L04–L05`):** Çalışma Notu, homojen + özel çözüm adım adım KaTeX çözücü, başlangıç koşulu tepkisi, Durum Uzayı ($A,B,C,D$) simülatörü, `L04–L05` slayt örnekleri + Ara Sınav soruları. |
| **Faz D** | `feat/unit-z-transform` | **Ünite 3 — z-Dönüşümü & z-Domeninde Sistem Analizi (`L06–L09`):** Çalışma Notu, sürükle-bırak Kutup–Sıfır ($z$-düzlemi) + canlı ROC halkaları + BIBO kararlılık + **3D $\|H(z)\|$ yüzeyi ve birim çember kesiti = $\|H(e^{j\omega})\|$**, Ters Z kısmi kesir çözücü, Direkt Form I/II blok diyagramı, `L06–L09` slayt örnekleri + Ara Sınav/Final Z soruları. |
| **Faz E** | `feat/unit-fourier-l10-notes` | **Ünite 4 — Fourier Serisi Ders Notu & Sınav Soruları (`L10`):** `L10` kapsamlı çalışma notu, gerçek dünya bağlantıları (ses/spektrum/filtreleme), Final Fourier soruları ve mevcut Stüdyo'ya hızlı geçiş bağlantıları. |
| **Faz F** *(En Son — Derse Geçilince)* | `feat/unit-l11-l13` | **Ünite 5, 6, 7 (`L11`, `L12`, `L13`):** Fourier Seri Özellikleri (`L11`), Sürekli-Zaman Fourier Dönüşümü (`L12`), Örnekleme Teoremi / Nyquist / Aliasing (`L13`) çalışma notları, etkileşimli laboratuvarlar ve Final soruları. |

---

## 4. Yerel Kaynaklar ve Kalite Politikası
- `slaytlar/` (`BSM307_L01.pdf`–`L13.pdf`) ve `ders-sorular/` (3 Ara Sınav + 2 Final PDF) `.gitignore` ile Git dışında tutulur.
- Her fazda `tests/verify.mjs` genişletilir (`node --check`, DOM ID kontrolü, katı KaTeX ve yeni ünitenin matematiksel doğruluk testleri).
