/* ASTRA NOVA – Teil 2: Astronautin, Bosse, Power-ups, Grußkarte, Musik */
(() => {
'use strict';
const TAU = Math.PI * 2;
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const ring = (c, x, y, r, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };

/* Power-ups: Lichthof, drehender Zahnkranz, Glanz */
window.drawPowerupFx = (c, p, y) => {
  c.save();
  ring(c, p.x, y, p.r + 4 + Math.sin(p.bob * 2) * 2, p.ring + '55', 3);
  c.setLineDash([3, 5]); c.lineDashOffset = -p.bob * 12;
  ring(c, p.x, y, p.r + 8, p.ring, 1.4);
  c.setLineDash([]);
  c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, y, p.r - 3.5, 3.5, 4.9); c.stroke();
  dot(c, p.x + Math.cos(p.bob) * (p.r + 8), y + Math.sin(p.bob) * (p.r + 8), 2, '#FFF8EB');
  c.restore();
};

/* Bosse */
const boss = drawBoss;
drawBoss = (c, w) => {
  boss(c, w);
  const b = GameState.boss; if (!b) return;
  const f = GameState.frame;
  c.save(); c.translate(b.x, b.y);
  if (b.kind === 'kraken') {
    for (let t = -3; t <= 3; t++) {
      const s = Math.sin(f * .12 + t) * 10;
      [.5, .7, .9].forEach(u => {
        const q = (a, m, e) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * m + u * u * e;
        dot(c, q(-18, -48, -72), q(t * 11, t * 14 + s, t * 16 - s), 2.2, '#F2A6C8');
      });
    }
    for (let i = 0; i < 18; i++) dot(c, 4 + (i * 17) % 36, (i * 29) % 56 - 28, 1.5 + i % 3, '#2d0c2266');
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = '#F2C879'; c.beginPath();
      c.moveTo(i * 13 - 5, -39 + i * i * 2); c.lineTo(i * 13 + 3, -55 + i * i * 4); c.lineTo(i * 13 + 6, -39 + i * i * 2); c.fill();
    }
    ring(c, -16, 0, 19 + Math.sin(f * .1), '#FFD16688', 2);
    dot(c, -23, -3, 2, '#fff');
  } else {
    c.strokeStyle = '#17323Aaa'; c.lineWidth = 1.2; c.beginPath();
    [-4, 16, 36].forEach(x => { c.moveTo(x, -36); c.lineTo(x, 36); }); c.stroke();
    for (let x = -20; x <= 40; x += 8) { dot(c, x, -29, 1.4, '#DFD2BC'); dot(c, x, 29, 1.4, '#DFD2BC'); }
    [-24, 24].forEach(y => {
      c.fillStyle = '#9C7444'; c.fillRect(-36, y - 3, 24, 6); dot(c, -10, y, 8, '#2b3a40'); ring(c, -10, y, 8, '#C86432', 2);
    });
    [-26, 0, 26].forEach(y => dot(c, 58, y, 5 + (f + y) % 8 / 3, '#FF7A45cc'));
    for (let x = 2; x <= 18; x += 8) dot(c, x, 0, 2.5, (f + x * 3) % 90 < 70 ? '#9FE8FA' : '#31505a');
  }
  c.restore();
};

/* Grußkarten-Rakete: Blechfugen, Nieten, Glanz */
const card = renderGreetingCard;
renderGreetingCard = () => {
  card();
  const cv = document.getElementById('postcard-canvas'); if (!cv) return;
  const c = cv.getContext('2d');
  c.save(); c.translate(395, 455); c.rotate(.55);
  c.beginPath(); c.moveTo(-42, 114);
  c.bezierCurveTo(-50, 20, -40, -80, 0, -145); c.bezierCurveTo(40, -80, 50, 20, 42, 114);
  c.clip();
  const g = c.createLinearGradient(-45, 0, 45, 0);
  g.addColorStop(0, '#0004'); g.addColorStop(.35, '#fff5'); g.addColorStop(.6, '#fff0'); g.addColorStop(1, '#0006');
  c.fillStyle = g; c.fillRect(-55, -150, 110, 270);
  c.strokeStyle = '#17323A88'; c.lineWidth = 1.5;
  [-55, 55, 94].forEach(y => { c.beginPath(); c.moveTo(-48, y); c.quadraticCurveTo(0, y + 10, 48, y); c.stroke(); });
  for (let y = -50; y <= 105; y += 14) [-31, 31].forEach(x => dot(c, x, y, 2, '#17323Aaa'));
  for (let i = 0; i < 12; i++) dot(c, Math.cos(i * TAU / 12) * 27, -18 + Math.sin(i * TAU / 12) * 27, 2.2, '#9C7444');
  dot(c, -7, -26, 6, '#fff8');
  c.restore();
};

/* Musik: Echo, Flächenklang, Schlagwerk (wird vom Patcher eingehängt) */
let noise;
window.astraMusicFx = (ac, src, out) => {
  const d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter();
  d.delayTime.value = .525; fb.gain.value = .3; lp.frequency.value = 1600;
  src.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(out);
};
window.astraMusicStep = (ac, out, chord, beat, mood, now) => {
  const play = (src, vol, attack, dur, via) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + attack);
    g.gain.exponentialRampToValueAtTime(.0001, now + dur);
    if (via) { src.connect(via); via.connect(g); } else src.connect(g);
    g.connect(out); src.start(now); src.stop(now + dur + .05);
  };
  const osc = (type, freq, cent = 0) => {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = cent; return o;
  };
  if (beat === 0) chord.arp.slice(0, 3).forEach((f, i) => play(osc('triangle', f / (mood === 'subspace' ? 2 : 1), (i - 1) * 9), .055, .5, 1.5));
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate / 4, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (beat % 2 || mood !== 'normal') {
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter();
    s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 6500;
    play(s, .07, .003, .08, hp);
  }
  if (mood !== 'normal' && beat % 2 === 0) {
    const k = osc('sine', 130); k.frequency.exponentialRampToValueAtTime(42, now + .15);
    play(k, .4, .003, .22);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const a = document.querySelector('.astronaut-bg-unit'); if (!a) return;
  /* Rückentornister hinter der Figur */
  a.insertAdjacentHTML('afterbegin', '<g stroke="#17323A" stroke-width="2"><rect x="16" y="-42" width="24" height="64" rx="11" fill="#9C7444"/><rect x="34" y="-34" width="12" height="48" rx="6" fill="#C86432"/><path d="M30 20C42 52 8 66 4 38" fill="none" stroke="#DFD2BC" stroke-width="4" stroke-dasharray="5 2"/></g>');
  let s = '<g fill="none" stroke="#C86432" stroke-width="3"><path d="M-55-69L-43-57M36 7L47 1M-70 128L-51 139M-14 105L10 113"/></g>';
  for (let x = -23; x <= 19; x += 7) s += `<circle cx="${x}" cy="-40.5" r="1.6" fill="#F6F0E4" stroke="#17323A" stroke-width=".7"/>`;
  s += '<g transform="translate(11 -14)"><rect width="13" height="17" rx="2" fill="#17323A"/><circle cx="4" cy="4" r="2" fill="#6FE3EA" class="vacuum-tube-glow"/><circle cx="9" cy="4" r="2" fill="#FFD166"/><path d="M3 10h7M3 13h7" stroke="#EDE4D3"/></g>';
  s += '<path d="M-21-82q4-4 9-1M-20-80l-4-2" fill="none" stroke="#17323A" stroke-width="1.3"/><path d="M33-96A40 40 0 0 1 36-60" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>';
  a.insertAdjacentHTML('beforeend', s);
});
})();
