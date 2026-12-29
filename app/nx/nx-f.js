/* nx-f.js — rediseño, fase F: piezas «Con cambios» de la selección del usuario, hechas con código propio.
   No toca datos, corrección ni guardado; solo da movimiento y forma a lo que ya pinta la app:
   · Título entre niebla (Into the ether): el título de Simulacros aparece desde una niebla.
   · Degradado en onda (Wave gradient): fondo vivo de la tarjeta de resultado del simulacro, que sigue al puntero.
   · Pasos que se apilan (Step Stack): los pasos de «Ver el método» se apilan y se despliegan uno a uno.
   · Pasos y escena (Your journey starts here): escena con un camino en la bienvenida de Prácticas.
   · Carrusel en abanico (Fan carousel): los temas de Repaso rápido en abanico, con arrastre, inercia y flechas.
   · Cuadrícula animada (Features grid): luz que sigue al puntero en las tarjetas .nx-fg (si las hay).
   Sin movimiento si el sistema lo pide o si Ajustes > Movimiento está en «reducido». */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)');
const calma = () => mq.matches || R.dataset.motion === 'reduce';
const vivo = n => n && n.isConnected;

/* ---------- 1 · título entre niebla ---------- */
const niebla = r => $$('#v-teoria[data-v="simulacro"] .t-cab h2.title:not(.nx-niebla), #v-teoria[data-v="simulacro"] .t-sims > .panel:first-child > h3:not(.nx-niebla)', r).forEach((h, j) => {
  h.classList.add('nx-niebla'); if (calma()) return; const tx = h.textContent; h.setAttribute('aria-label', tx);
  let k = 0; h.innerHTML = tx.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : '<span class="nx-nb-p" aria-hidden="true">' + [...w].map(c => '<span class="nx-nb-l" style="--i:' + (k++) + ';--j:' + j + '">' + c + '</span>').join('') + '</span>').join('');
  h.classList.add('nx-nb-on'); setTimeout(() => { if (vivo(h)) h.classList.add('nx-nb-fin'); }, 1900 + k * 45);
});

/* ---------- 2 · degradado en onda ---------- */
const ondas = r => $$('#v-teoria .t-res:not(.nx-onda)', r).forEach(c => {
  c.classList.add('nx-onda'); const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'nx-ola-svg'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('viewBox', '0 0 400 120');
  s.innerHTML = '<path class="o1"/><path class="o2"/><path class="o3"/>'; c.prepend(s); const P = $$('path', s);
  let mx = .3, my = .4, tx = .3, ty = .4, raf = 0, ve = true; const t0 = performance.now();
  const onda = (t, k, a, f, y0) => { let d = 'M0 120 L0 ' + y0; for (let x = 0; x <= 400; x += 20) d += ' L' + x + ' ' + (y0 + Math.sin(x / 400 * Math.PI * f + t * (0.0006 + k * 0.00025) + k) * a * (0.6 + my)).toFixed(1); return d + ' L400 120 Z'; };
  const pinta = now => { raf = 0; if (!vivo(c)) return; const t = calma() ? 0 : now - t0; mx += (tx - mx) * .08; my += (ty - my) * .08;
    c.style.setProperty('--mx', (mx * 100).toFixed(1) + '%'); c.style.setProperty('--my', (my * 100).toFixed(1) + '%');
    P[0].setAttribute('d', onda(t, 0, 10, 2.2, 70)); P[1].setAttribute('d', onda(t, 1, 8, 3.1, 82)); P[2].setAttribute('d', onda(t, 2, 6, 1.6, 94));
    if (!calma() && ve && !document.hidden) raf = requestAnimationFrame(pinta); };
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); tx = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); ty = Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)); if (!raf) raf = requestAnimationFrame(pinta); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { ve = es[0].isIntersecting; if (ve && !raf) raf = requestAnimationFrame(pinta); }).observe(c);
  raf = requestAnimationFrame(pinta);
});

