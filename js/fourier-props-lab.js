/* ==========================================================================
   Unit 5 (L11): Fourier Serisi Özellikleri — window.SinyalLab.FourierPropsLab
   Covers BSM307_L11.pdf (7 properties + all 9 examples: Ö1–Ö8 incl. 7a/7b & 8a/8b)
   + L11 property connections to Final 2015–2016 questions.
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, fmtNum, fmtFrac, texFrac, texPiFrac, texInline, texBlock } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function wrapPeriod(t, T) {
    let u = ((t + T / 2) % T + T) % T - T / 2;
    return u;
  }

  // Standard symmetric pulse train coefficients: width 2*T1, period T
  function pulseTrainAk(k, T, T1) {
    if (k === 0) return { re: (2 * T1) / T, im: 0 };
    return { re: Math.sin((k * TWO_PI * T1) / T) / (PI * k), im: 0 };
  }

  function cMul(a, b) {
    return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
  }
  function cExp(theta) {
    return { re: Math.cos(theta), im: Math.sin(theta) };
  }

  // ==========================================================================
  // TAB 1: ÇALIŞMA NOTU (L11)
  // ==========================================================================
  function renderNotesHtml() {
    let html = '<div class="notes-doc">';

    html += SL.Notes.renderSectionToc([
      { id: 'u5-formulas', label: '7 Temel Özellik (L11)' },
      { id: 'u5-intuition', label: 'Sezgi & Sınav Stratejisi' },
      { id: 'u5-table', label: 'Özellikler Özet Tablosu' }
    ]);

    html += '<section id="u5-formulas" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Fourier Seri Açılımı 7 Temel Özelliği — BSM307_L11.pdf</h3>';
    html += SL.Notes.renderKeyFormulas([
      {
        tag: 'DOĞRUSALLIK (AYNI PERİYOT T) · L11 S. 3–6',
        tex: 'z(t) = A\\,x(t) + B\\,y(t) \\iff c_k = A\\,a_k + B\\,b_k',
        sub: 'Şart: ' + texInline('x(t)') + ' ve ' + texInline('y(t)') + ' ortak bir ' + texInline('T') + ' periyodunda açılmış olmalıdır.'
      },
      {
        tag: 'ZAMANDA ÖTELEME · L11 S. 14',
        tex: 'x(t - t_0) \\iff b_k = e^{-j k \\frac{2\\pi}{T} t_0}\\,a_k = e^{-j k \\omega_0 t_0}\\,a_k',
        sub: 'Genlik ' + texInline('|b_k| = |a_k|') + ' değişmez; yalnızca faz ' + texInline('-k\\omega_0 t_0') + ' kadar doğrusal kayar!'
      },
      {
        tag: 'ZAMANDA TERS ÇEVİRME · L11 S. 34',
        tex: 'x(-t) \\iff b_k = a_{-k}',
        sub: 'Çift işarette ' + texInline('a_{-k}=a_k') + ', tek işarette ' + texInline('a_{-k}=-a_k') + ' olur.'
      },
      {
        tag: 'ZAMANDA ÖLÇEKLEME · L11 S. 40',
        tex: 'x(\\beta t) \\iff b_k = a_k, \\qquad T_{\\text{yeni}} = \\frac{T}{\\beta}, \\qquad \\omega_{0,\\text{yeni}} = \\beta\\,\\omega_0',
        sub: 'Katsayılar AYNEN kalır; yalnızca periyot sıkışır/genişler ve temel frekans ' + texInline('\\beta') + ' katına çıkar.'
      },
      {
        tag: 'ZAMANDA ÇARPMA (FREKANSTA KONVOLÜSYON) · L11 S. 45',
        tex: 'z(t) = x(t)\\,y(t) \\iff c_k = \\sum_{l=-\\infty}^{\\infty} a_l\\,b_{k-l}',
        sub: 'Aynı periyotlu iki işaretin zamanda çarpımı, Fourier katsayı dizilerinin ayrık konvolüsyonudur.'
      },
      {
        tag: 'ZAMANDA TÜREV · L11 S. 52',
        tex: '\\frac{dx(t)}{dt} \\iff b_k = j k \\omega_0\\,a_k',
        sub: 'Türev almak yüksek harmonikleri ' + texInline('k') + ' ile çarparak büyütür; DC bileşen ' + texInline('b_0 = 0') + ' olur.'
      },
      {
        tag: 'ZAMANDA İNTEGRAL · L11 S. 60',
        tex: '\\int x(t)\\,dt \\iff b_k = \\frac{a_k}{j k \\omega_0} \\quad (k \\neq 0)',
        sub: 'Periyodik kalması için ' + texInline('a_0 = 0') + ' gerekir; integralin yeni DC değeri ' + texInline('b_0') + ' ayrıca hesaplanır.'
      },
      {
        tag: 'REFERANS YAPI TAŞI: SİMETRİK KARE DARBE KATARI · L11 S. 23',
        tex: 'a_0 = \\frac{2T_1}{T}, \\qquad a_k = \\frac{\\sin\\!\\left(k\\frac{2\\pi T_1}{T}\\right)}{\\pi k} \\quad (k \\neq 0)',
        sub: texInline('|t| \\le T_1') + ' aralığında 1 olan periyodik darbe — Örnek 3 ve Örnek 8\'de tüm karmaşık dalgalar bundan türetilir.'
      }
    ]);
    html += '</section>';

    html += '<section id="u5-intuition" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Sezgi ve Sınav Çözüm Stratejisi</h3>';
    html += SL.Notes.renderConceptCards([
      {
        eyebrow: 'İNTEGRALDEN KURTULMA SANATI',
        title: 'Karmaşık dalgayı bilinen kare darbelere parçala',
        bodyHtml: 'Örnek 3\'teki iki basamaklı merdiven dalgası için 4 ayrı integral almak yerine iki simetrik kare darbenin toplamı + ' + texInline('t_0 = 5/2') + ' ötelemesi yazılır. Yarım periyot öteleme katsayıları sadece ' + texInline('(-1)^k') + ' ile çarpar!'
      },
      {
        eyebrow: 'ÜÇGEN DALGA = KARE DALGANIN İNTEGRALİ',
        title: 'Neden üçgen dalgada Gibbs neredeyse görünmez?',
        bodyHtml: 'Örnek 8b\'de üçgen dalganın türevi sıfır ortalamalı kare dalga verir (' + texInline('jk\\omega_0 d_k = c_k') + '). Kare dalga ' + texInline('1/k') + ' ile sönümlenirken, ' + texInline('jk\\omega_0') + ' bölümü üçgen dalganın katsayılarını ' + texInline('1/k^2') + ' hızında küçültür — 3–5 harmonikle neredeyse kusursuz üçgen oluşur.'
      },
      {
        eyebrow: 'ZAMAN ÖTELEMESİ ≠ GENLİK DEĞİŞİMİ',
        title: 'Faz kayar, enerji dağılımı aynı kalır',
        bodyHtml: 'Bir müzik sinyalini 2 saniye geç çalmak tınısını (genlik spektrumunu) değiştirmez; sadece her harmonikte ' + texInline('e^{-jk\\omega_0 t_0}') + ' faz dönüşü oluşturur. Buna karşılık zaman ölçekleme (' + texInline('x(2t)') + ') sesi inceltir: katsayı değerleri aynı kalır ama tüm frekanslar 2 katına taşınır.'
      }
    ]);
    html += '</section>';

    html += '<section id="u5-table" class="notes-section">';
    html += '<h3 class="notes-section-title">3. L11 Özellikler Karşılaştırma ve Hızlı Kontrol Tablosu</h3>';
    html += SL.Notes.renderPropertyTable(
      'BSM307_L11.pdf — 7 Temel Fourier Serisi Özelliği',
      ['Özellik (Slayt)', 'Zaman İşlemi', 'Yeni Katsayı', 'Periyot / ω₀ Değişir mi?'],
      [
        ['Doğrusallık (S. 3)', texInline('Ax(t)+By(t)'), texInline('Aa_k+Bb_k'), 'Hayır (ortak T)'],
        ['Zamanda Öteleme (S. 14)', texInline('x(t-t_0)'), texInline('e^{-jk\\omega_0 t_0}a_k'), 'Hayır (|b_k|=|a_k|)'],
        ['Ters Çevirme (S. 34)', texInline('x(-t)'), texInline('a_{-k}'), 'Hayır'],
        ['Ölçekleme (S. 40)', texInline('x(\\beta t)'), texInline('a_k \\text{ (aynı)}'), texInline('T/\\beta,\\; \\beta\\omega_0')],
        ['Çarpma (S. 45)', texInline('x(t)y(t)'), texInline('\\sum_l a_l b_{k-l}'), 'Hayır (ortak T)'],
        ['Türev (S. 52)', texInline('dx/dt'), texInline('jk\\omega_0 a_k'), 'Hayır (b_0 = 0)'],
        ['İntegral (S. 60)', texInline('\\int x(t)\\,dt'), texInline('a_k/(jk\\omega_0)'), 'Hayır (a_0=0 şart, b_0 ayrı)']
      ],
      [
        {
          label: 'Öteleme ve Ölçekleme Birlikte Gelirse (Örnek 2 → 4 → 5)',
          html: 'Slayt L11\'de ' + texInline('\\cos(2t) \\to \\cos(2t-\\frac{\\pi}{4}) \\to \\cos(-2t-\\frac{\\pi}{4}) \\to \\cos(-t-\\frac{\\pi}{4})') + ' zincirine dikkat edin: önce ' + texInline('t_0=\\pi/8') + ' ötelenir, sonra ' + texInline('t \\to -t') + ' ile ters çevrilir, en son ' + texInline('t \\to t/2') + ' ile ölçeklenir.'
        },
        {
          label: 'Türev Yönteminde DC Bileşeni Unutmayın (Örnek 8b)',
          html: texInline('jk\\omega_0 d_k = c_k') + ' denklemi ' + texInline('k=0') + ' için ' + texInline('0\\cdot d_0 = 0') + ' verir ve ' + texInline('d_0') + '\'ı belirlemez! Türevle çözdüğünüz her soruda ortalama değer ' + texInline('d_0 = \\frac{1}{T}\\int_T x(t)\\,dt') + ' ayrıca alan hesabıyla bulunmalıdır.'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: ÖTELEME, TERS ÇEVİRME, ÖLÇEKLEME & DOĞRUSALLIK LAB
  // ==========================================================================
  const TRANSFORM_PRESETS = {
    'ex3-step': {
      title: 'L11 Örnek 3 — İki Basamaklı Merdiven Darbe (T = 5)',
      T0: 5,
      shift: 2.5,
      scale: 1,
      rev: false,
      baseDesc: '\\frac{1}{2}x_1(t) + x_2(t) \\; (T=5,\\; T_{1a}=\\frac{1}{2},\\; T_{1b}=\\frac{3}{2})',
      baseEval: (t) => {
        const u = Math.abs(wrapPeriod(t, 5));
        let v = 0;
        if (u <= 0.5) v += 0.5;
        if (u <= 1.5) v += 1.0;
        return v;
      },
      baseAk: (k) => {
        const a = pulseTrainAk(k, 5, 0.5);
        const b = pulseTrainAk(k, 5, 1.5);
        return { re: 0.5 * a.re + b.re, im: 0 };
      },
      note: 'Slayt değeri ' + texInline('t_0 = 5/2') + ' iken ' + texInline('e^{-jk\\frac{2\\pi}{5}\\frac{5}{2}} = (-1)^k') + ' olur ve iki simetrik darbenin toplamı ' + texInline('[1,4]') + ' aralığına taşınır.'
    },
    'ex2-shift': {
      title: 'L11 Örnek 2 — cos(2t − π/4) Zamanda Öteleme',
      T0: PI,
      shift: PI / 8,
      scale: 1,
      rev: false,
      baseDesc: 'x(t) = \\cos(2t), \\quad a_{\\pm 1} = \\frac{1}{2}',
      baseEval: (t) => Math.cos(2 * t),
      baseAk: (k) => (Math.abs(k) === 1 ? { re: 0.5, im: 0 } : { re: 0, im: 0 }),
      note: texInline('\\cos(2t-\\frac{\\pi}{4}) = x(t-\\frac{\\pi}{8})') + ' olup ' + texInline('b_{\\pm 1} = \\frac{1}{2}e^{\\mp j\\pi/4}') + ' elde edilir.'
    },
    'ex4-rev': {
      title: 'L11 Örnek 4 — cos(−2t − π/4) Zamanda Ters Çevirme',
      T0: PI,
      shift: PI / 8,
      scale: 1,
      rev: true,
      baseDesc: 'x_1(t) = \\cos(2t - \\frac{\\pi}{4}), \\quad x_2(t) = x_1(-t)',
      baseEval: (t) => Math.cos(2 * t),
      baseAk: (k) => (Math.abs(k) === 1 ? { re: 0.5, im: 0 } : { re: 0, im: 0 }),
      note: 'Ters çevirme ' + texInline('c_k = b_{-k}') + ' yapar: ' + texInline('c_1 = \\frac{e^{j\\pi/4}}{2},\\; c_{-1} = \\frac{e^{-j\\pi/4}}{2}') + '.'
    },
    'ex5-scale': {
      title: 'L11 Örnek 5 — cos(−t − π/4) Zamanda Ölçekleme (β = 1/2)',
      T0: PI,
      shift: PI / 8,
      scale: 0.5,
      rev: true,
      baseDesc: 'x_3(t) = x_2(t/2) = \\cos(-t - \\frac{\\pi}{4})',
      baseEval: (t) => Math.cos(2 * t),
      baseAk: (k) => (Math.abs(k) === 1 ? { re: 0.5, im: 0 } : { re: 0, im: 0 }),
      note: 'Zaman ölçekleme (' + texInline('\\beta = 1/2') + ') katsayıları değiştirmez (' + texInline('d_k = c_k') + '), yalnızca periyodu ' + texInline('T_3 = 2\\pi') + ' ve ' + texInline('\\omega_{0,3} = 1') + ' yapar.'
    },
    'ex8a-sq': {
      title: 'L11 Örnek 8a — Kaydırılmış Sıfır Ortalamalı Kare Dalga x₁(t)',
      T0: 4,
      shift: 1,
      scale: 1,
      rev: false,
      baseDesc: 'x(t) - \\frac{1}{2} \\; (T=4,\\; T_1=1,\\; \\omega_0=\\frac{\\pi}{2})',
      baseEval: (t) => (Math.abs(wrapPeriod(t, 4)) <= 1 ? 0.5 : -0.5),
      baseAk: (k) => (k === 0 ? { re: 0, im: 0 } : pulseTrainAk(k, 4, 1)),
      note: texInline('x_1(t) = x(t-1)-\\frac{1}{2}') + ' olduğundan ' + texInline('c_0 = 0') + ' ve ' + texInline('c_k = e^{-jk\\frac{\\pi}{2}}\\frac{\\sin(k\\pi/2)}{\\pi k}') + ' bulunur.'
    }
  };

  const fpState = { preset: 'ex3-step', shift: 2.5, scale: 1, rev: false, N: 11 };

  // Compute transformed coefficients for y(t) = x_base( (rev ? -1 : 1) * beta * t - t0 )
  function computeTransformedAk(presetObj, shift, scale, rev) {
    const w0Base = TWO_PI / presetObj.T0;
    const Tnew = presetObj.T0 / scale;
    const w0New = w0Base * scale;
    const evalBk = (k) => {
      // First shift: x1(t) = x(t - shift) => b1_k = e^{-j k w0Base shift} * a_k
      // Then rev: if rev, x2(t) = x1(-t) => b2_k = b1_{-k}
      // Then scale: y(t) = x2(beta t) => bk = b2_k (with w0New = beta * w0Base)
      const idx = rev ? -k : k;
      const aIdx = presetObj.baseAk(idx);
      const phaseShift = cExp(-idx * w0Base * shift);
      return cMul(aIdx, phaseShift);
    };
    return { Tnew, w0New, w0Base, evalBk };
  }

  function applyTransformPreset(key) {
    const p = TRANSFORM_PRESETS[key];
    if (!p) return;
    fpState.preset = key;
    fpState.shift = p.shift;
    fpState.scale = p.scale;
    fpState.rev = p.rev;
    const sEl = document.getElementById('fpShiftSlider');
    const bEl = document.getElementById('fpScaleSlider');
    const rEl = document.getElementById('fpRevToggle');
    if (sEl) sEl.value = String(p.shift);
    if (bEl) bEl.value = String(p.scale);
    if (rEl) rEl.checked = p.rev;
    document.querySelectorAll('[data-fp-preset]').forEach((b) => {
      b.classList.toggle('active-chip', b.dataset.fpPreset === key);
    });
    renderTransformLab();
  }

  function renderTransformLab() {
    const p = TRANSFORM_PRESETS[fpState.preset];
    const { Tnew, w0New, w0Base, evalBk } = computeTransformedAk(p, fpState.shift, fpState.scale, fpState.rev);

    setText('fpTitle', p.title);
    setHtml('fpW0Badge', texInline(`\\omega_{0,\\text{yeni}} = ${fmtNum(w0New, 3)}\\text{ rad/sn}`));
    setText('fpShiftVal', fmtFrac(fpState.shift, 12, 2));
    setText('fpScaleVal', fmtFrac(fpState.scale, 8, 2));
    setText('fpRevVal', fpState.rev ? 'Açık (−t)' : 'Kapalı (+t)');
    setText('fpNVal', `N = ${fpState.N}`);
    setHtml('fpPeriodBadge', texInline(`T_{\\text{yeni}} = ${fmtNum(Tnew, 3)}\\text{ sn}`));

    const signStr = fpState.rev ? '-' : '';
    const betaStr = Math.abs(fpState.scale - 1) < 1e-6 ? '' : texFrac(fpState.scale, 8, 2);
    const shiftStr = Math.abs(fpState.shift) < 1e-6 ? '' : (fpState.shift > 0 ? ` - ${texFrac(fpState.shift, 12, 2)}` : ` + ${texFrac(-fpState.shift, 12, 2)}`);
    setHtml(
      'fpRuleBox',
      `<strong>Uygulanan İşlem Zinciri:</strong>` +
        texBlock(`y(t) = x\\!\\left(${signStr}${betaStr}t${shiftStr}\\right), \\qquad T_{\\text{yeni}} = \\frac{T}{\\beta} = ${fmtNum(Tnew, 3)}`) +
        `<div style="margin-top:6px;font-size:0.9rem;color:var(--text-muted);">${p.note}</div>`
    );

    const revIdx = fpState.rev ? '-k' : 'k';
    const phaseFactor = Math.abs(fpState.shift) < 1e-6 ? '' : `e^{-j(${revIdx})\\omega_0(${texFrac(fpState.shift, 12, 2)})}\\,`;
    const b0 = evalBk(0);
    const b1 = evalBk(1);
    setHtml(
      'fpCoeffBox',
      `<strong>Dönüştürülmüş Fourier Katsayısı:</strong>` +
        texBlock(`b_k = ${phaseFactor}a_{${revIdx}}, \\qquad b_0 = ${texFrac(b0.re, 16, 3)}, \\quad |b_1| = ${fmtNum(Math.hypot(b1.re, b1.im), 4)}, \\quad \\angle b_1 = ${fmtNum((Math.atan2(b1.im, b1.re) * 180) / PI, 1)}^\\circ`)
    );

    // Time canvas
    const tCanvas = document.getElementById('fpTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const span = Math.max(p.T0, Tnew) * 1.15;
      const pad = { l: 44, r: 16, t: 20, b: 28 };
      const yMin = fpState.preset === 'ex3-step' ? -0.35 : -1.4;
      const yMax = fpState.preset === 'ex3-step' ? 1.85 : 1.4;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -span, span, yMin, yMax, { xLabel: 't', yLabel: 'x(t), y(t)' });

      plotCurve(ctx, mapX, mapY, -span, span, p.baseEval, c.amber, 1.7, 460, [5, 4]);
      const synthY = (t) => {
        let sum = evalBk(0).re;
        for (let k = 1; k <= fpState.N; k++) {
          const bk = evalBk(k);
          const ang = k * w0New * t;
          sum += 2 * (bk.re * Math.cos(ang) - bk.im * Math.sin(ang));
        }
        return sum;
      };
      plotCurve(ctx, mapX, mapY, -span, span, synthY, c.blue, 2.3, 480);
    }

    // Spectrum canvas: magnitude (upper) + phase (lower)
    const sCanvas = document.getElementById('fpSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const kMax = Math.min(fpState.N, 8);
      setHtml('fpSpecBadge', texInline(`k \\in [-${kMax},\\; ${kMax}]`));
      const magItems = [];
      const phaseItems = [];
      let maxMag = 0.6;
      for (let k = -kMax; k <= kMax; k++) {
        const bk = evalBk(k);
        const mag = Math.hypot(bk.re, bk.im);
        maxMag = Math.max(maxMag, mag);
        magItems.push({ x: k, y: mag, color: k === 0 ? c.amber : c.blue });
        if (mag > 1e-4) {
          phaseItems.push({ x: k, y: Math.atan2(bk.im, bk.re), color: c.red });
        }
      }
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const midH = Math.floor(h * 0.52);
      // Upper panel: |b_k|
      const topAxes = drawGridAndAxes(ctx, w, midH, { l: 46, r: 16, t: 16, b: 18 }, -kMax - 0.8, kMax + 0.8, -0.05 * maxMag, maxMag * 1.25, {
        xLabel: '',
        yLabel: '|b_k|'
      });
      plotImpulses(ctx, topAxes.mapX, topAxes.mapY, magItems);

      // Lower panel: angle(b_k)
      ctx.save();
      ctx.translate(0, midH);
      const botAxes = drawGridAndAxes(ctx, w, h - midH, { l: 46, r: 16, t: 10, b: 24 }, -kMax - 0.8, kMax + 0.8, -3.5, 3.5, {
        xLabel: 'k',
        yLabel: '∠b_k (rad)'
      });
      plotImpulses(ctx, botAxes.mapX, botAxes.mapY, phaseItems);
      ctx.restore();
    }
  }

  // ==========================================================================
  // TAB 3: TÜREV, İNTEGRAL & ÇARPMA LABORATUVARI
  // ==========================================================================
  const dmState = { mode: 'ex8b', N: 7 };

  // L11 Örnek 8b triangle wave coefficients: x2(t) on [0,4]: t/2 on [0,2], 2-t/2 on [2,4]
  function ex8bTriangleDk(k) {
    if (k === 0) return { re: 0.5, im: 0 };
    if (k % 2 === 0) return { re: 0, im: 0 };
    // c_k = e^{-j k pi/2} sin(k pi/2)/(pi k) = -j / (pi k) for odd k (since e^{-j k pi/2} sin(k pi/2) = -j for all odd k!)
    // d_k = c_k / (j k pi/2) = (-j/(pi k)) / (j k pi/2) = -2 / (pi^2 k^2)
    return { re: -2 / (PI * PI * k * k), im: 0 };
  }
  function ex8aSquareCk(k) {
    if (k === 0) return { re: 0, im: 0 };
    if (k % 2 === 0) return { re: 0, im: 0 };
    return { re: 0, im: -1 / (PI * k) };
  }

  // L11 Örnek 6 discrete spectral convolution c_k = sum_l a_l b_{k-l}
  function convolveCoeffs(aMap, bMap, kMin, kMax) {
    const out = {};
    for (let k = kMin; k <= kMax; k++) {
      let re = 0, im = 0;
      for (const [ls, a] of Object.entries(aMap)) {
        const l = parseInt(ls, 10);
        const b = bMap[k - l];
        if (!b) continue;
        re += a.re * b.re - a.im * b.im;
        im += a.re * b.im + a.im * b.re;
      }
      out[k] = { re, im };
    }
    return out;
  }

  function renderDiffMulLab() {
    setText('dmNVal', `N = ${dmState.N}`);
    const topCanvas = document.getElementById('dmTopCanvas');
    const botCanvas = document.getElementById('dmBotCanvas');

    if (dmState.mode === 'ex8b') {
      setText('dmTitle', 'L11 Örnek 8b — Zamanda Türev ile Üçgen Dalga Katsayıları');
      setHtml('dmBadge', texInline('j k \\frac{\\pi}{2} d_k = c_k'));
      setHtml('dmTopTitle', 'Üçgen Dalga ' + texInline('x_2(t)') + ' ve Türevi Kare Dalga ' + texInline('x_1(t) = dx_2/dt'));
      setHtml('dmBotTitle', 'Katsayı Azalma Hızı: ' + texInline('|d_k| \\propto 1/k^2') + ' (Üçgen) vs ' + texInline('|c_k| \\propto 1/k') + ' (Kare)');
      setHtml('dmTopLegend', '<span class="leg"><i class="dot blue"></i> Üçgen Sentez ' + texInline('x_{2,N}(t)') + '</span><span class="leg"><i class="dot amber"></i> Türev Kare Dalga ' + texInline('x_1(t)') + '</span>');

      const steps = [
        {
          head: 'Üçgen dalganın türevini kare dalgaya bağlama',
          note: 'Periyodu ' + texInline('T=4') + ' olan ' + texInline('x_2(t)') + ' üçgen dalgasının eğimi ' + texInline('(0,2)') + '\'de ' + texInline('+\\frac{1}{2}') + ', ' + texInline('(2,4)') + '\'te ' + texInline('-\\frac{1}{2}') + ' olduğundan türevi tam olarak Örnek 8a\'daki ' + texInline('x_1(t)') + ' kare dalgasıdır:',
          tex: '\\frac{d x_2(t)}{dt} = x_1(t), \\qquad \\omega_0 = \\frac{2\\pi}{4} = \\frac{\\pi}{2}'
        },
        {
          head: 'Türev özelliği ile d_k (k ≠ 0) katsayıları',
          note: texInline('jk\\omega_0 d_k = c_k') + ' bağıntısından ' + texInline('d_k') + ' tek adımda çekilir (sadeleşince tek ' + texInline('k') + '\'ler için ' + texInline('-2/(\\pi^2 k^2)') + '):',
          tex: 'd_k = \\frac{c_k}{j k \\frac{\\pi}{2}} = \\frac{1}{j k \\frac{\\pi}{2}} e^{-jk\\frac{\\pi}{2}}\\frac{\\sin\\left(k\\frac{\\pi}{2}\\right)}{\\pi k} = \\begin{cases} -\\dfrac{2}{\\pi^2 k^2}, & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift } (k\\neq 0) \\end{cases}'
        },
        {
          head: 'Ortalama (DC) değer d₀ hesabı',
          note: 'Türev sabit bileşeni yok ettiğinden ' + texInline('d_0') + ' doğrudan üçgen alanından bulunur:',
          tex: 'd_0 = \\frac{1}{4}\\left(\\int_0^2 \\frac{t}{2}\\,dt + \\int_2^4 \\left(2-\\frac{t}{2}\\right)dt\\right) = \\frac{1}{2}'
        }
      ];
      setHtml('dmStepsBox', `<div class="exam-sol-label">Adım Adım Türev Yöntemi (L11 S. 73–78)</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -5, 5, -0.85, 1.35, { xLabel: 't', yLabel: 'Genlik' });
        const sqOrig = (t) => {
          const u = ((t % 4) + 4) % 4;
          return u < 2 ? 0.5 : -0.5;
        };
        const triSynth = (t) => {
          let sum = 0.5;
          for (let k = 1; k <= dmState.N; k += 2) {
            sum += 2 * ex8bTriangleDk(k).re * Math.cos(k * (PI / 2) * t);
          }
          return sum;
        };
        plotCurve(ctx, mapX, mapY, -5, 5, sqOrig, c.amber, 1.7, 420, [5, 4]);
        plotCurve(ctx, mapX, mapY, -5, 5, triSynth, c.blue, 2.4, 420);
        setHtml('dmTopBadge', texInline(`N = ${dmState.N} \\text{ harmonik}`));
      }

      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const kMax = Math.min(dmState.N, 11);
        const items = [];
        for (let k = -kMax; k <= kMax; k++) {
          if (k === 0) continue;
          const ckMag = Math.hypot(ex8aSquareCk(k).re, ex8aSquareCk(k).im);
          const dkMag = Math.abs(ex8bTriangleDk(k).re);
          if (ckMag > 1e-4) items.push({ x: k - 0.14, y: ckMag, color: c.amber });
          if (dkMag > 1e-4) items.push({ x: k + 0.14, y: dkMag, color: c.blue });
        }
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -kMax - 1, kMax + 1, -0.03, 0.42, { xLabel: 'k', yLabel: '|c_k| (sarı), |d_k| (mavi)' });
        plotImpulses(ctx, mapX, mapY, items);
        setHtml('dmBotBadge', texInline(`|d_1| = \\frac{2}{\\pi^2} \\approx 0{,}203`));
      }
    } else if (dmState.mode === 'ex6') {
      setText('dmTitle', 'L11 Örnek 6 — Zamanda Çarpma = Katsayı Konvolüsyonu');
      setHtml('dmBadge', texInline('c_k = \\sum_l a_l b_{k-l}'));
      setHtml('dmTopTitle', 'Zaman Domeni: ' + texInline('x(t)=\\cos(2t),\\; y(t)=\\sin(2t)') + ' ve Çarpım ' + texInline('z(t)=\\frac{1}{2}\\sin(4t)'));
      setHtml('dmBotTitle', 'Konvolüsyon Çıkışı ' + texInline('|c_k|') + ' (' + texInline('c_0=0,\\; c_{\\pm 2}=\\pm\\frac{1}{4j}') + ')');
      setHtml('dmTopLegend', '<span class="leg"><i class="dot amber"></i> ' + texInline('\\cos(2t)') + '</span><span class="leg"><i class="dot blue"></i> Çarpım ' + texInline('z(t)=\\cos(2t)\\sin(2t)') + '</span>');

      const steps = [
        {
          head: 'Bileşen katsayılarını yazma (ω₀ = 2)',
          note: 'İki işaret de ' + texInline('\\omega_0 = 2') + ' temel frekansına sahiptir:',
          tex: 'a_{\\pm 1} = \\frac{1}{2}, \\qquad b_1 = \\frac{1}{2j}, \\quad b_{-1} = -\\frac{1}{2j}'
        },
        {
          head: 'Ayrık konvolüsyon toplamını açma',
          note: 'Yalnızca ' + texInline('l = -1') + ' ve ' + texInline('l = 1') + ' terimleri sıfırdan farklıdır:',
          tex: 'c_k = \\sum_{l=-\\infty}^{\\infty} a_l b_{k-l} = a_{-1} b_{k+1} + a_1 b_{k-1}'
        },
        {
          head: 'k = −2, 0, +2 değerleri',
          note: texInline('k=0') + '\'da zıt işaretli iki terim birbirini götürür; geriye yalnız ' + texInline('k=\\pm 2') + ' kalır:',
          tex: 'c_{-2} = -\\frac{1}{4j}, \\qquad c_0 = \\frac{1}{4j} - \\frac{1}{4j} = 0, \\qquad c_2 = \\frac{1}{4j} \\implies z(t) = \\frac{1}{2}\\sin(4t)'
        }
      ];
      setHtml('dmStepsBox', `<div class="exam-sol-label">Adım Adım Çarpma Özelliği (L11 S. 46–51)</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -PI, PI, -1.25, 1.25, { xLabel: 't', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -PI, PI, (t) => Math.cos(2 * t), c.amber, 1.6, 360, [5, 4]);
        plotCurve(ctx, mapX, mapY, -PI, PI, (t) => Math.cos(2 * t) * Math.sin(2 * t), c.blue, 2.4, 360);
        setHtml('dmTopBadge', texInline('z(t) = \\frac{1}{2}\\sin(4t)'));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const conv = convolveCoeffs(
          { '-1': { re: 0.5, im: 0 }, '1': { re: 0.5, im: 0 } },
          { '-1': { re: 0, im: 0.5 }, '1': { re: 0, im: -0.5 } },
          -4, 4
        );
        const items = [];
        for (let k = -4; k <= 4; k++) {
          const m = Math.hypot(conv[k].re, conv[k].im);
          items.push({ x: k, y: m, color: m > 1e-4 ? c.blue : c.muted });
        }
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -4.5, 4.5, -0.05, 0.35, { xLabel: 'k', yLabel: '|c_k|' });
        plotImpulses(ctx, mapX, mapY, items);
        setHtml('dmBotBadge', texInline('|c_{\\pm 2}| = \\frac{1}{4},\\; c_0 = 0'));
      }
    } else {
      // ex7: cos(2t) -> sin(2t) via diff & int
      setText('dmTitle', 'L11 Örnek 7a & 7b — cos(2t) Türev ve İntegral ile sin(2t)');
      setHtml('dmBadge', texInline('f_k = -jk a_k = \\frac{a_k}{jk}'));
      setHtml('dmTopTitle', texInline('x(t)=\\cos(2t)') + ' vs ' + texInline('x_4(t)=x_5(t)=\\sin(2t)'));
      setHtml('dmBotTitle', 'İki Yöntemin Özdeş Sonucu: ' + texInline('f_1 = g_1 = -\\frac{j}{2} = \\frac{1}{2j}'));
      setHtml('dmTopLegend', '<span class="leg"><i class="dot amber"></i> ' + texInline('\\cos(2t)') + '</span><span class="leg"><i class="dot blue"></i> ' + texInline('\\sin(2t)') + '</span>');

      const steps = [
        {
          head: 'Yöntem 1 — Zamanda Türev (Örnek 7a, S. 53–59)',
          note: texInline('\\frac{d}{dt}\\cos(2t) = -2\\sin(2t)') + ' olduğundan her iki taraf ' + texInline('-2') + '\'ye bölünür:',
          tex: 'f_k = \\frac{j k \\cdot 2\\,a_k}{-2} = -j k a_k \\implies f_1 = -\\frac{j}{2}, \\quad f_{-1} = \\frac{j}{2}'
        },
        {
          head: 'Yöntem 2 — Zamanda İntegral (Örnek 7b, S. 61–63)',
          note: texInline('\\int \\cos(2t)\\,dt = \\frac{\\sin(2t)}{2}') + ' olduğundan katsayılar ' + texInline('2') + ' ile çarpılır:',
          tex: 'g_k = 2\\cdot\\frac{a_k}{j k \\cdot 2} = \\frac{a_k}{j k} \\implies g_1 = \\frac{1}{2j} = -\\frac{j}{2}, \\quad g_{-1} = -\\frac{1}{2j} = \\frac{j}{2}'
        }
      ];
      setHtml('dmStepsBox', `<div class="exam-sol-label">Türev ve İntegral Karşılaştırması (L11 S. 53–63)</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      if (topCanvas) {
        const { ctx, w, h } = setupCanvas(topCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -PI, PI, -1.3, 1.3, { xLabel: 't', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -PI, PI, (t) => Math.cos(2 * t), c.amber, 1.8, 360, [5, 4]);
        plotCurve(ctx, mapX, mapY, -PI, PI, (t) => Math.sin(2 * t), c.blue, 2.4, 360);
        setHtml('dmTopBadge', texInline('1/j = -j \\text{ özdeşliği}'));
      }
      if (botCanvas) {
        const { ctx, w, h } = setupCanvas(botCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -3.5, 3.5, -0.75, 0.75, { xLabel: 'k', yLabel: 'Im{f_k} = Im{g_k}' });
        plotImpulses(ctx, mapX, mapY, [
          { x: -1, y: 0.5, color: c.blue },
          { x: 1, y: -0.5, color: c.blue }
        ]);
        setHtml('dmBotBadge', texInline('f_{\\pm 1} = g_{\\pm 1} = \\mp\\frac{j}{2}'));
      }
    }
  }

  // ==========================================================================
  // TAB 4: ALL L11 SLIDE EXAMPLES (Ö1–Ö8, incl. 7a/7b & 8a/8b) + FINAL LINKS
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 1',
      title: 'Doğrusallık ile 2cos(2t) − sin(2t) Katsayıları',
      promptHtml: 'Doğrusallık özelliğini kullanarak ' + texInline('x(t) = 2\\cos(2t) - \\sin(2t)') + ' işaretinin Fourier serisi katsayılarını (' + texInline('c_k') + ') bulunuz (S. 7–13).',
      promptTex: 'x(t) = 2\\cos(2t) - \\sin(2t), \\qquad c_k = ?',
      hint: 'İki bileşenin de temel frekansı ' + texInline('\\omega_0 = 2') + ' olduğundan katsayılar doğrudan doğrusal olarak birleştirilir.',
      steps: [
        {
          head: 'Bileşenlerin bilinen katsayıları (ω₀ = 2)',
          note: texInline('\\cos(2t)') + ' ve ' + texInline('\\sin(2t)') + ' için temel katsayılar yazılır:',
          tex: '\\cos(2t) \\leftrightarrow a_{\\pm 1} = \\frac{1}{2}, \\qquad \\sin(2t) \\leftrightarrow b_1 = \\frac{1}{2j},\\; b_{-1} = -\\frac{1}{2j}'
        },
        {
          head: 'Doğrusallık kuralı: c_k = 2a_k − b_k',
          note: 'Aynı periyoda (' + texInline('T=\\pi') + ') sahip oldukları için her ' + texInline('k') + ' indisi ayrı ayrı toplanır:',
          tex: 'c_1 = 2a_1 - b_1 = 1 - \\frac{1}{2j} = 1 + \\frac{j}{2}, \\qquad c_{-1} = 2a_{-1} - b_{-1} = 1 + \\frac{1}{2j} = 1 - \\frac{j}{2}, \\qquad c_k = 0 \\;(k\\neq\\pm 1)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 2',
      title: 'Zamanda Öteleme ile cos(2t − π/4) Katsayıları',
      promptHtml: texInline('x(t) = \\cos(2t)') + ' işaretinin katsayılarından (' + texInline('a_{\\pm 1}=\\frac{1}{2}') + ') yararlanarak ' + texInline('x_1(t) = \\cos(2t - \\frac{\\pi}{4})') + ' için ' + texInline('b_k') + ' katsayılarını bulunuz (S. 15–20).',
      promptTex: 'x_1(t) = \\cos\\!\\left(2t - \\frac{\\pi}{4}\\right) = x\\!\\left(t - \\frac{\\pi}{8}\\right), \\qquad b_k = ?',
      hint: 'Parantez içini ' + texInline('2(t - \\pi/8)') + ' biçiminde yazarak ' + texInline('t_0 = \\pi/8') + ' öteleme miktarını doğru okuyun.',
      vizId: 'fp:ex2-shift',
      steps: [
        {
          head: 'Öteleme miktarı t₀ ve temel frekans ω₀',
          note: texInline('2t - \\frac{\\pi}{4} = 2\\left(t - \\frac{\\pi}{8}\\right)') + ' olduğundan işaret ' + texInline('t_0 = \\frac{\\pi}{8}') + ' kadar sağa ötelenmiştir:',
          tex: 'x_1(t) = x\\!\\left(t - \\frac{\\pi}{8}\\right), \\qquad \\omega_0 = 2, \\qquad t_0 = \\frac{\\pi}{8}'
        },
        {
          head: 'Öteleme özelliğini uygulama',
          note: texInline('b_k = e^{-jk\\omega_0 t_0}a_k') + ' formülüne yerleştirilir:',
          tex: 'b_k = e^{-j k \\cdot 2 \\cdot \\frac{\\pi}{8}} a_k = e^{-j k \\frac{\\pi}{4}} a_k \\implies b_1 = \\frac{e^{-j\\frac{\\pi}{4}}}{2}, \\quad b_{-1} = \\frac{e^{j\\frac{\\pi}{4}}}{2}, \\quad b_k = 0 \\;(k\\neq\\pm 1)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 3',
      title: 'İki Basamaklı Periyodik Merdiven Darbesi (T = 5)',
      promptHtml: 'Periyodu ' + texInline('T=5') + ' olan ve ' + texInline('[0,5]') + ' aralığında ' + texInline('[1,2]\\cup[3,4]') + '\'te 1, ' + texInline('[2,3]') + '\'te ' + texInline('\\frac{3}{2}') + ', diğer yerlerde 0 olan merdiven işaretinin ' + texInline('e_k') + ' katsayılarını bulunuz (S. 21–33).',
      promptTex: 'x(t) = \\frac{1}{2}x_1\\!\\left(t - \\frac{5}{2}\\right) + x_2\\!\\left(t - \\frac{5}{2}\\right), \\qquad T = 5',
      hint: 'Darbeyi ' + texInline('T_1=1/2') + ' ve ' + texInline('T_1=3/2') + ' yarı genişlikli iki simetrik kare darbe katarının toplamının ' + texInline('t_0=5/2') + ' ötelenmişi olarak yazın.',
      vizId: 'fp:ex3-step',
      steps: [
        {
          head: 'İki simetrik referans darbe katarı (T = 5)',
          note: 'L10 Örnek 8 formülü ' + texInline('a_0=\\frac{2T_1}{T},\\; a_k=\\frac{\\sin(k\\frac{2\\pi T_1}{T})}{\\pi k}') + ' uygulanır:',
          tex: 'x_1(t)\\;(T_1=\\tfrac{1}{2}):\\; a_k = \\frac{\\sin(k\\frac{\\pi}{5})}{\\pi k},\\; a_0=\\frac{1}{5} \\qquad \\Big| \\qquad x_2(t)\\;(T_1=\\tfrac{3}{2}):\\; b_k = \\frac{\\sin(k\\frac{3\\pi}{5})}{\\pi k},\\; b_0=\\frac{3}{5}'
        },
        {
          head: 'Yarım periyot öteleme (t₀ = 5/2)',
          note: texInline('\\omega_0 t_0 = \\frac{2\\pi}{5}\\cdot\\frac{5}{2} = \\pi') + ' olduğundan faz çarpanı sadeleşip ' + texInline('e^{-jk\\pi} = (-1)^k') + ' olur:',
          tex: 'c_k = (-1)^k \\frac{\\sin(k\\frac{\\pi}{5})}{\\pi k}, \\; c_0=\\frac{1}{5}; \\qquad d_k = (-1)^k \\frac{\\sin(k\\frac{3\\pi}{5})}{\\pi k}, \\; d_0=\\frac{3}{5}'
        },
        {
          head: 'Doğrusallık ile birleştirme (e_k = ½ c_k + d_k)',
          note: 'DC bileşen ' + texInline('e_0 = \\frac{1}{2}\\cdot\\frac{1}{5} + \\frac{3}{5} = \\frac{7}{10}') + ' elde edilir:',
          tex: 'e_k = (-1)^k\\left(\\frac{1}{2}\\frac{\\sin\\left(k\\frac{\\pi}{5}\\right)}{\\pi k} + \\frac{\\sin\\left(k\\frac{3\\pi}{5}\\right)}{\\pi k}\\right) \\;(k\\neq 0), \\qquad e_0 = \\frac{7}{10}'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 4',
      title: 'Zamanda Ters Çevirme ile cos(−2t − π/4)',
      promptHtml: 'Örnek 2\'deki ' + texInline('x_1(t)=\\cos(2t-\\frac{\\pi}{4})') + ' katsayılarını kullanarak ' + texInline('x_2(t)=\\cos(-2t-\\frac{\\pi}{4})') + ' işaretinin ' + texInline('c_k') + ' katsayılarını bulunuz (S. 35–39).',
      promptTex: 'x_2(t) = \\cos\\!\\left(-2t - \\frac{\\pi}{4}\\right) = x_1(-t), \\qquad c_k = ?',
      hint: 'Ters çevirme özelliği katsayı indislerini ters çevirir: ' + texInline('c_k = b_{-k}') + '.',
      vizId: 'fp:ex4-rev',
      steps: [
        {
          head: 'x₂(t) = x₁(−t) ilişkisi ve ters çevirme kuralı',
          note: texInline('t \\to -t') + ' dönüşümü ile ' + texInline('c_k = b_{-k}') + ' uygulanır:',
          tex: 'c_1 = b_{-1} = \\frac{e^{j\\frac{\\pi}{4}}}{2}, \\qquad c_{-1} = b_1 = \\frac{e^{-j\\frac{\\pi}{4}}}{2}, \\qquad c_k = 0 \\;(k\\neq\\pm 1)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 5',
      title: 'Zamanda Ölçekleme ile cos(−t − π/4)',
      promptHtml: 'Örnek 4\'teki ' + texInline('x_2(t)=\\cos(-2t-\\frac{\\pi}{4})') + ' (' + texInline('T=\\pi') + ') sonucunu kullanarak ' + texInline('x_3(t)=\\cos(-t-\\frac{\\pi}{4})') + ' işaretinin katsayılarını, yeni periyodunu ve temel frekansını bulunuz (S. 41–44).',
      promptTex: 'x_3(t) = \\cos\\!\\left(-t - \\frac{\\pi}{4}\\right) = x_2\\!\\left(\\frac{t}{2}\\right), \\qquad d_k, T_3, \\omega_{0,3} = ?',
      hint: 'Ölçekleme katsayıları değiştirmez; yalnızca ' + texInline('T_{\\text{yeni}}=T/\\beta') + ' ve ' + texInline('\\omega_{0,\\text{yeni}}=\\beta\\omega_0') + ' olur.',
      vizId: 'fp:ex5-scale',
      steps: [
        {
          head: 'Ölçekleme çarpanı β = 1/2',
          note: 'Zaman ekseni 2 kat genişletilmiştir; katsayılar aynen korunurken periyot 2 katına çıkar:',
          tex: 'd_k = c_k \\;\\left(d_1 = \\frac{e^{j\\frac{\\pi}{4}}}{2},\\; d_{-1} = \\frac{e^{-j\\frac{\\pi}{4}}}{2}\\right), \\qquad T_3 = 2T = 2\\pi\\text{ sn}, \\qquad \\omega_{0,3} = 1\\text{ rad/sn}'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 6',
      title: 'Zamanda Çarpma: z(t) = cos(2t) · sin(2t)',
      promptHtml: texInline('x(t)=\\cos(2t)') + ' ve ' + texInline('y(t)=\\sin(2t)') + ' katsayıları verildiğinde ' + texInline('z(t)=x(t)y(t)') + ' çarpımının Fourier katsayılarını çarpma özelliğiyle bulunuz (S. 46–51).',
      promptTex: 'z(t) = \\cos(2t)\\sin(2t), \\qquad c_k = \\sum_{l=-\\infty}^{\\infty} a_l b_{k-l} = ?',
      hint: 'Sadece ' + texInline('l = \\pm 1') + ' terimleri sıfırdan farklı olduğundan toplam iki terime düşer: ' + texInline('c_k = a_{-1}b_{k+1} + a_1 b_{k-1}') + '.',
      vizId: 'dm:ex6',
      steps: [
        {
          head: 'Katsayı konvolüsyonunu açma',
          note: texInline('a_{\\pm 1} = \\frac{1}{2}') + ' ve ' + texInline('b_{\\pm 1} = \\pm\\frac{1}{2j}') + ' yerine konur:',
          tex: '\\begin{aligned} c_{-2} &= a_{-1}b_{-1} + a_1 b_{-3} = \\frac{1}{2}\\left(-\\frac{1}{2j}\\right) + 0 = -\\frac{1}{4j} \\\\[4pt] c_0 &= a_{-1}b_1 + a_1 b_{-1} = \\frac{1}{2}\\left(\\frac{1}{2j}\\right) + \\frac{1}{2}\\left(-\\frac{1}{2j}\\right) = 0 \\\\[4pt] c_2 &= a_{-1}b_3 + a_1 b_1 = 0 + \\frac{1}{2}\\left(\\frac{1}{2j}\\right) = \\frac{1}{4j} \\end{aligned}'
        },
        {
          head: 'Sonuç (diğer tüm k için c_k = 0)',
          note: 'Trigonometrik sağlama: ' + texInline('\\cos(2t)\\sin(2t)=\\frac{1}{2}\\sin(4t)') + ' ile birebir örtüşür:',
          tex: 'c_{-2} = -\\frac{1}{4j}, \\qquad c_0 = 0, \\qquad c_2 = \\frac{1}{4j}, \\qquad c_k = 0 \\;(|k|\\neq 2)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 7a (Türev)',
      title: 'Zamanda Türev ile cos(2t) → sin(2t)',
      promptHtml: texInline('x(t)=\\cos(2t)') + ' (' + texInline('a_{\\pm 1}=\\frac{1}{2},\\; \\omega_0=2') + ') işaretinden zamanda türev özelliğini kullanarak ' + texInline('x_4(t)=\\sin(2t)') + ' katsayılarını bulunuz (S. 53–59).',
      promptTex: '\\frac{d}{dt}\\cos(2t) = -2\\sin(2t) \\implies f_k = ?',
      hint: 'Türev katsayıyı ' + texInline('jk\\omega_0 = j2k') + ' ile çarpar; sonra ' + texInline('-2') + '\'ye bölün.',
      vizId: 'dm:ex7',
      steps: [
        {
          head: 'Türev alma ve −2 ile ölçekleme',
          note: texInline('\\sin(2t) = -\\frac{1}{2}\\frac{d}{dt}\\cos(2t)') + ' yazılır:',
          tex: 'f_k = \\frac{j k \\cdot 2\\,a_k}{-2} = -j k a_k \\implies f_1 = -\\frac{j}{2}, \\qquad f_{-1} = \\frac{j}{2}, \\qquad f_k = 0 \\;(k\\neq\\pm 1)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 7b (İntegral)',
      title: 'Zamanda İntegral ile cos(2t) → sin(2t)',
      promptHtml: 'Aynı ' + texInline('x(t)=\\cos(2t)') + ' işaretinden bu kez zamanda integral özelliğini kullanarak ' + texInline('x_5(t)=\\sin(2t)') + ' katsayılarını (' + texInline('g_k') + ') bulunuz (S. 61–63; slaytta çift numaralı ikinci Örnek 7).',
      promptTex: '2\\int \\cos(2t)\\,dt = \\sin(2t) \\implies g_k = ?',
      hint: 'İntegral katsayıyı ' + texInline('jk\\omega_0 = j2k') + '\'ya böler; ' + texInline('2') + ' ile çarpınca ' + texInline('a_k/(jk)') + ' kalır.',
      vizId: 'dm:ex7',
      steps: [
        {
          head: 'İntegral alma ve 2 ile çarpma',
          note: texInline('\\frac{1}{2j} = -\\frac{j}{2}') + ' olduğundan Örnek 7a ile birebir aynı sonucu verir:',
          tex: 'g_k = 2\\cdot\\frac{a_k}{j k \\cdot 2} = \\frac{a_k}{j k} \\implies g_1 = \\frac{1}{2j}, \\qquad g_{-1} = -\\frac{1}{2j}, \\qquad g_k = 0 \\;(k\\neq\\pm 1)'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 8a',
      title: 'Öteleme ve DC Çıkarma ile Sıfır Ortalamalı Kare Dalga x₁(t)',
      promptHtml: 'Periyodu ' + texInline('T=4') + ' olan, ' + texInline('[0,2)') + '\'de ' + texInline('+\\frac{1}{2}') + ' ve ' + texInline('[2,4)') + '\'te ' + texInline('-\\frac{1}{2}') + ' değerini alan ' + texInline('x_1(t)') + ' kare dalgasının katsayılarını referans kare darbeden türetiniz (S. 64–72).',
      promptTex: 'x_1(t) = x(t - 1) - \\frac{1}{2}, \\qquad T = 4,\\; T_1 = 1',
      hint: 'Önce ' + texInline('x(t)') + ' simetrik darbesini 1 birim sağa öteleyin, sonra DC bileşenden ' + texInline('\\frac{1}{2}') + ' çıkarın.',
      vizId: 'fp:ex8a-sq',
      steps: [
        {
          head: 'Referans simetrik darbe x(t) (T = 4, T₁ = 1, ω₀ = π/2)',
          note: 'L10 Örnek 8 formülü ile temel katsayılar yazılır:',
          tex: 'a_k = \\frac{\\sin\\left(k\\frac{\\pi}{2}\\right)}{\\pi k} \\;(k\\neq 0), \\qquad a_0 = \\frac{2(1)}{4} = \\frac{1}{2}'
        },
        {
          head: 't₀ = 1 öteleme ve −1/2 DC kaydırma',
          note: 'Sabit ' + texInline('-\\frac{1}{2}') + ' yalnızca ' + texInline('k=0') + ' katsayısını sıfırlar; ' + texInline('k\\neq 0') + ' için ' + texInline('e^{-jk\\pi/2}') + ' faz çarpanı gelir:',
          tex: 'c_k = e^{-jk\\frac{\\pi}{2}}\\frac{\\sin\\left(k\\frac{\\pi}{2}\\right)}{\\pi k} \\;(k\\neq 0), \\qquad c_0 = \\frac{1}{2} - \\frac{1}{2} = 0'
        }
      ]
    },
    {
      category: 'l11',
      source: 'Slayt L11 · Örnek 8b',
      title: 'Zamanda Türev Yöntemiyle Periyodik Üçgen Dalga x₂(t)',
      promptHtml: 'Periyodu ' + texInline('T=4') + ' olan ve ' + texInline('[0,2]') + '\'de ' + texInline('\\frac{t}{2}') + ', ' + texInline('[2,4]') + '\'te ' + texInline('2-\\frac{t}{2}') + ' olarak değişen ' + texInline('x_2(t)') + ' üçgen dalgasının katsayılarını (' + texInline('d_k') + ') Örnek 8a\'yı kullanarak bulunuz (S. 73–78).',
      promptTex: 'x_2(t) = \\begin{cases} \\dfrac{t}{2}, & 0 \\le t \\le 2 \\\\[4pt] 2 - \\dfrac{t}{2}, & 2 \\le t \\le 4 \\end{cases}, \\qquad \\frac{dx_2(t)}{dt} = x_1(t)',
      hint: 'Üçgenin türevi doğrudan Örnek 8a\'daki ' + texInline('x_1(t)') + '\'dir. ' + texInline('jk\\frac{\\pi}{2}d_k = c_k') + ' yazıp ' + texInline('d_0') + '\'ı ayrıca hesaplayın.',
      vizId: 'dm:ex8b',
      steps: [
        {
          head: 'Türev ilişkisi ve d_k (k ≠ 0)',
          note: 'Türev özelliği ile ' + texInline('d_k') + ' integrale girmeden tek satırda elde edilir:',
          tex: 'j k \\frac{\\pi}{2} d_k = c_k \\implies d_k = \\frac{1}{j k \\frac{\\pi}{2}}\\,e^{-jk\\frac{\\pi}{2}}\\frac{\\sin\\left(k\\frac{\\pi}{2}\\right)}{\\pi k} = \\begin{cases} -\\dfrac{2}{\\pi^2 k^2}, & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift } (k\\neq 0) \\end{cases}'
        },
        {
          head: 'DC bileşen d₀ hesabı',
          note: 'Üçgenin tabanı 4, yüksekliği 1 olduğu için alanı ' + texInline('\\frac{4\\times 1}{2} = 2') + ', periyoda bölünce ortalama ' + texInline('\\frac{1}{2}') + ' çıkar:',
          tex: 'd_0 = \\frac{1}{4}\\left(\\int_0^2 \\frac{t}{2}\\,dt + \\int_2^4 \\left(2 - \\frac{t}{2}\\right)dt\\right) = \\frac{1}{2}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S2 (L11 Kısayolu)',
      title: 'Alternatif Dürtü Katarının Öteleme & Doğrusallık ile Çözümü',
      promptHtml: texInline('x(t) = \\sum_{m=-\\infty}^{\\infty} (-1)^m \\delta(t - mT_0)') + ' işaretinin Fourier serisini integral almadan, yalnızca L11 öteleme ve doğrusallık özellikleriyle bulunuz.',
      promptTex: 'x(t) = p(t) - p(t - T_0), \\qquad p(t) = \\sum_{m=-\\infty}^{\\infty} \\delta(t - 2mT_0)',
      hint: 'Pozitif dürtüleri ' + texInline('p(t)') + ', negatif dürtüleri ' + texInline('-p(t-T_0)') + ' olarak ayırın. Periyot ' + texInline('T=2T_0') + ' olduğundan öteleme fazı ' + texInline('(-1)^k') + ' olur.',
      steps: [
        {
          head: 'Periyodu 2T₀ olan temel dürtü katarı p(t)',
          note: 'L10 Örnek 9\'dan periyodu ' + texInline('2T_0') + ' olan dürtü katarının tüm katsayıları sabittir:',
          tex: 'T = 2T_0, \\qquad \\omega_0 = \\frac{2\\pi}{2T_0} = \\frac{\\pi}{T_0}, \\qquad b_k = \\frac{1}{2T_0} \\;(\\forall k)'
        },
        {
          head: 'Öteleme (t₀ = T₀) ve doğrusallık',
          note: texInline('e^{-jk\\frac{\\pi}{T_0}T_0} = e^{-jk\\pi} = (-1)^k') + ' yazılır:',
          tex: 'a_k = b_k - e^{-jk\\pi}b_k = \\frac{1 - (-1)^k}{2T_0} = \\begin{cases} \\dfrac{1}{T_0}, & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift} \\end{cases}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S3 (L11 Filtreleme)',
      title: 'İdeal Filtrelerden Geçen Periyodik İşaretin Yeni ω₀ ve Katsayıları',
      promptHtml: texInline('\\omega_0=2\\pi') + ' ve ' + texInline('a_0=1,\\; a_{\\pm 1}=\\frac{1}{4},\\; a_{\\pm 2}=\\frac{1}{2},\\; a_{\\pm 3}=\\frac{1}{3}') + ' verilen işaret a) LPF ' + texInline('|\\omega|\\le 3\\pi') + ', b) BPF ' + texInline('3\\pi\\le|\\omega|\\le 5\\pi') + ', c) HPF ' + texInline('|\\omega|\\ge 5\\pi') + ' sistemlerinden geçirilirse ' + texInline('y(t)') + ' için temel frekans ve katsayıları bulunuz.',
      promptTex: 'Y(\\omega) = H(\\omega)X(\\omega) \\implies b_m \\text{ ve } \\omega_{0,y} = ?',
      hint: 'Her harmonik ' + texInline('H(k\\omega_0)') + ' ile çarpılır; tek harmonik kaldığında o frekans artık yeni temel frekans olur (k=±1 olarak yeniden indekslenir).',
      steps: [
        {
          head: 'a) Alçak Geçiren (|ω| ≤ 3π)',
          note: 'Yalnız ' + texInline('\\omega = 0, \\pm 2\\pi') + ' geçer:',
          tex: '\\omega_{0,y} = 2\\pi, \\qquad a_0 = 1, \\quad a_{\\pm 1} = \\frac{1}{4}'
        },
        {
          head: 'b) Bant Geçiren (3π ≤ |ω| ≤ 5π)',
          note: 'Yalnız ' + texInline('\\omega = \\pm 4\\pi') + ' geçer; bu yeni temel frekanstır:',
          tex: '\\omega_{0,y} = 4\\pi, \\qquad a_{\\pm 1} = \\frac{1}{2} \\quad (\\text{diğer tüm } a_k = 0)'
        },
        {
          head: 'c) Yüksek Geçiren (|ω| ≥ 5π)',
          note: 'Yalnız ' + texInline('\\omega = \\pm 6\\pi') + ' geçer; canlı grafik simülatörü için Ünite 4 (L10) Tab 3\'e de bakabilirsiniz:',
          tex: '\\omega_{0,y} = 6\\pi, \\qquad a_{\\pm 1} = \\frac{1}{3} \\quad (\\text{diğer tüm } a_k = 0)'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u5ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);
    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, key] = q.vizId.split(':');
      if (kind === 'fp') {
        switchTab('transform');
        applyTransformPreset(key);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'dm') {
        dmState.mode = key;
        document.querySelectorAll('[data-dm-mode]').forEach((b) => b.classList.toggle('active-chip', b.dataset.dmMode === key));
        switchTab('diffmul');
        renderDiffMulLab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // TAB ROUTING & INIT
  // ==========================================================================
  let activeTab = 'notes';

  function renderActiveTab() {
    if (activeTab === 'transform') renderTransformLab();
    else if (activeTab === 'diffmul') renderDiffMulLab();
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

    setHtml('u5NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jT = document.getElementById('u5JumpTransformBtn');
    if (jT) jT.addEventListener('click', () => switchTab('transform'));
    const jD = document.getElementById('u5JumpDiffBtn');
    if (jD) jD.addEventListener('click', () => switchTab('diffmul'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    document.querySelectorAll('[data-fp-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyTransformPreset(btn.dataset.fpPreset));
    });
    const bindRange = (id, key, parseFn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        fpState[key] = parseFn(e.target.value);
        renderTransformLab();
      });
    };
    bindRange('fpShiftSlider', 'shift', parseFloat);
    bindRange('fpScaleSlider', 'scale', parseFloat);
    bindRange('fpNSlider', 'N', (v) => parseInt(v, 10));
    const revEl = document.getElementById('fpRevToggle');
    if (revEl) {
      revEl.addEventListener('change', (e) => {
        fpState.rev = Boolean(e.target.checked);
        renderTransformLab();
      });
    }

    // Tab 3 controls
    document.querySelectorAll('[data-dm-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dmState.mode = btn.dataset.dmMode;
        document.querySelectorAll('[data-dm-mode]').forEach((b) => b.classList.toggle('active-chip', b === btn));
        renderDiffMulLab();
      });
    });
    const dmNEl = document.getElementById('dmNSlider');
    if (dmNEl) {
      dmNEl.addEventListener('input', (e) => {
        dmState.N = parseInt(e.target.value, 10);
        renderDiffMulLab();
      });
    }

    // Tab 4 filter
    document.querySelectorAll('#u5ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u5ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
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
      else if (e.key === '2') switchTab('transform');
      else if (e.key === '3') switchTab('diffmul');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    applyTransformPreset('ex3-step');
    renderDiffMulLab();
  }

  SL.FourierPropsLab = {
    init,
    renderNotesHtml,
    TRANSFORM_PRESETS,
    computeTransformedAk,
    ex8bTriangleDk,
    ex8aSquareCk,
    convolveCoeffs,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-5') {
      init();
    }
  }
})();
