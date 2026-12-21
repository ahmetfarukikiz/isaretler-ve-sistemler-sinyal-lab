/* ==========================================================================
   Textbook Notes & Exam Question Renderer — window.SinyalLab.Notes
   Shared declarative builders for Study Notes (Çalışma Notu), Key Formulas,
   Real-World Intuition Cards, Property Tables, and Interactive Exam Questions.
   ========================================================================== */
(function () {
  const SL = (window.SinyalLab = window.SinyalLab || {});
  const { texInline, texBlock } = SL.Math;

  function renderKeyFormulas(items) {
    const cls = items.length === 2 ? 'formula-strip-2' : 'formula-strip-3';
    return `<div class="${cls}">` +
      items.map((it) => `
        <div class="card formula-card key-formula">
          <div class="formula-tag">${it.tag}</div>
          <div class="math-display">${texBlock(it.tex)}</div>
          ${it.sub ? `<div class="formula-sub">${it.sub}</div>` : ''}
        </div>`).join('') +
      `</div>`;
  }

  function renderConceptCards(items) {
    return `<div class="note-grid">` +
      items.map((it) => `
        <article class="card note-card ${it.kind === 'realworld' ? 'realworld-card' : ''}">
          ${it.eyebrow ? `<div class="note-eyebrow">${it.eyebrow}</div>` : ''}
          <h3>${it.title}</h3>
          <div class="note-body">${it.bodyHtml}</div>
          ${it.formulaTex ? texBlock(it.formulaTex) : ''}
        </article>`).join('') +
      `</div>`;
  }

  function renderPropertyTable(title, headers, rows) {
    const thHtml = headers.map((h) => `<th>${h}</th>`).join('');
    const trHtml = rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
    return `
      <div class="card mt-16">
        <div class="card-title-row"><h3>${title}</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${thHtml}</tr></thead>
            <tbody>${trHtml}</tbody>
          </table>
        </div>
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
        ${q.promptTex ? texBlock(q.promptTex) : ''}
        ${q.hint ? `<div class="exam-q-hint" style="display:none;"><strong>İpucu:</strong> ${q.hint}</div>` : ''}
        <div class="exam-q-solution" style="display:none;">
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
    renderKeyFormulas,
    renderConceptCards,
    renderPropertyTable,
    mountExamQuestions,
    texInline,
    texBlock
  };
})();
