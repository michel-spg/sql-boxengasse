/**
 * Minimal, side-effect free implementation of INNER and OUTER JOINs as a nested loop,
 * exactly the way it is explained in class.
 */
class JoinEngine {
  /** Supported join types. */
  static TYPES = Object.freeze(['INNER', 'LEFT', 'RIGHT', 'FULL']);

  /** NULL never matches anything, not even another NULL. */
  static matches(left, right, leftColumn, rightColumn) {
    return left[leftColumn] != null && left[leftColumn] === right[rightColumn];
  }

  /**
   * Joins two row arrays on equal column values.
   * @param {object[]} leftRows
   * @param {object[]} rightRows
   * @param {string} leftColumn
   * @param {string} rightColumn
   * @param {'INNER'|'LEFT'|'RIGHT'|'FULL'} [type]
   * @returns {{left: object|null, right: object|null}[]} one entry per result row;
   *          the side without partner is null (filled with NULL by an OUTER JOIN)
   */
  static join(leftRows, rightRows, leftColumn, rightColumn, type = 'INNER') {
    const result = [];
    const matchedRight = new Set();
    for (const left of leftRows) {
      let found = false;
      rightRows.forEach((right, rightIndex) => {
        if (JoinEngine.matches(left, right, leftColumn, rightColumn)) {
          result.push({ left, right });
          matchedRight.add(rightIndex);
          found = true;
        }
      });
      if (!found && (type === 'LEFT' || type === 'FULL')) result.push({ left, right: null });
    }
    if (type === 'RIGHT' || type === 'FULL') {
      rightRows.forEach((right, rightIndex) => {
        if (!matchedRight.has(rightIndex)) result.push({ left: null, right });
      });
    }
    return result;
  }

  /** INNER JOIN, kept for chapter 2. */
  static innerJoin(leftRows, rightRows, leftColumn, rightColumn) {
    return JoinEngine.join(leftRows, rightRows, leftColumn, rightColumn, 'INNER');
  }

  /**
   * Builds the list of single steps a nested-loop join performs.
   * Used by the animation to replay the join step by step.
   *  - pick:      next row of the left table
   *  - compare:   left row is compared with one right row
   *  - emit:      matching pair becomes a result row
   *  - pad-left:  left row without partner is kept, right columns are NULL (LEFT/FULL)
   *  - pad-right: right row without partner is kept, left columns are NULL (RIGHT/FULL, at the end)
   * @returns {{type: string, leftIndex?: number, rightIndex?: number, match?: boolean}[]}
   */
  static buildSteps(leftRows, rightRows, leftColumn, rightColumn, type = 'INNER') {
    const steps = [];
    const matchedRight = new Set();
    leftRows.forEach((left, leftIndex) => {
      steps.push({ type: 'pick', leftIndex });
      let found = false;
      rightRows.forEach((right, rightIndex) => {
        const match = JoinEngine.matches(left, right, leftColumn, rightColumn);
        steps.push({ type: 'compare', leftIndex, rightIndex, match });
        if (match) {
          steps.push({ type: 'emit', leftIndex, rightIndex });
          matchedRight.add(rightIndex);
          found = true;
        }
      });
      if (!found && (type === 'LEFT' || type === 'FULL')) steps.push({ type: 'pad-left', leftIndex });
    });
    if (type === 'RIGHT' || type === 'FULL') {
      rightRows.forEach((_, rightIndex) => {
        if (!matchedRight.has(rightIndex)) steps.push({ type: 'pad-right', rightIndex });
      });
    }
    return steps;
  }

  /**
   * Checks whether two columns are connected by a foreign key (in either direction).
   * @param {string} a qualified column, e.g. "Fahrer.F_La_ID"
   * @param {string} b qualified column, e.g. "Land.La_ID"
   */
  static isForeignKeyPair(a, b) {
    return F1ForeignKeys.some(([from, to]) => (from === a && to === b) || (from === b && to === a));
  }
}
