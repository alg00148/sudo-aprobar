/* nx.js — rediseño de sudo aprobar (fase A). No toca datos ni lógica: da forma a lo que pintan app.js y teo.js.
   · barra superior ligera (cristal al bajar), logotipo que lleva al inicio y lente del cambio Prácticas/Teoría;
   · dock: lateral en el ordenador (iconos que crecen hacia el puntero y etiqueta emergente) y flotante abajo en el móvil
     (la pestaña activa se abre con su nombre y «Más» despliega una hoja); la píldora mide la pestaña real;
   · portadas: horizonte en la banda entre la parte clara y la berenjena, cifras que ruedan, anillo de temas que responde
     al puntero y el camino del recorrido de prácticas.
   Sin movimiento si el sistema lo pide o si Ajustes > Movimiento está en «reducido». */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)'), movil = matchMedia('(max-width: 760px)');
const calma = () => mq.matches || R.dataset.motion === 'reduce';
const NS = 'http://www.w3.org/2000/svg';
const ic = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const FLECHA = ic('<path d="M5 12h14M13 6l6 6-6 6"/>');
const PUNTOS = ic('<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>');
R.classList.add('nx');

/* ---------- barra superior ---------- */
const tb = $('.topbar');
const baja = () => { if (tb) tb.classList.toggle('nx-baja', scrollY > 6); };
addEventListener('scroll', baja, { passive: true }); baja();
const logo = $('.nx-logo');
if (logo) logo.addEventListener('click', e => { e.preventDefault(); if (tb && tb.dataset.mundo === 'te' && window.TEOUI) { if (window.SA && $('#v-teoria').hidden) window.SA.go('teoria'); window.TEOUI.ir('inicio'); } else if (window.SA) window.SA.go('inicio'); });

const POS = []; let pend = 0;
const recoloca = () => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; POS.forEach(f => f()); }); };
addEventListener('resize', recoloca); movil.addEventListener('change', recoloca);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(recoloca);
if (tb) new MutationObserver(recoloca).observe(tb, { attributes: true, attributeFilter: ['data-mundo'] });

