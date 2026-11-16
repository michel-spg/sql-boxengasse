/**
 * Interactive playground: students pick two tables and the columns of the
 * ON condition and immediately see the generated SQL and the joined rows.
 * Warns if the chosen columns are not connected by a foreign key.
 */
class JoinLab {
  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object[]>} tables table name -> rows
   */
  constructor(root, tables) {
    this.root = root;
    this.tables = tables;
    this.#renderShell();
    this.#select('left-table').value = 'Fahrer';
    this.#select('right-table').value = 'Land';
    this.#fillColumns('left');
    this.#fillColumns('right');
    this.#select('left-col').value = 'F_La_ID';
    this.#select('right-col').value = 'La_ID';
    this.update();
  }

  /** Recomputes SQL, result and hint from the current selection. */
  update() {
    const lt = this.#select('left-table').value;
    const rt = this.#select('right-table').value;
    const lc = this.#select('left-col').value;
    const rc = this.#select('right-col').value;
    const la = JoinLab.alias(lt);
    const ra = lt === rt ? `${JoinLab.alias(rt)}2` : JoinLab.alias(rt);

    this.root.querySelector('[data-role="sql"]').innerHTML =
      `SELECT *\nFROM ${lt} ${la}\n<mark>INNER JOIN</mark> ${rt} ${ra} <mark>ON ${la}.${lc} = ${ra}.${rc}</mark>;`;

    const pairs = JoinEngine.innerJoin(this.tables[lt], this.tables[rt], lc, rc);
    const leftCols = Object.keys(this.tables[lt][0]);
    const rightCols = Object.keys(this.tables[rt][0]);
    const header = [...leftCols.map((c) => `${la}.${c}`), ...rightCols.map((c) => `${ra}.${c}`)];
    const keyIdx = [leftCols.indexOf(lc), leftCols.length + rightCols.indexOf(rc)];

    const rowsHtml = pairs.map(({ left, right }) => {
      const cells = [...leftCols.map((c) => left[c]), ...rightCols.map((c) => right[c])];
      return `<tr>${cells.map((v, i) => `<td class="${keyIdx.includes(i) ? 'key' : ''}">${TableView.format(v)}</td>`).join('')}</tr>`;
    }).join('');

    this.root.querySelector('[data-role="result"]').innerHTML = `
      <div class="tbl-title">Ergebnis: ${pairs.length} Zeile${pairs.length === 1 ? '' : 'n'}
        <span class="muted">(${this.tables[lt].length} × ${this.tables[rt].length} Vergleiche)</span></div>
      <div class="tbl-scroll tall"><table class="data">
        <thead><tr>${header.map((h, i) => `<th class="${keyIdx.includes(i) ? 'key' : ''}">${h}</th>`).join('')}</tr></thead>
        <tbody>${rowsHtml || `<tr><td colspan="${header.length}" class="empty">– keine einzige Zeile passt –</td></tr>`}</tbody>
      </table></div>`;

    this.#showHint(lt, lc, rt, rc, pairs.length);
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
          ? `SQL liefert trotzdem ${count} Zeilen – aber die Zahlen passen nur <i>zufällig</i> zusammen. Das Ergebnis ist Unsinn!`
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
    this.root.innerHTML = `
      <div class="lab-form">
        <div class="lab-line"><span class="kw">FROM</span>
          <select data-role="left-table">${options}</select></div>
        <div class="lab-line"><span class="kw">INNER JOIN</span>
          <select data-role="right-table">${options}</select></div>
        <div class="lab-line"><span class="kw">ON</span>
          <select data-role="left-col"></select> <span class="kw">=</span> <select data-role="right-col"></select></div>
      </div>
      <pre class="sql" data-role="sql"></pre>
      <p class="hint" data-role="hint"></p>
      <div class="tbl result" data-role="result"></div>`;

    ['left', 'right'].forEach((side) => {
      this.#select(`${side}-table`).addEventListener('change', () => { this.#fillColumns(side); this.update(); });
      this.#select(`${side}-col`).addEventListener('change', () => this.update());
    });
  }
}
