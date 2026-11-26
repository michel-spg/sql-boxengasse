/**
 * Renders plain data rows as an HTML table and gives access to single rows/cells,
 * so other components can highlight them.
 */
class TableView {
  /**
   * @param {HTMLElement} container element the table is rendered into
   * @param {object} options
   * @param {string} options.title caption shown above the table (e.g. table name)
   * @param {string[]} options.columns column names to display
   * @param {string[]} [options.keyColumns] columns that are highlighted (join keys, filtered columns)
   * @param {string[]} [options.calcColumns] calculated columns, highlighted differently
   * @param {string} [options.alias] optional alias shown next to the title
   */
  constructor(container, { title, columns, keyColumns = [], calcColumns = [], alias = '' }) {
    this.container = container;
    this.title = title;
    this.columns = columns;
    this.keyColumns = keyColumns;
    this.calcColumns = calcColumns;
    this.alias = alias;
    this.rowElements = [];
  }

  /** Renders the given rows and replaces any previous content. */
  render(rows) {
    const aliasHtml = this.alias ? ` <span class="alias">${this.alias}</span>` : '';
    this.container.innerHTML = `
      <div class="tbl-title">${this.title}${aliasHtml}</div>
      <div class="tbl-scroll">
        <table class="data">
          <thead><tr>${this.columns.map((c) => `<th scope="col" class="${this.#keyClass(c)}">${c}</th>`).join('')}</tr></thead>
          <tbody></tbody>
        </table>
      </div>`;
    this.tbody = this.container.querySelector('tbody');
    this.rowElements = [];
    rows.forEach((row) => this.appendRow(row));
  }

  /**
   * Appends a single row and returns its element.
   * @param {object} row
   * @param {string} [extraClass] css class added to the new row
   */
  appendRow(row, extraClass = '') {
    const tr = document.createElement('tr');
    if (extraClass) tr.className = extraClass;
    tr.innerHTML = this.columns
      .map((c) => `<td class="${this.#keyClass(c)}" data-col="${c}">${TableView.format(row[c])}</td>`)
      .join('');
    this.tbody.appendChild(tr);
    this.rowElements.push(tr);
    return tr;
  }

  /** Returns the <tr> of the row with the given index. */
  row(index) {
    return this.rowElements[index];
  }

  /** Removes all highlight classes from all rows. */
  clearMarks(...classNames) {
    this.rowElements.forEach((tr) => tr.classList.remove(...classNames));
  }

  /** Formats a cell value; NULL is shown like in SQL Server Management Studio. */
  static format(value) {
    if (value === null || value === undefined) return '<span class="null">NULL</span>';
    return String(value);
  }

  #keyClass(column) {
    if (this.calcColumns.includes(column)) return 'calc';
    return this.keyColumns.includes(column) ? 'key' : '';
  }
}
