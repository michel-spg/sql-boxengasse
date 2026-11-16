/**
 * Step-by-step animation of an INNER JOIN as nested loop:
 * every row of the left table is compared with every row of the right table,
 * matching pairs "fly" into the result table.
 */
class JoinAnimation extends StepPlayer {
  /** Base delays per step type in milliseconds (at speed 1). */
  static DELAYS = { pick: 1500, compare: 800, emit: 1700 };

  /** Duration of the flight of a matching pair into the result (ms at speed 1). */
  static FLIGHT = 1100;

  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object>} scenarios see JoinScenarios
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
    this.matchedLeft = new Set();
    this.matchedRight = new Set();

    this.$('sql').innerHTML = s.sql;
    this.leftView = new TableView(this.$('left'), { ...s.left, keyColumns: [s.leftColumn] });
    this.rightView = new TableView(this.$('right'), { ...s.right, keyColumns: [s.rightColumn] });
    this.resultView = new TableView(this.$('result'), {
      title: 'Ergebnis',
      columns: s.resultColumns.map(([, col]) => col),
      keyColumns: [s.leftColumn, s.rightColumn],
    });
    this.leftView.render(s.left.rows);
    this.rightView.render(s.right.rows);
    this.resultView.render([]);

    this.#setCompare('', '', null);
    this.$('summary').hidden = true;
    this.#narrate(`Drücke <b>▶ Abspielen</b> oder <b>1 Vergleich</b>. Der Server nimmt jede Zeile aus <b>${s.left.title.split(' ')[0]}</b> `
      + `und sucht in <b>${s.right.title.split(' ')[0]}</b> alle Zeilen mit passendem Wert.`);
    this.start(JoinEngine.buildSteps(s.left.rows, s.right.rows, s.leftColumn, s.rightColumn));
  }

  /** Runs all remaining comparisons of the current left row and stops before the next one. */
  nextRow() {
    return this.runManual(() => this.steps[this.position].type !== 'pick');
  }

  delayFor(step) {
    return JoinAnimation.DELAYS[step.type];
  }

  async executeStep(step) {
    const s = this.scenario;
    const left = s.left.rows[step.leftIndex];
    if (step.type === 'pick') {
      this.leftView.clearMarks('active');
      this.rightView.clearMarks('compare', 'hit');
      this.leftView.row(step.leftIndex).classList.add('active');
      this.#setCompare(left[s.leftColumn], '', null);
      this.#narrate(`Nächste Zeile links: <b>${s.left.label(left)}</b> mit <code>${s.leftColumn} = ${TableView.format(left[s.leftColumn])}</code>. `
        + `Jetzt wird rechts jede Zeile verglichen …`);
      return;
    }
    const right = s.right.rows[step.rightIndex];
    if (step.type === 'compare') {
      this.rightView.clearMarks('compare');
      const tr = this.rightView.row(step.rightIndex);
      tr.classList.add('compare');
      if (step.match) tr.classList.add('hit');
      this.#setCompare(left[s.leftColumn], right[s.rightColumn], step.match);
      this.#narrate(`${s.left.label(left)} ↔ ${s.right.label(right)}: `
        + `<code>${TableView.format(left[s.leftColumn])} = ${TableView.format(right[s.rightColumn])}</code> ? `
        + (step.match ? '<b class="ok">Ja → Treffer!</b>' : 'Nein → weiter.'));
      return;
    }
    // emit: the pair becomes a new result row
    this.matchedLeft.add(step.leftIndex);
    this.matchedRight.add(step.rightIndex);
    const resultRow = Object.fromEntries(s.resultColumns.map(([side, col]) => [col, (side === 'left' ? left : right)[col]]));
    const tr = this.resultView.appendRow(resultRow, 'arriving');
    await RowFlight.fly([this.leftView.row(step.leftIndex), this.rightView.row(step.rightIndex)], tr, JoinAnimation.FLIGHT / this.speed);
    tr.classList.remove('arriving');
    tr.classList.add('flash');
    this.#narrate(`Treffer: <b>${s.left.label(left)}</b> + <b>${s.right.label(right)}</b> werden zu <b>einer</b> Ergebniszeile zusammengeklebt.`);
  }

  onFinish() {
    const s = this.scenario;
    this.leftView.clearMarks('active');
    this.rightView.clearMarks('compare', 'hit');
    s.left.rows.forEach((_, i) => !this.matchedLeft.has(i) && this.leftView.row(i).classList.add('dropped'));
    s.right.rows.forEach((_, i) => !this.matchedRight.has(i) && this.rightView.row(i).classList.add('dropped'));
    this.#setCompare('', '', null);
    const resultCount = this.steps.filter((st) => st.type === 'emit').length;
    const compareCount = this.steps.filter((st) => st.type === 'compare').length;
    this.#narrate(`Fertig! <b>${compareCount}</b> Vergleiche (${s.left.rows.length} × ${s.right.rows.length}) → <b>${resultCount}</b> Ergebniszeilen. `
      + 'Durchgestrichene Zeilen hatten keinen Partner.');
    const summary = this.$('summary');
    summary.innerHTML = `<h4>Was lernen wir daraus?</h4><p>${s.lesson}</p>`;
    summary.hidden = false;
  }

  onStateChange() {
    if (!this.$('play')) return;
    this.$('play').textContent = this.playing ? '⏸ Pause' : '▶ Abspielen';
    this.$('play').disabled = this.finished;
    this.$('step').disabled = this.finished || this.playing || this.busy;
    this.$('next-row').disabled = this.finished || this.playing || this.busy;
  }

  #setCompare(leftValue, rightValue, match) {
    const box = this.$('compare');
    const fmt = (v) => (v === '' ? '?' : TableView.format(v));
    box.querySelector('.cmp-left').innerHTML = fmt(leftValue);
    box.querySelector('.cmp-right').innerHTML = fmt(rightValue);
    box.querySelector('.cmp-verdict').textContent = match === null ? '' : match ? '✔ passt' : '✘ passt nicht';
    box.classList.toggle('match', match === true);
    box.classList.toggle('nomatch', match === false);
  }

  #narrate(html) {
    this.$('narration').innerHTML = html;
  }

  /** Returns the child element with the given data-role. */
  $(role) {
    return this.root?.querySelector(`[data-role="${role}"]`);
  }

  #renderShell() {
    const scenarioButtons = Object.entries(this.scenarios)
      .map(([key, s]) => `<button class="chip" data-scenario="${key}">${s.name}</button>`).join('');
    this.root.innerHTML = `
      <div class="anim-toolbar">
        <div class="chips">${scenarioButtons}</div>
        <div class="controls">
          <button class="btn primary" data-role="play">▶ Abspielen</button>
          <button class="btn" data-role="step">1 Vergleich ›</button>
          <button class="btn" data-role="next-row">Nächste Zeile »</button>
          <button class="btn" data-role="reset">↺ Neu</button>
          <label class="speed">Tempo <input type="range" min="1" max="6" value="${this.speed}" data-role="speed"></label>
        </div>
      </div>
      <pre class="sql" data-role="sql"></pre>
      <div class="anim-stage">
        <div class="tbl" data-role="left"></div>
        <div class="anim-compare" data-role="compare">
          <div class="cmp-label">ON-Bedingung</div>
          <div class="cmp-values"><span class="cmp-left">?</span><span class="cmp-eq">=</span><span class="cmp-right">?</span></div>
          <div class="cmp-verdict"></div>
        </div>
        <div class="tbl" data-role="right"></div>
      </div>
      <p class="narration" data-role="narration" aria-live="polite"></p>
      <div class="tbl result" data-role="result"></div>
      <div class="summary" data-role="summary" hidden></div>`;

    this.root.querySelectorAll('[data-scenario]').forEach((b) => b.addEventListener('click', () => this.load(b.dataset.scenario)));
    this.$('play').addEventListener('click', () => this.toggle());
    this.$('step').addEventListener('click', () => this.stepOnce());
    this.$('next-row').addEventListener('click', () => this.nextRow());
    this.$('reset').addEventListener('click', () => this.reset());
    this.$('speed').addEventListener('input', (e) => { this.speed = Number(e.target.value); });
  }
}
