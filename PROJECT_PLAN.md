# BSM307 İşaretler ve Sistemler — İnteraktif Ders Kitabı ve Çalışma Laboratuvarı
## Yeni Proje Planı ve Modüler Yol Haritası (v2.0)

**Ders:** BSM307 İşaretler ve Sistemler (Sakarya Üniversitesi Bilgisayar Mühendisliği — Dr. Seçkin Arı)  
**Vizyon:** Uygulamayı tek bir Fourier analiz aracından çıkarıp, **L01–L13 ders slaytlarının tamamını**, **`ders-sorular/` sınav soru setlerini**, **ders kitabı kalitesinde çalışma notlarını** ve **etkileşimli 2D/3D laboratuvarları** tek çatı altında birleştiren, modüler bir **İnteraktif Çalışma Kitabı** haline getirmek.

> **Temel İlkeler:**
> 1. **Mevcut Çalışan Panel Korunur:** Şu anki 4 sekme (Fazör, Fourier Serisi L10, FT/Ters FT, Slayt 10 Örnekleri), 9 tema (`Aydınlık`, `Defter`, `Defter (Koyu)`, `Yakut`, `Obsidian`, `VS Code`, `Catppuccin`, `Nord`, `Sıcak Grafit`) ve özel 2D/3D Canvas motorumuz (`viz3d.js`) bozulmadan korunur.
> 2. **Önce Onay, Sonra Tasarım:** Her yeni ünite ve görsel düzen değişikliğine başlamadan önce seçenekler kullanıcıya sunulup netleştirilir.
> 3. **Matematiksel Standart:** Tüm formüller katı KaTeX dizgisinde (`throwOnError: true`), sayılar mümkün olduğunca kesirli/köklü, ana denklemler kırmızı defter okuyla işaretli, Dr. Seçkin Arı / Oppenheim notasyonuna %100 uyumlu olur.
> 4. **Temiz Git Akışı:** Her faz/ünite ayrı bir `feat/...` dalında geliştirilir, Türkçe anlaşılır commit mesajlarıyla ilerlenir, görsel onay ve `node tests/verify.mjs` sonrası `main` dalına birleştirilir.

---

## 1. Kaynak Envanteri (Ders Slaytları ve Sınav Soruları)

Klasördeki yerel kaynaklar `.gitignore` ile Git dışı tutulur, ancak geliştirme sırasında birebir referans alınır:

| Klasör | Dosyalar | Kapsam |
| :--- | :--- | :--- |
| `slaytlar/` | `BSM307_L01.pdf` – `BSM307_L13.pdf` | 13 haftalık tüm ders anlatımı ve slayt içi örnekler |
| `ders-sorular/` | `BSM307_AraSınav_ÖrnekSorular(_2, _3).pdf` | 3 set ara sınav çalışma sorusu (`L01–L09`) |
| `ders-sorular/` | `BSM307_OrnekFinalSorulari(_1, _2).pdf` | 2 set final çalışma sorusu (`L06–L13`) |

---

## 2. Her Ünite İçin Standart 4 Sütunlu Ders Kitabı Yapısı

Eklenen her yeni konu/ünite aynı sade, tutarlı ve öğrenme odaklı 4 parçadan oluşur:

1. **Çalışma Notu & Temel Formüller:**
   - Konunun sezgisel mantığı ("Bu kavram neden var?", "Gerçek dünyada/mühendislikte ne anlatır?").
   - Kırmızı defter oklarıyla vurgulanan temel denklemler ve özellik tabloları.
   - Sık yapılan sınav hataları ve hızlı kontrol ipuçları.
2. **Etkileşimli Laboratuvar:**
   - Sürükle-bırak 2D/3D grafikler, canlı parametre sürgüleri, anlık tepki simülasyonları.
3. **Slayt Örnekleri (`BSM307_Lxx.pdf`):**
   - Slaytlardaki çözümlü örneklerin dinamik parametreli KaTeX adım adım çözümleri + senkronize grafikleri.
4. **Çözümlü Sınav Soruları (`ders-sorular/`):**
   - Ara sınav ve final soru havuzundan o üniteye ait sorular; **İpucu / Adım Adım KaTeX Çözüm / Etkileşimli Görsel Doğrulama** ile birlikte.

---

## 3. BSM307 Ders Haritası — 6 Modüler Ünite

