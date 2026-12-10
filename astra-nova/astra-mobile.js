/* ASTRA NOVA – Mobile Layout und Vollbild-Spiel. Nach astra-enhance2.js einbinden. */
window.addEventListener('DOMContentLoaded', () => {
'use strict';
const css = document.createElement('style');
css.textContent = `
/* Seite */
main .grid>*{min-width:0}
main input,main select{max-width:100%;min-width:0;font-size:16px}
main h1{font-size:clamp(1.5rem,8vw,3rem)!important}
main h2{font-size:clamp(1.15rem,5.8vw,1.875rem)!important}
main h1,main h2,main h3{overflow-wrap:anywhere;hyphens:auto}
section[id]{scroll-margin-top:96px}
#mobile-menu{max-height:calc(100vh - 85px);max-height:calc(100dvh - 85px);overflow-y:auto;overscroll-behavior:contain}
#retro-toast{left:auto;max-width:calc(100vw - 2.5rem);bottom:calc(1.25rem + env(safe-area-inset-bottom))}
@media(max-width:639px){
  header>div:first-child{padding-left:.75rem;padding-right:.75rem;gap:.5rem}
  header a[href="#top"]{flex:1 1 auto;min-width:0;gap:.5rem}
  header a[href="#top"]>div:first-child{width:2.25rem;height:2.25rem;flex:none}
  header a[href="#top"] span:first-child{font-size:1.05rem;white-space:nowrap}
  header a[href="#top"] span+span{display:none}
  header .audio-toggle-btn .audio-toggle-label{display:none}
  main{padding-left:.75rem!important;padding-right:.75rem!important}
  main .pulp-card{padding:1.1rem!important}
}
/* Dialoge: oben beginnen, damit nichts abgeschnitten wird */
#schedule-modal,#builder-modal{align-items:flex-start;overflow-y:auto}
#schedule-modal>div,#builder-modal>div{margin:auto}
@media(max-width:1023px){#builder-modal .max-h-\\[75vh\\]{max-height:none;overflow:visible}}

/* Spiel: normale Ansicht (Standard) */
html.gm-open,html.gm-open body{overflow:hidden;overscroll-behavior:none}
#game-modal{align-items:flex-start;overflow-y:auto}
#game-modal .gm-panel{margin:auto;min-width:0}
#game-canvas{display:block;margin:0 auto;max-width:min(100%,calc((100vh - 24px) * 640 / 390));max-width:min(100%,calc((100dvh - 24px) * 640 / 390))}
#game-overlay{overflow-y:auto;justify-content:safe center}
#game-overlay>*{flex-shrink:0}
@media(max-width:639px),(max-height:600px){
  .gm-hud{padding:6px 8px!important}
  .gm-hud>div:first-child{display:flex!important;flex-wrap:wrap;justify-content:space-between;height:auto!important;overflow:visible!important}
  #impuls-boost-btn{width:auto!important;min-height:40px}
  .gm-hud>div:last-child{height:auto!important}
  #game-overlay{padding:10px!important}
  #game-overlay h4{font-size:1.15rem}
  #game-overlay p{font-size:.7rem}
}

/* Spiel: Vollbild */
#game-modal.gm-full{padding:0!important;background:#0F2228;overflow:hidden!important;height:100vh;height:100dvh;bottom:auto}
.gm-full .gm-panel{max-width:none!important;width:100%;height:100%;border:0!important;border-radius:0!important;box-shadow:none!important;
  display:flex;flex-direction:column;gap:6px;
  padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))!important}
.gm-full .gm-panel>*{margin:0!important;min-width:0}
.gm-full .gm-legend{display:none!important}
.gm-full .gm-head{flex-wrap:nowrap!important;padding-bottom:4px!important}
.gm-full .gm-head h3{font-size:1rem!important}
.gm-full .gm-stage{flex:1;min-height:0;container-type:size;display:flex;align-items:center;justify-content:center;touch-action:none}
.gm-full #game-canvas{width:min(100cqw,calc(100cqh * 640 / 390))!important;max-width:100%;max-height:100%}
@media(max-width:639px),(max-height:600px){
  .gm-full .gm-head h3,.gm-full .gm-head span{display:none!important}
  .gm-full .gm-head{justify-content:flex-end!important;border:0!important}
}
@media(orientation:landscape) and (max-height:600px){
  #game-modal.gm-full .gm-panel{display:grid;grid-template-columns:minmax(0,1fr) clamp(180px,26vw,240px);grid-template-rows:auto minmax(0,1fr)}
  .gm-full .gm-stage{grid-column:1;grid-row:1/3;height:100%}
  .gm-full .gm-head{grid-column:2;grid-row:1}
  .gm-full .gm-hud{grid-column:2;grid-row:2;overflow-y:auto}
  .gm-full .gm-hud>div:nth-child(2){grid-template-columns:1fr 1fr!important;height:auto!important}
  .gm-full .gm-hud>div:last-child{flex-wrap:wrap}
  .gm-full #impuls-boost-btn{width:100%!important}
}`;
document.head.append(css);

const modal = document.getElementById('game-modal');
const panel = modal.firstElementChild;
panel.classList.add('gm-panel');
['gm-head', 'gm-hud', 'gm-stage', 'gm-legend'].forEach((c, i) => panel.children[i].classList.add(c));

/* Umschalter Normal/Vollbild (iPhone-Safari kennt die API nicht: dort füllt das Overlay den Bildschirm) */
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
const closeBtn = panel.querySelector('.gm-head button');
const fsBtn = closeBtn.cloneNode();
fsBtn.removeAttribute('onclick');
const actions = document.createElement('div');
actions.className = 'flex gap-2 shrink-0';
closeBtn.before(actions);
actions.append(fsBtn, closeBtn);
const setFull = on => {
  modal.classList.toggle('gm-full', on);
  fsBtn.textContent = on ? '🗗 Normal' : '⛶ Vollbild';
  fsBtn.setAttribute('aria-pressed', on);
  const call = on ? modal.requestFullscreen || modal.webkitRequestFullscreen
                  : document.exitFullscreen || document.webkitExitFullscreen;
  if (call && (on ? !fsElement() : fsElement() === modal))
    Promise.resolve(call.call(on ? modal : document)).catch(() => {});
};
fsBtn.addEventListener('click', () => setFull(!modal.classList.contains('gm-full')));
['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => {
  if (!fsElement() && modal.classList.contains('gm-full')) setFull(false);
}));
setFull(false);
const open = window.openGameModal, close = window.closeGameModal;
window.openGameModal = () => { document.documentElement.classList.add('gm-open'); open(); };
window.closeGameModal = () => { setFull(false); close(); document.documentElement.classList.remove('gm-open'); };

