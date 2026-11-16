/**
 * Join path: the student clicks the tables in the order they have to be joined
 * to get from a start table to the wanted information. Only the intended path
 * is accepted, because other foreign key chains may lead to a different meaning
 * (e.g. the country of the driver instead of the country of the team).
 *
 * config.tasks: [{question, start, goal, solution: [table, ...]}]
 */
class JoinPathExercise extends Exercise {
  renderBody(body) {
    const tables = Object.keys(F1Data);
    this.paths = this.config.tasks.map((t) => [t.start]);
    body.innerHTML = this.config.tasks.map((t, i) => `
      <div class="path-task" data-k="${i}">
        <p><b>${i + 1}.</b> ${t.question}</p>
        <div class="path-line" data-role="line"></div>
        <div class="chips">
          ${tables.map((name) => `<button type="button" class="chip" data-table="${name}">${name}</button>`).join('')}
          <button type="button" class="chip undo" data-undo>⌫ zurück</button>
        </div>
      </div>`).join('');

    body.querySelectorAll('.path-task').forEach((taskEl) => {
      const k = Number(taskEl.dataset.k);
      taskEl.querySelectorAll('[data-table]').forEach((chip) => chip.addEventListener('click', () => {
        this.paths[k].push(chip.dataset.table);
        this.#drawPath(k);
      }));
      taskEl.querySelector('[data-undo]').addEventListener('click', () => {
        if (this.paths[k].length > 1) this.paths[k].pop();
        this.#drawPath(k);
      });
      this.#drawPath(k);
    });
  }

  evaluate() {
    const messages = [];
    let allOk = true;
    this.config.tasks.forEach((t, k) => {
      const path = this.paths[k];
      const taskEl = this.body.querySelector(`[data-k="${k}"]`);
      const brokenAt = path.findIndex((table, i) => i > 0 && !JoinPathExercise.connected(path[i - 1], table));
      let ok = false;
      let msg;
      if (brokenAt > 0) msg = `${path[brokenAt - 1]} und ${path[brokenAt]} sind nicht direkt verbunden.`;
      else if (path[path.length - 1] !== t.goal) msg = `Der Weg endet noch nicht bei ${t.goal}.`;
      else if (path.join() !== t.solution.join()) {
        msg = 'Die Tabellen sind zwar verbunden, aber dieser Weg liefert etwas anderes (oder ist unnötig lang). '
          + 'Überlege genau, WESSEN Land/Team gemeint ist!';
      } else { ok = true; msg = 'Richtig!'; }
      allOk &&= ok;
      taskEl.classList.toggle('right', ok);
      taskEl.classList.toggle('wrong', !ok);
      messages.push(`${k + 1}: ${msg}`);
    });
    return { ok: allOk, message: messages.join('<br>') };
  }

  applySolution() {
    this.config.tasks.forEach((t, k) => {
      this.paths[k] = [...t.solution];
      this.#drawPath(k);
    });
    this.evaluate();
  }

  solutionHtml() {
    return this.config.tasks.map((t, k) => `<p><b>${k + 1}.</b></p><pre class="sql small">${t.sql}</pre>`).join('');
  }

  #drawPath(k) {
    const line = this.body.querySelector(`[data-k="${k}"] [data-role="line"]`);
    line.innerHTML = this.paths[k].map((t, i) => {
      const broken = i > 0 && !JoinPathExercise.connected(this.paths[k][i - 1], t);
      return `${i > 0 ? `<span class="arrow ${broken ? 'broken' : ''}">${broken ? '✘' : '→'}</span>` : ''}<span class="node">${t}</span>`;
    }).join('');
    line.closest('.path-task').classList.remove('right', 'wrong');
  }

  /** True if a foreign key connects the two tables (in either direction). */
  static connected(a, b) {
    return F1ForeignKeys.some(([from, to]) => {
      const [ta, tb] = [from.split('.')[0], to.split('.')[0]];
      return (ta === a && tb === b) || (ta === b && tb === a);
    });
  }
}
