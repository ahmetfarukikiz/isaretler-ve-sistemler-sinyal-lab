/* ==========================================================================
   Embedded Symbolic Sinusoidal Fourier Series Solver — window.SinyalLab.CustomSolver
   100% Offline, deterministic parser & Euler step-by-step generator
   Supports: DC, A*cos(w*t + phi), A*sin(w*t + phi), A*sin^2(...), A*cos^2(...)
   Handles degrees (45°/45deg), pi multiples (pi/4, 2*pi*t), fractions (1/2)
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const {
    PI, TWO_PI, C, deg2rad, rad2deg, fmtNum, fmtFrac, fmtPiFrac,
    texInline, texBlock, texFrac, texPiFrac, texComplexFrac, texComplexPolar, gcd
  } = SL.Math;

  function lcm(a, b) {
    if (!a || !b) return 0;
    return Math.abs(Math.round((a * b) / gcd(a, b)));
  }

  // Approximate a real number as rational p/q (denominator <= 24)
  function toRational(x, maxDen = 24) {
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    let bestP = Math.round(ax), bestQ = 1, bestErr = Math.abs(ax - bestP);
    for (let q = 1; q <= maxDen; q++) {
      const p = Math.round(ax * q);
      const err = Math.abs(ax - p / q);
      if (err < bestErr - 1e-9) {
        bestErr = err;
        bestP = p;
        bestQ = q;
      }
    }
    if (bestErr > 1e-4) return null;
    const g = gcd(bestP, bestQ);
    return { p: sign * (bestP / g), q: bestQ / g };
  }

  // Parse simple numeric expression (supports numbers, fractions, pi/π, deg/°)
  function parseScalar(str, allowPi = true) {
    let s = str.trim().toLowerCase().replace(/π/g, 'pi').replace(/−/g, '-').replace(/\s+/g, '');
    if (!s || s === '+' || s === '-') return null;

    let isDeg = false;
    if (s.endsWith('°')) { isDeg = true; s = s.slice(0, -1); }
    else if (s.endsWith('deg')) { isDeg = true; s = s.slice(0, -3); }

    const hasPi = allowPi && s.includes('pi');
    if (isDeg && hasPi) return null;

    // Replace implicit multiplication like 2pi -> 2*pi
    s = s.replace(/(\d)(pi)/g, '$1*$2').replace(/(pi)(\d)/g, '$1*$2');
    // Evaluate safe product/quotient of numbers and pi
    const parts = s.split(/([*/])/);
    let val = null;
    let op = '*';
    for (let i = 0; i < parts.length; i++) {
      const tok = parts[i];
      if (tok === '*' || tok === '/') { op = tok; continue; }
      if (!tok) return null;
      let num;
      if (tok === 'pi' || tok === '+pi') num = PI;
      else if (tok === '-pi') num = -PI;
      else {
        if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(tok)) return null;
        num = parseFloat(tok);
      }
      if (!Number.isFinite(num)) return null;
      if (val === null) val = num;
      else if (op === '*') val *= num;
      else {
        if (Math.abs(num) < 1e-12) return null;
        val /= num;
      }
    }
    if (val === null || !Number.isFinite(val)) return null;
    if (isDeg) return { val: deg2rad(val), hasPi: false, isDeg: true, degVal: val };
    return { val, hasPi };
  }

  // Split expression into top-level +/- terms (ignoring +/- inside parentheses)
  function splitTopLevelTerms(expr) {
    const s = expr.replace(/−/g, '-').replace(/\s+/g, '');
    if (!s) return [];
    const terms = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if ((ch === '+' || ch === '-') && depth === 0 && i > start) {
        terms.push(s.slice(start, i));
        start = i;
      }
    }
    if (depth !== 0) return null;
    terms.push(s.slice(start));
    return terms.filter((t) => t.length > 0);
  }

  // Parse argument inside cos(...) or sin(...):  w*t + phi  OR  phi + w*t
  function parseTrigArg(argStr) {
    const parts = splitTopLevelTerms(argStr);
    if (!parts || parts.length === 0) return null;
    let omega = 0;
    let omegaHasPi = false;
    let phaseRad = 0;
    let hasT = false;

    for (const part of parts) {
      const lower = part.toLowerCase();
      if (lower.includes('t')) {
        // Expect coef * t or t/k or -t
        const idx = lower.indexOf('t');
        if (lower.indexOf('t', idx + 1) !== -1) return null; // no t^2
        let before = part.slice(0, idx).replace(/\*$/, '');
        let after = part.slice(idx + 1);
        let coefStr = before === '' || before === '+' ? '1' : (before === '-' ? '-1' : before);
        if (after) {
          if (after.startsWith('/') || after.startsWith('*')) {
            coefStr = `(${coefStr})${after}`.replace(/[()]/g, '');
          } else {
            return null;
          }
        }
        const parsed = parseScalar(coefStr, true);
        if (!parsed) return null;
        omega += parsed.val;
        if (parsed.hasPi) omegaHasPi = true;
        hasT = true;
      } else {
        const parsed = parseScalar(part, true);
        if (!parsed) return null;
        phaseRad += parsed.val;
      }
    }
    if (!hasT) return { isConstant: true, phaseRad };
    return { isConstant: false, omega, omegaHasPi, phaseRad };
  }

  function makeTrigSubterm(fn, amp, omega, omegaHasPi, phaseRad, raw) {
    if (Math.abs(amp) < 1e-12) return null;
    if (Math.abs(omega) < 1e-9) {
      const v = fn === 'cos' ? Math.cos(phaseRad) : Math.sin(phaseRad);
      const val = amp * v;
      return Math.abs(val) < 1e-9 ? null : { kind: 'dc', val, raw };
    }
    let w = omega;
    let ph = phaseRad;
    let a = amp;
    if (w < 0) {
      w = -w;
      ph = -ph;
      if (fn === 'sin') a = -a;
    }
    return { kind: 'trig', fn, pow: 1, amp: a, omega: w, omegaHasPi, phaseRad: ph, raw };
  }

  function parseSingleTerm(rawTerm) {
    const norm = rawTerm.replace(/²/g, '^2');

    // 1) Check product of two sinusoids: A * fn1(arg1) * fn2(arg2)
    const pm = norm.match(/^([+-]?[^a-zA-Z()]*)?\*?(cos|sin)\(([^()]+)\)\*?(cos|sin)\(([^()]+)\)$/i);
    if (pm) {
      let coefRaw = (pm[1] || '').trim();
      if (coefRaw.endsWith('*')) coefRaw = coefRaw.slice(0, -1);
      let amp = 1;
      if (coefRaw === '' || coefRaw === '+') amp = 1;
      else if (coefRaw === '-') amp = -1;
      else {
        const sc = parseScalar(coefRaw, true);
        if (!sc) return { error: `"${rawTerm}" çarpım katsayısı geçersiz.` };
        amp = sc.val;
      }
      const fn1 = pm[2].toLowerCase();
      const arg1 = parseTrigArg(pm[3]);
      const fn2 = pm[4].toLowerCase();
      const arg2 = parseTrigArg(pm[5]);
      if (!arg1 || !arg2) {
        return { error: `"${rawTerm}" çarpımındaki trigonometrik argüman geçersiz.` };
      }
      const w1 = arg1.isConstant ? 0 : arg1.omega;
      const p1 = arg1.phaseRad;
      const w2 = arg2.isConstant ? 0 : arg2.omega;
      const p2 = arg2.phaseRad;
      const hasPi1 = Boolean(!arg1.isConstant && arg1.omegaHasPi);
      const hasPi2 = Boolean(!arg2.isConstant && arg2.omegaHasPi);
      const mixedPi = !arg1.isConstant && !arg2.isConstant && hasPi1 !== hasPi2;
      const outHasPi = !mixedPi && (hasPi1 || hasPi2);

      const wSum = w1 + w2, pSum = p1 + p2;
      const wDiff = w1 - w2, pDiff = p1 - p2;
      const subs = [];
      let prodIdentityTex = '';
      if (fn1 === 'cos' && fn2 === 'cos') {
        subs.push(makeTrigSubterm('cos', amp * 0.5, wSum, outHasPi, pSum, rawTerm));
        subs.push(makeTrigSubterm('cos', amp * 0.5, wDiff, outHasPi, pDiff, rawTerm));
        prodIdentityTex = '\\cos A\\cos B = \\tfrac{1}{2}[\\cos(A+B)+\\cos(A-B)]';
      } else if (fn1 === 'sin' && fn2 === 'sin') {
        subs.push(makeTrigSubterm('cos', amp * 0.5, wDiff, outHasPi, pDiff, rawTerm));
        subs.push(makeTrigSubterm('cos', -amp * 0.5, wSum, outHasPi, pSum, rawTerm));
        prodIdentityTex = '\\sin A\\sin B = \\tfrac{1}{2}[\\cos(A-B)-\\cos(A+B)]';
      } else if (fn1 === 'sin' && fn2 === 'cos') {
        subs.push(makeTrigSubterm('sin', amp * 0.5, wSum, outHasPi, pSum, rawTerm));
        subs.push(makeTrigSubterm('sin', amp * 0.5, wDiff, outHasPi, pDiff, rawTerm));
        prodIdentityTex = '\\sin A\\cos B = \\tfrac{1}{2}[\\sin(A+B)+\\sin(A-B)]';
      } else {
        // cos(A)*sin(B) = 1/2[sin(A+B) - sin(A-B)]
        subs.push(makeTrigSubterm('sin', amp * 0.5, wSum, outHasPi, pSum, rawTerm));
        subs.push(makeTrigSubterm('sin', -amp * 0.5, wDiff, outHasPi, pDiff, rawTerm));
        prodIdentityTex = '\\cos A\\sin B = \\tfrac{1}{2}[\\sin(A+B)-\\sin(A-B)]';
      }
      return {
        kind: 'product',
        raw: rawTerm,
        mixedPi,
        identityTex: prodIdentityTex,
        subterms: subs.filter(Boolean)
      };
    }

    // 2) Match single trig term: optional coef, optional '*', (cos|sin), optional '^2', '(...)'
    const m = norm.match(/^([+-]?[^a-zA-Z()]*)?\*?(cos|sin)(\^2)?\((.+)\)$/i);
    if (!m) {
      // Try pure constant DC term
      const sc = parseScalar(norm, true);
      if (!sc) return { error: `"${rawTerm}" terimi anlaşılamadı. Örn: 2*cos(4t), cos(2t)*sin(2t), -sin(6t + pi/4), sin^2(2t) veya sabit sayı yazın.` };
      return { kind: 'dc', val: sc.val, raw: rawTerm };
    }

    let coefRaw = (m[1] || '').trim();
    if (coefRaw.endsWith('*')) coefRaw = coefRaw.slice(0, -1);
    let amp = 1;
    if (coefRaw === '' || coefRaw === '+') amp = 1;
    else if (coefRaw === '-') amp = -1;
    else {
      const sc = parseScalar(coefRaw, true);
      if (!sc) return { error: `"${rawTerm}" katsayısı geçersiz.` };
      amp = sc.val;
    }

    const fn = m[2].toLowerCase();
    const pow = m[3] ? 2 : 1;
    const arg = parseTrigArg(m[4]);
    if (!arg) return { error: `"${rawTerm}" içindeki argüman geçersiz (ör. 2t + pi/4 veya 4t - 30°).` };

    if (arg.isConstant) {
      const v = fn === 'cos' ? Math.cos(arg.phaseRad) : Math.sin(arg.phaseRad);
      return { kind: 'dc', val: amp * (pow === 2 ? v * v : v), raw: rawTerm };
    }

    // Normalize negative omega cleanly: cos(-w t + phi) = cos(w t - phi); sin(-w t + phi) = -sin(w t - phi)
    let omega = arg.omega;
    let phaseRad = arg.phaseRad;
    if (omega < 0) {
      omega = -omega;
      phaseRad = -phaseRad;
      if (fn === 'sin' && pow === 1) amp = -amp;
    }

    return {
      kind: 'trig',
      fn, pow, amp, omega,
      omegaHasPi: arg.omegaHasPi,
      phaseRad,
      raw: rawTerm
    };
  }

  function fmtOmega(w, isPiUnit) {
    if (Math.abs(w) < 1e-6) return '0';
    if (isPiUnit) {
      const r = toRational(w / PI, 12);
      if (r) {
        if (r.q === 1) return r.p === 1 ? 'π' : (r.p === -1 ? '−π' : `${r.p}π`);
        return `${r.p}π/${r.q}`;
      }
      return `${fmtNum(w / PI, 2)}π`;
    }
    const r = toRational(w, 12);
    if (r && r.q !== 1) return `${r.p}/${r.q}`;
    return fmtNum(w, 3);
  }

  function fmtAngleClean(rad) {
    const deg = rad2deg(rad);
    const map = [
      [0, '0'], [30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'],
      [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π'],
      [-30, '−π/6'], [-45, '−π/4'], [-60, '−π/3'], [-90, '−π/2'],
      [-120, '−2π/3'], [-135, '−3π/4'], [-150, '−5π/6'], [-180, '−π']
    ];
    for (const [d, txt] of map) {
      if (Math.abs(deg - d) < 0.4) return `${txt} (${d}°)`;
    }
    return `${fmtNum(deg, 1)}°`;
  }

  function texOmega(w, isPiUnit) {
    if (Math.abs(w) < 1e-6) return '0';
    if (isPiUnit) return texPiFrac(w / PI);
    return texFrac(w, 12, 3);
  }

  function stepItem(head, desc, eqTex) {
    return `<span class="step-head">${head}</span>` +
      (desc ? `<p class="step-note">${desc}</p>` : '') +
      (eqTex ? texBlock(eqTex) : '');
  }

  function solveExpression(rawInput, l11Opts = null) {
    const clean = (rawInput || '').trim();
    if (!clean) return { error: 'Lütfen bir sinüsoidal işaret girin (ör. 3*cos(4t) - sin(6t + pi/4) + 1 veya cos(2t)*sin(2t)).' };

    const rawTerms = splitTopLevelTerms(clean);
    if (!rawTerms) return { error: 'Parantez eşleşmesi hatalı. Açılan her "(" için ")" kapatılmalıdır.' };

    const parsedTerms = [];
    const productNotes = [];
    let hasMixedPiProduct = false;
    for (const rt of rawTerms) {
      const pt = parseSingleTerm(rt);
      if (pt.error) return { error: pt.error };
      if (pt.kind === 'product') {
        if (pt.mixedPi) hasMixedPiProduct = true;
        const rawTex = pt.raw
          .replace(/pi/gi, '\\pi ')
          .replace(/\*/g, '\\cdot ')
          .replace(/\b(cos|sin)\b/gi, (_, fnName) => `\\${fnName.toLowerCase()}`);
        const expParts = pt.subterms.map((st) => {
          if (st.kind === 'dc') return texFrac(st.val);
          const aStr = Math.abs(Math.abs(st.amp) - 1) < 1e-6 ? (st.amp < 0 ? '-' : '') : texFrac(st.amp);
          const phStr = Math.abs(st.phaseRad) < 1e-4 ? '' : (st.phaseRad > 0 ? `+${texFrac(st.phaseRad / PI)}\\pi` : `-${texFrac(-st.phaseRad / PI)}\\pi`);
          return `${aStr}\\${st.fn}\\!\\left(${texOmega(st.omega, st.omegaHasPi)}t${phStr}\\right)`;
        });
        productNotes.push(`${rawTex} = ${expParts.length ? expParts.join(' + ').replace(/\+ -/g, '- ') : '0'} \\quad\\big(${pt.identityTex}\\big)`);
        for (const st of pt.subterms) parsedTerms.push(st);
      } else {
        parsedTerms.push(pt);
      }
    }

    // Collect complex contributions at exact angular frequencies w
    const freqMap = []; // [{ w, ak: {re, im}, sources: [] }]
    function addFreq(w, ak, srcLabel, colorKey) {
      if (C.abs(ak) < 1e-9) return;
      let entry = freqMap.find((e) => Math.abs(e.w - w) < 1e-5);
      if (!entry) {
        entry = { w, ak: C.make(0, 0), sources: [], colorKey };
        freqMap.push(entry);
      } else if (entry.colorKey !== colorKey) {
        entry.colorKey = 'purple'; // combined from multiple terms
      }
      entry.ak = C.add(entry.ak, ak);
      entry.sources.push(srcLabel);
    }

    const eulerLines = [];
    const termEntries = []; // Individual term contributions for 2D/3D component waves (even when sharing same ω)
    const palette = ['red', 'green', 'purple', 'pink', 'amber'];
    let colorIdx = 0;
    const positiveFreqs = [];
    let anyPiFreq = false;
    let anyPlainFreq = hasMixedPiProduct;

    for (const term of parsedTerms) {
      if (term.kind === 'dc') {
        addFreq(0, C.make(term.val, 0), `DC(${fmtFrac(term.val)})`, 'amber');
        termEntries.push({ w: 0, ak: C.make(term.val, 0), labelTex: `\\text{DC}\\ (${texFrac(term.val)})`, colorKey: 'amber' });
        eulerLines.push(`\\text{DC}:\\quad ${texFrac(term.val)} \\;\\longrightarrow\\; a_0 \\mathrel{+}= ${texFrac(term.val)}`);
        continue;
      }

      const col = palette[colorIdx++ % palette.length];
      const { fn, pow, amp, omega, omegaHasPi, phaseRad } = term;
      const effOmega = pow === 2 ? 2 * omega : omega;
      if (effOmega > 1e-6) {
        positiveFreqs.push(effOmega);
        if (omegaHasPi) anyPiFreq = true; else anyPlainFreq = true;
      }

      const wTex = texOmega(omega, omegaHasPi);
      const w2Tex = texOmega(2 * omega, omegaHasPi);
      const rawTex = term.raw
        .replace(/pi/gi, '\\pi ')
        .replace(/\*/g, '\\cdot ')
        .replace(/\b(cos|sin)\b/gi, (_, fnName) => `\\${fnName.toLowerCase()}`);

      if (pow === 1 && fn === 'cos') {
        const aP = C.fromPolar(amp / 2, phaseRad);
        const aM = C.conj(aP);
        addFreq(omega, aP, term.raw, col);
        addFreq(-omega, aM, term.raw, col);
        termEntries.push({ w: omega, ak: aP, labelTex: rawTex, colorKey: col });
        eulerLines.push(
          `${rawTex} = \\left(${texComplexFrac(aP)}\\right)e^{+j${wTex}\\,t} + \\left(${texComplexFrac(aM)}\\right)e^{-j${wTex}\\,t}`
        );
      } else if (pow === 1 && fn === 'sin') {
        const aP = C.fromPolar(amp / 2, phaseRad - PI / 2);
        const aM = C.conj(aP);
        addFreq(omega, aP, term.raw, col);
        addFreq(-omega, aM, term.raw, col);
        termEntries.push({ w: omega, ak: aP, labelTex: rawTex, colorKey: col });
        eulerLines.push(
          `${rawTex} = \\left(${texComplexFrac(aP)}\\right)e^{+j${wTex}\\,t} + \\left(${texComplexFrac(aM)}\\right)e^{-j${wTex}\\,t}`
        );
      } else if (pow === 2 && fn === 'sin') {
        const dcPart = amp / 2;
        const aP = C.fromPolar(amp / 4, PI + 2 * phaseRad);
        const aM = C.conj(aP);
        addFreq(0, C.make(dcPart, 0), term.raw, 'amber');
        addFreq(2 * omega, aP, term.raw, col);
        addFreq(-2 * omega, aM, term.raw, col);
        termEntries.push({ w: 0, ak: C.make(dcPart, 0), labelTex: `\\text{DC}\\ (${texFrac(dcPart)})`, colorKey: 'amber' });
        termEntries.push({ w: 2 * omega, ak: aP, labelTex: `${texFrac(-amp / 2)}\\cos(${w2Tex}t)`, colorKey: col });
        eulerLines.push(
          `${rawTex} = ${texFrac(dcPart)} + \\left(${texComplexFrac(aP)}\\right)e^{+j${w2Tex}\\,t} + \\left(${texComplexFrac(aM)}\\right)e^{-j${w2Tex}\\,t}`
        );
      } else if (pow === 2 && fn === 'cos') {
        const dcPart = amp / 2;
        const aP = C.fromPolar(amp / 4, 2 * phaseRad);
        const aM = C.conj(aP);
        addFreq(0, C.make(dcPart, 0), term.raw, 'amber');
        addFreq(2 * omega, aP, term.raw, col);
        addFreq(-2 * omega, aM, term.raw, col);
        termEntries.push({ w: 0, ak: C.make(dcPart, 0), labelTex: `\\text{DC}\\ (${texFrac(dcPart)})`, colorKey: 'amber' });
        termEntries.push({ w: 2 * omega, ak: aP, labelTex: `${texFrac(amp / 2)}\\cos(${w2Tex}t)`, colorKey: col });
        eulerLines.push(
          `${rawTex} = ${texFrac(dcPart)} + \\left(${texComplexFrac(aP)}\\right)e^{+j${w2Tex}\\,t} + \\left(${texComplexFrac(aM)}\\right)e^{-j${w2Tex}\\,t}`
        );
      }
    }

    // Filter out cancelled frequencies (where sum became ~0)
    let activeEntries = freqMap
      .filter((e) => C.abs(e.ak) > 1e-5)
      .sort((a, b) => a.w - b.w);

    // Optional L11 live property transformations (shift, reverse, scale, diff, int)
    const l11 = l11Opts || {};
    const l11Shift = Number.isFinite(l11.shift) ? l11.shift : 0;
    const l11Rev = Boolean(l11.rev);
    const l11Scale = Number.isFinite(l11.scale) && l11.scale > 0.05 ? l11.scale : 1;
    const l11Op = l11.op === 'diff' || l11.op === 'int' ? l11.op : 'none';
    const hasL11 = Math.abs(l11Shift) > 1e-6 || l11Rev || Math.abs(l11Scale - 1) > 1e-6 || l11Op !== 'none';
    const l11RuleParts = [];
    let droppedDcOnInt = false;

    let activeTerms = termEntries.filter((e) => C.abs(e.ak) > 1e-6);
    if (hasL11) {
      if (Math.abs(l11Shift) > 1e-6) {
        activeEntries = activeEntries.map((e) => ({
          ...e,
          ak: C.mul(e.ak, C.fromPolar(1, -e.w * l11Shift))
        }));
        activeTerms = activeTerms.map((e) => ({
          ...e,
          ak: C.mul(e.ak, C.fromPolar(1, -e.w * l11Shift))
        }));
        l11RuleParts.push(`\\text{Öteleme } (t_0=${texFrac(l11Shift, 12, 2)}):\\; b_k = e^{-jk\\omega_0(${texFrac(l11Shift, 12, 2)})}a_k`);
      }
      if (l11Rev) {
        activeEntries = activeEntries.map((e) => ({ ...e, w: -e.w }));
        // For positive-frequency analytic term components, x(-t) maps a_k -> conj(a_k) at +w!
        activeTerms = activeTerms.map((e) => ({ ...e, ak: Math.abs(e.w) > 1e-6 ? C.conj(e.ak) : e.ak }));
        l11RuleParts.push('\\text{Ters Çevirme } x(-t):\\; b_k = a_{-k}');
      }
      if (Math.abs(l11Scale - 1) > 1e-6) {
        activeEntries = activeEntries.map((e) => ({ ...e, w: e.w * l11Scale }));
        activeTerms = activeTerms.map((e) => ({ ...e, w: e.w * l11Scale }));
        l11RuleParts.push(`\\text{Ölçekleme } x(${texFrac(l11Scale, 8, 2)}t):\\; b_k = a_k,\\; \\omega_{0,\\text{yeni}} = ${texFrac(l11Scale, 8, 2)}\\omega_0`);
      }
      if (l11Op === 'diff') {
        activeEntries = activeEntries
          .map((e) => ({ ...e, ak: C.mul(C.make(0, e.w), e.ak) }))
          .filter((e) => C.abs(e.ak) > 1e-6);
        activeTerms = activeTerms
          .map((e) => ({ ...e, ak: C.mul(C.make(0, e.w), e.ak) }))
          .filter((e) => C.abs(e.ak) > 1e-6);
        l11RuleParts.push('\\text{Türev } \\tfrac{dx}{dt}:\\; b_k = j k \\omega_0 a_k \\;(b_0 = 0)');
      } else if (l11Op === 'int') {
        if (activeEntries.some((e) => Math.abs(e.w) < 1e-6)) droppedDcOnInt = true;
        activeEntries = activeEntries
          .filter((e) => Math.abs(e.w) > 1e-6)
          .map((e) => ({ ...e, ak: C.make(e.ak.im / e.w, -e.ak.re / e.w) }));
        activeTerms = activeTerms
          .filter((e) => Math.abs(e.w) > 1e-6)
          .map((e) => ({ ...e, ak: C.make(e.ak.im / e.w, -e.ak.re / e.w) }));
        l11RuleParts.push('\\text{İntegral } \\int x(t)\\,dt:\\; b_k = \\frac{a_k}{j k \\omega_0} \\;(k \\neq 0)');
      }
      activeEntries.sort((a, b) => a.w - b.w);
    }

    // Determine fundamental frequency w0 via rational GCD
    const isPiUnit = anyPiFreq && !anyPlainFreq;
    let w0 = 0;
    let isPeriodic = true;
    let periodicNote = '';

    const uniquePosW = [];
    for (const e of activeEntries) {
      if (e.w > 1e-5 && !uniquePosW.some((u) => Math.abs(u - e.w) < 1e-5)) {
        uniquePosW.push(e.w);
      }
    }

    if (uniquePosW.length === 0) {
      w0 = 0;
      periodicNote = activeEntries.length === 0
        ? 'Uygulanan işlem (ör. sabit işaretin türevi) sonucunda tüm katsayılar sıfırlandı: y(t) = 0.'
        : 'İşaret yalnızca sabit (DC) bileşenden oluşur.';
    } else if (anyPiFreq && anyPlainFreq) {
      isPeriodic = false;
      w0 = Math.min(...uniquePosW);
      periodicNote = 'Dikkat: Hem π\'li hem π\'siz açısal frekanslar karıştığı için oranları irrasyoneldir — işaret periyodik değildir (ancak spektrum dürtüleri çizilebilir)!';
    } else {
      const scale = isPiUnit ? PI : 1;
      const rats = uniquePosW.map((w) => toRational(w / scale, 24));
      if (rats.some((r) => !r)) {
        isPeriodic = false;
        w0 = Math.min(...uniquePosW);
        periodicNote = 'Frekanslar rasyonel oranlı olmadığından ortak temel periyot bulunamadı.';
      } else {
        // GCD of fractions p_i/q_i = gcd(p_i) / lcm(q_i)
        let gNum = Math.abs(rats[0].p);
        let lDen = rats[0].q;
        for (let i = 1; i < rats.length; i++) {
          gNum = gcd(gNum, Math.abs(rats[i].p));
          lDen = lcm(lDen, rats[i].q);
        }
        w0 = (gNum / lDen) * scale;
      }
    }

    // Assign harmonic indices k and build coefficient summary
    const coeffsSummary = activeEntries.map((e) => {
      const k = w0 > 1e-6 && isPeriodic ? Math.round(e.w / w0) : null;
      const Xw = C.scale(e.ak, TWO_PI);
      return { w: e.w, k, ak: e.ak, Xw, colorKey: e.colorKey, sources: e.sources };
    });

    // Build clean textbook KaTeX steps
    const steps = [];
    if (productNotes.length > 0) {
      steps.push(stepItem(
        'Çarpım–Toplam Açılımı (L11 Örnek 6 / L12 Örnek 18–19)',
        'Sinüzoid çarpımları trigonometrik çarpım–toplam özdeşlikleriyle (frekansta konvolüsyonla özdeş) ayrıştırılır:',
        `\\begin{aligned} ${productNotes.join(' \\\\[6pt] ')} \\end{aligned}`
      ));
    }

    if (uniquePosW.length > 0 && isPeriodic) {
      const wListTex = uniquePosW.map((w) => texOmega(w, isPiUnit)).join(',\\;');
      const T0 = TWO_PI / w0;
      const T0Tex = isPiUnit ? texFrac(T0) : texPiFrac(2 / w0);
      steps.push(stepItem(
        'Temel Frekans (EBOB) ve Periyot',
        `İfade ${parsedTerms.length} bileşene ayrıldı; pozitif frekansların en büyük ortak böleni temel frekansı verir:`,
        `\\omega_0 = \\operatorname{EBOB}\\!\\left(${wListTex}\\right) = ${texOmega(w0, isPiUnit)}\\ \\text{rad/sn}, \\qquad T_0 = \\frac{2\\pi}{\\omega_0} = ${T0Tex}\\ \\text{sn}`
      ));
    } else {
      steps.push(stepItem('Periyodiklik Analizi', periodicNote, ''));
    }

    steps.push(stepItem(
      'Terim Terim Euler Açılımı',
      'Her sinüsoidal ve kareli terim karmaşık üstel bileşenlerine ayrılır:',
      eulerLines.length ? `\\begin{aligned} ${eulerLines.join(' \\\\[6pt] ')} \\end{aligned}` : 'x(t) = 0'
    ));

    if (hasL11) {
      steps.push(stepItem(
        'Uygulanan L11 Özellik Dönüşümü',
        (droppedDcOnInt ? 'Not: Periyodik integral için DC bileşen (a₀) sıfır alınmıştır. ' : '') +
          'Temel işaretin katsayılarına aşağıdaki L11 özellikleri sırayla uygulandı:',
        `\\begin{aligned} ${l11RuleParts.join(' \\\\[5pt] ')} \\end{aligned}`
      ));
    }

    const coefSym = hasL11 ? 'b' : 'a';
    const akTexLines = coeffsSummary.map((cs) => {
      const kLbl = cs.k !== null ? `${coefSym}_{${cs.k}}` : `${coefSym}(\\omega=${texOmega(cs.w, isPiUnit)})`;
      const comb = cs.sources.length > 1 ? '\\quad\\text{(birleştirildi)}' : '';
      return `${kLbl} &= ${texComplexFrac(cs.ak)} = ${texComplexPolar(cs.ak)} ${comb}`;
    });
    steps.push(stepItem(
      hasL11 ? 'Dönüştürülmüş Fourier Seri Katsayıları' : 'Fourier Seri Katsayıları',
      'Aynı frekanstaki üstel terimler toplanarak dikdörtgen ve kutupsal katsayılar elde edilir:',
      akTexLines.length ? `\\begin{aligned} ${akTexLines.join(' \\\\[6pt] ')} \\end{aligned}` : `${coefSym}_k = 0`
    ));

    const specTexLines = coeffsSummary.map((cs) => {
      const magPi = C.abs(cs.Xw) / PI;
      const ang = rad2deg(C.arg(cs.Xw));
      const valTex = Math.abs(cs.Xw.im) < 1e-4
        ? texPiFrac(cs.Xw.re / PI)
        : (Math.abs(cs.Xw.re) < 1e-4 ? `${cs.Xw.im < 0 ? '' : '-'}\\frac{${texPiFrac(magPi)}}{j}` : `${texPiFrac(magPi)}\\,e^{${ang >= 0 ? '' : '-'}j${fmtNum(Math.abs(ang), 1)}^\\circ}`);
      const shiftTex = Math.abs(cs.w) < 1e-6 ? '\\delta(\\omega)' : (cs.w > 0 ? `\\delta\\!\\left(\\omega - ${texOmega(cs.w, isPiUnit)}\\right)` : `\\delta\\!\\left(\\omega + ${texOmega(-cs.w, isPiUnit)}\\right)`);
      return `${valTex}\\,${shiftTex}`;
    });
    steps.push(stepItem(
      'Frekans Spektrumu',
      `Her harmonik ${texInline(`2\\pi ${coefSym}_k`)} ağırlığıyla ${texInline('\\omega = k\\omega_0')} noktasına yerleşir:`,
      specTexLines.length ? `X(\\omega) = ${specTexLines.join(' + ')}` : 'X(\\omega) = 0'
    ));

    // Evaluators & visual config
    const evalReal = (t) => {
      let sum = 0;
      for (const cs of coeffsSummary) {
        sum += cs.ak.re * Math.cos(cs.w * t) - cs.ak.im * Math.sin(cs.w * t);
      }
      return sum;
    };

    const maxW = coeffsSummary.reduce((m, cs) => Math.max(m, Math.abs(cs.w)), 2);
    const maxAmpX = coeffsSummary.reduce((m, cs) => Math.max(m, C.abs(cs.Xw)), PI);
    const maxTimeAmp = coeffsSummary.reduce((s, cs) => s + C.abs(cs.ak), 0.5);
    const tSpan = w0 > 1e-5 ? Math.min(2 * PI, Math.max(2, (TWO_PI / w0) * 1.5)) : PI;

    // Build phasorCfg for Fazör Lab (Multi-Harmonic Epicycle)
    const dcEntry = coeffsSummary.find((cs) => Math.abs(cs.w) < 1e-6);
    const posTerms = coeffsSummary
      .filter((cs) => cs.w > 1e-6)
      .map((cs) => ({
        label: cs.k !== null ? `k=±${cs.k} (ω=${fmtOmega(cs.w, isPiUnit)})` : `ω=${fmtOmega(cs.w, isPiUnit)}`,
        w: cs.w,
        ak: cs.ak,
        colorKey: cs.colorKey
      }));

    const phasorCfg = {
      mode: 'multi',
      exId: 0,
      title: hasL11 ? `Özel İşaret (L11): ${clean}` : `Özel İşaret: ${clean}`,
      dc: dcEntry ? dcEntry.ak.re : 0,
      tSpan: w0 > 1e-5 ? Math.min(TWO_PI, Math.max(1.5, TWO_PI / w0)) : TWO_PI,
      hasN: false,
      terms: posTerms
    };

    return {
      clean,
      w0,
      isPiUnit,
      isPeriodic,
      hasL11,
      coeffsSummary,
      termComponents: activeTerms,
      steps,
      evalReal,
      tMin: -tSpan,
      tMax: tSpan,
      yLim: Math.max(1.5, maxTimeAmp * 1.28),
      wLim: maxW * 1.3 + (isPiUnit ? PI : 1.5),
      valLim: Math.max(PI * 1.3, maxAmpX * 1.35),
      phasorCfg,
      timeMeta: w0 > 1e-5 && isPeriodic
        ? `ω₀ = ${fmtOmega(w0, isPiUnit)} rad/sn, T₀ = ${fmtNum(TWO_PI / w0, 2)} sn`
        : (activeEntries.length === 0 ? 'Sıfır İşaret' : (w0 === 0 ? 'Saf DC İşaret' : 'Periyodik olmayan bileşim')),
      specMeta: `${coeffsSummary.length} aktif spektrum bileşeni`
    };
  }

  SL.CustomSolver = { solveExpression, fmtOmega };
})();
