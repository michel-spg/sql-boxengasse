/**
 * Animates copies ("ghosts") of table rows flying into a target row.
 * Used to visualise how source rows end up in the result.
 */
class RowFlight {
  /**
   * @param {(HTMLTableRowElement|null)[]} sources rows to copy; with two sources each ghost
   *        lands on one half of the target (left/right), with one it covers the whole row.
   *        A null entry keeps its half empty (OUTER JOIN: the side filled with NULL)
   * @param {HTMLTableRowElement} target row in the result table
   * @param {number} duration milliseconds
   */
  static async fly(sources, target, duration) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    if (reduceMotion) return; // the new row simply appears
    const to = target.getBoundingClientRect();
    const part = to.width / sources.length;
    const flights = sources.map((source, i) => {
      if (!source) return Promise.resolve();
      const from = source.getBoundingClientRect();
      const ghost = document.createElement('div');
      ghost.className = `ghost ${i === 0 ? 'ghost-left' : 'ghost-right'}`;
      ghost.textContent = [...source.cells].map((c) => c.textContent).join('  ·  ');
      Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
      document.body.appendChild(ghost);
      const dx = to.left + i * part - from.left;
      const dy = to.top - from.top;
      const animation = ghost.animate(
        [{ transform: 'translate(0,0) scale(1)', opacity: 1 },
         { transform: `translate(${dx}px, ${dy}px) scale(${part / from.width}, 1)`, opacity: 0.2 }],
        { duration, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' },
      );
      return animation.finished.then(() => ghost.remove());
    });
    await Promise.all(flights);
  }
}
