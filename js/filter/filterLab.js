/**
 * Interactive WHERE builder: students choose a table, up to two conditions
 * (combined with AND/OR) and an ORDER BY. The whole table is shown with the
 * truth value per row, rows that are filtered out are dimmed.
 */
class FilterLab {
  static OPERATORS = ['=', '<>', '<', '>', '<=', '>=', 'LIKE', 'NOT LIKE', 'BETWEEN', 'NOT BETWEEN', 'IN', 'NOT IN', 'IS NULL', 'IS NOT NULL'];

  /**
   * @param {HTMLElement} root element the component renders into
   * @param {Record<string, object[]>} tables table name -> rows
   */
  constructor(root, tables) {
    this.root = root;
    this.tables = tables;
    this.#renderShell();
    this.#loadTable('Fahrer');
    this.#el('c1-col').value = 'F_Nummer';
    this.#el('c1-op').value = '>';
    this.#el('c1-v1').value = '20';
    this.update();
  }

  /** Rebuilds condition, SQL and table from the current form state. */
  update() {
    const table = this.#el('table').value;
    const rows = this.tables[table];
    this.#syncValueInputs();

    let condition;
    let error = '';
    try {
      condition = this.#buildCondition('c1', rows);
      const connector = this.#el('connector').value;
      if (connector) condition = SqlCondition[connector.toLowerCase()](condition, this.#buildCondition('c2', rows));
    } catch (e) {
      error = e.message;
    }

    const orderCol = this.#el('order-col').value;
    const desc = this.#el('order-dir').value === 'DESC';
    const where = condition ? `\n<mark>WHERE ${FilterLab.#esc(condition.toSql())}</mark>` : '';
    const order = orderCol ? `\nORDER BY ${orderCol}${desc ? ' DESC' : ''}` : '';
    this.#el('sql').innerHTML = `SELECT *\nFROM ${table}${where}${order};`;

    const hint = this.#el('hint');
    hint.hidden = !error;
    hint.innerHTML = error ? `⚠ ${error}` : '';
    if (error) return;

    const evaluated = rows.map((row) => ({ row, result: condition.evaluate(row) }));
    const hits = evaluated.filter((e) => e.result === true);
    if (orderCol) hits.sort((a, b) => FilterLab.#compareForSort(a.row[orderCol], b.row[orderCol]) * (desc ? -1 : 1));
    const misses = evaluated.filter((e) => e.result !== true);
    const shown = this.#el('only-hits').checked ? hits : [...hits, ...misses];
    this.#renderTable(Object.keys(rows[0]), shown, hits.length, rows.length, condition.columns());
  }

  /**
   * Creates the condition for one form line (prefix "c1" or "c2").
   * @throws {Error} with a student friendly message if a value is missing or invalid
   */
  #buildCondition(prefix, rows) {
    const column = this.#el(`${prefix}-col`).value;
    const op = this.#el(`${prefix}-op`).value;
    const numeric = rows.some((r) => typeof r[column] === 'number');
    const parse = (raw) => FilterLab.#parseValue(raw, numeric, column);
    const v1 = this.#el(`${prefix}-v1`).value;
    const v2 = this.#el(`${prefix}-v2`).value;
    const negated = op.startsWith('NOT ') || op === 'IS NOT NULL';

    if (op === 'IS NULL' || op === 'IS NOT NULL') return SqlCondition.isNull(column, negated);
    if (op.endsWith('LIKE')) return SqlCondition.like(column, FilterLab.#unquote(FilterLab.#required(v1)), negated);
    if (op.endsWith('BETWEEN')) return SqlCondition.between(column, parse(v1), parse(v2), negated);
    if (op.endsWith('IN')) return SqlCondition.in(column, FilterLab.#required(v1).split(',').map(parse), negated);
    return SqlCondition.compare(column, op, parse(v1));
  }

  static #parseValue(raw, numeric, column) {
    const text = FilterLab.#required(raw).trim();
    if (!numeric) return FilterLab.#unquote(text);
    if (/^-?\d+,\d+$/.test(text)) throw new Error(`<code>${text}</code>: In SQL schreibt man Dezimalzahlen mit <b>Punkt</b>, nicht mit Komma.`);
    if (/^'.*'$/.test(text)) throw new Error(`<code>${column}</code> ist eine Zahl – Zahlen schreibt man <b>ohne</b> Anführungszeichen.`);
    const n = Number(text);
    if (Number.isNaN(n)) throw new Error(`<code>${text}</code> ist keine Zahl, <code>${column}</code> enthält aber Zahlen.`);
    return n;
  }

  static #required(raw) {
    if (!raw || !raw.trim()) throw new Error('Es fehlt noch ein Wert für die Bedingung.');
    return raw;
  }

  static #unquote(text) {
    return text.trim().replace(/^'(.*)'$/s, '$1');
  }

