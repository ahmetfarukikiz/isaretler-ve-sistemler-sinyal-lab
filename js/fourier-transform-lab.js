/* ==========================================================================
   Tab 3: Fourier Transform (FT), Inverse FT (IFT) & FS -> FT Bridge (L12+)
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, C, rad2deg, fmtNum, sincNorm, texInline, texBlock, texFrac } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  const state = {
    mode: 'forward', // 'forward' | 'inverse' | 'bridge'
    fwd: { signal: 'rect', paramA: 1.0, shift: 0.0, wc: 6.0, specView: 'mag-phase' },
    inv: { spec: 'lpf', W: 3.0, t0: 0.0, wc: 6.0 },
    bridge: { T: 4.0, T1: 1.0 }
  };

  // ---------- Analytical Forward FT Pairs ----------
  function evalForwardPair(sig, a, t0, wc) {
    // Shift property: x(t - t0) <-> X_0(w) * e^{-j w t0}
    const shiftFactor = (w) => C.fromPolar(1, -w * t0);

    const shiftExp = Math.abs(t0) > 1e-3 ? `\\,e^{-j\\omega(${texFrac(t0)})}` : '';
    const tSh = Math.abs(t0) > 1e-3 ? (t0 > 0 ? `t - ${texFrac(t0)}` : `t + ${texFrac(-t0)}`) : 't';

    if (sig === 'rect') {
      return {
        label: `Darbe Yarı-Genişliği ${texInline('T_1')}`,
        formulaTex: `x(t) = \\operatorname{rect}\\!\\left(\\frac{${tSh}}{${texFrac(2 * a)}}\\right) \\;\\longleftrightarrow\\; X(\\omega) = ${texFrac(2 * a)}\\,\\operatorname{sinc}\\!\\left(\\frac{${texFrac(a)}\\,\\omega}{\\pi}\\right)${shiftExp}`,
        xFn: (t) => (Math.abs(t - t0) <= a ? 1.0 : 0.0),
        XFn: (w) => C.scale(shiftFactor(w), 2 * a * sincNorm((w * a) / PI)),
        yMaxTime: 1.35, yMinTime: -0.25, wLim: 16
      };
    }
    if (sig === 'exp1') {
      return {
        label: `Sönüm Katsayısı ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}(${tSh})}\\,u(${tSh}) \\;\\longleftrightarrow\\; X(\\omega) = \\frac{1}{${texFrac(a)} + j\\omega}${shiftExp}`,
        xFn: (t) => (t >= t0 ? Math.exp(-a * (t - t0)) : 0.0),
        XFn: (w) => {
          const denom = a * a + w * w;
          return C.mul(C.make(a / denom, -w / denom), shiftFactor(w));
        },
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'exp2') {
      return {
        label: `Sönüm Katsayısı ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}|${tSh}|} \\;\\longleftrightarrow\\; X(\\omega) = \\frac{${texFrac(2 * a)}}{${texFrac(a * a)} + \\omega^2}${shiftExp}`,
        xFn: (t) => Math.exp(-a * Math.abs(t - t0)),
        XFn: (w) => C.scale(shiftFactor(w), (2 * a) / (a * a + w * w)),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'gauss') {
      return {
        label: `Genişlik Parametresi ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}(${tSh})^2} \\;\\longleftrightarrow\\; X(\\omega) = \\sqrt{\\frac{\\pi}{${texFrac(a)}}}\\,e^{-\\frac{\\omega^2}{${texFrac(4 * a)}}}${shiftExp}`,
        xFn: (t) => Math.exp(-a * (t - t0) * (t - t0)),
        XFn: (w) => C.scale(shiftFactor(w), Math.sqrt(PI / a) * Math.exp(-(w * w) / (4 * a))),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'tri') {
      return {
        label: `Üçgen Yarı-Genişliği ${texInline('\\tau')}`,
        formulaTex: `x(t) = \\Lambda\\!\\left(\\frac{${tSh}}{${texFrac(a)}}\\right) \\;\\longleftrightarrow\\; X(\\omega) = ${texFrac(a)}\\,\\operatorname{sinc}^2\\!\\left(\\frac{${texFrac(a)}\\,\\omega}{2\\pi}\\right)${shiftExp}`,
        xFn: (t) => Math.max(0, 1 - Math.abs(t - t0) / a),
        XFn: (w) => {
          const s = sincNorm((w * a) / TWO_PI);
          return C.scale(shiftFactor(w), a * s * s);
        },
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 16
      };
    }
    return {
      label: `Darbe Yarı-Genişliği ${texInline('T_1')}`,
      formulaTex: `x(t) = \\operatorname{rect}\\!\\left(\\frac{${tSh}}{${texFrac(2 * a)}}\\right)\\cos(${texFrac(wc)}(${tSh})) \\;\\longleftrightarrow\\; X(\\omega) = ${texFrac(a)}\\left[\\operatorname{sinc}\\!\\left(\\frac{(\\omega-${texFrac(wc)})${texFrac(a)}}{\\pi}\\right) + \\operatorname{sinc}\\!\\left(\\frac{(\\omega+${texFrac(wc)})${texFrac(a)}}{\\pi}\\right)\\right]${shiftExp}`,
      xFn: (t) => (Math.abs(t - t0) <= a ? Math.cos(wc * (t - t0)) : 0.0),
      XFn: (w) => {
        const base = a * (sincNorm(((w - wc) * a) / PI) + sincNorm(((w + wc) * a) / PI));
        return C.scale(shiftFactor(w), base);
      },
      yMaxTime: 1.35, yMinTime: -1.35, wLim: 18
    };
  }

  function renderForward() {
    const { signal, paramA, shift, wc, specView } = state.fwd;
    const pair = evalForwardPair(signal, paramA, shift, wc);

    document.getElementById('ftParamALabel').innerHTML = `${pair.label}: <strong id="ftParamAVal" class="mono">${fmtNum(paramA, 2)}</strong>`;
    document.getElementById('ftShiftVal').textContent = `${fmtNum(shift, 1)} sn`;
    document.getElementById('ftModWrap').style.display = signal === 'modrect' ? 'flex' : 'none';
    document.getElementById('ftWcVal').textContent = `${fmtNum(wc, 1)} rad/sn`;
    document.getElementById('ftForwardFormula').innerHTML = texBlock(pair.formulaTex);

    // Time plot
    const tCanvas = document.getElementById('ftTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 44, r: 16, t: 18, b: 28 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, pair.yMinTime, pair.yMaxTime, {
        xLabel: 't (sn)',
        yLabel: 'x(t)'
      });
      plotCurve(ctx, mapX, mapY, -6, 6, pair.xFn, c.blue, 2.6, 520);
    }

    // Spectrum plots
    const topCanvas = document.getElementById('ftSpecTopCanvas');
    const botCanvas = document.getElementById('ftSpecBotCanvas');
    if (topCanvas && botCanvas) {
      const c = getThemeColors();
      const pad = { l: 48, r: 16, t: 16, b: 24 };
      const wLim = pair.wLim;
      let maxMag = 0.5;
      for (let i = 0; i <= 200; i++) {
        const ww = -wLim + (i / 200) * (2 * wLim);
        maxMag = Math.max(maxMag, C.abs(pair.XFn(ww)));
      }
      maxMag *= 1.18;

      const { ctx: c1, w: w1, h: h1 } = setupCanvas(topCanvas);
      const { ctx: c2, w: w2, h: h2 } = setupCanvas(botCanvas);
      clearCanvas(c1, w1, h1, c);
      clearCanvas(c2, w2, h2, c);

      if (specView === 'mag-phase') {
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wLim, wLim, 0, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: '|X(ω)|'
        });
        plotCurve(c1, g1.mapX, g1.mapY, -wLim, wLim, (ww) => C.abs(pair.XFn(ww)), c.green, 2.4, 480);

        const g2 = drawGridAndAxes(c2, w2, h2, pad, -wLim, wLim, -195, 195, {
          yTicks: [-180, -90, 0, 90, 180],
          yFormat: (v) => v + '°',
          xLabel: 'ω (rad/sn)',
          yLabel: '∠X(ω)'
        });
        plotCurve(c2, g2.mapX, g2.mapY, -wLim, wLim, (ww) => {
          const z = pair.XFn(ww);
          return C.abs(z) < 1e-3 ? 0 : rad2deg(C.arg(z));
        }, c.purple, 1.9, 480);
      } else {
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wLim, wLim, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Re{X(ω)}'
        });
        plotCurve(c1, g1.mapX, g1.mapY, -wLim, wLim, (ww) => pair.XFn(ww).re, c.green, 2.3, 480);

        const g2 = drawGridAndAxes(c2, w2, h2, pad, -wLim, wLim, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Im{X(ω)}'
        });
        plotCurve(c2, g2.mapX, g2.mapY, -wLim, wLim, (ww) => pair.XFn(ww).im, c.pink, 2.2, 480);
      }
    }
  }

  // ---------- INVERSE FT MODE ----------
  function renderInverse() {
    const { spec, W, t0, wc } = state.inv;
    document.getElementById('iftWVal').textContent = `${fmtNum(W, 2)} rad/sn`;
    document.getElementById('iftT0Val').innerHTML = texInline(`t_0 = ${fmtNum(t0, 1)}\\ \\text{sn}`);
    document.getElementById('iftWcWrap').style.display = spec === 'bpf' ? 'flex' : 'none';
    document.getElementById('iftWcVal').textContent = `${fmtNum(wc, 1)} rad/sn`;

    let formulaTex = '';
    let specMagFn = () => 0;
    let timeFn = () => 0;
    let isImpulse = false;
    let wLim = 14;
    let yMaxTime = 1.5;
    const shExp = Math.abs(t0) > 1e-3 ? `\\,e^{-j\\omega(${texFrac(t0)})}` : '';
    const tSh = Math.abs(t0) > 1e-3 ? (t0 > 0 ? `t - ${texFrac(t0)}` : `t + ${texFrac(-t0)}`) : 't';

    if (spec === 'lpf') {
      document.getElementById('iftWLabel').innerHTML = `Kesim Frekansı ${texInline('W')}: <strong id="iftWVal" class="mono">${fmtNum(W, 2)} rad/sn</strong>`;
      formulaTex = `X(\\omega) = \\operatorname{rect}\\!\\left(\\frac{\\omega}{${texFrac(2 * W)}}\\right)${shExp} \\;\\longleftrightarrow\\; x(t) = \\frac{\\sin(${texFrac(W)}(${tSh}))}{\\pi(${tSh})}`;
      specMagFn = (w) => (Math.abs(w) <= W ? 1.0 : 0.0);
      timeFn = (t) => {
        const u = t - t0;
        return Math.abs(u) < 1e-6 ? W / PI : Math.sin(W * u) / (PI * u);
      };
      yMaxTime = Math.max(1.2, (W / PI) * 1.25);
    } else if (spec === 'bpf') {
      document.getElementById('iftWLabel').innerHTML = `Yarı Bant ${texInline('W')}: <strong id="iftWVal" class="mono">${fmtNum(W, 2)} rad/sn</strong>`;
      formulaTex = `X(\\omega) = 1\\;(|\\omega \\pm ${texFrac(wc)}| \\le ${texFrac(W)})${shExp} \\;\\longleftrightarrow\\; x(t) = \\frac{2\\cos(${texFrac(wc)}(${tSh}))\\sin(${texFrac(W)}(${tSh}))}{\\pi(${tSh})}`;
      specMagFn = (w) => (Math.abs(Math.abs(w) - wc) <= W ? 1.0 : 0.0);
      timeFn = (t) => {
        const u = t - t0;
        const base = Math.abs(u) < 1e-6 ? W / PI : Math.sin(W * u) / (PI * u);
        return 2 * Math.cos(wc * u) * base;
      };
      wLim = 18;
      yMaxTime = Math.max(1.4, (2 * W / PI) * 1.25);
    } else if (spec === 'tri') {
      document.getElementById('iftWLabel').innerHTML = `Yarı Genişlik ${texInline('W')}: <strong id="iftWVal" class="mono">${fmtNum(W, 2)} rad/sn</strong>`;
      formulaTex = `X(\\omega) = \\Lambda\\!\\left(\\frac{\\omega}{${texFrac(W)}}\\right)${shExp} \\;\\longleftrightarrow\\; x(t) = \\frac{${texFrac(W)}}{2\\pi}\\operatorname{sinc}^2\\!\\left(\\frac{${texFrac(W)}(${tSh})}{2\\pi}\\right)`;
      specMagFn = (w) => Math.max(0, 1 - Math.abs(w) / W);
      timeFn = (t) => {
        const u = t - t0;
        const s = sincNorm((W * u) / TWO_PI);
        return (W / TWO_PI) * s * s;
      };
      yMaxTime = Math.max(0.8, (W / TWO_PI) * 1.35);
    } else if (spec === 'gauss') {
      document.getElementById('iftWLabel').innerHTML = `Yayılım ${texInline('\\sigma')}: <strong id="iftWVal" class="mono">${fmtNum(W, 2)} rad/sn</strong>`;
      formulaTex = `X(\\omega) = e^{-\\frac{\\omega^2}{2(${texFrac(W)})^2}}${shExp} \\;\\longleftrightarrow\\; x(t) = \\frac{${texFrac(W)}}{\\sqrt{2\\pi}}\\,e^{-\\frac{1}{2}(${texFrac(W)})^2(${tSh})^2}`;
      specMagFn = (w) => Math.exp(-(w * w) / (2 * W * W));
      timeFn = (t) => (W / Math.sqrt(TWO_PI)) * Math.exp(-0.5 * W * W * (t - t0) * (t - t0));
      yMaxTime = Math.max(1.0, (W / Math.sqrt(TWO_PI)) * 1.25);
    } else {
      isImpulse = true;
      document.getElementById('iftWLabel').innerHTML = `Frekans ${texInline('\\omega_0')}: <strong id="iftWVal" class="mono">${fmtNum(W, 2)} rad/sn</strong>`;
      formulaTex = `X(\\omega) = \\pi\\left[\\delta(\\omega - ${texFrac(W)}) + \\delta(\\omega + ${texFrac(W)})\\right]${shExp} \\;\\longleftrightarrow\\; x(t) = \\cos\\!\\left(${texFrac(W)}(${tSh})\\right)`;
      timeFn = (t) => Math.cos(W * (t - t0));
      yMaxTime = 1.4;
    }

    document.getElementById('iftFormulaBox').innerHTML = texBlock(formulaTex);

    // Spectrum Canvas
    const sCanvas = document.getElementById('iftSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 28 };
      const yMaxSpec = isImpulse ? PI * 1.35 : 1.35;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -0.15, yMaxSpec, {
        xLabel: 'ω (rad/sn)',
        yLabel: '|X(ω)|'
      });
      if (isImpulse) {
        plotImpulses(ctx, mapX, mapY, [
          { x: -W, y: PI, color: c.amber, label: 'π' },
          { x: W, y: PI, color: c.amber, label: 'π' }
        ]);
      } else {
        plotCurve(ctx, mapX, mapY, -wLim, wLim, specMagFn, c.amber, 2.5, 480);
      }
    }

    // Time Canvas
    const tCanvas = document.getElementById('iftTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 28 };
      const yMinT = (spec === 'tri' || spec === 'gauss') ? -0.2 : -yMaxTime * 0.55;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, yMinT, yMaxTime, {
        xLabel: 't (sn)',
        yLabel: 'x(t) = F⁻¹{X(ω)}'
      });
      plotCurve(ctx, mapX, mapY, -6, 6, timeFn, c.green, 2.6, 540);
    }
  }

  // ---------- BRIDGE MODE (T -> infinity) ----------
  function renderBridge() {
    const { T, T1 } = state.bridge;
    const w0 = TWO_PI / T;
    document.getElementById('brTVal').innerHTML = texInline(`T = ${fmtNum(T, 1)}\\,T_1`);
    document.getElementById('brInfoTime').innerHTML = texInline(`\\omega_0 = \\frac{2\\pi}{T} = ${fmtNum(w0, 3)}\\ \\text{rad/sn}`);

    // Time Canvas
    const tCanvas = document.getElementById('brTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 42, r: 16, t: 18, b: 26 };
      const tLim = 16;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -tLim, tLim, -0.2, 1.35, {
        xLabel: 't (sn)',
        yLabel: 'x(t)'
      });
      plotCurve(ctx, mapX, mapY, -tLim, tLim, (t) => {
        const u = ((t + T / 2) % T + T) % T - T / 2;
        return Math.abs(u) <= T1 ? 1.0 : 0.0;
      }, c.blue, 2.2, 700);
    }

    // Spectrum Canvas: Discrete T * a_k lines vs Continuous envelope 2*T1*sinc(w*T1/pi)
    const sCanvas = document.getElementById('brSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const wLim = 12;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -0.65, 2.4, {
        xLabel: 'ω (rad/sn)',
        yLabel: 'T·aₖ  vs  X(ω)'
      });

      // Continuous Fourier Transform Envelope
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => 2 * T1 * sincNorm((ww * T1) / PI), c.amber, 2.0, 420, [6, 4]);

      // Discrete scaled Fourier Series coefficients T * a_k at k * w0
      const kMax = Math.floor(wLim / w0);
      const items = [];
      for (let k = -kMax; k <= kMax; k++) {
        const wk = k * w0;
        const val = k === 0 ? 2 * T1 : (T * Math.sin(k * TWO_PI * T1 / T)) / (PI * k);
        items.push({ x: wk, y: val, color: c.blue });
      }
      plotImpulses(ctx, mapX, mapY, items, { dotsOnly: true });
    }
  }

  function render() {
    if (state.mode === 'forward') renderForward();
    else if (state.mode === 'inverse') renderInverse();
    else renderBridge();
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('#ftModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('ftForwardView').classList.toggle('active', mode === 'forward');
    document.getElementById('ftInverseView').classList.toggle('active', mode === 'inverse');
    document.getElementById('ftBridgeView').classList.toggle('active', mode === 'bridge');
    render();
  }

  function init() {
    document.querySelectorAll('#ftModeSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => setMode(b.dataset.mode));
    });

    // Forward listeners
    document.getElementById('ftSignalSelect').addEventListener('change', (e) => { state.fwd.signal = e.target.value; render(); });
    document.getElementById('ftParamA').addEventListener('input', (e) => { state.fwd.paramA = parseFloat(e.target.value); render(); });
    document.getElementById('ftShift').addEventListener('input', (e) => { state.fwd.shift = parseFloat(e.target.value); render(); });
    document.getElementById('ftWc').addEventListener('input', (e) => { state.fwd.wc = parseFloat(e.target.value); render(); });
    document.querySelectorAll('#ftSpecViewSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.fwd.specView = b.dataset.view;
        document.querySelectorAll('#ftSpecViewSwitch .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        render();
      });
    });

    // Inverse listeners
    document.getElementById('iftSpecSelect').addEventListener('change', (e) => { state.inv.spec = e.target.value; render(); });
    document.getElementById('iftW').addEventListener('input', (e) => { state.inv.W = parseFloat(e.target.value); render(); });
    document.getElementById('iftT0').addEventListener('input', (e) => { state.inv.t0 = parseFloat(e.target.value); render(); });
    document.getElementById('iftWc').addEventListener('input', (e) => { state.inv.wc = parseFloat(e.target.value); render(); });

    // Bridge listeners
    document.getElementById('brT').addEventListener('input', (e) => { state.bridge.T = parseFloat(e.target.value); render(); });
    document.querySelectorAll('[data-br-t]').forEach((b) => {
      b.addEventListener('click', () => {
        state.bridge.T = parseFloat(b.dataset.brT);
        document.getElementById('brT').value = state.bridge.T;
        render();
      });
    });

    render();
  }

  SL.FourierTransformLab = { init, render };
})();
