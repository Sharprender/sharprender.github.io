// Reine Zeichenfunktionen – kein Spielzustand, leicht austauschbar/testbar.
// Canvas kennt keine CSS-Variablen, daher hier die Palette (spiegelt css/base.css).
export const COLORS = {
  ivory: '#EDE4D3', copper: '#C86432', bronze: '#9C7444',
  navy: '#17323A', navyDeep: '#0F2228', gold: '#E6B450',
};

export function drawBackground(ctx, w, h, frame) {
  ctx.fillStyle = COLORS.navyDeep;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(156, 116, 68, 0.18)';
  ctx.lineWidth = 1;
  for (let gx = (frame * -2) % 40; gx < w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
}

export function drawShip(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath(); // Schubflamme
  ctx.moveTo(-18, -6);
  ctx.lineTo(-32 - Math.random() * 10, 0);
  ctx.lineTo(-18, 6);
  ctx.closePath();
  ctx.fillStyle = COLORS.copper;
  ctx.fill();

  ctx.beginPath(); // Heckflossen
  ctx.moveTo(-16, -8); ctx.lineTo(-24, -18); ctx.lineTo(-6, -8);
  ctx.moveTo(-16, 8);  ctx.lineTo(-24, 18);  ctx.lineTo(-6, 8);
  ctx.fill();

  ctx.fillStyle = COLORS.ivory; // Rumpf
  ctx.strokeStyle = COLORS.navy;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.quadraticCurveTo(4, -13, -18, -10);
  ctx.lineTo(-18, 10);
  ctx.quadraticCurveTo(4, 13, 24, 0);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath(); // Bullauge
  ctx.arc(2, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.navy;
  ctx.fill();
  ctx.strokeStyle = COLORS.copper;
  ctx.stroke();

  ctx.restore();
}

export function drawAsteroid(ctx, a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.rot);
  ctx.fillStyle = COLORS.bronze;
  ctx.strokeStyle = COLORS.ivory;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let s = 0; s < 8; s++) {
    const ang = (s / 8) * Math.PI * 2;
    const rad = a.r * (s % 2 === 0 ? 1 : 0.8);
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawPowerup(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.beginPath();
  ctx.arc(0, 0, p.r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold; // „goldenes“ Atom-Herz – passt jetzt zur Beschreibung
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = COLORS.copper;
  ctx.stroke();
  ctx.fillStyle = COLORS.copper;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♥', 0, 1);
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 3, 3);
  }
}
