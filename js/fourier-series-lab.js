/* ==========================================================================
   Tab 2: Fourier Series Lab (Slide 10 — Analysis, Synthesis & Spectrum)
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const {
    PI, TWO_PI, C, deg2rad, rad2deg, fmtNum, fmtComplexRect, fmtComplexPolar,
    texInline, texBlock, texFrac,
    computeFourierSeriesCoeffs, evalFourierSeries
  } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  const state = {
    mode: 'analysis', // 'analysis' | 'synthesis'
    signal: 'rect',
    T0: 4.0,
    dutyRatio: 0.25, // T1 / T0 -> pulse width is 2*T1
    N: 11,
    inspectK: 1,
    specView: 'mag-phase', // 'mag-phase' | 're-im'
    syn: {
      omega0: TWO_PI,
      a0: 1.0,
      showComponents: true,
      // harmonics k = 1..6: magnitude |a_k| and phase deg (a_{-k} = conj(a_k))
      harmonics: [
        { k: 1, mag: 0.25, phaseDeg: 0 },
        { k: 2, mag: 0.333, phaseDeg: 0 },
        { k: 3, mag: 0.0, phaseDeg: 0 },
        { k: 4, mag: 0.5, phaseDeg: 0 },
        { k: 5, mag: 0.0, phaseDeg: 0 },
        { k: 6, mag: 0.0, phaseDeg: 0 }
      ]
    }
  };

  function wrapPeriodic(t, T0) {
    let u = ((t + T0 / 2) % T0 + T0) % T0 - T0 / 2;
    return u;
  }

  function evalPeriodicSignal(sig, t, T0) {
    const u = wrapPeriodic(t, T0);
    const w0 = TWO_PI / T0;
    if (sig === 'rect') {
      const T1 = state.dutyRatio * T0;
      return Math.abs(u) <= T1 ? 1.0 : 0.0;
    }
    if (sig === 'square') {
      return u >= 0 ? 1.0 : -1.0;
    }
    if (sig === 'triangle') {
      return 1 - (4 * Math.abs(u)) / T0;
    }
    if (sig === 'sawtooth') {
      return (2 * u) / T0;
    }
    if (sig === 'halfsine') {
      const s = Math.sin(w0 * t);
      return s > 0 ? s : 0;
    }
    if (sig === 'fullsine') {
      return Math.abs(Math.sin(w0 * t));
    }
    if (sig === 'custom-mix') {
      return Math.cos(2 * w0 * t) + Math.sin(3 * w0 * t);
    }
    return 0;
  }

  // ---------- ANALYSIS VIEW ----------
  function renderAnalysis() {
    const { signal, T0, N, inspectK, specView } = state;
    const w0 = TWO_PI / T0;
    const maxSpecK = Math.max(10, Math.min(20, N));
    const calcK = Math.max(N, maxSpecK);
    const coeffs = computeFourierSeriesCoeffs((t) => evalPeriodicSignal(signal, t, T0), T0, calcK, 1024);

    // Update labels
    document.getElementById('fsT0Val').textContent = `${fmtNum(T0, 1)} sn`;
    document.getElementById('fsW0Val').innerHTML = texInline(`\\omega_0 = ${fmtNum(w0, 2)}\\ \\text{rad/sn}`);
    const ratioHtml = Math.abs(1 / state.dutyRatio - Math.round(1 / state.dutyRatio)) < 0.08
      ? texInline(`T = ${Math.round(1 / state.dutyRatio)}T_1`)
      : texInline(`\\frac{2T_1}{T} = ${fmtNum(2 * state.dutyRatio, 2)}`);
    document.getElementById('fsDutyVal').innerHTML = `${fmtNum(state.dutyRatio, 3)} (${ratioHtml})`;
    document.getElementById('fsDutyWrap').style.display = signal === 'rect' ? 'flex' : 'none';
    document.getElementById('fsNVal').textContent = `${N}`;
    document.getElementById('fsInspectKVal').textContent = `${inspectK}`;
    document.getElementById('fsKLabel').textContent = `${inspectK}`;

    const akSel = coeffs[inspectK] || C.make(0, 0);
    document.getElementById('fsAkReadout').innerHTML = texInline(
      `a_{${inspectK}} = ${SL.Math.texComplexFrac(akSel)} = ${SL.Math.texComplexPolar(akSel)}`
    );

    // Compute RMSE over 1 period
    let errSq = 0;
    const samplesRmse = 240;
    for (let i = 0; i < samplesRmse; i++) {
      const t = -T0 / 2 + (i + 0.5) * (T0 / samplesRmse);
      const d = evalPeriodicSignal(signal, t, T0) - evalFourierSeries(coeffs, N, w0, t);
      errSq += d * d;
    }
    const rmse = Math.sqrt(errSq / samplesRmse);
    document.getElementById('fsRmseBadge').innerHTML = `RMSE (${texInline(`N=${N}`)}): ${rmse.toFixed(4)}`;

    // 1. Time-domain canvas (Original vs N-term Fourier Series)
    const tCanvas = document.getElementById('fsTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const tSpan = T0 * 1.5;
      const yLim = signal === 'custom-mix' ? 2.4 : 1.55;
      const yMin = (signal === 'rect' || signal === 'halfsine' || signal === 'fullsine') ? -0.35 : -yLim;
      const pad = { l: 44, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -tSpan, tSpan, yMin, yLim, {
        xLabel: 't (sn)',
        yLabel: 'x(t) & x_N(t)'
      });

      // Highlight one integration period [-T0/2, T0/2]
      ctx.save();
      ctx.fillStyle = c.blue + '12';
      ctx.fillRect(mapX(-T0 / 2), pad.t, mapX(T0 / 2) - mapX(-T0 / 2), h - pad.t - pad.b);
      ctx.restore();

      // Original signal (dashed muted/blue)
      plotCurve(ctx, mapX, mapY, -tSpan, tSpan, (t) => evalPeriodicSignal(signal, t, T0), c.muted, 1.8, 540, [5, 4]);
      // Fourier synthesis x_N(t)
      plotCurve(ctx, mapX, mapY, -tSpan, tSpan, (t) => evalFourierSeries(coeffs, N, w0, t), c.blue, 2.5, 540);

      // Legend inside top-right
      ctx.save();
      ctx.font = '11px "Inter", system-ui, sans-serif';
      ctx.fillStyle = c.muted;
      ctx.textAlign = 'right';
      ctx.fillText('--- Orijinal x(t)  |  Taralı: 1 Periyot [−T₀/2, T₀/2]', w - 18, 15);
      ctx.restore();
    }

    // 2. Integrand Visualizer: x(t) cos(k w0 t) and -x(t) sin(k w0 t) over [-T0/2, T0/2]
    const iCanvas = document.getElementById('fsIntegrandCanvas');
    if (iCanvas) {
      const { ctx, w, h } = setupCanvas(iCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const yLim = signal === 'custom-mix' ? 2.3 : 1.35;
      const pad = { l: 44, r: 16, t: 18, b: 24 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -T0 / 2, T0 / 2, -yLim, yLim, {
        xLabel: 't (1 periyot)',
        yLabel: 'İntegral içi'
      });

      // Shaded area for Re integrand: x(t) * cos(k w0 t)
      const y0 = mapY(0);
      ctx.save();
      ctx.fillStyle = c.green + '28';
      ctx.beginPath();
      ctx.moveTo(mapX(-T0 / 2), y0);
      const steps = 260;
      for (let i = 0; i <= steps; i++) {
        const t = -T0 / 2 + (i / steps) * T0;
        const val = evalPeriodicSignal(signal, t, T0) * Math.cos(inspectK * w0 * t);
        ctx.lineTo(mapX(t), mapY(val));
      }
      ctx.lineTo(mapX(T0 / 2), y0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      plotCurve(ctx, mapX, mapY, -T0 / 2, T0 / 2, (t) => evalPeriodicSignal(signal, t, T0) * Math.cos(inspectK * w0 * t), c.green, 2.0, 260);
      plotCurve(ctx, mapX, mapY, -T0 / 2, T0 / 2, (t) => -evalPeriodicSignal(signal, t, T0) * Math.sin(inspectK * w0 * t), c.pink, 1.8, 260, [5, 3]);

      ctx.save();
      ctx.font = '11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = c.green;
      ctx.fillText('Re: x(t)cos(kω₀t)', w - 145, 14);
      ctx.fillStyle = c.pink;
      ctx.fillText('Im: −x(t)sin(kω₀t)', w - 18, 14);
      ctx.restore();
    }

    // 3. Spectrum Canvases (X(w) = 2π a_k impulses)
    const specLimK = Math.min(12, maxSpecK);
    const wMax = (specLimK + 0.8) * w0;
    let maxMag = 0.5;
    for (let k = -specLimK; k <= specLimK; k++) {
      maxMag = Math.max(maxMag, TWO_PI * C.abs(coeffs[k]));
    }
    maxMag *= 1.25;

    const topCanvas = document.getElementById('fsSpecTopCanvas');
    const botCanvas = document.getElementById('fsSpecBotCanvas');
    if (topCanvas && botCanvas) {
      const c = getThemeColors();
      const pad = { l: 48, r: 16, t: 18, b: 26 };

      if (specView === 'mag-phase') {
        const { ctx: c1, w: w1, h: h1 } = setupCanvas(topCanvas);
        clearCanvas(c1, w1, h1, c);
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wMax, wMax, 0, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: '|X(ω)| = 2π|aₖ|'
        });
        const magItems = [];
        for (let k = -specLimK; k <= specLimK; k++) {
          const val = TWO_PI * C.abs(coeffs[k]);
          const isSel = Math.abs(k) === inspectK;
          magItems.push({
            x: k * w0,
            y: val,
            color: isSel ? c.amber : c.blue,
            highlight: isSel,
            label: (val > maxMag * 0.14 && Math.abs(k) <= 4) ? fmtNum(val, 2) : ''
          });
        }
        plotImpulses(c1, g1.mapX, g1.mapY, magItems);

        const { ctx: c2, w: w2, h: h2 } = setupCanvas(botCanvas);
        clearCanvas(c2, w2, h2, c);
        const g2 = drawGridAndAxes(c2, w2, h2, pad, -wMax, wMax, -195, 195, {
          yTicks: [-180, -90, 0, 90, 180],
          yFormat: (v) => v + '°',
          xLabel: 'ω (rad/sn)',
          yLabel: '∠X(ω) (derece)'
        });
        const phItems = [];
        for (let k = -specLimK; k <= specLimK; k++) {
          const m = C.abs(coeffs[k]);
          const deg = m < 1e-3 ? 0 : rad2deg(C.arg(coeffs[k]));
          const isSel = Math.abs(k) === inspectK;
          phItems.push({
            x: k * w0,
            y: deg,
            color: isSel ? c.amber : c.purple,
            highlight: isSel
          });
        }
        plotImpulses(c2, g2.mapX, g2.mapY, phItems, { dotsOnly: true });
      } else {
        const { ctx: c1, w: w1, h: h1 } = setupCanvas(topCanvas);
        clearCanvas(c1, w1, h1, c);
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wMax, wMax, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Re{X(ω)} = 2π·Re(aₖ)'
        });
        const reItems = [];
        for (let k = -specLimK; k <= specLimK; k++) {
          const val = TWO_PI * coeffs[k].re;
          const isSel = Math.abs(k) === inspectK;
          reItems.push({ x: k * w0, y: val, color: isSel ? c.amber : c.green, highlight: isSel });
        }
        plotImpulses(c1, g1.mapX, g1.mapY, reItems);

        const { ctx: c2, w: w2, h: h2 } = setupCanvas(botCanvas);
        clearCanvas(c2, w2, h2, c);
        const g2 = drawGridAndAxes(c2, w2, h2, pad, -wMax, wMax, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Im{X(ω)} = 2π·Im(aₖ)'
        });
        const imItems = [];
        for (let k = -specLimK; k <= specLimK; k++) {
          const val = TWO_PI * coeffs[k].im;
          const isSel = Math.abs(k) === inspectK;
          imItems.push({ x: k * w0, y: val, color: isSel ? c.amber : c.pink, highlight: isSel });
        }
        plotImpulses(c2, g2.mapX, g2.mapY, imItems);
      }
    }

    // 4. Populate coefficient table (k = -6..+6)
    const tbody = document.querySelector('#fsCoeffTable tbody');
    if (tbody) {
      let rows = '';
      for (let k = -6; k <= 6; k++) {
        const ak = coeffs[k] || C.make(0, 0);
        const xk = C.scale(ak, TWO_PI);
        const sel = Math.abs(k) === inspectK ? ' class="selected-row"' : '';
        rows += `<tr data-k="${Math.abs(k)}"${sel}>
          <td class="mono"><strong>${k}</strong></td>
          <td class="mono">${fmtNum(k * w0, 2)} rad/sn</td>
          <td class="mono">${fmtComplexRect(ak, 3)}</td>
          <td class="mono">${fmtNum(C.abs(ak), 3)}</td>
          <td class="mono">${C.abs(ak) < 1e-3 ? '—' : fmtNum(rad2deg(C.arg(ak)), 1) + '°'}</td>
          <td class="mono">${fmtComplexRect(xk, 3)}</td>
        </tr>`;
      }
      tbody.innerHTML = rows;
      tbody.querySelectorAll('tr').forEach((tr) => {
        tr.addEventListener('click', () => {
          state.inspectK = parseInt(tr.dataset.k, 10);
          document.getElementById('fsInspectK').value = state.inspectK;
          renderAnalysis();
        });
      });
    }
  }

  // ---------- SYNTHESIS VIEW ----------
  function buildSynthesisSliders() {
    const wrap = document.getElementById('synHarmonicSliders');
    if (!wrap) return;
    let html = `
      <div class="harm-row">
        <span class="harm-k">${texInline('a_0')} (DC)</span>
        <input type="range" id="synA0" min="-2" max="2" step="0.05" value="${state.syn.a0}" />
        <span id="synA0Val" class="mono">${fmtNum(state.syn.a0, 2)}</span>
        <span class="hint" style="grid-column: span 2;">Frekansı olmayan DC ortalama</span>
      </div>`;
    for (const h of state.syn.harmonics) {
      html += `
        <div class="harm-row">
          <span class="harm-k">${texInline('|a_{\\pm ' + h.k + '}|')}</span>
          <input type="range" data-hk="${h.k}" data-prop="mag" min="0" max="1.2" step="0.01" value="${h.mag}" />
          <span class="mono" id="synMag${h.k}">${fmtNum(h.mag, 2)}</span>
          <input type="range" data-hk="${h.k}" data-prop="phaseDeg" min="-180" max="180" step="5" value="${h.phaseDeg}" />
          <span class="mono" id="synPh${h.k}">${Math.round(h.phaseDeg)}°</span>
        </div>`;
    }
    wrap.innerHTML = html;

    document.getElementById('synA0').addEventListener('input', (e) => {
      state.syn.a0 = parseFloat(e.target.value);
      document.getElementById('synA0Val').textContent = fmtNum(state.syn.a0, 2);
      renderSynthesis();
    });
    wrap.querySelectorAll('input[data-hk]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const k = parseInt(e.target.dataset.hk, 10);
        const prop = e.target.dataset.prop;
        const h = state.syn.harmonics.find((x) => x.k === k);
        if (!h) return;
        h[prop] = parseFloat(e.target.value);
        if (prop === 'mag') document.getElementById('synMag' + k).textContent = fmtNum(h.mag, 2);
        else document.getElementById('synPh' + k).textContent = Math.round(h.phaseDeg) + '°';
        renderSynthesis();
      });
    });
  }

  function applySynPreset(name) {
    state.syn.harmonics.forEach((h) => { h.mag = 0; h.phaseDeg = 0; });
    if (name === 'l10-ex6') {
      state.syn.omega0 = TWO_PI;
      state.syn.a0 = 1.0;
      state.syn.harmonics[0].mag = 0.25;
      state.syn.harmonics[1].mag = 1 / 3;
      state.syn.harmonics[3].mag = 0.5;
    } else if (name === 'square') {
      state.syn.omega0 = TWO_PI;
      state.syn.a0 = 0;
      [1, 3, 5].forEach((k) => {
        const h = state.syn.harmonics[k - 1];
        h.mag = 2 / (PI * k);
        h.phaseDeg = -90; // sine harmonics
      });
    } else if (name === 'sawtooth') {
      state.syn.omega0 = TWO_PI;
      state.syn.a0 = 0;
      for (let k = 1; k <= 6; k++) {
        const h = state.syn.harmonics[k - 1];
        h.mag = 1 / (PI * k);
        h.phaseDeg = k % 2 === 1 ? -90 : 90;
      }
    } else if (name === 'pure-cos') {
      state.syn.omega0 = 2.0;
      state.syn.a0 = 0;
      state.syn.harmonics[0].mag = 0.5;
      state.syn.harmonics[0].phaseDeg = 0;
    } else if (name === 'clear') {
      state.syn.a0 = 0;
    }
    document.getElementById('synOmega0').value = state.syn.omega0;
    buildSynthesisSliders();
    renderSynthesis();
  }

  function renderSynthesis() {
    const { omega0, a0, harmonics, showComponents } = state.syn;
    const T0 = TWO_PI / omega0;
    document.getElementById('synOmega0Val').textContent = Math.abs(omega0 - TWO_PI) < 0.08 ? '2π' : `${fmtNum(omega0, 2)}`;

    const evalTotal = (t) => {
      let s = a0;
      for (const h of harmonics) {
        if (h.mag < 1e-4) continue;
        s += 2 * h.mag * Math.cos(h.k * omega0 * t + deg2rad(h.phaseDeg));
      }
      return s;
    };

    // Formula string (KaTeX)
    const terms = [];
    if (Math.abs(a0) > 1e-3) terms.push(texFrac(a0));
    for (const h of harmonics) {
      if (h.mag < 1e-3) continue;
      const ampCos = texFrac(2 * h.mag);
      const phStr = Math.abs(h.phaseDeg) < 1 ? '' : (h.phaseDeg > 0 ? ` + ${Math.round(h.phaseDeg)}^\\circ` : ` - ${Math.abs(Math.round(h.phaseDeg))}^\\circ`);
      const wTxt = Math.abs(omega0 - TWO_PI) < 0.08 ? `${2 * h.k}\\pi t` : `${fmtNum(h.k * omega0, 1)}t`;
      terms.push(`${ampCos === '1' ? '' : ampCos}\\cos(${wTxt}${phStr})`);
    }
    document.getElementById('synFormulaOut').innerHTML =
      texBlock(`x(t) = ${terms.length ? terms.join(' + ') : '0'}`) +
      `<div class="hint" style="margin-top:6px;">Her ${texInline('k \\ge 1')} çifti: ${texInline('a_k e^{jk\\omega_0 t} + a_{-k} e^{-jk\\omega_0 t} = 2|a_k|\\cos(k\\omega_0 t + \\angle a_k)')}</div>`;

    // Time canvas
    const tCanvas = document.getElementById('synTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      let maxVal = Math.abs(a0) + 0.5;
      for (const hm of harmonics) maxVal += 2 * hm.mag;
      maxVal = Math.max(1.5, maxVal * 1.1);
      const pad = { l: 44, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -T0, T0, -maxVal, maxVal, {
        xLabel: 't (sn)',
        yLabel: 'x(t)'
      });

      const palette = [c.red, c.green, c.amber, c.blue, c.pink, c.purple];
      if (showComponents) {
        harmonics.forEach((hm, idx) => {
          if (hm.mag < 1e-3) return;
          plotCurve(ctx, mapX, mapY, -T0, T0, (t) => 2 * hm.mag * Math.cos(hm.k * omega0 * t + deg2rad(hm.phaseDeg)), palette[idx % palette.length] + '99', 1.4, 320, [4, 3]);
        });
      }
      plotCurve(ctx, mapX, mapY, -T0, T0, evalTotal, c.text, 2.7, 420);
    }

    // Spectrum canvas
    const sCanvas = document.getElementById('synSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const wLim = 6.8 * omega0;
      let maxS = Math.max(PI, TWO_PI * Math.abs(a0));
      harmonics.forEach((hm) => { maxS = Math.max(maxS, TWO_PI * hm.mag); });
      maxS *= 1.3;
      const pad = { l: 48, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, 0, maxS, {
        xLabel: 'ω (rad/sn)',
        yLabel: '|X(ω)| = 2π|aₖ|'
      });
      const items = [{ x: 0, y: TWO_PI * Math.abs(a0), color: c.amber, label: Math.abs(a0) > 1e-3 ? fmtNum(TWO_PI * Math.abs(a0), 2) : '' }];
      harmonics.forEach((hm) => {
        if (hm.mag < 1e-3) return;
        const mag = TWO_PI * hm.mag;
        items.push({ x: hm.k * omega0, y: mag, color: c.blue, label: fmtNum(mag, 2) });
        items.push({ x: -hm.k * omega0, y: mag, color: c.blue, label: fmtNum(mag, 2) });
      });
      plotImpulses(ctx, mapX, mapY, items);
    }
  }

  function render() {
    if (state.mode === 'analysis') renderAnalysis();
    else renderSynthesis();
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('#fsModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('fsAnalysisView').classList.toggle('active', mode === 'analysis');
    document.getElementById('fsSynthesisView').classList.toggle('active', mode === 'synthesis');
    render();
  }

  function init() {
    document.querySelectorAll('#fsModeSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => setMode(b.dataset.mode));
    });
    document.getElementById('fsSignalSelect').addEventListener('change', (e) => {
      state.signal = e.target.value; render();
    });
    document.getElementById('fsT0').addEventListener('input', (e) => {
      state.T0 = parseFloat(e.target.value); render();
    });
    document.getElementById('fsDuty').addEventListener('input', (e) => {
      state.dutyRatio = parseFloat(e.target.value); render();
    });
    document.getElementById('fsN').addEventListener('input', (e) => {
      state.N = parseInt(e.target.value, 10); render();
    });
    document.getElementById('fsInspectK').addEventListener('input', (e) => {
      state.inspectK = parseInt(e.target.value, 10); render();
    });
    document.querySelectorAll('#fsSpecViewSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.specView = b.dataset.view;
        document.querySelectorAll('#fsSpecViewSwitch .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        render();
      });
    });

    // Synthesis listeners
    document.getElementById('synOmega0').addEventListener('input', (e) => {
      state.syn.omega0 = parseFloat(e.target.value); renderSynthesis();
    });
    document.getElementById('synShowComponents').addEventListener('change', (e) => {
      state.syn.showComponents = e.target.checked; renderSynthesis();
    });
    document.querySelectorAll('[data-syn-preset]').forEach((b) => {
      b.addEventListener('click', () => applySynPreset(b.dataset.synPreset));
    });

    buildSynthesisSliders();
    render();
  }

  SL.FourierSeriesLab = { init, render };
})();
