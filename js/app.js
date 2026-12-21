/* ==========================================================================
   Main App Controller — Tabs, Theme Persistence, Resize & Shortcuts
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});

  let activeTab = 'phasor';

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

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('bsm307_theme', theme); } catch (_) {}
    const icon = document.getElementById('themeIcon');
    const lbl = document.getElementById('themeLabel');
    if (theme === 'light') {
      if (icon) icon.textContent = '🌙';
      if (lbl) lbl.textContent = 'Koyu Tema';
    } else {
      if (icon) icon.textContent = '☀️';
      if (lbl) lbl.textContent = 'Açık Tema';
    }
    requestAnimationFrame(renderActiveTab);
  }

  function init() {
    // Theme restore
    let savedTheme = 'dark';
    try { savedTheme = localStorage.getItem('bsm307_theme') || 'dark'; } catch (_) {}
    applyTheme(savedTheme);

    document.getElementById('themeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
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

  SL.App = { switchTab, renderActiveTab };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
