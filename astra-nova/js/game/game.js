import { drawBackground, drawShip, drawAsteroid, drawPowerup, drawParticles } from './render.js';
import { createState, step } from './engine.js';
import { loadBest, saveBest } from './storage.js';

const STEP_MS = 1000 / 60;   // feste Logik-Rate, unabhängig von der Bildwiederholrate
const GAME_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '];

/** Dünne Hülle: Schleife, Eingabe, Rendering. Die Regeln liegen in engine.js. */
export class AsteroidGame {
  constructor(canvas, { onHud, onEnd }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onHud = onHud;
    this.onEnd = onEnd;
    this.best = loadBest();
    this.running = false;
    this.keys = new Set();
    this.state = createState();

    this.onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (GAME_KEYS.includes(k)) e.preventDefault();
    };
    this.onKeyUp = (e) => this.keys.delete(e.key.toLowerCase());
    this.onBlur = () => this.keys.clear();
    this.onPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      this.state.ship.x = ((e.clientX - rect.left) / rect.width) * this.state.w;
      this.state.ship.y = ((e.clientY - rect.top) / rect.height) * this.state.h;
    };
    this.onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(this.raf);
      else if (this.running) this.#schedule();
    };
  }

  #hud() {
    return { lives: this.state.lives, score: Math.floor(this.state.score), best: this.best };
  }

  showIdle() {
    const { w, h } = this.state;
    drawBackground(this.ctx, w, h, 0);
    drawShip(this.ctx, 110, h / 2);
    this.onHud({ lives: 3, score: 0, best: this.best });
  }

  start() {
    this.state = createState();
    this.acc = 0;
    this.running = true;
    this.#attach();
    this.onHud(this.#hud());
    this.#schedule();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.#detach();
    saveBest(this.best);
  }

  #schedule() {
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.#loop(t));
  }

  #loop(now) {
    if (!this.running) return;
    this.acc += Math.min(now - this.last, 100); // große Lücken nicht aufholen
    this.last = now;
    while (this.acc >= STEP_MS && !this.state.over) {
      step(this.state, this.keys);
      this.acc -= STEP_MS;
    }
    this.best = Math.max(this.best, Math.floor(this.state.score));
    this.onHud(this.#hud());
    if (this.state.over) return this.#end();
    this.#render();
    this.raf = requestAnimationFrame((t) => this.#loop(t));
  }

  #render() {
    const s = this.state;
    const { ctx } = this;
    drawBackground(ctx, s.w, s.h, s.frame);
    s.powerups.forEach((p) => drawPowerup(ctx, p));
    s.asteroids.forEach((a) => drawAsteroid(ctx, a));
    drawParticles(ctx, s.particles);
    const blinkOff = s.invuln > 0 && Math.floor(s.invuln / 5) % 2 === 0;
    if (!blinkOff) drawShip(ctx, s.ship.x, s.ship.y);
  }

  #end() {
    this.stop();
    this.onEnd({ score: Math.floor(this.state.score), best: this.best });
  }

  #attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.canvas.addEventListener('pointermove', this.onPointer);
  }
  #detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.canvas.removeEventListener('pointermove', this.onPointer);
    this.keys.clear();
  }
}
