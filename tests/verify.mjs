#!/usr/bin/env node
/**
 * BSM307 Sinyal Lab — Otomatik Doğrulama Paketi
 * Kullanım: node tests/verify.mjs
 *
 * Kontrol edilenler:
 *   1. Tüm js/*.js dosyalarının Node sözdizimi (node --check)
 *   2. index.html yerel script/CSS yolları ve HTML <-> JS DOM ID tutarlılığı
 *   3. Katı KaTeX (throwOnError: true) doğrulaması (statik HTML + dinamik çözücü)
 *   4. MathEngine kesirli/köklü formatlayıcı regresyon testleri (√2/4 vb.)
 *   5. CustomSolver birim testleri (doğruluk, sayısal eşleşme, hata kenar durumları)
 *   6. Kritik geçmiş hata regresyon korumaları (HiDPI canvas, Im varsayılan kapalı)
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function pass(msg) {
  passed++;
  console.log(`  [OK]   ${msg}`);
}

function fail(msg) {
  failed++;
  console.error(`  [HATA] ${msg}`);
}

function assert(cond, msg) {
  if (cond) pass(msg);
  else fail(msg);
}

function assertNear(actual, expected, eps, msg) {
  if (Math.abs(actual - expected) <= eps) pass(msg);
  else fail(`${msg} (beklenen: ${expected}, gelen: ${actual})`);
}

function section(title) {
  console.log(`\n=== ${title} ===`);
}

// ============================================================================
// 1. JS Sözdizimi Kontrolü (node --check)
// ============================================================================
section('1. JS Sözdizimi Kontrolü (node --check)');
const jsDir = path.join(ROOT, 'js');
const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();
for (const file of jsFiles) {
  const full = path.join(jsDir, file);
  try {
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
    pass(`js/${file} sözdizimi geçerli`);
  } catch (err) {
    fail(`js/${file} sözdizimi hatası: ${err.stderr?.toString() || err.message}`);
  }
}

// ============================================================================
// 2. HTML Varlık & DOM ID Tutarlılığı (Kök index.html + pages/*.html)
// ============================================================================
section('2. HTML Varlık & DOM ID Tutarlılığı');
const pagesDir = path.join(ROOT, 'pages');
const rootHtmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
const subHtmlFiles = fs.existsSync(pagesDir)
  ? fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort().map((f) => `pages/${f}`)
  : [];
const htmlFiles = [...rootHtmlFiles, ...subHtmlFiles];
const htmlContents = htmlFiles.map((rel) => ({
  name: rel,
  dir: path.dirname(path.join(ROOT, rel)),
  src: fs.readFileSync(path.join(ROOT, rel), 'utf8')
}));
const indexHtml = htmlContents.find((h) => h.name === 'index.html').src;

// Yerel <script src="...">, <link href="..."> ve <a href="...html"> yolları mevcut mu?
const assetRegex = /<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g;
const checkedAssets = new Set();
for (const hf of htmlContents) {
  let assetMatch;
  while ((assetMatch = assetRegex.exec(hf.src)) !== null) {
    const ref = assetMatch[1];
    if (/^https?:\/\//i.test(ref)) continue;
    const key = `${hf.name}:${ref}`;
    if (checkedAssets.has(key)) continue;
    checkedAssets.add(key);
    const target = path.resolve(hf.dir, ref);
    assert(fs.existsSync(target), `Yerel varlık mevcut (${hf.name}): ${ref}`);
  }
  const linkRegex = /<a\b[^>]*\bhref="([^"#?]+\.html)(?:[#?][^"]*)?"/g;
  let linkMatch;
  while ((linkMatch = linkRegex.exec(hf.src)) !== null) {
    const ref = linkMatch[1];
    if (/^https?:\/\//i.test(ref)) continue;
    const target = path.resolve(hf.dir, ref);
    assert(fs.existsSync(target), `HTML sayfa bağlantısı mevcut (${hf.name}): ${ref}`);
  }
}

// HTML ve JS içinde oluşturulan tüm ID'leri topla
const definedIds = new Set();
const idDefRegex = /\bid\s*=\s*["']([A-Za-z0-9_-]+)["']/g;
let m;
for (const hf of htmlContents) {
  while ((m = idDefRegex.exec(hf.src)) !== null) {
    definedIds.add(m[1]);
  }
}
for (const file of jsFiles) {
  const src = fs.readFileSync(path.join(jsDir, file), 'utf8');
  while ((m = idDefRegex.exec(src)) !== null) {
    definedIds.add(m[1]);
  }
}

// Tüm sabit string getElementById('...') çağrılarını doğrula
const missingIds = [];
const getByIdRegex = /document\.getElementById\(\s*['"]([A-Za-z0-9_-]+)['"]\s*\)/g;
let totalCheckedRefs = 0;
for (const file of jsFiles) {
  const src = fs.readFileSync(path.join(jsDir, file), 'utf8');
  while ((m = getByIdRegex.exec(src)) !== null) {
    totalCheckedRefs++;
    if (!definedIds.has(m[1])) {
      missingIds.push(`js/${file}: #${m[1]}`);
    }
  }
}
assert(
  missingIds.length === 0,
  missingIds.length === 0
    ? `${totalCheckedRefs} adet sabit getElementById referansı doğrulandı`
    : `Eksik DOM ID'ler: ${missingIds.join(', ')}`
);

// ============================================================================
// 3. Sandbox Ortamında KaTeX + MathEngine + CustomSolver Yükleme
// ============================================================================
section('3. Katı KaTeX (throwOnError: true) Doğrulaması');
const katexSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'katex', 'katex.min.js'), 'utf8');
const mathSrc = fs.readFileSync(path.join(jsDir, 'math-engine.js'), 'utf8');
const shellSrc = fs.readFileSync(path.join(jsDir, 'shell.js'), 'utf8');
const notesSrc = fs.readFileSync(path.join(jsDir, 'notes-renderer.js'), 'utf8');
const vizSrc = fs.readFileSync(path.join(jsDir, 'viz3d.js'), 'utf8');
const solverSrc = fs.readFileSync(path.join(jsDir, 'custom-solver.js'), 'utf8');
const ftLabSrc = fs.readFileSync(path.join(jsDir, 'fourier-transform-lab.js'), 'utf8');
const examplesSrc = fs.readFileSync(path.join(jsDir, 'examples-lab.js'), 'utf8');

const sandbox = {
  window: {},
  document: { compatMode: 'CSS1Compat', querySelectorAll: () => [], getElementById: () => null },
  console,
  Math,
  Number,
  String,
  Array,
  Object,
  RegExp,
  Float64Array,
  parseFloat,
  parseInt,
  isFinite,
  requestAnimationFrame: () => {}
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(katexSrc, sandbox, { filename: 'vendor/katex/katex.min.js' });
assert(Boolean(sandbox.katex && sandbox.katex.renderToString), 'Yerel KaTeX başarıyla yüklendi');

// Katı KaTeX sarmalayıcı — tüm dinamik render hatalarını anında yakalar
const strictKatexErrors = [];
const origRenderToString = sandbox.katex.renderToString.bind(sandbox.katex);
sandbox.katex.renderToString = (expr, opts = {}) => {
  try {
    return origRenderToString(expr, { ...opts, throwOnError: true, strict: 'ignore' });
  } catch (err) {
    strictKatexErrors.push(`${expr} => ${err.message}`);
    throw err;
  }
};

// Statik HTML data-tex ve data-tex-block özniteliklerini doğrula (tüm HTML sayfaları)
const staticTexRegex = /\bdata-tex(-block)?="([^"]+)"/g;
let staticTexCount = 0;
let staticTexFail = 0;
for (const hf of htmlContents) {
  while ((m = staticTexRegex.exec(hf.src)) !== null) {
    staticTexCount++;
    const isBlock = Boolean(m[1]);
    const expr = m[2];
    try {
      origRenderToString(expr, { displayMode: isBlock, throwOnError: true, strict: 'ignore' });
    } catch (err) {
      staticTexFail++;
      fail(`Statik HTML KaTeX hatası (${hf.name}: ${expr}): ${err.message}`);
    }
  }
}
assert(staticTexCount > 0 && staticTexFail === 0, `${staticTexCount} adet statik HTML KaTeX formülü doğrulandı (${htmlFiles.join(', ')})`);

vm.runInContext(mathSrc, sandbox, { filename: 'js/math-engine.js' });
vm.runInContext(shellSrc, sandbox, { filename: 'js/shell.js' });
vm.runInContext(notesSrc, sandbox, { filename: 'js/notes-renderer.js' });
vm.runInContext(vizSrc, sandbox, { filename: 'js/viz3d.js' });
vm.runInContext(solverSrc, sandbox, { filename: 'js/custom-solver.js' });
vm.runInContext(ftLabSrc, sandbox, { filename: 'js/fourier-transform-lab.js' });
const patchedExamplesSrc = examplesSrc.replace(
  'SL.ExamplesLab = { init, render };',
  'SL.ExamplesLab = { init, render, EXAMPLES, buildHelixComponents, makeAnalyticFromImpulses };'
);
vm.runInContext(patchedExamplesSrc, sandbox, { filename: 'js/examples-lab.js' });
const signalsConvSrc = fs.readFileSync(path.join(jsDir, 'signals-conv-lab.js'), 'utf8');
vm.runInContext(signalsConvSrc, sandbox, { filename: 'js/signals-conv-lab.js' });
const diffStateSrc = fs.readFileSync(path.join(jsDir, 'diff-state-lab.js'), 'utf8');
vm.runInContext(diffStateSrc, sandbox, { filename: 'js/diff-state-lab.js' });
const zTransformSrc = fs.readFileSync(path.join(jsDir, 'z-transform-lab.js'), 'utf8');
vm.runInContext(zTransformSrc, sandbox, { filename: 'js/z-transform-lab.js' });
const fourierL10Src = fs.readFileSync(path.join(jsDir, 'fourier-l10-lab.js'), 'utf8');
vm.runInContext(fourierL10Src, sandbox, { filename: 'js/fourier-l10-lab.js' });
const fourierPropsSrc = fs.readFileSync(path.join(jsDir, 'fourier-props-lab.js'), 'utf8');
vm.runInContext(fourierPropsSrc, sandbox, { filename: 'js/fourier-props-lab.js' });
const fourierL12Src = fs.readFileSync(path.join(jsDir, 'fourier-l12-lab.js'), 'utf8');
vm.runInContext(fourierL12Src, sandbox, { filename: 'js/fourier-l12-lab.js' });
const samplingSrc = fs.readFileSync(path.join(jsDir, 'sampling-lab.js'), 'utf8');
vm.runInContext(samplingSrc, sandbox, { filename: 'js/sampling-lab.js' });
const formulasPageSrc = fs.readFileSync(path.join(jsDir, 'formulas-page.js'), 'utf8');
vm.runInContext(formulasPageSrc, sandbox, { filename: 'js/formulas-page.js' });

const SL = sandbox.SinyalLab;
const { fmtFrac, texFrac, fmtPiFrac, texPiFrac, texComplexFrac } = SL.Math;
const { solveExpression } = SL.CustomSolver;

// ============================================================================
// 4. MathEngine Kesirli / Köklü Formatlayıcı Regresyon Testleri
// ============================================================================
section('4. Kesirli / Köklü Formatlayıcı Regresyon Testleri');
assert(fmtFrac(0.5) === '1/2', 'fmtFrac(0.5) === "1/2"');
assert(fmtFrac(-0.25) === '−1/4', 'fmtFrac(-0.25) === "−1/4"');
assert(fmtFrac(Math.SQRT2 / 4) === '√2/4', `fmtFrac(√2/4) === "√2/4" (gelen: ${fmtFrac(Math.SQRT2 / 4)})`);
assert(fmtFrac(Math.sqrt(3) / 4) === '√3/4', `fmtFrac(√3/4) === "√3/4" (gelen: ${fmtFrac(Math.sqrt(3) / 4)})`);
assert(texFrac(Math.SQRT2 / 4) === '\\frac{\\sqrt{2}}{4}', `texFrac(√2/4) === "\\frac{\\sqrt{2}}{4}"`);
assert(texFrac(-Math.sqrt(3) / 2) === '-\\frac{\\sqrt{3}}{2}', `texFrac(-√3/2) === "-\\frac{\\sqrt{3}}{2}"`);
assert(texFrac(1 / 16) === '\\frac{1}{16}', `texFrac(1/16) === "\\frac{1}{16}"`);
assert(fmtPiFrac(2 / 3) === '2π/3', `fmtPiFrac(2/3) === "2π/3"`);
assert(texPiFrac(-0.5) === '-\\frac{\\pi}{2}', `texPiFrac(-0.5) === "-\\frac{\\pi}{2}"`);
assert(
  texComplexFrac({ re: Math.SQRT2 / 4, im: -Math.SQRT2 / 4 }) === '\\frac{\\sqrt{2}}{4} - \\frac{\\sqrt{2}\\,j}{4}',
  `texComplexFrac(√2/4 - j√2/4) temiz köklü kesir`
);

// ============================================================================
// 5. CustomSolver Birim Testleri
// ============================================================================
section('5. CustomSolver Birim Testleri');

const solverCases = [
  {
    name: 'Örnek 1: cos(2t)',
    expr: 'cos(2t)',
    w0: 2,
    isPeriodic: true,
    expectedFn: (t) => Math.cos(2 * t),
    checkCoeffs: (res) => {
      const a1 = res.coeffsSummary.find((c) => c.k === 1);
      assertNear(a1.ak.re, 0.5, 1e-9, 'cos(2t): Re{a_1} = 1/2');
      assertNear(a1.ak.im, 0, 1e-9, 'cos(2t): Im{a_1} = 0');
    }
  },
  {
    name: 'Örnek 2: sin(2t)',
    expr: 'sin(2t)',
    w0: 2,
    isPeriodic: true,
    expectedFn: (t) => Math.sin(2 * t),
    checkCoeffs: (res) => {
      const a1 = res.coeffsSummary.find((c) => c.k === 1);
      assertNear(a1.ak.re, 0, 1e-9, 'sin(2t): Re{a_1} = 0');
      assertNear(a1.ak.im, -0.5, 1e-9, 'sin(2t): Im{a_1} = -1/2');
    }
  },
  {
    name: 'Örnek 3: sin(2t + pi/4)',
    expr: 'sin(2t + pi/4)',
    w0: 2,
    isPeriodic: true,
    expectedFn: (t) => Math.sin(2 * t + Math.PI / 4),
    checkCoeffs: (res) => {
      const a1 = res.coeffsSummary.find((c) => c.k === 1);
      assertNear(a1.ak.re, Math.SQRT2 / 4, 1e-9, 'sin(2t+π/4): Re{a_1} = √2/4');
      assertNear(a1.ak.im, -Math.SQRT2 / 4, 1e-9, 'sin(2t+π/4): Im{a_1} = -√2/4');
    }
  },
  {
    name: 'Örnek 4: cos(4t) + sin(6t)',
    expr: 'cos(4t) + sin(6t)',
    w0: 2,
    isPeriodic: true,
    expectedFn: (t) => Math.cos(4 * t) + Math.sin(6 * t),
    checkCoeffs: (res) => {
      const ks = res.coeffsSummary.map((c) => c.k).sort((a, b) => a - b);
      assert(JSON.stringify(ks) === JSON.stringify([-3, -2, 2, 3]), 'cos(4t)+sin(6t): k ∈ {-3, -2, 2, 3}');
    }
  },
  {
    name: 'Örnek 5: sin^2(2t)',
    expr: 'sin^2(2t)',
    w0: 4,
    isPeriodic: true,
    expectedFn: (t) => Math.sin(2 * t) ** 2,
    checkCoeffs: (res) => {
      const a0 = res.coeffsSummary.find((c) => c.k === 0);
      const a1 = res.coeffsSummary.find((c) => c.k === 1);
      assertNear(a0.ak.re, 0.5, 1e-9, 'sin^2(2t): a_0 = 1/2');
      assertNear(a1.ak.re, -0.25, 1e-9, 'sin^2(2t): a_1 = -1/4');
    }
  },
  {
    name: 'Derece & π frekanslı bileşim: 3*cos(2*pi*t - 60°) + 1/2',
    expr: '3*cos(2*pi*t - 60°) + 1/2',
    w0: 2 * Math.PI,
    isPeriodic: true,
    expectedFn: (t) => 3 * Math.cos(2 * Math.PI * t - Math.PI / 3) + 0.5,
    checkCoeffs: (res) => {
      assert(res.isPiUnit === true, '2*pi*t ifadesinde isPiUnit === true');
      const a0 = res.coeffsSummary.find((c) => c.k === 0);
      assertNear(a0.ak.re, 0.5, 1e-9, 'DC bileşen a_0 = 1/2');
    }
  },
  {
    name: 'Kareli kosinüs + DC: 2*cos^2(3t) - 1',
    expr: '2*cos^2(3t) - 1',
    w0: 6,
    isPeriodic: true,
    expectedFn: (t) => 2 * Math.cos(3 * t) ** 2 - 1,
    checkCoeffs: (res) => {
      const a0 = res.coeffsSummary.find((c) => c.k === 0);
      assert(!a0, '2cos^2(3t) - 1 ifadesinde DC terim sıfırlanır');
    }
  },
  {
    name: 'Periyodik olmayan bileşim: cos(2t) + cos(pi*t)',
    expr: 'cos(2t) + cos(pi*t)',
    w0: 2,
    isPeriodic: false,
    expectedFn: (t) => Math.cos(2 * t) + Math.cos(Math.PI * t),
    checkCoeffs: () => {}
  },
  {
    name: 'L11 Örnek 6 çarpımı: cos(2t)*sin(2t)',
    expr: 'cos(2t)*sin(2t)',
    w0: 4,
    isPeriodic: true,
    expectedFn: (t) => Math.cos(2 * t) * Math.sin(2 * t),
    checkCoeffs: (res) => {
      const a1 = res.coeffsSummary.find((c) => c.k === 1);
      assertNear(a1.ak.re, 0, 1e-9, 'cos(2t)*sin(2t): Re{a_1} = 0');
      assertNear(a1.ak.im, -0.25, 1e-9, 'cos(2t)*sin(2t): Im{a_1} = -1/4');
    }
  },
  {
    name: 'L12 Örnek 18 çarpımı: cos(pi*t/4)*sin(2*pi*t/3)',
    expr: 'cos(pi*t/4)*sin(2*pi*t/3)',
    w0: Math.PI / 12,
    isPeriodic: true,
    expectedFn: (t) => Math.cos((Math.PI * t) / 4) * Math.sin((2 * Math.PI * t) / 3),
    checkCoeffs: (res) => {
      assert(res.coeffsSummary.length === 4, 'cos(πt/4)sin(2πt/3): 4 aktif dürtü (±5π/12, ±11π/12)');
    }
  },
  {
    name: 'L12 Örnek 19 çarpımı (DC iptali): cos(pi*t/4)*sin(pi*t/4)',
    expr: 'cos(pi*t/4)*sin(pi*t/4)',
    w0: Math.PI / 2,
    isPeriodic: true,
    expectedFn: (t) => Math.cos((Math.PI * t) / 4) * Math.sin((Math.PI * t) / 4),
    checkCoeffs: (res) => {
      assert(res.coeffsSummary.length === 2, 'cos(πt/4)sin(πt/4): ω=0 iptal olur, yalnız ±π/2 kalır');
    }
  },
  {
    name: 'Çarpım kuralı: 2*cos(3t)*cos(5t)',
    expr: '2*cos(3t)*cos(5t)',
    w0: 2,
    isPeriodic: true,
    expectedFn: (t) => 2 * Math.cos(3 * t) * Math.cos(5 * t),
    checkCoeffs: (res) => {
      const ks = res.coeffsSummary.map((c) => c.k).sort((a, b) => a - b);
      assert(JSON.stringify(ks) === JSON.stringify([-4, -1, 1, 4]), '2*cos(3t)*cos(5t): k ∈ {-4, -1, 1, 4}');
    }
  }
];

for (const tc of solverCases) {
  const res = solveExpression(tc.expr);
  if (res.error) {
    fail(`${tc.name} beklenmedik hata döndürdü: ${res.error}`);
    continue;
  }
  assert(res.isPeriodic === tc.isPeriodic, `${tc.name}: isPeriodic === ${tc.isPeriodic}`);
  assertNear(res.w0, tc.w0, 1e-6, `${tc.name}: ω₀ doğru`);
  tc.checkCoeffs(res);

  // 25 zaman noktasında sayısal sentez doğruluğu
  let maxErr = 0;
  for (let i = 0; i < 25; i++) {
    const t = -Math.PI + (i / 24) * 2 * Math.PI;
    maxErr = Math.max(maxErr, Math.abs(res.evalReal(t) - tc.expectedFn(t)));
  }
  assert(maxErr < 1e-9, `${tc.name}: evalReal(t) sayısal doğruluk (maxErr=${maxErr.toExponential(1)})`);
}

// Hatalı / kenar durum girdileri
const invalidExprs = [
  ['Boş ifade', ''],
  ['Sonda tek +', 'cos(2t) +'],
  ['Sonda tek -', 'cos(2t) -'],
  ['Tek başına +', '+'],
  ['Tek başına -', '-'],
  ['Kapanmamış parantez', 'cos(2t'],
  ['Sıfıra bölme', '1/0*cos(2t)'],
  ['Geçersiz fonksiyon', 'tan(2t)']
];

for (const [label, bad] of invalidExprs) {
  const res = solveExpression(bad);
  assert(Boolean(res && res.error), `Geçersiz ifade reddedildi (${label}: "${bad}")`);
}

// CustomSolver anlık L11 dönüşüm doğrulamaları (Öteleme, Ters Çevirme, Ölçekleme, Türev, İntegral)
const l11ShiftRes = solveExpression('cos(2t)', { shift: Math.PI / 8, rev: false, scale: 1, op: 'none' });
const shA1 = l11ShiftRes.coeffsSummary.find((c) => c.k === 1);
assertNear(shA1.ak.re, Math.SQRT2 / 4, 1e-9, 'CustomSolver L11 Öteleme (t₀=π/8): Re{b₁} = √2/4');
assertNear(shA1.ak.im, -Math.SQRT2 / 4, 1e-9, 'CustomSolver L11 Öteleme (t₀=π/8): Im{b₁} = -√2/4');

const l11RevRes = solveExpression('cos(2t - pi/4)', { shift: 0, rev: true, scale: 1, op: 'none' });
const rvA1 = l11RevRes.coeffsSummary.find((c) => c.k === 1);
assertNear(rvA1.ak.im, Math.SQRT2 / 4, 1e-9, 'CustomSolver L11 Ters Çevirme x(-t): Im{b₁} = +√2/4');

const l11ScaleRes = solveExpression('cos(2t)', { shift: 0, rev: false, scale: 0.5, op: 'none' });
assertNear(l11ScaleRes.w0, 1, 1e-9, 'CustomSolver L11 Ölçekleme (β=1/2): ω₀,yeni = 1');

const l11DiffRes = solveExpression('cos(2t) + 5', { shift: 0, rev: false, scale: 1, op: 'diff' });
assert(!l11DiffRes.coeffsSummary.some((c) => c.k === 0), 'CustomSolver L11 Türev: DC terimi sıfırlanır');
assertNear(l11DiffRes.evalReal(Math.PI / 4), -2 * Math.sin(Math.PI / 2), 1e-9, 'CustomSolver L11 Türev: d/dt(cos 2t) = -2 sin(2t)');

const l11IntRes = solveExpression('cos(2t)', { shift: 0, rev: false, scale: 1, op: 'int' });
assertNear(l11IntRes.evalReal(Math.PI / 4), 0.5 * Math.sin(Math.PI / 2), 1e-9, 'CustomSolver L11 İntegral: ∫cos(2t)dt = (1/2)sin(2t)');

assert(
  strictKatexErrors.length === 0,
  strictKatexErrors.length === 0
    ? 'CustomSolver tarafından üretilen tüm KaTeX ifadeleri katı modda hatasız'
    : `Katı KaTeX hataları: ${strictKatexErrors.join(' | ')}`
);

// ============================================================================
// 6. Slayt 10 Örnekleri (Örnek 1–10) Katı KaTeX Doğrulaması
// ============================================================================
section('6. Slayt 10 Örnekleri (Örnek 1–10) Katı KaTeX Doğrulaması');
const fakeColors = {
  blue: '#38bdf8', amber: '#fbbf24', green: '#34d399',
  pink: '#f472b6', purple: '#a78bfa', red: '#fb7185'
};
let exampleRuns = 0;
const exErrBefore = strictKatexErrors.length;
for (const ex of SL.ExamplesLab.EXAMPLES) {
  if (ex.shortTex) SL.Math.texInline(ex.shortTex);
  const paramSets = [{ ...ex.defaults }];
  if (ex.defaults.phaseDeg !== undefined) {
    paramSets.push({ ...ex.defaults, phaseDeg: 45, A: 1 }, { ...ex.defaults, phaseDeg: -60, A: 1.5 });
  }
  if (ex.defaults.phi1 !== undefined) {
    paramSets.push({ ...ex.defaults, phi1: 45, phi2: 30, A1: 1, A2: 1 }, { ...ex.defaults, w1: 4, w2: 4 });
  }
  if (ex.defaults.t0 !== undefined) {
    paramSets.push({ ...ex.defaults, t0: 0.5 }, { ...ex.defaults, t0: -0.75 });
  }
  if (ex.defaults.ph4 !== undefined) {
    paramSets.push({ ...ex.defaults, ph4: 45 });
  }
  if (ex.isCustom) {
    paramSets.push(
      { expr: 'cos(2*pi*t) + 1/2*sin(6*pi*t - 30°)', shift: 0, rev: 0, scale: 1, op: 'none' },
      { expr: 'cos(2t)*sin(2t)', shift: 0.5, rev: 1, scale: 0.5, op: 'diff' }
    );
  }
  for (const p of paramSets) {
    exampleRuns++;
    SL.Math.texInline(ex.titleTex(p));
    ex.steps(p);
    const data = ex.getData(p, fakeColors);
    const comps = SL.ExamplesLab.buildHelixComponents(data.impulses, data, fakeColors);
    for (const cp of comps) {
      SL.Math.texInline(cp.labelTex);
    }
  }
}
// Bileşen sarmallarının toplamı analitik sarmala eşit mi? (L10 Ö4–7 + L11 Ö1, Ö8b)
for (const exId of [4, 5, 6, 7, 101, 109]) {
  const ex = SL.ExamplesLab.EXAMPLES.find((e) => e.id === exId);
  const data = ex.getData({ ...ex.defaults }, fakeColors);
  const comps = SL.ExamplesLab.buildHelixComponents(data.impulses, data, fakeColors);
  const totalFn = SL.ExamplesLab.makeAnalyticFromImpulses(data.impulses);
  let maxDiff = 0;
  for (let i = 0; i <= 10; i++) {
    const t = -Math.PI + (i / 10) * 2 * Math.PI;
    const zTot = totalFn(t);
    let sRe = 0, sIm = 0;
    for (const cp of comps) {
      const zc = cp.evalC(t);
      sRe += zc.re; sIm += zc.im;
    }
    maxDiff = Math.max(maxDiff, Math.hypot(zTot.re - sRe, zTot.im - sIm));
  }
  assert(comps.length >= 2 && maxDiff < 1e-9, `Örnek ${exId}: ${comps.length} bileşen sarmalının toplamı z(t) ile birebir örtüşüyor`);
}
// Aynı frekanslı özel durumlar: L10 Ö4 (w1=w2), L10 Ö7 (4 terim) ve CustomSolver ('2*cos(2t)-sin(2t)')
const ex4Same = SL.ExamplesLab.EXAMPLES.find((e) => e.id === 4);
const ex4SameData = ex4Same.getData({ ...ex4Same.defaults, w1: 4, w2: 4 }, fakeColors);
const ex4SameComps = SL.ExamplesLab.buildHelixComponents(ex4SameData.impulses, ex4SameData, fakeColors);
assert(ex4SameComps.length === 2, 'L10 Örnek 4 (w1=w2): cos ve sin bileşen sarmalları ayrı ayrı korunuyor');

const ex10Same = SL.ExamplesLab.EXAMPLES.find((e) => e.id === 10);
const ex10SameData = ex10Same.getData({ expr: '2*cos(2t) - sin(2t)', shift: 0, rev: 0, scale: 1, op: 'none' }, fakeColors);
const ex10SameComps = SL.ExamplesLab.buildHelixComponents(ex10SameData.impulses, ex10SameData, fakeColors);
assert(ex10SameComps.length === 2, 'CustomSolver (2*cos(2t)-sin(2t)): aynı frekanslı cos ve sin bileşenleri ayrı gösteriliyor');

const l11Ex1 = SL.ExamplesLab.EXAMPLES.find((e) => e.id === 101);
const l11Ex1Data = l11Ex1.getData({ ...l11Ex1.defaults }, fakeColors);
assert(
  l11Ex1Data.impulses.every((im) => im.label.includes('π') && !im.label.includes('7.02')),
  `L11 Örnek 1 spektrum etiketi merkezi fmtSpectrumPiLabel ile π koruyor (${l11Ex1Data.impulses.map((i) => i.label).join(', ')})`
);

// Kalıcı genel koruma: Tüm L10, L11 ve Özel Çözücü örneklerindeki her dolu spektrum etiketi π içermelidir
const nonPiLabels = [];
for (const ex of SL.ExamplesLab.EXAMPLES) {
  const data = ex.getData({ ...ex.defaults }, fakeColors);
  for (const imp of data.impulses) {
    if (imp.label && !imp.label.includes('π')) {
      nonPiLabels.push(`Örnek ${ex.id}: "${imp.label}"`);
    }
  }
}
assert(
  nonPiLabels.length === 0,
  nonPiLabels.length === 0
    ? 'Tüm L10/L11/Özel Çözücü spektrum etiketleri π değerini açmadan sembolik koruyor'
    : `π içermeyen spektrum etiketleri: ${nonPiLabels.join(', ')}`
);
const l11StudioCount = SL.ExamplesLab.EXAMPLES.filter((e) => e.group === 'l11').length;
assert(l11StudioCount === 9, `Stüdyo Sekme 4'te tüm 9 Slayt 11 örneği (Ö1–Ö8b) tanımlı (gelen: ${l11StudioCount})`);
const l12StudioList = SL.ExamplesLab.EXAMPLES.filter((e) => e.group === 'l12');
assert(l12StudioList.length === 19, `Stüdyo Sekme 4'te tüm 19 Slayt 12 örneği (Ö1–Ö19) ayrı kart olarak tanımlı (gelen: ${l12StudioList.length})`);

// Tüm sürekli CTFT eğrilerinin sonlu { re, im } döndürdüğünü doğrula
let badContCurves = 0;
for (const ex of l12StudioList) {
  const data = ex.getData({ ...ex.defaults }, fakeColors);
  if (typeof data.continuousCurve === 'function') {
    for (const w of [-data.wLim, -1, 0, 1.5, data.wLim]) {
      const v = data.continuousCurve(w);
      if (!v || !Number.isFinite(v.re) || !Number.isFinite(v.im)) badContCurves++;
    }
  }
}
assert(badContCurves === 0, 'Tüm L12 sürekli CTFT eğrileri sonlu Re/Im değerleri üretiyor');

// Stüdyo Sekme 3 (FT & Ters FT) matematik motoru ve katı KaTeX doğrulamaları
const ft = SL.FourierTransformLab;
assert(Boolean(ft && ft.evalForwardPair && ft.evalPartialInverseFT), 'SL.FourierTransformLab.evalForwardPair ve evalPartialInverseFT dışa aktarıldı');
for (const sig of ['rect', 'exp1', 'exp2', 'teexp', 'lorentz', 'gauss', 'tri', 'modrect']) {
  SL.Math.texBlock(ft.evalForwardPair(sig, 1.5, 0.5, 6, 1.5).formulaTex);
  SL.Math.texBlock(ft.evalForwardPair(sig, 1.0, 0, 6, 1.0).formulaTex);
}
const ftTeexp = ft.evalForwardPair('teexp', 2, 0, 4, 1);
const xTe2 = ftTeexp.XFn(2); // 1/(2+2j)^2 = 1/(8j) = -j/8
assert(Math.hypot(xTe2.re - 0, xTe2.im - (-0.125)) < 1e-12, 'Sekme 3 FT: t·e^{-2t}u(t) @ ω=2 → X(2) = -j/8');
const ftLor = ft.evalForwardPair('lorentz', 2, 0, 4, 1);
assertNear(ftLor.XFn(1).re, (Math.PI / 2) * Math.exp(-2), 1e-12, 'Sekme 3 FT: 1/(4+t²) @ ω=1 → (π/2)e^{-2}');
const ftScaled = ft.evalForwardPair('exp1', 1, 0, 4, 2); // x(2t) = e^{-2t}u(t) ↔ 1/(2+jω)
const xSc3 = ftScaled.XFn(3); // 1/(2+3j) = (2-3j)/13
assert(Math.hypot(xSc3.re - 2 / 13, xSc3.im - (-3 / 13)) < 1e-12, 'Sekme 3 FT Ölçekleme (β=2): e^{-2t}u(t) @ ω=3 → (2-3j)/13');
const iftFull = ft.evalPartialInverseFT((w) => (Math.abs(w) <= 3 ? { re: 1, im: 0 } : { re: 0, im: 0 }), 5, 0, 1000);
assertNear(iftFull, 3 / Math.PI, 1e-2, 'Sekme 3 Ters FT kısmi sentez (ω_max=5 ≥ W=3): x(0) = W/π');
const iftCut = ft.evalPartialInverseFT((w) => (Math.abs(w) <= 3 ? { re: 1, im: 0 } : { re: 0, im: 0 }), 1.5, 0, 1000);
assertNear(iftCut, 1.5 / Math.PI, 1e-2, 'Sekme 3 Ters FT kısmi sentez (ω_max=1.5 < W=3): x(0) = ω_max/π');
assert(!ftLabSrc.includes('Ω') && !ftLabSrc.includes('\\Omega'), 'Sekme 3 FT motorunda BSM307_L12 notasyonu korunuyor (Ω kullanılmıyor)');

// Sekme 3 Mod 4: Konvolüsyon <-> Çarpma (L12) birim & katı KaTeX testleri
for (const tp of ['rect', 'exp1', 'exp2', 'tri', 'gauss', 'delta', 'cos', 'sin']) {
  const sg = ft.makeConvSignal(tp, 1.5, 0.5);
  SL.Math.texInline(sg.texTime);
  SL.Math.texInline(sg.texFreq);
}
const sRect1 = ft.makeConvSignal('rect', 1, 0);
assertNear(ft.evalTimeConvPoint(sRect1, sRect1, 0), 2.0, 2e-2, 'Konvolüsyon: rect(1) * rect(1) @ t=0 → 2 (Üçgen tepe)');
assertNear(ft.evalTimeConvPoint(sRect1, sRect1, 1), 1.0, 2e-2, 'Konvolüsyon: rect(1) * rect(1) @ t=1 → 1');
const sExp2 = ft.makeConvSignal('exp2', 1, 0);
const sDel = ft.makeConvSignal('delta', 1, 1.5);
assertNear(ft.evalTimeConvPoint(sExp2, sDel, 1.5), 1.0, 1e-12, 'L12 Ö16 Konvolüsyon: e^{-|t|} * δ(t-1.5) @ t=1.5 → 1');
const sE1 = ft.makeConvSignal('exp1', 1, 0);
const sE2 = ft.makeConvSignal('exp1', 2, 0);
assertNear(ft.evalTimeConvPoint(sE1, sE2, 1), Math.exp(-1) - Math.exp(-2), 2e-2, 'L12 Ö17 Konvolüsyon: e^{-t}u(t) * e^{-2t}u(t) @ t=1');
const sRectMod = ft.makeConvSignal('rect', 1.5, 0);
const sCos4 = ft.makeConvSignal('cos', 4, 0);
const modY4 = ft.evalFreqConvPoint(sRectMod, sCos4, 4);
const exactMod4 = 0.5 * (sRectMod.XFn(0).re + sRectMod.XFn(8).re);
assertNear(modY4.re, exactMod4, 1e-12, 'Frekans Konvolüsyonu (Modülasyon): rect(1.5)·cos(4t) @ ω=4');
const sCos18 = ft.makeConvSignal('cos', Math.PI / 4, 0);
const sSin18 = ft.makeConvSignal('sin', (2 * Math.PI) / 3, 0);
const imp18 = ft.convolveFreqImpulses(sCos18.freqImpulses, sSin18.freqImpulses);
assert(imp18.length === 4, 'L12 Ö18 Frekans Konvolüsyonu: 4 dürtü (±5π/12, ±11π/12)');
const sSin19 = ft.makeConvSignal('sin', Math.PI / 4, 0);
const imp19 = ft.convolveFreqImpulses(sCos18.freqImpulses, sSin19.freqImpulses);
assert(imp19.length === 2 && Math.abs(Math.abs(imp19[1].w) - Math.PI / 2) < 1e-9, 'L12 Ö19 Frekans Konvolüsyonu: ω=0 DC iptali, yalnız ±π/2 kalır');
// Adım adım genlik/faz/kaydırma rehberi tüm senaryolarda katı KaTeX ile üretiliyor mu?
for (const [a, b, d] of [
  [sRect1, sRect1, 'time-conv'],
  [sExp2, sDel, 'time-conv'],
  [sE1, sE2, 'time-conv'],
  [sCos4, sE1, 'time-conv'],
  [sRectMod, sCos4, 'time-mult'],
  [sCos18, sSin18, 'time-mult'],
  [sCos18, sSin19, 'time-mult'],
  [sRect1, sExp2, 'time-mult']
]) {
  const htmlSteps = ft.buildConvMulStepsHtml(a, b, d);
  assert(htmlSteps.includes('step-head') && htmlSteps.includes('katex'), `ConvMult adım rehberi katı KaTeX (${d}: ${a.type} & ${b.type})`);
}
assert(
  ft.buildConvMulStepsHtml(sCos18, sSin19, 'time-mult').includes('Kritik İptal'),
  'L12 Ö19 adım rehberi ω=0 DC iptalini tüm ikili çarpışmalarla açıklar'
);

const exErrCount = strictKatexErrors.length - exErrBefore;
assert(
  exErrCount === 0,
  exErrCount === 0
    ? `Stüdyo Sekme 4 tüm örnekleri (${exampleRuns} parametre kombinasyonu) katı KaTeX testinden geçti`
    : `Stüdyo Sekme 4 KaTeX hataları: ${strictKatexErrors.slice(exErrBefore).join(' | ')}`
);

// ============================================================================
// 7. Ortak Shell & Çalışma Notu Motoru Doğrulaması
// ============================================================================
section('7. Ortak Shell & Çalışma Notu Motoru Doğrulaması');
assert(SL.Shell && SL.Shell.THEMES.length === 9, `9 tema tanımlı (gelen: ${SL.Shell?.THEMES?.length})`);
assert(
  SL.Shell.COURSE_SECTIONS.length === 2 && SL.Shell.COURSE_SECTIONS.flatMap((s) => s.items).length === 9,
  'İçindekiler kataloğu (Stüdyo + Formül Kağıdı + L01–L13 7 Ders Ünitesi) eksiksiz'
);
for (const item of SL.Shell.COURSE_SECTIONS.flatMap((s) => s.items)) {
  assert(fs.existsSync(path.join(ROOT, item.href)), `İçindekiler hedef sayfası mevcut: ${item.href}`);
}
const formulasHtml = SL.FormulasPage.renderFormulasHtml();
assert(
  formulasHtml.includes('formula-sheet-grid') && formulasHtml.includes('katex'),
  'Formül Kağıdı (formulas.html) katı KaTeX ile eksiksiz üretiliyor'
);
const sampleFormulasHtml = SL.Notes.renderKeyFormulas([
  { tag: 'Z-DÖNÜŞÜMÜ', tex: 'X(z) = \\sum_{n=-\\infty}^{\\infty} x[n]\\,z^{-n}', sub: 'ROC: yakınsama bölgesi' }
]);
assert(
  sampleFormulasHtml.includes('key-formula') && sampleFormulasHtml.includes('katex'),
  'SL.Notes.renderKeyFormulas katı KaTeX ile kırmızı oklu denklem kartı üretiyor'
);

// ============================================================================
// 8. Ünite 1 (L01–L03) Konvolüsyon Doğruluğu & Katı KaTeX Testleri
// ============================================================================
section('8. Ünite 1 (L01–L03) Konvolüsyon & Katı KaTeX Doğrulaması');
const u1 = SL.SignalsConvLab;
const u1ErrBefore = strictKatexErrors.length;
const u1NotesHtml = u1.renderNotesHtml();
assert(u1NotesHtml.includes('key-formula') && u1NotesHtml.includes('katex'), 'Ünite 1 Çalışma Notu kırmızı oklu KaTeX formüllerini üretiyor');

for (const [key, sys] of Object.entries(u1.SYSTEMS)) {
  SL.Math.texBlock(sys.eqTex);
  sys.props(sys.param ? sys.param.def : 0);
}
for (const q of u1.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}
for (const [key, p] of Object.entries(u1.CONV_PRESETS)) {
  const a = p.defaultAlpha ?? 0.5;
  SL.Math.texBlock(p.defTex(a));
  SL.Math.texBlock(p.analyticTex(a));
  if (key === 'custom') continue;
  const xFn = p.xFn(a);
  const hFn = p.hFn(a);
  const exactFn = p.exactFn(a);
  let maxErr = 0;
  for (let n = p.nRange[0]; n <= p.nRange[1]; n++) {
    const numY = u1.computeDiscreteConv(xFn, hFn, n, p.kSum[0], p.kSum[1]);
    maxErr = Math.max(maxErr, Math.abs(numY - exactFn(n)));
  }
  assert(maxErr < 1e-9, `Konvolüsyon sayısal-analitik eşleşme (${key}): maxErr=${maxErr.toExponential(1)}`);
}

const seqOk = u1.parseSeqText('1/2, 2, -3/4');
assert(!seqOk.error && seqOk.arr.length === 3 && Math.abs(seqOk.arr[0] - 0.5) < 1e-9, 'parseSeqText kesirli dizi okuyor');
assert(Boolean(u1.parseSeqText('1/0, 2').error), 'parseSeqText sıfıra bölmeyi reddediyor');

const u1ErrCount = strictKatexErrors.length - u1ErrBefore;
assert(
  u1ErrCount === 0,
  u1ErrCount === 0
    ? 'Ünite 1 (Çalışma Notu, Sistemler, Konvolüsyon, Slayt/Ara Sınav Soruları) katı KaTeX testinden geçti'
    : `Ünite 1 KaTeX hataları: ${strictKatexErrors.slice(u1ErrBefore).join(' | ')}`
);

// ============================================================================
// 9. Ünite 2 (L04–L05) Fark & Durum Denklemleri + Katı KaTeX Doğrulaması
// ============================================================================
section('9. Ünite 2 (L04–L05) Fark & Durum Denklemleri + Katı KaTeX');
const u2 = SL.DiffStateLab;
const u2ErrBefore = strictKatexErrors.length;
const u2NotesHtml = u2.renderNotesHtml();
assert(u2NotesHtml.includes('key-formula') && u2NotesHtml.includes('notes-toc'), 'Ünite 2 Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor');

for (const [id, p] of Object.entries(u2.DE_PRESETS)) {
  u2.solveSymbolicLCCDE({ ...p, showYd: true, showYz: true, showYt: true });
}
for (const q of u2.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}

// L04 & Ara Sınav S4–S8 kapalı form çözümlerinin özyinelemeli doğrulaması
const deChecks = [
  {
    name: 'Ara Sınav S4 (Çift kök λ=1 + çakışma)',
    sim: u2.simulateDiffEq({ order: 2, a1: -2, a2: 1, b0: 1, b1: 0, ym1: 1, ym2: 0, xFn: () => 1, nMax: 8 }),
    exact: (n) => 3 + 2.5 * n + 0.5 * n * n
  },
  {
    name: 'Ara Sınav S5 (1. derece akümülatör)',
    sim: u2.simulateDiffEq({ order: 1, a1: -1, b0: 1, ym1: 1, xFn: () => 1, nMax: 8 }),
    exact: (n) => 2 + n
  },
  {
    name: 'Ara Sınav S6 (Çift kök λ=2)',
    sim: u2.simulateDiffEq({ order: 2, a1: -4, a2: 4, b0: 1, b1: 0, ym1: 0, ym2: 0, xFn: () => 1, nMax: 8 }),
    exact: (n) => n * Math.pow(2, n + 1) + 1
  },
  {
    name: 'Ara Sınav S7 (h[n] = (1+2n)u[n])',
    sim: u2.simulateDiffEq({ order: 2, a1: -2, a2: 1, b0: 1, b1: 1, ym1: 0, ym2: 0, xFn: (n) => (n === 0 ? 1 : 0), nMax: 8 }),
    exact: (n) => 1 + 2 * n
  },
  {
    name: 'Ara Sınav S8 (M=N, irrasyonel kökler 2±2√2)',
    sim: u2.simulateDiffEq({ order: 2, a1: -4, a2: -4, b0: 1, b1: 0, b2: 2, ym1: 0, ym2: 0, xFn: (n) => (n === 0 ? 1 : 0), nMax: 7 }),
    exact: (n) => {
      const r1 = 2 + 2 * Math.SQRT2, r2 = 2 - 2 * Math.SQRT2;
      const c1 = 0.75 + Math.SQRT2 / 8, c2 = 0.75 - Math.SQRT2 / 8;
      return (n === 0 ? -0.5 : 0) + c1 * Math.pow(r1, n) + c2 * Math.pow(r2, n);
    }
  },
  {
    name: 'L04 Örnek 11 (Kök çakışması 4^n u[n])',
    sim: u2.simulateDiffEq({ order: 2, a1: -3, a2: -4, b0: 1, b1: 2, ym1: 5, ym2: 0, xFn: (n) => Math.pow(4, n), nMax: 6 }),
    exact: (n) => (-26 / 25) * Math.pow(-1, n) + (426 / 25) * Math.pow(4, n) + (6 / 5) * n * Math.pow(4, n)
  }
];
for (const tc of deChecks) {
  let maxErr = 0;
  for (let n = 0; n < tc.sim.length; n++) maxErr = Math.max(maxErr, Math.abs(tc.sim[n] - tc.exact(n)));
  assert(maxErr < 1e-8, `Fark denklemi doğrulama (${tc.name}): maxErr=${maxErr.toExponential(1)}`);
}

// L05 Durum Denklemleri vs Orijinal Fark Denklemi birebir eşleşme
for (const [key, p] of Object.entries(u2.SS_PRESETS)) {
  const xStep = () => 1;
  const ss = u2.simulateStateSpace2({ ...p, xFn: xStep, nMax: 8 });
  const de = u2.simulateDiffEq({ order: 2, ...p, ym1: 0, ym2: 0, xFn: xStep, nMax: 8 });
  let maxErr = 0;
  for (let i = 0; i < de.length; i++) maxErr = Math.max(maxErr, Math.abs(ss.y[i] - de[i]));
  assert(maxErr < 1e-11, `Durum uzayı ≡ Fark denklemi (${key}): maxErr=${maxErr.toExponential(1)}`);
}

const u2ErrCount = strictKatexErrors.length - u2ErrBefore;
assert(
  u2ErrCount === 0,
  u2ErrCount === 0
    ? 'Ünite 2 (Çalışma Notu, Fark Çözücü, Durum Lab, Slayt/Ara Sınav Soruları) katı KaTeX testinden geçti'
    : `Ünite 2 KaTeX hataları: ${strictKatexErrors.slice(u2ErrBefore).join(' | ')}`
);

// ============================================================================
// 10. Ünite 3 (L06–L09) z-Dönüşümü, Ters z, H(z) & Katı KaTeX Doğrulaması
// ============================================================================
section('10. Ünite 3 (L06–L09) z-Dönüşümü & Katı KaTeX Doğrulaması');
const u3 = SL.ZTransformLab;
const u3ErrBefore = strictKatexErrors.length;
const u3NotesHtml = u3.renderNotesHtml();
assert(u3NotesHtml.includes('key-formula') && u3NotesHtml.includes('notes-toc'), 'Ünite 3 Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor');

for (const p of Object.values(u3.PFD_PRESETS)) {
  SL.Math.texBlock(p.xzTex);
  for (const isOuter of [true, false]) {
    for (const st of p.steps(isOuter)) {
      if (st.tex) SL.Math.texBlock(st.tex);
    }
  }
}
for (const q of u3.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}

// Sayısal z-dönüşümü seri toplamı ≡ kapalı form X(z) doğrulamaları (YB içinde)
const zChecks = [
  {
    name: 'Ara Sınav S10 (Doyumlu rampa N=5, z=2)',
    num: u3.evalZSeries((n) => (n < 0 ? 0 : Math.min(n, 5)), 2, 0, 80),
    exact: (0.5 * (1 - Math.pow(0.5, 5))) / Math.pow(1 - 0.5, 2)
  },
  {
    name: 'Ara Sınav S11 ((-1)^n 2^{-n} u(n), z=2)',
    num: u3.evalZSeries((n) => (n >= 0 ? Math.pow(-0.5, n) : 0), 2, 0, 80),
    exact: 1 / (1 + 0.5 * 0.5)
  },
  {
    name: 'Ara Sınav S12 ((1/2)^n u(-n+1), z=0.1)',
    num: u3.evalZSeries((n) => (n <= 1 ? Math.pow(0.5, n) : 0), 0.1, -60, 1),
    exact: (0.5 / 0.1) / (1 - 2 * 0.1)
  },
  {
    name: 'Ara Sınav S13b (h(n)=(2/3)^n(u(n)-3u(n-1)), z=2)',
    num: u3.evalZSeries((n) => (n < 0 ? 0 : Math.pow(2 / 3, n) * (1 - (n >= 1 ? 3 : 0))), 2, 0, 80),
    exact: (1 - 2 * 0.5) / (1 - (2 / 3) * 0.5)
  },
  {
    name: 'Ara Sınav S16 ((n+1)a^n u(n-1), a=1/2, z=2)',
    num: u3.evalZSeries((n) => (n >= 1 ? (n + 1) * Math.pow(0.5, n) : 0), 2, 1, 80),
    exact: (0.5 * 0.5 * (2 - 0.5 * 0.5)) / Math.pow(1 - 0.5 * 0.5, 2)
  },
  {
    name: 'Final 2015 S1 (-2^n u(-n-1), z=1)',
    num: u3.evalZSeries((n) => (n <= -1 ? -Math.pow(2, n) : 0), 1, -80, -1),
    exact: 1 / (1 - 2 * 1)
  },
  {
    name: 'L09 Örnek 5 (Halka YB 1/2<|z|<3, z=1)',
    num: u3.evalZSeries((n) => (n >= 0 ? Math.pow(0.5, n) : -2 * Math.pow(3, n)), 1, -60, 60),
    exact: 1 / (1 - 0.5) + 2 / (1 - 3)
  },
  {
    name: 'L08 Örnek 6 (EKDT sağ taraflı, z=2)',
    num: u3.evalZSeries(u3.PFD_PRESETS['l08-ex6'].evalFn(true), 2, 0, 80),
    exact: (4 - 1.75 * 0.5 + 0.25 * 0.25) / (1 - 0.75 * 0.5 + 0.125 * 0.25)
  }
];
for (const zc of zChecks) {
  assertNear(zc.num, zc.exact, 1e-8, `z-Dönüşümü doğrulama (${zc.name})`);
}

// L09 C(zI-A)^{-1}B + D ≡ H(z) matris doğrulaması
for (const [key, p] of Object.entries(u3.SHZ_PRESETS)) {
  const zTest = 5;
  const fromState = u3.evalStateHz(p, zTest);
  const fromDiff = (p.b0 + p.b1 / zTest) / (1 + p.a1 / zTest + p.a2 / (zTest * zTest));
  assertNear(fromState, fromDiff, 1e-12, `C(zI-A)⁻¹B+D ≡ H(z) (${key}, z=5)`);
}

const u3ErrCount = strictKatexErrors.length - u3ErrBefore;
assert(
  u3ErrCount === 0,
  u3ErrCount === 0
    ? 'Ünite 3 (Çalışma Notu, Kutup-Sıfır/YB, Ters z/EKDT, S10–S19 & Final 2015) katı KaTeX testinden geçti'
    : `Ünite 3 KaTeX hataları: ${strictKatexErrors.slice(u3ErrBefore).join(' | ')}`
);

// ============================================================================
// 11. Ünite 4 (L10) Fourier Serisi, İdeal Filtre & Katı KaTeX Doğrulaması
// ============================================================================
section('11. Ünite 4 (L10) Fourier Serisi & Katı KaTeX Doğrulaması');
const u4 = SL.FourierL10Lab;
const u4ErrBefore = strictKatexErrors.length;
const u4NotesHtml = u4.renderNotesHtml();
assert(
  u4NotesHtml.includes('key-formula') && u4NotesHtml.includes('notes-toc'),
  'Ünite 4 Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor'
);

const sampleFwState = { N: 9, duty: 4, Tparam: 3 };
for (const p of Object.values(u4.FW_PRESETS)) {
  SL.Math.texBlock(p.defTex(sampleFwState));
  SL.Math.texBlock(p.akTex(sampleFwState));
  SL.Math.tex(p.w0Tex(sampleFwState));
  p.noteHtml(sampleFwState);
}
for (const q of u4.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}

// Sayısal Fourier analiz integrali ≡ kapalı form a_k doğrulamaları
const fsChecks = [
  { key: 'final16-q1', label: 'Final 2016 S1 (Tek bipolar darbe, T0=6)', st: { N: 9, duty: 4, Tparam: 3 } },
  { key: 'final16-q2', label: 'Final 2016 S2 (Simetrik kare dalga, T0=1)', st: { N: 9, duty: 4, Tparam: 3 } },
  { key: 'l10-ex8', label: 'L10 Örnek 8 (Kare darbe katarı, T=4T1)', st: { N: 9, duty: 4, Tparam: 3 } }
];
for (const fc of fsChecks) {
  const p = u4.FW_PRESETS[fc.key];
  const T0 = p.T0(fc.st);
  const origFn = p.evalOrig(fc.st);
  const akFn = p.evalAk(fc.st);
  const numCoeffs = SL.Math.computeFourierSeriesCoeffs(origFn, T0, 5, 2048);
  let maxErr = 0;
  for (let k = -5; k <= 5; k++) {
    const ex = akFn(k);
    const nm = numCoeffs[k];
    maxErr = Math.max(maxErr, Math.hypot(ex.re - nm.re, ex.im - nm.im));
  }
  assert(maxErr < 2e-3, `Fourier analiz integrali ≡ a_k (${fc.label}): maxErr=${maxErr.toExponential(1)}`);
}

// İdeal filtre yeniden indeksleme doğrulamaları (Final 2016 S3a/b/c)
const baseFlt = { a0: 1, a1: 0.25, a2: 0.5, a3: 1 / 3 };
const fltA = u4.evaluateFilter({ ...baseFlt, ...u4.FLT_PRESETS.q3a });
assert(
  fltA.newW0Pi === 2 && fltA.reindexed.length === 2 && fltA.reindexed[0].m === 0 && fltA.reindexed[1].m === 1,
  'Final 2016 S3a (LPF |ω|≤3π): ω₀,y = 2π, b₀=1, b±1=1/4'
);
const fltB = u4.evaluateFilter({ ...baseFlt, ...u4.FLT_PRESETS.q3b });
assert(
  fltB.newW0Pi === 4 && fltB.reindexed.length === 1 && fltB.reindexed[0].m === 1 && Math.abs(fltB.reindexed[0].a - 0.5) < 1e-9,
  'Final 2016 S3b (BPF 3π≤|ω|≤5π): ω₀,y = 4π, b±1=1/2'
);
const fltC = u4.evaluateFilter({ ...baseFlt, ...u4.FLT_PRESETS.q3c });
assert(
  fltC.newW0Pi === 6 && fltC.reindexed.length === 1 && fltC.reindexed[0].m === 1 && Math.abs(fltC.reindexed[0].a - 1 / 3) < 1e-9,
  'Final 2016 S3c (HPF |ω|≥5π): ω₀,y = 6π, b±1=1/3'
);

const u4ErrCount = strictKatexErrors.length - u4ErrBefore;
assert(
  u4ErrCount === 0,
  u4ErrCount === 0
    ? 'Ünite 4 (Çalışma Notu, Dalga & Filtre Lab, L10 Ö1–9 & Final 2015–2016) katı KaTeX testinden geçti'
    : `Ünite 4 KaTeX hataları: ${strictKatexErrors.slice(u4ErrBefore).join(' | ')}`
);

// ============================================================================
// 12. Ünite 5 (L11) Fourier Serisi Özellikleri & Katı KaTeX Doğrulaması
// ============================================================================
section('12. Ünite 5 (L11) Fourier Serisi Özellikleri & Katı KaTeX');
const u5 = SL.FourierPropsLab;
const u5ErrBefore = strictKatexErrors.length;
const u5NotesHtml = u5.renderNotesHtml();
assert(
  u5NotesHtml.includes('key-formula') && u5NotesHtml.includes('notes-toc'),
  'Ünite 5 (L11) Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor'
);
for (const q of u5.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}
// L11 Örnek 3: e_0 = 7/10 ve zaman ötelemesi |e_k| genliğini değiştirmez
const ex3Unshifted = u5.computeTransformedAk(u5.TRANSFORM_PRESETS['ex3-step'], 0, 1, false);
const ex3Shifted = u5.computeTransformedAk(u5.TRANSFORM_PRESETS['ex3-step'], 2.5, 1, false);
assertNear(ex3Shifted.evalBk(0).re, 0.7, 1e-9, 'L11 Örnek 3: e_0 = 7/10');
assertNear(
  Math.hypot(ex3Shifted.evalBk(2).re, ex3Shifted.evalBk(2).im),
  Math.hypot(ex3Unshifted.evalBk(2).re, ex3Unshifted.evalBk(2).im),
  1e-12,
  'L11 Zamanda Öteleme |b_k| = |a_k| genlik değişmezliği'
);
// L11 Örnek 6: çarpma = katsayı konvolüsyonu
const ex6Conv = u5.convolveCoeffs(
  { '-1': { re: 0.5, im: 0 }, '1': { re: 0.5, im: 0 } },
  { '-1': { re: 0, im: 0.5 }, '1': { re: 0, im: -0.5 } },
  -2, 2
);
assertNear(ex6Conv[0].re, 0, 1e-12, 'L11 Örnek 6: c_0 = 0');
assertNear(ex6Conv[2].im, -0.25, 1e-12, 'L11 Örnek 6: c_2 = 1/(4j) = -j/4');
assertNear(ex6Conv[-2].im, 0.25, 1e-12, 'L11 Örnek 6: c_{-2} = -1/(4j) = +j/4');
// L11 Örnek 8b: üçgen dalga sayısal Fourier integral ≡ d_k = -2/(π² k²)
const triNum = SL.Math.computeFourierSeriesCoeffs((t) => {
  const u = ((t % 4) + 4) % 4;
  return u <= 2 ? u / 2 : 2 - u / 2;
}, 4, 5, 2048);
let triErr = 0;
for (let k = -5; k <= 5; k++) {
  const ex = u5.ex8bTriangleDk(k);
  triErr = Math.max(triErr, Math.hypot(ex.re - triNum[k].re, ex.im - triNum[k].im));
}
assert(triErr < 1e-4, `L11 Örnek 8b (Üçgen dalga türev yöntemi ≡ sayısal integral): maxErr=${triErr.toExponential(1)}`);

const u5ErrCount = strictKatexErrors.length - u5ErrBefore;
assert(
  u5ErrCount === 0,
  u5ErrCount === 0
    ? 'Ünite 5 (L11 Çalışma Notu, Örnek 1–8 & Final Kısayolları) katı KaTeX testinden geçti'
    : `Ünite 5 KaTeX hataları: ${strictKatexErrors.slice(u5ErrBefore).join(' | ')}`
);

// ============================================================================
// 13. Ünite 6 (L12) Sürekli-Zaman Fourier Dönüşümü & Katı KaTeX Doğrulaması
// ============================================================================
section('13. Ünite 6 (L12) Sürekli-Zaman Fourier Dönüşümü & Katı KaTeX');
const u6 = SL.FourierL12Lab;
const u6ErrBefore = strictKatexErrors.length;
const u6NotesHtml = u6.renderNotesHtml();
assert(
  u6NotesHtml.includes('key-formula') && u6NotesHtml.includes('notes-toc'),
  'Ünite 6 (L12) Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor'
);
for (const p of Object.values(u6.PAIR_PRESETS)) {
  SL.Math.texBlock(p.eqTex(p.def || 1));
  p.noteHtml(p.def || 1);
}
for (const q of u6.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}
// Sayısal CTFT integrali ≡ kapalı form L12 doğrulamaları
const c1 = u6.evalNumericalCTFT((t) => (t >= 0 ? Math.exp(-2 * t) : 0), 3, 0, 12, 4000);
assert(Math.hypot(c1.re - 2 / 13, c1.im - (-3 / 13)) < 1e-3, 'L12 Örnek 1 sayısal CTFT: e^{-2t}u(t) @ ω=3');
const c2 = u6.evalNumericalCTFT((t) => Math.exp(-2 * Math.abs(t)), 1.5, -10, 10, 4000);
assertNear(c2.re, 4 / (4 + 2.25), 1e-3, 'L12 Örnek 2 sayısal CTFT: e^{-2|t|} @ ω=1.5');
const c4 = u6.evalNumericalCTFT((t) => (Math.abs(t) <= 1.5 ? 1 : 0), 2, -1.5, 1.5, 2000);
assertNear(c4.re, (2 / 2) * Math.sin(3), 1e-3, 'L12 Örnek 4 sayısal CTFT: kare darbe T₁=1.5 @ ω=2');
const cF16Q4 = u6.evalNumericalCTFT((t) => (Math.abs(t) <= 1.5 ? Math.cos(Math.PI * t) : 0), 2, -1.5, 1.5, 2000);
const exactF16Q4 = Math.sin(1.5 * (2 + Math.PI)) / (2 + Math.PI) + Math.sin(1.5 * (2 - Math.PI)) / (2 - Math.PI);
assertNear(cF16Q4.re, exactF16Q4, 1e-3, 'Final 2016 S4 sayısal CTFT: pencerelenmiş kosinüs T₁=1.5 @ ω=2');
assertNear(u6.evalSsbStage(4, 8, 0), 0.25, 1e-12, 'Final 2016 S6 SSB demodülasyon: Y(0) = A/4');

const u6ErrCount = strictKatexErrors.length - u6ErrBefore;
assert(
  u6ErrCount === 0,
  u6ErrCount === 0
    ? 'Ünite 6 (L12 Çalışma Notu, Çiftler, SSB Lab, Ö1–Ö19 & Final) katı KaTeX testinden geçti'
    : `Ünite 6 KaTeX hataları: ${strictKatexErrors.slice(u6ErrBefore).join(' | ')}`
);

// ============================================================================
// 14. Ünite 7 (L13) Örnekleme, Nyquist, Örtüşme & Katı KaTeX Doğrulaması
// ============================================================================
section('14. Ünite 7 (L13) Örnekleme, Nyquist & Katı KaTeX');
const u7 = SL.SamplingLab;
const u7ErrBefore = strictKatexErrors.length;
const u7NotesHtml = u7.renderNotesHtml();
assert(
  u7NotesHtml.includes('key-formula') && u7NotesHtml.includes('notes-toc'),
  'Ünite 7 (L13) Çalışma Notu # içindekiler ve kırmızı yıldızlı formüller üretiyor'
);
for (const q of u7.PROBLEMS) {
  if (q.promptTex) SL.Math.texBlock(q.promptTex);
  for (const st of q.steps) {
    if (st.tex) SL.Math.texBlock(st.tex);
  }
}
// Final 2015 S6a/b/c & L13 Örnek 5c örtüşme motoru doğrulamaları
const r6a = u7.reconstructCosine(0.5, Math.PI / 4, 2);
assert(!r6a.aliased && Math.abs(r6a.yW - 0.5) < 1e-6 && Math.abs(r6a.yPhiRad - Math.PI / 4) < 1e-6, 'Final 2015 S6a: örtüşmesiz y(t)=cos(500πt+π/4)');
const r6b = u7.reconstructCosine(1.5, Math.PI / 2, 2);
assert(r6b.aliased && Math.abs(r6b.yW - 0.5) < 1e-6 && Math.abs(r6b.yPhiRad - (-Math.PI / 2)) < 1e-6, 'Final 2015 S6b: örtüşme + faz terslenmesi y(t)=cos(500πt−π/2)');
const r6c = u7.reconstructCosine(1.0, Math.PI / 2, 2);
assert(r6c.zeroCancelled && r6c.yAmp < 1e-6, 'Final 2015 S6c: tam Nyquist sınırında sıfır iptali y(t)=0');
const r5c = u7.reconstructCosine(5, 0, 6);
assert(r5c.aliased && Math.abs(r5c.yW - 1) < 1e-6, 'L13 Örnek 5c: ω₀=5π, ω_s=6π → ω_y=π örtüşmesi');

const u7ErrCount = strictKatexErrors.length - u7ErrBefore;
assert(
  u7ErrCount === 0,
  u7ErrCount === 0
    ? 'Ünite 7 (L13 Çalışma Notu, Nyquist & Örtüşme Lab, Ö1–Ö5 & Final) katı KaTeX testinden geçti'
    : `Ünite 7 KaTeX hataları: ${strictKatexErrors.slice(u7ErrBefore).join(' | ')}`
);

// ============================================================================
// 15. Kritik Geçmiş Hata & Arayüz Temizliği Regresyon Korumaları
// ============================================================================
section('15. Geçmiş Hata & Arayüz Temizliği Regresyon Korumaları');
assert(
  mathSrc.includes('canvas.dataset.cssHeight') && mathSrc.includes('canvas.style.height'),
  'HiDPI canvas setupCanvas() dataset.cssHeight koruması yerinde'
);
assert(
  /<input\s+type="checkbox"\s+id="phShowIm"\s*\/>/.test(indexHtml),
  'Fazör Lab Im{z₁} katmanı varsayılan olarak kapalı'
);
// Dekoratif emojiler yasak; oynat/duraklat/sıfırla gibi işlevsel simgeler (▶ ⏸ ↺ ⏭ ↗) serbest
const decorativeEmojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
const emojiHits = [];
for (const rel of [...htmlFiles, ...jsFiles.map((f) => `js/${f}`)]) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const found = txt.match(decorativeEmojiRe);
  if (found) emojiHits.push(`${rel}: ${[...new Set(found)].join(' ')}`);
}
assert(
  emojiHits.length === 0,
  emojiHits.length === 0
    ? 'Arayüz ve JS modüllerinde dekoratif emoji/yıldız simgesi yok'
    : `Kalan dekoratif emojiler: ${emojiHits.join(', ')}`
);
const badMountHits = [];
for (const f of jsFiles) {
  const txt = fs.readFileSync(path.join(jsDir, f), 'utf8');
  if (/mountExamQuestions\(\s*['"`]/.test(txt)) badMountHits.push(f);
}
assert(
  badMountHits.length === 0,
  badMountHits.length === 0
    ? 'Tüm mountExamQuestions çağrıları DOM öğesi (metin ID değil) geçiriyor'
    : `Hatalı mountExamQuestions çağrısı: ${badMountHits.join(', ')}`
);

// ============================================================================
// Özet
// ============================================================================
console.log(`\n----------------------------------------`);
console.log(`Toplam: ${passed} başarılı, ${failed} başarısız`);
console.log(`----------------------------------------`);
process.exit(failed > 0 ? 1 : 0);