| Ünite | Slaytlar | Konular | Öne Çıkan Etkileşimli Görselleştirmeler |
| :--- | :--- | :--- | :--- |
| **Ünite 1** | `L01–L03` | Temel İşaretler, Sistem Özellikleri, Konvolüsyon | $x(at+b)$ dönüşüm animasyonu, Çift/Tek ayrışımı, "Ters çevir–Kaydır–Çarp–Topla" canlı konvolüsyon bandı |
| **Ünite 2** | `L04–L05` | Fark Denklemleri & Durum Denklemleri | Homojen + özel çözüm adımları, başlangıç koşulu tepkisi, durum uzayı ($A, B, C, D$) yörünge & blok şema |
| **Ünite 3** | `L06–L09` | **z-Dönüşümü & z-Domeninde Sistem Analizi** | Sürükle-bırak Kutup–Sıfır ($z$-düzlemi), canlı ROC halkaları, **3D $|H(z)|$ yüzeyi & birim çember kesiti = $|H(e^{j\omega})|$**, Ters Z kısmi kesir çözücü, Direkt Form I/II blok diyagramı |
| **Ünite 4** | `L10–L11` | **Fourier Serisi & Özellikleri** *(L10 Mevcut!)* | Mevcut Fazör + Analiz/Sentez + 9 Slayt Örneği + Özel Motor; üzerine Çalışma Notu + `L11` özellikleri (öteleme, türev, konvolüsyon) + Final Soruları |
| **Ünite 5** | `L12` | **Sürekli-Zaman Fourier Dönüşümü (FT & Ters FT)** | Mevcut FT/Ters FT/$T\to\infty$ köprüsü + Çalışma Notu + `L12` slayt örnekleri + LTI frekans cevabı $H(\omega)$ + Final Soruları |
| **Ünite 6** | `L13` | **Örnekleme Teoremi & Nyquist Kriteri** | Canlı $f_s$ sürgüsü ile spektrum kopyaları, **Aliasing (örtüşme)** ve hayalet sinüs oluşumu, ideal alçak geçiren yeniden oluşturma |

---

## 4. Hedef Dosya ve Modül Mimarisi

```text
sas-signal-graph-motoru/
├── index.html                  # Ana kabuk + Ünite navigasyonu + mevcut paneller
├── css/
│   └── style.css               # 9 tema + ders kitabı çalışma notu & soru kartı stilleri
├── js/
│   ├── app.js                  # Ünite yöneticisi, sekme yönetimi, tema seçici, kısayollar
│   ├── math-engine.js          # Ortak karmaşık sayı, KaTeX, kesirli formatlayıcı, 2D çizim
│   ├── viz3d.js                # Ortak 3D Canvas projeksiyon, sarmal, 3D |H(z)| yüzey motoru
│   ├── notes-renderer.js       # (Yeni) Çalışma notu, özellik tablosu ve sınav soru kartı yardımcısı
│   ├── custom-solver.js        # Sinüzoidal Fourier sembolik çözücü
│   ├── phasor-lab.js           # Ünite 4: Fazör Lab
│   ├── fourier-series-lab.js   # Ünite 4: Fourier Serisi (L10) + L11 Özellikleri
│   ├── fourier-transform-lab.js# Ünite 5: FT & Ters FT (L12)
│   ├── examples-lab.js         # Ünite 4: Slayt 10 Örnekleri + Özel Motor
│   ├── z-transform-lab.js      # (Yeni) Ünite 3: z-Dönüşümü, Kutup-Sıfır, ROC, 3D |H(z)|, Ters Z
│   ├── sampling-lab.js         # (Yeni) Ünite 6: Örnekleme, Nyquist & Aliasing (L13)
│   ├── signals-conv-lab.js     # (Yeni) Ünite 1: İşaret Dönüşümleri, Sistem Özellikleri, Konvolüsyon
│   └── diff-state-lab.js       # (Yeni) Ünite 2: Fark Denklemleri & Durum Uzayı
├── vendor/katex/               # Yerel KaTeX 0.16.11
└── tests/verify.mjs            # Otomatik doğrulama paketi (her üniteyle genişler)
```

---

## 5. Adım Adım Uygulama Fazları (Öncelik Sırasıyla)

### Faz A — Ders Kitabı Navigasyon ve Çalışma Notu Altyapısı (`feat/unit-architecture`)
- Mevcut 4 sekmeyi bozmadan üst seviyeye **Ünite geçiş sistemi** eklenmesi (kullanıcı seçimine göre `Ünite ▾` menüsü veya sol açılıp kapanan `İçindekiler Çekmecesi`).
- Ortak **Çalışma Notu** bileşenleri (temel denklem kartları, "Gerçek Dünyada Ne Anlatır?" blokları, özellik tabloları) ve **Etkileşimli Soru Kartı** şablonu (`Soru → İpucu → Adım Adım KaTeX Çözüm → Canlı Grafik`).
- Mevcut `L10` Fourier Serisi bölümüne ilk **Çalışma Notu** sekmesinin eklenmesi.

