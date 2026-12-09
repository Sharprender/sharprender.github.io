// localStorage kann fehlschlagen (Privatmodus, blockierte Cookies) – daher abgesichert.
const KEY = 'astra_nova_best';

export function loadBest() {
  try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; }
}

export function saveBest(value) {
  try { localStorage.setItem(KEY, String(value)); } catch { /* ignorieren */ }
}
