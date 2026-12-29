/* nx-foco.js — rediseño, fase B: test, simulacro, cortas y lecciones en modo foco. Solo da forma; no toca datos ni lógica.
   · reproductor (test rápido y lecciones de las dos partes): horizonte que amanece al avanzar y tipo de sesión en data-nx;
   · simulacro: puntos de progreso en la cabecera, reflejo del mapa de preguntas;
   · resultado del simulacro: la nota sobre una franja berenjena cuyo horizonte sube con la nota. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)');
const calma = () => mq.matches || R.dataset.motion === 'reduce';
const DZ = () => window.DZ || {};
const raf = f => { let p = 0; return () => { if (!p) p = requestAnimationFrame(() => { p = 0; f(); }); }; };

/* ---------- reproductor ---------- */
const pl = $('#player'), bar = $('#pBar');
let hz = null;
function sesion() {
  if (!pl || pl.hidden) return;
  const P = window.SA_PL && window.SA_PL();
  pl.dataset.nx = !P ? '' : P.mode === 'lesson' || P.leccion ? 'leccion' : P.mode === 'teo' ? 'test' : P.mode || '';
  if (!hz && DZ().horizonte) { const c = document.createElement('div'); c.className = 'nx-pl-hz'; c.setAttribute('aria-hidden', 'true'); pl.prepend(c); hz = DZ().horizonte(c, { nivel: .04, alto: .1, centro: .5, ancho: .6, grosor: .7, vivo: false }); }
  const u = Math.min(1, (parseFloat(bar && bar.style.width) || 0) / 100);
  if (hz) hz.pon({ nivel: .05 + u * .17, centro: .3 + u * .4 });
}
const pideSesion = raf(sesion);
if (pl) new MutationObserver(pideSesion).observe(pl, { attributes: true, attributeFilter: ['hidden'] });
if (bar) new MutationObserver(pideSesion).observe(bar, { attributes: true, attributeFilter: ['style'] });
// al corregir, la explicación se trae a la vista para que el pie flotante no la tape
const pie = $('#pFoot');
if (pie) new MutationObserver(() => { if (!/\b(ok|ko)\b/.test(pie.className)) return; const e = $$('#pInner .exp').filter(x => x.textContent.trim()).pop(); if (e) setTimeout(() => e.scrollIntoView({ block: 'nearest', behavior: calma() ? 'auto' : 'smooth' }), 60); }).observe(pie, { attributes: true, attributeFilter: ['class'] });

/* ---------- simulacro: puntos de progreso ---------- */
function puntos(v) {
  const m = $('.t-mapa', v), h = $('.t-ehead', v); if (!m || !h) return;
  let d = $('.nx-epuntos', h);
  if (!d) { d = document.createElement('div'); d.className = 'nx-epuntos'; d.setAttribute('aria-hidden', 'true'); h.appendChild(d); }
  const bs = $$('.t-mgr button', m); if (d.children.length !== bs.length) d.innerHTML = '<span></span>'.repeat(bs.length);
  bs.forEach((b, i) => { const c = ((b.classList.contains('si') ? 'h' : '') + (b.classList.contains('cur') ? ' a' : '') + (b.classList.contains('duda') ? ' d' : '')).trim(); if (d.children[i].className !== c) d.children[i].className = c; });
}

/* ---------- resultado: horizonte según la nota ---------- */
function nota(v) {
  const p = $('.t-res', v); if (!p) return; if (!p.classList.contains('nx-res')) p.classList.add('nx-res');
  const g = $('.t-gran', p); if (!g) return;
  const n = parseFloat((g.firstChild && g.firstChild.textContent || '').replace(',', '.')), mx = parseFloat((($('small', g) || {}).textContent || '').replace(/[^\d,.]/g, '').replace(',', '.'));
  const u = isFinite(n) && mx > 0 ? Math.max(0, Math.min(1, n / mx)) : 0;
  let z = $('.nx-res-hz', p);
  if (!z && DZ().horizonte) { z = document.createElement('div'); z.className = 'nx-res-hz'; z.setAttribute('aria-hidden', 'true'); p.prepend(z); z._h = DZ().horizonte(z, { nivel: .02, alto: .14, centro: .5, ancho: .55, grosor: .7, vivo: false }); }
  if (z && z._h && z._u !== u) { z._u = u; const fin = { nivel: .1 + u * .22, centro: .35 + u * .3 }; if (calma()) z._h.pon(fin); else setTimeout(() => z._h.pon(fin), 120); }
}
const vt = $('#v-teoria');
if (vt) { const mira = raf(() => { if (vt.hidden) return; puntos(vt); nota(vt); }); new MutationObserver(mira).observe(vt, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
})();
