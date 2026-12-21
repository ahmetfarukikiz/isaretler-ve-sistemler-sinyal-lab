/* ==========================================================================
   Tab 4: BSM307 Slide 10 (L10) Examples Gallery — Örnek 1–9 + Custom Solver
   Clean Textbook KaTeX Derivations, 2D + 3D Complex Spectrum & Time Helix
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const {
    PI, TWO_PI, C, deg2rad, rad2deg, formatPiAngle, fmtNum,
    fmtFrac, fmtPiFrac, fmtComplexPolarFrac,
    texInline, texBlock, texFrac, texPiFrac, texAnglePi, texComplexFrac, texComplexPolar, gcd
  } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;
  const Viz3D = SL.Viz3D;

  function step(head, desc, eqTex) {
    return `<span class="step-head">${head}</span>` +
      (desc ? `<p class="step-note">${desc}</p>` : '') +
      (eqTex ? texBlock(eqTex) : '');
  }

  function texPhaseTerm(deg) {
    if (Math.abs(deg) < 0.5) return '';
    return deg > 0 ? ` + ${texAnglePi(deg)}` : ` - ${texAnglePi(Math.abs(deg))}`;
  }

  function texExpPhase(deg, neg = false) {
    if (Math.abs(deg) < 0.5) return '';
    const d = neg ? -deg : deg;
    return d > 0 ? `e^{j${texAnglePi(d)}}` : `e^{-j${texAnglePi(Math.abs(d))}}`;
  }

  function texMulPhase(baseTex, deg, neg = false) {
    const ep = texExpPhase(deg, neg);
    if (!ep) return baseTex;
    if (!baseTex) return ep;
    return `${baseTex}\\,${ep}`;
  }

  function makeAnalyticFromImpulses(impulses) {
    return (t) => {
      let re = 0, im = 0;
      for (const imp of impulses) {
        const akRe = imp.re / TWO_PI;
        const akIm = imp.im / TWO_PI;
        if (Math.abs(imp.w) < 1e-6) {
          re += akRe; im += akIm;
        } else if (imp.w > 0) {
          const cs = Math.cos(imp.w * t);
          const sn = Math.sin(imp.w * t);
          re += 2 * (akRe * cs - akIm * sn);
          im += 2 * (akRe * sn + akIm * cs);
        }
      }
      return { re, im };
    };
  }

  function makeRealFromImpulses(impulses) {
    return (t) => {
      let sum = 0;
      for (const imp of impulses) {
        const akRe = imp.re / TWO_PI;
        const akIm = imp.im / TWO_PI;
        sum += akRe * Math.cos(imp.w * t) - akIm * Math.sin(imp.w * t);
      }
      return sum;
    };
  }

  function formatFreqTexForChip(w, usePiHint) {
    const ratioPi = w / PI;
    if (usePiHint) return texPiFrac(ratioPi);
    // Check if w is a clean multiple of pi/q (q <= 6)
    for (let q = 1; q <= 6; q++) {
      const p = Math.round(ratioPi * q);
      if (p > 0 && Math.abs(ratioPi - p / q) < 1e-3) {
        return texPiFrac(ratioPi);
      }
    }
    return texFrac(w, 12, 2);
  }

  function buildHelixComponents(impulses, data, c) {
    // Reserve c.blue for the main total helix z(t) so solid component helices never blend into it
    const palette = [c.red, c.purple, c.pink, c.amber, c.green, '#0891b2'];
    const comps = [];
    const usePiHint = Boolean(data.wFormat);

    // 1. Optional DC component (w = 0)
    const dcImp = impulses.find((im) => Math.abs(im.w) < 1e-6);
    if (dcImp && Math.abs(dcImp.re) / TWO_PI > 1e-4) {
      const a0 = dcImp.re / TWO_PI;
      comps.push({
        key: 'dc',
        labelTex: `\\text{DC}\\ (${texFrac(a0)})`,
        color: c.amber,
        wallColor: c.amber + 'cc',
        evalC: () => ({ re: a0, im: 0 }),
        evalRe: () => a0,
        width: 1.9,
        dash: [],
        isComponent: true,
        projectRe: true
      });
    }

    // 2. Positive-frequency harmonics (sorted by omega, capped at 6 distinct active harmonics)
    const posImps = impulses
      .filter((im) => im.w > 1e-6 && Math.hypot(im.re, im.im) / TWO_PI > 1e-4)
      .sort((a, b) => a.w - b.w)
      .slice(0, 6);

    const usedColors = new Set([c.blue, ...comps.map((x) => x.color)]);
    let palIdx = 0;
    for (const imp of posImps) {
      const akRe = imp.re / TWO_PI;
      const akIm = imp.im / TWO_PI;
      const w = imp.w;

      // Prefer the impulse's own color if distinct from total blue & other components
      let col = imp.color;
      if (!col || usedColors.has(col)) {
        while (usedColors.has(palette[palIdx % palette.length]) && palIdx < palette.length * 2) {
          palIdx++;
        }
        col = palette[palIdx % palette.length];
        palIdx++;
      }
      usedColors.add(col);

      comps.push({
        key: `w_${w.toFixed(4)}`,
        labelTex: `\\omega = ${formatFreqTexForChip(w, usePiHint)}`,
        color: col,
        wallColor: col + 'cc',
        evalC: (t) => {
          const cs = Math.cos(w * t);
          const sn = Math.sin(w * t);
          return {
            re: 2 * (akRe * cs - akIm * sn),
            im: 2 * (akRe * sn + akIm * cs)
          };
        },
        evalRe: (t) => 2 * (akRe * Math.cos(w * t) - akIm * Math.sin(w * t)),
        width: 2.0,
        dash: [],
        isComponent: true,
        projectRe: true
      });
    }

    return comps;
  }

  const EXAMPLES = [
    // ========================================================================
    // ÖRNEK 1: A cos(w0 t + phi)
    // ========================================================================
    {
      id: 1,
      shortEq: 'x(t) = cos(2t)',
      shortTex: 'x(t) = \\cos(2t)',
      tag: 'Temel Kosinüs · Re Ekseni',
      slideRef: 'BSM307_L10.pdf · Sayfa 19–35',
      defaults: { A: 1.0, w0: 2, phaseDeg: 0 },
      phasorCfg: (p) => ({ mode: 'euler', fn: 'cos', amp: p.A, omega: p.w0, phaseDeg: p.phaseDeg }),
      controls: [
        { key: 'A', label: 'Genlik A', min: 0.5, max: 2.0, step: 0.25 },
        { key: 'w0', label: 'Temel Frekans ω₀ (rad/sn)', min: 1, max: 6, step: 1 },
        { key: 'phaseDeg', label: 'Faz Açısı φ (derece)', min: -180, max: 180, step: 15 }
      ],
      titleTex: (p) => `x(t) = ${Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A)}\\cos\\!\\left(${p.w0}t${texPhaseTerm(p.phaseDeg)}\\right)`,
      steps: (p) => {
        const phi = deg2rad(p.phaseDeg);
        const a1 = C.fromPolar(p.A / 2, phi);
        const am1 = C.conj(a1);
        const aPre = Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A);
        const argTex = `${p.w0}t${texPhaseTerm(p.phaseDeg)}`;
        return [
          step(
            'Temel Frekans ve Periyot',
            'İşaret tek kosinüs bileşeninden oluştuğu için temel açısal frekans doğrudan okunur:',
            `\\omega_0 = ${p.w0}\\ \\text{rad/sn}, \\qquad T_0 = \\frac{2\\pi}{\\omega_0} = ${texPiFrac(2 / p.w0)}\\ \\text{sn}`
          ),
          step(
            'Euler Özdeşliği ile Üstel Açılım',
            `Kosinüs için ${texInline('\\cos\\theta = \\frac{e^{j\\theta}+e^{-j\\theta}}{2}')} uygulanır ve sabit faz ayrıştırılır:`,
            `x(t) = ${aPre}\\frac{e^{j(${argTex})} + e^{-j(${argTex})}}{2} = ${texMulPhase(texFrac(p.A / 2), p.phaseDeg)}\\,e^{j${p.w0}t} + ${texMulPhase(texFrac(p.A / 2), p.phaseDeg, true)}\\,e^{-j${p.w0}t}`
          ),
          step(
            'Fourier Seri Katsayıları',
            `${texInline('x(t) = \\sum_{k=-\\infty}^{\\infty} a_k e^{jk\\omega_0 t}')} ile üstler eşleştirilir (${texInline('k = \\pm 1')}):`,
            `a_1 = ${texComplexFrac(a1)} = ${texComplexPolar(a1)}, \\qquad a_{-1} = ${texComplexFrac(am1)} = ${texComplexPolar(am1)}, \\qquad a_k = 0\\ (k \\neq \\pm 1)`
          ),
          step(
            'Frekans Spektrumu',
            p.phaseDeg === 0
              ? 'Saf kosinüs çift simetrik olduğundan her iki dürtü de 3D uzayda Re ekseninde dik durur:'
              : `Faz açısı nedeniyle ${texInline('\\pm\\omega_0')} vektörleri Re–Im düzleminde zıt açılarla eğilir:`,
            `X(\\omega) = 2\\pi a_1\\,\\delta(\\omega - ${p.w0}) + 2\\pi a_{-1}\\,\\delta(\\omega + ${p.w0}), \\qquad |X(\\pm ${p.w0})| = ${texPiFrac(p.A)}`
          )
        ];
      },
      getData(p, c) {
        const phi = deg2rad(p.phaseDeg);
        const zP = C.fromPolar(p.A * PI, phi);
        const zM = C.conj(zP);
        const impulses = [
          { w: -p.w0, re: zM.re, im: zM.im, color: c.blue, label: p.phaseDeg === 0 ? fmtPiFrac(p.A) : `${fmtPiFrac(p.A)}∠${-p.phaseDeg}°` },
          { w: p.w0, re: zP.re, im: zP.im, color: c.blue, label: p.phaseDeg === 0 ? fmtPiFrac(p.A) : `${fmtPiFrac(p.A)}∠${p.phaseDeg}°` }
        ];
        return {
          tMin: -PI, tMax: PI, yLim: Math.max(1.4, p.A * 1.35),
          wLim: Math.max(4, p.w0 + 2), valLim: Math.max(PI * 1.4, p.A * PI * 1.35),
          impulses,
          evalReal: (t) => p.A * Math.cos(p.w0 * t + phi),
          timeMeta: `ω₀ = ${p.w0} rad/sn, φ = ${p.phaseDeg}°`,
          specMeta: `|X(±${p.w0})| = ${fmtPiFrac(p.A)}`,
          caption3d: p.phaseDeg === 0
            ? `Saf kosinüste ${texInline('\\omega = \\pm ' + p.w0)} dürtüleri tamamen <strong>Re</strong> düzleminde dik durur; alt Im tabanında izdüşümleri sıfırdır.`
            : `${texInline('\\varphi = ' + p.phaseDeg + '^\\circ')} fazı nedeniyle ${texInline('+' + p.w0)} ve ${texInline('-' + p.w0)} vektörleri zıt yönlerde eğilerek hem Re duvarında hem Im tabanında izdüşüm bırakır.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 2: A sin(w0 t + phi)
    // ========================================================================
    {
      id: 2,
      shortEq: 'x(t) = sin(2t)',
      shortTex: 'x(t) = \\sin(2t)',
      tag: 'Temel Sinüs · Im Ekseni',
      slideRef: 'BSM307_L10.pdf · Sayfa 36–45',
      defaults: { A: 1.0, w0: 2, phaseDeg: 0 },
      phasorCfg: (p) => ({ mode: 'euler', fn: 'sin', amp: p.A, omega: p.w0, phaseDeg: p.phaseDeg }),
      controls: [
        { key: 'A', label: 'Genlik A', min: 0.5, max: 2.0, step: 0.25 },
        { key: 'w0', label: 'Temel Frekans ω₀ (rad/sn)', min: 1, max: 6, step: 1 },
        { key: 'phaseDeg', label: 'Faz Açısı φ (derece)', min: -180, max: 180, step: 15 }
      ],
      titleTex: (p) => `x(t) = ${Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A)}\\sin\\!\\left(${p.w0}t${texPhaseTerm(p.phaseDeg)}\\right)`,
      steps: (p) => {
        const phi = deg2rad(p.phaseDeg);
        const a1 = C.fromPolar(p.A / 2, phi - PI / 2);
        const am1 = C.conj(a1);
        const argTex = `${p.w0}t${texPhaseTerm(p.phaseDeg)}`;
        const aNum = Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A);
        return [
          step(
            'Temel Frekans ve Periyot',
            'İşaretin açısal frekansı ve temel periyodu:',
            `\\omega_0 = ${p.w0}\\ \\text{rad/sn}, \\qquad T_0 = \\frac{2\\pi}{${p.w0}} = ${texPiFrac(2 / p.w0)}\\ \\text{sn}`
          ),
          step(
            'Euler Sinüs Açılımı',
            `${texInline('\\sin\\theta = \\frac{e^{j\\theta} - e^{-j\\theta}}{2j}')} ve ${texInline('\\frac{1}{j} = -j = e^{-j\\frac{\\pi}{2}}')} özdeşliği uygulanır:`,
            `x(t) = ${aNum}\\frac{e^{j(${argTex})} - e^{-j(${argTex})}}{2j} = \\frac{${aNum || '1'}${texExpPhase(p.phaseDeg)}}{2j}\\,e^{j${p.w0}t} - \\frac{${aNum || '1'}${texExpPhase(p.phaseDeg, true)}}{2j}\\,e^{-j${p.w0}t}`
          ),
          step(
            'Fourier Seri Katsayıları',
            'Paydadaki j birimi paya alınarak dikdörtgen ve kutupsal katsayılar yazılır:',
            `a_1 = ${texComplexFrac(a1)} = ${texComplexPolar(a1)}, \\qquad a_{-1} = ${texComplexFrac(am1)} = ${texComplexPolar(am1)}, \\qquad a_k = 0\\ (k \\neq \\pm 1)`
          ),
          step(
            'Frekans Spektrumu (Slayt 45)',
            'Tek simetrik saf sinüsün spektrumu tamamen Im ekseni boyunca zıt yönlere bakar:',
            `X(+${p.w0}) = ${texComplexFrac(C.scale(a1, TWO_PI))} = \\frac{${texMulPhase(texPiFrac(p.A), p.phaseDeg)}}{j}, \\qquad X(-${p.w0}) = -\\frac{${texMulPhase(texPiFrac(p.A), p.phaseDeg, true)}}{j}`
          )
        ];
      },
      getData(p, c) {
        const phi = deg2rad(p.phaseDeg);
        const zP = C.fromPolar(p.A * PI, phi - PI / 2);
        const zM = C.conj(zP);
        const impulses = [
          { w: -p.w0, re: zM.re, im: zM.im, color: c.pink, label: p.phaseDeg === 0 ? `−${fmtPiFrac(p.A)}/j (+j)` : `${fmtPiFrac(p.A)}∠${Math.round(rad2deg(C.arg(zM)))}°` },
          { w: p.w0, re: zP.re, im: zP.im, color: c.pink, label: p.phaseDeg === 0 ? `${fmtPiFrac(p.A)}/j (−j)` : `${fmtPiFrac(p.A)}∠${Math.round(rad2deg(C.arg(zP)))}°` }
        ];
        return {
          tMin: -PI, tMax: PI, yLim: Math.max(1.4, p.A * 1.35),
          wLim: Math.max(4, p.w0 + 2), valLim: Math.max(PI * 1.4, p.A * PI * 1.35),
          impulses,
          evalReal: (t) => p.A * Math.sin(p.w0 * t + phi),
          timeMeta: `ω₀ = ${p.w0} rad/sn, φ = ${p.phaseDeg}°`,
          specMeta: `X(+${p.w0}) = ${fmtPiFrac(p.A)}/j`,
          caption3d: `Saf sinüste (${texInline('\\varphi=0^\\circ')}) arka Re duvarındaki izdüşümler sıfırdır; tüm spektrum alt pembe <strong>Im</strong> eksenindedir.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 3: sin(2t + pi/4)
    // ========================================================================
    {
      id: 3,
      shortEq: 'x(t) = sin(2t + π/4)',
      shortTex: 'x(t) = \\sin\\!(2t + \\tfrac{\\pi}{4})',
      tag: 'Faz Kaymalı Sinüs · 3D Eğik',
      slideRef: 'BSM307_L10.pdf · Sayfa 46–55',
      defaults: { A: 1.0, w0: 2, phaseDeg: 45 },
      phasorCfg: (p) => ({ mode: 'euler', fn: 'sin', amp: p.A, omega: p.w0, phaseDeg: p.phaseDeg }),
      controls: [
        { key: 'A', label: 'Genlik A', min: 0.5, max: 2.0, step: 0.25 },
        { key: 'w0', label: 'Temel Frekans ω₀ (rad/sn)', min: 1, max: 6, step: 1 },
        { key: 'phaseDeg', label: 'Faz Açısı φ (derece)', min: -180, max: 180, step: 15 }
      ],
      titleTex: (p) => `x(t) = ${Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A)}\\sin\\!\\left(${p.w0}t${texPhaseTerm(p.phaseDeg)}\\right)`,
      steps: (p) => {
        const a1 = C.fromPolar(p.A / 2, deg2rad(p.phaseDeg - 90));
        const am1 = C.conj(a1);
        const aNum = Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A);
        const argTex = `${p.w0}t${texPhaseTerm(p.phaseDeg)}`;
        return [
          step(
            'Temel Frekans ve Zaman Kayması',
            'Faz açısı temel frekansı değiştirmez; dalgayı zamanda kaydırır:',
            `\\omega_0 = ${p.w0}\\ \\text{rad/sn}, \\qquad \\varphi = ${texAnglePi(p.phaseDeg)} = ${p.phaseDeg}^\\circ, \\qquad \\Delta t = \\frac{\\varphi}{\\omega_0} = ${texPiFrac(p.phaseDeg / (180 * p.w0))}\\ \\text{sn}`
          ),
          step(
            'Euler Açılımı ve Faz Çarpanının Ayrılması (Slayt 49–51)',
            'Üstel içindeki sabit faz çarpım olarak ayrılır:',
            `x(t) = ${aNum}\\frac{e^{j(${argTex})} - e^{-j(${argTex})}}{2j} = \\frac{${aNum || '1'}${texExpPhase(p.phaseDeg)}}{2j}\\,e^{j${p.w0}t} - \\frac{${aNum || '1'}${texExpPhase(p.phaseDeg, true)}}{2j}\\,e^{-j${p.w0}t}`
          ),
          step(
            'Fourier Seri Katsayıları (Slayt 52–53)',
            `${texInline('1/j = e^{-j90^\\circ}')} olduğundan faz açısı ${texInline('\\varphi - 90^\\circ = ' + (p.phaseDeg - 90) + '^\\circ')} olur:`,
            `a_1 = ${texComplexFrac(a1)} = ${texComplexPolar(a1)}, \\qquad a_{-1} = ${texComplexFrac(am1)} = ${texComplexPolar(am1)}`
          ),
          step(
            'Frekans Spektrumu (Slayt 55)',
            `Genlik spektrumu ${texInline('|X(\\pm ' + p.w0 + ')| = ' + texPiFrac(p.A))} sabit kalırken, 3D vektör hem Re hem Im bileşeni kazanır:`,
            `X(+${p.w0}) = \\frac{${texMulPhase(texPiFrac(p.A), p.phaseDeg)}}{j} = ${texPiFrac(p.A)}\\,e^{j(${p.phaseDeg - 90}^\\circ)}, \\qquad X(-${p.w0}) = ${texPiFrac(p.A)}\\,e^{j(${90 - p.phaseDeg}^\\circ)}`
          )
        ];
      },
      getData(p, c) {
        const phi = deg2rad(p.phaseDeg);
        const zP = C.fromPolar(p.A * PI, phi - PI / 2);
        const zM = C.conj(zP);
        const impulses = [
          { w: -p.w0, re: zM.re, im: zM.im, color: c.green, label: `${fmtPiFrac(p.A)}∠${Math.round(rad2deg(C.arg(zM)))}°` },
          { w: p.w0, re: zP.re, im: zP.im, color: c.green, label: `${fmtPiFrac(p.A)}∠${Math.round(rad2deg(C.arg(zP)))}°` }
        ];
        return {
          tMin: -PI, tMax: PI, yLim: Math.max(1.4, p.A * 1.35),
          wLim: Math.max(4, p.w0 + 2), valLim: Math.max(PI * 1.4, p.A * PI * 1.35),
          impulses,
          evalReal: (t) => p.A * Math.sin(p.w0 * t + phi),
          evalRef: (t) => p.A * Math.sin(p.w0 * t),
          timeMeta: `φ = ${p.phaseDeg}° (${formatPiAngle(p.phaseDeg)})`,
          specMeta: `X(+${p.w0}) = ${fmtPiFrac(p.A)}∠${Math.round(rad2deg(C.arg(zP)))}°`,
          caption3d: `${texInline('\\varphi = ' + p.phaseDeg + '^\\circ')} fazlı sinüs hem Re (yeşil duvar) hem Im (pembe taban) bileşenine sahip olduğu için 3D vektör iki düzleme birden izdüşüm bırakır.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 4: A1 cos(w1 t + phi1) + A2 sin(w2 t + phi2)
    // ========================================================================
    {
      id: 4,
      shortEq: 'cos(4t) + sin(6t)',
      shortTex: '\\cos(4t) + \\sin(6t)',
      tag: '3D: cos (Re) + sin (Im)',
      slideRef: 'BSM307_L10.pdf · Sayfa 56–65',
      defaults: { A1: 1.0, w1: 4, phi1: 0, A2: 1.0, w2: 6, phi2: 0 },
      phasorCfg: (p) => {
        const a1 = C.fromPolar(p.A1 / 2, deg2rad(p.phi1));
        const a2 = C.fromPolar(p.A2 / 2, deg2rad(p.phi2) - PI / 2);
        const w0 = gcd(p.w1, p.w2);
        return {
          mode: 'multi',
          exId: 4,
          title: `Örnek 4: ${fmtFrac(p.A1)}cos(${p.w1}t) + ${fmtFrac(p.A2)}sin(${p.w2}t)`,
          dc: 0,
          tSpan: TWO_PI,
          hasN: false,
          terms: [
            { label: `k=±${p.w1 / w0} (cos ${p.w1}t)`, w: p.w1, ak: a1, colorKey: 'blue' },
            { label: `k=±${p.w2 / w0} (sin ${p.w2}t)`, w: p.w2, ak: a2, colorKey: 'red' }
          ]
        };
      },
      controls: [
        { key: 'A1', label: 'cos Genliği A₁', min: 0.25, max: 2.0, step: 0.25 },
        { key: 'w1', label: 'cos(ω₁t) Frekansı ω₁', min: 1, max: 10, step: 1 },
        { key: 'phi1', label: 'cos Fazı φ₁ (derece)', min: -180, max: 180, step: 15 },
        { key: 'A2', label: 'sin Genliği A₂', min: 0.25, max: 2.0, step: 0.25 },
        { key: 'w2', label: 'sin(ω₂t) Frekansı ω₂', min: 1, max: 10, step: 1 },
        { key: 'phi2', label: 'sin Fazı φ₂ (derece)', min: -180, max: 180, step: 15 }
      ],
      titleTex: (p) => `x(t) = ${Math.abs(p.A1 - 1) < 1e-3 ? '' : texFrac(p.A1)}\\cos(${p.w1}t${texPhaseTerm(p.phi1)}) + ${Math.abs(p.A2 - 1) < 1e-3 ? '' : texFrac(p.A2)}\\sin(${p.w2}t${texPhaseTerm(p.phi2)})`,
      steps: (p) => {
        const w0 = gcd(p.w1, p.w2);
        const k1 = p.w1 / w0;
        const k2 = p.w2 / w0;
        const aCos = C.fromPolar(p.A1 / 2, deg2rad(p.phi1));
        const aSin = C.fromPolar(p.A2 / 2, deg2rad(p.phi2 - 90));
        const sumSame = C.add(aCos, aSin);
        return [
          step(
            'Ortak Temel Frekans — EBOB (Slayt 57–58)',
            'İki sinüsoid de ortak bir temel frekansın tam katı olmalıdır:',
            `k\\omega_0 = ${p.w1},\\quad l\\omega_0 = ${p.w2} \\;\\Longrightarrow\\; \\omega_0 = \\operatorname{EBOB}(${p.w1}, ${p.w2}) = ${w0}\\ \\text{rad/sn}, \\quad T_0 = ${texPiFrac(2 / w0)}\\ \\text{sn}`
          ),
          step(
            'Harmonik İndeksleri ve Euler Açılımı (Slayt 59)',
            `Kosinüs terimi ${texInline('k = \\pm ' + k1)}, sinüs terimi ${texInline('l = \\pm ' + k2)} harmoniğine karşılık gelir:`,
            `x(t) = ${texFrac(p.A1 / 2)}${texExpPhase(p.phi1)}e^{j${p.w1}t} + ${texFrac(p.A1 / 2)}${texExpPhase(p.phi1, true)}e^{-j${p.w1}t} + \\frac{${Math.abs(p.A2 - 1) < 1e-3 ? '' : texFrac(p.A2)}${texExpPhase(p.phi2) || (Math.abs(p.A2 - 1) < 1e-3 ? '1' : '')}}{2j}e^{j${p.w2}t} - \\frac{${Math.abs(p.A2 - 1) < 1e-3 ? '' : texFrac(p.A2)}${texExpPhase(p.phi2, true) || (Math.abs(p.A2 - 1) < 1e-3 ? '1' : '')}}{2j}e^{-j${p.w2}t}`
          ),
          p.w1 === p.w2
            ? step(
                'Aynı Frekans Birleşimi',
                `Her iki terim de ${texInline('k = \\pm 1')} harmoniğinde olduğundan katsayılar toplanır:`,
                `a_1 = \\left(${texComplexFrac(aCos)}\\right) + \\left(${texComplexFrac(aSin)}\\right) = ${texComplexFrac(sumSame)} = ${texComplexPolar(sumSame)}, \\qquad a_{-1} = a_1^*`
              )
            : step(
                'Fourier Seri Katsayıları (Slayt 60–63)',
                `Diğer tüm harmonikler (${texInline('k \\neq \\pm ' + k1 + ', \\pm ' + k2)}) sıfırdır:`,
                `\\begin{aligned} a_{${k1}} &= ${texComplexFrac(aCos)}, & a_{-${k1}} &= ${texComplexFrac(C.conj(aCos))} \\\\[4pt] a_{${k2}} &= ${texComplexFrac(aSin)}, & a_{-${k2}} &= ${texComplexFrac(C.conj(aSin))} \\end{aligned}`
              ),
          step(
            '3D Spektrum Yorumu (Slayt 65)',
            `2D çizimde aynı eksene konulan mavi ${texInline(texPiFrac(p.A1))} (Reel) ile kırmızı ${texInline('\\pm ' + texPiFrac(p.A2) + '/j')} (İmajiner), 3D'de birbirine tam 90° dik durur:`,
            `X(\\pm ${p.w1}) = ${texPiFrac(p.A1)}\\ \\text{(Re)}, \\qquad X(+${p.w2}) = \\frac{${texPiFrac(p.A2)}}{j} = -j${texPiFrac(p.A2)}\\ \\text{(Im)}`
          )
        ];
      },
      getData(p, c) {
        const w0 = gcd(p.w1, p.w2);
        const ph1 = deg2rad(p.phi1);
        const ph2 = deg2rad(p.phi2);
        const z1P = C.fromPolar(p.A1 * PI, ph1);
        const z1M = C.conj(z1P);
        const z2P = C.fromPolar(p.A2 * PI, ph2 - PI / 2);
        const z2M = C.conj(z2P);

        let impulses;
        if (p.w1 === p.w2) {
          const sumP = C.add(z1P, z2P);
          const sumM = C.add(z1M, z2M);
          impulses = [
            { w: -p.w1, re: sumM.re, im: sumM.im, color: c.purple, label: `${fmtPiFrac(C.abs(sumM) / PI)}∠${Math.round(rad2deg(C.arg(sumM)))}°` },
            { w: p.w1, re: sumP.re, im: sumP.im, color: c.purple, label: `${fmtPiFrac(C.abs(sumP) / PI)}∠${Math.round(rad2deg(C.arg(sumP)))}°` }
          ];
        } else {
          impulses = [
            { w: -p.w2, re: z2M.re, im: z2M.im, color: c.red, label: p.phi2 === 0 ? `−${fmtPiFrac(p.A2)}/j` : `${fmtPiFrac(p.A2)}∠${Math.round(rad2deg(C.arg(z2M)))}°` },
            { w: -p.w1, re: z1M.re, im: z1M.im, color: c.blue, label: p.phi1 === 0 ? fmtPiFrac(p.A1) : `${fmtPiFrac(p.A1)}∠${-p.phi1}°` },
            { w: p.w1, re: z1P.re, im: z1P.im, color: c.blue, label: p.phi1 === 0 ? fmtPiFrac(p.A1) : `${fmtPiFrac(p.A1)}∠${p.phi1}°` },
            { w: p.w2, re: z2P.re, im: z2P.im, color: c.red, label: p.phi2 === 0 ? `${fmtPiFrac(p.A2)}/j` : `${fmtPiFrac(p.A2)}∠${Math.round(rad2deg(C.arg(z2P)))}°` }
          ];
        }

        const evalCos = (t) => p.A1 * Math.cos(p.w1 * t + ph1);
        const evalSin = (t) => p.A2 * Math.sin(p.w2 * t + ph2);
        return {
          tMin: -PI, tMax: PI, yLim: Math.max(2.3, (p.A1 + p.A2) * 1.2),
          wLim: Math.max(p.w1, p.w2) + 2, valLim: Math.max(PI * 1.45, Math.max(p.A1, p.A2) * PI * 1.4),
          impulses,
          evalReal: (t) => evalCos(t) + evalSin(t),
          timeMeta: `EBOB ω₀ = ${w0} rad/sn`,
          specMeta: `k=±${p.w1 / w0} (Re), l=±${p.w2 / w0} (Im)`,
          caption3d: `Arka <strong>Re duvarında</strong> yalnızca mavi ${texInline('\\cos(' + p.w1 + 't)')} izdüşümleri, alt <strong>Im tabanında</strong> yalnızca kırmızı ${texInline('\\sin(' + p.w2 + 't)')} izdüşümleri görünür.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 5: A sin²(w t + phi)
    // ========================================================================
    {
      id: 5,
      shortEq: 'x(t) = sin²(2t)',
      shortTex: 'x(t) = \\sin^2(2t)',
      tag: 'DC + 2× Frekans · Negatif Re',
      slideRef: 'BSM307_L10.pdf · Sayfa 66–77',
      defaults: { A: 1.0, w: 2, phaseDeg: 0 },
      phasorCfg: (p) => {
        const w0 = 2 * p.w;
        const a1 = C.fromPolar(p.A / 4, PI + 2 * deg2rad(p.phaseDeg));
        return {
          mode: 'multi',
          exId: 5,
          title: `Örnek 5: ${fmtFrac(p.A)}sin²(${p.w}t)`,
          dc: p.A / 2,
          tSpan: TWO_PI,
          hasN: false,
          terms: [{ label: `k=±1 (ω₀=${w0})`, w: w0, ak: a1, colorKey: 'blue' }]
        };
      },
      controls: [
        { key: 'A', label: 'Genlik A', min: 0.5, max: 2.0, step: 0.25 },
        { key: 'w', label: 'İç Frekans ω (sin²(ωt))', min: 1, max: 5, step: 1 },
        { key: 'phaseDeg', label: 'Faz φ (derece)', min: -90, max: 90, step: 15 }
      ],
      titleTex: (p) => `x(t) = ${Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A)}\\sin^2\\!\\left(${p.w}t${texPhaseTerm(p.phaseDeg)}\\right)`,
      steps: (p) => {
        const w0 = 2 * p.w;
        const a1 = C.fromPolar(p.A / 4, PI + 2 * deg2rad(p.phaseDeg));
        const aPre = Math.abs(p.A - 1) < 1e-3 ? '' : texFrac(p.A);
        const th = `${p.w}t${texPhaseTerm(p.phaseDeg)}`;
        const th2 = `${w0}t${texPhaseTerm(2 * p.phaseDeg)}`;
        return [
          step(
            'Euler İfadesinin Karesi (Slayt 67–68)',
            `Paydada ${texInline('(2j)^2 = -4')} elde edilir; çarpım açıldığında frekans iki katına çıkar:`,
            `x(t) = ${aPre}\\left(\\frac{e^{j(${th})} - e^{-j(${th})}}{2j}\\right)^2 = ${aPre}\\frac{e^{j(${th2})} - 2 + e^{-j(${th2})}}{-4}`
          ),
          step(
            'Temel Frekans ve Trigonometrik Karşılık (Slayt 69–70, 77)',
            `Temel açısal frekans ${texInline('\\omega_0 = ' + w0 + '\\ \\text{rad/sn}')} olur:`,
            `x(t) = ${texFrac(p.A / 2)} - ${texFrac(p.A / 4)}e^{j(${th2})} - ${texFrac(p.A / 4)}e^{-j(${th2})} = ${texFrac(p.A / 2)} - ${texFrac(p.A / 2)}\\cos(${th2})`
          ),
          step(
            'Fourier Seri Katsayıları (Slayt 71–73)',
            'İşaret daima pozitif olduğundan sıfır frekansında pozitif DC bileşen doğar:',
            `a_0 = ${texFrac(p.A / 2)}, \\qquad a_1 = ${texComplexFrac(a1)}, \\qquad a_{-1} = ${texComplexFrac(C.conj(a1))}, \\qquad a_k = 0\\ (k \\neq 0, \\pm 1)`
          ),
          step(
            'Frekans Spektrumu (Slayt 75)',
            `${texInline('\\omega = 0')} noktasında yukarı, ${texInline('\\omega = \\pm ' + w0)} noktalarında aşağı yönlü dürtüler oluşur:`,
            `X(0) = ${texPiFrac(p.A)}, \\qquad X(+${w0}) = ${texComplexFrac(C.scale(a1, TWO_PI))}, \\qquad X(-${w0}) = ${texComplexFrac(C.scale(C.conj(a1), TWO_PI))}`
          )
        ];
      },
      getData(p, c) {
        const w0 = 2 * p.w;
        const phi = deg2rad(p.phaseDeg);
        const zP = C.fromPolar((p.A * PI) / 2, PI + 2 * phi);
        const zM = C.conj(zP);
        const impulses = [
          { w: -w0, re: zM.re, im: zM.im, color: c.blue, label: p.phaseDeg === 0 ? fmtPiFrac(-p.A / 2) : `${fmtPiFrac(p.A / 2)}∠${Math.round(rad2deg(C.arg(zM)))}°` },
          { w: 0, re: p.A * PI, im: 0, color: c.amber, label: `${fmtPiFrac(p.A)} (DC)` },
          { w: w0, re: zP.re, im: zP.im, color: c.blue, label: p.phaseDeg === 0 ? fmtPiFrac(-p.A / 2) : `${fmtPiFrac(p.A / 2)}∠${Math.round(rad2deg(C.arg(zP)))}°` }
        ];
        return {
          tMin: -PI, tMax: PI, yLim: Math.max(1.35, p.A * 1.35),
          wLim: w0 + 2, valLim: Math.max(PI * 1.4, p.A * PI * 1.35),
          impulses,
          evalReal: (t) => p.A * Math.pow(Math.sin(p.w * t + phi), 2),
          evalRef: () => p.A * 0.5,
          timeMeta: `ω₀ = ${w0} rad/sn, DC = ${fmtFrac(p.A * 0.5)}`,
          specMeta: `X(0) = ${fmtPiFrac(p.A)}, |X(±${w0})| = ${fmtPiFrac(p.A / 2)}`,
          caption3d: `DC bileşen (sarı) ${texInline('+\\text{Re}')} yönünde yukarı, ${texInline('\\omega = \\pm ' + w0)} dürtüleri ise ${texInline('-\\text{Re}')} yönünde aşağı bakar.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 6: Sentez Örneği (w0 = 2pi)
    // ========================================================================
    {
      id: 6,
      shortEq: 'a₀=1, a±₁=¼, a±₂=⅓, a±₄=½',
      shortTex: 'a_0=1,\\; a_{\\pm 1}=\\tfrac{1}{4},\\; a_{\\pm 2}=\\tfrac{1}{3},\\; a_{\\pm 4}=\\tfrac{1}{2}',
      tag: 'Sentez · Harmonik Katmanları',
      slideRef: 'BSM307_L10.pdf · Sayfa 78–86',
      defaults: { a0: 1.0, a1: 0.25, a2: 1 / 3, a4: 0.5, ph4: 0 },
      phasorCfg: (p) => ({
        mode: 'multi',
        exId: 6,
        title: `Örnek 6: Sentez (ω₀ = 2π)`,
        dc: p.a0,
        tSpan: 2.0,
        hasN: false,
        terms: [
          { label: 'k=±1 (2π)', w: TWO_PI, ak: { re: p.a1, im: 0 }, colorKey: 'red' },
          { label: 'k=±2 (4π)', w: 4 * PI, ak: { re: p.a2, im: 0 }, colorKey: 'green' },
          { label: 'k=±4 (8π)', w: 8 * PI, ak: C.fromPolar(p.a4, deg2rad(p.ph4)), colorKey: 'blue' }
        ].filter((t) => C.abs(t.ak) > 1e-4)
      }),
      controls: [
        { key: 'a0', label: 'DC Bileşen a₀', min: 0, max: 2.0, step: 0.25 },
        { key: 'a1', label: '1. Harmonik |a±₁| (Slayt: 1/4)', min: 0, max: 0.75, step: 0.05 },
        { key: 'a2', label: '2. Harmonik |a±₂| (Slayt: 1/3)', min: 0, max: 0.75, step: 1 / 12 },
        { key: 'a4', label: '4. Harmonik |a±₄| (Slayt: 1/2)', min: 0, max: 1.0, step: 0.1 },
        { key: 'ph4', label: '4. Harmonik Fazı ∠a₄ (derece)', min: -180, max: 180, step: 15 }
      ],
      titleTex: () => `\\omega_0 = 2\\pi\\ \\text{rad/sn} \\quad (\\text{Sentez})`,
      steps: (p) => [
        step(
          'Verilen Katsayılar ve Sentez Toplamı (Slayt 78–79)',
          `${texInline('T_0 = 1\\ \\text{sn}')} ve ${texInline('a_{\\pm 3} = 0')} için sonlu Fourier toplamı kurulur:`,
          `x(t) = \\sum_{k=-4}^{4} a_k\\,e^{jk2\\pi t}, \\qquad a_0=${texFrac(p.a0)},\\; a_{\\pm 1}=${texFrac(p.a1)},\\; a_{\\pm 2}=${texFrac(p.a2)},\\; |a_{\\pm 4}|=${texFrac(p.a4)}`
        ),
        step(
          'Eşlenik Çiftlerin Kosinüse Dönüşümü (Slayt 82–85)',
          `Her ${texInline('k \\ge 1')} çiftinde ${texInline('a_k e^{jk2\\pi t} + a_{-k} e^{-jk2\\pi t} = 2|a_k|\\cos(2k\\pi t + \\angle a_k)')} uygulanır:`,
          `\\begin{aligned} k=\\pm 1:&\\quad 2\\cdot ${texFrac(p.a1)}\\cos(2\\pi t) = ${texFrac(2 * p.a1)}\\cos(2\\pi t) \\\\[4pt] k=\\pm 2:&\\quad 2\\cdot ${texFrac(p.a2)}\\cos(4\\pi t) = ${texFrac(2 * p.a2)}\\cos(4\\pi t) \\\\[4pt] k=\\pm 4:&\\quad 2\\cdot ${texFrac(p.a4)}\\cos(8\\pi t${texPhaseTerm(p.ph4)}) = ${texFrac(2 * p.a4)}\\cos(8\\pi t${texPhaseTerm(p.ph4)}) \\end{aligned}`
        ),
        step(
          'Nihai Sentez İşareti (Slayt 86)',
          'Tüm harmonikler toplandığında periyodik işaret elde edilir:',
          `x(t) = ${texFrac(p.a0)} + ${texFrac(2 * p.a1)}\\cos(2\\pi t) + ${texFrac(2 * p.a2)}\\cos(4\\pi t) + ${texFrac(2 * p.a4)}\\cos(8\\pi t${texPhaseTerm(p.ph4)})`
        )
      ],
      getData(p, c) {
        const ph4 = deg2rad(p.ph4);
        const z4P = C.fromPolar(TWO_PI * p.a4, ph4);
        const z4M = C.conj(z4P);
        const impulses = [];
        if (p.a4 > 1e-3) impulses.push({ w: -4 * TWO_PI, re: z4M.re, im: z4M.im, color: c.blue, label: fmtPiFrac(2 * p.a4) });
        if (p.a2 > 1e-3) impulses.push({ w: -2 * TWO_PI, re: TWO_PI * p.a2, im: 0, color: c.green, label: fmtPiFrac(2 * p.a2) });
        if (p.a1 > 1e-3) impulses.push({ w: -TWO_PI, re: TWO_PI * p.a1, im: 0, color: c.red, label: fmtPiFrac(2 * p.a1) });
        if (p.a0 > 1e-3) impulses.push({ w: 0, re: TWO_PI * p.a0, im: 0, color: c.amber, label: fmtPiFrac(2 * p.a0) });
        if (p.a1 > 1e-3) impulses.push({ w: TWO_PI, re: TWO_PI * p.a1, im: 0, color: c.red, label: fmtPiFrac(2 * p.a1) });
        if (p.a2 > 1e-3) impulses.push({ w: 2 * TWO_PI, re: TWO_PI * p.a2, im: 0, color: c.green, label: fmtPiFrac(2 * p.a2) });
        if (p.a4 > 1e-3) impulses.push({ w: 4 * TWO_PI, re: z4P.re, im: z4P.im, color: c.blue, label: fmtPiFrac(2 * p.a4) });

        const c1 = (t) => 2 * p.a1 * Math.cos(TWO_PI * t);
        const c2 = (t) => 2 * p.a2 * Math.cos(4 * PI * t);
        const c4 = (t) => 2 * p.a4 * Math.cos(8 * PI * t + ph4);
        return {
          tMin: -1, tMax: 1, yLim: Math.max(2.5, p.a0 + 2 * (p.a1 + p.a2 + p.a4) + 0.5),
          wLim: 5 * TWO_PI, valLim: Math.max(TWO_PI * 1.25, TWO_PI * Math.max(p.a0, p.a4) * 1.3),
          wTicks: [-4 * TWO_PI, -2 * TWO_PI, -TWO_PI, 0, TWO_PI, 2 * TWO_PI, 4 * TWO_PI],
          wFormat: (v) => v === 0 ? '0' : `${Math.round(v / PI)}π`,
          impulses,
          evalReal: (t) => p.a0 + c1(t) + c2(t) + c4(t),
          timeMeta: `T₀ = 1 sn, ω₀ = 2π rad/sn`,
          specMeta: `k = 0, ±1, ±2, ±4`,
          caption3d: `Tüm katsayılar reelken spektrum arka Re duvarındadır. ${texInline('\\angle a_4')} fazını değiştirdiğinizde ${texInline('\\pm 8\\pi')} vektörleri 3D uzayda döner.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 7: 1 + sin(w0 t) + 2cos(2w0 t) - cos(w0 t + pi/4)
    // ========================================================================
    {
      id: 7,
      shortEq: '1 + sin(ω₀t) + 2cos(2ω₀t) − cos(ω₀t+π/4)',
      shortTex: '1 + \\sin(\\omega_0 t) + 2\\cos(2\\omega_0 t) - \\cos(\\omega_0 t + \\tfrac{\\pi}{4})',
      tag: 'Karmaşık a±1 (112.5°) · 3D',
      slideRef: 'BSM307_L10.pdf · Sayfa 87–95',
      defaults: { w0: 1, dc: 1.0, phaseDeg: 45, A2: 2.0 },
      phasorCfg: (p) => {
        const phi = deg2rad(p.phaseDeg);
        const a1 = C.make(-0.5 * Math.cos(phi), -0.5 - 0.5 * Math.sin(phi));
        return {
          mode: 'multi',
          exId: 7,
          title: `Örnek 7: Karmaşık a±₁ (${C.abs(a1).toFixed(4)}∠${rad2deg(C.arg(a1)).toFixed(1)}°)`,
          dc: p.dc,
          tSpan: TWO_PI / p.w0,
          hasN: false,
          terms: [
            { label: `k=±1 (ω=${p.w0})`, w: p.w0, ak: a1, colorKey: 'purple' },
            { label: `k=±2 (ω=${2 * p.w0})`, w: 2 * p.w0, ak: { re: p.A2 / 2, im: 0 }, colorKey: 'blue' }
          ]
        };
      },
      controls: [
        { key: 'w0', label: 'Temel Frekans ω₀ (rad/sn)', min: 1, max: 4, step: 1 },
        { key: 'dc', label: 'DC Terim a₀', min: 0, max: 2.0, step: 0.5 },
        { key: 'phaseDeg', label: '−cos(ω₀t + φ) Fazı φ (derece)', min: -180, max: 180, step: 15 },
        { key: 'A2', label: '2. Harmonik Genliği A₂ (Slayt: 2)', min: 0, max: 3.0, step: 0.5 }
      ],
      titleTex: (p) => `x(t) = ${texFrac(p.dc)} + \\sin(${p.w0}t) + ${texFrac(p.A2)}\\cos(${2 * p.w0}t) - \\cos(${p.w0}t${texPhaseTerm(p.phaseDeg)})`,
      steps: (p) => {
        const phi = deg2rad(p.phaseDeg);
        const re1 = -0.5 * Math.cos(phi);
        const im1 = -0.5 - 0.5 * Math.sin(phi);
        const a1 = C.make(re1, im1);
        const mag1 = C.abs(a1);
        const ang1 = rad2deg(C.arg(a1));
        const w0 = p.w0;
        const w2 = 2 * p.w0;
        return [
          step(
            'Euler Açılımı ve Gruplama (Slayt 89–90)',
            `Aynı frekanstaki ${texInline('e^{\\pm j' + w0 + 't}')} terimleri ortak paranteze alınır:`,
            `a_0 = ${texFrac(p.dc)}, \\qquad a_{\\pm 2} = ${texFrac(p.A2 / 2)}, \\qquad a_1 = \\frac{1}{2j} - \\frac{${texExpPhase(p.phaseDeg) || '1'}}{2}`
          ),
          step(
            'Dikdörtgen (Re + j Im) Hesabı',
            `${texInline('\\frac{1}{2j} = -\\frac{j}{2}')} ve ${texInline('\\frac{e^{j\\varphi}}{2} = \\frac{\\cos\\varphi + j\\sin\\varphi}{2}')} yerine konulur:`,
            `\\begin{aligned} \\operatorname{Re}(a_1) &= -\\frac{1}{2}\\cos(${p.phaseDeg}^\\circ) = ${texFrac(re1, 24, 4)} \\\\[4pt] \\operatorname{Im}(a_1) &= -\\frac{1}{2} - \\frac{1}{2}\\sin(${p.phaseDeg}^\\circ) = ${texFrac(im1, 24, 4)} \\end{aligned}`
          ),
          step(
            'Kutupsal Forma Geçiş (Slayt 92–94)',
            'Genlik ve faz açısı hesaplanarak eşlenik simetrik çift elde edilir:',
            `a_1 = ${texComplexPolar(a1)}, \\qquad a_{-1} = a_1^* = ${texComplexPolar(C.conj(a1))}`
          ),
          step(
            'Frekans Spektrumu (Slayt 95)',
            `${texInline('2\\pi a_k')} ağırlıklarıyla spektrum dürtüleri:`,
            `X(0) = ${texPiFrac(2 * p.dc)}, \\qquad X(\\pm ${w2}) = ${texPiFrac(p.A2)}, \\qquad X(\\pm ${w0}) = ${fmtNum(2 * mag1, 4)}\\pi\\,e^{\\pm j(${ang1.toFixed(1)}^\\circ)}`
          )
        ];
      },
      getData(p, c) {
        const phi = deg2rad(p.phaseDeg);
        const a1 = C.make(-0.5 * Math.cos(phi), -0.5 - 0.5 * Math.sin(phi));
        const z1P = C.scale(a1, TWO_PI);
        const z1M = C.conj(z1P);
        const mag1 = C.abs(a1);
        const ang1 = rad2deg(C.arg(a1));
        const impulses = [
          { w: -2 * p.w0, re: p.A2 * PI, im: 0, color: c.blue, label: fmtPiFrac(p.A2) },
          { w: -p.w0, re: z1M.re, im: z1M.im, color: c.purple, label: `${fmtPiFrac(2 * mag1)}∠${(-ang1).toFixed(1)}°` },
          { w: 0, re: 2 * p.dc * PI, im: 0, color: c.amber, label: fmtPiFrac(2 * p.dc) },
          { w: p.w0, re: z1P.re, im: z1P.im, color: c.purple, label: `${fmtPiFrac(2 * mag1)}∠${ang1.toFixed(1)}°` },
          { w: 2 * p.w0, re: p.A2 * PI, im: 0, color: c.blue, label: fmtPiFrac(p.A2) }
        ];
        const T0 = TWO_PI / p.w0;
        return {
          tMin: -T0, tMax: T0, yLim: Math.max(4.5, p.dc + p.A2 + 2.3),
          wLim: 3 * p.w0, valLim: Math.max(TWO_PI * 1.35, Math.max(p.A2, 2 * p.dc, 2 * mag1) * PI * 1.3),
          impulses,
          evalReal: (t) => p.dc + Math.sin(p.w0 * t) + p.A2 * Math.cos(2 * p.w0 * t) - Math.cos(p.w0 * t + phi),
          timeMeta: `ω₀ = ${p.w0} rad/sn`,
          specMeta: `a₁ = ${fmtComplexPolarFrac(a1)}`,
          caption3d: `Mor ${texInline('\\pm ' + p.w0)} vektörleri 3D'de ${texInline(ang1.toFixed(1) + '^\\circ')} ve ${texInline((-ang1).toFixed(1) + '^\\circ')} açıyla çıktığından hem Re duvarında hem Im tabanında izdüşüm bırakır.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 8: Periyodik Dikdörtgen Darbe + Zaman Kayması t0
    // ========================================================================
    {
      id: 8,
      shortEq: 'Periyodik Dikdörtgen Darbe',
      tag: 'sinc(θ) · Gibbs · t₀ Burgu',
      slideRef: 'BSM307_L10.pdf · Sayfa 96–115',
      defaults: { ratio: 4, N: 25, t0: 0 },
      phasorCfg: (p) => {
        const T1 = 1.0, T = p.ratio * T1, w0 = TWO_PI / T;
        const nUse = Math.min(12, Math.max(3, p.N));
        const cols = ['blue', 'green', 'purple', 'pink', 'red', 'amber'];
        const terms = [];
        for (let k = 1; k <= nUse; k++) {
          const base = Math.sin((k * TWO_PI * T1) / T) / (PI * k);
          if (Math.abs(base) > 1e-4) {
            const ph = -k * w0 * p.t0;
            terms.push({ label: `k=±${k}`, w: k * w0, ak: { re: base * Math.cos(ph), im: base * Math.sin(ph) }, colorKey: cols[(k - 1) % cols.length] });
          }
        }
        return {
          mode: 'multi',
          exId: 8,
          title: `Örnek 8: Dikdörtgen Darbe (T=${p.ratio}T₁, N=${nUse})`,
          dc: (2 * T1) / T,
          tSpan: T,
          hasN: true,
          terms
        };
      },
      controls: [
        { key: 'ratio', label: 'Periyot / Yarı-Genişlik (T / T₁)', min: 3, max: 16, step: 1, presets: [{ lbl: 'T=4T₁', val: 4 }, { lbl: 'T=8T₁', val: 8 }, { lbl: 'T=16T₁', val: 16 }] },
        { key: 'N', label: 'Sentez Harmonik Sayısı N (Gibbs)', min: 1, max: 250, step: 1, presets: [{ lbl: 'N=5', val: 5 }, { lbl: 'N=25', val: 25 }, { lbl: 'N=250', val: 250 }] },
        { key: 't0', label: 'Zaman Kayması t₀', min: -2.0, max: 2.0, step: 0.25 }
      ],
      titleTex: (p) => `\\text{Dikdörtgen Darbe}\\quad (T = ${p.ratio}T_1,\\; N = ${p.N}${Math.abs(p.t0) > 1e-3 ? `,\\; t_0 = ${texFrac(p.t0)}` : ''})`,
      steps: (p) => {
        const T1 = 1.0, T = p.ratio * T1, w0 = TWO_PI / T;
        const duty = 2 / p.ratio;
        const calcAk = (k) => {
          const base = Math.sin((k * TWO_PI) / p.ratio) / (PI * k);
          return C.fromPolar(base, -k * w0 * p.t0);
        };
        const a1 = calcAk(1), a2 = calcAk(2), a3 = calcAk(3);
        const w0Tex = texPiFrac(2 / p.ratio);
        const shiftTex = Math.abs(p.t0) > 1e-3 ? `\\,e^{-jk\\left(${texPiFrac((2 * p.t0) / p.ratio)}\\right)}` : '';
        return [
          step(
            'Analiz İntegrali (Slayt 98–103)',
            `İşaret yalnızca ${texInline('[-T_1, T_1]')} aralığında 1 olduğundan integral sınırları daralır (${texInline('\\omega_0 = ' + w0Tex)}):`,
            `a_k = \\frac{1}{T}\\int_{-T_1}^{T_1} 1\\cdot e^{-jk\\frac{2\\pi}{T}t}\\,dt = \\left.\\frac{1}{T}\\cdot\\frac{-1}{jk\\frac{2\\pi}{T}}e^{-jk\\frac{2\\pi}{T}t}\\right|_{-T_1}^{T_1}`
          ),
          step(
            'Euler Sinüs Sadeleştirmesi (Slayt 108–110)',
            'Üstel fark sinüse dönüştürülür ve ilk 3 harmonik hesaplanır:',
            `a_k = \\frac{\\sin\\!\\left(k\\cdot ${w0Tex}\\right)}{\\pi k}${shiftTex} \\qquad \\Rightarrow \\quad a_1 = ${texComplexFrac(a1)},\\; a_2 = ${texComplexFrac(a2)},\\; a_3 = ${texComplexFrac(a3)}`
          ),
          step(
            'DC Bileşen — k = 0 (Slayt 111–113)',
            "k = 0 noktasındaki 0/0 belirsizliği L'Hôpital veya doğrudan alan integraliyle çözülür:",
            `a_0 = \\frac{1}{T}\\int_{-T_1}^{T_1} dt = \\frac{2T_1}{T} = ${texFrac(duty)}, \\qquad X(0) = 2\\pi a_0 = ${texPiFrac(2 * duty)}`
          ),
          step(
            'Gibbs Olayı ve Zaman Kayması (Slayt 114–115)',
            `Süreksizlik köşelerinde ${texInline('N=' + p.N)} artsa dahi ~%9 aşma kalır. ${Math.abs(p.t0) > 1e-3 ? 'Zaman kayması her harmoniğe doğrusal faz ekleyerek 3D spektrumu helise dönüştürür:' : 't₀ sürgüsünü kaydırarak 3D spektrumda faz burgusunu inceleyebilirsiniz:'}`,
            `x_N(t) = \\sum_{k=-${p.N}}^{${p.N}} a_k\\,e^{jk\\left(${w0Tex}\\right)t}`
          )
        ];
      },
      getData(p, c) {
        const T1 = 1.0;
        const T = p.ratio * T1;
        const w0 = TWO_PI / T;
        const a0 = (2 * T1) / T;
        const t0 = p.t0;

        const kSpecMax = Math.min(24, p.ratio * 3);
        const impulses = [];
        for (let k = -kSpecMax; k <= kSpecMax; k++) {
          const baseAk = k === 0 ? a0 : Math.sin((k * TWO_PI * T1) / T) / (PI * k);
          const xkMag = TWO_PI * baseAk;
          const phase = -k * w0 * t0;
          impulses.push({
            w: k * w0, re: xkMag * Math.cos(phase), im: xkMag * Math.sin(phase),
            color: k === 0 ? c.amber : c.blue,
            thin: kSpecMax > 12,
            label: k === 0 ? fmtPiFrac(2 * a0) : ''
          });
        }

        const akArr = new Float64Array(p.N + 1);
        for (let k = 1; k <= p.N; k++) akArr[k] = Math.sin((k * TWO_PI * T1) / T) / (PI * k);
        const evalApprox = (t) => {
          let sum = a0;
          const ts = t - t0;
          for (let k = 1; k <= p.N; k++) sum += 2 * akArr[k] * Math.cos(k * w0 * ts);
          return sum;
        };
        const evalIdeal = (t) => {
          const u = ((t - t0 + T / 2) % T + T) % T - T / 2;
          return Math.abs(u) <= T1 ? 1.0 : 0.0;
        };

        const tSpan = Math.min(8, T * 0.85);
        return {
          tMin: -tSpan, tMax: tSpan, yLim: 1.35, yMinTime: -0.28,
          wLim: kSpecMax * w0 * 1.05, valLim: TWO_PI * a0 * 1.3,
          impulses,
          dotsOnly2D: true,
          evalReal: evalApprox,
          evalRef: evalIdeal,
          timeMeta: `T=${p.ratio}T₁, a₀=${fmtFrac(a0)}, N=${p.N}`,
          specMeta: `X(0) = ${fmtPiFrac(2 * a0)}, t₀ = ${fmtFrac(t0)}`,
          caption3d: Math.abs(t0) < 1e-3
            ? `Simetrik darbede (${texInline('t_0 = 0')}) tüm sinc katsayıları reeldir ve yalnızca arka Re duvarında izdüşüm bırakır.`
            : `${texInline('t_0 = ' + texFrac(t0))} kaymasıyla sinc spektrumu 3D helezon haline dönüşerek hem Re hem Im düzlemlerine yansır.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 9: Periyodik Dürtü Katarı + Zaman Kayması t0
    // ========================================================================
    {
      id: 9,
      shortEq: 'x(t) = Σ δ(t − kT)',
      shortTex: 'x(t) = \\sum \\delta(t - kT)',
      tag: 'Dürtü Katarı · 3D Faz Sarmalı',
      slideRef: 'BSM307_L10.pdf · Sayfa 116–123',
      defaults: { T: 2.0, N: 12, t0: 0, showSum: 1 },
      phasorCfg: (p) => {
        const T = p.T, w0 = TWO_PI / T;
        const nUse = Math.min(10, Math.max(3, p.N));
        const cols = ['green', 'blue', 'purple', 'pink', 'red', 'amber'];
        const terms = [];
        for (let k = 1; k <= nUse; k++) {
          const ph = -k * w0 * p.t0;
          terms.push({ label: `k=±${k}`, w: k * w0, ak: { re: (1 / T) * Math.cos(ph), im: (1 / T) * Math.sin(ph) }, colorKey: cols[(k - 1) % cols.length] });
        }
        return {
          mode: 'multi',
          exId: 9,
          title: `Örnek 9: Dürtü Katarı (T=${fmtFrac(T)}, N=${nUse})`,
          dc: 1 / T,
          tSpan: T * 2,
          hasN: true,
          terms
        };
      },
      controls: [
        { key: 'T', label: 'Periyot T (sn)', min: 0.75, max: 4.0, step: 0.25 },
        { key: 'N', label: 'Kısmi Sentez Harmonik Sayısı N', min: 2, max: 30, step: 1 },
        { key: 't0', label: 'Zaman Kayması t₀', min: -1.5, max: 1.5, step: 0.25 },
        { key: 'showSum', type: 'checkbox', label: 'N-terimli Kosinüs Toplamı Yaklaşımını Göster' }
      ],
      titleTex: (p) => `x(t) = \\sum_{k=-\\infty}^{\\infty} \\delta\\!\\left(t${Math.abs(p.t0) > 1e-3 ? ` - ${texFrac(p.t0)}` : ''} - k\\cdot ${texFrac(p.T)}\\right)`,
      steps: (p) => {
        const w0 = TWO_PI / p.T;
        const w0Tex = texPiFrac(2 / p.T);
        const invT = texFrac(1 / p.T);
        const a1 = C.fromPolar(1 / p.T, -w0 * p.t0);
        const shiftArg = Math.abs(p.t0) > 1e-3 ? ` - ${texFrac(p.t0)}` : '';
        const shiftExp = Math.abs(p.t0) > 1e-3 ? `\\,e^{-jk\\left(${texPiFrac((2 * p.t0) / p.T)}\\right)}` : '';
        return [
          step(
            'Temel Frekans ve Eleme Özelliği (Slayt 118–121)',
            `Bir periyotta yalnızca ${texInline('\\delta(t' + shiftArg + ')')} yer aldığından Dirac eleme özelliği integrali anında çözer:`,
            `\\omega_0 = \\frac{2\\pi}{${texFrac(p.T)}} = ${w0Tex}, \\qquad a_k = ${invT}\\int_{-T/2}^{T/2} \\delta(t${shiftArg})\\,e^{-jk\\omega_0 t}\\,dt = ${invT}${shiftExp}`
          ),
          step(
            'Katsayılar ve Sentez Formülü (Slayt 122)',
            `Tüm harmoniklerin genliği ${texInline('|a_k| = ' + invT)} sabitine eşittir (${texInline('a_1 = ' + texComplexPolar(a1))}):`,
            `x(t) = \\sum_{k=-\\infty}^{\\infty} ${invT}${shiftExp}\\,e^{jk\\left(${w0Tex}\\right)t}`
          ),
          step(
            'Frekans Spektrumu (Slayt 123)',
            'Dürtü katarının spektrumu da periyodik bir dürtü katarıdır; T büyüdükçe frekans aralığı daralır:',
            `X(\\omega) = ${w0Tex}\\sum_{k=-\\infty}^{\\infty} ${shiftExp ? shiftExp.slice(2) + '\\,' : ''}\\delta\\!\\left(\\omega - k\\cdot ${w0Tex}\\right)`
          )
        ];
      },
      getData(p, c) {
        const T = p.T;
        const w0 = TWO_PI / T;
        const ampW = TWO_PI / T;
        const wLim = 18;
        const kMax = Math.min(14, Math.floor(wLim / w0));
        const impulses = [];
        for (let k = -kMax; k <= kMax; k++) {
          const ph = -k * w0 * p.t0;
          impulses.push({
            w: k * w0,
            re: ampW * Math.cos(ph),
            im: ampW * Math.sin(ph),
            color: k === 0 ? c.amber : c.green,
            thin: kMax > 8,
            label: k === 0 ? fmtPiFrac(2 / T) : ''
          });
        }
        const scaleSum = 0.35;
        const evalPartial = (t) => {
          let s = 1 / T;
          const ts = t - p.t0;
          for (let k = 1; k <= p.N; k++) s += (2 / T) * Math.cos(k * w0 * ts);
          return s * scaleSum;
        };
        return {
          tMin: -6, tMax: 6, yLim: p.showSum ? Math.max(2.2, ((2 * p.N + 1) / T) * 0.45) : 1.4, yMinTime: -0.5,
          wLim, valLim: Math.max(4, ampW * 1.35),
          impulses,
          isImpulseTrainTime: true,
          T, t0: p.t0, showSum: p.showSum,
          dotsOnly2D: true,
          evalReal: evalPartial,
          timeMeta: `T = ${fmtFrac(T)} sn, aₖ = ${fmtFrac(1 / T)}`,
          specMeta: `ω₀ = ${fmtPiFrac(2 / T)}, |X| = ${fmtPiFrac(2 / T)}`,
          caption3d: Math.abs(p.t0) < 1e-3
            ? `Tüm frekans dürtüleri eşit boyda (${texInline(texPiFrac(2 / T))}) arka Re duvarında sıralanır.`
            : `${texInline('t_0 = ' + texFrac(p.t0))} kaymasıyla eşit boylu dürtüler 3D'de tam bir vida/spiral oluşturur.`
        };
      }
    },

    // ========================================================================
    // ÖRNEK 10 (ÖZEL): KENDİ İŞARETİNİ ÇÖZ
    // ========================================================================
    {
      id: 10,
      isCustom: true,
      shortEq: 'Kendi İşaretini Çöz',
      tag: 'Gömülü Sembolik Motor',
      slideRef: 'cos, sin, cos², sin², DC, kesir, derece (°) ve π destekli',
      defaults: { expr: '3*cos(4t) - sin(6t + pi/3) + 2*sin^2(2t) + 1' },
      controls: [],
      phasorCfg: (p) => {
        const res = SL.CustomSolver.solveExpression(p.expr);
        return res.error ? null : res.phasorCfg;
      },
      titleTex: (p) => `x(t) = ${p.expr.replace(/pi/gi, '\\pi ').replace(/\*/g, '\\cdot ').replace(/\b(cos|sin)\b/gi, (_, f) => `\\${f.toLowerCase()}`)}`,
      steps: (p) => {
        const res = SL.CustomSolver.solveExpression(p.expr);
        if (res.error) return [`<span style="color:var(--red)"><strong>İfade Hatası:</strong> ${res.error}</span>`];
        return res.steps;
      },
      getData(p, c) {
        const res = SL.CustomSolver.solveExpression(p.expr);
        if (res.error) {
          return {
            error: res.error,
            tMin: -PI, tMax: PI, yLim: 1.5, wLim: 6, valLim: PI * 1.4,
            impulses: [],
            evalReal: () => 0,
            timeMeta: 'Geçersiz ifade',
            specMeta: '—',
            caption3d: `<span style="color:var(--red)">${res.error}</span>`
          };
        }
        const impulses = res.coeffsSummary.map((cs) => {
          const magPi = C.abs(cs.Xw) / PI;
          const ang = Math.round(rad2deg(C.arg(cs.Xw)));
          const lbl = Math.abs(cs.Xw.im) < 1e-3
            ? fmtPiFrac(cs.Xw.re / PI)
            : (Math.abs(cs.Xw.re) < 1e-3 ? `${cs.Xw.im < 0 ? '' : '−'}${fmtPiFrac(magPi)}/j` : `${fmtPiFrac(magPi)}∠${ang}°`);
          return {
            w: cs.w, re: cs.Xw.re, im: cs.Xw.im,
            color: c[cs.colorKey] || c.blue,
            label: lbl
          };
        });
        return {
          tMin: res.tMin, tMax: res.tMax, yLim: res.yLim, wLim: res.wLim, valLim: res.valLim,
          wFormat: res.isPiUnit ? (v) => SL.CustomSolver.fmtOmega(v, true) : null,
          impulses,
          evalReal: res.evalReal,
          timeMeta: res.timeMeta,
          specMeta: res.specMeta,
          caption3d: `Gömülü sembolik motor ifadeyi kesirli Euler bileşenlerine ayırdı; arka yeşil duvarda ${texInline('\\operatorname{Re}\\{X(\\omega)\\}')}, alt pembe tabanda ${texInline('\\operatorname{Im}\\{X(\\omega)\\}')} görülür.`
        };
      }
    }
  ];

  const CUSTOM_SAMPLES = [
    '3*cos(4t) - sin(6t + pi/3) + 2*sin^2(2t) + 1',
    '2*cos(4t) + sin(6t)',
    'cos(2*pi*t) + 1/2*sin(6*pi*t - 30°)',
    '2*cos^2(3t) - sin(6t + pi/4)',
    '1 + sin(2t) + 2*cos(4t) - cos(2t + pi/4)'
  ];

  let activeId = 1;
  let show2dComponents = true;
  const paramStore = {};
  EXAMPLES.forEach((ex) => { paramStore[ex.id] = { ...ex.defaults }; });

  const state3d = {
    mode: 'spectrum',
    cam: Viz3D.createCamera('iso'),
    showProj: true,
    showHelix: true,
    showTotalHelix: true,
    showComponents: true,
    hiddenCompKeys: new Set(),
    playing: true,
    speed: 0.25,
    tProgress: 0,
    lastTs: null
  };

  function getActive() {
    return EXAMPLES.find((e) => e.id === activeId) || EXAMPLES[0];
  }

  function buildSelectorCards() {
    const wrap = document.getElementById('exampleSelector');
    if (!wrap) return;
    wrap.innerHTML = EXAMPLES.map((ex) => `
      <button class="ex-card ${ex.isCustom ? 'ex-custom' : ''} ${ex.id === activeId ? 'active' : ''}" data-ex-id="${ex.id}">
        <div class="ex-num">${ex.isCustom ? 'Özel Motor' : 'Örnek ' + ex.id}</div>
        <div class="ex-eq">${ex.shortTex ? texInline(ex.shortTex) : ex.shortEq}</div>
        <div class="ex-tag">${ex.tag}</div>
      </button>
    `).join('');
    wrap.querySelectorAll('.ex-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = parseInt(btn.dataset.exId, 10);
        state3d.showTotalHelix = true;
        state3d.hiddenCompKeys.clear();
        wrap.querySelectorAll('.ex-card').forEach((b) => b.classList.toggle('active', parseInt(b.dataset.exId, 10) === activeId));
        buildControls();
        render();
      });
    });
  }

  function buildControls() {
    const ex = getActive();
    const p = paramStore[ex.id];
    const wrap = document.getElementById('exControls');
    if (!wrap) return;

    if (ex.isCustom) {
      wrap.innerHTML = `
        <label class="field-label" for="customExprInput">Sinüsoidal İşaretinizi Yazın (cos, sin, cos^2, sin^2, kesir, pi, derece °):</label>
        <div class="custom-input-row">
          <input type="text" id="customExprInput" class="text-input" value="${p.expr.replace(/"/g, '&quot;')}" placeholder="Örn: 3*cos(4t) - sin(6t + pi/3) + 1" />
          <button id="customSolveBtn" class="btn btn-primary">Çöz</button>
        </div>
        <div id="customExprError" class="error-box" style="display:none;"></div>
        <div class="preset-row inline-presets">
          <span class="preset-label">Deneme:</span>
          ${CUSTOM_SAMPLES.map((s) => `<button class="chip" data-sample-expr="${s.replace(/"/g, '&quot;')}">${s}</button>`).join('')}
        </div>
      `;
      const inp = document.getElementById('customExprInput');
      const applyExpr = () => { p.expr = inp.value; render(); };
      document.getElementById('customSolveBtn').addEventListener('click', applyExpr);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyExpr(); });
      let debounceTimer = null;
      inp.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(applyExpr, 220);
      });
      wrap.querySelectorAll('[data-sample-expr]').forEach((btn) => {
        btn.addEventListener('click', () => { inp.value = btn.dataset.sampleExpr; applyExpr(); });
      });
      return;
    }

    wrap.innerHTML = ex.controls.map((ctrl) => {
      if (ctrl.type === 'checkbox') {
        return `<label class="chk"><input type="checkbox" data-key="${ctrl.key}" ${p[ctrl.key] ? 'checked' : ''} /> <span>${ctrl.label}</span></label>`;
      }
      const presetBtns = ctrl.presets
        ? `<div class="preset-row inline-presets">${ctrl.presets.map((pr) => `<button class="chip" data-pkey="${ctrl.key}" data-pval="${pr.val}">${pr.lbl}</button>`).join('')}</div>`
        : '';
      return `
        <div class="control-compact">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <label>${ctrl.label}</label>
            <strong class="mono badge-val" id="exVal_${ctrl.key}">${fmtFrac(p[ctrl.key])}</strong>
          </div>
          <input type="range" data-key="${ctrl.key}" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${p[ctrl.key]}" />
          ${presetBtns}
        </div>`;
    }).join('');

    wrap.querySelectorAll('input[type="range"]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const k = e.target.dataset.key;
        p[k] = parseFloat(e.target.value);
        const vEl = document.getElementById('exVal_' + k);
        if (vEl) vEl.textContent = fmtFrac(p[k]);
        render();
      });
    });
    wrap.querySelectorAll('input[type="checkbox"]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        p[e.target.dataset.key] = e.target.checked ? 1 : 0;
        render();
      });
    });
    wrap.querySelectorAll('button[data-pkey]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.pkey;
        p[k] = parseFloat(btn.dataset.pval);
        const inp = wrap.querySelector(`input[data-key="${k}"]`);
        if (inp) inp.value = p[k];
        const vEl = document.getElementById('exVal_' + k);
        if (vEl) vEl.textContent = fmtFrac(p[k]);
        render();
      });
    });
  }

  function render2D(data, c) {
    const tCanvas = document.getElementById('exTimeCanvas');
    const sCanvas = document.getElementById('exSpecCanvas');
    const pad = { l: 44, r: 16, t: 18, b: 26 };

    if (tCanvas) {
      const tc = setupCanvas(tCanvas);
      clearCanvas(tc.ctx, tc.w, tc.h, c);
      const yMin = data.yMinTime !== undefined ? data.yMinTime : -data.yLim;
      const tg = drawGridAndAxes(tc.ctx, tc.w, tc.h, pad, data.tMin, data.tMax, yMin, data.yLim, {
        xLabel: 't (sn)', yLabel: 'x(t)'
      });

      const comps2d = !data.isImpulseTrainTime ? buildHelixComponents(data.impulses, data, c) : [];
      const comp2dWrap = document.getElementById('ex2dCompWrap');
      if (comp2dWrap) comp2dWrap.style.display = comps2d.length >= 2 ? 'inline-flex' : 'none';

      if (data.isImpulseTrainTime) {
        const tItems = [];
        const nImp = Math.ceil((data.tMax - data.tMin) / data.T) + 1;
        for (let m = -nImp; m <= nImp; m++) {
          const tx = data.t0 + m * data.T;
          if (tx >= data.tMin && tx <= data.tMax) {
            tItems.push({ x: tx, y: 1.0, color: c.blue, label: m === 0 ? 'δ(t−t₀)' : '' });
          }
        }
        plotImpulses(tc.ctx, tg.mapX, tg.mapY, tItems, { dotsOnly: true });
        if (data.showSum) plotCurve(tc.ctx, tg.mapX, tg.mapY, data.tMin, data.tMax, data.evalReal, c.amber, 1.9, 520);
      } else {
        const hasDcComp = show2dComponents && comps2d.some((cp) => cp.key === 'dc');
        if (data.evalRef && !(activeId === 5 && hasDcComp)) {
          plotCurve(tc.ctx, tg.mapX, tg.mapY, data.tMin, data.tMax, data.evalRef, c.muted, 1.5, 420, [4, 3]);
        }
        if (show2dComponents && comps2d.length >= 2) {
          for (const cp of comps2d) {
            plotCurve(tc.ctx, tg.mapX, tg.mapY, data.tMin, data.tMax, cp.evalRe, cp.color + 'cc', 1.6, 380, [5, 4]);
          }
        }
        plotCurve(tc.ctx, tg.mapX, tg.mapY, data.tMin, data.tMax, data.evalReal, activeId === 8 ? c.red : c.blue, 2.5, 520);
      }
    }

    if (sCanvas) {
      const sc = setupCanvas(sCanvas);
      clearCanvas(sc.ctx, sc.w, sc.h, c);
      const hasNegRe = data.impulses.some((im) => im.re < -1e-3 && Math.abs(im.im) < 1e-3);
      const hasIm = data.impulses.some((im) => Math.abs(im.im) > 1e-3);
      const yMinS = (hasNegRe || hasIm) ? -data.valLim : -data.valLim * 0.1;
      const sg = drawGridAndAxes(sc.ctx, sc.w, sc.h, pad, -data.wLim, data.wLim, yMinS, data.valLim, {
        xTicks: data.wTicks, xFormat: data.wFormat,
        xLabel: 'ω (rad/sn)',
        yLabel: hasIm ? 'X(ω) [2D Slayt Gösterimi]' : 'X(ω) = 2πaₖ'
      });

      const items2D = data.impulses.map((imp) => {
        let yVal;
        if (Math.abs(imp.im) < 1e-3) yVal = imp.re;
        else if (Math.abs(imp.re) < 1e-3) yVal = -imp.im;
        else yVal = Math.hypot(imp.re, imp.im);
        return { x: imp.w, y: yVal, color: imp.color, label: imp.label };
      });
      plotImpulses(sc.ctx, sg.mapX, sg.mapY, items2D, { dotsOnly: !!data.dotsOnly2D });
    }
  }

  function renderCompChips(data, c) {
    const bar = document.getElementById('ex3dCompChips');
    if (!bar) return;
    if (state3d.mode !== 'helix') {
      bar.style.display = 'none';
      return;
    }
    const comps = buildHelixComponents(data.impulses, data, c);
    bar.style.display = 'flex';

    const totalChipHtml =
      `<button type="button" class="comp-chip ${state3d.showTotalHelix ? '' : 'off'}" data-comp-key="__total__">` +
      `<span class="swatch" style="color:${c.blue}"></span>` +
      `Toplam ${texInline('z(t)')}` +
      `</button>`;

    let compHtml = '';
    if (state3d.showComponents) {
      if (comps.length < 2) {
        compHtml = `<span class="hint">Tek frekans bileşeni (toplam sarmal ile aynı)</span>`;
      } else {
        const totalPos = data.impulses.filter((im) => im.w > 1e-6 && Math.hypot(im.re, im.im) / TWO_PI > 1e-4).length;
        const moreNote = totalPos > 6 ? `<span class="hint">(ilk 6 aktif harmonik)</span>` : '';
        compHtml = comps.map((cp) => {
          const isOff = state3d.hiddenCompKeys.has(cp.key);
          return `<button type="button" class="comp-chip ${isOff ? 'off' : ''}" data-comp-key="${cp.key}">` +
            `<span class="swatch" style="color:${cp.color}"></span>` +
            `${texInline(cp.labelTex)}` +
            `</button>`;
        }).join('') + moreNote;
      }
    }

    bar.innerHTML = `<span class="preset-label">Sarmallar:</span>${totalChipHtml}${compHtml}`;

    bar.querySelectorAll('.comp-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.compKey;
        if (key === '__total__') {
          state3d.showTotalHelix = !state3d.showTotalHelix;
          btn.classList.toggle('off', !state3d.showTotalHelix);
        } else {
          if (state3d.hiddenCompKeys.has(key)) state3d.hiddenCompKeys.delete(key);
          else state3d.hiddenCompKeys.add(key);
          btn.classList.toggle('off', state3d.hiddenCompKeys.has(key));
        }
        render3DOnly();
      });
    });
  }

  function render3DOnly() {
    const canvas3d = document.getElementById('ex3dCanvas');
    if (!canvas3d) return;
    const ex = getActive();
    const p = paramStore[ex.id];
    const c = getThemeColors();
    const data = ex.getData(p, c);

    if (state3d.mode === 'spectrum') {
      Viz3D.drawComplexSpectrum3D(canvas3d, state3d.cam, {
        wLim: data.wLim, valLim: data.valLim,
        wTicks: data.wTicks, wFormat: data.wFormat,
        showProjections: state3d.showProj,
        impulses: data.impulses
      });
    } else {
      const evalAnalytic = makeAnalyticFromImpulses(data.impulses);
      const evalReal = data.isImpulseTrainTime ? data.evalReal : makeRealFromImpulses(data.impulses);

      const compHelices = [];
      if (state3d.showComponents) {
        const allComps = buildHelixComponents(data.impulses, data, c);
        if (allComps.length >= 2) {
          for (const cp of allComps) {
            if (!state3d.hiddenCompKeys.has(cp.key)) compHelices.push(cp);
          }
        }
      }

      const helices = [...compHelices];
      if (state3d.showTotalHelix) {
        helices.push({ evalC: evalAnalytic, color: c.blue, width: 2.5 });
      }
      const tSpan = data.tMax - data.tMin;
      const tCur = data.tMin + state3d.tProgress * tSpan;

      const tSlider = document.getElementById('ex3dTimeSlider');
      const tVal = document.getElementById('ex3dTimeVal');
      if (tSlider) tSlider.value = state3d.tProgress.toFixed(4);
      if (tVal) tVal.textContent = `${tCur.toFixed(2)} sn`;

      Viz3D.drawTimeHelix3D(canvas3d, state3d.cam, {
        tMin: data.tMin, tMax: data.tMax,
        yLim: Math.max(1.5, data.yLim * 1.05),
        showProjections: state3d.showProj,
        showHelix: state3d.showHelix,
        showTotal: state3d.showTotalHelix,
        helices, evalReal, evalAnalytic, tNow: tCur
      });
    }
  }

  function render() {
    const ex = getActive();
    const p = paramStore[ex.id];
    const c = getThemeColors();
    const data = ex.getData(p, c);

    document.getElementById('exBadge').textContent = ex.isCustom ? 'Özel Motor' : `Örnek ${ex.id}`;
    document.getElementById('exTitle').innerHTML = texInline(ex.titleTex(p));
    document.getElementById('exSlideRef').textContent = ex.slideRef;

    const errBox = document.getElementById('customExprError');
    if (errBox) {
      if (data.error) { errBox.style.display = 'block'; errBox.textContent = data.error; }
      else { errBox.style.display = 'none'; }
    }

    const phBtn = document.getElementById('exOpenPhasorBtn');
    const cfgPh = ex.phasorCfg ? ex.phasorCfg(p) : null;
    if (phBtn) phBtn.style.display = cfgPh ? 'inline-flex' : 'none';

    const stepsEl = document.getElementById('exSteps');
    if (stepsEl) stepsEl.innerHTML = ex.steps(p).map((s) => `<li>${s}</li>`).join('');

    document.getElementById('exTimeMeta').textContent = data.timeMeta;
    document.getElementById('exSpecMeta').textContent = data.specMeta;
    document.getElementById('ex3dCaption').innerHTML = state3d.mode === 'spectrum'
      ? data.caption3d
      : `Analitik karmaşık işaret ${texInline('z(t) = a_0 + \\sum_{k>0} 2a_k e^{jk\\omega_0 t}')} zaman boyunca 3D sarmal çizer; arka yeşil duvarda gerçek ${texInline('x(t)=\\operatorname{Re}\\{z(t)\\}')} görünür.`;

    render2D(data, c);
    renderCompChips(data, c);
    render3DOnly();
  }

  function set3DMode(mode) {
    state3d.mode = mode;
    document.querySelectorAll('#ex3dModeSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('ex3dTitle').innerHTML = mode === 'spectrum'
      ? `Kompleks Spektrum (${texInline('\\omega,\\ \\operatorname{Re},\\ \\operatorname{Im}')})`
      : `Kompleks Zaman Sarmalı (${texInline('t,\\ \\operatorname{Re},\\ \\operatorname{Im}')})`;
    const helixBar = document.getElementById('ex3dHelixControls');
    if (helixBar) helixBar.style.display = mode === 'helix' ? 'flex' : 'none';
    const helixToggleWrap = document.getElementById('ex3dHelixToggleWrap');
    if (helixToggleWrap) helixToggleWrap.style.display = mode === 'helix' ? 'inline-flex' : 'none';
    const compWrap = document.getElementById('ex3dCompWrap');
    if (compWrap) compWrap.style.display = mode === 'helix' ? 'inline-flex' : 'none';
    render();
  }

  function animate3D(ts) {
    if (state3d.lastTs === null) state3d.lastTs = ts;
    const dt = Math.min(0.05, (ts - state3d.lastTs) / 1000);
    state3d.lastTs = ts;
    const tabActive = document.getElementById('tab-examples').classList.contains('active');
    if (tabActive && state3d.mode === 'helix' && state3d.playing) {
      state3d.tProgress = (state3d.tProgress + dt * state3d.speed * 0.25) % 1;
      render3DOnly();
    }
    requestAnimationFrame(animate3D);
  }

  function init() {
    buildSelectorCards();
    buildControls();

    document.getElementById('exResetBtn').addEventListener('click', () => {
      const ex = getActive();
      paramStore[ex.id] = { ...ex.defaults };
      state3d.showTotalHelix = true;
      state3d.hiddenCompKeys.clear();
      buildControls();
      render();
    });

    document.getElementById('exOpenPhasorBtn').addEventListener('click', () => {
      const ex = getActive();
      if (!ex.phasorCfg) return;
      const cfg = ex.phasorCfg(paramStore[ex.id]);
      if (!cfg) return;
      SL.App.switchTab('phasor');
      SL.PhasorLab.loadFromExample(cfg);
    });

    document.querySelectorAll('#ex3dModeSwitch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => set3DMode(b.dataset.mode));
    });

    document.querySelectorAll('[data-ex3d-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-ex3d-cam]').forEach((x) => x.classList.toggle('active-chip', x === btn));
        Viz3D.animateCameraTo(state3d.cam, btn.dataset.ex3dCam, render3DOnly);
      });
    });

    document.getElementById('ex2dShowComp').addEventListener('change', (e) => {
      show2dComponents = e.target.checked;
      render();
    });

    document.getElementById('ex3dProj').addEventListener('change', (e) => {
      state3d.showProj = e.target.checked;
      render3DOnly();
    });

    document.getElementById('ex3dShowHelix').addEventListener('change', (e) => {
      state3d.showHelix = e.target.checked;
      render3DOnly();
    });

    document.getElementById('ex3dShowComp').addEventListener('change', (e) => {
      state3d.showComponents = e.target.checked;
      const ex = getActive();
      const p = paramStore[ex.id];
      const c = getThemeColors();
      renderCompChips(ex.getData(p, c), c);
      render3DOnly();
    });

    document.getElementById('ex3dPlayBtn').addEventListener('click', (e) => {
      state3d.playing = !state3d.playing;
      e.target.textContent = state3d.playing ? '⏸ Duraklat' : '▶ Oynat';
    });
    document.getElementById('ex3dResetBtn').addEventListener('click', () => {
      state3d.tProgress = 0;
      render3DOnly();
    });
    document.getElementById('ex3dTimeSlider').addEventListener('input', (e) => {
      state3d.tProgress = parseFloat(e.target.value);
      render3DOnly();
    });
    document.getElementById('ex3dSpeedSlider').addEventListener('input', (e) => {
      state3d.speed = parseFloat(e.target.value);
      document.getElementById('ex3dSpeedVal').textContent = `${state3d.speed.toFixed(2)}x`;
    });

    const canvas3d = document.getElementById('ex3dCanvas');
    Viz3D.attachOrbit(canvas3d, state3d.cam, () => {
      document.querySelectorAll('[data-ex3d-cam]').forEach((x) => x.classList.remove('active-chip'));
      render3DOnly();
    });

    render();
    requestAnimationFrame(animate3D);
  }

  SL.ExamplesLab = { init, render };
})();
