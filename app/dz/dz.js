/* dz.js — capa de diseño de sudo aprobar (fase 1: bases, entrada, barra y botones).
   No toca la lógica: decora lo que pintan app.js y teo.js. Piezas:
   · horizonte: colina de luz naranja y berenjena en un lienzo diminuto que el navegador agranda (borde difuso sin filtros);
   · entrada: el horizonte reacciona a cada opción y, al elegir, sube y se abre como un telón;
   · lente de cristal en el cambio Prácticas/Teoría y píldora que se desliza en las pestañas;
   · interruptor claro/oscuro (usa el ajuste guardado, window.SA_TEMA de app.js);
   · botón de flecha en «Seguir», «Continuar», «Empezar»…
   Sin movimiento si el sistema lo pide o si Ajustes > Movimiento está en «reducido». */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)'), osc = matchMedia('(prefers-color-scheme: dark)');
const calma = () => mq.matches || R.dataset.motion === 'reduce';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), le = (a, b, t) => a + (b - a) * t;
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FLECHA = ic('<path d="M5 12h14M13 6l6 6-6 6"/>');

/* ---------- horizonte ---------- */
// de fuera adentro: transparente, melocotón, naranja, brasa, berenjena
const PAL = [[-.2, 255, 190, 150, 0], [-.1, 255, 170, 120, .5], [0, 255, 118, 56, 1], [.08, 206, 62, 22, 1], [.17, 92, 18, 34, 1], [.3, 48, 10, 36, 1]];
const TINTA = []; for (let i = 0; i < 256; i++) { const x = -.2 + i / 255 * .5; let k = 0; while (k < PAL.length - 2 && x > PAL[k + 1][0]) k++; const a = PAL[k], b = PAL[k + 1], u = cl((x - a[0]) / (b[0] - a[0])); TINTA.push([1, 2, 3, 4].map(j => le(a[j], b[j], u))); }
function horizonte(caja, s) {
  s = Object.assign({ nivel: .3, centro: .5, alto: .25, ancho: .35, grosor: 1, vivo: true }, s);
  const c = document.createElement('canvas'), W = c.width = 112, H = c.height = 72, g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  c.className = 'dz-hor'; c.setAttribute('aria-hidden', 'true'); caja.prepend(c);
  const act = { n: s.nivel, c: s.centro, a: s.alto }; let hecho = '', raf = 0, ult = 0, visible = true;
  const pinta = t => {
    const m = s.vivo && !calma() ? Math.sin(t * .7) * .012 : 0, k = [act.n + m, act.c, act.a].map(x => x.toFixed(3)).join();
    if (k === hecho) return; hecho = k;
    for (let x = 0; x < W; x++) {
      const dx = (x / W - act.c) / s.ancho, cima = 1.16 - (act.n + m) * 1.5 - act.a * (Math.exp(-dx * dx) - .5);
      for (let y = 0; y < H; y++) { const q = TINTA[Math.round(cl(((y / H - cima) / s.grosor + .2) / .5) * 255)], i = (y * W + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = q[3] * 255; }
    }
    g.putImageData(im, 0, 0);
  };
  const vuelta = t => {
    raf = 0; if (!c.isConnected) return;
    const dt = Math.min(.034, (t - ult) / 1000 || .016); ult = t;
    const f = calma() ? 1 : 1 - Math.exp(-dt * (s.rapido || 7)), quieto = Math.abs(act.n - s.nivel) + Math.abs(act.c - s.centro) + Math.abs(act.a - s.alto) < .0006;
    act.n = le(act.n, s.nivel, f); act.c = le(act.c, s.centro, f); act.a = le(act.a, s.alto, f); pinta(t / 1000);
    if (visible && !document.hidden && (!quieto || (s.vivo && !calma()))) raf = requestAnimationFrame(vuelta);
  };
  const pide = () => { if (!raf) raf = requestAnimationFrame(vuelta); };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) pide(); }).observe(c);
  document.addEventListener('visibilitychange', pide);
  pinta(0); pide();
  s.pon = o => { Object.assign(s, o); pide(); };
  s.lienzo = c;
  return s;
}

