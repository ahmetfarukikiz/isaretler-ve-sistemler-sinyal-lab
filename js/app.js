/* ==========================================================================
   Main App Controller — Tabs, Theme Collection Picker, Resize & Shortcuts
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

  let activeTab = 'phasor';
  let activeTheme = 'light';

  function renderActiveTab() {
    if (activeTab === 'phasor' && SL.PhasorLab) SL.PhasorLab.render();
    if (activeTab === 'fs' && SL.FourierSeriesLab) SL.FourierSeriesLab.render();
    if (activeTab === 'ft' && SL.FourierTransformLab) SL.FourierTransformLab.render();
    if (activeTab === 'examples' && SL.ExamplesLab) SL.ExamplesLab.render();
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
    // Defer one frame so newly visible canvases report accurate bounding rects
    requestAnimationFrame(renderActiveTab);
  }

  function findTheme(id) {
    if (id === 'dark') return THEMES.find((t) => t.id === 'graphite');
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function setMenuOpen(open) {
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
        setMenuOpen(false);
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

    requestAnimationFrame(renderActiveTab);
  }

  function init() {
    // Theme restore (defaults to clean light theme on first visit)
    let savedTheme = 'light';
    try { savedTheme = localStorage.getItem('bsm307_theme') || 'light'; } catch (_) {}
    buildThemeMenu();
    applyTheme(savedTheme);

    const menuBtn = document.getElementById('themeMenuBtn');
    const picker = document.getElementById('themePicker');
    if (menuBtn) {
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = document.getElementById('themeMenu');
        setMenuOpen(!(menu && menu.classList.contains('open')));
      });
    }
    document.addEventListener('click', (e) => {
      if (picker && !picker.contains(e.target)) setMenuOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    });

    // Tab buttons
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Render static KaTeX math blocks in HTML
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    // Initialize all lab modules
    if (SL.PhasorLab) SL.PhasorLab.init();
    if (SL.FourierSeriesLab) SL.FourierSeriesLab.init();
    if (SL.FourierTransformLab) SL.FourierTransformLab.init();
    if (SL.ExamplesLab) SL.ExamplesLab.init();

    // Redraw on resize
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderActiveTab, 80);
    });

    // Keyboard shortcuts (ignored when typing in inputs)
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' && activeTab === 'phasor') {
        e.preventDefault();
        SL.PhasorLab.togglePlay();
      } else if (e.key === '1') switchTab('phasor');
      else if (e.key === '2') switchTab('fs');
      else if (e.key === '3') switchTab('ft');
      else if (e.key === '4') switchTab('examples');
    });
  }

  SL.App = { switchTab, renderActiveTab, applyTheme, THEMES };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
