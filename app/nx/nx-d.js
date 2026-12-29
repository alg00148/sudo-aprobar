/* nx-d.js — rediseño, fase D: menos sólido y más interactivo. No toca datos, corrección ni guardado.
   Piezas de la selección del usuario (diseno/seleccion-usuario.md), hechas aquí con código propio:
   · luz que sigue al puntero y borde iluminado en tarjetas de cristal y botones (Glass cards, Get unlimited access);
   · inclinación ligera de las tarjetas que se pulsan; respuesta al tocar en el móvil;
   · botón de flecha (Arrow Fill Button) en avanzar, empezar y volver;
   · píldora que se desliza en todos los selectores de una sola opción (Tabs);
   · chips que se añaden con animación (Chips); cifras que ruedan (Number ticker); anillos que se rellenan (Rings);
   · constancia con los últimos 7 días en la racha (Streak); campo de puntos que reacciona al puntero y al scroll,
     rejilla y ondas fusionadas (Interactive grid + Dot waves) en las portadas.
   Sin movimiento si el sistema lo pide o si Ajustes > Movimiento está en «reducido»: todo queda en su estado final. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)'), fino = matchMedia('(hover: hover) and (pointer: fine)');
const calma = () => mq.matches || R.dataset.motion === 'reduce';
const osc = matchMedia('(prefers-color-scheme: dark)'), oscuro = () => R.dataset.theme === 'dark' || (R.dataset.theme !== 'light' && osc.matches);
const ic = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ATRAS = ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'), FLECHA = ic('<path d="M5 12h14M13 6l6 6-6 6"/>');

/* ---------- 1 · luz y borde iluminado que siguen al puntero ----------
   Una sola capa flotante (no se mete nada dentro de las tarjetas ni de los botones): se coloca encima de la tarjeta y del
   botón que hay bajo el puntero, copia su radio y pinta un foco suave y un borde que se ilumina donde está el puntero. */
const CARTAS = '.panel, .mode, .t-modo, .t-tema, .rqcard, .sdrc, .p3slot, .cmdc, .t-hoja, .lbox, .ubanner, .nx-carpeta, .nx-tarea, .lfuente, .nx-ejc, .t-plantb, .sdq, .sdpanel, .nx-sig, .nx-hoy, .t-fecha, .t-plan li, .nx-paso, .fcard .box';
const BOTONES = '.btn, .nx-cta, .chip, .linkbtn.nx-atras';
const INCLINA = '.t-modo, .nx-ejc, .lfuente, .t-plantb, .rqcard, .p3slot, .nx-carpeta, .t-sims > .panel';
const capa = (cls) => { const d = document.createElement('div'); d.className = 'nx-luz ' + cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i>'; document.body.appendChild(d); return d; };
const LC = capa('nx-luz-c'), LB = capa('nx-luz-b');
let ev = null, rq = 0, incl = null, objC = null, objB = null;
const oscura = n => { const m = getComputedStyle(n).backgroundColor.match(/\d+(\.\d+)?/g); if (!m || m[3] === '0') return oscuro(); return (+m[0] * .3 + +m[1] * .59 + +m[2] * .11) < 110; };
const coloca = (L, n, e) => {
  if (!n) { L.classList.remove('on'); return; }
  const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
  Object.assign(L.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: cs.borderRadius });
  if (e) { L.style.setProperty('--nx-x', (e.clientX - r.left).toFixed(0) + 'px'); L.style.setProperty('--nx-y', (e.clientY - r.top).toFixed(0) + 'px'); }
  L.classList.toggle('osc', oscura(n)); L.classList.add('on');
};
const suelta = () => { if (incl) { incl.style.removeProperty('--nx-rx'); incl.style.removeProperty('--nx-ry'); incl.classList.remove('nx-incl'); incl = null; } };
const sigue = () => {
  rq = 0; const e = ev; const t = e && e.target && e.target.closest ? e.target : null;
  objB = t && t.closest(BOTONES); objC = t && t.closest(CARTAS); if (objC && objB && objC === objB) objB = null;
  if (objC && (objC.closest('.nx-sin-luz') || !objC.offsetWidth)) objC = null;
  coloca(LC, objC, e); coloca(LB, objB, e);
  const k = !calma() && fino.matches && t && t.closest(INCLINA);
  if (k !== incl) suelta();
  if (k) { const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; k.style.setProperty('--nx-rx', (-y * 4).toFixed(2) + 'deg'); k.style.setProperty('--nx-ry', (x * 5).toFixed(2) + 'deg'); k.classList.add('nx-incl'); incl = k; }
};
const pideL = () => { if (!rq) rq = requestAnimationFrame(sigue); };
document.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ev = e; pideL(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { ev = null; suelta(); LC.classList.remove('on'); LB.classList.remove('on'); });
addEventListener('scroll', () => { if (ev && ev.pointerType !== 'touch') pideL(); }, { passive: true });
/* al tocar (móvil): la luz nace donde está el dedo y se apaga sola */
let apaga = 0;
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; ev = e; sigue(); clearTimeout(apaga); apaga = setTimeout(() => { LC.classList.remove('on'); LB.classList.remove('on'); }, 700); }, { passive: true });