/* lente de Prácticas / Teoría */
function lente(m) {
  const l = document.createElement('i'); l.className = 'nx-len'; l.setAttribute('aria-hidden', 'true'); m.prepend(l);
  let primera = true;
  const pon = () => { const b = $('button[aria-pressed="true"]', m); if (!b || !b.offsetWidth) return; if (primera) l.style.transition = 'none'; l.style.width = b.offsetWidth + 'px'; l.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; if (primera) { void l.offsetWidth; l.style.transition = ''; primera = false; } };
  new MutationObserver(pon).observe(m, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  POS.push(pon); pon();
}
const mu = $('.topbar .mundo'); if (mu) lente(mu);

/* ---------- dock ---------- */
let teclado = false;
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) teclado = true; }, true);
addEventListener('pointerdown', () => { teclado = false; }, true);
const EXTRA = { pr: ['tarjetas', 'resueltas', 'parcial4', 'parcial3', 'chuleta', 'ajustes'], te: ['ejercicios', 'repaso', 'plan'] };
const clave = t => t.dataset.view || t.dataset.t;
function dock(nav) {
  if (nav._nx) return; nav._nx = 1; nav.classList.add('nx-dock');
  const te = nav.id === 'tnav', extra = EXTRA[te ? 'te' : 'pr'];
  const pil = document.createElement('i'); pil.className = 'nx-pil'; pil.setAttribute('aria-hidden', 'true'); nav.prepend(pil);
  const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'nx-mas'; mas.setAttribute('aria-expanded', 'false'); mas.setAttribute('aria-label', 'Más secciones'); mas.innerHTML = '<span class="nx-mas-ic">' + PUNTOS + '</span><span class="nx-et"></span>';
  const hoja = document.createElement('div'); hoja.className = 'nx-hoja';
  $$('.tab', nav).forEach(t => { if (extra.includes(clave(t))) hoja.appendChild(t); });
  // búsqueda: en el móvil la lupa de la barra no cabe, así que también está en la hoja
  const bus = document.createElement('button'); bus.type = 'button'; bus.className = 'nx-buscar'; bus.innerHTML = ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/>') + '<span>Buscar</span>';
  bus.addEventListener('click', e => { e.stopPropagation(); abre(false); const p = $('#palBtn'); if (p) p.click(); });
  hoja.appendChild(bus);
  nav.append(mas, hoja);
  const abre = si => { nav.classList.toggle('nx-abierta', si); mas.setAttribute('aria-expanded', si); };
  mas.addEventListener('click', e => { e.stopPropagation(); abre(!nav.classList.contains('nx-abierta')); });
  hoja.addEventListener('click', e => { if (e.target.closest('.tab')) abre(false); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) abre(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('nx-abierta')) { abre(false); mas.focus(); } });
  let primera = true, antes = new Map(), sel = null;
  const destino = () => {
    const t = $('.tab[aria-selected="true"]', nav); if (!t) return null;
    const enHoja = hoja.contains(t) && movil.matches;
    mas.classList.toggle('on', enHoja);
    if (enHoja) { $('.nx-mas-ic', mas).innerHTML = ($('svg', t) || {}).outerHTML || PUNTOS; $('.nx-et', mas).textContent = ($('.nx-et', t) || t).textContent.trim(); }
    else if (mas.dataset.ic !== 'p') { $('.nx-mas-ic', mas).innerHTML = PUNTOS; $('.nx-et', mas).textContent = ''; }
    mas.dataset.ic = enHoja ? 't' : 'p';
    return enHoja ? mas : t;
  };
  const pon = () => {
    const t = destino(); if (!t || !t.offsetWidth || !nav.offsetWidth) { pil.style.opacity = '0'; return; }
    // FLIP en el móvil: la pestaña activa se abre y las demás se desplazan con suavidad en lugar de saltar
    const ahora = new Map(); $$('.tab,.nx-mas', nav).forEach(b => { if (b.offsetParent === nav) ahora.set(b, b.offsetLeft); });
    if (!primera && movil.matches && !calma() && sel !== t) ahora.forEach((x, b) => { const a = antes.get(b); if (a == null || a === x) return; b.style.transition = 'none'; b.style.transform = 'translateX(' + (a - x) + 'px)'; void b.offsetWidth; b.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1),color .2s ease,background-color .2s ease'; b.style.transform = ''; });
    antes = ahora; sel = t;
    if (primera || calma()) pil.style.transition = 'none';
    pil.style.opacity = '1'; pil.style.width = t.offsetWidth + 'px'; pil.style.height = t.offsetHeight + 'px'; pil.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    if (primera || calma()) { void pil.offsetWidth; pil.style.transition = ''; primera = false; }
  };
  new MutationObserver(recoloca).observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
  POS.push(pon);
  // ordenador: los iconos crecen según la distancia al puntero (solo el dibujo: la zona de toque no se mueve)
  const tabs = () => $$('.tab', nav).filter(b => b.offsetParent);
  nav.addEventListener('pointermove', e => {
    if (movil.matches || calma() || e.pointerType !== 'mouse') return;
    tabs().forEach(b => { const r = b.getBoundingClientRect(), d = Math.abs(e.clientY - (r.top + r.height / 2)), u = Math.max(0, 1 - d / 120); b.style.setProperty('--nx-s', (1 + .34 * u * u).toFixed(3)); });
  });
  nav.addEventListener('pointerleave', () => tabs().forEach(b => { b.style.removeProperty('--nx-s'); b.classList.remove('nx-tip'); }));
  // etiqueta emergente: con el ratón al entrar; con el teclado al llegar; fuera al salir, al perder el foco o al pulsar
  $$('.tab', nav).forEach(b => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !movil.matches) b.classList.add('nx-tip'); });
    b.addEventListener('pointerleave', () => b.classList.remove('nx-tip'));
    b.addEventListener('focus', () => { if (teclado && !movil.matches) b.classList.add('nx-tip'); });
    b.addEventListener('blur', () => b.classList.remove('nx-tip'));
    b.addEventListener('click', () => b.classList.remove('nx-tip'));
  });
}
$$('.topbar nav.tabs').forEach(dock);
recoloca();

