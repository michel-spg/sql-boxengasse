/**
 * Prediction quiz: students predict a value without executing the query –
 * e.g. the number of result rows or the result of a function call.
 *
 * config.questions: [{sql, facts?, table?, label?, answer, why, tip?}]
 *  - why:    explanation, only shown with the solution
 *  - tip:    optional hint without the answer, shown after a wrong answer
 *  - answer: number (compared numerically, decimal comma allowed) or string
 *            (compared after trimming and removing surrounding quotes, case sensitive)
 *  - table:  optional {title, columns, rows} shown as input data
 *  - label:  input label, default "Zeilen im Ergebnis"
 */
class PredictionQuiz extends Exercise {
  renderBody(body) {
    body.innerHTML = `<ol class="quiz">
      ${this.config.questions.map((q, i) => `
        <li data-q="${i}">
          <pre class="sql small">${q.sql}</pre>
          ${q.facts ? `<p class="facts">${q.facts}</p>` : ''}
          ${q.table ? '<div class="tbl quiz-table" data-role="table"></div>' : ''}
          <label>${q.label ?? 'Zeilen im Ergebnis'}:
            <input class="${typeof q.answer === 'number' ? 'num' : 'txt'}" autocomplete="off" spellcheck="false"></label>
          <span class="mark"></span>
          ${q.tip ? `<p class="tip" hidden>${q.tip}</p>` : ''}
          <p class="why" hidden>${q.why}</p>
        </li>`).join('')}
    </ol>`;
    this.config.questions.forEach((q, i) => {
      if (q.table) new TableView(body.querySelector(`[data-q="${i}"] [data-role="table"]`), q.table).render(q.table.rows);
    });
  }

  evaluate() {
    let correct = 0;
    this.config.questions.forEach((q, i) => {
      const li = this.body.querySelector(`[data-q="${i}"]`);
      const value = li.querySelector('input').value.trim();
      const ok = value !== '' && PredictionQuiz.matches(value, q.answer);
      if (ok) correct++;
      li.querySelector('.mark').textContent = value === '' ? '' : ok ? '✔' : '✘';
      li.classList.toggle('right', ok);
      li.classList.toggle('wrong', value !== '' && !ok);
      const tip = li.querySelector('.tip');
      if (tip) tip.hidden = ok || value === '' || !li.querySelector('.why').hidden;
    });
    const total = this.config.questions.length;
    return correct === total
      ? { ok: true, message: `Alle ${total} richtig – du denkst wie der Datenbankserver!` }
      : { ok: false, message: `${correct} von ${total} richtig. ${this.config.hint ?? 'Gehe die Zeilen einzeln durch.'}` };
  }

  applySolution() {
    this.config.questions.forEach((q, i) => {
      const li = this.body.querySelector(`[data-q="${i}"]`);
      li.querySelector('input').value = q.answer;
      li.querySelector('.why').hidden = false;
      if (li.querySelector('.tip')) li.querySelector('.tip').hidden = true;
    });
    this.evaluate();
  }

  /** Compares user input with the expected answer (number or text). */
  static matches(input, answer) {
    if (typeof answer === 'number') {
      const n = Number(input.replace(',', '.'));
      return !Number.isNaN(n) && Math.abs(n - answer) < 1e-9;
    }
    const unquote = (s) => s.trim().replace(/^'(.*)'$/s, '$1');
    return unquote(input) === unquote(answer);
  }
}