/* Touch: relativ ziehen, damit der Finger das Schiff nicht verdeckt */
const stage = panel.querySelector('.gm-stage'), canvas = document.getElementById('game-canvas');
let finger = null;

/* Scharfe Grafik: Pixelzahl an die Anzeigegröße anpassen, Spiel rechnet weiter in 640×390 */
const native = Object.getOwnPropertyDescriptor.bind(null, HTMLCanvasElement.prototype);
const setW = native('width').set, setH = native('height').set;
Object.defineProperty(canvas, 'width', { get: () => 640 });
Object.defineProperty(canvas, 'height', { get: () => 390 });
new ResizeObserver(() => {
  if (!canvas.clientWidth) return;
  const k = Math.max(1, Math.min(3, canvas.clientWidth * (window.devicePixelRatio || 1) / 640));
  if (k === window.astraScale) return;
  window.astraScale = k;
  setW.call(canvas, Math.round(640 * k));
  setH.call(canvas, Math.round(390 * k));
  canvas.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
}).observe(canvas);
const take = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); };
stage.addEventListener('touchstart', e => {
  if (!GameState.running) return;
  take(e);
  const t = e.changedTouches[0];
  finger = { id: t.identifier, x: t.clientX, y: t.clientY };
}, { capture: true, passive: false });
stage.addEventListener('touchmove', e => {
  if (!GameState.running) return;
  take(e);
  const t = [...e.changedTouches].find(c => c.identifier === finger?.id);
  if (!t) return;
  const scale = canvas.width / canvas.getBoundingClientRect().width * 1.15, ship = GameState.ship;
  ship.targetX = Math.max(26, Math.min(canvas.width - 26, ship.targetX + (t.clientX - finger.x) * scale));
  ship.targetY = Math.max(24, Math.min(canvas.height - 24, ship.targetY + (t.clientY - finger.y) * scale));
  finger.x = t.clientX; finger.y = t.clientY;
}, { capture: true, passive: false });
stage.addEventListener('touchend', e => { if (GameState.running) take(e); }, { capture: true, passive: false });

/* Impuls auch mit dem zweiten Finger zünden */
document.getElementById('impuls-boost-btn').addEventListener('touchstart', e => {
  e.preventDefault(); triggerPulseBoost();
}, { passive: false });
});