/* ---------- 2 · botón de flecha: avanzar, empezar y volver ---------- */
const AVANZA = /^(seguir|sigue|siguiente|continuar|empezar|comenzar|empieza|ir a |ir al |ver la soluci|ver el pack|volver a empezar|repasar|practicar|otro ejercicio|nuevo|probar|resolver|abrir|hacer|terminar|revisar y entregar|empieza)/i;
const VUELVE = /^(←\s*)?(todos los|todas las|ver los de todos|ver todos|volver|atrás|salir de)/i;
const flechas = r => {
  $$('.btn, .linkbtn', r).forEach(b => {
    if (b.dataset.nxf || b.closest('.opts, .sdgrid, .dz-tema, .nx-dock, .topbar') || b.classList.contains('chip')) return;
    const t = (b.textContent || '').trim(); if (!t) return;
    if (VUELVE.test(t)) { b.dataset.nxf = 1; b.classList.add('nx-atras'); if (!$('svg', b)) b.insertAdjacentHTML('afterbegin', '<span class="nx-fi">' + ATRAS + '</span>'); return; }
    if (b.classList.contains('linkbtn') || !AVANZA.test(t)) return;
    b.dataset.nxf = 1; b.classList.add('nx-avanza');
    if (!$('svg', b)) b.insertAdjacentHTML('beforeend', '<span class="dz-fa">' + FLECHA + '</span>');
  });
};

/* ---------- 3 · píldora que se desliza en los selectores de una sola opción ---------- */
const ACT = ':is([aria-pressed="true"],[aria-selected="true"],.on)';
const MUEVEN = new Set(); const recoloca = () => MUEVEN.forEach(f => f()); addEventListener('resize', () => requestAnimationFrame(recoloca)); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(recoloca));
const POS = new Map(); // firma del grupo → última posición, para que se deslice aunque la vista se repinte
const firma = g => $$(':scope > button', g).map(b => b.textContent.trim()).join('|');
const grupos = r => {
  const cand = $$('.seg, .row, .filters, .t-sel, .nx-dif', r).filter(g => !g.classList.contains('nx-desl') && !g.classList.contains('nx-multi') && !g.matches('.nx-rc, .nx-rn, .t-sel'));
  cand.forEach(g => {
    const bs = $$(':scope > button', g); if (bs.length < 2 || bs.length > 14) return;
    const sel = g.classList.contains('seg') || g.classList.contains('nx-dif') || bs.every(b => b.classList.contains('chip') && (b.hasAttribute('aria-pressed') || b.hasAttribute('aria-selected')));
    if (!sel) return; if (bs.filter(b => b.matches(ACT)).length > 1) { g.classList.add('nx-multi'); return; }
    g.classList.add('nx-desl'); const p = document.createElement('i'); p.className = 'nx-pil2'; p.setAttribute('aria-hidden', 'true'); g.prepend(p);
    const k = firma(g); let prim = true;
    const mueve = () => {
      if (!g.isConnected) { MUEVEN.delete(mueve); return; }
      const b = $(':scope > button' + ACT, g); if (!b || !b.offsetWidth) { p.style.opacity = 0; return; }
      if (bs.filter(x => x.matches(ACT)).length > 1) { mo.disconnect(); MUEVEN.delete(mueve); p.remove(); if (!g.classList.contains('nx-multi')) g.classList.add('nx-multi'); if (g.classList.contains('nx-desl')) g.classList.remove('nx-desl'); return; }
      const ant = POS.get(k), d = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight };
      if (prim && ant && !calma()) { p.style.transition = 'none'; Object.assign(p.style, { width: ant.w + 'px', height: ant.h + 'px', transform: 'translate(' + ant.x + 'px,' + ant.y + 'px)' }); void p.offsetWidth; p.style.transition = ''; }
      else if (prim) { p.style.transition = 'none'; requestAnimationFrame(() => { p.style.transition = ''; }); }
      prim = false; p.style.opacity = 1; Object.assign(p.style, { width: d.w + 'px', height: d.h + 'px', transform: 'translate(' + d.x + 'px,' + d.y + 'px)' }); POS.set(k, d);
    };
    MUEVEN.add(mueve); const mo = new MutationObserver(mueve); mo.observe(g, { attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'aria-selected', 'class'] });
    if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(mueve)).observe(g);
    requestAnimationFrame(mueve);
  });
};