/* ---------- 3 · pasos que se apilan ---------- */
const pilas = r => $$('ol.nx-metodo:not(.nx-pila)', r).forEach(ol => {
  const li = $$(':scope > li', ol); if (li.length < 3) return; ol.classList.add('nx-pila'); let vis = 1;
  const pie = document.createElement('div'); pie.className = 'nx-pila-pie'; pie.innerHTML = '<button type="button" class="btn nx-pila-sig"></button><button type="button" class="btn ghost nx-pila-todo">Ver todos</button>'; ol.after(pie);
  const sig = $('.nx-pila-sig', pie), todo = $('.nx-pila-todo', pie);
  const pon = (n, anim) => { const ant = vis; vis = Math.max(1, Math.min(li.length, n));
    li.forEach((x, k) => { x.classList.toggle('vis', k < vis); x.classList.toggle('cola1', k === vis); x.classList.toggle('cola2', k === vis + 1); x.classList.toggle('oculto', k > vis + 1); x.setAttribute('aria-hidden', k < vis ? 'false' : 'true');
      if (anim && k >= ant && k < vis && !calma()) { x.classList.remove('nace'); void x.offsetWidth; x.classList.add('nace'); } });
    sig.textContent = vis < li.length ? 'Siguiente paso (' + (vis + 1) + ' de ' + li.length + ')' : 'Todos los pasos a la vista'; sig.disabled = vis >= li.length; todo.hidden = vis >= li.length; };
  // al quedar todos a la vista el botón se desactiva: el foco pasa a la lista (o al cierre del cajón) en vez de perderse en <body>
  const foco = () => { if (vis < li.length) return sig.focus(); const x = ol.closest('.nx-cajon-p'); const d = x && $('.nx-cajon-x', x); if (d) d.focus(); else { ol.tabIndex = -1; ol.focus({ preventScroll: true }); } };
  sig.onclick = () => { pon(vis + 1, true); if (vis >= li.length) foco(); }; todo.onclick = () => { pon(li.length, true); foco(); };
  ol.addEventListener('click', e => { const x = e.target.closest('li'); if (x && (x.classList.contains('cola1') || x.classList.contains('cola2'))) pon(vis + 1, true); });
  pon(1, false);
});

