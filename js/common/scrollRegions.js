/**
 * Makes code blocks and table wrappers keyboard scrollable, but only while their
 * content really overflows (otherwise they would be useless extra tab stops).
 * Also covers elements that components render later.
 */
class ScrollRegions {
  static SELECTOR = 'pre.sql, .tbl-scroll';

  constructor(root = document.body) {
    this.root = root;
    this.queued = false;
  }

  start() {
    const schedule = () => this.#schedule();
    new MutationObserver(schedule).observe(this.root, { childList: true, subtree: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    schedule();
  }

  /** Adds or removes the focus and region attributes depending on the overflow. */
  update() {
    this.root.querySelectorAll(ScrollRegions.SELECTOR).forEach((el) => {
      const overflows = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      if (overflows) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', ScrollRegions.#label(el));
      } else if (el.hasAttribute('tabindex')) {
        ['tabindex', 'role', 'aria-label'].forEach((a) => el.removeAttribute(a));
      }
    });
  }

  #schedule() {
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(() => { this.queued = false; this.update(); });
  }

  /** Unique, readable name: kind of content, table title or position on the page. */
  static #label(el) {
    const title = el.parentElement.querySelector(':scope > .tbl-title')?.firstChild?.textContent.trim();
    const kind = el.matches('pre') ? 'SQL-Code' : `Tabelle ${title ?? ''}`.trim();
    const nr = [...document.querySelectorAll(ScrollRegions.SELECTOR)].indexOf(el) + 1;
    return `${kind} (scrollbar, Bereich ${nr})`;
  }
}

new ScrollRegions().start();
