/* ==========================================================================
   Tab 3: Fourier Transform (FT), Inverse FT (IFT) & FS -> FT Bridge (L12)
   Highlights Analysis vs Synthesis & Spectral Density X(ω) vs Discrete a_k.
   Strictly follows BSM307_L12.pdf notation (ω, W, ω_0, Δω, ω_max, T_1, a, t_0).
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, C, rad2deg, fmtNum, fmtFrac, sincNorm, texInline, texBlock, texFrac, texComplexFrac } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  const state = {
    mode: 'forward', // 'forward' | 'inverse' | 'bridge'
    fwd: { signal: 'rect', paramA: 1.0, shift: 0.0, scale: 1.0, wc: 6.0, testW: 1.0, specView: 'mag-phase' },
    inv: { spec: 'lpf', W: 3.0, t0: 0.0, wc: 6.0, wMax: 14.0, showStrip: true, stripW0: 1.5, stripDw: 0.6 },
    bridge: { T: 4.0, T1: 1.0, view: 'density' } // 'density' (T*a_k) | 'raw' (a_k)
  };

  // ---------- Analytical Forward FT Pairs (with Time Shift t_0 & Time Scaling β) ----------
  function evalForwardPair(sig, a, t0, wc, beta = 1.0) {
    // Base pair x_0(t) <-> X_0(w)
    // Transformed: x(t) = x_0(beta * (t - t0)) <-> (1/|beta|) * X_0(w / beta) * e^{-j w t0}
    const b = Math.max(0.25, beta);
    const shiftFactor = (w) => C.fromPolar(1, -w * t0);
    const wrapX = (baseXFn) => (w) => C.mul(C.scale(baseXFn(w / b), 1 / b), shiftFactor(w));
    const wrapT = (baseTFn) => (t) => baseTFn(b * (t - t0));

    const shiftExp = Math.abs(t0) > 1e-3 ? `\\,e^{-j\\omega(${texFrac(t0)})}` : '';
    const tSh = Math.abs(t0) > 1e-3 ? (t0 > 0 ? `t - ${texFrac(t0)}` : `t + ${texFrac(-t0)}`) : 't';
    const bPrefix = Math.abs(b - 1) > 1e-3 ? `${texFrac(b)}\\left(${tSh}\\right)` : tSh;
    const scaleNote = Math.abs(b - 1) > 1e-3 ? `\\;\\text{(Ölçekleme }\\beta=${texFrac(b)}\\text{)}` : '';
    const wScaled = Math.abs(b - 1) > 1e-3 ? `\\frac{\\omega}{${texFrac(b)}}` : '\\omega';
    const invB = Math.abs(b - 1) > 1e-3 ? `\\frac{1}{${texFrac(b)}}\\,` : '';

    if (sig === 'rect') {
      return {
        label: `Darbe Yarı-Genişliği ${texInline('T_1')}`,
        formulaTex: `x(t) = \\operatorname{rect}\\!\\left(\\frac{${bPrefix}}{${texFrac(2 * a)}}\\right) \\;\\longleftrightarrow\\; X(\\omega) = ${invB}\\frac{2}{${wScaled}}\\sin\\!\\left(${wScaled}\\cdot ${texFrac(a)}\\right)${shiftExp}${scaleNote}`,
        xFn: wrapT((u) => (Math.abs(u) <= a ? 1.0 : 0.0)),
        XFn: wrapX((w) => C.make(2 * a * sincNorm((w * a) / PI), 0)),
        yMaxTime: 1.35, yMinTime: -0.25, wLim: 16
      };
    }
    if (sig === 'exp1') {
      return {
        label: `Sönüm Katsayısı ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}(${bPrefix})}\\,u(${tSh}) \\;\\longleftrightarrow\\; X(\\omega) = \\frac{1}{${texFrac(a * b)} + j\\omega}${shiftExp}`,
        xFn: wrapT((u) => (u >= 0 ? Math.exp(-a * u) : 0.0)),
        XFn: wrapX((w) => {
          const d = a * a + w * w;
          return C.make(a / d, -w / d);
        }),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'exp2') {
      return {
        label: `Sönüm Katsayısı ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}|${bPrefix}|} \\;\\longleftrightarrow\\; X(\\omega) = \\frac{${texFrac(2 * a * b)}}{(${texFrac(a * b)})^2 + \\omega^2}${shiftExp}`,
        xFn: wrapT((u) => Math.exp(-a * Math.abs(u))),
        XFn: wrapX((w) => C.make((2 * a) / (a * a + w * w), 0)),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'teexp') {
      return {
        label: `Sönüm Katsayısı ${texInline('a')}`,
        formulaTex: `x(t) = (${bPrefix})\\,e^{-${texFrac(a)}(${bPrefix})}\\,u(${tSh}) \\;\\longleftrightarrow\\; X(\\omega) = ${invB}\\frac{1}{(${texFrac(a)} + j${wScaled})^2}${shiftExp}`,
        xFn: wrapT((u) => (u >= 0 ? u * Math.exp(-a * u) : 0.0)),
        XFn: wrapX((w) => {
          // 1 / (a + jw)^2 = (a - jw)^2 / (a^2 + w^2)^2
          const d2 = (a * a + w * w) ** 2;
          return C.make((a * a - w * w) / d2, (-2 * a * w) / d2);
        }),
        yMaxTime: Math.max(0.8, (1 / (a * Math.E)) * 1.35), yMinTime: -0.15, wLim: 14
      };
    }
    if (sig === 'lorentz') {
      return {
        label: `Parametre ${texInline('a')}`,
        formulaTex: `x(t) = \\frac{1}{${texFrac(a * a)} + (${bPrefix})^2} \\;\\longleftrightarrow\\; X(\\omega) = ${invB}\\frac{\\pi}{${texFrac(a)}}\\,e^{-${texFrac(a)}|${wScaled}|}${shiftExp}`,
        xFn: wrapT((u) => 1 / (a * a + u * u)),
        XFn: wrapX((w) => C.make((PI / a) * Math.exp(-a * Math.abs(w)), 0)),
        yMaxTime: Math.max(1.2, (1 / (a * a)) * 1.2), yMinTime: -0.15, wLim: 12
      };
    }
    if (sig === 'gauss') {
      return {
        label: `Genişlik Parametresi ${texInline('a')}`,
        formulaTex: `x(t) = e^{-${texFrac(a)}(${bPrefix})^2} \\;\\longleftrightarrow\\; X(\\omega) = ${invB}\\sqrt{\\frac{\\pi}{${texFrac(a)}}}\\,e^{-\\frac{(${wScaled})^2}{${texFrac(4 * a)}}}${shiftExp}`,
        xFn: wrapT((u) => Math.exp(-a * u * u)),
        XFn: wrapX((w) => C.make(Math.sqrt(PI / a) * Math.exp(-(w * w) / (4 * a)), 0)),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 14
      };
    }
    if (sig === 'tri') {
      return {
        label: `Üçgen Yarı-Genişliği ${texInline('\\tau')}`,
        formulaTex: `x(t) = \\Lambda\\!\\left(\\frac{${bPrefix}}{${texFrac(a)}}\\right) \\;\\longleftrightarrow\\; X(\\omega) = ${invB}${texFrac(a)}\\,\\operatorname{sinc}^2\\!\\left(\\frac{${texFrac(a)}\\,${wScaled}}{2\\pi}\\right)${shiftExp}`,
        xFn: wrapT((u) => Math.max(0, 1 - Math.abs(u) / a)),
        XFn: wrapX((w) => {
          const s = sincNorm((w * a) / TWO_PI);
          return C.make(a * s * s, 0);
        }),
        yMaxTime: 1.3, yMinTime: -0.2, wLim: 16
      };
    }
    return {
      label: `Darbe Yarı-Genişliği ${texInline('T_1')}`,
      formulaTex: `x(t) = \\operatorname{rect}\\!\\left(\\frac{${bPrefix}}{${texFrac(2 * a)}}\\right)\\cos(${texFrac(wc)}(${bPrefix})) \\;\\longleftrightarrow\\; X(\\omega) = ${invB}${texFrac(a)}\\left[\\operatorname{sinc}\\!\\left(\\frac{(${wScaled}-${texFrac(wc)})${texFrac(a)}}{\\pi}\\right) + \\operatorname{sinc}\\!\\left(\\frac{(${wScaled}+${texFrac(wc)})${texFrac(a)}}{\\pi}\\right)\\right]${shiftExp}`,
      xFn: wrapT((u) => (Math.abs(u) <= a ? Math.cos(wc * u) : 0.0)),
      XFn: wrapX((w) => C.make(a * (sincNorm(((w - wc) * a) / PI) + sincNorm(((w + wc) * a) / PI)), 0)),
      yMaxTime: 1.35, yMinTime: -1.35, wLim: 18
    };
  }

  // Numerical partial inverse Fourier synthesis over [-wMax, wMax]
  function evalPartialInverseFT(specFn, wMax, t, samples = 240) {
    const dw = (2 * wMax) / samples;
    let sum = 0;
    for (let i = 0; i < samples; i++) {
      const w = -wMax + (i + 0.5) * dw;
      const Xw = specFn(w);
      sum += (Xw.re * Math.cos(w * t) - Xw.im * Math.sin(w * t)) * dw;
    }
    return sum / TWO_PI;
  }

  // ---------- FORWARD FT MODE ----------
  function renderForward() {
    const { signal, paramA, shift, scale, wc, testW, specView } = state.fwd;
    const pair = evalForwardPair(signal, paramA, shift, wc, scale);

    document.getElementById('ftParamALabel').innerHTML = `${pair.label}: <strong id="ftParamAVal" class="mono">${fmtNum(paramA, 2)}</strong>`;
    document.getElementById('ftShiftVal').textContent = `${fmtNum(shift, 1)} sn`;
    document.getElementById('ftScaleVal').textContent = fmtFrac(scale, 8, 2);
    document.getElementById('ftModWrap').style.display = signal === 'modrect' ? 'flex' : 'none';
    document.getElementById('ftWcVal').textContent = `${fmtNum(wc, 1)} rad/sn`;
    document.getElementById('ftTestWVal').textContent = `${fmtNum(testW, 2)} rad/sn`;
    document.getElementById('ftForwardFormula').innerHTML = texBlock(pair.formulaTex);

    const Xtest = pair.XFn(testW);
    document.getElementById('ftTestXReadout').innerHTML = texInline(
      `X(${fmtNum(testW, 2)}) = ${texComplexFrac(Xtest)} \\quad (|X| = ${fmtNum(C.abs(Xtest), 3)})`
    );

    // 1. Time plot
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

    // 2. Spectrum plots with live ω_test cursor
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

      const drawTestMarker = (ctx, mapX, mapY, yVal, col) => {
        if (Math.abs(testW) > wLim) return;
        const px = mapX(testW);
        const py = mapY(yVal);
        ctx.save();
        ctx.strokeStyle = c.amber;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(px, pad.t);
        ctx.lineTo(px, ctx.canvas.height / (window.devicePixelRatio || 1) - pad.b);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = col || c.amber;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      };

      if (specView === 'mag-phase') {
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wLim, wLim, 0, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: '|X(ω)|'
        });
        plotCurve(c1, g1.mapX, g1.mapY, -wLim, wLim, (ww) => C.abs(pair.XFn(ww)), c.green, 2.4, 480);
        drawTestMarker(c1, g1.mapX, g1.mapY, C.abs(Xtest), c.amber);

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
        const angT = C.abs(Xtest) < 1e-3 ? 0 : rad2deg(C.arg(Xtest));
        drawTestMarker(c2, g2.mapX, g2.mapY, angT, c.amber);
      } else {
        const g1 = drawGridAndAxes(c1, w1, h1, pad, -wLim, wLim, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Re{X(ω)}'
        });
        plotCurve(c1, g1.mapX, g1.mapY, -wLim, wLim, (ww) => pair.XFn(ww).re, c.green, 2.3, 480);
        drawTestMarker(c1, g1.mapX, g1.mapY, Xtest.re, c.green);

        const g2 = drawGridAndAxes(c2, w2, h2, pad, -wLim, wLim, -maxMag, maxMag, {
          xLabel: 'ω (rad/sn)',
          yLabel: 'Im{X(ω)}'
        });
        plotCurve(c2, g2.mapX, g2.mapY, -wLim, wLim, (ww) => pair.XFn(ww).im, c.pink, 2.2, 480);
        drawTestMarker(c2, g2.mapX, g2.mapY, Xtest.im, c.pink);
      }
    }

    // 3. Integrand area visualizer: Re{x(t)e^{-j w_test t}} and Im{x(t)e^{-j w_test t}}
    const intCanvas = document.getElementById('ftIntegrandCanvas');
    if (intCanvas) {
      const { ctx, w, h } = setupCanvas(intCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const yLimInt = Math.max(1.25, Math.max(Math.abs(pair.yMaxTime), Math.abs(pair.yMinTime)));
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, -yLimInt, yLimInt, {
        xLabel: 't (sn)',
        yLabel: 'İntegrand'
      });

      const reFn = (t) => pair.xFn(t) * Math.cos(testW * t);
      const imFn = (t) => -pair.xFn(t) * Math.sin(testW * t);

      // Shaded net area under Re integrand
      const y0 = mapY(0);
      ctx.save();
      ctx.fillStyle = c.green + '28';
      ctx.beginPath();
      ctx.moveTo(mapX(-6), y0);
      for (let i = 0; i <= 320; i++) {
        const t = -6 + (i / 320) * 12;
        ctx.lineTo(mapX(t), mapY(reFn(t)));
      }
      ctx.lineTo(mapX(6), y0);
      ctx.closePath();
      ctx.fill();

      // Shaded net area under Im integrand
      ctx.fillStyle = c.pink + '22';
      ctx.beginPath();
      ctx.moveTo(mapX(-6), y0);
      for (let i = 0; i <= 320; i++) {
        const t = -6 + (i / 320) * 12;
        ctx.lineTo(mapX(t), mapY(imFn(t)));
      }
      ctx.lineTo(mapX(6), y0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      plotCurve(ctx, mapX, mapY, -6, 6, reFn, c.green, 2.2, 420);
      plotCurve(ctx, mapX, mapY, -6, 6, imFn, c.pink, 1.9, 420, [5, 3]);
    }
  }

  // ---------- INVERSE FT MODE (SENTEZ: ω_max & Δω Strip) ----------
  function renderInverse() {
    const { spec, W, t0, wc, wMax, showStrip, stripW0, stripDw } = state.inv;
    document.getElementById('iftWVal').textContent = `${fmtNum(W, 2)} rad/sn`;
    document.getElementById('iftT0Val').innerHTML = texInline(`t_0 = ${fmtNum(t0, 1)}\\ \\text{sn}`);
    document.getElementById('iftWcWrap').style.display = spec === 'bpf' ? 'flex' : 'none';
    document.getElementById('iftWcVal').textContent = `${fmtNum(wc, 1)} rad/sn`;
    document.getElementById('iftWMaxVal').textContent = `${fmtNum(wMax, 2)} rad/sn`;
    document.getElementById('iftStripW0Val').textContent = fmtNum(stripW0, 2);
    document.getElementById('iftStripDwVal').textContent = fmtNum(stripDw, 1);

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

    const wMaxWrap = document.getElementById('iftWMaxWrap');
    const stripBar = document.getElementById('iftStripBar');
    if (wMaxWrap) wMaxWrap.style.display = isImpulse ? 'none' : 'flex';
    if (stripBar) stripBar.style.display = isImpulse ? 'none' : 'flex';

    document.getElementById('iftFormulaBox').innerHTML = texBlock(formulaTex);

    const specComplexFn = (w) => C.scale(C.fromPolar(1, -w * t0), specMagFn(w));
    const stripDensity = specMagFn(stripW0);
    const stripArea = stripDensity * stripDw;
    const stripAmp = stripArea / PI; // ±ω_0 pair combined real cosine amplitude: (2 / 2π) * X(ω_0) * Δω
    document.getElementById('iftStripReadout').innerHTML = showStrip && !isImpulse
      ? texInline(`X(${fmtNum(stripW0, 1)})\\Delta\\omega = ${fmtNum(stripArea, 3)} \\implies |\\Delta x| = ${fmtNum(stripAmp, 3)}`)
      : '';
    document.getElementById('iftSynthBadge').innerHTML = isImpulse
      ? texInline('x(t) = \\cos(\\omega_0(t - t_0))')
      : texInline(`\\int_{-${fmtNum(wMax, 1)}}^{${fmtNum(wMax, 1)}} \\frac{1}{2\\pi}X(\\omega)e^{j\\omega t}\\,d\\omega`);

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
        // Shade partial synthesis region [-wMax, wMax]
        ctx.save();
        ctx.fillStyle = c.green + '18';
        const xL = mapX(Math.max(-wLim, -wMax));
        const xR = mapX(Math.min(wLim, wMax));
        ctx.fillRect(xL, mapY(yMaxSpec), xR - xL, mapY(0) - mapY(yMaxSpec));
        ctx.restore();

        // Shade Δω frequency strip at ±stripW0
        if (showStrip) {
          ctx.save();
          ctx.fillStyle = c.amber + '55';
          for (const center of [-stripW0, stripW0]) {
            const a = center - stripDw / 2;
            const b = center + stripDw / 2;
            const x1 = mapX(a), x2 = mapX(b);
            const hVal = specMagFn(center);
            ctx.fillRect(x1, mapY(hVal), Math.max(2, x2 - x1), mapY(0) - mapY(hVal));
          }
          ctx.restore();
        }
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
      const yMinT = (spec === 'tri' || spec === 'gauss') ? -0.35 : -yMaxTime * 0.55;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -6, 6, yMinT, yMaxTime, {
        xLabel: 't (sn)',
        yLabel: 'x(t) = F⁻¹{X(ω)}'
      });

      if (isImpulse) {
        plotCurve(ctx, mapX, mapY, -6, 6, timeFn, c.green, 2.6, 520);
      } else {
        // Exact dashed x(t)
        plotCurve(ctx, mapX, mapY, -6, 6, timeFn, c.blue, 1.6, 440, [5, 4]);
        // Selected Δω strip tiny cosine contribution
        if (showStrip && stripAmp > 1e-4) {
          plotCurve(ctx, mapX, mapY, -6, 6, (t) => stripAmp * Math.cos(stripW0 * (t - t0)), c.amber, 1.8, 360);
        }
        // Partial synthesis x_{wMax}(t)
        plotCurve(ctx, mapX, mapY, -6, 6, (t) => evalPartialInverseFT(specComplexFn, wMax, t, 200), c.green, 2.5, 220);
      }
    }
  }

  // ---------- BRIDGE MODE (T -> infinity: Raw a_k vs Density T*a_k) ----------
  function renderBridge() {
    const { T, T1, view } = state.bridge;
    const w0 = TWO_PI / T;
    const a0 = (2 * T1) / T;
    const density0 = 2 * T1;
    const isRaw = view === 'raw';

    document.getElementById('brTVal').innerHTML = texInline(`T = ${fmtNum(T, 1)}\\,T_1`);
    document.getElementById('brInfoTime').innerHTML = texInline(`\\Delta\\omega = \\omega_0 = \\frac{2\\pi}{T} = ${fmtNum(w0, 3)}\\ \\text{rad/sn}`);
    document.getElementById('brSpecTitle').innerHTML = isRaw
      ? `Ham Katsayılar ${texInline('a_k')} (Genlik: ${texInline('T\\to\\infty')} iken sıfıra çöker!)`
      : `Yoğunluk ${texInline('T\\cdot a_k = \\frac{2\\pi a_k}{\\Delta\\omega}')} ve Sürekli Zarf ${texInline('X(\\omega)')}`;
    document.getElementById('brSpecHint').textContent = isRaw
      ? 'Her tekil çizgi T büyüdükçe 1/T oranında küçülür → 0'
      : 'Kesikli çizgi: Sürekli Fourier Dönüşümü X(ω) zarfı (sabit!)';

    const metEl = document.getElementById('brDensityMetrics');
    if (metEl) {
      metEl.innerHTML = `
        <div class="metric-chip"><span>Çizgi Aralığı ${texInline('\\Delta\\omega = \\omega_0')}</span><strong>${fmtNum(w0, 3)} rad/sn</strong></div>
        <div class="metric-chip"><span>Ham Genlik ${texInline('a_0 = 2T_1/T')}</span><strong style="color:var(--red)">${fmtNum(a0, 4)} (→ 0)</strong></div>
        <div class="metric-chip"><span>Spektral Yoğunluk ${texInline('T\\cdot a_0 = X(0)')}</span><strong style="color:var(--green)">${fmtNum(density0, 2)} (Sabit!)</strong></div>
      `;
    }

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

    // Spectrum Canvas: T*a_k (Density) vs Raw a_k (Amplitude collapsing to 0)
    const sCanvas = document.getElementById('brSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const wLim = 12;
      const yMin = isRaw ? -0.25 : -0.65;
      const yMax = isRaw ? 1.0 : 2.4;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, yMin, yMax, {
        xLabel: 'ω (rad/sn)',
        yLabel: isRaw ? 'Ham aₖ (Genlik)' : 'T·aₖ  vs  X(ω)'
      });

      if (!isRaw) {
        plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => 2 * T1 * sincNorm((ww * T1) / PI), c.amber, 2.0, 420, [6, 4]);
      }

      const kMax = Math.floor(wLim / w0);
      const items = [];
      for (let k = -kMax; k <= kMax; k++) {
        const wk = k * w0;
        const ak = k === 0 ? (2 * T1) / T : Math.sin((k * TWO_PI * T1) / T) / (PI * k);
        items.push({ x: wk, y: isRaw ? ak : T * ak, color: isRaw ? c.red : c.blue });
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
    document.getElementById('ftScale').addEventListener('input', (e) => { state.fwd.scale = parseFloat(e.target.value); render(); });
    document.getElementById('ftWc').addEventListener('input', (e) => { state.fwd.wc = parseFloat(e.target.value); render(); });
    document.getElementById('ftTestW').addEventListener('input', (e) => { state.fwd.testW = parseFloat(e.target.value); render(); });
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
    document.getElementById('iftWMax').addEventListener('input', (e) => { state.inv.wMax = parseFloat(e.target.value); render(); });
    document.getElementById('iftShowStrip').addEventListener('change', (e) => { state.inv.showStrip = e.target.checked; render(); });
    document.getElementById('iftStripW0').addEventListener('input', (e) => { state.inv.stripW0 = parseFloat(e.target.value); render(); });
    document.getElementById('iftStripDw').addEventListener('input', (e) => { state.inv.stripDw = parseFloat(e.target.value); render(); });

    // Bridge listeners
    document.getElementById('brT').addEventListener('input', (e) => { state.bridge.T = parseFloat(e.target.value); render(); });
    document.querySelectorAll('[data-br-t]').forEach((b) => {
      b.addEventListener('click', () => {
        state.bridge.T = parseFloat(b.dataset.brT);
        document.getElementById('brT').value = state.bridge.T;
        render();
      });
    });
    document.querySelectorAll('#brViewSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.bridge.view = b.dataset.brView;
        document.querySelectorAll('#brViewSwitch .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        render();
      });
    });

    render();
  }

  SL.FourierTransformLab = { init, render, evalForwardPair, evalPartialInverseFT };
})();
