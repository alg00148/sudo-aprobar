/* nx-c.js — rediseño, fase C: el resto de pantallas con el lenguaje nuevo. Solo marca y decora; no toca datos ni lógica.
   · portada de cada vista: antetítulo con la parte (Prácticas/Teoría), título grande y una línea de horizonte debajo;
   · fuera las «cabeceras de terminal» ($ orden, goto, exit): se ocultan con .nx-cmd (el texto se queda para las pruebas). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raf = f => { let p = 0; return () => { if (!p) p = requestAnimationFrame(() => { p = 0; f(); }); }; };
const SIN_PORTADA = ['inicio', 'tema', 'examen', 'corta'];
const PARTE = { ruta: 'Prácticas · tu camino', practicar: 'Prácticas · entrenar', tarjetas: 'Prácticas · memoria', repaso: 'Prácticas · repaso', resueltas: 'Prácticas · 2.º parcial',
  parcial3: 'Prácticas · 3.er parcial', parcial4: 'Prácticas · 4.º parcial', chuleta: 'Prácticas · consulta', ajustes: 'Configuración',
  test: 'Teoría · entrenar', simulacro: 'Teoría · examen', cortas: 'Teoría · examen', ejercicios: 'Teoría · problemas', ejercicio: 'Teoría · problemas',
  repaso_te: 'Teoría · repaso', plan: 'Teoría · calendario', creditos: 'Teoría · acerca de', resultado: 'Teoría · resultado' };
const CMD = /^\s*(\$|goto[:\s]|exit\b)/;

function terminal(r) {
  $$('.eyebrow, .mode > .ic, .lbl-t', r).forEach(e => { if (!e.classList.contains('nx-cmd') && CMD.test(e.textContent)) e.classList.add('nx-cmd'); });
}
function portada(v) {
  const te = v.id === 'v-teoria', k = te ? v.dataset.v : v.id.slice(2);
  if (!k || SIN_PORTADA.includes(k)) return;
  const h = te ? $(':scope > .t-cab', v) : ($(':scope > .pathhead > div', v) || [...v.children].find(c => c.tagName === 'DIV' && $(':scope > h2.title', c)));
  if (!h || h.classList.contains('nx-cab')) return;
  h.classList.add('nx-cab');
  const o = document.createElement('p'); o.className = 'nx-cab-ojo'; o.textContent = PARTE[te && k === 'repaso' ? 'repaso_te' : k] || (te ? 'Teoría' : 'Prácticas'); h.prepend(o);
  const z = document.createElement('div'); z.className = 'nx-cab-hz'; z.setAttribute('aria-hidden', 'true'); h.appendChild(z);
  const DZ = window.DZ; if (DZ && DZ.horizonte) DZ.horizonte(z, { nivel: .1, alto: .16, centro: .7, ancho: .42, grosor: .55, vivo: false });
}
const repasa = raf(() => {
  const v = $$('main .view').find(x => !x.hidden); if (v) { terminal(v); portada(v); }
  $$('.scrim .sheet, #sdx, #pInner').forEach(terminal);
});
new MutationObserver(repasa).observe(document.body, { childList: true, subtree: true });
const vt = $('#v-teoria'); if (vt) new MutationObserver(repasa).observe(vt, { attributes: true, attributeFilter: ['data-v'] });
repasa();
})();
