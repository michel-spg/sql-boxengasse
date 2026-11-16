/**
 * A WHERE condition as a small expression tree with SQL's three-valued logic:
 * evaluate() returns true, false or null (= UNKNOWN, e.g. any comparison with NULL).
 * Text comparisons are case-insensitive like the collation Latin1_General_CI_AS.
 *
 * Create instances with the static factories, e.g.
 *   SqlCondition.and(SqlCondition.compare('T_Motor', '=', 'Mercedes'),
 *                    SqlCondition.compare('T_Gruendung', '>', 2000))
 */
class SqlCondition {
  static OPERATORS = ['=', '<>', '<', '>', '<=', '>='];

  /** @private use the static factories */
  constructor(kind, props) {
    this.kind = kind;
    Object.assign(this, props);
  }

  static compare(column, op, value) { return new SqlCondition('compare', { column, op, value }); }
  static like(column, pattern, negated = false) { return new SqlCondition('like', { column, pattern, negated }); }
  static between(column, low, high, negated = false) { return new SqlCondition('between', { column, low, high, negated }); }
  static in(column, values, negated = false) { return new SqlCondition('in', { column, values, negated }); }
  static isNull(column, negated = false) { return new SqlCondition('isNull', { column, negated }); }
  static and(...parts) { return new SqlCondition('and', { parts }); }
  static or(...parts) { return new SqlCondition('or', { parts }); }

  /**
   * Evaluates the condition for one row.
   * @returns {boolean|null} null means UNKNOWN – the row is filtered out like FALSE
   */
  evaluate(row) {
    const v = row[this.column];
    switch (this.kind) {
      case 'compare': return SqlCondition.#compare(v, this.op, this.value);
      case 'like': return SqlCondition.#negate(v == null ? null : SqlCondition.#likeRegex(this.pattern).test(String(v)), this.negated);
      case 'between': {
        const result = SqlCondition.#and([SqlCondition.#compare(v, '>=', this.low), SqlCondition.#compare(v, '<=', this.high)]);
        return SqlCondition.#negate(result, this.negated);
      }
      case 'in': {
        const result = SqlCondition.#or(this.values.map((x) => SqlCondition.#compare(v, '=', x)));
        return SqlCondition.#negate(result, this.negated);
      }
      case 'isNull': return (v == null) !== this.negated;
      case 'and': return SqlCondition.#and(this.parts.map((p) => p.evaluate(row)));
      case 'or': return SqlCondition.#or(this.parts.map((p) => p.evaluate(row)));
      default: throw new Error(`unknown condition ${this.kind}`);
    }
  }

  /** Returns the condition as SQL text (parentheses around OR inside AND). */
  toSql() {
    const not = this.negated ? 'NOT ' : '';
    const lit = SqlCondition.literal;
    switch (this.kind) {
      case 'compare': return `${this.column} ${this.op} ${lit(this.value)}`;
      case 'like': return `${this.column} ${not}LIKE ${lit(this.pattern)}`;
      case 'between': return `${this.column} ${not}BETWEEN ${lit(this.low)} AND ${lit(this.high)}`;
      case 'in': return `${this.column} ${not}IN (${this.values.map(lit).join(', ')})`;
      case 'isNull': return `${this.column} IS ${this.negated ? 'NOT ' : ''}NULL`;
      default: {
        const glue = ` ${this.kind.toUpperCase()} `;
        return this.parts.map((p) => (this.kind === 'and' && p.kind === 'or' ? `(${p.toSql()})` : p.toSql())).join(glue);
      }
    }
  }

  /** True for AND/OR nodes. */
  get isGroup() {
    return this.kind === 'and' || this.kind === 'or';
  }

  /** A simple condition with the row's actual value inserted instead of the column name. */
  substitute(row) {
    return this.toSql().replace(this.column, SqlCondition.literal(row[this.column]));
  }

  /**
   * HTML explanation of how the condition is evaluated for the row:
   * one line per simple condition; nested AND/OR groups are shown as an
   * indented block (the implicit parentheses) with their own result.
   */
  explain(row) {
    if (!this.isGroup) {
      return `<div class="ex-line"><code>${SqlCondition.#esc(this.toSql())}</code> → `
        + `<code>${SqlCondition.#esc(this.substitute(row))}</code> → ${SqlCondition.truthBadge(this.evaluate(row))}</div>`;
    }
    const parts = this.parts.map((p) => (p.isGroup ? `<div class="ex-group">${p.explain(row)}</div>` : p.explain(row))).join('');
    return `${parts}<div class="ex-line total">`
      + `${this.parts.map((p) => SqlCondition.truthBadge(p.evaluate(row))).join(` <b>${this.kind.toUpperCase()}</b> `)}`
      + ` → ${SqlCondition.truthBadge(this.evaluate(row))}</div>`;
  }

  /** Columns used anywhere in the condition. */
  columns() {
    return this.parts ? [...new Set(this.parts.flatMap((p) => p.columns()))] : [this.column];
  }

  /** Formats a JS value as SQL literal. */
  static literal(value) {
    if (value == null) return 'NULL';
    return typeof value === 'number' ? String(value) : `'${value}'`;
  }

  /** Coloured TRUE / FALSE / UNKNOWN badge. */
  static truthBadge(result) {
    if (result === null) return '<span class="truth unknown">UNKNOWN</span>';
    return result ? '<span class="truth true">TRUE</span>' : '<span class="truth false">FALSE</span>';
  }

  static #compare(a, op, b) {
    if (a == null || b == null) return null; // every comparison with NULL is UNKNOWN
    const diff = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), 'de', { sensitivity: 'accent' });
    return { '=': diff === 0, '<>': diff !== 0, '<': diff < 0, '>': diff > 0, '<=': diff <= 0, '>=': diff >= 0 }[op];
  }

  static #and(results) {
    if (results.includes(false)) return false;
    return results.includes(null) ? null : true;
  }

  static #or(results) {
    if (results.includes(true)) return true;
    return results.includes(null) ? null : false;
  }

  static #negate(result, negated) {
    return negated && result !== null ? !result : result;
  }

  /** Translates a LIKE pattern (% = any characters, _ = exactly one) into a regular expression. */
  static #likeRegex(pattern) {
    const body = [...pattern].map((ch) => {
      if (ch === '%') return '.*';
      if (ch === '_') return '.';
      return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    return new RegExp(`^${body}$`, 'is');
  }

  static #esc(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