/* ---------- portadas ---------- */
function rueda(n) {
  const fin = +n.dataset.n; if (!isFinite(fin) || calma() || n._nx) return; n._nx = 1;
  const t0 = performance.now(), ms = 1100 + Math.min(600, fin * 8);
  const paso = t => { const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 4); n.textContent = Math.round(fin * e); if (u < 1 && n.isConnected) requestAnimationFrame(paso); };
  n.textContent = '0'; requestAnimationFrame(paso);
}
function horizonte(h) {
  const z = $('.nx-hz', h); if (!z || !window.DZ || !window.DZ.horizonte) return;
  const media = +(h.dataset.media || 0) / 100, base = { nivel: .44 + media * .05, alto: .12 + media * .06, centro: .5 };
  const hz = window.DZ.horizonte(z, Object.assign({ ancho: .5, grosor: .8 }, base));
  if (!calma()) { hz.pon({ nivel: .3 }); setTimeout(() => hz.pon(base), 60); }
  // la colina sigue al puntero por la portada, con calma
  let ult = 0;
  h.addEventListener('pointermove', e => { if (calma() || e.pointerType !== 'mouse' || e.timeStamp - ult < 50) return; ult = e.timeStamp; const r = h.getBoundingClientRect(); hz.pon({ centro: .5 + ((e.clientX - r.left) / r.width - .5) * .5 }); }, { passive: true });
  h.addEventListener('pointerleave', () => hz.pon({ centro: .5 }));
  h._hz = hz;
}
function anillo(h) {
  const svg = $('.nx-anillo', h); if (!svg) return;
  const n = $('.nx-an-n', h), q = $('.nx-an-q', h), u = $('.nx-an-u', h), media = n ? n.dataset.n : '0', idx = (window.TEO && window.TEO.idx) || [];
  const pon = g => {
    $$('.nx-arco', svg).forEach(x => x.classList.toggle('on', x === g)); svg.classList.toggle('foco', !!g);
    if (g) { const i = idx.find(x => String(x.t) === g.dataset.t); n.textContent = g.style.getPropertyValue('--p').trim(); q.textContent = 'Tema ' + g.dataset.t + (i ? ' · ' + i.title : ''); }
    else { n.textContent = media; q.textContent = 'dominado de media'; }
    if (u) u.hidden = false;
  };
  $$('.nx-arco', svg).forEach(g => { g.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') pon(g); }); g.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') pon(null); }); g.addEventListener('focus', () => pon(g)); g.addEventListener('blur', () => pon(null));
    // en táctil, el primer toque resalta el arco (nombre y %) y el segundo abre el tema
    g.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !g.classList.contains('on')) { g.dataset.toque = 'resalta'; pon(g); } }); });
  document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && svg.isConnected && !svg.contains(e.target)) pon(null); });
  // al pasar por una carpeta se ilumina su arco
  $$('.nx-carpeta').forEach(c => { const g = $('.nx-arco[data-t="' + c.dataset.t + '"]', svg); if (!g) return; c.addEventListener('pointerenter', () => pon(g)); c.addEventListener('pointerleave', () => pon(null)); c.addEventListener('focus', () => pon(g)); c.addEventListener('blur', () => pon(null)); });
  if (!calma()) $$('.nx-arco .lleno', svg).forEach((p, k) => { const v = p.parentNode.style.getPropertyValue('--p'); p.style.strokeDasharray = '0 100'; p.style.transition = 'stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1) ' + (k * 60) + 'ms'; requestAnimationFrame(() => requestAnimationFrame(() => { p.style.strokeDasharray = v + ' 100'; })); });
}
function camino(rec) {
  const caja = $('.nx-recorrido', rec); if (!caja) return;
  let svg = $('.nx-camino', caja);
  if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'nx-camino'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = '<defs><linearGradient id="nx-grad" x1="0" x2="1"><stop offset="0" stop-color="#ff7a3d"/><stop offset="1" stop-color="#ffc08f"/></linearGradient></defs><path class="base"/><path class="hecho"/>'; caja.prepend(svg); }
  let dibujado = false;
  const traza = () => {
    if (!caja.isConnected) return; const r0 = caja.getBoundingClientRect(); if (!r0.width) return;
    const ps = $$('.nx-pa-an', caja).map(a => { const r = a.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; });
    const d = pts => pts.map((p, i) => { if (!i) return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); const a = pts[i - 1], dx = p[0] - a[0], dy = p[1] - a[1];
      return Math.abs(dx) >= Math.abs(dy) && dx > 0 ? 'C' + (a[0] + dx / 2).toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + (p[0] - dx / 2).toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)
        : 'C' + a[0].toFixed(1) + ' ' + (a[1] + dy / 2).toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + (p[1] - dy / 2).toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    const ia = $$('.nx-parada', caja).findIndex(b => b.classList.contains('actual'));
    $('.base', svg).setAttribute('d', d(ps)); const hp = $('.hecho', svg); hp.setAttribute('d', ia > 0 ? d(ps.slice(0, ia + 1)) : '');
    if (!dibujado && ia > 0 && !calma()) { dibujado = true; const L = hp.getTotalLength(); hp.style.strokeDasharray = L; hp.style.strokeDashoffset = L; hp.getBoundingClientRect(); hp.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1) .2s'; hp.style.strokeDashoffset = '0'; hp.addEventListener('transitionend', () => { hp.style.strokeDasharray = ''; hp.style.strokeDashoffset = ''; hp.style.transition = ''; }, { once: true }); }
  };
  traza(); if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(traza)).observe(caja);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(traza);
}
function flecha(b) { if (!b || $('.dz-fa', b)) return; b.classList.add('dz-fl'); b.insertAdjacentHTML('beforeend', '<span class="dz-fa">' + FLECHA + '</span>'); }
function portada(h) {
  if (h._nx) return; h._nx = 1;
  horizonte(h); $$('[data-n]', h).forEach(rueda); anillo(h);
  const rec = $('.nx-rec-sec', h); if (rec) camino(rec);
  $$('.nx-cta', h).forEach(flecha);
}
const mira = v => { if (!v) return; const f = () => $$('.nx-hero', v).forEach(portada); new MutationObserver(f).observe(v, { childList: true }); f(); };
mira($('#v-inicio')); mira($('#v-teoria'));
window.NX = { recoloca };
})();
