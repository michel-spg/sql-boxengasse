/**
 * Cloze test: each line is a task plus a piece of SQL with one gap; the student
 * chooses the right fragment from a drop-down.
 *
 * config.items: [{task, before, after, options: [string], answer: string, why, tip?}]
 *  - why: explanation, only shown with the solution
 *  - tip: optional hint without the answer, shown after a wrong choice
 */
class ClozeExercise extends Exercise {
  renderBody(body) {
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    body.innerHTML = `<div class="on-list">
      ${this.config.items.map((it, i) => `
        <div class="on-row" data-i="${i}">
          <div>${it.task}</div>
          <div class="on-cond">
            <code>${esc(it.before)}</code>
            <select aria-label="Lücke ${i + 1}: ${esc(it.task.replace(/<[^>]*>/g, ''))}"><option value="">– wählen –</option>
              ${Exercise.shuffle(it.options).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
            </select>
            ${it.after ? `<code>${esc(it.after)}</code>` : ''}
            <span class="mark"></span>
          </div>
          ${it.tip ? `<p class="tip" hidden>${it.tip}</p>` : ''}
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
      const tip = row.querySelector('.tip');
      if (tip) tip.hidden = ok || value === '' || !row.querySelector('.why').hidden;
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
      if (row.querySelector('.tip')) row.querySelector('.tip').hidden = true;
    });
    this.evaluate();
  }
}