/* ---------- 4 · chips que se añaden (selección múltiple) ---------- */
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('.chip'); if (!c || calma()) return;
  requestAnimationFrame(() => { c.classList.remove('nx-pop'); void c.offsetWidth; c.classList.add('nx-pop'); setTimeout(() => c.classList.remove('nx-pop'), 460); });
}, true);

/* ---------- 5 · cifras que ruedan ---------- */
const CIFRAS = '.lbox b, .t-gran, .t-des b, #streakTxt, .topbar .stat b, .ringwrap b, .mode .cnt, .rkpis b, .nx-ca-n, .nx-ej-n, .nx-res-n, .sdcta b, .p3n, .nx-ring-n, .tiles .t b, .kpi b';
const NUM = /-?\d{1,3}(?:[.\u202f ]\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/;
const vistos = new WeakMap();
const fmt = (v, dec, miles) => { let s = v.toFixed(dec).replace('.', ','); if (miles) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return s; };
function rueda(n) {
  const t = n.firstChild && n.firstChild.nodeType === 3 ? n.firstChild : null; if (!t) return;
  const m = t.data.match(NUM); if (!m) return;
  const crudo = m[0], dec = (crudo.split(',')[1] || '').length, miles = /[.\s\u202f]\d{3}/.test(crudo.split(',')[0]);
  const fin = parseFloat(crudo.replace(/[.\s\u202f]/g, '').replace(',', '.')); if (!isFinite(fin)) return;
  const ini = vistos.has(n) ? vistos.get(n) : 0; vistos.set(n, fin);
  if (calma() || ini === fin || Math.abs(fin) > 1e6) return;
  const pre = t.data.slice(0, m.index), post = t.data.slice(m.index + m[0].length) , t0 = performance.now(), dur = Math.min(1100, 520 + Math.abs(fin - ini) * 6);
  n.classList.add('nx-rueda');
  const paso = now => { if (!t.isConnected || vistos.get(n) !== fin) return; const u = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - u, 3); t.data = pre + fmt(ini + (fin - ini) * e, dec, miles) + post; if (u < 1) requestAnimationFrame(paso); else n.classList.remove('nx-rueda'); };
  requestAnimationFrame(paso);
}
const vista = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { vista.unobserve(e.target); rueda(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
const cifras = r => $$(CIFRAS, r).forEach(n => { if (n.dataset.nxr) return; n.dataset.nxr = 1; if (vista) vista.observe(n); else rueda(n); });
new MutationObserver(ms => { ms.forEach(m => { const n = m.target.nodeType === 3 ? m.target.parentElement : m.target; if (n && n.dataset && n.dataset.nxr && vistos.has(n) && !n.classList.contains('nx-rueda')) rueda(n); }); }).observe(document.body, { characterData: true, childList: true, subtree: true });

/* ---------- 6 · anillos que se rellenan ---------- */
const anillos = r => $$('svg .fgc, .nx-ring circle[stroke-dashoffset]', r).forEach(c => {
  if (c.dataset.nxa) return; c.dataset.nxa = 1; if (calma()) return; const L = parseFloat(c.getAttribute('stroke-dasharray')), fin = c.getAttribute('stroke-dashoffset'); if (!isFinite(L) || fin == null) return;
  c.style.transition = 'none'; c.style.strokeDashoffset = L + 'px'; void c.getBoundingClientRect();
  const va = () => { c.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)'; c.style.strokeDashoffset = parseFloat(fin) + 'px'; c.addEventListener('transitionend', () => { c.style.transition = ''; c.style.strokeDashoffset = ''; }, { once: true }); };
  if (vista) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); requestAnimationFrame(va); } }); o.observe(c.ownerSVGElement || c); } else requestAnimationFrame(va);
});

