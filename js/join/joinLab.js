/**
 * Interactive playground: students pick two tables and the columns of the
 * ON condition and immediately see the generated SQL and the joined rows.
 * Warns if the chosen columns are not connected by a foreign key.
 * Optionally the join type can be chosen (OUTER JOIN chapter); rows filled up with
 * NULL are highlighted and an "IS NULL" filter shows only the rows without partner.
 */
class JoinLab {
  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object[]>} tables table name -> rows
   * @param {object} [options]
   * @param {string[]} [options.joinTypes] selectable join types (default: only INNER, no selector)
   * @param {{left: string, right: string, leftCol: string, rightCol: string, type?: string}} [options.defaults]
   */
  constructor(root, tables, { joinTypes = ['INNER'], defaults } = {}) {
    this.root = root;
    this.tables = tables;
    this.joinTypes = joinTypes;
    const d = defaults ?? { left: 'Fahrer', right: 'Land', leftCol: 'F_La_ID', rightCol: 'La_ID' };
    this.#renderShell();
    this.#select('left-table').value = d.left;
    this.#select('right-table').value = d.right;
    this.#fillColumns('left');
    this.#fillColumns('right');
    this.#select('left-col').value = d.leftCol;
    this.#select('right-col').value = d.rightCol;
    if (this.#select('type')) this.#select('type').value = d.type ?? joinTypes[0];
    this.update();
  }

  /** Currently selected join type. */
  get joinType() {
    return this.#select('type')?.value ?? 'INNER';
  }

  /** Recomputes SQL, result and hint from the current selection. */
  update() {
    const lt = this.#select('left-table').value;
    const rt = this.#select('right-table').value;
    const lc = this.#select('left-col').value;
    const rc = this.#select('right-col').value;
    const type = this.joinType;
    const la = JoinLab.alias(lt);
    const ra = lt === rt ? `${JoinLab.alias(rt)}2` : JoinLab.alias(rt);

    // "only rows without partner": test the join column of the side that is filled up with NULL
    const nullBox = this.#select('only-null');
    const nullFilter = nullBox && type !== 'INNER' && nullBox.checked;
    if (nullBox) nullBox.disabled = type === 'INNER';
    const nullSide = type === 'RIGHT' ? 'left' : 'right';
    const whereSql = !nullFilter ? ''
      : type === 'FULL' ? `\n<mark>WHERE ${ra}.${rc} IS NULL OR ${la}.${lc} IS NULL</mark>`
        : `\n<mark>WHERE ${nullSide === 'right' ? `${ra}.${rc}` : `${la}.${lc}`} IS NULL</mark>`;

    this.root.querySelector('[data-role="sql"]').innerHTML =
      `SELECT *\nFROM ${lt} ${la}\n<mark>${type} JOIN</mark> ${rt} ${ra} <mark>ON ${la}.${lc} = ${ra}.${rc}</mark>${whereSql};`;

    const all = JoinEngine.join(this.tables[lt], this.tables[rt], lc, rc, type);
    const pairs = nullFilter ? all.filter((p) => p.left === null || p.right === null) : all;
    const innerCount = type === 'INNER' ? pairs.length : JoinEngine.join(this.tables[lt], this.tables[rt], lc, rc, 'INNER').length;
    const leftCols = Object.keys(this.tables[lt][0]);
    const rightCols = Object.keys(this.tables[rt][0]);
    const header = [...leftCols.map((c) => `${la}.${c}`), ...rightCols.map((c) => `${ra}.${c}`)];
    const keyIdx = [leftCols.indexOf(lc), leftCols.length + rightCols.indexOf(rc)];

    const rowsHtml = pairs.map(({ left, right }) => {
      const cells = [
        ...leftCols.map((c) => ({ v: left?.[c] ?? null, pad: left === null })),
        ...rightCols.map((c) => ({ v: right?.[c] ?? null, pad: right === null })),
      ];
      const padded = left === null || right === null;
      return `<tr${padded ? ' class="padded"' : ''}>${cells.map(({ v, pad }, i) => {
        const cls = [keyIdx.includes(i) ? 'key' : '', pad ? 'pad' : ''].filter(Boolean).join(' ');
        return `<td class="${cls}">${TableView.format(v)}</td>`;
      }).join('')}</tr>`;
    }).join('');

    const padCount = pairs.filter((p) => p.left === null || p.right === null).length;
    const compareInfo = `(${this.tables[lt].length} × ${this.tables[rt].length} Vergleiche)`;
    const outerInfo = type === 'INNER' ? ''
      : nullFilter ? ` · nur die Zeilen ohne Partner`
        : ` · ${innerCount} Treffer + ${padCount} mit NULL aufgefüllt (INNER JOIN: ${innerCount})`;

    this.root.querySelector('[data-role="result"]').innerHTML = `
      <div class="tbl-title">Ergebnis: ${pairs.length} Zeile${pairs.length === 1 ? '' : 'n'}
        <span class="muted">${compareInfo}${outerInfo}</span></div>
      <div class="tbl-scroll tall"><table class="data">
        <thead><tr>${header.map((h, i) => `<th scope="col" class="${keyIdx.includes(i) ? 'key' : ''}">${h}</th>`).join('')}</tr></thead>
        <tbody>${rowsHtml || `<tr><td colspan="${header.length}" class="empty">– keine einzige Zeile passt –</td></tr>`}</tbody>
      </table></div>`;

    this.#showHint(lt, lc, rt, rc, innerCount);
  }

  #showHint(lt, lc, rt, rc, count) {
    const hint = this.root.querySelector('[data-role="hint"]');
    if (JoinEngine.isForeignKeyPair(`${lt}.${lc}`, `${rt}.${rc}`)) {
      hint.className = 'hint good';
      hint.innerHTML = `✔ <b>${lt}.${lc}</b> ist über einen Fremdschlüssel mit <b>${rt}.${rc}</b> verbunden – das ist eine sinnvolle Join-Bedingung.`;
    } else {
      hint.className = 'hint bad';
      hint.innerHTML = `⚠ Zwischen <b>${lt}.${lc}</b> und <b>${rt}.${rc}</b> gibt es <b>keinen</b> Fremdschlüssel. `
        + (count > 0
          ? `SQL liefert trotzdem ${count} passende Zeilen – aber die Zahlen passen nur <i>zufällig</i> zusammen. Das Ergebnis ist Unsinn!`
          : 'Es passt keine einzige Zeile zusammen.');
    }
  }

  #fillColumns(side) {
    const table = this.#select(`${side}-table`).value;
    this.#select(`${side}-col`).innerHTML = Object.keys(this.tables[table][0])
      .map((c) => `<option>${c}</option>`).join('');
  }

  #select(role) {
    return this.root.querySelector(`[data-role="${role}"]`);
  }

  /** Derives a short table alias the way it is used in class (first letter, lower case). */
  static alias(table) {
    const special = { Strecke: 's', Status: 'st', Land: 'l', Boxenstopp: 'b', Rennen: 'r' };
    return special[table] ?? table[0].toLowerCase();
  }

  #renderShell() {
    const options = Object.keys(this.tables).map((t) => `<option>${t}</option>`).join('');
    const typeSelect = this.joinTypes.length < 2
      ? `<span class="kw">${this.joinTypes[0]} JOIN</span>`
      : `<select class="kw-select" data-role="type" aria-label="Join-Art">${this.joinTypes.map((t) => `<option value="${t}">${t} JOIN</option>`).join('')}</select>`;
    const nullToggle = this.joinTypes.length < 2 ? '' : `
        <label class="lab-toggle"><input type="checkbox" data-role="only-null">
          nur Zeilen <b>ohne Partner</b> (<code>WHERE … IS NULL</code>)</label>`;
    this.root.innerHTML = `
      <div class="lab-form">
        <div class="lab-line"><span class="kw">FROM</span>
          <select data-role="left-table" aria-label="linke Tabelle">${options}</select></div>
        <div class="lab-line">${typeSelect}
          <select data-role="right-table" aria-label="rechte Tabelle">${options}</select></div>
        <div class="lab-line"><span class="kw">ON</span>
          <select data-role="left-col" aria-label="Spalte links"></select> <span class="kw">=</span> <select data-role="right-col" aria-label="Spalte rechts"></select></div>${nullToggle}
      </div>
      <pre class="sql" data-role="sql"></pre>
      <p class="hint" data-role="hint"></p>
      <div class="tbl result" data-role="result"></div>`;

    ['left', 'right'].forEach((side) => {
      this.#select(`${side}-table`).addEventListener('change', () => { this.#fillColumns(side); this.update(); });
      this.#select(`${side}-col`).addEventListener('change', () => this.update());
    });
    this.#select('type')?.addEventListener('change', () => this.update());
    this.#select('only-null')?.addEventListener('change', () => this.update());
  }
}
