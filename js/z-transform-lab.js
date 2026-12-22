/* ==========================================================================
   Ünite 3 (L06–L09): z-Dönüşümü ve Sistem Analizi — SinyalLab.ZTransformLab
   Covers Dr. Seçkin Arı's BSM307 L06–L09 slides + Midterm S10–S19 & Final 2015 S1
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { texInline, texBlock, fmtNum, fmtFrac, texFrac } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotStems } = SL.Draw;

  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function formatPolyTerm(coef, sym, isFirst) {
    if (Math.abs(coef) < 1e-9) return '';
    const absC = Math.abs(coef);
    const sign = coef < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
    const mag = Math.abs(absC - 1) < 1e-9 && sym ? '' : texFrac(absC, 25, 2) + (sym ? '\\,' : '');
    return `${sign}${mag}${sym}`;
  }

  // Numerical bilateral z-transform evaluator (used by tests/verify.mjs)
  function evalZSeries(xFn, zRe, nMin, nMax) {
    let sum = 0;
    for (let n = nMin; n <= nMax; n++) {
      const xn = xFn(n);
      if (xn !== 0) sum += xn * Math.pow(zRe, -n);
    }
    return sum;
  }

  // Computes H(z) from 2nd-order canonical (A, B, C, D) at scalar z (for verification)
  function evalStateHz({ a1, a2, b0, b1 }, z) {
    const c1 = -b0 * a2;
    const c2 = b1 - b0 * a1;
    const det = z * z + a1 * z + a2;
    return (c1 + c2 * z) / det + b0;
  }

  // ==========================================================================
  // TAB 1: STUDY NOTES (ÇALIŞMA NOTU — L06–L09)
  // ==========================================================================
  function renderNotesHtml() {
    const N = SL.Notes;
    let html = '<div class="notes-doc">';

    html += N.renderSectionToc([
      { id: 'u3-formuller', label: 'Temel Formüller (L06–L09)' },
      { id: 'u3-yb-kurallar', label: 'Yakınsama Bölgesi (YB) Kuralları (L06)' },
      { id: 'u3-ozellikler', label: 'z-Dönüşümü Çiftleri ve 6 Özellik (L06–L07)' },
      { id: 'u3-tersz', label: 'Ters z-Dönüşümü & EKDT Bölme (L08)' },
      { id: 'u3-sistem', label: 'Sistem Analizi: H(z), Kararlılık ve Nedensellik (L09)' }
    ]);

    // Section 1: Key Formulas
    html += '<section id="u3-formuller" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Temel Formüller (L06, L07, L08 ve L09)</h3>';
    html += N.renderKeyFormulas([
      {
        tag: 'İKİ YANLI z-DÖNÜŞÜMÜ TANIMI · L06',
        tex: 'X(z) = \\mathcal{Z}\\{x(n)\\} = \\sum_{n=-\\infty}^{\\infty} x(n)\\,z^{-n}',
        sub: 'Toplamın sonlu bir değere yakınsadığı karmaşık ' + texInline('z') + ' kümesine <strong>Yakınsama Bölgesi (YB)</strong> denir.',
        rationale: 'Aynı rasyonel ' + texInline('X(z)') + ' ifadesi hem sağ taraflı hem sol taraflı hem de çift taraflı işaretlerden gelebilir! Bu yüzden <strong>YB belirtilmeden yazılan bir z-dönüşümü eksiktir</strong> ve tekil bir zaman işareti tanımlamaz.'
      },
      {
        tag: 'TEMEL ÜSTEL ÇİFTLER (SAĞ VE SOL TARAFLI) · L06',
        tex: '\\begin{aligned} \\alpha^n u(n) &\\xleftrightarrow{\\mathcal{Z}} \\frac{1}{1 - \\alpha z^{-1}}, & \\text{YB: } |z| > |\\alpha| \\\\[6pt] -\\beta^n u(-n-1) &\\xleftrightarrow{\\mathcal{Z}} \\frac{1}{1 - \\beta z^{-1}}, & \\text{YB: } |z| < |\\beta| \\end{aligned}',
        sub: 'Sol taraflı ' + texInline('+\\beta^n u(-n-1)') + ' ifadesinin dönüşümü payında eksi işaretiyle ' + texInline('\\frac{-1}{1 - \\beta z^{-1}}') + ' olur.',
        rationale: 'Sınavlarda en çok karıştırılan işaret budur: sağ taraflı ' + texInline('\\alpha^n u(n)') + ' dış bölge (' + texInline('|z|>|\\alpha|') + ') ve artı işareti verirken, sol taraflı ' + texInline('\\beta^n u(-n-1)') + ' iç bölge (' + texInline('|z|<|\\beta|') + ') ve <strong>eksi işareti</strong> getirir. Ters z alırken ' + texInline('|z|<|\\beta|') + ' gördüğünüz her kesrin başına eksi koyup ' + texInline('u(-n-1)') + ' yazın.'
      },
      {
        tag: 'TRANSFER FONKSİYONU H(z) — FARK & DURUM KÖPRÜSÜ · L09',
        tex: '\\begin{aligned} H(z) &= \\frac{Y(z)}{X(z)} = \\frac{\\sum_{k=0}^{M} b_k z^{-k}}{\\sum_{k=0}^{N} a_k z^{-k}} \\\\[6pt] H(z) &= \\mathbf{C}(z\\mathbf{I} - \\mathbf{A})^{-1}\\mathbf{B} + \\mathbf{D} \\end{aligned}',
        sub: 'Zaman domenindeki konvolüsyon (' + texInline('y(n) = x(n)*h(n)') + '), z-domeninde basit çarpmaya (' + texInline('Y(z) = X(z)H(z)') + ') dönüşür.',
        rationale: 'Bu iki denklem Ünite 1 (Konvolüsyon), Ünite 2 (Fark & Durum Denklemleri) ve Ünite 3 (z-Dönüşümü) arasındaki köprüdür. Konvolüsyonu karmaşık toplamlarla yapmak yerine ' + texInline('X(z)\\cdot H(z)') + ' çarpıp ters z almak çoğu sınav sorusunda çok daha hızlıdır.'
      },
      {
        tag: 'H(z) VE YB ÜZERİNDEN DZD SİSTEM ÖZELLİKLERİ · L09',
        tex: '\\begin{aligned} \\text{Hafızasız} &\\iff H(z) = K \\text{ (sabit)} \\\\[4pt] \\text{Nedensel} &\\iff \\text{YB, en dıştaki kutbun dışıdır } (|z| > |p_{\\max}|) \\\\[4pt] \\text{Kararlı (BIBO)} &\\iff \\text{YB, birim çemberi } (|z| = 1) \\text{ içerir} \\end{aligned}',
        sub: 'Hem nedensel hem kararlı bir sistemin <strong>tüm kutupları birim çemberin içinde</strong> (' + texInline('|p_k| < 1') + ') olmalıdır.',
        rationale: 'Eğer bir kutup birim çemberin dışındaysa (ör. ' + texInline('p = 2') + ' veya ' + texInline('p = 3') + '), sistem yine de <strong>kararlı</strong> olabilir — ama bunun bedeli YB\'nin ' + texInline('|z| < |p|') + ' seçilmesi, yani sistemin <strong>nedensel olmamasıdır</strong>! (L09 Örnek 5 ve Final 2015 Soru 1 tam olarak bunu sınar.)'
      }
    ], { layout: 'stack' });
    html += '</section>';

    // Section 2: ROC rules & intuition
    html += '<section id="u3-yb-kurallar" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Yakınsama Bölgesi (YB) Sezgisi ve İşaret Türleri (L06)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'GERÇEK DÜNYA & SEZGİ · L06–L09',
        kind: 'realworld',
        title: 'z-Düzlemi ve Birim Çember Neden Bu Kadar Önemlidir?',
        bodyHtml:
          'z-dönüşümünde ' + texInline('z = r e^{j\\omega}') + ' yazıldığında ' + texInline('|z| = r = 1') + ' olan <strong>birim çember</strong>, ayrık-zaman frekans cevabının (' + texInline('H(e^{j\\omega})') + ') yaşadığı yerdir. Bir ses ekolayzırı veya radar filtresi tasarlarken kutupları birim çemberin içine yerleştirmek filtrenin patlamamasını (kararlılık), kutbu birim çembere belli bir açıda (' + texInline('\\omega_0') + ') yaklaştırmak ise o frekansı güçlendirmeyi sağlar.',
        rationale: 'YB hiçbir zaman kutup içeremez (kutup noktasında payda sıfır olur ve ' + texInline('|X(z)| \\to \\infty') + '). Bu yüzden kutupların yarıçapları karmaşık düzlemi eş merkezli halkalara böler; bir sistemin geçerli YB\'si bu halkalardan yalnızca bir tanesidir.'
      }
    ]);

    html += N.renderPropertyTable(
      'Slayt L06 — İşaret Türüne Göre Yakınsama Bölgesi (YB) Kuralları',
      ['İşaret Türü', 'Örnek İşaret', 'z-Dönüşümü Biçimi', 'Yakınsama Bölgesi (YB)'],
      [
        ['Sağ taraflı, Sınırlı', texInline('\\delta(n-k)\\ (k>0)'), texInline('z^{-k}') + ' (yalnız negatif üsler)', texInline('|z| \\neq 0')],
        ['Sol taraflı, Sınırlı', texInline('\\delta(n+k)\\ (k>0)'), texInline('z^{+k}') + ' (yalnız pozitif üsler)', texInline('|z| \\neq \\infty')],
        ['Çift taraflı, Sınırlı', texInline('\\{1, 2, \\underbrace{7}_0, 0, 1\\}'), texInline('z^+') + ' ve ' + texInline('z^-') + ' terimler', texInline('|z| \\neq 0 \\cap |z| \\neq \\infty')],
        ['Sağ taraflı, Sınırsız', texInline('\\alpha^n u(n)'), texInline('\\frac{1}{1 - \\alpha z^{-1}}'), texInline('|z| > |\\alpha|')],
        ['Sol taraflı, Sınırsız', texInline('\\beta^n u(-n-1)'), texInline('\\frac{-1}{1 - \\beta z^{-1}}'), texInline('|z| < |\\beta|')],
        ['Çift taraflı, Sınırsız', texInline('\\alpha^n u(n) + \\beta^n u(-n-1)'), texInline('\\frac{1}{1-\\alpha z^{-1}} - \\frac{1}{1-\\beta z^{-1}}'), texInline('|\\alpha| < |z| < |\\beta|') + ' (' + texInline('|\\alpha|<|\\beta|') + ' ise)']
      ],
      [
        {
          label: 'Çift Taraflı İşarette Yakınsama Şartı',
          html: texInline('\\alpha^n u(n) + \\beta^n u(-n-1)') + ' toplamında sağ kısım ' + texInline('|z| > |\\alpha|') + ', sol kısım ' + texInline('|z| < |\\beta|') + ' ister. Eğer ' + texInline('|\\alpha| \\ge |\\beta|') + ' ise iki bölgenin kesişimi boştur ve <strong>z-dönüşümü mevcut değildir (geçersiz)</strong>.'
        }
      ]
    );
    html += '</section>';

    // Section 3: L07 6 Properties
    html += '<section id="u3-ozellikler" class="notes-section">';
    html += '<h3 class="notes-section-title">3. z-Dönüşümü 6 Temel Özelliği (L07)</h3>';
    html += N.renderPropertyTable(
      'Slayt L07 — z-Dönüşümü Özellikleri ve YB Değişimi',
      ['Özellik', 'Zaman Domeni', 'z-Domeni', 'Yeni YB'],
      [
        ['1. Doğrusallık', texInline('a x_1(n) + b x_2(n)'), texInline('a X_1(z) + b X_2(z)'), texInline('\\text{YB}_1 \\cap \\text{YB}_2') + ' (en az)'],
        ['2. Zamanda Öteleme', texInline('x(n - k)'), texInline('z^{-k} X(z)'), texInline('\\text{YB}') + ' (' + texInline('k>0: z\\neq 0') + '; ' + texInline('k<0: z\\neq\\infty') + ')'],
        ['3. z\'de Ölçekleme', texInline('a^n x(n)'), texInline('X(a^{-1} z)'), texInline('|a|b_2 < |z| < |a|b_1')],
        ['4. Ters Çevirme', texInline('x(-n)'), texInline('X(z^{-1})'), texInline('\\frac{1}{b_1} < |z| < \\frac{1}{b_2}')],
        ['5. z\'de Türev', texInline('n\\,x(n)'), texInline('-z\\,\\frac{\\partial X(z)}{\\partial z}'), texInline('\\text{YB değişmez}')],
        ['6. Konvolüsyon', texInline('x_1(n) * x_2(n)'), texInline('X_1(z)\\,X_2(z)'), texInline('\\text{YB}_1 \\cap \\text{YB}_2') + ' (sadeleşirse genişler)']
      ],
      [
        {
          label: 'Kutup–Sıfır Sadeleşmesi Tuzağı (Ara Sınav S18)',
          html: 'İki ifadeyi toplarken veya çarparken (' + texInline('X(z)H(z)') + ') bir kutup bir sıfırla sadeleşirse, o kutbun oluşturduğu YB sınırı kalkar ve <strong>YB genişleyebilir</strong>! Örn. Ara Sınav S18\'de ' + texInline('(1+3z^{-1})') + ' sadeleştiği için YB ' + texInline('\\frac{1}{3}<|z|<3') + ' yerine ' + texInline('|z|>\\frac{1}{3}') + ' olur.'
        },
        {
          label: 'Türev Özelliğinden En Sık Çıkan Çift',
          html: texInline('a^n u(n) \\leftrightarrow \\frac{1}{1-az^{-1}}') + ' çiftine ' + texInline('-z\\frac{\\partial}{\\partial z}') + ' uygulanırsa ' + texInline('n a^n u(n) \\leftrightarrow \\frac{a z^{-1}}{(1-az^{-1})^2}') + ' (' + texInline('|z|>|a|') + ') elde edilir; ' + texInline('a=1') + ' için ' + texInline('n u(n) \\leftrightarrow \\frac{z^{-1}}{(1-z^{-1})^2}') + ' (Ara Sınav S10, S14, S16).'
        }
      ]
    );
    html += '</section>';

    // Section 4: L08 Inverse z-transform & EKDT
    html += '<section id="u3-tersz" class="notes-section">';
    html += '<h3 class="notes-section-title">4. Ters z-Dönüşümü Yöntemleri ve EKDT Kuralı (L08)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'L08 · KISMİ KESİRLERDE DR. SEÇKİN ARI YÖNTEMİ',
        title: 'EKDT (En Küçük Dereceli Terim) Bölme Şartı ve z⁻¹ Kısmi Kesirleri',
        bodyHtml:
          'L08 slaytlarında ' + texInline('X(z)/z') + ' dönüşümü yerine doğrudan ' + texInline('z^{-1}') + ' formunda çalışılır. Kısmi kesirlere geçmeden önce payın en küçük dereceli terimi (' + texInline('A(z)_{\\text{EKDT}}') + ') ile paydanınki (' + texInline('B(z)_{\\text{EKDT}}') + ') karşılaştırılır (dikkat: ' + texInline('z^{-2} < z^{-1} < z^0') + '!).<br/>' +
          '<strong>1) Şart:</strong> ' + texInline('A(z)_{\\text{EKDT}} > B(z)_{\\text{EKDT}}') + ' olmalıdır (ör. payda ' + texInline('z^{-2}') + ' içeriyorsa pay en fazla ' + texInline('z^{-1}') + ' içermelidir).<br/>' +
          '<strong>2) Şart bozuluyorsa:</strong> YB\'ye bakmaksızın <strong>en küçük dereceli terimden</strong> (en yüksek negatif üsten) başlanarak polinom bölmesi yapılır: ' + texInline('X(z) = C(z) + \\frac{D(z)}{B(z)}') + '.<br/>' +
          '<strong>3) Katsayı hesabı:</strong> Her basit kutup ' + texInline('(1 - a_m z^{-1})') + ' için ' + texInline('A_m = (1 - a_m z^{-1})X(z)\\big|_{z = a_m}') + ' bulunur; sonra verilen YB\'ye göre her kesir sağ (' + texInline('u(n)') + ') ya da sol (' + texInline('-u(-n-1)') + ') taraflı yazılır.',
        formulaTex: 'A_m = \\left.(1 - a_m z^{-1})X(z)\\right|_{z = a_m}, \\qquad x_m(n) = \\begin{cases} A_m a_m^n u(n), & |z| > |a_m| \\\\ -A_m a_m^n u(-n-1), & |z| < |a_m| \\end{cases}',
        rationale: 'Örneğin L08 Örnek 5\'te ' + texInline('X(z) = \\frac{z^{-1}}{1-\\frac{1}{4}z^{-1}}') + ' için payda da pay da ' + texInline('z^{-1}') + ' içerir (EKDT eşit!). ' + texInline('z^{-1}') + '\'i ' + texInline('-\\frac{1}{4}z^{-1}') + '\'e bölünce bölüm ' + texInline('-4') + ', kalan ' + texInline('4') + ' çıkar: ' + texInline('X(z) = -4 + \\frac{4}{1-\\frac{1}{4}z^{-1}}') + '.'
      }
    ]);
    html += '</section>';

    // Section 5: L09 System analysis summary
    html += '<section id="u3-sistem" class="notes-section">';
    html += '<h3 class="notes-section-title">5. Sistem Analizi: Aynı H(z), Üç Farklı YB (L09 Örnek 5)</h3>';
    html += N.renderPropertyTable(
      'Slayt L09 Örnek 5 — H(z) = 1/(1 − ½z⁻¹) + 2/(1 − 3z⁻¹) için 3 Olası YB',
      ['Yakınsama Bölgesi (YB)', 'Hafızalı mı?', 'Nedensel mi?', 'Kararlı mı?', 'Birim Darbe Cevabı ' + texInline('h(n)')],
      [
        [
          texInline('\\frac{1}{2} < |z| < 3') + ' (Halka)',
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge no">Nedensel Değil</span>',
          '<span class="prop-badge yes">Kararlı</span>',
          texInline('\\left(\\frac{1}{2}\\right)^n u(n) - 2(3)^n u(-n-1)')
        ],
        [
          texInline('|z| > 3') + ' (Dış bölge)',
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge yes">Nedensel</span>',
          '<span class="prop-badge no">Kararsız</span>',
          texInline('\\left(\\frac{1}{2}\\right)^n u(n) + 2(3)^n u(n)')
        ],
        [
          texInline('|z| < \\frac{1}{2}') + ' (İç bölge)',
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge no">Nedensel Değil</span>',
          '<span class="prop-badge no">Kararsız</span>',
          texInline('-\\left(\\frac{1}{2}\\right)^n u(-n-1) - 2(3)^n u(-n-1)')
        ]
      ],
      [
        {
          label: 'Neden Sadece Halka Bölgesi Kararlıdır?',
          html: 'Birim çember ' + texInline('|z| = 1') + ', yalnızca ' + texInline('\\frac{1}{2} < |z| < 3') + ' halkasının içindedir. Gerçekten ' + texInline('h(n)') + '\'ye bakarsak: ' + texInline('n \\ge 0') + ' için ' + texInline('(1/2)^n \\to 0') + ', ' + texInline('n \\le -1') + ' için ise ' + texInline('3^n = (1/3)^{|n|} \\to 0') + ' olduğundan her iki yönde de sönümlenir ve ' + texInline('\\sum |h(n)| < \\infty') + ' olur!'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: INTERACTIVE POLE-ZERO & ROC (YB) LAB
  // H(z) = A1 / (1 - p1 z^-1) + A2 / (1 - p2 z^-1)
  // ==========================================================================
  const ZP_PRESETS = {
    'l09-ex5-ring': { title: 'L09 Örnek 5 — Halka YB (Kararlı, Nedensel Değil)', p1: 0.5, A1: 1, p2: 3.0, A2: 2, roc: 'ring' },
    'l09-ex5-out': { title: 'L09 Örnek 5 — Dış YB (Nedensel, Kararsız)', p1: 0.5, A1: 1, p2: 3.0, A2: 2, roc: 'outer' },
    'l09-ex5-in': { title: 'L09 Örnek 5 — İç YB (Sol Taraflı, Kararsız)', p1: 0.5, A1: 1, p2: 3.0, A2: 2, roc: 'inner' },
    'final-2015': { title: 'Final 2015 S1 — Kararlı & Nedensel Olmayan (k = 2)', p1: 2.0, A1: 1, p2: 0.0, A2: 0, roc: 'inner' },
    'exam-s13': { title: 'Ara Sınav S13 — H(z) = (1 − 2z⁻¹)/(1 − ⅔z⁻¹)', p1: 2 / 3, A1: -2, p2: 0.0, A2: 3, roc: 'outer' },
    'exam-s18': { title: 'Ara Sınav S18 — Kutup–Sıfır Sadeleşmesi Sonrası Y(z)', p1: 0.2, A1: 0.375, p2: -1 / 3, A2: 0.625, roc: 'outer' },
    'l06-ex15': { title: 'L06 Örnek 15 — Çift Taraflı İşaret (½ < |z| < 2)', p1: 0.5, A1: 1, p2: 2.0, A2: -1, roc: 'ring' }
  };

  const zpState = {
    title: 'L09 Örnek 5 — Halka YB (Kararlı, Nedensel Değil)',
    p1: 0.5,
    A1: 1,
    p2: 3.0,
    A2: 2,
    roc: 'ring',
    draggingPole: null,
    planeGeom: null
  };

  function getActivePoles() {
    const poles = [];
    if (Math.abs(zpState.A1) > 1e-6) poles.push({ id: 1, p: zpState.p1, A: zpState.A1 });
    if (Math.abs(zpState.A2) > 1e-6 && Math.abs(zpState.p2) > 1e-6) poles.push({ id: 2, p: zpState.p2, A: zpState.A2 });
    return poles;
  }

  function analyzeZP() {
    const { p1, A1, p2, A2, roc } = zpState;
    const has2 = Math.abs(A2) > 1e-6 && Math.abs(p2) > 1e-6;
    const hasConst = Math.abs(A2) > 1e-6 && Math.abs(p2) <= 1e-6;

    // Order poles by radius for ROC boundaries
    const active = [];
    if (Math.abs(A1) > 1e-6) active.push({ p: p1, A: A1, r: Math.abs(p1) });
    if (has2) active.push({ p: p2, A: A2, r: Math.abs(p2) });
    active.sort((x, y) => x.r - y.r);

    let rMin = 0, rMax = Infinity;
    let rocMode = roc;
    if (active.length === 1) {
      if (rocMode === 'ring') rocMode = 'outer';
      if (rocMode === 'outer') { rMin = active[0].r; rMax = Infinity; }
      else { rMin = 0; rMax = active[0].r; }
    } else if (active.length === 2) {
      const rLo = active[0].r, rHi = active[1].r;
      if (Math.abs(rHi - rLo) < 1e-4 && rocMode === 'ring') rocMode = 'outer';
      if (rocMode === 'outer') { rMin = rHi; rMax = Infinity; }
      else if (rocMode === 'ring') { rMin = rLo; rMax = rHi; }
      else { rMin = 0; rMax = rLo; }
    }

    const f = (v) => texFrac(v, 15, 2);
    const rocTex = rMax === Infinity
      ? `|z| > ${f(rMin)}`
      : rMin === 0
        ? `|z| < ${f(rMax)}`
        : `${f(rMin)} < |z| < ${f(rMax)}`;

    const causal = rocMode === 'outer';
    const stable = (rMin < 1 - 1e-6) && (rMax > 1 + 1e-6);
    const memoryless = active.length === 0 || (active.every((x) => Math.abs(x.p) < 1e-6));

    // Determine right/left sidedness of each active pole term based on ROC
    const termSide = active.map((t) => ({
      ...t,
      right: rMin >= t.r - 1e-6 // pole is inside inner boundary of ROC -> right-sided
    }));

    const evalHn = (n) => {
      let s = hasConst && n === 0 ? A2 : 0;
      for (const t of termSide) {
        if (t.right && n >= 0) s += t.A * Math.pow(t.p, n);
        else if (!t.right && n <= -1) s += -t.A * Math.pow(t.p, n);
      }
      return s;
    };

    // Finite zero when combined over common denominator:
    // A1/(1-p1 z^-1) + A2/(1-p2 z^-1) = ((A1+A2) - (A1 p2 + A2 p1) z^-1) / (...)
    const zeros = [];
    const sumA = A1 + (has2 || hasConst ? A2 : 0);
    const numZ1 = A1 * (has2 ? p2 : 0) + (has2 || hasConst ? A2 * p1 : 0);
    if (Math.abs(sumA) > 1e-6 && Math.abs(numZ1) > 1e-6) {
      zeros.push(numZ1 / sumA);
    }

    return { active, termSide, hasConst, rMin, rMax, rocMode, rocTex, causal, stable, memoryless, evalHn, zeros };
  }

  function renderZPlaneLab() {
    const { p1, A1, p2, A2 } = zpState;
    const f = (v) => texFrac(v, 15, 2);
    const info = analyzeZP();

    setText('zpPresetTitle', zpState.title);
    setText('zpP1Val', fmtFrac(p1, 15, 2));
    setText('zpA1Val', fmtFrac(A1, 15, 2));
    setText('zpP2Val', fmtFrac(p2, 15, 2));
    setText('zpA2Val', fmtFrac(A2, 15, 2));
    setHtml('zpRocPill', texInline(`\\text{YB: } ${info.rocTex}`));

    const fmtPoleFrac = (A, p, isFirst) => {
      if (Math.abs(A) < 1e-6) return '';
      const sign = A < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
      const magA = f(Math.abs(A));
      if (Math.abs(p) < 1e-6) return `${sign}${magA}`;
      const den = p > 0 ? `1 - ${f(p)}z^{-1}` : `1 + ${f(-p)}z^{-1}`;
      return `${sign}\\frac{${magA}}{${den}}`;
    };

    const hzParts = [];
    const t1 = fmtPoleFrac(A1, p1, true);
    if (t1) hzParts.push(t1);
    const t2 = fmtPoleFrac(A2, p2, hzParts.length === 0);
    if (t2) hzParts.push(t2);
    const hzTex = `H(z) = ${hzParts.join('') || '0'}, \\qquad \\text{YB: } ${info.rocTex}`;
    setHtml('zpEqBox', `<strong>Transfer Fonksiyonu ve Aktif YB:</strong>` + texBlock(hzTex));

    // Verdicts (Hafıza, Nedensellik, Kararlılık)
    const cards = [
      {
        name: 'Hafızalı mı?',
        status: info.memoryless ? 'no' : 'yes',
        label: info.memoryless ? 'Hafızasız' : 'Hafızalı',
        note: info.memoryless ? texInline('H(z) = K') + ' sabit olduğundan hafızasızdır.' : texInline('H(z) \\neq K') + ' (kutup var) → geçmiş/gelecek örneklere bağlıdır.'
      },
      {
        name: 'Nedensel mi?',
        status: info.causal ? 'yes' : 'no',
        label: info.causal ? 'Nedensel' : 'Nedensel Değil',
        note: info.causal ? 'YB en dıştaki kutbun dışıdır (' + texInline(info.rocTex) + ') → ' + texInline('h[n]=0\\ (n<0)') + '.' : 'YB dış bölge değil → ' + texInline('n<0') + ' için sıfırdan farklı sol-taraflı terim oluşur.'
      },
      {
        name: 'Kararlı (BIBO) mı?',
        status: info.stable ? 'yes' : 'no',
        label: info.stable ? 'Kararlı' : 'Kararsız',
        note: info.stable ? 'Birim çember (' + texInline('|z|=1') + ') taralı YB içindedir → ' + texInline('\\sum|h[n]| < \\infty') + '.' : 'Birim çember (' + texInline('|z|=1') + ') YB dışındadır → ' + texInline('h[n]') + ' sonsuza büyür!'
      }
    ];
    setHtml('zpVerdictCards', cards.map((cd) => `
      <div class="prop-card">
        <div class="prop-card-top">
          <span class="prop-card-title">${cd.name}</span>
          <span class="prop-badge ${cd.status}">${cd.label}</span>
        </div>
        <div class="prop-card-note">${cd.note}</div>
      </div>`).join(''));

    // Exact closed-form h[n]
    const hTerms = [];
    if (info.hasConst) {
      hTerms.push(`${f(A2)}\\,\\delta[n]`);
    }
    for (const t of info.termSide) {
      const coeff = t.right ? t.A : -t.A;
      const sign = coeff < 0 ? (hTerms.length === 0 ? '-' : ' - ') : (hTerms.length === 0 ? '' : ' + ');
      const ac = Math.abs(coeff);
      const cStr = Math.abs(ac - 1) < 1e-6 ? '' : `${f(ac)}\\,`;
      const pBase = t.p < 0 || !Number.isInteger(t.p) ? `\\left(${f(t.p)}\\right)^n` : `${f(t.p)}^n`;
      const uPart = t.right ? 'u[n]' : 'u[-n-1]';
      hTerms.push(`${sign}${cStr}${pBase}\\,${uPart}`);
    }
    setHtml('zpTimeEqBox', `<strong>Karşılık Gelen Birim Darbe Cevabı:</strong>` + texBlock(`h[n] = ${hTerms.join('') || '0'}`));
    setHtml('zpHnBadge', info.stable ? texInline('|z|=1 \\in \\text{YB} \\implies \\text{Kararlı}') : texInline('|z|=1 \\notin \\text{YB}'));

    drawZPlaneCanvas(info);
    drawZpHnCanvas(info);
  }

  function drawZPlaneCanvas(info) {
    const canvas = document.getElementById('zpPlaneCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const maxR = Math.max(3.4, ...info.active.map((x) => x.r + 0.7));
    const cx = w / 2;
    const cy = h / 2;
    const scale = (Math.min(w, h) * 0.43) / maxR;
    const toPxX = (x) => cx + x * scale;
    const toPxY = (y) => cy - y * scale;
    zpState.planeGeom = { cx, cy, scale, maxR };

    // 1. Shaded ROC (YB) region
    ctx.save();
    ctx.fillStyle = info.stable ? 'rgba(16, 185, 129, 0.13)' : 'rgba(245, 158, 11, 0.13)';
    if (info.rMax === Infinity) {
      // Outer region: fill whole canvas, punch out inner circle rMin
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      if (info.rMin > 1e-4) {
        ctx.arc(cx, cy, info.rMin * scale, 0, Math.PI * 2, true);
      }
      ctx.fill('evenodd');
    } else if (info.rMin === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, info.rMax * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ring region: rMin < |z| < rMax
      ctx.beginPath();
      ctx.arc(cx, cy, info.rMax * scale, 0, Math.PI * 2, false);
      ctx.arc(cx, cy, info.rMin * scale, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
    }
    ctx.restore();

    // 2. Axes
    ctx.save();
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, cy); ctx.lineTo(w - 16, cy);
    ctx.moveTo(cx, 16); ctx.lineTo(cx, h - 16);
    ctx.stroke();

    // Ticks along real axis
    ctx.font = '11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let k = -3; k <= 3; k++) {
      if (k === 0) continue;
      const px = toPxX(k);
      if (px < 24 || px > w - 24) continue;
      ctx.beginPath();
      ctx.moveTo(px, cy - 4); ctx.lineTo(px, cy + 4);
      ctx.stroke();
      ctx.fillText(String(k), px, cy + 7);
    }
    ctx.fillStyle = c.text;
    ctx.font = '600 12px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Re(z)', w - 12, cy - 18);
    ctx.textAlign = 'left';
    ctx.fillText('Im(z)', cx + 8, 12);

    // 3. Pole radius boundary circles (dashed)
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = c.amber;
    ctx.lineWidth = 1.4;
    for (const t of info.active) {
      if (t.r < 1e-4) continue;
      ctx.beginPath();
      ctx.arc(cx, cy, t.r * scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Unit Circle |z| = 1
    ctx.setLineDash(info.stable ? [] : [3, 3]);
    ctx.strokeStyle = info.stable ? c.green : c.muted;
    ctx.lineWidth = info.stable ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 1 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = info.stable ? c.green : c.muted;
    ctx.font = '600 11px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('|z|=1', cx + scale * 0.72, cy - scale * 0.78);

    // 5. Zeros (blue circles)
    for (const z0 of info.zeros) {
      const px = toPxX(z0);
      if (px < 10 || px > w - 10) continue;
      ctx.beginPath();
      ctx.arc(px, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = c.bg;
      ctx.fill();
      ctx.strokeStyle = c.blue;
      ctx.lineWidth = 2.3;
      ctx.stroke();
    }

    // 6. Poles (red X markers)
    for (const t of info.active) {
      const px = toPxX(t.p);
      const s = 6.5;
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px - s, cy - s); ctx.lineTo(px + s, cy + s);
      ctx.moveTo(px - s, cy + s); ctx.lineTo(px + s, cy - s);
      ctx.stroke();

      ctx.fillStyle = c.red;
      ctx.font = '700 11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`p=${fmtFrac(t.p, 12, 2)}`, px, cy - 11);
    }

    ctx.restore();
  }

  function drawZpHnCanvas(info) {
    const canvas = document.getElementById('zpHnCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const nMin = -7, nMax = 7;
    const items = [];
    let yMin = -0.5, yMax = 1.5;
    for (let n = nMin; n <= nMax; n++) {
      let v = info.evalHn(n);
      // Clamp visual spikes for exploding unstable sequences so plot stays readable
      const clamped = Math.max(-25, Math.min(25, v));
      items.push({ x: n, y: clamped, color: n >= 0 ? c.blue : c.amber });
      yMin = Math.min(yMin, clamped);
      yMax = Math.max(yMax, clamped);
    }
    const span = Math.max(1.5, yMax - yMin);
    yMin -= span * 0.14;
    yMax += span * 0.18;

    const pad = { l: 48, r: 18, t: 24, b: 30 };
    const xTicks = [];
    for (let n = nMin; n <= nMax; n += 2) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, nMin - 0.6, nMax + 0.6, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel: 'h[n]'
    });
    plotStems(ctx, mapX, mapY, items, { radius: 4 });
  }

  function applyZpPreset(id) {
    const p = ZP_PRESETS[id];
    if (!p) return;
    Object.assign(zpState, p);
    const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = String(v); };
    setVal('zpModeSelect', p.roc);
    setVal('zpP1Slider', p.p1);
    setVal('zpA1Slider', p.A1);
    setVal('zpP2Slider', p.p2);
    setVal('zpA2Slider', p.A2);
    document.querySelectorAll('[data-zp-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.zpPreset === id));
    renderZPlaneLab();
  }

  // ==========================================================================
  // TAB 3: INVERSE Z (EKDT / PFD) & STATE-TO-H(z) LAB
  // ==========================================================================
  const PFD_PRESETS = {
    'l08-ex6': {
      title: 'L08 Örnek 6 — EKDT Bölme + 2 Kutup Kısmi Kesirler (S. 114–143)',
      xzTex: 'X(z) = \\frac{4 - \\frac{7}{4}z^{-1} + \\frac{1}{4}z^{-2}}{1 - \\frac{3}{4}z^{-1} + \\frac{1}{8}z^{-2}}',
      outerRoc: '|z| > \\frac{1}{2}',
      innerRoc: '|z| < \\frac{1}{4}',
      steps: (isOuter) => [
        {
          head: 'EKDT kontrolü ve en küçük dereceli terimden polinom bölmesi',
          note: 'Payın EKDT\'si ' + texInline('z^{-2}') + ', paydanın EKDT\'si de ' + texInline('z^{-2}') + '\'dir (' + texInline('A_{\\text{EKDT}} \\le B_{\\text{EKDT}}') + '). Bu nedenle en yüksek negatif üsten başlayarak ' + texInline('\\frac{1}{4}z^{-2} \\div \\frac{1}{8}z^{-2} = 2') + ' bölmesi yapılır:',
          tex: 'X(z) = 2 + \\frac{2 - \\frac{1}{4}z^{-1}}{\\left(1 - \\frac{1}{2}z^{-1}\\right)\\left(1 - \\frac{1}{4}z^{-1}\\right)}'
        },
        {
          head: 'Basit kesir katsayıları A₁ ve A₂ (z⁻¹ yöntemi)',
          note: 'Her kutbun çarpanı kapatılıp ' + texInline('z = a_m') + ' (yani ' + texInline('z^{-1} = 1/a_m') + ') yerine yazılır:',
          tex: '\\begin{aligned} A_1 &= \\left.\\frac{2 - \\frac{1}{4}z^{-1}}{1 - \\frac{1}{4}z^{-1}}\\right|_{z^{-1}=2} = \\frac{2 - \\frac{1}{2}}{1 - \\frac{1}{2}} = 3 \\\\[4pt] A_2 &= \\left.\\frac{2 - \\frac{1}{4}z^{-1}}{1 - \\frac{1}{2}z^{-1}}\\right|_{z^{-1}=4} = \\frac{2 - 1}{1 - 2} = -1 \\end{aligned}'
        },
        {
          head: 'YB seçimine göre ters z-dönüşümü (' + (isOuter ? 'Sağ taraflı' : 'Sol taraflı') + ')',
          note: isOuter
            ? 'Verilen YB ' + texInline('|z| > \\frac{1}{2}') + ' her iki kutbun da dışında olduğundan iki kesir de sağ taraflı ' + texInline('u(n)') + ' verir:'
            : 'Verilen YB ' + texInline('|z| < \\frac{1}{4}') + ' her iki kutbun da içinde olduğundan iki kesrin de başına eksi gelip ' + texInline('u(-n-1)') + ' verir:',
          tex: isOuter
            ? 'x(n) = 2\\delta(n) + 3\\left(\\frac{1}{2}\\right)^n u(n) - \\left(\\frac{1}{4}\\right)^n u(n)'
            : 'x(n) = 2\\delta(n) - 3\\left(\\frac{1}{2}\\right)^n u(-n-1) + \\left(\\frac{1}{4}\\right)^n u(-n-1)'
        }
      ],
      evalFn: (isOuter) => (n) => {
        const d0 = n === 0 ? 2 : 0;
        if (isOuter) return d0 + (n >= 0 ? 3 * Math.pow(0.5, n) - Math.pow(0.25, n) : 0);
        return d0 + (n <= -1 ? -3 * Math.pow(0.5, n) + Math.pow(0.25, n) : 0);
      },
      seriesNote: (isOuter) => isOuter
        ? 'İlk örnekler: ' + texInline('x(0)=4,\\; x(1)=\\frac{5}{4},\\; x(2)=\\frac{11}{16},\\; x(3)=\\frac{23}{64}')
        : 'Sol örnekler: ' + texInline('x(0)=2,\\; x(-1)=-2,\\; x(-2)=4,\\; x(-3)=40')
    },
    'l08-ex5': {
      title: 'L08 Örnek 5 — Tek Kutuplu EKDT Bölmesi (S. 103–113)',
      xzTex: 'X(z) = \\frac{z^{-1}}{1 - \\frac{1}{4}z^{-1}}',
      outerRoc: '|z| > \\frac{1}{4}',
      innerRoc: '|z| < \\frac{1}{4}',
      steps: (isOuter) => [
        {
          head: 'EKDT kontrolü ve bölme',
          note: 'Pay ve payda ikisi de ' + texInline('z^{-1}') + ' derecesindedir. ' + texInline('z^{-1} \\div (-\\frac{1}{4}z^{-1}) = -4') + ' bölümüyle kalan ' + texInline('+4') + ' çıkar:',
          tex: 'X(z) = -4 + \\frac{4}{1 - \\frac{1}{4}z^{-1}}'
        },
        {
          head: 'YB\'ye göre ters z-dönüşümü',
          note: isOuter
            ? texInline('|z|>\\frac{1}{4}') + ' için sağ taraflı ' + texInline('4(\\frac{1}{4})^n u(n) = (\\frac{1}{4})^{n-1}u(n)') + ' yazılır (not: ' + texInline('n=0') + '\'da ' + texInline('-4+4=0') + ' olduğundan ' + texInline('(\\frac{1}{4})^{n-1}u(n-1)') + ' ile özdeştir!).'
            : texInline('|z|<\\frac{1}{4}') + ' için sol taraflı ' + texInline('-4(\\frac{1}{4})^n u(-n-1)') + ' elde edilir:',
          tex: isOuter
            ? 'x(n) = -4\\delta(n) + 4\\left(\\frac{1}{4}\\right)^n u(n) = \\left(\\frac{1}{4}\\right)^{n-1} u(n-1)'
            : 'x(n) = -4\\delta(n) - \\left(\\frac{1}{4}\\right)^{n-1} u(-n-1)'
        }
      ],
      evalFn: (isOuter) => (n) => {
        if (isOuter) return n >= 1 ? Math.pow(0.25, n - 1) : 0;
        return (n === 0 ? -4 : 0) + (n <= -1 ? -Math.pow(0.25, n - 1) : 0);
      },
      seriesNote: (isOuter) => isOuter
        ? 'Öteleme özelliği sağlaması: ' + texInline('z^{-1}\\cdot\\frac{1}{1-\\frac{1}{4}z^{-1}} \\leftrightarrow \\left(\\frac{1}{4}\\right)^{n-1}u(n-1)')
        : 'Sol taraflı örnekler: ' + texInline('x(0)=-4,\\; x(-1)=-16,\\; x(-2)=-64')
    },
    'l08-ex7': {
      title: 'L08 Örnek 7 — Tekrarlı Kutup (1 − z⁻¹)² (S. 144–174)',
      xzTex: 'X(z) = \\frac{1}{(1 - z^{-1})(1 - z^{-2})} = \\frac{1}{(1 - z^{-1})^2(1 + z^{-1})}',
      outerRoc: '|z| > 1',
      innerRoc: '|z| < 1',
      steps: (isOuter) => [
        {
          head: 'Paydayı çarpanlarına ayırma ve kısmi kesir yapısı',
          note: texInline('1 - z^{-2} = (1-z^{-1})(1+z^{-1})') + ' açıldığında ' + texInline('z=1') + ' çift katlı kutup olur:',
          tex: 'X(z) = \\frac{B_0}{(1-z^{-1})^2} + \\frac{B_1}{1-z^{-1}} + \\frac{A_1}{1+z^{-1}}'
        },
        {
          head: 'Katsayıların bulunması (B₀, B₁, A₁)',
          note: texInline('B_0 = \\frac{1}{1+z^{-1}}\\big|_{z=1} = \\frac{1}{2}') + ', ' + texInline('A_1 = \\frac{1}{(1-z^{-1})^2}\\big|_{z=-1} = \\frac{1}{4}') + ', ' + texInline('B_1 = \\frac{\\partial}{\\partial z}\\left(\\frac{1}{1+z^{-1}}\\right)\\big|_{z=1} = \\frac{1}{4}') + ':',
          tex: 'X(z) = \\frac{1/2}{(1-z^{-1})^2} + \\frac{1/4}{1-z^{-1}} + \\frac{1/4}{1+z^{-1}}'
        },
        {
          head: 'Tekrarlı kutup ters dönüşümü ve sonuç',
          note: 'L08 S. 162–170\'ten ' + texInline('\\frac{1}{(1-z^{-1})^2} \\leftrightarrow (n+1)u(n)') + ' (sağ taraflı) veya ' + texInline('-(n+1)u(-n-1)') + ' (sol taraflı):',
          tex: isOuter
            ? 'x(n) = \\left(\\frac{1}{2}(n+1) + \\frac{1}{4} + \\frac{1}{4}(-1)^n\\right)u(n)'
            : 'x(n) = -\\left(\\frac{1}{2}(n+1) + \\frac{1}{4} + \\frac{1}{4}(-1)^n\\right)u(-n-1)'
        }
      ],
      evalFn: (isOuter) => (n) => {
        const val = 0.5 * (n + 1) + 0.25 + 0.25 * (n % 2 === 0 ? 1 : -1);
        return isOuter ? (n >= 0 ? val : 0) : (n <= -1 ? -val : 0);
      },
      seriesNote: (isOuter) => isOuter
        ? 'İlk örnekler: ' + texInline('x(0)=1,\\; x(1)=1,\\; x(2)=2,\\; x(3)=2,\\; x(4)=3')
        : 'Sol örnekler: ' + texInline('x(-1)=0,\\; x(-2)=0,\\; x(-3)=1,\\; x(-4)=1')
    },
    'l08-ex4': {
      title: 'L08 Örnek 4 & 5 — Kuvvet Serisi / Uzun Bölme (S. 78–84)',
      xzTex: 'X(z) = \\frac{1}{1 - \\frac{3}{2}z^{-1} + \\frac{1}{2}z^{-2}} = \\frac{2}{1 - z^{-1}} - \\frac{1}{1 - \\frac{1}{2}z^{-1}}',
      outerRoc: '|z| > 1',
      innerRoc: '|z| < \\frac{1}{2}',
      steps: (isOuter) => [
        {
          head: isOuter ? 'Büyük dereceden uzun bölme (z⁻ serisi)' : 'Küçük dereceden uzun bölme (z⁺ serisi)',
          note: isOuter
            ? 'YB ' + texInline('|z| > 1') + ' sağ taraflı olduğundan ' + texInline('1') + ' teriminden başlayıp ' + texInline('z^{-1}, z^{-2}, \\dots') + ' kuvvetlerine açılır:'
            : 'YB ' + texInline('|z| < \\frac{1}{2}') + ' sol taraflı olduğundan ' + texInline('\\frac{1}{2}z^{-2}') + ' teriminden başlayıp ' + texInline('z^{+2}, z^{+3}, \\dots') + ' kuvvetlerine açılır:',
          tex: isOuter
            ? 'X(z) = 1 + \\frac{3}{2}z^{-1} + \\frac{7}{4}z^{-2} + \\frac{15}{8}z^{-3} + \\cdots = \\sum_{n=0}^{\\infty} \\frac{2^{n+1}-1}{2^n} z^{-n}'
            : 'X(z) = 2z^2 + 6z^3 + 14z^4 + 30z^5 + \\cdots'
        },
        {
          head: 'Genel kapalı form x(n)',
          tex: isOuter
            ? 'x(n) = \\left(2 - \\left(\\frac{1}{2}\\right)^n\\right)u(n)'
            : 'x(n) = \\left(\\left(\\frac{1}{2}\\right)^n - 2\\right)u(-n-2)'
        }
      ],
      evalFn: (isOuter) => (n) => {
        if (isOuter) return n >= 0 ? 2 - Math.pow(0.5, n) : 0;
        return n <= -2 ? Math.pow(0.5, n) - 2 : 0;
      },
      seriesNote: (isOuter) => isOuter
        ? 'Katsayılar: ' + texInline('x(0)=1,\\; x(1)=\\frac{3}{2},\\; x(2)=\\frac{7}{4},\\; x(3)=\\frac{15}{8}')
        : 'Katsayılar: ' + texInline('x(-1)=0,\\; x(-2)=2,\\; x(-3)=6,\\; x(-4)=14')
    }
  };

  const pfdState = { preset: 'l08-ex6', roc: 'outer' };

  function renderPfdMode() {
    const p = PFD_PRESETS[pfdState.preset];
    const isOuter = pfdState.roc === 'outer';
    setText('pfdTitle', p.title);
    setHtml('pfdEqBox', `<strong>Verilen İşaret ve Aktif YB:</strong>` + texBlock(`${p.xzTex}, \\qquad \\text{YB: } ${isOuter ? p.outerRoc : p.innerRoc}`));
    setHtml('pfdBadge', texInline(`\\text{YB: } ${isOuter ? p.outerRoc : p.innerRoc}`));

    const steps = p.steps(isOuter);
    setHtml('pfdStepsBox',
      `<div class="exam-sol-label">Adım Adım Ters z-Dönüşümü</div><ol class="solution-steps">` +
      steps.map((s) => `<li><span class="step-head">${s.head}</span>${s.note ? `<p class="step-note">${s.note}</p>` : ''}${s.tex ? texBlock(s.tex) : ''}</li>`).join('') +
      `</ol>`
    );
    setHtml('pfdSeriesBox', p.seriesNote(isOuter));

    // Draw x[n] stem chart
    const canvas = document.getElementById('pfdCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const fn = p.evalFn(isOuter);
    const nMin = isOuter ? -2 : -6;
    const nMax = isOuter ? 7 : 2;
    const items = [];
    let yMin = -0.5, yMax = 2;
    for (let n = nMin; n <= nMax; n++) {
      const v = Math.max(-40, Math.min(40, fn(n)));
      items.push({ x: n, y: v, color: isOuter ? c.blue : c.amber });
      yMin = Math.min(yMin, v);
      yMax = Math.max(yMax, v);
    }
    const span = Math.max(1, yMax - yMin);
    yMin -= span * 0.14;
    yMax += span * 0.18;

    const pad = { l: 48, r: 18, t: 24, b: 30 };
    const xTicks = [];
    for (let n = nMin; n <= nMax; n++) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, nMin - 0.6, nMax + 0.6, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel: 'x[n]'
    });
    plotStems(ctx, mapX, mapY, items, { radius: 4.2 });
  }

  // ---------- Mode B: L09 State Matrices -> H(z) ----------
  const SHZ_PRESETS = {
    'l09-ex2': { title: 'L09 Örnek 2 (S. 61–68)', a1: -2, a2: -3, b0: 1, b1: 0 },
    'l09-ex3': { title: 'L09 Örnek 3 (S. 69–74)', a1: -3, a2: -4, b0: 1, b1: 2 },
    'exam-s9': { title: 'Ara Sınav S9 (y[n] − y[n−2] = x[n−1])', a1: 0, a2: -1, b0: 0, b1: 1 },
    stable: { title: 'Kararlı 2. Derece Sistem', a1: -0.5, a2: 0.06, b0: 1, b1: 0.5 }
  };

  const shzState = { title: 'L09 Örnek 2 (S. 61–68)', a1: -2, a2: -3, b0: 1, b1: 0 };

  function renderSs2HzMode() {
    const { a1, a2, b0, b1 } = shzState;
    const c1 = -b0 * a2;
    const c2 = b1 - b0 * a1;
    const f = (v) => texFrac(v, 50, 2);

    setText('shzTitle', shzState.title);
    setText('shzA1Val', fmtFrac(a1, 20, 2));
    setText('shzA2Val', fmtFrac(a2, 20, 2));
    setText('shzB0Val', fmtFrac(b0, 20, 2));
    setText('shzB1Val', fmtFrac(b1, 20, 2));

    setHtml('shzMatBox',
      `<strong>Kanonik Durum Matrisleri (L05):</strong>` +
      texBlock(`A = \\begin{bmatrix} 0 & 1 \\\\ ${f(-a2)} & ${f(-a1)} \\end{bmatrix}, \\; B = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}, \\; C = \\begin{bmatrix} ${f(c1)} & ${f(c2)} \\end{bmatrix}, \\; D = [${f(b0)}]`)
    );

    const detTex = `z^2 ${formatPolyTerm(a1, 'z', false)} ${formatPolyTerm(a2, '', false)}`;
    const czTex = `${formatPolyTerm(c2, 'z', true)}${formatPolyTerm(c1, '', Math.abs(c2) < 1e-9)}` || '0';
    const numPos = `${formatPolyTerm(b0, 'z^2', true)}${formatPolyTerm(b1, 'z', Math.abs(b0) < 1e-9)}` || '0';
    const numNeg = `${formatPolyTerm(b0, '', true)}${formatPolyTerm(b1, 'z^{-1}', Math.abs(b0) < 1e-9)}` || '0';
    const denNeg = `1 ${formatPolyTerm(a1, 'z^{-1}', false)} ${formatPolyTerm(a2, 'z^{-2}', false)}`;

    const steps = [
      {
        head: '(zI − A) matrisini oluşturma',
        note: 'Birim matris ' + texInline('zI') + '\'den ' + texInline('A') + ' çıkarılır:',
        tex: `zI - A = \\begin{bmatrix} z & -1 \\\\ ${f(a2)} & z ${formatPolyTerm(a1, '', false)} \\end{bmatrix}`
      },
      {
        head: 'Determinant ve ters matris (zI − A)⁻¹',
        note: '2×2 matrisin tersinde köşegenler yer değiştirir, yan köşegenlerin işareti değişir:',
        tex: `(zI - A)^{-1} = \\frac{1}{${detTex}} \\begin{bmatrix} z ${formatPolyTerm(a1, '', false)} & 1 \\\\ ${f(-a2)} & z \\end{bmatrix}`
      },
      {
        head: 'C(zI − A)⁻¹B çarpımı',
        note: texInline('B = [0,\\; 1]^T') + ' olduğundan ters matrisin yalnızca <strong>2. sütunu</strong> ' + texInline('[1,\\; z]^T') + ' seçilir ve ' + texInline('C = [c_1,\\; c_2]') + ' ile çarpılır:',
        tex: `C(zI - A)^{-1}B = \\frac{${czTex}}{${detTex}}`
      },
      {
        head: 'D ekleyerek H(z) sonucuna ulaşma (Fark denklemiyle birebir aynı!)',
        note: 'Payda eşitlemesi yapıldığında ' + texInline('c_1, c_2') + ' içindeki ' + texInline('-b_0 a_k') + ' terimleri ' + texInline('D = b_0') + ' ile tam sadeleşir:',
        tex: `H(z) = \\frac{${czTex}}{${detTex}} ${formatPolyTerm(b0, '', false)} = \\frac{${numPos}}{${detTex}} = \\frac{${numNeg}}{${denNeg}}`
      }
    ];

    setHtml('shzStepsBox',
      `<div class="exam-sol-label">H(z) = C(zI − A)⁻¹B + D Adım Adım Hesabı</div><ol class="solution-steps">` +
      steps.map((s) => `<li><span class="step-head">${s.head}</span>${s.note ? `<p class="step-note">${s.note}</p>` : ''}${s.tex ? texBlock(s.tex) : ''}</li>`).join('') +
      `</ol>`
    );
  }

  // ==========================================================================
  // TAB 4: SLIDE EXAMPLES & EXAM QUESTIONS (ARA SINAV S10–S19 + FINAL 2015 S1)
  // Detailed step-by-step verbal solutions matching the 3-tier hierarchy standard
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'exam',
      source: 'Ara Sınav S10',
      title: 'Doyumlu Rampa İşaretinin z-Dönüşümü',
      promptHtml: 'Parçalı tanımlı ayrık işaret ' + texInline('x(n)') + '\'nin z-dönüşümü ' + texInline('X(z)') + '\'yi ve yakınsama bölgesini (YB) bulunuz.',
      promptTex: 'x(n) = \\begin{cases} n, & 0 \\le n \\le N-1 \\\\ N, & n \\ge N \\end{cases}',
      hint: texInline('x(n)') + ' işaretini iki rampa farkı şeklinde yazın: ' + texInline('x(n) = n u(n) - (n-N)u(n-N)') + '! Böylece öteleme ve türev özellikleri tek satırda sonucu verir.',
      vizId: null,
      steps: [
        {
          head: 'Parçalı işareti iki ötelemeli rampa farkına ayırma',
          note: texInline('n \\ge N') + ' bölgesinde ' + texInline('n - (n-N) = N') + ' sabit kaldığına dikkat edin! Bu ayrıştırma parçalı toplamla uğraşmadan standart çiftleri kullanmamızı sağlar:',
          tex: 'x(n) = n\\,u(n) - (n - N)\\,u(n - N)'
        },
        {
          head: 'Birim rampa n u(n)\'nin z-dönüşümü (L07 Türev özelliği)',
          note: texInline('u(n) \\leftrightarrow \\frac{1}{1-z^{-1}}') + ' (' + texInline('|z|>1') + ') çiftine ' + texInline('-z\\frac{\\partial}{\\partial z}') + ' uygulanır:',
          tex: '\\mathcal{Z}\\{n\\,u(n)\\} = -z\\frac{\\partial}{\\partial z}\\left(\\frac{1}{1 - z^{-1}}\\right) = \\frac{z^{-1}}{(1 - z^{-1})^2}, \\qquad \\text{YB: } |z| > 1'
        },
        {
          head: 'Öteleme özelliği ile (n−N)u(n−N) terimi ve birleştirme',
          note: 'İkinci terim birincinin ' + texInline('N') + ' adım sağa ötelenmiş halidir, dolayısıyla ' + texInline('z^{-N}') + ' ile çarpılır. Ortak paranteze alınca sonuç çıkar:',
          tex: 'X(z) = \\frac{z^{-1}}{(1 - z^{-1})^2} - z^{-N}\\frac{z^{-1}}{(1 - z^{-1})^2} = \\frac{z^{-1}(1 - z^{-N})}{(1 - z^{-1})^2}, \\qquad \\text{YB: } |z| > 1'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S11',
      title: 'İşaret Değiştiren Üstel Dizinin z-Dönüşümü',
      promptHtml: texInline('x(n) = (-1)^n (2)^{-n} u(n)') + ' işaretinin z-dönüşümünü ve YB\'sini bulunuz.',
      promptTex: 'x(n) = (-1)^n (2)^{-n} u(n)',
      hint: 'Üsleri tek tabanda birleştirin: ' + texInline('(-1)^n 2^{-n} = \\left(-\\frac{1}{2}\\right)^n') + '.',
      vizId: null,
      steps: [
        {
          head: 'Üsleri tek bir αⁿ tabanında birleştirme',
          note: texInline('2^{-n} = (1/2)^n') + ' olduğundan ' + texInline('(-1)^n (1/2)^n = (-1/2)^n') + ' yazılır:',
          tex: 'x(n) = \\left(-\\frac{1}{2}\\right)^n u(n) \\implies \\alpha = -\\frac{1}{2}'
        },
        {
          head: 'Sağ taraflı temel üstel çiftini uygulama (L06 Örnek 9)',
          note: texInline('\\alpha^n u(n) \\leftrightarrow \\frac{1}{1 - \\alpha z^{-1}}') + ' ve ' + texInline('|z| > |\\alpha|') + ' formülünde ' + texInline('\\alpha = -\\frac{1}{2}') + ' yerine konur:',
          tex: 'X(z) = \\frac{1}{1 + \\frac{1}{2}z^{-1}}, \\qquad \\text{YB: } |z| > \\frac{1}{2}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S12',
      title: 'Ötelenmiş Sol Taraflı İşaretin z-Dönüşümü (İki Farklı Yol)',
      promptHtml: texInline('x(n) = \\left(\\frac{1}{2}\\right)^n u(-n+1)') + ' işaretinin z-dönüşümünü yakınsama bölgesi (YB) ile birlikte bulunuz.',
      promptTex: 'x(n) = \\left(\\frac{1}{2}\\right)^n u(-n+1)',
      hint: texInline('u(-n+1) = 1 \\iff n \\le 1') + '. Ya doğrudan toplamı ' + texInline('k = 1 - n') + ' dönüşümüyle hesaplayın ya da L07 Örnek 7\'deki gibi ' + texInline('(\\frac{1}{2})^n u(-n-1)') + ' işaretini 2 birim sağa öteleyin.',
      vizId: null,
      steps: [
        {
          head: 'İşaretin aktif olduğu indis aralığını belirleme',
          note: 'Birim basamak ' + texInline('u(-n+1)') + ', içi sıfır veya pozitifken 1 değerini alır: ' + texInline('-n + 1 \\ge 0 \\iff n \\le 1') + '. Yani işaret <strong>sol taraflıdır</strong> ve ' + texInline('n = 1, 0, -1, -2, \\dots') + ' noktalarında aktiftir:',
          tex: 'X(z) = \\sum_{n=-\\infty}^{1} \\left(\\frac{1}{2}\\right)^n z^{-n}'
        },
        {
          head: '1. Yol — Değişken değişimi (k = 1 − n) ile geometrik toplam',
          note: texInline('k = 1 - n \\implies n = 1 - k') + ' yazıldığında ' + texInline('n=1 \\to k=0') + ' ve ' + texInline('n=-\\infty \\to k=\\infty') + ' olur. Toplamın yakınsaması için ' + texInline('|2z| < 1 \\iff |z| < \\frac{1}{2}') + ' gerekir:',
          tex: 'X(z) = \\sum_{k=0}^{\\infty} \\left(\\frac{1}{2}\\right)^{1-k} z^{-(1-k)} = \\frac{1}{2}z^{-1} \\sum_{k=0}^{\\infty} (2z)^k = \\frac{\\frac{1}{2}z^{-1}}{1 - 2z}, \\qquad |z| < \\frac{1}{2}'
        },
        {
          head: '2. Yol — L07 Öteleme özelliği ile sağlama (Aynı sonuç!)',
          note: texInline('x_1(n) = (\\frac{1}{2})^n u(-n-1) \\leftrightarrow \\frac{-1}{1-\\frac{1}{2}z^{-1}}') + ' (' + texInline('|z|<\\frac{1}{2}') + ') biliniyor. ' + texInline('x(n) = (\\frac{1}{2})^2 x_1(n-2) = \\frac{1}{4} x_1(n-2)') + ' olduğundan ' + texInline('z^{-2}') + ' ile çarpılır; pay ve payda ' + texInline('-2z') + ' ile çarpılınca 1. yolla özdeş olduğu görülür:',
          tex: 'X(z) = \\frac{-\\frac{1}{4}z^{-2}}{1 - \\frac{1}{2}z^{-1}} = \\frac{\\frac{1}{2}z^{-1}}{1 - 2z}, \\qquad \\text{YB: } 0 < |z| < \\frac{1}{2}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S13 (a–c)',
      title: 'Giriş–Çıkış Çiftinden H(z), h(n) ve Fark Denklemi Bulma',
      promptHtml: 'DZD bir sisteme ' + texInline('x(n) = \\left(\\frac{1}{3}\\right)^n u(n) + 2^n u(-n-1)') + ' uygulandığında ' + texInline('y(n) = 5\\left(\\frac{1}{3}\\right)^n u(n) - 5\\left(\\frac{2}{3}\\right)^n u(n)') + ' elde ediliyorsa: (a) ' + texInline('H(z)') + ' ve YB\'yi, (b) ' + texInline('h(n)') + '\'yi, (c) fark denklemini bulunuz.',
      promptTex: 'H(z) = \\frac{Y(z)}{X(z)}',
      hint: 'Hem ' + texInline('X(z)') + ' hem ' + texInline('Y(z)') + '\'de payda eşitleyin; paylardaki ' + texInline('-\\frac{5}{3}z^{-1}') + ' ve paydalardaki ' + texInline('(1-\\frac{1}{3}z^{-1})') + ' tamamen sadeleşecektir!',
      vizId: 'zp:exam-s13',
      steps: [
        {
          head: 'X(z) ve YB_x hesabı (Çift taraflı giriş)',
          note: 'İkinci terim sol taraflı (' + texInline('+2^n u(-n-1)') + ') olduğundan başına eksi işareti gelir. Payda eşitlemesiyle:',
          tex: 'X(z) = \\frac{1}{1 - \\frac{1}{3}z^{-1}} - \\frac{1}{1 - 2z^{-1}} = \\frac{-\\frac{5}{3}z^{-1}}{\\left(1-\\frac{1}{3}z^{-1}\\right)(1 - 2z^{-1})}, \\qquad \\text{YB}_x: \\frac{1}{3} < |z| < 2'
        },
        {
          head: 'Y(z) ve YB_y hesabı (Sağ taraflı çıkış)',
          note: 'İki terim de ' + texInline('u(n)') + ' içerdiği için kesişim en büyük kutbun dışıdır (' + texInline('|z| > \\frac{2}{3}') + '):',
          tex: 'Y(z) = \\frac{5}{1 - \\frac{1}{3}z^{-1}} - \\frac{5}{1 - \\frac{2}{3}z^{-1}} = \\frac{-\\frac{5}{3}z^{-1}}{\\left(1-\\frac{1}{3}z^{-1}\\right)\\left(1-\\frac{2}{3}z^{-1}\\right)}, \\qquad \\text{YB}_y: |z| > \\frac{2}{3}'
        },
        {
          head: 'a) Transfer fonksiyonu H(z) = Y(z) / X(z) ve YB',
          note: texInline('-\\frac{5}{3}z^{-1}') + ' ve ' + texInline('(1-\\frac{1}{3}z^{-1})') + ' sadeleşir. Çıkışın YB\'si ' + texInline('|z|>\\frac{2}{3}') + ' olduğundan sistemin YB\'si de en dıştaki kutbun dışı ' + texInline('|z|>\\frac{2}{3}') + ' olur:',
          tex: 'H(z) = \\frac{1 - 2z^{-1}}{1 - \\frac{2}{3}z^{-1}}, \\qquad \\text{YB}_H: |z| > \\frac{2}{3}'
        },
        {
          head: 'b) Birim darbe cevabı h(n) (Öteleme özelliği ile)',
          note: texInline('H(z) = \\frac{1}{1-\\frac{2}{3}z^{-1}} - 2z^{-1}\\frac{1}{1-\\frac{2}{3}z^{-1}}') + ' ayrıştırılır ve ' + texInline('2\\left(\\frac{2}{3}\\right)^{n-1} = 2\\cdot\\frac{3}{2}\\left(\\frac{2}{3}\\right)^n = 3\\left(\\frac{2}{3}\\right)^n') + ' sadeleştirilir:',
          tex: 'h(n) = \\left(\\frac{2}{3}\\right)^n u(n) - 2\\left(\\frac{2}{3}\\right)^{n-1}u(n-1) = \\left(\\frac{2}{3}\\right)^n\\bigl(u(n) - 3u(n-1)\\bigr)'
        },
        {
          head: 'c) Fark denklemi (İçler-dışlar çarpımı ve ters z)',
          note: texInline('\\frac{Y(z)}{X(z)} = \\frac{1-2z^{-1}}{1-\\frac{2}{3}z^{-1}}') + ' ifadesinde içler-dışlar çarpımı yapılıp ' + texInline('z^{-1}') + ' bir birim gecikme olarak okunur:',
          tex: 'Y(z)\\left(1 - \\frac{2}{3}z^{-1}\\right) = X(z)(1 - 2z^{-1}) \\implies y(n) - \\frac{2}{3}y(n-1) = x(n) - 2x(n-1)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S14 (a–e)',
      title: 'Basamak Girişine Rampa Çıkışı Veren Sistemin Tam Analizi',
      promptHtml: 'DZD bir sistemin ' + texInline('x(n) = u(n)') + ' girişine cevabı ' + texInline('y(n) = n u(n)') + ' ise: (a) ' + texInline('H(z)') + ' ve YB, (b) ' + texInline('h(n)') + ', (c) fark denklemi, (d) kararlılık ve (e) nedenselliği bulunuz.',
      promptTex: 'x(n) = u(n) \\longrightarrow \\boxed{\\;H(z)\\;} \\longrightarrow y(n) = n\\,u(n)',
      hint: texInline('X(z) = \\frac{1}{1-z^{-1}}') + ' ve ' + texInline('Y(z) = \\frac{z^{-1}}{(1-z^{-1})^2}') + ' oranından ' + texInline('H(z)') + ' doğrudan gelir.',
      vizId: null,
      steps: [
        {
          head: 'a) H(z) = Y(z) / X(z) ve YB',
          note: 'Birim basamak ve birim rampanın z-dönüşümleri oranlanır:',
          tex: 'H(z) = \\frac{\\frac{z^{-1}}{(1-z^{-1})^2}}{\\frac{1}{1-z^{-1}}} = \\frac{z^{-1}}{1 - z^{-1}}, \\qquad \\text{YB: } |z| > 1'
        },
        {
          head: 'b) Birim darbe cevabı h(n) ve c) Fark denklemi',
          note: texInline('z^{-1}') + ' çarpanı ' + texInline('u(n)') + ' işaretini 1 adım sağa öteler. İçler-dışlar çarpımı fark denklemini verir:',
          tex: 'h(n) = u(n-1), \\qquad y(n) - y(n-1) = x(n-1)'
        },
        {
          head: 'd) Kararlılık ve e) Nedensellik kararı',
          note: 'Hem zaman domeninden hem de YB üzerinden aynı sonuca varılır: YB ' + texInline('|z|>1') + ' en dıştaki kutbun dışı olduğu için <strong>nedensel</strong>, fakat birim çemberi (' + texInline('|z|=1') + ') içermediği için <strong>kararsızdır</strong>:',
          tex: '\\sum_{n=-\\infty}^{\\infty}|h(n)| = \\sum_{n=1}^{\\infty} 1 = \\infty \\;(\\text{Kararsız}), \\qquad n < 0 \\implies h(n) = 0 \\;(\\text{Nedensel})'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S16',
      title: 'Gecikmeli Rampa–Üstel İşaretin z-Dönüşümü',
      promptHtml: texInline('x(n) = (n+1)a^n u(n-1)') + ' ayrık zaman işaretinin z-dönüşümünü yakınsama bölgesi (YB) ile bulunuz.',
      promptTex: 'x(n) = (n+1)a^n u(n-1)',
      hint: 'İfadeyi ' + texInline('n a^n u(n-1) + a^n u(n-1)') + ' şeklinde ayırın. ' + texInline('n=0') + ' iken ' + texInline('n a^n = 0') + ' olduğundan ' + texInline('n a^n u(n-1) = n a^n u(n)') + ' eşitliği işi çok kolaylaştırır!',
      vizId: null,
      steps: [
        {
          head: 'İşareti iki parçaya ayırma ve n = 0 kolaylığı',
          note: 'Parantezi dağıttığımızda ' + texInline('n a^n u(n-1)') + ' terimi ' + texInline('n=0') + ' noktasında zaten ' + texInline('0\\cdot a^0 = 0') + ' olduğu için ' + texInline('u(n-1)') + ' yerine ' + texInline('u(n)') + ' yazılabilir! İkinci terim ise ' + texInline('a \\cdot a^{n-1} u(n-1)') + ' şeklinde 1 adım ötelenmiş üsteldir:',
          tex: 'x(n) = n\\,a^n u(n) + a\\cdot a^{n-1} u(n-1)'
        },
        {
          head: 'Her iki parçanın ayrı ayrı z-dönüşümü',
          note: 'Birinciye z\'de türev, ikinciye zamanda öteleme özelliği uygulanır (ikisinin de YB\'si ' + texInline('|z| > |a|') + '):',
          tex: 'X_1(z) = \\frac{a z^{-1}}{(1 - a z^{-1})^2}, \\qquad X_2(z) = a\\,z^{-1}\\frac{1}{1 - a z^{-1}} = \\frac{a z^{-1}}{1 - a z^{-1}}'
        },
        {
          head: 'Payda eşitleme ve sade sonuç',
          tex: 'X(z) = \\frac{a z^{-1}}{(1 - a z^{-1})^2} + \\frac{a z^{-1}(1 - a z^{-1})}{(1 - a z^{-1})^2} = \\frac{a z^{-1}(2 - a z^{-1})}{(1 - a z^{-1})^2}, \\qquad \\text{YB: } |z| > |a|'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S17',
      title: 'Fark Denkleminden Transfer Fonksiyonu H(z) (Soru 7 Devamı)',
      promptHtml: 'Ara Sınav Soru 7\'de verilen ' + texInline('y(n) - 2y(n-1) + y(n-2) = x(n) + x(n-1)') + ' nedensel sisteminin transfer fonksiyonu ' + texInline('H(z)') + '\'yi ve YB\'sini bulunuz.',
      promptTex: 'y(n) - 2y(n-1) + y(n-2) = x(n) + x(n-1)',
      hint: 'Her ' + texInline('k') + ' birim gecikme ' + texInline('z^{-k}') + ' çarpanı getirir; paydayı tam kareye çevirin.',
      vizId: null,
      steps: [
        {
          head: 'İki tarafın z-dönüşümünü alma',
          note: 'Başlangıç koşulları sıfır kabul edilerek zamanda öteleme özelliği uygulanır:',
          tex: 'Y(z)(1 - 2z^{-1} + z^{-2}) = X(z)(1 + z^{-1})'
        },
        {
          head: 'H(z) = Y(z)/X(z) oranı ve nedensel YB',
          note: 'Payda ' + texInline('(1-z^{-1})^2') + ' olduğundan ' + texInline('z=1') + '\'de çift katlı kutup vardır; sistem nedensel olduğu için YB kutbun dışıdır:',
          tex: 'H(z) = \\frac{1 + z^{-1}}{(1 - z^{-1})^2}, \\qquad \\text{YB: } |z| > 1'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S18',
      title: 'Kutup–Sıfır Sadeleşmesiyle Genişleyen Yakınsama Bölgesi',
      promptHtml: 'Girişin z-dönüşümü ' + texInline('X(z)') + ' (' + texInline('\\frac{1}{5} < |z| < 3') + ') ve sistemin transfer fonksiyonu ' + texInline('H(z)') + ' (' + texInline('|z| > \\frac{1}{3}') + ') veriliyor. Çıkışın z-dönüşümü ' + texInline('Y(z)') + '\'yi ve <strong>gerçek YB\'sini</strong> bulunuz.',
      promptTex: 'X(z) = \\frac{1}{\\left(1-\\frac{1}{5}z^{-1}\\right)(1+3z^{-1})}, \\qquad H(z) = \\frac{1+3z^{-1}}{1+\\frac{1}{3}z^{-1}}',
      hint: texInline('Y(z) = X(z)H(z)') + ' çarpımında ' + texInline('(1+3z^{-1})') + ' çarpanı sadeleşir! Kutup ' + texInline('z=-3') + ' ortadan kalktığı için üst sınır ' + texInline('|z|<3') + ' de kalkar!',
      vizId: 'zp:exam-s18',
      steps: [
        {
          head: 'Y(z) = X(z) H(z) çarpımı ve sadeleştirme',
          note: texInline('H(z)') + '\'nin payındaki ' + texInline('(1+3z^{-1})') + ' sıfırı, ' + texInline('X(z)') + '\'nin paydasındaki ' + texInline('(1+3z^{-1})') + ' kutbunu tamamen yok eder:',
          tex: 'Y(z) = \\frac{1}{\\left(1-\\frac{1}{5}z^{-1}\\right)\\cancel{(1+3z^{-1})}} \\cdot \\frac{\\cancel{1+3z^{-1}}}{1+\\frac{1}{3}z^{-1}} = \\frac{1}{\\left(1-\\frac{1}{5}z^{-1}\\right)\\left(1+\\frac{1}{3}z^{-1}\\right)}'
        },
        {
          head: 'Kesişim ve sadeleşme sonrası YB genişlemesi',
          note: 'Başlangıç kesişimi ' + texInline('(\\frac{1}{5} < |z| < 3) \\cap (|z| > \\frac{1}{3}) = (\\frac{1}{3} < |z| < 3)') + ' olur. Ancak üst sınırı koyan ' + texInline('z = -3') + ' kutbu sadeleştiği için YB sonsuza kadar genişler:',
          tex: 'Y(z) = \\frac{1}{\\left(1-\\frac{1}{5}z^{-1}\\right)\\left(1+\\frac{1}{3}z^{-1}\\right)}, \\qquad \\text{YB}_Y: |z| > \\frac{1}{3}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S19',
      title: 'z-Dönüşümü Kullanarak Sistem Çıkışı Bulma',
      promptHtml: 'Birim darbe cevabı ' + texInline('h(n) = (0{,}5)^n u(n)') + ' olan DZD sisteme ' + texInline('x(n) = \\delta(n-3)') + ' girişi uygulandığında çıkışı z-dönüşümüyle bulunuz.',
      promptTex: 'h(n) = \\left(\\frac{1}{2}\\right)^n u(n), \\qquad x(n) = \\delta(n-3)',
      hint: texInline('Y(z) = X(z)H(z) = z^{-3} H(z)') + ' ifadesinin ters z-dönüşümü öteleme özelliğidir.',
      vizId: null,
      steps: [
        {
          head: 'H(z) ve X(z) dönüşümleri',
          note: texInline('\\delta(n-3)') + ' girişinin dönüşümü ' + texInline('z^{-3}') + ' (' + texInline('|z|\\neq 0') + ') olur:',
          tex: 'H(z) = \\frac{1}{1 - \\frac{1}{2}z^{-1}} \\;\\left(|z|>\\frac{1}{2}\\right), \\qquad X(z) = z^{-3} \\;(|z|\\neq 0)'
        },
        {
          head: 'Çarpım ve ters z-dönüşümü',
          note: 'Zamanda öteleme özelliği gereği ' + texInline('z^{-3}H(z)') + ' ifadesinin tersi ' + texInline('h(n-3)') + ' olur:',
          tex: 'Y(z) = \\frac{z^{-3}}{1 - \\frac{1}{2}z^{-1}} \\;\\left(|z|>\\frac{1}{2}\\right) \\implies y(n) = \\left(\\frac{1}{2}\\right)^{n-3} u(n-3)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Final 2015 S1',
      title: 'Kararlı ve Nedensel Olmayan Geri Beslemeli Sistem Tasarımı',
      promptHtml: 'Geri besleme diyagramı ' + texInline('y(n) = x(n) + k\\,y(n-1)') + ' olan sistemin <strong>kararlı</strong> olması ve <strong>nedensel olmaması</strong> için gerekli YB\'yi, ' + texInline('k') + ' değer aralığını ve ' + texInline('k=2') + ' için ' + texInline('h(n)') + '\'yi bulunuz.',
      promptTex: 'y(n) - k\\,y(n-1) = x(n) \\implies H(z) = \\frac{1}{1 - k z^{-1}}',
      hint: 'Nedensel olmamak için YB kutbun <strong>içi</strong> (' + texInline('|z|<|k|') + '), kararlı olmak için birim çember ' + texInline('|z|=1') + ' bu bölgenin <strong>içinde</strong> olmalıdır!',
      vizId: 'zp:final-2015',
      steps: [
        {
          head: 'Transfer fonksiyonu H(z) ve kutup',
          note: 'Diyagram denklemi ' + texInline('y(n) = x(n) + k y(n-1)') + ' olduğundan tek kutup ' + texInline('z = k') + ' noktasındadır:',
          tex: 'H(z) = \\frac{1}{1 - k z^{-1}}'
        },
        {
          head: 'Nedensel olmama ve kararlılık şartlarının birleştirilmesi',
          note: '1) Nedensel <strong>olmaması</strong> için YB kutbun dışı (' + texInline('|z|>|k|') + ') olamaz; dolayısıyla iç bölge ' + texInline('|z| < |k|') + ' seçilmelidir.<br/>2) <strong>Kararlı</strong> olması için birim çember ' + texInline('|z|=1') + ' bu iç bölgeye sığmalıdır:',
          tex: '\\text{YB: } |z| < |k| \\quad \\text{ve} \\quad 1 < |k| \\implies |k| > 1'
        },
        {
          head: 'k = 2 için birim darbe cevabı h(n)',
          note: texInline('|k|=2>1') + ' şartı sağlanır; YB ' + texInline('|z|<2') + ' sol taraflı bölge olduğundan ters z başına eksi işareti alır:',
          tex: 'H(z) = \\frac{1}{1 - 2z^{-1}}, \\; |z| < 2 \\implies h(n) = -2^n u(-n-1)'
        }
      ]
    },
    {
      category: 'l06',
      source: 'Slayt L06 · Örnek 1–3',
      title: 'Sonlu (Sınırlı) Dizilerin z-Dönüşümü — Sağ, Sol ve Çift Taraflı',
      promptHtml: 'L06 slaytlarındaki üç sonlu dizi için (altı çizili eleman ' + texInline('n=0') + ' noktasıdır) z-dönüşümünü ve YB\'sini bulunuz.',
      promptTex: '\\begin{aligned} x_1(n) &= \\{\\underline{1}, 2, 5, 7, 0, 1\\}, \\qquad x_2(n) = \\{1, 2, 5, 7, 0, \\underline{1}\\}, \\qquad x_3(n) = \\{1, 2, 5, \\underline{7}, 0, 1\\} \\end{aligned}',
      hint: 'Negatif üs ' + texInline('z^{-k}') + ' paydaya ' + texInline('z^k') + ' koyduğu için ' + texInline('z=0') + '\'ı yasaklar; pozitif üs ' + texInline('z^{+k}') + ' ise ' + texInline('|z|=\\infty') + '\'u yasaklar.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 1 (S. 12–20) — Sağ taraflı sınırlı dizi',
          note: 'İndisler ' + texInline('n = 0, 1, 2, 3, 4, 5') + ' şeklindedir. Yalnız negatif üsler oluştuğu için ' + texInline('z = 0') + ' haricinde her yerde yakınsar:',
          tex: 'X_1(z) = 1 + 2z^{-1} + 5z^{-2} + 7z^{-3} + z^{-5}, \\qquad \\text{YB: } |z| \\neq 0'
        },
        {
          head: 'Örnek 2 (S. 21–29) — Sol taraflı sınırlı dizi',
          note: 'Son eleman ' + texInline('n=0') + ' olduğu için indisler ' + texInline('n = -5, -4, -3, -2, -1, 0') + ' olur ve ' + texInline('z^{-(-k)} = z^{+k}') + ' pozitif üsler gelir. Bu yüzden sonsuz hariç tüm düzlemde yakınsar:',
          tex: 'X_2(z) = z^5 + 2z^4 + 5z^3 + 7z^2 + 1, \\qquad \\text{YB: } |z| \\neq \\infty'
        },
        {
          head: 'Örnek 3 (S. 30–38) — Çift taraflı sınırlı dizi',
          note: 'İndisler ' + texInline('n = -3, -2, -1, 0, 1, 2') + ' aralığındadır. Hem pozitif hem negatif üs bulunduğundan hem ' + texInline('z=0') + ' hem ' + texInline('|z|=\\infty') + ' dışlanır:',
          tex: 'X_3(z) = z^3 + 2z^2 + 5z + 7 + z^{-2}, \\qquad \\text{YB: } |z| \\neq 0 \\cap |z| \\neq \\infty'
        }
      ]
    },
    {
      category: 'l06',
      source: 'Slayt L06 · Örnek 4–6',
      title: 'Birim Darbe ve Ötelenmiş Birim Darbelerin z-Dönüşümü',
      promptHtml: texInline('\\delta(n)') + ', ' + texInline('\\delta(n-k)') + ' (' + texInline('k>0') + ') ve ' + texInline('\\delta(n+k)') + ' (' + texInline('k>0') + ') işaretlerinin z-dönüşümlerini ve YB\'lerini bulunuz.',
      promptTex: 'x_4(n) = \\delta(n), \\qquad x_5(n) = \\delta(n-k), \\qquad x_6(n) = \\delta(n+k) \\quad (k > 0)',
      hint: 'Toplam içinde yalnız darbenin sıfır olmadığı tek bir ' + texInline('n') + ' terimi hayatta kalır.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 4 (S. 43–48) — Birim darbe δ(n)',
          note: 'Yalnız ' + texInline('n=0') + ' terimi kalır: ' + texInline('1\\cdot z^0 = 1') + '. Hiçbir ' + texInline('z') + ' paydada veya pozitif üste geçmediğinden tüm karmaşık düzlemde yakınsar:',
          tex: '\\mathcal{Z}\\{\\delta(n)\\} = 1, \\qquad \\text{YB: Tüm karmaşık düzlem}'
        },
        {
          head: 'Örnek 5 (S. 49–54) — Gecikmeli darbe δ(n − k), k > 0',
          note: 'Darbe yalnız ' + texInline('n = k > 0') + ' noktasında 1 olduğu için tek terim ' + texInline('z^{-k} = 1/z^k') + ' kalır:',
          tex: '\\mathcal{Z}\\{\\delta(n-k)\\} = z^{-k}, \\qquad \\text{YB: } |z| \\neq 0'
        },
        {
          head: 'Örnek 6 (S. 55–59) — İleri alınmış darbe δ(n + k), k > 0',
          note: 'Darbe yalnız ' + texInline('n = -k < 0') + ' noktasında 1 olduğu için tek terim ' + texInline('z^{-(-k)} = z^k') + ' kalır:',
          tex: '\\mathcal{Z}\\{\\delta(n+k)\\} = z^k, \\qquad \\text{YB: } |z| \\neq \\infty'
        }
      ]
    },
    {
      category: 'l06',
      source: 'Slayt L06 · Örnek 7–10',
      title: 'Sağ Taraflı Sınırsız Üstel İşaretler ve İşaret Varyasyonları',
      promptHtml: 'Tabanı ' + texInline('\\pm\\frac{1}{2}') + ' ve ön işareti ' + texInline('\\pm 1') + ' olan 4 sağ taraflı işaretin z-dönüşümü ve YB\'lerini karşılaştırınız (L06 S. 76–87).',
      promptTex: 'x_7 = \\left(\\frac{1}{2}\\right)^n u(n), \\; x_8 = -\\left(\\frac{1}{2}\\right)^n u(n), \\; x_9 = \\left(-\\frac{1}{2}\\right)^n u(n), \\; x_{10} = -\\left(-\\frac{1}{2}\\right)^n u(n)',
      hint: 'Dördünde de ' + texInline('|\\alpha| = \\frac{1}{2}') + ' olduğundan YB daima ' + texInline('|z| > \\frac{1}{2}') + ' olur; ön eksi paya, tabandaki eksi ise paydadaki ' + texInline('1 - \\alpha z^{-1}') + ' içine gider.',
      vizId: null,
      steps: [
        {
          head: 'Temel sağ taraflı geometrik seri kuralı',
          note: texInline('\\sum_{n=0}^{\\infty}(\\alpha z^{-1})^n = \\frac{1}{1 - \\alpha z^{-1}}') + ' toplamı ' + texInline('|\\alpha z^{-1}| < 1 \\iff |z| > |\\alpha|') + ' bölgesinde yakınsar.',
          tex: '\\alpha^n u(n) \\xleftrightarrow{\\mathcal{Z}} \\frac{1}{1 - \\alpha z^{-1}}, \\qquad \\text{YB: } |z| > |\\alpha|'
        },
        {
          head: 'Örnek 7–10 sonuçlarının karşılaştırması',
          note: 'Taban negatif (' + texInline('\\alpha = -\\frac{1}{2}') + ') olduğunda payda ' + texInline('1 - (-\\frac{1}{2})z^{-1} = 1 + \\frac{1}{2}z^{-1}') + ' olur; ön işaret doğrudan paydaki 1\'i ' + texInline('-1') + ' yapar:',
          tex: '\\begin{aligned} X_7(z) &= \\frac{1}{1 - \\frac{1}{2}z^{-1}}, & X_8(z) &= \\frac{-1}{1 - \\frac{1}{2}z^{-1}} \\\\[5pt] X_9(z) &= \\frac{1}{1 + \\frac{1}{2}z^{-1}}, & X_{10}(z) &= \\frac{-1}{1 + \\frac{1}{2}z^{-1}} \\qquad \\left(\\text{Hepsinde YB: } |z| > \\frac{1}{2}\\right) \\end{aligned}'
        }
      ]
    },
    {
      category: 'l06',
      source: 'Slayt L06 · Örnek 11–14',
      title: 'Sol Taraflı Sınırsız Üstel İşaretler ve Eksi İşareti Kuralı',
      promptHtml: 'Sol taraflı ' + texInline('\\pm(\\pm\\frac{1}{2})^n u(-n-1)') + ' işaretlerinin z-dönüşümü ve YB\'lerini bulunuz (L06 S. 109–120).',
      promptTex: 'x_{11} = \\left(\\frac{1}{2}\\right)^n u(-n-1), \\; x_{12} = -\\left(\\frac{1}{2}\\right)^n u(-n-1), \\; x_{13} = \\left(-\\frac{1}{2}\\right)^n u(-n-1), \\; x_{14} = -\\left(-\\frac{1}{2}\\right)^n u(-n-1)',
      hint: 'Sol taraflı toplam ' + texInline('n=-1') + '\'den ' + texInline('-\\infty') + '\'a gider; ' + texInline('\\beta^n u(-n-1) \\leftrightarrow \\frac{-1}{1-\\beta z^{-1}}') + ' (paydaki eksiye dikkat!) ve YB iç bölgedir (' + texInline('|z|<|\\beta|') + ').',
      vizId: null,
      steps: [
        {
          head: 'Sol taraflı geometrik seri türetimi (m = −n)',
          note: texInline('\\sum_{n=-\\infty}^{-1} \\beta^n z^{-n} = \\sum_{m=1}^{\\infty} (\\beta^{-1}z)^m = \\frac{\\beta^{-1}z}{1 - \\beta^{-1}z} = \\frac{-1}{1 - \\beta z^{-1}}') + ' (' + texInline('|\\beta^{-1}z|<1 \\iff |z|<|\\beta|') + '). Bu yüzden ' + texInline('+\\beta^n u(-n-1)') + ' payda <strong>eksi</strong> üretir, ' + texInline('-\\beta^n u(-n-1)') + ' ise <strong>artı</strong> üretir:',
          tex: '\\beta^n u(-n-1) \\xleftrightarrow{\\mathcal{Z}} \\frac{-1}{1 - \\beta z^{-1}}, \\qquad \\text{YB: } |z| < |\\beta|'
        },
        {
          head: 'Örnek 11–14 sonuçları',
          tex: '\\begin{aligned} X_{11}(z) &= \\frac{-1}{1 - \\frac{1}{2}z^{-1}}, & X_{12}(z) &= \\frac{1}{1 - \\frac{1}{2}z^{-1}} \\\\[5pt] X_{13}(z) &= \\frac{-1}{1 + \\frac{1}{2}z^{-1}}, & X_{14}(z) &= \\frac{1}{1 + \\frac{1}{2}z^{-1}} \\qquad \\left(\\text{Hepsinde YB: } |z| < \\frac{1}{2}\\right) \\end{aligned}'
        }
      ]
    },
    {
      category: 'l06',
      source: 'Slayt L06 · Örnek 15–18',
      title: 'Çift Taraflı Sınırsız İşaretler ve Halka YB (½ < |z| < 2)',
      promptHtml: 'Sağ taraflı (' + texInline('|\\alpha|=\\frac{1}{2}') + ') ve sol taraflı (' + texInline('|\\beta|=2') + ') bileşenlerin toplamından oluşan 4 çift taraflı işareti (L06 S. 138–149) çözünüz.',
      promptTex: 'x_{15}(n) = \\left(\\frac{1}{2}\\right)^n u(n) + 2^n u(-n-1), \\qquad x_{17}(n) = \\left(-\\frac{1}{2}\\right)^n u(n) + (-2)^n u(-n-1)',
      hint: 'Sağ kısım ' + texInline('|z| > \\frac{1}{2}') + ', sol kısım ' + texInline('|z| < 2') + ' ister; ' + texInline('\\frac{1}{2} < 2') + ' olduğundan ortak kesişim halka bölgesidir!',
      vizId: 'zp:l06-ex15',
      steps: [
        {
          head: 'Kesişim (Halka YB) kontrolü',
          note: texInline('|\\alpha| = \\frac{1}{2} < |\\beta| = 2') + ' şartı sağlandığı için iki bölgenin kesişimi boş değildir ve halka oluşturur:',
          tex: '\\text{YB} = \\left(|z| > \\frac{1}{2}\\right) \\cap (|z| < 2) = \\left\\{\\frac{1}{2} < |z| < 2\\right\\}'
        },
        {
          head: 'Örnek 15–18 dönüşüm sonuçları',
          note: 'Sol taraflı ' + texInline('+\\beta^n u(-n-1)') + ' teriminin eksi, ' + texInline('-\\beta^n u(-n-1)') + ' teriminin artı verdiğine dikkat ederek dört durum yazılır:',
          tex: '\\begin{aligned} X_{15}(z) &= \\frac{1}{1-\\frac{1}{2}z^{-1}} - \\frac{1}{1-2z^{-1}}, & X_{16}(z) &= \\frac{-1}{1-\\frac{1}{2}z^{-1}} + \\frac{1}{1-2z^{-1}} \\\\[5pt] X_{17}(z) &= \\frac{1}{1+\\frac{1}{2}z^{-1}} - \\frac{1}{1+2z^{-1}}, & X_{18}(z) &= \\frac{-1}{1+\\frac{1}{2}z^{-1}} + \\frac{1}{1+2z^{-1}} \\end{aligned}'
        }
      ]
    },
    {
      category: 'l07',
      source: 'Slayt L07 · Örnek 1 & 2',
      title: 'Doğrusallık ve Euler ile cos(ω₀n)u(n) z-Dönüşümü',
      promptHtml: 'Doğrusallık özelliğini kullanarak (Örnek 1) ' + texInline('x_1(n) = (3\\cdot 2^n - 4\\cdot 3^n)u(n)') + ' ve (Örnek 2) ' + texInline('x_2(n) = \\cos(\\omega_0 n)u(n)') + ' işaretlerinin z-dönüşümlerini bulunuz.',
      promptTex: 'x_1(n) = (3\\cdot 2^n - 4\\cdot 3^n)u(n), \\qquad x_2(n) = \\cos(\\omega_0 n)u(n)',
      hint: 'Kosinüsü Euler ile ' + texInline('\\frac{1}{2}(e^{j\\omega_0})^n + \\frac{1}{2}(e^{-j\\omega_0})^n') + ' yazın; ' + texInline('|e^{\\pm j\\omega_0}| = 1') + ' olduğundan YB ' + texInline('|z|>1') + ' olur.',
      vizId: null,
      steps: [
        {
          head: 'L07 Örnek 1 (S. 8–19) — Doğrusallık ve YB kesişimi',
          note: 'İlk terim ' + texInline('|z|>2') + ', ikinci terim ' + texInline('|z|>3') + ' ister; ikisinin ortak kesişimi daha büyük yarıçapın dışıdır:',
          tex: 'X_1(z) = \\frac{3}{1 - 2z^{-1}} - \\frac{4}{1 - 3z^{-1}}, \\qquad \\text{YB: } (|z|>2) \\cap (|z|>3) = |z| > 3'
        },
        {
          head: 'L07 Örnek 2 (S. 20–33) — Euler açılımı ile cos(ω₀n)u(n)',
          note: texInline('\\cos(\\omega_0 n)u(n) = \\frac{1}{2}(e^{j\\omega_0})^n u(n) + \\frac{1}{2}(e^{-j\\omega_0})^n u(n)') + ' yazılır. İki kutbun da genliği ' + texInline('|e^{\\pm j\\omega_0}|=1') + ' olduğu için YB ' + texInline('|z|>1') + ' olur:',
          tex: 'X_2(z) = \\frac{1/2}{1 - e^{j\\omega_0}z^{-1}} + \\frac{1/2}{1 - e^{-j\\omega_0}z^{-1}} = \\frac{1 - \\cos(\\omega_0)z^{-1}}{1 - 2\\cos(\\omega_0)z^{-1} + z^{-2}}, \\qquad \\text{YB: } |z| > 1'
        }
      ]
    },
    {
      category: 'l07',
      source: 'Slayt L07 · Örnek 3–6',
      title: 'Zamanda Öteleme, z\'de Ölçekleme ve Zamanda Ters Çevirme',
      promptHtml: 'Referans işaret ' + texInline('x(n) = (\\frac{1}{2})^n u(n) \\leftrightarrow \\frac{1}{1-\\frac{1}{2}z^{-1}}') + ' (' + texInline('|z|>\\frac{1}{2}') + ') üzerinden L07 Örnek 3, 4, 5 ve 6\'yı özelliklerle çözünüz.',
      promptTex: 'x_1 = 4\\left(\\frac{1}{2}\\right)^n u(n-2), \\; x_2 = \\left(\\frac{1}{2}\\right)^n u(n-2), \\; x_3 = (-4)^n\\left(\\frac{1}{2}\\right)^n u(n), \\; x_4 = 2^n u(-n)',
      hint: 'Üssü ve basamağı aynı gecikmede (' + texInline('n-2') + ') eşitlemek için ' + texInline('(\\frac{1}{2})^n = (\\frac{1}{2})^2(\\frac{1}{2})^{n-2} = \\frac{1}{4}(\\frac{1}{2})^{n-2}') + ' yazın.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 3 & 4 (S. 37–49) — Zamanda Öteleme',
          note: texInline('x(n-2) = (\\frac{1}{2})^{n-2}u(n-2) = 4(\\frac{1}{2})^n u(n-2) = x_1(n)') + ' ve dolayısıyla ' + texInline('x_2(n) = \\frac{1}{4}x(n-2)') + ' olur. Öteleme özelliği ' + texInline('z^{-2}') + ' çarpanı getirir:',
          tex: 'X_1(z) = \\frac{z^{-2}}{1 - \\frac{1}{2}z^{-1}}, \\qquad X_2(z) = \\frac{\\frac{1}{4}z^{-2}}{1 - \\frac{1}{2}z^{-1}}, \\qquad \\text{YB: } |z| > \\frac{1}{2}'
        },
        {
          head: 'Örnek 5 (S. 52–57) — z-Domeninde Ölçekleme (a = −4)',
          note: texInline('a^n x(n) \\leftrightarrow X(a^{-1}z)') + ' kuralında ' + texInline('z \\to -\\frac{1}{4}z') + ' konur; YB sınırı ' + texInline('|-4|\\cdot\\frac{1}{2} = 2') + ' olur:',
          tex: 'X_3(z) = X\\left(-\\frac{1}{4}z\\right) = \\frac{1}{1 - \\frac{1}{2}(-\\frac{1}{4}z)^{-1}} = \\frac{1}{1 + 2z^{-1}}, \\qquad \\text{YB: } |z| > 2'
        },
        {
          head: 'Örnek 6 (S. 60–64) — Zamanda Ters Çevirme x(−n)',
          note: texInline('2^n u(-n) = (\\frac{1}{2})^{-n}u(-n) = x(-n)') + ' olduğundan ' + texInline('X(z^{-1})') + ' alınır ve YB ters döner (' + texInline('|z| > \\frac{1}{2} \\to |z| < 2') + '):',
          tex: 'X_4(z) = X(z^{-1}) = \\frac{1}{1 - \\frac{1}{2}z}, \\qquad \\text{YB: } |z| < 2'
        }
      ]
    },
    {
      category: 'l07',
      source: 'Slayt L07 · Örnek 7 & 8',
      title: 'Karma Dönüşüm 2ⁿu(−n+3) (2 Yol) ve z\'de Türev n·2ⁿu(−n+3)',
      promptHtml: 'L07 Örnek 7 (S. 65–84): ' + texInline('x(n) = 2^n u(-n+3)') + ' işaretinin z-dönüşümünü iki yolla bulunuz; ardından Örnek 8 (S. 86–89): ' + texInline('n\\cdot 2^n u(-n+3)') + ' işaretini z\'de türevle hesaplayınız.',
      promptTex: 'x_7(n) = 2^n u(-n+3), \\qquad x_8(n) = n\\,2^n u(-n+3)',
      hint: 'Örnek 7\'de hem ' + texInline('2^n u(-n)') + '\'yi 3 sağa öteleyerek hem de ' + texInline('2^n u(-n-1)') + '\'i 4 sağa öteleyerek birbirine cebirsel olarak özdeş iki form elde edilir.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 7 (1. ve 2. Yol) — 2ⁿu(−n+3) dönüşümü',
          note: '1. Yol: ' + texInline('x_a(n) = 2^n u(-n) \\leftrightarrow \\frac{1}{1-\\frac{1}{2}z}') + ' işaretini ' + texInline('n-3') + ' öteleyip ' + texInline('2^3=8') + ' ile çarpıyoruz. 2. Yol: ' + texInline('x_b(n) = 2^n u(-n-1) \\leftrightarrow \\frac{-1}{1-2z^{-1}}') + ' işaretini ' + texInline('n-4') + ' öteleyip ' + texInline('2^4=16') + ' ile çarpıyoruz (pay/payda ' + texInline('-2z^{-1}') + ' ile genişletilince birebir aynı!):',
          tex: 'X_7(z) = \\frac{8z^{-3}}{1 - \\frac{1}{2}z} = \\frac{-16z^{-4}}{1 - 2z^{-1}}, \\qquad \\text{YB: } 0 < |z| < 2'
        },
        {
          head: 'Örnek 8 — z\'de türev özelliği (−z · ∂X₇/∂z)',
          note: 'Bölüm türevi uygulanır: ' + texInline('\\frac{\\partial}{\\partial z}\\left(\\frac{-16z^{-4}}{1-2z^{-1}}\\right) = \\frac{64z^{-5}(1-2z^{-1}) - (-16z^{-4})(2z^{-2})}{(1-2z^{-1})^2} = \\frac{64z^{-5} - 96z^{-6}}{(1-2z^{-1})^2}') + '. Ardından ' + texInline('-z') + ' ile çarpılır (not: slaytta dizgi hatasıyla 106 yazılmış olsa da doğru katsayı 96\'dır):',
          tex: 'X_8(z) = -z\\,\\frac{64z^{-5} - 96z^{-6}}{(1 - 2z^{-1})^2} = \\frac{96z^{-5} - 64z^{-4}}{(1 - 2z^{-1})^2}, \\qquad \\text{YB: } 0 < |z| < 2'
        }
      ]
    },
    {
      category: 'l07',
      source: 'Slayt L07 · Örnek 9–12',
      title: 'Çift Taraflı Türev |n|(½)^|n|, Logaritmik 1/n·u(n−1) ve Konvolüsyon Özelliği',
      promptHtml: 'L07\'nin son üç örneğini çözünüz: Örnek 9 (' + texInline('|n|(\\frac{1}{2})^{|n|}') + '), Örnek 10 (' + texInline('\\frac{1}{n}u(n-1)') + ') ve Örnek 11/12 (L03 Örnek 2\'nin z-domeninde çarpımla çözümü).',
      promptTex: 'x_9(n) = |n|\\left(\\frac{1}{2}\\right)^{|n|}, \\qquad x_{10}(n) = \\frac{1}{n}u(n-1)',
      hint: 'Örnek 9\'da ' + texInline('n\\ge 0') + ' ve ' + texInline('n\\le -1') + ' olarak ikiye bölün; Örnek 10\'da ' + texInline('n x(n) = u(n-1)') + ' yazıp her iki tarafı integre edin.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 9 (S. 90–99) — |n|(½)^|n|',
          note: texInline('n \\ge 0') + ' için ' + texInline('n(\\frac{1}{2})^n u(n)') + ', ' + texInline('n \\le -1') + ' için ' + texInline('(-n)(\\frac{1}{2})^{-n}u(-n-1) = n(-2^n u(-n-1))') + ' yazılır ve iki parçaya ayrı ayrı türev özelliği uygulanır:',
          tex: 'X_9(z) = \\frac{\\frac{1}{2}z^{-1}}{\\left(1 - \\frac{1}{2}z^{-1}\\right)^2} + \\frac{2z^{-1}}{(1 - 2z^{-1})^2}, \\qquad \\text{YB: } \\frac{1}{2} < |z| < 2'
        },
        {
          head: 'Örnek 10 (S. 100–108) — Ters türev (İntegral) ile 1/n·u(n−1)',
          note: texInline('n x_{10}(n) = u(n-1) \\leftrightarrow \\frac{z^{-1}}{1-z^{-1}}') + ' olduğundan ' + texInline('-z\\frac{\\partial X_{10}}{\\partial z} = \\frac{z^{-1}}{1-z^{-1}} \\implies \\frac{\\partial X_{10}}{\\partial z} = -\\frac{z^{-2}}{1-z^{-1}}') + ' elde edilip integre edilir:',
          tex: 'X_{10}(z) = -\\int \\frac{z^{-2}}{1 - z^{-1}}\\,dz = -\\ln(1 - z^{-1}), \\qquad \\text{YB: } |z| > 1'
        },
        {
          head: 'Örnek 11 / 12 (S. 115–125) — Konvolüsyon özelliği Y(z) = X(z)H(z)',
          note: 'L03 Örnek 2\'deki sonlu diziler (' + texInline('x[0..4]=1') + ', ' + texInline('h[0..6]=\\alpha^n') + ') geometrik seriyle z-domenine alınıp doğrudan çarpılır:',
          tex: 'X(z) = \\frac{1-z^{-5}}{1-z^{-1}}, \\quad H(z) = \\frac{1-\\alpha^7 z^{-7}}{1-\\alpha z^{-1}} \\implies Y(z) = \\frac{1 - z^{-5} - \\alpha^7 z^{-7} + \\alpha^7 z^{-12}}{(1-z^{-1})(1-\\alpha z^{-1})}, \\quad |z| \\neq 0'
        }
      ]
    },
    {
      category: 'l08',
      source: 'Slayt L08 · Örnek 1–3',
      title: 'Ters z-Dönüşümü: Residü ve Kuvvet Serisi Yöntemiyle 1/(1 − az⁻¹)',
      promptHtml: texInline('X(z) = \\frac{1}{1 - a z^{-1}}') + ' ifadesinin ters z-dönüşümünü (Örnek 1) Residü yöntemiyle ve (Örnek 2–3) hem ' + texInline('|z|>|a|') + ' hem ' + texInline('|z|<|a|') + ' için Kuvvet Serisi (uzun bölme) ile bulunuz.',
      promptTex: 'X(z) = \\frac{1}{1 - a z^{-1}} = \\frac{z}{z - a}',
      hint: 'Residüde ' + texInline('X(z)z^{n-1} = \\frac{z^n}{z-a}') + ' oluşturulur; ' + texInline('n<0') + ' iken ' + texInline('z=0') + '\'da da kutup doğar ve iki residü birbirini götürür!',
      vizId: null,
      steps: [
        {
          head: 'Örnek 1 (S. 11–38) — Residü Yöntemi',
          note: texInline('n \\ge 0') + ' için tek kutup ' + texInline('z=a') + '\'dadır: ' + texInline('\\operatorname{Res}_{z=a} = \\left.(z-a)\\frac{z^n}{z-a}\\right|_{z=a} = a^n') + '. ' + texInline('n = -1') + ' için ' + texInline('\\frac{1}{z(z-a)}') + ' ifadesinde ' + texInline('\\operatorname{Res}_{z=a} = a^{-1}') + ' ve ' + texInline('\\operatorname{Res}_{z=0} = -a^{-1}') + ' toplamı 0 verir; benzer şekilde tüm ' + texInline('n<0') + ' için 0 çıkar:',
          tex: 'x(n) = a^n u(n)'
        },
        {
          head: 'Örnek 2 (S. 44–61) — Kuvvet serisi (YB: |z| > |a|)',
          note: 'YB dış bölge olduğu için büyük dereceli terimden (' + texInline('1') + ') bölme yapılır ve ' + texInline('z^-') + ' serisi elde edilir:',
          tex: '\\frac{1}{1 - a z^{-1}} = 1 + a z^{-1} + a^2 z^{-2} + \\cdots = \\sum_{n=0}^{\\infty} a^n z^{-n} \\implies x(n) = a^n u(n)'
        },
        {
          head: 'Örnek 3 (S. 62–77) — Kuvvet serisi (YB: |z| < |a|)',
          note: 'YB iç bölge olduğu için küçük dereceli terimden (' + texInline('-az^{-1}') + ') bölme yapılır ve ' + texInline('z^+') + ' serisi çıkar:',
          tex: '\\frac{1}{-a z^{-1} + 1} = -a^{-1}z - a^{-2}z^2 - a^{-3}z^3 - \\cdots = \\sum_{n=-\\infty}^{-1} (-a^n) z^{-n} \\implies x(n) = -a^n u(-n-1)'
        }
      ]
    },
    {
      category: 'l08',
      source: 'Slayt L08 · Örnek 4 & 5',
      title: 'Uzun Bölme (Örnek 4–5[1]) ve EKDT Bölme (Örnek 5[2])',
      promptHtml: 'L08 Örnek 4–5 (S. 78–84): ' + texInline('X_a(z) = \\frac{1}{1-\\frac{3}{2}z^{-1}+\\frac{1}{2}z^{-2}}') + ' kuvvet serisi ve Örnek 5[2] (S. 103–113): ' + texInline('X_b(z) = \\frac{z^{-1}}{1-\\frac{1}{4}z^{-1}}') + ' EKDT bölmesiyle ters z-dönüşümünü bulunuz.',
      promptTex: 'X_a(z) = \\frac{1}{1 - \\frac{3}{2}z^{-1} + \\frac{1}{2}z^{-2}}, \\qquad X_b(z) = \\frac{z^{-1}}{1 - \\frac{1}{4}z^{-1}}',
      hint: texInline('X_b(z)') + '\'de pay ve paydanın EKDT\'si aynı (' + texInline('z^{-1}') + ') olduğundan önce ' + texInline('z^{-1} \\div (-\\frac{1}{4}z^{-1}) = -4') + ' bölmesi yapılır.',
      vizId: 'pfd:l08-ex5',
      steps: [
        {
          head: 'Örnek 4 & 5[1] — Uzun bölme (|z| > 1 ve |z| < ½)',
          note: texInline('|z|>1') + ' için ' + texInline('1 + \\frac{3}{2}z^{-1} + \\frac{7}{4}z^{-2} + \\cdots') + ' örüntüsü ' + texInline('2 - (\\frac{1}{2})^n') + ' verir; ' + texInline('|z|<\\frac{1}{2}') + ' için ' + texInline('\\frac{1}{2}z^{-2}') + '\'den bölünce ' + texInline('2z^2 + 6z^3 + 14z^4 + \\cdots') + ' çıkar:',
          tex: 'x_a(n) = \\begin{cases} \\left(2 - \\left(\\frac{1}{2}\\right)^n\\right)u(n), & |z| > 1 \\\\[4pt] \\left(\\left(\\frac{1}{2}\\right)^n - 2\\right)u(-n-2), & |z| < \\frac{1}{2} \\end{cases}'
        },
        {
          head: 'Örnek 5[2] — EKDT polinom bölmesi ve iki YB için sonuç',
          note: 'EKDT bölmesi ' + texInline('X_b(z) = -4 + \\frac{4}{1-\\frac{1}{4}z^{-1}}') + ' verir. ' + texInline('4(\\frac{1}{4})^n = (\\frac{1}{4})^{n-1}') + ' yazıldığında:',
          tex: 'x_b(n) = \\begin{cases} -4\\delta(n) + \\left(\\frac{1}{4}\\right)^{n-1}u(n) = \\left(\\frac{1}{4}\\right)^{n-1}u(n-1), & |z| > \\frac{1}{4} \\\\[4pt] -4\\delta(n) - \\left(\\frac{1}{4}\\right)^{n-1}u(-n-1), & |z| < \\frac{1}{4} \\end{cases}'
        }
      ]
    },
    {
      category: 'l08',
      source: 'Slayt L08 · Örnek 6 & 7',
      title: 'EKDT + İki Kutup (Örnek 6) ve Tekrarlı Kutup (Örnek 7)',
      promptHtml: 'L08\'in iki kapsamlı kısmi kesir örneği: Örnek 6 (S. 114–143, EKDT bölmeli 2 kutup) ve Örnek 7 (S. 144–174, çift katlı kutup ' + texInline('(1-z^{-1})^2') + ').',
      promptTex: 'X_6(z) = \\frac{4 - \\frac{7}{4}z^{-1} + \\frac{1}{4}z^{-2}}{1 - \\frac{3}{4}z^{-1} + \\frac{1}{8}z^{-2}}, \\qquad X_7(z) = \\frac{1}{(1-z^{-1})(1-z^{-2})}',
      hint: 'Örnek 6\'da EKDT bölmesi bölüm 2 verir; Örnek 7\'de ' + texInline('\\frac{1}{(1-z^{-1})^2} \\leftrightarrow (n+1)u(n)') + ' kuralı kullanılır.',
      vizId: 'pfd:l08-ex6',
      steps: [
        {
          head: 'Örnek 6 — EKDT bölmesi + basit kesirler (|z| > ½)',
          note: 'Bölüm ' + texInline('2') + ', kalan ' + texInline('2 - \\frac{1}{4}z^{-1}') + ' olup ' + texInline('A_1=3, A_2=-1') + ' bulunur:',
          tex: 'X_6(z) = 2 + \\frac{3}{1-\\frac{1}{2}z^{-1}} - \\frac{1}{1-\\frac{1}{4}z^{-1}} \\implies x_6(n) = 2\\delta(n) + 3\\left(\\frac{1}{2}\\right)^n u(n) - \\left(\\frac{1}{4}\\right)^n u(n)'
        },
        {
          head: 'Örnek 7 — Tekrarlı kutup katsayıları ve sonuç (|z| > 1)',
          note: texInline('1-z^{-2}=(1-z^{-1})(1+z^{-1})') + ' açılıp ' + texInline('B_0=\\frac{1}{2},\\; B_1=\\frac{1}{4},\\; A_1=\\frac{1}{4}') + ' bulunur:',
          tex: 'X_7(z) = \\frac{1/2}{(1-z^{-1})^2} + \\frac{1/4}{1-z^{-1}} + \\frac{1/4}{1+z^{-1}} \\implies x_7(n) = \\left(\\frac{1}{2}(n+1) + \\frac{1}{4} + \\frac{1}{4}(-1)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'l09',
      source: 'Slayt L09 · Örnek 1 & 2[1]',
      title: 'Fark Denklemlerinden Transfer Fonksiyonu H(z) ve h(n)',
      promptHtml: 'L09 S. 10–22: (Örnek 1) ' + texInline('y(n)+ay(n-1)=x(n)') + ' ve (Örnek 2) ' + texInline('y(n)-3y(n-1)-4y(n-2)=x(n)+2x(n-1)') + ' sistemlerinin ' + texInline('H(z)') + ' ve ' + texInline('h(n)') + ' ifadelerini bulunuz.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)',
      hint: 'Fark denkleminde her ' + texInline('k') + ' gecikmeyi ' + texInline('z^{-k}') + ' ile değiştirip ' + texInline('Y(z)/X(z)') + ' oranını yazın ve kısmi kesirlere ayırın.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 1 (S. 10–16) — 1. Derece sistem',
          tex: 'H_1(z) = \\frac{1}{1 + a z^{-1}} \\;(|z| > |a|) \\implies h_1(n) = (-a)^n u(n)'
        },
        {
          head: 'Örnek 2[1] (S. 17–22) — 2. Derece sistem ve kısmi kesirler',
          note: 'Payda ' + texInline('(1+z^{-1})(1-4z^{-1})') + ' ayrılır; ' + texInline('A = \\frac{1+2(-1)}{1-4(-1)} = -\\frac{1}{5}') + ' ve ' + texInline('B = \\frac{1+2(1/4)}{1+(1/4)} = \\frac{6}{5}') + ' (L04 Örnek 14 ile birebir aynı sonuç!):',
          tex: 'H_2(z) = \\frac{1 + 2z^{-1}}{1 - 3z^{-1} - 4z^{-2}} = \\frac{-1/5}{1 + z^{-1}} + \\frac{6/5}{1 - 4z^{-1}} \\implies h_2(n) = \\left(-\\frac{1}{5}(-1)^n + \\frac{6}{5}(4)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'l09',
      source: 'Slayt L09 · Diyagram Örneği',
      title: 'Blok Diyagramdan Ara Değişken ω(n) ile H(z) Bulma (S. 23–47)',
      promptHtml: 'Diyagram denklemleri ' + texInline('\\omega(n) = y(n) + a\\omega(n-1) + b\\omega(n-2)') + ' ve ' + texInline('y(n) = x(n) + c\\omega(n-1) + d\\omega(n-2)') + ' olan sistemin transfer fonksiyonu ' + texInline('H(z) = Y(z)/X(z)') + '\'yi türetiniz.',
      promptTex: '\\omega(n) = y(n) + a\\omega(n-1) + b\\omega(n-2), \\qquad y(n) = x(n) + c\\omega(n-1) + d\\omega(n-2)',
      hint: 'İki denklemin de z-dönüşümünü alıp 1. denklemden ' + texInline('W(z)') + '\'yi ' + texInline('Y(z)') + ' cinsinden çekin ve 2. denklemde yerine koyun.',
      vizId: null,
      steps: [
        {
          head: 'İki denklemin z-dönüşümünü alma',
          note: 'Gecikme zinciri girişine atanan ' + texInline('\\omega(n) \\leftrightarrow W(z)') + ' ara değişkeniyle:',
          tex: 'W(z)(1 - a z^{-1} - b z^{-2}) = Y(z), \\qquad Y(z) = X(z) + (c z^{-1} + d z^{-2})W(z)'
        },
        {
          head: 'W(z)\'yi yok edip H(z) = Y(z) / X(z) çekme',
          note: texInline('W(z) = \\frac{Y(z)}{1 - a z^{-1} - b z^{-2}}') + ' ikinci denklemde yerine yazılıp ' + texInline('Y(z)') + ' parantezine alınır:',
          tex: 'Y(z)\\left(1 - \\frac{c z^{-1} + d z^{-2}}{1 - a z^{-1} - b z^{-2}}\\right) = X(z) \\implies H(z) = \\frac{1 - a z^{-1} - b z^{-2}}{1 - (a+c)z^{-1} - (b+d)z^{-2}}'
        }
      ]
    },
    {
      category: 'l09',
      source: 'Slayt L09 · Örnek 2[2] & 3',
      title: 'Durum Denklemlerinden H(z) = C(zI − A)⁻¹B + D (S. 61–74)',
      promptHtml: 'L05 Örnek 1 ve Örnek 2\'nin durum matrislerinden ' + texInline('H(z) = \\mathbf{C}(z\\mathbf{I}-\\mathbf{A})^{-1}\\mathbf{B} + \\mathbf{D}') + ' formülüyle transfer fonksiyonlarını hesaplayınız.',
      promptTex: '\\text{Örnek 2: } A=\\begin{bmatrix}0&1\\\\3&2\\end{bmatrix}, C=\\begin{bmatrix}3&2\\end{bmatrix} \\quad|\\quad \\text{Örnek 3: } A=\\begin{bmatrix}0&1\\\\4&3\\end{bmatrix}, C=\\begin{bmatrix}4&5\\end{bmatrix}, \\; B=\\begin{bmatrix}0\\\\1\\end{bmatrix}, D=1',
      hint: texInline('B=[0,\\; 1]^T') + ' olduğu için ' + texInline('(zI-A)^{-1}B') + ' yalnızca ters matrisin 2. sütunudur: ' + texInline('\\frac{1}{\\det(zI-A)}[1,\\; z]^T') + '.',
      vizId: 'shz:l09-ex3',
      steps: [
        {
          head: 'L09 Örnek 2[2] (S. 61–68)',
          note: texInline('\\det(zI-A) = z(z-2) - 3 = z^2 - 2z - 3') + '. İkinci sütun ' + texInline('[1,\\; z]^T') + ' ile ' + texInline('C=[3,\\; 2]') + ' çarpılıp ' + texInline('D=1') + ' eklenir:',
          tex: 'H_2(z) = \\frac{3 + 2z}{z^2 - 2z - 3} + 1 = \\frac{z^2}{z^2 - 2z - 3} = \\frac{1}{1 - 2z^{-1} - 3z^{-2}}'
        },
        {
          head: 'L09 Örnek 3 (S. 69–74)',
          note: texInline('\\det(zI-A) = z^2 - 3z - 4') + '. Benzer şekilde ' + texInline('C=[4,\\; 5]') + ' ve ' + texInline('D=1') + ' ile:',
          tex: 'H_3(z) = \\frac{4 + 5z}{z^2 - 3z - 4} + 1 = \\frac{z^2 + 2z}{z^2 - 3z - 4} = \\frac{1 + 2z^{-1}}{1 - 3z^{-1} - 4z^{-2}}'
        }
      ]
    },
    {
      category: 'l09',
      source: 'Slayt L09 · Örnek 4',
      title: 'z-Domeninde Doğal (y_d) ve Zorlanmış (y_z) Çözüm — Kosinüs Girişi (S. 86–100)',
      promptHtml: texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sistemine ' + texInline('x(n) = \\cos\\left(\\frac{\\pi}{3}n\\right)u(n)') + ' uygulandığında ' + texInline('Y(z)=H(z)X(z)') + ' üzerinden doğal ve zorlanmış cevapları bulunuz.',
      promptTex: 'H(z) = \\frac{1 + 2z^{-1}}{(1+z^{-1})(1-4z^{-1})}, \\qquad X(z) = \\frac{1 - \\frac{1}{2}z^{-1}}{1 - z^{-1} + z^{-2}}',
      hint: 'Sistem kutuplarından (' + texInline('-1, 4') + ') gelen kesirler <strong>doğal cevabı ' + texInline('y_d(n)') + '</strong>, giriş kutuplarından (' + texInline('e^{\\pm j\\pi/3}') + ') gelen eşlenik kesirler ise <strong>zorlanmış cevabı ' + texInline('y_z(n)') + '</strong> oluşturur!',
      vizId: null,
      steps: [
        {
          head: 'Y(z) = H(z)X(z) ayrışımı: Sistem kutupları vs Giriş kutupları',
          note: 'Kosinüs girişinin kutupları ' + texInline('1 - z^{-1} + z^{-2} = (1 - e^{j\\pi/3}z^{-1})(1 - e^{-j\\pi/3}z^{-1})') + ' biçimindedir:',
          tex: 'Y(z) = \\underbrace{\\frac{\\alpha_1}{1+z^{-1}} + \\frac{\\alpha_2}{1-4z^{-1}}}_{Y_d(z)\\text{ (Doğal)}} + \\underbrace{\\frac{\\beta_1}{1 - e^{j\\pi/3}z^{-1}} + \\frac{\\beta_1^*}{1 - e^{-j\\pi/3}z^{-1}}}_{Y_z(z)\\text{ (Zorlanmış)}}'
        },
        {
          head: 'Doğal cevap katsayıları α₁, α₂',
          note: texInline('z=-1') + ' ve ' + texInline('z=4') + ' noktalarında kapatma yöntemi uygulanır: ' + texInline('\\alpha_1 = \\frac{(1-2)(1+\\frac{1}{2})}{(1+4)(1+1+1)} = \\frac{-3/2}{15} = -\\frac{1}{10}') + ', ' + texInline('\\alpha_2 = \\frac{(1+\\frac{1}{2})(1-\\frac{1}{8})}{(1+\\frac{1}{4})(1-\\frac{1}{4}+\\frac{1}{16})} = \\frac{21}{13}') + ':',
          tex: 'y_d(n) = \\left(-\\frac{1}{10}(-1)^n + \\frac{21}{13}(4)^n\\right)u(n)'
        },
        {
          head: 'Zorlanmış cevap (Kompleks eşlenik çiftin kosinüse birleşimi)',
          note: texInline('\\beta_1 \\approx 0{,}2118\\,e^{-j117^\\circ}') + ' ve eşleniği ' + texInline('\\beta_1^* = 0{,}2118\\,e^{+j117^\\circ}') + ' Euler ile toplanınca:',
          tex: 'y_z(n) = 0{,}4236\\cos\\left(\\frac{\\pi}{3}n - 117^\\circ\\right)u(n)'
        }
      ]
    },
    {
      category: 'l09',
      source: 'Slayt L09 · Örnek 5',
      title: 'Aynı H(z) İçin 3 Farklı YB ile Nedensellik ve Kararlılık Karşılaştırması',
      promptHtml: texInline('H(z) = \\frac{3 - 4z^{-1}}{1 - \\frac{7}{2}z^{-1} + \\frac{3}{2}z^{-2}}') + ' sistemini kısmi kesirlere ayırıp 3 olası YB için ' + texInline('h(n)') + ', nedensellik ve kararlılık analizi yapınız.',
      promptTex: 'H(z) = \\frac{3 - 4z^{-1}}{\\left(1 - \\frac{1}{2}z^{-1}\\right)(1 - 3z^{-1})}',
      hint: 'Kutuplar ' + texInline('p_1 = \\frac{1}{2}') + ' ve ' + texInline('p_2 = 3') + ' düzlemi 3 bölgeye böler: ' + texInline('|z|>3') + ', ' + texInline('\\frac{1}{2}<|z|<3') + ', ' + texInline('|z|<\\frac{1}{2}') + '.',
      vizId: 'zp:l09-ex5-ring',
      steps: [
        {
          head: 'Kısmi kesirlere ayırma (EKDT: pay z⁻¹, payda z⁻² → bölme gerekmez)',
          note: texInline('A_1 = \\frac{3-4(2)}{1-3(2)} = \\frac{-5}{-5} = 1') + ' ve ' + texInline('A_2 = \\frac{3-4(1/3)}{1-\\frac{1}{2}(1/3)} = \\frac{5/3}{5/6} = 2') + ':',
          tex: 'H(z) = \\frac{1}{1 - \\frac{1}{2}z^{-1}} + \\frac{2}{1 - 3z^{-1}}'
        },
        {
          head: '1. Durum: Halka YB (½ < |z| < 3) — Kararlı ama Nedensel Değil',
          note: texInline('|z|=1') + ' halkada yer alır (Kararlı); ' + texInline('p_1=\\frac{1}{2}') + ' sağ taraflı, ' + texInline('p_2=3') + ' sol taraflı açılır:',
          tex: 'h(n) = \\left(\\frac{1}{2}\\right)^n u(n) - 2(3)^n u(-n-1)'
        },
        {
          head: '2. ve 3. Durum: Dış YB (|z| > 3) ve İç YB (|z| < ½)',
          note: texInline('|z|>3') + ' nedensel ama kararsızdır; ' + texInline('|z|<\\frac{1}{2}') + ' ise hem nedensel değil hem kararsızdır:',
          tex: '\\begin{aligned} |z| > 3 &: \\; h(n) = \\left(\\frac{1}{2}\\right)^n u(n) + 2(3)^n u(n) \\\\[4pt] |z| < \\frac{1}{2} &: \\; h(n) = -\\left(\\frac{1}{2}\\right)^n u(-n-1) - 2(3)^n u(-n-1) \\end{aligned}'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u3ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);

    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, id] = q.vizId.split(':');
      if (kind === 'zp') {
        switchTab('zplane');
        applyZpPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'pfd') {
        switchTab('invz');
        setInvMode('pfd');
        pfdState.preset = id;
        document.querySelectorAll('[data-pfd-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.pfdPreset === id));
        renderPfdMode();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'shz') {
        switchTab('invz');
        setInvMode('ss2hz');
        const p = SHZ_PRESETS[id];
        if (p) {
          Object.assign(shzState, p);
          const sv = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = String(v); };
          sv('shzA1Slider', p.a1); sv('shzA2Slider', p.a2); sv('shzB0Slider', p.b0); sv('shzB1Slider', p.b1);
          document.querySelectorAll('[data-shz-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.shzPreset === id));
          renderSs2HzMode();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // NAVIGATION, DRAG INTERACTION & INITIALIZATION
  // ==========================================================================
  let activeTab = 'notes';
  let activeInvMode = 'pfd';

  function renderActiveTab() {
    if (activeTab === 'zplane') renderZPlaneLab();
    else if (activeTab === 'invz') {
      if (activeInvMode === 'pfd') renderPfdMode();
      else renderSs2HzMode();
    }
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isAct = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'tab-' + tabName);
    });
    requestAnimationFrame(renderActiveTab);
  }

  function setInvMode(mode) {
    activeInvMode = mode;
    document.querySelectorAll('#u3InvModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    const mPfd = document.getElementById('u3ModePfd');
    const mShz = document.getElementById('u3ModeSs2Hz');
    if (mPfd) mPfd.classList.toggle('active', mode === 'pfd');
    if (mShz) mShz.classList.toggle('active', mode === 'ss2hz');
    requestAnimationFrame(renderActiveTab);
  }

  function bindZPlaneDrag() {
    const canvas = document.getElementById('zpPlaneCanvas');
    if (!canvas) return;
    const getCoord = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const g = zpState.planeGeom;
      if (!g) return;
      const pt = getCoord(e);
      const p1x = g.cx + zpState.p1 * g.scale;
      const p2x = g.cx + zpState.p2 * g.scale;
      const d1 = Math.hypot(pt.x - p1x, pt.y - g.cy);
      const d2 = Math.abs(zpState.A2) > 1e-6 ? Math.hypot(pt.x - p2x, pt.y - g.cy) : Infinity;
      if (d1 < 18 && d1 <= d2) zpState.draggingPole = 1;
      else if (d2 < 18) zpState.draggingPole = 2;
      if (zpState.draggingPole) {
        canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!zpState.draggingPole || !zpState.planeGeom) return;
      const g = zpState.planeGeom;
      const pt = getCoord(e);
      let newP = Math.round(((pt.x - g.cx) / g.scale) * 10) / 10;
      if (zpState.draggingPole === 1) {
        newP = Math.max(-2.5, Math.min(2.5, newP));
        zpState.p1 = newP;
        const sl = document.getElementById('zpP1Slider');
        if (sl) sl.value = String(newP);
      } else {
        newP = Math.max(-3.0, Math.min(3.0, newP));
        zpState.p2 = newP;
        const sl = document.getElementById('zpP2Slider');
        if (sl) sl.value = String(newP);
      }
      zpState.title = 'Özel Kutup–Sıfır Konfigürasyonu';
      renderZPlaneLab();
    });
    const endDrag = () => { zpState.draggingPole = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  function init() {
    if (SL.Shell) SL.Shell.init({ onLayoutChange: renderActiveTab });
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    setHtml('u3NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jZ = document.getElementById('u3JumpZPlaneBtn');
    if (jZ) jZ.addEventListener('click', () => switchTab('zplane'));
    const jInv = document.getElementById('u3JumpInvBtn');
    if (jInv) jInv.addEventListener('click', () => switchTab('invz'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    document.querySelectorAll('[data-zp-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyZpPreset(btn.dataset.zpPreset));
    });
    const bindZp = (id, key, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', (e) => {
        zpState[key] = fn(e.target.value);
        if (key !== 'roc') zpState.title = 'Özel Kutup–Sıfır Konfigürasyonu';
        renderZPlaneLab();
      });
    };
    bindZp('zpModeSelect', 'roc', String);
    bindZp('zpP1Slider', 'p1', parseFloat);
    bindZp('zpA1Slider', 'A1', parseFloat);
    bindZp('zpP2Slider', 'p2', parseFloat);
    bindZp('zpA2Slider', 'A2', parseFloat);
    bindZPlaneDrag();

    // Tab 3 controls
    document.querySelectorAll('#u3InvModeSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setInvMode(btn.dataset.mode));
    });
    document.querySelectorAll('[data-pfd-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pfdState.preset = btn.dataset.pfdPreset;
        document.querySelectorAll('[data-pfd-preset]').forEach((b) => b.classList.toggle('active-chip', b === btn));
        renderPfdMode();
      });
    });
    document.querySelectorAll('#pfdRocSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        pfdState.roc = btn.dataset.pfdroc;
        document.querySelectorAll('#pfdRocSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderPfdMode();
      });
    });

    document.querySelectorAll('[data-shz-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = SHZ_PRESETS[btn.dataset.shzPreset];
        if (!p) return;
        Object.assign(shzState, p);
        const sv = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
        sv('shzA1Slider', p.a1); sv('shzA2Slider', p.a2); sv('shzB0Slider', p.b0); sv('shzB1Slider', p.b1);
        document.querySelectorAll('[data-shz-preset]').forEach((b) => b.classList.toggle('active-chip', b === btn));
        renderSs2HzMode();
      });
    });
    const bindShz = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        shzState[key] = parseFloat(e.target.value);
        shzState.title = 'Özel Durum Matrisi → H(z)';
        renderSs2HzMode();
      });
    };
    bindShz('shzA1Slider', 'a1');
    bindShz('shzA2Slider', 'a2');
    bindShz('shzB0Slider', 'b0');
    bindShz('shzB1Slider', 'b1');

    // Tab 4 filter
    document.querySelectorAll('#u3ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u3ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderProblemsTab();
      });
    });

    // Resize & shortcuts
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderActiveTab, 80);
    });
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === '1') switchTab('notes');
      else if (e.key === '2') switchTab('zplane');
      else if (e.key === '3') switchTab('invz');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    applyZpPreset('l09-ex5-ring');
    renderPfdMode();
    renderSs2HzMode();
  }

  SL.ZTransformLab = {
    init,
    renderNotesHtml,
    evalZSeries,
    evalStateHz,
    ZP_PRESETS,
    PFD_PRESETS,
    SHZ_PRESETS,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-3') {
      init();
    }
  }
})();
