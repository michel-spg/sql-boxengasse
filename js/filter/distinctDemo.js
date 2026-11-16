/**
 * Visualises DISTINCT: equal rows get the same colour, switching DISTINCT on
 * folds all duplicates into one row.
 */
class DistinctDemo {
  /**
   * @param {HTMLElement} root element the component renders into
   * @param {object[]} rows source rows
   * @param {string} column the projected column
   * @param {string} table table name for the SQL text
   */
  constructor(root, rows, column, table) {
    this.root = root;
    this.values = rows.map((r) => r[column]);
    this.column = column;
    this.table = table;
    this.distinct = false;
    // one colour per distinct value
    this.colors = new Map([...new Set(this.values)].map((v, i) => [v, i % 6]));
    root.innerHTML = `
      <div class="controls"><button class="btn primary" data-role="toggle"></button></div>
      <pre class="sql" data-role="sql"></pre>
      <div class="distinct-list" data-role="list"></div>
      <p class="muted" data-role="count"></p>`;
    root.querySelector('[data-role="toggle"]').addEventListener('click', () => { this.distinct = !this.distinct; this.render(); });
    this.render();
  }

  /** Re-renders list, SQL and button for the current mode. */
  render() {
    const seen = new Set();
    this.root.querySelector('[data-role="toggle"]').textContent = this.distinct ? 'DISTINCT ausschalten' : 'DISTINCT einschalten';
    this.root.querySelector('[data-role="sql"]').innerHTML =
      `SELECT ${this.distinct ? '<mark>DISTINCT</mark> ' : ''}${this.column}\nFROM ${this.table};`;
    this.root.querySelector('[data-role="list"]').innerHTML = this.values.map((v) => {
      const duplicate = seen.has(v);
      seen.add(v);
      return `<div class="dv c${this.colors.get(v)} ${this.distinct && duplicate ? 'gone' : ''}">${v}${duplicate ? '<small>Duplikat</small>' : ''}</div>`;
    }).join('');
    const count = this.distinct ? seen.size : this.values.length;
    this.root.querySelector('[data-role="count"]').textContent = `${count} Zeilen im Ergebnis`;
  }
}
