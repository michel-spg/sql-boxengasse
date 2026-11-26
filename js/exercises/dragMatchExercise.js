/**
 * Drag & drop: rows of one table (cards) are dropped onto the matching row
 * of the other table (zones). This is exactly what the ON condition does.
 * Works with mouse drag and with "click card, then click zone" (touch/keyboard).
 *
 * config.items: [{id, label, sub, key}]  key = foreign key value of the card
 * config.zones: [{key, label, sub}]      key = primary key value of the zone
 */
class DragMatchExercise extends Exercise {
  renderBody(body) {
    const { items, zones } = this.config;
    this.selected = null;
    body.innerHTML = `
      <div class="dd-pool" data-zone="pool">
        ${Exercise.shuffle(items).map((it) => `
          <div class="card" draggable="true" tabindex="0" role="button" aria-pressed="false" data-id="${it.id}">
            <b>${it.label}</b><small>${it.sub}</small>
          </div>`).join('')}
      </div>
      <div class="dd-zones">
        ${zones.map((z) => `
          <div class="zone" data-zone="${z.key}">
            <button type="button" class="zone-head"><b>${z.label}</b><small>${z.sub}</small></button>
            <div class="zone-drop"></div>
          </div>`).join('')}
      </div>`;
    this.#wire(body);
  }

  evaluate() {
    const placement = this.#placement();
    const unplaced = this.config.items.filter((it) => !placement.has(it.id));
    const wrong = this.config.items.filter((it) => placement.has(it.id) && placement.get(it.id) !== String(it.key));
    this.body.querySelectorAll('.card').forEach((card) => {
      const item = this.config.items.find((it) => String(it.id) === card.dataset.id);
      const zone = placement.get(item.id);
      card.classList.toggle('right', zone === String(item.key));
      card.classList.toggle('wrong', zone !== undefined && zone !== String(item.key));
    });
    if (wrong.length) return { ok: false, message: `${wrong.length} Karte(n) liegen falsch (rot markiert). Vergleiche den Schlüsselwert genau!` };
    if (unplaced.length) return { ok: false, message: `Bisher alles richtig – es fehlen noch ${unplaced.length} Karte(n).` };
    return { ok: true, message: this.config.successMessage ?? 'Perfekt, alle Zeilen haben ihren Partner gefunden!' };
  }

  applySolution() {
    this.config.items.forEach((it) => {
      const card = this.body.querySelector(`.card[data-id="${it.id}"]`);
      this.body.querySelector(`.zone[data-zone="${it.key}"] .zone-drop`).appendChild(card);
    });
    this.evaluate();
  }

  /** @returns {Map<*, string>} item id -> zone key of all placed cards */
  #placement() {
    const map = new Map();
    this.body.querySelectorAll('.zone').forEach((zone) => {
      zone.querySelectorAll('.card').forEach((card) => {
        const item = this.config.items.find((it) => String(it.id) === card.dataset.id);
        map.set(item.id, zone.dataset.zone);
      });
    });
    return map;
  }

  #wire(body) {
    const moveTo = (card, zoneEl) => {
      const target = zoneEl.dataset.zone === 'pool' ? zoneEl : zoneEl.querySelector('.zone-drop');
      target.appendChild(card);
      card.classList.remove('right', 'wrong', 'selected');
      card.setAttribute('aria-pressed', 'false');
      this.selected = null;
    };

    body.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.id);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      // click/keyboard alternative to dragging
      const select = (e) => {
        e.stopPropagation();
        body.querySelectorAll('.card.selected').forEach((c) => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
        this.selected = this.selected === card ? null : card;
        if (this.selected) { card.classList.add('selected'); card.setAttribute('aria-pressed', 'true'); }
      };
      card.addEventListener('click', select);
      card.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), select(e)));
    });

    body.querySelectorAll('[data-zone]').forEach((zoneEl) => {
      zoneEl.addEventListener('dragover', (e) => { e.preventDefault(); zoneEl.classList.add('over'); });
      zoneEl.addEventListener('dragleave', () => zoneEl.classList.remove('over'));
      zoneEl.addEventListener('drop', (e) => {
        e.preventDefault();
        zoneEl.classList.remove('over');
        const card = body.querySelector(`.card[data-id="${e.dataTransfer.getData('text/plain')}"]`);
        if (card) moveTo(card, zoneEl);
      });
      zoneEl.addEventListener('click', () => this.selected && moveTo(this.selected, zoneEl));
    });
  }
}
