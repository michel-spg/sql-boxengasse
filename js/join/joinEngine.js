/**
 * Minimal, side-effect free implementation of an INNER JOIN as a nested loop,
 * exactly the way it is explained in class.
 */
class JoinEngine {
  /**
   * Joins two row arrays on equal column values.
   * @param {object[]} leftRows
   * @param {object[]} rightRows
   * @param {string} leftColumn
   * @param {string} rightColumn
   * @returns {{left: object, right: object}[]} one entry per matching pair
   */
  static innerJoin(leftRows, rightRows, leftColumn, rightColumn) {
    const result = [];
    for (const left of leftRows) {
      for (const right of rightRows) {
        // NULL never matches anything, not even another NULL
        if (left[leftColumn] != null && left[leftColumn] === right[rightColumn]) {
          result.push({ left, right });
        }
      }
    }
    return result;
  }

  /**
   * Builds the list of single comparison steps a nested-loop join performs.
   * Used by the animation to replay the join step by step.
   * @returns {{type: 'pick'|'compare'|'emit', leftIndex: number, rightIndex?: number, match?: boolean}[]}
   */
  static buildSteps(leftRows, rightRows, leftColumn, rightColumn) {
    const steps = [];
    leftRows.forEach((left, leftIndex) => {
      steps.push({ type: 'pick', leftIndex });
      rightRows.forEach((right, rightIndex) => {
        const match = left[leftColumn] != null && left[leftColumn] === right[rightColumn];
        steps.push({ type: 'compare', leftIndex, rightIndex, match });
        if (match) steps.push({ type: 'emit', leftIndex, rightIndex });
      });
    });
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
