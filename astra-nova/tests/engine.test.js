import { describe, it, expect } from 'vitest';
import { createState, step, spawnRate, MAX_LIVES } from '../js/game/engine.js';

const none = new Set();
const rng = () => 0.5;

describe('engine', () => {
  it('bewegt das Schiff per Tasten und begrenzt es am Rand', () => {
    const s = createState();
    const y0 = s.ship.y;
    step(s, new Set(['w']), rng);
    expect(s.ship.y).toBe(y0 - s.ship.speed);
    s.ship.x = 0;
    step(s, new Set(['a']), rng);
    expect(s.ship.x).toBe(28);
  });

  it('zieht bei Kollision ein Leben ab und gewährt Unverwundbarkeit', () => {
    const s = createState();
    s.invuln = 0;
    s.asteroids.push({ x: s.ship.x, y: s.ship.y, r: 20, vx: 0, vy: 0, rot: 0, vRot: 0 });
    step(s, none, rng);
    expect(s.lives).toBe(2);
    expect(s.invuln).toBeGreaterThan(0);
    expect(s.asteroids).toHaveLength(0);
  });

  it('ignoriert Treffer während der Unverwundbarkeit', () => {
    const s = createState(); // invuln = 60
    s.asteroids.push({ x: s.ship.x, y: s.ship.y, r: 20, vx: 0, vy: 0, rot: 0, vRot: 0 });
    step(s, none, rng);
    expect(s.lives).toBe(3);
  });

  it('beendet das Spiel bei 0 Leben', () => {
    const s = createState();
    s.invuln = 0; s.lives = 1;
    s.asteroids.push({ x: s.ship.x, y: s.ship.y, r: 20, vx: 0, vy: 0, rot: 0, vRot: 0 });
    step(s, none, rng);
    expect(s.over).toBe(true);
  });

  it('Power-up gibt +1 Leben, aber höchstens MAX_LIVES', () => {
    const s = createState();
    s.powerups.push({ x: s.ship.x, y: s.ship.y, r: 14, vx: 0 });
    step(s, none, rng);
    expect(s.lives).toBe(4);
    s.lives = MAX_LIVES;
    s.powerups.push({ x: s.ship.x, y: s.ship.y, r: 14, vx: 0 });
    step(s, none, rng);
    expect(s.lives).toBe(MAX_LIVES);
  });

  it('Spawn-Rate steigt mit der Punktzahl, aber nicht unter 18 Frames', () => {
    expect(spawnRate(0)).toBe(42);
    expect(spawnRate(500)).toBeLessThan(spawnRate(0));
    expect(spawnRate(1e6)).toBe(18);
  });

  it('erzeugt innerhalb von 100 Frames Asteroiden', () => {
    const s = createState();
    s.invuln = 1e9; // Kollisionen ausschließen
    for (let i = 0; i < 100; i++) step(s, none, rng);
    expect(s.asteroids.length).toBeGreaterThan(0);
  });
});
