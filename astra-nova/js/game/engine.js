// Reine Spiellogik – keine DOM-/Canvas-Abhängigkeit, daher unit-testbar.
export const W = 600;
export const H = 400;
export const MAX_LIVES = 5;

export function createState() {
  return {
    w: W, h: H, frame: 0, score: 0, lives: 3, invuln: 60, over: false,
    ship: { x: 90, y: H / 2, r: 16, speed: 5 },
    asteroids: [], powerups: [], particles: [],
  };
}

export const spawnRate = (score) => Math.max(18, Math.floor(42 / (1 + score / 250)));

function burst(s, x, y, color, rng) {
  for (let i = 0; i < 14; i++) {
    const ang = rng() * Math.PI * 2;
    const spd = rng() * 3 + 1;
    s.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 28, color });
  }
}

/** Ein Logik-Schritt (1/60 s). `keys` ist ein Set kleingeschriebener Tasten. */
export function step(s, keys, rng = Math.random) {
  const { ship } = s;
  s.frame++;
  s.score += 0.15;
  if (s.invuln > 0) s.invuln--;

  if (keys.has('arrowup') || keys.has('w')) ship.y -= ship.speed;
  if (keys.has('arrowdown') || keys.has('s')) ship.y += ship.speed;
  if (keys.has('arrowleft') || keys.has('a')) ship.x -= ship.speed;
  if (keys.has('arrowright') || keys.has('d')) ship.x += ship.speed;
  ship.x = Math.max(28, Math.min(s.w - 28, ship.x));
  ship.y = Math.max(24, Math.min(s.h - 24, ship.y));

  const difficulty = 1 + s.score / 250;
  if (s.frame % spawnRate(s.score) === 0) {
    const r = rng() * 16 + 13;
    s.asteroids.push({
      x: s.w + r, y: rng() * (s.h - r * 2) + r, r,
      vx: (rng() * 2.4 + 2.8) * difficulty, vy: (rng() - 0.5) * 1.4,
      rot: rng() * Math.PI * 2, vRot: (rng() - 0.5) * 0.05,
    });
  }
  if (s.frame % 320 === 0) {
    s.powerups.push({ x: s.w + 20, y: rng() * (s.h - 60) + 30, r: 14, vx: 2.8 });
  }

  for (let i = s.powerups.length - 1; i >= 0; i--) {
    const p = s.powerups[i];
    p.x -= p.vx;
    if (Math.hypot(ship.x - p.x, ship.y - p.y) < ship.r + p.r) {
      if (s.lives < MAX_LIVES) s.lives++;
      s.score += 50;
      burst(s, p.x, p.y, '#EDE4D3', rng);
      s.powerups.splice(i, 1);
    } else if (p.x < -30) {
      s.powerups.splice(i, 1);
    }
  }

  for (let i = s.asteroids.length - 1; i >= 0; i--) {
    const a = s.asteroids[i];
    a.x -= a.vx; a.y += a.vy; a.rot += a.vRot;
    if (s.invuln <= 0 && Math.hypot(ship.x - a.x, ship.y - a.y) < ship.r + a.r * 0.82) {
      s.lives--;
      s.invuln = 65;
      burst(s, ship.x, ship.y, '#C86432', rng);
      s.asteroids.splice(i, 1);
      if (s.lives <= 0) { s.over = true; return; }
    } else if (a.x < -50) {
      s.asteroids.splice(i, 1);
    }
  }

  for (let i = s.particles.length - 1; i >= 0; i--) {
    const pt = s.particles[i];
    pt.x += pt.vx; pt.y += pt.vy;
    if (--pt.life <= 0) s.particles.splice(i, 1);
  }
}