/* ---------- entrada: ¿qué estudiamos hoy? ---------- */
/* ---------- entrada: rejilla de puntos que reacciona al puntero, con ondas que la recorren ---------- */
function rejilla(c) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'dz-rej'; cv.setAttribute('aria-hidden', 'true'); c.appendChild(cv);
  const PASO = 26, ondas = []; let W = 0, H = 0, dpr = 1, px = -1e4, py = -1e4, raf = 0, ultOnda = 0;
  const mide = () => { const r = c.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const pinta = t => {
    g.clearRect(0, 0, W, H); const quieto = calma();
    for (let k = ondas.length - 1; k >= 0; k--) if (t - ondas[k].t > 2600) ondas.splice(k, 1);
    for (let y = PASO / 2; y < H; y += PASO) for (let x = PASO / 2; x < W; x += PASO) {
      let e = 0, dx = 0, dy = 0;
      if (!quieto) {
        const ax = x - px, ay = y - py, dp = Math.hypot(ax, ay);
        if (dp < 150) { const u = 1 - dp / 150; e = Math.max(e, u); dx += ax / (dp || 1) * u * 7; dy += ay / (dp || 1) * u * 7; }
        for (const o of ondas) { const age = (t - o.t) / 1000, r = age * 300, d = Math.hypot(x - o.x, y - o.y), b = 1 - Math.abs(d - r) / 34; if (b > 0) e = Math.max(e, b * (1 - age / 2.6) * o.f); }
      }
      const rr = 1.1 + e * 1.9; g.globalAlpha = .16 + e * .7; g.fillStyle = e > .15 ? '#ff9a6c' : '#ffd9c8'; g.beginPath(); g.arc(x + dx, y + dy, rr, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;
  };
  const vuelta = t => {
    raf = 0; if (!c.isConnected) return; if (c.hidden || calma()) { pinta(t); return; }
    if (t - ultOnda > 3400) { ultOnda = t; ondas.push({ x: W * (.15 + Math.random() * .7), y: H * (.55 + Math.random() * .4), t, f: .55 }); }
    pinta(t); raf = requestAnimationFrame(vuelta);
  };
  const pide = () => { if (!raf) raf = requestAnimationFrame(vuelta); };
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; pide(); }, { passive: true });
  c.addEventListener('pointerleave', () => { px = py = -1e4; });
  c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); ondas.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), f: 1 }); pide(); }, { passive: true });
  addEventListener('resize', () => { if (c.isConnected) { mide(); pide(); } }, { passive: true });
  mide(); pide();
}

function entrada(c) {
  if (c._dz) return; c._dz = 1; c.classList.add('dz-ent');
  const base = { nivel: .3, alto: .18, centro: .5 }, h = horizonte(c, Object.assign({ ancho: .42, grosor: .7 }, base));
  if (!calma()) { h.pon({ nivel: .02 }); setTimeout(() => h.pon(base), 80); }
  rejilla(c);
  const bs = $$('.ent-op button', c);
  bs.forEach((b, i) => {
    if (!$('.dz-ir', b)) b.insertAdjacentHTML('beforeend', `<em class="dz-ir">Empezar${FLECHA}</em>`);
    const va = () => h.pon({ nivel: .4, alto: .26, centro: bs.length > 1 ? (i ? .74 : .26) : .5 }), vuelve = () => h.pon(base);
    b.addEventListener('pointerenter', va); b.addEventListener('focus', va); b.addEventListener('pointerleave', vuelve); b.addEventListener('blur', vuelve);
    // al elegir: app.js quita la entrada en el acto; dejamos un telón que sube y se desvanece sin capturar clics
    b.addEventListener('click', () => {
      if (calma()) return;
      const t = document.createElement('div'); t.className = 'dz-telon'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t);
      const ht = horizonte(t, { nivel: .4, alto: .26, centro: bs.length > 1 ? (i ? .74 : .26) : .5, ancho: .42, grosor: .7, vivo: false, rapido: 5 });
      requestAnimationFrame(() => { ht.pon({ nivel: 1.25, alto: .5 }); t.classList.add('va'); });
      setTimeout(() => t.remove(), 900);
    }, true);
  });
}

