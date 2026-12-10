/* ASTRA NOVA – Erweiterung. Nach dem Haupt-<script> einbinden. */
(() => {
'use strict';
const TAU = Math.PI * 2;

/* Performance: Spieltempo auf 60 fps begrenzen (sonst auf 120/144 Hz zu schnell) */
const loop = gameLoop; let last = 0;
gameLoop = t => {
  if (!GameState.running) return;
  const d = t - last;
  if (d < 15.6) { GameState.rafId = requestAnimationFrame(gameLoop); return; }
  last = t - (d % (1000 / 60));
  loop();
};
/* HUD nur 10x pro Sekunde ins DOM schreiben */
const hud = updateGameHud;
updateGameHud = () => { if (!GameState.running || GameState.frame % 6 === 0) hud(); };

/* Asteroiden: einmal detailliert vorrendern, danach nur noch kopieren */
function sprite(a) {
  const s = Math.ceil(a.r * 2.5), c = document.createElement('canvas');
  const k = window.astraScale || 2;
  c.width = c.height = Math.ceil(s * k);
  const x = c.getContext('2d'); x.scale(k, k); x.translate(s / 2, s / 2);
  const dot = (px, py, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
  x.beginPath();
  a.offsets.forEach((o, i) => {
    const w = i / a.offsets.length * TAU;
    x.lineTo(Math.cos(w) * a.r * o, Math.sin(w) * a.r * o);
  });
  x.closePath();
  const g = x.createRadialGradient(-a.r * .4, -a.r * .5, 1, 0, 0, a.r * 1.2);
  g.addColorStop(0, '#D2B890'); g.addColorStop(.5, '#8A6F52'); g.addColorStop(1, '#33251A');
  x.fillStyle = g; x.fill();
  x.save(); x.clip();
  for (let i = 0; i < a.r * 4; i++)
    dot((Math.random() - .5) * s, (Math.random() - .5) * s, Math.random() * 1.2,
        Math.random() < .5 ? '#2b1d1266' : '#f2dcb855');
  a.craters.forEach(k => {
    const px = Math.cos(k.ang) * k.dist, py = Math.sin(k.ang) * k.dist;
    dot(px + 1, py + 1, k.r + .8, '#E4CBA3aa');
    dot(px, py, k.r, '#4A3626');
    dot(px + k.r * .2, py + k.r * .2, k.r * .65, '#6B533C');
  });
  x.strokeStyle = '#24170d99'; x.lineWidth = .8; x.beginPath();
  x.moveTo(-a.r, a.r * .1); x.lineTo(-a.r * .3, -a.r * .05); x.lineTo(0, a.r * .35); x.lineTo(a.r * .5, a.r * .3);
  x.stroke(); x.restore();
  x.strokeStyle = '#17323A'; x.lineWidth = 1.8; x.stroke();
  return { c, s, k };
}
drawAsteroid = (ctx, a) => {
  if (!a.sprite || a.sprite.k !== (window.astraScale || 2)) a.sprite = sprite(a);
  const p = a.sprite;
  ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rot);
  ctx.drawImage(p.c, -p.s / 2, -p.s / 2, p.s, p.s);
  ctx.restore();
};

/* Schiff: Nieten, Blechstöße, Zusatzfenster, Positionslichter, Funken */
const ship = drawPlayerShip;
drawPlayerShip = ctx => {
  ship(ctx);
  if (GameState.invulnTimer > 0 && Math.floor(GameState.invulnTimer / 4) % 2 === 0 && GameState.shieldTimer <= 0) return;
  const { x, y } = GameState.ship, f = GameState.frame;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#17323A88'; ctx.lineWidth = .7;
  ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(-5, 10); ctx.moveTo(8, -7); ctx.lineTo(8, 7); ctx.stroke();
  ctx.fillStyle = '#17323A';
  for (let i = -10; i <= 6; i += 4) { ctx.fillRect(i, -8, 1, 1); ctx.fillRect(i, 7, 1, 1); }
  ctx.fillStyle = '#6FE3EA';
  [-2, 7].forEach(px => { if (px > 5 || px < -1) { ctx.beginPath(); ctx.arc(px + 4, 0, 1.4, 0, TAU); ctx.fill(); } });
  ctx.fillStyle = f % 60 < 30 ? '#FF5E5B' : '#6FE3EA';
  ctx.fillRect(-21, -19, 3, 3); ctx.fillRect(-21, 16, 3, 3);
  ctx.fillStyle = '#FFD166';
  for (let i = 0; i < 6; i++) {
    const p = (f * 2 + i * 7) % 36;
    ctx.globalAlpha = 1 - p / 36;
    ctx.fillRect(-22 - p, Math.sin(i * 9 + f * .3) * p / 6, 2, 2);
  }
  ctx.restore();
};

/* Sound: eigener Bus mit Kompressor und Raumecho, geschichtete Klänge */
let ac, bus, noise; const played = {};
function audio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  ac = new A();
  const comp = ac.createDynamicsCompressor(), delay = ac.createDelay(), fb = ac.createGain(), lp = ac.createBiquadFilter();
  bus = ac.createGain(); bus.gain.value = .5;
  delay.delayTime.value = .13; fb.gain.value = .28; lp.frequency.value = 2200;
  bus.connect(comp); bus.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(comp);
  comp.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ac;
}
function env(src, dur, vol, at) {
  const g = ac.createGain();
  g.gain.setValueAtTime(.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + .008);
  g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  src.connect(g); g.connect(bus); src.start(at); src.stop(at + dur + .02);
}
function tone(type, from, to, dur, vol, delay = 0) {
  const at = ac.currentTime + delay;
  [-7, 7].forEach(cent => {
    const o = ac.createOscillator(); o.type = type; o.detune.value = cent;
    o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + dur);
    env(o, dur, vol / 2, at);
  });
}
function hiss(from, to, dur, vol) {
  const at = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = noise; f.type = 'lowpass';
  f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
  s.connect(f);
  const g = ac.createGain(); f.connect(g);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  g.connect(bus); s.start(at); s.stop(at + dur);
}
const chime = (notes, step, vol) => notes.forEach((n, i) => {
  tone('sine', n, n, .35, vol, i * step); tone('triangle', n * 2, n * 2, .18, vol / 4, i * step);
});
const SFX = {
  ui: () => tone('triangle', 620, 930, .06, .12),
  laser: () => { tone('square', 1500, 180, .12, .07); hiss(7000, 900, .05, .08); },
  pulse: () => { tone('sine', 180, 32, .7, .7); hiss(5000, 80, .65, .4); },
  hit: () => { tone('sawtooth', 160, 40, .35, .4); hiss(1800, 90, .35, .6); },
  shield_smash: () => { hiss(3200, 200, .22, .35); tone('triangle', 520, 140, .16, .2); },
  shield: () => chime([330, 495, 660, 990], .045, .16),
  shield_warn: () => chime([740, 520], .09, .22),
  powerup: () => chime([523, 659, 784, 1047], .055, .2),
  upgrade: () => chime([392, 523, 659, 784, 1047, 1319], .07, .2),
  slowmo: () => tone('triangle', 900, 110, .8, .25),
  clone: () => { tone('sine', 260, 700, .45, .22); tone('sine', 390, 1050, .45, .14, .06); },
  blackhole: () => { tone('sawtooth', 120, 25, 1.2, .35); hiss(900, 40, 1.2, .5); },
  megabeam: () => { tone('sawtooth', 90, 420, .6, .3); hiss(300, 4000, .6, .25); },
  megabeam_burn: () => { tone('sawtooth', 140, 230, .26, .12); hiss(2400, 1200, .26, .12); }
};
RetroAudio.playSfx = kind => {
  if (!SFX[kind] || !audio() || ac.state !== 'running') return;
  if (ac.currentTime - (played[kind] || -1) < .06) return;
  played[kind] = ac.currentTime; SFX[kind]();
};
RetroAudio.unlockAndPlay = kind => { if (audio() && kind) ac.resume().then(() => RetroAudio.playSfx(kind)); };

