/**
 * Responsive chapter navigation. There is one list of links at every width:
 *  - narrow: the list is a native popover, opened by the burger button
 *    (light dismiss, Escape and focus handling come from the browser)
 *  - wide: the list is shown inline in the top bar
 * Instead of a fixed breakpoint the script measures whether the inline row fits.
 * Without script the top bar keeps the burger button, which works natively.
 */
class SiteMenu {
  /** @param {HTMLElement} header the top bar containing brand and navigation */
  constructor(header) {
    this.header = header;
    this.row = header.querySelector('.topbar-in');
    this.list = header.querySelector('.chapter-menu');
    this.width = 0;
  }

  /** Chooses the layout now and again whenever the space or the text size changes. */
  start() {
    this.update();
    const observer = new ResizeObserver(() => {
      const width = this.header.clientWidth;
      // while collapsed only a wider header can make the links fit again
      if (this.header.classList.contains('is-wide') || width > this.width) this.update();
    });
    observer.observe(this.header);
    observer.observe(this.list);
    document.fonts?.ready.then(() => this.update());
  }

  /** Shows the links inline if they fit, otherwise as popover behind the burger button. */
  update() {
    const wasOpen = this.list.matches('[popover]:popover-open');
    this.header.classList.add('is-measuring', 'is-wide');
    this.list.removeAttribute('popover');
    const fits = this.row.scrollWidth <= this.row.clientWidth;
    this.header.classList.toggle('is-wide', fits);
    if (!fits) {
      this.list.setAttribute('popover', 'auto');
      if (wasOpen) this.list.showPopover();
    }
    this.width = this.header.clientWidth;
    requestAnimationFrame(() => this.header.classList.remove('is-measuring'));
  }
}

// Browsers without the Popover API keep the plain list of links (see styles.css).
if ('popover' in HTMLElement.prototype) new SiteMenu(document.querySelector('.topbar')).start();
