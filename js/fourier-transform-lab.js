/* ==========================================================================
   Tab 3: Fourier Transform (FT), Inverse FT (IFT) & FS -> FT Bridge (L12)
   Highlights Analysis vs Synthesis & Spectral Density X(ω) vs Discrete a_k.
   Strictly follows BSM307_L12.pdf notation (ω, W, ω_0, Δω, ω_max, T_1, a, t_0).
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, C, rad2deg, fmtNum, fmtFrac, fmtPiFrac, fmtSpectrumPiLabel, sincNorm, texInline, texBlock, texFrac, texPiFrac, texComplexFrac } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  const state = {
    mode: 'forward', // 'forward' | 'inverse' | 'bridge' | 'convmul'
    fwd: { signal: 'rect', paramA: 1.0, shift: 0.0, scale: 1.0, wc: 6.0, testW: 1.0, specView: 'mag-phase' },
    inv: { spec: 'lpf', W: 3.0, t0: 0.0, wc: 6.0, wMax: 14.0, showStrip: true, stripW0: 1.5, stripDw: 0.6 },
    bridge: { T: 4.0, T1: 1.0, view: 'density' }, // 'density' (T*a_k) | 'raw' (a_k)
    cm: {
      dir: 'time-conv', // 'time-conv' | 'time-mult'
      sig1: 'rect', p1: 1.0,
      sig2: 'rect', p2: 1.0, shift2: 0.0,
      slide: 0.0,
      playing: false,
      speed: 1.0,
      lastTs: null,
      preset: 'rect-rect'
    }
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

  // ---------- MODE 4: L12 CONVOLUTION <-> MULTIPLICATION DUALITY LAB ----------
  function texOmegaSmart(w) {
    const r = w / PI;
    for (const q of [1, 2, 3, 4, 6, 12]) {
      const p = Math.round(r * q);
      if (p !== 0 && Math.abs(r - p / q) < 1e-3) return texPiFrac(p / q);
    }
    return texFrac(w, 12, 2);
  }

  function makeConvSignal(type, p, shift = 0) {
    const a = Math.max(0.25, p);
    const sh = shift || 0;
    const shFactor = (w) => C.fromPolar(1, -w * sh);
    const tShTex = Math.abs(sh) > 1e-3 ? (sh > 0 ? `t - ${texFrac(sh)}` : `t + ${texFrac(-sh)}`) : 't';
    const shExpTex = Math.abs(sh) > 1e-3 ? `\\,e^{-j\\omega(${texFrac(sh)})}` : '';

    if (type === 'rect') {
      return {
        type, kind: 'continuous', param: a, shift: sh, paramLabel: 'Yarı Genişlik',
        texTime: `\\operatorname{rect}\\!\\left(\\frac{${tShTex}}{${texFrac(2 * a)}}\\right)`,
        texFreq: `\\frac{2\\sin(${texFrac(a)}\\omega)}{\\omega}${shExpTex}`,
        xFn: (t) => (Math.abs(t - sh) <= a ? 1.0 : 0.0),
        XFn: (w) => C.mul(C.make(2 * a * sincNorm((w * a) / PI), 0), shFactor(w))
      };
    }
    if (type === 'exp1') {
      return {
        type, kind: 'continuous', param: a, shift: sh, paramLabel: 'Sönüm',
        texTime: `e^{-${texFrac(a)}(${tShTex})}\\,u(${tShTex})`,
        texFreq: `\\frac{1}{${texFrac(a)} + j\\omega}${shExpTex}`,
        xFn: (t) => (t - sh >= 0 ? Math.exp(-a * (t - sh)) : 0.0),
        XFn: (w) => {
          const d = a * a + w * w;
          return C.mul(C.make(a / d, -w / d), shFactor(w));
        }
      };
    }
    if (type === 'exp2') {
      return {
        type, kind: 'continuous', param: a, shift: sh, paramLabel: 'Sönüm',
        texTime: `e^{-${texFrac(a)}|${tShTex}|}`,
        texFreq: `\\frac{${texFrac(2 * a)}}{${texFrac(a * a)} + \\omega^2}${shExpTex}`,
        xFn: (t) => Math.exp(-a * Math.abs(t - sh)),
        XFn: (w) => C.mul(C.make((2 * a) / (a * a + w * w), 0), shFactor(w))
      };
    }
    if (type === 'tri') {
      return {
        type, kind: 'continuous', param: a, shift: sh, paramLabel: 'Yarı Genişlik',
        texTime: `\\Lambda\\!\\left(\\frac{${tShTex}}{${texFrac(a)}}\\right)`,
        texFreq: `${texFrac(a)}\\,\\operatorname{sinc}^2\\!\\left(\\frac{${texFrac(a)}\\omega}{2\\pi}\\right)${shExpTex}`,
        xFn: (t) => Math.max(0, 1 - Math.abs(t - sh) / a),
        XFn: (w) => {
          const s = sincNorm((w * a) / TWO_PI);
          return C.mul(C.make(a * s * s, 0), shFactor(w));
        }
      };
    }
    if (type === 'gauss') {
      return {
        type, kind: 'continuous', param: a, shift: sh, paramLabel: 'Genişlik',
        texTime: `e^{-${texFrac(a)}(${tShTex})^2}`,
        texFreq: `\\sqrt{\\frac{\\pi}{${texFrac(a)}}}\\,e^{-\\frac{\\omega^2}{${texFrac(4 * a)}}}${shExpTex}`,
        xFn: (t) => Math.exp(-a * (t - sh) * (t - sh)),
        XFn: (w) => C.mul(C.make(Math.sqrt(PI / a) * Math.exp(-(w * w) / (4 * a)), 0), shFactor(w))
      };
    }
    if (type === 'delta') {
      return {
        type, kind: 'time-impulse', param: a, shift: sh, paramLabel: 'Sabit',
        texTime: `\\delta(${tShTex})`,
        texFreq: Math.abs(sh) > 1e-3 ? `e^{-j\\omega(${texFrac(sh)})}` : '1',
        xFn: () => 0,
        XFn: (w) => shFactor(w)
      };
    }
    const wTex = texOmegaSmart(a);
    if (type === 'cos') {
      const pPos = C.fromPolar(PI, -a * sh);
      const pNeg = C.conj(pPos);
      return {
        type, kind: 'freq-impulse', param: a, shift: sh, paramLabel: 'Frekans ω',
        texTime: `\\cos(${wTex}(${tShTex}))`,
        texFreq: `\\pi\\big[\\delta(\\omega-${wTex}) + \\delta(\\omega+${wTex})\\big]${shExpTex}`,
        xFn: (t) => Math.cos(a * (t - sh)),
        XFn: () => C.make(0, 0),
        freqImpulses: [
          { w: -a, re: pNeg.re, im: pNeg.im },
          { w: a, re: pPos.re, im: pPos.im }
        ]
      };
    }
    // sin
    const sPos = C.mul(C.make(0, -PI), C.fromPolar(1, -a * sh)); // (pi/j) e^{-j a sh}
    const sNeg = C.conj(sPos);
    return {
      type: 'sin', kind: 'freq-impulse', param: a, shift: sh, paramLabel: 'Frekans ω',
      texTime: `\\sin(${wTex}(${tShTex}))`,
      texFreq: `\\frac{\\pi}{j}\\big[\\delta(\\omega-${wTex}) - \\delta(\\omega+${wTex})\\big]${shExpTex}`,
      xFn: (t) => Math.sin(a * (t - sh)),
      XFn: () => C.make(0, 0),
      freqImpulses: [
        { w: -a, re: sNeg.re, im: sNeg.im },
        { w: a, re: sPos.re, im: sPos.im }
      ]
    };
  }

  function convolveFreqImpulses(imps1, imps2) {
    const bins = [];
    for (const a of imps1) {
      for (const b of imps2) {
        const w = a.w + b.w;
        const prod = C.scale(C.mul(a, b), 1 / TWO_PI);
        const found = bins.find((k) => Math.abs(k.w - w) < 1e-4);
        if (found) {
          found.re += prod.re;
          found.im += prod.im;
        } else {
          bins.push({ w, re: prod.re, im: prod.im });
        }
      }
    }
    return bins.filter((b) => Math.hypot(b.re, b.im) > 1e-4).sort((a, b) => a.w - b.w);
  }

  function evalTimeConvPoint(s1, s2, t) {
    if (s2.kind === 'time-impulse') return s1.xFn(t - s2.shift);
    if (s1.kind === 'time-impulse') return s2.xFn(t - s1.shift);
    if (s1.kind === 'freq-impulse' && s2.kind === 'continuous') {
      let sum = 0;
      for (const imp of s1.freqImpulses) {
        const c = C.scale(imp, 1 / TWO_PI);
        const H = s2.XFn(imp.w);
        const term = C.mul(C.mul(c, H), C.fromPolar(1, imp.w * t));
        sum += term.re;
      }
      return sum;
    }
    if (s2.kind === 'freq-impulse' && s1.kind === 'continuous') {
      return evalTimeConvPoint(s2, s1, t);
    }
    if (s1.kind === 'freq-impulse' && s2.kind === 'freq-impulse') {
      // Truncated window illustration over [-4, 4]
      const L = 4, N = 240, dt = (2 * L) / N;
      let acc = 0;
      for (let i = 0; i < N; i++) {
        const tau = -L + (i + 0.5) * dt;
        acc += s1.xFn(tau) * s2.xFn(t - tau) * dt;
      }
      return acc;
    }
    if (s1.type === 'rect' && s2.type === 'rect') {
      // Exact overlap of [s1.shift - s1.param, s1.shift + s1.param] and [t - s2.shift - s2.param, t - s2.shift + s2.param]
      const lo = Math.max(s1.shift - s1.param, t - s2.shift - s2.param);
      const hi = Math.min(s1.shift + s1.param, t - s2.shift + s2.param);
      return Math.max(0, hi - lo);
    }
    const L = 8, N = 640, dt = (2 * L) / N;
    let acc = 0;
    for (let i = 0; i < N; i++) {
      const tau = -L + (i + 0.5) * dt;
      acc += s1.xFn(tau) * s2.xFn(t - tau) * dt;
    }
    return acc;
  }

  function evalFreqConvPoint(s1, s2, w) {
    if (s1.kind === 'freq-impulse' && s2.kind !== 'freq-impulse') {
      let re = 0, im = 0;
      for (const imp of s1.freqImpulses) {
        const X2 = s2.XFn(w - imp.w);
        const p = C.scale(C.mul(imp, X2), 1 / TWO_PI);
        re += p.re; im += p.im;
      }
      return C.make(re, im);
    }
    if (s2.kind === 'freq-impulse' && s1.kind !== 'freq-impulse') {
      return evalFreqConvPoint(s2, s1, w);
    }
    if (s1.kind === 'freq-impulse' && s2.kind === 'freq-impulse') {
      return C.make(0, 0);
    }
    const W = 18, N = 240, dl = (2 * W) / N;
    let re = 0, im = 0;
    for (let i = 0; i < N; i++) {
      const lam = -W + (i + 0.5) * dl;
      const p = C.mul(s1.XFn(lam), s2.XFn(w - lam));
      re += p.re * dl;
      im += p.im * dl;
    }
    return C.make(re / TWO_PI, im / TWO_PI);
  }

  const cmCache = { key: '', xs: [], ys: [], yMin: -1, yMax: 1, freqImps: null };

  function ensureCmCache(s1, s2, dir) {
    const key = `${dir}|${s1.type}|${s1.param.toFixed(4)}|${s2.type}|${s2.param.toFixed(4)}|${s2.shift.toFixed(4)}`;
    if (cmCache.key === key) return cmCache;
    cmCache.key = key;
    cmCache.xs = [];
    cmCache.ys = [];
    cmCache.freqImps = null;

    if (dir === 'time-conv') {
      const N = 160, tMin = -5, tMax = 5;
      let mn = 0, mx = 0.5;
      for (let i = 0; i <= N; i++) {
        const t = tMin + (i / N) * (tMax - tMin);
        const y = evalTimeConvPoint(s1, s2, t);
        cmCache.xs.push(t);
        cmCache.ys.push(y);
        if (y < mn) mn = y;
        if (y > mx) mx = y;
      }
      cmCache.yMin = mn < -0.05 ? mn * 1.25 : -mx * 0.15;
      cmCache.yMax = Math.max(0.8, mx * 1.22);
    } else {
      if (s1.kind === 'freq-impulse' && s2.kind === 'freq-impulse') {
        cmCache.freqImps = convolveFreqImpulses(s1.freqImpulses, s2.freqImpulses);
        let mx = PI;
        for (const imp of cmCache.freqImps) mx = Math.max(mx, Math.hypot(imp.re, imp.im));
        cmCache.yMin = -mx * 1.3;
        cmCache.yMax = mx * 1.3;
      } else {
        const N = 160, wMin = -10, wMax = 10;
        let mx = 0.5;
        for (let i = 0; i <= N; i++) {
          const w = wMin + (i / N) * (wMax - wMin);
          const Y = evalFreqConvPoint(s1, s2, w);
          const mag = C.abs(Y);
          cmCache.xs.push(w);
          cmCache.ys.push(mag);
          if (mag > mx) mx = mag;
        }
        cmCache.yMin = -mx * 0.12;
        cmCache.yMax = Math.max(0.8, mx * 1.22);
      }
    }
    return cmCache;
  }

  function applyCmPreset(presetKey) {
    const cm = state.cm;
    cm.preset = presetKey;
    cm.playing = false;
    const playBtn = document.getElementById('cmPlayBtn');
    if (playBtn) playBtn.textContent = '▶ Oynat';

    if (presetKey === 'rect-rect') {
      cm.dir = 'time-conv'; cm.sig1 = 'rect'; cm.p1 = 1.0; cm.sig2 = 'rect'; cm.p2 = 1.0; cm.shift2 = 0; cm.slide = 0.0;
    } else if (presetKey === 'l12-ex16') {
      cm.dir = 'time-conv'; cm.sig1 = 'exp2'; cm.p1 = 1.0; cm.sig2 = 'delta'; cm.p2 = 1.0; cm.shift2 = 1.5; cm.slide = 1.5;
    } else if (presetKey === 'l12-ex17') {
      cm.dir = 'time-conv'; cm.sig1 = 'exp1'; cm.p1 = 1.0; cm.sig2 = 'exp1'; cm.p2 = 2.0; cm.shift2 = 0; cm.slide = 0.7;
    } else if (presetKey === 'mod-rect') {
      cm.dir = 'time-mult'; cm.sig1 = 'rect'; cm.p1 = 1.5; cm.sig2 = 'cos'; cm.p2 = 4.0; cm.shift2 = 0; cm.slide = 4.0;
    } else if (presetKey === 'l12-ex18') {
      cm.dir = 'time-mult'; cm.sig1 = 'cos'; cm.p1 = PI / 4; cm.sig2 = 'sin'; cm.p2 = (2 * PI) / 3; cm.shift2 = 0; cm.slide = (11 * PI) / 12;
    } else if (presetKey === 'l12-ex19') {
      cm.dir = 'time-mult'; cm.sig1 = 'cos'; cm.p1 = PI / 4; cm.sig2 = 'sin'; cm.p2 = PI / 4; cm.shift2 = 0; cm.slide = PI / 2;
    }
    syncCmControlsUI();
    renderConvMul();
  }

  function syncCmControlsUI() {
    const cm = state.cm;
    document.querySelectorAll('#cmDirSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.cmDir === cm.dir));
    document.querySelectorAll('[data-cm-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.cmPreset === cm.preset));
    const el1 = document.getElementById('cmSig1'); if (el1) el1.value = cm.sig1;
    const el2 = document.getElementById('cmSig2'); if (el2) el2.value = cm.sig2;
    const p1 = document.getElementById('cmParam1'); if (p1) p1.value = cm.p1;
    const p2 = document.getElementById('cmParam2'); if (p2) p2.value = cm.p2;
    const sh = document.getElementById('cmShift2'); if (sh) sh.value = cm.shift2;
    const sl = document.getElementById('cmSlide');
    if (sl) {
      const s1 = makeConvSignal(cm.sig1, cm.p1, 0);
      const s2 = makeConvSignal(cm.sig2, cm.p2, cm.shift2);
      const ax = getCmFreqAxis(s1, s2);
      const lim = cm.dir === 'time-conv' ? 5 : ax.wLim;
      sl.min = (-lim).toFixed(4);
      sl.max = lim.toFixed(4);
      sl.step = cm.dir === 'time-conv' ? 0.01 : (lim <= 6.5 ? 0.01 : 0.02);
      cm.slide = Math.max(-lim, Math.min(lim, cm.slide));
      sl.value = cm.slide;
    }
  }

  function sampleCmCache(cache, x) {
    const xs = cache.xs, ys = cache.ys;
    if (!xs.length) return 0;
    if (x <= xs[0]) return ys[0];
    const last = xs.length - 1;
    if (x >= xs[last]) return ys[last];
    const frac = ((x - xs[0]) / (xs[last] - xs[0])) * last;
    const i = Math.floor(frac);
    const t = frac - i;
    return ys[i] * (1 - t) + ys[Math.min(last, i + 1)] * t;
  }

  function fmtSignedFixed(v, d = 2) {
    const clean = Math.abs(v) < 1e-9 ? 0 : v;
    const sign = clean < 0 ? '−' : '+';
    return sign + Math.abs(clean).toFixed(d);
  }

  function wrapDeg180(deg) {
    let a = ((deg + 180) % 360 + 360) % 360 - 180;
    if (a <= -179.95) a = 180;
    return a;
  }

  function signedImpulseY(im) {
    if (Math.abs(im.im) < 1e-3) return im.re;
    if (Math.abs(im.re) < 1e-3) return -im.im; // +pi/j (im=-pi) -> +pi UP; -pi/j (im=+pi) -> -pi DOWN
    return Math.hypot(im.re, im.im);
  }

  function isPiMultiple(w) {
    const r = w / PI;
    for (const q of [1, 2, 3, 4, 6, 12]) {
      const p = Math.round(r * q);
      if (p !== 0 && Math.abs(r - p / q) < 1e-3) return true;
    }
    return false;
  }

  function getCmFreqAxis(s1, s2) {
    const bothImp = s1.kind === 'freq-impulse' && s2.kind === 'freq-impulse';
    if (bothImp) {
      const maxW = s1.param + s2.param;
      const piMode = isPiMultiple(s1.param) && isPiMultiple(s2.param);
      if (piMode) {
        const halfPiSteps = Math.max(2, Math.ceil((maxW + 0.2 * PI) / (0.5 * PI)));
        const tickEdge = halfPiSteps * 0.5 * PI;
        const wLim = tickEdge + 0.35 * PI; // breathing room so rightmost π tick never collides with ω (rad/sn)
        const wTicks = [];
        const stepPi = tickEdge > 3.5 * PI ? 1.0 : 0.5;
        const maxSteps = Math.round(tickEdge / (stepPi * PI));
        for (let k = -maxSteps; k <= maxSteps; k++) wTicks.push(k * stepPi * PI);
        return { wLim, wTicks, wFormat: (v) => fmtPiFrac(v / PI), isPi: true };
      }
      const wLim = Math.max(5, Math.ceil(maxW + 2));
      return { wLim, wTicks: null, wFormat: null, isPi: false };
    }
    return { wLim: 10, wTicks: null, wFormat: null, isPi: false };
  }

  function texSpectrumWeightPi(z) {
    const m = C.abs(z);
    if (m < 1e-4) return '0';
    if (Math.abs(z.im) < 1e-3) return texPiFrac(z.re / PI);
    if (Math.abs(z.re) < 1e-3) {
      // z = -j*m => +(m/pi)*pi/j ; z = +j*m => -(m/pi)*pi/j
      const ratio = Math.abs(z.im) / PI;
      const sign = z.im < 0 ? '' : '-';
      const pTex = texPiFrac(ratio);
      if (pTex.startsWith('\\frac{')) {
        const inner = pTex.slice(6);
        const idx = inner.indexOf('}{');
        if (idx !== -1) {
          const num = inner.slice(0, idx);
          const den = inner.slice(idx + 2, -1);
          return `${sign}\\frac{${num}}{${den}j}`;
        }
      }
      return `${sign}\\frac{${pTex}}{j}`;
    }
    const d = rad2deg(C.arg(z));
    return `${texPiFrac(m / PI)}\\angle ${fmtNum(d, 1)}^\\circ`;
  }

  function drawSingleSpectrumCanvas(canvas, sig, color, c, pad, axisInfo) {
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    clearCanvas(ctx, w, h, c);
    const { wLim, wTicks, wFormat } = axisInfo;

    if (sig.kind === 'freq-impulse') {
      const yVals = sig.freqImpulses.map(signedImpulseY);
      const maxAbs = Math.max(PI, ...yVals.map((v) => Math.abs(v)));
      const hasNeg = yVals.some((v) => v < -1e-3);
      const yMin = hasNeg ? -maxAbs * 1.38 : -maxAbs * 0.16;
      const yMax = maxAbs * 1.38;
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, yMin, yMax, {
        xTicks: wTicks, xFormat: wFormat,
        xLabel: 'ω (rad/sn)',
        yLabel: hasNeg ? 'Ağırlık (işaretli)' : 'Ağırlık'
      });
      const items = sig.freqImpulses.map((im) => ({
        x: im.w,
        y: signedImpulseY(im),
        color,
        label: fmtSpectrumPiLabel(im)
      }));
      plotImpulses(ctx, mapX, mapY, items);

      // Clean textbook frequency coordinate markers right at each impulse base on the ω axis
      const yAxisPx = mapY(0);
      ctx.save();
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      for (const im of sig.freqImpulses) {
        const px = mapX(im.w);
        const yDir = signedImpulseY(im);
        const wLbl = axisInfo.isPi ? fmtPiFrac(im.w / PI) : fmtNum(im.w, 2);
        ctx.beginPath();
        ctx.moveTo(px, yAxisPx - 4);
        ctx.lineTo(px, yAxisPx + 4);
        ctx.stroke();
        if (yDir >= 0) {
          ctx.textBaseline = 'top';
          ctx.fillText(wLbl, px, yAxisPx + 6);
        } else {
          ctx.textBaseline = 'bottom';
          ctx.fillText(wLbl, px, yAxisPx - 6);
        }
      }
      ctx.restore();
      return;
    }

    // Continuous or time-impulse (delta -> e^{-j w t0})
    let maxMag = 1.1;
    let hasNegRe = false;
    let hasIm = false;
    for (let i = 0; i <= 120; i++) {
      const ww = -wLim + (i / 120) * 2 * wLim;
      const v = sig.XFn(ww);
      maxMag = Math.max(maxMag, C.abs(v));
      if (v.re < -1e-3) hasNegRe = true;
      if (Math.abs(v.im) > 1e-3) hasIm = true;
    }
    const yMin = (hasNegRe || hasIm) ? -maxMag * 1.18 : -maxMag * 0.12;
    const yMax = maxMag * 1.18;
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, yMin, yMax, {
      xTicks: wTicks, xFormat: wFormat,
      xLabel: 'ω (rad/sn)',
      yLabel: hasIm ? '|X|, Re, Im' : 'X(ω)'
    });
    if (hasIm) {
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => sig.XFn(ww).re, c.green, 1.5, 320);
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => sig.XFn(ww).im, c.pink, 1.4, 320, [5, 4]);
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => C.abs(sig.XFn(ww)), color, 2.3, 340);
    } else {
      plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => sig.XFn(ww).re, color, 2.3, 340);
    }
  }

  function buildConvMulStepsHtml(s1, s2, dir) {
    const step = (head, note, eq) =>
      `<li><span class="step-head">${head}</span><p class="step-note">${note}</p>${eq ? texBlock(eq) : ''}</li>`;

    if (dir === 'time-conv') {
      const shNote = Math.abs(s2.shift) > 1e-3
        ? ` Ayrıca 2. işaretin kendi ${texInline('t_0 = ' + texFrac(s2.shift))} kayması vardır; bu yüzden tepe/başlangıç noktası ${texInline('\\tau = t - (' + texFrac(s2.shift) + ')')} konumunda hareket eder.`
        : '';

      let supportDesc = '';
      if (s2.type === 'rect') {
        const bT = texFrac(s2.param);
        supportDesc = ` Dikdörtgen darbe aynalanınca biçimi değişmez; ${texInline('h(t-\\tau)')} tam olarak ${texInline(`[t - ${bT},\\; t + ${bT}]`)} aralığında ${texInline('1')}, dışında ${texInline('0')} olur.`;
      } else if (s2.type === 'exp1') {
        supportDesc = ` Nedensel üstel ${texInline('e^{-b\\tau}u(\\tau)')} aynalanınca sola bakar (${texInline('\\tau \\le 0')}); ${texInline('t')} kadar kaydırılınca ${texInline('\\tau \\le t')} bölgesinde aktiftir ve tepesi tam ${texInline('\\tau = t')} noktasında yürür.`;
      } else if (s2.kind === 'time-impulse') {
        supportDesc = ` Dürtü aynalanıp ${texInline('t')} kadar kaydırılınca tam ${texInline(`\\tau = t - (${texFrac(s2.shift)})`)} noktasına oturur.`;
      }

      const step1 = s2.kind === 'time-impulse'
        ? step(
            '1. Hangi İşaret Sabit, Hangisi Ters Çevrilip Kaydırılıyor?',
            `Üst soldaki ${texInline('\\tau')} ekseninde mavi ${texInline('x(\\tau)')} sabit kalır. Kırmızı dürtü ${texInline(`h(\\tau) = ${s2.texTime}`)} aynalanıp ${texInline('t')} kadar kaydırılır.${supportDesc}`,
            `h(t - \\tau) = \\delta\\!\\left(t - \\tau - ${texFrac(s2.shift)}\\right) = \\delta\\!\\left(\\tau - (t - ${texFrac(s2.shift)})\\right)`
          )
        : step(
            '1. Hangi İşaret Sabit, Hangisi Ters Çevrilip Kaydırılıyor?',
            `Üst soldaki ${texInline('\\tau')} ekseninde mavi ${texInline('x(\\tau)')} sabit durur. Kırmızı ${texInline('h(\\tau)')} önce ${texInline('\\tau \\to -\\tau')} ile <strong>ters çevrilir</strong> (aynalama), ardından ${texInline('t')} kadar ötelenir.${supportDesc}${shNote}`,
            `h(\\tau) \\xrightarrow{\\text{ayna}} h(-\\tau) \\xrightarrow{\\text{ötele } t} h(t - \\tau)`
          );

      let analyticHint = '';
      let analyticEq = `y(t) = \\int_{-\\infty}^{\\infty} \\underbrace{x(\\tau)}_{\\text{mavi (sabit)}}\\cdot\\underbrace{h(t-\\tau)}_{\\text{kırmızı (kayan)}}\\,d\\tau`;
      if (s1.type === 'rect' && s2.type === 'rect' && Math.abs(s2.shift) < 1e-3) {
        const aT = texFrac(s1.param), bT = texFrac(s2.param);
        const sumT = texFrac(s1.param + s2.param);
        const min2 = texFrac(2 * Math.min(s1.param, s2.param));
        analyticHint = `Mavi aralık ${texInline(`[-${aT},\\,${aT}]`)} ile kırmızı aralık ${texInline(`[t-${bT},\\,t+${bT}]`)} çakışmadığında (${texInline(`|t| > ${sumT}`)}) alan ${texInline('0')}'dır; çakışma uzunluğu en fazla ${texInline(min2)} olur (${Math.abs(s1.param - s2.param) < 1e-3 ? 'tam üçgen' : 'yamuk'}).`;
        analyticEq = `y(t) = \\int_{\\max(-${aT},\\,t-${bT})}^{\\min(${aT},\\,t+${bT})} 1\\cdot 1\\,d\\tau = \\max\\!\\Big(0,\\; \\min(${aT}, t+${bT}) - \\max(-${aT}, t-${bT})\\Big)`;
      } else if (s2.kind === 'time-impulse') {
        analyticHint = `Dürtünün eleme özelliği sayesinde integral tek bir noktayı çeker: çıkış ${texInline('y(t) = x(t - t_0)')} olarak girişin bozulmadan ötelenmiş hâlidir (L12 Örnek 16).`;
        analyticEq = `y(t) = \\int_{-\\infty}^{\\infty} x(\\tau)\\,\\delta\\!\\left(\\tau - (t - ${texFrac(s2.shift)})\\right)d\\tau = x\\!\\left(t - ${texFrac(s2.shift)}\\right)`;
      } else if (s1.type === 'exp1' && s2.type === 'exp1' && Math.abs(s2.shift) < 1e-3) {
        const aT = texFrac(s1.param), bT = texFrac(s2.param);
        if (Math.abs(s1.param - s2.param) < 1e-3) {
          analyticHint = `${texInline('t<0')} için çakışma yoktur (${texInline('y(t)=0')}). ${texInline('t\\ge 0')} için çakışma aralığı ${texInline('[0, t]')} olur ve ${texInline('a=b')} olduğundan üstel terimler sadeleşir (L12 Örnek 11 & 17):`;
          analyticEq = `y(t) = \\int_{0}^{t} e^{-${aT}\\tau}\\,e^{-${aT}(t-\\tau)}\\,d\\tau = e^{-${aT}t}\\int_{0}^{t} 1\\,d\\tau = t\\,e^{-${aT}t}\\,u(t)`;
        } else {
          analyticHint = `${texInline('t<0')} için çakışma yoktur (${texInline('y(t)=0')}). ${texInline('t\\ge 0')} için mavi (${texInline('\\tau\\ge 0')}) ile kırmızı (${texInline('\\tau\\le t')}) yalnız ${texInline('[0, t]')} aralığında çakışır (L12 Örnek 17):`;
          analyticEq = `y(t) = \\int_{0}^{t} e^{-${aT}\\tau}\\,e^{-${bT}(t-\\tau)}\\,d\\tau = \\frac{1}{${bT}-${aT}}\\left(e^{-${aT}t} - e^{-${bT}t}\\right)u(t)`;
        }
      } else {
        analyticHint = `Her sabit ${texInline('t')} anında mavi ve kırmızı eğriler aynı ${texInline('\\tau')} noktalarında <strong>nokta nokta çarpılır</strong>; elde edilen yeşil eğrinin altındaki net alan üst sağ grafikte tek bir ${texInline('y(t)')} noktası oluşturur.`;
      }

      const step2 = step('2. Çakışma Sınırları, Çarpım ve Alan (İntegral) Oluşumu', analyticHint, analyticEq);

      // Step 3: Exact Magnitude Multiplication & Phase Addition at test frequency w_p = 1 rad/sn
      let step3;
      if (s1.kind === 'freq-impulse' || s2.kind === 'freq-impulse') {
        const impSig = s1.kind === 'freq-impulse' ? s1 : s2;
        const contSig = s1.kind === 'freq-impulse' ? s2 : s1;
        const wc = impSig.param;
        const Hw = contSig.kind === 'freq-impulse' ? C.make(0, 0) : contSig.XFn(wc);
        const magH = C.abs(Hw);
        const phH = rad2deg(C.arg(Hw));
        step3 = step(
          '3. Frekansta Genliklerin Çarpımı ve Fazların Toplanması',
          `Sinüsoidal girişin frekansı ${texInline(`\\omega_0 = ${texOmegaSmart(wc)}`)} olduğundan sistem yalnızca bu frekanstaki kazancı ${texInline('|H(\\omega_0)|')} ve fazı ${texInline('\\angle H(\\omega_0)')} ile etki eder:`,
          `|Y(\\omega_0)| = |X(\\omega_0)|\\cdot |H(\\omega_0)|, \\qquad |H(${texOmegaSmart(wc)})| = ${fmtNum(magH, 3)}, \\qquad \\angle H(${texOmegaSmart(wc)}) = ${fmtNum(phH, 1)}^\\circ`
        );
      } else {
        const wp = 1.0;
        const X1 = s1.XFn(wp);
        const H1 = s2.XFn(wp);
        const Y1 = C.mul(X1, H1);
        const mX = C.abs(X1), mH = C.abs(H1), mY = C.abs(Y1);
        const pX = rad2deg(C.arg(X1)), pH = rad2deg(C.arg(H1)), pY = wrapDeg180(pX + pH);
        const delayNote = Math.abs(s2.shift) > 1e-3
          ? ` Dikkat: ${texInline('t_0 = ' + texFrac(s2.shift))} kayması ${texInline('|H(\\omega)|')} genliğini hiç değiştirmez, yalnızca faza ${texInline(`-${texFrac(s2.shift)}\\omega`)} doğrusal gecikme açısı ekler!`
          : '';
        step3 = step(
          '3. Frekansta Genliklerin Çarpımı ve Fazların Toplanması (Kutupsal Kural)',
          `Karmaşık iki spektrum çarpılırken her ${texInline('\\omega')} frekansında <strong>genlikler çarpılır</strong>, <strong>faz açıları toplanır</strong>.${delayNote} Örnek olarak ${texInline('\\omega = 1\\text{ rad/sn}')} noktasında:`,
          `\\begin{aligned} Y(\\omega) &= X(\\omega)\\,H(\\omega) = \\big(|X(\\omega)|\\cdot|H(\\omega)|\\big)\\,e^{\\,j(\\angle X(\\omega)+\\angle H(\\omega))} \\\\ |Y(1)| &= ${fmtNum(mX, 3)} \\times ${fmtNum(mH, 3)} = ${fmtNum(mY, 3)}, \\qquad \\angle Y(1) = (${fmtNum(pX, 1)}^\\circ) + (${fmtNum(pH, 1)}^\\circ) = ${fmtNum(pY, 1)}^\\circ \\end{aligned}`
        );
      }

      const step4 = step(
        '4. Ayrı Spektrumlar (Grafik 3a–3b) ve İkilik Özeti',
        `Yukarıdaki <strong>3a</strong> ve <strong>3b</strong> grafiklerinden her iki işaretin spektrumunu ayrı ayrı okuyabilirsiniz; alt satırda bunların çarpımı tek adımda ${texInline('|Y(\\omega)|')}'yi verir:`,
        `X(\\omega) = ${s1.texFreq}, \\qquad H(\\omega) = ${s2.texFreq}`
      );

      return step1 + step2 + step3 + step4;
    }

    // === DIRECTION 2: TIME MULTIPLICATION <-> FREQUENCY CONVOLUTION ===
    if (s1.kind === 'freq-impulse' && s2.kind === 'freq-impulse') {
      // Detailed pairwise impulse convolution walkthrough (L12 Ö18, Ö19, cos*cos, sin*sin)
      const listImpTex = (imps, varSym) => imps.map((im) => {
        const wT = texOmegaSmart(im.w);
        const wtT = texSpectrumWeightPi(im);
        const shiftT = im.w === 0 ? varSym : (im.w > 0 ? `${varSym} - ${wT}` : `${varSym} + ${texOmegaSmart(-im.w)}`);
        return `\\left(${wtT}\\right)\\delta(${shiftT})`;
      }).join(' + ');

      const mStep1 = step(
        '1. İki İşaretin Ayrı Frekans Spektrumlarını Okuma (Grafik 3a ve 3b)',
        `Önce zaman çarpımındaki iki işaretin spektrumlarını yukarıdaki <strong>3a (mavi)</strong> ve <strong>3b (kırmızı)</strong> grafiklerinden ayrı ayrı okuruz (konum ${texInline('\\omega_0')} ve işaretli kompleks ağırlık):`,
        `\\begin{aligned} X_1(\\lambda) &= ${s1.texFreq} \\\\ X_2(\\lambda) &= ${s2.texFreq} \\end{aligned}`
      );

      const mirrorLines = s2.freqImpulses.map((im, idx) => {
        const wbT = texOmegaSmart(im.w);
        const wtT = texSpectrumWeightPi(im);
        const dirWord = signedImpulseY(im) >= 0 ? '\\text{yukarı}' : '\\text{aşağı}';
        const movedPos = im.w > 0 ? `\\omega - ${wbT}` : `\\omega + ${texOmegaSmart(-im.w)}`;
        return `\\text{Kırmızı } ${idx + 1}\\text{ (orijinal } ${wbT}\\text{, ağırlık } ${wtT}\\text{, }${dirWord}\\text{)} \\;\\longrightarrow\\; \\lambda = ${movedPos}`;
      }).join(' \\\\ ');

      const mStep2 = step(
        '2. X₂(λ) Spektrumunu Aynalama ve ω Kadar Kaydırma: X₂(ω − λ)',
        `Frekans çarpıştırma sahnesinde (<strong>Grafik 4</strong>) mavi ${texInline('X_1(\\lambda)')} sabit kalır. Kırmızı ${texInline('X_2(\\lambda)')} içinde ${texInline('\\lambda \\to \\omega - \\lambda')} yazıldığında her kırmızı dürtünün ağırlığı ve yönü (yukarı/aşağı) <strong>korunur</strong>, ancak konumu ters çevrilip ${texInline('\\omega')} kadar kayar:`,
        `\\begin{aligned} ${mirrorLines} \\end{aligned}`
      );

      // Pairwise collision enumeration!
      const pairLines = [];
      const sumByW = [];
      let pNum = 0;
      for (const a of s1.freqImpulses) {
        for (const b of s2.freqImpulses) {
          pNum++;
          const wHit = a.w + b.w;
          const prod = C.scale(C.mul(a, b), 1 / TWO_PI);
          const waT = texOmegaSmart(a.w);
          const wbT = texOmegaSmart(b.w);
          const wHitT = Math.abs(wHit) < 1e-4 ? '0' : texOmegaSmart(wHit);
          const aWT = texSpectrumWeightPi(a);
          const bWT = texSpectrumWeightPi(b);
          const pWT = texSpectrumWeightPi(prod);
          const movedB = b.w > 0 ? `\\omega - ${wbT}` : `\\omega + ${texOmegaSmart(-b.w)}`;
          pairLines.push(
            `\\text{Çarpışma } ${pNum}:\\quad ${movedB} = ${waT} \\implies \\omega = ${wHitT}, \\qquad \\frac{1}{2\\pi}\\left(${aWT}\\right)\\left(${bWT}\\right) = ${pWT}`
          );
          const bin = sumByW.find((x) => Math.abs(x.w - wHit) < 1e-4);
          if (bin) { bin.terms.push(prod); bin.sum = C.add(bin.sum, prod); }
          else sumByW.push({ w: wHit, terms: [prod], sum: prod });
        }
      }

      const cancelledBins = sumByW.filter((b) => b.terms.length > 1 && C.abs(b.sum) < 1e-4);
      const mergedBins = sumByW.filter((b) => b.terms.length > 1 && C.abs(b.sum) >= 1e-4);
      let cancelNote = '';
      if (cancelledBins.length > 0) {
        const wC = cancelledBins.map((b) => texInline(`\\omega = ${Math.abs(b.w) < 1e-4 ? '0' : texOmegaSmart(b.w)}`)).join(', ');
        cancelNote = ` <strong>Kritik İptal:</strong> ${wC} noktasında iki çarpışma aynı anda üst üste biner ve ağırlıkları zıt işaretli olduğu için birbirini <strong>tamamen sıfırlar</strong> (${texInline('+\\frac{\\pi}{2j} - \\frac{\\pi}{2j} = 0')})! Sürgüyü ${texInline('\\omega = 0')} üzerine getirip grafikte bir yukarı–yukarı, bir aşağı–yukarı çarpışmanın aynı anda oluştuğunu görebilirsiniz.`;
      } else if (mergedBins.length > 0) {
        cancelNote = ` Aynı ${texInline('\\omega')} noktasına düşen çarpışmaların kompleks ağırlıkları toplanır.`;
      } else {
        cancelNote = ` 4 çarpışmanın tamamı birbirinden farklı ${texInline('\\omega')} noktalarına düştüğü için hiçbir iptal olmaz; 4 dürtünün hepsi çıkışta kalır.`;
      }

      const mStep3 = step(
        '3. Tüm İkili Çarpışmaların Tek Tek Hesabı (Konum + Ağırlık × Ağırlık ÷ 2π)',
        `Bir kırmızı dürtü bir mavi dürtünün tam üstüne geldiğinde (${texInline('\\lambda_{\\text{kırmızı}} = \\lambda_{\\text{mavi}}')}) ağırlıkları çarpılıp ${texInline('2\\pi')}'ye bölünür (genlikler çarpılır, fazlar toplanır):${cancelNote}`,
        `\\begin{aligned} ${pairLines.join(' \\\\ ')} \\end{aligned}`
      );

      const finalImps = convolveFreqImpulses(s1.freqImpulses, s2.freqImpulses);
      const finalTex = finalImps.length > 0 ? listImpTex(finalImps, '\\omega') : '0';
      const mStep4 = step(
        '4. Nihai Çıkış Spektrumu Y(ω) (Grafik 5)',
        `Aynı konumdaki terimler toplandıktan sonra geriye kalan ${finalImps.length} aktif dürtü Grafik 5'te gösterilir:`,
        `Y(\\omega) = ${finalTex}`
      );
      return mStep1 + mStep2 + mStep3 + mStep4;
    }

    // Continuous or Continuous * Impulse in time-mult mode
    const mStep1 = step(
      '1. Zamanda Doğrudan Çarpma ve Ayrı Giriş Spektrumları (Grafik 3a–3b)',
      `Üst satırda ${texInline('x_1(t)')} ve ${texInline('x_2(t)')} nokta nokta çarpılır. Orta satırdaki <strong>3a (mavi)</strong> ve <strong>3b (kırmızı)</strong> grafiklerinden konvolüsyona girecek ${texInline('X_1(\\omega)')} ve ${texInline('X_2(\\omega)')} spektrumlarını ayrı ayrı okuyabilirsiniz:`,
      `X_1(\\omega) = ${s1.texFreq}, \\qquad X_2(\\omega) = ${s2.texFreq}`
    );

    const mStep2 = step(
      '2. Frekans Ekseninde Aynalama ve ω Kadar Kaydırma: X₂(ω − λ)',
      `Alt soldaki <strong>Grafik 4</strong>'te (${texInline('\\lambda')} ekseni) mavi ${texInline('X_1(\\lambda)')} sabit kalır; kırmızı ${texInline('X_2(\\lambda)')} ters çevrilip ${texInline('\\omega')} kadar kaydırılır (${texInline('X_2(\\omega - \\lambda)')}). İkisinin çarpım alanı ${texInline('2\\pi')}'ye bölünerek alt sağdaki ${texInline('Y(\\omega)')} noktasını verir:`,
      `Y(\\omega) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} X_1(\\lambda)\\,X_2(\\omega - \\lambda)\\,d\\lambda`
    );

    let mStep3;
    if (s1.kind === 'freq-impulse' || s2.kind === 'freq-impulse') {
      const impSig = s1.kind === 'freq-impulse' ? s1 : s2;
      const wcT = texOmegaSmart(impSig.param);
      const phNote = Math.abs(impSig.shift) > 1e-3
        ? ` Taşıyıcıdaki ${texInline('t_0=' + texFrac(impSig.shift))} kayması sağ kopyaya ${texInline(`e^{-j${wcT}(${texFrac(impSig.shift)})}`)}, sol kopyaya ${texInline(`e^{+j${wcT}(${texFrac(impSig.shift)})}`)} faz dönüşü ekler.`
        : '';
      mStep3 = step(
        '3. Modülasyon: Dürtünün X₁(λ) Üzerinden Geçişi, ½ Genlik ve Faz',
        `Kırmızı dürtüler ${texInline(`\\lambda = \\omega \\mp ${wcT}`)} konumlarında yürürken sabit ${texInline('X_1(\\lambda)')} eğrisini tarar ve onu ${texInline(`\\pm ${wcT}`)} merkezlerine kopyalar. ${texInline('\\frac{1}{2\\pi}')} katsayısı dürtünün ${texInline('\\pi')} ağırlığıyla sadeleşip tam ${texInline('\\frac{1}{2}')} genlik bırakır.${phNote}`,
        impSig.type === 'cos'
          ? `Y(\\omega) = \\frac{1}{2}\\Big[X_1(\\omega - ${wcT}) + X_1(\\omega + ${wcT})\\Big]`
          : `Y(\\omega) = \\frac{1}{2j}\\Big[X_1(\\omega - ${wcT}) - X_1(\\omega + ${wcT})\\Big]`
      );
    } else {
      mStep3 = step(
        '3. Sürekli İki Spektrumun Karmaşık Çarpımı (Genlik × Genlik, Faz + Faz)',
        `Alt sol sahnede her ${texInline('\\lambda')} noktasında ${texInline('X_1(\\lambda)')} ile ${texInline('X_2(\\omega-\\lambda)')} karmaşık olarak çarpılır: genlikler ${texInline('|X_1(\\lambda)|\\cdot|X_2(\\omega-\\lambda)|')}, fazlar ${texInline('\\angle X_1(\\lambda)+\\angle X_2(\\omega-\\lambda)')} şeklinde birleşir; ardından integralin ${texInline('1/(2\\pi)')} katı alınır:`,
        `X_1(\\lambda)\\,X_2(\\omega-\\lambda) = \\big(|X_1(\\lambda)|\\cdot|X_2(\\omega-\\lambda)|\\big)\\,e^{\\,j(\\angle X_1(\\lambda)+\\angle X_2(\\omega-\\lambda))}`
      );
    }

    const mStep4 = step(
      '4. Zaman–Frekans İkiliği Özeti',
      `Zamanda daraltıcı bir pencereyle (${texInline('x_1(t)')}) çarpmak, frekansta o pencerenin spektrumuyla konvolüsyon yaparak spektral bileşenleri genişletir; saf kosinüs/sinüsle çarpmak ise spektrumu ${texInline('\\pm\\omega_c')} taşıyıcı bandına taşır.`,
      `y(t) = \\left(${s1.texTime}\\right)\\cdot\\left(${s2.texTime}\\right)`
    );

    return mStep1 + mStep2 + mStep3 + mStep4;
  }

  function renderConvMul(slideOnly = false) {
    const cm = state.cm;
    const s1 = makeConvSignal(cm.sig1, cm.p1, 0);
    const s2 = makeConvSignal(cm.sig2, cm.p2, cm.shift2);
    const cache = ensureCmCache(s1, s2, cm.dir);
    const c = getThemeColors();
    const pad = { l: 46, r: 16, t: 20, b: 26 };

    const isTC = cm.dir === 'time-conv';

    // Fast O(1) interpolated value from precomputed cache (exact for delta)
    const curVal = isTC
      ? (s2.kind === 'time-impulse' ? s1.xFn(cm.slide - s2.shift) : sampleCmCache(cache, cm.slide))
      : (cache.freqImps ? null : sampleCmCache(cache, cm.slide));

    // Fixed-width plain-text numeric readouts (zero KaTeX reflow & zero width jitter!)
    const slVal = document.getElementById('cmSlideVal');
    if (slVal) slVal.textContent = isTC ? `t = ${fmtSignedFixed(cm.slide, 2)} sn` : `ω = ${fmtSignedFixed(cm.slide, 2)} rad/s`;
    const areaBadge = document.getElementById('cmAreaBadge');
    if (areaBadge) {
      areaBadge.textContent = isTC
        ? `y(${fmtSignedFixed(cm.slide, 2)}) = ${fmtSignedFixed(curVal, 3)}`
        : (curVal !== null ? `|Y(${fmtSignedFixed(cm.slide, 2)})| = ${Math.abs(curVal).toFixed(3)}` : `${cache.freqImps.length} aktif dürtü`);
    }

    if (!slideOnly) {
      const p1Lbl = document.getElementById('cmParam1Label');
      if (p1Lbl) p1Lbl.innerHTML = `1. ${s1.paramLabel}: <strong id="cmParam1Val" class="mono">${cm.p1.toFixed(2)}</strong>`;
      const p2Lbl = document.getElementById('cmParam2Label');
      if (p2Lbl) p2Lbl.innerHTML = `2. ${s2.paramLabel}: <strong id="cmParam2Val" class="mono">${cm.p2.toFixed(2)}</strong>`;
      const shVal = document.getElementById('cmShift2Val');
      if (shVal) shVal.textContent = `${fmtSignedFixed(cm.shift2, 2)} sn`;
      const spVal = document.getElementById('cmSpeedVal');
      if (spVal) spVal.textContent = `${cm.speed.toFixed(2)}x`;

      const sig1Lbl = document.getElementById('cmSig1Label');
      if (sig1Lbl) sig1Lbl.innerHTML = isTC ? `1. Giriş İşareti ${texInline('x(t)')}` : `1. Çarpan ${texInline('x_1(t)')}`;
      const sig2Lbl = document.getElementById('cmSig2Label');
      if (sig2Lbl) sig2Lbl.innerHTML = isTC ? `2. Dürtü Cevabı ${texInline('h(t)')}` : `2. Çarpan ${texInline('x_2(t)')}`;
      const slLbl = document.getElementById('cmSlideLabel');
      if (slLbl) slLbl.innerHTML = isTC ? `Kaydırma ${texInline('t')}:` : `Kaydırma ${texInline('\\omega')}:`;

      const fBox = document.getElementById('cmFormulaBox');
      if (fBox) {
        if (isTC) {
          fBox.innerHTML = texBlock(
            `y(t) = (x * h)(t) = \\int_{-\\infty}^{\\infty} x(\\tau)\\,h(t-\\tau)\\,d\\tau \\;\\longleftrightarrow\\; Y(\\omega) = X(\\omega)\\cdot H(\\omega)`
          ) + `<div class="formula-sub" style="margin-top:6px;">${texInline(`x(t)=${s1.texTime}`)} &nbsp;•&nbsp; ${texInline(`h(t)=${s2.texTime}`)}</div>`;
        } else {
          fBox.innerHTML = texBlock(
            `y(t) = x_1(t)\\cdot x_2(t) \\;\\longleftrightarrow\\; Y(\\omega) = \\frac{1}{2\\pi}\\,(X_1 * X_2)(\\omega) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} X_1(\\lambda)\\,X_2(\\omega-\\lambda)\\,d\\lambda`
          ) + `<div class="formula-sub" style="margin-top:6px;">${texInline(`x_1(t)=${s1.texTime}`)} &nbsp;•&nbsp; ${texInline(`x_2(t)=${s2.texTime}`)}</div>`;
        }
      }

      const stepsEl = document.getElementById('cmStepsList');
      if (stepsEl) stepsEl.innerHTML = buildConvMulStepsHtml(s1, s2, cm.dir);
    }

    const tlC = document.getElementById('cmCanvasTL');
    const trC = document.getElementById('cmCanvasTR');
    const s1C = document.getElementById('cmCanvasS1');
    const s2C = document.getElementById('cmCanvasS2');
    const blC = document.getElementById('cmCanvasBL');
    const brC = document.getElementById('cmCanvasBR');
    const axisInfo = getCmFreqAxis(s1, s2);

    // Separate input spectra (3a & 3b) are STATIC during slide/animation — zero frame cost!
    if (!slideOnly) {
      const sym1 = isTC ? 'X(\\omega)' : 'X_1(\\omega)';
      const sym2 = isTC ? 'H(\\omega)' : 'X_2(\\omega)';
      const elTS1 = document.getElementById('cmTitleS1');
      if (elTS1) elTS1.innerHTML = `3a. 1. İşaretin Spektrumu — ${texInline(sym1)}`;
      const elTS2 = document.getElementById('cmTitleS2');
      if (elTS2) elTS2.innerHTML = `3b. 2. İşaretin Spektrumu — ${texInline(sym2)}`;

      const bS1 = document.getElementById('cmBadgeS1');
      if (bS1) bS1.textContent = s1.kind === 'freq-impulse' ? `ω₀ = ±${axisInfo.isPi ? fmtPiFrac(s1.param / PI) : fmtNum(s1.param, 2)}` : 'Sürekli spektrum';
      const bS2 = document.getElementById('cmBadgeS2');
      if (bS2) bS2.textContent = s2.kind === 'freq-impulse' ? `ω₀ = ±${axisInfo.isPi ? fmtPiFrac(s2.param / PI) : fmtNum(s2.param, 2)}` : (s2.kind === 'time-impulse' ? '|H(ω)| = 1' : 'Sürekli spektrum');

      const legS1 = document.getElementById('cmLegendS1');
      if (legS1) {
        legS1.innerHTML = s1.kind === 'freq-impulse'
          ? `<span><i class="dot c-blue"></i>Dürtüler: konum ${texInline('\\omega_0')} ve işaretli ağırlık</span>`
          : `<span><i class="dot c-blue"></i>${texInline(sym1)} (genlik/reel)</span>`;
      }
      const legS2 = document.getElementById('cmLegendS2');
      if (legS2) {
        legS2.innerHTML = s2.kind === 'freq-impulse'
          ? `<span><i class="dot c-red"></i>Dürtüler: yukarı (+) / aşağı (−) işaretli ağırlık</span>`
          : `<span><i class="dot c-red"></i>${texInline(sym2)} (genlik/reel)</span>`;
      }

      drawSingleSpectrumCanvas(s1C, s1, c.blue, c, pad, axisInfo);
      drawSingleSpectrumCanvas(s2C, s2, c.red, c, pad, axisInfo);
    }

    if (isTC) {
      // === DIRECTION 1: TIME CONVOLUTION <-> FREQUENCY MULTIPLICATION ===
      document.getElementById('cmBadgeTL').textContent = `t = ${fmtSignedFixed(cm.slide, 2)} sn`;
      document.getElementById('cmBadgeTR').textContent = `Alan = ${fmtSignedFixed(curVal, 3)}`;

      if (!slideOnly) {
        document.getElementById('cmTitleTL').innerHTML = `1. Zaman Çarpıştırma Sahnesi (${texInline('\\tau')} ekseni)`;
        document.getElementById('cmLegendTL').innerHTML =
          `<span><i class="dot c-blue"></i>Sabit ${texInline('x(\\tau)')}</span>` +
          `<span><i class="dot c-red"></i>Ters & Kaydırılmış ${texInline('h(t-\\tau)')}</span>` +
          `<span><i class="dot c-green"></i>Çarpım alanı ${texInline('x(\\tau)h(t-\\tau)')}</span>`;

        document.getElementById('cmTitleTR').innerHTML = `2. Oluşan Konvolüsyon Çıkışı — ${texInline('y(t)=(x*h)(t)')}`;
        document.getElementById('cmLegendTR').innerHTML =
          `<span><i class="dot c-green"></i>Şu ana kadar oluşan ${texInline('y(t)')}</span>` +
          `<span><i class="dot c-blue"></i>Tam eğri (kesikli)</span>`;

        document.getElementById('cmTitleBL').innerHTML = `4. Üst Üste Giriş Spektrumları — ${texInline('|X(\\omega)|')} ve ${texInline('|H(\\omega)|')}`;
        document.getElementById('cmBadgeBL').textContent = 'Kaydırma yok!';
        document.getElementById('cmLegendBL').innerHTML =
          `<span><i class="dot c-blue"></i>${texInline('|X(\\omega)|')}</span>` +
          `<span><i class="dot c-red"></i>${texInline('|H(\\omega)|')}</span>`;

        document.getElementById('cmTitleBR').innerHTML = `5. Çarpım Spektrumu — ${texInline('|Y(\\omega)| = |X(\\omega)\\cdot H(\\omega)|')}`;
        document.getElementById('cmBadgeBR').textContent = 'Noktasal çarpım';
        document.getElementById('cmLegendBR').innerHTML =
          `<span><i class="dot c-green"></i>${texInline('|Y(\\omega)| = |X(\\omega)||H(\\omega)|')}</span>`;
      }

      // TL: Collision scene on tau (DYNAMIC)
      if (tlC) {
        const { ctx, w, h } = setupCanvas(tlC);
        clearCanvas(ctx, w, h, c);
        const tauLim = 5.5;
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -tauLim, tauLim, -1.2, 1.45, { xLabel: 'τ (sn)', yLabel: 'Genlik' });
        const tCur = cm.slide;

        // Overlap shaded area (when both continuous/oscillating)
        if (s2.kind !== 'time-impulse') {
          ctx.save();
          ctx.fillStyle = c.green + '38';
          const y0 = mapY(0);
          ctx.beginPath();
          ctx.moveTo(mapX(-tauLim), y0);
          for (let i = 0; i <= 240; i++) {
            const tau = -tauLim + (i / 240) * (2 * tauLim);
            ctx.lineTo(mapX(tau), mapY(s1.xFn(tau) * s2.xFn(tCur - tau)));
          }
          ctx.lineTo(mapX(tauLim), y0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        plotCurve(ctx, mapX, mapY, -tauLim, tauLim, s1.xFn, c.blue, 2.3, 280);
        if (s2.kind === 'time-impulse') {
          const tauImp = tCur - s2.shift;
          if (Math.abs(tauImp) <= tauLim) {
            plotImpulses(ctx, mapX, mapY, [{ x: tauImp, y: 1.15, color: c.red, label: `δ(t−τ−t₀)` }]);
            const yHit = s1.xFn(tauImp);
            ctx.save();
            ctx.fillStyle = c.green;
            ctx.beginPath();
            ctx.arc(mapX(tauImp), mapY(yHit), 5.5, 0, TWO_PI);
            ctx.fill();
            ctx.restore();
          }
        } else {
          plotCurve(ctx, mapX, mapY, -tauLim, tauLim, (tau) => s2.xFn(tCur - tau), c.red, 2.1, 280, [6, 4]);
          plotCurve(ctx, mapX, mapY, -tauLim, tauLim, (tau) => s1.xFn(tau) * s2.xFn(tCur - tau), c.green, 1.8, 240);
        }
      }

      // TR: Emerging y(t) (DYNAMIC)
      if (trC) {
        const { ctx, w, h } = setupCanvas(trC);
        clearCanvas(ctx, w, h, c);
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -5, 5, cache.yMin, cache.yMax, { xLabel: 't (sn)', yLabel: 'y(t)' });

        ctx.save();
        ctx.strokeStyle = c.blue + '66';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (let i = 0; i < cache.xs.length; i++) {
          const px = mapX(cache.xs[i]), py = mapY(cache.ys[i]);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 2.7;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < cache.xs.length; i++) {
          if (cache.xs[i] > cm.slide) break;
          const px = mapX(cache.xs[i]), py = mapY(cache.ys[i]);
          if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
        }
        if (started) ctx.lineTo(mapX(cm.slide), mapY(curVal));
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = c.green + '88';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(mapX(cm.slide), mapY(0));
        ctx.lineTo(mapX(cm.slide), mapY(curVal));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = c.green;
        ctx.beginPath();
        ctx.arc(mapX(cm.slide), mapY(curVal), 5.5, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // BL & BR are STATIC in time-conv mode — skip during slide/animation!
      if (!slideOnly) {
        if (blC) {
          const { ctx, w, h } = setupCanvas(blC);
          clearCanvas(ctx, w, h, c);
          const wLim = 10;
          let yMax = 1.5;
          for (let i = 0; i <= 120; i++) {
            const ww = -wLim + (i / 120) * 2 * wLim;
            if (s1.kind !== 'freq-impulse') yMax = Math.max(yMax, C.abs(s1.XFn(ww)));
            if (s2.kind !== 'freq-impulse') yMax = Math.max(yMax, C.abs(s2.XFn(ww)));
          }
          if (s1.kind === 'freq-impulse' || s2.kind === 'freq-impulse') yMax = Math.max(yMax, PI * 1.15);
          const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -yMax * 0.1, yMax * 1.15, { xLabel: 'ω (rad/sn)', yLabel: '|X|, |H|' });
          if (s1.kind === 'freq-impulse') {
            plotImpulses(ctx, mapX, mapY, s1.freqImpulses.map((im) => ({ x: im.w, y: Math.hypot(im.re, im.im), color: c.blue, label: fmtSpectrumPiLabel(im) })));
          } else {
            plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => C.abs(s1.XFn(ww)), c.blue, 2.2, 420);
          }
          if (s2.kind === 'freq-impulse') {
            plotImpulses(ctx, mapX, mapY, s2.freqImpulses.map((im) => ({ x: im.w, y: Math.hypot(im.re, im.im), color: c.red, label: fmtSpectrumPiLabel(im) })));
          } else {
            plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => C.abs(s2.XFn(ww)), c.red, 2.0, 420, [5, 4]);
          }
        }

        if (brC) {
          const { ctx, w, h } = setupCanvas(brC);
          clearCanvas(ctx, w, h, c);
          const wLim = 10;
          if (s1.kind === 'freq-impulse' || s2.kind === 'freq-impulse') {
            const impSig = s1.kind === 'freq-impulse' ? s1 : s2;
            const contSig = s1.kind === 'freq-impulse' ? s2 : s1;
            const outImps = impSig.freqImpulses.map((im) => {
              const H = contSig.kind === 'freq-impulse' ? C.make(0, 0) : contSig.XFn(im.w);
              const Y = C.mul(im, H);
              return { x: im.w, y: C.abs(Y), color: c.green, label: C.abs(Y) > 1e-3 ? fmtNum(C.abs(Y), 2) : '' };
            });
            const yMax = Math.max(1.5, ...outImps.map((o) => o.y * 1.25));
            const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -yMax * 0.1, yMax, { xLabel: 'ω (rad/sn)', yLabel: '|Y(ω)|' });
            plotImpulses(ctx, mapX, mapY, outImps);
          } else {
            let yMax = 1.0;
            for (let i = 0; i <= 140; i++) {
              const ww = -wLim + (i / 140) * 2 * wLim;
              yMax = Math.max(yMax, C.abs(s1.XFn(ww)) * C.abs(s2.XFn(ww)));
            }
            const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, -yMax * 0.1, yMax * 1.18, { xLabel: 'ω (rad/sn)', yLabel: '|Y(ω)|' });
            plotCurve(ctx, mapX, mapY, -wLim, wLim, (ww) => C.abs(s1.XFn(ww)) * C.abs(s2.XFn(ww)), c.green, 2.6, 460);
          }
        }
      }
    } else {
      // === DIRECTION 2: TIME MULTIPLICATION <-> FREQUENCY CONVOLUTION ===
      document.getElementById('cmBadgeBL').textContent = `ω = ${fmtSignedFixed(cm.slide, 2)} rad/s`;
      document.getElementById('cmBadgeBR').textContent = cache.freqImps ? `${cache.freqImps.length} dürtü` : `|Y| = ${Math.abs(curVal).toFixed(3)}`;

      if (!slideOnly) {
        document.getElementById('cmTitleTL').innerHTML = `1. Giriş İşaretleri — ${texInline('x_1(t)')} ve ${texInline('x_2(t)')}`;
        document.getElementById('cmBadgeTL').textContent = 'Zamanda kaydırma yok!';
        document.getElementById('cmLegendTL').innerHTML =
          `<span><i class="dot c-blue"></i>${texInline('x_1(t)')}</span>` +
          `<span><i class="dot c-red"></i>${texInline('x_2(t)')}</span>`;

        document.getElementById('cmTitleTR').innerHTML = `2. Zaman Çarpımı — ${texInline('y(t) = x_1(t)\\cdot x_2(t)')}`;
        document.getElementById('cmBadgeTR').textContent = 'Noktasal çarpım';
        document.getElementById('cmLegendTR').innerHTML =
          `<span><i class="dot c-blue"></i>${texInline('y(t) = x_1(t)\\cdot x_2(t)')}</span>` +
          `<span><i class="dot c-amber"></i>Zarf ${texInline('\\pm x_1(t)')}</span>`;

        document.getElementById('cmTitleBL').innerHTML = `4. Frekans Çarpıştırma Sahnesi (${texInline('\\lambda')} ekseni)`;
        document.getElementById('cmLegendBL').innerHTML =
          `<span><i class="dot c-blue"></i>Sabit ${texInline('X_1(\\lambda)')}</span>` +
          `<span><i class="dot c-red"></i>Ters & Kaydırılmış ${texInline('X_2(\\omega-\\lambda)')}</span>` +
          `<span><i class="dot c-green"></i>Çarpışma / çakışma</span>`;

        document.getElementById('cmTitleBR').innerHTML = `5. Oluşan Spektrum — ${texInline('Y(\\omega)=\\frac{1}{2\\pi}(X_1*X_2)(\\omega)')}`;
        document.getElementById('cmLegendBR').innerHTML = cache.freqImps
          ? `<span><i class="dot c-green"></i>Oluşan dürtüler (imleç solunda)</span><span><i class="dot c-purple"></i>Kalan dürtüler</span>`
          : `<span><i class="dot c-green"></i>Şu ana kadar oluşan ${texInline('|Y(\\omega)|')}</span><span><i class="dot c-blue"></i>Tam spektrum (kesikli)</span>`;

        // TL & TR are STATIC in time-mult mode — skip during slide/animation!
        if (tlC) {
          const { ctx, w, h } = setupCanvas(tlC);
          clearCanvas(ctx, w, h, c);
          const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -5, 5, -1.35, 1.35, { xLabel: 't (sn)', yLabel: 'x₁, x₂' });
          plotCurve(ctx, mapX, mapY, -5, 5, s1.xFn, c.blue, 2.2, 420);
          if (s2.kind === 'time-impulse') {
            plotImpulses(ctx, mapX, mapY, [{ x: s2.shift, y: 1.1, color: c.red, label: 'δ(t−t₀)' }]);
          } else {
            plotCurve(ctx, mapX, mapY, -5, 5, s2.xFn, c.red, 1.9, 420, [5, 4]);
          }
        }

        if (trC) {
          const { ctx, w, h } = setupCanvas(trC);
          clearCanvas(ctx, w, h, c);
          const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -5, 5, -1.35, 1.35, { xLabel: 't (sn)', yLabel: 'y(t)' });
          if (s2.kind === 'time-impulse') {
            const val = s1.xFn(s2.shift);
            plotCurve(ctx, mapX, mapY, -5, 5, s1.xFn, c.amber + '77', 1.4, 320, [4, 4]);
            plotImpulses(ctx, mapX, mapY, [{ x: s2.shift, y: val, color: c.blue, label: `x₁(t₀)·δ` }]);
          } else {
            if (s2.kind === 'freq-impulse') {
              plotCurve(ctx, mapX, mapY, -5, 5, s1.xFn, c.amber + '88', 1.4, 340, [4, 4]);
              plotCurve(ctx, mapX, mapY, -5, 5, (t) => -s1.xFn(t), c.amber + '88', 1.4, 340, [4, 4]);
            }
            plotCurve(ctx, mapX, mapY, -5, 5, (t) => s1.xFn(t) * s2.xFn(t), c.blue, 2.5, 480);
          }
        }
      }

      // BL: Frequency collision scene on lambda (DYNAMIC)
      if (blC) {
        const { ctx, w, h } = setupCanvas(blC);
        clearCanvas(ctx, w, h, c);
        const lamLim = axisInfo.wLim;
        const wCur = cm.slide;
        const hasSignedImp = (s1.kind === 'freq-impulse' && s1.freqImpulses.some((im) => signedImpulseY(im) < -1e-3)) ||
          (s2.kind === 'freq-impulse' && s2.freqImpulses.some((im) => signedImpulseY(im) < -1e-3));
        let yMax = 1.5;
        for (let i = 0; i <= 80; i++) {
          const lam = -lamLim + (i / 80) * 2 * lamLim;
          if (s1.kind !== 'freq-impulse') yMax = Math.max(yMax, C.abs(s1.XFn(lam)));
          if (s2.kind !== 'freq-impulse') yMax = Math.max(yMax, C.abs(s2.XFn(lam)));
        }
        if (s1.kind === 'freq-impulse' || s2.kind === 'freq-impulse') yMax = Math.max(yMax, PI * 1.15);
        const yMinBL = hasSignedImp ? -yMax * 1.25 : -yMax * 0.12;
        const yMaxBL = hasSignedImp ? yMax * 1.25 : yMax * 1.18;
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -lamLim, lamLim, yMinBL, yMaxBL, {
          xTicks: axisInfo.wTicks, xFormat: axisInfo.wFormat,
          xLabel: 'λ (rad/sn)',
          yLabel: hasSignedImp ? 'X₁(λ), X₂(ω−λ) [işaretli]' : '|X₁(λ)|, |X₂(ω−λ)|'
        });

        if (s1.kind !== 'freq-impulse' && s2.kind !== 'freq-impulse') {
          ctx.save();
          ctx.fillStyle = c.green + '38';
          const y0 = mapY(0);
          ctx.beginPath();
          ctx.moveTo(mapX(-lamLim), y0);
          for (let i = 0; i <= 200; i++) {
            const lam = -lamLim + (i / 200) * 2 * lamLim;
            const prod = Math.min(C.abs(s1.XFn(lam)), C.abs(s2.XFn(wCur - lam)));
            ctx.lineTo(mapX(lam), mapY(prod));
          }
          ctx.lineTo(mapX(lamLim), y0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        if (s1.kind === 'freq-impulse') {
          plotImpulses(ctx, mapX, mapY, s1.freqImpulses.map((im) => ({
            x: im.w,
            y: signedImpulseY(im),
            color: c.blue,
            label: fmtSpectrumPiLabel(im)
          })));
        } else {
          plotCurve(ctx, mapX, mapY, -lamLim, lamLim, (lam) => C.abs(s1.XFn(lam)), c.blue, 2.2, 260);
        }

        if (s2.kind === 'freq-impulse') {
          const shiftedImps = s2.freqImpulses
            .map((im) => ({
              x: wCur - im.w,
              y: signedImpulseY(im),
              color: c.red,
              label: fmtSpectrumPiLabel(im)
            }))
            .filter((im) => Math.abs(im.x) <= lamLim);

          // Highlight active impulse-on-impulse collisions in green!
          if (s1.kind === 'freq-impulse') {
            ctx.save();
            for (const si of shiftedImps) {
              for (const b of s1.freqImpulses) {
                if (Math.abs(si.x - b.w) < 0.16) {
                  const px = mapX(b.w);
                  ctx.fillStyle = c.green + '33';
                  ctx.fillRect(px - 8, pad.t, 16, h - pad.t - pad.b);
                  ctx.strokeStyle = c.green;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.arc(px, mapY(0), 8, 0, TWO_PI);
                  ctx.stroke();
                }
              }
            }
            ctx.restore();
          }

          plotImpulses(ctx, mapX, mapY, shiftedImps);
          if (s1.kind !== 'freq-impulse') {
            ctx.save();
            ctx.fillStyle = c.green;
            for (const si of shiftedImps) {
              const hit = C.abs(s1.XFn(si.x));
              ctx.beginPath();
              ctx.arc(mapX(si.x), mapY(hit), 5, 0, TWO_PI);
              ctx.fill();
            }
            ctx.restore();
          }
        } else {
          plotCurve(ctx, mapX, mapY, -lamLim, lamLim, (lam) => C.abs(s2.XFn(wCur - lam)), c.red, 2.0, 260, [6, 4]);
        }
      }

      // BR: Emerging Y(ω) = (1/2π)(X1 * X2)(ω) (DYNAMIC)
      if (brC) {
        const { ctx, w, h } = setupCanvas(brC);
        clearCanvas(ctx, w, h, c);
        const wLim = axisInfo.wLim;
        const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, cache.yMin, cache.yMax, {
          xTicks: axisInfo.wTicks, xFormat: axisInfo.wFormat,
          xLabel: 'ω (rad/sn)',
          yLabel: cache.freqImps ? 'Y(ω) [Dürtüler]' : '|Y(ω)|'
        });

        if (cache.freqImps) {
          ctx.save();
          ctx.strokeStyle = c.green + '99';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(mapX(cm.slide), pad.t);
          ctx.lineTo(mapX(cm.slide), h - pad.b);
          ctx.stroke();
          ctx.restore();

          const items = cache.freqImps.map((im) => {
            const yVal = Math.abs(im.im) < 1e-3 ? im.re : (Math.abs(im.re) < 1e-3 ? -im.im : Math.hypot(im.re, im.im));
            const passed = im.w <= cm.slide + 0.15;
            return { x: im.w, y: yVal, color: passed ? c.green : c.purple + '88', label: fmtSpectrumPiLabel(im) };
          });
          plotImpulses(ctx, mapX, mapY, items);

          const yAxisPx = mapY(0);
          ctx.save();
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          for (const im of cache.freqImps) {
            const px = mapX(im.w);
            const yDir = signedImpulseY(im);
            const col = im.w <= cm.slide + 0.15 ? c.green : c.purple;
            const wLbl = axisInfo.isPi ? fmtPiFrac(im.w / PI) : fmtNum(im.w, 2);
            ctx.fillStyle = col;
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px, yAxisPx - 3);
            ctx.lineTo(px, yAxisPx + 3);
            ctx.stroke();
            if (yDir >= 0) {
              ctx.textBaseline = 'top';
              ctx.fillText(wLbl, px, yAxisPx + 5);
            } else {
              ctx.textBaseline = 'bottom';
              ctx.fillText(wLbl, px, yAxisPx - 5);
            }
          }
          ctx.restore();
        } else {
          ctx.save();
          ctx.strokeStyle = c.blue + '66';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          for (let i = 0; i < cache.xs.length; i++) {
            const px = mapX(cache.xs[i]), py = mapY(cache.ys[i]);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = c.green;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < cache.xs.length; i++) {
            if (cache.xs[i] > cm.slide) break;
            const px = mapX(cache.xs[i]), py = mapY(cache.ys[i]);
            if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
          }
          if (started && curVal !== null) ctx.lineTo(mapX(cm.slide), mapY(curVal));
          ctx.stroke();
          ctx.restore();

          if (curVal !== null) {
            ctx.save();
            ctx.fillStyle = c.green;
            ctx.beginPath();
            ctx.arc(mapX(cm.slide), mapY(curVal), 5.5, 0, TWO_PI);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    }
  }

  function animateCm(ts) {
    if (state.cm.lastTs === null) state.cm.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.cm.lastTs) / 1000);
    state.cm.lastTs = ts;
    const tabEl = document.getElementById('tab-ft');
    const tabActive = tabEl && tabEl.classList.contains('active');
    if (tabActive && state.mode === 'convmul' && state.cm.playing) {
      let lim = 5;
      if (state.cm.dir !== 'time-conv') {
        const s1 = makeConvSignal(state.cm.sig1, state.cm.p1, 0);
        const s2 = makeConvSignal(state.cm.sig2, state.cm.p2, state.cm.shift2);
        lim = getCmFreqAxis(s1, s2).wLim;
      }
      const span = 2 * lim;
      state.cm.slide += dt * state.cm.speed * (span / 7.5);
      if (state.cm.slide > lim) state.cm.slide = -lim;
      const sl = document.getElementById('cmSlide');
      if (sl) sl.value = state.cm.slide.toFixed(2);
      renderConvMul(true);
    }
    requestAnimationFrame(animateCm);
  }

  function render() {
    if (state.mode === 'forward') renderForward();
    else if (state.mode === 'inverse') renderInverse();
    else if (state.mode === 'bridge') renderBridge();
    else renderConvMul();
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('#ftModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('ftForwardView').classList.toggle('active', mode === 'forward');
    document.getElementById('ftInverseView').classList.toggle('active', mode === 'inverse');
    document.getElementById('ftBridgeView').classList.toggle('active', mode === 'bridge');
    document.getElementById('ftConvMulView').classList.toggle('active', mode === 'convmul');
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

    // Mode 4: Convolution <-> Multiplication listeners
    document.querySelectorAll('#cmDirSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.cm.dir = b.dataset.cmDir;
        state.cm.preset = '';
        state.cm.slide = state.cm.dir === 'time-conv' ? 0 : 0;
        syncCmControlsUI();
        renderConvMul();
      });
    });
    document.querySelectorAll('[data-cm-preset]').forEach((b) => {
      b.addEventListener('click', () => applyCmPreset(b.dataset.cmPreset));
    });
    document.getElementById('cmSig1').addEventListener('change', (e) => { state.cm.sig1 = e.target.value; state.cm.preset = ''; syncCmControlsUI(); renderConvMul(); });
    document.getElementById('cmSig2').addEventListener('change', (e) => { state.cm.sig2 = e.target.value; state.cm.preset = ''; syncCmControlsUI(); renderConvMul(); });
    document.getElementById('cmParam1').addEventListener('input', (e) => { state.cm.p1 = parseFloat(e.target.value); state.cm.preset = ''; renderConvMul(); });
    document.getElementById('cmParam2').addEventListener('input', (e) => { state.cm.p2 = parseFloat(e.target.value); state.cm.preset = ''; renderConvMul(); });
    document.getElementById('cmShift2').addEventListener('input', (e) => { state.cm.shift2 = parseFloat(e.target.value); state.cm.preset = ''; renderConvMul(); });
    document.getElementById('cmSlide').addEventListener('input', (e) => { state.cm.slide = parseFloat(e.target.value); renderConvMul(true); });
    document.getElementById('cmSpeed').addEventListener('input', (e) => {
      state.cm.speed = parseFloat(e.target.value);
      const spVal = document.getElementById('cmSpeedVal');
      if (spVal) spVal.textContent = `${state.cm.speed.toFixed(2)}x`;
    });
    document.getElementById('cmPlayBtn').addEventListener('click', (e) => {
      state.cm.playing = !state.cm.playing;
      state.cm.lastTs = null;
      e.target.textContent = state.cm.playing ? '⏸ Duraklat' : '▶ Oynat';
    });
    document.getElementById('cmResetBtn').addEventListener('click', () => {
      state.cm.playing = false;
      const playBtn = document.getElementById('cmPlayBtn');
      if (playBtn) playBtn.textContent = '▶ Oynat';
      const s1 = makeConvSignal(state.cm.sig1, state.cm.p1, 0);
      const s2 = makeConvSignal(state.cm.sig2, state.cm.p2, state.cm.shift2);
      state.cm.slide = state.cm.dir === 'time-conv' ? -5 : -getCmFreqAxis(s1, s2).wLim;
      syncCmControlsUI();
      renderConvMul(true);
    });

    render();
    requestAnimationFrame(animateCm);
  }

  SL.FourierTransformLab = {
    init, render, evalForwardPair, evalPartialInverseFT,
    makeConvSignal, evalTimeConvPoint, evalFreqConvPoint, convolveFreqImpulses, buildConvMulStepsHtml
  };
})();