/* ---------- 7 · constancia: los últimos 7 días en la racha ---------- */
function semana() {
  const st = $('#streakStat'); if (!st || !window.SA || !SA.S) return; const S = SA.S(); if (!S || !S.xpDay) return;
  let w = $('.nx-semana', st); if (!w) { w = document.createElement('span'); w.className = 'nx-semana'; w.setAttribute('aria-hidden', 'true'); st.appendChild(w); }
  const hoy = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), k = d => new Date(d * 86400000).toISOString().slice(0, 10), g = S.goal || 50;
  let h = ''; for (let d = hoy - 6; d <= hoy; d++) { const x = S.xpDay[k(d)] || 0, f = S.frozen && S.frozen[k(d)]; h += '<i class="' + (x >= g || f ? 'si' : x > 0 ? 'casi' : '') + (d === hoy ? ' hoy' : '') + '"></i>'; }
  if (w.innerHTML !== h) w.innerHTML = h;
}

/* ---------- 8 · campo de puntos: rejilla que reacciona + ondas que la recorren (puntero, toque y scroll) ---------- */
function campo(caja) {
  if (caja.querySelector(':scope > .nx-campo')) return;
  const cv = document.createElement('canvas'); cv.className = 'nx-campo'; cv.setAttribute('aria-hidden', 'true'); caja.prepend(cv); const g = cv.getContext('2d');
  const PASO = 22; let W = 0, H = 0, dpr = 1, px = -1e4, py = -1e4, raf = 0, vis = false, ultimo = 0; const ondas = [];
  const mide = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const pinta = t => {
    g.clearRect(0, 0, W, H); const q = calma(), o = oscuro(), sy = scrollY * .004, base = o ? [255, 200, 175] : [94, 39, 80], viva = o ? [255, 154, 107] : [233, 84, 32];
    for (let k = ondas.length - 1; k >= 0; k--) if (t - ondas[k].t > 2400) ondas.splice(k, 1);
    for (let y = PASO / 2; y < H; y += PASO) for (let x = PASO / 2; x < W; x += PASO) {
      // ondas de puntos: dos senos lentos que avanzan con el tiempo y con el scroll
      const w = q ? .5 : .5 + .5 * Math.sin(x * .018 + y * .011 + t * .0009 + sy * 6) * Math.cos(y * .02 - t * .0006 + sy * 3);
      let e = 0, dx = 0, dy = 0;
      if (!q) { const ax = x - px, ay = y - py, d = Math.hypot(ax, ay); if (d < 140) { const u = 1 - d / 140; e = u * u; dx = ax / (d || 1) * u * 6; dy = ay / (d || 1) * u * 6; }
        for (const on of ondas) { const a = (t - on.t) / 1000, rr = a * 320, dd = Math.hypot(x - on.x, y - on.y), bb = 1 - Math.abs(dd - rr) / 30; if (bb > 0) e = Math.max(e, bb * (1 - a / 2.4)); } }
      const fade = Math.min(1, (H - y) / (H * .45)) * Math.min(1, x / 60, (W - x) / 60);
      const al = (.07 + w * .1 + e * .55) * fade; if (al < .02) continue;
      const c = e > .12 ? viva : base; g.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al.toFixed(3) + ')';
      g.beginPath(); g.arc(x + dx, y + dy, .9 + w * .7 + e * 1.8, 0, 6.2832); g.fill();
    }
  };
  const vuelta = t => { raf = 0; if (!caja.isConnected) return; pinta(t); if (vis && !calma() && !document.hidden && t - ultimo < 4000) raf = requestAnimationFrame(vuelta); };
  const pide = () => { ultimo = performance.now(); if (!raf) raf = requestAnimationFrame(vuelta); };
  const sobre = e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; pide(); };
  caja.addEventListener('pointermove', sobre, { passive: true });
  caja.addEventListener('pointerleave', () => { px = py = -1e4; pide(); });
  caja.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); ondas.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }); pide(); }, { passive: true });
  addEventListener('scroll', () => { if (vis) pide(); }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { mide(); pide(); } }).observe(caja);
  if ('ResizeObserver' in window) new ResizeObserver(() => { mide(); pinta(performance.now()); }).observe(caja);
  // de vez en cuando una onda sola, para que el campo respire aunque no se toque
  setInterval(() => { if (vis && !calma() && !document.hidden && caja.isConnected) { ondas.push({ x: W * (.2 + Math.random() * .6), y: H * (.2 + Math.random() * .6), t: performance.now() }); pide(); } }, 5200);
  mide(); pinta(0);
}
const campos = r => $$('.nx-cab, .nx-hero-in, .nx-ej-cab', r).forEach(campo);

