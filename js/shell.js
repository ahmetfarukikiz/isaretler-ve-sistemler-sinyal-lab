/* ==========================================================================
   Shared Multi-Page Shell — window.SinyalLab.Shell
   Manages the 9-theme collection picker + YouTube-style right-side push
   Course Contents Drawer (İçindekiler) consistently across all HTML pages.
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});

  const THEMES = [
    { id: 'light',         name: 'Aydınlık',         desc: 'Klasik beyaz ders kitabı',       mode: 'light', bg: '#f6f8fb', accent: '#0284c7' },
    { id: 'notebook',      name: 'Defter',           desc: 'Krem kâğıt, kırmızı-mavi kalem', mode: 'light', bg: '#f8f3e3', accent: '#b4232c' },
    { id: 'notebook-dark', name: 'Defter (Koyu)',    desc: 'Koyu sepya, kırmızı-mavi kalem', mode: 'dark',  bg: '#262119', accent: '#e8646e' },
    { id: 'ruby',          name: 'Yakut Koyu',       desc: 'Sıcak kömür ve yakut ton',       mode: 'dark',  bg: '#1c1518', accent: '#d45874' },
    { id: 'obsidian',      name: 'Obsidian',         desc: 'Koyu not defteri ve mor',        mode: 'dark',  bg: '#1e1e1e', accent: '#9e82f5' },
    { id: 'vscode',        name: 'VS Code Dark+',    desc: 'Antrasit editör ve mavi',        mode: 'dark',  bg: '#1f1f1f', accent: '#0078d4' },
    { id: 'catppuccin',    name: 'Catppuccin Mocha', desc: 'Yumuşak pastel gece paleti',     mode: 'dark',  bg: '#1e1e2e', accent: '#cba6f7' },
    { id: 'nord',          name: 'Nord',             desc: 'Ferah kutup grisi ve buzul',     mode: 'dark',  bg: '#2e3440', accent: '#88c0d0' },
    { id: 'graphite',      name: 'Sıcak Grafit',     desc: 'Nötr taş-gri gece okuma',        mode: 'dark',  bg: '#161513', accent: '#9c9487' }
  ];

  // BSM307 Course & Studio Catalog (lecture-order multi-page TOC)
  const COURSE_SECTIONS = [
    {
      section: 'Stüdyo & Hızlı Özet',
      items: [
        {
          id: 'studio',
          code: 'LAB',
          title: 'Sinyal & Fourier Stüdyosu',
          href: 'index.html',
          ready: true
        },
        {
          id: 'formulas',
          code: 'ÖZT',
          title: 'Formül Kağıdı (Hızlı Özet)',
          href: 'formulas.html',
          ready: true
        }
      ]
    },
    {
      section: 'Ders Üniteleri · L01–L10',
      items: [
        {
          id: 'unit-1',
          code: 'L01–03',
          title: 'İşaretler, Sistemler ve Konvolüsyon',
          href: 'signals-conv.html',
          ready: true
        },
        {
          id: 'unit-2',
          code: 'L04–05',
          title: 'Fark ve Durum Denklemleri',
          href: 'diff-state.html',
          ready: false,
          phase: 'Faz C'
        },
        {
          id: 'unit-3',
          code: 'L06–09',
          title: 'z-Dönüşümü ve Sistem Analizi',
          href: 'z-transform.html',
          ready: false,
          phase: 'Faz D'
        },
        {
          id: 'unit-4',
          code: 'L10',
          title: 'Fourier Serisi Ders Notu ve Sorular',
          href: 'fourier-l10.html',
          ready: false,
          phase: 'Faz E'
        }
      ]
    },
    {
      section: 'İleri Konular · L11–L13',
      items: [
        {
          id: 'unit-5',
          code: 'L11',
          title: 'Fourier Serisi Özellikleri',
          href: 'fourier-props.html',
          ready: false,
          phase: 'Faz F'
        },
        {
          id: 'unit-6',
          code: 'L12',
          title: 'Sürekli-Zaman Fourier Dönüşümü',
          href: 'fourier-transform.html',
          ready: false,
          phase: 'Faz F'
        },
        {
          id: 'unit-7',
          code: 'L13',
          title: 'Örnekleme Teoremi ve Nyquist',
          href: 'sampling.html',
          ready: false,
          phase: 'Faz F'
        }
      ]
    }
  ];

  let activeTheme = 'light';
  let drawerOpen = false;
  let onLayoutChangeCb = null;

  function getActivePageId() {
    return (document.body && document.body.dataset && document.body.dataset.page) || 'studio';
  }

  function findTheme(id) {
    if (id === 'dark') return THEMES.find((t) => t.id === 'graphite');
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  // ---------- Theme Picker ----------
  function setThemeMenuOpen(open) {
    const menu = document.getElementById('themeMenu');
    const btn = document.getElementById('themeMenuBtn');
    if (!menu || !btn) return;
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function buildThemeMenu() {
    const menu = document.getElementById('themeMenu');
    if (!menu) return;
    const renderOpt = (t) => `
      <button type="button" class="theme-opt ${t.id === activeTheme ? 'active' : ''}" data-theme-id="${t.id}" role="menuitemradio" aria-checked="${t.id === activeTheme ? 'true' : 'false'}">
        <span class="theme-opt-left">
          <span class="theme-dots">
            <i class="t-dot" style="background:${t.bg}"></i>
            <i class="t-dot" style="background:${t.accent}"></i>
          </span>
          <span>
            <span class="theme-opt-name">${t.name}</span>
            <span class="theme-opt-desc">${t.desc}</span>
          </span>
        </span>
        <span class="theme-opt-check" aria-hidden="true"></span>
      </button>`;

    const lightThemes = THEMES.filter((t) => t.mode === 'light');
    const darkThemes = THEMES.filter((t) => t.mode === 'dark');

    menu.innerHTML =
      '<div class="theme-menu-section">Açık Temalar</div>' +
      lightThemes.map(renderOpt).join('') +
      '<div class="theme-menu-sep"></div>' +
      '<div class="theme-menu-section">Koyu Temalar</div>' +
      darkThemes.map(renderOpt).join('');

    menu.querySelectorAll('.theme-opt').forEach((opt) => {
      opt.addEventListener('click', () => {
        applyTheme(opt.dataset.themeId);
        setThemeMenuOpen(false);
      });
    });
  }

  function applyTheme(themeId) {
    const t = findTheme(themeId);
    activeTheme = t.id;
    document.documentElement.setAttribute('data-theme', t.id);
    document.documentElement.setAttribute('data-mode', t.mode);
    try { localStorage.setItem('bsm307_theme', t.id); } catch (_) {}

    const lbl = document.getElementById('themeLabel');
    if (lbl) lbl.textContent = t.name;

    const dots = document.getElementById('themeTriggerDots');
    if (dots) {
      dots.innerHTML = `<i class="t-dot" style="background:${t.bg}"></i><i class="t-dot" style="background:${t.accent}"></i>`;
    }

    document.querySelectorAll('#themeMenu .theme-opt').forEach((opt) => {
      const isAct = opt.dataset.themeId === t.id;
      opt.classList.toggle('active', isAct);
      opt.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });

    if (onLayoutChangeCb) requestAnimationFrame(onLayoutChangeCb);
  }

  // ---------- Right-Side YouTube-Style Push Drawer ----------
  function notifyCanvasResize() {
    if (onLayoutChangeCb) {
      requestAnimationFrame(onLayoutChangeCb);
      // Re-measure once CSS width transition finishes so HiDPI canvases stay crisp
      setTimeout(onLayoutChangeCb, 260);
    }
  }

  function setDrawerOpen(open, markSeen = false) {
    drawerOpen = Boolean(open);
    const shell = document.getElementById('appShell');
    const drawer = document.getElementById('courseDrawer');
    const btn = document.getElementById('drawerToggleBtn');
    if (shell) shell.classList.toggle('drawer-open', drawerOpen);
    if (drawer) drawer.setAttribute('aria-hidden', drawerOpen ? 'false' : 'true');
    if (btn) {
      btn.classList.toggle('active-drawer-btn', drawerOpen);
      btn.setAttribute('aria-expanded', drawerOpen ? 'true' : 'false');
    }
    if (markSeen) {
      try { sessionStorage.setItem('bsm307_drawer_seen', '1'); } catch (_) {}
    }
    notifyCanvasResize();
  }

  function buildCourseDrawer() {
    const drawer = document.getElementById('courseDrawer');
    if (!drawer) return;
    const currentId = getActivePageId();

    const sectionsHtml = COURSE_SECTIONS.map((sec) => {
      const itemsHtml = sec.items.map((item) => {
        const isCurrent = item.id === currentId;
        const codeHtml = item.code ? `<span class="toc-code">${item.code}</span>` : '';
        const statusHtml = item.ready
          ? (isCurrent ? '<span class="toc-dot active-dot" title="Aktif sayfa"></span>' : '')
          : `<span class="toc-phase">${item.phase || ''}</span>`;

        if (item.ready) {
          return `
            <a class="toc-row ${isCurrent ? 'active' : ''}" href="${item.href}" data-unit-id="${item.id}">
              ${codeHtml}
              <span class="toc-title">${item.title}</span>
              ${statusHtml}
            </a>`;
        }
        return `
          <button type="button" class="toc-row planned-item" data-planned-title="${item.title}" data-planned-phase="${item.phase || 'Yakında'}">
            ${codeHtml}
            <span class="toc-title">${item.title}</span>
            ${statusHtml}
          </button>`;
      }).join('');

      return `
        <div class="toc-section">
          <div class="toc-section-title">${sec.section}</div>
          <div class="toc-list">${itemsHtml}</div>
        </div>`;
    }).join('');

    drawer.innerHTML = `
      <div class="drawer-inner">
        <div class="drawer-header">
          <div>
            <div class="drawer-heading">İçindekiler</div>
            <div class="drawer-sub">BSM307 İşaretler ve Sistemler</div>
          </div>
          <button type="button" id="drawerCloseBtn" class="btn small drawer-close" aria-label="İçindekiler panelini kapat">×</button>
        </div>
        <div id="drawerNotice" class="drawer-notice" style="display:none;"></div>
        <nav class="drawer-body" aria-label="Ders Bölümleri">${sectionsHtml}</nav>
      </div>`;

    const closeBtn = document.getElementById('drawerCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => setDrawerOpen(false, true));
    }

    drawer.querySelectorAll('a.toc-row').forEach((link) => {
      link.addEventListener('click', (e) => {
        try { sessionStorage.setItem('bsm307_drawer_seen', '1'); } catch (_) {}
        if (link.dataset.unitId === currentId) {
          e.preventDefault();
          setDrawerOpen(false, true);
        }
      });
    });

    drawer.querySelectorAll('button.toc-row.planned-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const notice = document.getElementById('drawerNotice');
        if (!notice) return;
        notice.style.display = 'block';
        notice.innerHTML = `<strong>${btn.dataset.plannedTitle}</strong> (${btn.dataset.plannedPhase}) henüz eklenmedi; slayt sırasına göre ayrı modül sayfası olarak hazırlanacak.`;
      });
    });
  }

  function init(opts = {}) {
    onLayoutChangeCb = typeof opts.onLayoutChange === 'function' ? opts.onLayoutChange : null;

    // 1. Restore saved theme (defaults to light on first visit)
    let savedTheme = 'light';
    try { savedTheme = localStorage.getItem('bsm307_theme') || 'light'; } catch (_) {}
    buildThemeMenu();
    applyTheme(savedTheme);

    // Theme menu events
    const menuBtn = document.getElementById('themeMenuBtn');
    const picker = document.getElementById('themePicker');
    if (menuBtn) {
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = document.getElementById('themeMenu');
        setThemeMenuOpen(!(menu && menu.classList.contains('open')));
      });
    }
    document.addEventListener('click', (e) => {
      if (picker && !picker.contains(e.target)) setThemeMenuOpen(false);
    });

    // 2. Build right-side push Course Drawer
    buildCourseDrawer();

    const drawerBtn = document.getElementById('drawerToggleBtn');
    if (drawerBtn) {
      drawerBtn.addEventListener('click', () => {
        setDrawerOpen(!drawerOpen, true);
      });
    }

    // Open automatically on first page visit in a session (desktop width), close once user chooses a unit
    let drawerSeen = false;
    try { drawerSeen = sessionStorage.getItem('bsm307_drawer_seen') === '1'; } catch (_) {}
    if (!drawerSeen && window.innerWidth >= 1024) {
      setDrawerOpen(true, false);
    } else {
      setDrawerOpen(false, false);
    }

    // Global Escape closes popover & drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setThemeMenuOpen(false);
        if (drawerOpen) setDrawerOpen(false, true);
      }
    });
  }

  SL.Shell = {
    THEMES,
    COURSE_SECTIONS,
    init,
    applyTheme,
    setDrawerOpen,
    isDrawerOpen: () => drawerOpen
  };
})();