/* ---------- 4 · pasos y escena en la bienvenida ---------- */
let viajeAnt = 0;
const PARADAS = [[40, 70, 'Bienvenida'], [160, 30, 'Meta diaria'], [280, 62, 'Punto de partida']];
const viaje = r => $$('.onb', r).forEach(o => {
  if ($(':scope > .nx-viaje', o)) return; const d = $('.dots', o); if (!d) return; const n = Math.max(0, $$('i', d).findIndex(i => i.classList.contains('on')));
  const s = document.createElement('div'); s.className = 'nx-viaje'; s.setAttribute('aria-hidden', 'true');
  const path = 'M40 70 C 90 10, 110 20, 160 30 S 240 90, 280 62';
  s.innerHTML = '<svg viewBox="0 0 320 100"><path class="nx-vj-sombra" d="' + path + '"/><path class="nx-vj-camino" d="' + path + '"/>' + PARADAS.map((p, k) => '<g class="nx-vj-st' + (k < n ? ' hecho' : k === n ? ' ahora' : '') + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9"/><text x="' + p[0] + '" y="' + (p[1] + (k === 1 ? -16 : 26)) + '">' + p[2] + '</text></g>').join('') + '<circle class="nx-vj-yo" r="6"/></svg>';
  o.prepend(s); const camino = $('.nx-vj-camino', s), yo = $('.nx-vj-yo', s), L = camino.getTotalLength ? camino.getTotalLength() : 0;
  const en = k => { const q = [0, .5, 1][k]; if (!L) { yo.setAttribute('cx', PARADAS[k][0]); yo.setAttribute('cy', PARADAS[k][1]); return; } const p = camino.getPointAtLength(L * q); yo.setAttribute('cx', p.x); yo.setAttribute('cy', p.y); };
  const de = viajeAnt; viajeAnt = n; if (calma() || de === n || !L) { en(n); return; }
  const a = [0, .5, 1][de], b = [0, .5, 1][n], t0 = performance.now(), T = 900;
  const paso = now => { if (!vivo(yo)) return; const q = Math.min(1, (now - t0) / T), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, p = camino.getPointAtLength(L * (a + (b - a) * e)); yo.setAttribute('cx', p.x); yo.setAttribute('cy', p.y); if (q < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
});

/* ---------- 5 · abanico de temas ---------- */
const abanicos = r => $$('.nx-abanico:not(.nx-ab-ok)', r).forEach(ab => {
  const cs = $$(':scope > .nx-ab-c', ab); if (!cs.length) return; ab.classList.add('nx-ab-ok');
  let pos = Math.max(0, Math.min(cs.length - 1, +ab.dataset.activa || 0)), meta = pos, v = 0, raf = 0, arr = null, movido = false;
  const paso = () => Math.min(170, (ab.clientWidth < 500 ? 70 : Math.max(120, ab.clientWidth * .19)));
  const coloca = () => { const P = paso(), act = Math.round(pos);
    cs.forEach((c, i) => { const o = i - pos, a = Math.abs(o), lev = i === act ? Math.max(0, 1 - Math.abs(o) * 2) : 0;
      c.style.transform = 'translate(-50%,0) translateX(' + (o * P).toFixed(1) + 'px) translateY(' + (Math.pow(a, 1.35) * 14 - lev * 16).toFixed(1) + 'px) rotate(' + (o * 7).toFixed(2) + 'deg) scale(' + (1 - Math.min(a, 4) * .055 + lev * .04).toFixed(3) + ')';
      c.style.zIndex = String(100 - Math.round(a * 10)); const lim = ab.clientWidth < 500 ? 1 : 2, op = a <= lim ? 1 : Math.max(0, 1 - (a - lim) / .6); c.style.opacity = String(op); c.style.visibility = op ? '' : 'hidden';
      c.classList.toggle('activa', i === act); c.tabIndex = i === act ? 0 : -1; c.setAttribute('aria-current', i === act ? 'true' : 'false'); }); };
  const anima = () => { raf = 0; if (!vivo(ab)) return;
    if (arr) { coloca(); return; }
    if (Math.abs(v) > .002) { pos += v; v *= .86; if (pos < -.4 || pos > cs.length - .6) v *= .5; meta = Math.max(0, Math.min(cs.length - 1, Math.round(pos + v * 4))); }
    else { const d = meta - pos; pos += d * .16; if (Math.abs(d) < .002) { pos = meta; coloca(); return; } }
    coloca(); raf = requestAnimationFrame(anima); };
  const ve = (i, foco) => { meta = Math.max(0, Math.min(cs.length - 1, i)); v = 0; if (calma()) { pos = meta; coloca(); } else if (!raf) raf = requestAnimationFrame(anima); if (foco) cs[meta].focus({ preventScroll: true }); };
  ab.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, p: pos, t: performance.now(), lx: e.clientX }; movido = false; v = 0; });
  addEventListener('pointermove', e => { if (!arr) return; const dx = e.clientX - arr.x; if (Math.abs(dx) > 6) movido = true; if (!movido) return;
    const now = performance.now(), dt = Math.max(1, now - arr.t); v = -(e.clientX - arr.lx) / paso() / dt * 16; arr.t = now; arr.lx = e.clientX; pos = arr.p - dx / paso(); if (!raf) raf = requestAnimationFrame(anima); });
  addEventListener('pointerup', () => { if (!arr) return; arr = null; if (!movido) return; setTimeout(() => { movido = false; }, 0); if (calma()) { pos = meta = Math.max(0, Math.min(cs.length - 1, Math.round(pos))); v = 0; coloca(); return; } if (!raf) raf = requestAnimationFrame(anima); });
  ab.addEventListener('click', e => { const c = e.target.closest('.nx-ab-c'); if (!c) return; const i = cs.indexOf(c);
    if (movido) { e.preventDefault(); e.stopImmediatePropagation(); movido = false; return; }
    if (i !== Math.round(meta)) { e.preventDefault(); e.stopImmediatePropagation(); ve(i, true); } }, true);
  ab.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (k) { e.preventDefault(); ve(Math.round(meta) + k, true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); ve(e.key === 'Home' ? 0 : cs.length - 1, true); } });
  ab.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); ve(Math.round(meta) + Math.sign(e.deltaX)); }, { passive: false });
  if ('ResizeObserver' in window) new ResizeObserver(coloca).observe(ab); coloca();
});

/* ---------- 6 · cuadrícula viva: luz que sigue al puntero en cada celda ---------- */
document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.nx-fg'); if (!c) return; const b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left) + 'px'); c.style.setProperty('--my', (e.clientY - b.top) + 'px'); }, { passive: true });

/* el cajón del método es modal: con los botones de la pila, Tab da la vuelta dentro de él */
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const c = document.querySelector('.nx-cajon.abierto:not([hidden]) .nx-cajon-x'); if (c && !e.defaultPrevented) { c.click(); return; } }
  if (e.key !== 'Tab') return; const p = e.target.closest && e.target.closest('.nx-cajon-p'); if (!p) return; const f = $$('button:not([disabled]):not([hidden]), a[href]', p).filter(x => x.offsetParent); if (f.length < 2) return;
  const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } });

/* ---------- arranque ---------- */
const todo = r => { niebla(r); ondas(r); pilas(r); viaje(r); abanicos(r); };
let pend = 0; const mira = () => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; todo(document); }); };
new MutationObserver(mira).observe(document.body, { childList: true, subtree: true });
todo(document);
})();
