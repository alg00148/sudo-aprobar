/* dz-pr.js — capa de diseño, fase 3: Prácticas.
   Las opciones que se rellenan y los pasos con puntos del reproductor ya vienen de dz-teo.css/js, que sirven a las dos partes.
   Aquí, la ruta: un raíl de puntos une los nodos de cada práctica y se pinta de brasa hasta la última lección hecha.
   Solo dibuja; no toca app.js. */
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg', $$ = (s, r = document) => [...r.querySelectorAll(s)];
function riel(path) {
  const bs = $$(':scope > .node > .nbtn', path); let s = path.querySelector(':scope > svg.dz-riel');
  if (bs.length < 2) { if (s) s.remove(); return; }
  if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'dz-riel'); s.setAttribute('aria-hidden', 'true'); path.prepend(s); path.classList.add('dz-conriel'); }
  const r0 = path.getBoundingClientRect(); if (!r0.width) return;
  const pts = bs.map(b => { const r = b.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2, b.classList.contains('done') || b.classList.contains('skipped')]; });
  let d = '', h = '';
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, ok] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2, seg = `M${x0.toFixed(1)} ${y0.toFixed(1)}C${x0.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    d += seg; if (ok) h += seg;
  }
  s.setAttribute('width', r0.width); s.setAttribute('height', r0.height); s.setAttribute('viewBox', `0 0 ${r0.width.toFixed(1)} ${r0.height.toFixed(1)}`);
  s.innerHTML = `<path class="dz-rb" d="${d}"/>` + (h ? `<path class="dz-rh" d="${h}"/>` : '');
}
const todos = () => $$('.path').forEach(riel);
let pend = 0; const pide = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; todos(); setTimeout(todos, 450); }); };
function arranca() {
  const v = document.getElementById('v-ruta'); if (v) new MutationObserver(m => { if (m.some(x => x.target.closest && !x.target.closest('svg.dz-riel'))) pide(); }).observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  addEventListener('resize', pide, { passive: true }); if (document.fonts) document.fonts.ready.then(pide); pide();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();
