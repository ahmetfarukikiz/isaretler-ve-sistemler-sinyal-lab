/* ==========================================================================
   Unit 7 (L13): Örnekleme Teoremi ve Nyquist — window.SinyalLab.SamplingLab
   Covers BSM307_L13.pdf (Ideal Sampling, X_s(ω), Nyquist ω_s > 2ω_0, Aliasing,
   Discrete-Time Periodicity N=(T_0/T_s)k, ALL 5 slide examples Ö1–Ö5a/b/c)
   + ALL L13 Final Exam questions (Final 2015 S6 a–c, Final 2016 S7 & S8).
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

  // Exact sinusoid aliasing & ideal LPF [-ws/2, ws/2] (gain Ts) reconstruction
  // Input: x_a(t) = cos(w0 * t + phiRad), sampled at ws (in same units, e.g. multiples of pi)
  // Returns { yAmp, yW, yPhiRad, aliased, zeroCancelled }
  function reconstructCosine(w0, phiRad, ws) {
    // Replicas of +w0 (coeff 1/2 e^{j phi}) and -w0 (coeff 1/2 e^{-j phi}) shifted by k*ws
    // Check which fall into [-ws/2, ws/2] (boundary +/- ws/2 splits or adds directly!)
    const half = ws / 2;
    const eps = 1e-6;
    // Collect complex phasor contributions at positive frequencies f in [0, half]
    // Actually easiest: evaluate exact complex weights on [-half, half]
    const bins = [];
    const addBin = (freq, re, im) => {
      const found = bins.find((b) => Math.abs(b.freq - freq) < 1e-5);
      if (found) {
        found.re += re;
        found.im += im;
      } else {
        bins.push({ freq, re, im });
      }
    };
    const kMax = Math.ceil((w0 + ws) / ws) + 1;
    for (let k = -kMax; k <= kMax; k++) {
      const fPos = w0 + k * ws;
      if (Math.abs(fPos) <= half + eps) {
        addBin(fPos, 0.5 * Math.cos(phiRad), 0.5 * Math.sin(phiRad));
      }
      const fNeg = -w0 + k * ws;
      if (Math.abs(fNeg) <= half + eps) {
        addBin(fNeg, 0.5 * Math.cos(phiRad), -0.5 * Math.sin(phiRad));
      }
    }
    // Check if frequency is 0 (DC) or positive
    const evalY = (t) => {
      let s = 0;
      for (const b of bins) {
        // Real signal: sum of b * e^{j freq t}; since bins are conjugate symmetric, sum of Re{b e^{j freq t}}
        // Note: if f == +half and f == -half both exist (Nyquist boundary), each replica at +/- half lands inside [-half, half]
        // Wait: for cos(half*t + phi) sampled at ws=2*half, x[n] = cos(pi n + phi) = (-1)^n cos(phi).
        // At +half: k=0 gives 0.5 e^{j phi}, k=+1 from -half gives 0.5 e^{-j phi} => sum is cos(phi) (at BOTH +half and -half!).
        // With LPF gain 1/2 at exact boundary (or noting total is cos(phi)*cos(half*t)), let's weight boundary +/-half by 0.5!
        const wgt = Math.abs(Math.abs(b.freq) - half) < 1e-5 ? 0.5 : 1;
        s += wgt * (b.re * Math.cos(b.freq * t) - b.im * Math.sin(b.freq * t));
      }
      return s;
    };

    // Extract single reconstructed cosine parameters
    const posBin = bins.find((b) => b.freq > 1e-5);
    const dcBin = bins.find((b) => Math.abs(b.freq) <= 1e-5);
    if (dcBin) {
      const amp = dcBin.re;
      return {
        yAmp: Math.abs(amp),
        yW: 0,
        yPhiRad: amp >= 0 ? 0 : PI,
        aliased: w0 > 1e-5,
        zeroCancelled: Math.abs(amp) < 1e-5,
        evalY,
        bins
      };
    }
    if (!posBin) {
      return { yAmp: 0, yW: 0, yPhiRad: 0, aliased: true, zeroCancelled: true, evalY, bins };
    }
    const wgt = Math.abs(posBin.freq - half) < 1e-5 ? 0.5 : 1;
    const re = posBin.re * wgt * 2;
    const im = posBin.im * wgt * 2;
    const amp = Math.hypot(re, im);
    const phiOut = Math.atan2(im, re);
    return {
      yAmp: amp,
      yW: posBin.freq,
      yPhiRad: phiOut,
      aliased: Math.abs(posBin.freq - w0) > 1e-5 || Math.abs(Math.sin((phiOut - phiRad) / 2)) > 1e-4 || Math.abs(amp - 1) > 1e-4,
      zeroCancelled: amp < 1e-5,
      evalY,
      bins
    };
  }

  // ==========================================================================
  // TAB 1: ÇALIŞMA NOTU (L13)
  // ==========================================================================
  function renderNotesHtml() {
    let html = '<div class="notes-doc">';

    html += SL.Notes.renderSectionToc([
      { id: 'u7-formulas', label: 'Örnekleme & Nyquist Denklemleri' },
      { id: 'u7-intuition', label: 'Sezgi & Örtüşme Tuzakları' },
      { id: 'u7-table', label: 'Nyquist Karar Tablosu' }
    ]);

    html += '<section id="u7-formulas" class="notes-section">';
    html += '<h3 class="notes-section-title">1. İdeal Örnekleme ve Nyquist Teoremi — BSM307_L13.pdf</h3>';
    html += SL.Notes.renderKeyFormulas([
      {
        tag: 'İDEAL ÖRNEKLEME (ZAMANDA ÇARPMA) · L13 S. 3–4',
        tex: 's(t) = \\sum_{k=-\\infty}^{\\infty} \\delta(t - kT_s), \\qquad x_s(t) = x_a(t)\\,s(t)',
        sub: texInline('T_s') + ': örnekleme periyodu, ' + texInline('\\omega_s = \\frac{2\\pi}{T_s}') + ': açısal örnekleme frekansı.'
      },
      {
        tag: 'ÖRNEKLENMİŞ İŞARETİN SPEKTRUMU X_s(ω) · L13 S. 5–12',
        tex: 'S(\\omega) = \\sum_{k=-\\infty}^{\\infty} \\frac{2\\pi}{T_s}\\,\\delta(\\omega - k\\omega_s) \\implies X_s(\\omega) = \\frac{1}{T_s}\\sum_{k=-\\infty}^{\\infty} X_a(\\omega - k\\omega_s)',
        sub: 'Zamanda darbe dizisiyle çarpma, frekansta ' + texInline('X_a(\\omega)') + ' spektrumunu her ' + texInline('k\\omega_s') + ' noktasına ' + texInline('1/T_s') + ' ölçeğiyle kopyalar.'
      },
      {
        tag: 'NYQUIST KRİTERİ (ÖRTÜŞMESİZ ŞART) · L13 S. 15–16',
        tex: '\\omega_s - \\omega_0 > \\omega_0 \\iff \\omega_s > 2\\omega_0 \\iff f_s > 2 f_0',
        sub: 'En büyük işaret frekansının 2 katından kesinlikle büyük örnekleme frekansı seçilmelidir; aksi halde kopyalar üst üste biner (örtüşme / aliasing).'
      },
      {
        tag: 'AYRIK ZAMAN İŞARETİ VE PERİYODİKLİK · L13 S. 17–37',
        tex: 'x(n) = x_a(nT_s), \\qquad N = \\frac{T_0}{T_s}\\,k \\in \\mathbb{Z}^+',
        sub: 'Sürekli periyodik ' + texInline('e^{j\\omega_0 t}') + ' örneklendiğinde ancak ' + texInline('T_0 / T_s') + ' rasyonelse ayrık zamanda periyodiktir (Örnek 1–2).'
      },
      {
        tag: 'EŞDEĞER (ÖRTÜŞEN) ANALOG FREKANSLAR · L13 Ö4 & FİNAL 2016 S8',
        tex: 'f_{\\text{eşdeğer}} = f_0 \\pm k\\,f_s \\iff \\omega_{\\text{eşdeğer}} = \\omega_0 \\pm k\\,\\omega_s \\quad (k \\in \\mathbb{Z})',
        sub: 'Aynı ' + texInline('x(n)') + ' örnek dizisini veren sonsuz sayıda analog sinüzoid vardır!'
      }
    ]);
    html += '</section>';

    html += '<section id="u7-intuition" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Sezgi ve Sınavlarda En Çok Çıkan 3 Tuzak</h3>';
    html += SL.Notes.renderConceptCards([
      {
        eyebrow: 'TUZAK 1: FAZ TERSLENMESİ (FİNAL 2015 S6b)',
        title: 'ω₀ > ω_s / 2 olduğunda faz işareti neden döner?',
        bodyHtml: texInline('\\cos(1500\\pi t + \\frac{\\pi}{2})') + ' işareti ' + texInline('\\omega_s=2000\\pi') + ' ile örneklendiğinde ' + texInline('+1500\\pi') + ' dürtüsü ' + texInline('-2000\\pi') + ' kayarak ' + texInline('-500\\pi') + '\'ye, ' + texInline('-1500\\pi') + ' dürtüsü ise ' + texInline('+500\\pi') + '\'ye düşer! Pozitif ve negatif dürtüler yer değiştirdiği için faz ' + texInline('+\\frac{\\pi}{2} \\to -\\frac{\\pi}{2}') + ' terslenir.'
      },
      {
        eyebrow: 'TUZAK 2: TAM NYQUIST SINIRINDA SIFIR İPTALİ (FİNAL 2015 S6c)',
        title: 'ω_s = 2ω₀ neden yetmez ("≥" değil ">")?',
        bodyHtml: texInline('\\cos(1000\\pi t + \\frac{\\pi}{2}) = -\\sin(1000\\pi t)') + ' tam Nyquist sınırında (' + texInline('\\omega_s=2000\\pi') + ') örneklendiğinde her örnek ' + texInline('t = n/1000') + ' anında dalganın tam sıfır geçişine denk gelir: ' + texInline('x[n] \\equiv 0 \\implies y(t)=0') + '! Bu yüzden Nyquist şartı kesin büyük (' + texInline('\\omega_s > 2\\omega_0') + ') olmalıdır.'
      },
      {
        eyebrow: 'TUZAK 3: GENİŞ GERİ ÇATMA FİLTRESİ (FİNAL 2016 S7)',
        title: 'Filtre kesimini her zaman ω_s/2 sanmayın!',
        bodyHtml: 'Final 2016 S7\'de ' + texInline('\\omega_s = 3\\pi') + ' olmasına rağmen filtre ' + texInline('[-3\\pi, 3\\pi] = [-\\omega_s, \\omega_s]') + ' verilmiştir. Bu geniş pencere ' + texInline('k=0') + ' ve ' + texInline('k=-1') + ' kopyalarını birlikte geçirip karmaşık üstelleri ' + texInline('2\\cos(\\pi t)+2\\cos(2\\pi t)') + ' reel kosinüslere dönüştürür!'
      }
    ]);
    html += '</section>';

    html += '<section id="u7-table" class="notes-section">';
    html += '<h3 class="notes-section-title">3. Örnekleme Durumları Hızlı Karar Tablosu</h3>';
    html += SL.Notes.renderPropertyTable(
      'Nyquist Kriteri ve Örtüşme (Aliasing) Karar Tablosu',
      ['Koşul', 'Spektrum X_s(ω) Davranışı', 'LPF [−ω_s/2, ω_s/2] Çıkışı y(t)', 'Örnek'],
      [
        [texInline('\\omega_s > 2\\omega_0'), 'Kopyalar ayrık, örtüşme yok', 'Kusursuz geri kazanım: ' + texInline('y(t)=x_a(t)'), 'L13 Ö5a–5b, F15 S6a'],
        [texInline('\\omega_s = 2\\omega_0'), 'Kopya uçları teğet/çakışır', 'Faza bağlı: ' + texInline('\\phi=\\pm\\pi/2') + ' ise ' + texInline('y(t)=0'), 'Final 2015 S6c'],
        [texInline('\\omega_0 < \\omega_s < 2\\omega_0'), 'Yan kopyalar taban banda taşar', 'Düşük frekanslı ' + texInline('|\\omega_s-\\omega_0|') + ' ve ters faz', 'L13 Ö5c, F15 S6b'],
        ['Geniş LPF ' + texInline('[-\\omega_s,\\omega_s]'), 'Birden çok kopya geçer', 'İstenmeyen kopyalar çıkışa eklenir', 'Final 2016 S7']
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: BAND-LIMITED SPECTRUM REPLICATION & NYQUIST LAB (L13 S. 6–16)
  // ==========================================================================
  const nyqState = { w0Pi: 2, wsPi: 6 };

  function triSpec(w, w0) {
    const aw = Math.abs(w);
    return aw <= w0 ? 1 - aw / w0 : 0;
  }

  function evalSampledTri(wPi, w0Pi, wsPi) {
    // 1/Ts = ws / (2*pi) = wsPi / 2 (normalize peak visual cleanly with Ts = 2/wsPi)
    const scale = wsPi / 2;
    let sum = 0;
    for (let k = -4; k <= 4; k++) {
      sum += triSpec(wPi - k * wsPi, w0Pi);
    }
    return scale * sum;
  }

  function renderNyquistLab() {
    const { w0Pi, wsPi } = nyqState;
    const nyquistMin = 2 * w0Pi;
    const safe = wsPi > nyquistMin + 1e-6;
    const exact = Math.abs(wsPi - nyquistMin) < 1e-6;

    setText('nyqW0Val', `${fmtNum(w0Pi, 1)}π`);
    setText('nyqWsVal', `${fmtNum(wsPi, 1)}π`);

    const pill = document.getElementById('nyqStatusPill');
    if (pill) {
      if (safe) {
        pill.textContent = 'Güvenli (ω_s > 2ω₀)';
        pill.className = 'pill pill-l10';
      } else if (exact) {
        pill.textContent = 'Kritik Sınır (ω_s = 2ω₀)';
        pill.className = 'pill pill-l12';
      } else {
        pill.textContent = 'ÖRTÜŞME VAR (ω_s < 2ω₀)';
        pill.className = 'pill';
        pill.style.background = 'rgba(220,38,38,0.14)';
        pill.style.color = 'var(--red)';
      }
      if (safe || exact) {
        pill.style.background = '';
        pill.style.color = '';
      }
    }

    const Ts = 2 / wsPi;
    setHtml(
      'nyqSummaryBox',
      `<strong>Parametreler:</strong>` +
        texBlock(`\\omega_0 = ${fmtNum(w0Pi, 1)}\\pi, \\quad \\omega_s = ${fmtNum(wsPi, 1)}\\pi, \\quad T_s = \\frac{2\\pi}{\\omega_s} = ${texFrac(Ts, 12, 3)}\\text{ sn}, \\quad 2\\omega_0 = ${fmtNum(nyquistMin, 1)}\\pi`)
    );
    setHtml(
      'nyqVerdictBox',
      safe
        ? `<strong>Karar (L13 S. 15–16):</strong> ${texInline(`\\omega_s - \\omega_0 = ${fmtNum(wsPi - w0Pi, 1)}\\pi > \\omega_0 = ${fmtNum(w0Pi, 1)}\\pi`)} olduğundan spektrum kopyaları arasında <strong>koruma bandı</strong> vardır. Orijinal işaret ideal alçak geçiren filtreyle bozulmasız geri elde edilebilir.`
        : exact
          ? `<strong>Kritik Sınır:</strong> ${texInline('\\omega_s = 2\\omega_0')} noktasında komşu üçgenler tam birbirine değer. Teorik Nyquist sınırıdır; pratikte kesin büyük (${texInline('\\omega_s > 2\\omega_0')}) şarttır.`
          : `<strong>Örtüşme / Aliasing (L13 S. 14):</strong> ${texInline(`\\omega_s - \\omega_0 = ${fmtNum(wsPi - w0Pi, 1)}\\pi < \\omega_0 = ${fmtNum(w0Pi, 1)}\\pi`)}! Komşu kopyalar üst üste binip toplanır: <em>"Orijinal işaret geri dönülmez bir şekilde bozulmuştur."</em>`
    );

    const wLim = Math.max(12, 2.2 * wsPi);
    // Original spectrum canvas
    const oCanvas = document.getElementById('nyqOrigCanvas');
    if (oCanvas) {
      const { ctx, w, h } = setupCanvas(oCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -0.1, 1.25, { xLabel: 'ω / π', yLabel: 'X_a(ω) / A' });
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (wp) => triSpec(wp, w0Pi), c.blue, 2.4, 480);
      setHtml('nyqOrigBadge', texInline(`[-${fmtNum(w0Pi, 1)}\\pi,\\; ${fmtNum(w0Pi, 1)}\\pi]`));
    }

    // Sampled spectrum canvas
    const sCanvas = document.getElementById('nyqSampCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const scale = wsPi / 2;
      const yMax = Math.max(scale * 1.45, evalSampledTri(0, w0Pi, wsPi) * 1.25);
      const pad = { l: 46, r: 16, t: 20, b: 28 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -0.08 * yMax, yMax, { xLabel: 'ω / π', yLabel: 'X_s(ω) / A' });

      // Individual dashed copies
      for (let k = -3; k <= 3; k++) {
        plotCurve(ctx, mapX, mapY, -wLim, wLim, (wp) => scale * triSpec(wp - k * wsPi, w0Pi), c.amber, 1.4, 360, [5, 4]);
      }
      // Summed spectrum X_s(w)
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (wp) => evalSampledTri(wp, w0Pi, wsPi), safe ? c.blue : c.red, 2.5, 520);
      setHtml('nyqSampBadge', texInline(`\\text{Tepe: } A/T_s = ${fmtNum(scale, 1)}A`));
    }
  }

  // ==========================================================================
  // TAB 3: SİNÜZOİD ÖRTÜŞME, EŞDEĞER ANALOGLAR & GERİ ÇATMA LAB
  // ==========================================================================
  const AL_PRESETS = {
    ex5a: { title: 'L13 Örnek 5a — ω₀ = π, ω_s = 6π (Örtüşme Yok)', mode: 'cos', w0: 1, phiDeg: 0, ws: 6 },
    ex5b: { title: 'L13 Örnek 5b — ω₀ = 2π, ω_s = 6π (Örtüşme Yok)', mode: 'cos', w0: 2, phiDeg: 0, ws: 6 },
    ex5c: { title: 'L13 Örnek 5c — ω₀ = 5π, ω_s = 6π (Örtüşme: π\'ye Katlanır!)', mode: 'cos', w0: 5, phiDeg: 0, ws: 6 },
    f15q6a: { title: 'Final 2015 S6a — ω₀ = 500π (0.5), ω_s = 2000π (2), φ = +45°', mode: 'cos', w0: 0.5, phiDeg: 45, ws: 2, freqScale: 1000 },
    f15q6b: { title: 'Final 2015 S6b — ω₀ = 1500π (1.5), ω_s = 2000π (2), φ = +90° → −90°', mode: 'cos', w0: 1.5, phiDeg: 90, ws: 2, freqScale: 1000 },
    f15q6c: { title: 'Final 2015 S6c — Tam Nyquist Sınırı: ω₀ = 1000π, φ = +90° → y(t) = 0!', mode: 'cos', w0: 1.0, phiDeg: 90, ws: 2, freqScale: 1000 },
    f16q8: { title: 'Final 2016 S8 — x[n] = (−1)^n Veren 3 Analog İşaret (T_s = 1/3)', mode: 'f16q8', w0: 3, phiDeg: 0, ws: 6 },
    f16q7: { title: 'Final 2016 S7 — Karmaşık Üsteller + Geniş LPF [−3π, 3π]', mode: 'f16q7', w0: 2, phiDeg: 0, ws: 3 }
  };

  const alState = { preset: 'ex5a', mode: 'cos', w0: 1, phiDeg: 0, ws: 6, freqScale: 1 };

  function applyAlPreset(key) {
    const p = AL_PRESETS[key];
    if (!p) return;
    alState.preset = key;
    alState.mode = p.mode;
    alState.w0 = p.w0;
    alState.phiDeg = p.phiDeg;
    alState.ws = p.ws;
    alState.freqScale = p.freqScale || 1;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
    setV('alW0Slider', p.w0);
    setV('alPhiSlider', p.phiDeg);
    setV('alWsSlider', p.ws);
    document.querySelectorAll('[data-al-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.alPreset === key));
    renderAliasLab();
  }

  function renderAliasLab() {
    const isCos = alState.mode === 'cos';
    const setDisp = (id, show) => { const el = document.getElementById(id); if (el) el.style.display = show ? 'grid' : 'none'; };
    setDisp('alW0Row', isCos);
    setDisp('alPhiRow', isCos);
    setDisp('alWsRow', isCos);

    const tCanvas = document.getElementById('alTimeCanvas');
    const sCanvas = document.getElementById('alSpecCanvas');
    const sc = alState.freqScale;
    const fmtW = (v) => (sc === 1 ? `${fmtFrac(v, 8, 2)}\\pi` : `${Math.round(v * sc)}\\pi`);

    if (isCos) {
      const phiRad = (alState.phiDeg * PI) / 180;
      const rec = reconstructCosine(alState.w0, phiRad, alState.ws);
      const pInfo = AL_PRESETS[alState.preset];
      setText('alTitle', pInfo ? pInfo.title : 'Özel Sinüzoid Örnekleme');
      setText('alW0Val', sc === 1 ? `${fmtNum(alState.w0, 1)}π` : `${Math.round(alState.w0 * sc)}π`);
      setText('alPhiVal', `${alState.phiDeg}°`);
      setText('alWsVal', sc === 1 ? `${fmtNum(alState.ws, 1)}π` : `${Math.round(alState.ws * sc)}π`);

      const pill = document.getElementById('alStatusPill');
      if (pill) {
        pill.textContent = rec.zeroCancelled ? 'SIFIR İPTALİ: y(t)=0' : (rec.aliased ? 'ÖRTÜŞME (ALIASING)' : 'Örtüşmesiz (Güvenli)');
        pill.style.background = rec.aliased || rec.zeroCancelled ? 'rgba(220,38,38,0.14)' : '';
        pill.style.color = rec.aliased || rec.zeroCancelled ? 'var(--red)' : '';
      }

      const phiTex = alState.phiDeg === 0 ? '' : (alState.phiDeg > 0 ? ` + ${texFrac(alState.phiDeg / 180, 12, 2)}\\pi` : ` - ${texFrac(-alState.phiDeg / 180, 12, 2)}\\pi`);
      const outPhiDeg = Math.round((rec.yPhiRad * 180) / PI);
      const outPhiTex = outPhiDeg === 0 ? '' : (outPhiDeg > 0 ? ` + ${texFrac(outPhiDeg / 180, 12, 2)}\\pi` : ` - ${texFrac(-outPhiDeg / 180, 12, 2)}\\pi`);
      const yTex = rec.zeroCancelled
        ? 'y(t) = 0'
        : (rec.yW < 1e-5
          ? `y(t) = ${fmtNum(rec.yAmp * Math.cos(rec.yPhiRad), 3)}`
          : `y(t) = ${Math.abs(rec.yAmp - 1) < 1e-3 ? '' : fmtNum(rec.yAmp, 2)}\\cos\\!\\left(${fmtW(rec.yW)}t${outPhiTex}\\right)`);

      const steps = [
        {
          head: 'Analog giriş ve Nyquist kontrolü',
          note: `Örnekleme frekansı ${texInline(`\\omega_s = ${fmtW(alState.ws)}`)}, Nyquist sınırı ${texInline(`\\omega_s/2 = ${fmtW(alState.ws / 2)}`)}:`,
          tex: `x_a(t) = \\cos\\!\\left(${fmtW(alState.w0)}t${phiTex}\\right), \\qquad \\omega_0 ${alState.w0 < alState.ws / 2 ? '<' : (Math.abs(alState.w0 - alState.ws / 2) < 1e-6 ? '=' : '>')} \\frac{\\omega_s}{2}`
        },
        {
          head: 'İdeal LPF [−ω_s/2, ω_s/2] (kazanç T_s) çıkışı',
          note: rec.zeroCancelled
            ? 'Her örnek tam sıfır geçişine denk geldiğinden örnek dizisi ve geri çatılan işaret tamamen sıfırdır!'
            : (rec.aliased
              ? 'Yüksek frekanslı dürtüler ±k·ω_s kadar kayarak temel banda katlandı (gerektiğinde faz işareti de terslendi):'
              : 'Yalnızca k = 0 kopyası filtreden geçtiğinden işaret bozulmasız geri kazanıldı:'),
          tex: yTex
        }
      ];
      setHtml('alStepsBox', `<div class="exam-sol-label">Adım Adım Örnekleme & Geri Çatma</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);

      setHtml('alTimeTitle', 'Zaman Domeni: ' + texInline('x_a(t)') + ', Örnekler ' + texInline('x[n]') + ' ve Çıkış ' + texInline('y(t)'));
      setHtml('alTimeBadge', texInline(yTex));
      setHtml('alTimeLegend', '<span class="leg"><i class="dot amber"></i> Orijinal ' + texInline('x_a(t)') + ' (kesikli)</span><span class="leg"><i class="dot green"></i> Geri çatılan ' + texInline('y(t)') + '</span><span class="leg"><i class="dot blue"></i> Örnekler ' + texInline('x(nT_s)') + '</span>');

      if (tCanvas) {
        const { ctx, w, h } = setupCanvas(tCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const Ts = 2 / alState.ws; // because w is in multiples of pi, Ts = 2*pi / (ws*pi) = 2/ws
        const tSpan = Math.min(2.2, 4.5 * Ts);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -tSpan, tSpan, -1.35, 1.35, { xLabel: sc === 1 ? 't (sn)' : 't (ms)', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -tSpan, tSpan, (t) => Math.cos(alState.w0 * PI * t + phiRad), c.amber, 1.6, 460, [5, 4]);
        plotCurve(ctx, mapX, mapY, -tSpan, tSpan, (t) => rec.evalY(PI * t), c.green, 2.4, 460);
        // Sample dots
        ctx.save();
        ctx.fillStyle = c.blue;
        const nMax = Math.floor(tSpan / Ts);
        for (let n = -nMax; n <= nMax; n++) {
          const tn = n * Ts;
          const yn = Math.cos(alState.w0 * PI * tn + phiRad);
          ctx.beginPath();
          ctx.arc(mapX(tn), mapY(yn), 4.5, 0, TWO_PI);
          ctx.fill();
        }
        ctx.restore();
      }

      if (sCanvas) {
        const { ctx, w, h } = setupCanvas(sCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const wLim = Math.max(alState.ws * 1.8, alState.w0 + alState.ws * 0.6);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -0.15, 1.35, { xLabel: sc === 1 ? 'ω / π' : 'ω / (1000π)', yLabel: '|X_s(ω)| (ölçekli)' });
        // Shade LPF [-ws/2, ws/2]
        ctx.save();
        ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
        const x1 = mapX(-alState.ws / 2), x2 = mapX(alState.ws / 2), yTop = mapY(1.1), yBot = mapY(0);
        ctx.fillRect(x1, yTop, x2 - x1, yBot - yTop);
        ctx.restore();

        const imps = [];
        for (let k = -3; k <= 3; k++) {
          for (const f of [alState.w0 + k * alState.ws, -alState.w0 + k * alState.ws]) {
            if (Math.abs(f) <= wLim) {
              const inside = Math.abs(f) <= alState.ws / 2 + 1e-5;
              imps.push({ x: f, y: rec.zeroCancelled && inside ? 0.08 : 0.9, color: inside ? (rec.zeroCancelled ? c.red : c.green) : c.blue });
            }
          }
        }
        plotImpulses(ctx, mapX, mapY, imps);
        setHtml('alSpecTitle', 'Örneklenmiş Spektrum ' + texInline('X_s(\\omega)') + ' ve LPF ' + texInline(`[-${fmtW(alState.ws / 2)},\\; ${fmtW(alState.ws / 2)}]`));
        setHtml('alSpecBadge', texInline(`\\omega_s = ${fmtW(alState.ws)}`));
      }
    } else if (alState.mode === 'f16q8') {
      // Final 2016 S8: 3 equivalent analog signals giving (-1)^n with Ts = 1/3
      setText('alTitle', AL_PRESETS.f16q8.title);
      const pill = document.getElementById('alStatusPill');
      if (pill) { pill.textContent = '3 Eşdeğer Analog İşaret'; pill.style.background = ''; pill.style.color = ''; }
      const steps = [
        {
          head: 'Örnek dizisini kosinüs biçiminde yazma',
          note: texInline('T_s = 1/3') + ' s (' + texInline('\\omega_s = 6\\pi') + ') için:',
          tex: 'x[n] = (-1)^n = \\cos(\\pi n) = \\cos\\!\\left(\\frac{\\omega_0}{3}n\\right) \\implies \\frac{\\omega_0}{3} = \\pi + 2\\pi k'
        },
        {
          head: 'Üç ayrı analog çözüm (k = 0, 1, 2)',
          note: 'Üç eğrinin de ' + texInline('t = n/3') + ' noktalarında tam olarak ' + texInline('+1, -1, +1, -1') + ' değerlerinden geçtiğini grafikte görebilirsiniz:',
          tex: '\\omega_0 = (6k + 3)\\pi \\implies x_1(t) = \\cos(3\\pi t), \\quad x_2(t) = \\cos(9\\pi t), \\quad x_3(t) = \\cos(15\\pi t)'
        }
      ];
      setHtml('alStepsBox', `<div class="exam-sol-label">Final 2016 S8 Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);
      setHtml('alTimeTitle', 'Aynı ' + texInline('(-1)^n') + ' Örneklerinden Geçen 3 Farklı Analog İşaret');
      setHtml('alTimeBadge', texInline('T_s = 1/3\\text{ sn}'));
      setHtml('alTimeLegend', '<span class="leg"><i class="dot green"></i> ' + texInline('\\cos(3\\pi t)') + '</span><span class="leg"><i class="dot amber"></i> ' + texInline('\\cos(9\\pi t)') + '</span><span class="leg"><i class="dot red"></i> ' + texInline('\\cos(15\\pi t)') + '</span><span class="leg"><i class="dot blue"></i> Ortak örnekler ' + texInline('(-1)^n') + '</span>');

      if (tCanvas) {
        const { ctx, w, h } = setupCanvas(tCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -1, 1, -1.35, 1.35, { xLabel: 't (sn)', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -1, 1, (t) => Math.cos(15 * PI * t), c.red, 1.2, 520, [3, 3]);
        plotCurve(ctx, mapX, mapY, -1, 1, (t) => Math.cos(9 * PI * t), c.amber, 1.6, 520, [5, 4]);
        plotCurve(ctx, mapX, mapY, -1, 1, (t) => Math.cos(3 * PI * t), c.green, 2.5, 460);
        ctx.save();
        ctx.fillStyle = c.blue;
        for (let n = -3; n <= 3; n++) {
          ctx.beginPath();
          ctx.arc(mapX(n / 3), mapY(n % 2 === 0 ? 1 : -1), 5, 0, TWO_PI);
          ctx.fill();
        }
        ctx.restore();
      }
      if (sCanvas) {
        const { ctx, w, h } = setupCanvas(sCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -16, 16, -0.1, 1.3, { xLabel: 'ω / π', yLabel: 'Örtüşen Frekanslar' });
        plotImpulses(ctx, mapX, mapY, [
          { x: -15, y: 0.9, color: c.red }, { x: 15, y: 0.9, color: c.red },
          { x: -9, y: 0.9, color: c.amber }, { x: 9, y: 0.9, color: c.amber },
          { x: -3, y: 1.0, color: c.green }, { x: 3, y: 1.0, color: c.green }
        ]);
        setHtml('alSpecTitle', 'Üç İşaretin Frekansları: ' + texInline('\\pm 3\\pi, \\pm 9\\pi, \\pm 15\\pi') + ' (aralık ' + texInline('\\omega_s=6\\pi') + ')');
        setHtml('alSpecBadge', texInline('\\omega_0 = (6k+3)\\pi'));
      }
    } else {
      // Final 2016 S7: x_a(t) = e^{j pi t} + e^{j 2pi t}, Ts = 2/3, ws = 3pi, LPF [-3pi, 3pi] gain Ts
      setText('alTitle', AL_PRESETS.f16q7.title);
      const pill = document.getElementById('alStatusPill');
      if (pill) { pill.textContent = 'Geniş LPF [−3π, 3π]'; pill.style.background = ''; pill.style.color = ''; }
      const steps = [
        {
          head: 'Tek taraflı giriş spektrumu ve ω_s = 3π kopyalaması',
          note: texInline('T_s = 2/3 \\implies \\omega_s = 3\\pi') + '. Karmaşık üsteller yalnız pozitif frekansta (' + texInline('+\\pi, +2\\pi') + ') dürtü üretir:',
          tex: 'X_a(\\omega) = 2\\pi\\delta(\\omega-\\pi) + 2\\pi\\delta(\\omega-2\\pi)'
        },
        {
          head: 'Geniş LPF [−3π, 3π] (kazanç T_s) içine düşen 4 dürtü',
          note: texInline('k=0') + ' ile ' + texInline('+\\pi, +2\\pi') + ', ' + texInline('k=-1') + ' ile ' + texInline('\\pi-3\\pi=-2\\pi') + ' ve ' + texInline('2\\pi-3\\pi=-\\pi') + ' filtreden geçer:',
          tex: 'Y(\\omega) = 2\\pi\\big[\\delta(\\omega\\pm\\pi) + \\delta(\\omega\\pm 2\\pi)\\big] \\implies y(t) = 2\\cos(\\pi t) + 2\\cos(2\\pi t)'
        }
      ];
      setHtml('alStepsBox', `<div class="exam-sol-label">Final 2016 S7 Çözümü</div><ol class="solution-steps">` +
        steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') + `</ol>`);
      setHtml('alTimeTitle', 'Çıkış İşareti ' + texInline('y(t) = 2\\cos(\\pi t) + 2\\cos(2\\pi t)') + ' (Tamamen Reel!)');
      setHtml('alTimeBadge', texInline('T_s = 2/3\\text{ sn}'));
      setHtml('alTimeLegend', '<span class="leg"><i class="dot amber"></i> ' + texInline('\\operatorname{Re}\\{x_a(t)\\} = \\cos(\\pi t)+\\cos(2\\pi t)') + '</span><span class="leg"><i class="dot green"></i> Filtre çıkışı ' + texInline('y(t) = 2\\cos(\\pi t)+2\\cos(2\\pi t)') + '</span>');

      if (tCanvas) {
        const { ctx, w, h } = setupCanvas(tCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 44, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -2, 2, -4.5, 4.5, { xLabel: 't (sn)', yLabel: 'Genlik' });
        plotCurve(ctx, mapX, mapY, -2, 2, (t) => Math.cos(PI * t) + Math.cos(2 * PI * t), c.amber, 1.6, 420, [5, 4]);
        plotCurve(ctx, mapX, mapY, -2, 2, (t) => 2 * Math.cos(PI * t) + 2 * Math.cos(2 * PI * t), c.green, 2.5, 420);
      }
      if (sCanvas) {
        const { ctx, w, h } = setupCanvas(sCanvas);
        const c = getThemeColors();
        clearCanvas(ctx, w, h, c);
        const pad = { l: 46, r: 16, t: 20, b: 28 };
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, -0.15, 1.4, { xLabel: 'ω / π', yLabel: 'X_s(ω) (× 2π/T_s)' });
        ctx.save();
        ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
        const x1 = mapX(-3), x2 = mapX(3), yTop = mapY(1.1), yBot = mapY(0);
        ctx.fillRect(x1, yTop, x2 - x1, yBot - yTop);
        ctx.restore();
        const locs = [-5, -4, -2, -1, 1, 2, 4, 5];
        plotImpulses(ctx, mapX, mapY, locs.map((f) => ({ x: f, y: 1.0, color: Math.abs(f) <= 3 ? c.green : c.red })));
        setHtml('alSpecTitle', 'LPF ' + texInline('[-3\\pi, 3\\pi]') + ' İçine Düşen 4 Dürtü (' + texInline('\\pm\\pi, \\pm 2\\pi') + ')');
        setHtml('alSpecBadge', texInline('\\omega_s = 3\\pi'));
      }
    }
  }

  // ==========================================================================
  // TAB 4: ALL L13 SLIDE EXAMPLES (Ö1–Ö5a/b/c) + ALL 3 L13 FINAL EXAM QUESTIONS
  // ==========================================================================
  const PROBLEMS = [
    // --- FINAL EXAM QUESTIONS (L13) ---
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S7',
      title: 'Karmaşık Üstelin Örneklenmesi ve Geniş LPF [−3π, 3π] Çıkışı',
      promptHtml: texInline('x_a(t) = e^{j\\pi t} + e^{j2\\pi t}') + ' analog işareti ' + texInline('T_s = \\frac{2}{3}') + ' sn ile örneklenip genliği ' + texInline('T_s') + ' olan ' + texInline('[-3\\pi, 3\\pi]') + ' ideal alçak geçiren filtreden geçiriliyor. Çıkış ' + texInline('y(t)') + ' nedir?',
      promptTex: 'x_a(t) = e^{j\\pi t} + e^{j2\\pi t}, \\qquad T_s = \\frac{2}{3}\\text{ sn} \\implies \\omega_s = 3\\pi',
      hint: 'Filtre kesim frekansı ' + texInline('\\omega_s/2 = 1{,}5\\pi') + ' değil, tam ' + texInline('\\pm 3\\pi = \\pm\\omega_s') + ' verilmiştir! ' + texInline('k=0') + ' ve ' + texInline('k=-1') + ' kopyalarının hepsini toplayın.',
      vizId: 'al:f16q7',
      steps: [
        {
          head: 'Örnekleme frekansı ve örneklenmiş spektrum X_s(ω)',
          note: texInline('\\omega_s = 2\\pi / (2/3) = 3\\pi') + ' ve ' + texInline('X_a(\\omega) = 2\\pi\\delta(\\omega-\\pi) + 2\\pi\\delta(\\omega-2\\pi)') + ':',
          tex: 'X_s(\\omega) = \\frac{1}{T_s}\\sum_{k=-\\infty}^{\\infty} 2\\pi\\Big[\\delta(\\omega - \\pi - 3\\pi k) + \\delta(\\omega - 2\\pi - 3\\pi k)\\Big]'
        },
        {
          head: '[−3π, 3π] içine düşen dürtüleri seçme',
          note: texInline('k=0') + ' için ' + texInline('+\\pi, +2\\pi') + '; ' + texInline('k=-1') + ' için ' + texInline('-2\\pi, -\\pi') + ' geçer ve filtre kazancı ' + texInline('T_s') + ' paydadaki ' + texInline('1/T_s') + '\'yi sadeleştirir:',
          tex: 'Y(\\omega) = 2\\pi\\big[\\delta(\\omega-\\pi) + \\delta(\\omega+\\pi) + \\delta(\\omega-2\\pi) + \\delta(\\omega+2\\pi)\\big]'
        },
        {
          head: 'Ters CTFT ile çıkış y(t)',
          note: 'Eşlenik çiftler kosinüs verir:',
          tex: 'y(t) = e^{j\\pi t} + e^{-j\\pi t} + e^{j2\\pi t} + e^{-j2\\pi t} = 2\\cos(\\pi t) + 2\\cos(2\\pi t)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S8',
      title: 'x[n] = (−1)^n Veren Üç Ayrı Analog İşaret Bulma',
      promptHtml: texInline('T_s = \\frac{1}{3}') + ' sn periyotla örneklendiğinde ' + texInline('x(n) = (-1)^n') + ' ayrık zaman işaretini veren üç farklı analog işaret bulunuz.',
      promptTex: 'x(n) = (-1)^n = \\cos(\\pi n), \\qquad T_s = \\frac{1}{3}\\text{ sn}',
      hint: texInline('\\cos(\\omega_0 n T_s) = \\cos(\\pi n)') + ' eşitliğinden ' + texInline('\\omega_0/3 = \\pi + 2\\pi k') + ' genel ailesini yazın.',
      vizId: 'al:f16q8',
      steps: [
        {
          head: 'Örtüşme frekans ailesi ω₀ = (6k + 3)π',
          note: texInline('\\omega_s = 2\\pi/(1/3) = 6\\pi') + ' olup her tam katı eklemek aynı örnek dizisini verir:',
          tex: '\\frac{\\omega_0}{3} = \\pi + 2\\pi k \\implies \\omega_0 = (6k + 3)\\pi \\quad (k \\in \\mathbb{Z})'
        },
        {
          head: 'k = 0, 1, 2 için üç ayrı analog işaret',
          note: 'Hepsinde ' + texInline('t = n/3') + ' konduğunda ' + texInline('\\cos((2k+1)\\pi n) = (-1)^n') + ' elde edilir:',
          tex: 'x_1(t) = \\cos(3\\pi t), \\qquad x_2(t) = \\cos(9\\pi t), \\qquad x_3(t) = \\cos(15\\pi t)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S6 (a, b, c)',
      title: 'Nyquist Altı, Üstü (Faz Terslenmesi) ve Tam Sınır (Sıfır İptali) Örnekleme',
      promptHtml: texInline('T_s = 1\\text{ ms}') + ' ile örneklenip genliği ' + texInline('T_s') + ' olan ideal LPF ' + texInline('[-\\omega_s/2, \\omega_s/2]') + '\'den geçirilen işaretler için ' + texInline('y(t)') + '\'yi bulunuz: a) ' + texInline('\\cos(500\\pi t + \\frac{\\pi}{4})') + ', b) ' + texInline('\\cos(1500\\pi t + \\frac{\\pi}{2})') + ', c) ' + texInline('\\cos(1000\\pi t + \\frac{\\pi}{2})') + '.',
      promptTex: 'T_s = 1\\text{ ms} \\implies \\omega_s = 2000\\pi, \\qquad \\text{LPF: } [-1000\\pi,\\; 1000\\pi]',
      hint: 'a\'da örtüşme yok; b\'de pozitif ve negatif dürtüler yer değiştirerek fazı tersler; c\'de tüm örnekler sıfır geçişine düşer!',
      vizId: 'al:f15q6b',
      steps: [
        {
          head: 'a) ω₀ = 500π < 1000π — Örtüşmesiz Geri Kazanım',
          note: 'Yalnız ' + texInline('k=0') + ' dürtüleri (' + texInline('\\pm 500\\pi') + ') LPF içinde kalır:',
          tex: 'y(t) = \\cos\\!\\left(500\\pi t + \\frac{\\pi}{4}\\right)'
        },
        {
          head: 'b) ω₀ = 1500π > 1000π — Örtüşme + Faz Terslenmesi',
          note: texInline('+1500\\pi') + ' (+π/2 fazlı) ' + texInline('-2000\\pi') + ' kayarak ' + texInline('-500\\pi') + '\'ye, ' + texInline('-1500\\pi') + ' (−π/2 fazlı) ' + texInline('+2000\\pi') + ' kayarak ' + texInline('+500\\pi') + '\'ye gelir — faz işareti terslenir:',
          tex: 'Y(\\omega) = \\pi e^{-j\\pi/2}\\delta(\\omega - 500\\pi) + \\pi e^{j\\pi/2}\\delta(\\omega + 500\\pi) \\implies y(t) = \\cos\\!\\left(500\\pi t - \\frac{\\pi}{2}\\right)'
        },
        {
          head: 'c) ω₀ = 1000π = ω_s/2 — Tam Nyquist Sınırında Sıfır İptali',
          note: 'Zamanda her örnek ' + texInline('\\cos(\\pi n + \\frac{\\pi}{2}) = -\\sin(\\pi n) = 0') + ' olur; frekansta ise ' + texInline('+j\\pi') + ' ve ' + texInline('-j\\pi') + ' dürtüleri ' + texInline('\\pm 1000\\pi') + '\'de üst üste binip birbirini sıfırlar:',
          tex: 'x(nT_s) \\equiv 0 \\implies X_s(\\omega) \\equiv 0 \\implies y(t) = 0'
        }
      ]
    },

    // --- ALL 5 SLIDE EXAMPLES (L13 Ö1–Ö5a/b/c) ---
    {
      category: 'l13',
      source: 'Slayt L13 · Örnek 1',
      title: 'Karmaşık Üstelin Örneklenmesi ve Ayrık Zaman Periyodiklik Şartı',
      promptHtml: texInline('x_a(t) = e^{j\\omega_0 t}') + ' işareti ' + texInline('T_s') + ' periyoduyla örneklenirse ' + texInline('x(n)') + ' nedir ve hangi şartta periyodiktir (S. 18–30)?',
      promptTex: 'x_a(t) = e^{j\\omega_0 t} \\xrightarrow{t = nT_s} x(n) = e^{j\\omega_0 n T_s}',
      steps: [
        {
          head: 'x(n) = x(n + N) periyodiklik denklemi',
          note: texInline('e^{j\\omega_0 N T_s} = 1 = e^{j2\\pi k}') + ' ve ' + texInline('\\omega_0 = \\frac{2\\pi}{T_0}') + ' yerine konur:',
          tex: '2\\pi k = \\frac{2\\pi}{T_0} N T_s \\implies N = \\frac{T_0}{T_s}\\,k \\quad (N, k \\in \\mathbb{Z}^+)'
        }
      ]
    },
    {
      category: 'l13',
      source: 'Slayt L13 · Örnek 2',
      title: 'cos(15t) İşaretinin T_s = π/10 ile Örneklenmesi ve Periyodu N',
      promptHtml: texInline('x_a(t) = \\cos(15t)') + ' işareti ' + texInline('T_s = \\frac{\\pi}{10}') + ' sn ile örnekleniyor. ' + texInline('x(n)') + ' ve temel ayrık periyot ' + texInline('N') + ' nedir (S. 31–37)?',
      promptTex: 'x_a(t) = \\cos(15t), \\qquad T_s = \\frac{\\pi}{10}\\text{ sn}',
      steps: [
        {
          head: 'Örneklenmiş dizi ve N = (T₀ / T_s) k hesabı',
          note: texInline('T_0 = \\frac{2\\pi}{15}') + ' olduğundan ' + texInline('k=3') + ' en küçük tam sayı ' + texInline('N') + '\'yi verir:',
          tex: 'x(n) = \\cos\\!\\left(\\frac{3\\pi}{2}n\\right), \\qquad N = \\frac{2\\pi/15}{\\pi/10}\\,k = \\frac{4}{3}k \\xrightarrow{k=3} N = 4'
        }
      ]
    },
    {
      category: 'l13',
      source: 'Slayt L13 · Örnek 3',
      title: 'Örneklenmiş Üstel İşaret ve z-Dönüşümü',
      promptHtml: texInline('x_a(t) = e^{-\\alpha t}u(t)') + ' işareti ' + texInline('T_s') + ' periyoduyla örneklenirse ' + texInline('x(n)') + ', ' + texInline('X(z)') + ' ve yakınsama bölgesi (YB) nedir (S. 38–42)?',
      promptTex: 'x_a(t) = e^{-\\alpha t}u(t) \\xrightarrow{t=nT_s} x(n) = e^{-\\alpha n T_s}u(n)',
      steps: [
        {
          head: 'Geometrik seri olarak z-dönüşümü',
          note: texInline('a = e^{-\\alpha T_s}') + ' tabanlı sağ taraflı geometrik dizidir:',
          tex: 'X(z) = \\frac{1}{1 - e^{-\\alpha T_s}z^{-1}}, \\qquad \\text{YB: } |z| > e^{-\\alpha T_s}'
        }
      ]
    },
    {
      category: 'l13',
      source: 'Slayt L13 · Örnek 4',
      title: 'Ayrık İşaretten Analog İşarete Dönüş ve Örtüşen Alternatifler',
      promptHtml: texInline('x(n) = \\cos(\\frac{\\pi}{8}n)') + ' ve ' + texInline('f_s = 10\\text{ kHz}') + ' verildiğine göre temel analog işaret ' + texInline('x_a(t)') + '\'yi ve aynı örnekleri veren başka bir analog işareti bulunuz (S. 43–60).',
      promptTex: 'x(n) = \\cos\\!\\left(\\frac{\\pi}{8}n\\right), \\qquad f_s = 10\\text{ kHz}',
      steps: [
        {
          head: 'Temel bant analog frekansı f₀',
          note: texInline('2\\pi f_0 n / f_s = \\frac{\\pi}{8}n') + ' eşitliğinden:',
          tex: 'f_0 = \\frac{f_s}{16} = 625\\text{ Hz} \\implies x_a(t) = \\cos(1250\\pi t)'
        },
        {
          head: 'Başka bir x_a(t) var mı? (k = −1 örtüşen çözüm)',
          note: 'Kosinüs argümanına ' + texInline('\\pm 2\\pi k n') + ' eklenebilir; ' + texInline('f_0 = \\frac{f_s}{16} + f_s') + ' seçildiğinde:',
          tex: 'f_0 = 625 + 10000 = 10625\\text{ Hz} \\implies x_a(t) = \\cos(21250\\pi t)'
        }
      ]
    },
    {
      category: 'l13',
      source: 'Slayt L13 · Örnek 5 (a, b, c)',
      title: 'cos(ω₀t) Spektrum Kopyalanması: ω₀ = π, 2π ve 5π (Örtüşme)',
      promptHtml: texInline('x_a(t) = \\cos(\\omega_0 t)') + ' işareti ' + texInline('T_s = \\frac{1}{3}') + ' sn (' + texInline('\\omega_s = 6\\pi') + ') ile örnekleniyor. a) ' + texInline('\\omega_0=\\pi') + ', b) ' + texInline('\\omega_0=2\\pi') + ' ve c) ' + texInline('\\omega_0=5\\pi') + ' için ' + texInline('X_s(\\omega)') + ' spektrumunu bulunuz (S. 61–72).',
      promptTex: 'T_s = \\frac{1}{3} \\implies \\omega_s = 6\\pi, \\qquad X_s(\\omega) = 3\\sum_{k=-\\infty}^{\\infty} X_a(\\omega - 6\\pi k)',
      hint: '5c\'de ' + texInline('\\omega_0 = 5\\pi > \\omega_s/2 = 3\\pi') + ' olduğundan ' + texInline('5\\pi - 6\\pi = -\\pi') + ' ve ' + texInline('-5\\pi + 6\\pi = +\\pi') + ' tam 5a\'nın spektrumuyla çakışır!',
      vizId: 'al:ex5c',
      steps: [
        {
          head: 'a) ω₀ = π (Nyquist sağlanır: 6π > 2π)',
          note: 'Dürtü ağırlığı ' + texInline('3\\pi') + ', konumlar ' + texInline('\\pm\\pi + 6\\pi k = \\dots, -7\\pi, -5\\pi, -\\pi, \\pi, 5\\pi, 7\\pi, \\dots') + ':',
          tex: 'X_s(\\omega) = \\sum_{k=-\\infty}^{\\infty} 3\\pi\\Big[\\delta(\\omega - \\pi - 6\\pi k) + \\delta(\\omega + \\pi - 6\\pi k)\\Big]'
        },
        {
          head: 'b) ω₀ = 2π (Nyquist sağlanır: 6π > 4π)',
          note: 'Konumlar ' + texInline('\\pm 2\\pi + 6\\pi k = \\dots, -8\\pi, -4\\pi, -2\\pi, 2\\pi, 4\\pi, 8\\pi, \\dots') + ':',
          tex: 'X_s(\\omega) = \\sum_{k=-\\infty}^{\\infty} 3\\pi\\Big[\\delta(\\omega - 2\\pi - 6\\pi k) + \\delta(\\omega + 2\\pi - 6\\pi k)\\Big]'
        },
        {
          head: 'c) ω₀ = 5π (ÖRTÜŞME: 6π < 10π!)',
          note: texInline('5\\pi - 6\\pi = -\\pi') + ' ve ' + texInline('-5\\pi + 6\\pi = +\\pi') + ' olduğundan elde edilen spektrum 5a şıkkıyla BİREBİR aynıdır (' + texInline('\\cos(5\\pi t)') + ' artık ' + texInline('\\cos(\\pi t)') + ' kılığına girmiştir):',
          tex: 'X_s(\\omega) = \\sum_{k=-\\infty}^{\\infty} 3\\pi\\Big[\\delta(\\omega - 5\\pi - 6\\pi k) + \\delta(\\omega + 5\\pi - 6\\pi k)\\Big] \\equiv X_{s,\\,\\omega_0=\\pi}(\\omega)'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u7ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);
    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, key] = q.vizId.split(':');
      if (kind === 'al') {
        switchTab('alias');
        applyAlPreset(key);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // TAB ROUTING & INIT
  // ==========================================================================
  let activeTab = 'notes';

  function renderActiveTab() {
    if (activeTab === 'nyquist') renderNyquistLab();
    else if (activeTab === 'alias') renderAliasLab();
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

    setHtml('u7NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jN = document.getElementById('u7JumpNyquistBtn');
    if (jN) jN.addEventListener('click', () => switchTab('nyquist'));
    const jA = document.getElementById('u7JumpAliasBtn');
    if (jA) jA.addEventListener('click', () => switchTab('alias'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    const bindNyq = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        nyqState[key] = parseFloat(e.target.value);
        renderNyquistLab();
      });
    };
    bindNyq('nyqW0Slider', 'w0Pi');
    bindNyq('nyqWsSlider', 'wsPi');

    // Tab 3 controls
    document.querySelectorAll('[data-al-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyAlPreset(btn.dataset.alPreset));
    });
    const bindAl = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        alState.mode = 'cos';
        alState.preset = 'custom';
        alState.freqScale = 1;
        alState[key] = parseFloat(e.target.value);
        renderAliasLab();
      });
    };
    bindAl('alW0Slider', 'w0');
    bindAl('alPhiSlider', 'phiDeg');
    bindAl('alWsSlider', 'ws');

    // Tab 4 filter
    document.querySelectorAll('#u7ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u7ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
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
      else if (e.key === '2') switchTab('nyquist');
      else if (e.key === '3') switchTab('alias');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    renderNyquistLab();
    applyAlPreset('ex5a');
  }

  SL.SamplingLab = {
    init,
    renderNotesHtml,
    reconstructCosine,
    evalSampledTri,
    AL_PRESETS,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-7') {
      init();
    }
  }
})();
