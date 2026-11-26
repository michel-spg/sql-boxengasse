/**
 * Complete the ON condition: for each pair of tables the student selects
 * the two columns that have to be equal.
 *
 * config.pairs: [{left, leftAlias, right, rightAlias, answer: [leftColumn, rightColumn]}]
 * The selectable columns are taken from F1Data.
 */
class OnConditionExercise extends Exercise {
  renderBody(body) {
    const options = (table) => ['<option value="">– Spalte –</option>',
      ...Object.keys(F1Data[table][0]).map((c) => `<option>${c}</option>`)].join('');
    body.innerHTML = `<div class="on-list">
      ${this.config.pairs.map((p, i) => `
        <div class="on-row" data-p="${i}">
          <code>FROM ${p.left} ${p.leftAlias} INNER JOIN ${p.right} ${p.rightAlias}</code>
          <div class="on-cond"><span class="kw">ON</span>
            ${p.leftAlias}.<select data-side="0" aria-label="Aufgabe ${i + 1}: Spalte aus ${p.left}">${options(p.left)}</select>
            <span class="kw">=</span>
            ${p.rightAlias}.<select data-side="1" aria-label="Aufgabe ${i + 1}: Spalte aus ${p.right}">${options(p.right)}</select>
            <span class="mark"></span>
          </div>
        </div>`).join('')}
    </div>`;
  }

  evaluate() {
    let correct = 0;
    let typicalMistake = false;
    this.config.pairs.forEach((p, i) => {
      const row = this.body.querySelector(`[data-p="${i}"]`);
      const [l, r] = [...row.querySelectorAll('select')].map((s) => s.value);
      const ok = l === p.answer[0] && r === p.answer[1];
      // typical mistake: joining the two primary keys (e.g. R_ID = S_ID)
      if (!ok && l.endsWith('_ID') && r.endsWith('_ID') && l.split('_').length === 2 && r.split('_').length === 2) typicalMistake = true;
      if (ok) correct++;
      row.classList.toggle('right', ok);
      row.classList.toggle('wrong', !!(l || r) && !ok);
      row.querySelector('.mark').textContent = !(l || r) ? '' : ok ? '✔' : '✘';
    });
    const total = this.config.pairs.length;
    if (correct === total) return { ok: true, message: 'Alle Join-Bedingungen stimmen: Fremdschlüssel = Primärschlüssel.' };
    const tip = typicalMistake
      ? 'Achtung: Zwei Primärschlüssel (z. B. R_ID = S_ID) zu vergleichen ist fast immer falsch – suche die Fremdschlüsselspalte!'
      : 'Tipp: Eine Seite ist der Fremdschlüssel (z. B. R_S_ID), die andere der Primärschlüssel (S_ID).';
    return { ok: false, message: `${correct} von ${total} richtig. ${tip}` };
  }

  applySolution() {
    this.config.pairs.forEach((p, i) => {
      const selects = this.body.querySelectorAll(`[data-p="${i}"] select`);
      selects[0].value = p.answer[0];
      selects[1].value = p.answer[1];
    });
    this.evaluate();
  }
}
