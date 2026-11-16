/**
 * Cloze test: each line is a task plus a piece of SQL with one gap; the student
 * chooses the right fragment from a drop-down.
 *
 * config.items: [{task, before, after, options: [string], answer: string, why}]
 */
class ClozeExercise extends Exercise {
  renderBody(body) {
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    body.innerHTML = `<div class="on-list">
      ${this.config.items.map((it, i) => `
        <div class="on-row" data-i="${i}">
          <div>${it.task}</div>
          <div class="on-cond">
            <code>${esc(it.before)}</code>
            <select><option value="">– wählen –</option>
              ${Exercise.shuffle(it.options).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
            </select>
            ${it.after ? `<code>${esc(it.after)}</code>` : ''}
            <span class="mark"></span>
          </div>
          <p class="why" hidden>${it.why}</p>
        </div>`).join('')}
    </div>`;
  }

  evaluate() {
    let correct = 0;
    this.config.items.forEach((it, i) => {
      const row = this.body.querySelector(`[data-i="${i}"]`);
      const value = row.querySelector('select').value;
      const ok = value === it.answer;
      if (ok) correct++;
      row.classList.toggle('right', ok);
      row.classList.toggle('wrong', value !== '' && !ok);
      row.querySelector('.mark').textContent = value === '' ? '' : ok ? '✔' : '✘';
    });
    const total = this.config.items.length;
    return correct === total
      ? { ok: true, message: 'Alles richtig eingesetzt!' }
      : { ok: false, message: `${correct} von ${total} richtig. ${this.config.hint ?? ''}` };
  }

  applySolution() {
    this.config.items.forEach((it, i) => {
      const row = this.body.querySelector(`[data-i="${i}"]`);
      row.querySelector('select').value = it.answer;
      row.querySelector('.why').hidden = false;
    });
    this.evaluate();
  }
}
