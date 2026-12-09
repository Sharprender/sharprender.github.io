import { expeditions, expeditionLabel } from '../data/expeditions.js';
import { setDestination } from './ticket.js';

export function initExpeditions() {
  const grid = document.getElementById('expeditions-grid');
  const tpl = document.getElementById('expedition-card-tpl');
  const filterBtns = document.querySelectorAll('.filter-btn');

  function render(filter) {
    const items = filter === 'alle' ? expeditions : expeditions.filter((e) => e.cat === filter);
    grid.replaceChildren(
      ...items.map((item) => {
        const card = tpl.content.firstElementChild.cloneNode(true);
        // textContent statt innerHTML: kein HTML-/Quote-Injection-Risiko
        for (const field of ['duration', 'price', 'title', 'desc']) {
          card.querySelector(`[data-field="${field}"]`).textContent = item[field];
        }
        card.querySelector('[data-select-destination]').dataset.id = item.id;
        return card;
      })
    );
  }

  document.querySelector('[aria-label="Reiseziele filtern"]').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    render(btn.dataset.filter);
  });

  // Event-Delegation statt inline onclick="…"
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-select-destination]');
    if (!btn) return;
    setDestination(expeditionLabel(expeditions.find((x) => x.id === btn.dataset.id)));
  });

  render('alle');
}
