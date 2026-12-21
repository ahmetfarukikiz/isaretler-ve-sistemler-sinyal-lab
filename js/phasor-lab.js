/* ==========================================================================
   Tab 1: Interactive Phasor Lab (Single Re/Im + Phase Diff & Euler Pair)
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const {
    PI, TWO_PI, C, deg2rad, rad2deg, wrapDeg, formatPiAngle, fmtNum,
    fmtComplexRect, fmtComplexPolar,
    texInline, texBlock, texFrac, texAnglePi, texComplexFrac, texComplexPolar
  } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawArrow, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  const state = {
    mode: 'single', // 'single' | 'euler'
    playing: true,
    t: 0,
    speed: 0.6,
    showRe: true,
    showIm: false,
    showWave2: true,
    showSum: false,
    w1: { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 0 },
    w2: { fn: 'sin', amp: 1.0, omega: 2.0, phaseDeg: 0 },
    euler: { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 45, tipToTail: true },
    multi: {
      title: 'Örnek 4: cos(4t) + sin(6t)',
      style: 'cosine', // 'cosine' | 'euler'
      showTrail: true,
      maxN: 7,
      tSpan: TWO_PI,
      dc: 0,
      exId: 4,
      // List of positive-frequency Fourier pairs: { label, w, ak: {re, im}, color }
      // For real x(t): contribution = 2 * |ak| * cos(w*t + arg(ak)) = ak e^{j w t} + conj(ak) e^{-j w t}
      terms: [
        { label: 'k=±2 (cos 4t)', w: 4, ak: { re: 0.5, im: 0 }, colorKey: 'blue' },
        { label: 'k=±3 (sin 6t)', w: 6, ak: { re: 0, im: -0.5 }, colorKey: 'red' }
      ]
    },
    dragging: null // 'w1' | 'w2' | null
  };

  let circleGeom = { cx: 200, cy: 195, scale: 80 };
  let lastFrameTs = null;

  // Cosine-reference effective phase in degrees: sin(θ) = cos(θ - 90°)
  function effPhaseDeg(w) {
    return wrapDeg(w.fn === 'cos' ? w.phaseDeg : w.phaseDeg - 90);
  }

  function evalWave(w, t) {
    const arg = w.omega * t + deg2rad(w.phaseDeg);
    return w.amp * (w.fn === 'cos' ? Math.cos(arg) : Math.sin(arg));
  }

  function evalPhasor(w, t) {
    const ang = w.omega * t + deg2rad(effPhaseDeg(w));
    return { re: w.amp * Math.cos(ang), im: w.amp * Math.sin(ang), ang };
  }

  function formatWaveEq(w) {
    const aStr = Math.abs(w.amp - 1) < 1e-3 ? '' : fmtNum(w.amp, 2) + '·';
    const wStr = fmtNum(w.omega, 1) + 't';
    let pStr = '';
    if (Math.abs(w.phaseDeg) >= 0.5) {
      const sign = w.phaseDeg > 0 ? ' + ' : ' − ';
      pStr = sign + Math.abs(Math.round(w.phaseDeg)) + '°';
    }
    const piTxt = Math.abs(w.phaseDeg) >= 0.5 ? ` (${w.phaseDeg > 0 ? '+' : ''}${formatPiAngle(w.phaseDeg)})` : '';
    const cosEquivDeg = effPhaseDeg(w);
    const cosEquivStr = w.fn === 'sin'
      ? ` = ${aStr}cos(${wStr}${cosEquivDeg >= 0 ? ' + ' : ' − '}${Math.abs(Math.round(cosEquivDeg))}°)`
      : '';
    return {
      timeEq: `${aStr}${w.fn}(${wStr}${pStr})`,
      piTxt,
      cosEquivStr,
      phasorStr: `${fmtNum(w.amp, 2)}·e<sup>j(${fmtNum(cosEquivDeg, 0)}°)</sup>`
    };
  }

  // ---------- Rendering: Single Phasor Circle ----------
  function drawSingleCircle() {
    const canvas = document.getElementById('phasorCircleCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const maxAmp = Math.max(
      1.2,
      state.w1.amp,
      state.showWave2 ? state.w2.amp : 0,
      state.showSum ? (state.w1.amp + state.w2.amp) : 0
    );
    const radiusPx = Math.min(w, h) * 0.38;
    const scale = radiusPx / maxAmp;
    const cx = w * 0.5;
    const cy = h * 0.52;
    circleGeom = { cx, cy, scale };

    // Concentric reference circles
    ctx.save();
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    const rings = [0.5, 1.0, 1.5, 2.0, 3.0].filter((r) => r <= maxAmp + 0.05);
    for (const r of rings) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * scale, 0, TWO_PI);
      ctx.stroke();
      ctx.fillStyle = c.dim;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(fmtNum(r, 1), cx + r * scale + 3, cy - 4);
    }

    // Angle spokes every 45 deg
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = deg2rad(deg);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + maxAmp * scale * Math.cos(rad), cy - maxAmp * scale * Math.sin(rad));
      ctx.stroke();
    }

    // Re & Im Axes
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, cy);
    ctx.lineTo(w - 22, cy);
    ctx.moveTo(cx, 22);
    ctx.lineTo(cx, h - 22);
    ctx.stroke();

    ctx.fillStyle = c.green;
    ctx.font = '700 12px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Re (Gerçel)', w - 12, cy - 8);
    ctx.fillStyle = c.pink;
    ctx.textAlign = 'left';
    ctx.fillText('Im (Sanal)', cx + 8, 18);

    // Phasor circles for active waves
    const p1 = evalPhasor(state.w1, state.t);
    const x1 = cx + p1.re * scale;
    const y1 = cy - p1.im * scale;

    ctx.strokeStyle = c.blue + '44';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, state.w1.amp * scale, 0, TWO_PI);
    ctx.stroke();

    // Projections of Phasor 1 onto Re & Im axes
    if (state.showRe) {
      ctx.save();
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1, cy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 2);
      ctx.lineTo(x1, cy - 2);
      ctx.stroke();
      ctx.fillStyle = c.green;
      ctx.beginPath();
      ctx.arc(x1, cy - 2, 4.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    if (state.showIm) {
      ctx.save();
      ctx.strokeStyle = c.pink;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(cx, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, y1);
      ctx.stroke();
      ctx.fillStyle = c.pink;
      ctx.beginPath();
      ctx.arc(cx, y1, 4.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    // Wave 2 phasor & phase difference arc
    let p2 = null;
    if (state.showWave2) {
      p2 = evalPhasor(state.w2, state.t);
      const x2 = cx + p2.re * scale;
      const y2 = cy - p2.im * scale;

      ctx.strokeStyle = c.amber + '44';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, state.w2.amp * scale, 0, TWO_PI);
      ctx.stroke();

      // Re projection for wave 2 (clearly drawn as solid bar along Re axis, matching x2(t) = Re{z2(t)})
      ctx.save();
      ctx.strokeStyle = c.amber;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2, cy + 3);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 3);
      ctx.lineTo(x2, cy + 3);
      ctx.stroke();
      ctx.fillStyle = c.amber;
      ctx.beginPath();
      ctx.arc(x2, cy + 3, 4.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // Phase difference arc between Phasor 1 and Phasor 2
      const diffRad = SL.Math.wrapRad(p2.ang - p1.ang);
      if (Math.abs(diffRad) > 0.02) {
        const arcR = Math.min(state.w1.amp, state.w2.amp) * scale * 0.48;
        ctx.save();
        ctx.strokeStyle = c.purple;
        ctx.fillStyle = c.purple + '24';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        // Canvas y is inverted so angles are negated
        ctx.arc(cx, cy, arcR, -p1.ang, -(p1.ang + diffRad), diffRad > 0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, -p1.ang, -(p1.ang + diffRad), diffRad > 0);
        ctx.stroke();

        const midAng = p1.ang + diffRad / 2;
        ctx.fillStyle = c.purple;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Δφ=${Math.round(rad2deg(diffRad))}°`, cx + (arcR + 24) * Math.cos(midAng), cy - (arcR + 24) * Math.sin(midAng));
        ctx.restore();
      }

      drawArrow(ctx, cx, cy, x2, y2, c.amber, 2.8, 10);
      // Draggable handle 2
      ctx.fillStyle = c.amber;
      ctx.beginPath();
      ctx.arc(x2, y2, 6, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Sum phasor (x1 + x2)
    if (state.showSum && state.showWave2 && p2) {
      const psRe = p1.re + p2.re;
      const psIm = p1.im + p2.im;
      const xs = cx + psRe * scale;
      const ys = cy - psIm * scale;
      ctx.save();
      ctx.strokeStyle = c.purple + '66';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(xs, ys);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, cx, cy, xs, ys, c.purple, 2.6, 10);
    }

    // Draw Phasor 1 on top
    drawArrow(ctx, cx, cy, x1, y1, c.blue, 3.0, 10);
    ctx.fillStyle = c.blue;
    ctx.beginPath();
    ctx.arc(x1, y1, 6.5, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = c.bg;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Instantaneous readout badge top-left
    ctx.fillStyle = c.muted;
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`z₁(t) = ${fmtNum(p1.re, 2)} ${p1.im >= 0 ? '+' : '−'} j${fmtNum(Math.abs(p1.im), 2)}`, 10, 8);
    ctx.restore();
  }

  // ---------- Rendering: Single Mode Time Domain ----------
  function drawSingleTime() {
    const canvas = document.getElementById('phasorTimeCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    const tMax = TWO_PI;
    const maxY = Math.max(
      1.35,
      state.w1.amp * 1.15,
      state.showWave2 ? state.w2.amp * 1.15 : 0,
      state.showSum ? (state.w1.amp + state.w2.amp) * 1.15 : 0
    );

    const pad = { l: 46, r: 18, t: 22, b: 30 };
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, 0, tMax, -maxY, maxY, {
      xTicks: [0, PI / 2, PI, 1.5 * PI, TWO_PI],
      xFormat: (v) => {
        if (Math.abs(v) < 1e-3) return '0';
        if (Math.abs(v - PI / 2) < 1e-2) return 'π/2';
        if (Math.abs(v - PI) < 1e-2) return 'π';
        if (Math.abs(v - 1.5 * PI) < 1e-2) return '3π/2';
        return '2π';
      },
      xLabel: 't (sn)',
      yLabel: 'Genlik'
    });

    const p1Now = evalPhasor(state.w1, state.t);

    // Plot Im projection of Phasor 1 (90 deg shifted sin wave)
    if (state.showIm) {
      plotCurve(ctx, mapX, mapY, 0, tMax, (t) => evalPhasor(state.w1, t).im, c.pink, 2.0, 420, [6, 4]);
    }

    // Plot Re projection of Phasor 1 (active x1(t))
    if (state.showRe) {
      plotCurve(ctx, mapX, mapY, 0, tMax, (t) => evalPhasor(state.w1, t).re, c.blue, 2.7, 420);
    }

    // Plot Wave 2
    if (state.showWave2) {
      plotCurve(ctx, mapX, mapY, 0, tMax, (t) => evalWave(state.w2, t), c.amber, 2.5, 420);
    }

    // Plot Sum
    if (state.showSum && state.showWave2) {
      plotCurve(ctx, mapX, mapY, 0, tMax, (t) => evalWave(state.w1, t) + evalWave(state.w2, t), c.purple, 2.5, 420);
    }

    // Current time vertical cursor
    const tCur = ((state.t % tMax) + tMax) % tMax;
    const xCur = mapX(tCur);
    ctx.save();
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(xCur, pad.t);
    ctx.lineTo(xCur, h - pad.b);
    ctx.stroke();
    ctx.setLineDash([]);

    // Marker dots at t = tCur
    if (state.showRe) {
      const py = mapY(p1Now.re);
      ctx.fillStyle = c.green;
      ctx.beginPath();
      ctx.arc(xCur, py, 5.5, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (state.showIm) {
      const py = mapY(p1Now.im);
      ctx.fillStyle = c.pink;
      ctx.beginPath();
      ctx.arc(xCur, py, 5, 0, TWO_PI);
      ctx.fill();
    }
    if (state.showWave2) {
      const v2 = evalWave(state.w2, state.t);
      const py = mapY(v2);
      ctx.fillStyle = c.amber;
      ctx.beginPath();
      ctx.arc(xCur, py, 5.5, 0, TWO_PI);
      ctx.fill();
    }
    if (state.showSum && state.showWave2) {
      const vs = evalWave(state.w1, state.t) + evalWave(state.w2, state.t);
      ctx.fillStyle = c.purple;
      ctx.beginPath();
      ctx.arc(xCur, mapY(vs), 5.5, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Rendering: Euler Conjugate Pair Mode ----------
  function getEulerCoeffs() {
    const { fn, amp, phaseDeg } = state.euler;
    const phi = deg2rad(phaseDeg);
    if (fn === 'cos') {
      return {
        a1: C.fromPolar(amp / 2, phi),
        am1: C.fromPolar(amp / 2, -phi)
      };
    } else {
      // sin(w0 t + phi) = (e^{j phi}/(2j)) e^{j w0 t} - (e^{-j phi}/(2j)) e^{-j w0 t}
      // 1/(2j) = (1/2) e^{-j pi/2}
      return {
        a1: C.fromPolar(amp / 2, phi - PI / 2),
        am1: C.fromPolar(amp / 2, -(phi - PI / 2))
      };
    }
  }

  function drawEulerMode() {
    const { fn, amp, omega, phaseDeg, tipToTail } = state.euler;
    const { a1, am1 } = getEulerCoeffs();
    const rotP = C.fromPolar(1, omega * state.t);
    const rotM = C.fromPolar(1, -omega * state.t);
    const vPos = C.mul(a1, rotP);
    const vNeg = C.mul(am1, rotM);
    const vSum = C.add(vPos, vNeg); // Always real!

    // 1. Complex plane
    const cCanvas = document.getElementById('eulerPhasorCanvas');
    if (cCanvas) {
      const { ctx, w, h } = setupCanvas(cCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);

      const cx = w * 0.5;
      const cy = h * 0.52;
      const maxR = Math.max(1.2, amp * 1.15);
      const scale = (Math.min(w, h) * 0.4) / maxR;

      // Circles for half-amplitude & full amplitude
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, (amp / 2) * scale, 0, TWO_PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, amp * scale, 0, TWO_PI);
      ctx.stroke();

      // Axes
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, cy); ctx.lineTo(w - 20, cy);
      ctx.moveTo(cx, 20); ctx.lineTo(cx, h - 20);
      ctx.stroke();

      ctx.fillStyle = c.green;
      ctx.font = '700 12px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Re', w - 12, cy - 8);
      ctx.fillStyle = c.pink;
      ctx.textAlign = 'left';
      ctx.fillText('Im', cx + 8, 16);

      const pxP = cx + vPos.re * scale;
      const pyP = cy - vPos.im * scale;
      const pxM = cx + vNeg.re * scale;
      const pyM = cy - vNeg.im * scale;
      const pxS = cx + vSum.re * scale;
      const pyS = cy - vSum.im * scale;

      // Positive & Negative phasors from origin
      drawArrow(ctx, cx, cy, pxP, pyP, c.blue, 2.8, 9);
      drawArrow(ctx, cx, cy, pxM, pyM, c.amber, 2.8, 9);

      if (tipToTail) {
        // Dashed parallelogram completing sum onto Reel axis
        ctx.save();
        ctx.setLineDash([5, 4]);
        drawArrow(ctx, pxP, pyP, pxS, pyS, c.amber + 'cc', 2.0, 8);
        ctx.strokeStyle = c.blue + '66';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pxM, pyM);
        ctx.lineTo(pxS, pyS);
        ctx.stroke();
        ctx.restore();
      }

      // Resultant bar along Reel axis
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pxS, cy);
      ctx.stroke();

      ctx.fillStyle = c.green;
      ctx.beginPath();
      ctx.arc(pxS, cy, 6.5, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = c.muted;
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`v₊(t) = ${fmtComplexRect(vPos, 2)}`, 10, 14);
      ctx.fillText(`v₋(t) = ${fmtComplexRect(vNeg, 2)}`, 10, 30);
      ctx.fillStyle = c.green;
      ctx.fillText(`Toplam = ${fmtNum(vSum.re, 3)} + j0`, 10, 46);
      ctx.restore();
    }

    // 2. Euler Time canvas
    const tCanvas = document.getElementById('eulerTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const maxY = Math.max(1.2, amp * 1.25);
      const pad = { l: 42, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, 0, TWO_PI, -maxY, maxY, {
        xTicks: [0, PI / 2, PI, 1.5 * PI, TWO_PI],
        xFormat: (v) => v === 0 ? '0' : (Math.abs(v - PI) < 0.05 ? 'π' : (Math.abs(v - TWO_PI) < 0.05 ? '2π' : (Math.abs(v - PI / 2) < 0.05 ? 'π/2' : '3π/2'))),
        xLabel: 't (sn)',
        yLabel: 'x(t)'
      });
      const phi = deg2rad(phaseDeg);
      plotCurve(ctx, mapX, mapY, 0, TWO_PI, (t) => amp * (fn === 'cos' ? Math.cos(omega * t + phi) : Math.sin(omega * t + phi)), c.green, 2.5, 360);
      const tCur = ((state.t % TWO_PI) + TWO_PI) % TWO_PI;
      const xCur = mapX(tCur);
      ctx.save();
      ctx.strokeStyle = c.axis;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(xCur, pad.t); ctx.lineTo(xCur, h - pad.b); ctx.stroke();
      ctx.fillStyle = c.green;
      ctx.beginPath(); ctx.arc(xCur, mapY(vSum.re), 5.5, 0, TWO_PI); ctx.fill();
      ctx.restore();
    }

    // 3. Euler Spectrum X(w)
    const sCanvas = document.getElementById('eulerSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const wLim = Math.max(4, omega + 2);
      const maxMag = Math.max(PI, TWO_PI * C.abs(a1) * 1.35);
      const pad = { l: 46, r: 16, t: 18, b: 26 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -wLim, wLim, 0, maxMag, {
        xLabel: 'ω (rad/sn)',
        yLabel: '|X(ω)| = 2π|aₖ|'
      });
      const m1 = TWO_PI * C.abs(a1);
      const lblP = `2π|a₁|=${fmtNum(m1, 2)} (${Math.round(rad2deg(C.arg(a1)))}°)`;
      const lblM = `2π|a₋₁|=${fmtNum(m1, 2)} (${Math.round(rad2deg(C.arg(am1)))}°)`;
      plotImpulses(ctx, mapX, mapY, [
        { x: omega, y: m1, color: c.blue, label: lblP },
        { x: -omega, y: m1, color: c.amber, label: lblM }
      ]);
    }

    // Formula panel (KaTeX)
    const fPanel = document.getElementById('eulerFormulaPanel');
    if (fPanel) {
      const phTex = Math.abs(phaseDeg) < 0.5 ? '' : (phaseDeg > 0 ? ` + ${texAnglePi(phaseDeg)}` : ` - ${texAnglePi(Math.abs(phaseDeg))}`);
      const expP = Math.abs(phaseDeg) < 0.5 ? '' : (phaseDeg > 0 ? `e^{j${texAnglePi(phaseDeg)}}` : `e^{-j${texAnglePi(Math.abs(phaseDeg))}}`);
      const expM = Math.abs(phaseDeg) < 0.5 ? '' : (phaseDeg > 0 ? `e^{-j${texAnglePi(phaseDeg)}}` : `e^{j${texAnglePi(Math.abs(phaseDeg))}}`);
      const aPre = Math.abs(amp - 1) < 1e-3 ? '' : texFrac(amp);
      const eqTex = fn === 'cos'
        ? `x(t) = ${aPre}\\cos(${omega}t${phTex}) = ${texFrac(amp / 2)}${expP}\\,e^{+j${omega}t} + ${texFrac(amp / 2)}${expM}\\,e^{-j${omega}t}`
        : `x(t) = ${aPre}\\sin(${omega}t${phTex}) = \\frac{${aPre || '1'}${expP}}{2j}\\,e^{+j${omega}t} - \\frac{${aPre || '1'}${expM}}{2j}\\,e^{-j${omega}t}`;
      const coeffTex = `a_1 = ${texComplexFrac(a1)} = ${texComplexPolar(a1)}, \\qquad a_{-1} = ${texComplexFrac(am1)} = ${texComplexPolar(am1)}`;
      fPanel.innerHTML = texBlock(eqTex) + texBlock(coeffTex);
    }
  }

  // ---------- UI Text Updates ----------
  function formatWaveTex(w, idx) {
    const aPre = Math.abs(w.amp - 1) < 1e-3 ? '' : texFrac(w.amp);
    const wStr = `${fmtNum(w.omega, 1)}t`;
    const pTerm = Math.abs(w.phaseDeg) < 0.5 ? '' : (w.phaseDeg > 0 ? ` + ${Math.round(w.phaseDeg)}^\\circ` : ` - ${Math.abs(Math.round(w.phaseDeg))}^\\circ`);
    const cosDeg = Math.round(effPhaseDeg(w));
    const cosTerm = Math.abs(cosDeg) < 0.5 ? '' : (cosDeg > 0 ? ` + ${cosDeg}^\\circ` : ` - ${Math.abs(cosDeg)}^\\circ`);
    const eq = w.fn === 'sin'
      ? `x_${idx}(t) = ${aPre}\\sin(${wStr}${pTerm}) = ${aPre}\\cos(${wStr}${cosTerm})`
      : `x_${idx}(t) = ${aPre}\\cos(${wStr}${pTerm})`;
    const ph = `X_${idx} = ${texFrac(w.amp)}\\,e^{${cosDeg >= 0 ? '' : '-'}j${Math.abs(cosDeg)}^\\circ}, \\quad T_${idx} = ${fmtNum(TWO_PI / w.omega, 2)}\\ \\text{sn}`;
    return { eq, ph };
  }

  function updateSingleReadouts() {
    const t1 = formatWaveTex(state.w1, 1);
    const t2 = formatWaveTex(state.w2, 2);
    const w1Box = document.getElementById('w1FormulaBox');
    const w2Box = document.getElementById('w2FormulaBox');
    if (w1Box) {
      w1Box.innerHTML = `<div>${texInline(t1.eq)}</div><div style="margin-top:6px;">${texInline(t1.ph)}</div>`;
    }
    if (w2Box) {
      w2Box.innerHTML = `<div>${texInline(t2.eq)}</div><div style="margin-top:6px;">${texInline(t2.ph)}</div>`;
    }

    // Metrics bar
    const p1 = evalPhasor(state.w1, state.t);
    const v2 = evalWave(state.w2, state.t);
    const diffDeg = wrapDeg(effPhaseDeg(state.w2) - effPhaseDeg(state.w1));
    const mBar = document.getElementById('phasorMetricsBar');
    if (mBar) {
      mBar.innerHTML = `
        <div class="metric-item"><div class="m-lbl">${texInline('x_1(t) = \\operatorname{Re}\\{z_1\\}')}</div><div class="m-val" style="color:var(--green)">${fmtNum(p1.re, 3)}</div></div>
        <div class="metric-item"><div class="m-lbl">${texInline('x_2(t) = \\operatorname{Re}\\{z_2\\}')}</div><div class="m-val" style="color:var(--amber)">${fmtNum(v2, 3)}</div></div>
        <div class="metric-item"><div class="m-lbl">${texInline('\\operatorname{Im}\\{z_1\\}')} (Sanal)</div><div class="m-val" style="color:var(--pink)">${fmtNum(p1.im, 3)}</div></div>
        <div class="metric-item"><div class="m-lbl">Faz Farkı ${texInline('\\Delta\\varphi\\ (t=0)')}</div><div class="m-val" style="color:var(--purple)">${Math.round(diffDeg)}° (${formatPiAngle(diffDeg)})</div></div>
      `;
    }

    // Summary card
    const summary = document.getElementById('phaseRelationSummary');
    if (summary) {
      const sameFreq = Math.abs(state.w1.omega - state.w2.omega) < 1e-3;
      let leadText;
      if (!sameFreq) {
        leadText = `Frekanslar farklı (${texInline('\\omega_1=' + state.w1.omega + ',\\ \\omega_2=' + state.w2.omega)}) olduğundan faz farkı zamana göre sürekli değişir: ${texInline('\\Delta\\theta(t) = ' + fmtNum(state.w2.omega - state.w1.omega, 1) + 't + ' + Math.round(diffDeg) + '^\\circ')}.`;
      } else if (Math.abs(diffDeg) < 1) {
        leadText = `Dalgalar <strong>Aynı Fazda (In-Phase)</strong> — tepeler ve sıfır geçişleri çakışır.`;
      } else if (Math.abs(Math.abs(diffDeg) - 180) < 1) {
        leadText = `Dalgalar <strong>Ters Fazda (${texInline('180^\\circ / \\pi')})</strong> — biri tepe yaparken diğeri çukur yapar.`;
      } else if (diffDeg > 0) {
        leadText = `<strong>Dalga 2, Dalga 1'den ${Math.round(diffDeg)}° (${formatPiAngle(diffDeg)}) İLERİDE (Leading)</strong> — zaman grafiğinde sola kaymış olarak daha erken tepeye ulaşır.`;
      } else {
        leadText = `<strong>Dalga 2, Dalga 1'den ${Math.round(Math.abs(diffDeg))}° (${formatPiAngle(Math.abs(diffDeg))}) GERİDE (Lagging)</strong> — zaman grafiğinde sağa kaymış olarak daha geç tepeye ulaşır.`;
      }

      const dtStr = sameFreq
        ? `${fmtNum(Math.abs(deg2rad(diffDeg)) / state.w1.omega, 3)} sn (${fmtNum((Math.abs(diffDeg) / 360) * 100, 1)}% periyot)`
        : `Değişken (${texInline('\\omega_1 \\neq \\omega_2')})`;

      const sumPhasor = C.add(C.fromPolar(state.w1.amp, deg2rad(effPhaseDeg(state.w1))), C.fromPolar(state.w2.amp, deg2rad(effPhaseDeg(state.w2))));
      const sumDeg = rad2deg(C.arg(sumPhasor));
      const sumSign = sumDeg >= 0 ? '+' : '-';
      const sumText = sameFreq
        ? texInline(`x_1(t) + x_2(t) = ${texFrac(C.abs(sumPhasor))}\\cos\\!\\left(${fmtNum(state.w1.omega, 1)}t ${sumSign} ${fmtNum(Math.abs(sumDeg), 1)}^\\circ\\right)`)
        : 'Farklı frekansların toplamı tek bir sinüsoid değildir (vuru / bileşik periyodik işaret oluşur).';

      summary.innerHTML = `
        <div class="insight-pill"><strong>İleri / Geri Faz Durumu</strong>${leadText}</div>
        <div class="insight-pill"><strong>Zaman Kayması ${texInline('|\\Delta t| = |\\Delta\\varphi| / \\omega')}</strong><div>${dtStr}</div><small>Kosinüs referanslı fazör gösteriminde hem cos hem sin için <strong>Re</strong> izdüşümü alınır: ${texInline('\\sin(\\theta) = \\cos(\\theta - 90^\\circ)')}. İsterseniz ${texInline('\\operatorname{Im}\\{z_1\\}')} kutucuğuyla sanal bileşeni ayrıca açabilirsiniz.</small></div>
        <div class="insight-pill"><strong>Fazör Toplamı (${texInline('x_1 + x_2')})</strong><div>${sumText}</div></div>
      `;
    }
  }

  // ---------- Rendering: Multi-Harmonic Phasor Chain (Epicycle — All Slide 10 Examples) ----------
  function buildMultiExamplePreset(exId, maxN = 7) {
    const id = parseInt(exId, 10);
    if (id === 1) {
      return {
        exId: 1, title: 'Örnek 1: cos(2t)', dc: 0, tSpan: TWO_PI, hasN: false,
        terms: [{ label: 'k=±1 (ω=2)', w: 2, ak: { re: 0.5, im: 0 }, colorKey: 'blue' }]
      };
    }
    if (id === 2) {
      return {
        exId: 2, title: 'Örnek 2: sin(2t)', dc: 0, tSpan: TWO_PI, hasN: false,
        terms: [{ label: 'k=±1 (ω=2)', w: 2, ak: { re: 0, im: -0.5 }, colorKey: 'pink' }]
      };
    }
    if (id === 3) {
      return {
        exId: 3, title: 'Örnek 3: sin(2t + π/4)', dc: 0, tSpan: TWO_PI, hasN: false,
        terms: [{ label: 'k=±1 (ω=2, −45°)', w: 2, ak: C.fromPolar(0.5, -PI / 4), colorKey: 'green' }]
      };
    }
    if (id === 4) {
      return {
        exId: 4, title: 'Örnek 4: cos(4t) + sin(6t)', dc: 0, tSpan: TWO_PI, hasN: false,
        terms: [
          { label: 'k=±2 (cos 4t)', w: 4, ak: { re: 0.5, im: 0 }, colorKey: 'blue' },
          { label: 'k=±3 (sin 6t)', w: 6, ak: { re: 0, im: -0.5 }, colorKey: 'red' }
        ]
      };
    }
    if (id === 5) {
      return {
        exId: 5, title: 'Örnek 5: sin²(2t) = ½ − ½cos(4t)', dc: 0.5, tSpan: TWO_PI, hasN: false,
        terms: [{ label: 'k=±1 (ω₀=4)', w: 4, ak: { re: -0.25, im: 0 }, colorKey: 'blue' }]
      };
    }
    if (id === 6) {
      return {
        exId: 6, title: 'Örnek 6: Sentez (ω₀ = 2π)', dc: 1.0, tSpan: 2.0, hasN: false,
        terms: [
          { label: 'k=±1 (2π)', w: TWO_PI, ak: { re: 0.25, im: 0 }, colorKey: 'red' },
          { label: 'k=±2 (4π)', w: 4 * PI, ak: { re: 1 / 3, im: 0 }, colorKey: 'green' },
          { label: 'k=±4 (8π)', w: 8 * PI, ak: { re: 0.5, im: 0 }, colorKey: 'blue' }
        ]
      };
    }
    if (id === 7) {
      const a1 = C.make(-0.5 * Math.cos(PI / 4), -0.5 - 0.5 * Math.sin(PI / 4));
      return {
        exId: 7, title: 'Örnek 7: 1 + sin(t) + 2cos(2t) − cos(t+π/4)', dc: 1.0, tSpan: TWO_PI, hasN: false,
        terms: [
          { label: 'k=±1 (0.924∠−112.5°)', w: 1, ak: a1, colorKey: 'purple' },
          { label: 'k=±2 (2cos 2t)', w: 2, ak: { re: 1.0, im: 0 }, colorKey: 'blue' }
        ]
      };
    }
    if (id === 8) {
      const T = 4, T1 = 1, w0 = TWO_PI / T;
      const terms = [];
      const cols = ['blue', 'green', 'purple', 'pink', 'red', 'amber'];
      for (let k = 1; k <= maxN; k++) {
        const ak = Math.sin((k * TWO_PI * T1) / T) / (PI * k);
        if (Math.abs(ak) > 1e-4) {
          terms.push({ label: `k=±${k}`, w: k * w0, ak: { re: ak, im: 0 }, colorKey: cols[(k - 1) % cols.length] });
        }
      }
      return { exId: 8, title: `Örnek 8: Dikdörtgen Darbe (T=4T₁, N=${maxN})`, dc: 0.5, tSpan: 4.0, hasN: true, terms };
    }
    // Örnek 9: Impulse train
    const T = 2, w0 = TWO_PI / T;
    const terms = [];
    const cols = ['green', 'blue', 'purple', 'pink', 'red', 'amber'];
    const nUse = Math.min(maxN, 12);
    for (let k = 1; k <= nUse; k++) {
      terms.push({ label: `k=±${k}`, w: k * w0, ak: { re: 1 / T, im: 0 }, colorKey: cols[(k - 1) % cols.length] });
    }
    return { exId: 9, title: `Örnek 9: Dürtü Katarı (T=2, N=${nUse})`, dc: 1 / T, tSpan: 4.0, hasN: true, terms };
  }

  function applyMultiConfig(cfg) {
    state.multi.exId = cfg.exId || 0;
    state.multi.title = cfg.title || 'Çoklu Harmonik Fazör';
    state.multi.dc = cfg.dc || 0;
    state.multi.tSpan = cfg.tSpan || TWO_PI;
    state.multi.terms = cfg.terms || [];
    state.multi.hasN = !!cfg.hasN;

    const titleEl = document.getElementById('multiTitle');
    if (titleEl) titleEl.textContent = state.multi.title;
    const nWrap = document.getElementById('multiNWrap');
    if (nWrap) nWrap.style.display = state.multi.hasN ? 'flex' : 'none';
    document.querySelectorAll('#multiExampleBar .chip').forEach((b) => {
      b.classList.toggle('active-chip', parseInt(b.dataset.multiEx, 10) === state.multi.exId);
    });
  }

  function evalMultiTip(m, t) {
    let re = m.dc;
    let im = 0;
    for (const term of m.terms) {
      const ang = term.w * t;
      const rotP = C.fromPolar(1, ang);
      const vp = C.mul(term.ak, rotP);
      if (m.style === 'cosine') {
        re += 2 * vp.re;
        im += 2 * vp.im;
      } else {
        const vm = C.mul(C.conj(term.ak), C.fromPolar(1, -ang));
        re += vp.re + vm.re;
        im += vp.im + vm.im; // cancels to 0
      }
    }
    return { re, im };
  }

  function drawMultiMode() {
    const m = state.multi;
    const c = getThemeColors();
    const tCur = ((state.t % m.tSpan) + m.tSpan) % m.tSpan;

    // Max possible radius for auto-scaling
    let maxR = Math.abs(m.dc) + 0.3;
    for (const term of m.terms) maxR += 2 * C.abs(term.ak);
    maxR = Math.max(1.3, maxR * 1.08);

    // 1. Epicycle Complex Plane
    const pCanvas = document.getElementById('multiPhasorCanvas');
    if (pCanvas) {
      const { ctx, w, h } = setupCanvas(pCanvas);
      clearCanvas(ctx, w, h, c);
      const cx = w * 0.5;
      const cy = h * 0.52;
      const scale = (Math.min(w, h) * 0.40) / maxR;

      // Axes
      ctx.save();
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(18, cy); ctx.lineTo(w - 18, cy);
      ctx.moveTo(cx, 18); ctx.lineTo(cx, h - 18);
      ctx.stroke();

      ctx.fillStyle = c.green;
      ctx.font = '700 11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Re (Gerçel)', w - 10, cy - 7);
      ctx.fillStyle = c.pink;
      ctx.textAlign = 'left';
      ctx.fillText('Im (Sanal)', cx + 7, 16);

      // Orbit trail of tip in cosine chain mode
      if (m.showTrail && m.style === 'cosine') {
        ctx.save();
        ctx.strokeStyle = c.purple + '55';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const trailSteps = 220;
        for (let i = 0; i <= trailSteps; i++) {
          const tt = (i / trailSteps) * m.tSpan;
          const pt = evalMultiTip(m, tt);
          const sx = cx + pt.re * scale;
          const sy = cy - pt.im * scale;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Chain vectors tip-to-tail
      let curRe = 0;
      let curIm = 0;

      // DC vector
      if (Math.abs(m.dc) > 1e-4) {
        const nx = cx + m.dc * scale;
        drawArrow(ctx, cx, cy, nx, cy, c.amber, 2.8, 8);
        curRe = m.dc;
      }

      for (const term of m.terms) {
        const col = c[term.colorKey] || c.blue;
        const ang = term.w * tCur;
        const mag = C.abs(term.ak);
        if (mag < 1e-4) continue;

        if (m.style === 'cosine') {
          const v = C.scale(C.mul(term.ak, C.fromPolar(1, ang)), 2);
          const sx0 = cx + curRe * scale;
          const sy0 = cy - curIm * scale;
          const sx1 = cx + (curRe + v.re) * scale;
          const sy1 = cy - (curIm + v.im) * scale;
          // Guide circle
          ctx.strokeStyle = col + '33';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx0, sy0, 2 * mag * scale, 0, TWO_PI);
          ctx.stroke();
          drawArrow(ctx, sx0, sy0, sx1, sy1, col, 2.3, 8);
          curRe += v.re;
          curIm += v.im;
        } else {
          // Euler conjugate pair: first +k (CCW), then -k (CW)
          const vp = C.mul(term.ak, C.fromPolar(1, ang));
          const vm = C.mul(C.conj(term.ak), C.fromPolar(1, -ang));
          const sx0 = cx + curRe * scale;
          const sy0 = cy - curIm * scale;
          const sxM = cx + (curRe + vp.re) * scale;
          const syM = cy - (curIm + vp.im) * scale;
          const sx1 = cx + (curRe + vp.re + vm.re) * scale;
          const sy1 = cy - (curIm + vp.im + vm.im) * scale;
          ctx.strokeStyle = col + '28';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(sx0, sy0, mag * scale, 0, TWO_PI); ctx.stroke();
          drawArrow(ctx, sx0, sy0, sxM, syM, col, 2.1, 7);
          drawArrow(ctx, sxM, syM, sx1, sy1, col + 'bb', 2.0, 7);
          curRe += vp.re + vm.re;
          curIm += vp.im + vm.im;
        }
      }

      // Drop projection onto Re axis & highlight final value x(t)
      const tipX = cx + curRe * scale;
      const tipY = cy - curIm * scale;
      if (Math.abs(curIm) > 1e-3) {
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX, cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tipX, cy);
      ctx.stroke();

      ctx.fillStyle = c.green;
      ctx.beginPath();
      ctx.arc(tipX, cy, 6.2, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = c.green;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`x(t) = Re{uç} = ${fmtNum(curRe, 3)}`, 10, 14);
      ctx.fillStyle = c.muted;
      ctx.fillText(`Im{uç} = ${fmtNum(curIm, 3)} (${m.style === 'euler' ? '±k sadeleşti = 0!' : 'sanal bileşen'})`, 10, 30);
      ctx.restore();
    }

    // 2. Time-Domain Canvas
    const tCanvas = document.getElementById('multiTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      clearCanvas(ctx, w, h, c);
      let yMax = Math.max(1.3, Math.abs(m.dc) + 0.5);
      for (const term of m.terms) yMax += 2 * C.abs(term.ak);
      yMax = Math.min(maxR * 1.05, yMax * 1.12);
      const pad = { l: 46, r: 16, t: 20, b: 28 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, 0, m.tSpan, -yMax, yMax, {
        xLabel: 't (sn)',
        yLabel: 'x(t) = Re{Σ fazör}'
      });

      const evalX = (t) => evalMultiTip(m, t).re;
      plotCurve(ctx, mapX, mapY, 0, m.tSpan, evalX, c.green, 2.6, 460);

      const xCur = mapX(tCur);
      const yCur = mapY(evalX(tCur));
      ctx.save();
      ctx.strokeStyle = c.axis;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(xCur, pad.t); ctx.lineTo(xCur, h - pad.b); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = c.green;
      ctx.beginPath(); ctx.arc(xCur, yCur, 6, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = c.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Info box
    const infoBox = document.getElementById('multiInfoBox');
    if (infoBox) {
      const activeList = m.terms.slice(0, 6).map((tr) => {
        const magTex = texFrac(C.abs(tr.ak));
        const deg = Math.round(rad2deg(C.arg(tr.ak)));
        return `<span class="badge-val" style="margin:3px 6px 3px 0;">${tr.label}: ${texInline(`|a_k| = ${magTex},\\ \\angle ${deg}^\\circ`)}</span>`;
      }).join('');
      const more = m.terms.length > 6 ? `<span class="hint"> +${m.terms.length - 6} harmonik daha</span>` : '';
      infoBox.innerHTML =
        `<div><strong>Aktif Örnek:</strong> ${m.title} &nbsp;·&nbsp; ${texInline(`a_0 = ${texFrac(m.dc)}`)} &nbsp;·&nbsp; ${texInline(`t = ${tCur.toFixed(2)}\\ \\text{sn}`)}</div>` +
        `<div style="margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;">${activeList}${more}</div>`;
    }
  }

  function render() {
    const tSlider = document.getElementById('phTimeSlider');
    const tVal = document.getElementById('phTimeVal');
    const span = state.mode === 'multi' ? state.multi.tSpan : TWO_PI;
    const tMod = ((state.t % span) + span) % span;
    if (tSlider) {
      tSlider.max = span.toFixed(4);
      tSlider.value = tMod.toFixed(3);
    }
    if (tVal) tVal.textContent = `${tMod.toFixed(2)} sn`;

    if (state.mode === 'single') {
      drawSingleCircle();
      drawSingleTime();
      updateSingleReadouts();
    } else if (state.mode === 'euler') {
      drawEulerMode();
    } else {
      drawMultiMode();
    }
  }

  function syncSlidersFromState() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    setVal('w1Amp', state.w1.amp); setTxt('w1AmpVal', state.w1.amp.toFixed(2));
    setVal('w1Omega', state.w1.omega); setTxt('w1OmegaVal', state.w1.omega.toFixed(1));
    setVal('w1Phase', state.w1.phaseDeg); setTxt('w1PhaseVal', `${Math.round(state.w1.phaseDeg)}° (${formatPiAngle(state.w1.phaseDeg)})`);

    setVal('w2Amp', state.w2.amp); setTxt('w2AmpVal', state.w2.amp.toFixed(2));
    setVal('w2Omega', state.w2.omega); setTxt('w2OmegaVal', state.w2.omega.toFixed(1));
    setVal('w2Phase', state.w2.phaseDeg); setTxt('w2PhaseVal', `${Math.round(state.w2.phaseDeg)}° (${formatPiAngle(state.w2.phaseDeg)})`);

    setVal('euAmp', state.euler.amp); setTxt('euAmpVal', state.euler.amp.toFixed(1));
    setVal('euOmega', state.euler.omega); setTxt('euOmegaVal', `${state.euler.omega} rad/sn`);
    setVal('euPhase', state.euler.phaseDeg); setTxt('euPhaseVal', `${Math.round(state.euler.phaseDeg)}° (${formatPiAngle(state.euler.phaseDeg)})`);

    document.querySelectorAll('#w1FuncSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.fn === state.w1.fn));
    document.querySelectorAll('#w2FuncSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.fn === state.w2.fn));
    document.querySelectorAll('#euFuncSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.fn === state.euler.fn));
  }

  function applyPreset(name) {
    state.showWave2 = true;
    const chk2 = document.getElementById('phShowWave2');
    if (chk2) chk2.checked = true;
    if (name === 'cos-sin') {
      state.w1 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 0 };
      state.w2 = { fn: 'sin', amp: 1.0, omega: 2.0, phaseDeg: 0 };
    } else if (name === 'in-phase') {
      state.w1 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 30 };
      state.w2 = { fn: 'cos', amp: 0.75, omega: 2.0, phaseDeg: 30 };
    } else if (name === 'anti-phase') {
      state.w1 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 0 };
      state.w2 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 180 };
    } else if (name === 'lead-45') {
      state.w1 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 0 };
      state.w2 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 45 };
    } else if (name === 'lag-60') {
      state.w1 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: 0 };
      state.w2 = { fn: 'cos', amp: 1.0, omega: 2.0, phaseDeg: -60 };
    } else if (name === 'l10-ex3') {
      state.w1 = { fn: 'sin', amp: 1.0, omega: 2.0, phaseDeg: 0 };
      state.w2 = { fn: 'sin', amp: 1.0, omega: 2.0, phaseDeg: 45 };
    }
    syncSlidersFromState();
    render();
  }

  // External helper so Slide 10 Examples tab can open ANY example (1–9) in Phasor Lab
  function loadFromExample(cfg) {
    if (cfg.mode === 'multi') {
      applyMultiConfig(cfg);
      setMode('multi');
    } else if (cfg.mode === 'euler') {
      setMode('euler');
      state.euler.fn = cfg.fn || 'cos';
      state.euler.amp = cfg.amp || 1.0;
      state.euler.omega = cfg.omega || 2.0;
      state.euler.phaseDeg = cfg.phaseDeg || 0;
    } else {
      setMode('single');
      if (cfg.w1) state.w1 = { ...state.w1, ...cfg.w1 };
      if (cfg.w2) {
        state.w2 = { ...state.w2, ...cfg.w2 };
        state.showWave2 = true;
        const chk2 = document.getElementById('phShowWave2');
        if (chk2) chk2.checked = true;
      }
      if (cfg.showSum !== undefined) {
        state.showSum = !!cfg.showSum;
        const chkS = document.getElementById('phShowSum');
        if (chkS) chkS.checked = state.showSum;
      }
    }
    syncSlidersFromState();
    render();
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('#phasorModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('phasorSingleView').classList.toggle('active', mode === 'single');
    document.getElementById('phasorEulerView').classList.toggle('active', mode === 'euler');
    document.getElementById('phasorMultiView').classList.toggle('active', mode === 'multi');
    render();
  }

  function togglePlay() {
    state.playing = !state.playing;
    const btn = document.getElementById('phPlayBtn');
    if (btn) btn.textContent = state.playing ? '⏸ Duraklat' : '▶ Oynat';
  }

  function setupDragging() {
    const canvas = document.getElementById('phasorCircleCanvas');
    if (!canvas) return;
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const pos = getPos(e);
      const { cx, cy, scale } = circleGeom;
      const p1 = evalPhasor(state.w1, state.t);
      const d1 = Math.hypot(pos.x - (cx + p1.re * scale), pos.y - (cy - p1.im * scale));
      let d2 = Infinity;
      if (state.showWave2) {
        const p2 = evalPhasor(state.w2, state.t);
        d2 = Math.hypot(pos.x - (cx + p2.re * scale), pos.y - (cy - p2.im * scale));
      }
      if (d1 < 22 && d1 <= d2) state.dragging = 'w1';
      else if (d2 < 22) state.dragging = 'w2';
      if (state.dragging) canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const pos = getPos(e);
      const { cx, cy, scale } = circleGeom;
      const re = (pos.x - cx) / scale;
      const im = -(pos.y - cy) / scale;
      const amp = Math.max(0.2, Math.min(2.0, Math.round(Math.hypot(re, im) * 20) / 20));
      const curAngDeg = rad2deg(Math.atan2(im, re));
      const wObj = state[state.dragging];
      const baseEffDeg = wrapDeg(curAngDeg - rad2deg(wObj.omega * state.t));
      wObj.amp = amp;
      wObj.phaseDeg = Math.round(wrapDeg(wObj.fn === 'cos' ? baseEffDeg : baseEffDeg + 90));
      syncSlidersFromState();
      render();
    });
    const endDrag = () => { state.dragging = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  function animate(ts) {
    if (lastFrameTs === null) lastFrameTs = ts;
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;
    const tabActive = document.getElementById('tab-phasor').classList.contains('active');
    if (tabActive && state.playing && !state.dragging) {
      const span = state.mode === 'multi' ? state.multi.tSpan : TWO_PI;
      const speedScale = state.mode === 'multi' ? state.speed * (span / TWO_PI) : state.speed;
      state.t = (state.t + dt * speedScale) % span;
      render();
    }
    requestAnimationFrame(animate);
  }

  function init() {
    // Mode switch
    document.querySelectorAll('#phasorModeSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    // Playback buttons
    document.getElementById('phPlayBtn').addEventListener('click', togglePlay);
    document.getElementById('phResetBtn').addEventListener('click', () => { state.t = 0; render(); });
    document.getElementById('phStepBtn').addEventListener('click', () => {
      state.playing = false;
      document.getElementById('phPlayBtn').textContent = '▶ Oynat';
      const wRef = state.mode === 'single' ? state.w1.omega : state.euler.omega;
      state.t = (state.t + deg2rad(15) / Math.max(0.5, wRef)) % TWO_PI;
      render();
    });

    document.getElementById('phTimeSlider').addEventListener('input', (e) => {
      state.t = parseFloat(e.target.value);
      render();
    });
    document.getElementById('phSpeedSlider').addEventListener('input', (e) => {
      state.speed = parseFloat(e.target.value);
      document.getElementById('phSpeedVal').textContent = `${state.speed.toFixed(2)}x`;
    });

    // Checkboxes
    document.getElementById('phShowRe').addEventListener('change', (e) => { state.showRe = e.target.checked; render(); });
    document.getElementById('phShowIm').addEventListener('change', (e) => { state.showIm = e.target.checked; render(); });
    document.getElementById('phShowWave2').addEventListener('change', (e) => { state.showWave2 = e.target.checked; render(); });
    document.getElementById('phShowSum').addEventListener('change', (e) => { state.showSum = e.target.checked; render(); });
    document.getElementById('euTipToTail').addEventListener('change', (e) => { state.euler.tipToTail = e.target.checked; render(); });

    // Presets
    document.querySelectorAll('[data-ph-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.phPreset));
    });

    // Wave 1 & Wave 2 inputs
    const bindWave = (prefix, obj) => {
      document.getElementById(prefix + 'Amp').addEventListener('input', (e) => {
        obj.amp = parseFloat(e.target.value); syncSlidersFromState(); render();
      });
      document.getElementById(prefix + 'Omega').addEventListener('input', (e) => {
        obj.omega = parseFloat(e.target.value); syncSlidersFromState(); render();
      });
      document.getElementById(prefix + 'Phase').addEventListener('input', (e) => {
        obj.phaseDeg = parseFloat(e.target.value); syncSlidersFromState(); render();
      });
      document.querySelectorAll(`#${prefix}FuncSwitch .seg-btn`).forEach((b) => {
        b.addEventListener('click', () => { obj.fn = b.dataset.fn; syncSlidersFromState(); render(); });
      });
    };
    bindWave('w1', state.w1);
    bindWave('w2', state.w2);

    // Euler controls
    document.querySelectorAll('#euFuncSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => { state.euler.fn = b.dataset.fn; syncSlidersFromState(); render(); });
    });
    document.getElementById('euAmp').addEventListener('input', (e) => {
      state.euler.amp = parseFloat(e.target.value); syncSlidersFromState(); render();
    });
    document.getElementById('euOmega').addEventListener('input', (e) => {
      state.euler.omega = parseFloat(e.target.value); syncSlidersFromState(); render();
    });
    document.getElementById('euPhase').addEventListener('input', (e) => {
      state.euler.phaseDeg = parseFloat(e.target.value); syncSlidersFromState(); render();
    });

    // Multi-harmonic (Epicycle) controls
    document.querySelectorAll('#multiExampleBar [data-multi-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyMultiConfig(buildMultiExamplePreset(btn.dataset.multiEx, state.multi.maxN));
        render();
      });
    });
    document.querySelectorAll('#multiStyleSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.multi.style = b.dataset.style;
        document.querySelectorAll('#multiStyleSwitch .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        render();
      });
    });
    document.getElementById('multiShowTrail').addEventListener('change', (e) => {
      state.multi.showTrail = e.target.checked; render();
    });
    document.getElementById('multiNSlider').addEventListener('input', (e) => {
      state.multi.maxN = parseInt(e.target.value, 10);
      document.getElementById('multiNVal').textContent = state.multi.maxN;
      if (state.multi.exId === 8 || state.multi.exId === 9) {
        applyMultiConfig(buildMultiExamplePreset(state.multi.exId, state.multi.maxN));
      }
      render();
    });

    applyMultiConfig(buildMultiExamplePreset(4, state.multi.maxN));
    setupDragging();
    syncSlidersFromState();
    render();
    requestAnimationFrame(animate);
  }

  SL.PhasorLab = { init, render, togglePlay, loadFromExample };
})();