/* ---------- barra: lente de cristal y píldoras ---------- */
function lente(m) {
  if (m._dz) return; m._dz = 1; m.classList.add('dz-mundo');
  const l = document.createElement('i'); l.className = 'dz-len'; l.setAttribute('aria-hidden', 'true'); m.prepend(l);
  let antes = null;
  const pon = () => {
    const b = $('button[aria-pressed="true"]', m); if (!b || !b.offsetWidth) return;
    const salto = antes && antes !== b; antes = b;
    l.style.width = b.offsetWidth + 'px'; l.style.transform = `translateX(${b.offsetLeft}px)`;
    if (salto && !calma()) { l.classList.remove('va'); void l.offsetWidth; l.classList.add('va'); }
  };
  l.addEventListener('animationend', () => l.classList.remove('va'));
  new MutationObserver(pon).observe(m, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  POS.push(pon); pon();
}
function pildora(nav) {
  if (nav._dz) return; nav._dz = 1; nav.classList.add('dz-tabs');
  const p = document.createElement('i'); p.className = 'dz-pil'; p.setAttribute('aria-hidden', 'true'); nav.prepend(p);
  let primera = true;
  const pon = () => {
    const t = $('.tab[aria-selected="true"]', nav);
    if (!t || !t.offsetWidth) { p.style.opacity = '0'; return; }
    if (primera) p.style.transition = 'none';
    p.style.opacity = '1'; p.style.width = t.offsetWidth + 'px'; p.style.height = t.offsetHeight + 'px'; p.style.transform = `translate(${t.offsetLeft}px,${t.offsetTop}px)`;
    if (primera) { void p.offsetWidth; p.style.transition = ''; primera = false; }
  };
  new MutationObserver(pon).observe(nav, { attributes: true, subtree: true, childList: true, attributeFilter: ['aria-selected'] });
  nav.addEventListener('transitionend', e => { if (e.target.closest && e.target.closest('.tab') && /width|max-width|transform/.test(e.propertyName)) pon(); });
  POS.push(pon); pon();
}
const POS = [];
let posPend = 0;
const recoloca = () => { if (posPend) return; posPend = requestAnimationFrame(() => { posPend = 0; POS.forEach(f => f()); }); };
addEventListener('resize', recoloca);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(recoloca);

/* ---------- interruptor claro / oscuro ---------- */
const oscuro = () => R.dataset.theme === 'dark' || (R.dataset.theme !== 'light' && osc.matches);
function interruptor() {
  const st = $('.topbar .stats'); if (!st || $('.dz-tema', st)) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dz-tema'; b.setAttribute('role', 'switch');
  b.innerHTML = '<span class="dz-pista"><i class="dz-bola">' + ic('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>') + ic('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>') + '</i></span>';
  const pinta = () => { const o = oscuro(); b.setAttribute('aria-checked', o); b.setAttribute('aria-label', o ? 'Modo oscuro activado. Cambiar a claro' : 'Modo claro activado. Cambiar a oscuro'); b.title = o ? 'Pasar a modo claro' : 'Pasar a modo oscuro'; };
  b.onclick = () => {
    const v = oscuro() ? 'light' : 'dark';
    const hecho = () => { if (window.SA_TEMA) window.SA_TEMA(v); else R.dataset.theme = v; pinta(); const s = $('#setTheme'); if (s) s.value = v; };
    if (document.startViewTransition && !calma()) { const r = b.getBoundingClientRect(); R.style.setProperty('--dz-x', (r.left + r.width / 2) + 'px'); R.style.setProperty('--dz-y', (r.top + r.height / 2) + 'px'); R.classList.add('dz-vt'); const vt = document.startViewTransition(hecho); vt.finished.catch(() => {}).then(() => R.classList.remove('dz-vt')); vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {}); }
    else hecho();
  };
  new MutationObserver(pinta).observe(R, { attributes: true, attributeFilter: ['data-theme'] });
  osc.addEventListener('change', pinta);
  st.prepend(b); pinta();
}

/* ---------- botón de flecha ---------- */
const SIGUE = /^(seguir|sigue|siguiente|continuar|empezar|comenzar|empieza|ir a |ver la soluci|volver a empezar)/i;
function flechas(raiz) {
  $$('.btn', raiz).forEach(b => {
    if (b.classList.contains('dz-no') || b.closest('.dz-tema')) return;
    const t = (b.textContent || '').trim();
    if (!SIGUE.test(t) || $('.dz-fa', b) || $('svg', b)) return;
    b.classList.add('dz-fl'); b.insertAdjacentHTML('beforeend', '<span class="dz-fa">' + FLECHA + '</span>');
  });
}

/* ---------- arranque y vigilancia ---------- */
function decora(raiz) {
  if (raiz.id === 'entrada') entrada(raiz); else { const e = $('#entrada', raiz); if (e) entrada(e); }
  flechas(raiz);
}
function arranca() {
  R.classList.add('dz');
  // la lente y la píldora de la barra las pone ahora nx.js (dock nuevo)
  interruptor();
  decora(document.body);
  const tb = $('.topbar'); if (tb) new MutationObserver(recoloca).observe(tb, { attributes: true, attributeFilter: ['data-mundo'] });
  let cola = new Set(), pend = 0;
  new MutationObserver(ms => {
    ms.forEach(x => { if (x.type === 'childList') x.addedNodes.forEach(n => { if (n.nodeType === 1) cola.add(n); }); else if (x.target.nodeType === 1) cola.add(x.target); else if (x.target.parentElement) cola.add(x.target.parentElement); });
    if (!pend) pend = requestAnimationFrame(() => { pend = 0; const c = cola; cola = new Set(); c.forEach(n => { if (n.isConnected) { decora(n); const b = n.closest && n.closest('.btn'); if (b) flechas(b.parentElement || b); } }); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
window.DZ = { horizonte, calma };
})();
