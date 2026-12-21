/* ==========================================================================
   Ünite 2 (L04–L05): Fark ve Durum Denklemleri — SinyalLab.DiffStateLab
   Covers Dr. Seçkin Arı's BSM307 L04 & L05 slides + Midterm Questions S4–S9, S15
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { texInline, texBlock, fmtNum, fmtFrac, texFrac } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawArrow, drawGridAndAxes, plotStems } = SL.Draw;

  // ---------- Utility Helpers ----------
  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function formatPolyTerm(coef, sym, isFirst) {
    if (Math.abs(coef) < 1e-9) return '';
    const absC = Math.abs(coef);
    const sign = coef < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
    const mag = Math.abs(absC - 1) < 1e-9 && sym ? '' : texFrac(absC, 25, 2) + (sym ? '\\,' : '');
    return `${sign}${mag}${sym}`;
  }

  function buildDiffEqTex(order, a1, a2, b0, b1, b2 = 0) {
    let lhs = 'y[n]';
    lhs += formatPolyTerm(a1, 'y[n-1]', false);
    if (order === 2) lhs += formatPolyTerm(a2, 'y[n-2]', false);
    const rhsTerms = [];
    if (Math.abs(b0) > 1e-9) rhsTerms.push(formatPolyTerm(b0, 'x[n]', rhsTerms.length === 0));
    if (Math.abs(b1) > 1e-9) rhsTerms.push(formatPolyTerm(b1, 'x[n-1]', rhsTerms.length === 0));
    if (order === 2 && Math.abs(b2) > 1e-9) rhsTerms.push(formatPolyTerm(b2, 'x[n-2]', rhsTerms.length === 0));
    const rhs = rhsTerms.length ? rhsTerms.join('') : '0';
    return `${lhs} = ${rhs}`;
  }

  // ==========================================================================
  // CORE NUMERICAL ENGINES (exported for tests/verify.mjs)
  // ==========================================================================
  function simulateDiffEq({ order = 2, a1 = 0, a2 = 0, b0 = 1, b1 = 0, b2 = 0, ym1 = 0, ym2 = 0, xFn, nMax = 10 }) {
    const y = {};
    y[-1] = ym1;
    y[-2] = order === 2 ? ym2 : 0;
    const xVal = (k) => (k < 0 ? 0 : xFn(k));
    const out = [];
    for (let n = 0; n <= nMax; n++) {
      const val =
        -a1 * y[n - 1] -
        (order === 2 ? a2 * y[n - 2] : 0) +
        b0 * xVal(n) +
        b1 * xVal(n - 1) +
        (order === 2 ? b2 * xVal(n - 2) : 0);
      y[n] = val;
      out.push(val);
    }
    return out;
  }

  function buildStateMatrices2({ a1, a2, b0, b1, b2 = 0 }) {
    return {
      A: [[0, 1], [-a2, -a1]],
      B: [0, 1],
      C: [b2 - b0 * a2, b1 - b0 * a1],
      D: b0
    };
  }

  function simulateStateSpace2({ a1, a2, b0, b1, b2 = 0, xFn, nMax = 10 }) {
    const { A, B, C, D } = buildStateMatrices2({ a1, a2, b0, b1, b2 });
    let q1 = 0, q2 = 0;
    const q1Arr = [], q2Arr = [], yArr = [];
    for (let n = 0; n <= nMax; n++) {
      const xn = xFn(n);
      const yn = C[0] * q1 + C[1] * q2 + D * xn;
      q1Arr.push(q1);
      q2Arr.push(q2);
      yArr.push(yn);
      const nq1 = A[0][0] * q1 + A[0][1] * q2 + B[0] * xn;
      const nq2 = A[1][0] * q1 + A[1][1] * q2 + B[1] * xn;
      q1 = nq1;
      q2 = nq2;
    }
    return { q1: q1Arr, q2: q2Arr, y: yArr, matrices: { A, B, C, D } };
  }

  // ==========================================================================
  // TAB 1: STUDY NOTES (ÇALIŞMA NOTU — L04–L05)
  // ==========================================================================
  function renderNotesHtml() {
    const N = SL.Notes;
    let html = '<div class="notes-doc">';

    html += N.renderSectionToc([
      { id: 'u2-formuller', label: 'Temel Formüller (L04–L05)' },
      { id: 'u2-fark-yontem', label: 'Fark Denklemi Çözüm Yöntemi (L04)' },
      { id: 'u2-ozel-tablo', label: 'Özel Çözüm Tablosu ve Kök Çakışması' },
      { id: 'u2-durum', label: 'Durum Denklemleri — 2 Yöntem (L05)' },
      { id: 'u2-tablolar', label: 'Karşılaştırma Tabloları ve Gerekçeler' }
    ]);

    // Section 1: Key Formulas
    html += '<section id="u2-formuller" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Temel Formüller (L04 ve L05)</h3>';
    html += N.renderKeyFormulas([
      {
        tag: 'GENEL FARK DENKLEMİ (LCCDE) VE TAM ÇÖZÜM · L04',
        tex: '\\begin{aligned} a_0 y[n] + a_1 y[n-1] + \\cdots + a_N y[n-N] &= b_0 x[n] + b_1 x[n-1] + \\cdots + b_M x[n-M] \\\\[6pt] y_t[n] &= y_d[n] + y_z[n] \\end{aligned}',
        sub: texInline('y_d[n]') + ': doğal çözüm (' + texInline('x[n]=0') + ', başlangıç koşulları aktif) • ' + texInline('y_z[n]') + ': zorlanmış çözüm (başlangıç koşulları sıfır, giriş aktif).',
        rationale: 'Doğrusal fark denklemlerinde süperpozisyon ilkesi sayesinde sistem tepkisi iki bağımsız parçaya ayrılır: sistemin kendi başlangıç enerjisinden gelen doğal tepki (' + texInline('y_d') + ') ve dışarıdan uygulanan girişin ürettiği zorlanmış tepki (' + texInline('y_z') + '). Sınavlarda ' + texInline('y[-1] = y[-2] = 0') + ' verilmişse doğrudan ' + texInline('y_d[n] = 0') + ' yazılabilir.'
      },
      {
        tag: 'KARAKTERİSTİK DENKLEM VE DOĞAL ÇÖZÜM YAPISI · L04',
        tex: '\\begin{aligned} &a_0\\lambda^N + a_1\\lambda^{N-1} + \\cdots + a_N = 0 \\\\[6pt] y_d[n] &= \\begin{cases} C_1\\lambda_1^n + C_2\\lambda_2^n, & \\lambda_1 \\neq \\lambda_2 \\\\[4pt] C_1\\lambda_1^n + C_2\\,n\\,\\lambda_1^n, & \\lambda_1 = \\lambda_2 \\text{ (çift kök)} \\end{cases} \\end{aligned}',
        sub: 'Homojen denklemde ' + texInline('y[n] = \\lambda^n') + ' yazılıp ' + texInline('\\lambda^{n-N}') + ' parantezine alınarak karakteristik kökler bulunur.',
        rationale: 'Karakteristik köklerin büyüklüğü sistemin kararlılığını doğrudan belirler: tüm kökler birim çemberin içindeyse (' + texInline('|\\lambda_i| < 1') + ') doğal tepki sıfıra sönümlenir ve DZD sistem BIBO kararlıdır. Köklerden biri bile ' + texInline('|\\lambda_i| \\ge 1') + ' ise sistem kararsızdır (ör. L04 Örnek 2\'de ' + texInline('\\lambda_2 = 3') + ').'
      },
      {
        tag: 'DURUM VE ÇIKIŞ DENKLEMLERİ (1. YÖNTEM ŞABLONU) · L05',
        tex: '\\begin{aligned} q(n+1) &= A\\,q(n) + B\\,x(n) \\\\[4pt] y[n] &= C\\,q(n) + D\\,x(n) \\end{aligned}',
        sub: 'Normalize edilmiş (' + texInline('a_0 = 1') + ') ' + texInline('N') + '. derece fark denklemi için ' + texInline('N') + ' adet gecikme bloğu (' + texInline('z^{-1}') + ') ve ' + texInline('N') + ' adet durum değişkeni (' + texInline('q_1, \\dots, q_N') + ') gerekir.',
        rationale: 'Durum uzayı gösterimi tek bir yüksek dereceli fark denklemini birinci dereceden bir matris denklem sistemine çevirir. Bilgisayar simülasyonları, sayısal filtre donanımı (DSP) ve modern kontrol teorisi tamamen ' + texInline('(A, B, C, D)') + ' matrisleri üzerinden çalışır.'
      },
      {
        tag: '2. DERECE KANONİK MATRİSLER (a₀ = 1) · L05',
        tex: 'A = \\begin{bmatrix} 0 & 1 \\\\ -a_2 & -a_1 \\end{bmatrix}, \\quad B = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}, \\quad C = \\begin{bmatrix} b_2 - b_0 a_2 & b_1 - b_0 a_1 \\end{bmatrix}, \\quad D = \\begin{bmatrix} b_0 \\end{bmatrix}',
        sub: 'Katsayı eşleştirmesi: ' + texInline('c_1 = b_2 - b_0 a_2') + ' ve ' + texInline('c_2 = b_1 - b_0 a_1') + '. Eğer ' + texInline('a_0 \\neq 1') + ' ise önce tüm denklem ' + texInline('a_0') + '\'a bölünmelidir!',
        rationale: 'Sınavlarda en çok yapılan iki hata: (1) ' + texInline('a_1, a_2') + ' işaretlerini matrise ' + texInline('-a_2, -a_1') + ' sırasıyla ters koymamak; (2) ' + texInline('c_1, c_2') + ' hesaplarken ' + texInline('-b_0 a_k') + ' çıkarma terimini unutmak. 2. Yöntem (' + texInline('e[n]') + ' ara değişkeni) ile sağlamasını yapmak hatayı sıfıra indirir.'
      }
    ], { layout: 'stack' });
    html += '</section>';

    // Section 2: L04 Step-by-Step Solution Workflow
    html += '<section id="u2-fark-yontem" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Fark Denklemi Çözüm Akışı ve Gerçek Dünya Anlamı (L04)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'GERÇEK DÜNYA · L04',
        kind: 'realworld',
        title: 'Doğal Çözüm vs Zorlanmış Çözüm Gerçek Dünyada Nedir?',
        bodyHtml:
          'Bir gitar teline vurup bıraktığınızda telin kendi başlangıç konumundan titreşerek çıkardığı ses <strong>doğal çözümdür (' + texInline('y_d[n]') + ')</strong>; dışarıdan artık kuvvet uygulanmaz (' + texInline('x[n]=0') + '). Başlangıçta tamamen durgun olan bir ses filtresine (' + texInline('y[-1]=y[-2]=0') + ') müzik sinyali uyguladığınızda hoparlörden çıkan ses ise <strong>zorlanmış çözümdür (' + texInline('y_z[n]') + ')</strong>. Gerçekte ikisi aynı anda varsa toplam tepki ikisinin toplamıdır (' + texInline('y_t[n] = y_d[n] + y_z[n]') + ').',
        rationale: 'Zorlanmış çözüm ' + texInline('y_z[n]') + ' yalnızca özel çözüm ' + texInline('y_{\\text{ö}}[n]') + '\'den ibaret değildir! Başlangıçta durgun olan sistem, giriş aniden açıldığında (' + texInline('n=0') + ') kendi karakteristik modlarını da geçici olarak uyarır; bu yüzden ' + texInline('y_z[n] = C_3\\lambda_1^n + C_4\\lambda_2^n + y_{\\text{ö}}[n]') + ' biçiminde yazılır.'
      },
      {
        eyebrow: 'L04 · ADIM ADIM SINAV REÇETESİ',
        title: 'Birim Darbe Cevabı h[n] Nasıl Bulunur?',
        bodyHtml:
          '1) Denklemde ' + texInline('x[n] = \\delta[n]') + ', ' + texInline('y[n] = h[n]') + ' yazılır ve nedensellik gereği ' + texInline('h[-1] = h[-2] = \\dots = 0') + ' alınır.<br/>' +
          '2) ' + texInline('n = 0, 1, \\dots, N-1') + ' değerleri fark denkleminden doğrudan hesaplanır.<br/>' +
          '3) Karakteristik köklerle ' + texInline('h[n] = (C_1\\lambda_1^n + C_2\\lambda_2^n)u[n]') + ' (veya çift kökte ' + texInline('(C_1+C_2 n)\\lambda^n u[n]') + ') kurulup ' + texInline('h[0], h[1]') + ' değerleriyle eşleştirilir.',
        formulaTex: '\\text{Dikkat: } M = N \\text{ ise (ör. } b_2 \\neq 0 \\text{) } h[n] = A_0\\,\\delta[n] + (C_1\\lambda_1^n + C_2\\lambda_2^n)u[n]',
        rationale: 'Ara Sınav Soru 8\'de olduğu gibi sağ tarafta ' + texInline('x[n-N]') + ' terimi varsa (' + texInline('M = N') + '), ' + texInline('n = N') + ' anında dürtü tekrar etki eder ve ' + texInline('A_0 = b_N / a_N') + ' büyüklüğünde bir ' + texInline('\\delta[n]') + ' terimi ortaya çıkar. ' + texInline('M < N') + ' olan tüm slayt örneklerinde (L04 Örnek 12–14, Ara Sınav S7) ' + texInline('A_0 = 0') + ' olur.'
      }
    ]);
    html += '</section>';

    // Section 3: Particular Solution Table & Root Collision
    html += '<section id="u2-ozel-tablo" class="notes-section">';
    html += '<h3 class="notes-section-title">3. Özel Çözüm (y_ö[n]) Seçim Tablosu ve Kök Çakışması Kuralı</h3>';
    html += N.renderPropertyTable(
      'Slayt L04 (S. 57–63) — Giriş İşaretine Göre Özel Çözüm Yapısı',
      ['Giriş İşareti ' + texInline('x[n]'), 'Standart Özel Çözüm ' + texInline('y_{\\text{ö}}[n]'), 'Kök Çakışması Durumu'],
      [
        [
          texInline('A\\,u[n] = A\\cdot 1^n u[n]'),
          texInline('K\\,u[n]'),
          texInline('\\lambda = 1') + ' tek kökse ' + texInline('K n\\,u[n]') + ', çift kökse ' + texInline('K n^2 u[n]')
        ],
        [
          texInline('A\\,B^n u[n]'),
          texInline('K\\,B^n u[n]'),
          texInline('B = \\lambda_i') + ' tek kökse ' + texInline('K n\\,B^n u[n]') + ', çift kökse ' + texInline('K n^2 B^n u[n]')
        ],
        [
          texInline('A\\cos(\\omega_0 n)') + ' / ' + texInline('A\\sin(\\omega_0 n)'),
          texInline('K_1\\cos(\\omega_0 n) + K_2\\sin(\\omega_0 n)'),
          texInline('e^{\\pm j\\omega_0}') + ' kökse ' + texInline('n') + ' ile çarpılır'
        ]
      ],
      [
        {
          label: 'Kök Çakışması Neden n İle Çarpmayı Gerektirir?',
          html: 'Eğer girişin tabanı ' + texInline('B') + ' karakteristik kök ' + texInline('\\lambda_i') + ' ile aynıysa, ' + texInline('K B^n') + ' ifadesini fark denklemine koyduğunuzda sol taraf özdeş olarak ' + texInline('0') + ' çıkar ve ' + texInline('0 = \\text{sağ taraf}') + ' çelişkisi oluşur. Yapıyı ' + texInline('n') + ' ile çarpmak (çift kökte ' + texInline('n^2') + ' ile) sol tarafı sıfırdan kurtarır; fiziksel olarak bu olay <strong>rezonans</strong>tır (L04 Örnek 7 ve Ara Sınav S4–S5).'
        }
      ]
    );
    html += '</section>';

    // Section 4: L05 Two Methods for State Equations
    html += '<section id="u2-durum" class="notes-section">';
    html += '<h3 class="notes-section-title">4. Durum Denklemleri ve Kanonik Blok Diyagram — 2 Yöntem (L05)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'L05 · 2. YÖNTEM (ARA DEĞİŞKEN e[n] İLE TÜRETİM)',
        title: 'Ezbersiz Durum Denklemi ve Direct Form II Diyagramı Çıkarma',
        bodyHtml:
          '<strong>Adım 1:</strong> Fark denkleminin sol tarafında ' + texInline('y[n] \\to e[n]') + ', sağ tarafında yalnız ' + texInline('x[n]') + ' bırakılır: ' + texInline('e[n] = x[n] - a_1 e[n-1] - a_2 e[n-2]') + '.<br/>' +
          '<strong>Adım 2:</strong> ' + texInline('N') + ' adet gecikme (' + texInline('z^{-1}') + ') çıkışına sağdan sola durum adları verilir: ' + texInline('q_1(n) = e[n-2]') + ', ' + texInline('q_2(n) = e[n-1]') + '.<br/>' +
          '<strong>Adım 3:</strong> İndisleri 1 ileri alarak durum denklemleri yazılır: ' + texInline('q_1(n+1) = q_2(n)') + ' ve ' + texInline('q_2(n+1) = e[n] = -a_2 q_1(n) - a_1 q_2(n) + x(n)') + '.<br/>' +
          '<strong>Adım 4:</strong> Orijinal sağ tarafta ' + texInline('x \\to e') + ' yazılıp ' + texInline('y[n] = b_0 e[n] + b_1 e[n-1] + b_2 e[n-2]') + ' içine ' + texInline('e[n]') + ' konarak çıkış denklemi elde edilir.',
        formulaTex: 'y[n] = (b_2 - b_0 a_2)\\,q_1(n) + (b_1 - b_0 a_1)\\,q_2(n) + b_0\\,x(n)',
        rationale: 'Doğrudan Form I diyagramı hem giriş hem çıkış için ayrı gecikme zincirleri (' + texInline('N + M') + ' adet ' + texInline('z^{-1}') + ') harcarken, ara değişken ' + texInline('e[n]') + ' kullanan Doğrudan Form II (kanonik) yapı <strong>minimum sayıda</strong> (' + texInline('N') + ' adet) gecikme elemanı kullanır ve her gecikme çıkışı doğrudan bir durum değişkenidir.'
      }
    ]);
    html += '</section>';

    // Section 5: Summary Comparison Table
    html += '<section id="u2-tablolar" class="notes-section">';
    html += '<h3 class="notes-section-title">5. L04 &amp; L05 Slayt Örnekleri Özet Tablosu</h3>';
    html += N.renderPropertyTable(
      'Dr. Seçkin Arı L04–L05 Ana Sistemleri Özet Karşılaştırması',
      ['Fark Denklemi', 'Karakteristik Kökler', 'Birim Darbe Cevabı ' + texInline('h[n]'), 'Durum Matrisi ' + texInline('A'), 'Çıkış Matrisi ' + texInline('C, D')],
      [
        [
          texInline('y[n] + a\\,y[n-1] = x[n]'),
          texInline('\\lambda = -a'),
          texInline('(-a)^n u[n]'),
          texInline('[-a]'),
          texInline('C=[-a],\\; D=[1]')
        ],
        [
          texInline('y[n] - 2y[n-1] - 3y[n-2] = x[n]'),
          texInline('\\lambda_1 = -1,\\; \\lambda_2 = 3'),
          texInline('\\left(\\frac{1}{4}(-1)^n + \\frac{3}{4}3^n\\right)u[n]'),
          texInline('\\begin{bmatrix}0 & 1\\\\ 3 & 2\\end{bmatrix}'),
          texInline('C=\\begin{bmatrix}3 & 2\\end{bmatrix},\\; D=[1]')
        ],
        [
          texInline('y[n] - 3y[n-1] - 4y[n-2] = x[n] + 2x[n-1]'),
          texInline('\\lambda_1 = -1,\\; \\lambda_2 = 4'),
          texInline('\\left(-\\frac{1}{5}(-1)^n + \\frac{6}{5}4^n\\right)u[n]'),
          texInline('\\begin{bmatrix}0 & 1\\\\ 4 & 3\\end{bmatrix}'),
          texInline('C=\\begin{bmatrix}4 & 5\\end{bmatrix},\\; D=[1]')
        ],
        [
          texInline('y[n] - y[n-2] = x[n-1]') + ' (Sınav S9)',
          texInline('\\lambda_1 = 1,\\; \\lambda_2 = -1'),
          texInline('\\frac{1-(-1)^n}{2}u[n]'),
          texInline('\\begin{bmatrix}0 & 1\\\\ 1 & 0\\end{bmatrix}'),
          texInline('C=\\begin{bmatrix}0 & 1\\end{bmatrix},\\; D=[0]')
        ]
      ],
      [
        {
          label: 'A Matrisinin Özdeğerleri = Karakteristik Kökler',
          html: 'Dikkat ederseniz durum matrisi ' + texInline('A') + '\'nın özdeğer denklemi ' + texInline('\\det(\\lambda I - A) = \\lambda^2 + a_1\\lambda + a_2 = 0') + ', fark denkleminin karakteristik denklemiyle <strong>birebir aynıdır</strong>! Yani sistemin kararlılığı hem fark denkleminden hem de ' + texInline('A') + ' matrisinin özdeğerlerinden okunabilir.'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: DIFFERENCE EQUATION INTERACTIVE SOLVER & PLOTTER (L04)
  // ==========================================================================
  const DE_INPUTS = {
    'step-10': { label: '10\\,u[n]', A: 10, B: 1, fn: (n) => (n >= 0 ? 10 : 0) },
    'step-1': { label: 'u[n]', A: 1, B: 1, fn: (n) => (n >= 0 ? 1 : 0) },
    'exp-2': { label: '2^n u[n]', A: 1, B: 2, fn: (n) => (n >= 0 ? Math.pow(2, n) : 0) },
    'exp-4': { label: '4^n u[n]', A: 1, B: 4, fn: (n) => (n >= 0 ? Math.pow(4, n) : 0) },
    'exp-half': { label: '\\left(\\frac{1}{2}\\right)^n u[n]', A: 1, B: 0.5, fn: (n) => (n >= 0 ? Math.pow(0.5, n) : 0) },
    impulse: { label: '\\delta[n]', A: 1, B: null, fn: (n) => (n === 0 ? 1 : 0) },
    zero: { label: '0', A: 0, B: null, fn: () => 0 }
  };

  const DE_PRESETS = {
    'l04-ex9': { title: 'L04 Örnek 2 / 5 / 9 / 13', order: 2, a1: -2, a2: -3, b0: 1, b1: 0, ym1: 2, ym2: 2, input: 'step-10' },
    'l04-ex10': { title: 'L04 Örnek 3 / 6 / 10 / 14', order: 2, a1: -3, a2: -4, b0: 1, b1: 2, ym1: 5, ym2: 0, input: 'exp-2' },
    'l04-ex11': { title: 'L04 Örnek 7 / 11 (Kök Çakışması: B = λ₂ = 4)', order: 2, a1: -3, a2: -4, b0: 1, b1: 2, ym1: 5, ym2: 0, input: 'exp-4' },
    'l04-ex8': { title: 'L04 Örnek 1 / 4 / 8 / 12 (1. Derece)', order: 1, a1: 0.5, a2: 0, b0: 1, b1: 0, ym1: 2, ym2: 0, input: 'step-1' },
    'exam-s4': { title: 'Ara Sınav S4 (Çift Kök λ = 1 + Giriş Çakışması)', order: 2, a1: -2, a2: 1, b0: 1, b1: 0, ym1: 1, ym2: 0, input: 'step-1' },
    'exam-s6': { title: 'Ara Sınav S6 (Çift Kök λ = 2)', order: 2, a1: -4, a2: 4, b0: 1, b1: 0, ym1: 0, ym2: 0, input: 'step-1' },
    'exam-s7': { title: 'Ara Sınav S7 (Birim Darbe Cevabı h[n])', order: 2, a1: -2, a2: 1, b0: 1, b1: 1, ym1: 0, ym2: 0, input: 'impulse' },
    'stable-ex': { title: 'Kararlı Sönümlü Sistem (λ₁ = 1/2, λ₂ = 1/3)', order: 2, a1: -0.75, a2: 0.125, b0: 1, b1: 0, ym1: 2, ym2: 1, input: 'step-1' }
  };

  const deState = {
    title: 'L04 Örnek 2 / 5 / 9 / 13',
    order: 2,
    a1: -2,
    a2: -3,
    b0: 1,
    b1: 0,
    ym1: 2,
    ym2: 2,
    input: 'step-10',
    showYd: true,
    showYz: true,
    showYt: true
  };

  function formatHomogTerm(c, r, multN = 0, isFirst = true) {
    if (Math.abs(c) < 1e-7) return '';
    const sign = c < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
    const ac = Math.abs(c);
    const nPart = multN === 0 ? '' : (multN === 1 ? 'n' : `n^${multN}`);
    const rTex = Math.abs(r - 1) < 1e-7 ? '' : (r < 0 || !Number.isInteger(r) ? `\\left(${texFrac(r, 25, 2)}\\right)^n` : `${texFrac(r, 25, 2)}^n`);
    const body = [nPart, rTex].filter(Boolean).join('\\,');
    if (!body) return `${sign}${texFrac(ac, 30, 3)}`;
    const cStr = Math.abs(ac - 1) < 1e-7 ? '' : `${texFrac(ac, 30, 3)}\\,`;
    return `${sign}${cStr}${body}`;
  }

  function solveSymbolicLCCDE(st) {
    const inp = DE_INPUTS[st.input];
    const nMax = 7;
    const ydArr = simulateDiffEq({ order: st.order, a1: st.a1, a2: st.a2, b0: 0, b1: 0, ym1: st.ym1, ym2: st.ym2, xFn: () => 0, nMax });
    const yzArr = simulateDiffEq({ order: st.order, a1: st.a1, a2: st.a2, b0: st.b0, b1: st.b1, ym1: 0, ym2: 0, xFn: inp.fn, nMax });
    const ytArr = ydArr.map((v, i) => v + yzArr[i]);
    const hArr = simulateDiffEq({ order: st.order, a1: st.a1, a2: st.a2, b0: st.b0, b1: st.b1, ym1: 0, ym2: 0, xFn: (n) => (n === 0 ? 1 : 0), nMax });

    const steps = [];
    let stable = false;
    let charInfo = {};

    if (st.order === 1) {
      const r1 = -st.a1;
      stable = Math.abs(r1) < 1 - 1e-9;
      charInfo = { kind: 'order1', r1 };
      steps.push({
        head: '1. Karakteristik Denklem ve Kök',
        tex: `\\lambda ${formatPolyTerm(st.a1, '', false)} = 0 \\implies \\lambda_1 = ${texFrac(r1, 25, 2)}`
      });
      const c1d = ydArr[0];
      const ydTex = Math.abs(c1d) < 1e-7 ? '0' : `${formatHomogTerm(c1d, r1, 0, true)}\\,u[n]`;
      steps.push({
        head: '2. Doğal Çözüm y_d[n] (x[n] = 0)',
        note: texInline(`y_d[0] = ${texFrac(ydArr[0], 25, 3)}`),
        tex: `y_d[n] = ${ydTex}`
      });

      // Particular & Forced for order 1
      let ypTex = '0';
      let yzTex = '0';
      if (st.input === 'zero') {
        ypTex = '0'; yzTex = '0';
      } else if (st.input === 'impulse') {
        yzTex = `${formatHomogTerm(hArr[0], r1, 0, true)}\\,u[n]`;
        ypTex = '0 \\;(\\text{darbe girişi})';
      } else {
        const B = inp.B;
        const collide = Math.abs(B - r1) < 1e-6;
        if (!collide) {
          const K = (st.b0 * inp.A) / (1 + st.a1 / B);
          const c1z = yzArr[0] - K;
          ypTex = `${formatHomogTerm(K, B, 0, true)}\\,u[n]`;
          const parts = [formatHomogTerm(c1z, r1, 0, true), formatHomogTerm(K, B, 0, Math.abs(c1z) < 1e-7)].filter(Boolean).join('');
          yzTex = `\\left(${parts || '0'}\\right)u[n]`;
        } else {
          // y_p = K n B^n => K(n B^n + a1 (n-1) B^{n-1}) = K B^{n-1}(B + a1)n - K a1 B^{n-1} = -K a1 B^{n-1} = b0 A B^n
          const K = (st.b0 * inp.A * B) / (-st.a1);
          const c1z = yzArr[0];
          ypTex = `${formatHomogTerm(K, B, 1, true)}\\,u[n] \\;(\\text{kök çakışması!})`;
          const parts = [formatHomogTerm(c1z, r1, 0, true), formatHomogTerm(K, B, 1, Math.abs(c1z) < 1e-7)].filter(Boolean).join('');
          yzTex = `\\left(${parts || '0'}\\right)u[n]`;
        }
      }
      steps.push({ head: '3. Özel Çözüm y_ö[n]', tex: `y_{\\text{ö}}[n] = ${ypTex}` });
      steps.push({ head: '4. Zorlanmış Çözüm y_z[n] (y[-1]=0)', note: texInline(`y_z[0] = ${texFrac(yzArr[0], 25, 3)}`), tex: `y_z[n] = ${yzTex}` });

      const hTex = Math.abs(hArr[0]) < 1e-7 ? '0' : `${formatHomogTerm(hArr[0], r1, 0, true)}\\,u[n]`;
      return { ydArr, yzArr, ytArr, hArr, stable, steps, hTex, charInfo };
    }

    // Order 2: lambda^2 + a1 lambda + a2 = 0
    const disc = st.a1 * st.a1 - 4 * st.a2;
    let hTex = '';
    if (disc > 1e-7) {
      const sq = Math.sqrt(disc);
      const r1 = (-st.a1 - sq) / 2;
      const r2 = (-st.a1 + sq) / 2;
      stable = Math.abs(r1) < 1 - 1e-9 && Math.abs(r2) < 1 - 1e-9;
      charInfo = { kind: 'distinct', r1, r2 };
      steps.push({
        head: '1. Karakteristik Denklem (İki Farklı Reel Kök)',
        tex: `\\lambda^2 ${formatPolyTerm(st.a1, '\\lambda', false)} ${formatPolyTerm(st.a2, '', false)} = 0 \\implies \\lambda_1 = ${texFrac(r1, 25, 3)}, \\quad \\lambda_2 = ${texFrac(r2, 25, 3)}`
      });
      const solve2 = (y0, y1) => {
        const c2 = (y1 - r1 * y0) / (r2 - r1);
        const c1 = y0 - c2;
        return [c1, c2];
      };
      const [c1d, c2d] = solve2(ydArr[0], ydArr[1]);
      const ydBody = [formatHomogTerm(c1d, r1, 0, true), formatHomogTerm(c2d, r2, 0, Math.abs(c1d) < 1e-7)].filter(Boolean).join('') || '0';
      steps.push({
        head: '2. Doğal Çözüm y_d[n] (x[n] = 0)',
        note: `Homojen denklemden ${texInline(`y_d[0] = ${texFrac(ydArr[0], 25, 3)},\\; y_d[1] = ${texFrac(ydArr[1], 25, 3)}`)} bulunur.`,
        tex: `y_d[n] = \\left(${ydBody}\\right)u[n]`
      });

      // Particular & forced for distinct roots
      let ypTex = '0', yzTex = '0';
      if (st.input === 'zero') {
        ypTex = '0'; yzTex = '0';
      } else if (st.input === 'impulse') {
        const [c1h, c2h] = solve2(hArr[0], hArr[1]);
        const hBody = [formatHomogTerm(c1h, r1, 0, true), formatHomogTerm(c2h, r2, 0, Math.abs(c1h) < 1e-7)].filter(Boolean).join('') || '0';
        ypTex = '0 \\;(\\text{darbe girişi})';
        yzTex = `\\left(${hBody}\\right)u[n]`;
      } else {
        const B = inp.B;
        const rhsFactor = st.b0 * inp.A * B * B + st.b1 * inp.A * B;
        const denom = B * B + st.a1 * B + st.a2;
        if (Math.abs(denom) > 1e-6) {
          const K = rhsFactor / denom;
          const [c1z, c2z] = solve2(yzArr[0] - K, yzArr[1] - K * B);
          ypTex = `${formatHomogTerm(K, B, 0, true)}\\,u[n]`;
          const parts = [];
          const t1 = formatHomogTerm(c1z, r1, 0, true);
          if (t1) parts.push(t1);
          const t2 = formatHomogTerm(c2z, r2, 0, parts.length === 0);
          if (t2) parts.push(t2);
          const t3 = formatHomogTerm(K, B, 0, parts.length === 0);
          if (t3) parts.push(t3);
          yzTex = `\\left(${parts.join('') || '0'}\\right)u[n]`;
        } else {
          // Single-root collision: y_p = K n B^n
          // B^2 n + a1 B (n-1) + a2 (n-2) = (-a1 B - 2 a2) = B(2B + a1)
          const colDenom = -st.a1 * B - 2 * st.a2;
          const K = rhsFactor / colDenom;
          const [c1z, c2z] = solve2(yzArr[0], yzArr[1] - K * B);
          ypTex = `${formatHomogTerm(K, B, 1, true)}\\,u[n] \\quad (\\text{kök çakışması: } B = ${texFrac(B, 20, 2)})`;
          const parts = [];
          const t1 = formatHomogTerm(c1z, r1, 0, true);
          if (t1) parts.push(t1);
          const t2 = formatHomogTerm(c2z, r2, 0, parts.length === 0);
          if (t2) parts.push(t2);
          const t3 = formatHomogTerm(K, B, 1, parts.length === 0);
          if (t3) parts.push(t3);
          yzTex = `\\left(${parts.join('') || '0'}\\right)u[n]`;
        }
      }
      steps.push({ head: '3. Özel Çözüm y_ö[n]', tex: `y_{\\text{ö}}[n] = ${ypTex}` });
      steps.push({
        head: '4. Zorlanmış Çözüm y_z[n] (y[-1]=y[-2]=0)',
        note: `Sıfır başlangıçla ${texInline(`y_z[0] = ${texFrac(yzArr[0], 25, 3)},\\; y_z[1] = ${texFrac(yzArr[1], 25, 3)}`)}.`,
        tex: `y_z[n] = ${yzTex}`
      });

      const [c1h, c2h] = solve2(hArr[0], hArr[1]);
      const hBody = [formatHomogTerm(c1h, r1, 0, true), formatHomogTerm(c2h, r2, 0, Math.abs(c1h) < 1e-7)].filter(Boolean).join('') || '0';
      hTex = `h[n] = \\left(${hBody}\\right)u[n]`;
    } else if (Math.abs(disc) <= 1e-7) {
      // Repeated root r1 = r2 = -a1/2
      const r = -st.a1 / 2;
      stable = Math.abs(r) < 1 - 1e-9;
      charInfo = { kind: 'repeated', r };
      steps.push({
        head: '1. Karakteristik Denklem (Çift Katlı Kök)',
        tex: `\\left(\\lambda ${formatPolyTerm(-r, '', false)}\\right)^2 = 0 \\implies \\lambda_1 = \\lambda_2 = ${texFrac(r, 25, 3)}`
      });
      const solveRep = (y0, y1) => {
        const c1 = y0;
        const c2 = Math.abs(r) > 1e-7 ? y1 / r - y0 : 0;
        return [c1, c2];
      };
      const [c1d, c2d] = solveRep(ydArr[0], ydArr[1]);
      const ydBody = [formatHomogTerm(c1d, r, 0, true), formatHomogTerm(c2d, r, 1, Math.abs(c1d) < 1e-7)].filter(Boolean).join('') || '0';
      steps.push({
        head: '2. Doğal Çözüm y_d[n] (Çift Kök Yapısı)',
        note: texInline(`y_d[0] = ${texFrac(ydArr[0], 25, 3)},\\; y_d[1] = ${texFrac(ydArr[1], 25, 3)}`),
        tex: `y_d[n] = \\left(${ydBody}\\right)u[n]`
      });

      let ypTex = '0', yzTex = '0';
      if (st.input === 'zero') {
        ypTex = '0'; yzTex = '0';
      } else if (st.input === 'impulse') {
        const [c1h, c2h] = solveRep(hArr[0], hArr[1]);
        const hBody = [formatHomogTerm(c1h, r, 0, true), formatHomogTerm(c2h, r, 1, Math.abs(c1h) < 1e-7)].filter(Boolean).join('') || '0';
        ypTex = '0 \\;(\\text{darbe girişi})';
        yzTex = `\\left(${hBody}\\right)u[n]`;
      } else {
        const B = inp.B;
        const rhsFactor = st.b0 * inp.A * B * B + st.b1 * inp.A * B;
        const denom = (B - r) * (B - r);
        if (Math.abs(denom) > 1e-6) {
          const K = rhsFactor / denom;
          const [c1z, c2z] = solveRep(yzArr[0] - K, yzArr[1] - K * B);
          ypTex = `${formatHomogTerm(K, B, 0, true)}\\,u[n]`;
          const parts = [];
          const t1 = formatHomogTerm(c1z, r, 0, true);
          if (t1) parts.push(t1);
          const t2 = formatHomogTerm(c2z, r, 1, parts.length === 0);
          if (t2) parts.push(t2);
          const t3 = formatHomogTerm(K, B, 0, parts.length === 0);
          if (t3) parts.push(t3);
          yzTex = `\\left(${parts.join('') || '0'}\\right)u[n]`;
        } else {
          // Double-root collision: y_p = K n^2 B^n => 2 K B^2 = rhsFactor
          const K = rhsFactor / (2 * B * B);
          const [c1z, c2z] = solveRep(yzArr[0], yzArr[1] - K * B);
          ypTex = `${formatHomogTerm(K, B, 2, true)}\\,u[n] \\quad (\\text{çift kök çakışması!})`;
          const parts = [];
          const t1 = formatHomogTerm(c1z, r, 0, true);
          if (t1) parts.push(t1);
          const t2 = formatHomogTerm(c2z, r, 1, parts.length === 0);
          if (t2) parts.push(t2);
          const t3 = formatHomogTerm(K, B, 2, parts.length === 0);
          if (t3) parts.push(t3);
          yzTex = `\\left(${parts.join('') || '0'}\\right)u[n]`;
        }
      }
      steps.push({ head: '3. Özel Çözüm y_ö[n]', tex: `y_{\\text{ö}}[n] = ${ypTex}` });
      steps.push({
        head: '4. Zorlanmış Çözüm y_z[n] (y[-1]=y[-2]=0)',
        note: texInline(`y_z[0] = ${texFrac(yzArr[0], 25, 3)},\\; y_z[1] = ${texFrac(yzArr[1], 25, 3)}`),
        tex: `y_z[n] = ${yzTex}`
      });

      const [c1h, c2h] = solveRep(hArr[0], hArr[1]);
      const hBody = [formatHomogTerm(c1h, r, 0, true), formatHomogTerm(c2h, r, 1, Math.abs(c1h) < 1e-7)].filter(Boolean).join('') || '0';
      hTex = `h[n] = \\left(${hBody}\\right)u[n]`;
    } else {
      // Complex conjugate roots
      const re = -st.a1 / 2;
      const im = Math.sqrt(-disc) / 2;
      const mag = Math.hypot(re, im);
      stable = mag < 1 - 1e-9;
      charInfo = { kind: 'complex', re, im, mag };
      steps.push({
        head: '1. Karakteristik Denklem (Karmaşık Eşlenik Kökler)',
        tex: `\\lambda_{1,2} = ${texFrac(re, 20, 2)} \\pm j\\,${fmtNum(im, 3)}, \\qquad |\\lambda| = ${fmtNum(mag, 3)}`
      });
      steps.push({
        head: '2. Sayısal Çözüm Örnekleri (n = 0..4)',
        tex: `y_t[0..4] = \\{${ytArr.slice(0, 5).map((v) => fmtNum(v, 2)).join(',\\; ')}\\}`
      });
      hTex = `h[0..4] = \\{${hArr.slice(0, 5).map((v) => fmtNum(v, 2)).join(',\\; ')}\\}`;
    }

    steps.push({
      head: '5. Tam Çözüm Değerleri (y_t[n] = y_d[n] + y_z[n])',
      tex: `y_t[0..5] = \\{${ytArr.slice(0, 6).map((v) => texFrac(v, 25, 2)).join(',\\; ')}\\}`
    });

    return { ydArr, yzArr, ytArr, hArr, stable, steps, hTex, charInfo };
  }

  function renderDiffLab() {
    const is2 = deState.order === 2;
    ['deA2Row', 'deB1Row', 'deYm2Row'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = is2 ? 'grid' : 'none';
    });

    setText('dePresetTitle', deState.title);
    setText('deA1Val', fmtFrac(deState.a1, 16, 2));
    setText('deA2Val', fmtFrac(deState.a2, 16, 2));
    setText('deB0Val', fmtFrac(deState.b0, 16, 2));
    setText('deB1Val', fmtFrac(deState.b1, 16, 2));
    setText('deYm1Val', fmtNum(deState.ym1, 0));
    setText('deYm2Val', fmtNum(deState.ym2, 0));

    const inp = DE_INPUTS[deState.input];
    const eqTex = buildDiffEqTex(deState.order, deState.a1, deState.a2, deState.b0, deState.b1);
    const icTex = is2
      ? `y[-1] = ${deState.ym1}, \\; y[-2] = ${deState.ym2}, \\quad x[n] = ${inp.label}`
      : `y[-1] = ${deState.ym1}, \\quad x[n] = ${inp.label}`;
    setHtml('deEqBox', `<strong>Aktif Fark Denklemi:</strong>` + texBlock(eqTex) + `<div class="step-note">${texInline(icTex)}</div>`);

    const sol = solveSymbolicLCCDE(deState);
    const stabBadge = document.getElementById('deStabBadge');
    if (stabBadge) {
      stabBadge.className = 'prop-badge ' + (sol.stable ? 'yes' : 'no');
      stabBadge.textContent = sol.stable ? 'Kararlı (|λ| < 1)' : 'Kararsız (|λ| ≥ 1)';
    }

    setHtml('deStepsBox',
      `<h4>Adım Adım Çözüm</h4><ol class="solution-steps">` +
      sol.steps.map((s) => `<li><span class="step-head">${s.head}</span>${s.note ? `<p class="step-note">${s.note}</p>` : ''}${s.tex ? texBlock(s.tex) : ''}</li>`).join('') +
      `</ol>`
    );

    setHtml('deHBadge', sol.stable ? texInline('|\\lambda_i| < 1 \\implies h[n] \\to 0') : texInline('|\\lambda_i| \\ge 1'));
    setHtml('deHBox', `<strong>Birim Darbe Cevabı:</strong>` + texBlock(sol.hTex));

    // Plot 1: y_d, y_z, y_t
    drawMultiStemChart('deTotalCanvas', sol.ydArr.length, [
      ...(deState.showYd ? [{ arr: sol.ydArr, colorKey: 'blue', offset: -5, hollow: false }] : []),
      ...(deState.showYz ? [{ arr: sol.yzArr, colorKey: 'amber', offset: 0, hollow: true }] : []),
      ...(deState.showYt ? [{ arr: sol.ytArr, colorKey: 'purple', offset: 5, hollow: false }] : [])
    ], 'y[n]');

    // Plot 2: h[n]
    drawMultiStemChart('deImpulseCanvas', sol.hArr.length, [
      { arr: sol.hArr, colorKey: 'green', offset: 0, hollow: false }
    ], 'h[n]');
  }

  function drawMultiStemChart(canvasId, count, seriesList, yLabel) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    let yMin = 0, yMax = 1;
    for (const s of seriesList) {
      for (const v of s.arr) {
        if (Number.isFinite(v)) {
          yMin = Math.min(yMin, v);
          yMax = Math.max(yMax, v);
        }
      }
    }
    const span = Math.max(1, yMax - yMin);
    yMin -= span * 0.14;
    yMax += span * 0.18;

    const pad = { l: 58, r: 18, t: 24, b: 30 };
    const xTicks = [];
    for (let n = 0; n < count; n++) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -0.6, count - 0.4, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel
    });

    for (const s of seriesList) {
      const items = s.arr.map((v, n) => ({ x: n, y: v, color: c[s.colorKey] || c.blue }));
      plotStems(ctx, mapX, mapY, items, { xOffsetPx: s.offset, radius: 4, hollow: s.hollow });
    }
  }

  function applyDePreset(id) {
    const p = DE_PRESETS[id];
    if (!p) return;
    Object.assign(deState, p);
    const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = String(v); };
    setVal('deOrderSelect', p.order);
    setVal('deA1Slider', p.a1);
    setVal('deA2Slider', p.a2);
    setVal('deB0Slider', p.b0);
    setVal('deB1Slider', p.b1);
    setVal('deYm1Slider', p.ym1);
    setVal('deYm2Slider', p.ym2);
    setVal('deInputSelect', p.input);
    document.querySelectorAll('[data-de-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.dePreset === id));
    renderDiffLab();
  }

  // ==========================================================================
  // TAB 3: STATE EQUATIONS & DIRECT FORM II BLOCK DIAGRAM LAB (L05)
  // ==========================================================================
  const SS_PRESETS = {
    'l05-ex1': { title: 'L05 Örnek 1 (Sayfa 53–92)', a1: -2, a2: -3, b0: 1, b1: 0, b2: 0 },
    'l05-ex2': { title: 'L05 Örnek 2 (Sayfa 93–125)', a1: -3, a2: -4, b0: 1, b1: 2, b2: 0 },
    'exam-s9': { title: 'Ara Sınav Soru 9', a1: 0, a2: -1, b0: 0, b1: 1, b2: 0 },
    'ss-stable': { title: 'Kararlı 2. Derece Sistem', a1: -0.5, a2: 0.06, b0: 1, b1: 0.5, b2: 0 }
  };

  const ssState = {
    title: 'L05 Örnek 1 (Sayfa 53–92)',
    a1: -2,
    a2: -3,
    b0: 1,
    b1: 0,
    b2: 0,
    inType: 'delta'
  };

  function renderStateLab() {
    const { a1, a2, b0, b1, b2 } = ssState;
    const { A, B, C, D } = buildStateMatrices2({ a1, a2, b0, b1, b2 });
    const c1 = C[0], c2 = C[1];

    setText('ssPresetTitle', ssState.title);
    setText('ssA1Val', fmtFrac(a1, 20, 2));
    setText('ssA2Val', fmtFrac(a2, 20, 2));
    setText('ssB0Val', fmtFrac(b0, 20, 2));
    setText('ssB1Val', fmtFrac(b1, 20, 2));
    setText('ssB2Val', fmtFrac(b2, 20, 2));

    const eqTex = buildDiffEqTex(2, a1, a2, b0, b1, b2);
    setHtml('ssEqBox', `<strong>Normalize Fark Denklemi (${texInline('a_0 = 1')}):</strong>` + texBlock(eqTex));

    const f = (v) => texFrac(v, 50, 2);
    setHtml('ssMethod1Box',
      `<strong>1. Yöntem — Doğrudan Matris Şablonu (L05 S. 6–12):</strong>` +
      texBlock(
        `\\begin{aligned}` +
        `\\begin{bmatrix} q_1(n+1) \\\\ q_2(n+1) \\end{bmatrix} &= \\begin{bmatrix} 0 & 1 \\\\ ${f(-a2)} & ${f(-a1)} \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} x(n) \\\\[8pt]` +
        `y[n] &= \\begin{bmatrix} ${f(c1)} & ${f(c2)} \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + \\begin{bmatrix} ${f(D)} \\end{bmatrix} x(n)` +
        `\\end{aligned}`
      ) +
      `<div class="step-note">${texInline(`c_1 = b_2 - b_0 a_2 = ${f(c1)}, \\quad c_2 = b_1 - b_0 a_1 = ${f(c2)}, \\quad D = b_0 = ${f(D)}`)}</div>`
    );

    const eRhs = 'x(n)' + formatPolyTerm(-a1, 'e[n-1]', false) + formatPolyTerm(-a2, 'e[n-2]', false);
    const q2Next = 'x(n)' + formatPolyTerm(-a1, 'q_2(n)', false) + formatPolyTerm(-a2, 'q_1(n)', false);
    const yParts = [];
    if (Math.abs(c1) > 1e-9) yParts.push(formatPolyTerm(c1, 'q_1(n)', yParts.length === 0));
    if (Math.abs(c2) > 1e-9) yParts.push(formatPolyTerm(c2, 'q_2(n)', yParts.length === 0));
    if (Math.abs(D) > 1e-9) yParts.push(formatPolyTerm(D, 'x(n)', yParts.length === 0));
    setHtml('ssMethod2Box',
      `<strong>2. Yöntem — Ara Değişken ${texInline('e[n]')} Türetimi (L05 S. 13–52):</strong>` +
      texBlock(
        `\\begin{aligned}` +
        `e[n] &= ${eRhs} \\\\[4pt]` +
        `q_1(n) &= e[n-2], \\quad q_2(n) = e[n-1] \\\\[4pt]` +
        `q_1(n+1) &= q_2(n), \\quad q_2(n+1) = ${q2Next} \\\\[4pt]` +
        `y[n] &= ${yParts.join('') || '0'}` +
        `\\end{aligned}`
      )
    );

    setHtml('ssDiagBadge', texInline(`c_1=${f(c1)},\\; c_2=${f(c2)},\\; D=${f(D)}`));
    drawBlockDiagramCanvas({ a1, a2, c1, c2, D });

    // State simulation & numerical verification against original difference equation
    const xFn = ssState.inType === 'delta' ? (n) => (n === 0 ? 1 : 0) : (n) => (n >= 0 ? 1 : 0);
    const nMax = 7;
    const ssSim = simulateStateSpace2({ a1, a2, b0, b1, b2, xFn, nMax });
    const deSim = simulateDiffEq({ order: 2, a1, a2, b0, b1, b2, ym1: 0, ym2: 0, xFn, nMax });
    let maxErr = 0;
    for (let i = 0; i <= nMax; i++) maxErr = Math.max(maxErr, Math.abs(ssSim.y[i] - deSim[i]));

    drawMultiStemChart('ssSimCanvas', nMax + 1, [
      { arr: ssSim.q1, colorKey: 'blue', offset: -5, hollow: false },
      { arr: ssSim.q2, colorKey: 'amber', offset: 0, hollow: true },
      { arr: ssSim.y, colorKey: 'green', offset: 5, hollow: false }
    ], 'Genlik');

    setHtml('ssVerifyNote',
      `<strong>Doğrulama:</strong> Durum denklemlerinden üretilen ${texInline('y[n]')} ile orijinal fark denkleminden üretilen ${texInline('y[n]')} arasındaki maksimum fark: <strong>${maxErr.toExponential(1)}</strong> (birebir özdeş). ` +
      texInline(`y[0..4] = \\{${ssSim.y.slice(0, 5).map((v) => texFrac(v, 25, 2)).join(',\\; ')}\\}`)
    );
  }

  // Draws Dr. Seçkin Arı's L05 Direct Form II Canonical Block Diagram on HiDPI Canvas
  function drawBlockDiagramCanvas({ a1, a2, c1, c2, D }) {
    const canvas = document.getElementById('ssDiagramCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    // Key layout coordinates
    const yMid = Math.round(h * 0.48);
    const yTop = Math.round(h * 0.16);
    const yBot = Math.round(h * 0.82);

    const xIn = 34;
    const xSumL = Math.round(w * 0.22);
    const xTapE = Math.round(w * 0.34);
    const xZ2 = Math.round(w * 0.49);
    const xTapQ2 = Math.round(w * 0.62);
    const xZ1 = Math.round(w * 0.74);
    const xTapQ1 = Math.round(w * 0.84);
    const xSumR = Math.round(w * 0.91);
    const xOut = w - 20;

    ctx.save();
    ctx.font = '600 12px "Inter", system-ui, sans-serif';

    const drawNodeDot = (x, y, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawAdder = (x, y) => {
      ctx.fillStyle = c.bg;
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.font = '700 16px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', x, y + 0.5);
    };

    const drawDelayBox = (cx, cy, label) => {
      const bw = 46, bh = 34;
      ctx.fillStyle = c.bg;
      ctx.strokeStyle = c.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.font = '700 13px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy);
    };

    const drawGainPill = (cx, cy, text, col) => {
      ctx.font = '700 11.5px "Inter", system-ui, sans-serif';
      const tw = Math.max(32, ctx.measureText(text).width + 14);
      const th = 22;
      ctx.fillStyle = c.bg;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, cy - th / 2, tw, th, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 0.5);
    };

    const wire = (pts, col, arrowEnd = true) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - (arrowEnd ? 1 : 0); i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
      if (arrowEnd && pts.length >= 2) {
        const p1 = pts[pts.length - 2];
        const p2 = pts[pts.length - 1];
        drawArrow(ctx, p1[0], p1[1], p2[0], p2[1], col, 1.9, 7);
      }
    };

    // Main horizontal spine: x[n] -> (+) -> e[n] -> z^-1 -> q2[n] -> z^-1 -> q1[n]
    wire([[xIn, yMid], [xSumL - 15, yMid]], c.text, true);
    wire([[xSumL + 15, yMid], [xZ2 - 24, yMid]], c.text, true);
    wire([[xZ2 + 24, yMid], [xZ1 - 24, yMid]], c.text, true);
    wire([[xZ1 + 24, yMid], [xTapQ1, yMid]], c.text, false);

    // Feedback from q2 (-a1) to input adder (bottom-inner)
    const fb1 = -a1;
    if (Math.abs(fb1) > 1e-6) {
      const yFb1 = Math.round(h * 0.70);
      wire([[xTapQ2, yMid], [xTapQ2, yFb1], [xSumL + 5, yFb1], [xSumL + 5, yMid + 15]], c.amber, true);
      drawGainPill((xTapQ2 + xSumL) / 2, yFb1, `× ${fmtFrac(fb1, 16, 2)}`, c.amber);
    }

    // Feedback from q1 (-a2) to input adder (bottom-outer)
    const fb2 = -a2;
    if (Math.abs(fb2) > 1e-6) {
      wire([[xTapQ1, yMid], [xTapQ1, yBot], [xSumL - 5, yBot], [xSumL - 5, yMid + 15]], c.red, true);
      drawGainPill((xTapQ1 + xSumL) / 2, yBot, `× ${fmtFrac(fb2, 16, 2)}`, c.red);
    }

    // Feedforward to output adder (top): D from x[n], c2 from q2, c1 from q1
    if (Math.abs(D) > 1e-6) {
      wire([[xIn + 24, yMid], [xIn + 24, yTop], [xSumR, yTop], [xSumR, yMid - 15]], c.green, true);
      drawGainPill((xIn + 24 + xSumR) / 2, yTop, `D = ${fmtFrac(D, 16, 2)}`, c.green);
      drawNodeDot(xIn + 24, yMid, c.green);
    }

    if (Math.abs(c2) > 1e-6) {
      const yFf2 = Math.round(h * 0.30);
      wire([[xTapQ2, yMid], [xTapQ2, yFf2], [xSumR - 8, yFf2], [xSumR - 8, yMid - 14]], c.purple, true);
      drawGainPill((xTapQ2 + xSumR) / 2, yFf2, `c₂ = ${fmtFrac(c2, 16, 2)}`, c.purple);
    }

    if (Math.abs(c1) > 1e-6) {
      wire([[xTapQ1, yMid], [xSumR - 15, yMid]], c.blue, true);
      drawGainPill((xTapQ1 + xSumR - 15) / 2, yMid - 18, `c₁ = ${fmtFrac(c1, 16, 2)}`, c.blue);
    }

    // Output arrow y[n]
    wire([[xSumR + 15, yMid], [xOut, yMid]], c.green, true);

    // Draw nodes, adders, delay blocks
    drawAdder(xSumL, yMid);
    drawAdder(xSumR, yMid);
    drawDelayBox(xZ2, yMid, 'z⁻¹');
    drawDelayBox(xZ1, yMid, 'z⁻¹');
    drawNodeDot(xTapQ2, yMid, c.text);
    drawNodeDot(xTapQ1, yMid, c.text);

    // Signal labels
    ctx.font = '700 12px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x[n]', 8, yMid - 6);
    ctx.fillStyle = c.green;
    ctx.textAlign = 'right';
    ctx.fillText('y[n]', w - 6, yMid - 6);

    ctx.textAlign = 'center';
    ctx.fillStyle = c.muted;
    ctx.fillText('e[n] = q₂(n+1)', xTapE, yMid - 10);
    ctx.fillStyle = c.amber;
    ctx.fillText('q₂(n)', xTapQ2, yMid - 10);
    ctx.fillStyle = c.blue;
    ctx.fillText('q₁(n)', xTapQ1, yMid + 20);

    ctx.restore();
  }

  function applySsPreset(id) {
    const p = SS_PRESETS[id];
    if (!p) return;
    Object.assign(ssState, p);
    const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = String(v); };
    setVal('ssA1Slider', p.a1);
    setVal('ssA2Slider', p.a2);
    setVal('ssB0Slider', p.b0);
    setVal('ssB1Slider', p.b1);
    setVal('ssB2Slider', p.b2);
    document.querySelectorAll('[data-ss-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.ssPreset === id));
    renderStateLab();
  }

  // ==========================================================================
  // TAB 4: SLIDE EXAMPLES & MIDTERM QUESTIONS (L04–L05)
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'exam',
      source: 'Ara Sınav S4',
      title: 'Çift Kök + Giriş Çakışmalı Fark Denklemi Tam Çözümü',
      promptHtml: texInline('n \\ge 0') + ' için verilen fark denkleminin ' + texInline('y(-1) = 1,\\; y(-2) = 0') + ' başlangıç koşulları ve ' + texInline('x(n) = u(n)') + ' girişi için toplam çözümünü (' + texInline('y_t(n)') + ') bulunuz.',
      promptTex: 'y(n) - 2y(n-1) + y(n-2) = x(n), \\qquad x(n) = u(n)',
      hint: 'Karakteristik denklem ' + texInline('(\\lambda-1)^2 = 0') + ' çift kök verir. Giriş ' + texInline('1^n u(n)') + ' bu çift kökle çakıştığı için özel çözüm ' + texInline('y_{\\text{ö}}(n) = K n^2 u(n)') + ' seçilir!',
      vizId: 'de:exam-s4',
      steps: [
        {
          head: 'Karakteristik kökler ve doğal çözüm y_d(n)',
          note: texInline('\\lambda^2 - 2\\lambda + 1 = (\\lambda-1)^2 = 0 \\implies \\lambda_{1,2} = 1') + ' (çift kök). Homojen denklem: ' + texInline('y_d(0) = 2(1)-0 = 2') + ', ' + texInline('y_d(1) = 2(2)-1 = 3') + '.',
          tex: 'y_d(n) = C_1 + C_2 n \\implies C_1 = 2,\\; C_2 = 1 \\implies y_d(n) = (2 + n)u(n)'
        },
        {
          head: 'Özel çözüm y_ö(n) (Çift kök çakışması)',
          note: texInline('B = 1 = \\lambda_{1,2}') + ' olduğundan ' + texInline('y_{\\text{ö}}(n) = K n^2 u(n)') + ' denenir:',
          tex: 'K\\bigl(n^2 - 2(n-1)^2 + (n-2)^2\\bigr) = 1 \\implies 2K = 1 \\implies K = \\frac{1}{2} \\implies y_{\\text{ö}}(n) = \\frac{1}{2}n^2 u(n)'
        },
        {
          head: 'Zorlanmış çözüm y_z(n) ve toplam çözüm y_t(n)',
          note: texInline('y(-1)=y(-2)=0') + ' ile ' + texInline('y_z(0) = 1,\\; y_z(1) = 3') + '. ' + texInline('y_z(n) = C_3 + C_4 n + \\frac{1}{2}n^2') + ' içine yazılırsa ' + texInline('C_3 = 1,\\; C_4 = \\frac{3}{2}') + '.',
          tex: 'y_t(n) = y_d(n) + y_z(n) = (2+n)u(n) + \\left(1 + \\frac{3}{2}n + \\frac{1}{2}n^2\\right)u(n) = \\left(3 + \\frac{5}{2}n + \\frac{1}{2}n^2\\right)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S5',
      title: '1. Derece Akümülatör Fark Denklemi Tam Çözümü',
      promptHtml: texInline('n \\ge 0') + ' için ' + texInline('y(n) = y(n-1) + x(n)') + ' fark denkleminin ' + texInline('y(-1) = 1') + ' ve ' + texInline('x(n) = u(n)') + ' için toplam çözümünü bulunuz.',
      promptTex: 'y(n) - y(n-1) = u(n), \\qquad y(-1) = 1',
      hint: texInline('\\lambda = 1') + ' girişle çakıştığı için ' + texInline('y_{\\text{ö}}(n) = K n u(n)') + ' seçilir.',
      vizId: 'de:l04-ex8',
      steps: [
        {
          head: 'Doğal çözüm y_d(n)',
          tex: '\\lambda - 1 = 0 \\implies \\lambda = 1, \\quad y_d(0) = y(-1) = 1 \\implies y_d(n) = u(n)'
        },
        {
          head: 'Özel ve zorlanmış çözüm (kök çakışması)',
          tex: 'y_{\\text{ö}}(n) = K n u(n) \\implies K n - K(n-1) = 1 \\implies K = 1 \\implies y_z(n) = (1 + n)u(n)'
        },
        {
          head: 'Toplam çözüm',
          tex: 'y_t(n) = y_d(n) + y_z(n) = (2 + n)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S6',
      title: 'Sıfır Başlangıç Koşullu Çift Kök (λ = 2) Sistemi',
      promptHtml: texInline('y(n) - 4y(n-1) + 4y(n-2) = x(n)') + ' sisteminin ' + texInline('y(-1) = y(-2) = 0') + ' ve ' + texInline('x(n) = u(n)') + ' için doğal, zorlanmış ve toplam çözümlerini bulunuz.',
      promptTex: 'y(n) - 4y(n-1) + 4y(n-2) = u(n), \\qquad y(-1) = y(-2) = 0',
      hint: 'Başlangıç koşulları sıfır olduğundan ' + texInline('y_d(n) = 0') + ' olur. Kök ' + texInline('\\lambda = 2 \\neq 1') + ' olduğundan ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' çakışmasız seçilir.',
      vizId: 'de:exam-s6',
      steps: [
        {
          head: 'a) Doğal çözüm y_d(n)',
          note: 'Tüm başlangıç koşulları sıfır olduğu için homojen tepki sıfırdır.',
          tex: 'y_d(n) = 0'
        },
        {
          head: 'b) Özel çözüm ve zorlanmış çözüm y_z(n)',
          note: texInline('(\\lambda-2)^2 = 0 \\implies \\lambda_{1,2} = 2') + '. ' + texInline('y_{\\text{ö}}(n) = K u(n) \\implies K(1-4+4)=1 \\implies K=1') + '. Ayrıca ' + texInline('y_z(0)=1,\\; y_z(1)=4(1)+1=5') + '.',
          tex: '\\begin{aligned} y_z(n) &= (C_1 2^n + C_2 n 2^n + 1)u(n) \\\\ C_1 + 1 = 1 \\implies C_1 = 0, \\quad 2 C_2 + 1 = 5 \\implies C_2 = 2 \\\\ y_z(n) &= (2n\\cdot 2^n + 1)u(n) = (n 2^{n+1} + 1)u(n) \\end{aligned}'
        },
        {
          head: 'c) Toplam çözüm y_t(n)',
          tex: 'y_t(n) = y_d(n) + y_z(n) = (n 2^{n+1} + 1)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S7',
      title: '2. Derece Sistemin Birim Darbe Cevabı h(n)',
      promptHtml: 'Fark denklemi aşağıda verilen 2. derece sistemin birim darbe cevabı ' + texInline('h(n)') + '\'yi bulunuz.',
      promptTex: 'y(n) - 2y(n-1) + y(n-2) = x(n) + x(n-1)',
      hint: texInline('x(n) = \\delta(n)') + ' ve ' + texInline('h(-1)=h(-2)=0') + ' koyarak ' + texInline('h(0)=1') + ' ve ' + texInline('h(1)=3') + ' değerlerini elde edin.',
      vizId: 'de:exam-s7',
      steps: [
        {
          head: 'Karakteristik kökler ve yapı',
          tex: '\\lambda^2 - 2\\lambda + 1 = 0 \\implies \\lambda_{1,2} = 1 \\implies h(n) = (C_1 + C_2 n)u(n)'
        },
        {
          head: 'Başlangıç örnekleri h(0) ve h(1)',
          tex: '\\begin{aligned} h(0) &= \\delta(0) + \\delta(-1) = 1 \\implies C_1 = 1 \\\\ h(1) &= 2h(0) - h(-1) + \\delta(1) + \\delta(0) = 2 + 1 = 3 \\implies 1 + C_2 = 3 \\implies C_2 = 2 \\end{aligned}'
        },
        {
          head: 'Sonuç',
          tex: 'h(n) = (1 + 2n)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S8',
      title: 'M = N Durumu ve İrrasyonel Köklerde Birim Darbe Cevabı h(n)',
      promptHtml: texInline('n \\ge 0') + ' için verilen fark denkleminin birim darbe cevabı ' + texInline('h(n)') + '\'yi bulunuz.',
      promptTex: 'y(n) - 4y(n-1) - 4y(n-2) = x(n) + 2x(n-2)',
      hint: 'Burada ' + texInline('b_2 = 2 \\neq 0') + ' olduğundan (' + texInline('M = N = 2') + ') ' + texInline('h(n)') + ' yapısında ' + texInline('A_0\\delta(n)') + ' terimi bulunur: ' + texInline('A_0 = b_2 / a_2 = 2/(-4) = -1/2') + '.',
      vizId: null,
      steps: [
        {
          head: 'Karakteristik kökler ve A₀δ(n) terimi',
          note: texInline('M = N = 2') + ' olduğundan ' + texInline('n=2') + ' anında ' + texInline('2\\delta(n-2)') + ' terimi homojen denklemi bozar; bu nedenle ' + texInline('h(n) = A_0\\delta(n) + (C_1\\lambda_1^n + C_2\\lambda_2^n)u(n)') + ' yazılır.',
          tex: '\\lambda^2 - 4\\lambda - 4 = 0 \\implies \\lambda_{1,2} = 2 \\pm 2\\sqrt{2}, \\qquad -4 A_0 = 2 \\implies A_0 = -\\frac{1}{2}'
        },
        {
          head: 'h(0), h(1) değerleri ile C₁, C₂ çözümü',
          note: texInline('h(0)=1,\\; h(1)=4,\\; h(2)=4(4)+4(1)+2=22') + '.',
          tex: '\\begin{aligned} n=0 &: -\\frac{1}{2} + C_1 + C_2 = 1 \\implies C_1 + C_2 = \\frac{3}{2} \\\\ n=1 &: C_1(2+2\\sqrt{2}) + C_2(2-2\\sqrt{2}) = 4 \\implies C_1 - C_2 = \\frac{\\sqrt{2}}{4} \\\\ C_1 &= \\frac{3}{4} + \\frac{\\sqrt{2}}{8}, \\qquad C_2 = \\frac{3}{4} - \\frac{\\sqrt{2}}{8} \\end{aligned}'
        },
        {
          head: 'Kapalı sonuç',
          tex: 'h(n) = -\\frac{1}{2}\\delta(n) + \\left[\\left(\\frac{3}{4}+\\frac{\\sqrt{2}}{8}\\right)(2+2\\sqrt{2})^n + \\left(\\frac{3}{4}-\\frac{\\sqrt{2}}{8}\\right)(2-2\\sqrt{2})^n\\right]u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S9 (L05)',
      title: 'Fark Denkleminden Durum Denklemleri Elde Etme',
      promptHtml: texInline('n \\ge 0') + ' için verilen fark denkleminin durum denklemlerini ve çıkış denklemini matris formunda yazınız.',
      promptTex: 'y(n) - y(n-2) = x(n-1)',
      hint: 'Eksik terimleri sıfır katsayıyla açık yazın: ' + texInline('a_1 = 0,\\; a_2 = -1,\\; b_0 = 0,\\; b_1 = 1,\\; b_2 = 0') + '.',
      vizId: 'ss:exam-s9',
      steps: [
        {
          head: 'Katsayıları okuma (a₀ = 1, N = 2)',
          tex: 'a_1 = 0, \\quad a_2 = -1, \\quad b_0 = 0, \\quad b_1 = 1, \\quad b_2 = 0'
        },
        {
          head: '1. Yöntem ile A, B, C, D matrisleri',
          tex: 'c_1 = b_2 - b_0 a_2 = 0, \\qquad c_2 = b_1 - b_0 a_1 = 1, \\qquad D = b_0 = 0'
        },
        {
          head: 'Sonuç (Durum ve Çıkış Denklemleri)',
          tex: '\\begin{bmatrix} q_1(n+1) \\\\ q_2(n+1) \\end{bmatrix} = \\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} x(n), \\qquad y[n] = \\begin{bmatrix} 0 & 1 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S15',
      title: 'Birim Darbe Cevabı Toplamından Parametre Belirleme',
      promptHtml: texInline('y(n) = a\\,y(n-1) + b\\,x(n-1)') + ' fark denklemine ait sistemin birim darbe cevabının ' + texInline('\\sum_{n} h(n) = 1') + ' eşitliğini sağlaması için ' + texInline('b') + '\'nin ' + texInline('a') + ' cinsinden karşılığını bulunuz.',
      promptTex: 'y(n) = a\\,y(n-1) + b\\,x(n-1), \\qquad \\sum_{n=-\\infty}^{\\infty} h(n) = 1',
      hint: texInline('x(n) = \\delta(n)') + ' için ' + texInline('h(0)=0,\\; h(1)=b,\\; h(2)=ba,\\; \\dots') + ' dizisini yazıp geometrik seri toplamını 1\'e eşitleyin.',
      vizId: null,
      steps: [
        {
          head: 'Birim darbe cevabı h(n)',
          tex: 'h(0) = 0, \\quad h(1) = b, \\quad h(2) = b a \\implies h(n) = b\\,a^{n-1} u(n-1)'
        },
        {
          head: 'Geometrik toplam koşulu (|a| < 1)',
          tex: '\\sum_{n=1}^{\\infty} b\\,a^{n-1} = b\\sum_{k=0}^{\\infty} a^k = \\frac{b}{1 - a} = 1 \\implies b = 1 - a'
        }
      ]
    },
    {
      category: 'slide',
      source: 'Slayt L04 · Örnek 7 & 11',
      title: 'Kök Çakışmalı Üstel Giriş — y_ö(n), y_z(n) ve y_t(n)',
      promptHtml: 'L04 slaytlarının en kritik örneği: ' + texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sistemine karakteristik kökle çakışan ' + texInline('x(n) = 4^n u(n)') + ' girişi uygulandığında (' + texInline('y(-1)=5,\\; y(-2)=0') + ') tam çözümü bulunuz.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1), \\qquad x(n) = 4^n u(n)',
      hint: texInline('\\lambda_1 = -1,\\; \\lambda_2 = 4') + ' olduğundan ' + texInline('y_{\\text{ö}}(n) = K n 4^n u(n)') + ' seçilir.',
      vizId: 'de:l04-ex11',
      steps: [
        {
          head: 'Doğal çözüm (Örnek 3)',
          tex: 'y_d(n) = \\bigl(-(-1)^n + 16(4)^n\\bigr)u(n)'
        },
        {
          head: 'Özel çözüm (Örnek 7 — kök çakışması)',
          tex: 'y_{\\text{ö}}(n) = K n 4^n u(n) \\implies K(16n - 12(n-1) - 4(n-2)) = 24 \\implies 20K = 24 \\implies K = \\frac{6}{5}'
        },
        {
          head: 'Zorlanmış ve tam çözüm (Örnek 11)',
          note: texInline('y_z(0) = 1,\\; y_z(1) = 3(1) + 4 + 2 = 9') + ' ile ' + texInline('C_3 = -\\frac{1}{25},\\; C_4 = \\frac{26}{25}') + '.',
          tex: 'y_t(n) = \\left(-\\frac{26}{25}(-1)^n + \\frac{426}{25}(4)^n + \\frac{6}{5}n(4)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'slide',
      source: 'Slayt L05 · Örnek 2',
      title: 'Gecikmeli Girişli Fark Denkleminden Durum Denklemleri ve Diyagram',
      promptHtml: texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sisteminin durum matrislerini iki yöntemle de doğrulayarak bulunuz.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)',
      hint: texInline('a_1=-3,\\; a_2=-4,\\; b_0=1,\\; b_1=2,\\; b_2=0') + ' değerleriyle ' + texInline('c_1 = b_2 - b_0 a_2 = 4') + ' ve ' + texInline('c_2 = b_1 - b_0 a_1 = 5') + ' çıkar.',
      vizId: 'ss:l05-ex2',
      steps: [
        {
          head: '1. Yöntem: Doğrudan Matrisler (L05 S. 101–104)',
          tex: 'A = \\begin{bmatrix} 0 & 1 \\\\ 4 & 3 \\end{bmatrix}, \\quad B = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}, \\quad C = \\begin{bmatrix} 4 & 5 \\end{bmatrix}, \\quad D = \\begin{bmatrix} 1 \\end{bmatrix}'
        },
        {
          head: '2. Yöntem: e[n] ara değişkeni ile doğrulama (L05 S. 105–125)',
          tex: 'y[n] = e[n] + 2e[n-1] = \\bigl(x(n) + 3q_2(n) + 4q_1(n)\\bigr) + 2q_2(n) = 4q_1(n) + 5q_2(n) + x(n)'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u2ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);

    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, id] = q.vizId.split(':');
      if (kind === 'de') {
        switchTab('diff');
        applyDePreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'ss') {
        switchTab('state');
        applySsPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // NAVIGATION & INITIALIZATION
  // ==========================================================================
  let activeTab = 'notes';

  function renderActiveTab() {
    if (activeTab === 'diff') renderDiffLab();
    else if (activeTab === 'state') renderStateLab();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isAct = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'tab-' + tabName);
    });
    requestAnimationFrame(renderActiveTab);
  }

  function init() {
    if (SL.Shell) SL.Shell.init({ onLayoutChange: renderActiveTab });
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    setHtml('u2NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jDiff = document.getElementById('u2JumpDiffBtn');
    if (jDiff) jDiff.addEventListener('click', () => switchTab('diff'));
    const jState = document.getElementById('u2JumpStateBtn');
    if (jState) jState.addEventListener('click', () => switchTab('state'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    document.querySelectorAll('[data-de-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyDePreset(btn.dataset.dePreset));
    });
    const bindVal = (id, key, parseFn, cb) => {
      const el = document.getElementById(id);
      if (!el) return;
      const ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(ev, (e) => {
        cb(e.target.type === 'checkbox' ? e.target.checked : parseFn(e.target.value), key);
      });
    };
    const updateDe = (val, key) => {
      deState[key] = val;
      if (key !== 'showYd' && key !== 'showYz' && key !== 'showYt') deState.title = 'Özel Fark Denklemi';
      renderDiffLab();
    };
    bindVal('deOrderSelect', 'order', (v) => parseInt(v, 10), updateDe);
    bindVal('deA1Slider', 'a1', parseFloat, updateDe);
    bindVal('deA2Slider', 'a2', parseFloat, updateDe);
    bindVal('deB0Slider', 'b0', parseFloat, updateDe);
    bindVal('deB1Slider', 'b1', parseFloat, updateDe);
    bindVal('deYm1Slider', 'ym1', (v) => parseInt(v, 10), updateDe);
    bindVal('deYm2Slider', 'ym2', (v) => parseInt(v, 10), updateDe);
    bindVal('deInputSelect', 'input', String, updateDe);
    bindVal('deShowYd', 'showYd', Boolean, updateDe);
    bindVal('deShowYz', 'showYz', Boolean, updateDe);
    bindVal('deShowYt', 'showYt', Boolean, updateDe);

    // Tab 3 controls
    document.querySelectorAll('[data-ss-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applySsPreset(btn.dataset.ssPreset));
    });
    const updateSs = (val, key) => {
      ssState[key] = val;
      ssState.title = 'Özel Durum Modeli';
      renderStateLab();
    };
    bindVal('ssA1Slider', 'a1', parseFloat, updateSs);
    bindVal('ssA2Slider', 'a2', parseFloat, updateSs);
    bindVal('ssB0Slider', 'b0', parseFloat, updateSs);
    bindVal('ssB1Slider', 'b1', parseFloat, updateSs);
    bindVal('ssB2Slider', 'b2', parseFloat, updateSs);

    document.querySelectorAll('#ssInputSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ssState.inType = btn.dataset.ssin;
        document.querySelectorAll('#ssInputSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderStateLab();
      });
    });

    // Tab 4 filter
    document.querySelectorAll('#u2ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u2ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderProblemsTab();
      });
    });

    // Resize & shortcuts
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderActiveTab, 80);
    });
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === '1') switchTab('notes');
      else if (e.key === '2') switchTab('diff');
      else if (e.key === '3') switchTab('state');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    applyDePreset('l04-ex9');
    applySsPreset('l05-ex1');
  }

  SL.DiffStateLab = {
    init,
    renderNotesHtml,
    simulateDiffEq,
    buildStateMatrices2,
    simulateStateSpace2,
    solveSymbolicLCCDE,
    DE_PRESETS,
    SS_PRESETS,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-2') {
      init();
    }
  }
})();