/* ---------- arranque y vigilancia ---------- */
/* 3b · lo mismo para grupos de radios (Ajustes > Aspecto): una sola píldora que se desliza por debajo */
const segr = r => $$('.nx-segr', r).forEach(g => {
  if (g.classList.contains('nx-desl')) return; g.classList.add('nx-desl'); const p = document.createElement('i'); p.className = 'nx-pil2'; p.setAttribute('aria-hidden', 'true'); g.prepend(p);
  const k = 'r|' + $$(':scope > label', g).map(l => l.textContent.trim()).join('|'); let prim = true;
  const mueve = () => {
    if (!g.isConnected) { MUEVEN.delete(mueve); return; }
    const l = $$(':scope > label', g).find(x => { const i = $('input', x); return i && i.checked; }); if (!l || !l.offsetWidth) { p.style.opacity = 0; return; }
    const ant = POS.get(k), d = { x: l.offsetLeft, y: l.offsetTop, w: l.offsetWidth, h: l.offsetHeight };
    if (prim && ant && !calma()) { p.style.transition = 'none'; Object.assign(p.style, { width: ant.w + 'px', height: ant.h + 'px', transform: 'translate(' + ant.x + 'px,' + ant.y + 'px)' }); void p.offsetWidth; p.style.transition = ''; }
    else if (prim) { p.style.transition = 'none'; requestAnimationFrame(() => { p.style.transition = ''; }); }
    prim = false; p.style.opacity = 1; Object.assign(p.style, { width: d.w + 'px', height: d.h + 'px', transform: 'translate(' + d.x + 'px,' + d.y + 'px)' }); POS.set(k, d);
  };
  MUEVEN.add(mueve); g.addEventListener('change', () => requestAnimationFrame(mueve));
  if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(mueve)).observe(g);
  requestAnimationFrame(mueve);
});
/* 9 · selector de estado del dominio de una lección. El estado lo calcula la app (mastery() en Prácticas, fuerzaLec() en
   Teoría); aquí solo se muestra con icono y color y se explica cada nivel. La única acción es «Repasar la lección»,
   que abre la misma lección que ya abre la app (SA.openLesson / TEOUI.leccion). No guarda nada. */
