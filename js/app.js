/* ==========================================================================
   Studio App Controller (index.html) — 4 Studio Tabs, Resize & Shortcuts
   Theme picker & right-side Course Contents Drawer are managed by js/shell.js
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

  function init() {
    // Initialize shared shell (9-theme picker + right-side push Course Drawer)
    if (SL.Shell) SL.Shell.init({ onLayoutChange: renderActiveTab });

    // Tab buttons
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Render static KaTeX math blocks in HTML
    if (SL.Math && SL.Math.renderStaticMath) SL.Math.renderStaticMath();

    // Initialize all studio lab modules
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
      else if ((e.key === 'm' || e.key === 'M') && SL.Shell) {
        SL.Shell.setDrawerOpen(!SL.Shell.isDrawerOpen(), true);
      }
    });
  }

  SL.App = {
    switchTab,
    renderActiveTab,
    applyTheme: (id) => SL.Shell && SL.Shell.applyTheme(id)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
