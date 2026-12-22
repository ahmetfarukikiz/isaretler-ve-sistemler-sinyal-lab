/* ==========================================================================
   Textbook Notes & Exam Question Renderer — window.SinyalLab.Notes
   Shared declarative builders for Study Notes (Çalışma Notu), Key Formulas,
   Real-World Intuition Cards, Property Tables, and Interactive Exam Questions.
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { tex, texInline, texBlock } = SL.Math;

  function renderSectionToc(sections) {
    return `<nav class="notes-toc" aria-label="Sayfa İçi Bölümler">` +
      `<span class="notes-toc-label">Bölümler:</span>` +
      sections.map((s, idx) =>
        `<a class="notes-toc-link" href="#${s.id}"><span class="notes-toc-num">${idx + 1}.</span><span>${s.label}</span></a>`
      ).join('') +
      `</nav>`;
  }

  function renderKeyFormulas(items, opts = {}) {
    const layout = opts.layout || 'stack';
    const cls = layout === 'grid'
      ? (items.length === 2 ? 'formula-strip-2' : 'formula-strip-3')
      : 'formula-stack';
    return `<div class="${cls}">` +
      items.map((it) => `
        <div class="card formula-card key-formula">
          <div class="formula-tag">${it.tag}</div>
          <div class="math-display">${tex(it.tex, true)}</div>
          ${it.sub ? `<div class="formula-sub">${it.sub}</div>` : ''}
          ${it.rationale ? `<div class="note-rationale"><strong>Gerekçe ve Sınav Notu:</strong> ${it.rationale}</div>` : ''}
        </div>`).join('') +
      `</div>`;
  }

  function renderConceptCards(items, opts = {}) {
    const cls = opts.layout === 'grid' ? 'note-grid' : 'notes-stack';
    return `<div class="${cls}">` +
      items.map((it) => `
        <article class="card note-card ${it.kind === 'realworld' ? 'realworld-card' : ''}">
          ${it.eyebrow ? `<div class="note-eyebrow">${it.eyebrow}</div>` : ''}
          <h3>${it.title}</h3>
          <div class="note-body">${it.bodyHtml}</div>
          ${it.formulaTex ? texBlock(it.formulaTex) : ''}
          ${it.rationale ? `<div class="note-rationale"><strong>Gerekçe:</strong> ${it.rationale}</div>` : ''}
        </article>`).join('') +
      `</div>`;
  }

  function renderPropertyTable(title, headers, rows, rationales = []) {
    const thHtml = headers.map((h) => `<th>${h}</th>`).join('');
    const trHtml = rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
    const ratHtml = rationales.length
      ? `<div class="table-rationales">` +
        rationales.map((it) => `<div class="rat-item"><strong>${it.label}:</strong> ${it.html}</div>`).join('') +
        `</div>`
      : '';
    return `
      <div class="card mt-16">
        <div class="card-title-row"><h3>${title}</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${thHtml}</tr></thead>
            <tbody>${trHtml}</tbody>
          </table>
        </div>
        ${ratHtml}
      </div>`;
  }

  function mountExamQuestions(container, questions, onVisualize) {
    if (!container) return;
    container.innerHTML = questions.map((q, idx) => `
      <article class="card exam-q-card" data-q-idx="${idx}">
        <div class="card-title-row">
          <div class="exam-q-head">
            <span class="pill pill-l10">${q.source}</span>
            <h3>${q.title}</h3>
          </div>
          <div class="action-group">
            ${q.hint ? `<button type="button" class="btn small" data-q-action="hint">İpucu</button>` : ''}
            <button type="button" class="btn small btn-primary" data-q-action="solve">Adım Adım Çözüm</button>
            ${q.vizId ? `<button type="button" class="btn small" data-q-action="viz">↗ Grafikte Gör</button>` : ''}
          </div>
        </div>
        <div class="exam-q-prompt">${q.promptHtml}</div>
        ${q.promptTex ? `<div class="exam-q-prompt-eq">${texBlock(q.promptTex)}</div>` : ''}
        ${q.hint ? `<div class="exam-q-hint" style="display:none;"><strong>İpucu:</strong> ${q.hint}</div>` : ''}
        <div class="exam-q-solution" style="display:none;">
          <div class="exam-sol-label">Çözüm Adımları</div>
          <ol class="solution-steps">
            ${q.steps.map((st) => `
              <li>
                <span class="step-head">${st.head}</span>
                ${st.note ? `<p class="step-note">${st.note}</p>` : ''}
                ${st.tex ? texBlock(st.tex) : ''}
              </li>`).join('')}
          </ol>
        </div>
      </article>`).join('');

    container.querySelectorAll('.exam-q-card').forEach((card) => {
      const q = questions[parseInt(card.dataset.qIdx, 10)];
      const hintBtn = card.querySelector('[data-q-action="hint"]');
      const solveBtn = card.querySelector('[data-q-action="solve"]');
      const vizBtn = card.querySelector('[data-q-action="viz"]');

      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          const box = card.querySelector('.exam-q-hint');
          if (!box) return;
          const open = box.style.display === 'none';
          box.style.display = open ? 'block' : 'none';
          hintBtn.textContent = open ? 'İpucunu Gizle' : 'İpucu';
        });
      }
      if (solveBtn) {
        solveBtn.addEventListener('click', () => {
          const box = card.querySelector('.exam-q-solution');
          if (!box) return;
          const open = box.style.display === 'none';
          box.style.display = open ? 'block' : 'none';
          solveBtn.textContent = open ? 'Çözümü Gizle' : 'Adım Adım Çözüm';
        });
      }
      if (vizBtn && typeof onVisualize === 'function') {
        vizBtn.addEventListener('click', () => onVisualize(q));
      }
    });
  }

  SL.Notes = {
    renderSectionToc,
    renderKeyFormulas,
    renderConceptCards,
    renderPropertyTable,
    mountExamQuestions,
    texInline,
    texBlock
  };
})();
