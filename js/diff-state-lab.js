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
      `<div class="exam-sol-label">Adım Adım Çözüm</div><ol class="solution-steps">` +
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
    const yRawTerms = [];
    if (Math.abs(b0) > 1e-9) yRawTerms.push(formatPolyTerm(b0, 'e[n]', yRawTerms.length === 0));
    if (Math.abs(b1) > 1e-9) yRawTerms.push(formatPolyTerm(b1, 'e[n-1]', yRawTerms.length === 0));
    if (Math.abs(b2) > 1e-9) yRawTerms.push(formatPolyTerm(b2, 'e[n-2]', yRawTerms.length === 0));
    const yRawTex = yRawTerms.join('') || '0';

    const yParts = [];
    if (Math.abs(c1) > 1e-9) yParts.push(formatPolyTerm(c1, 'q_1(n)', yParts.length === 0));
    if (Math.abs(c2) > 1e-9) yParts.push(formatPolyTerm(c2, 'q_2(n)', yParts.length === 0));
    if (Math.abs(D) > 1e-9) yParts.push(formatPolyTerm(D, 'x(n)', yParts.length === 0));

    setHtml('ssMethod2Box',
      `<div class="exam-sol-label">2. Yöntem — Ara Değişken ${texInline('e[n]')} ile Adım Adım Türetim (L05 S. 13–52)</div>` +
      `<ol class="solution-steps">` +
      `<li><span class="step-head">Ara değişken ${texInline('e[n]')} denklemini kurma</span>` +
      `<p class="step-note">Fark denkleminin sol tarafında ${texInline('y \\to e')}, sağ tarafında yalnız ${texInline('x(n)')} bırakılır ve ${texInline('e[n]')} yalnız çekilir:</p>` +
      texBlock(`e[n] = ${eRhs}`) + `</li>` +
      `<li><span class="step-head">Gecikme (${texInline('z^{-1}')}) çıkışlarına durum değişkeni atama</span>` +
      `<p class="step-note">${texInline('N=2')} gecikme bloğunun çıkışları <strong>en gecikmeliden en yeniye</strong> doğru ${texInline('q_1, q_2')} olarak adlandırılır:</p>` +
      texBlock(`q_1(n) = e[n-2], \\qquad q_2(n) = e[n-1]`) + `</li>` +
      `<li><span class="step-head">İndisi 1 ileri alarak (${texInline('n \\to n+1')}) durum denklemlerini yazma</span>` +
      `<p class="step-note">${texInline('q_1(n+1) = e[n-1] = q_2(n)')} ve ${texInline('q_2(n+1) = e[n]')} eşitliğinde Adım 1 yerine yazılır:</p>` +
      texBlock(`q_1(n+1) = q_2(n), \\qquad q_2(n+1) = ${q2Next}`) + `</li>` +
      `<li><span class="step-head">Çıkış denklemini ${texInline('e[n]')} cinsinden yazıp yerine koyma</span>` +
      `<p class="step-note">Orijinal sağ tarafta ${texInline('x \\to e')} yazılıp ${texInline('y[n] = ' + yRawTex)} elde edilir; ${texInline('e[n]')} yerine Adım 1, ${texInline('e[n-1]=q_2(n)')} ve ${texInline('e[n-2]=q_1(n)')} yerleştirilip benzer terimler toplanır:</p>` +
      texBlock(`y[n] = ${yParts.join('') || '0'}`) + `</li>` +
      `</ol>`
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
  // Thorough, textbook-grade step-by-step solutions with verbal explanations
  // and full Method 1 + Method 2 walkthroughs for all L05 state-space problems.
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'exam',
      source: 'Ara Sınav S4',
      title: 'Çift Kök + Giriş Çakışmalı Fark Denklemi Tam Çözümü',
      promptHtml: texInline('n \\ge 0') + ' için ' + texInline('y(n) = 2y(n-1) - y(n-2) + x(n)') + ' fark denklemiyle verilen sistemin ' + texInline('y(-1) = 1,\\; y(-2) = 0') + ' başlangıç koşulları ve ' + texInline('x(n) = u(n)') + ' girişi için toplam çözümünü (' + texInline('y_t(n)') + ') bulunuz.',
      promptTex: 'y(n) - 2y(n-1) + y(n-2) = x(n), \\qquad x(n) = u(n), \\quad y(-1) = 1,\\; y(-2) = 0',
      hint: 'Karakteristik denklem ' + texInline('(\\lambda-1)^2 = 0') + ' çift kök verir. Giriş ' + texInline('u(n) = 1^n u(n)') + ' bu çift kökle çakıştığı için özel çözüm ' + texInline('y_{\\text{ö}}(n) = K n^2 u(n)') + ' seçilmelidir!',
      vizId: 'de:exam-s4',
      steps: [
        {
          head: 'Denklemi standart forma alma ve çözüm planı',
          note: 'Tüm ' + texInline('y') + ' terimlerini sola, ' + texInline('x') + ' terimlerini sağa topluyoruz. Sistem 2. dereceden (' + texInline('N=2') + ') olduğu için önce başlangıç koşullarından gelen <strong>doğal çözümü ' + texInline('y_d(n)') + '</strong>, sonra girişten gelen <strong>zorlanmış çözümü ' + texInline('y_z(n)') + '</strong> bulup toplayacağız:',
          tex: 'y(n) - 2y(n-1) + y(n-2) = x(n), \\qquad y_t(n) = y_d(n) + y_z(n)'
        },
        {
          head: 'Karakteristik denklemi çözme (Çift katlı kök)',
          note: 'Homojen denklemde (' + texInline('x(n)=0') + ') ' + texInline('y(n)=\\lambda^n') + ' yazılıp en küçük üs olan ' + texInline('\\lambda^{n-2}') + ' parantezine alınır. İki kök birbirine eşit çıktığından ikinci terim ' + texInline('n') + ' ile çarpılır:',
          tex: '\\lambda^{n-2}(\\lambda^2 - 2\\lambda + 1) = 0 \\implies (\\lambda - 1)^2 = 0 \\implies \\lambda_1 = \\lambda_2 = 1'
        },
        {
          head: 'Doğal çözüm y_d(n) için y_d(0) ve y_d(1) hesabı',
          note: 'Doğal çözümde giriş sıfırlanır (' + texInline('x(n)=0') + ') ve yalnızca verilen başlangıç koşulları (' + texInline('y(-1)=1,\\; y(-2)=0') + ') kullanılarak fark denkleminden ilk iki değer doğrudan hesaplanır:',
          tex: '\\begin{aligned} n=0 &: \\; y_d(0) = 2y(-1) - y(-2) = 2(1) - 0 = 2 \\\\ n=1 &: \\; y_d(1) = 2y_d(0) - y(-1) = 2(2) - 1 = 3 \\end{aligned}'
        },
        {
          head: 'Doğal çözüm katsayıları C₁ ve C₂\'nin bulunması',
          note: 'Çift kök yapısı ' + texInline('y_d(n) = C_1(1)^n + C_2 n(1)^n = C_1 + C_2 n') + ' içine ' + texInline('n=0') + ' ve ' + texInline('n=1') + ' yazılarak katsayılar eşleştirilir:',
          tex: '\\begin{aligned} y_d(0) &= C_1 = 2 \\\\ y_d(1) &= C_1 + C_2 = 3 \\implies 2 + C_2 = 3 \\implies C_2 = 1 \\\\ y_d(n) &= (2 + n)u(n) \\end{aligned}'
        },
        {
          head: 'Özel çözüm y_ö(n) seçimi (Çift kök çakışması!)',
          note: 'Giriş işareti ' + texInline('x(n) = u(n) = 1^n u(n)') + ' biçimindedir (taban ' + texInline('B=1') + '). Normalde ' + texInline('K\\cdot 1^n') + ' seçilirdi; ancak ' + texInline('B=1') + ' karakteristik denklemin <strong>çift katlı kökü</strong> olduğu için hem ' + texInline('K') + ' hem de ' + texInline('K n') + ' homojen denklemi sıfırlar. Bu yüzden bir derece daha yükseltilerek ' + texInline('y_{\\text{ö}}(n) = K n^2 u(n)') + ' seçilir ve ' + texInline('n \\ge 2') + ' için fark denklemine yerleştirilir:',
          tex: '\\begin{aligned} K n^2 - 2K(n-1)^2 + K(n-2)^2 &= 1 \\\\ K\\bigl[n^2 - 2(n^2 - 2n + 1) + (n^2 - 4n + 4)\\bigr] &= 1 \\\\ K\\bigl[(1-2+1)n^2 + (4-4)n + (-2+4)\\bigr] &= 1 \\implies 2K = 1 \\implies K = \\frac{1}{2} \\end{aligned}'
        },
        {
          head: 'Zorlanmış çözüm y_z(n) için sıfır başlangıçla C₃, C₄ hesabı',
          note: 'Zorlanmış çözümde tüm başlangıç koşulları sıfır kabul edilir (' + texInline('y(-1)=y(-2)=0') + ') ve ' + texInline('x(n)=u(n)') + ' uygulanarak ' + texInline('y_z(0), y_z(1)') + ' bulunur. Ardından ' + texInline('y_z(n) = C_3 + C_4 n + \\frac{1}{2}n^2') + ' yapısıyla eşleştirilir:',
          tex: '\\begin{aligned} y_z(0) &= 2(0) - 0 + u(0) = 1 \\implies C_3 + 0 + 0 = 1 \\implies C_3 = 1 \\\\ y_z(1) &= 2y_z(0) - 0 + u(1) = 2(1) + 1 = 3 \\implies 1 + C_4 + \\frac{1}{2} = 3 \\implies C_4 = \\frac{3}{2} \\\\ y_z(n) &= \\left(1 + \\frac{3}{2}n + \\frac{1}{2}n^2\\right)u(n) \\end{aligned}'
        },
        {
          head: 'Tam çözüm y_t(n) ve ilk terimlerle sağlama',
          note: 'Doğal ve zorlanmış çözümleri topluyoruz. Sağlama: orijinal denklemden ' + texInline('y(0)=2(1)-0+1=3') + ', ' + texInline('y(1)=2(3)-1+1=6') + ', ' + texInline('y(2)=2(6)-3+1=10') + '; formülde ' + texInline('n=0 \\to 3,\\; n=1 \\to 3+\\frac{5}{2}+\\frac{1}{2}=6,\\; n=2 \\to 3+5+2=10') + ' birebir tutar:',
          tex: 'y_t(n) = y_d(n) + y_z(n) = (2+n)u(n) + \\left(1 + \\frac{3}{2}n + \\frac{1}{2}n^2\\right)u(n) = \\left(3 + \\frac{5}{2}n + \\frac{1}{2}n^2\\right)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S5',
      title: '1. Derece Akümülatör Fark Denklemi Tam Çözümü',
      promptHtml: texInline('n \\ge 0') + ' için ' + texInline('y(n) = y(n-1) + x(n)') + ' fark denklemiyle verilen 1. derece sistemin ' + texInline('y(-1) = 1') + ' başlangıç koşulu ve ' + texInline('x(n) = u(n)') + ' girişi için toplam çözümünü bulunuz.',
      promptTex: 'y(n) - y(n-1) = u(n), \\qquad y(-1) = 1',
      hint: 'Karakteristik kök ' + texInline('\\lambda = 1') + ' giriş tabanıyla (' + texInline('1^n') + ') çakıştığı için ' + texInline('y_{\\text{ö}}(n) = K n u(n)') + ' seçilmelidir.',
      vizId: 'de:l04-ex8',
      steps: [
        {
          head: 'Karakteristik kök ve doğal çözüm y_d(n)',
          note: 'Girişi sıfırlayıp (' + texInline('x(n)=0') + ') ' + texInline('y(n)=\\lambda^n') + ' yazarsak ' + texInline('\\lambda - 1 = 0 \\implies \\lambda = 1') + ' elde edilir. Başlangıç koşulu ' + texInline('y(-1)=1') + ' kullanılarak ' + texInline('y_d(0)') + ' bulunur:',
          tex: 'y_d(0) = y(-1) = 1, \\qquad y_d(n) = C_1(1)^n \\implies C_1 = 1 \\implies y_d(n) = u(n)'
        },
        {
          head: 'Özel çözüm y_ö(n) (Kök çakışması)',
          note: 'Giriş ' + texInline('u(n)=1^n u(n)') + ' tabanı ' + texInline('\\lambda = 1') + ' tek köküyle çakıştığı için ' + texInline('K u(n)') + ' yerine ' + texInline('y_{\\text{ö}}(n) = K n u(n)') + ' seçilir ve ' + texInline('n \\ge 1') + ' için denkleme yerleştirilir:',
          tex: 'K n - K(n-1) = 1 \\implies K n - K n + K = 1 \\implies K = 1 \\implies y_{\\text{ö}}(n) = n\\,u(n)'
        },
        {
          head: 'Zorlanmış çözüm y_z(n) (y(-1) = 0)',
          note: 'Başlangıç koşulunu sıfırlayarak ' + texInline('y_z(0) = 0 + u(0) = 1') + ' bulunur ve ' + texInline('y_z(n) = C_2(1)^n + n') + ' yapısıyla eşleştirilir:',
          tex: 'y_z(0) = C_2 + 0 = 1 \\implies C_2 = 1 \\implies y_z(n) = (1 + n)u(n)'
        },
        {
          head: 'Tam çözüm ve sağlama',
          note: 'Doğal ve zorlanmış çözümler toplanır. Sağlama: ' + texInline('y(0)=1+1=2,\\; y(1)=2+1=3,\\; y(2)=3+1=4') + ' formülle birebir örtüşür:',
          tex: 'y_t(n) = y_d(n) + y_z(n) = u(n) + (1+n)u(n) = (2 + n)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S6',
      title: 'Sıfır Başlangıç Koşullu Çift Kök (λ = 2) Sistemi',
      promptHtml: texInline('y(n) - 4y(n-1) + 4y(n-2) = x(n)') + ' sisteminin ' + texInline('y(-1) = y(-2) = 0') + ' başlangıç koşulları ve ' + texInline('x(n) = u(n)') + ' girişine karşılık (a) doğal, (b) zorlanmış ve (c) toplam çözümlerini bulunuz.',
      promptTex: 'y(n) - 4y(n-1) + 4y(n-2) = u(n), \\qquad y(-1) = y(-2) = 0',
      hint: 'Başlangıç koşulları sıfır olduğundan ' + texInline('y_d(n) = 0') + ' çıkar. Kök ' + texInline('\\lambda = 2') + ' giriş tabanı ' + texInline('1') + '\'den farklı olduğu için ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' çakışmasız seçilir.',
      vizId: 'de:exam-s6',
      steps: [
        {
          head: 'a) Doğal çözüm y_d(n)',
          note: 'Doğal çözüm sistemin başlangıç enerjisine bağlı tepkisidir. Hem ' + texInline('y(-1)=0') + ' hem ' + texInline('y(-2)=0') + ' verildiği için ' + texInline('x(n)=0') + ' iken ' + texInline('y_d(0)=0,\\; y_d(1)=0') + ' ve tüm ' + texInline('n \\ge 0') + ' için çıkış sıfır kalır:',
          tex: 'y_d(n) = 0'
        },
        {
          head: 'b-1) Karakteristik denklem ve kökler',
          note: 'Zorlanmış çözümün homojen kısmını kurmak için karakteristik kökler bulunur. Diskriminant sıfır olduğu için ' + texInline('\\lambda = 2') + ' çift katlı köktür:',
          tex: '\\lambda^2 - 4\\lambda + 4 = (\\lambda - 2)^2 = 0 \\implies \\lambda_1 = \\lambda_2 = 2'
        },
        {
          head: 'b-2) Özel çözüm y_ö(n) hesabı',
          note: 'Giriş ' + texInline('x(n) = 1^n u(n)') + ' tabanı (' + texInline('B=1') + '), karakteristik köklerden (' + texInline('\\lambda = 2') + ') farklı olduğu için çakışma yoktur. ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' alınıp ' + texInline('n \\ge 2') + ' için denkleme yerleştirilir:',
          tex: 'K - 4K + 4K = 1 \\implies K = 1 \\implies y_{\\text{ö}}(n) = u(n)'
        },
        {
          head: 'b-3) Zorlanmış çözüm için y_z(0) ve y_z(1) başlangıç değerleri',
          note: 'Başlangıç koşulları ' + texInline('y(-1)=y(-2)=0') + ' iken fark denkleminden ilk iki değer özyinelemeli hesaplanır:',
          tex: '\\begin{aligned} n=0 &: \\; y_z(0) = 4(0) - 4(0) + u(0) = 1 \\\\ n=1 &: \\; y_z(1) = 4y_z(0) - 4(0) + u(1) = 4(1) + 1 = 5 \\end{aligned}'
        },
        {
          head: 'b-4) C₁ ve C₂ katsayılarının çözülmesi',
          note: 'Çift kök yapısına özel çözüm eklenerek ' + texInline('y_z(n) = (C_1 2^n + C_2 n 2^n + 1)u(n)') + ' yazılır ve ' + texInline('n=0, n=1') + ' değerleri yerine konur:',
          tex: '\\begin{aligned} n=0 &: \\; C_1(1) + 0 + 1 = 1 \\implies C_1 = 0 \\\\ n=1 &: \\; 0 + C_2(1)(2) + 1 = 5 \\implies 2C_2 = 4 \\implies C_2 = 2 \\\\ y_z(n) &= (2n\\cdot 2^n + 1)u(n) = (n 2^{n+1} + 1)u(n) \\end{aligned}'
        },
        {
          head: 'c) Toplam çözüm y_t(n) ve sağlama',
          note: 'Sağlama: ' + texInline('n=2') + ' için denklemden ' + texInline('y(2)=4(5)-4(1)+1=17') + '; formülden ' + texInline('2\\cdot 2^3 + 1 = 17') + ' birebir eşleşir:',
          tex: 'y_t(n) = y_d(n) + y_z(n) = 0 + (n 2^{n+1} + 1)u(n) = (n 2^{n+1} + 1)u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S7',
      title: '2. Derece Sistemin Birim Darbe Cevabı h(n)',
      promptHtml: 'Fark denklemi ' + texInline('y(n) - 2y(n-1) + y(n-2) = x(n) + x(n-1)') + ' olarak verilen 2. derece nedensel sistemin birim darbe cevabı ' + texInline('h(n)') + '\'yi bulunuz.',
      promptTex: 'y(n) - 2y(n-1) + y(n-2) = x(n) + x(n-1)',
      hint: texInline('x(n)=\\delta(n)') + ' ve nedensellik gereği ' + texInline('h(-1)=h(-2)=0') + ' koyup ' + texInline('h(0)') + ' ile ' + texInline('h(1)') + ' değerlerini hesaplayın; sonra çift kök yapısıyla eşleştirin.',
      vizId: 'de:exam-s7',
      steps: [
        {
          head: 'Birim darbe denklemi ve nedensel başlangıç koşulları',
          note: 'Birim darbe cevabı ' + texInline('h(n)') + ', sisteme ' + texInline('x(n)=\\delta(n)') + ' uygulandığında sıfır başlangıç koşullarıyla (' + texInline('h(-1)=h(-2)=0') + ') alınan çıkıştır. Sağ tarafın derecesi ' + texInline('M=1 < N=2') + ' olduğundan ' + texInline('\\delta(n)') + ' ek terimi gerekmez:',
          tex: 'h(n) - 2h(n-1) + h(n-2) = \\delta(n) + \\delta(n-1)'
        },
        {
          head: 'Karakteristik kökler ve h(n) genel yapısı',
          note: texInline('n \\ge 2') + ' için sağ taraftaki ' + texInline('\\delta(n)') + ' ve ' + texInline('\\delta(n-1)') + ' tamamen sıfırlanır; dolayısıyla ' + texInline('h(n)') + ' homojen çözüm yapısındadır:',
          tex: '\\lambda^2 - 2\\lambda + 1 = (\\lambda - 1)^2 = 0 \\implies \\lambda_{1,2} = 1 \\implies h(n) = (C_1 + C_2 n)u(n)'
        },
        {
          head: 'h(0) ve h(1) değerlerinin fark denkleminden hesaplanması',
          note: texInline('\\delta(0) = 1') + ', diğer tüm indislere karşılık ' + texInline('\\delta(k) = 0') + ' olduğu unutulmamalıdır:',
          tex: '\\begin{aligned} n=0 &: \\; h(0) = 2h(-1) - h(-2) + \\delta(0) + \\delta(-1) = 0 - 0 + 1 + 0 = 1 \\\\ n=1 &: \\; h(1) = 2h(0) - h(-1) + \\delta(1) + \\delta(0) = 2(1) - 0 + 0 + 1 = 3 \\end{aligned}'
        },
        {
          head: 'C₁, C₂ çözümü ve n = 2 sağlaması',
          note: 'Sağlama: fark denkleminden ' + texInline('h(2) = 2h(1) - h(0) + 0 = 2(3) - 1 = 5') + '; formülden ' + texInline('1 + 2(2) = 5') + ' doğru:',
          tex: '\\begin{aligned} h(0) &= C_1 = 1 \\\\ h(1) &= C_1 + C_2 = 3 \\implies 1 + C_2 = 3 \\implies C_2 = 2 \\\\ h(n) &= (1 + 2n)u(n) \\end{aligned}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S8',
      title: 'M = N Durumu ve İrrasyonel Köklerde Birim Darbe Cevabı h(n)',
      promptHtml: texInline('n \\ge 0') + ' için verilen ' + texInline('y(n) - 4y(n-1) - 4y(n-2) = x(n) + 2x(n-2)') + ' sisteminin birim darbe cevabı ' + texInline('h(n)') + '\'yi bulunuz.',
      promptTex: 'y(n) - 4y(n-1) - 4y(n-2) = x(n) + 2x(n-2)',
      hint: 'Sağ tarafta ' + texInline('2x(n-2)') + ' bulunduğundan (' + texInline('M = N = 2') + ') ' + texInline('h(n)') + ' ifadesinde ' + texInline('A_0\\delta(n)') + ' terimi yer alır ve ' + texInline('n=2') + ' denklemi ' + texInline('-4 A_0 = 2') + ' verir.',
      vizId: null,
      steps: [
        {
          head: 'Karakteristik kökleri bulma (İrrasyonel kökler)',
          note: 'Diskriminant formülü uygulanır: ' + texInline('\\Delta = (-4)^2 - 4(1)(-4) = 16 + 16 = 32 = (4\\sqrt{2})^2') + ':',
          tex: '\\lambda^2 - 4\\lambda - 4 = 0 \\implies \\lambda_{1,2} = \\frac{4 \\pm 4\\sqrt{2}}{2} = 2 \\pm 2\\sqrt{2}'
        },
        {
          head: 'Neden A₀δ(n) terimi gerekir? (M = N kuralı)',
          note: 'Fark denkleminde ' + texInline('x(n) = \\delta(n)') + ' yazıldığında sağ tarafta ' + texInline('2\\delta(n-2)') + ' bulunur. Bu terim ' + texInline('n=2') + ' anında sıfırdan farklı olduğu için ' + texInline('h(n)') + ' yalnızca ' + texInline('n \\ge 1') + ' için saf homojen yapıdadır; ' + texInline('n=0') + ' noktasındaki farkı ' + texInline('A_0\\delta(n)') + ' taşır:',
          tex: 'h(n) = A_0\\,\\delta(n) + \\bigl(C_1\\lambda_1^n + C_2\\lambda_2^n\\bigr)u(n)'
        },
        {
          head: 'İlk üç örneğin h(0), h(1), h(2) doğrudan hesaplanması',
          note: 'Nedensel sıfır başlangıç koşulları (' + texInline('h(-1)=h(-2)=0') + ') ile fark denkleminden ilk 3 değer çıkarılır:',
          tex: '\\begin{aligned} h(0) &= 4(0) + 4(0) + \\delta(0) + 2\\delta(-2) = 1 \\\\ h(1) &= 4h(0) + 4(0) + \\delta(1) + 2\\delta(-1) = 4 \\\\ h(2) &= 4h(1) + 4h(0) + \\delta(2) + 2\\delta(0) = 16 + 4 + 2 = 22 \\end{aligned}'
        },
        {
          head: 'A₀ değerini n = 2 denkleminden çekme',
          note: texInline('h(n)') + ' yapısını ' + texInline('n=2') + ' anında fark denklemine koyduğumuzda ' + texInline('C_1\\lambda_1^n + C_2\\lambda_2^n') + ' kısmı homojen denklemi özdeş sıfırlar; geriye yalnızca ' + texInline('A_0\\delta(n-2)') + ' terimi kalır:',
          tex: '-4 A_0 \\delta(0) = 2\\delta(0) \\implies -4 A_0 = 2 \\implies A_0 = -\\frac{1}{2}'
        },
        {
          head: 'h(0) ve h(1) ile C₁, C₂ katsayılarını çözme',
          note: texInline('n=0') + ' denkleminden ' + texInline('C_1+C_2') + ', ' + texInline('n=1') + ' denkleminden ' + texInline('C_1-C_2') + ' elde edilip taraf tarafa toplanır:',
          tex: '\\begin{aligned} n=0 &: \\; -\\frac{1}{2} + C_1 + C_2 = 1 \\implies C_1 + C_2 = \\frac{3}{2} \\\\ n=1 &: \\; 2(C_1+C_2) + 2\\sqrt{2}(C_1-C_2) = 4 \\implies 3 + 2\\sqrt{2}(C_1-C_2) = 4 \\implies C_1 - C_2 = \\frac{\\sqrt{2}}{4} \\\\ C_1 &= \\frac{3}{4} + \\frac{\\sqrt{2}}{8}, \\qquad C_2 = \\frac{3}{4} - \\frac{\\sqrt{2}}{8} \\end{aligned}'
        },
        {
          head: 'Kapalı sonuç ve n = 2 sağlaması',
          note: texInline('\\lambda_1^2 = 12 + 8\\sqrt{2},\\; \\lambda_2^2 = 12 - 8\\sqrt{2}') + ' olduğundan ' + texInline('h(2) = \\frac{3}{4}(24) + \\frac{\\sqrt{2}}{8}(16\\sqrt{2}) = 18 + 4 = 22') + ' tam tutar:',
          tex: 'h(n) = -\\frac{1}{2}\\delta(n) + \\left[\\left(\\frac{3}{4}+\\frac{\\sqrt{2}}{8}\\right)(2+2\\sqrt{2})^n + \\left(\\frac{3}{4}-\\frac{\\sqrt{2}}{8}\\right)(2-2\\sqrt{2})^n\\right]u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S9 (L05)',
      title: 'Fark Denkleminden Durum Denklemleri (1. Yöntem + 2. Yöntem Detaylı)',
      promptHtml: texInline('n \\ge 0') + ' için verilen ' + texInline('y(n) - y(n-2) = x(n-1)') + ' fark denkleminin durum ve çıkış denklemlerini hem <strong>1. Yöntem</strong> hem de <strong>2. Yöntem (ara değişken ' + texInline('e[n]') + ')</strong> ile adım adım bulunuz.',
      promptTex: 'y(n) - y(n-2) = x(n-1)',
      hint: 'Eksik terimleri sıfır katsayıyla açık yazın: ' + texInline('y(n) + 0\\cdot y(n-1) - 1\\cdot y(n-2) = 0\\cdot x(n) + 1\\cdot x(n-1) + 0\\cdot x(n-2)') + '.',
      vizId: 'ss:exam-s9',
      steps: [
        {
          head: 'Standart form ve katsayıları eksiksiz okuma',
          note: 'En büyük gecikme ' + texInline('y(n-2)') + ' olduğu için sistem derecesi ' + texInline('N=2') + '\'dir (2 gecikme bloğu ve 2 durum değişkeni: ' + texInline('q_1, q_2') + '). ' + texInline('a_0 = 1') + ' olduğu için bölme gerekmez; görünmeyen terimlerin katsayıları 0 yazılır:',
          tex: 'y(n) + \\underbrace{0}_{a_1}y(n-1) + \\underbrace{(-1)}_{a_2}y(n-2) = \\underbrace{0}_{b_0}x(n) + \\underbrace{1}_{b_1}x(n-1) + \\underbrace{0}_{b_2}x(n-2)'
        },
        {
          head: '1. Yöntem — Doğrudan Matris Şablonu (Hızlı kontrol)',
          note: 'L05 şablonunda ' + texInline('A') + '\'nın son satırı ' + texInline('[-a_2,\\; -a_1]') + ', çıkış katsayıları ise ' + texInline('c_1 = b_2 - b_0 a_2') + ' ve ' + texInline('c_2 = b_1 - b_0 a_1') + ' formülünden gelir:',
          tex: '\\begin{aligned} A &= \\begin{bmatrix} 0 & 1 \\\\ -a_2 & -a_1 \\end{bmatrix} = \\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}, \\qquad B = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} \\\\ c_1 &= 0 - 0(-1) = 0, \\quad c_2 = 1 - 0(0) = 1, \\quad D = b_0 = 0 \\implies C = \\begin{bmatrix} 0 & 1 \\end{bmatrix} \\end{aligned}'
        },
        {
          head: '2. Yöntem (Adım 1) — Ara değişken e[n] denklemini yazma',
          note: 'Ezbere şablon yerine 2. yöntemde fark denkleminin sol tarafında ' + texInline('y \\to e') + ' yazılır, sağ taraf sadece ' + texInline('x(n)') + ' alınır ve ' + texInline('e[n]') + ' tek başına bırakılır:',
          tex: 'e[n] - e[n-2] = x(n) \\implies e[n] = x(n) + e[n-2]'
        },
        {
          head: '2. Yöntem (Adım 2) — Gecikme (z⁻¹) çıkışlarına q₁, q₂ atama',
          note: 'Blok diyagramda ' + texInline('e[n]') + ' işareti art arda 2 adet ' + texInline('z^{-1}') + ' gecikme bloğundan geçer: ilk gecikmenin çıkışı ' + texInline('e[n-1]') + ', ikinci gecikmenin çıkışı ' + texInline('e[n-2]') + ' olur. L05 standardına göre <strong>en sağdan sola</strong> doğru durum adları verilir:',
          tex: 'q_1(n) = e[n-2], \\qquad q_2(n) = e[n-1]'
        },
        {
          head: '2. Yöntem (Adım 3) — İndisleri 1 ileri alarak (n → n+1) durum denklemlerini türetme',
          note: 'Her iki atamada ' + texInline('n') + ' yerine ' + texInline('n+1') + ' yazılır: ' + texInline('q_1(n+1) = e[(n+1)-2] = e[n-1]') + ' zaten ' + texInline('q_2(n)') + '\'dir; ' + texInline('q_2(n+1) = e[n]') + ' yerine ise Adım 1\'deki ifade konur:',
          tex: '\\begin{aligned} q_1(n+1) &= e[n-1] = q_2(n) \\\\ q_2(n+1) &= e[n] = x(n) + e[n-2] = q_1(n) + x(n) \\end{aligned}'
        },
        {
          head: '2. Yöntem (Adım 4) — Çıkış denklemi y[n]\'nin türetilmesi',
          note: 'Orijinal fark denkleminin sağ tarafı ' + texInline('x(n-1)') + ' içinde ' + texInline('x \\to e') + ' yazılarak çıkış doğrudan ' + texInline('e') + ' cinsinden okunur. Burada ' + texInline('e[n-1]') + ' doğrudan ' + texInline('q_2(n)') + ' olduğu için ekstra yerine koymaya bile gerek kalmaz:',
          tex: 'y[n] = e[n-1] = q_2(n) = 0\\cdot q_1(n) + 1\\cdot q_2(n) + 0\\cdot x(n)'
        },
        {
          head: 'Matris sonucu ve sayısal sağlama',
          note: 'Her iki yöntem de aynı sonucu verir. Sağlama: ' + texInline('x(n)=\\delta(n)') + ' için ' + texInline('q(0)=[0,0]^T \\to y(0)=0,\\; q(1)=[0,1]^T \\to y(1)=1,\\; q(2)=[1,0]^T \\to y(2)=0') + ' orijinal denklemle özdeştir:',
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
      hint: texInline('x(n)=\\delta(n)') + ' ve ' + texInline('h(-1)=0') + ' koyarak ilk birkaç örneği (' + texInline('h(0), h(1), h(2), h(3)') + ') tek tek yazın; geometrik dizi örüntüsünü hemen göreceksiniz.',
      vizId: null,
      steps: [
        {
          head: 'Birim darbe girişi ile ilk örneklerin tek tek yazılması',
          note: 'Giriş ' + texInline('x(n) = \\delta(n)') + ' ve nedensellik gereği ' + texInline('h(-1)=0') + ' alınır. Sağ tarafta ' + texInline('\\delta(n-1)') + ' bulunduğu için sistem dürtüyü ilk kez ' + texInline('n=1') + ' anında görür:',
          tex: '\\begin{aligned} h(0) &= a\\,h(-1) + b\\,\\delta(-1) = 0 \\\\ h(1) &= a\\,h(0) + b\\,\\delta(0) = b \\\\ h(2) &= a\\,h(1) + b\\,\\delta(1) = b a \\\\ h(3) &= a\\,h(2) + b\\,\\delta(2) = b a^2 \\end{aligned}'
        },
        {
          head: 'Genel h(n) ifadesini çıkarma',
          note: 'Örüntüden görüldüğü gibi dizi ' + texInline('n=1') + '\'de başlar ve her adımda ' + texInline('a') + ' ile çarpılır:',
          tex: 'h(n) = b\\,a^{n-1}\\,u(n-1)'
        },
        {
          head: 'Sonsuz geometrik seri toplamını 1\'e eşitleme',
          note: 'Toplamın sonlu (1) çıkabilmesi için sistem kararlı yani ' + texInline('|a| < 1') + ' olmalıdır. ' + texInline('k = n - 1') + ' değişken değişimiyle toplam sıfırdan başlatılır:',
          tex: '\\sum_{n=1}^{\\infty} b\\,a^{n-1} = b \\sum_{k=0}^{\\infty} a^k = \\frac{b}{1 - a} = 1 \\implies b = 1 - a \\quad (|a| < 1)'
        }
      ]
    },
    {
      category: 'l04',
      source: 'Slayt L04 · Örnek 1, 4, 8 & 12',
      title: '1. Derece Sistem: Doğal (y_d), Özel (y_ö), Zorlanmış (y_z), Tam Çözüm ve h(n)',
      promptHtml: 'L04 slaytlarının 1. temel sistemi: ' + texInline('y(n) + a\\,y(n-1) = x(n)') + ' fark denklemi için genel ' + texInline('y(-1)') + ' başlangıç koşulu ve ' + texInline('x(n) = u(n)') + ' girişiyle ' + texInline('y_d(n), y_{\\text{ö}}(n), y_z(n), y_t(n)') + ' ve birim darbe cevabı ' + texInline('h(n)') + '\'yi bulunuz (S. 28–34, 60–71, 120–131, 190–197).',
      promptTex: 'y(n) + a\\,y(n-1) = x(n), \\qquad x(n) = u(n)',
      hint: 'Karakteristik kök ' + texInline('\\lambda = -a') + '\'dır. ' + texInline('-a \\neq 1') + ' iken ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' seçilir; ' + texInline('h(n)') + ' için ' + texInline('x(n)=\\delta(n)') + ' ve ' + texInline('h(-1)=0') + ' alınır.',
      vizId: 'de:l04-ex8',
      steps: [
        {
          head: 'Örnek 1 (S. 28–34) — Doğal çözüm y_d(n)',
          note: 'Giriş sıfırlanır (' + texInline('x(n)=0') + '): ' + texInline('\\lambda + a = 0 \\implies \\lambda = -a') + '. ' + texInline('n=0') + ' için ' + texInline('y_d(0) = -a y(-1) = C_1') + ':',
          tex: 'y_d(n) = -a\\,y(-1)(-a)^n = y(-1)(-a)^{n+1} u(n)'
        },
        {
          head: 'Örnek 4 (S. 60–71) — Özel çözüm y_ö(n)',
          note: texInline('-a \\neq 1') + ' durumunda ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' seçilir ve ' + texInline('n \\ge 1') + ' için denkleme yerleştirilir (not: ' + texInline('-a=1') + ' olsaydı kök çakışmasından ' + texInline('Kn u(n)') + ' gerekirdi):',
          tex: 'K + aK = 1 \\implies K = \\frac{1}{a+1} \\implies y_{\\text{ö}}(n) = \\frac{1}{a+1}u(n)'
        },
        {
          head: 'Örnek 8 (S. 120–131) — Zorlanmış çözüm y_z(n) ve Tam çözüm y_t(n)',
          note: texInline('y(-1)=0') + ' ile ' + texInline('y_z(0) = x(0) = 1 = C_2 + \\frac{1}{a+1} \\implies C_2 = \\frac{a}{a+1}') + '. Doğal + zorlanmış toplamı:',
          tex: '\\begin{aligned} y_z(n) &= \\left(\\frac{a}{a+1}(-a)^n + \\frac{1}{a+1}\\right)u(n) \\\\[4pt] y_t(n) &= \\left(\\left(y(-1) - \\frac{1}{a+1}\\right)(-a)^{n+1} + \\frac{1}{a+1}\\right)u(n) \\end{aligned}'
        },
        {
          head: 'Örnek 12 (S. 190–197) — Birim darbe cevabı h(n)',
          note: texInline('x(n)=\\delta(n)') + ' ve ' + texInline('h(-1)=0') + ' ile ' + texInline('h(0) = \\delta(0) = 1 = C_3') + ':',
          tex: 'h(n) = (-a)^n u(n)'
        }
      ]
    },
    {
      category: 'l04',
      source: 'Slayt L04 · Örnek 2, 5, 9 & 13',
      title: '2. Derece Sistem 1: y(n) − 2y(n−1) − 3y(n−2) = 10u(n) Tam Çözüm ve h(n)',
      promptHtml: 'L04 slaytlarının 2. temel sistemi: ' + texInline('y(n) - 2y(n-1) - 3y(n-2) = x(n)') + ' için ' + texInline('y(-1) = y(-2) = 2') + ' ve ' + texInline('x(n) = 10u(n)') + ' ile ' + texInline('y_d, y_{\\text{ö}}, y_z, y_t') + ' ve ' + texInline('h(n)') + '\'yi bulunuz (S. 35–45, 72–83, 132–147, 198–210).',
      promptTex: 'y(n) - 2y(n-1) - 3y(n-2) = 10u(n), \\qquad y(-1) = y(-2) = 2',
      hint: 'Karakteristik kökler ' + texInline('\\lambda_1 = -1,\\; \\lambda_2 = 3') + '. Giriş ' + texInline('10\\cdot 1^n u(n)') + ' köklerle çakışmadığı için ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' seçilir.',
      vizId: 'de:l04-ex9',
      steps: [
        {
          head: 'Örnek 2 (S. 35–45) — Karakteristik kökler ve Doğal çözüm y_d(n)',
          note: texInline('\\lambda^2 - 2\\lambda - 3 = (\\lambda+1)(\\lambda-3) = 0 \\implies \\lambda_1=-1,\\; \\lambda_2=3') + '. Homojen denklemden ' + texInline('y_d(0) = 2(2)+3(2) = 10') + ' ve ' + texInline('y_d(1) = 2(10)+3(2) = 26') + ':',
          tex: 'C_1 + C_2 = 10, \\quad -C_1 + 3C_2 = 26 \\implies C_1 = 1,\\; C_2 = 9 \\implies y_d(n) = \\bigl((-1)^n + 9(3)^n\\bigr)u(n)'
        },
        {
          head: 'Örnek 5 (S. 72–83) — Özel çözüm y_ö(n)',
          note: 'Taban ' + texInline('B=1') + ' köklerden farklıdır; ' + texInline('y_{\\text{ö}}(n) = K u(n)') + ' için ' + texInline('n \\ge 2') + ':',
          tex: 'K - 2K - 3K = 10 \\implies -4K = 10 \\implies K = -\\frac{5}{2} \\implies y_{\\text{ö}}(n) = -\\frac{5}{2}u(n)'
        },
        {
          head: 'Örnek 9 (S. 132–147) — Zorlanmış çözüm y_z(n) ve Tam çözüm y_t(n)',
          note: texInline('y(-1)=y(-2)=0') + ' ile ' + texInline('y_z(0) = 10') + ', ' + texInline('y_z(1) = 2(10) + 10 = 30') + '. ' + texInline('y_z(n) = C_3(-1)^n + C_4(3)^n - \\frac{5}{2}') + ' eşleştirilerek ' + texInline('C_3 = \\frac{5}{4},\\; C_4 = \\frac{45}{4}') + ':',
          tex: '\\begin{aligned} y_z(n) &= \\left(\\frac{5}{4}(-1)^n + \\frac{45}{4}(3)^n - \\frac{5}{2}\\right)u(n) \\\\[4pt] y_t(n) &= y_d(n) + y_z(n) = \\left(\\frac{9}{4}(-1)^n + \\frac{81}{4}(3)^n - \\frac{5}{2}\\right)u(n) \\end{aligned}'
        },
        {
          head: 'Örnek 13 (S. 198–210) — Birim darbe cevabı h(n)',
          note: texInline('x(n)=\\delta(n),\\; h(-1)=h(-2)=0') + ' ile ' + texInline('h(0)=1,\\; h(1)=2(1)+0=2') + ':',
          tex: 'C_5 + C_6 = 1, \\quad -C_5 + 3C_6 = 2 \\implies C_5 = \\frac{1}{4},\\; C_6 = \\frac{3}{4} \\implies h(n) = \\left(\\frac{1}{4}(-1)^n + \\frac{3}{4}(3)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'l04',
      source: 'Slayt L04 · Örnek 6, 10 & 14',
      title: '2. Derece Sistem 2: Çakışmasız Üstel Giriş (2ⁿu(n)) ve Birim Darbe Cevabı h(n)',
      promptHtml: texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sisteminin ' + texInline('y(-1)=5,\\; y(-2)=0') + ' ve ' + texInline('x(n)=2^n u(n)') + ' için özel, zorlanmış, tam çözümlerini (Örnek 6 & 10) ve birim darbe cevabı ' + texInline('h(n)') + '\'yi (Örnek 14) bulunuz.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1), \\qquad x(n) = 2^n u(n)',
      hint: 'Kökler ' + texInline('-1, 4') + ' ve giriş tabanı ' + texInline('2') + ' farklı olduğundan ' + texInline('y_{\\text{ö}}(n) = K(2)^n u(n)') + ' seçilir; ' + texInline('h(1)') + ' hesabında ' + texInline('2\\delta(0)=2') + ' unutulmamalıdır!',
      vizId: 'de:l04-ex10',
      steps: [
        {
          head: 'Örnek 6 (S. 84–96) — Özel çözüm y_ö(n)',
          note: texInline('B=2 \\notin \\{-1, 4\\}') + ' olduğundan ' + texInline('y_{\\text{ö}}(n) = K(2)^n u(n)') + ' denkleme yerleştirilip ' + texInline('2^{n-2}') + ' parantezine alınır:',
          tex: 'K\\cdot 2^{n-2}(4 - 6 - 4) = 2^{n-1}(2 + 2) = 2^{n-2}\\cdot 8 \\implies -6K = 8 \\implies K = -\\frac{4}{3} \\implies y_{\\text{ö}}(n) = -\\frac{4}{3}(2)^n u(n)'
        },
        {
          head: 'Örnek 10 (S. 148–162) — Zorlanmış ve Tam çözüm',
          note: 'Sıfır başlangıçla ' + texInline('y_z(0) = 1,\\; y_z(1) = 3(1) + 2^1 + 2(2^0) = 7') + '. ' + texInline('C_3+C_4-\\frac{4}{3}=1') + ' ve ' + texInline('-C_3+4C_4-\\frac{8}{3}=7') + ' çözülünce ' + texInline('C_3=-\\frac{1}{15},\\; C_4=\\frac{12}{5}') + '. Doğal çözüm (' + texInline('y_d = -(-1)^n + 16(4)^n') + ') eklenince:',
          tex: '\\begin{aligned} y_z(n) &= \\left(-\\frac{1}{15}(-1)^n + \\frac{12}{5}(4)^n - \\frac{4}{3}(2)^n\\right)u(n) \\\\[4pt] y_t(n) &= \\left(-\\frac{16}{15}(-1)^n + \\frac{92}{5}(4)^n - \\frac{4}{3}(2)^n\\right)u(n) \\end{aligned}'
        },
        {
          head: 'Örnek 14 (S. 211–224) — Birim darbe cevabı h(n)',
          note: texInline('x(n)=\\delta(n)') + ' ve ' + texInline('h(-1)=h(-2)=0') + ' ile ' + texInline('h(0)=1') + ' ve ' + texInline('h(1) = 3h(0) + \\delta(1) + 2\\delta(0) = 3 + 2 = 5') + ':',
          tex: 'C_5 + C_6 = 1, \\quad -C_5 + 4C_6 = 5 \\implies C_5 = -\\frac{1}{5},\\; C_6 = \\frac{6}{5} \\implies h(n) = \\left(-\\frac{1}{5}(-1)^n + \\frac{6}{5}(4)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'l04',
      source: 'Slayt L04 · Örnek 3, 7 & 11',
      title: 'Kök Çakışmalı Üstel Giriş — y_d(n), y_ö(n), y_z(n) ve y_t(n)',
      promptHtml: 'L04 slaytlarının en kritik örneği: ' + texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sistemine karakteristik kökle çakışan ' + texInline('x(n) = 4^n u(n)') + ' girişi uygulandığında (' + texInline('y(-1)=5,\\; y(-2)=0') + ') tüm çözüm adımlarını bulunuz.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1), \\qquad x(n) = 4^n u(n)',
      hint: texInline('\\lambda_1 = -1,\\; \\lambda_2 = 4') + ' olduğundan giriş ' + texInline('4^n') + ' ile çakışır; ' + texInline('y_{\\text{ö}}(n) = K n 4^n u(n)') + ' seçip ' + texInline('4^{n-2}') + ' parantezine alın.',
      vizId: 'de:l04-ex11',
      steps: [
        {
          head: 'Karakteristik kökler (Slayt Örnek 3)',
          note: 'Homojen denklemde ' + texInline('y(n)=\\lambda^n') + ' yazılır ve çarpanlara ayrılır:',
          tex: '\\lambda^2 - 3\\lambda - 4 = (\\lambda + 1)(\\lambda - 4) = 0 \\implies \\lambda_1 = -1, \\quad \\lambda_2 = 4'
        },
        {
          head: 'Doğal çözüm y_d(n) (x(n) = 0, y(-1)=5, y(-2)=0)',
          note: 'Önce ' + texInline('y_d(0) = 3(5) + 4(0) = 15') + ' ve ' + texInline('y_d(1) = 3(15) + 4(5) = 65') + ' hesaplanır, sonra ' + texInline('C_1(-1)^n + C_2(4)^n') + ' ile eşleştirilir:',
          tex: '\\begin{aligned} C_1 + C_2 &= 15, \\quad -C_1 + 4C_2 = 65 \\implies 5C_2 = 80 \\implies C_2 = 16,\\; C_1 = -1 \\\\ y_d(n) &= \\bigl(-(-1)^n + 16(4)^n\\bigr)u(n) \\end{aligned}'
        },
        {
          head: 'Özel çözüm y_ö(n) (Slayt Örnek 7 — Kök çakışması)',
          note: 'Giriş tabanı ' + texInline('B = 4') + ', kök ' + texInline('\\lambda_2 = 4') + ' ile çakıştığından ' + texInline('y_{\\text{ö}}(n) = K n 4^n u(n)') + ' seçilir. ' + texInline('n \\ge 2') + ' için denkleme koyup iki tarafı en küçük üs olan ' + texInline('4^{n-2}') + ' parantezine alırız; ' + texInline('n') + '\'li terimler birbirini götürür:',
          tex: '\\begin{aligned} K\\cdot 4^{n-2}\\bigl[16n - 12(n-1) - 4(n-2)\\bigr] &= 4^{n-1}(4 + 2) = 4^{n-2}\\cdot 24 \\\\ K\\bigl[(16 - 12 - 4)n + (12 + 8)\\bigr] &= 24 \\implies 20K = 24 \\implies K = \\frac{6}{5} \\\\ y_{\\text{ö}}(n) &= \\frac{6}{5} n (4)^n u(n) \\end{aligned}'
        },
        {
          head: 'Zorlanmış çözüm y_z(n) için başlangıç örnekleri (y(-1)=y(-2)=0)',
          note: 'Sıfır başlangıçla tam fark denkleminden ' + texInline('y_z(0)') + ' ve ' + texInline('y_z(1)') + ' bulunur (sağ taraftaki ' + texInline('2x(n-1)') + ' terimine dikkat!):',
          tex: '\\begin{aligned} y_z(0) &= 3(0) + 4(0) + 4^0 u(0) + 2(0) = 1 \\\\ y_z(1) &= 3y_z(0) + 4(0) + 4^1 u(1) + 2\\cdot 4^0 u(0) = 3 + 4 + 2 = 9 \\end{aligned}'
        },
        {
          head: 'C₃ ve C₄ katsayılarının çözülmesi (Slayt Örnek 11)',
          note: texInline('y_z(n) = \\bigl(C_3(-1)^n + C_4(4)^n + \\frac{6}{5}n 4^n\\bigr)u(n)') + ' içine ' + texInline('n=0') + ' ve ' + texInline('n=1') + ' yazılır:',
          tex: '\\begin{aligned} n=0 &: \\; C_3 + C_4 = 1 \\\\ n=1 &: \\; -C_3 + 4C_4 + \\frac{24}{5} = 9 \\implies -C_3 + 4C_4 = \\frac{21}{5} \\\\ 5C_4 &= \\frac{26}{5} \\implies C_4 = \\frac{26}{25}, \\qquad C_3 = 1 - \\frac{26}{25} = -\\frac{1}{25} \\end{aligned}'
        },
        {
          head: 'Tam çözüm y_t(n) = y_d(n) + y_z(n)',
          note: 'Aynı tabanlı terimler birleştirilir: ' + texInline('-1 - \\frac{1}{25} = -\\frac{26}{25}') + ' ve ' + texInline('16 + \\frac{26}{25} = \\frac{426}{25}') + ':',
          tex: 'y_t(n) = \\left(-\\frac{26}{25}(-1)^n + \\frac{426}{25}(4)^n + \\frac{6}{5}n(4)^n\\right)u(n)'
        }
      ]
    },
    {
      category: 'l05',
      source: 'Slayt L05 · Örnek 1',
      title: 'Basit Fark Denkleminden Durum Denklemleri ve Diyagram (1. ve 2. Yöntem)',
      promptHtml: 'L05 slaytlarının ilk tam örneği (S. 53–92): ' + texInline('y(n) - 2y(n-1) - 3y(n-2) = x(n)') + ' sisteminin durum denklemlerini <strong>2. Yöntem (' + texInline('e[n]') + ' ara değişkeni)</strong> ile adım adım türetiniz ve 1. Yöntemle doğrulayınız.',
      promptTex: 'y(n) - 2y(n-1) - 3y(n-2) = x(n)',
      hint: 'Sağ tarafta yalnızca ' + texInline('x(n)') + ' bulunduğu için ' + texInline('y[n] = e[n]') + ' çıkar; yani ' + texInline('y[n]') + ' doğrudan ' + texInline('q_2(n+1)') + ' düğümüne eşittir.',
      vizId: 'ss:l05-ex1',
      steps: [
        {
          head: 'Parametreleri belirleme (a₀ = 1, N = 2)',
          note: 'Sistem 2. dereceden olduğu için 2 adet ' + texInline('z^{-1}') + ' gecikme elemanı ve 2 durum değişkeni (' + texInline('q_1, q_2') + ') kullanılacaktır:',
          tex: 'a_1 = -2, \\quad a_2 = -3, \\quad b_0 = 1, \\quad b_1 = 0, \\quad b_2 = 0'
        },
        {
          head: '2. Yöntem (Adım 1) — Ara değişken e[n] denklemi',
          note: 'Sol tarafta ' + texInline('y \\to e') + ', sağ tarafta yalnız ' + texInline('x(n)') + ' yazılıp ' + texInline('e[n]') + ' yalnız bırakılır (eksi işaretler karşıya artı geçer!):',
          tex: 'e[n] - 2e[n-1] - 3e[n-2] = x(n) \\implies e[n] = x(n) + 2e[n-1] + 3e[n-2]'
        },
        {
          head: '2. Yöntem (Adım 2) — Gecikme çıkışlarını q₁, q₂ olarak isimlendirme',
          note: texInline('e[n] \\xrightarrow{z^{-1}} e[n-1] \\xrightarrow{z^{-1}} e[n-2]') + ' zincirinde en gecikmeli çıkış ' + texInline('q_1') + ', bir önceki ' + texInline('q_2') + ' seçilir:',
          tex: 'q_1(n) = e[n-2], \\qquad q_2(n) = e[n-1]'
        },
        {
          head: '2. Yöntem (Adım 3) — n → n+1 kaydırması ile durum denklemleri',
          note: texInline('q_1(n+1)') + ' doğrudan ' + texInline('e[n-1] = q_2(n)') + ' olur; ' + texInline('q_2(n+1) = e[n]') + ' içine ise Adım 1\'deki ifade yerleştirilir:',
          tex: '\\begin{aligned} q_1(n+1) &= q_2(n) \\\\ q_2(n+1) &= e[n] = 3q_1(n) + 2q_2(n) + x(n) \\end{aligned}'
        },
        {
          head: '2. Yöntem (Adım 4) — Çıkış denklemi y[n] ve yerine koyma',
          note: 'Orijinal sağ taraf yalnız ' + texInline('1\\cdot x(n)') + ' olduğundan ' + texInline('y[n] = e[n]') + ' yazılır. Ancak çıkış denkleminde ' + texInline('e[n]') + ' kalamaz; sadece ' + texInline('q_1(n), q_2(n), x(n)') + ' cinsinden yazmak için Adım 1 tekrar yerine konur:',
          tex: 'y[n] = e[n] = 3q_1(n) + 2q_2(n) + x(n)'
        },
        {
          head: 'Matris formu ve 1. Yöntemle doğrulama',
          note: '1. Yöntem kontrolü: ' + texInline('c_1 = b_2 - b_0 a_2 = 0 - 1(-3) = 3') + ', ' + texInline('c_2 = b_1 - b_0 a_1 = 0 - 1(-2) = 2') + ', ' + texInline('D = b_0 = 1') + ' — birebir aynı!',
          tex: '\\begin{bmatrix} q_1(n+1) \\\\ q_2(n+1) \\end{bmatrix} = \\begin{bmatrix} 0 & 1 \\\\ 3 & 2 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} x(n), \\qquad y[n] = \\begin{bmatrix} 3 & 2 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + x(n)'
        }
      ]
    },
    {
      category: 'l05',
      source: 'Slayt L05 · Örnek 2',
      title: 'Gecikmeli Girişli Fark Denkleminden Durum Denklemleri (2. Yöntem Detaylı)',
      promptHtml: 'L05 slaytlarının 2. ana örneği (S. 93–125): ' + texInline('y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)') + ' sisteminin durum matrislerini ve blok diyagram bağlantılarını <strong>hem 1. hem 2. yöntemle</strong> adım adım çıkarınız.',
      promptTex: 'y(n) - 3y(n-1) - 4y(n-2) = x(n) + 2x(n-1)',
      hint: '2. Yöntemde ' + texInline('y[n] = e[n] + 2e[n-1]') + ' yazdıktan sonra ' + texInline('e[n]') + ' açılımından gelen ' + texInline('3q_2(n)') + ' ile ' + texInline('2e[n-1] = 2q_2(n)') + ' toplanarak ' + texInline('5q_2(n)') + ' verir!',
      vizId: 'ss:l05-ex2',
      steps: [
        {
          head: 'Katsayıları okuma (a₀ = 1, N = 2)',
          note: 'Sol taraftaki geri besleme katsayıları ve sağ taraftaki giriş katsayıları açıkça listelenir:',
          tex: 'a_1 = -3, \\quad a_2 = -4, \\quad b_0 = 1, \\quad b_1 = 2, \\quad b_2 = 0'
        },
        {
          head: '2. Yöntem (Adım 1) — Ara değişken e[n] denklemini kurma',
          note: 'Sağ taraftaki ' + texInline('2x(n-1)') + ' şimdilik bir kenara bırakılır; yalnız sol taraf katsayılarıyla ara sistem ' + texInline('e[n] - 3e[n-1] - 4e[n-2] = x(n)') + ' yazılır ve ' + texInline('e[n]') + ' yalnız bırakılır:',
          tex: 'e[n] = x(n) + 3e[n-1] + 4e[n-2]'
        },
        {
          head: '2. Yöntem (Adım 2) — Durum değişkenlerini atama',
          note: 'İki gecikme bloğunun (' + texInline('z^{-1}') + ') çıkışlarına sağdan sola durum adları atanır:',
          tex: 'q_1(n) = e[n-2], \\qquad q_2(n) = e[n-1]'
        },
        {
          head: '2. Yöntem (Adım 3) — Durum denklemleri (q₁(n+1) ve q₂(n+1))',
          note: 'Her iki ifadeyi 1 adım ileri kaydırıp ' + texInline('e[n]') + ' yerine Adım 1\'i yazarak ' + texInline('A') + ' ve ' + texInline('B') + ' matrislerini elde ederiz:',
          tex: '\\begin{aligned} q_1(n+1) &= e[n-1] = q_2(n) \\\\ q_2(n+1) &= e[n] = 4q_1(n) + 3q_2(n) + x(n) \\end{aligned}'
        },
        {
          head: '2. Yöntem (Adım 4) — Çıkış denklemi y[n]\'de benzer terimleri toplama',
          note: 'Şimdi kenara bıraktığımız sağ tarafı (' + texInline('x(n) + 2x(n-1)') + ') ara değişken ' + texInline('e') + ' cinsinden yazıp ' + texInline('e[n]') + ' ifadesini yerine yerleştiriyoruz. ' + texInline('q_2(n)') + ' terimlerinin nasıl ' + texInline('3 + 2 = 5') + ' olduğuna dikkat edin:',
          tex: '\\begin{aligned} y[n] &= e[n] + 2e[n-1] \\\\ &= \\bigl(x(n) + 3e[n-1] + 4e[n-2]\\bigr) + 2e[n-1] \\\\ &= 4\\underbrace{e[n-2]}_{q_1(n)} + (3+2)\\underbrace{e[n-1]}_{q_2(n)} + x(n) = 4q_1(n) + 5q_2(n) + x(n) \\end{aligned}'
        },
        {
          head: '1. Yöntemle hızlı doğrulama ve matris sonucu',
          note: '1. Yöntem şablonuyla kontrol: ' + texInline('c_1 = b_2 - b_0 a_2 = 0 - 1(-4) = 4') + ', ' + texInline('c_2 = b_1 - b_0 a_1 = 2 - 1(-3) = 5') + ', ' + texInline('D = b_0 = 1') + '. Diyagramda giriş toplayıcısına ' + texInline('q_2') + '\'den ' + texInline('3') + ' ve ' + texInline('q_1') + '\'den ' + texInline('4') + ' geri beslenir; çıkış toplayıcısına ise ' + texInline('q_1') + '\'den ' + texInline('4') + ', ' + texInline('q_2') + '\'den ' + texInline('5') + ' ve ' + texInline('x[n]') + '\'den ' + texInline('1') + ' ileri beslenir:',
          tex: '\\begin{bmatrix} q_1(n+1) \\\\ q_2(n+1) \\end{bmatrix} = \\begin{bmatrix} 0 & 1 \\\\ 4 & 3 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} x(n), \\qquad y[n] = \\begin{bmatrix} 4 & 5 \\end{bmatrix} \\begin{bmatrix} q_1(n) \\\\ q_2(n) \\end{bmatrix} + [1]\\,x(n)'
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
