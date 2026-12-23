/* ==========================================================================
   Formül Kağıdı (formulas.html) — SinyalLab.FormulasPage
   Pure exam-ready essential formulas grouped by unit, zero fluff.
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { tex, texInline } = SL.Math;

  const FORMULA_GROUPS = [
    {
      id: 'f-l01',
      label: 'L01 · Temel İşaretler',
      title: '1. L01 — Temel İşaretler, Euler ve Ayrık Periyodiklik',
      items: [
        {
          tag: 'BİRİM DARBE & BASAMAK',
          tex: '\\delta[n] = u[n] - u[n-1], \\qquad u[n] = \\sum_{k=0}^{\\infty} \\delta[n-k] = \\sum_{k=-\\infty}^{n} \\delta[k]',
          sub: 'Birim darbe ile ayrıştırma: ' + texInline('x[n] = \\sum_{k=-\\infty}^{\\infty} x[k]\\,\\delta[n-k]'),
          fullSpan: true
        },
        {
          tag: 'AYRIK PERİYODİKLİK',
          tex: 'N = \\frac{2\\pi}{\\omega_0}\\,k \\in \\mathbb{Z}^+',
          sub: 'Toplam işaret: ' + texInline('N = \\operatorname{EKOK}(N_1, N_2)') + ' • Sabit işaret: ' + texInline('N = 1')
        },
        {
          tag: 'EULER ÖZDEŞLİKLERİ',
          tex: '\\cos\\theta = \\frac{e^{j\\theta}+e^{-j\\theta}}{2}, \\qquad \\sin\\theta = \\frac{e^{j\\theta}-e^{-j\\theta}}{2j}',
          sub: texInline('e^{\\pm j\\theta} = \\cos\\theta \\pm j\\sin\\theta, \\quad \\sigma + j\\omega = r e^{j\\theta}')
        }
      ]
    },
    {
      id: 'f-l02',
      label: 'L02 · Sistem Özellikleri',
      title: '2. L02 — Temel Sistem Özellikleri Koşulları',
      items: [
        {
          tag: 'DOĞRUSALLIK (SÜPERPOZİSYON)',
          tex: '\\mathbf{T}\\{a x_1[n] + b x_2[n]\\} = a\\mathbf{T}\\{x_1[n]\\} + b\\mathbf{T}\\{x_2[n]\\}',
          sub: 'Gerekli koşul (hızlı eleme): ' + texInline('\\mathbf{T}\\{0\\} = 0')
        },
        {
          tag: 'ZAMANLA DEĞİŞMEZLİK',
          tex: '\\mathbf{T}\\{x[n - k]\\} = y[n - k]',
          sub: 'Giriş ' + texInline('k') + ' kayınca çıkış da birebir ' + texInline('k') + ' kaymalıdır.'
        },
        {
          tag: 'BIBO KARARLILIK',
          tex: '\\forall n,\\;|x[n]| < N \\implies \\forall n,\\;|y[n]| < M',
          sub: 'Sınırlı girişe sınırlı çıkış (Bounded-Input Bounded-Output).'
        },
        {
          tag: 'NEDENSELLİK & HAFIZA',
          tex: '\\text{Nedensel: yalnızca } x[n], x[n-1], \\dots \\quad|\\quad \\text{Hafızasız: yalnız } x[n]',
          sub: 'Ters çevrilebilirlik: ' + texInline('y[n]') + '\'den ' + texInline('x[n]') + ' tekil olarak elde edilebilmeli.'
        }
      ]
    },
    {
      id: 'f-l03',
      label: 'L03 · Konvolüsyon & DZD',
      title: '3. L03 — Ayrık Konvolüsyon, Geometrik Seriler ve DZD Testleri',
      items: [
        {
          tag: 'KONVOLÜSYON TOPLAMI',
          tex: 'y[n] = x[n] * h[n] = \\sum_{k=-\\infty}^{\\infty} x[k]\\,h[n-k] = \\sum_{k=-\\infty}^{\\infty} h[k]\\,x[n-k]',
          sub: 'Birim darbe cevabı: ' + texInline('h[n] = \\mathbf{T}\\{\\delta[n]\\}') + ' • Öteleme: ' + texInline('x[n] * \\delta[n-n_0] = x[n-n_0]'),
          fullSpan: true
        },
        {
          tag: 'DZD HAFIZA, NEDENSELLİK VE KARARLILIK',
          tex: '\\begin{aligned} \\text{Hafızasız} &\\iff h[n] = A\\,\\delta[n] \\\\[3pt] \\text{Nedensel} &\\iff h[n] = 0 \\quad (\\forall n < 0) \\\\[3pt] \\text{Kararlı} &\\iff \\sum_{n=-\\infty}^{\\infty} |h[n]| < \\infty \\end{aligned}',
          sub: 'Doğrudan ' + texInline('h[n]') + ' üzerinden karar verilir.'
        },
        {
          tag: 'GEOMETRİK SERİ TOPLAMLARI',
          tex: '\\begin{aligned} \\sum_{k=0}^{N} r^k &= \\frac{1 - r^{N+1}}{1 - r} &&(r \\neq 1) \\\\[4pt] \\sum_{k=m}^{N} r^k &= \\frac{r^m - r^{N+1}}{1 - r} &&(r \\neq 1) \\\\[4pt] \\sum_{k=0}^{\\infty} r^k &= \\frac{1}{1 - r} &&(|r| < 1) \\end{aligned}',
          sub: 'Konvolüsyon toplamlarının %90\'ında kullanılır.'
        },
        {
          tag: 'PARALEL & KASKAT BAĞLANTI',
          tex: 'h_{\\text{paralel}}[n] = h_1[n] + h_2[n], \\qquad h_{\\text{kaskat}}[n] = h_1[n] * h_2[n]',
          sub: 'Dağılma, birleşme ve değişme özellikleri.',
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l04',
      label: 'L04 · Fark Denklemleri',
      title: '4. L04 — Fark Denklemleri (Doğal, Özel, Zorlanmış, Tam & h[n])',
      items: [
        {
          tag: 'GENEL FARK DENKLEMİ & TAM ÇÖZÜM',
          tex: 'a_0 y[n] + a_1 y[n-1] + \\cdots + a_N y[n-N] = b_0 x[n] + \\cdots + b_M x[n-M], \\qquad y_t[n] = y_d[n] + y_z[n]',
          sub: texInline('y_d[n]') + ': giriş sıfır (' + texInline('x=0') + ') • ' + texInline('y_z[n]') + ': başlangıç koşulları sıfır (' + texInline('y[-k]=0') + ')',
          fullSpan: true
        },
        {
          tag: 'KARAKTERİSTİK DENKLEM & DOĞAL YAPILAR',
          tex: '\\begin{aligned} &a_0\\lambda^N + a_1\\lambda^{N-1} + \\cdots + a_N = 0 \\\\[4pt] y_d[n] &= \\begin{cases} C_1\\lambda_1^n + C_2\\lambda_2^n, & \\lambda_1 \\neq \\lambda_2 \\\\ (C_1 + C_2 n)\\lambda^n, & \\lambda_1 = \\lambda_2 \\end{cases} \\end{aligned}',
          sub: 'Kararlılık: ' + texInline('|\\lambda_i| < 1')
        },
        {
          tag: 'ÖZEL ÇÖZÜM VE KÖK ÇAKIŞMASI',
          tex: '\\begin{aligned} x[n] = A B^n u[n] &\\implies y_{\\text{ö}}[n] = K B^n u[n] \\\\[3pt] B = \\lambda_i \\text{ (tek kök)} &\\implies y_{\\text{ö}}[n] = K n B^n u[n] \\\\[3pt] B = \\lambda_{1,2} \\text{ (çift kök)} &\\implies y_{\\text{ö}}[n] = K n^2 B^n u[n] \\end{aligned}',
          sub: texInline('x[n]=Au[n]') + ' için ' + texInline('B=1') + ' alınır.'
        }
      ]
    },
    {
      id: 'f-l05',
      label: 'L05 · Durum Denklemleri',
      title: '5. L05 — Durum Denklemleri (Direct Form II Kanonik Matrisler)',
      items: [
        {
          tag: 'DURUM VE ÇIKIŞ DENKLEMİ',
          tex: 'q(n+1) = A\\,q(n) + B\\,x(n), \\qquad y[n] = C\\,q(n) + D\\,x(n)',
          sub: 'Önce ' + texInline('a_0 = 1') + ' olacak şekilde fark denklemini normalize edin.',
          fullSpan: true
        },
        {
          tag: '2. DERECE KANONİK MATRİSLER (N = 2)',
          tex: 'A = \\begin{bmatrix} 0 & 1 \\\\ -a_2 & -a_1 \\end{bmatrix}, \\quad B = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}, \\quad C = \\begin{bmatrix} b_2 - b_0 a_2 & b_1 - b_0 a_1 \\end{bmatrix}, \\quad D = \\begin{bmatrix} b_0 \\end{bmatrix}',
          sub: '2. Yöntem: ' + texInline('q_1(n) = e[n-2],\\; q_2(n) = e[n-1],\\; e[n] = x[n]-a_1 e[n-1]-a_2 e[n-2]'),
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l06',
      label: 'L06–07 · z-Dönüşümü',
      title: '6. L06–L07 — z-Dönüşümü Tanımı, Temel Çiftler ve 6 Özellik',
      items: [
        {
          tag: 'İKİ YANLI z-DÖNÜŞÜMÜ & TEMEL ÜSTEL ÇİFTLER',
          tex: '\\begin{aligned} X(z) &= \\sum_{n=-\\infty}^{\\infty} x(n)\\,z^{-n} \\\\[4pt] \\alpha^n u(n) &\\leftrightarrow \\frac{1}{1 - \\alpha z^{-1}} \\;(|z| > |\\alpha|), \\qquad -\\beta^n u(-n-1) \\leftrightarrow \\frac{1}{1 - \\beta z^{-1}} \\;(|z| < |\\beta|) \\end{aligned}',
          sub: 'Birim darbe: ' + texInline('\\delta(n) \\leftrightarrow 1') + ' • Ötelenmiş darbe: ' + texInline('\\delta(n-k) \\leftrightarrow z^{-k}'),
          fullSpan: true
        },
        {
          tag: 'ÖTELEME, ÖLÇEKLEME VE TERS ÇEVİRME',
          tex: '\\begin{aligned} x(n-k) &\\leftrightarrow z^{-k} X(z) \\\\[3pt] a^n x(n) &\\leftrightarrow X(a^{-1}z) \\\\[3pt] x(-n) &\\leftrightarrow X(z^{-1}) \\end{aligned}',
          sub: 'YB ölçeklemede ' + texInline('|a|') + ' ile çarpılır, ters çevirmede ' + texInline('1/b') + ' olur.'
        },
        {
          tag: 'TÜREV & KONVOLÜSYON ÖZELLİKLERİ',
          tex: '\\begin{aligned} n\\,x(n) &\\leftrightarrow -z\\,\\frac{\\partial X(z)}{\\partial z} \\\\[3pt] n\\,a^n u(n) &\\leftrightarrow \\frac{a z^{-1}}{(1-a z^{-1})^2} \\;(|z|>|a|) \\\\[3pt] x_1(n)*x_2(n) &\\leftrightarrow X_1(z)\\,X_2(z) \\end{aligned}',
          sub: 'Kutup–sıfır sadeleşmesi YB\'yi genişletebilir.'
        }
      ]
    },
    {
      id: 'f-l08',
      label: 'L08–09 · Ters z & H(z)',
      title: '7. L08–L09 — Ters z-Dönüşümü (EKDT) ve Sistem Analizi H(z)',
      items: [
        {
          tag: 'KISMİ KESİRLER & EKDT BÖLME (L08)',
          tex: 'A_m = \\left.(1 - a_m z^{-1})X(z)\\right|_{z = a_m}, \\qquad \\frac{1}{(1-z^{-1})^2} \\xleftrightarrow{|z|>1} (n+1)u(n)',
          sub: 'Şart: ' + texInline('A(z)_{\\text{EKDT}} > B(z)_{\\text{EKDT}}') + ' değilse önce en yüksek negatif ' + texInline('z^{-k}') + ' teriminden polinom bölmesi yapılır.',
          fullSpan: true
        },
        {
          tag: 'TRANSFER FONKSİYONU H(z)',
          tex: 'H(z) = \\frac{Y(z)}{X(z)} = \\frac{\\sum_{k=0}^{M} b_k z^{-k}}{\\sum_{k=0}^{N} a_k z^{-k}} = \\mathbf{C}(z\\mathbf{I}-\\mathbf{A})^{-1}\\mathbf{B} + \\mathbf{D}',
          sub: 'Fark denklemi ve durum matrislerinden doğrudan ' + texInline('H(z)') + ' geçişi.',
          fullSpan: true
        },
        {
          tag: 'H(z) ÜZERİNDEN NEDENSELLİK VE KARARLILIK (L09)',
          tex: '\\text{Nedensel} \\iff \\text{YB: } |z| > |p_{\\max}|, \\qquad \\text{Kararlı} \\iff (|z| = 1) \\in \\text{YB}',
          sub: 'Hafızasız ' + texInline('\\iff H(z) = K') + ' (sabit).',
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l10',
      label: 'L10 · Fourier Serisi',
      title: '8. L10 — Sürekli-Zaman Fourier Serisi',
      items: [
        {
          tag: 'SENTEZ DENKLEMİ',
          tex: 'x(t) = \\sum_{k=-\\infty}^{\\infty} a_k\\,e^{j k \\omega_0 t}',
          sub: texInline('\\omega_0 = \\frac{2\\pi}{T_0}') + ' (temel açısal frekans)'
        },
        {
          tag: 'ANALİZ DENKLEMİ',
          tex: 'a_k = \\frac{1}{T_0} \\int_{T_0} x(t)\\,e^{-j k \\omega_0 t}\\,dt',
          sub: 'DC bileşen: ' + texInline('a_0 = \\frac{1}{T_0}\\int_{T_0} x(t)\\,dt')
        },
        {
          tag: 'PERİYODİK İŞARET FOURIER SPEKTRUMU',
          tex: 'X(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi a_k\\,\\delta(\\omega - k\\omega_0)',
          sub: 'Her harmonik ' + texInline('\\omega = k\\omega_0') + ' noktasında ağırlığı ' + texInline('2\\pi a_k') + ' olan dürtü üretir.',
          fullSpan: true
        },
        {
          tag: 'KARE DARBE & DÜRTÜ KATARI (L10 Ö8–Ö9)',
          tex: 'a_0 = \\frac{2T_1}{T},\\; a_k = \\frac{\\sin\\!\\left(k\\frac{2\\pi T_1}{T}\\right)}{\\pi k} \\qquad \\Big| \\qquad \\sum_{m} \\delta(t-mT) \\iff a_k = \\frac{1}{T}',
          sub: 'Kare darbe ' + texInline('[-T_1, T_1]') + ' aralığında 1; dürtü katarının tüm katsayıları ' + texInline('1/T') + ' sabitine eşittir.',
          fullSpan: true
        },
        {
          tag: 'İDEAL FİLTRE GEÇİŞİ (FİNAL S3)',
          tex: 'Y(\\omega) = H(\\omega)X(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi\\,a_k H(k\\omega_0)\\,\\delta(\\omega - k\\omega_0)',
          sub: 'Yalnızca ' + texInline('H(k\\omega_0)=1') + ' bandındaki harmonikler geçer; çıkışın yeni temel frekansı geçen frekansların EBOB\'udur.',
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l11',
      label: 'L11 · FS Özellikleri',
      title: '9. L11 — Fourier Serisi Özellikleri',
      items: [
        {
          tag: 'ÖTELEME, TERS ÇEVİRME VE ÖLÇEKLEME',
          tex: 'x(t-t_0) \\leftrightarrow e^{-jk\\omega_0 t_0}a_k, \\qquad x(-t) \\leftrightarrow a_{-k}, \\qquad x(\\beta t) \\leftrightarrow a_k\\;(T_{\\text{yeni}}=T/\\beta)',
          sub: 'Öteleme yalnız fazı kaydırır (' + texInline('|b_k|=|a_k|') + '); ölçekleme katsayıları değil periyodu değiştirir.',
          fullSpan: true
        },
        {
          tag: 'TÜREV, İNTEGRAL VE ÇARPMA',
          tex: '\\frac{dx}{dt} \\leftrightarrow jk\\omega_0 a_k, \\qquad \\int x(t)\\,dt \\leftrightarrow \\frac{a_k}{jk\\omega_0}, \\qquad x(t)y(t) \\leftrightarrow \\sum_{l=-\\infty}^{\\infty} a_l b_{k-l}',
          sub: 'Türevle çözümde DC bileşen ' + texInline('d_0') + ' ayrıca alan hesabıyla bulunur (L11 Örnek 8b).',
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l12',
      label: 'L12 · Fourier Dönüşümü',
      title: '10. L12 — Sürekli-Zaman Fourier Dönüşümü (CTFT)',
      items: [
        {
          tag: 'İLERİ VE TERS CTFT',
          tex: 'X(\\omega) = \\int_{-\\infty}^{\\infty} x(t)e^{-j\\omega t}\\,dt, \\qquad x(t) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} X(\\omega)e^{j\\omega t}\\,d\\omega',
          sub: 'Periyodik olmayan sürekli-zaman işaretler için sürekli frekans spektrumu.',
          fullSpan: true
        },
        {
          tag: 'ÇİFT TARAFLILIK, KONVOLÜSYON & MODÜLASYON',
          tex: 'X(t) \\leftrightarrow 2\\pi x(-\\omega), \\qquad x*h \\leftrightarrow X(\\omega)H(\\omega), \\qquad x(t)\\cos(\\omega_c t) \\leftrightarrow \\frac{1}{2}[X(\\omega-\\omega_c)+X(\\omega+\\omega_c)]',
          sub: 'Temel çiftler: ' + texInline('e^{-at}u(t) \\leftrightarrow \\frac{1}{a+j\\omega}') + ', ' + texInline('e^{-a|t|} \\leftrightarrow \\frac{2a}{a^2+\\omega^2}') + ', ' + texInline('\\text{rect}(t/2T_1) \\leftrightarrow \\frac{2}{\\omega}\\sin(\\omega T_1)') + '.',
          fullSpan: true
        }
      ]
    },
    {
      id: 'f-l13',
      label: 'L13 · Örnekleme & Nyquist',
      title: '11. L13 — Örnekleme Teoremi ve Nyquist Kriteri',
      items: [
        {
          tag: 'ÖRNEKLENMİŞ SPEKTRUM VE NYQUIST KRİTERİ',
          tex: 'X_s(\\omega) = \\frac{1}{T_s}\\sum_{k=-\\infty}^{\\infty} X_a(\\omega - k\\omega_s), \\qquad \\omega_s = \\frac{2\\pi}{T_s} > 2\\omega_0',
          sub: texInline('\\omega_s \\le 2\\omega_0') + ' ise spektrum kopyaları üst üste biner (örtüşme / aliasing).',
          fullSpan: true
        },
        {
          tag: 'AYRIK PERİYODİKLİK VE EŞDEĞER ANALOG FREKANSLAR',
          tex: 'x(n) = x_a(nT_s), \\qquad N = \\frac{T_0}{T_s}\\,k \\in \\mathbb{Z}^+, \\qquad \\omega_{\\text{eşdeğer}} = \\omega_0 \\pm k\\omega_s',
          sub: 'Örneklenmiş üstel z-dönüşümü: ' + texInline('e^{-\\alpha nT_s}u(n) \\leftrightarrow \\frac{1}{1-e^{-\\alpha T_s}z^{-1}}') + ' (' + texInline('|z|>e^{-\\alpha T_s}') + ').',
          fullSpan: true
        }
      ]
    }
  ];

  function renderFormulasHtml() {
    let html = SL.Notes.renderSectionToc(FORMULA_GROUPS.map((g) => ({ id: g.id, label: g.label })));

    for (const grp of FORMULA_GROUPS) {
      html += `<section id="${grp.id}" class="notes-section">`;
      html += `<h3 class="notes-section-title">${grp.title}</h3>`;
      html += `<div class="formula-sheet-grid">`;
      for (const it of grp.items) {
        html += `
          <div class="card formula-card key-formula ${it.fullSpan ? 'full-span' : ''}">
            <div class="formula-tag">${it.tag}</div>
            <div class="math-display">${tex(it.tex, true)}</div>
            ${it.sub ? `<div class="formula-sub">${it.sub}</div>` : ''}
          </div>`;
      }
      html += `</div></section>`;
    }

    return html;
  }

  function init() {
    if (SL.Shell) SL.Shell.init();
    const root = document.getElementById('formulasRoot');
    if (root) root.innerHTML = renderFormulasHtml();

    const printBtn = document.getElementById('formulaPrintBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });
  }

  SL.FormulasPage = { init, FORMULA_GROUPS, renderFormulasHtml };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'formulas') {
      init();
    }
  }
})();
