/**
 * "Was kommt raus?" – the student sees a query and the (small) input tables
 * and marks which of the candidate rows are part of the result.
 *
 * config.sql: query (HTML)
 * config.tables: [{title, columns, rows}] input tables shown to the student
 * config.candidates: [{text, correct, why}]   why is only shown with the solution
 * config.hint: optional tip shown when the answer is wrong (without giving away the solution)
 */
class ResultPickExercise extends Exercise {
  renderBody(body) {
    const { sql, tables, candidates } = this.config;
    body.innerHTML = `
      <pre class="sql small">${sql}</pre>
      <div class="mini-tables">${tables.map((_, i) => `<div class="tbl" data-t="${i}"></div>`).join('')}</div>
      <p class="muted">Klicke alle Zeilen an, die im Ergebnis stehen:</p>
      <div class="picks">
        ${candidates.map((c, i) => `
          <button type="button" class="pick" data-c="${i}" aria-pressed="false">
            <span class="pick-box"></span><code>${c.text}</code><small class="why" hidden>${c.why}</small>
          </button>`).join('')}
      </div>`;
    tables.forEach((t, i) => new TableView(body.querySelector(`[data-t="${i}"]`), t).render(t.rows));
    body.querySelectorAll('.pick').forEach((btn) => btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.remove('right', 'wrong');
    }));
  }

  evaluate() {
    let errors = 0;
    this.config.candidates.forEach((c, i) => {
      const btn = this.body.querySelector(`[data-c="${i}"]`);
      const chosen = btn.getAttribute('aria-pressed') === 'true';
      const ok = chosen === c.correct;
      if (!ok) errors++;
      btn.classList.toggle('right', ok && chosen);
      btn.classList.toggle('wrong', !ok);
    });
    return errors === 0
      ? { ok: true, message: 'Genau diese Zeilen liefert die Abfrage!' }
      : { ok: false, message: `${errors} Zeile(n) falsch beurteilt (rot). ${this.config.hint ?? 'Prüfe für jede Zeile: Gibt es einen Partner UND ist die WHERE-Bedingung erfüllt?'}` };
  }

  applySolution() {
    this.config.candidates.forEach((c, i) => {
      const btn = this.body.querySelector(`[data-c="${i}"]`);
      btn.setAttribute('aria-pressed', String(c.correct));
      btn.querySelector('.why').hidden = false;
    });
    this.evaluate();
  }
}
