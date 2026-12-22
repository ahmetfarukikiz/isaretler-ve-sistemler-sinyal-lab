/* ==========================================================================
   Unit 6 (L12): Sürekli-Zaman Fourier Dönüşümü — window.SinyalLab.FourierL12Lab
   Covers BSM307_L12.pdf (CTFT, Inverse CTFT, 17 pairs, 11 properties, ALL 19
   numbered examples Ö1–Ö19) + ALL L12 Final Exam questions (2015 S3a–b, S4, S5;
   2016 S4, S5, S6 a–e).
   Note: Kept separate from Studio's js/fourier-transform-lab.js (index.html).
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, fmtNum, fmtFrac, texFrac, texInline, texBlock } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function sincUnnorm(x) {
    return Math.abs(x) < 1e-7 ? 1 : Math.sin(x) / x;
  }

  // Numerical CTFT check helper over [-L, L] (used in unit tests)
  function evalNumericalCTFT(fn, w, tMin, tMax, samples = 2000) {
    const dt = (tMax - tMin) / samples;
    let re = 0, im = 0;
    for (let i = 0; i < samples; i++) {
      const t = tMin + (i + 0.5) * dt;
      const v = fn(t);
      re += v * Math.cos(w * t) * dt;
      im -= v * Math.sin(w * t) * dt;
    }
    return { re, im };
  }

  // ==========================================================================
  // TAB 1: ÇALIŞMA NOTU (L12)
  // ==========================================================================
  function renderNotesHtml() {
    let html = '<div class="notes-doc">';

    html += SL.Notes.renderSectionToc([
      { id: 'u6-core', label: 'Temel CTFT Denklemleri' },
      { id: 'u6-intuition', label: 'Sezgi & Haberleşme' },
      { id: 'u6-pairs', label: 'Standart CTFT Çiftleri' },
      { id: 'u6-props', label: '11 CTFT Özelliği' }
    ]);

    html += '<section id="u6-core" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Sürekli-Zaman Fourier Dönüşümü Ana Denklemleri — BSM307_L12.pdf</h3>';
    html += SL.Notes.renderKeyFormulas([
      {
        tag: 'FOURIER DÖNÜŞÜMÜ (ANALİZ) · L12 S. 3–9',
        tex: 'X(\\omega) = \\int_{-\\infty}^{\\infty} x(t)\\,e^{-j\\omega t}\\,dt',
        sub: 'Periyodik olmayan sürekli-zaman işaretin sürekli frekans spektrumu (z-dönüşümünde ' + texInline('z = e^{j\\omega}') + ' karşılığı).'
      },
      {
        tag: 'TERS FOURIER DÖNÜŞÜMÜ (SENTEZ) · L12 S. 37',
        tex: 'x(t) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} X(\\omega)\\,e^{j\\omega t}\\,d\\omega',
        sub: 'Önündeki ' + texInline('\\frac{1}{2\\pi}') + ' çarpanını ve üsteldeki ' + texInline('+j\\omega t') + ' işaretini unutmayın!'
      },
      {
        tag: 'PERİYODİK İŞARETİN CTFT\'Sİ · L12 S. 61–65',
        tex: 'x(t) = \\sum_{k=-\\infty}^{\\infty} a_k e^{jk\\omega_0 t} \\iff X(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi a_k\\,\\delta(\\omega - k\\omega_0)',
        sub: 'Fourier serisi ile Fourier dönüşümü arasındaki doğrudan köprü.'
      },
      {
        tag: 'ÇİFT TARAFLILIK (DUALITY) · L12 S. 93',
        tex: 'x(t) \\xleftrightarrow{\\mathcal{F}} X(\\omega) \\implies X(t) \\xleftrightarrow{\\mathcal{F}} 2\\pi\\,x(-\\omega)',
        sub: 'Sınav kurtarıcısı: Örnek 12–15 ve Final 2015 S4 bu özellikle tek satırda çözülür.'
      },
      {
        tag: 'KONVOLÜSYON VE SİSTEM H(ω) · L12 S. 111–112',
        tex: 'y(t) = x(t) * h(t) \\iff Y(\\omega) = X(\\omega)\\,H(\\omega), \\qquad H(\\omega) = \\frac{Y(\\omega)}{X(\\omega)}',
        sub: 'Zaman domenindeki integral konvolüsyonu frekans domeninde basit bir çarpıma indirger.'
      },
      {
        tag: 'ZAMANDA ÇARPMA / MODÜLASYON · L12 S. 123',
        tex: 's(t) = p(t)\\,r(t) \\iff S(\\omega) = \\frac{1}{2\\pi}\\big(P(\\omega) * R(\\omega)\\big)',
        sub: 'Özel durum (AM/SSB): ' + texInline('x(t)\\cos(\\omega_c t) \\iff \\frac{1}{2}[X(\\omega-\\omega_c) + X(\\omega+\\omega_c)]') + '.'
      }
    ]);
    html += '</section>';

    html += '<section id="u6-intuition" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Sezgi, Bant Genişliği ve Haberleşme Bağlantısı</h3>';
    html += SL.Notes.renderConceptCards([
      {
        eyebrow: 'ZAMAN–FREKANS BELİRSİZLİĞİ (SLAYT 35–49)',
        title: 'Zamanda daralan işaret frekansta genişler',
        bodyHtml: 'Kare darbe ' + texInline('|t|\\le T_1') + ' zamanda sınırlıdır ama spektrumu ' + texInline('\\frac{2}{\\omega}\\sin(\\omega T_1)') + ' frekansta sonsuza uzar. Tersi de doğrudur: frekansta ' + texInline('[-W,W]') + ' ideal filtresi zamanda sonsuz uzanan ' + texInline('\\frac{\\sin(Wt)}{\\pi t}') + ' sinc darbesidir. Keskin kenarlar her zaman yüksek frekans demektir!'
      },
      {
        eyebrow: 'SSB HABERLEŞME (FİNAL 2016 S6)',
        title: 'Tek yan bant neden tüm bilgiyi taşır?',
        bodyHtml: 'Reel işaretlerin spektrumu simetriktir. ' + texInline('\\cos(\\omega_c t)') + ' ile taşıyıcıya bindirilip sadece alt yan bantlar (' + texInline('[\\omega_c-W,\\omega_c]') + ' ve ' + texInline('[-\\omega_c,-\\omega_c+W]') + ') gönderilse bile alıcıda tekrar ' + texInline('\\cos(\\omega_c t)') + ' ile çarpıldığında iki yarım üçgen ' + texInline('\\omega=0') + ' etrafında yeniden birleşir ve ' + texInline('y(t)=\\frac{1}{4}x(t)') + ' kusursuz geri kazanılır!'
      },
      {
        eyebrow: 'PERİYODİK TEKRAR KÖPRÜSÜ (FİNAL 2015 S3)',
        title: 'CTFT\'yi örnekle, Fourier serisi katsayısı çıksın',
        bodyHtml: 'Tek bir ' + texInline('x(t)') + ' darbesi ' + texInline('T_1') + ' periyoduyla tekrarlanırsa (' + texInline('x_1(t) = \\sum x(t-mT_1)') + '), yeni periyodik işaretin Fourier seri katsayıları doğrudan ' + texInline('a_k = \\frac{1}{T_1}X(k\\omega_0)') + ' ile bulunur.'
      }
    ]);
    html += '</section>';

    html += '<section id="u6-pairs" class="notes-section">';
    html += '<h3 class="notes-section-title">3. BSM307_L12.pdf Standart CTFT Çiftleri Tablosu</h3>';
    html += SL.Notes.renderPropertyTable(
      'Temel Sürekli-Zaman Fourier Dönüşüm Çiftleri (L12)',
      ['Slayt', 'Zaman İşareti x(t)', 'Fourier Dönüşümü X(ω)'],
      [
        ['Örnek 1', texInline('e^{-at}u(t)\\; (a>0)'), texInline('\\dfrac{1}{a+j\\omega}')],
        ['Örnek 2', texInline('e^{-a|t|}\\; (a>0)'), texInline('\\dfrac{2a}{a^2+\\omega^2}')],
        ['Örnek 3', texInline('\\delta(t)'), texInline('1')],
        ['Örnek 4', texInline('\\text{rect}(t/2T_1):\\; 1\\;(|t|\\le T_1)'), texInline('\\dfrac{2}{\\omega}\\sin(\\omega T_1)')],
        ['Örnek 5 / 14', texInline('\\dfrac{\\sin(Wt)}{\\pi t}'), texInline('1\\;(|\\omega|\\le W),\\; 0\\;(|\\omega|>W)')],
        ['Örnek 6 / 7', texInline('e^{j\\omega_0 t}'), texInline('2\\pi\\delta(\\omega - \\omega_0)')],
        ['Örnek 9', texInline('e^{at}u(-t)\\; (a>0)'), texInline('\\dfrac{1}{a-j\\omega}')],
        ['Örnek 11', texInline('t e^{-at}u(t)\\; (a>0)'), texInline('\\dfrac{1}{(a+j\\omega)^2}')],
        ['Örnek 12', texInline('1'), texInline('2\\pi\\delta(\\omega)')],
        ['Örnek 13', texInline('\\delta(t - a)'), texInline('e^{-j\\omega a}')],
        ['Örnek 15', texInline('\\dfrac{1}{a^2+t^2}\\; (a>0)'), texInline('\\dfrac{\\pi}{a}e^{-a|\\omega|}')],
        ['Örnek 18–19', texInline('\\cos(\\omega_0 t),\\; \\sin(\\omega_0 t)'), texInline('\\pi[\\delta(\\omega-\\omega_0)+\\delta(\\omega+\\omega_0)],\\; \\frac{\\pi}{j}[\\delta(\\omega-\\omega_0)-\\delta(\\omega+\\omega_0)]')]
      ]
    );
    html += '</section>';

    html += '<section id="u6-props" class="notes-section">';
    html += '<h3 class="notes-section-title">4. BSM307_L12.pdf — 11 Temel CTFT Özelliği</h3>';
    html += SL.Notes.renderPropertyTable(
      'Sürekli-Zaman Fourier Dönüşümü Özellikleri (L12)',
      ['Özellik (Slayt)', 'Zaman Domeni', 'Frekans Domeni'],
      [
        ['Doğrusallık (S. 66)', texInline('a x(t) + b y(t)'), texInline('a X(\\omega) + b Y(\\omega)')],
        ['Zamanda Öteleme (S. 67)', texInline('x(t - t_0)'), texInline('e^{-j\\omega t_0}X(\\omega)')],
        ['Ters Çevirme (S. 76)', texInline('x(-t)'), texInline('X(-\\omega)')],
        ['Zamanda Türev (S. 82)', texInline('\\dfrac{dx(t)}{dt}'), texInline('j\\omega X(\\omega)')],
        ['Zamanda İntegral (S. 83)', texInline('\\int_{-\\infty}^{t} x(\\tau)\\,d\\tau'), texInline('\\dfrac{1}{j\\omega}X(\\omega) + \\pi X(0)\\delta(\\omega)')],
        ['Zamanda Ölçekleme (S. 84)', texInline('x(at)'), texInline('\\dfrac{1}{|a|}X\\!\\left(\\dfrac{\\omega}{a}\\right)')],
        ['Frekansta Ölçekleme (S. 88)', texInline('\\dfrac{1}{|a|}x\\!\\left(\\dfrac{t}{a}\\right)'), texInline('X(a\\omega)')],
        ['Frekansta Türev (S. 89)', texInline('t\\,x(t)'), texInline('j\\dfrac{dX(\\omega)}{d\\omega}')],
        ['Çift Taraflılık (S. 93)', texInline('X(t)'), texInline('2\\pi x(-\\omega)')],
        ['Konvolüsyon (S. 111)', texInline('x(t) * h(t)'), texInline('X(\\omega)H(\\omega)')],
        ['Çarpma (S. 123)', texInline('p(t)\\,r(t)'), texInline('\\dfrac{1}{2\\pi}\\big(P(\\omega)*R(\\omega)\\big)')]
      ],
      [
        {
          label: 'Slayt 123 Küçük Yazım Düzeltmesi',
          html: 'Slayt 123\'te çarpma integralinin içinde ' + texInline('P(k)S(\\omega-k)') + ' yazılmıştır; doğrusu ' + texInline('\\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} P(k)R(\\omega-k)\\,dk') + ' şeklindedir.'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: CTFT ÇİFTLERİ, ÇİFT TARAFLILIK & MODÜLASYON LAB
  // ==========================================================================
  const PAIR_PRESETS = {
    ex1: {
      title: 'L12 Örnek 1 — Tek Taraflı Üstel İşaret',
      tag: 'Analiz İntegrali',
      paramName: 'a',
      min: 0.5, max: 4, step: 0.25, def: 1,
      eqTex: (a) => `x(t) = e^{-${texFrac(a, 8, 2)}t}u(t) \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\frac{1}{${texFrac(a, 8, 2)} + j\\omega}`,
      noteHtml: (a) => 'Genlik spektrumu ' + texInline(`|X(\\omega)| = \\frac{1}{\\sqrt{${fmtNum(a * a, 2)} + \\omega^2}}`) + ' çift fonksiyondur; tepe değeri ' + texInline(`\\frac{1}{a} = ${fmtNum(1 / a, 2)}`) + ' ve köşe frekansı ' + texInline(`\\omega = \\pm ${fmtNum(a, 2)}`) + '\'de ' + texInline('\\angle X(\\pm a) = \\mp 45^\\circ') + ' olur.',
      tRange: [-2, 6], yTRange: [-0.2, 1.25],
      wRange: [-10, 10],
      timeType: 'curve',
      evalTime: (a) => (t) => (t >= 0 ? Math.exp(-a * t) : 0),
      specType: 'magphase',
      evalMag: (a) => (w) => 1 / Math.hypot(a, w),
      evalPhase: (a) => (w) => -Math.atan2(w, a)
    },
    ex2: {
      title: 'L12 Örnek 2 — Çift Taraflı Üstel (Lorentz Spektrumu)',
      tag: 'Reel & Çift Spektrum',
      paramName: 'a',
      min: 0.5, max: 4, step: 0.25, def: 1,
      eqTex: (a) => `x(t) = e^{-${texFrac(a, 8, 2)}|t|} \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\frac{${texFrac(2 * a, 8, 2)}}{${texFrac(a * a, 16, 2)} + \\omega^2}`,
      noteHtml: (a) => 'Reel ve çift işaretin spektrumu da tamamen reel ve çifttir; tepe ' + texInline(`X(0) = \\frac{2}{a} = ${fmtNum(2 / a, 2)}`) + ', yarı yükseklik ' + texInline(`\\omega = \\pm a = \\pm ${fmtNum(a, 2)}`) + ' noktasındadır.',
      tRange: [-5, 5], yTRange: [-0.15, 1.2],
      wRange: [-10, 10],
      timeType: 'curve',
      evalTime: (a) => (t) => Math.exp(-a * Math.abs(t)),
      specType: 'real',
      evalSpec: (a) => (w) => (2 * a) / (a * a + w * w)
    },
    ex15: {
      title: 'L12 Örnek 15 / Final 2015 S4 — Çift Taraflılık (Duality)',
      tag: 'Duality: X(t) ↔ 2π x(−ω)',
      paramName: 'a',
      min: 0.5, max: 3, step: 0.25, def: 1,
      eqTex: (a) => `x(t) = \\frac{1}{${texFrac(a * a, 16, 2)} + t^2} \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\frac{\\pi}{${texFrac(a, 8, 2)}} e^{-${texFrac(a, 8, 2)}|\\omega|}`,
      noteHtml: () => 'Örnek 2 ile zaman ve frekans şekilleri tam olarak yer değiştirdi! ' + texInline('e^{-a|t|}') + ' spektrumu Lorentz eğrisi iken, Lorentz zaman işareti ' + texInline('1/(a^2+t^2)') + ' çift taraflı üstel spektrum üretir.',
      tRange: [-6, 6], yTRange: [-0.2, 4.2],
      wRange: [-6, 6],
      timeType: 'curve',
      evalTime: (a) => (t) => 1 / (a * a + t * t),
      specType: 'real',
      evalSpec: (a) => (w) => (PI / a) * Math.exp(-a * Math.abs(w))
    },
    ex4: {
      title: 'L12 Örnek 4 — Dikdörtgen Darbe ↔ Sinc Spektrumu',
      tag: 'Zamanda Sınırlı',
      paramName: 'T₁',
      min: 0.5, max: 3, step: 0.25, def: 1,
      eqTex: (T1) => `x(t) = \\begin{cases} 1, & |t|\\le ${texFrac(T1, 8, 2)} \\\\ 0, & |t|>${texFrac(T1, 8, 2)} \\end{cases} \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\frac{2}{\\omega}\\sin(${texFrac(T1, 8, 2)}\\omega)`,
      noteHtml: (T1) => 'İlk sıfır geçişleri ' + texInline(`\\omega = \\pm\\frac{\\pi}{T_1} = \\pm ${fmtNum(PI / T1, 2)}`) + ' noktasındadır. ' + texInline('T_1') + ' küçüldükçe (darbe daraldıkça) ana lob genişler!',
      tRange: [-4.5, 4.5], yTRange: [-0.2, 1.3],
      wRange: [-14, 14],
      timeType: 'curve',
      evalTime: (T1) => (t) => (Math.abs(t) <= T1 ? 1 : 0),
      specType: 'real',
      evalSpec: (T1) => (w) => 2 * T1 * sincUnnorm(w * T1)
    },
    ex5: {
      title: 'L12 Örnek 5 & 14 — İdeal Alçak Geçiren ↔ Sinc Darbe',
      tag: 'Frekansta Sınırlı',
      paramName: 'W',
      min: 1, max: 6, step: 0.5, def: 3,
      eqTex: (W) => `x(t) = \\frac{\\sin(${texFrac(W, 8, 2)} t)}{\\pi t} \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\begin{cases} 1, & |\\omega|\\le ${texFrac(W, 8, 2)} \\\\ 0, & |\\omega|>${texFrac(W, 8, 2)} \\end{cases}`,
      noteHtml: (W) => 'Slayt 47–49 kıyaslaması: Bant genişliği ' + texInline(`W = ${fmtNum(W, 1)}`) + ' büyüdükçe ' + texInline(`x(0) = W/\\pi = ${fmtNum(W / PI, 2)}`) + ' yükselir ve ilk sıfırlar ' + texInline(`\\pm\\pi/W = \\pm ${fmtNum(PI / W, 2)}`) + ' merkeze yaklaşır.',
      tRange: [-6, 6], yTRange: [-0.6, 2.2],
      wRange: [-8, 8],
      timeType: 'curve',
      evalTime: (W) => (t) => (W / PI) * sincUnnorm(W * t),
      specType: 'real',
      evalSpec: (W) => (w) => (Math.abs(w) <= W ? 1 : 0)
    },
    f16q4: {
      title: 'Örnek Final 2016 S4 — Pencerelenmiş Kosinüs',
      tag: 'Modülasyon / Pencere',
      paramName: 'T₁',
      min: 0.5, max: 3, step: 0.25, def: 1.5,
      eqTex: (T1) => `x(t) = \\cos(\\pi t)\\,\\text{rect}\\!\\left(\\frac{t}{2T_1}\\right) \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = \\frac{\\sin(T_1(\\omega+\\pi))}{\\omega+\\pi} + \\frac{\\sin(T_1(\\omega-\\pi))}{\\omega-\\pi}`,
      noteHtml: () => 'İdeal kosinüsün ' + texInline('\\pm\\pi') + '\'deki iki dürtüsü, sonlu ' + texInline('[-T_1, T_1]') + ' penceresiyle çarpıldığı için ' + texInline('\\pm\\pi') + ' merkezli iki sinc lobuna yayılır (' + texInline('T_1 \\to \\infty') + ' iken dürtülere yaklaşır).',
      tRange: [-4, 4], yTRange: [-1.3, 1.3],
      wRange: [-12, 12],
      timeType: 'curve',
      evalTime: (T1) => (t) => (Math.abs(t) <= T1 ? Math.cos(PI * t) : 0),
      specType: 'real',
      evalSpec: (T1) => (w) => T1 * sincUnnorm(T1 * (w + PI)) + T1 * sincUnnorm(T1 * (w - PI))
    },
    f15q3a: {
      title: 'Örnek Final 2015 S3a — Üç Kaydırılmış Dürtü',
      tag: 'Dürtü & Öteleme',
      paramName: null,
      eqTex: () => 'x(t) = \\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1) \\;\\xleftrightarrow{\\mathcal{F}}\\; X(\\omega) = 1 - \\cos(\\omega)',
      noteHtml: () => 'Her ' + texInline('\\delta(t-t_0) \\leftrightarrow e^{-j\\omega t_0}') + ' kuralıyla ' + texInline('1 - \\frac{1}{2}(e^{j\\omega}+e^{-j\\omega}) = 1 - \\cos\\omega') + ' elde edilir; periyodik tekrarı Final 2015 S3b\'yi verir.',
      tRange: [-2.5, 2.5], yTRange: [-0.8, 1.3],
      wRange: [-3 * PI, 3 * PI],
      timeType: 'impulses',
      evalImpulses: () => [{ x: -1, y: -0.5 }, { x: 0, y: 1 }, { x: 1, y: -0.5 }],
      specType: 'real',
      evalSpec: () => (w) => 1 - Math.cos(w)
    },
    ex18: {
      title: 'L12 Örnek 18 — Çarpma: cos(πt/4) · sin(2πt/3)',
      tag: 'Frekansta Konvolüsyon',
      paramName: null,
      eqTex: () => 'x(t) = \\cos\\!\\left(\\frac{\\pi}{4}t\\right)\\sin\\!\\left(\\frac{2\\pi}{3}t\\right) \\;\\xleftrightarrow{\\mathcal{F}}\\; \\frac{\\pi}{2j}\\left[\\delta\\!\\left(\\omega-\\frac{11\\pi}{12}\\right) + \\delta\\!\\left(\\omega-\\frac{5\\pi}{12}\\right) - \\delta\\!\\left(\\omega+\\frac{5\\pi}{12}\\right) - \\delta\\!\\left(\\omega+\\frac{11\\pi}{12}\\right)\\right]',
      noteHtml: () => texInline('\\frac{2\\pi}{3} \\pm \\frac{\\pi}{4} = \\frac{11\\pi}{12},\\; \\frac{5\\pi}{12}') + ' olduğundan 4 ayrı sanal dürtü oluşur (eşdeğeri: ' + texInline('\\frac{1}{2}\\sin(\\frac{11\\pi}{12}t) + \\frac{1}{2}\\sin(\\frac{5\\pi}{12}t)') + ').',
      tRange: [-8, 8], yTRange: [-1.2, 1.2],
      wRange: [-4, 4],
      timeType: 'curve',
      evalTime: () => (t) => Math.cos((PI / 4) * t) * Math.sin((2 * PI / 3) * t),
      specType: 'impulses',
      evalSpecImpulses: () => [
        { x: (-11 * PI) / 12, y: -PI / 2 },
        { x: (-5 * PI) / 12, y: -PI / 2 },
        { x: (5 * PI) / 12, y: PI / 2 },
        { x: (11 * PI) / 12, y: PI / 2 }
      ]
    },
    ex19: {
      title: 'L12 Örnek 19 — Çarpma & ω = 0 Sönümlemesi: cos(πt/4) · sin(πt/4)',
      tag: 'DC İptali',
      paramName: null,
      eqTex: () => 'x(t) = \\cos\\!\\left(\\frac{\\pi}{4}t\\right)\\sin\\!\\left(\\frac{\\pi}{4}t\\right) = \\frac{1}{2}\\sin\\!\\left(\\frac{\\pi}{2}t\\right) \\;\\xleftrightarrow{\\mathcal{F}}\\; \\frac{\\pi}{2j}\\left[\\delta\\!\\left(\\omega-\\frac{\\pi}{2}\\right) - \\delta\\!\\left(\\omega+\\frac{\\pi}{2}\\right)\\right]',
      noteHtml: () => 'Örnek 18\'den farklı olarak ' + texInline('\\omega=0') + ' noktasına düşen ' + texInline('+\\frac{\\pi}{2j}\\delta(\\omega)') + ' ve ' + texInline('-\\frac{\\pi}{2j}\\delta(\\omega)') + ' dürtüleri birbirini TAMAMEN götürür!',
      tRange: [-8, 8], yTRange: [-0.8, 0.8],
      wRange: [-3, 3],
      timeType: 'curve',
      evalTime: () => (t) => Math.cos((PI / 4) * t) * Math.sin((PI / 4) * t),
      specType: 'impulses',
      evalSpecImpulses: () => [
        { x: -PI / 2, y: -PI / 2 },
        { x: 0, y: 0 },
        { x: PI / 2, y: PI / 2 }
      ]
    }
  };

  const pairState = { key: 'ex1', param: 1 };

  function applyPairPreset(key) {
    const p = PAIR_PRESETS[key];
    if (!p) return;
    pairState.key = key;
    if (p.paramName) {
      pairState.param = p.def;
      const sl = document.getElementById('l12ParamSlider');
      if (sl) {
        sl.min = String(p.min);
        sl.max = String(p.max);
        sl.step = String(p.step);
        sl.value = String(p.def);
      }
    }
    document.querySelectorAll('[data-l12-pair]').forEach((b) => b.classList.toggle('active-chip', b.dataset.l12Pair === key));
    renderPairsLab();
  }

  function renderPairsLab() {
    const p = PAIR_PRESETS[pairState.key];
    const v = pairState.param;

    setText('l12PairTitle', p.title);
    setText('l12PairTag', p.tag);
    const pRow = document.getElementById('l12ParamRow');
    if (pRow) pRow.style.display = p.paramName ? 'grid' : 'none';
    if (p.paramName) {
      setHtml('l12ParamLabel', `Parametre ${texInline(p.paramName)}`);
      setText('l12ParamVal', fmtFrac(v, 8, 2));
    }

    setHtml('l12PairEqBox', `<strong>Fourier Dönüşüm Çifti:</strong>` + texBlock(p.eqTex(v)));
    setHtml('l12PairNoteBox', p.noteHtml(v));
    setHtml('l12TimeBadge', p.paramName ? texInline(`${p.paramName} = ${texFrac(v, 8, 2)}`) : texInline('x(t)'));

    // Time canvas
    const tCanvas = document.getElementById('l12TimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 44, r: 16, t: 20, b: 28 };
      let yMin = p.yTRange[0], yMax = p.yTRange[1];
      if (pairState.key === 'ex15') yMax = Math.max(1.4, (1 / (v * v)) * 1.15);
      if (pairState.key === 'ex5') yMax = Math.max(1.2, (v / PI) * 1.2);
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, p.tRange[0], p.tRange[1], yMin, yMax, { xLabel: 't', yLabel: 'x(t)' });
      if (p.timeType === 'impulses') {
        plotImpulses(ctx, mapX, mapY, p.evalImpulses().map((it) => ({ ...it, color: c.blue })));
      } else {
        plotCurve(ctx, mapX, mapY, p.tRange[0], p.tRange[1], p.evalTime(v), c.blue, 2.3, 460);
      }
    }

    // Spectrum canvas
    const sCanvas = document.getElementById('l12SpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      if (p.specType === 'magphase') {
        setHtml('l12SpecTitle', 'Genlik ' + texInline('|X(\\omega)|') + ' (üst) ve Faz ' + texInline('\\angle X(\\omega)') + ' (alt)');
        setHtml('l12SpecBadge', texInline(`|X(0)| = ${fmtNum(1 / v, 2)}`));
        const midH = Math.floor(h * 0.52);
        const topA = drawGridAndAxes(ctx, w, midH, { l: 46, r: 16, t: 16, b: 18 }, p.wRange[0], p.wRange[1], -0.08 / v, (1 / v) * 1.25, { xLabel: '', yLabel: '|X(ω)|' });
        plotCurve(ctx, topA.mapX, topA.mapY, p.wRange[0], p.wRange[1], p.evalMag(v), c.blue, 2.3, 380);
        ctx.save();
        ctx.translate(0, midH);
        const botA = drawGridAndAxes(ctx, w, h - midH, { l: 46, r: 16, t: 10, b: 24 }, p.wRange[0], p.wRange[1], -1.8, 1.8, { xLabel: 'ω', yLabel: '∠X(ω)' });
        plotCurve(ctx, botA.mapX, botA.mapY, p.wRange[0], p.wRange[1], p.evalPhase(v), c.red, 2.0, 380);
        ctx.restore();
      } else if (p.specType === 'impulses') {
        setHtml('l12SpecTitle', 'Frekans Spektrumu ' + texInline('j\\,X(\\omega)') + ' (Dürtü Ağırlıkları)');
        setHtml('l12SpecBadge', texInline('\\pm \\pi / 2j'));
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, p.wRange[0], p.wRange[1], -2.1, 2.1, { xLabel: 'ω (rad/sn)', yLabel: 'Ağırlık (× 1/j)' });
        plotImpulses(ctx, mapX, mapY, p.evalSpecImpulses().map((it) => ({ ...it, color: it.y >= 0 ? c.blue : c.red })));
      } else {
        setHtml('l12SpecTitle', 'Frekans Spektrumu ' + texInline('X(\\omega)') + ' (Reel)');
        const fn = p.evalSpec(v);
        let yMin = -0.3, yMax = 1.4;
        for (let i = 0; i <= 200; i++) {
          const ww = p.wRange[0] + (i / 200) * (p.wRange[1] - p.wRange[0]);
          const val = fn(ww);
          yMin = Math.min(yMin, val * 1.25);
          yMax = Math.max(yMax, val * 1.2);
        }
        setHtml('l12SpecBadge', texInline(`X(0) = ${fmtNum(fn(0), 2)}`));
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, p.wRange[0], p.wRange[1], yMin, yMax, { xLabel: 'ω (rad/sn)', yLabel: 'X(ω)' });
        plotCurve(ctx, mapX, mapY, p.wRange[0], p.wRange[1], fn, c.green, 2.3, 460);
      }
    }
  }

  // ==========================================================================
  // TAB 3: SİSTEM H(ω) & SSB MODÜLASYON ZİNCİRİ LAB
  // ==========================================================================
  const sysState = { key: 'f16q6', stage: 0, wcPi: 8, convA: 1, convB: 2 };

  // Helper: symmetric triangle of peak A on [-W, W]
  function tri(w, W, A) {
    const aw = Math.abs(w);
    return aw <= W ? A * (1 - aw / W) : 0;
  }
  function triNeg(w, W, A) {
    return w <= 0 && w >= -W ? A * (1 + w / W) : 0;
  }
  function triPos(w, W, A) {
    return w >= 0 && w <= W ? A * (1 - w / W) : 0;
  }

  // Final 2016 Q6 SSB stage evaluator (omega in units of pi; W = 2*pi => W_pi = 2)
  function evalSsbStage(stage, wcPi, wPi) {
    const W = 2; // 2*pi
    if (stage === 0) return tri(wPi, W, 1); // X(w)
    if (stage === 1) return 0.5 * tri(wPi - wcPi, W, 1) + 0.5 * tri(wPi + wcPi, W, 1); // X_c(w)
    if (stage === 2) {
      // Lower sidebands: [wc - 2, wc] and [-wc, -wc + 2]
      return 0.5 * triNeg(wPi - wcPi, W, 1) + 0.5 * triPos(wPi + wcPi, W, 1); // X_tr(w)
    }
    if (stage === 3) {
      // X_rc(w) = 1/4 X(w) + 1/4 X_-(w - 2wc) + 1/4 X_+(w + 2wc)
      return 0.25 * tri(wPi, W, 1) + 0.25 * triNeg(wPi - 2 * wcPi, W, 1) + 0.25 * triPos(wPi + 2 * wcPi, W, 1);
    }
    // Stage 4: Y(w) = 1/4 X(w) after LPF [-2pi, 2pi]
    return 0.25 * tri(wPi, W, 1);
  }

  function applySysPreset(key) {
    sysState.key = key;
    document.querySelectorAll('[data-l12-sys]').forEach((b) => b.classList.toggle('active-chip', b.dataset.l12Sys === key));
    renderSysLab();
  }

  function renderSysLab() {
    const isSsb = sysState.key === 'f16q6';
    const isConv = sysState.key === 'ex17';
    const setDisp = (id, show) => {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? 'grid' : 'none';
    };
    setDisp('l12StageRow', isSsb);
    setDisp('l12WcRow', isSsb);
    setDisp('l12ConvARow', isConv);
    setDisp('l12ConvBRow', isConv);

    const topCanvas = document.getElementById('l12SysTopCanvas');
    const botCanvas = document.getElementById('l12SysBotCanvas');

    if (isSsb) {
      const stageNames = ['Giriş X(ω)', 'a) Modüle X_c(ω)', 'b) SSB X_tr(ω)', 'c) Demodüle X_rc(ω)', 'd) Çıkış Y(ω)'];
      setText('l12SysTitle', 'Final 2016 S6 (a–e) — SSB Modülasyon & Senkron Demodülasyon');
      setHtml('l12SysPill', texInline('y(t) = \\frac{1}{4}x(t)'));
      setText('l12StageVal', stageNames[sysState.stage]);
      setText('l12WcVal', `${sysState.wcPi}π`);
      setHtml('l12SysTopTitle', `Seçili Aşama: ${stageNames[sysState.stage]}`);
      setHtml('l12SysBotTitle', 'Final Çıkış ' + texInline('Y(\\omega) = \\frac{1}{4}X(\\omega)') + ' (LPF ' + texInline('[-2\\pi, 2\\pi]') + ' sonrası)');

      const steps = [
        {
          head: 'a) Modülasyon: x_c(t) = x(t)cos(ω_c t)',
          note: 'Üçgen spektrum ' + texInline('\\pm\\omega_c') + ' merkezlerine taşınır ve genliği yarıya (' + texInline('A/2') + ') iner:',
          tex: 'X_c(\\omega) = \\frac{1}{2}X(\\omega - \\omega_c) + \\frac{1}{2}X(\\omega + \\omega_c)'
        },
        {
          head: 'b) Tek Yan Bant Filtresi H(ω): X_tr(ω)',
          note: texInline('H(\\omega)') + ' yalnızca iç yarımları (alt yan bantlar: ' + texInline('[-\\omega_c, -\\omega_c+2\\pi]') + ' ve ' + texInline('[\\omega_c-2\\pi, \\omega_c]') + ') geçirir:',
          tex: 'X_{tr}(\\omega) = \\frac{1}{2}X_-(\\omega - \\omega_c) + \\frac{1}{2}X_+(\\omega + \\omega_c)'
        },
        {
          head: 'c) Senkron Demodülasyon: x_rc(t) = x_tr(t)cos(ω_c t)',
          note: 'Tekrar ' + texInline('\\pm\\omega_c') + ' kaydırma yapıldığında ' + texInline('\\frac{1}{4}X_-(\\omega)') + ' ve ' + texInline('\\frac{1}{4}X_+(\\omega)') + ' tam ' + texInline('\\omega=0') + '\'da birleşip tam üçgeni yeniden oluşturur:',
          tex: 'X_{rc}(\\omega) = \\frac{1}{4}X(\\omega) + \\frac{1}{4}X_-(\\omega - 2\\omega_c) + \\frac{1}{4}X_+(\\omega + 2\\omega_c)'
        },
        {
          head: 'd–e) LPF [-2π, 2π] Çıkışı ve Geri Kazanım',
          note: texInline('\\pm 2\\omega_c') + ' kopyaları LPF tarafından elenir; işaret genliği ' + texInline('1/4') + ' ölçeğinde bozulmasız geri elde edilir:',
          tex: 'Y(\\omega) = \\frac{1}{4}X(\\omega) \\implies y(t) = \\frac{1}{4}x(t)'
        }
      ];
      setHtml('l12SysStepsBox', `<div class="exam-sol-label">Final 2016 S6 Aşama Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      const maxW = 2 * sysState.wcPi + 3;
      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -maxW, maxW, -0.1, 1.2, {
          xLabel: 'ω / π',
          yLabel: 'Genlik (× A)'
        });
        // If stage 2, shade SSB filter H(w)
        if (sysState.stage === 2) {
          ctx.save();
          ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
          const drawBand = (a, b) => {
            const x1 = mapX(a), x2 = mapX(b), yTop = mapY(1), yBot = mapY(0);
            ctx.fillRect(x1, yTop, x2 - x1, yBot - yTop);
          };
          drawBand(-sysState.wcPi, -sysState.wcPi + 2);
          drawBand(sysState.wcPi - 2, sysState.wcPi);
          ctx.restore();
        }
        plotCurve(ctx, mapX, mapY, -maxW, maxW, (wp) => evalSsbStage(sysState.stage, sysState.wcPi, wp), c.blue, 2.4, 600);
        setHtml('l12SysTopBadge', texInline(`\\omega_c = ${sysState.wcPi}\\pi`));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, -0.1, 1.2, { xLabel: 'ω / π', yLabel: 'X(ω) vs Y(ω)' });
        plotCurve(ctx, mapX, mapY, -6, 6, (wp) => tri(wp, 2, 1), c.amber, 1.6, 320, [5, 4]);
        plotCurve(ctx, mapX, mapY, -6, 6, (wp) => 0.25 * tri(wp, 2, 1), c.green, 2.4, 320);
        setHtml('l12SysBotBadge', texInline('Y(0) = A/4'));
      }
    } else if (sysState.key === 'f16q5') {
      setText('l12SysTitle', 'Final 2016 S5 — Dikdörtgen Spektrum Kesişimi ve Ters CTFT');
      setHtml('l12SysPill', texInline('y(t) = \\frac{\\sin(\\omega_0 t)}{\\pi t}'));
      setHtml('l12SysTopTitle', 'Frekans Domeni: ' + texInline('X(\\omega)') + ' (sarı), ' + texInline('H(\\omega)') + ' (kırmızı) ve Çarpım ' + texInline('Y(\\omega)') + ' (yeşil)');
      setHtml('l12SysBotTitle', 'Zaman Domeni Çıkışı: ' + texInline('y(t) = \\frac{\\sin(\\omega_0 t)}{\\pi t}'));

      const steps = [
        {
          head: 'Destek aralıklarının kesişimi',
          note: texInline('X(\\omega)=1\\;[-\\omega_0, 2\\omega_0]') + ' ve ' + texInline('H(\\omega)=1\\;[-2\\omega_0, \\omega_0]') + ' çarpılınca yalnızca ortak aralık kalır:',
          tex: 'Y(\\omega) = X(\\omega)H(\\omega) = \\begin{cases} 1, & |\\omega| \\le \\omega_0 \\\\ 0, & |\\omega| > \\omega_0 \\end{cases}'
        },
        {
          head: 'Ters Fourier dönüşümü',
          note: 'L12 Örnek 5 çiftinden doğrudan sinc darbesi elde edilir:',
          tex: 'y(t) = \\frac{1}{2\\pi}\\int_{-\\omega_0}^{\\omega_0} e^{j\\omega t}\\,d\\omega = \\frac{\\sin(\\omega_0 t)}{\\pi t}'
        }
      ];
      setHtml('l12SysStepsBox', `<div class="exam-sol-label">Final 2016 S5 Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -3, 3, -0.15, 1.35, { xLabel: 'ω / ω₀', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -3, 3, (u) => (u >= -1 && u <= 2 ? 1.04 : 0), c.amber, 1.8, 360, [6, 4]);
        plotCurve(ctx, mapX, mapY, -3, 3, (u) => (u >= -2 && u <= 1 ? 0.96 : 0), c.red, 1.8, 360, [3, 3]);
        plotCurve(ctx, mapX, mapY, -3, 3, (u) => (Math.abs(u) <= 1 ? 1.0 : 0), c.green, 2.8, 360);
        setHtml('l12SysTopBadge', texInline('[-\\omega_0, \\omega_0]'));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -12, 12, -0.12, 0.4, { xLabel: 'ω₀ t', yLabel: 'y(t) / ω₀' });
        plotCurve(ctx, mapX, mapY, -12, 12, (u) => (1 / PI) * sincUnnorm(u), c.blue, 2.3, 420);
        setHtml('l12SysBotBadge', texInline('y(0) = \\omega_0/\\pi'));
      }
    } else if (sysState.key === 'f15q5') {
      setText('l12SysTitle', 'Final 2015 S5 — Kosinüs Modülasyonu ve İdeal LPF');
      setHtml('l12SysPill', texInline('y(t) = \\frac{1}{2}\\cos\\left(\\frac{3\\omega_0}{2}t\\right)'));
      setHtml('l12SysTopTitle', 'Modüle Spektrum ' + texInline('W(\\omega)') + ' ve LPF ' + texInline('[-2\\omega_0, 2\\omega_0]'));
      setHtml('l12SysBotTitle', 'Zaman Domeni: ' + texInline('w(t)') + ' (kesikli) vs Çıkış ' + texInline('y(t) = \\frac{1}{2}\\cos(\\frac{3\\omega_0}{2}t)'));

      const steps = [
        {
          head: 'Çarpım spektrumu W(ω)',
          note: texInline('\\cos(\\frac{\\omega_0}{2}t)') + ' spektrumu (' + texInline('\\pm 0.5\\omega_0') + ') taşıyıcı ' + texInline('\\pm 2\\omega_0') + ' kadar kayar:',
          tex: 'W(\\omega) = \\frac{\\pi}{2}\\left[\\delta\\!\\left(\\omega\\pm\\frac{3\\omega_0}{2}\\right) + \\delta\\!\\left(\\omega\\pm\\frac{5\\omega_0}{2}\\right)\\right]'
        },
        {
          head: 'İdeal LPF (|ω| ≤ 2ω₀) süzmesi',
          note: texInline('|\\pm 1{,}5\\omega_0| \\le 2\\omega_0') + ' geçerken ' + texInline('|\\pm 2{,}5\\omega_0| > 2\\omega_0') + ' engellenir:',
          tex: 'Y(\\omega) = \\frac{\\pi}{2}\\left[\\delta\\!\\left(\\omega-\\frac{3\\omega_0}{2}\\right) + \\delta\\!\\left(\\omega+\\frac{3\\omega_0}{2}\\right)\\right] \\implies y(t) = \\frac{1}{2}\\cos\\!\\left(\\frac{3\\omega_0}{2}t\\right)'
        }
      ];
      setHtml('l12SysStepsBox', `<div class="exam-sol-label">Final 2015 S5 Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -3.2, 3.2, -0.15, 2.0, { xLabel: 'ω / ω₀', yLabel: 'W(ω), H(ω)' });
        ctx.save();
        ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
        const x1 = mapX(-2), x2 = mapX(2), yTop = mapY(1), yBot = mapY(0);
        ctx.fillRect(x1, yTop, x2 - x1, yBot - yTop);
        ctx.restore();
        plotImpulses(ctx, mapX, mapY, [
          { x: -2.5, y: PI / 2, color: c.red },
          { x: -1.5, y: PI / 2, color: c.green },
          { x: 1.5, y: PI / 2, color: c.green },
          { x: 2.5, y: PI / 2, color: c.red }
        ]);
        setHtml('l12SysTopBadge', texInline('\\pm 1{,}5\\omega_0 \\text{ geçer}'));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -2 * PI, 2 * PI, -1.2, 1.2, { xLabel: 'ω₀ t', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -2 * PI, 2 * PI, (u) => Math.cos(0.5 * u) * Math.cos(2 * u), c.amber, 1.5, 420, [5, 4]);
        plotCurve(ctx, mapX, mapY, -2 * PI, 2 * PI, (u) => 0.5 * Math.cos(1.5 * u), c.green, 2.4, 420);
        setHtml('l12SysBotBadge', texInline('y(t) = \\frac{1}{2}\\cos(1{,}5\\omega_0 t)'));
      }
    } else {
      // L12 Örnek 17: e^{-at}u(t) * e^{-bt}u(t)
      const a = sysState.convA, b = sysState.convB;
      const same = Math.abs(a - b) < 1e-6;
      setText('l12SysTitle', 'L12 Örnek 17 — Üstel Konvolüsyon: H(ω)X(ω)');
      setHtml('l12SysPill', same ? texInline('a = b \\implies t e^{-at}u(t)') : texInline('a \\neq b'));
      setText('l12ConvAVal', fmtFrac(a, 8, 2));
      setText('l12ConvBVal', fmtFrac(b, 8, 2));
      setHtml('l12SysTopTitle', 'Frekans Domeni Genliği ' + texInline('|Y(\\omega)| = |H(\\omega)X(\\omega)|'));
      setHtml('l12SysBotTitle', 'Zaman Domeni Çıkışı ' + texInline('y(t)'));

      const yExpr = same
        ? `y(t) = t\\,e^{-${texFrac(a, 8, 2)}t}u(t)`
        : `y(t) = \\frac{1}{${texFrac(b - a, 8, 2)}}\\left(e^{-${texFrac(a, 8, 2)}t} - e^{-${texFrac(b, 8, 2)}t}\\right)u(t)`;
      const steps = [
        {
          head: 'Frekans domeninde çarpım Y(ω) = H(ω)X(ω)',
          note: 'İki tek taraflı üstelin dönüşümleri çarpılır:',
          tex: `Y(\\omega) = \\frac{1}{(${texFrac(a, 8, 2)}+j\\omega)(${texFrac(b, 8, 2)}+j\\omega)}`
        },
        {
          head: same ? 'Çift kutup durumu (a = b → L12 Örnek 11)' : 'Basit kesirlere ayırma (a ≠ b → L12 Örnek 1)',
          note: same
            ? 'Payda tam kare olduğundan frekansta türev çifti (Örnek 11) doğrudan uygulanır:'
            : 'Basit kesirlere ayırıp Örnek 1 çiftiyle ters dönüşüm alınır:',
          tex: yExpr
        }
      ];
      setHtml('l12SysStepsBox', `<div class="exam-sol-label">L12 Örnek 17 Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const y0 = 1 / (a * b);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -8, 8, -0.05 * y0, y0 * 1.25, { xLabel: 'ω', yLabel: '|Y(ω)|' });
        plotCurve(ctx, mapX, mapY, -8, 8, (ww) => 1 / (Math.hypot(a, ww) * Math.hypot(b, ww)), c.blue, 2.3, 380);
        setHtml('l12SysTopBadge', texInline(`|Y(0)| = ${fmtNum(y0, 2)}`));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const evalY = (t) => (t < 0 ? 0 : (same ? t * Math.exp(-a * t) : (Math.exp(-a * t) - Math.exp(-b * t)) / (b - a)));
        let peak = 0.2;
        for (let i = 0; i <= 100; i++) peak = Math.max(peak, evalY(i * 0.06));
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -1, 6, -0.08 * peak, peak * 1.25, { xLabel: 't', yLabel: 'y(t)' });
        plotCurve(ctx, mapX, mapY, -1, 6, evalY, c.green, 2.4, 380);
        setHtml('l12SysBotBadge', texInline(`y_{\\max} \\approx ${fmtNum(peak, 3)}`));
      }
    }
  }

  // ==========================================================================
  // TAB 4: ALL 19 L12 SLIDE EXAMPLES (Ö1–Ö19) + ALL 6 L12 FINAL EXAM QUESTIONS
  // ==========================================================================
  const PROBLEMS = [
    // --- FINAL EXAM QUESTIONS (L12) ---
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S4',
      title: 'Pencerelenmiş Kosinüs İşaretinin Fourier Dönüşümü',
      promptHtml: texInline('|t|\\le T_1') + ' aralığında ' + texInline('\\cos(\\pi t)') + ', ' + texInline('|t|>T_1') + ' için 0 olan sürekli zaman işaretinin Fourier dönüşümünü bulunuz.',
      promptTex: 'x(t) = \\begin{cases} \\cos(\\pi t), & |t| \\le T_1 \\\\ 0, & |t| > T_1 \\end{cases}, \\qquad X(\\omega) = ?',
      hint: 'Euler açılımıyla ' + texInline('\\cos(\\pi t) = \\frac{1}{2}(e^{j\\pi t} + e^{-j\\pi t})') + ' yazıp ' + texInline('[-T_1, T_1]') + ' aralığında doğrudan integre edin (veya kare darbe × kosinüs modülasyonu kullanın).',
      vizId: 'pair:f16q4',
      steps: [
        {
          head: 'CTFT integralini Euler ile iki üstele ayırma',
          note: 'İntegral sınırları ' + texInline('[-T_1, T_1]') + ' olur:',
          tex: 'X(\\omega) = \\int_{-T_1}^{T_1} \\frac{e^{j\\pi t} + e^{-j\\pi t}}{2} e^{-j\\omega t}\\,dt = \\frac{1}{2}\\int_{-T_1}^{T_1} e^{-j(\\omega-\\pi)t}\\,dt + \\frac{1}{2}\\int_{-T_1}^{T_1} e^{-j(\\omega+\\pi)t}\\,dt'
        },
        {
          head: 'İntegralleri sinüs formuna toplama',
          note: texInline('\\int_{-T_1}^{T_1} e^{-j\\Omega t}\\,dt = \\frac{2\\sin(\\Omega T_1)}{\\Omega}') + ' özdeşliği her iki terime uygulanır:',
          tex: 'X(\\omega) = \\frac{1}{\\omega + \\pi}\\sin\\!\\big(T_1(\\omega + \\pi)\\big) + \\frac{1}{\\omega - \\pi}\\sin\\!\\big(T_1(\\omega - \\pi)\\big)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S5',
      title: 'Kaydırılmış Dikdörtgen Spektrumların Çarpımı ve Ters CTFT',
      promptHtml: 'Genliği 1 olan ' + texInline('X(\\omega)') + ' (' + texInline('[-\\omega_0, 2\\omega_0]') + ') işareti, genliği 1 olan ' + texInline('H(\\omega)') + ' (' + texInline('[-2\\omega_0, \\omega_0]') + ') sistemine uygulanırsa çıkış ' + texInline('y(t)') + ' ne olur?',
      promptTex: 'Y(\\omega) = X(\\omega)H(\\omega), \\qquad [-\\omega_0, 2\\omega_0] \\cap [-2\\omega_0, \\omega_0] = [-\\omega_0, \\omega_0]',
      hint: 'İki dikdörtgenin çarpımı yalnızca kesişim bölgesinde 1, diğer her yerde 0 verir; ardından ters CTFT alın.',
      vizId: 'sys:f16q5',
      steps: [
        {
          head: 'Frekans domeninde çarpım Y(ω)',
          note: 'Ortak aralık ' + texInline('[-\\omega_0, \\omega_0]') + ' olduğundan simetrik ideal alçak geçiren pencere çıkar:',
          tex: 'Y(\\omega) = \\begin{cases} 1, & |\\omega| \\le \\omega_0 \\\\ 0, & |\\omega| > \\omega_0 \\end{cases}'
        },
        {
          head: 'Ters CTFT ile y(t)',
          note: 'L12 Örnek 5 integrali ile sonuç doğrudan yazılır:',
          tex: 'y(t) = \\frac{1}{2\\pi}\\int_{-\\omega_0}^{\\omega_0} e^{j\\omega t}\\,d\\omega = \\frac{\\sin(\\omega_0 t)}{\\pi t}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S6 (a–e)',
      title: 'Tek Yan Bant (SSB) Modülasyon, Filtreleme ve Senkron Demodülasyon',
      promptHtml: 'Spektrumu ' + texInline('[-2\\pi, 2\\pi]') + ' aralığında tepe genliği ' + texInline('A') + ' olan üçgen ' + texInline('X(\\omega)') + ' işareti önce ' + texInline('\\cos(\\omega_c t)') + ' (' + texInline('\\omega_c \\gg 2\\pi') + ') ile çarpılıp alt yan bant filtresi ' + texInline('H(\\omega)') + '\'dan geçiriliyor; alıcıda tekrar ' + texInline('\\cos(\\omega_c t)') + ' ve LPF ' + texInline('[-2\\pi, 2\\pi]') + ' uygulanıyor. a) ' + texInline('X_c') + ', b) ' + texInline('X_{tr}') + ', c) ' + texInline('X_{rc}') + ', d) ' + texInline('Y(\\omega)') + ' ve e) geri kazanımı bulunuz.',
      promptTex: 'x(t) \\xrightarrow{\\times\\cos\\omega_c t} x_c \\xrightarrow{H(\\omega)} x_{tr} \\xrightarrow{\\times\\cos\\omega_c t} x_{rc} \\xrightarrow{\\text{LPF }[-2\\pi,2\\pi]} y(t)',
      hint: 'Üçgeni ' + texInline('X(\\omega)=X_-(\\omega)+X_+(\\omega)') + ' diye iki yarım dik üçgene ayırırsanız her kaydırmada hangi yarımın nereye gittiği hatasız takip edilir.',
      vizId: 'sys:f16q6',
      steps: [
        {
          head: 'a) Modülasyon çıkışı X_c(ω)',
          note: 'Üçgen ' + texInline('\\pm\\omega_c') + ' merkezlerine kopyalanır, tepe genliği ' + texInline('A/2') + ' olur:',
          tex: 'X_c(\\omega) = \\frac{1}{2}X(\\omega - \\omega_c) + \\frac{1}{2}X(\\omega + \\omega_c)'
        },
        {
          head: 'b) SSB filtresi çıkışı X_tr(ω)',
          note: texInline('H(\\omega)') + ' yalnızca ' + texInline('[-\\omega_c, -\\omega_c+2\\pi]') + ' ve ' + texInline('[\\omega_c-2\\pi, \\omega_c]') + ' iç yarımlarını geçirir:',
          tex: 'X_{tr}(\\omega) = \\frac{1}{2}X_-(\\omega - \\omega_c) + \\frac{1}{2}X_+(\\omega + \\omega_c)'
        },
        {
          head: 'c) Senkron demodülasyon çıkışı X_rc(ω)',
          note: 'Tekrar ' + texInline('\\cos(\\omega_c t)') + ' ile çarpım iki yarımı ' + texInline('\\omega=0') + '\'da birleştirip tam üçgen oluşturur:',
          tex: 'X_{rc}(\\omega) = \\frac{1}{4}X(\\omega) + \\frac{1}{4}X_-(\\omega - 2\\omega_c) + \\frac{1}{4}X_+(\\omega + 2\\omega_c)'
        },
        {
          head: 'd–e) LPF Çıkışı Y(ω) ve Geri Kazanım Kararı',
          note: texInline('\\pm 2\\omega_c') + ' bileşenleri LPF dışında kalır; ' + texInline('x(t)') + ' yalnızca ' + texInline('1/4') + ' genlik ölçeğiyle bozulmasız geri elde edilir:',
          tex: 'Y(\\omega) = \\frac{1}{4}X(\\omega) \\implies y(t) = \\frac{1}{4}x(t)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S3 (a & b)',
      title: 'Üç Dürtülü İşaretin CTFT\'si ve Periyodik Tekrarının Fourier Serisi',
      promptHtml: 'a) ' + texInline('x(t) = \\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1)') + ' işaretinin Fourier dönüşümünü, b) ' + texInline('x_1(t) = \\sum_{k=-\\infty}^{\\infty} x(t - kT_1)') + ' periyodik işaretinin temel periyodunu ve Fourier seri katsayılarını bulunuz.',
      promptTex: 'x(t) = \\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1), \\qquad x_1(t) = \\sum_{m=-\\infty}^{\\infty} x(t - mT_1)',
      hint: 'a şıkkında ' + texInline('\\mathcal{F}\\{\\delta(t-t_0)\\}=e^{-j\\omega t_0}') + ', b şıkkında ' + texInline('a_k = \\frac{1}{T_1}X(k\\omega_0)') + ' bağıntısını kullanın.',
      vizId: 'pair:f15q3a',
      steps: [
        {
          head: 'a) Doğrudan CTFT',
          note: 'Dürtü süzme özelliği ve Euler kosinüs özdeşliği uygulanır:',
          tex: 'X(\\omega) = 1 - \\frac{1}{2}e^{j\\omega} - \\frac{1}{2}e^{-j\\omega} = 1 - \\cos(\\omega)'
        },
        {
          head: 'b) Periyodik tekrar ve a_k = (1/T₁) X(kω₀)',
          note: 'Temel periyot ' + texInline('T_0 = T_1') + ', temel frekans ' + texInline('\\omega_0 = \\frac{2\\pi}{T_1}') + ' olur:',
          tex: 'T_0 = T_1, \\qquad \\omega_0 = \\frac{2\\pi}{T_1}, \\qquad a_k = \\frac{1}{T_1}X(k\\omega_0) = \\frac{1 - \\cos(k\\omega_0)}{T_1}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S4',
      title: 'Çift Taraflılık Özelliği ile 1/(a² + t²) Fourier Dönüşümü',
      promptHtml: texInline('x_1(t)=e^{-a|t|} \\leftrightarrow X_1(\\omega)=\\frac{2a}{a^2+\\omega^2}') + ' verildiğine göre ' + texInline('x_2(t)=\\frac{1}{a^2+t^2}') + ' işaretinin Fourier dönüşümünü bulunuz.',
      promptTex: 'x_2(t) = \\frac{1}{a^2 + t^2} \\;\\xleftrightarrow{\\mathcal{F}}\\; X_2(\\omega) = ?',
      hint: 'Çift taraflılık: ' + texInline('X_1(t) \\leftrightarrow 2\\pi x_1(-\\omega)') + '; ardından ' + texInline('2a') + ' ile bölün.',
      vizId: 'pair:ex15',
      steps: [
        {
          head: 'Çift taraflılık (Duality) ve ölçekleme',
          note: texInline('x_2(t) = \\frac{1}{2a}X_1(t)') + ' yazılır ve ' + texInline('x_1(-\\omega)=e^{-a|-\\omega|}=e^{-a|\\omega|}') + ' kullanılır:',
          tex: 'X_2(\\omega) = \\frac{1}{2a}\\cdot 2\\pi\\,x_1(-\\omega) = \\frac{\\pi}{a}e^{-a|\\omega|}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S5',
      title: 'Kosinüs Modülasyonu ve İdeal Alçak Geçiren Filtre',
      promptHtml: texInline('x(t)=\\cos(\\frac{\\omega_0}{2}t)') + ' işareti önce ' + texInline('\\cos(2\\omega_0 t)') + ' ile çarpılıp ardından ' + texInline('[-2\\omega_0, 2\\omega_0]') + ' bandında genliği 1 olan ideal LPF\'den geçirilmektedir. Çıkış ' + texInline('y(t)') + ' nedir?',
      promptTex: 'w(t) = \\cos\\!\\left(\\frac{\\omega_0}{2}t\\right)\\cos(2\\omega_0 t) \\xrightarrow{H(\\omega):\\,|\\omega|\\le 2\\omega_0} y(t)',
      hint: 'Frekanslar ' + texInline('2\\omega_0 \\pm 0{,}5\\omega_0 = 1{,}5\\omega_0, 2{,}5\\omega_0') + ' olur; hangisi ' + texInline('2\\omega_0') + ' altında kalıyor?',
      vizId: 'sys:f15q5',
      steps: [
        {
          head: 'Çarpım spektrumu W(ω)',
          note: 'Kosinüs modülasyonu dürtüleri ' + texInline('\\pm 2\\omega_0') + ' kaydırıp genliği yarıya indirir:',
          tex: 'W(\\omega) = \\frac{\\pi}{2}\\left[\\delta\\!\\left(\\omega-\\frac{5\\omega_0}{2}\\right) + \\delta\\!\\left(\\omega-\\frac{3\\omega_0}{2}\\right) + \\delta\\!\\left(\\omega+\\frac{3\\omega_0}{2}\\right) + \\delta\\!\\left(\\omega+\\frac{5\\omega_0}{2}\\right)\\right]'
        },
        {
          head: 'LPF geçişi ve ters CTFT',
          note: 'Sadece ' + texInline('\\pm\\frac{3\\omega_0}{2}') + ' geçer:',
          tex: 'Y(\\omega) = \\frac{\\pi}{2}\\delta\\!\\left(\\omega-\\frac{3\\omega_0}{2}\\right) + \\frac{\\pi}{2}\\delta\\!\\left(\\omega+\\frac{3\\omega_0}{2}\\right) \\implies y(t) = \\frac{1}{2}\\cos\\!\\left(\\frac{3\\omega_0}{2}t\\right)'
        }
      ]
    },

    // --- ALL 19 SLIDE EXAMPLES (L12 Ö1–Ö19) ---
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 1',
      title: 'Tek Taraflı Üstel İşaret: e⁻ᵃᵗ u(t)',
      promptHtml: texInline('a>0') + ' olmak üzere ' + texInline('x(t)=e^{-at}u(t)') + ' işaretinin CTFT\'sini bulunuz (S. 10–14).',
      promptTex: 'x(t) = e^{-at}u(t) \\quad (a>0), \\qquad X(\\omega) = ?',
      vizId: 'pair:ex1',
      steps: [
        {
          head: 'Analiz integrali [0, ∞)',
          note: texInline('a>0') + ' olduğundan ' + texInline('t\\to\\infty') + ' için üstel terim sıfıra gider:',
          tex: 'X(\\omega) = \\int_0^{\\infty} e^{-(a+j\\omega)t}\\,dt = \\left.-\\frac{1}{a+j\\omega}e^{-(a+j\\omega)t}\\right|_0^{\\infty} = \\frac{1}{a+j\\omega}'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 2',
      title: 'Çift Taraflı Üstel İşaret: e⁻ᵃ|ᵗ|',
      promptHtml: texInline('a>0') + ' için ' + texInline('x(t)=e^{-a|t|}') + ' işaretinin CTFT\'sini bulunuz (S. 15–24).',
      promptTex: 'x(t) = e^{-a|t|} = \\begin{cases} e^{-at}, & t\\ge 0 \\\\ e^{at}, & t<0 \\end{cases}, \\qquad X(\\omega) = ?',
      vizId: 'pair:ex2',
      steps: [
        {
          head: 'İntegrali iki yarıya bölüp birleştirme',
          note: 'Pozitif taraf Örnek 1\'den ' + texInline('\\frac{1}{a+j\\omega}') + ', negatif taraf ' + texInline('\\frac{1}{a-j\\omega}') + ' verir:',
          tex: 'X(\\omega) = \\frac{1}{a+j\\omega} + \\frac{1}{a-j\\omega} = \\frac{2a}{a^2 + \\omega^2}'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 3',
      title: 'Birim Dürtünün Fourier Dönüşümü: δ(t)',
      promptHtml: texInline('x(t)=\\delta(t)') + ' için ' + texInline('X(\\omega)') + ' nedir (S. 25–26)?',
      promptTex: 'x(t) = \\delta(t) \\implies X(\\omega) = ?',
      steps: [
        {
          head: 'Dürtü süzme özelliği',
          note: 'Birim dürtü tüm frekansları eşit ağırlıkla (1) içerir:',
          tex: 'X(\\omega) = \\int_{-\\infty}^{\\infty} \\delta(t)e^{-j\\omega t}\\,dt = e^0 = 1'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 4',
      title: 'Dikdörtgen Darbe: |t| ≤ T₁',
      promptHtml: texInline('|t|\\le T_1') + ' aralığında 1, dışında 0 olan kare darbenin CTFT\'sini bulunuz (S. 27–36).',
      promptTex: 'x(t) = \\begin{cases} 1, & |t|\\le T_1 \\\\ 0, & |t|>T_1 \\end{cases} \\implies X(\\omega) = ?',
      vizId: 'pair:ex4',
      steps: [
        {
          head: 'İntegral ve Euler sinüs özdeşliği',
          note: 'Sınırlar ' + texInline('[-T_1, T_1]') + ' olur:',
          tex: 'X(\\omega) = \\int_{-T_1}^{T_1} e^{-j\\omega t}\\,dt = \\frac{e^{j\\omega T_1} - e^{-j\\omega T_1}}{j\\omega} = \\frac{2}{\\omega}\\sin(\\omega T_1)'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 5',
      title: 'Ters CTFT: İdeal Alçak Geçiren Spektrum |ω| ≤ W',
      promptHtml: texInline('|\\omega|\\le W') + ' aralığında 1, dışında 0 olan ' + texInline('X(\\omega)') + ' spektrumunun zaman işareti ' + texInline('x(t)') + '\'yi bulunuz (S. 38–49).',
      promptTex: 'X(\\omega) = \\begin{cases} 1, & |\\omega|\\le W \\\\ 0, & |\\omega|>W \\end{cases} \\implies x(t) = ?',
      vizId: 'pair:ex5',
      steps: [
        {
          head: 'Ters CTFT integrali',
          note: 'Frekansta keskin sınırlama zamanda sonsuz uzanan sinc üretir:',
          tex: 'x(t) = \\frac{1}{2\\pi}\\int_{-W}^{W} e^{j\\omega t}\\,d\\omega = \\frac{e^{jWt}-e^{-jWt}}{2\\pi j t} = \\frac{1}{\\pi t}\\sin(Wt)'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 6',
      title: 'Tek Frekans Dürtüsünün Ters CTFT\'si: 2π δ(ω − ω₀)',
      promptHtml: texInline('\\omega=\\omega_0') + ' noktasında ağırlığı ' + texInline('2\\pi') + ' olan tek dürtünün zaman karşılığı nedir (S. 50–56)?',
      promptTex: 'X(\\omega) = 2\\pi\\delta(\\omega - \\omega_0) \\implies x(t) = ?',
      steps: [
        {
          head: 'Ters CTFT ile süzme',
          note: texInline('2\\pi') + ' çarpanları sadeleşir:',
          tex: 'x(t) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} 2\\pi\\delta(\\omega - \\omega_0)e^{j\\omega t}\\,d\\omega = e^{j\\omega_0 t}'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 7',
      title: 'k-ıncı Harmonik Dürtüsü: 2π δ(ω − kω₀)',
      promptHtml: texInline('X(\\omega) = 2\\pi\\delta(\\omega - k\\omega_0)') + ' spektrumunun zaman karşılığını yazıp periyodik işaret CTFT\'sine bağlayınız (S. 57–65).',
      promptTex: 'X(\\omega) = 2\\pi\\delta(\\omega - k\\omega_0) \\iff x(t) = e^{jk\\omega_0 t}',
      steps: [
        {
          head: 'Periyodik işaretlerin Fourier dönüşümü köprüsü',
          note: 'Örnek 6\'da ' + texInline('\\omega_0 \\to k\\omega_0') + ' yazılarak doğrusallıkla Fourier serisine geçilir:',
          tex: 'x(t) = \\sum_{k=-\\infty}^{\\infty} a_k e^{jk\\omega_0 t} \\iff X(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi a_k\\,\\delta(\\omega - k\\omega_0)'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 8',
      title: 'Zamanda Öteleme & Doğrusallık: İki Basamaklı Darbe',
      promptHtml: texInline('x_1(t)') + ' (' + texInline('|t|\\le 1/2') + ') ve ' + texInline('x_2(t)') + ' (' + texInline('|t|\\le 3/2') + ') kare darbeleriyle kurulan ' + texInline('x(t)=\\frac{1}{2}x_1(t-\\frac{5}{2})+x_2(t-\\frac{5}{2})') + ' işaretinin CTFT\'sini bulunuz (S. 68–75).',
      promptTex: 'x(t) = \\frac{1}{2}x_1\\!\\left(t-\\frac{5}{2}\\right) + x_2\\!\\left(t-\\frac{5}{2}\\right), \\qquad X(\\omega) = ?',
      steps: [
        {
          head: 'Örnek 4 + Zamanda Öteleme + Doğrusallık',
          note: texInline('X_1(\\omega)=\\frac{2}{\\omega}\\sin(\\frac{\\omega}{2})') + ' ve ' + texInline('X_2(\\omega)=\\frac{2}{\\omega}\\sin(\\frac{3\\omega}{2})') + ' yazılıp ' + texInline('e^{-j\\frac{5}{2}\\omega}') + ' ile çarpılır:',
          tex: 'X(\\omega) = \\frac{e^{-j\\frac{5}{2}\\omega}}{\\omega}\\sin\\!\\left(\\frac{\\omega}{2}\\right) + \\frac{2e^{-j\\frac{5}{2}\\omega}}{\\omega}\\sin\\!\\left(\\frac{3\\omega}{2}\\right)'
        }
      ]
    },
    {
      category: 'l12a',
      source: 'Slayt L12 · Örnek 9',
      title: 'Zamanda Ters Çevirme: eᵃᵗ u(−t)',
      promptHtml: 'Örnek 1\'i kullanarak ' + texInline('x(t)=e^{at}u(-t)') + ' (' + texInline('a>0') + ') işaretinin CTFT\'sini bulunuz (S. 77–81).',
      promptTex: 'x(t) = e^{at}u(-t) = x_1(-t) \\implies X(\\omega) = ?',
      steps: [
        {
          head: 'Ters çevirme özelliği: X(ω) = X₁(−ω)',
          note: texInline('X_1(\\omega) = \\frac{1}{a+j\\omega}') + ' ifadesinde ' + texInline('\\omega \\to -\\omega') + ' yazılır:',
          tex: 'X(\\omega) = X_1(-\\omega) = \\frac{1}{a - j\\omega}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 10',
      title: 'Zamanda Ölçekleme: e⁻²ᵃᵗ u(t)',
      promptHtml: 'Örnek 1\'den zaman ölçekleme özelliğiyle ' + texInline('x(t)=e^{-2at}u(t)') + ' dönüşümünü bulunuz (S. 85–87).',
      promptTex: 'x(t) = x_1(2t) \\implies X(\\omega) = \\frac{1}{2}X_1\\!\\left(\\frac{\\omega}{2}\\right)',
      steps: [
        {
          head: 'Ölçekleme çarpanı a_ölçek = 2',
          note: 'Pay ve payda 2 ile çarpılarak sadeleştirilir:',
          tex: 'X(\\omega) = \\frac{1}{2}\\cdot\\frac{1}{a + j\\frac{\\omega}{2}} = \\frac{1}{2a + j\\omega}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 11',
      title: 'Frekansta Türev: t e⁻ᵃᵗ u(t)',
      promptHtml: 'Frekansta türev özelliğiyle ' + texInline('x(t)=t e^{-at}u(t)') + ' (' + texInline('a>0') + ') dönüşümünü bulunuz (S. 90–92).',
      promptTex: 'x(t) = t\\,x_1(t) \\implies X(\\omega) = j\\frac{d X_1(\\omega)}{d\\omega}',
      steps: [
        {
          head: '1/(a+jω) türevini alma',
          note: texInline('\\frac{d}{d\\omega}(a+j\\omega)^{-1} = -j(a+j\\omega)^{-2}') + ' olup ' + texInline('j(-j) = +1') + ' verir:',
          tex: 'X(\\omega) = j\\cdot\\frac{-j}{(a+j\\omega)^2} = \\frac{1}{(a+j\\omega)^2}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 12',
      title: 'Çift Taraflılık: Sabit İşaret x(t) = 1',
      promptHtml: texInline('\\delta(t) \\leftrightarrow 1') + ' çiftinden çift taraflılık ile ' + texInline('x(t) = 1') + ' dönüşümünü bulunuz (S. 94–96).',
      promptTex: 'x(t) = 1 \\implies X(\\omega) = ?',
      steps: [
        {
          head: 'Duality uygulaması',
          note: texInline('X_1(t)=1 \\leftrightarrow 2\\pi x_1(-\\omega) = 2\\pi\\delta(-\\omega)') + ' ve dürtü çift fonksiyon olduğu için:',
          tex: 'X(\\omega) = 2\\pi\\delta(\\omega)'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 13',
      title: 'Kaydırılmış Dürtü δ(t − a) — İki Yöntemle (Öteleme & Duality)',
      promptHtml: texInline('x(t)=\\delta(t-a)') + ' işaretinin CTFT\'sini hem zamanda öteleme hem çift taraflılık özelliğiyle bulunuz (S. 97–103).',
      promptTex: 'x(t) = \\delta(t - a) \\implies X(\\omega) = ?',
      steps: [
        {
          head: 'Yöntem 1 (Öteleme) ve Yöntem 2 (Çift Taraflılık)',
          note: '1) ' + texInline('\\delta(t)\\leftrightarrow 1') + ' ifadesi ' + texInline('a') + ' ötelenir. 2) ' + texInline('e^{jat}\\leftrightarrow 2\\pi\\delta(\\omega-a)') + ' çiftine duality uygulanır:',
          tex: '\\text{Öteleme: } e^{-j\\omega a}\\cdot 1 = e^{-j\\omega a}, \\qquad \\text{Duality: } \\frac{1}{2\\pi}\\cdot 2\\pi e^{ja(-\\omega)} = e^{-ja\\omega}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 14',
      title: 'Çift Taraflılık ile sin(at)/(πt) Dönüşümü',
      promptHtml: 'Örnek 4 kare darbe çiftinden çift taraflılık kullanarak ' + texInline('x(t)=\\frac{\\sin(at)}{\\pi t}') + ' dönüşümünü bulunuz (S. 104–107).',
      promptTex: 'x(t) = \\frac{\\sin(at)}{\\pi t} \\implies X(\\omega) = ?',
      vizId: 'pair:ex5',
      steps: [
        {
          head: 'x(t) = (1/2π) X₂(t) dönüşümü',
          note: texInline('T_1 = a') + ' seçilip ' + texInline('x_2(t)=\\text{rect}(t/2a) \\leftrightarrow \\frac{2}{\\omega}\\sin(a\\omega)') + ' çiftine duality uygulanır:',
          tex: 'X(\\omega) = \\frac{1}{2\\pi}\\cdot 2\\pi\\,x_2(-\\omega) = \\begin{cases} 1, & |\\omega| \\le a \\\\ 0, & |\\omega| > a \\end{cases}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 15',
      title: 'Çift Taraflılık ile 1/(a² + t²) Dönüşümü',
      promptHtml: 'Örnek 2\'den çift taraflılık ile ' + texInline('x(t)=\\frac{1}{a^2+t^2}') + ' (' + texInline('a>0') + ') dönüşümünü bulunuz (S. 108–110).',
      promptTex: 'x(t) = \\frac{1}{a^2 + t^2} \\implies X(\\omega) = ?',
      vizId: 'pair:ex15',
      steps: [
        {
          head: 'Örnek 2 çiftine duality uygulama',
          note: texInline('x(t)=\\frac{1}{2a}X_1(t)') + ' olduğundan sonuç ' + texInline('\\frac{2\\pi}{2a}x_1(-\\omega)') + ' çıkar:',
          tex: 'X(\\omega) = \\frac{\\pi}{a}e^{-a|-\\omega|} = \\frac{\\pi}{a}e^{-a|\\omega|}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 16',
      title: 'Gecikme Sistemi: h(t) = δ(t − t₀)',
      promptHtml: 'Darbe cevabı ' + texInline('h(t)=\\delta(t-t_0)') + ' olan DZD sisteme ' + texInline('x(t)') + ' girerse çıkış ' + texInline('y(t)') + '\'yi frekans domeninde bulunuz (S. 113–119).',
      promptTex: 'h(t) = \\delta(t - t_0) \\implies Y(\\omega) = H(\\omega)X(\\omega) \\implies y(t) = ?',
      steps: [
        {
          head: 'Transfer fonksiyonu ve zamanda öteleme',
          note: texInline('H(\\omega)=e^{-j\\omega t_0}') + ' olup ' + texInline('X(\\omega)') + ' ile çarpımı saf gecikme verir:',
          tex: 'Y(\\omega) = e^{-j\\omega t_0}X(\\omega) \\implies y(t) = x(t - t_0)'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 17',
      title: 'İki Üstelin Konvolüsyonu: e⁻ᵃᵗ u(t) * e⁻ᵇᵗ u(t)',
      promptHtml: texInline('h(t)=e^{-at}u(t)') + ' ve ' + texInline('x(t)=e^{-bt}u(t)') + ' sisteminin çıkışını ' + texInline('a\\neq b') + ' ve ' + texInline('a=b') + ' durumları için bulunuz (S. 120–122).',
      promptTex: 'Y(\\omega) = \\frac{1}{(a+j\\omega)(b+j\\omega)} \\implies y(t) = ?',
      vizId: 'sys:ex17',
      steps: [
        {
          head: 'Basit kesirler ve çift kutup durumu',
          note: texInline('a\\neq b') + ' için basit kesirler, ' + texInline('a=b') + ' için Örnek 11 kullanılır:',
          tex: 'y(t) = \\begin{cases} \\dfrac{1}{b-a}\\left(e^{-at} - e^{-bt}\\right)u(t), & a \\neq b \\\\[6pt] t\\,e^{-at}u(t), & a = b \\end{cases}'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 18',
      title: 'Zamanda Çarpma: cos(πt/4) · sin(2πt/3)',
      promptHtml: 'Çarpma (frekansta konvolüsyon) özelliğini kullanarak ' + texInline('x(t)=\\cos(\\frac{\\pi}{4}t)\\sin(\\frac{2\\pi}{3}t)') + ' işaretinin spektrumunu bulunuz (S. 124–137).',
      promptTex: 'x(t) = \\cos\\!\\left(\\frac{\\pi}{4}t\\right)\\sin\\!\\left(\\frac{2\\pi}{3}t\\right), \\qquad X(\\omega) = ?',
      vizId: 'pair:ex18',
      steps: [
        {
          head: 'Frekans konvolüsyonu: (1/2π) X₁(ω) * X₂(ω)',
          note: texInline('X_1(\\omega)') + ' dürtüleri (' + texInline('\\pm\\pi/4') + '), ' + texInline('X_2(\\omega)') + ' dürtülerinin konumlarına (' + texInline('\\pm 2\\pi/3') + ') taşınır:',
          tex: 'X(\\omega) = \\frac{1}{2j}X_1\\!\\left(\\omega - \\frac{2\\pi}{3}\\right) - \\frac{1}{2j}X_1\\!\\left(\\omega + \\frac{2\\pi}{3}\\right)'
        },
        {
          head: 'Dört dürtünün konumları (±5π/12 ve ±11π/12)',
          note: 'Eşdeğeri ' + texInline('\\frac{1}{2}\\sin(\\frac{11\\pi}{12}t) + \\frac{1}{2}\\sin(\\frac{5\\pi}{12}t)') + ' olur:',
          tex: 'X(\\omega) = \\frac{\\pi}{2j}\\delta\\!\\left(\\omega - \\frac{11\\pi}{12}\\right) + \\frac{\\pi}{2j}\\delta\\!\\left(\\omega - \\frac{5\\pi}{12}\\right) - \\frac{\\pi}{2j}\\delta\\!\\left(\\omega + \\frac{5\\pi}{12}\\right) - \\frac{\\pi}{2j}\\delta\\!\\left(\\omega + \\frac{11\\pi}{12}\\right)'
        }
      ]
    },
    {
      category: 'l12b',
      source: 'Slayt L12 · Örnek 19',
      title: 'Çarpma & Dürtü İptali: cos(πt/4) · sin(πt/4)',
      promptHtml: 'Çarpma özelliğiyle ' + texInline('x(t)=\\cos(\\frac{\\pi}{4}t)\\sin(\\frac{\\pi}{4}t)') + ' spektrumunu bulunuz ve ' + texInline('\\omega=0') + ' noktasındaki iptali gösteriniz (S. 138–147).',
      promptTex: 'x(t) = \\cos\\!\\left(\\frac{\\pi}{4}t\\right)\\sin\\!\\left(\\frac{\\pi}{4}t\\right), \\qquad X(\\omega) = ?',
      vizId: 'pair:ex19',
      steps: [
        {
          head: 'ω = 0\'da zıt işaretli dürtülerin birbirini götürmesi',
          note: texInline('+\\frac{\\pi}{2j}\\delta(\\omega)') + ' ile ' + texInline('-\\frac{\\pi}{2j}\\delta(\\omega)') + ' toplanınca sıfırlanır; yalnızca ' + texInline('\\pm\\frac{\\pi}{2}') + ' kalır:',
          tex: 'X(\\omega) = \\frac{\\pi}{2j}\\left[\\delta\\!\\left(\\omega - \\frac{\\pi}{2}\\right) - \\delta\\!\\left(\\omega + \\frac{\\pi}{2}\\right)\\right] \\iff x(t) = \\frac{1}{2}\\sin\\!\\left(\\frac{\\pi}{2}t\\right)'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u6ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);
    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, key] = q.vizId.split(':');
      if (kind === 'pair') {
        switchTab('pairs');
        applyPairPreset(key);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'sys') {
        switchTab('ssb');
        applySysPreset(key);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // TAB ROUTING & INIT
  // ==========================================================================
  let activeTab = 'notes';

  function renderActiveTab() {
    if (activeTab === 'pairs') renderPairsLab();
    else if (activeTab === 'ssb') renderSysLab();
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

  function init() {
    if (SL.Shell) SL.Shell.init({ onLayoutChange: renderActiveTab });
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    setHtml('u6NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jP = document.getElementById('u6JumpPairsBtn');
    if (jP) jP.addEventListener('click', () => switchTab('pairs'));
    const jS = document.getElementById('u6JumpSsbBtn');
    if (jS) jS.addEventListener('click', () => switchTab('ssb'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    document.querySelectorAll('[data-l12-pair]').forEach((btn) => {
      btn.addEventListener('click', () => applyPairPreset(btn.dataset.l12Pair));
    });
    const pSl = document.getElementById('l12ParamSlider');
    if (pSl) {
      pSl.addEventListener('input', (e) => {
        pairState.param = parseFloat(e.target.value);
        renderPairsLab();
      });
    }

    // Tab 3 controls
    document.querySelectorAll('[data-l12-sys]').forEach((btn) => {
      btn.addEventListener('click', () => applySysPreset(btn.dataset.l12Sys));
    });
    const bindSys = (id, key, parseFn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        sysState[key] = parseFn(e.target.value);
        renderSysLab();
      });
    };
    bindSys('l12StageSlider', 'stage', (v) => parseInt(v, 10));
    bindSys('l12WcSlider', 'wcPi', parseFloat);
    bindSys('l12ConvASlider', 'convA', parseFloat);
    bindSys('l12ConvBSlider', 'convB', parseFloat);

    // Tab 4 filter
    document.querySelectorAll('#u6ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u6ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderProblemsTab();
      });
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderActiveTab, 80);
    });
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === '1') switchTab('notes');
      else if (e.key === '2') switchTab('pairs');
      else if (e.key === '3') switchTab('ssb');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    applyPairPreset('ex1');
    applySysPreset('f16q6');
  }

  SL.FourierL12Lab = {
    init,
    renderNotesHtml,
    PAIR_PRESETS,
    evalNumericalCTFT,
    evalSsbStage,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-6') {
      init();
    }
  }
})();
