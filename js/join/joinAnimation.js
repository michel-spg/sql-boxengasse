/**
 * Step-by-step animation of a JOIN as nested loop:
 * every row of the left table is compared with every row of the right table,
 * matching pairs "fly" into the result table. With OUTER JOIN types, rows without
 * partner are kept and the columns of the other side are filled with NULL.
 */
class JoinAnimation extends StepPlayer {
  /** Base delays per step type in milliseconds (at speed 1). */
  static DELAYS = { pick: 1500, compare: 800, emit: 1700, 'pad-left': 1900, 'pad-right': 1900 };

  /** Duration of the flight of a matching pair into the result (ms at speed 1). */
  static FLIGHT = 1100;

  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object>} scenarios see JoinScenarios; `sql` and `lesson` may depend on the
   *        join type: `sql: (type) => html`, `lesson: {INNER: html, LEFT: html, ...}`
   * @param {object} [options]
   * @param {string[]} [options.joinTypes] selectable join types (default: only INNER, no selector)
   * @param {string} [options.joinType] initially selected join type
   */
  constructor(root, scenarios, { joinTypes = ['INNER'], joinType } = {}) {
    super();
    this.root = root;
    this.scenarios = scenarios;
    this.joinTypes = joinTypes;
    this.joinType = joinType ?? joinTypes[0];
    this.#renderShell();
    this.load(Object.keys(scenarios)[0]);
  }

  /** Loads a scenario and resets the animation. */
  load(key) {
    this.scenario = this.scenarios[key];
    this.root.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('active', b.dataset.scenario === key));
    this.reset();
  }

  /** Switches the join type (INNER, LEFT, RIGHT, FULL) and resets the animation. */
  setJoinType(type) {
    this.joinType = type;
    this.root.querySelectorAll('[data-type]').forEach((b) => b.classList.toggle('active', b.dataset.type === type));
    this.reset();
  }

  /** Restores the initial state of the current scenario. */
  reset() {
    const s = this.scenario;
    this.matchedLeft = new Set();
    this.matchedRight = new Set();

    this.$('sql').innerHTML = typeof s.sql === 'function' ? s.sql(this.joinType) : s.sql;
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
    const leftName = s.left.title.split(' ')[0];
    const rightName = s.right.title.split(' ')[0];
    const keep = {
      INNER: '',
      LEFT: ` Beim <b>LEFT JOIN</b> bleibt jede Zeile aus <b>${leftName}</b> erhalten – auch ohne Partner.`,
      RIGHT: ` Beim <b>RIGHT JOIN</b> bleibt jede Zeile aus <b>${rightName}</b> erhalten – auch ohne Partner.`,
      FULL: ' Beim <b>FULL JOIN</b> bleiben die Zeilen <b>beider</b> Tabellen erhalten – auch ohne Partner.',
    }[this.joinType];
    this.#narrate(`Drücke <b>▶ Abspielen</b> oder <b>1 Vergleich</b>. Der Server nimmt jede Zeile aus <b>${leftName}</b> `
      + `und sucht in <b>${rightName}</b> alle Zeilen mit passendem Wert.${keep}`);
    this.start(JoinEngine.buildSteps(s.left.rows, s.right.rows, s.leftColumn, s.rightColumn, this.joinType));
  }

  /**
   * Runs all remaining comparisons of the current left row and stops before the next one.
   * The rows added at the end of a RIGHT/FULL JOIN are run as one block of their own.
   */
  nextRow() {
    return this.runManual(() => {
      const next = this.steps[this.position];
      const prev = this.steps[this.position - 1];
      return next.type !== 'pick' && !(next.type === 'pad-right' && prev.type !== 'pad-right');
    });
  }

  delayFor(step) {
    return JoinAnimation.DELAYS[step.type];
  }

  async executeStep(step) {
    const s = this.scenario;
    if (step.type === 'pad-left' || step.type === 'pad-right') {
      await this.#pad(step);
      return;
    }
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

  /** A row without partner is kept: it flies alone into the result, the other side is NULL. */
  async #pad(step) {
    const s = this.scenario;
    const isLeft = step.type === 'pad-left';
    const side = isLeft ? 'left' : 'right';
    const row = isLeft ? s.left.rows[step.leftIndex] : s.right.rows[step.rightIndex];
    const view = isLeft ? this.leftView : this.rightView;
    const firstPadRight = !isLeft && this.steps[this.position - 1]?.type !== 'pad-right';
    if (isLeft) {
      this.rightView.clearMarks('compare', 'hit');
    } else {
      this.leftView.clearMarks('active');
      this.rightView.clearMarks('compare', 'hit');
      view.row(step.rightIndex).classList.add('active');
    }
    this.#setCompare(isLeft ? row[s.leftColumn] : '', isLeft ? '' : row[s.rightColumn], null, 'kein Partner → NULL');

    const resultRow = Object.fromEntries(s.resultColumns.map(([colSide, col]) => [col, colSide === side ? row[col] : null]));
    const tr = this.resultView.appendRow(resultRow, 'arriving padded');
    s.resultColumns.forEach(([colSide, col]) => {
      if (colSide !== side) tr.querySelector(`[data-col="${col}"]`).classList.add('pad');
    });
    const source = view.row(isLeft ? step.leftIndex : step.rightIndex);
    await RowFlight.fly(isLeft ? [source, null] : [null, source], tr, JoinAnimation.FLIGHT / this.speed);
    tr.classList.remove('arriving');
    tr.classList.add('flash');
    const otherName = (isLeft ? s.right : s.left).title.split(' ')[0];
    this.#narrate(isLeft
      ? `<b>${s.left.label(row)}</b> hat <b>keinen</b> Partner gefunden. INNER JOIN würde die Zeile verwerfen – `
        + `der <b>${this.joinType} JOIN</b> behält sie und füllt die Spalten aus <b>${otherName}</b> mit <span class="null">NULL</span> auf.`
      : (firstPadRight ? 'Alle linken Zeilen sind durch. Jetzt kommen die rechten Zeilen dazu, die <b>nie</b> einen Partner hatten: ' : '')
        + `<b>${s.right.label(row)}</b> bleibt erhalten, die Spalten aus <b>${otherName}</b> sind <span class="null">NULL</span>.`);
  }

  onFinish() {
    const s = this.scenario;
    const keepsLeft = this.joinType === 'LEFT' || this.joinType === 'FULL';
    const keepsRight = this.joinType === 'RIGHT' || this.joinType === 'FULL';
    this.leftView.clearMarks('active');
    this.rightView.clearMarks('compare', 'hit', 'active');
    if (!keepsLeft) s.left.rows.forEach((_, i) => !this.matchedLeft.has(i) && this.leftView.row(i).classList.add('dropped'));
    if (!keepsRight) s.right.rows.forEach((_, i) => !this.matchedRight.has(i) && this.rightView.row(i).classList.add('dropped'));
    this.#setCompare('', '', null);
    const count = (...types) => this.steps.filter((st) => types.includes(st.type)).length;
    const resultCount = count('emit', 'pad-left', 'pad-right');
    const padCount = count('pad-left', 'pad-right');
    const compareCount = count('compare');
    const anyDropped = (!keepsLeft && this.matchedLeft.size < s.left.rows.length)
      || (!keepsRight && this.matchedRight.size < s.right.rows.length);
    this.#narrate(`Fertig! <b>${compareCount}</b> Vergleiche (${s.left.rows.length} × ${s.right.rows.length}) → <b>${resultCount}</b> Ergebniszeilen`
      + (padCount ? `, davon <b>${padCount}</b> mit NULL aufgefüllt (gelb).` : '.')
      + (anyDropped ? ' Durchgestrichene Zeilen hatten keinen Partner und fallen weg.' : ''));
    const lesson = typeof s.lesson === 'string' ? s.lesson : s.lesson[this.joinType];
    const summary = this.$('summary');
    summary.innerHTML = `<h4>Was lernen wir daraus?</h4><p>${lesson}</p>`;
    summary.hidden = false;
  }

  onStateChange() {
    if (!this.$('play')) return;
    this.$('play').textContent = this.playing ? '⏸ Pause' : '▶ Abspielen';
    this.$('play').disabled = this.finished;
    this.$('step').disabled = this.finished || this.playing || this.busy;
    this.$('next-row').disabled = this.finished || this.playing || this.busy;
  }

  #setCompare(leftValue, rightValue, match, note = '') {
    const box = this.$('compare');
    const fmt = (v) => (v === '' ? '?' : TableView.format(v));
    box.querySelector('.cmp-left').innerHTML = fmt(leftValue);
    box.querySelector('.cmp-right').innerHTML = fmt(rightValue);
    box.querySelector('.cmp-verdict').textContent = note || (match === null ? '' : match ? '✔ passt' : '✘ passt nicht');
    box.classList.toggle('match', match === true);
    box.classList.toggle('nomatch', match === false);
    box.classList.toggle('pad', note !== '');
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
    const typeButtons = this.joinTypes.length < 2 ? '' : `
        <div class="chips join-types" role="group" aria-label="Join-Art"><span class="chips-label">Join-Art</span>
          ${this.joinTypes.map((t) => `<button class="chip${t === this.joinType ? ' active' : ''}" data-type="${t}">${t} JOIN</button>`).join('')}
        </div>`;
    this.root.innerHTML = `
      <div class="anim-toolbar">
        <div class="chips">${scenarioButtons}</div>${typeButtons}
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
    this.root.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => this.setJoinType(b.dataset.type)));
    this.$('play').addEventListener('click', () => this.toggle());
    this.$('step').addEventListener('click', () => this.stepOnce());
    this.$('next-row').addEventListener('click', () => this.nextRow());
    this.$('reset').addEventListener('click', () => this.reset());
    this.$('speed').addEventListener('input', (e) => { this.speed = Number(e.target.value); });
  }
}
