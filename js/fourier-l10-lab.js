/* ==========================================================================
   Ünite 4 (L10): Fourier Serisi Ders Notu & Final Soruları — SinyalLab.FourierL10Lab
   Covers Dr. Seçkin Arı's BSM307_L10.pdf (Ex 1–9) + Final 2015–2016 Questions
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { PI, TWO_PI, texInline, texBlock, fmtNum, fmtFrac, texFrac, texPiFrac, gcd } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotCurve, plotImpulses } = SL.Draw;

  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function wrapPeriod(t, T0) {
    let u = ((t + T0 / 2) % T0 + T0) % T0 - T0 / 2;
    return u;
  }

  // ==========================================================================
  // TAB 1: STUDY NOTES (ÇALIŞMA NOTU — L10)
  // ==========================================================================
  function renderNotesHtml() {
    const N = SL.Notes;
    let html = '<div class="notes-doc">';

    html += N.renderSectionToc([
      { id: 'u4-formuller', label: 'Temel Formüller (L10)' },
      { id: 'u4-sezgi', label: 'Fiziksel Sezgi ve 2 Çözüm Yolu' },
      { id: 'u4-filtre', label: 'Spektrum X(ω) ve İdeal Filtre Kuralı' },
      { id: 'u4-tablo', label: 'Slayt L10 Örnekleri (Ö1–Ö9) Özet Tablosu' }
    ]);

    // Section 1: Key Formulas
    html += '<section id="u4-formuller" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Temel Formüller — Sürekli-Zaman Fourier Serisi (L10)</h3>';
    html += N.renderKeyFormulas([
      {
        tag: 'SENTEZ DENKLEMİ (FOURIER SERİ AÇILIMI) · L10 S. 3–17',
        tex: 'x(t) = \\sum_{k=-\\infty}^{\\infty} a_k\\,e^{jk\\omega_0 t}, \\qquad \\omega_0 = \\frac{2\\pi}{T_0} \\;(\\text{rad/sn})',
        sub: texInline('a_0') + ': DC (ortalama) bileşen • ' + texInline('a_{\\pm 1}') + ': 1. harmonik (temel bileşen) • ' + texInline('a_{\\pm k}') + ': ' + texInline('k') + '. harmonik.',
        rationale: 'Herhangi bir periyodik sürekli-zaman işaret ' + texInline('x(t)') + ', temel frekans ' + texInline('\\omega_0') + '\'ın tam sayı katlarında dönen karmaşık üstel fazörlerin ağırlıklı toplamı olarak yazılır. Gerçek değerli işaretlerde ' + texInline('a_{-k} = a_k^*') + ' (eşlenik simetri) daima sağlanır.'
      },
      {
        tag: 'ANALİZ DENKLEMİ (FOURIER KATSAYISI) · L10 S. 9–13',
        tex: 'a_k = \\frac{1}{T_0} \\int_{t_1}^{t_1 + T_0} x(t)\\,e^{-jk\\omega_0 t}\\,dt, \\qquad a_0 = \\frac{1}{T_0}\\int_{T_0} x(t)\\,dt',
        sub: 'İntegral uzunluğu ' + texInline('T_0') + ' olan <strong>herhangi bir periyot</strong> boyunca alınabilir (ör. ' + texInline('[-T_0/2,\\; T_0/2]') + ' veya ' + texInline('[0,\\; T_0]') + ').',
        rationale: 'Katsayı ' + texInline('a_k') + ', işaretin ' + texInline('k\\omega_0') + ' frekansındaki bileşene olan izdüşümüdür. Sınavlarda sinüs/kosinüs toplamları için integral yerine <strong>Euler özdeşliği</strong> çok daha hızlıdır; kare dalga, testere ve dürtü katarları için ise doğrudan bu analiz integrali kullanılır.'
      },
      {
        tag: 'PERİYODİK İŞARETİN FREKANS SPEKTRUMU X(ω) · L10 S. 18',
        tex: 'X(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi a_k\\,\\delta(\\omega - k\\omega_0)',
        sub: 'Her harmonik ' + texInline('\\omega = k\\omega_0') + ' frekansında ağırlığı ' + texInline('2\\pi a_k') + ' olan bir dürtü çubuğu üretir.',
        rationale: 'Periyodik bir işaretin enerjisi yalnızca ayrık harmonik frekanslarda (' + texInline('0, \\pm\\omega_0, \\pm 2\\omega_0, \\dots') + ') toplanır. Bu yüzden spektrumu sürekli bir eğri değil, ' + texInline('\\omega_0') + ' aralıklı dürtü dizisidir. Periyot ' + texInline('T') + ' büyüdükçe ' + texInline('\\omega_0 = 2\\pi/T') + ' küçülür ve dürtüler birbirine yaklaşır (L10 S. 114).'
      },
      {
        tag: 'İKİ KLASİK SINAV SONUCU: KARE DARBE VE DÜRTÜ KATARI · L10 Ö8–Ö9',
        tex: '\\begin{aligned} \\text{Kare darbe } (|t|<T_1,\\; \\text{periyot } T) &: \\quad a_0 = \\frac{2T_1}{T}, \\qquad a_k = \\frac{\\sin\\left(k\\frac{2\\pi T_1}{T}\\right)}{\\pi k} \\;(k \\neq 0) \\\\[6pt] \\text{Dürtü katarı } \\sum_{m=-\\infty}^{\\infty} \\delta(t - mT) &: \\quad a_k = \\frac{1}{T} \\quad (\\forall k \\in \\mathbb{Z}) \\end{aligned}',
        sub: 'Dürtü katarının Fourier katsayıları tüm frekanslarda sabittir (' + texInline('1/T') + '); zaman domeninde dürtü katarı, frekans domeninde de dürtü katarıdır!',
        rationale: 'L10 Örnek 9 (dürtü katarı) ilerideki Örnekleme Teoremi\'nin (L13) temelidir. İntegralde ' + texInline('\\int_{-T/2}^{T/2} \\delta(t)e^{-jk\\omega_0 t}dt = e^0 = 1') + ' süzme özelliği sayesinde dürtü katarı sorularında integral tek satırda biter (Final 2015 S2 & S3b).'
      }
    ], { layout: 'stack' });
    html += '</section>';

    // Section 2: Intuition & 2 methods
    html += '<section id="u4-sezgi" class="notes-section">';
    html += '<h3 class="notes-section-title">2. Fiziksel Sezgi ve Sınavda Doğru Yöntemi Seçme</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'GERÇEK DÜNYA · L10',
        kind: 'realworld',
        title: 'Fourier Serisi Gerçek Dünyada Ne Anlatır?',
        bodyHtml:
          'Bir piyanoda ve kemanda aynı "La" notasını (440 Hz) çaldığınızda ikisinin de temel frekansı ' + texInline('\\omega_0 = 2\\pi \\cdot 440') + ' rad/sn\'dir; kulak ikisini ayırt eder çünkü her enstrümanın 2., 3., 4. harmonik katsayıları (' + texInline('|a_k|') + ') farklıdır! Benzer şekilde elektrik mühendisliğinde bir kare saat sinyali (clock) aslında sonsuz sayıda tek harmoniğin toplamıdır; devre bant genişliği yetersizse yüksek harmonikler kesilir ve kare dalganın köşeleri yuvarlanır (Gibbs dalgalanması).',
        rationale: 'Örnek 8 (Slayt 115) bunu doğrudan gösterir: ' + texInline('N = 5') + ' iken kaba bir dalga, ' + texInline('N = 25') + ' iken belirginleşen kare dalga, ' + texInline('N = 250') + ' iken ise yalnızca sıçrama noktalarında küçük aşım (Gibbs olayı) bırakan keskin bir kare darbe elde edilir.'
      },
      {
        eyebrow: 'SINAV STRATEJİSİ · L10',
        title: 'Hangi Soruda Euler, Hangi Soruda Analiz İntegrali Kullanılır?',
        bodyHtml:
          '<strong>1) Sinüs / Kosinüs bileşimleri (L10 Örnek 1–7):</strong> Asla integral almayın! ' + texInline('\\cos\\theta = \\frac{e^{j\\theta}+e^{-j\\theta}}{2}') + ' ve ' + texInline('\\sin\\theta = \\frac{e^{j\\theta}-e^{-j\\theta}}{2j}') + ' yazıp terimleri gruplayın. Birden fazla frekans varsa ' + texInline('\\omega_0 = \\operatorname{EBOB}(\\omega_1, \\omega_2, \\dots)') + ' alınır (Örnek 4: ' + texInline('\\operatorname{EBOB}(4, 6) = 2') + ').<br/>' +
          '<strong>2) Parçalı kare / üçgen dalgalar (Örnek 8, Final 2016 S1–S2):</strong> Analiz integralini simetrik ' + texInline('[-T_0/2, T_0/2]') + ' aralığında kurun, ' + texInline('a_0') + '\'ı ayrı hesaplayın (' + texInline('k=0') + ' paydada sıfır yapar!), ' + texInline('e^{\\pm j\\theta}') + ' terimlerini tekrar ' + texInline('\\cos/\\sin') + ' şeklinde toparlayın.<br/>' +
          '<strong>3) Dürtü katarları (Örnek 9, Final 2015 S2 & S3b):</strong> Dürtünün süzme özelliğini kullanın: ' + texInline('\\int \\delta(t-t_0)e^{-jk\\omega_0 t}dt = e^{-jk\\omega_0 t_0}') + '.',
        rationale: 'Çift fonksiyonlarda (' + texInline('x(-t)=x(t)') + ', ör. Final 2016 S2) tüm ' + texInline('a_k') + ' katsayıları <strong>tamamen reel</strong> çıkar; tek fonksiyonlarda (' + texInline('x(-t)=-x(t)') + ', ör. Final 2016 S1) ise ' + texInline('a_0 = 0') + ' ve tüm ' + texInline('a_k') + ' katsayıları <strong>tamamen sanal</strong> (' + texInline('1/j') + '\'li) çıkar! Bu simetri kuralı sınavda işaret/hesap hatasını anında yakalamanızı sağlar.'
      }
    ]);
    html += '</section>';

    // Section 3: Ideal Filtering
    html += '<section id="u4-filtre" class="notes-section">';
    html += '<h3 class="notes-section-title">3. İdeal Filtre Geçişinde Yeni Temel Frekans Kuralı (Final 2016 S3)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'FİNAL SINAVI TUZAĞI · FİNAL 2016 S3',
        title: 'Filtre 1. Harmoniği Keserse Çıkışın Temel Frekansı Değişir!',
        bodyHtml:
          'Giriş işareti ' + texInline('x(t)') + ', frekans cevabı ' + texInline('H(\\omega)') + ' olan bir DZD filtreden geçtiğinde çıkış spektrumu ' + texInline('Y(\\omega) = H(\\omega)X(\\omega)') + ' olur; yani her ' + texInline('k\\omega_0') + ' dürtüsü ' + texInline('H(k\\omega_0)') + ' ile çarpılır. Geçen frekanslar arasında artık ' + texInline('\\pm\\omega_0') + ' yoksa (örneğin yalnızca ' + texInline('\\pm 2\\omega_0 = \\pm 4\\pi') + ' geçiyorsa), çıkış işareti ' + texInline('y(t)') + '\'nin <strong>yeni temel frekansı</strong> geçen sıfırdan farklı frekansların EBOB\'udur: ' + texInline('\\omega_{0,y} = 4\\pi') + ' ve eski ' + texInline('a_{\\pm 2}') + ' artık çıkışın <strong>1. harmoniği</strong> (' + texInline('b_{\\pm 1}') + ') olur!',
        formulaTex: 'Y(\\omega) = \\sum_{k=-\\infty}^{\\infty} 2\\pi a_k\\,H(k\\omega_0)\\,\\delta(\\omega - k\\omega_0)',
        rationale: 'Final 2016 Soru 3b\'de girişin temel frekansı ' + texInline('2\\pi') + ' iken bant geçiren filtre yalnız ' + texInline('\\pm 4\\pi') + '\'yi geçirdiği için cevap ' + texInline('\\omega_0 = 4\\pi,\\; a_{\\pm 1} = \\frac{1}{2}') + '; 3c\'de ise yalnız ' + texInline('\\pm 6\\pi') + ' geçtiği için ' + texInline('\\omega_0 = 6\\pi,\\; a_{\\pm 1} = \\frac{1}{3}') + ' olarak yazılır!'
      }
    ]);
    html += '</section>';

    // Section 4: L10 Summary Table
    html += '<section id="u4-tablo" class="notes-section">';
    html += '<h3 class="notes-section-title">4. Slayt L10 Örnekleri (Örnek 1–9) Hızlı Özet Tablosu</h3>';
    html += N.renderPropertyTable(
      'BSM307_L10.pdf — 9 Örneğin Tamamı (3D görselleştirmeleri Stüdyo Sekme 4\'te)',
      ['Örnek', 'İşaret ' + texInline('x(t)'), 'Temel ' + texInline('\\omega_0'), 'Sıfırdan Farklı Katsayılar ' + texInline('a_k')],
      [
        ['Örnek 1', texInline('\\cos(2t)'), texInline('2'), texInline('a_{\\pm 1} = \\frac{1}{2}')],
        ['Örnek 2', texInline('\\sin(2t)'), texInline('2'), texInline('a_1 = \\frac{1}{2j},\\; a_{-1} = -\\frac{1}{2j}')],
        ['Örnek 3', texInline('\\sin\\left(2t+\\frac{\\pi}{4}\\right)'), texInline('2'), texInline('a_1 = \\frac{e^{j\\pi/4}}{2j},\\; a_{-1} = -\\frac{e^{-j\\pi/4}}{2j}')],
        ['Örnek 4', texInline('\\cos(4t)+\\sin(6t)'), texInline('2'), texInline('a_{\\pm 2}=\\frac{1}{2},\\; a_3=\\frac{1}{2j},\\; a_{-3}=-\\frac{1}{2j}')],
        ['Örnek 5', texInline('\\sin^2(2t)'), texInline('4'), texInline('a_0 = \\frac{1}{2},\\; a_{\\pm 1} = -\\frac{1}{4}')],
        ['Örnek 6', texInline('1 + \\frac{1}{2}\\cos(2\\pi t) + \\frac{2}{3}\\cos(4\\pi t) + \\cos(8\\pi t)'), texInline('2\\pi'), texInline('a_0=1,\\; a_{\\pm 1}=\\frac{1}{4},\\; a_{\\pm 2}=\\frac{1}{3},\\; a_{\\pm 4}=\\frac{1}{2}')],
        ['Örnek 7', texInline('1 + \\sin(\\omega_0 t) + 2\\cos(2\\omega_0 t) - \\cos(\\omega_0 t + \\frac{\\pi}{4})'), texInline('\\omega_0'), texInline('a_0=1,\\; a_1=\\frac{1}{2j}-\\frac{e^{j\\pi/4}}{2},\\; a_{\\pm 2}=1')],
        ['Örnek 8', 'Periyodik kare darbe (' + texInline('|t|<T_1') + ')', texInline('\\frac{2\\pi}{T}'), texInline('a_0=\\frac{2T_1}{T},\\; a_k=\\frac{\\sin(k\\frac{2\\pi T_1}{T})}{\\pi k}')],
        ['Örnek 9', texInline('\\sum_{m=-\\infty}^{\\infty}\\delta(t-mT)'), texInline('\\frac{2\\pi}{T}'), texInline('a_k = \\frac{1}{T} \\;(\\forall k\\in\\mathbb{Z})')]
      ],
      [
        {
          label: '3D Sarmal ve Fazör İncelemesi',
          html: 'Yukarıdaki Örnek 1–9\'un tamamının sürgülü 3D karmaşık sarmal ve fazör zinciri görselleştirmeleri bağımsız <a href="index.html">Sinyal &amp; Fourier Stüdyosu</a> sayfasındaki 4. sekmede yer almaktadır.'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: FINAL WAVEFORMS & GIBBS CONVERGENCE LAB
  // ==========================================================================
  const FW_PRESETS = {
    'final16-q1': {
      title: 'Örnek Final 2016 — Soru 1 (Tek Simetrik Kare Dalga)',
      T0: () => 6,
      w0Tex: () => '\\frac{\\pi}{3}',
      isImpulse: false,
      defTex: () => 'x(t) = \\begin{cases} +1, & 1 \\le t \\le 2 \\\\ -1, & -2 \\le t \\le -1 \\\\ 0, & \\text{diğer } (t \\in [-3, 3]) \\end{cases}, \\qquad T_0 = 6',
      akTex: () => 'a_0 = 0, \\qquad a_k = \\frac{1}{j\\pi k}\\left(\\cos\\left(\\frac{\\pi}{3}k\\right) - \\cos\\left(\\frac{2\\pi}{3}k\\right)\\right) \\;(k \\neq 0)',
      noteHtml: () => '<strong>Önemli İşaret Notu:</strong> ' + texInline('x(t)') + ' tek fonksiyon olduğundan ' + texInline('a_0=0') + ' ve tüm ' + texInline('a_k') + ' tamamen sanaldır. ' + texInline('t=1{,}5') + '\'te ' + texInline('x(t)=+1') + ' olduğu için 1. harmonik ' + texInline('+\\frac{2}{\\pi}\\sin(\\frac{\\pi}{3}t)') + ' pozitif çıkar (2016 PDF\'indeki kırmızı baskıda iki kosinüsün sırası ters yazılmıştır).',
      evalOrig: () => (t) => {
        const u = wrapPeriod(t, 6);
        if (u >= 1 && u <= 2) return 1;
        if (u >= -2 && u <= -1) return -1;
        return 0;
      },
      evalAk: () => (k) => {
        if (k === 0) return { re: 0, im: 0 };
        const num = Math.cos((PI / 3) * k) - Math.cos((2 * PI / 3) * k);
        // num / (j * pi * k) = -j * num / (pi * k)
        return { re: 0, im: -num / (PI * k) };
      }
    },
    'final16-q2': {
      title: 'Örnek Final 2016 — Soru 2 (Simetrik ±1 Kare Dalga)',
      T0: () => 1,
      w0Tex: () => '2\\pi',
      isImpulse: false,
      defTex: () => 'x(t) = \\begin{cases} +1, & |t| < \\frac{1}{4} \\\\ -1, & \\frac{1}{4} < |t| < \\frac{1}{2} \\end{cases}, \\qquad T_0 = 1',
      akTex: () => 'a_k = \\begin{cases} \\dfrac{2}{\\pi k}\\sin\\left(\\dfrac{\\pi}{2}k\\right), & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift} \\end{cases}',
      noteHtml: () => texInline('x(t)') + ' çift fonksiyon olduğundan tüm ' + texInline('a_k') + ' katsayıları tamamen reeldir; ayrıca yarım dalga simetrisi nedeniyle tüm çift harmonikler (' + texInline('k=0, \\pm 2, \\pm 4, \\dots') + ') sıfırdır.',
      evalOrig: () => (t) => {
        const u = wrapPeriod(t, 1);
        return Math.abs(u) <= 0.25 ? 1 : -1;
      },
      evalAk: () => (k) => {
        if (k === 0 || k % 2 === 0) return { re: 0, im: 0 };
        return { re: (2 / (PI * k)) * Math.sin((PI / 2) * k), im: 0 };
      }
    },
    'l10-ex8': {
      title: 'Slayt L10 — Örnek 8 (Periyodik Kare Darbe Katarı)',
      hasDuty: true,
      T0: (st) => st.duty,
      w0Tex: (st) => `\\frac{2\\pi}{${st.duty}}`,
      isImpulse: false,
      defTex: (st) => `T = ${st.duty}\\,T_1 \\;(T_1 = 1), \\qquad x(t) = 1 \\;(|t| < 1), \\quad 0 \\;(1 < |t| \\le ${st.duty / 2})`,
      akTex: (st) => `a_0 = ${texFrac(2 / st.duty, 20, 3)}, \\qquad a_k = \\frac{\\sin\\left(k\\,${texPiFrac(2 / st.duty)}\\right)}{\\pi k} \\;(k \\neq 0)`,
      noteHtml: (st) => `Slayt L10 S. 114–115: ${texInline('T/T_1')} oranı büyüdükçe (${texInline(`T = ${st.duty}T_1`)}) spektrum dürtüleri ${texInline('\\operatorname{sinc}')} zarfı altında daha sık dizilir (L12'deki Fourier dönüşümüne geçiş köprüsü!).`,
      evalOrig: (st) => (t) => {
        const u = wrapPeriod(t, st.duty);
        return Math.abs(u) <= 1 ? 1 : 0;
      },
      evalAk: (st) => (k) => {
        if (k === 0) return { re: 2 / st.duty, im: 0 };
        return { re: Math.sin((k * 2 * PI) / st.duty) / (PI * k), im: 0 };
      }
    },
    'l10-ex9': {
      title: 'Slayt L10 — Örnek 9 (Periyodik Dürtü Katarı)',
      hasT: true,
      T0: (st) => st.Tparam,
      w0Tex: (st) => texPiFrac(2 / st.Tparam),
      isImpulse: true,
      defTex: (st) => `x(t) = \\sum_{m=-\\infty}^{\\infty} \\delta(t - ${st.Tparam}m), \\qquad T = ${st.Tparam}`,
      akTex: (st) => `a_k = \\frac{1}{T} = ${texFrac(1 / st.Tparam, 12, 3)} \\quad (\\forall k \\in \\mathbb{Z})`,
      noteHtml: () => 'Tüm harmonikler aynı genlikte (' + texInline('1/T') + ') toplandığı için ' + texInline('t = mT') + ' noktalarında yapıcı girişimle giderek sivrilen bir darbe (Dirac dürtüsü) oluştururlar.',
      impulsesInPeriod: () => [{ t: 0, w: 1 }],
      evalAk: (st) => () => ({ re: 1 / st.Tparam, im: 0 })
    },
    'final15-q2': {
      title: 'Örnek Final 2015 — Soru 2 (İşaret Değiştiren Dürtü Katarı)',
      hasT: true,
      T0: (st) => 2 * st.Tparam,
      w0Tex: (st) => texPiFrac(1 / st.Tparam),
      isImpulse: true,
      defTex: (st) => `x(t) = \\sum_{m=-\\infty}^{\\infty} (-1)^m\\,\\delta(t - ${st.Tparam}m), \\qquad \\text{Temel periyot: } 2T_0 = ${2 * st.Tparam}`,
      akTex: (st) => `\\omega_0 = ${texPiFrac(1 / st.Tparam)}, \\qquad a_k = \\begin{cases} ${texFrac(1 / st.Tparam, 12, 3)}, & k \\text{ tek} \\\\ 0, & k \\text{ çift} \\end{cases}`,
      noteHtml: () => 'Pozitif ve negatif dürtüler ' + texInline('T_0') + ' arayla değiştiği için işaretin temel periyodu ' + texInline('T_0') + ' değil <strong>' + texInline('2T_0') + '</strong>\'dır! Bu yüzden ' + texInline('\\omega_0 = \\frac{2\\pi}{2T_0} = \\frac{\\pi}{T_0}') + ' olur ve tüm çift harmonikler sıfırlanır.',
      impulsesInPeriod: (st) => [{ t: 0, w: 1 }, { t: st.Tparam, w: -1 }],
      evalAk: (st) => (k) => (Math.abs(k) % 2 === 1 ? { re: 1 / st.Tparam, im: 0 } : { re: 0, im: 0 })
    },
    'final15-q3b': {
      title: 'Örnek Final 2015 — Soru 3b (Üçlü Dürtü Katarı)',
      hasT: true,
      T0: (st) => Math.max(3, st.Tparam),
      w0Tex: (st) => texPiFrac(2 / Math.max(3, st.Tparam)),
      isImpulse: true,
      defTex: (st) => {
        const T1 = Math.max(3, st.Tparam);
        return `x_1(t) = \\sum_{m=-\\infty}^{\\infty} \\left[\\delta(t-mT_1) - \\frac{1}{2}\\delta(t+1-mT_1) - \\frac{1}{2}\\delta(t-1-mT_1)\\right], \\quad T_1 = ${T1}`;
      },
      akTex: (st) => {
        const T1 = Math.max(3, st.Tparam);
        return `\\omega_0 = ${texPiFrac(2 / T1)}, \\qquad a_k = \\frac{1 - \\cos(k\\omega_0)}{${T1}}`;
      },
      noteHtml: () => 'Her periyotta dürtü ağırlıklarının toplamı ' + texInline('1 - \\frac{1}{2} - \\frac{1}{2} = 0') + ' olduğundan DC bileşen ' + texInline('a_0 = 0') + ' çıkar; ayrıca ' + texInline('a_k = \\frac{1}{T_1} X(k\\omega_0)') + ' (örnekleme bağıntısı)!',
      impulsesInPeriod: () => [{ t: -1, w: -0.5 }, { t: 0, w: 1 }, { t: 1, w: -0.5 }],
      evalAk: (st) => (k) => {
        const T1 = Math.max(3, st.Tparam);
        const w0 = TWO_PI / T1;
        return { re: (1 - Math.cos(k * w0)) / T1, im: 0 };
      }
    }
  };

  const fwState = { preset: 'final16-q1', N: 9, duty: 4, Tparam: 3 };

  function evalPartialSum(evalAk, w0, N, t) {
    let sum = evalAk(0).re;
    for (let k = 1; k <= N; k++) {
      const ak = evalAk(k);
      const ang = k * w0 * t;
      sum += 2 * (ak.re * Math.cos(ang) - ak.im * Math.sin(ang));
    }
    return sum;
  }

  function renderWaveLab() {
    const p = FW_PRESETS[fwState.preset];
    const T0 = p.T0(fwState);
    const w0 = TWO_PI / T0;
    const akFn = p.evalAk(fwState);

    setText('fwTitle', p.title);
    setHtml('fwW0Badge', texInline(`\\omega_0 = ${p.w0Tex(fwState)}`));
    setText('fwNVal', `N = ${fwState.N}`);
    setText('fwDutyVal', `T = ${fwState.duty}T₁`);
    setText('fwTVal', `T = ${fwState.Tparam}`);

    const dRow = document.getElementById('fwDutyRow');
    const tRow = document.getElementById('fwTRow');
    if (dRow) dRow.style.display = p.hasDuty ? 'grid' : 'none';
    if (tRow) tRow.style.display = p.hasT ? 'grid' : 'none';

    setHtml('fwDefBox', `<strong>Periyodik İşaret Tanımı:</strong>` + texBlock(p.defTex(fwState)));
    setHtml('fwAkBox', `<strong>Fourier Seri Katsayıları:</strong>` + texBlock(p.akTex(fwState)));
    setHtml('fwNoteBox', p.noteHtml(fwState));

    // Compute RMSE for non-impulse waveforms
    const tMin = -1.1 * T0, tMax = 1.1 * T0;
    if (!p.isImpulse) {
      const origFn = p.evalOrig(fwState);
      let mse = 0;
      const S = 300;
      for (let i = 0; i < S; i++) {
        const t = -T0 / 2 + ((i + 0.5) / S) * T0;
        const diff = origFn(t) - evalPartialSum(akFn, w0, fwState.N, t);
        mse += diff * diff;
      }
      setHtml('fwRmseBadge', texInline(`\\text{RMSE}\\,(N=${fwState.N}) = ${fmtNum(Math.sqrt(mse / S), 4)}`));
    } else {
      setHtml('fwRmseBadge', texInline(`N = ${fwState.N} \\text{ harmonik toplamı}`));
    }

    // Time domain canvas
    const tCanvas = document.getElementById('fwTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);

      let yMin = -1.4, yMax = 1.4;
      if (p.isImpulse) {
        const peak = Math.max(1.6, Math.abs(evalPartialSum(akFn, w0, fwState.N, 0)) * 1.15);
        yMin = -peak * 0.7;
        yMax = peak;
      } else if (fwState.preset === 'l10-ex8') {
        yMin = -0.3; yMax = 1.35;
      }

      const pad = { l: 46, r: 18, t: 22, b: 30 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, tMin, tMax, yMin, yMax, {
        xLabel: 't',
        yLabel: 'x(t), x_N(t)'
      });

      // Shaded fundamental period [-T0/2, T0/2]
      ctx.save();
      ctx.fillStyle = 'rgba(2, 132, 199, 0.06)';
      const xL = mapX(-T0 / 2), xR = mapX(T0 / 2);
      ctx.fillRect(xL, pad.t, xR - xL, h - pad.t - pad.b);
      ctx.restore();

      if (!p.isImpulse) {
        const origFn = p.evalOrig(fwState);
        plotCurve(ctx, mapX, mapY, tMin, tMax, origFn, c.amber, 1.8, 500, [5, 4]);
      } else {
        const baseImps = p.impulsesInPeriod(fwState);
        const imps = [];
        for (let m = -2; m <= 2; m++) {
          for (const bi of baseImps) {
            const tt = bi.t + m * T0;
            if (tt >= tMin && tt <= tMax) imps.push({ x: tt, y: bi.w * (yMax * 0.65), color: c.amber });
          }
        }
        plotImpulses(ctx, mapX, mapY, imps);
      }
      plotCurve(ctx, mapX, mapY, tMin, tMax, (t) => evalPartialSum(akFn, w0, fwState.N, t), c.blue, 2.3, 520);
    }

    // Spectrum canvas |2π a_k|
    const sCanvas = document.getElementById('fwSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const kMax = Math.min(fwState.N, 14);
      const items = [];
      let yMax = 1;
      for (let k = -kMax; k <= kMax; k++) {
        const ak = akFn(k);
        const mag = TWO_PI * Math.hypot(ak.re, ak.im);
        yMax = Math.max(yMax, mag);
        items.push({ x: k * w0, y: mag, color: k === 0 ? c.amber : c.blue });
      }
      setHtml('fwSpecBadge', texInline(`k \\in [-${kMax},\\; ${kMax}]`));
      const pad = { l: 48, r: 20, t: 24, b: 30 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -(kMax + 1) * w0, (kMax + 1) * w0, -0.15 * yMax, yMax * 1.25, {
        xLabel: 'ω (rad/sn)',
        yLabel: '|2π a_k|'
      });
      plotImpulses(ctx, mapX, mapY, items);
    }
  }

  // ==========================================================================
  // TAB 3: IDEAL FILTER & SPECTRUM LAB (FINAL 2016 Q3)
  // ==========================================================================
  const FLT_PRESETS = {
    q3a: { title: 'Final 2016 S3a — Alçak Geçiren Filtre (|ω| ≤ 3π)', low: 0, high: 3 },
    q3b: { title: 'Final 2016 S3b — Bant Geçiren Filtre (3π ≤ |ω| ≤ 5π)', low: 3, high: 5 },
    q3c: { title: 'Final 2016 S3c — Yüksek Geçiren Filtre (|ω| ≥ 5π)', low: 5, high: 8 },
    allpass: { title: 'Tüm Geçiren Filtre (|ω| ≤ 7π)', low: 0, high: 7 }
  };

  const fltState = {
    title: 'Final 2016 S3a — Alçak Geçiren Filtre (|ω| ≤ 3π)',
    a0: 1,
    a1: 0.25,
    a2: 0.5,
    a3: 1 / 3,
    low: 0,
    high: 3
  };

  function evaluateFilter(st) {
    // Input harmonics at multiples of 2*pi: k = 0 (0), +-1 (+-2pi), +-2 (+-4pi), +-3 (+-6pi)
    const freqs = [
      { k: 0, wPi: 0, a: st.a0 },
      { k: 1, wPi: 2, a: st.a1 },
      { k: 2, wPi: 4, a: st.a2 },
      { k: 3, wPi: 6, a: st.a3 }
    ];
    const passed = freqs.filter((f) => f.a > 1e-6 && f.wPi >= st.low - 1e-6 && f.wPi <= st.high + 1e-6);
    const nonzeroPassed = passed.filter((f) => f.k > 0);

    let newW0Pi = 0;
    if (nonzeroPassed.length > 0) {
      let g = nonzeroPassed[0].wPi;
      for (let i = 1; i < nonzeroPassed.length; i++) g = gcd(g, nonzeroPassed[i].wPi);
      newW0Pi = g;
    }

    const reindexed = [];
    for (const f of passed) {
      if (f.k === 0) {
        reindexed.push({ m: 0, a: f.a, origK: 0, wPi: 0 });
      } else {
        const m = Math.round(f.wPi / newW0Pi);
        reindexed.push({ m, a: f.a, origK: f.k, wPi: f.wPi });
      }
    }

    return { freqs, passed, nonzeroPassed, newW0Pi, reindexed };
  }

  function renderFilterLab() {
    const res = evaluateFilter(fltState);
    setText('fltTitle', fltState.title);
    setText('fltA0Val', fmtFrac(fltState.a0, 12, 2));
    setText('fltA1Val', fmtFrac(fltState.a1, 12, 2));
    setText('fltA2Val', fmtFrac(fltState.a2, 12, 2));
    setText('fltA3Val', fmtFrac(fltState.a3, 12, 2));
    setText('fltLowVal', fltState.low === 0 ? '0' : `${fmtNum(fltState.low, 1)}π`);
    setText('fltHighVal', `${fmtNum(fltState.high, 1)}π`);

    setHtml('fltOutW0Pill', res.newW0Pi > 0 ? texInline(`\\omega_{0,y} = ${res.newW0Pi}\\pi`) : texInline('y(t) = \\text{DC / 0}'));
    setHtml('fltBandBadge', fltState.low === 0
      ? texInline(`|\\omega| \\le ${fmtNum(fltState.high, 1)}\\pi`)
      : texInline(`${fmtNum(fltState.low, 1)}\\pi \\le |\\omega| \\le ${fmtNum(fltState.high, 1)}\\pi`)
    );

    const passedDesc = res.passed.length
      ? res.passed.map((f) => (f.k === 0 ? '0' : `\\pm ${f.wPi}\\pi`)).join(',\\; ')
      : '\\varnothing';
    const coefTex = res.reindexed.length
      ? res.reindexed.map((r) => (r.m === 0 ? `b_0 = ${texFrac(r.a, 12, 2)}` : `b_{\\pm ${r.m}} = ${texFrac(r.a, 12, 2)}`)).join(', \\quad ')
      : 'y(t) = 0';

    const steps = [
      {
        head: 'Giriş spektrumu dürtü konumları (ω₀ = 2π)',
        note: 'Giriş ' + texInline('x(t)') + ' yalnızca ' + texInline('\\omega = 0, \\pm 2\\pi, \\pm 4\\pi, \\pm 6\\pi') + ' frekanslarında dürtülere sahiptir.',
        tex: 'a_0 = ' + texFrac(fltState.a0, 12, 2) + ', \\; a_{\\pm 1} = ' + texFrac(fltState.a1, 12, 2) + ', \\; a_{\\pm 2} = ' + texFrac(fltState.a2, 12, 2) + ', \\; a_{\\pm 3} = ' + texFrac(fltState.a3, 12, 2)
      },
      {
        head: 'Filtre bandından geçen frekanslar',
        note: 'Yalnızca ' + texInline('H(\\omega)=1') + ' bandına düşen dürtüler çıkışa aktarılır, diğerleri sıfırlanır:',
        tex: '\\text{Geçen frekanslar: } \\omega \\in \\{' + passedDesc + '\\}'
      },
      {
        head: 'Çıkışın yeni temel frekansı ω₀,y ve yeniden indekslenen katsayılar',
        note: res.newW0Pi > 0
          ? 'Geçen sıfırdan farklı frekansların EBOB\'u yeni temel frekansı verir (' + texInline(`\\omega_{0,y} = ${res.newW0Pi}\\pi`) + ') ve harmonik indisleri buna göre yeniden numaralandırılır:'
          : 'Sıfırdan farklı hiçbir harmonik geçmediği için çıkış sabit (DC) veya sıfırdır:',
        tex: res.newW0Pi > 0 ? `\\omega_{0,y} = ${res.newW0Pi}\\pi, \\qquad ${coefTex}` : coefTex
      }
    ];

    setHtml('fltStepsBox',
      `<div class="exam-sol-label">Adım Adım Filtre Analizi</div><ol class="solution-steps">` +
      steps.map((s) => `<li><span class="step-head">${s.head}</span><p class="step-note">${s.note}</p>${texBlock(s.tex)}</li>`).join('') +
      `</ol>`
    );

    const ytTerms = res.reindexed.map((r) => (r.m === 0 ? texFrac(r.a, 12, 2) : `${texFrac(2 * r.a, 12, 2)}\\cos(${r.wPi}\\pi t)`)).join(' + ');
    setHtml('fltTimeBadge', texInline(`y(t) = ${ytTerms || '0'}`));

    // Draw Spectrum + Filter Mask
    const sCanvas = document.getElementById('fltSpecCanvas');
    if (sCanvas) {
      const { ctx, w, h } = setupCanvas(sCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const pad = { l: 46, r: 18, t: 24, b: 30 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -7.5, 7.5, -0.2, 2.3, {
        xTicks: [-6, -4, -2, 0, 2, 4, 6],
        xFormat: (v) => (v === 0 ? '0' : `${v}π`),
        xLabel: 'ω',
        yLabel: 'a_k, H(ω)'
      });

      // Shaded passband H(ω)=1
      ctx.save();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.13)';
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      const drawBand = (a, b) => {
        const x1 = mapX(a), x2 = mapX(b), y1 = mapY(1), y0 = mapY(0);
        ctx.fillRect(x1, y1, x2 - x1, y0 - y1);
        ctx.strokeRect(x1, y1, x2 - x1, y0 - y1);
      };
      if (fltState.low === 0) drawBand(-fltState.high, fltState.high);
      else {
        drawBand(fltState.low, fltState.high);
        drawBand(-fltState.high, -fltState.low);
      }
      ctx.restore();

      const imps = [];
      for (const f of res.freqs) {
        if (f.a <= 1e-6) continue;
        const ok = f.wPi >= fltState.low - 1e-6 && f.wPi <= fltState.high + 1e-6;
        const col = ok ? c.green : c.red;
        imps.push({ x: f.wPi, y: f.a, color: col, label: fmtFrac(f.a, 12, 2) });
        if (f.k > 0) imps.push({ x: -f.wPi, y: f.a, color: col, label: fmtFrac(f.a, 12, 2) });
      }
      plotImpulses(ctx, mapX, mapY, imps);
    }

    // Draw Time Domain x(t) vs y(t)
    const tCanvas = document.getElementById('fltTimeCanvas');
    if (tCanvas) {
      const { ctx, w, h } = setupCanvas(tCanvas);
      const c = getThemeColors();
      clearCanvas(ctx, w, h, c);
      const evalX = (t) => fltState.a0 + 2 * fltState.a1 * Math.cos(2 * PI * t) + 2 * fltState.a2 * Math.cos(4 * PI * t) + 2 * fltState.a3 * Math.cos(6 * PI * t);
      const evalY = (t) => res.passed.reduce((s, f) => s + (f.k === 0 ? f.a : 2 * f.a * Math.cos(f.wPi * PI * t)), 0);
      const maxAmp = Math.max(1.5, fltState.a0 + 2 * (fltState.a1 + fltState.a2 + fltState.a3) + 0.4);
      const pad = { l: 46, r: 18, t: 22, b: 30 };
      const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -1, 1, -maxAmp * 0.75, maxAmp, {
        xLabel: 't (sn)',
        yLabel: 'x(t), y(t)'
      });
      plotCurve(ctx, mapX, mapY, -1, 1, evalX, c.blue, 1.7, 420, [5, 4]);
      plotCurve(ctx, mapX, mapY, -1, 1, evalY, c.green, 2.5, 420);
    }
  }

  function applyFltPreset(id) {
    const p = FLT_PRESETS[id];
    if (!p) return;
    fltState.title = p.title;
    fltState.low = p.low;
    fltState.high = p.high;
    const sL = document.getElementById('fltLowSlider');
    const sH = document.getElementById('fltHighSlider');
    if (sL) sL.value = String(p.low);
    if (sH) sH.value = String(p.high);
    document.querySelectorAll('[data-flt-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.fltPreset === id));
    renderFilterLab();
  }

  // ==========================================================================
  // TAB 4: FINAL EXAM QUESTIONS (2015–2016) & ALL L10 SLIDE EXAMPLES (EX 1–9)
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S1',
      title: '6 Periyotlu Tek Kare Dalganın Fourier Serisi Açılımı',
      promptHtml: 'Periyodu ' + texInline('T_0 = 6') + ' olan ve ' + texInline('[-3, 3]') + ' aralığında ' + texInline('[1, 2]') + '\'de ' + texInline('+1') + ', ' + texInline('[-2, -1]') + '\'de ' + texInline('-1') + ', diğer noktalarda ' + texInline('0') + ' olan periyodik işaretin Fourier serisini bulunuz.',
      promptTex: 'x(t) = \\begin{cases} +1, & 1 \\le t \\le 2 \\\\ -1, & -2 \\le t \\le -1 \\\\ 0, & \\text{diğer } (t \\in [-3, 3]) \\end{cases}, \\qquad T_0 = 6',
      hint: 'İşaret tek fonksiyon olduğu için ' + texInline('a_0 = 0') + ' çıkar. İntegrali ' + texInline('[-2,-1]') + ' ve ' + texInline('[1,2]') + ' aralıklarında ayrı alıp ' + texInline('e^{j\\theta}+e^{-j\\theta}=2\\cos\\theta') + ' ile toplayın.',
      vizId: 'fw:final16-q1',
      steps: [
        {
          head: 'Temel frekans ω₀ ve DC bileşen a₀',
          note: 'Bir periyot boyunca pozitif ve negatif alanlar eşit (+1 ve −1) olduğundan ortalama değer sıfırdır:',
          tex: '\\omega_0 = \\frac{2\\pi}{T_0} = \\frac{2\\pi}{6} = \\frac{\\pi}{3}, \\qquad a_0 = \\frac{1}{6}\\left(\\int_{-2}^{-1}(-1)\\,dt + \\int_{1}^{2}(+1)\\,dt\\right) = 0'
        },
        {
          head: 'Analiz integralini iki aralıkta kurma (k ≠ 0)',
          note: 'Paydadaki ' + texInline('-jk\\frac{\\pi}{3}') + ' eksi işaretine dikkat ederek ilkel fonksiyonu yazıyoruz:',
          tex: '\\begin{aligned} a_k &= \\frac{1}{6}\\left[-\\int_{-2}^{-1} e^{-jk\\frac{\\pi}{3}t}\\,dt + \\int_{1}^{2} e^{-jk\\frac{\\pi}{3}t}\\,dt\\right] \\\\[5pt] &= \\frac{1}{6}\\cdot\\frac{1}{-jk\\frac{\\pi}{3}}\\left[-\\left(e^{jk\\frac{\\pi}{3}} - e^{jk\\frac{2\\pi}{3}}\\right) + \\left(e^{-jk\\frac{2\\pi}{3}} - e^{-jk\\frac{\\pi}{3}}\\right)\\right] \\end{aligned}'
        },
        {
          head: 'Eksi işaretini paranteze dağıtıp kosinüse birleştirme',
          note: texInline('\\frac{1}{6(-jk\\pi/3)} = \\frac{-1}{2j\\pi k}') + ' eksi işareti parantez içindeki tüm işaretleri çevirir ve ' + texInline('e^{j\\theta}+e^{-j\\theta}=2\\cos\\theta') + ' uygulanır:',
          tex: 'a_k = \\frac{1}{2j\\pi k}\\left[\\left(e^{jk\\frac{\\pi}{3}} + e^{-jk\\frac{\\pi}{3}}\\right) - \\left(e^{jk\\frac{2\\pi}{3}} + e^{-jk\\frac{2\\pi}{3}}\\right)\\right] = \\frac{1}{j\\pi k}\\left(\\cos\\left(\\frac{\\pi}{3}k\\right) - \\cos\\left(\\frac{2\\pi}{3}k\\right)\\right)'
        },
        {
          head: 'Sonuç ve 2016 PDF\'indeki işaret hatası uyarısı',
          note: 'Sağlama: ' + texInline('k=1') + ' için ' + texInline('a_1 = \\frac{1}{j\\pi}(\\frac{1}{2} - (-\\frac{1}{2})) = +\\frac{1}{j\\pi} \\implies x_1(t) = +\\frac{2}{\\pi}\\sin(\\frac{\\pi}{3}t)') + ' olup ' + texInline('t=1{,}5') + '\'te pozitiftir (grafikle birebir uyumlu!). 2016 PDF\'indeki kırmızı baskıda iki kosinüsün sırası ters basılmıştır (genel −1 işaret hatası):',
          tex: '\\omega_0 = \\frac{\\pi}{3}, \\qquad a_k = \\begin{cases} \\dfrac{1}{j\\pi k}\\left(\\cos\\left(\\dfrac{\\pi}{3}k\\right) - \\cos\\left(\\dfrac{2\\pi}{3}k\\right)\\right), & k \\neq 0 \\\\[6pt] 0, & k = 0 \\end{cases}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S2',
      title: 'Simetrik ±1 Kare Dalganın Fourier Serisi Açılımı',
      promptHtml: 'Periyodu ' + texInline('T_0 = 1') + ' olan ve ' + texInline('[-\\frac{1}{4}, \\frac{1}{4}]') + ' üzerinde ' + texInline('+1') + ', ' + texInline('[\\frac{1}{4}, \\frac{3}{4}]') + ' üzerinde ' + texInline('-1') + ' değerini alan periyodik işaretin Fourier serisini bulunuz.',
      promptTex: 'x(t) = \\begin{cases} +1, & |t| < \\frac{1}{4} \\\\ -1, & \\frac{1}{4} < |t| < \\frac{1}{2} \\end{cases}, \\qquad T_0 = 1',
      hint: 'İşaret ' + texInline('x(t) = 2x_{\\text{darbe}}(t) - 1') + ' şeklinde yazılabilir! Böylece L10 Örnek 8 sonucundan tek satırda bile doğrulanabilir.',
      vizId: 'fw:final16-q2',
      steps: [
        {
          head: 'Temel frekans ω₀ ve DC bileşen a₀',
          note: 'Bir periyot boyunca yarı süre +1, yarı süre −1 olduğundan ortalama sıfırdır:',
          tex: '\\omega_0 = \\frac{2\\pi}{1} = 2\\pi, \\qquad a_0 = \\int_{-1/4}^{1/4} 1\\,dt + \\int_{1/4}^{3/4}(-1)\\,dt = \\frac{1}{2} - \\frac{1}{2} = 0'
        },
        {
          head: 'Analiz integrali (k ≠ 0)',
          note: '[-1/4, 3/4] periyodu seçilerek iki parçada integre edilir:',
          tex: '\\begin{aligned} a_k &= \\int_{-1/4}^{1/4} e^{-j2\\pi k t}\\,dt - \\int_{1/4}^{3/4} e^{-j2\\pi k t}\\,dt \\\\[4pt] &= \\frac{e^{-j\\frac{\\pi}{2}k} - e^{j\\frac{\\pi}{2}k}}{-j2\\pi k} - \\frac{e^{-j\\frac{3\\pi}{2}k} - e^{-j\\frac{\\pi}{2}k}}{-j2\\pi k} \\end{aligned}'
        },
        {
          head: 'Euler ile sadeleştirme ve çift/tek ayrımı',
          note: texInline('e^{-j\\frac{3\\pi}{2}k} = e^{j\\frac{\\pi}{2}k}') + ' (çünkü ' + texInline('e^{-j2\\pi k}=1') + ') olduğundan iki kesir birbirinin aynısı çıkar ve toplanır:',
          tex: 'a_k = 2\\cdot\\frac{e^{j\\frac{\\pi}{2}k} - e^{-j\\frac{\\pi}{2}k}}{j2\\pi k} = \\frac{2}{\\pi k}\\sin\\left(\\frac{\\pi}{2}k\\right) = \\begin{cases} \\dfrac{2}{\\pi k}\\sin\\left(\\dfrac{\\pi}{2}k\\right), & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift} \\end{cases}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2016 · S3 (a–c)',
      title: 'İdeal Filtrelerden Geçen Periyodik İşaretin Yeni Temel Frekansı ve Katsayıları',
      promptHtml: 'Temel frekansı ' + texInline('\\omega_0 = 2\\pi') + ' ve katsayıları ' + texInline('a_0=1,\\; a_{\\pm 1}=\\frac{1}{4},\\; a_{\\pm 2}=\\frac{1}{2},\\; a_{\\pm 3}=\\frac{1}{3}') + ' olan ' + texInline('x(t)') + ' işareti (a) ' + texInline('[-3\\pi, 3\\pi]') + ', (b) ' + texInline('[-5\\pi,-3\\pi]\\cup[3\\pi,5\\pi]') + ', (c) ' + texInline('|\\omega|>5\\pi') + ' ideal filtrelerinden geçirildiğinde çıkışın temel frekansı ve katsayılarını bulunuz.',
      promptTex: 'X(\\omega): \\quad \\omega \\in \\{0,\\; \\pm 2\\pi,\\; \\pm 4\\pi,\\; \\pm 6\\pi\\}',
      hint: 'Geçen harmoniklere göre çıkışın yeni temel frekansını (' + texInline('\\omega_{0,y}') + ') belirleyip katsayıları yeni indise göre yeniden numaralandırın!',
      vizId: 'flt:q3b',
      steps: [
        {
          head: 'a) Alçak geçiren filtre [−3π, 3π]',
          note: 'Bu bantta yalnızca ' + texInline('\\omega = 0') + ' (' + texInline('a_0=1') + ') ve ' + texInline('\\omega = \\pm 2\\pi') + ' (' + texInline('a_{\\pm 1}=\\frac{1}{4}') + ') dürtüleri kalır:',
          tex: '\\omega_{0,y} = 2\\pi, \\qquad a_0 = 1, \\quad a_1 = a_{-1} = \\frac{1}{4}'
        },
        {
          head: 'b) Bant geçiren filtre [3π, 5π] ve [−5π, −3π]',
          note: 'Yalnızca ' + texInline('\\omega = \\pm 4\\pi') + ' dürtüleri geçer (' + texInline('y(t) = \\frac{1}{2}e^{j4\\pi t} + \\frac{1}{2}e^{-j4\\pi t} = \\cos(4\\pi t)') + '). Dolayısıyla çıkışın temel frekansı artık ' + texInline('4\\pi') + ' ve bu bileşen yeni 1. harmoniktir:',
          tex: '\\omega_{0,y} = 4\\pi, \\qquad a_1 = a_{-1} = \\frac{1}{2}'
        },
        {
          head: 'c) Yüksek geçiren filtre |ω| > 5π',
          note: 'Yalnızca ' + texInline('\\omega = \\pm 6\\pi') + ' dürtüleri geçer; yeni temel frekans ' + texInline('6\\pi') + ' olur:',
          tex: '\\omega_{0,y} = 6\\pi, \\qquad a_1 = a_{-1} = \\frac{1}{3}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S2',
      title: 'İşaret Değiştiren Periyodik Dürtü Katarının Fourier Serisi',
      promptHtml: texInline('t=0') + '\'da ' + texInline('+\\delta(t)') + ', ' + texInline('t=T_0') + '\'da ' + texInline('-\\delta(t-T_0)') + ', ' + texInline('t=2T_0') + '\'da ' + texInline('+\\delta(t-2T_0)') + ' şeklinde devam eden periyodik dürtü katarının temel frekansını ve Fourier katsayılarını bulunuz.',
      promptTex: 'x(t) = \\sum_{m=-\\infty}^{\\infty} (-1)^m\\,\\delta(t - m T_0)',
      hint: 'İşaret ' + texInline('T_0') + '\'da işaret değiştirdiği için temel periyot <strong>' + texInline('2T_0') + '</strong>\'dır! İntegrali ' + texInline('[-T_0/2,\\; 3T_0/2]') + ' aralığında alıp iki dürtüyü süzün.',
      vizId: 'fw:final15-q2',
      steps: [
        {
          head: 'Temel periyot ve açısal frekans',
          note: 'Aynı işaretli dürtüler ' + texInline('2T_0') + ' arayla tekrar ettiği için temel periyot ' + texInline('T = 2T_0') + ' olur:',
          tex: '\\omega_0 = \\frac{2\\pi}{2T_0} = \\frac{\\pi}{T_0}'
        },
        {
          head: 'Bir periyot [−T₀/2, 3T₀/2] üzerinde analiz integrali',
          note: 'Bu aralıkta yalnız ' + texInline('+\\delta(t)') + ' ve ' + texInline('-\\delta(t-T_0)') + ' dürtüleri yer alır. Dürtü süzme özelliğiyle:',
          tex: 'a_k = \\frac{1}{2T_0}\\int_{-T_0/2}^{3T_0/2}\\bigl(\\delta(t) - \\delta(t-T_0)\\bigr)e^{-jk\\frac{\\pi}{T_0}t}\\,dt = \\frac{1}{2T_0}\\left(1 - e^{-jk\\pi}\\right)'
        },
        {
          head: 'e^(−jkπ) = (−1)^k ile tek/çift ayrımı',
          tex: 'a_k = \\frac{1 - (-1)^k}{2T_0} = \\begin{cases} \\dfrac{1}{T_0}, & k \\text{ tek} \\\\[6pt] 0, & k \\text{ çift} \\end{cases}'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Örnek Final 2015 · S3b',
      title: 'Üçlü Dürtü İşaretinin Periyodik Tekrarı (Fourier Serisi)',
      promptHtml: texInline('x(t) = \\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1)') + ' işareti kullanılarak ' + texInline('x_1(t) = \\sum_{m=-\\infty}^{\\infty} x(t - m T_1)') + ' (' + texInline('T_1 > 2') + ') periyodik işareti oluşturuluyor. Temel periyodunu ve Fourier seri katsayılarını bulunuz.',
      promptTex: 'x_1(t) = \\sum_{m=-\\infty}^{\\infty} x(t - m T_1), \\qquad x(t) = \\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1)',
      hint: 'İntegrali ' + texInline('[-T_1/2, T_1/2]') + ' aralığında alın; üç dürtü ' + texInline('1 - \\frac{1}{2}e^{jk\\omega_0} - \\frac{1}{2}e^{-jk\\omega_0} = 1 - \\cos(k\\omega_0)') + ' verir!',
      vizId: 'fw:final15-q3b',
      steps: [
        {
          head: 'Temel periyot ve açısal frekans',
          note: 'İşaret her ' + texInline('T_1') + ' saniyede bir tekrarlandığından temel periyot ' + texInline('T_1') + ' olur:',
          tex: '\\omega_0 = \\frac{2\\pi}{T_1}'
        },
        {
          head: 'Analiz integrali ve dürtü süzme',
          note: texInline('T_1 > 2') + ' olduğundan üç dürtü (' + texInline('t=-1, 0, +1') + ') bir periyot ' + texInline('[-T_1/2, T_1/2]') + ' içine tam sığar:',
          tex: 'a_k = \\frac{1}{T_1}\\int_{-T_1/2}^{T_1/2}\\left(\\delta(t) - \\frac{1}{2}\\delta(t+1) - \\frac{1}{2}\\delta(t-1)\\right)e^{-jk\\omega_0 t}\\,dt = \\frac{1}{T_1}\\left(1 - \\frac{e^{jk\\omega_0} + e^{-jk\\omega_0}}{2}\\right)'
        },
        {
          head: 'Euler ile sadeleştirme ve sonuç',
          tex: '\\omega_0 = \\frac{2\\pi}{T_1}, \\qquad a_k = \\frac{1 - \\cos(k\\omega_0)}{T_1}'
        }
      ]
    },
    {
      category: 'l10',
      source: 'Slayt L10 · Örnek 1, 2 & 3',
      title: 'Temel Sinüsoidler: cos(2t), sin(2t) ve Fazlı sin(2t + π/4) (S. 19–55)',
      promptHtml: 'L10\'un ilk üç temel örneğini Euler özdeşlikleriyle çözüp ' + texInline('a_k') + ' katsayılarını ve ' + texInline('X(\\omega)') + ' spektrumlarını yazınız.',
      promptTex: 'x_1(t) = \\cos(2t), \\qquad x_2(t) = \\sin(2t), \\qquad x_3(t) = \\sin\\left(2t + \\frac{\\pi}{4}\\right)',
      hint: 'Faz açısı ' + texInline('+\\frac{\\pi}{4}') + ', ' + texInline('e^{j(2t+\\pi/4)} = e^{j\\pi/4}e^{j2t}') + ' şeklinde sabit karmaşık katsayının içine geçer.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 1 (S. 19–35) — cos(2t)',
          tex: '\\cos(2t) = \\frac{1}{2}e^{j2t} + \\frac{1}{2}e^{-j2t} \\implies a_{\\pm 1} = \\frac{1}{2}, \\qquad X(\\omega) = \\pi\\delta(\\omega+2) + \\pi\\delta(\\omega-2)'
        },
        {
          head: 'Örnek 2 (S. 36–45) — sin(2t)',
          tex: '\\sin(2t) = \\frac{1}{2j}e^{j2t} - \\frac{1}{2j}e^{-j2t} \\implies a_1 = \\frac{1}{2j},\\; a_{-1} = -\\frac{1}{2j}, \\qquad X(\\omega) = -\\frac{\\pi}{j}\\delta(\\omega+2) + \\frac{\\pi}{j}\\delta(\\omega-2)'
        },
        {
          head: 'Örnek 3 (S. 46–55) — sin(2t + π/4)',
          tex: 'a_1 = \\frac{e^{j\\pi/4}}{2j},\\; a_{-1} = -\\frac{e^{-j\\pi/4}}{2j}, \\qquad X(\\omega) = -\\frac{\\pi e^{-j\\pi/4}}{j}\\delta(\\omega+2) + \\frac{\\pi e^{j\\pi/4}}{j}\\delta(\\omega-2)'
        }
      ]
    },
    {
      category: 'l10',
      source: 'Slayt L10 · Örnek 4 & 5',
      title: 'Çoklu Frekansta EBOB Kuralı cos(4t) + sin(6t) ve Kareli sin²(2t) (S. 56–77)',
      promptHtml: 'L10 Örnek 4 (' + texInline('\\cos(4t)+\\sin(6t)') + ') ve Örnek 5 (' + texInline('\\sin^2(2t)') + ') için temel frekans ' + texInline('\\omega_0') + ', katsayılar ve ' + texInline('X(\\omega)') + ' spektrumunu bulunuz.',
      promptTex: 'x_4(t) = \\cos(4t) + \\sin(6t), \\qquad x_5(t) = \\sin^2(2t)',
      hint: 'Örnek 4\'te ' + texInline('\\omega_0 = \\operatorname{EBOB}(4, 6) = 2') + ' olduğundan ' + texInline('4t = 2\\omega_0 t') + ' (' + texInline('k=\\pm 2') + ') ve ' + texInline('6t = 3\\omega_0 t') + ' (' + texInline('k=\\pm 3') + ') olur.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 4 (S. 56–65) — cos(4t) + sin(6t)',
          note: texInline('\\omega_0 = \\operatorname{EBOB}(4, 6) = 2') + ' rad/sn; ' + texInline('k=\\pm 1') + ' terimleri sıfırdır:',
          tex: 'a_{\\pm 2} = \\frac{1}{2}, \\; a_3 = \\frac{1}{2j}, \\; a_{-3} = -\\frac{1}{2j} \\implies X(\\omega) = -\\frac{\\pi}{j}\\delta(\\omega+6) + \\pi\\delta(\\omega+4) + \\pi\\delta(\\omega-4) + \\frac{\\pi}{j}\\delta(\\omega-6)'
        },
        {
          head: 'Örnek 5 (S. 66–77) — sin²(2t)',
          note: 'Euler karesi alındığında frekans iki katına (' + texInline('\\omega_0 = 4') + ') çıkar ve DC bileşen ' + texInline('a_0 = \\frac{1}{2}') + ' doğar:',
          tex: '\\sin^2(2t) = \\left(\\frac{e^{j2t}-e^{-j2t}}{2j}\\right)^2 = -\\frac{1}{4}e^{j4t} + \\frac{1}{2} - \\frac{1}{4}e^{-j4t} \\implies a_0 = \\frac{1}{2},\\; a_{\\pm 1} = -\\frac{1}{4}'
        }
      ]
    },
    {
      category: 'l10',
      source: 'Slayt L10 · Örnek 6 & 7',
      title: 'Katsayılardan Sentez (Örnek 6) ve Aynı Frekansta Fazör Toplama (Örnek 7) (S. 78–95)',
      promptHtml: '(Örnek 6) ' + texInline('\\omega_0 = 2\\pi') + ', ' + texInline('a_0=1, a_{\\pm 1}=\\frac{1}{4}, a_{\\pm 2}=\\frac{1}{3}, a_{\\pm 4}=\\frac{1}{2}') + ' katsayılarından ' + texInline('x(t)') + '\'yi sentezleyiniz; (Örnek 7) ' + texInline('1 + \\sin(\\omega_0 t) + 2\\cos(2\\omega_0 t) - \\cos(\\omega_0 t + \\frac{\\pi}{4})') + ' için ' + texInline('a_1') + '\'i bulunuz.',
      promptTex: 'x_7(t) = 1 + \\sin(\\omega_0 t) + 2\\cos(2\\omega_0 t) - \\cos\\left(\\omega_0 t + \\frac{\\pi}{4}\\right)',
      hint: 'Örnek 7\'de hem ' + texInline('\\sin(\\omega_0 t)') + ' hem ' + texInline('-\\cos(\\omega_0 t + \\frac{\\pi}{4})') + ' aynı ' + texInline('k=\\pm 1') + ' frekansına katkıda bulunduğu için ortak parantezde toplanırlar.',
      vizId: null,
      steps: [
        {
          head: 'Örnek 6 (S. 78–86) — Eşlenik çiftlerden kosinüs sentezi',
          note: 'Reel ve simetrik ' + texInline('a_k = a_{-k}') + ' için ' + texInline('a_k e^{jk\\omega_0 t} + a_{-k} e^{-jk\\omega_0 t} = 2a_k\\cos(k\\omega_0 t)') + ' kullanılır:',
          tex: 'x_6(t) = 1 + \\frac{1}{2}\\cos(2\\pi t) + \\frac{2}{3}\\cos(4\\pi t) + \\cos(8\\pi t)'
        },
        {
          head: 'Örnek 7 (S. 87–95) — k = 1 terimlerini birleştirme',
          note: texInline('a_0 = 1') + ' ve ' + texInline('a_{\\pm 2} = 1') + ' doğrudan okunur. ' + texInline('e^{j\\omega_0 t}') + ' katsayıları birleştirilirse:',
          tex: 'a_1 = \\frac{1}{2j} - \\frac{e^{j\\pi/4}}{2} = -\\frac{\\sqrt{2}}{4} - j\\left(\\frac{1}{2}+\\frac{\\sqrt{2}}{4}\\right) \\approx 0{,}9239\\,e^{-j112{,}5^\\circ}, \\qquad a_{-1} = a_1^*'
        }
      ]
    },
    {
      category: 'l10',
      source: 'Slayt L10 · Örnek 8 & 9',
      title: 'Periyodik Kare Darbe Katarı (Örnek 8) ve Dürtü Katarı (Örnek 9) (S. 96–123)',
      promptHtml: 'Analiz integralini kullanarak (Örnek 8) periyodik kare darbe katarı ve (Örnek 9) periyodik dürtü katarı ' + texInline('\\sum \\delta(t-mT)') + ' için ' + texInline('a_k') + ' ve ' + texInline('X(\\omega)') + ' ifadelerini türetiniz.',
      promptTex: 'x_8(t) = 1 \\;(|t|<T_1), \\qquad x_9(t) = \\sum_{m=-\\infty}^{\\infty} \\delta(t - mT)',
      hint: 'Örnek 8\'de ' + texInline('k=0') + ' ayrı, ' + texInline('k\\neq 0') + ' için ' + texInline('[-T_1, T_1]') + ' aralığında integral alınır; Örnek 9\'da süzme özelliği kullanılır.',
      vizId: 'fw:l10-ex8',
      steps: [
        {
          head: 'Örnek 8 (S. 96–115) — Kare darbe katarı analiz integrali',
          note: 'Darbe yalnızca ' + texInline('[-T_1, T_1]') + ' üzerinde 1 olduğundan integral sınırları ' + texInline('-T_1') + '\'den ' + texInline('+T_1') + '\'e daralır:',
          tex: '\\begin{aligned} a_0 &= \\frac{1}{T}\\int_{-T_1}^{T_1} 1\\,dt = \\frac{2T_1}{T} \\\\[4pt] a_k &= \\frac{1}{T}\\int_{-T_1}^{T_1} e^{-jk\\omega_0 t}\\,dt = \\frac{e^{jk\\omega_0 T_1} - e^{-jk\\omega_0 T_1}}{j k \\omega_0 T} = \\frac{\\sin\\left(k\\frac{2\\pi T_1}{T}\\right)}{\\pi k} \\;(k \\neq 0) \\end{aligned}'
        },
        {
          head: 'Örnek 9 (S. 116–123) — Periyodik dürtü katarı',
          note: texInline('[-T/2, T/2]') + ' aralığında yalnızca ' + texInline('\\delta(t)') + ' dürtüsü vardır:',
          tex: 'a_k = \\frac{1}{T}\\int_{-T/2}^{T/2} \\delta(t)\\,e^{-jk\\omega_0 t}\\,dt = \\frac{1}{T} \\;(\\forall k \\in \\mathbb{Z}) \\implies X(\\omega) = \\sum_{k=-\\infty}^{\\infty} \\frac{2\\pi}{T}\\,\\delta\\left(\\omega - k\\frac{2\\pi}{T}\\right)'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u4ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all' ? PROBLEMS : PROBLEMS.filter((q) => q.category === problemFilter);

    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, id] = q.vizId.split(':');
      if (kind === 'fw') {
        switchTab('wave');
        fwState.preset = id;
        document.querySelectorAll('[data-fw-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.fwPreset === id));
        renderWaveLab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'flt') {
        switchTab('filter');
        applyFltPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // NAVIGATION & INITIALIZATION
  // ==========================================================================
  let activeTab = 'notes';

  function renderActiveTab() {
    if (activeTab === 'wave') renderWaveLab();
    else if (activeTab === 'filter') renderFilterLab();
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

    setHtml('u4NotesRoot', renderNotesHtml());
    renderProblemsTab();

    const jW = document.getElementById('u4JumpWaveBtn');
    if (jW) jW.addEventListener('click', () => switchTab('wave'));
    const jF = document.getElementById('u4JumpFilterBtn');
    if (jF) jF.addEventListener('click', () => switchTab('filter'));

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 controls
    document.querySelectorAll('[data-fw-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        fwState.preset = btn.dataset.fwPreset;
        document.querySelectorAll('[data-fw-preset]').forEach((b) => b.classList.toggle('active-chip', b === btn));
        renderWaveLab();
      });
    });
    const bindFw = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        fwState[key] = parseInt(e.target.value, 10);
        renderWaveLab();
      });
    };
    bindFw('fwNSlider', 'N');
    bindFw('fwDutySlider', 'duty');
    bindFw('fwTSlider', 'Tparam');

    // Tab 3 controls
    document.querySelectorAll('[data-flt-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyFltPreset(btn.dataset.fltPreset));
    });
    const bindFlt = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        fltState[key] = parseFloat(e.target.value);
        if (key === 'low' && fltState.low > fltState.high) fltState.high = fltState.low;
        if (key === 'high' && fltState.high < fltState.low) fltState.low = fltState.high;
        if (key === 'low' || key === 'high') fltState.title = 'Özel Kesim Bandı Filtresi';
        renderFilterLab();
      });
    };
    bindFlt('fltA0Slider', 'a0');
    bindFlt('fltA1Slider', 'a1');
    bindFlt('fltA2Slider', 'a2');
    bindFlt('fltA3Slider', 'a3');
    bindFlt('fltLowSlider', 'low');
    bindFlt('fltHighSlider', 'high');

    // Tab 4 filter
    document.querySelectorAll('#u4ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u4ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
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
      else if (e.key === '2') switchTab('wave');
      else if (e.key === '3') switchTab('filter');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    renderWaveLab();
    applyFltPreset('q3a');
  }

  SL.FourierL10Lab = {
    init,
    renderNotesHtml,
    FW_PRESETS,
    FLT_PRESETS,
    evaluateFilter,
    PROBLEMS
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-4') {
      init();
    }
  }
})();