const NIV = [['Sin empezar', 'Todavía no has visto sus preguntas.'], ['Vista', 'La has abierto, o aciertas menos del 45 %.'], ['Familiar', 'Entre el 45 % y el 75 % de fuerza.'], ['Competente', 'Entre el 75 % y el 95 %.'], ['Dominada', 'El 95 % o más: te la sabes.']];
const ICO = ['<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3 3.2"/>', '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>',
  '<path d="M12 3.5a8.5 8.5 0 1 0 0 17V3.5Z" fill="currentColor"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>', '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12V3.5Z" fill="currentColor"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  '<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="m7.8 12.3 2.8 2.8 5.6-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'];
const ico = k => '<svg class="nx-est-ico" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>';
let estAbierto = null;
const panelDe = h => h._p;
const colocaEst = () => { const h = estAbierto; if (!h) return; const p = panelDe(h); if (!h.isConnected) { cierraEst(false); return; }
  const rr = $('.nx-est-b', h).getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight, arriba = rr.bottom + ph + 16 > innerHeight && rr.top - ph - 16 > 0;
  p.classList.toggle('arriba', arriba); p.style.left = Math.max(12, Math.min(rr.left, innerWidth - pw - 12)) + 'px';
  if (arriba) { p.style.top = 'auto'; p.style.bottom = (innerHeight - rr.top + 8) + 'px'; } else { p.style.bottom = 'auto'; p.style.top = (rr.bottom + 8) + 'px'; } };
const cierraEst = (foco) => { const h = estAbierto; if (!h) return; estAbierto = null; const p = panelDe(h), b = $('.nx-est-b', h);
  h.classList.remove('abierto'); p.classList.remove('abierto'); b.setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (estAbierto !== h) { p.classList.add('dorm'); if (h.isConnected) h.appendChild(p); else p.remove(); } }, 420); if (foco && h.isConnected) b.focus(); };
document.addEventListener('pointerdown', e => { if (estAbierto && !estAbierto.contains(e.target) && !panelDe(estAbierto).contains(e.target)) cierraEst(false); }, true);
addEventListener('scroll', () => { if (estAbierto) colocaEst(); }, { passive: true, capture: true });
addEventListener('resize', () => { if (estAbierto) colocaEst(); });
const estados = r => $$('.nx-est:not(.nx-est-ok)', r).forEach(h => {
  const k = Math.max(0, Math.min(4, +h.dataset.k || 0)), txt = (h.textContent || NIV[k][0]).trim(), id = h.dataset.l || h.dataset.tl, hecha = h.dataset.hecha === '1';
  h.classList.add('nx-est-ok'); h.dataset.k = k; h.style.setProperty('--n', k);
  const pid = 'nxe' + Math.random().toString(36).slice(2, 8);
  h.innerHTML = '<button type="button" class="nx-est-b" aria-haspopup="true" aria-expanded="false" aria-controls="' + pid + '" aria-label="Dominio: ' + txt + '. Ver los niveles">' + ico(k) + '<span>' + txt + '</span><svg class="nx-est-v" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<div class="nx-est-p dorm" data-k="' + k + '" id="' + pid + '" role="group" aria-label="Niveles de dominio"><p class="nx-est-tit">Dominio de la lección</p><ol>' + NIV.map((n, j) => '<li class="' + (j === k ? 'ahora' : j < k ? 'pasado' : '') + '" style="--j:' + j + '" data-k="' + j + '">' + ico(j) + '<span><b>' + (j === k ? txt : n[0]) + (j === k ? ' <em>· ahora</em>' : '') + '</b><small>' + n[1] + '</small></span></li>').join('') + '</ol>' +
    (id ? '<button type="button" class="btn ghost nx-est-rep">' + (hecha ? 'Repasar la lección' : 'Empezar la lección') + '</button>' : '') + '</div>';
  const b = $('.nx-est-b', h), p = $('.nx-est-p', h); h._p = p;
  b.addEventListener('click', e => { e.stopPropagation(); if (estAbierto === h) return cierraEst(true); cierraEst(false); estAbierto = h;
    document.body.appendChild(p); p.classList.remove('dorm'); h.classList.add('abierto'); b.setAttribute('aria-expanded', 'true'); colocaEst(); void p.offsetWidth; p.classList.add('abierto');
    const a = $('.nx-est-rep', p); if (a) requestAnimationFrame(() => a.focus()); });
  const esc = e => { if (e.key === 'Escape' && estAbierto === h) { e.stopPropagation(); e.preventDefault(); cierraEst(true); } };
  h.addEventListener('keydown', esc); p.addEventListener('keydown', esc);
  // si el foco sale del panel con Tab, se cierra y vuelve al botón (el panel vive al final de <body>)
  p.addEventListener('focusout', e => { if (estAbierto === h && e.relatedTarget && !p.contains(e.relatedTarget) && !h.contains(e.relatedTarget)) cierraEst(true); });
  p.addEventListener('click', e => e.stopPropagation());
  h.addEventListener('click', e => e.stopPropagation());
  const a = $('.nx-est-rep', p); if (a) a.onclick = () => { cierraEst(false); const sh = h.closest('.scrim'); if (h.dataset.l && window.SA) { if (sh) { const x = sh.querySelector('.sheet-x, [data-close], .x'); if (x) x.click(); } SA.openLesson(h.dataset.l); } else if (h.dataset.tl && window.TEOUI) TEOUI.leccion(h.dataset.tl); };
});
/* 10 · cinta curva (Every frame): la cinta de la portada de Teoría va por una curva suave (SVG textPath),
   corre sola y además avanza y se curva más con el scroll. Quieta con reduced-motion y con el modo calma. */
