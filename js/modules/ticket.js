import { expeditions, expeditionLabel } from '../data/expeditions.js';

const FALLBACK_NAME = 'Valentina Nova';
let select, destOut, nameOut;

export function initTicket() {
  select = document.getElementById('passenger-dest');
  destOut = document.getElementById('ticket-dest-out');
  nameOut = document.getElementById('ticket-name-out');

  // Dropdown aus denselben Daten wie die Karten – keine doppelte Pflege mehr
  select.replaceChildren(...expeditions.map((e) => new Option(expeditionLabel(e), expeditionLabel(e))));
  destOut.textContent = select.value;

  select.addEventListener('change', () => { destOut.textContent = select.value; });

  document.getElementById('ticket-form').addEventListener('submit', (e) => {
    e.preventDefault();
    nameOut.textContent = document.getElementById('passenger-name').value.trim() || FALLBACK_NAME;
    destOut.textContent = select.value;
  });
}

export function setDestination(value) {
  select.value = value;
  destOut.textContent = value;
  document.getElementById('bordkarte').scrollIntoView({ behavior: 'smooth' });
  document.getElementById('passenger-name').focus({ preventScroll: true });
}
