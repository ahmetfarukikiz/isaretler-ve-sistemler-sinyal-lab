/* ==========================================================================
   Ünite 1 (L01–L03): İşaretler, Sistemler ve Konvolüsyon — SinyalLab.SignalsConvLab
   Covers Dr. Seçkin Arı's BSM307 L01, L02, L03 slides + Midterm Exam Questions
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { texInline, texBlock, fmtNum, fmtFrac, texFrac, gcd } = SL.Math;
  const { getThemeColors, setupCanvas, clearCanvas, drawGridAndAxes, plotStems } = SL.Draw;

  // ---------- Basic Discrete Signals ----------
  const uStep = (n) => (n >= 0 ? 1 : 0);
  const dImp = (n) => (n === 0 ? 1 : 0);
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

  // ==========================================================================
  // TAB 1 DATA: STUDY NOTES (ÇALIŞMA NOTU — L01–L03)
  // Vertical textbook flow, in-page #anchor TOC, no horizontal scrollbars,
  // rich rationales ("Gerekçe ve Sınav Notu") on every key concept & table.
  // ==========================================================================
  function renderNotesHtml() {
    const N = SL.Notes;
    let html = '<div class="notes-doc">';

    html += N.renderSectionToc([
      { id: 'u1-formuller', label: 'Temel Formüller (L01–L03)' },
      { id: 'u1-isaretler', label: 'İşaretler, Öteleme ve Periyodiklik (L01)' },
      { id: 'u1-sistemler', label: 'Sistem Özellikleri ve Banka Örneği (L02)' },
      { id: 'u1-konvolusyon', label: 'Konvolüsyon Sezgisi ve 4 Adım (L03)' },
      { id: 'u1-tablolar', label: 'Karşılaştırma Tabloları ve Gerekçeler' }
    ]);

    // Section 1: Key Formulas (stacked vertically so every equation is fully visible)
    html += '<section id="u1-formuller" class="notes-section">';
    html += '<h3 class="notes-section-title">1. Temel Formüller (L01, L02 ve L03)</h3>';
    html += N.renderKeyFormulas([
      {
        tag: 'BİRİM DARBE VE BİRİM BASAMAK İLİŞKİSİ · L01',
        tex: '\\begin{aligned} \\delta[n] &= u[n] - u[n-1] \\\\[6pt] u[n] &= \\sum_{k=0}^{\\infty} \\delta[n-k] = \\sum_{k=-\\infty}^{n} \\delta[k] \\\\[6pt] x[n] &= \\sum_{k=-\\infty}^{\\infty} x[k]\\,\\delta[n-k] \\end{aligned}',
        sub: 'Ayrık zamanlı herhangi bir işaret, her ' + texInline('k') + ' anındaki değerin o noktadaki birim darbeyle çarpılıp toplanmasıyla yazılabilir.',
        rationale: 'Bu ayrıştırma tüm DZD (LTI) sistem teorisinin temelidir. Birim basamak birikimli toplamdır (integralin ayrık karşılığı), birim darbe ise ardışık farktır (türevin ayrık karşılığı). Sınavlarda sonlu bir dikdörtgen darbeyi ' + texInline('u[n] - u[n-M]') + ' biçiminde yazmak konvolüsyon sınırlarını belirlemede büyük kolaylık sağlar.'
      },
      {
        tag: 'AYRIK ZAMAN PERİYODİKLİK KOŞULU · L01',
        tex: 'x[n] = e^{j\\omega_0 n} \\text{ periyodik} \\iff N = \\frac{2\\pi}{\\omega_0}\\,k \\in \\mathbb{Z}^+',
        sub: 'En küçük pozitif tam sayı ' + texInline('k') + ' için elde edilen tam sayı ' + texInline('N') + ' temel periyottur. İki periyodik işaretin toplamı için ' + texInline('N = \\operatorname{EKOK}(N_1, N_2)') + ' kullanılır.',
        rationale: 'Sürekli zamanda her sinüs/kosinüs periyodiktir; ancak ayrık zamanda ' + texInline('n') + ' yalnızca tam sayılar alabildiği için ' + texInline('\\omega_0 / (2\\pi)') + ' oranı rasyonel değilse örnekler hiçbir zaman aynı faza geri dönmez. Bu yüzden ' + texInline('\\cos(n/6)') + ' ayrık zamanda periyodik değildir. Sabit (DC) bir işaretin temel periyodu ise ' + texInline('N = 1') + ' alınır.'
      },
      {
        tag: 'KONVOLÜSYON TOPLAMI (DZD / LTI SİSTEM ÇIKIŞI) · L02–L03',
        tex: 'y[n] = x[n] * h[n] = \\sum_{k=-\\infty}^{\\infty} x[k]\\,h[n-k] = \\sum_{k=-\\infty}^{\\infty} h[k]\\,x[n-k]',
        sub: 'Doğrusal ve Zamanla Değişmez (DZD) bir sistemin giriş-çıkış ilişkisi yalnızca birim darbe cevabı ' + texInline('h[n] = \\mathbf{T}\\{\\delta[n]\\}') + ' ile eksiksiz tanımlanır.',
        rationale: 'Giriş işareti ' + texInline('x[n] = \\sum x[k]\\delta[n-k]') + ' biçiminde yazıldığında, doğrusallık toplamı ve ' + texInline('x[k]') + ' katsayılarını dışarı alır; zamanla değişmezlik ise ' + texInline('\\mathbf{T}\\{\\delta[n-k]\\} = h[n-k]') + ' olmasını sağlar. Değişme özelliği (' + texInline('x*h = h*x') + ') sayesinde sınavda hangi işaret daha kısaysa onu katlayıp kaydırmak işlem hatasını azaltır.'
      },
      {
        tag: 'DZD SİSTEM ÖZELLİKLERİNİN h[n] ÜZERİNDEN TESTİ · L03',
        tex: '\\begin{aligned} \\text{Hafızasız} &\\iff h[n] = 0 \\quad (\\forall n \\neq 0) \\quad \\text{yani } h[n] = A\\,\\delta[n] \\\\[5pt] \\text{Nedensel} &\\iff h[n] = 0 \\quad (\\forall n < 0) \\\\[5pt] \\text{Kararlı (BIBO)} &\\iff \\sum_{n=-\\infty}^{\\infty} |h[n]| < \\infty \\end{aligned}',
        sub: 'Çıkış açılımı ' + texInline('y[n] = \\cdots + h[-1]x[n+1] + h[0]x[n] + h[1]x[n-1] + \\cdots') + ' olduğundan her katsayının fiziksel anlamı doğrudan görülür.',
        rationale: texInline('h[-1], h[-2], \\dots') + ' katsayıları gelecekteki girişleri (' + texInline('x[n+1], x[n+2]') + ') çarptığı için bunlardan biri bile sıfırdan farklıysa sistem nedensel olamaz. Mutlak toplam sonluysa (' + texInline('\\sum |h[n]| = M < \\infty') + '), sınırlı her giriş (' + texInline('|x[n]| \\le B') + ') için çıkış ' + texInline('|y[n]| \\le B \\cdot M') + ' sınırını aşamaz; toplam sonsuza ıraksarsa sistem kararsızdır.'
      },
      {
        tag: 'PARALEL VE KASKAT (SERİ) DZD SİSTEM BAĞLANTILARI · L03',
        tex: '\\begin{aligned} h_{\\text{paralel}}[n] &= h_1[n] + h_2[n] \\quad (\\text{Dağılma özelliği}) \\\\[5pt] h_{\\text{kaskat}}[n] &= h_1[n] * h_2[n] \\quad (\\text{Birleşme ve değişme özelliği}) \\end{aligned}',
        sub: 'Paralel bağlı sistemlerin çıkışları toplanır; kaskat bağlı sistemlerde birincinin çıkışı ikincinin girişi olur.',
        rationale: 'Konvolüsyonun birleşme ve değişme özellikleri sayesinde kaskat bağlı iki DZD filtrenin sırası değiştirildiğinde genel çıkış değişmez (' + texInline('h_1 * h_2 = h_2 * h_1') + '). Ancak bu özellik yalnızca her iki sistem de DZD ise geçerlidir; doğrusal olmayan bloklarda sıra değiştirilemez.'
      }
    ], { layout: 'stack' });
    html += '</section>';

    // Section 2: L01 Signals & Transformations
    html += '<section id="u1-isaretler" class="notes-section">';
    html += '<h3 class="notes-section-title">2. İşaretler, Bağımsız Değişken Dönüşümleri ve Periyodiklik (L01)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'L01 · İŞARET TÜRLERİ VE ÖTELEME MANTIĞI',
        title: 'Bağımsız Değişken Dönüşümlerinde Yön Neden Ters Görünür?',
        bodyHtml:
          'İşaret; fiziksel bir büyüklüğün zaman veya konuma bağlı değişimidir: RC devresindeki kapasitör gerilimi sürekli-zamanlı ' +
          texInline('x(t)') + ', günlük BIST kapanış endeksi ayrık-zamanlı ' + texInline('x[n]') +
          ', bitlere ayrılmış ses/görüntü ise kuantalanmış sayısal işarettir. Bağımsız değişken dönüşümlerinde parantez içini sıfırlayan ' +
          texInline('n') + ' noktasına bakmak en güvenli yöntemdir:',
        formulaTex: '\\begin{aligned} x_1[n] &= x[n - 2] &&\\text{(2 örnek sağa — gecikme / geçmiş)} \\\\[4pt] x_2[n] &= x[n + 3] &&\\text{(3 örnek sola — ileri alma / gelecek)} \\\\[4pt] x_3[n] &= x[-n] &&\\text{(n = 0 eksenine göre ayna yansıması)} \\end{aligned}',
        rationale: texInline('x[n-2]') + ' ifadesinde orijinal ' + texInline('x[0]') + ' örneğini görmek için ' + texInline('n-2=0 \\implies n=2') + ' yazılmalıdır. Yani olay 2 adım daha geç gerçekleştiği için grafik sağa kayar. Benzer şekilde ' + texInline('x[n] = (1/2)^n u[n]') + ' ters çevrildiğinde ' + texInline('x[-n] = (1/2)^{-n} u[-n] = 2^n u[-n]') + ' olur ve ' + texInline('n \\le 0') + ' bölgesinde sola doğru azalır.'
      }
    ]);
    html += '</section>';

    // Section 3: L02 Systems & Bank Example
    html += '<section id="u1-sistemler" class="notes-section">';
    html += '<h3 class="notes-section-title">3. Temel Sistem Özellikleri ve Gerçek Dünya Modeli (L02)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'GERÇEK DÜNYA · L02 AÇILIŞ ÖRNEĞİ',
        kind: 'realworld',
        title: 'Banka Faiz Hesabı Bir Ayrık-Zaman Sistemidir',
        bodyHtml:
          'Dr. Seçkin Arı\'nın L02 slaytlarındaki giriş örneği: Her yıl yatırılan para ' + texInline('x[n]') +
          ', yıl sonu toplam bakiye ' + texInline('y[n]') + ' ve yıllık faiz %10 olsun. Bu sistem bir önceki yılın bakiyesini hatırladığı için <strong>hafızalı</strong>, gelecek yatırımları bilmediği için <strong>nedensel</strong>, faiz oranı yıllara göre değişmediği için <strong>zamanla değişmez</strong> ve sıfır başlangıç bakiyesiyle (' + texInline('y[-1]=0') + ') <strong>doğrusal</strong>dır.',
        formulaTex: 'y[n] = y[n-1] + 0{,}1\\,y[n-1] + x[n] = 1{,}1\\,y[n-1] + x[n]',
        rationale: 'Sadece ' + texInline('n=0') + ' anında 1 TL yatırılsa bile (birim darbe girişi) bakiye her yıl ' + texInline('(1{,}1)^n') + ' şeklinde katlanarak sonsuza büyür. Sınırlı bir giriş sınırsız çıkış ürettiği için banka faiz sistemi <strong>BIBO kararsızdır</strong> — finansal olarak sevindirici, kontrol mühendisliğinde ise tehlikeli (kararsız) bir davranıştır.'
      },
      {
        eyebrow: 'L02 · SINAVDA HIZLI KONTROL MANTIĞI',
        title: '6 Sistem Özelliğini Test Ederken Yapılan En Yaygın Hatalar',
        bodyHtml:
          '<strong>1) Doğrusallık:</strong> İlk bakışta ' + texInline('y[n] = 2x[n] + 3') + ' doğrusal bir doğru denklemi gibi görünür ama <strong>doğrusal sistem değildir</strong>; çünkü sıfır girişe sıfır çıkış (' + texInline('\\mathbf{T}\\{0\\}=0') + ') şartını bozar.<br/>' +
          '<strong>2) Zamanla Değişmezlik:</strong> Sistem katsayısı açıkça ' + texInline('n') + ' içeriyorsa (ör. ' + texInline('n^2 x[n+2]') + ') girişi kaydırdığınızda katsayı kaymaz; dolayısıyla sistem zamanla değişir.<br/>' +
          '<strong>3) Ters Çevrilebilirlik:</strong> ' + texInline('x[n]') + '\'yi ' + texInline('y[n]') + ' cinsinden tekil çözebilmelisiniz. Kare alma (' + texInline('\\pm\\sqrt{\\cdot}') + ') veya belli bir ' + texInline('n') + ' anında sıfırla çarpma (' + texInline('n^2') + ' için ' + texInline('n=0') + ') bilgiyi kalıcı olarak yok eder.',
        rationale: 'Doğrusallık ve zamanla değişmezlik birbirinden tamamen bağımsızdır: Sistem A zamanla değişmez ama doğrusal değildir; Sistem C ise doğrusal ama zamanla değişir. Konvolüsyon yalnızca ikisinin de sağlandığı DZD (LTI) sistemlerde geçerlidir.'
      }
    ]);
    html += '</section>';

    // Section 4: L03 Convolution
    html += '<section id="u1-konvolusyon" class="notes-section">';
    html += '<h3 class="notes-section-title">4. Konvolüsyon Sezgisi ve 4 Adımlı Çözüm Stratejisi (L03)</h3>';
    html += N.renderConceptCards([
      {
        eyebrow: 'GERÇEK DÜNYA · L03 KONVOLÜSYON',
        kind: 'realworld',
        title: 'Konvolüsyon Gerçek Dünyada Ne Anlatır?',
        bodyHtml:
          'Boş bir salonda tek bir el çırptığınızda (' + texInline('\\delta[n]') + ') kulağınıza ulaşan sönümlenen yankı profili o odanın <strong>birim darbe cevabı ' + texInline('h[n]') + '</strong>\'dir. Salonda konuşurken veya müzik çalarken (' + texInline('x[n]') + '), sesin her anlık örneği kendi şiddetiyle orantılı gecikmiş bir yankı bırakır ve mevcut anda duyduğunuz ses tüm geçmiş darbelerin üst üste binmiş toplamıdır. Ses ekosu, gürültü azaltan hareketli ortalama filtreleri ve görüntü bulanıklaştırma aynı konvolüsyon toplamıyla çalışır.',
        formulaTex: 'y[n] = \\sum_{k=-\\infty}^{\\infty} \\underbrace{x[k]}_{k\\text{ anındaki darbe}} \\cdot \\underbrace{h[n-k]}_{k\\text{ adım gecikmiş sistem cevabı}}',
        rationale: 'İfadedeki ' + texInline('h[n-k]') + ' teriminin ters dönmüş görünmesinin fiziksel sebebi şudur: ' + texInline('n') + ' anındaki çıktıyı hesaplarken daha eski bir girişin (' + texInline('k') + ' küçük) üzerinden daha uzun süre (' + texInline('n-k') + ' büyük) geçmiştir; dolayısıyla eski girişler darbe cevabının kuyruğuyla, en yeni girişler ise darbe cevabının başıyla çarpılır.'
      },
      {
        eyebrow: 'SINAV STRATEJİSİ · L03',
        title: 'Katla → Kaydır → Çarp → Topla (4 Adımlı Yöntem)',
        bodyHtml:
          '<strong>Adım 1 (Değişken değişimi ve katlama):</strong> ' + texInline('n \\to k') + ' yazın; ' + texInline('x[k]') + ' sabit dursun, ' + texInline('h[k]') + '\'yi ' + texInline('k=0') + ' eksenine göre katlayıp ' + texInline('h[-k]') + ' çizin.<br/>' +
          '<strong>Adım 2 (Kaydırma):</strong> ' + texInline('h[-k]') + ' grafiğini ' + texInline('n') + ' birim sağa kaydırarak ' + texInline('h[n-k]') + ' elde edin (' + texInline('n<0') + ' ise sola kayar).<br/>' +
          '<strong>Adım 3 (Kritik çakışma bölgeleri):</strong> ' + texInline('x[k]') + ' ile ' + texInline('h[n-k]') + '\'nin başlangıç/bitiş noktalarının kesiştiği ' + texInline('n') + ' sınırlarını ayrı bölgeler hâlinde belirleyin.<br/>' +
          '<strong>Adım 4 (Geometrik seri):</strong> Her bölgede ortak ' + texInline('n') + ' çarpanını toplam dışına çekip aşağıdaki seri formüllerini uygulayın:',
        formulaTex: '\\begin{aligned} \\sum_{k=0}^{N} r^k &= \\frac{1 - r^{N+1}}{1 - r} &&(r \\neq 1) \\\\[6pt] \\sum_{k=0}^{\\infty} r^k &= \\frac{1}{1 - r} &&(|r| < 1) \\end{aligned}',
        rationale: 'Toplam alt sınırı ' + texInline('k = 0') + ' yerine ' + texInline('k = m') + ' olduğunda, ' + texInline('l = k - m') + ' değişken değişimi yaparak toplamı sıfırdan başlatmak veya ' + texInline('\\sum_{k=m}^{N} r^k = \\frac{r^m - r^{N+1}}{1 - r}') + ' formülünü doğrudan kullanmak işaret ve üs hatalarını önler.'
      }
    ]);
    html += '</section>';

    // Section 5: Summary Comparison Tables with Clean Columns + Expanded Rationales Underneath
    html += '<section id="u1-tablolar" class="notes-section">';
    html += '<h3 class="notes-section-title">5. Özet Karşılaştırma Tabloları ve Ayrıntılı Gerekçeler</h3>';
    html += N.renderPropertyTable(
      'Slayt L02 — 6 Sistem Özelliği ve Örnek 1–18 Karşılaştırma Tablosu',
      ['Sistem / Denklem', 'Hafızalı', 'Ters Çevrilebilir', 'Nedensel', 'Kararlı', 'Zamanla Değişmez', 'Doğrusal'],
      [
        [
          '<strong>Sistem A:</strong> ' + texInline('y[n] = 2x[n] + 3'),
          '<span class="prop-badge no">Hafızasız</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge no">Hayır</span>'
        ],
        [
          '<strong>Sistem B:</strong> ' + texInline('y[n] = 6(x[n-3])^2'),
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge no">Hayır</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge yes">Evet</span>',
          '<span class="prop-badge no">Hayır</span>'
        ],
        [
          '<strong>Sistem C:</strong> ' + texInline('y[n] = n^2 x[n+2]'),
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge no">Hayır</span>',
          '<span class="prop-badge no">Hayır</span>',
          '<span class="prop-badge no">Hayır</span>',
          '<span class="prop-badge no">Hayır</span>',
          '<span class="prop-badge yes">Evet</span>'
        ]
      ],
      [
        {
          label: 'Sistem A Gerekçesi (' + texInline('y[n]=2x[n]+3') + ')',
          html: 'Yalnızca anlık ' + texInline('x[n]') + ' kullanır (hafızasız ve nedensel). Tersi ' + texInline('x[n]=(y[n]-3)/2') + ' tekildir. ' + texInline('|x[n]| \\le N \\implies |y[n]| \\le 2N+3') + ' olduğundan kararlıdır. Giriş kaydırıldığında çıkış aynı miktar kayar (zamanla değişmez). Ancak sabit ' + texInline('+3') + ' terimi yüzünden ' + texInline('T\\{0\\}=3 \\neq 0') + ' olduğu için <strong>doğrusal değildir</strong>.'
        },
        {
          label: 'Sistem B Gerekçesi (' + texInline('y[n]=6(x[n-3])^2') + ')',
          html: '3 adım önceki ' + texInline('x[n-3]') + ' değerini sakladığı için hafızalı ve nedenseldir. Kare alma işlemi işareti yok ettiğinden ' + texInline('x[n] = \\pm\\sqrt{y[n+3]/6}') + ' tekil değildir (ters çevrilemez) ve ' + texInline('(ax_1+bx_2)^2 \\neq a x_1^2 + b x_2^2') + ' (doğrusal değildir). Sınırlı girişte ' + texInline('|y[n]| \\le 6N^2') + ' kaldığı için kararlı ve katsayılar sabit olduğundan zamanla değişmezdir.'
        },
        {
          label: 'Sistem C Gerekçesi (' + texInline('y[n]=n^2 x[n+2]') + ')',
          html: 'Gelecekteki ' + texInline('x[n+2]') + ' örneğine ihtiyaç duyduğu için nedensel değil ve hafızalıdır. Ters formülü ' + texInline('x[n]=y[n-2]/(n-2)^2') + ' ifadesi ' + texInline('n=2') + ' noktasında sıfıra bölme hatası verir (ters çevrilemez). Sınırlı ' + texInline('x[n]=1') + ' girişi için ' + texInline('y[n]=n^2 \\to \\infty') + ' olduğundan kararsızdır. Dış katsayı ' + texInline('n^2') + ' zamana bağlı olduğundan zamanla değişir; ancak süperpozisyonu bozmadığı için <strong>doğrusaldır</strong>.'
        }
      ]
    );

    html += N.renderPropertyTable(
      'Slayt L03 — Birim Darbe Cevabından (h[n]) DZD Sistem Özellikleri (Örnek 4–12)',
      ['Birim Darbe Cevabı ' + texInline('h[n]'), 'Hafızalı mı?', 'Nedensel mi?', 'Kararlı (BIBO) mı?'],
      [
        [
          texInline('h[n] = a^n u[n]'),
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge yes">Nedensel</span>',
          '<span class="prop-badge cond">' + texInline('|a| < 1') + ' ise Kararlı</span>'
        ],
        [
          texInline('h[n] = \\delta[n - n_0]'),
          '<span class="prop-badge cond">' + texInline('n_0 = 0') + ' ise Hafızasız</span>',
          '<span class="prop-badge cond">' + texInline('n_0 \\ge 0') + ' ise Nedensel</span>',
          '<span class="prop-badge yes">Her zaman Kararlı</span>'
        ],
        [
          texInline('h[n] = u[n]') + ' veya ' + texInline('u[n-1]'),
          '<span class="prop-badge yes">Hafızalı</span>',
          '<span class="prop-badge yes">Nedensel</span>',
          '<span class="prop-badge no">Kararsız</span>'
        ]
      ],
      [
        {
          label: texInline('h[n] = a^n u[n]') + ' Gerekçesi',
          html: texInline('n \\ge 1') + ' için ' + texInline('h[n] = a^n \\neq 0') + ' olduğundan geçmiş girişlere bağlıdır (hafızalı). ' + texInline('n < 0') + ' bölgesinde ' + texInline('u[n]=0') + ' olduğu için nedenseldir. Mutlak toplam ' + texInline('\\sum_{n=0}^{\\infty}|a|^n') + ' yalnızca ' + texInline('|a|<1') + ' iken ' + texInline('\\frac{1}{1-|a|}') + ' değerine yakınsar; ' + texInline('|a| \\ge 1') + ' iken sonsuza gider (kararsız).'
        },
        {
          label: texInline('h[n] = \\delta[n - n_0]') + ' Gerekçesi',
          html: 'Saf zaman kaydırıcıdır (' + texInline('y[n] = x[n-n_0]') + '). ' + texInline('n_0=0') + ' iken anlık çalışır (hafızasız); ' + texInline('n_0>0') + ' gecikme (hafızalı ve nedensel), ' + texInline('n_0<0') + ' ise gelecekten okuma (nedensel değil) demektir. Tek bir darbe olduğu için ' + texInline('\\sum |h[n]| = 1 < \\infty') + ' her ' + texInline('n_0') + ' değerinde kararlıdır.'
        },
        {
          label: texInline('h[n] = u[n]') + ' / ' + texInline('u[n-1]') + ' Gerekçesi',
          html: 'Akümülatör (toplayıcı) sistemdir: ' + texInline('y[n] = \\sum_{k=-\\infty}^{n} x[k]') + '. Geçmiş tüm örnekleri biriktirdiği için hafızalı, ' + texInline('n<0') + ' için ' + texInline('h[n]=0') + ' olduğundan nedenseldir. Ancak ' + texInline('\\sum |h[n]| = 1+1+1+\\cdots = \\infty') + ' olduğundan sınırlı ' + texInline('x[n]=u[n]') + ' girişine sınırsız artan rampa çıkışı üretir (kararsız).'
        }
      ]
    );
    html += '</section>';

    html += '</div>';
    return html;
  }

  // ==========================================================================
  // TAB 2: SIGNALS, PERIODICITY & SYSTEM PROPERTIES LAB
  // ==========================================================================
  const BASE_SIGNALS = {
    exp: {
      name: 'Üstel Azalan',
      tex: 'x[n] = \\left(\\frac{1}{2}\\right)^n u[n]',
      fn: (n) => (n >= 0 ? Math.pow(0.5, n) : 0),
      yRange: [-0.2, 1.25],
      transformedTex(shift, flip) {
        if (!flip) {
          const s = shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`);
          return `x_1[n] = x[${s}] = \\left(\\frac{1}{2}\\right)^{${s}} u[${s}]`;
        }
        const arg = shift === 0 ? '-n' : (shift > 0 ? `-n + ${shift}` : `-n - ${-shift}`);
        const pow = shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`);
        return `x_1[n] = x[${arg}] = 2^{${pow}} u[${arg}]`;
      }
    },
    'unit-step': {
      name: 'Birim Basamak',
      tex: 'x[n] = u[n]',
      fn: (n) => uStep(n),
      yRange: [-0.2, 1.3],
      transformedTex(shift, flip) {
        const arg = !flip
          ? (shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`))
          : (shift === 0 ? '-n' : (shift > 0 ? `-n + ${shift}` : `-n - ${-shift}`));
        return `x_1[n] = u[${arg}]`;
      }
    },
    'unit-impulse': {
      name: 'Birim Darbe',
      tex: 'x[n] = \\delta[n]',
      fn: (n) => dImp(n),
      yRange: [-0.2, 1.3],
      transformedTex(shift, flip) {
        const arg = !flip
          ? (shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`))
          : (shift === 0 ? '-n' : (shift > 0 ? `-n + ${shift}` : `-n - ${-shift}`));
        return `x_1[n] = \\delta[${arg}]`;
      }
    },
    pulse: {
      name: 'Sonlu Darbe (L03)',
      tex: 'x[n] = u[n] - u[n-5]',
      fn: (n) => (n >= 0 && n <= 4 ? 1 : 0),
      yRange: [-0.2, 1.3],
      transformedTex(shift, flip) {
        const arg = !flip
          ? (shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`))
          : (shift === 0 ? '-n' : (shift > 0 ? `-n + ${shift}` : `-n - ${-shift}`));
        return `x_1[n] = x[${arg}]`;
      }
    },
    'l02-finite': {
      name: 'L02 Ayrıştırma Dizisi',
      tex: 'x[n] = \\frac{1}{2}\\delta[n+1] + 2\\delta[n] + \\delta[n-1] - \\frac{1}{2}\\delta[n-2]',
      fn: (n) => ({ '-1': 0.5, 0: 2, 1: 1, 2: -0.5 }[n] || 0),
      yRange: [-1.0, 2.5],
      transformedTex(shift, flip) {
        const arg = !flip
          ? (shift === 0 ? 'n' : (shift > 0 ? `n - ${shift}` : `n + ${-shift}`))
          : (shift === 0 ? '-n' : (shift > 0 ? `-n + ${shift}` : `-n - ${-shift}`));
        return `x_1[n] = x[${arg}]`;
      }
    }
  };

  const trState = { sig: 'exp', shift: 2, flip: false };

  function renderTransformMode() {
    const base = BASE_SIGNALS[trState.sig];
    const evalOut = (n) => {
      const idx = trState.flip ? -n + trState.shift : n - trState.shift;
      return base.fn(idx);
    };

    const shiftLbl = trState.shift === 0 ? '0 (Öteleme yok)'
      : (trState.shift > 0 ? `+${trState.shift} (Sağa)` : `${trState.shift} (Sola)`);
    setText('trShiftVal', shiftLbl);
    setText('trFlipVal', trState.flip ? 'Açık (−n)' : 'Kapalı');
    setHtml('trBaseBadge', texInline(base.tex));
    setHtml('trOrigBadge', texInline('x[n]'));
    const argStr = !trState.flip
      ? (trState.shift === 0 ? 'n' : (trState.shift > 0 ? `n - ${trState.shift}` : `n + ${-trState.shift}`))
      : (trState.shift === 0 ? '-n' : (trState.shift > 0 ? `-n + ${trState.shift}` : `-n - ${-trState.shift}`));
    setHtml('trOutBadge', texInline(`x[${argStr}]`));

    const meaning = !trState.flip
      ? (trState.shift > 0 ? `İşaret <strong>${trState.shift} örnek sağa</strong> (geçmişe/gecikmeye) ötelendi.`
        : trState.shift < 0 ? `İşaret <strong>${-trState.shift} örnek sola</strong> (geleceğe) ötelendi.`
        : 'Öteleme sıfır; işaret değişmedi.')
      : (trState.shift === 0
        ? 'İşaret <strong>n = 0 eksenine göre ters çevrildi</strong> (ayna yansıması).'
        : `Önce ters çevirme, sonra ${trState.shift > 0 ? `${trState.shift} birim sağa` : `${-trState.shift} birim sola`} kaydırma uygulandı (${texInline(`x[${argStr}]`)}).`);

    setHtml('trFormulaBox',
      `<strong>Dönüşüm İfadesi:</strong>` +
      texBlock(base.transformedTex(trState.shift, trState.flip)) +
      `<div class="step-note">${meaning}</div>`
    );

    // Build discrete impulse decomposition preview for visible non-zero samples
    const terms = [];
    for (let k = -8; k <= 8; k++) {
      const v = evalOut(k);
      if (Math.abs(v) > 1e-4 && terms.length < 6) {
        const dArg = k === 0 ? 'n' : (k > 0 ? `n - ${k}` : `n + ${-k}`);
        const coef = Math.abs(v - 1) < 1e-4 ? '' : (Math.abs(v + 1) < 1e-4 ? '-' : texFrac(v) + '\\,');
        terms.push(`${coef}\\delta[${dArg}]`);
      }
    }
    const decompStr = terms.length
      ? `x_1[n] = ` + terms.join(' + ').replace(/\+ -/g, '- ') + (trState.sig === 'exp' || trState.sig === 'unit-step' ? ' + \\cdots' : '')
      : 'x_1[n] = 0';
    setHtml('trDecompBox',
      `<strong>Birim Darbe Ayrışımı (${texInline('x_1[n] = \\sum x_1[k]\\,\\delta[n-k]')}):</strong>` +
      texBlock(decompStr)
    );

    // Draw original and transformed stem charts
    drawDiscretePlot('trOrigCanvas', -10, 10, base.yRange[0], base.yRange[1], (n) => base.fn(n), 'blue', 'x[n]');
    drawDiscretePlot('trOutCanvas', -10, 10, base.yRange[0], base.yRange[1], evalOut, 'amber', 'x₁[n]');
  }

  function drawDiscretePlot(canvasId, nMin, nMax, yMin, yMax, fn, colorKey, yLabel) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);
    const pad = { l: 46, r: 20, t: 24, b: 32 };
    const xTicks = [];
    const step = (nMax - nMin) > 20 ? 5 : 2;
    for (let n = Math.ceil(nMin / step) * step; n <= nMax; n += step) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, nMin - 0.6, nMax + 0.6, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel
    });
    const items = [];
    for (let n = nMin; n <= nMax; n++) {
      items.push({ x: n, y: fn(n), color: c[colorKey] || c.blue });
    }
    plotStems(ctx, mapX, mapY, items, { radius: 4 });
  }

  // ---------- Mode B: Periodicity Tester (L01 Ex 4–8) ----------
  const perState = { type: 'cos-pi', p: 2, q: 12 };

  function analyzePeriodicity() {
    const { type, p, q } = perState;
    if (type === 'const') {
      return {
        periodic: true,
        N: 1,
        sigTex: 'x[n] = 2',
        fn: () => 2,
        yRange: [-0.4, 2.6],
        steps: [
          { head: 'Sabit işaret tanımı (L01 Örnek 8a)', note: 'Her örnekte genlik aynıdır: ' + texInline('x[n] = x[n+1] = 2') + '.', tex: 'N = 1' }
        ],
        caption: 'Sabit (DC) ayrık işaretler her ' + texInline('1') + ' örnekte kendini tekrar ettiği için temel periyodu ' + texInline('N = 1') + ' olur.'
      };
    }
    if (type === 'sum-ekok') {
      return {
        periodic: true,
        N: 24,
        sigTex: 'x[n] = \\cos\\left(\\frac{\\pi}{3}n\\right) + \\sin\\left(\\frac{\\pi}{4}n\\right)',
        fn: (n) => Math.cos((Math.PI / 3) * n) + Math.sin((Math.PI / 4) * n),
        yRange: [-2.3, 2.3],
        steps: [
          { head: '1. bileşenin temel periyodu', tex: 'N_1 = \\frac{2\\pi}{\\pi/3}\\,k = 6k \\implies N_1 = 6' },
          { head: '2. bileşenin temel periyodu', tex: 'N_2 = \\frac{2\\pi}{\\pi/4}\\,m = 8m \\implies N_2 = 8' },
          { head: 'Toplamın temel periyodu (L01 Örnek 7 — EKOK)', tex: 'N = \\operatorname{EKOK}(6, 8) = 24' }
        ],
        caption: 'İki periyodik işaretin toplamı, bileşen periyotlarının en küçük ortak katında (' + texInline('N = 24') + ') tekrar eder.'
      };
    }
    if (type === 'cos-nopi') {
      const g = gcd(p, q);
      const rp = p / g, rq = q / g;
      const wTex = rq === 1 ? (rp === 1 ? 'n' : `${rp}n`) : (rp === 1 ? `\\frac{n}{${rq}}` : `\\frac{${rp}}{${rq}}n`);
      const numN = 2 * rq;
      const nFrac = rp === 1 ? `${numN}\\pi k` : `\\frac{${numN}\\pi}{${rp}}k`;
      return {
        periodic: false,
        N: null,
        sigTex: `x[n] = \\cos\\left(${wTex}\\right)`,
        fn: (n) => Math.cos((p / q) * n),
        yRange: [-1.3, 1.3],
        steps: [
          { head: 'Periyodiklik koşulu', tex: 'N = \\frac{2\\pi}{\\omega_0}\\,k = \\frac{2\\pi}{' + (rq === 1 ? rp : `\\frac{${rp}}{${rq}}`) + '}\\,k = ' + nFrac },
          { head: 'Sonuç (L01 Örnek 6)', note: texInline('\\pi') + ' irrasyonel olduğu için hiçbir pozitif tam sayı ' + texInline('k') + ' değeri ' + texInline('N') + '\'yi tam sayı yapamaz.', tex: '\\text{Geçerli tam sayı } N \\text{ yok} \\implies \\text{Periyodik değil!}' }
        ],
        caption: 'Sürekli zamanda ' + texInline('\\cos(t/6)') + ' periyodiktir ama ayrık zamanda örnekler yalnızca tam sayı ' + texInline('n') + ' noktalarında alındığı için ' + texInline('\\omega_0 / 2\\pi') + ' rasyonel değilse işaret <strong>periyodik değildir</strong>.'
      };
    }
    if (type === 'cos2-pi') {
      // cos^2((p*pi/q)n) = 1/2 + 1/2 cos((2p*pi/q)n)
      const g1 = gcd(p, q);
      const rp1 = p / g1, rq1 = q / g1;
      const g2 = gcd(2 * p, q);
      const rp2 = (2 * p) / g2, rq2 = q / g2;
      const wOrig = rq1 === 1 ? (rp1 === 1 ? '\\pi n' : `${rp1}\\pi n`) : (rp1 === 1 ? `\\frac{\\pi}{${rq1}}n` : `\\frac{${rp1}\\pi}{${rq1}}n`);
      const wDbl = rq2 === 1 ? (rp2 === 1 ? '\\pi n' : `${rp2}\\pi n`) : (rp2 === 1 ? `\\frac{\\pi}{${rq2}}n` : `\\frac{${rp2}\\pi}{${rq2}}n`);
      const gN = gcd(2 * rq2, rp2);
      const N = (2 * rq2) / gN;
      const kMin = rp2 / gN;
      return {
        periodic: true,
        N,
        sigTex: `x[n] = \\cos^2\\left(${wOrig}\\right)`,
        fn: (n) => Math.pow(Math.cos(((p * Math.PI) / q) * n), 2),
        yRange: [-0.25, 1.25],
        steps: [
          { head: 'Yarım açı dönüşümü (L01 Örnek 8b)', tex: `x[n] = \\frac{1 + \\cos\\left(${wDbl}\\right)}{2} = \\underbrace{\\frac{1}{2}}_{N_1 = 1} + \\underbrace{\\frac{1}{2}\\cos\\left(${wDbl}\\right)}_{x_2[n]}` },
          { head: '2. bileşenin temel periyodu', tex: `N_2 = \\frac{2\\pi}{${rp2 === 1 ? '\\pi' : rp2 + '\\pi'}/${rq2}}\\,k = ${kMin === 1 ? `${N}k` : `\\frac{${N}}{${kMin}}k`} \\implies k=${kMin} \\text{ için } N_2 = ${N}` },
          { head: 'EKOK ile genel periyot', tex: `N = \\operatorname{EKOK}(1, ${N}) = ${N}` }
        ],
        caption: 'Karesi alınan kosinüs yarım açı formülüyle DC + ' + texInline('2\\omega_0') + ' frekanslı kosinüse ayrılır; periyot ' + texInline(`N = ${N}`) + ' bulunur.'
      };
    }

    // Standard cos((p*pi/q)n) or sin((p*pi/q)n)
    const fnName = type === 'sin-pi' ? '\\sin' : '\\cos';
    const jsTrig = type === 'sin-pi' ? Math.sin : Math.cos;
    const gN = gcd(2 * q, p);
    const N = (2 * q) / gN;
    const kMin = p / gN;
    const wTex = q === 1 ? (p === 1 ? '\\pi' : `${p}\\pi`) : (p === 1 ? `\\frac{\\pi}{${q}}` : `\\frac{${p}\\pi}{${q}}`);
    return {
      periodic: true,
      N,
      sigTex: `x[n] = ${fnName}\\left(${wTex}\\,n\\right)`,
      fn: (n) => jsTrig(((p * Math.PI) / q) * n),
      yRange: [-1.3, 1.3],
      steps: [
        { head: 'Temel periyot formülü (L01 Slayt 55)', tex: `N = \\frac{2\\pi}{\\omega_0}\\,k = \\frac{2\\pi}{${wTex}}\\,k = ${kMin === 1 ? `${N}k` : `\\frac{${N}}{${kMin}}k`}` },
        { head: 'En küçük pozitif tam sayı k seçimi', note: texInline(`k = ${kMin}`) + ' alındığında ' + texInline('N') + ' tam sayı olur.', tex: `N = ${N} \\implies x[0] = x[${N}] = x[${2 * N}] = \\cdots` }
      ],
      caption: texInline(`\\omega_0 = ${wTex}`) + ' için her ' + texInline(`N = ${N}`) + ' örnekte (toplam ' + texInline(`${kMin}`) + ' tam döngü sonunda) dizi değerleri birebir tekrar eder.'
    };
  }

  function renderPeriodicMode() {
    const res = analyzePeriodicity();
    const isParam = !['const', 'sum-ekok'].includes(perState.type);
    const pRow = document.getElementById('perPRow');
    const qRow = document.getElementById('perQRow');
    if (pRow) pRow.style.display = isParam ? 'grid' : 'none';
    if (qRow) qRow.style.display = isParam ? 'grid' : 'none';
    setText('perPVal', String(perState.p));
    setText('perQVal', String(perState.q));

    const badge = document.getElementById('perVerdictBadge');
    if (badge) {
      badge.className = 'prop-badge ' + (res.periodic ? 'yes' : 'no');
      badge.textContent = res.periodic ? `Periyodik (N = ${res.N})` : 'Periyodik Değil';
    }
    setHtml('perPeriodBadge', res.periodic ? texInline(`N = ${res.N}`) : texInline('\\text{Periyodik değil}'));
    setHtml('perStepsBox',
      `<h4>Adım Adım Hesaplama</h4>` +
      `<div class="formula-box mb-12">${texBlock(res.sigTex)}</div>` +
      `<ol class="solution-steps">` +
      res.steps.map((s) => `<li><span class="step-head">${s.head}</span>${s.note ? `<p class="step-note">${s.note}</p>` : ''}${s.tex ? texBlock(s.tex) : ''}</li>`).join('') +
      `</ol>`
    );
    setHtml('perCaption', res.caption);

    // Draw periodic stem chart with highlighted first period [0, N]
    const canvas = document.getElementById('perCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);
    const nMax = res.periodic ? Math.min(36, Math.max(16, res.N * 2 + 2)) : 28;
    const pad = { l: 46, r: 20, t: 26, b: 32 };
    const xStep = nMax > 24 ? 5 : 2;
    const xTicks = [];
    for (let n = 0; n <= nMax; n += xStep) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, -1, nMax + 1, res.yRange[0], res.yRange[1], {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel: 'x[n]'
    });

    // Shaded first period box [0, N]
    if (res.periodic && res.N <= nMax) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 132, 199, 0.09)';
      const x0 = mapX(0);
      const xN = mapX(res.N);
      ctx.fillRect(x0, pad.t, xN - x0, h - pad.t - pad.b);
      ctx.strokeStyle = c.amber;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(xN, pad.t);
      ctx.lineTo(xN, h - pad.b);
      ctx.stroke();
      ctx.fillStyle = c.amber;
      ctx.font = '600 11px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`1 Periyot (N = ${res.N})`, (x0 + xN) / 2, pad.t + 12);
      ctx.restore();
    }

    const items = [];
    for (let n = 0; n <= nMax; n++) {
      const isRep = res.periodic && n > 0 && n % res.N === 0;
      items.push({
        x: n,
        y: res.fn(n),
        color: isRep ? c.amber : c.blue,
        highlight: isRep || n === 0
      });
    }
    plotStems(ctx, mapX, mapY, items, { radius: 3.8 });
  }

  // ---------- Mode C: System Properties Inspector (L02 Ex 1–18 & L03 h[n]) ----------
  const SYSTEMS = {
    sysA: {
      title: 'Sistem A (L02 Örnek 1, 4, 7, 10, 13, 16)',
      ref: 'BSM307_L02 · S. 12–62',
      eqTex: 'y[n] = \\mathbf{T}\\{x[n]\\} = 2x[n] + 3',
      evalSys: (xFn, n) => 2 * xFn(n) + 3,
      props: () => [
        { name: 'Hafızalı mı?', status: 'no', label: 'Hafızasız', note: 'Çıkış yalnızca o anki ' + texInline('x[n]') + ' değerine bağlı.' },
        { name: 'Ters Çevrilebilir', status: 'yes', label: 'Evet', note: texInline('x[n] = \\frac{y[n]-3}{2}') + ' tekil olarak çözülebilir.' },
        { name: 'Nedensel', status: 'yes', label: 'Evet', note: 'Gelecek giriş örneği (' + texInline('n+k') + ') kullanılmaz.' },
        { name: 'Kararlı (BIBO)', status: 'yes', label: 'Evet', note: texInline('|x[n]| \\le N \\implies |y[n]| \\le 2N+3 < \\infty') + '.' },
        { name: 'Zamanla Değişmez', status: 'yes', label: 'Evet', note: texInline('T\\{x[n-k]\\} = 2x[n-k]+3 = y[n-k]') + '.' },
        { name: 'Doğrusal', status: 'no', label: 'Doğrusal Değil', note: 'Sabit ' + texInline('+3') + ' terimi yüzünden ' + texInline('T\\{0\\} = 3 \\neq 0') + ' (toplanabilirlik bozulur).' }
      ]
    },
    sysB: {
      title: 'Sistem B (L02 Örnek 2, 5, 8, 11, 14, 17)',
      ref: 'BSM307_L02 · S. 14–67',
      eqTex: 'y[n] = \\mathbf{T}\\{x[n]\\} = 6\\,(x[n-3])^2',
      evalSys: (xFn, n) => 6 * Math.pow(xFn(n - 3), 2),
      props: () => [
        { name: 'Hafızalı mı?', status: 'yes', label: 'Hafızalı', note: '3 adım önceki ' + texInline('x[n-3]') + ' değerini saklaması gerekir.' },
        { name: 'Ters Çevrilebilir', status: 'no', label: 'Hayır', note: texInline('x[n] = \\pm\\sqrt{y[n+3]/6}') + ' işaret belirsizliği taşır.' },
        { name: 'Nedensel', status: 'yes', label: 'Evet', note: 'Yalnızca geçmiş örnek ' + texInline('x[n-3]') + ' kullanılır.' },
        { name: 'Kararlı (BIBO)', status: 'yes', label: 'Evet', note: texInline('|x[n]| \\le N \\implies |y[n]| \\le 6N^2 < \\infty') + '.' },
        { name: 'Zamanla Değişmez', status: 'yes', label: 'Evet', note: texInline('T\\{x[n-k]\\} = 6(x[n-3-k])^2 = y[n-k]') + '.' },
        { name: 'Doğrusal', status: 'no', label: 'Doğrusal Değil', note: 'Kare alma işlemi yüzünden ' + texInline('(ax_1+bx_2)^2 \\neq a x_1^2 + b x_2^2') + '.' }
      ]
    },
    sysC: {
      title: 'Sistem C (L02 Örnek 3, 6, 9, 12, 15, 18)',
      ref: 'BSM307_L02 · S. 16–72',
      eqTex: 'y[n] = \\mathbf{T}\\{x[n]\\} = n^2\\,x[n+2]',
      evalSys: (xFn, n) => n * n * xFn(n + 2),
      props: () => [
        { name: 'Hafızalı mı?', status: 'yes', label: 'Hafızalı', note: 'Gelecekteki ' + texInline('x[n+2]') + ' örneğine bağlıdır.' },
        { name: 'Ters Çevrilebilir', status: 'no', label: 'Hayır', note: texInline('x[n] = \\frac{y[n-2]}{(n-2)^2}') + ' ifadesinde ' + texInline('n=2') + ' için sıfıra bölme hatası oluşur.' },
        { name: 'Nedensel', status: 'no', label: 'Nedensel Değil', note: 'Gelecekteki ' + texInline('x[n+2]') + ' örneğini gerektirir.' },
        { name: 'Kararlı (BIBO)', status: 'no', label: 'Kararsız', note: texInline('x[n]=1') + ' sınırlı girişi için ' + texInline('y[n] = n^2 \\to \\infty') + '.' },
        { name: 'Zamanla Değişmez', status: 'no', label: 'Zamanla Değişir', note: texInline('n^2 x[n+2-k] \\neq (n-k)^2 x[n-k+2]') + '.' },
        { name: 'Doğrusal', status: 'yes', label: 'Doğrusal', note: texInline('n^2(ax_1[n+2]+bx_2[n+2]) = ay_1[n]+by_2[n]') + '.' }
      ]
    },
    bank: {
      title: 'Banka Faiz Sistemi (%10 Yıllık Faiz)',
      ref: 'BSM307_L02 · S. 3–8',
      eqTex: 'y[n] = 1{,}1\\,y[n-1] + x[n], \\qquad y[-1] = 0',
      evalSys: (xFn, n) => {
        if (n < 0) return 0;
        let acc = 0;
        for (let m = 0; m <= n; m++) acc = 1.1 * acc + xFn(m);
        return acc;
      },
      props: () => [
        { name: 'Hafızalı mı?', status: 'yes', label: 'Hafızalı', note: 'Bir önceki yılın bakiyesi ' + texInline('y[n-1]') + ' saklanır.' },
        { name: 'Ters Çevrilebilir', status: 'yes', label: 'Evet', note: texInline('x[n] = y[n] - 1{,}1\\,y[n-1]') + ' ile yatırılan tutar geri bulunur.' },
        { name: 'Nedensel', status: 'yes', label: 'Evet', note: 'Gelecek para yatırma bilgisi kullanılmaz.' },
        { name: 'Kararlı (BIBO)', status: 'no', label: 'Kararsız', note: texInline('h[n]=(1{,}1)^n u[n]') + ' olduğundan bakiye sınırsız büyür.' },
        { name: 'Zamanla Değişmez', status: 'yes', label: 'Evet', note: 'Faiz oranı sabit %10 olduğu sürece zamanla değişmez.' },
        { name: 'Doğrusal', status: 'yes', label: 'Doğrusal', note: 'Sıfır başlangıç koşuluyla (' + texInline('y[-1]=0') + ') süperpozisyon geçerlidir.' }
      ]
    },
    ltiExp: {
      title: 'DZD Sistem: Üstel Darbe Cevabı (L03 Örnek 4, 7, 10)',
      ref: 'BSM307_L03 · S. 96–138',
      eqTex: 'h[n] = a^n\\,u[n] \\quad (\\text{DZD: Doğrusal + Zamanla Değişmez})',
      param: { label: 'Taban a', min: -1.4, max: 1.4, step: 0.1, def: 0.6 },
      evalSys: (xFn, n, a) => {
        let s = 0;
        for (let k = -10; k <= n; k++) s += xFn(k) * Math.pow(a, n - k);
        return s;
      },
      props: (a) => {
        const stable = Math.abs(a) < 1;
        const aTex = texFrac(a, 10, 2);
        return [
          { name: 'Hafızalı mı?', status: Math.abs(a) < 1e-6 ? 'no' : 'yes', label: Math.abs(a) < 1e-6 ? 'Hafızasız' : 'Hafızalı', note: texInline('n \\ge 1') + ' için ' + texInline(`h[n] = (${aTex})^n \\neq 0`) + '.' },
          { name: 'Nedensel', status: 'yes', label: 'Nedensel', note: texInline('n < 0') + ' iken ' + texInline('u[n] = 0 \\implies h[n] = 0') + '.' },
          {
            name: 'Kararlı (BIBO)',
            status: stable ? 'yes' : 'no',
            label: stable ? 'Kararlı (|a| < 1)' : 'Kararsız (|a| ≥ 1)',
            note: stable
              ? texInline(`\\sum_{n=0}^{\\infty} |${aTex}|^n = \\frac{1}{1-${texFrac(Math.abs(a), 10, 2)}} = ${fmtNum(1 / (1 - Math.abs(a)), 2)} < \\infty`)
              : texInline(`|a| = ${fmtNum(Math.abs(a), 2)} \\ge 1 \\implies \\sum |h[n]| = \\infty`)
          },
          { name: 'Doğrusal & ZD', status: 'yes', label: 'DZD (LTI)', note: 'Konvolüsyonla tanımlanan her sistem doğası gereği doğrusal ve zamanla değişmezdir.' }
        ];
      }
    },
    ltiDelta: {
      title: 'DZD Sistem: Ötelenmiş Birim Darbe (L03 Örnek 5, 8, 11)',
      ref: 'BSM307_L03 · S. 101–143',
      eqTex: 'h[n] = \\delta[n - n_0] \\implies y[n] = x[n - n_0]',
      param: { label: 'Gecikme n₀', min: -3, max: 3, step: 1, def: 1 },
      evalSys: (xFn, n, n0) => xFn(n - Math.round(n0)),
      props: (n0Raw) => {
        const n0 = Math.round(n0Raw);
        return [
          { name: 'Hafızalı mı?', status: n0 === 0 ? 'no' : 'yes', label: n0 === 0 ? 'Hafızasız (n₀=0)' : `Hafızalı (n₀=${n0})`, note: n0 === 0 ? texInline('h[n]=\\delta[n]') + ' yalnızca ' + texInline('n=0') + '\'da sıfırdan farklı.' : texInline(`h[${n0}] = 1 \\neq 0`) + '.' },
          { name: 'Nedensel', status: n0 >= 0 ? 'yes' : 'no', label: n0 >= 0 ? 'Nedensel (n₀≥0)' : 'Nedensel Değil (n₀<0)', note: n0 >= 0 ? texInline('n < 0') + ' için ' + texInline('h[n] = 0') + '.' : texInline(`n = ${n0} < 0`) + ' noktasında darbe var!' },
          { name: 'Kararlı (BIBO)', status: 'yes', label: 'Her zaman Kararlı', note: texInline('\\sum_{n=-\\infty}^{\\infty} |\\delta[n-n_0]| = 1 < \\infty') + '.' },
          { name: 'Doğrusal & ZD', status: 'yes', label: 'DZD (LTI)', note: 'Saf zaman ötelemesi doğrusal ve zamanla değişmezdir.' }
        ];
      }
    },
    ltiStep: {
      title: 'DZD Sistem: Birim Basamak / Akümülatör (L03 Örnek 6, 9, 12 & Ara Sınav S11)',
      ref: 'L03 S. 107–149 · Ara Sınav S11d–e',
      eqTex: 'h[n] = u[n - 1] \\implies y[n] = \\sum_{k=-\\infty}^{n-1} x[k]',
      evalSys: (xFn, n) => {
        let s = 0;
        for (let k = -10; k <= n - 1; k++) s += xFn(k);
        return s;
      },
      props: () => [
        { name: 'Hafızalı mı?', status: 'yes', label: 'Hafızalı', note: texInline('n \\ge 1') + ' için ' + texInline('h[n] = 1 \\neq 0') + '.' },
        { name: 'Nedensel', status: 'yes', label: 'Nedensel', note: texInline('n < 0') + ' (hatta ' + texInline('n \\le 0') + ') için ' + texInline('h[n] = 0') + '.' },
        { name: 'Kararlı (BIBO)', status: 'no', label: 'Kararsız', note: texInline('\\sum_{n=-\\infty}^{\\infty} |u[n-1]| = \\sum_{n=1}^{\\infty} 1 = \\infty') + '.' },
        { name: 'Doğrusal & ZD', status: 'yes', label: 'DZD (LTI)', note: 'Birim darbe cevabı ile tanımlı DZD sistem.' }
      ]
    }
  };

  const sysState = { preset: 'sysA', testMode: 'io', paramVal: 0.6 };

  function renderSysPropsMode() {
    const sys = SYSTEMS[sysState.preset];
    setText('sysTitle', sys.title);
    setText('sysRefBadge', sys.ref);
    setHtml('sysEqBox', texBlock(sys.eqTex));

    const paramWrap = document.getElementById('sysParamWrap');
    const slider = document.getElementById('sysParamSlider');
    if (sys.param && paramWrap && slider) {
      paramWrap.style.display = 'flex';
      setText('sysParamLabel', sys.param.label);
      slider.min = String(sys.param.min);
      slider.max = String(sys.param.max);
      slider.step = String(sys.param.step);
      slider.value = String(sysState.paramVal);
      setText('sysParamVal', fmtNum(sysState.paramVal, 2));
    } else if (paramWrap) {
      paramWrap.style.display = 'none';
    }

    const propList = sys.props(sysState.paramVal);
    setHtml('sysPropCards', propList.map((pr) => `
      <div class="prop-card">
        <div class="prop-card-top">
          <span class="prop-card-title">${pr.name}</span>
          <span class="prop-badge ${pr.status}">${pr.label}</span>
        </div>
        <div class="prop-card-note">${pr.note}</div>
      </div>`).join(''));

    // Visual System Test Canvas
    const canvas = document.getElementById('sysTestCanvas');
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);

    // Base test input: short pulse x[0]=1, x[1]=1, x[2]=0.5
    const x1 = (n) => (n === 0 ? 1 : n === 1 ? 1 : n === 2 ? 0.5 : 0);
    const x2 = (n) => (n === 1 ? 0.5 : n === 2 ? 1 : 0);
    const kShift = 2;
    const nMin = -4, nMax = 8;

    let seriesA = [], seriesB = [], lblA = '', lblB = '', explainHtml = '';
    if (sysState.testMode === 'io') {
      lblA = 'x[n] (Test girişi)';
      lblB = 'y[n] = T{x[n]}';
      for (let n = nMin; n <= nMax; n++) {
        seriesA.push({ x: n, y: x1(n), color: c.blue });
        seriesB.push({ x: n, y: sys.evalSys(x1, n, sysState.paramVal), color: c.amber });
      }
      explainHtml = `<strong>Giriş / Çıkış Görünümü:</strong> Mavi çubuklar test girişini (${texInline('x[0]=1,\\; x[1]=1,\\; x[2]=\\frac{1}{2}')}), turuncu çubuklar sistem çıkışını (${texInline('y[n]')}) gösterir.`;
    } else if (sysState.testMode === 'ti') {
      lblA = 'y₁[n] = T{x[n−2]}';
      lblB = 'y[n−2] (Çıkışı 2 kaydır)';
      let maxDiff = 0;
      for (let n = nMin; n <= nMax; n++) {
        const v1 = sys.evalSys((m) => x1(m - kShift), n, sysState.paramVal);
        const v2 = sys.evalSys(x1, n - kShift, sysState.paramVal);
        maxDiff = Math.max(maxDiff, Math.abs(v1 - v2));
        seriesA.push({ x: n, y: v1, color: c.blue });
        seriesB.push({ x: n, y: v2, color: c.amber });
      }
      const isTI = maxDiff < 1e-6;
      explainHtml = `<strong>Zamanla Değişmezlik Testi (${texInline('k = 2')}):</strong> ` +
        (isTI
          ? `Mavi (${texInline('T\\{x[n-2]\\}')}) ve turuncu (${texInline('y[n-2]')}) değerler <strong>birebir örtüşüyor</strong> → Sistem <strong>Zamanla Değişmez</strong>.`
          : `Mavi (${texInline('T\\{x[n-2]\\}')}) ve turuncu (${texInline('y[n-2]')}) değerler <strong>farklı</strong> (maks fark: ${fmtNum(maxDiff, 2)}) → Sistem <strong>Zamanla Değişir</strong>!`);
    } else {
      lblA = 'T{x₁[n] + x₂[n]}';
      lblB = 'T{x₁[n]} + T{x₂[n]}';
      let maxDiff = 0;
      for (let n = nMin; n <= nMax; n++) {
        const v1 = sys.evalSys((m) => x1(m) + x2(m), n, sysState.paramVal);
        const v2 = sys.evalSys(x1, n, sysState.paramVal) + sys.evalSys(x2, n, sysState.paramVal);
        maxDiff = Math.max(maxDiff, Math.abs(v1 - v2));
        seriesA.push({ x: n, y: v1, color: c.blue });
        seriesB.push({ x: n, y: v2, color: c.amber });
      }
      const isLin = maxDiff < 1e-6;
      explainHtml = `<strong>Doğrusallık (Süperpozisyon) Testi:</strong> ` +
        (isLin
          ? `${texInline('T\\{x_1+x_2\\}')} ile ${texInline('T\\{x_1\\}+T\\{x_2\\}')} <strong>birebir aynı</strong> → Sistem <strong>Doğrusal</strong>.`
          : `${texInline('T\\{x_1+x_2\\}')} ile ${texInline('T\\{x_1\\}+T\\{x_2\\}')} <strong>örtüşmüyor</strong> (maks fark: ${fmtNum(maxDiff, 2)}) → Sistem <strong>Doğrusal Değil</strong>!`);
    }

    let yMin = 0, yMax = 2;
    for (const it of [...seriesA, ...seriesB]) {
      if (Number.isFinite(it.y)) {
        yMin = Math.min(yMin, it.y);
        yMax = Math.max(yMax, it.y);
      }
    }
    const ySpan = Math.max(1, yMax - yMin);
    yMin -= ySpan * 0.15;
    yMax += ySpan * 0.18;

    const pad = { l: 48, r: 20, t: 30, b: 32 };
    const xTicks = [];
    for (let n = nMin; n <= nMax; n += 2) xTicks.push(n);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, nMin - 0.7, nMax + 0.7, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel: 'n',
      yLabel: ''
    });

    plotStems(ctx, mapX, mapY, seriesA, { xOffsetPx: -4, radius: 4 });
    plotStems(ctx, mapX, mapY, seriesB, { xOffsetPx: 4, radius: 4, hollow: true });

    // Inline legend top-left
    ctx.save();
    ctx.font = '600 11.5px "Inter", system-ui, sans-serif';
    ctx.fillStyle = c.blue;
    ctx.fillText('● ' + lblA, pad.l + 8, 14);
    ctx.fillStyle = c.amber;
    ctx.fillText('○ ' + lblB, pad.l + 185, 14);
    ctx.restore();

    setHtml('sysTestExplain', explainHtml);
  }

  // ==========================================================================
  // TAB 3: LIVE DISCRETE CONVOLUTION LAB (L02–L03 & EXAM QUESTIONS)
  // ==========================================================================
  function computeDiscreteConv(xFn, hFn, n, kMin, kMax) {
    let sum = 0;
    for (let k = kMin; k <= kMax; k++) {
      sum += xFn(k) * hFn(n - k);
    }
    return sum;
  }

  function parseSeqText(str) {
    const parts = str.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0 || parts.length > 16) {
      return { error: 'Lütfen 1 ile 16 arasında sayı girin (ör. 1, 2, 1/2).' };
    }
    const arr = [];
    for (const p of parts) {
      let val;
      if (/^[+-]?\d+(\.\d+)?\/[+-]?\d+(\.\d+)?$/.test(p)) {
        const [a, b] = p.split('/').map(Number);
        if (Math.abs(b) < 1e-12) return { error: `Sıfıra bölme geçersiz: "${p}"` };
        val = a / b;
      } else if (/^[+-]?\d+(\.\d+)?$/.test(p)) {
        val = Number(p);
      } else {
        return { error: `Anlaşılamayan değer: "${p}". Sayı veya kesir (ör. 1/2) girin.` };
      }
      arr.push(val);
    }
    return { arr };
  }

  const CONV_PRESETS = {
    'l02-ex22': {
      title: 'L02 Örnek 22 — Sonlu Darbe Cevabı Konvolüsyonu',
      hasAlpha: false,
      nRange: [-2, 6],
      kView: [-3, 6],
      kSum: [-5, 10],
      defTex: () => 'x[n] = \\frac{1}{2}\\delta[n] + 2\\delta[n-1], \\qquad h[n] = u[n] - u[n-3]',
      xFn: () => (k) => (k === 0 ? 0.5 : k === 1 ? 2 : 0),
      hFn: () => (m) => (m >= 0 && m <= 2 ? 1 : 0),
      exactFn: () => (n) => ({ 0: 0.5, 1: 2.5, 2: 2.5, 3: 2 }[n] || 0),
      regionText: (n) => (n < 0 ? 'n < 0 (Çakışma yok)' : n <= 3 ? `0 ≤ n ≤ 3 (Aktif çakışma, n=${n})` : 'n ≥ 4 (Çakışma bitti)'),
      analyticTex: () => 'y[n] = \\frac{1}{2}\\delta[n] + \\frac{5}{2}\\delta[n-1] + \\frac{5}{2}\\delta[n-2] + 2\\delta[n-3]'
    },
    'l03-ex1': {
      title: 'L03 Örnek 1 — Üstel ve Birim Basamak Konvolüsyonu',
      hasAlpha: true,
      defaultAlpha: 0.5,
      nRange: [-3, 10],
      kView: [-4, 11],
      kSum: [-2, 40],
      defTex: (a) => `x[n] = \\left(${texFrac(a, 10, 2)}\\right)^n u[n], \\qquad h[n] = u[n]`,
      xFn: (a) => (k) => (k >= 0 ? Math.pow(a, k) : 0),
      hFn: () => (m) => uStep(m),
      exactFn: (a) => (n) => (n < 0 ? 0 : (1 - Math.pow(a, n + 1)) / (1 - a)),
      regionText: (n) => (n < 0 ? 'n < 0: Çakışma yok → y[n] = 0' : `n ≥ 0: Çakışma k ∈ [0, ${n}]`),
      analyticTex: (a) => {
        const at = texFrac(a, 10, 2);
        return `y[n] = \\frac{1 - \\left(${at}\\right)^{n+1}}{1 - ${at}}\\,u[n]`;
      }
    },
    'l03-ex2': {
      title: 'L03 Örnek 2 — 5 Çakışma Bölgeli Sonlu Konvolüsyon',
      hasAlpha: true,
      defaultAlpha: 0.7,
      nRange: [-2, 12],
      kView: [-3, 12],
      kSum: [-5, 16],
      defTex: (a) => `x[n] = u[n] - u[n-5], \\qquad h[n] = \\left(${texFrac(a, 10, 2)}\\right)^n (u[n] - u[n-7])`,
      xFn: () => (k) => (k >= 0 && k <= 4 ? 1 : 0),
      hFn: (a) => (m) => (m >= 0 && m <= 6 ? Math.pow(a, m) : 0),
      exactFn: (a) => (n) => {
        if (n < 0 || n > 10) return 0;
        if (n <= 4) return (1 - Math.pow(a, n + 1)) / (1 - a);
        if (n <= 6) return Math.pow(a, n - 4) * (1 - Math.pow(a, 5)) / (1 - a);
        return Math.pow(a, n - 4) * (1 - Math.pow(a, 11 - n)) / (1 - a);
      },
      regionText: (n) => {
        if (n < 0) return 'Bölge 1: n < 0 (Çakışma yok)';
        if (n <= 4) return `Bölge 2: 0 ≤ n ≤ 4 (k ∈ [0, ${n}])`;
        if (n <= 6) return 'Bölge 3: 4 < n ≤ 6 (Tam örtüşme: k ∈ [0, 4])';
        if (n <= 10) return `Bölge 4: 6 < n ≤ 10 (k ∈ [${n - 6}, 4])`;
        return 'Bölge 5: n > 10 (Çakışma bitti)';
      },
      analyticTex: () =>
        'y[n] = \\begin{cases} \\frac{1-\\alpha^{n+1}}{1-\\alpha}, & 0 \\le n \\le 4 \\\\[4pt] \\alpha^{n-4}\\frac{1-\\alpha^5}{1-\\alpha}, & 4 < n \\le 6 \\\\[4pt] \\alpha^{n-4}\\frac{1-\\alpha^{11-n}}{1-\\alpha}, & 6 < n \\le 10 \\\\[4pt] 0, & \\text{diğer} \\end{cases}'
    },
    'l03-ex3': {
      title: 'L03 Örnek 3 — Sol-Yönlü Üstel ve Birim Basamak',
      hasAlpha: false,
      nRange: [-6, 6],
      kView: [-8, 6],
      kSum: [-60, 10],
      defTex: () => 'x[n] = 2^n u[-n], \\qquad h[n] = u[n]',
      xFn: () => (k) => (k <= 0 ? Math.pow(2, k) : 0),
      hFn: () => (m) => uStep(m),
      exactFn: () => (n) => (n < 0 ? Math.pow(2, n + 1) : 2),
      regionText: (n) => (n < 0 ? `n < 0: Çakışma k ∈ (−∞, ${n}] → y[n] = 2^{n+1}` : 'n ≥ 0: Çakışma k ∈ (−∞, 0] → y[n] = 2'),
      analyticTex: () => 'y[n] = 2^{n+1}\\,u[-n-1] + 2\\,u[n]'
    },
    'exam-s1': {
      title: 'Ara Sınav Soru 1 — İki Üstel Dizinin Konvolüsyonu',
      hasAlpha: false,
      nRange: [-2, 9],
      kView: [-3, 10],
      kSum: [-2, 40],
      defTex: () => 'a(n) = \\left(\\frac{1}{5}\\right)^n u(n), \\qquad b(n) = \\left(\\frac{2}{5}\\right)^n u(n)',
      xFn: () => (k) => (k >= 0 ? Math.pow(0.2, k) : 0),
      hFn: () => (m) => (m >= 0 ? Math.pow(0.4, m) : 0),
      exactFn: () => (n) => (n < 0 ? 0 : 2 * Math.pow(0.4, n) * (1 - Math.pow(0.5, n + 1))),
      regionText: (n) => (n < 0 ? 'n < 0: Çakışma yok → c(n) = 0' : `n ≥ 0: Çakışma k ∈ [0, ${n}]`),
      analyticTex: () => 'c(n) = 2\\left(\\frac{2}{5}\\right)^n \\left(1 - \\left(\\frac{1}{2}\\right)^{n+1}\\right) u(n)'
    },
    'exam-s2': {
      title: 'Ara Sınav Soru 2 — Gecikmeli Üstel ve Birim Basamak',
      hasAlpha: false,
      nRange: [-2, 9],
      kView: [-3, 10],
      kSum: [-2, 40],
      defTex: () => 'x(n) = \\left(\\frac{1}{2}\\right)^n u(n-1), \\qquad h(n) = u(n)',
      xFn: () => (k) => (k >= 1 ? Math.pow(0.5, k) : 0),
      hFn: () => (m) => uStep(m),
      exactFn: () => (n) => (n < 1 ? 0 : 1 - Math.pow(0.5, n)),
      regionText: (n) => (n < 1 ? 'n < 1: Çakışma yok → y(n) = 0' : `n ≥ 1: Çakışma k ∈ [1, ${n}]`),
      analyticTex: () => 'y(n) = \\left(1 - \\left(\\frac{1}{2}\\right)^n\\right) u(n-1)'
    },
    'exam-s3': {
      title: 'Ara Sınav Soru 3 — Darbe ve Salınımlı Darbe Cevabı',
      hasAlpha: false,
      nRange: [-2, 9],
      kView: [-3, 10],
      kSum: [-2, 20],
      defTex: () => 'x(n) = u(n) - u(n-3), \\qquad h(n) = (-1)^n u(n)',
      xFn: () => (k) => (k >= 0 && k <= 2 ? 1 : 0),
      hFn: () => (m) => (m >= 0 ? (m % 2 === 0 ? 1 : -1) : 0),
      exactFn: () => (n) => (n < 0 ? 0 : n === 0 ? 1 : n === 1 ? 0 : (n % 2 === 0 ? 1 : -1)),
      regionText: (n) => (n < 0 ? 'n < 0: Çakışma yok' : n === 0 ? 'n = 0: Tek terim (k=0)' : n === 1 ? 'n = 1: İki terim birbirini götürür' : `n ≥ 2: Üç terim k ∈ {0, 1, 2}`),
      analyticTex: () => 'y(n) = \\delta(n) + (-1)^n u(n-2) = \\begin{cases} 1, & n=0 \\\\ 0, & n=1 \\\\ (-1)^n, & n \\ge 2 \\end{cases}'
    },
    custom: {
      title: 'Özel Sonlu Diziler — x[n] * h[n]',
      hasAlpha: false,
      nRange: [-2, 8],
      kView: [-3, 9],
      kSum: [-2, 32],
      defTex: () => {
        const xStr = convState.customX.map((v) => texFrac(v)).join(',\\; ');
        const hStr = convState.customH.map((v) => texFrac(v)).join(',\\; ');
        return `x[n] = \\{${xStr}\\}, \\qquad h[n] = \\{${hStr}\\}`;
      },
      xFn: () => (k) => (k >= 0 && k < convState.customX.length ? convState.customX[k] : 0),
      hFn: () => (m) => (m >= 0 && m < convState.customH.length ? convState.customH[m] : 0),
      exactFn: () => (n) => {
        let s = 0;
        for (let k = 0; k < convState.customX.length; k++) {
          const m = n - k;
          if (m >= 0 && m < convState.customH.length) s += convState.customX[k] * convState.customH[m];
        }
        return s;
      },
      regionText: (n) => {
        const lenY = convState.customX.length + convState.customH.length - 1;
        return n < 0 || n >= lenY ? `Çakışma yok (Destek: 0 ≤ n ≤ ${lenY - 1})` : `Aktif destek içinde (0 ≤ n ≤ ${lenY - 1})`;
      },
      analyticTex: () => {
        const lenY = convState.customX.length + convState.customH.length - 1;
        const vals = [];
        for (let n = 0; n < lenY; n++) {
          let s = 0;
          for (let k = 0; k < convState.customX.length; k++) {
            const m = n - k;
            if (m >= 0 && m < convState.customH.length) s += convState.customX[k] * convState.customH[m];
          }
          vals.push(texFrac(s));
        }
        return `y[n] = \\{${vals.join(',\\; ')}\\} \\quad (L_y = L_x + L_h - 1 = ${lenY})`;
      }
    }
  };

  const convState = {
    preset: 'l02-ex22',
    n: 0,
    alpha: 0.5,
    showFull: true,
    playing: false,
    timerId: null,
    customX: [1, 2, 1],
    customH: [1, 1, 1]
  };

  function getConvBounds(preset) {
    if (convState.preset === 'custom') {
      const lenY = convState.customX.length + convState.customH.length - 1;
      return {
        nMin: -2,
        nMax: Math.max(6, lenY + 1),
        kMin: -3,
        kMax: Math.max(7, lenY + 2)
      };
    }
    return {
      nMin: preset.nRange[0],
      nMax: preset.nRange[1],
      kMin: preset.kView[0],
      kMax: preset.kView[1]
    };
  }

  function loadConvPreset(presetId) {
    if (!CONV_PRESETS[presetId]) return;
    stopConvPlay();
    convState.preset = presetId;
    const p = CONV_PRESETS[presetId];
    if (p.hasAlpha && p.defaultAlpha !== undefined) convState.alpha = p.defaultAlpha;
    const bounds = getConvBounds(p);
    convState.n = Math.max(bounds.nMin, Math.min(bounds.nMax, 0));

    document.querySelectorAll('[data-conv-preset]').forEach((btn) => {
      btn.classList.toggle('active-chip', btn.dataset.convPreset === presetId);
    });
    const customPanel = document.getElementById('convCustomPanel');
    if (customPanel) customPanel.style.display = presetId === 'custom' ? 'block' : 'none';
    const alphaWrap = document.getElementById('convAlphaWrap');
    if (alphaWrap) alphaWrap.style.display = p.hasAlpha ? 'flex' : 'none';

    const nSlider = document.getElementById('convNSlider');
    if (nSlider) {
      nSlider.min = String(bounds.nMin);
      nSlider.max = String(bounds.nMax);
      nSlider.value = String(convState.n);
    }
    const aSlider = document.getElementById('convAlphaSlider');
    if (aSlider && p.hasAlpha) aSlider.value = String(convState.alpha);

    renderConvLab();
  }

  function renderConvLab() {
    const p = CONV_PRESETS[convState.preset];
    const bounds = getConvBounds(p);
    const a = convState.alpha;
    const nCur = convState.n;
    const xFn = p.xFn(a);
    const hFn = p.hFn(a);
    const exactFn = p.exactFn(a);

    setText('convPresetTitle', p.title);
    setText('convRegionBadge', p.regionText(nCur));
    setText('convNVal', `n = ${nCur}`);
    if (p.hasAlpha) setText('convAlphaVal', fmtFrac(a, 10, 2));

    setHtml('convDefBox', `<strong>Giriş ve Birim Darbe Cevabı:</strong>` + texBlock(p.defTex(a)));

    // Compute exact current y[n] and visible terms x[k] * h[n-k]
    const yCur = exactFn(nCur);
    const terms = [];
    let overlapMin = Infinity, overlapMax = -Infinity;
    for (let k = bounds.kMin; k <= bounds.kMax; k++) {
      const xv = xFn(k);
      const hv = hFn(nCur - k);
      const prod = xv * hv;
      if (Math.abs(prod) > 1e-6) {
        overlapMin = Math.min(overlapMin, k);
        overlapMax = Math.max(overlapMax, k);
        if (terms.length < 5) {
          terms.push(`\\underbrace{${texFrac(xv, 25, 3)}}_{x[${k}]} \\cdot \\underbrace{${texFrac(hv, 25, 3)}}_{h[${nCur - k}]}`);
        }
      }
    }

    const tail = (overlapMax - overlapMin + 1 > 5) || (convState.preset === 'l03-ex3') ? ' + \\cdots' : '';
    const sumTex = terms.length
      ? `y[${nCur}] = ${terms.join(' + ')}${tail} = ${texFrac(yCur, 25, 4)}`
      : `y[${nCur}] = 0 \\quad (\\text{çakışma yok})`;
    setHtml('convStepBox',
      `<strong>Aktif Adım (${texInline(`n = ${nCur}`)}):</strong>` +
      texBlock(sumTex)
    );
    setHtml('convAnalyticBox',
      `<strong>Kapalı Form Sonuç:</strong>` +
      texBlock(p.analyticTex(a))
    );

    setHtml('convTopBadge', texInline(`n = ${nCur}`));
    setHtml('convProdBadge', texInline(`\\sum x[k]\\,h[${nCur}-k] = ${texFrac(yCur, 25, 4)}`));
    setHtml('convOutBadge', texInline(`y[${nCur}] = ${texFrac(yCur, 25, 4)}`));

    // Build data for 3 synced canvases
    const c = getThemeColors();
    const xItems = [], hItems = [], prodItems = [], yItems = [];
    let topMin = 0, topMax = 1.2, prodMin = 0, prodMax = 1.1, yMin = 0, yMax = 1.2;

    for (let k = bounds.kMin; k <= bounds.kMax; k++) {
      const xv = xFn(k);
      const hv = hFn(nCur - k);
      const pv = xv * hv;
      xItems.push({ x: k, y: xv, color: c.blue });
      hItems.push({ x: k, y: hv, color: c.amber });
      prodItems.push({ x: k, y: pv, color: c.green, highlight: Math.abs(pv) > 1e-6 });
      topMin = Math.min(topMin, xv, hv);
      topMax = Math.max(topMax, xv, hv);
      prodMin = Math.min(prodMin, pv);
      prodMax = Math.max(prodMax, pv);
    }

    for (let m = bounds.nMin; m <= bounds.nMax; m++) {
      const yv = exactFn(m);
      yMin = Math.min(yMin, yv);
      yMax = Math.max(yMax, yv);
      if (convState.showFull || m <= nCur) {
        yItems.push({
          x: m,
          y: yv,
          color: m === nCur ? c.red : (m <= nCur ? c.purple : c.dim),
          highlight: m === nCur,
          label: m === nCur ? fmtFrac(yv, 25, 3) : ''
        });
      }
    }

    const padY = (lo, hi) => {
      const span = Math.max(0.8, hi - lo);
      return [lo - span * 0.16, hi + span * 0.22];
    };
    const [tLo, tHi] = padY(topMin, topMax);
    const [pLo, pHi] = padY(prodMin, prodMax);
    const [oLo, oHi] = padY(yMin, yMax);

    // Canvas 1: x[k] and h[n-k]
    drawConvCanvas('convTopCanvas', bounds.kMin, bounds.kMax, tLo, tHi, 'k', 'x[k], h[n-k]', (ctx, mapX, mapY, pad, h) => {
      if (overlapMin <= overlapMax) {
        ctx.save();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
        const rx1 = mapX(overlapMin - 0.4);
        const rx2 = mapX(overlapMax + 0.4);
        ctx.fillRect(rx1, pad.t, rx2 - rx1, h - pad.t - pad.b);
        ctx.restore();
      }
      plotStems(ctx, mapX, mapY, xItems, { xOffsetPx: -3.5, radius: 3.8 });
      plotStems(ctx, mapX, mapY, hItems, { xOffsetPx: 3.5, radius: 3.8, hollow: true });
    });

    // Canvas 2: Product x[k]*h[n-k]
    drawConvCanvas('convProdCanvas', bounds.kMin, bounds.kMax, pLo, pHi, 'k', 'x[k]·h[n-k]', (ctx, mapX, mapY) => {
      plotStems(ctx, mapX, mapY, prodItems, { radius: 4 });
    });

    // Canvas 3: Output y[n]
    drawConvCanvas('convOutCanvas', bounds.nMin, bounds.nMax, oLo, oHi, 'n', 'y[n]', (ctx, mapX, mapY) => {
      plotStems(ctx, mapX, mapY, yItems, { radius: 4.2 });
    });
  }

  function drawConvCanvas(canvasId, xMin, xMax, yMin, yMax, xLabel, yLabel, drawBody) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const c = getThemeColors();
    clearCanvas(ctx, w, h, c);
    const pad = { l: 46, r: 18, t: 24, b: 30 };
    const step = (xMax - xMin) > 16 ? 2 : 1;
    const xTicks = [];
    for (let x = Math.ceil(xMin / step) * step; x <= xMax; x += step) xTicks.push(x);
    const { mapX, mapY } = drawGridAndAxes(ctx, w, h, pad, xMin - 0.65, xMax + 0.65, yMin, yMax, {
      xTicks,
      xFormat: (v) => String(Math.round(v)),
      xLabel,
      yLabel
    });
    drawBody(ctx, mapX, mapY, pad, h);
  }

  function stopConvPlay() {
    convState.playing = false;
    if (convState.timerId) {
      clearInterval(convState.timerId);
      convState.timerId = null;
    }
    const btn = document.getElementById('convPlayBtn');
    if (btn) btn.textContent = '▶ Oynat';
  }

  function toggleConvPlay() {
    if (convState.playing) {
      stopConvPlay();
      return;
    }
    convState.playing = true;
    const btn = document.getElementById('convPlayBtn');
    if (btn) btn.textContent = '⏸ Duraklat';
    convState.timerId = setInterval(() => {
      const bounds = getConvBounds(CONV_PRESETS[convState.preset]);
      convState.n = convState.n >= bounds.nMax ? bounds.nMin : convState.n + 1;
      const sl = document.getElementById('convNSlider');
      if (sl) sl.value = String(convState.n);
      renderConvLab();
    }, 850);
  }

  // ==========================================================================
  // TAB 4 DATA: SLIDE EXAMPLES & MIDTERM EXAM QUESTIONS (L01–L03)
  // ==========================================================================
  const PROBLEMS = [
    {
      category: 'exam',
      source: 'Ara Sınav S1',
      title: 'İki Üstel İşaretin Konvolüsyonu — c(n) = a(n) * b(n)',
      promptHtml: 'Aşağıda verilen ayrık zaman işaretleri için ' + texInline('c(n) = a(n) * b(n)') + ' konvolüsyon sonucunu kapalı formda bulunuz.',
      promptTex: 'a(n) = (0{,}2)^n u(n) = \\left(\\frac{1}{5}\\right)^n u(n), \\qquad b(n) = (0{,}4)^n u(n) = \\left(\\frac{2}{5}\\right)^n u(n)',
      hint: texInline('c(n) = \\sum_{k=0}^{n} (1/5)^k (2/5)^{n-k}') + ' toplamında ' + texInline('(2/5)^n') + ' ifadesini toplam dışına çekin; içeride ' + texInline('(1/2)^k') + ' geometrik serisi kalır.',
      vizId: 'conv:exam-s1',
      steps: [
        {
          head: 'Konvolüsyon toplamı ve çakışma sınırları',
          note: texInline('u(k) = 1 \\ (k \\ge 0)') + ' ve ' + texInline('u(n-k) = 1 \\ (k \\le n)') + ' olduğundan ' + texInline('n < 0') + ' için çakışma yoktur (' + texInline('c(n)=0') + ').',
          tex: 'c(n) = \\sum_{k=0}^{n} \\left(\\frac{1}{5}\\right)^k \\left(\\frac{2}{5}\\right)^{n-k} \\quad (n \\ge 0)'
        },
        {
          head: 'Ortak çarpanı toplam dışına alma',
          tex: 'c(n) = \\left(\\frac{2}{5}\\right)^n \\sum_{k=0}^{n} \\left(\\frac{1/5}{2/5}\\right)^k = \\left(\\frac{2}{5}\\right)^n \\sum_{k=0}^{n} \\left(\\frac{1}{2}\\right)^k'
        },
        {
          head: 'Sonlu geometrik seri toplamı ve sonuç',
          tex: 'c(n) = \\left(\\frac{2}{5}\\right)^n \\frac{1 - \\left(\\frac{1}{2}\\right)^{n+1}}{1 - \\frac{1}{2}}\\,u(n) = 2\\left(\\frac{2}{5}\\right)^n \\left(1 - \\left(\\frac{1}{2}\\right)^{n+1}\\right) u(n)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S2',
      title: 'Gecikmeli Üstel İşaret ve Birim Basamak Konvolüsyonu',
      promptHtml: 'Birim darbe cevabı ' + texInline('h(n) = u(n)') + ' olan DZD sisteme ' + texInline('x(n)') + ' girişi uygulandığında çıkış işareti ' + texInline('y(n)') + '\'yi bulunuz.',
      promptTex: 'x(n) = \\left(\\frac{1}{2}\\right)^n u(n-1), \\qquad h(n) = u(n)',
      hint: texInline('u(k-1)') + ' yüzünden alt sınır ' + texInline('k = 1') + '\'dir; dolayısıyla çakışma ' + texInline('n \\ge 1') + ' için başlar.',
      vizId: 'conv:exam-s2',
      steps: [
        {
          head: 'Çakışma aralığını belirleme',
          note: texInline('k - 1 \\ge 0 \\implies k \\ge 1') + ' ve ' + texInline('n - k \\ge 0 \\implies k \\le n') + '. Bu nedenle ' + texInline('n < 1') + ' iken ' + texInline('y(n) = 0') + '.',
          tex: 'y(n) = \\sum_{k=1}^{n} \\left(\\frac{1}{2}\\right)^k \\cdot 1 \\quad (n \\ge 1)'
        },
        {
          head: 'Geometrik toplamı k = 1\'den başlatma',
          note: texInline('l = k - 1') + ' dönüşümüyle (veya ' + texInline('k=0') + ' terimi olan 1\'i çıkararak) toplam hesaplanır:',
          tex: 'y(n) = \\frac{1}{2} \\sum_{l=0}^{n-1} \\left(\\frac{1}{2}\\right)^l = \\frac{1}{2}\\cdot\\frac{1 - \\left(\\frac{1}{2}\\right)^n}{1 - \\frac{1}{2}} = 1 - \\left(\\frac{1}{2}\\right)^n'
        },
        {
          head: 'Birim basamak ile kapalı sonuç',
          tex: 'y(n) = \\left(1 - \\left(\\frac{1}{2}\\right)^n\\right) u(n-1)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S3',
      title: 'Sonlu Darbe ve Alternatif İşaretli Darbe Cevabı Konvolüsyonu',
      promptHtml: 'Aşağıdaki ' + texInline('x(n)') + ' ve ' + texInline('h(n)') + ' işaretlerinin konvolüsyonu ' + texInline('y(n) = x(n) * h(n)') + '\'yi tüm ' + texInline('n') + ' değerleri için hesaplayınız.',
      promptTex: 'x(n) = u(n) - u(n-3), \\qquad h(n) = (-1)^n u(n)',
      hint: texInline('x(n)') + ' yalnızca ' + texInline('k \\in \\{0, 1, 2\\}') + ' noktalarında 1\'dir. ' + texInline('n=0') + ', ' + texInline('n=1') + ' ve ' + texInline('n \\ge 2') + ' durumlarını ayrı yazın.',
      vizId: 'conv:exam-s3',
      steps: [
        {
          head: 'x(n) işaretini darbelerle yazma',
          tex: 'x(n) = \\delta(n) + \\delta(n-1) + \\delta(n-2) \\implies y(n) = h(n) + h(n-1) + h(n-2)'
        },
        {
          head: 'n bölgelerine göre toplama',
          note: texInline('n < 0') + ' için tüm terimler sıfırdır.',
          tex: '\\begin{aligned} n = 0 &: \\; y(0) = h(0) = (-1)^0 = 1 \\\\ n = 1 &: \\; y(1) = h(1) + h(0) = -1 + 1 = 0 \\\\ n \\ge 2 &: \\; y(n) = (-1)^n + (-1)^{n-1} + (-1)^{n-2} = (-1)^n(1 - 1 + 1) = (-1)^n \\end{aligned}'
        },
        {
          head: 'Tek satırda kapalı sonuç',
          tex: 'y(n) = \\delta(n) + (-1)^n u(n-2)'
        }
      ]
    },
    {
      category: 'exam',
      source: 'Ara Sınav S11d–e',
      title: 'DZD Sistemin Kararlılık ve Nedensellik İncelemesi',
      promptHtml: 'Birim darbe cevabı ' + texInline('h(n) = u(n-1)') + ' olarak verilen DZD sistemin <strong>kararlı (BIBO)</strong> ve <strong>nedensel</strong> olup olmadığını gerekçesiyle belirleyiniz.',
      promptTex: 'h(n) = u(n-1)',
      hint: 'L03 teoremlerini doğrudan uygulayın: nedensellik için ' + texInline('n<0') + ' değerlerine, kararlılık için ' + texInline('\\sum |h(n)|') + ' toplamına bakın.',
      vizId: 'sys:ltiStep',
      steps: [
        {
          head: 'Nedensellik testi',
          note: 'DZD sistemin nedensel olması için ' + texInline('\\forall n < 0') + ' değerinde ' + texInline('h(n) = 0') + ' olmalıdır.',
          tex: 'n < 0 \\implies n - 1 < -1 < 0 \\implies h(n) = u(n-1) = 0 \\implies \\textbf{Sistem nedenseldir.}'
        },
        {
          head: 'BIBO kararlılık testi',
          note: 'DZD sistemin kararlı olması için birim darbe cevabı mutlak toplanabilir olmalıdır:',
          tex: '\\sum_{n=-\\infty}^{\\infty} |h(n)| = \\sum_{n=1}^{\\infty} 1 = \\infty \\implies \\textbf{Sistem kararsızdır.}'
        }
      ]
    },
    {
      category: 'l01',
      source: 'Slayt L01 · Örnek 1, 2 & 3',
      title: 'Bağımsız Değişken Dönüşümleri: Öteleme ve Zamanda Ters Çevirme (S. 25–35)',
      promptHtml: texInline('x[n] = \\left(\\frac{1}{2}\\right)^n u(n)') + ' işareti için (Örnek 1) ' + texInline('x[n-2]') + ', (Örnek 2) ' + texInline('x[n+3]') + ' ve (Örnek 3) ' + texInline('x[-n]') + ' ifadelerini ve grafik yönlerini bulunuz.',
      promptTex: 'x[n] = \\left(\\frac{1}{2}\\right)^n u(n)',
      hint: 'İfade içindeki her ' + texInline('n') + ' yerine dönüşüm ifadesini yazın; ' + texInline('(\\frac{1}{2})^{-n} = 2^n') + ' sadeleştirmesini unutmayın.',
      vizId: 'tr:l01-ex3',
      steps: [
        {
          head: 'Örnek 1 (S. 25–26) — Geciktirme / Sağa öteleme x[n − 2]',
          note: 'Orijinal ' + texInline('n=0') + ' başlangıç noktası ' + texInline('n-2=0 \\implies n=2') + ' noktasına taşınır (2 örnek sağa kayar):',
          tex: 'x_1[n] = x[n-2] = \\left(\\frac{1}{2}\\right)^{n-2} u[n-2]'
        },
        {
          head: 'Örnek 2 (S. 30–31) — İleri alma / Sola öteleme x[n + 3]',
          note: 'Başlangıç noktası ' + texInline('n+3=0 \\implies n=-3') + ' noktasına taşınır (3 örnek sola kayar):',
          tex: 'x_2[n] = x[n+3] = \\left(\\frac{1}{2}\\right)^{n+3} u[n+3]'
        },
        {
          head: 'Örnek 3 (S. 34–35) — Zamanda ters çevirme x[−n]',
          note: texInline('n \\to -n') + ' yazılınca ' + texInline('(\\frac{1}{2})^{-n} = 2^n') + ' olur ve işaret ' + texInline('n \\le 0') + ' bölgesinde sola doğru azalır:',
          tex: 'x_3[n] = x[-n] = \\left(\\frac{1}{2}\\right)^{-n} u(-n) = 2^n u(-n)'
        }
      ]
    },
    {
      category: 'l01',
      source: 'Slayt L01 · Örnek 4, 7 & 8',
      title: 'Ayrık Zaman Periyodiklik: Tek İşaret, Sabit, Toplam (EKOK) ve cos² (S. 56–79)',
      promptHtml: 'L01 periyodiklik örnekleri: Örnek 4 (' + texInline('\\cos(\\frac{2\\pi}{12}n)') + '), Örnek 7 (iki periyodik işaret toplamı — EKOK), Örnek 8a (' + texInline('x[n]=2') + ') ve Örnek 8b (' + texInline('\\cos^2(\\frac{\\pi}{8}n)') + ') için temel periyot ' + texInline('N') + '\'yi bulunuz.',
      promptTex: 'x_4[n] = \\cos\\left(\\frac{2\\pi}{12}n\\right), \\qquad x_{8b}[n] = \\cos^2\\left(\\frac{\\pi}{8}n\\right)',
      hint: 'Kareli kosinüste önce yarım açı formülü ' + texInline('\\cos^2(\\theta) = \\frac{1+\\cos(2\\theta)}{2}') + ' uygulanıp DC bileşen (' + texInline('N_1=1') + ') ile kosinüsün EKOK\'u alınır.',
      vizId: 'per:ex8b',
      steps: [
        {
          head: 'Örnek 4 (S. 56–58) — cos(2πn/12)',
          note: texInline('N = \\frac{2\\pi}{\\omega_0}k') + ' formülünde ' + texInline('k=1') + ' yeterlidir:',
          tex: 'N = \\frac{2\\pi}{2\\pi/12}\\,k = 12k \\implies N = 12'
        },
        {
          head: 'Örnek 7 & 8a (S. 65–71) — Toplam kuralı (EKOK) ve sabit işaret',
          note: 'İki periyodik işaretin toplamında ' + texInline('N = k N_1 = m N_2 = \\operatorname{EKOK}(N_1, N_2)') + ' olur. Sabit ' + texInline('x[n]=2') + ' her örnekte kendini tekrarladığından ' + texInline('N = 1') + ' alınır:',
          tex: 'x[n] = 2 \\implies N = 1, \\qquad x_1[n]+x_2[n] \\implies N = \\operatorname{EKOK}(N_1, N_2)'
        },
        {
          head: 'Örnek 8b (S. 72–78) — cos²(πn/8) yarım açı dönüşümü',
          note: 'Yarım açı ile ' + texInline('\\frac{1}{2}') + ' (' + texInline('N_1=1') + ') ve ' + texInline('\\frac{1}{2}\\cos(\\frac{\\pi}{4}n)') + ' (' + texInline('N_2 = \\frac{2\\pi}{\\pi/4}k = 8k \\implies 8') + ') bileşenlerine ayrılır:',
          tex: 'x[n] = \\frac{1 + \\cos\\left(\\frac{\\pi}{4}n\\right)}{2} \\implies N = \\operatorname{EKOK}(1, 8) = 8'
        }
      ]
    },
    {
      category: 'l01',
      source: 'Slayt L01 · Örnek 5 & 6',
      title: 'Ayrık Zaman Periyodiklik Karşılaştırması: sin(8πn/25) vs cos(n/6)',
      promptHtml: texInline('x_1[n] = \\sin\\left(\\frac{8\\pi}{25}n\\right)') + ' ve ' + texInline('x_2[n] = \\cos\\left(\\frac{n}{6}\\right)') + ' işaretlerinin periyodik olup olmadığını inceleyiniz (S. 59–64).',
      promptTex: 'N = \\frac{2\\pi}{\\omega_0}\\,k \\in \\mathbb{Z}^+',
      hint: texInline('\\omega_0') + ' içinde ' + texInline('\\pi') + ' çarpanı yoksa ' + texInline('2\\pi/\\omega_0') + ' rasyonel olamaz.',
      vizId: 'per:ex5',
      steps: [
        {
          head: 'Örnek 5 (S. 59–61) — sin(8πn/25)',
          note: 'Paydadaki 4\'ten kurtulmak için en küçük pozitif tam sayı ' + texInline('k = 4') + ' seçilir:',
          tex: 'N = \\frac{2\\pi}{8\\pi/25}\\,k = \\frac{25}{4}\\,k \\implies k = 4 \\text{ için } N = 25'
        },
        {
          head: 'Örnek 6 (S. 62–64) — cos(n/6)',
          note: texInline('\\pi') + ' irrasyonel olduğundan hiçbir pozitif tam sayı ' + texInline('k') + ' ile ' + texInline('N') + ' tam sayı yapılamaz:',
          tex: 'N = \\frac{2\\pi}{1/6}\\,k = 12\\pi k \\notin \\mathbb{Z}^+ \\implies \\textbf{Periyodik değildir.}'
        }
      ]
    },
    {
      category: 'l02',
      source: 'Slayt L02 · Örnek 1–18',
      title: '6 Sistem Özelliği İncelemesi: Sistem A, Sistem B, Sistem C ve Banka Faizi',
      promptHtml: 'L02 slaytlarındaki 3 ana sistemin (' + texInline('y_A[n]=2x[n]+3') + ', ' + texInline('y_B[n]=6(x[n-3])^2') + ', ' + texInline('y_C[n]=n^2 x[n+2]') + ') ve Banka Faiz sisteminin (' + texInline('y[n]=1{,}1y[n-1]+x[n]') + ') 6 temel özelliğini gerekçeleriyle karşılaştırınız (S. 3–72).',
      promptTex: 'y_A[n] = 2x[n]+3, \\qquad y_B[n] = 6(x[n-3])^2, \\qquad y_C[n] = n^2 x[n+2]',
      hint: 'Doğrusallıkta ' + texInline('T\\{0\\}=0') + ' hızlı eleme testidir; ters çevrilebilirlikte kare alma (' + texInline('\\pm\\sqrt{\\cdot}') + ') ve sıfıra bölme (' + texInline('n=2') + ') bilgiyi yok eder.',
      vizId: 'sys:sysC',
      steps: [
        {
          head: 'Sistem A: y[n] = 2x[n] + 3 (Ö1, 4, 7, 10, 13, 16)',
          note: 'Hafızasız, ters çevrilebilir (' + texInline('x[n]=\\frac{y[n]-3}{2}') + '), nedensel, kararlı (' + texInline('|y|\\le 2N+3') + ') ve zamanla değişmezdir; ancak sabit ' + texInline('+3') + ' yüzünden <strong>doğrusal değildir</strong>:',
          tex: 'T\\{ax_1[n]+bx_2[n]\\} = 2ax_1[n]+2bx_2[n]+3 \\neq a(2x_1[n]+3) + b(2x_2[n]+3)'
        },
        {
          head: 'Sistem B: y[n] = 6(x[n−3])² (Ö2, 5, 8, 11, 14, 17)',
          note: 'Geçmiş ' + texInline('x[n-3]') + ' kullandığı için hafızalı ve nedenseldir; kararlı (' + texInline('6N^2') + ') ve zamanla değişmezdir. Kare işlemi nedeniyle <strong>ters çevrilemez</strong> (' + texInline('\\pm\\sqrt{\\cdot}') + ') ve <strong>doğrusal değildir</strong>:',
          tex: 'x[n] = \\pm\\sqrt{\\frac{y[n+3]}{6}} \\;(\\text{tersi tekil değil}), \\qquad 6(ax_1+bx_2)^2 \\neq 6ax_1^2 + 6bx_2^2'
        },
        {
          head: 'Sistem C: y[n] = n²x[n+2] (Ö3, 6, 9, 12, 15, 18)',
          note: 'Hafızalı, gelecek örneğe baktığı için <strong>nedensel değil</strong>, ' + texInline('n=2') + '\'de sıfıra bölme olduğu için <strong>ters çevrilemez</strong>, ' + texInline('x=1 \\to n^2\\to\\infty') + ' olduğu için <strong>kararsız</strong> ve ' + texInline('n^2') + ' yüzünden <strong>zamanla değişir</strong>; fakat <strong>doğrusaldır</strong>:',
          tex: 'T\\{ax_1+bx_2\\} = n^2(ax_1[n+2]+bx_2[n+2]) = ay_1[n]+by_2[n], \\qquad T\\{x[n-k]\\} = n^2 x[n+2-k] \\neq (n-k)^2 x[n-k+2]'
        }
      ]
    },
    {
      category: 'l02',
      source: 'Slayt L02 · Örnek 19–22',
      title: 'Darbe Öteleme Özellikleri ve Sonlu Konvolüsyon — İki Çözüm Yolu (S. 112–145)',
      promptHtml: '(Örnek 19–21) ' + texInline('x[n]*\\delta[n-n_0]') + ' özelliğini gösteriniz; (Örnek 22) ' + texInline('x[0]=\\frac{1}{2},\\; x[1]=2') + ' ve ' + texInline('h[0]=h[1]=h[2]=1') + ' işaretlerinin konvolüsyonunu hem <strong>süperpozisyon</strong> hem <strong>katla–kaydır</strong> yöntemiyle bulunuz.',
      promptTex: 'x[n] = \\frac{1}{2}\\delta[n] + 2\\delta[n-1], \\qquad h[n] = u[n] - u[n-3]',
      hint: '1. Yolda ' + texInline('x[n]') + ' darbelere ayrılıp her darbe yerine ' + texInline('h') + ' konur: ' + texInline('y[n] = \\frac{1}{2}h[n] + 2h[n-1]') + '.',
      vizId: 'conv:l02-ex22',
      steps: [
        {
          head: 'Örnek 19–21 (S. 112–128) — Birim darbe ile konvolüsyon',
          note: 'Birim darbe konvolüsyonun etkisiz elemanıdır; ötelenmiş darbe ise işareti aynı miktarda öteler:',
          tex: 'x[n] * \\delta[n] = x[n], \\qquad x[n] * \\delta[n-1] = x[n-1], \\qquad x[n] * \\delta[n+1] = x[n+1]'
        },
        {
          head: 'Örnek 22 — 1. Çözüm (Darbe cevabı süperpozisyonu, S. 130–136)',
          note: 'Doğrusallık ve zamanla değişmezlikten ' + texInline('y[n] = x[0]h[n] + x[1]h[n-1] = \\frac{1}{2}h[n] + 2h[n-1]') + ' doğrudan toplanır:',
          tex: '\\begin{aligned} y[0] &= \\frac{1}{2}(1) + 2(0) = \\frac{1}{2}, & y[1] &= \\frac{1}{2}(1) + 2(1) = \\frac{5}{2} \\\\ y[2] &= \\frac{1}{2}(1) + 2(1) = \\frac{5}{2}, & y[3] &= \\frac{1}{2}(0) + 2(1) = 2 \\end{aligned}'
        },
        {
          head: 'Örnek 22 — 2. Çözüm (Katla–kaydır sonucu, S. 137–145)',
          note: texInline('n < 0') + ' ve ' + texInline('n \\ge 4') + ' için çakışma olmadığından çıkış sıfırdır:',
          tex: 'y[n] = \\frac{1}{2}\\delta[n] + \\frac{5}{2}\\delta[n-1] + \\frac{5}{2}\\delta[n-2] + 2\\delta[n-3]'
        }
      ]
    },
    {
      category: 'l03',
      source: 'Slayt L03 · Örnek 1',
      title: 'Üstel İşaret ve Birim Basamak Konvolüsyonu (S. 3–13)',
      promptHtml: texInline('x[n] = \\alpha^n u[n]') + ' ve ' + texInline('h[n] = u[n]') + ' işaretlerinin konvolüsyonu ' + texInline('y[n] = x[n] * h[n]') + '\'yi bulunuz.',
      promptTex: 'x[n] = \\alpha^n u[n], \\qquad h[n] = u[n]',
      hint: texInline('x[k]') + ' sabit (' + texInline('k \\ge 0') + '), ' + texInline('h[n-k]') + ' ise ' + texInline('k \\le n') + ' için 1 olduğundan çakışma ' + texInline('[0, n]') + ' aralığındadır.',
      vizId: 'conv:l03-ex1',
      steps: [
        {
          head: 'Çakışma bölgeleri (n < 0 ve n ≥ 0)',
          note: texInline('n < 0') + ' iken ' + texInline('x[k]') + ' ile ' + texInline('h[n-k]') + ' çakışmaz (' + texInline('y[n]=0') + '). ' + texInline('n \\ge 0') + ' iken çakışma ' + texInline('0 \\le k \\le n') + ' aralığındadır:',
          tex: 'y[n] = \\sum_{k=0}^{n} \\alpha^k \\cdot 1 \\qquad (n \\ge 0)'
        },
        {
          head: 'Sonlu geometrik seri toplamı ve sonuç',
          tex: 'y[n] = \\frac{1 - \\alpha^{n+1}}{1 - \\alpha}\\,u[n] \\qquad (\\alpha \\neq 1)'
        }
      ]
    },
    {
      category: 'l03',
      source: 'Slayt L03 · Örnek 2',
      title: '5 Çakışma Bölgeli Sonlu Konvolüsyon (S. 14–45)',
      promptHtml: 'Sonlu uzunluklu ' + texInline('x[n]') + ' ve ' + texInline('h[n]') + ' işaretlerinin konvolüsyonunu tüm çakışma bölgelerini ayırarak bulunuz.',
      promptTex: 'x[n] = \\begin{cases} 1, & 0 \\le n \\le 4 \\\\ 0, & \\text{diğer} \\end{cases}, \\qquad h[n] = \\begin{cases} \\alpha^n, & 0 \\le n \\le 6 \\\\ 0, & \\text{diğer} \\end{cases}',
      hint: texInline('h[n-k]') + ' dizisi ' + texInline('n-6 \\le k \\le n') + ' aralığında sıfırdan farklıdır. Bu aralığın ' + texInline('[0, 4]') + ' ile kesişim noktalarına göre 5 bölge çıkar.',
      vizId: 'conv:l03-ex2',
      steps: [
        {
          head: 'Çakışma sınırları (Slayt 15–39)',
          note: texInline('x[k]') + ' için ' + texInline('0 \\le k \\le 4') + ', ' + texInline('h[n-k]') + ' için ' + texInline('n-6 \\le k \\le n') + ' olduğundan ortak aralık ' + texInline('[\\max(0, n-6),\\; \\min(4, n)]') + ' olur.',
          tex: 'n < 0 \\text{ veya } n > 10 \\implies y[n] = 0'
        },
        {
          head: 'Bölge 2 (0 ≤ n ≤ 4) ve Bölge 3 (4 < n ≤ 6)',
          tex: '\\begin{aligned} 0 \\le n \\le 4 &: \\; y[n] = \\sum_{k=0}^{n} \\alpha^{n-k} = \\alpha^n\\frac{1-(1/\\alpha)^{n+1}}{1-1/\\alpha} = \\frac{1-\\alpha^{n+1}}{1-\\alpha} \\\\[6pt] 4 < n \\le 6 &: \\; y[n] = \\sum_{k=0}^{4} \\alpha^{n-k} = \\alpha^n\\frac{1-(1/\\alpha)^5}{1-1/\\alpha} = \\alpha^{n-4}\\frac{1-\\alpha^5}{1-\\alpha} \\end{aligned}'
        },
        {
          head: 'Bölge 4 (6 < n ≤ 10) — Değişken değişimi l = k − n + 6',
          tex: 'y[n] = \\sum_{k=n-6}^{4} \\alpha^{n-k} = \\alpha^6 \\frac{1-(1/\\alpha)^{11-n}}{1-1/\\alpha} = \\alpha^{n-4}\\frac{1-\\alpha^{11-n}}{1-\\alpha}'
        }
      ]
    },
    {
      category: 'l03',
      source: 'Slayt L03 · Örnek 3',
      title: 'Nedensel Olmayan Sol-Yönlü İşaretin Konvolüsyonu (S. 46–67)',
      promptHtml: 'Sol-yönlü ' + texInline('x[n] = 2^n u[-n]') + ' işaretinin ' + texInline('h[n] = u[n]') + ' ile konvolüsyonunu bulunuz.',
      promptTex: 'x[n] = 2^n u[-n], \\qquad h[n] = u[n]',
      hint: texInline('x[k]') + ' yalnız ' + texInline('k \\le 0') + ' için, ' + texInline('h[n-k]') + ' ise ' + texInline('k \\le n') + ' için aktiftir. Üst sınır ' + texInline('\\min(0, n)') + ' olur.',
      vizId: 'conv:l03-ex3',
      steps: [
        {
          head: 'n < 0 bölgesi (üst sınır k = n)',
          note: texInline('l = n - k') + ' dönüşümüyle sonsuz geometrik seri elde edilir:',
          tex: 'y[n] = \\sum_{k=-\\infty}^{n} 2^k = \\sum_{l=0}^{\\infty} 2^{n-l} = 2^n \\sum_{l=0}^{\\infty} \\left(\\frac{1}{2}\\right)^l = 2^n \\cdot \\frac{1}{1 - \\frac{1}{2}} = 2^{n+1}'
        },
        {
          head: 'n ≥ 0 bölgesi (üst sınır k = 0)',
          tex: 'y[n] = \\sum_{k=-\\infty}^{0} 2^k = \\sum_{l=0}^{\\infty} \\left(\\frac{1}{2}\\right)^l = \\frac{1}{1 - \\frac{1}{2}} = 2'
        },
        {
          head: 'Birleştirilmiş kapalı sonuç',
          tex: 'y[n] = 2^{n+1}\\,u[-n-1] + 2\\,u[n]'
        }
      ]
    },
    {
      category: 'l03',
      source: 'Slayt L03 · Örnek 4–12',
      title: 'h[n] Üzerinden DZD Sistem Testleri: Hafıza, Nedensellik ve Kararlılık (S. 96–149)',
      promptHtml: 'L03 slaytlarındaki 3 birim darbe cevabı (' + texInline('a^n u[n]') + ', ' + texInline('\\delta[n-n_0]') + ', ' + texInline('u[n]') + ') için Hafızalılık (Ö4–6), Nedensellik (Ö7–9) ve BIBO Kararlılık (Ö10–12) koşullarını belirleyiniz.',
      promptTex: 'h_1[n] = a^n u[n], \\qquad h_2[n] = \\delta[n - n_0], \\qquad h_3[n] = u[n]',
      hint: 'Hafızasız ' + texInline('\\iff h[n]=A\\delta[n]') + ', Nedensel ' + texInline('\\iff h[n]=0\\ (n<0)') + ', Kararlı ' + texInline('\\iff \\sum|h[n]| < \\infty') + '.',
      vizId: 'sys:ltiExp',
      steps: [
        {
          head: 'Örnek 4, 7, 10 — h₁[n] = aⁿ u[n]',
          note: texInline('n\\ge 1') + ' için sıfırdan farklı (<strong>Hafızalı</strong>); ' + texInline('n<0') + ' için ' + texInline('u[n]=0') + ' (<strong>Nedensel</strong>). Mutlak toplam yalnız ' + texInline('|a|<1') + ' için sonludur:',
          tex: '\\sum_{n=0}^{\\infty}|a|^n = \\begin{cases} \\frac{1}{1-|a|} < \\infty \\;(\\text{Kararlı}), & |a| < 1 \\\\[4pt] \\infty \\;(\\text{Kararsız}), & |a| \\ge 1 \\end{cases}'
        },
        {
          head: 'Örnek 5, 8, 11 — h₂[n] = δ[n − n₀]',
          note: texInline('n_0=0') + ' ise <strong>Hafızasız</strong>, ' + texInline('n_0\\neq 0') + ' ise <strong>Hafızalı</strong>. ' + texInline('n_0\\ge 0') + ' ise <strong>Nedensel</strong>, ' + texInline('n_0<0') + ' ise <strong>Nedensel değil</strong>. Toplam daima 1 olduğundan her ' + texInline('n_0') + ' için <strong>Kararlı</strong>:',
          tex: '\\sum_{n=-\\infty}^{\\infty}|\\delta[n-n_0]| = 1 < \\infty \\implies \\text{Her zaman Kararlı}'
        },
        {
          head: 'Örnek 6, 9, 12 — h₃[n] = u[n]',
          note: 'Tüm ' + texInline('n\\ge 0') + ' değerlerinde 1 olduğundan <strong>Hafızalı</strong> ve ' + texInline('n<0') + ' iken 0 olduğundan <strong>Nedensel</strong>dir; ancak mutlak toplamı ıraksadığı için <strong>Kararsız</strong>dır:',
          tex: '\\sum_{n=-\\infty}^{\\infty}|u[n]| = \\sum_{n=0}^{\\infty} 1 = \\infty \\implies \\textbf{Kararsız}'
        }
      ]
    }
  ];

  let problemFilter = 'all';

  function renderProblemsTab() {
    const root = document.getElementById('u1ProblemsRoot');
    if (!root) return;
    const filtered = problemFilter === 'all'
      ? PROBLEMS
      : PROBLEMS.filter((q) => q.category === problemFilter);

    SL.Notes.mountExamQuestions(root, filtered, (q) => {
      if (!q.vizId) return;
      const [kind, id] = q.vizId.split(':');
      if (kind === 'conv') {
        switchTab('conv');
        loadConvPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'sys') {
        switchTab('sigsys');
        setSigMode('sysprops');
        selectSysPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'per') {
        switchTab('sigsys');
        setSigMode('periodic');
        applyPerPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (kind === 'tr') {
        switchTab('sigsys');
        setSigMode('transform');
        applyTrPreset(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ==========================================================================
  // NAVIGATION, PRESET HELPERS & INITIALIZATION
  // ==========================================================================
  let activeTab = 'notes';
  let activeSigMode = 'transform';

  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function renderActiveTab() {
    if (activeTab === 'sigsys') {
      if (activeSigMode === 'transform') renderTransformMode();
      else if (activeSigMode === 'periodic') renderPeriodicMode();
      else if (activeSigMode === 'sysprops') renderSysPropsMode();
    } else if (activeTab === 'conv') {
      renderConvLab();
    }
  }

  function switchTab(tabName) {
    if (tabName !== 'conv') stopConvPlay();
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

  function setSigMode(mode) {
    activeSigMode = mode;
    document.querySelectorAll('#u1SigModeSwitch .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    const map = { transform: 'u1ModeTransform', periodic: 'u1ModePeriodic', sysprops: 'u1ModeSysProps' };
    Object.entries(map).forEach(([k, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', k === mode);
    });
    requestAnimationFrame(renderActiveTab);
  }

  function applyTrPreset(id) {
    const presets = {
      'l01-ex1': { sig: 'exp', shift: 2, flip: false },
      'l01-ex2': { sig: 'exp', shift: -3, flip: false },
      'l01-ex3': { sig: 'exp', shift: 0, flip: true },
      'l01-delta': { sig: 'unit-impulse', shift: 2, flip: false },
      'l01-step': { sig: 'unit-step', shift: -3, flip: false },
      'l02-decomp': { sig: 'l02-finite', shift: 0, flip: false }
    };
    const p = presets[id];
    if (!p) return;
    trState.sig = p.sig;
    trState.shift = p.shift;
    trState.flip = p.flip;
    const sel = document.getElementById('trSignalSelect');
    const sl = document.getElementById('trShiftSlider');
    const chk = document.getElementById('trFlipChk');
    if (sel) sel.value = p.sig;
    if (sl) sl.value = String(p.shift);
    if (chk) chk.checked = p.flip;
    document.querySelectorAll('[data-tr-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.trPreset === id));
    renderTransformMode();
  }

  function applyPerPreset(id) {
    const presets = {
      ex4: { type: 'cos-pi', p: 2, q: 12 },
      ex5: { type: 'sin-pi', p: 8, q: 25 },
      ex6: { type: 'cos-nopi', p: 1, q: 6 },
      ex8a: { type: 'const', p: 1, q: 1 },
      ex8b: { type: 'cos2-pi', p: 1, q: 8 },
      sum: { type: 'sum-ekok', p: 1, q: 1 }
    };
    const p = presets[id];
    if (!p) return;
    perState.type = p.type;
    perState.p = p.p;
    perState.q = p.q;
    const sel = document.getElementById('perTypeSelect');
    const sp = document.getElementById('perPSlider');
    const sq = document.getElementById('perQSlider');
    if (sel) sel.value = p.type;
    if (sp) sp.value = String(p.p);
    if (sq) sq.value = String(p.q);
    document.querySelectorAll('[data-per-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.perPreset === id));
    renderPeriodicMode();
  }

  function selectSysPreset(id) {
    if (!SYSTEMS[id]) return;
    sysState.preset = id;
    if (SYSTEMS[id].param) sysState.paramVal = SYSTEMS[id].param.def;
    document.querySelectorAll('[data-sys-preset]').forEach((b) => b.classList.toggle('active-chip', b.dataset.sysPreset === id));
    renderSysPropsMode();
  }

  function init() {
    if (SL.Shell) SL.Shell.init({ onLayoutChange: renderActiveTab });
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    // Mount Tab 1 Study Notes & Tab 4 Problems
    setHtml('u1NotesRoot', renderNotesHtml());
    renderProblemsTab();

    // Quick jump buttons in Tab 1
    const jumpConv = document.getElementById('u1JumpConvBtn');
    if (jumpConv) jumpConv.addEventListener('click', () => switchTab('conv'));
    const jumpProb = document.getElementById('u1JumpProblemsBtn');
    if (jumpProb) jumpProb.addEventListener('click', () => switchTab('problems'));

    // Main tab navigation
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Tab 2 sub-mode switcher
    document.querySelectorAll('#u1SigModeSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setSigMode(btn.dataset.mode));
    });

    // Mode A controls
    document.querySelectorAll('[data-tr-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyTrPreset(btn.dataset.trPreset));
    });
    const trSel = document.getElementById('trSignalSelect');
    if (trSel) trSel.addEventListener('change', (e) => { trState.sig = e.target.value; renderTransformMode(); });
    const trSl = document.getElementById('trShiftSlider');
    if (trSl) trSl.addEventListener('input', (e) => { trState.shift = parseInt(e.target.value, 10); renderTransformMode(); });
    const trChk = document.getElementById('trFlipChk');
    if (trChk) trChk.addEventListener('change', (e) => { trState.flip = e.target.checked; renderTransformMode(); });

    // Mode B controls
    document.querySelectorAll('[data-per-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPerPreset(btn.dataset.perPreset));
    });
    const perSel = document.getElementById('perTypeSelect');
    if (perSel) perSel.addEventListener('change', (e) => { perState.type = e.target.value; renderPeriodicMode(); });
    const perP = document.getElementById('perPSlider');
    if (perP) perP.addEventListener('input', (e) => { perState.p = parseInt(e.target.value, 10); renderPeriodicMode(); });
    const perQ = document.getElementById('perQSlider');
    if (perQ) perQ.addEventListener('input', (e) => { perState.q = parseInt(e.target.value, 10); renderPeriodicMode(); });

    // Mode C controls
    document.querySelectorAll('[data-sys-preset]').forEach((btn) => {
      btn.addEventListener('click', () => selectSysPreset(btn.dataset.sysPreset));
    });
    document.querySelectorAll('#sysTestSwitch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sysState.testMode = btn.dataset.systest;
        document.querySelectorAll('#sysTestSwitch .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderSysPropsMode();
      });
    });
    const sysParamSl = document.getElementById('sysParamSlider');
    if (sysParamSl) {
      sysParamSl.addEventListener('input', (e) => {
        sysState.paramVal = parseFloat(e.target.value);
        renderSysPropsMode();
      });
    }

    // Tab 3 Convolution controls
    document.querySelectorAll('[data-conv-preset]').forEach((btn) => {
      btn.addEventListener('click', () => loadConvPreset(btn.dataset.convPreset));
    });
    const convPlay = document.getElementById('convPlayBtn');
    if (convPlay) convPlay.addEventListener('click', toggleConvPlay);
    const convReset = document.getElementById('convResetBtn');
    if (convReset) {
      convReset.addEventListener('click', () => {
        stopConvPlay();
        const bounds = getConvBounds(CONV_PRESETS[convState.preset]);
        convState.n = bounds.nMin;
        const sl = document.getElementById('convNSlider');
        if (sl) sl.value = String(convState.n);
        renderConvLab();
      });
    }
    const convPrev = document.getElementById('convPrevBtn');
    if (convPrev) {
      convPrev.addEventListener('click', () => {
        stopConvPlay();
        const bounds = getConvBounds(CONV_PRESETS[convState.preset]);
        convState.n = Math.max(bounds.nMin, convState.n - 1);
        const sl = document.getElementById('convNSlider');
        if (sl) sl.value = String(convState.n);
        renderConvLab();
      });
    }
    const convNext = document.getElementById('convNextBtn');
    if (convNext) {
      convNext.addEventListener('click', () => {
        stopConvPlay();
        const bounds = getConvBounds(CONV_PRESETS[convState.preset]);
        convState.n = Math.min(bounds.nMax, convState.n + 1);
        const sl = document.getElementById('convNSlider');
        if (sl) sl.value = String(convState.n);
        renderConvLab();
      });
    }
    const convNSl = document.getElementById('convNSlider');
    if (convNSl) {
      convNSl.addEventListener('input', (e) => {
        stopConvPlay();
        convState.n = parseInt(e.target.value, 10);
        renderConvLab();
      });
    }
    const convASl = document.getElementById('convAlphaSlider');
    if (convASl) {
      convASl.addEventListener('input', (e) => {
        convState.alpha = parseFloat(e.target.value);
        renderConvLab();
      });
    }
    const convFull = document.getElementById('convShowFullChk');
    if (convFull) {
      convFull.addEventListener('change', (e) => {
        convState.showFull = e.target.checked;
        renderConvLab();
      });
    }
    const convApply = document.getElementById('convCustomApplyBtn');
    if (convApply) {
      convApply.addEventListener('click', () => {
        const errEl = document.getElementById('convCustomErr');
        const px = parseSeqText((document.getElementById('convCustomX') || {}).value || '');
        const ph = parseSeqText((document.getElementById('convCustomH') || {}).value || '');
        if (px.error || ph.error) {
          if (errEl) {
            errEl.style.display = 'block';
            errEl.textContent = px.error || ph.error;
          }
          return;
        }
        if (errEl) errEl.style.display = 'none';
        convState.customX = px.arr;
        convState.customH = ph.arr;
        loadConvPreset('custom');
      });
    }

    // Tab 4 filter
    document.querySelectorAll('#u1ProblemFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        problemFilter = btn.dataset.filter;
        document.querySelectorAll('#u1ProblemFilter .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderProblemsTab();
      });
    });

    // Resize & keyboard shortcuts
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderActiveTab, 80);
    });
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' && activeTab === 'conv') {
        e.preventDefault();
        toggleConvPlay();
      } else if (e.key === '1') switchTab('notes');
      else if (e.key === '2') switchTab('sigsys');
      else if (e.key === '3') switchTab('conv');
      else if (e.key === '4') switchTab('problems');
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });

    // Pre-initialize preset state
    loadConvPreset('l02-ex22');
  }

  SL.SignalsConvLab = {
    init,
    renderNotesHtml,
    CONV_PRESETS,
    SYSTEMS,
    PROBLEMS,
    computeDiscreteConv,
    parseSeqText
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else if (document.body && document.body.dataset && document.body.dataset.page === 'unit-1') {
      init();
    }
  }
})();