/* Fehlerbehebungen und Hintergrund-Details */
window.addEventListener('keydown', e => { if (GameState.running && e.code.startsWith('Arrow')) e.preventDefault(); });
window.addEventListener('blur', () => { GameState.keys = {}; });
window.addEventListener('DOMContentLoaded', () => {
  const css = document.createElement('style');
  css.textContent = `
    #game-canvas{height:auto!important;aspect-ratio:640/390;touch-action:none}
    #game-modal,#builder-modal,#schedule-modal{backdrop-filter:none;overflow-y:auto}
    body:has(#game-modal.flex,#builder-modal.flex) [class*="-bg-"],
    body:has(#game-modal.flex,#builder-modal.flex) .vacuum-tube-glow{animation-play-state:paused}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;scroll-behavior:auto!important}}`;
  document.head.append(css);
  document.body.append(document.getElementById('schedule-modal')); // lag unter der Navigation
  document.fonts.ready.then(renderGreetingCard); // Postkarte mit richtiger Schrift

  const rocket = document.querySelector('.rocket-bg-unit');
  let r = '<g fill="none" stroke="#17323A" stroke-width="1" opacity=".55"><path d="M-30 20Q0 28 30 20M-30 62Q0 70 30 62M-25 -30Q0 -23 25 -30M0 8V38"/></g>';
  r += '<circle cx="0" cy="-12" r="19" fill="none" stroke="#9C7444" stroke-width="2.5" stroke-dasharray="2 5"/>';
  r += '<path d="M-58 105L-28 70M58 105L28 70" stroke="#F2C879" stroke-width="2" opacity=".7"/>';
  [48, 76].forEach(y => r += `<circle cx="13" cy="${y}" r="6" fill="#17323A" stroke="#C86432" stroke-width="2"/><circle cx="11" cy="${y - 2}" r="2" fill="#9FE8FA"/>`);
  rocket?.insertAdjacentHTML('beforeend', r);

  const moon = document.querySelector('g[transform="translate(1485, 740)"]');
  let m = '';
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4, d = 44 * Math.sqrt(i / 40), px = Math.cos(a) * d, py = Math.sin(a) * d;
    m += `<circle cx="${px}" cy="${py}" r="${1 + i % 3}" fill="#9A886D" opacity=".55"/><circle cx="${px - .7}" cy="${py - .7}" r="${.5 + i % 3 * .5}" fill="#F6F0E4" opacity=".5"/>`;
  }
  m += '<path d="M0-48A48 48 0 0 1 0 48A68 68 0 0 0 0-48" fill="#0F2228" opacity=".4"/>';
  moon?.insertAdjacentHTML('beforeend', m);
});
})();
