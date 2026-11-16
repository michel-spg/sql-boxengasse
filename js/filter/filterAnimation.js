/**
 * Step-by-step animation of a WHERE clause: every row of the table passes the
 * "check point", the condition is evaluated (TRUE / FALSE / UNKNOWN) and only
 * rows with TRUE fly into the result.
 */
class FilterAnimation extends StepPlayer {
  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object>} scenarios see FilterScenarios
   */
  constructor(root, scenarios) {
    super();
    this.root = root;
    this.scenarios = scenarios;
    this.#renderShell();
    this.load(Object.keys(scenarios)[0]);
  }

  /** Loads a scenario and resets the animation. */
  load(key) {
    this.scenario = this.scenarios[key];
    this.root.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('active', b.dataset.scenario === key));
    this.reset();
  }

  /** Restores the initial state of the current scenario. */
  reset() {
    const s = this.scenario;
    this.$('sql').innerHTML = `SELECT ${s.columns.join(', ')}\nFROM ${s.table}\n<mark>WHERE ${FilterAnimation.#esc(s.condition.toSql())}</mark>;`;
    const keyColumns = s.condition.columns();
    this.sourceView = new TableView(this.$('source'), { title: s.table, columns: s.columns, keyColumns });
    this.resultView = new TableView(this.$('result'), { title: 'Ergebnis', columns: s.columns, keyColumns });
    this.sourceView.render(s.rows);
    this.resultView.render([]);
    this.passed = 0;
    this.#setCheck('', null);
    this.$('summary').hidden = true;
    this.#narrate('Drücke <b>▶ Abspielen</b> oder <b>1 Zeile</b>. Jede Zeile muss an der WHERE-Prüfstelle vorbei.');
    this.start(s.rows.map((_, index) => ({ index })));
  }

  delayFor() {
    return 1200;
  }

  async executeStep({ index }) {
    const s = this.scenario;
    const row = s.rows[index];
    const tr = this.sourceView.row(index);
    this.sourceView.clearMarks('active');
    tr.classList.add('active');
    tr.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const result = s.condition.evaluate(row);
    this.#setCheck(s.condition.explain(row), result);

    if (result === true) {
      this.passed++;
      const target = this.resultView.appendRow(row, 'arriving');
      await RowFlight.fly([tr], target, 700 / this.speed);
      target.classList.remove('arriving');
      target.classList.add('flash');
      tr.classList.add('passed');
      this.#narrate(`Zeile ${index + 1}: Bedingung ist <b>TRUE</b> → kommt ins Ergebnis.`);
    } else {
      tr.classList.add('dropped');
      this.#narrate(`Zeile ${index + 1}: Bedingung ist <b>${result === null ? 'UNKNOWN' : 'FALSE'}</b> → wird ausgefiltert.`);
    }
  }

  onFinish() {
    const s = this.scenario;
    this.sourceView.clearMarks('active');
    this.#setCheck('', null);
    this.#narrate(`Fertig! <b>${s.rows.length}</b> Zeilen geprüft → <b>${this.passed}</b> im Ergebnis.`);
    const summary = this.$('summary');
    summary.innerHTML = `<h4>Was lernen wir daraus?</h4><p>${s.lesson}</p>`;
    summary.hidden = false;
  }

  onStateChange() {
    if (!this.$('play')) return;
    this.$('play').textContent = this.playing ? '⏸ Pause' : '▶ Abspielen';
    this.$('play').disabled = this.finished;
    this.$('step').disabled = this.finished || this.playing || this.busy;
  }

  #setCheck(html, result) {
    const box = this.$('check');
    box.querySelector('.check-body').innerHTML = html || '<span class="muted">wartet auf die nächste Zeile …</span>';
    box.classList.toggle('match', result === true);
    box.classList.toggle('nomatch', html !== '' && result !== true);
  }

  #narrate(html) {
    this.$('narration').innerHTML = html;
  }

  $(role) {
    return this.root?.querySelector(`[data-role="${role}"]`);
  }

  static #esc(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  #renderShell() {
    const buttons = Object.entries(this.scenarios)
      .map(([key, s]) => `<button class="chip" data-scenario="${key}">${s.name}</button>`).join('');
    this.root.innerHTML = `
      <div class="anim-toolbar">
        <div class="chips">${buttons}</div>
        <div class="controls">
          <button class="btn primary" data-role="play">▶ Abspielen</button>
          <button class="btn" data-role="step">1 Zeile ›</button>
          <button class="btn" data-role="reset">↺ Neu</button>
          <label class="speed">Tempo <input type="range" min="1" max="6" value="${this.speed}" data-role="speed"></label>
        </div>
      </div>
      <pre class="sql" data-role="sql"></pre>
      <div class="filter-stage">
        <div class="tbl" data-role="source"></div>
        <div class="check-box" data-role="check">
          <div class="cmp-label">WHERE-Prüfstelle</div>
          <div class="check-body"></div>
        </div>
        <div class="tbl result" data-role="result"></div>
      </div>
      <p class="narration" data-role="narration" aria-live="polite"></p>
      <div class="summary" data-role="summary" hidden></div>`;

    this.root.querySelectorAll('[data-scenario]').forEach((b) => b.addEventListener('click', () => this.load(b.dataset.scenario)));
    this.$('play').addEventListener('click', () => this.toggle());
    this.$('step').addEventListener('click', () => this.stepOnce());
    this.$('reset').addEventListener('click', () => this.reset());
    this.$('speed').addEventListener('input', (e) => { this.speed = Number(e.target.value); });
  }
}