### Faz B — Ünite 3: z-Dönüşümü & z-Domeninde Sistem Analizi (`feat/unit-z-transform`, `L06–L09`)
- **Sekme 1 — Çalışma Notu (`L06–L09`):** $z$-dönüşümünün mantığı, ROC kuralları, temel dönüşüm çiftleri, özellik tablosu, kararlılık–nedensellik özeti.
- **Sekme 2 — Kutup–Sıfır, ROC & 3D $|H(z)|$ Laboratuvarı:**
  - $z$-düzleminde birim çember üzerinde sürükle-bırak kutup (`×`) ve sıfır (`○`).
  - Sağ yanlı / sol yanlı / iki yanlı ROC seçimi, canlı BIBO kararlılık & DTFT kontrolü, canlı $h[n]$ grafiği.
  - `viz3d.js` üzerine **3D $|H(z)|$ yüzeyi** + $|z|=1$ birim çember kesitinden doğan $|H(e^{j\omega})|$ frekans cevabı!
- **Sekme 3 — Ters z-Dönüşümü & Blok Diyagram (`L08–L09`):**
  - Rasyonel $H(z) = B(z)/A(z)$ için adım adım KaTeX kısmi kesir çözücü.
  - Fark denkleminden Direkt Form I / Direkt Form II etkileşimli blok diyagram çizimi.
- **Sekme 4 — `L06–L09` Slayt Örnekleri & Sınav Soruları (`ders-sorular/`):** Slayt örnekleri + Ara Sınav / Final Z-dönüşümü sorularının etkileşimli çözümleri.

### Faz C — Ünite 4 Genişlemesi: Fourier Serisi Özellikleri (`feat/unit-fourier-l11`, `L11`)
- `BSM307_L11.pdf` çalışma notu ve etkileşimli özellik laboratuvarı (Zamanda Öteleme, Ters Çevirme, Ölçekleme, Türev, İntegral, Parseval — öncesi/sonrası yan yana zaman ve spektrum).
- `L11` slayt örnekleri + Final soru setlerindeki Fourier Serisi sorularının etkileşimli çözümleri.

### Faz D — Ünite 5 & 6: Fourier Dönüşümü (`L12`) ve Örnekleme/Nyquist (`L13`) (`feat/unit-ft-sampling`)
- `L12` çalışma notu, slayt örnekleri, LTI sistem frekans cevabı $H(\omega)$ ve Final FT soruları.
- `L13` çalışma notu, canlı **Örnekleme & Aliasing** laboratuvarı ($f_s$ sürgüsüyle spektrum kopyalarının örtüşmesi ve hayalet sinüs animasyonu) + Final örnekleme soruları.

### Faz E — Ünite 1: Temel İşaretler, Sistem Özellikleri & Konvolüsyon (`feat/unit-signals-conv`, `L01–L03`)
- `L01–L03` çalışma notu (işaret sınıfları, sistem özellikleri kontrol listesi, konvolüsyon sezgisi).
- Etkileşimli $x(at+b)$ dönüşüm ve Çift/Tek ayrışım aracı.
- **Canlı Konvolüsyon Laboratuvarı** (hem ayrık $x[n]*h[n]$ hem sürekli $x(t)*h(t)$ için adım adım kaydırma ve çarpım alanı).
- `L01–L03` slayt örnekleri + Ara Sınav 1–3 sorularının etkileşimli çözümleri.

### Faz F — Ünite 2: Fark Denklemleri & Durum Denklemleri (`feat/unit-diff-state`, `L04–L05`)
- `L04–L05` çalışma notu, homojen + özel çözüm adım adım KaTeX çözücü ve başlangıç koşulu grafiği.
- Durum uzayı ($A, B, C, D$) matrislerinden etkileşimli durum yörüngesi ve çıkış simülasyonu.
- `L04–L05` slayt örnekleri + Ara Sınav sorularının etkileşimli çözümleri.

### Faz G — İsteğe Bağlı Ek Araçlar (Konular Tamamlandıktan Sonra)
- Mevcut `viz3d.js` üzerine hafif hover tooltip + PNG indirme.
- MathLive görsel formül girişi, Web Audio harmonik dinleme, yazdırılabilir PDF çalışma kağıdı çıktısı.

---

## 6. Kalite ve Test Politikası
- Her yeni ünite için `tests/verify.mjs` içine sözdizimi, DOM ID, katı KaTeX (`throwOnError: true`) ve matematiksel doğruluk testleri eklenir.
- Tüm ders PDF'leri (`slaytlar/`, `ders-sorular/`, `*.pdf`) `.gitignore` ile depo dışında tutulur.
