/* ==========================================================================
   Math & Canvas Engine — window.SinyalLab.Math / Draw
   Offline complex arithmetic, Fourier analysis/transform, and HiDPI plotting
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});

  const PI = Math.PI;
  const TWO_PI = 2 * Math.PI;

  // ---------- Complex Numbers ----------
  const C = {
    make(re, im = 0) { return { re, im }; },
    fromPolar(mag, rad) { return { re: mag * Math.cos(rad), im: mag * Math.sin(rad) }; },
    add(a, b) { return { re: a.re + b.re, im: a.im + b.im }; },
    sub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; },
    mul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; },
    scale(a, s) { return { re: a.re * s, im: a.im * s }; },
    conj(a) { return { re: a.re, im: -a.im }; },
    abs(a) { return Math.hypot(a.re, a.im); },
    arg(a) { return Math.abs(a.re) < 1e-9 && Math.abs(a.im) < 1e-9 ? 0 : Math.atan2(a.im, a.re); }
  };

  // ---------- Formatting Helpers ----------
  function deg2rad(d) { return (d * PI) / 180; }
  function rad2deg(r) { return (r * 180) / PI; }

  function wrapDeg(d) {
    let x = ((d + 180) % 360 + 360) % 360 - 180;
    if (Math.abs(x + 180) < 1e-6) x = 180;
    return x;
  }

  function wrapRad(r) {
    let x = ((r + PI) % TWO_PI + TWO_PI) % TWO_PI - PI;
    if (Math.abs(x + PI) < 1e-6) x = PI;
    return x;
  }

  function formatPiAngle(deg) {
    const map = [
      [-180, '−π'], [-150, '−5π/6'], [-135, '−3π/4'], [-120, '−2π/3'],
      [-90, '−π/2'], [-60, '−π/3'], [-45, '−π/4'], [-30, '−π/6'],
      [0, '0'], [30, 'π/6'], [45, 'π/4'], [60, 'π/3'],
      [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π']
    ];
    for (const [d, txt] of map) {
      if (Math.abs(deg - d) < 0.8) return txt;
    }
    return (deg2rad(deg)).toFixed(2) + ' rad';
  }

  function fmtNum(v, dec = 3) {
    if (Math.abs(v) < 1e-4) return '0';
    return Number(v.toFixed(dec)).toString();
  }

  // Exact fraction & common radical formatter (e.g., 0.5 -> 1/2, -0.25 -> −1/4, 0.3536 -> √2/4)
  function fmtFrac(v, maxDen = 24, decFallback = 3) {
    if (Math.abs(v) < 1e-5) return '0';
    const sign = v < 0 ? '−' : '';
    const av = Math.abs(v);

    // 1) Integer check
    const nearestInt = Math.round(av);
    if (Math.abs(av - nearestInt) < 1e-4) {
      return sign + nearestInt;
    }

    // 2) Clean small-denominator rationals (q <= 12) with tight tolerance
    let bestP = 0, bestQ = 1, bestErr = Infinity;
    for (let q = 2; q <= Math.min(12, maxDen); q++) {
      const p = Math.round(av * q);
      const err = Math.abs(av - p / q);
      if (err < 2e-4 && err < bestErr - 1e-7) {
        bestErr = err;
        bestP = p;
        bestQ = q;
      }
    }
    if (bestP > 0) {
      const g = gcd(bestP, bestQ);
      const rp = bestP / g, rq = bestQ / g;
      return rq === 1 ? sign + rp : `${sign}${rp}/${rq}`;
    }

    // 3) Exact common radical multiples: k*√2/q or k*√3/q (for 30°, 45°, 60° trig)
    const rads = [
      { sym: '√2', val: Math.SQRT2 },
      { sym: '√3', val: Math.sqrt(3) }
    ];
    for (const rad of rads) {
      for (const q of [1, 2, 3, 4, 6, 8]) {
        const k = Math.round((av * q) / rad.val);
        if (k >= 1 && k <= 6 && Math.abs(av - (k * rad.val) / q) < 2e-4) {
          const g = gcd(k, q);
          const rk = k / g, rq = q / g;
          const numStr = rk === 1 ? rad.sym : `${rk}${rad.sym}`;
          return rq === 1 ? `${sign}${numStr}` : `${sign}${numStr}/${rq}`;
        }
      }
    }

    // 4) Exact larger-denominator rationals (e.g. 1/16, 3/16) with very tight tolerance
    for (let q = 13; q <= maxDen; q++) {
      const p = Math.round(av * q);
      const err = Math.abs(av - p / q);
      if (err < 8e-5) {
        const g = gcd(p, q);
        const rp = p / g, rq = q / g;
        return rq === 1 ? sign + rp : `${sign}${rp}/${rq}`;
      }
    }

    return sign + fmtNum(av, decFallback);
  }

  // Formats multiples of π cleanly (e.g., 0.5 -> π/2, -0.5 -> −π/2, 2/3 -> 2π/3, 1 -> π)
  function fmtPiFrac(mult, maxDen = 16) {
    if (Math.abs(mult) < 1e-5) return '0';
    const sign = mult < 0 ? '−' : '';
    const am = Math.abs(mult);
    if (Math.abs(am - 1) < 1e-3) return `${sign}π`;
    const nearestInt = Math.round(am);
    if (Math.abs(am - nearestInt) < 1e-3) return `${sign}${nearestInt}π`;

    for (let q = 2; q <= maxDen; q++) {
      const p = Math.round(am * q);
      if (p > 0 && Math.abs(am - p / q) < 8e-4) {
        const g = gcd(p, q);
        const rp = p / g, rq = q / g;
        if (rq === 1) return rp === 1 ? `${sign}π` : `${sign}${rp}π`;
        return rp === 1 ? `${sign}π/${rq}` : `${sign}${rp}π/${rq}`;
      }
    }
    return `${sign}${fmtNum(am, 2)}π`;
  }

  function fmtImagTerm(imVal) {
    const absIm = Math.abs(imVal);
    if (Math.abs(absIm - 1) < 1e-4) return 'j';
    const f = fmtFrac(absIm, 24, 3);
    if (f.includes('/')) {
      const [num, den] = f.split('/');
      return num === '1' ? `j/${den}` : `${num}j/${den}`;
    }
    return `${f}j`;
  }

  function fmtComplexFrac(z) {
    const r = Math.abs(z.re) < 1e-4 ? 0 : z.re;
    const i = Math.abs(z.im) < 1e-4 ? 0 : z.im;
    if (r === 0 && i === 0) return '0';
    if (i === 0) return fmtFrac(r, 24, 3);
    if (r === 0) return (i < 0 ? '−' : '') + fmtImagTerm(i);
    const sign = i >= 0 ? ' + ' : ' − ';
    return `${fmtFrac(r, 24, 3)}${sign}${fmtImagTerm(i)}`;
  }

  function fmtComplexPolarFrac(z) {
    const m = C.abs(z);
    if (m < 1e-4) return '0';
    const d = rad2deg(C.arg(z));
    return `${fmtFrac(m, 24, 4)}∠${fmtNum(d, 1)}°`;
  }

  // Always formats spectrum impulse weight X(w) = 2π·a_k with symbolic π (never expands π to 3.14159)
  function fmtSpectrumPiLabel(z) {
    const m = C.abs(z);
    if (m < 1e-4) return '0';
    if (Math.abs(z.im) < 1e-3) return fmtPiFrac(z.re / PI);
    if (Math.abs(z.re) < 1e-3) {
      // z = -j*|z| => +(|z|/π)π/j ; z = +j*|z| => -(|z|/π)π/j
      const pStr = fmtPiFrac(Math.abs(z.im) / PI);
      const sign = z.im < 0 ? '' : '−';
      return pStr.includes('/') ? `${sign}${pStr.replace('/', '/(')}j)` : `${sign}${pStr}/j`;
    }
    const d = rad2deg(C.arg(z));
    const angStr = `${d < 0 ? '−' : ''}${fmtNum(Math.abs(d), 1)}°`;
    return `${fmtPiFrac(m / PI)}∠${angStr}`;
  }

  // ---------- LaTeX / KaTeX Helpers ----------
  function tex(expr, displayMode = false) {
    if (typeof window !== 'undefined' && window.katex && window.katex.renderToString) {
      try {
        return window.katex.renderToString(expr, {
          displayMode,
          throwOnError: false,
          strict: false
        });
      } catch (_) {}
    }
    return `<span class="math-fallback">${expr}</span>`;
  }

  function texInline(expr) {
    return `<span class="eq-inline">${tex(expr, false)}</span>`;
  }

  function texBlock(expr) {
    return `<div class="eq-block">${tex(expr, true)}</div>`;
  }

  function renderStaticMath() {
    document.querySelectorAll('[data-tex]').forEach((el) => {
      el.innerHTML = tex(el.getAttribute('data-tex'), false);
    });
    document.querySelectorAll('[data-tex-block]').forEach((el) => {
      el.innerHTML = tex(el.getAttribute('data-tex-block'), true);
    });
  }

  // Exact LaTeX fraction & radical formatter (e.g., 0.5 -> \frac{1}{2}, √2/4 -> \frac{\sqrt{2}}{4})
  function texFrac(v, maxDen = 24, decFallback = 3) {
    if (Math.abs(v) < 1e-5) return '0';
    const sign = v < 0 ? '-' : '';
    const av = Math.abs(v);
    const nearestInt = Math.round(av);
    if (Math.abs(av - nearestInt) < 1e-4) return sign + nearestInt;

    let bestP = 0, bestQ = 1, bestErr = Infinity;
    for (let q = 2; q <= Math.min(12, maxDen); q++) {
      const p = Math.round(av * q);
      const err = Math.abs(av - p / q);
      if (err < 2e-4 && err < bestErr - 1e-7) {
        bestErr = err; bestP = p; bestQ = q;
      }
    }
    if (bestP > 0) {
      const g = gcd(bestP, bestQ);
      const rp = bestP / g, rq = bestQ / g;
      return rq === 1 ? sign + rp : `${sign}\\frac{${rp}}{${rq}}`;
    }

    const rads = [
      { sym: '\\sqrt{2}', val: Math.SQRT2 },
      { sym: '\\sqrt{3}', val: Math.sqrt(3) }
    ];
    for (const rad of rads) {
      for (const q of [1, 2, 3, 4, 6, 8]) {
        const k = Math.round((av * q) / rad.val);
        if (k >= 1 && k <= 6 && Math.abs(av - (k * rad.val) / q) < 2e-4) {
          const g = gcd(k, q);
          const rk = k / g, rq = q / g;
          const numStr = rk === 1 ? rad.sym : `${rk}${rad.sym}`;
          return rq === 1 ? `${sign}${numStr}` : `${sign}\\frac{${numStr}}{${rq}}`;
        }
      }
    }

    for (let q = 13; q <= maxDen; q++) {
      const p = Math.round(av * q);
      if (Math.abs(av - p / q) < 8e-5) {
        const g = gcd(p, q);
        const rp = p / g, rq = q / g;
        return rq === 1 ? sign + rp : `${sign}\\frac{${rp}}{${rq}}`;
      }
    }
    return sign + fmtNum(av, decFallback);
  }

  function texPiFrac(mult, maxDen = 16) {
    if (Math.abs(mult) < 1e-5) return '0';
    const sign = mult < 0 ? '-' : '';
    const am = Math.abs(mult);
    if (Math.abs(am - 1) < 1e-3) return `${sign}\\pi`;
    const nearestInt = Math.round(am);
    if (Math.abs(am - nearestInt) < 1e-3) return `${sign}${nearestInt}\\pi`;
    for (let q = 2; q <= maxDen; q++) {
      const p = Math.round(am * q);
      if (p > 0 && Math.abs(am - p / q) < 2e-4) {
        const g = gcd(p, q);
        const rp = p / g, rq = q / g;
        if (rq === 1) return rp === 1 ? `${sign}\\pi` : `${sign}${rp}\\pi`;
        return rp === 1 ? `${sign}\\frac{\\pi}{${rq}}` : `${sign}\\frac{${rp}\\pi}{${rq}}`;
      }
    }
    return `${sign}${fmtNum(am, 3)}\\pi`;
  }

  function texAnglePi(deg) {
    const map = [
      [-180, '-\\pi'], [-150, '-\\frac{5\\pi}{6}'], [-135, '-\\frac{3\\pi}{4}'], [-120, '-\\frac{2\\pi}{3}'],
      [-90, '-\\frac{\\pi}{2}'], [-60, '-\\frac{\\pi}{3}'], [-45, '-\\frac{\\pi}{4}'], [-30, '-\\frac{\\pi}{6}'],
      [0, '0'], [30, '\\frac{\\pi}{6}'], [45, '\\frac{\\pi}{4}'], [60, '\\frac{\\pi}{3}'],
      [90, '\\frac{\\pi}{2}'], [120, '\\frac{2\\pi}{3}'], [135, '\\frac{3\\pi}{4}'], [150, '\\frac{5\\pi}{6}'], [180, '\\pi']
    ];
    for (const [d, s] of map) {
      if (Math.abs(deg - d) < 0.5) return s;
    }
    return `${fmtNum(deg, 1)}^\\circ`;
  }

  function texImagTerm(imVal) {
    const absIm = Math.abs(imVal);
    if (Math.abs(absIm - 1) < 1e-4) return 'j';
    const tf = texFrac(absIm, 24, 3);
    if (tf.startsWith('\\frac{')) {
      const inner = tf.slice(6);
      const splitIdx = inner.indexOf('}{');
      if (splitIdx !== -1) {
        const num = inner.slice(0, splitIdx);
        const den = inner.slice(splitIdx + 2, -1);
        return num === '1' ? `\\frac{j}{${den}}` : `\\frac{${num}\\,j}{${den}}`;
      }
    }
    return `${tf}\\,j`;
  }

  function texComplexFrac(z) {
    const r = Math.abs(z.re) < 1e-4 ? 0 : z.re;
    const i = Math.abs(z.im) < 1e-4 ? 0 : z.im;
    if (r === 0 && i === 0) return '0';
    if (i === 0) return texFrac(r, 24, 3);
    if (r === 0) return (i < 0 ? '-' : '') + texImagTerm(i);
    const sign = i >= 0 ? ' + ' : ' - ';
    return `${texFrac(r, 24, 3)}${sign}${texImagTerm(i)}`;
  }

  function texComplexPolar(z) {
    const m = C.abs(z);
    if (m < 1e-4) return '0';
    const d = rad2deg(C.arg(z));
    const mStr = texFrac(m, 24, 4);
    if (Math.abs(d) < 0.05) return mStr;
    const sign = d >= 0 ? '' : '-';
    return `${mStr}\\,e^{${sign}j${fmtNum(Math.abs(d), 1)}^\\circ}`;
  }

  function fmtComplexRect(z, dec = 3) {
    const r = Math.abs(z.re) < 1e-4 ? 0 : z.re;
    const i = Math.abs(z.im) < 1e-4 ? 0 : z.im;
    if (r === 0 && i === 0) return '0';
    if (i === 0) return fmtNum(r, dec);
    if (r === 0) return (i < 0 ? '−' : '') + (Math.abs(Math.abs(i) - 1) < 1e-3 ? 'j' : fmtNum(Math.abs(i), dec) + 'j');
    const sign = i >= 0 ? ' + ' : ' − ';
    return `${fmtNum(r, dec)}${sign}${fmtNum(Math.abs(i), dec)}j`;
  }

  function fmtComplexPolar(z, dec = 3) {
    const m = C.abs(z);
    if (m < 1e-4) return '0';
    const d = rad2deg(C.arg(z));
    return `${fmtNum(m, dec)}∠${fmtNum(d, 1)}°`;
  }

  function sincNorm(x) {
    if (Math.abs(x) < 1e-9) return 1;
    return Math.sin(PI * x) / (PI * x);
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }

  // ---------- Numerical Fourier Series Analysis ----------
  // Computes a_k = (1/T0) * integral_{-T0/2}^{T0/2} x(t) e^{-j k w0 t} dt
  function computeFourierSeriesCoeffs(fn, T0, maxK, samples = 1024) {
    const w0 = TWO_PI / T0;
    const dt = T0 / samples;
    const vals = new Float64Array(samples);
    const ts = new Float64Array(samples);
    for (let i = 0; i < samples; i++) {
      const t = -T0 / 2 + (i + 0.5) * dt;
      ts[i] = t;
      vals[i] = fn(t, T0);
    }
    const coeffs = {};
    for (let k = -maxK; k <= maxK; k++) {
      let re = 0, im = 0;
      const kw = k * w0;
      for (let i = 0; i < samples; i++) {
        const ang = kw * ts[i];
        re += vals[i] * Math.cos(ang);
        im -= vals[i] * Math.sin(ang);
      }
      coeffs[k] = { re: re / samples, im: im / samples };
    }
    return coeffs;
  }

  function evalFourierSeries(coeffs, maxK, w0, t) {
    let sum = 0;
    for (let k = -maxK; k <= maxK; k++) {
      const ak = coeffs[k];
      if (!ak) continue;
      const ang = k * w0 * t;
      sum += ak.re * Math.cos(ang) - ak.im * Math.sin(ang);
    }
    return sum;
  }

  // ---------- Theme & Canvas Helpers ----------
  function getThemeColors() {
    const s = getComputedStyle(document.documentElement);
    const g = (v) => s.getPropertyValue(v).trim();
    return {
      bg: g('--canvas-bg'),
      grid: g('--grid-line'),
      axis: g('--axis-line'),
      text: g('--text'),
      muted: g('--text-muted'),
      dim: g('--text-dim'),
      blue: g('--blue'),
      amber: g('--amber'),
      green: g('--green'),
      pink: g('--pink'),
      purple: g('--purple'),
      red: g('--red')
    };
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!canvas.dataset.cssHeight) {
      const attrH = parseInt(canvas.getAttribute('height'), 10);
      canvas.dataset.cssHeight = String(attrH > 0 ? attrH : 260);
    }
    const cssH = parseInt(canvas.dataset.cssHeight, 10);
    if (canvas.style.height !== cssH + 'px') {
      canvas.style.height = cssH + 'px';
    }

    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || canvas.clientWidth || 500));
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(targetW / cssW, 0, 0, targetH / cssH, 0, 0);
    return { ctx, w: cssW, h: cssH };
  }

  function clearCanvas(ctx, w, h, colors) {
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, w, h);
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lineWidth = 2.4, headSize = 9) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const hs = Math.min(headSize, len * 0.45);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hs * Math.cos(ang - 0.42), y2 - hs * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - hs * Math.cos(ang + 0.42), y2 - hs * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGridAndAxes(ctx, w, h, pad, xMin, xMax, yMin, yMax, opts = {}) {
    const c = getThemeColors();
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;
    const mapX = (x) => pad.l + ((x - xMin) / (xMax - xMin)) * plotW;
    const mapY = (y) => pad.t + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

    // Grid lines
    ctx.save();
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;

    const xTicks = opts.xTicks || niceTicks(xMin, xMax, opts.xTickCount || 8);
    const yTicks = opts.yTicks || niceTicks(yMin, yMax, opts.yTickCount || 5);

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = c.muted;

    for (const xt of xTicks) {
      const px = mapX(xt);
      if (px < pad.l - 1 || px > w - pad.r + 1) continue;
      ctx.beginPath();
      ctx.moveTo(px, pad.t);
      ctx.lineTo(px, h - pad.b);
      ctx.stroke();
      const lbl = opts.xFormat ? opts.xFormat(xt) : fmtNum(xt, 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(lbl, px, h - pad.b + 5);
    }

    for (const yt of yTicks) {
      const py = mapY(yt);
      if (py < pad.t - 1 || py > h - pad.b + 1) continue;
      ctx.beginPath();
      ctx.moveTo(pad.l, py);
      ctx.lineTo(w - pad.r, py);
      ctx.stroke();
      const lbl = opts.yFormat ? opts.yFormat(yt) : fmtNum(yt, 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, pad.l - 6, py);
    }

    // Main zero axes
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.4;
    if (yMin <= 0 && yMax >= 0) {
      const y0 = mapY(0);
      ctx.beginPath();
      ctx.moveTo(pad.l, y0);
      ctx.lineTo(w - pad.r, y0);
      ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      const x0 = mapX(0);
      ctx.beginPath();
      ctx.moveTo(x0, pad.t);
      ctx.lineTo(x0, h - pad.b);
      ctx.stroke();
    }

    // Labels
    ctx.fillStyle = c.text;
    ctx.font = '600 12px "Inter", system-ui, sans-serif';
    if (opts.xLabel) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(opts.xLabel, w - pad.r, h - 3);
    }
    if (opts.yLabel) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(opts.yLabel, pad.l + 6, 4);
    }

    ctx.restore();
    return { mapX, mapY, plotW, plotH, c };
  }

  function niceTicks(min, max, targetCount = 6) {
    const range = max - min;
    if (range <= 0) return [min];
    const rough = range / targetCount;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / pow10;
    let step;
    if (norm < 1.5) step = 1 * pow10;
    else if (norm < 3.5) step = 2 * pow10;
    else if (norm < 7.5) step = 5 * pow10;
    else step = 10 * pow10;
    const start = Math.ceil(min / step) * step;
    const ticks = [];
    for (let v = start; v <= max + step * 1e-6; v += step) {
      ticks.push(Math.abs(v) < step * 1e-6 ? 0 : v);
    }
    return ticks;
  }

  function plotCurve(ctx, mapX, mapY, xMin, xMax, fn, color, lineWidth = 2.2, samples = 420, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dash);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      const y = fn(x);
      if (!Number.isFinite(y)) { started = false; continue; }
      const px = mapX(x);
      const py = mapY(y);
      if (!started) { ctx.moveTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Draws impulse stems (arrows) with optional labels at (x, y)
  function plotImpulses(ctx, mapX, mapY, items, opts = {}) {
    const y0 = mapY(0);
    const c = getThemeColors();
    ctx.save();
    ctx.font = '600 11px "JetBrains Mono", monospace';
    for (const item of items) {
      const px = mapX(item.x);
      const py = mapY(item.y);
      const col = item.color || c.blue;
      if (Math.abs(item.y) < 1e-4) {
        ctx.fillStyle = c.dim;
        ctx.beginPath();
        ctx.arc(px, y0, 2.5, 0, TWO_PI);
        ctx.fill();
        continue;
      }
      if (opts.dotsOnly) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, y0);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, TWO_PI);
        ctx.fill();
      } else {
        drawArrow(ctx, px, y0, px, py, col, item.highlight ? 3.2 : 2.3, 8);
      }
      if (item.label) {
        ctx.fillStyle = col;
        ctx.textAlign = 'center';
        ctx.textBaseline = item.y >= 0 ? 'bottom' : 'top';
        ctx.fillText(item.label, px, item.y >= 0 ? py - 5 : py + 5);
      }
    }
    ctx.restore();
  }

  // Draws discrete-time stem plots (line + circle head) with optional x-offset and highlight
  function plotStems(ctx, mapX, mapY, items, opts = {}) {
    const y0 = mapY(0);
    const c = getThemeColors();
    const xOff = opts.xOffsetPx || 0;
    const baseRadius = opts.radius || 4;
    const lineW = opts.lineWidth || 2;
    ctx.save();
    ctx.font = '600 11px "Inter", system-ui, sans-serif';
    for (const item of items) {
      if (!Number.isFinite(item.y)) continue;
      const px = mapX(item.x) + xOff;
      const py = mapY(item.y);
      const col = item.color || opts.color || c.blue;
      const isZero = Math.abs(item.y) < 1e-6;
      const r = item.highlight ? baseRadius + 1.4 : baseRadius;

      if (isZero) {
        if (opts.showZeros !== false) {
          ctx.fillStyle = item.highlight ? col : c.dim;
          ctx.beginPath();
          ctx.arc(px, y0, item.highlight ? 3.4 : 2.3, 0, TWO_PI);
          ctx.fill();
        }
        continue;
      }

      ctx.strokeStyle = col;
      ctx.lineWidth = item.highlight ? lineW + 1 : lineW;
      ctx.beginPath();
      ctx.moveTo(px, y0);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, r, 0, TWO_PI);
      if (opts.hollow) {
        ctx.fillStyle = c.bg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = col;
        ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.fill();
      }

      if (item.highlight) {
        ctx.beginPath();
        ctx.arc(px, py, r + 3.5, 0, TWO_PI);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      if (item.label) {
        ctx.fillStyle = col;
        ctx.textAlign = 'center';
        ctx.textBaseline = item.y >= 0 ? 'bottom' : 'top';
        ctx.fillText(item.label, px, item.y >= 0 ? py - r - 4 : py + r + 4);
      }
    }
    ctx.restore();
  }

  SL.Math = {
    PI, TWO_PI, C,
    deg2rad, rad2deg, wrapDeg, wrapRad,
    formatPiAngle, fmtNum, fmtFrac, fmtPiFrac, fmtComplexFrac, fmtComplexPolarFrac, fmtSpectrumPiLabel,
    fmtComplexRect, fmtComplexPolar,
    tex, texInline, texBlock, renderStaticMath,
    texFrac, texPiFrac, texAnglePi, texComplexFrac, texComplexPolar,
    sincNorm, gcd,
    computeFourierSeriesCoeffs, evalFourierSeries
  };

  SL.Draw = {
    getThemeColors, setupCanvas, clearCanvas,
    drawArrow, drawGridAndAxes, niceTicks, plotCurve, plotImpulses, plotStems
  };
})();
