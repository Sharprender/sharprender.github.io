const STAR_COUNT = 160;

export function initStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stars = [];
  let raf = 0;
  let resizeTimer = 0;

  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.7 + 0.4,
      a: Math.random() * 0.8 + 0.2,
      d: (Math.random() - 0.5) * 0.015,
    }));
  }

  function draw(animate) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const s of stars) {
      if (animate) {
        s.a += s.d;
        if (s.a > 1 || s.a < 0.2) s.d *= -1;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(237, 228, 211, ${s.a})`;
      ctx.fill();
    }
  }

  function loop() {
    draw(true);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (reduceMotion.matches || document.hidden) draw(false);
    else loop();
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { build(); start(); }, 150);
  });
  document.addEventListener('visibilitychange', start); // Tab im Hintergrund: keine Animation
  reduceMotion.addEventListener('change', start);

  build();
  start();
}
