import { AsteroidGame } from '../game/game.js';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function initGameModal() {
  const modal = document.getElementById('game-modal');
  const overlay = document.getElementById('game-overlay');
  const startBtn = document.getElementById('game-start-btn');
  const badge = document.getElementById('overlay-badge');
  const title = document.getElementById('overlay-title');
  const desc = document.getElementById('overlay-desc');
  const hudLives = document.getElementById('hud-lives');
  const hudScore = document.getElementById('hud-score');
  const hudBest = document.getElementById('hud-best');

  let game = null;       // Spiel wird erst beim ersten Öffnen erzeugt (Lazy-Init)
  let opener = null;     // Element, das den Fokus vor dem Öffnen hatte

  const ensureGame = () => (game ??= new AsteroidGame(document.getElementById('game-canvas'), {
    onHud: ({ lives, score, best }) => {
      hudLives.textContent = lives > 0 ? '❤️'.repeat(lives) : '💀';
      hudLives.setAttribute('aria-label', `${lives} Leben`);
      hudScore.textContent = score;
      hudBest.textContent = best;
    },
    onEnd: ({ score, best }) => {
      badge.textContent = 'Mission beendet';
      title.textContent = 'ALLE LEBEN VERBRAUCHT!';
      desc.textContent = `Dein Raumschiff wurde im Asteroidenfeld getroffen. Erreichte Punktzahl: ${score} Punkte (Rekord: ${best}).`;
      startBtn.textContent = '🔄 Erneut versuchen';
      overlay.hidden = false;
      startBtn.focus();
    },
  }));

  function open() {
    opener = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    ensureGame().showIdle();
    startBtn.focus();
  }

  function close() {
    game?.stop();
    modal.hidden = true;
    overlay.hidden = false;
    document.body.style.overflow = '';
    opener?.focus();
  }

  startBtn.addEventListener('click', () => {
    overlay.hidden = true;
    modal.querySelector('[data-close-game]').focus(); // Fokus bleibt im Dialog
    ensureGame().start();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-game]')) open();
    else if (e.target.closest('[data-close-game]')) close();
    else if (e.target === modal) close(); // Klick auf den Hintergrund
  });

  // Esc schließt, Tab bleibt im Dialog (einfache Focus-Trap)
  // Auf document statt auf dem Modal: Beim laufenden Spiel liegt der Fokus sonst auf <body>.
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