  static #compareForSort(a, b) {
    if (a == null) return -1; // SQL Server sorts NULL first in ascending order
    if (b == null) return 1;
    return typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'de');
  }

  #renderTable(columns, entries, hitCount, total, keyColumns) {
    const head = ['WHERE', ...columns].map((c) => `<th scope="col" class="${keyColumns.includes(c) ? 'key' : ''}">${c}</th>`).join('');
    const body = entries.map(({ row, result }) => `
      <tr class="${result === true ? '' : 'dropped'}">
        <td>${SqlCondition.truthBadge(result)}</td>
        ${columns.map((c) => `<td class="${keyColumns.includes(c) ? 'key' : ''}">${TableView.format(row[c])}</td>`).join('')}
      </tr>`).join('');
    this.#el('result').innerHTML = `
      <div class="tbl-title">Ergebnis: ${hitCount} von ${total} Zeilen</div>
      <div class="tbl-scroll tall"><table class="data"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  /** Shows only the value inputs the chosen operator needs. */
  #syncValueInputs() {
    ['c1', 'c2'].forEach((p) => {
      const op = this.#el(`${p}-op`).value;
      const noValue = op.startsWith('IS');
      this.#el(`${p}-v1`).hidden = noValue;
      this.#el(`${p}-and`).hidden = !op.endsWith('BETWEEN');
      this.#el(`${p}-v2`).hidden = !op.endsWith('BETWEEN');
      this.#el(`${p}-v1`).placeholder = op.endsWith('IN') ? 'Wert1, Wert2, …' : op.endsWith('LIKE') ? 'z. B. S%' : 'Wert';
    });
    this.root.querySelector('.c2-line').hidden = !this.#el('connector').value;
  }

  #loadTable(name) {
    this.#el('table').value = name;
    const columns = Object.keys(this.tables[name][0]).map((c) => `<option>${c}</option>`).join('');
    ['c1-col', 'c2-col'].forEach((id) => { this.#el(id).innerHTML = columns; });
    this.#el('order-col').innerHTML = `<option value="">– keine –</option>${columns}`;
    ['c1-v1', 'c1-v2', 'c2-v1', 'c2-v2'].forEach((id) => { this.#el(id).value = ''; });
  }

  #el(role) {
    return this.root.querySelector(`[data-role="${role}"]`);
  }

  static #esc(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  #renderShell() {
    const tables = Object.keys(this.tables).map((t) => `<option>${t}</option>`).join('');
    const ops = FilterLab.OPERATORS.map((o) => `<option>${o}</option>`).join('');
    const line = (p, nr) => `
      <select data-role="${p}-col" aria-label="Bedingung ${nr}: Spalte"></select>
      <select data-role="${p}-op" aria-label="Bedingung ${nr}: Operator">${ops}</select>
      <input data-role="${p}-v1" class="txt" autocomplete="off" spellcheck="false" aria-label="Bedingung ${nr}: Wert">
      <span class="kw" data-role="${p}-and">AND</span>
      <input data-role="${p}-v2" class="txt" autocomplete="off" spellcheck="false" placeholder="Wert" aria-label="Bedingung ${nr}: zweiter Wert">`;
    this.root.innerHTML = `
      <div class="lab-form">
        <div class="lab-line"><span class="kw">FROM</span><select data-role="table" aria-label="Tabelle">${tables}</select></div>
        <div class="lab-line"><span class="kw">WHERE</span>${line('c1', 1)}</div>
        <div class="lab-line"><span class="kw"></span>
          <select data-role="connector" aria-label="Verknüpfung mit zweiter Bedingung"><option value="">+ zweite Bedingung …</option><option>AND</option><option>OR</option></select></div>
        <div class="lab-line c2-line"><span class="kw"></span>${line('c2', 2)}</div>
        <div class="lab-line"><span class="kw">ORDER BY</span><select data-role="order-col" aria-label="Sortierspalte"></select>
          <select data-role="order-dir" aria-label="Sortierrichtung"><option>ASC</option><option>DESC</option></select></div>
        <label class="check"><input type="checkbox" data-role="only-hits"> nur Treffer anzeigen</label>
      </div>
      <pre class="sql" data-role="sql"></pre>
      <p class="hint bad" data-role="hint" hidden></p>
      <div class="tbl result" data-role="result"></div>`;

    this.#el('table').addEventListener('change', (e) => { this.#loadTable(e.target.value); this.update(); });
    this.root.querySelectorAll('select:not([data-role="table"]), input').forEach((el) => {
      el.addEventListener(el.tagName === 'INPUT' && el.type !== 'checkbox' ? 'input' : 'change', () => this.update());
    });
  }
}
