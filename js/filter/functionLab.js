/**
 * Shows calculated columns and (nested) functions. For nested calls every
 * intermediate result gets its own column, so students see that the inner
 * function is executed first.
 *
 * Example entry of `examples`:
 *  { name, table, baseColumns, sql, lesson,
 *    steps: [{header, compute: (row, previousValue) => value}] }
 */
class FunctionLab {
  /**
   * @param {HTMLElement} root element the component renders into
   * @param {object[]} examples see class comment
   */
  constructor(root, examples) {
    this.root = root;
    this.examples = examples;
    root.innerHTML = `
      <div class="chips">${examples.map((e, i) => `<button class="chip" data-i="${i}">${e.name}</button>`).join('')}</div>
      <pre class="sql" data-role="sql"></pre>
      <div class="tbl" data-role="table"></div>
      <p class="summary" data-role="lesson"></p>`;
    root.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => this.show(Number(b.dataset.i))));
    this.show(0);
  }

  /** Displays the example with the given index. */
  show(index) {
    const ex = this.examples[index];
    this.root.querySelectorAll('[data-i]').forEach((b) => b.classList.toggle('active', Number(b.dataset.i) === index));
    this.root.querySelector('[data-role="sql"]').innerHTML = ex.sql;
    this.root.querySelector('[data-role="lesson"]').innerHTML = ex.lesson;

    const headers = ex.steps.map((s, i) => (ex.steps.length > 1 ? `${'①②③④'[i]} ${s.header}` : s.header));
    const rows = F1Data[ex.table].map((row) => {
      const out = Object.fromEntries(ex.baseColumns.map((c) => [c, row[c]]));
      let previous;
      ex.steps.forEach((s, i) => { previous = s.compute(row, previous); out[headers[i]] = previous; });
      return out;
    });
    new TableView(this.root.querySelector('[data-role="table"]'), {
      title: ex.table, columns: [...ex.baseColumns, ...headers], calcColumns: headers,
    }).render(rows);
  }

  /** NULL-aware helper: returns null if any argument is null, otherwise fn(...args). */
  static nullSafe(fn) {
    return (...args) => (args.some((a) => a == null) ? null : fn(...args));
  }
}