const cintas = r => $$('.nx-cinta:not(.nx-curva)', r).forEach(c => {
  const sp = $('span', c); if (!sp) return; const todoT = sp.textContent, uno = todoT.slice(0, Math.round(todoT.length / 4)) || todoT;
  c.classList.add('nx-curva'); const id = 'nxc' + Math.random().toString(36).slice(2, 8), REP = 8;
  const e = document.createElement('div'); e.textContent = uno.repeat(REP);
  c.innerHTML = '<svg class="nx-cinta-svg" aria-hidden="true" focusable="false"><path id="' + id + '" fill="none"/><text><textPath href="#' + id + '">' + e.innerHTML + '</textPath></text></svg>';
  const svg = $('svg', c), path = $('path', svg), tp = $('textPath', svg), tx = $('text', svg);
  let W = 0, H = 0, L1 = 600, raf = 0, vis = true; const t0 = performance.now();
  const prog = () => { const b = c.getBoundingClientRect(); return Math.max(0, Math.min(1, 1 - (b.top + b.height / 2) / Math.max(1, innerHeight))); };
  const curva = k => { const m = H / 2, a = Math.min(H / 2 - 14, H * (.16 + .2 * k)); /* dos medias ondas (Q + T): el pico real mide «a» */ path.setAttribute('d', 'M -40 ' + m.toFixed(1) + ' Q ' + (W * .22).toFixed(1) + ' ' + (m - 2 * a).toFixed(1) + ' ' + (W * .5).toFixed(1) + ' ' + m.toFixed(1) + ' T ' + (W + 40).toFixed(1) + ' ' + m.toFixed(1)); };
  const mide = () => { const b = c.getBoundingClientRect(); W = Math.max(320, b.width); H = Math.max(40, b.height); svg.setAttribute('viewBox', '0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0)); curva(calma() ? .4 : prog()); try { const l = tx.getComputedTextLength() / REP; if (l > 50) L1 = l; } catch (er) { /* */ } };
  const pinta = now => {
    raf = 0; if (!c.isConnected) return;
    if (calma()) { curva(.4); tp.setAttribute('startOffset', '0'); return; }
    curva(prog()); const off = (((now - t0) * .03 + scrollY * .45) % L1 + L1) % L1; tp.setAttribute('startOffset', (-off).toFixed(1));
    if (vis && !document.hidden) raf = requestAnimationFrame(pinta);
  };
  const pide = () => { if (!raf) raf = requestAnimationFrame(pinta); };
  addEventListener('scroll', pide, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) pide(); }).observe(c);
  if ('ResizeObserver' in window) new ResizeObserver(() => { mide(); pide(); }).observe(c);
  mide(); pide();
});
const todo = r => { flechas(r); grupos(r); segr(r); estados(r); cintas(r); cifras(r); anillos(r); campos(r); };
let pend = 0;
const mira = () => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; todo(document.body); semana(); recoloca(); }); };
new MutationObserver(mira).observe(document.body, { childList: true, subtree: true });
osc.addEventListener('change', mira); mq.addEventListener('change', mira);
window.NXD = { campo, rueda: n => { delete n.dataset.nxr; cifras(n.parentNode || n); } };
mira();
})();
