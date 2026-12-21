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
// 2. HTML Varlık & DOM ID Tutarlılığı
// ============================================================================
section('2. HTML Varlık & DOM ID Tutarlılığı');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// Yerel <script src="..."> ve <link href="..."> dosyaları mevcut mu?
const assetRegex = /<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g;
let assetMatch;
while ((assetMatch = assetRegex.exec(indexHtml)) !== null) {
  const ref = assetMatch[1];
  if (/^https?:\/\//i.test(ref)) continue;
  const target = path.join(ROOT, ref);
  assert(fs.existsSync(target), `Yerel varlık mevcut: ${ref}`);
}

// HTML ve JS içinde oluşturulan tüm ID'leri topla
const definedIds = new Set();
const idDefRegex = /\bid\s*=\s*["']([A-Za-z0-9_-]+)["']/g;
let m;
while ((m = idDefRegex.exec(indexHtml)) !== null) {
  definedIds.add(m[1]);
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

// Statik HTML data-tex ve data-tex-block özniteliklerini doğrula
const staticTexRegex = /\bdata-tex(-block)?="([^"]+)"/g;
let staticTexCount = 0;
let staticTexFail = 0;
while ((m = staticTexRegex.exec(indexHtml)) !== null) {
  staticTexCount++;
  const isBlock = Boolean(m[1]);
  const expr = m[2];
  try {
    origRenderToString(expr, { displayMode: isBlock, throwOnError: true, strict: 'ignore' });
  } catch (err) {
    staticTexFail++;
    fail(`Statik HTML KaTeX hatası (${expr}): ${err.message}`);
  }
}
assert(staticTexCount > 0 && staticTexFail === 0, `${staticTexCount} adet statik HTML KaTeX formülü doğrulandı`);

vm.runInContext(mathSrc, sandbox, { filename: 'js/math-engine.js' });
vm.runInContext(shellSrc, sandbox, { filename: 'js/shell.js' });
vm.runInContext(notesSrc, sandbox, { filename: 'js/notes-renderer.js' });
vm.runInContext(vizSrc, sandbox, { filename: 'js/viz3d.js' });
vm.runInContext(solverSrc, sandbox, { filename: 'js/custom-solver.js' });
const patchedExamplesSrc = examplesSrc.replace(
  'SL.ExamplesLab = { init, render };',
  'SL.ExamplesLab = { init, render, EXAMPLES, buildHelixComponents, makeAnalyticFromImpulses };'
);
vm.runInContext(patchedExamplesSrc, sandbox, { filename: 'js/examples-lab.js' });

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
    paramSets.push({ expr: 'cos(2*pi*t) + 1/2*sin(6*pi*t - 30°)' });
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
// Bileşen sarmallarının toplamı analitik sarmala eşit mi? (Örnek 4, 5, 6, 7)
for (const exId of [4, 5, 6, 7]) {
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
  assert(maxDiff < 1e-9, `Örnek ${exId}: ${comps.length} bileşen sarmalının toplamı z(t) ile birebir örtüşüyor`);
}
const exErrCount = strictKatexErrors.length - exErrBefore;
assert(
  exErrCount === 0,
  exErrCount === 0
    ? `Örnek 1–10 (${exampleRuns} parametre kombinasyonu) katı KaTeX testinden geçti`
    : `Örnek 1–10 KaTeX hataları: ${strictKatexErrors.slice(exErrBefore).join(' | ')}`
);

// ============================================================================
// 7. Ortak Shell & Çalışma Notu Motoru Doğrulaması
// ============================================================================
section('7. Ortak Shell & Çalışma Notu Motoru Doğrulaması');
assert(SL.Shell && SL.Shell.THEMES.length === 9, `9 tema tanımlı (gelen: ${SL.Shell?.THEMES?.length})`);
assert(
  SL.Shell.COURSE_SECTIONS.length === 3 && SL.Shell.COURSE_SECTIONS.flatMap((s) => s.items).length === 8,
  'İçindekiler kataloğu (Stüdyo + 7 Ders Ünitesi) eksiksiz'
);
const sampleFormulasHtml = SL.Notes.renderKeyFormulas([
  { tag: 'Z-DÖNÜŞÜMÜ', tex: 'X(z) = \\sum_{n=-\\infty}^{\\infty} x[n]\\,z^{-n}', sub: 'ROC: yakınsama bölgesi' }
]);
assert(
  sampleFormulasHtml.includes('key-formula') && sampleFormulasHtml.includes('katex'),
  'SL.Notes.renderKeyFormulas katı KaTeX ile kırmızı oklu denklem kartı üretiyor'
);

// ============================================================================
// 8. Kritik Geçmiş Hata & Arayüz Temizliği Regresyon Korumaları
// ============================================================================
section('8. Geçmiş Hata & Arayüz Temizliği Regresyon Korumaları');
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
for (const rel of ['index.html', ...jsFiles.map((f) => `js/${f}`)]) {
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

// ============================================================================
// Özet
// ============================================================================
console.log(`\n----------------------------------------`);
console.log(`Toplam: ${passed} başarılı, ${failed} başarısız`);
console.log(`----------------------------------------`);
process.exit(failed > 0 ? 1 : 0);
