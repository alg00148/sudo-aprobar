/* Auditoría de botones y formatos de sudo aprobar (fase H), en Edge con Playwright.
   Uso: node tools/auditoria.mjs URL carpeta_con_playwright informe.txt [casos] [pantallas] [carpeta_capturas]
     casos: esc, mov, osc, movosc, calma, m320, grande, letras (por omisión, todos)
     pantallas: filtro por prefijo de nombre, separado por comas (te-, pr-, lec-, ej-…)
   Recorre cada pantalla y estado (también las lecciones paso a paso y los generadores de ejercicios) y mide, en la página:
   · texto cortado o desbordado: cada línea de texto (Range.getClientRects) frente a la caja que la contiene (la más cercana
     con fondo, borde, sombra, recorte o que sea pulsable); fuera de la ventana; elipsis o recorte de líneas;
   · centrado: en botones, chips, pestañas y píldoras de una línea, el centro óptico del texto (de la línea base a la altura
     de las mayúsculas, medido con canvas en su letra) y de sus iconos frente al centro de la caja de contenido (±2 px);
     en horizontal solo si el contenido va centrado; iconos SVG alineados con su texto (±2 px);
   · solapes entre pulsables y pulsables tapados (elementFromPoint en su centro, en todas las posiciones de scroll);
   · scroll horizontal de la página y pulsables que se salen de la ventana o de su contenedor recortado;
   · tamaño de pulsación en móvil (< 24 px fallo; < 40 px aviso) y letra < 12 px (aviso);
   · errores: de página, de consola, peticiones fallidas o 4xx/5xx, undefined/NaN/null/[object Object] visibles,
     etiquetas escapadas visibles y plurales con 1 («1 días»);
   · foco: en escritorio, cada pulsable alcanzable con Tab cambia de aspecto al tener el foco (anillo visible).
   Las excepciones intencionadas están en EXCEPCIONES, con su motivo. Sale con código 1 si queda algún fallo. */
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const [, , URL0 = 'http://localhost:8140', MOD = '', OUT = 'auditoria.txt', CASOS_ = '', PANT_ = '', FOTOS = ''] = process.argv;
const { chromium } = createRequire(MOD ? path.join(path.resolve(MOD), 'x.js') : import.meta.url)('playwright-core');
const b = await chromium.launch({ channel: 'msedge' });
const W = { viewport: { width: 1440, height: 900 } }, M = { viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2 };
/* casos: [nombre, contexto, ajustes de aspecto, completo] (completo: recorre todas las lecciones y los 51 generadores × 3) */
const CASOS = [
  ['esc', W, {}, 1], ['mov', M, {}, 1], ['m320', { ...M, viewport: { width: 320, height: 640 } }, {}, 1], ['grande', M, { size: 'grande' }, 1],
  ['osc', { ...W, colorScheme: 'dark' }, {}, 0], ['movosc', { ...M, colorScheme: 'dark' }, {}, 0], ['calma', { ...M, reducedMotion: 'reduce' }, { motion: 'reduce' }, 0]];
const LETRAS = ['mezcla', 'bricolage', 'unbounded', 'syne', 'lexend', 'sistema'], RELIEVES = ['suave', 'equilibrado', 'intenso'], ESQUINAS = ['medias', 'rectas', 'redondas'];
/* lo que es así a propósito: [tipo, patrón del selector o del texto, motivo] */
const EXCEPCIONES = [
  ['solape', /nx-abanico/, 'abanico del repaso rápido: las cartas se montan a propósito, como una baraja abierta; cada una se pulsa por su franja visible y la elegida pasa delante'],
  ['recortado', /nx-abanico/, 'abanico del repaso rápido: las cartas de los lados asoman a propósito por el borde'],
  ['pulsación', /\bp\b > a|\.learn a|li > a|\.small > a|\.fuente a|\.nx-vsub a|a\.ref/, 'enlace dentro de un párrafo: WCAG 2.5.8 exime los destinos en línea con el texto'],
];
const exc = (tipo, sel, txt) => EXCEPCIONES.find(([t, re]) => t === tipo && (re.test(sel) || re.test(txt)));

/* ======================= en la página ======================= */
function audita(o) {
  const vw = innerWidth, vh = innerHeight, out = [], vistos = {};
  const SC = new Map(), S = e => { let z = SC.get(e); if (!z) { z = getComputedStyle(e); SC.set(e, z); } return z; };
  const ruta = e => { const p = []; for (let a = e, i = 0; a && a !== document.body && i < 4; a = a.parentElement, i++) p.unshift(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/).filter(c => !/^(nx-entra|ahora|si|on)$/.test(c)).slice(0, 2).join('.') : '')); return p.join(' > '); };
  const txt = e => (e.innerText || e.textContent || e.getAttribute('aria-label') || e.value || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  let n = +(document.body.dataset.aun || 0); const idde = e => e.dataset.au || (e.dataset.au = ++n);
  const pon = (tipo, e, med, nivel) => { out.push({ tipo, id: idde(e), sel: ruta(e), txt: txt(e), med, nivel: nivel || 'fallo' }); };
  const alfa = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c === 'transparent' ? 0 : 1; const v = m[1].split(/[ ,/]+/).filter(Boolean); return v.length > 3 ? parseFloat(v[3]) : 1; };
  const opac = e => { let x = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) x *= +S(a).opacity; return x; };
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; if (e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false; if (e.closest('[hidden], [inert], .sr-only, .vh')) return false; return opac(e) > .05; };
  const caja = e => { const s = S(e); return s.backgroundImage !== 'none' || alfa(s.backgroundColor) > .05 || parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth) > 0 && alfa(s.borderTopColor) > .05 || s.boxShadow !== 'none' && !/inset/.test(s.boxShadow) && false; };
  const recorta = s => !/visible/.test(s.overflowX) || !/visible/.test(s.overflowY);
  const desplaza = s => /auto|scroll/.test(s.overflowX + s.overflowY);
  const enScrollH = e => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = S(a); if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) return a; } return null; };
  const PUL = 'button, a[href], [role=button], [role=tab], [role=switch], [role=checkbox], [role=radio], [role=option], [role=menuitem], input:not([type=hidden]), select, textarea, summary, .chip, .btn, .opt, .tile, .mt, [tabindex]:not([tabindex="-1"])';
  const pul = e => e.matches(PUL);
  // capa abierta (reproductor, examen, diálogo, cajón, paleta): lo que queda detrás no cuenta
  const capas = [...new Set([...document.body.children, ...document.querySelectorAll('#player, #sdx, .scrim, .nx-cajon, .lvlup, .sheet, .palette')])].filter(x => { const s = S(x); if (!/fixed/.test(s.position) || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; const r = x.getBoundingClientRect(); return r.width * r.height > vw * vh * .55; });
  const capa = capas.length ? capas[capas.length - 1] : null;
  const fijo = x => { for (let a = x; a && a !== document.body; a = a.parentElement) { const s = S(a); if (/fixed|sticky/.test(s.position)) return a; } return null; };
  // la caja visible de un elemento, recortada por sus antepasados con overflow
  const clip = (e, r) => { let x0 = Math.max(r.left, 0), y0 = Math.max(r.top, 0), x1 = Math.min(r.right, vw), y1 = Math.min(r.bottom, vh); for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = S(a); if (!recorta(s) && s.clipPath === 'none') continue; const q = a.getBoundingClientRect(); x0 = Math.max(x0, q.left); y0 = Math.max(y0, q.top); x1 = Math.min(x1, q.right); y1 = Math.min(y1, q.bottom); } return [x0, y0, x1, y1]; };
  const clipA = (e, r) => { let x0 = r.left, x1 = r.right; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = S(a); if (/visible/.test(s.overflowX) && s.clipPath === 'none') continue; const q = a.getBoundingClientRect(); x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); } return { left: x0, right: x1 }; };
  const scAnc = e => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = S(a); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1)) return a; } return null; };
  const metr = {}; const cv = document.createElement('canvas').getContext('2d');
  const cap = s => { const k = s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; if (metr[k]) return metr[k]; cv.font = k; const m = cv.measureText('H'), z = cv.measureText('x'); return metr[k] = { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent, cap: m.actualBoundingBoxAscent, x: z.actualBoundingBoxAscent }; };
  const raiz = capa || document.body;
  const puls = [...raiz.querySelectorAll(PUL)].filter(e => vis(e));
  /* --- A: texto desbordado o cortado --- */
  const rg = document.createRange(), tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: t => t.data.trim() ? 1 : 2 });
  const porEl = new Map();
  for (let t; (t = tw.nextNode());) { const e = t.parentElement; if (!e || e.closest('script, style, noscript, textarea, select, option, svg, .sr-only, .vh, [hidden]')) continue; if (!porEl.has(e)) porEl.set(e, []); porEl.get(e).push(t); }
  const pequeñas = new Map();
  porEl.forEach((ts, e) => {
    if (!vis(e)) return; const s = S(e), fs = parseFloat(s.fontSize);
    // contenedor: la caja más cercana
    let c = e, sc = null; for (; c && c !== document.body; c = c.parentElement) { const cs = S(c); if (desplaza(cs) && (c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1)) { sc = c; break; } if (pul(c) || caja(c) || recorta(cs)) break; }
    if (sc) return; const hs = enScrollH(e);
    const rs = []; ts.forEach(t => { rg.selectNodeContents(t); rs.push(...[...rg.getClientRects()].filter(r => r.width > 0 && r.height > 0)); }); if (!rs.length) return;
    if (fs < 12 && !e.closest('sup, sub')) pequeñas.set(e, fs);
    if (c && c !== document.body) {
      const q = c.getBoundingClientRect(), cs = S(c), bl = parseFloat(cs.borderLeftWidth), br = parseFloat(cs.borderRightWidth), bt = parseFloat(cs.borderTopWidth), bb = parseFloat(cs.borderBottomWidth);
      const L = q.left + bl, R = q.right - br, T = q.top + bt, B = q.bottom - bb; let ex = 0, ey = 0;
      rs.forEach(r => { ex = Math.max(ex, L - r.left, r.right - R); ey = Math.max(ey, T - r.top, r.bottom - B); });
      const tv = Math.max(2, fs * .2);
      if (ex > 1.5 || ey > tv) pon(recorta(cs) ? 'cortado' : 'desborda', e, (ex > 1.5 ? 'sale ' + ex.toFixed(1) + ' px en horizontal' : 'sale ' + ey.toFixed(1) + ' px en vertical') + ' de ' + ruta(c).split(' > ').pop() + ' (' + Math.round(q.width) + '×' + Math.round(q.height) + ')');
    }
    if (!hs) { const rc = rs.map(r => clipA(e, r)).filter(r => r.right > r.left); const fx = rc.length ? Math.max(...rc.map(r => r.right - vw), ...rc.map(r => -r.left)) : 0; if (fx > 1 && !rs.every(r => r.right <= 0 || r.left >= vw)) pon('fuera', e, 'el texto sale ' + fx.toFixed(1) + ' px de la ventana'); }
    if (/ellipsis/.test(s.textOverflow) && e.scrollWidth > e.clientWidth + 1) pon('elipsis', e, 'texto cortado con «…»: ' + e.scrollWidth + ' px en ' + e.clientWidth);
    if (s.webkitLineClamp && s.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1) pon('elipsis', e, 'recorte de líneas (line-clamp ' + s.webkitLineClamp + ')');
  });
  pequeñas.forEach((fs, e) => pon('letra', e, 'letra de ' + fs.toFixed(1) + ' px', 'aviso'));
  /* --- B: centrado de botones, chips, pestañas y píldoras de una línea; iconos con su texto --- */
  puls.forEach(e => {
    if (e.matches('input, select, textarea, a:not(.btn):not(.chip):not([role=button]):not([role=tab]), .opt, .mt, .tile, summary') || e.closest('.learn, p')) return;
    const s = S(e), r = e.getBoundingClientRect();
    const pl = parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth), pr = parseFloat(s.paddingRight) + parseFloat(s.borderRightWidth), pt = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth), pb = parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth);
    const cb = { l: r.left + pl, r: r.right - pr, t: r.top + pt, b: r.bottom - pb };
    const ts = [], ics = [], cajas = []; const w2 = document.createTreeWalker(e, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let libre = true;
    for (let x; (x = w2.nextNode());) {
      if (x.nodeType === 1) { let ab = false; for (let a = x; a && a !== e; a = a.parentElement) if (/absolute|fixed/.test(S(a).position)) ab = true; if (ab) continue; if (x.closest('svg') && !x.matches('svg')) continue; if (x.textContent.trim() && caja(x) && vis(x)) { const q = x.getBoundingClientRect(); if (q.width < e.getBoundingClientRect().width * .7) cajas.push(q); } if ((x.matches('svg, img') || !x.textContent.trim() && !x.children.length && (caja(x) || ['::before', '::after'].some(ps => { const z = getComputedStyle(x, ps); return z.content && z.content !== 'none' && z.content !== 'normal' && z.display !== 'none'; }))) && vis(x) && !x.closest('[hidden]')) { const q = x.getBoundingClientRect(); if (q.width > 2 && q.height > 2) ics.push(q); } continue; }
      if (!x.data.trim()) continue; const pe = x.parentElement; if (!pe || pe.closest('svg') || !vis(pe)) continue; let abs = false; for (let a = pe; a && a !== e; a = a.parentElement) if (/absolute|fixed/.test(S(a).position)) abs = true; if (abs) continue;
      rg.selectNodeContents(x); const q = [...rg.getClientRects()].filter(z => z.width > 0); if (!q.length) continue; ts.push({ q, s: S(pe) });
    }
    if (!ts.length && !ics.length) return;
    const qs = ts.flatMap(z => z.q); const lineas = new Set(qs.map(z => Math.round((z.top + z.bottom) / 2 / 6))).size;
    const top0 = Math.min(...qs.map(z => z.top)); const unaLinea = qs.every(z => z.top < top0 + Math.max(...ts.map(t => parseFloat(t.s.fontSize))) * .6);
    if (!unaLinea) return;
    const pseudo = ['::before', '::after'].some(p => { const ps = getComputedStyle(e, p); return ps.content && ps.content !== 'none' && ps.content !== 'normal' && !/absolute|fixed/.test(ps.position) && ps.display !== 'none'; });
    // centro óptico vertical: de la línea base a la altura de las mayúsculas, en la letra principal
    let yc = null, xs0 = Infinity, xs1 = -Infinity;
    ts.forEach(({ q, s: ts2 }) => { const m = cap(ts2); q.forEach(z => { const base = z.top + (z.height - (m.asc + m.desc)) / 2 + m.asc; const c0 = base - m.cap / 2; yc = yc == null ? c0 : yc; xs0 = Math.min(xs0, z.left); xs1 = Math.max(xs1, z.right); }); });
    ics.concat(cajas).forEach(q => { xs0 = Math.min(xs0, q.left); xs1 = Math.max(xs1, q.right); });
    const ycb = (cb.t + cb.b) / 2, xcb = (cb.l + cb.r) / 2;
    const tl = Math.min(...qs.map(z => z.top)), tb = Math.max(...qs.map(z => z.bottom)), apila = ics.some(q => q.bottom <= tl + 1 || q.top >= tb - 1);
    if (apila && qs.length) { const g0 = Math.min(tl, ...ics.map(q => q.top)), g1 = Math.max(tb, ...ics.map(q => q.bottom)); yc = (g0 + g1) / 2; ics.length = 0; }
    if (yc != null && cb.b - cb.t > 4) { const dy = yc - ycb; if (Math.abs(dy) > (o.umbral || 2)) pon('centrado-v', e, 'texto ' + (dy > 0 ? 'bajo' : 'alto') + ' ' + Math.abs(dy).toFixed(1) + ' px (caja ' + Math.round(r.width) + '×' + Math.round(r.height) + ')'); }
    const centra = s.textAlign === 'center' || /flex|grid/.test(s.display) && /center/.test(s.justifyContent + ' ' + s.justifyItems);
    if (centra && !pseudo && libre && isFinite(xs0)) { const dx = (xs0 + xs1) / 2 - xcb; if (Math.abs(dx) > 2 && xs1 - xs0 < cb.r - cb.l - 1) pon('centrado-h', e, 'contenido desplazado ' + dx.toFixed(1) + ' px a la ' + (dx > 0 ? 'derecha' : 'izquierda')); }
    if (yc != null) ics.forEach(q => { const d = (q.top + q.bottom) / 2 - yc; if (Math.abs(d) > 2 && q.height < 40) pon('icono', e, 'icono ' + (d > 0 ? 'bajo' : 'alto') + ' ' + Math.abs(d).toFixed(1) + ' px respecto al texto'); });
  });
  /* --- C: solapes y pulsables tapados; D: fuera de la ventana o recortados; E: tamaño de pulsación --- */
  const rects = puls.map(e => { const r = e.getBoundingClientRect(), [a, b2, c, d] = clip(e, r); return [e, r, { left: a, top: b2, right: c, bottom: d }]; });
  for (let i = 0; i < rects.length; i++) {
    const [e, r] = rects[i];
    if (r.bottom < 0 || r.top > vh) continue;
    const rv = rects[i][2]; for (let j = i + 1; j < rects.length; j++) { const [f, , q] = rects[j]; if (e.contains(f) || f.contains(e) || e.control === f || f.control === e || q.bottom < 0 || q.top > vh || fijo(e) !== fijo(f) || scAnc(e) !== scAnc(f)) continue;
      const w = Math.min(rv.right, q.right) - Math.max(rv.left, q.left), h = Math.min(rv.bottom, q.bottom) - Math.max(rv.top, q.top);
      if (w > 2 && h > 2 && S(e).pointerEvents !== 'none' && S(f).pointerEvents !== 'none') pon('solape', e, 'se cruza ' + w.toFixed(0) + '×' + h.toFixed(0) + ' px con ' + ruta(f).split(' > ').slice(-2).join(' > ') + ' «' + txt(f).slice(0, 24) + '»'); }
    // tapado
    const [x0, y0, x1, y1] = clip(e, r);
    if (x1 - x0 > 2 && y1 - y0 > 2) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, h = document.elementFromPoint(cx, cy);
      const ok = h && (h === e || e.contains(h) || h.contains(e) || h.control === e || e.labels && [...e.labels].some(l => l.contains(h)) || h.closest('label') && h.closest('label').control === e);
      if (o.dbg && txt(e).includes(o.dbg)) out.push({ tipo: 'dbg', sel: ruta(e), txt: txt(e), med: 'sy ' + Math.round(scrollY) + ' r ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' c ' + Math.round(cy) + ' h ' + (h ? ruta(h).split(' > ').slice(-2).join(' > ') : '-') + ' ok ' + ok });
      const k = idde(e); vistos[k] = vistos[k] || { ok: 0, mal: null }; if (ok) vistos[k].ok = 1; else if (!(capa && !capa.contains(e)) && !(h && h.closest('[role=dialog], [role=alertdialog], .scrim, .lvlup, .toast, #toast, [aria-live]'))) { const fx = h && fijo(h); vistos[k].mal = vistos[k].mal || { sel: ruta(e), txt: txt(e), por: h ? ruta(h).split(' > ').slice(-2).join(' > ') + (fx ? ' (fijo)' : '') : 'nada' }; } }
    // fuera de la ventana / recortado por su contenedor
    if (!enScrollH(e) && !(r.right <= 0 || r.left >= vw)) { const ra = clipA(e, r), fx = ra.right > ra.left ? Math.max(ra.right - vw, -ra.left) : 0; if (fx > 1) pon('fuera', e, 'sale ' + fx.toFixed(1) + ' px de la ventana'); }
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = S(a); if (!recorta(s)) continue; if (desplaza(s) && (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 1)) break; const q = a.getBoundingClientRect(); const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (w > 0 && h > 0 && w * h < r.width * r.height * .92) pon('recortado', e, 'su contenedor ' + ruta(a).split(' > ').pop() + ' deja ver ' + Math.round(w * h / (r.width * r.height) * 100) + ' %'); break; }
    if (o.tactil && !(e.matches('input[type=range]'))) { const inl = e.matches('a') && /inline$/.test(S(e).display) && e.parentElement && (e.parentElement.textContent.trim().length > e.textContent.trim().length + 3);
      const lb = e.matches('input') && e.closest('label'), rr = lb ? lb.getBoundingClientRect() : r;
      if (!inl) { const m = Math.min(rr.width, rr.height); if (m < 24) pon('pulsación', e, Math.round(rr.width) + '×' + Math.round(rr.height) + ' px (< 24)'); else if (m < 40 && !(e.matches('.chip, .nx-ch') && r.height >= 32)) pon('pulsación', e, Math.round(rr.width) + '×' + Math.round(rr.height) + ' px (< 40)', 'aviso'); } }
  }
  /* --- textos mal formados --- */
  const tw3 = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: t => t.data.trim() ? 1 : 2 });
  for (let t; (t = tw3.nextNode());) { const e = t.parentElement; if (!e || e.closest('script, style, code, pre, kbd, samp, textarea, .term, .termline, .tout, .t-term, .terminal, [class*="term"], .cmd, .mono') || !vis(e)) continue; const d = t.data;
    let m = d.match(/\b(undefined|NaN|null)\b|\[object Object\]/); if (m && !/[-\/]$/.test(d.slice(0, m.index))) pon('texto', e, 'se ve «' + m[0] + '»');
    m = d.match(/&(lt|gt|amp|quot|#\d+);|<\/?(b|i|em|strong|br|span|div|p|code|small|sup|sub)\b[^>]*>/); if (m) pon('texto', e, 'etiqueta o entidad escapada visible: «' + m[0] + '»');
    m = d.match(/(^|[^\d,.])1 (días|preguntas|lecciones|minutos|veces|puntos|errores|fallos|aciertos|respuestas|temas|partes|tipos|ejercicios|problemas|apartados|horas|semanas|tarjetas|cortas|unidades|intentos|sesiones|vídeos|segundos|repasos|elementos)\b/); if (m) pon('texto', e, 'plural con 1: «' + m[0].trim() + '»'); }
  /* --- scroll horizontal de la página --- */
  const sw = document.scrollingElement.scrollWidth; if (sw > vw + 1) { const c = [...document.body.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.right > vw + 1 && r.width > 0 && !enScrollH(e) && S(e).position !== 'fixed'; }).sort((a, b2) => b2.getBoundingClientRect().right - a.getBoundingClientRect().right)[0]; if (c) pon('scroll-h', c, 'la página mide ' + sw + ' px de ancho en ' + vw); else out.push({ tipo: 'scroll-h', id: 'doc', sel: 'html', txt: '', med: 'la página mide ' + sw + ' px de ancho en ' + vw, nivel: 'fallo' }); }
  document.body.dataset.aun = n;
  return { out, vistos };
}
/* foco: el elemento enfocado cambia de aspecto (anillo, sombra, borde o fondo) respecto a sin foco */
function foco() {
  const e = document.activeElement; if (!e || e === document.body) return null;
  const objetivo = (() => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width >= 2 && r.height >= 2 && +s.opacity > .05) return e; return (e.labels && e.labels[0]) || e.closest('label') || e.parentElement; })();
  const lee = x => { const s = getComputedStyle(x), a = getComputedStyle(x, '::after'), bf = getComputedStyle(x, '::before'); return [s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 ? s.outlineColor + s.outlineWidth + s.outlineOffset : '', s.boxShadow, s.borderColor, s.backgroundColor, s.backgroundImage, a.boxShadow + a.outlineStyle + a.opacity + a.borderColor, bf.boxShadow + bf.outlineStyle + bf.opacity, x.getAttribute('class'), x.parentElement && x.parentElement.getAttribute('class'), [...x.querySelectorAll('*')].slice(0, 12).map(c => { const z = getComputedStyle(c); return z.strokeWidth + z.fill + z.opacity + z.outlineStyle + z.boxShadow; }).join()].join('|'); };
  const con = lee(objetivo), anillo = getComputedStyle(objetivo).outlineStyle !== 'none' && parseFloat(getComputedStyle(objetivo).outlineWidth) >= 1;
  const ruta = x => { const p = []; for (let a = x, i = 0; a && a !== document.body && i < 4; a = a.parentElement, i++) p.unshift(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); return p.join(' > '); };
  const info = { sel: ruta(e), txt: (e.innerText || e.getAttribute('aria-label') || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 50), id: e.dataset.au || '' };
  const tr = document.createElement('style'); tr.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(tr);
  e.blur(); const sin = lee(objetivo); e.focus({ focusVisible: true, preventScroll: true }); tr.remove();
  info.ok = anillo || con !== sin; return info;
}
/* responde el paso actual del reproductor (bien, o mal si se pide); devuelve el tipo o null */
async function pasoPlayer(mal) {
  const inner = document.querySelector('#pInner'), nx = document.querySelector('#pNext'); if (!inner || document.querySelector('#player').hidden) return 'cerrado';
  if (inner.querySelector('.result')) return 'fin';
  if (nx && !nx.disabled) { nx.click(); return 'sigue'; }
  const demo = [...inner.querySelectorAll('.btn')].find(x => /Ejecutar|Paso siguiente|Siguiente paso|Ver el siguiente/.test(x.textContent) && !x.disabled); if (demo) { demo.click(); return 'demo'; }
  const s = SA.cur(); if (!s) return null; const T = s.type || (s.o ? 'mc' : 'fill'); const ev = (x, k) => x.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const btn = t => [...inner.querySelectorAll('.btn')].find(x => x.textContent.trim() === t);
  if (T === 'mc' || T === 'tf') { let a = T === 'tf' ? (s.a ? 0 : 1) : s.a; if (mal) a = T === 'tf' ? 1 - a : (a + 1) % (s.o ? s.o.length : 2); const o = [...inner.querySelectorAll('.opt')].find(x => +x.dataset.i === a); if (o) o.click(); }
  else if (T === 'multi') { const bs = [...inner.querySelectorAll('.opt')]; (mal ? [s.o.findIndex((_, i) => !s.a.includes(i))] : s.a).forEach(i => { const o = bs.find(x => +x.dataset.i === i); if (o) o.click(); }); const c = btn('Comprobar'); if (c) c.click(); }
  else if (T === 'fill') { [...inner.querySelectorAll('.blank input')].forEach((inp, k) => { inp.value = mal ? 'zz' : s.blanks[k].a[0]; inp.dispatchEvent(new Event('input', { bubbles: true })); }); const c = btn('Comprobar'); if (c) c.click(); }
  else if (T === 'order') { const bank = inner.querySelectorAll('.tiles')[1]; const ord = s.items.map((_, i) => i); if (mal) ord.reverse(); ord.forEach(i => { const x = [...bank.querySelectorAll('.tile')].find(y => +y.dataset.i === i); if (x) x.click(); }); const c = btn('Comprobar'); if (c) c.click(); }
  else if (T === 'match') { const cols = inner.querySelectorAll('.match .col'); s.pairs.forEach((p, i) => { cols[0].children[i].click(); const tmp = document.createElement('div'); tmp.innerHTML = p[1]; const r = [...cols[1].children].find(x => x.innerHTML === tmp.innerHTML && !x.classList.contains('done')); if (r) r.click(); }); }
  else if (T === 'cmd') { const inp = inner.querySelector('.blank input'); inp.value = mal ? 'ls -z' : s.s; ev(inp, 'Enter'); }
  else if (T === 'term') { const inp = inner.querySelector('.termline input'); if (!inp) return null; for (const c of (mal ? ['xyz'] : []).concat(s.sol)) { inp.value = c; ev(inp, 'Enter'); await new Promise(r => setTimeout(r, 30)); } }
  else return null;
  return T;
}

/* ======================= recorrido ======================= */
const fallos = [], avisos = [], errores = [], hechas = [], FOTOG = new Set();
const T = (v, o) => p => p.evaluate(([v, o]) => TEOUI.ir(v, o), [v, o || {}]);
const P = v => p => p.evaluate(v => { const m = document.querySelector('.mundo [data-m=pr]'); if (m && m.getAttribute('aria-pressed') !== 'true') m.click(); SA.go(v); const bk = [...document.querySelectorAll('#v-' + v + ' .linkbtn, #v-' + v + ' .btn.ghost')].find(x => /^← Todos/.test(x.textContent.trim())); if (bk) { bk.click(); SA.go(v); } }, v);
const espera = ms => new Promise(r => setTimeout(r, ms));
async function cierra(p) {
  await p.keyboard.press('Escape').catch(() => {}); await espera(150);
  for (let i = 0; i < 3; i++) {
    const h = await p.evaluate(() => { const v = x => x && !x.hidden && getComputedStyle(x).display !== 'none'; if (v(document.querySelector('#player'))) { document.querySelector('#pClose').click(); return 1; } if (v(document.querySelector('#sdx'))) { const x = document.querySelector('#sdx [data-a=exit]'); if (x) x.click(); return 2; } const sc = document.querySelector('.scrim'); if (sc) { const b = [...sc.querySelectorAll('.btn')].find(x => /Salir|Cerrar|Abandonar|Sí|Descartar|Terminar/.test(x.textContent)) || sc.querySelector('.btn'); if (b) b.click(); else sc.click(); return 3; } const cj = document.querySelector('.nx-cajon:not([hidden]) .nx-cajon-x'); if (cj) { cj.click(); return 4; } return 0; });
    if (!h) break; await espera(250);
  }
}
async function mide(p, cn, pn, o) {
  if (PANT_ && !PANT_.split(',').some(q => pn.startsWith(q))) return;
  await p.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect && a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) { /* */ } }));
  await espera(60);
  const info = await p.evaluate(() => { const v = innerHeight; const S = x => getComputedStyle(x); const capas = [...new Set([...document.body.children, ...document.querySelectorAll('#player, #sdx, .scrim, .nx-cajon, .lvlup, .sheet, .palette')])].filter(x => /fixed/.test(S(x).position) && S(x).display !== 'none' && S(x).visibility !== 'hidden' && x.getBoundingClientRect().width * x.getBoundingClientRect().height > innerWidth * v * .55); const raiz = capas.length ? capas[capas.length - 1] : null;
    let sc = document.scrollingElement; if (raiz) { const c = [raiz, ...raiz.querySelectorAll('*')].filter(x => /auto|scroll/.test(S(x).overflowY) && x.scrollHeight > x.clientHeight + 20).sort((a, b) => b.clientHeight - a.clientHeight)[0]; const de = document.scrollingElement; sc = c || (!raiz.closest('#player, #sdx, .scrim') && de.scrollHeight > v + 20 ? de : null); }
    if (sc) sc.setAttribute('data-ausc', 1); return sc ? { alto: sc.scrollHeight, vh: sc === document.scrollingElement ? v : sc.clientHeight } : null; });
  const ys = [0]; if (info) { const mx = info.alto - info.vh; for (let y = Math.round(info.vh * .8); y < mx && ys.length < 30; y += Math.round(info.vh * .8)) ys.push(y); if (mx > 4) ys.push(mx); }
  const res = new Map(), vistos = {};
  for (const y of ys) {
    if (info) { await p.evaluate(y => { const s = document.querySelector('[data-ausc]'); if (s === document.documentElement || s === document.body || !s) scrollTo(0, y); else s.scrollTop = y; }, y); await espera(ys.length > 1 ? 160 : 40); }
    const r = await p.evaluate(audita, { tactil: !!o.hasTouch, umbral: +process.env.AU_UMBRAL || 2, dbg: process.env.AU_DBG || '' });
    if (process.env.AU_DBG) r.out.filter(f => f.tipo === 'dbg').forEach(f => console.error('DBG', y, f.med)); r.out = r.out.filter(f => f.tipo !== 'dbg');
    r.out.forEach(f => { const k = f.tipo + '|' + f.sel + '|' + f.txt; if (!res.has(k)) res.set(k, f); });
    Object.entries(r.vistos).forEach(([k, v]) => { const a = vistos[k] || (vistos[k] = { ok: 0, mal: null }); a.ok |= v.ok; a.mal = a.mal || v.mal; });
  }
  await p.evaluate(() => { const s = document.querySelector('[data-ausc]'); if (s) { if (s === document.documentElement || s === document.body) scrollTo(0, 0); else s.scrollTop = 0; s.removeAttribute('data-ausc'); } });
  // segunda oportunidad: lo que no se vio libre en ninguna posición se centra en la ventana y se vuelve a mirar
  for (const [k, v] of Object.entries(vistos)) if (!v.ok && v.mal && info) {
    v.ok = await p.evaluate(k => { const e = document.querySelector('[data-au="' + k + '"]'); if (!e) return 0; e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === e || e.contains(h) || h.contains(e) || h.closest('label') && h.closest('label').control === e) ? 1 : 0; }, k).catch(() => 0);
  }
  Object.values(vistos).forEach(v => { if (!v.ok && v.mal) res.set('tapado|' + v.mal.sel + '|' + v.mal.txt, { tipo: 'tapado', sel: v.mal.sel, txt: v.mal.txt, med: 'en su centro está ' + v.mal.por, nivel: 'fallo' }); });
  let nf = 0, nuevo = false;
  res.forEach(f => { const x = exc(f.tipo, f.sel, f.txt); const it = { caso: cn, pant: pn, ...f }; if (x) { it.nivel = 'intencionado'; it.motivo = x[2]; } if (it.nivel === 'fallo') { fallos.push(it); nf++; const g = cn + '|' + f.tipo + '|' + f.sel.split(' > ').slice(-2).join(' > '); if (!FOTOG.has(g)) { FOTOG.add(g); nuevo = true; } } else avisos.push(it); });
  if (FOTOS && (nuevo || process.env.AU_FOTOS === 'todas') && process.env.AU_FOTOS !== '0') { const f = path.join(FOTOS, (cn + '-' + pn).replace(/[^\w.-]+/g, '_') + '.png'); if (!fs.existsSync(f)) await p.screenshot({ path: f }).catch(() => {}); }
  hechas.push(cn + ' ' + pn + ' ' + nf);
}
async function focoTab(p, cn, pn) {
  if (PANT_ && !PANT_.split(',').some(q => pn.startsWith(q))) return;
  await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); scrollTo(0, 0); });
  const vistos = new Set();
  for (let i = 0; i < 45; i++) { await p.keyboard.press('Tab'); await espera(40); const f = await p.evaluate(foco); if (!f) continue; const k = f.sel + '|' + f.txt; if (vistos.has(k)) break; vistos.add(k); if (!f.ok) fallos.push({ caso: cn, pant: pn, tipo: 'foco', sel: f.sel, txt: f.txt, med: 'sin cambio visible al recibir el foco', nivel: 'fallo' }); }
  await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
}
/* pantallas: [nombre, cómo llegar, foco con Tab (escritorio)] */
const ej = k => async p => { await T('ejercicios')(p); await p.waitForSelector('.t-gen'); await p.locator('.t-gen').nth(k).click(); await espera(500); };
const PANT = [
  ['te-inicio', T('inicio'), 1], ['te-plan', T('plan'), 1], ['te-creditos', T('creditos')], ['te-test', T('test'), 1], ['te-simulacro', T('simulacro'), 1], ['te-cortas', T('cortas'), 1], ['te-repaso', T('repaso', { ts: [7] }), 1],
  ['pr-inicio', P('inicio'), 1], ['pr-ruta', P('ruta'), 1], ['pr-practicar', P('practicar'), 1], ['pr-tarjetas', P('tarjetas'), 1], ['pr-repaso', P('repaso')], ['pr-resueltas', P('resueltas')], ['pr-parcial3', P('parcial3'), 1], ['pr-parcial4', P('parcial4'), 1], ['pr-chuleta', P('chuleta')], ['pr-ajustes', P('ajustes'), 1],
];
async function visita(p, cn, o, completo) {
  const go = async (pn, fn, conFoco) => { if (PANT_ && !PANT_.split(',').some(q => pn.startsWith(q))) return; try { await fn(p); await espera(700); await mide(p, cn, pn, o); if (conFoco && !o.hasTouch) await focoTab(p, cn, pn); } catch (e) { errores.push(cn + ' ' + pn + ': no se pudo recorrer: ' + e.message.split('\n')[0]); } await cierra(p); };
  for (const [pn, fn, f] of PANT) await go(pn, fn, f);
  // teoría: los 10 temas en Lecciones y en Vídeo
  for (let t = 1; t <= 10; t++) {
    await go('te-tema' + t + '-lecciones', async p => { await T('tema', { t })(p); await p.waitForSelector('.t-lvcab'); await p.evaluate(() => { const b = document.querySelector('.nx-segv [data-k="l"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }); }, t === 9);
    await go('te-tema' + t + '-video', async p => { await T('tema', { t })(p); await p.waitForSelector('.t-lvcab'); await p.click('.nx-segv [data-k="v"]'); await espera(700); }, t === 1);
    await p.evaluate(t => { const v = TEOUI.T().vmod; if (v) v[t] = 'l'; }, t);
  }
  // vídeos: reproductor con y sin mp4, fijación (test y cortas), parte hecha
  await go('te-video-mp4', async p => { await T('video', { t: 1, n: 1 })(p); await espera(1500); }, 1);
  await go('te-video-sinmp4', async p => { await T('video', { t: 1, n: 2 })(p); await espera(900); });
  await go('te-video-fijtest', async p => { await T('video', { t: 1, n: 2 })(p); await espera(700); await p.click('.nx-vacc .btn:text-is("Ir a las preguntas")'); await p.waitForSelector('#player:not([hidden]) #pInner .opt'); });
  await go('te-video-fijtest-resp', async p => { await T('video', { t: 1, n: 2 })(p); await espera(700); await p.click('.nx-vacc .btn:text-is("Ir a las preguntas")'); await p.waitForSelector('#player:not([hidden]) #pInner .opt'); await p.evaluate(pasoPlayer, true); await espera(400); });
  for (const [k, acc] of [['veredicto', 'v'], ['modelo', 'm'], ['final', 'f']]) await go('te-video-fijcorta-' + k, async p => { await T('vfij', { t: 1, n: 1 })(p); await espera(900); await p.evaluate(async acc => {
    const q = s => document.querySelector(s), w = ms => new Promise(r => setTimeout(r, ms)); const bt = t => [...document.querySelectorAll('#v-teoria .btn, #v-teoria button')].find(x => x.textContent.trim().startsWith(t));
    for (let i = 0; i < 4; i++) { const f = bt('Falsa'); if (f) f.click(); await w(150); if (acc === 'v') return; const ta = q('#v-teoria textarea'); if (ta) { ta.value = 'Justificación de prueba lo bastante larga para que cuente como hecha en la autoevaluación.'; ta.dispatchEvent(new Event('input', { bubbles: true })); } const c = bt('Comparar'); if (c) c.click(); await w(300); if (acc === 'm') return; const a = [...document.querySelectorAll('#v-teoria .nx-vcor button, #v-teoria .t-auto button, #v-teoria .seg button')].find(x => /Bien|La tengo|Sí/.test(x.textContent)) || bt('Bien'); if (a) a.click(); await w(250); const s = bt('Siguiente') || bt('Seguir'); if (s) s.click(); await w(300); if (q('.nx-vfin')) return; } }, acc); await espera(500); }, k === 'modelo');
  await go('te-video-hecha', async p => { await p.evaluate(() => { const v = TEOUI.T().vid || (TEOUI.T().vid = {}); v['1-1'] = { r: [[0, 12]], f: 1, t: 0, q: { ok: 2, tot: 2 }, c: { ok: 2, tot: 2 }, cr: SA.ui.DAY() }; }); await T('tema', { t: 1 })(p); await p.click('.nx-segv [data-k="v"]'); await espera(600); });
  // test 5/10/20/40
  for (const n of [5, 10, 20, 40]) await go('te-test' + n, async p => { await p.evaluate(n => TEOUI.testRapido([3], n), n); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); }, n === 10);
  await go('te-test-resp-mal', async p => { await p.evaluate(() => TEOUI.testRapido([4], 5)); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); await p.evaluate(pasoPlayer, true); await espera(300); });
  await go('te-test-fin', async p => { await p.evaluate(() => TEOUI.testRapido([2], 5)); await p.waitForSelector('#player:not([hidden]) #pInner .opt', { timeout: 15000 }); for (let i = 0; i < 40; i++) { const r = await p.evaluate(pasoPlayer, i % 3 === 0); if (r === 'fin' || r === 'cerrado' || r == null) break; await espera(120); } }, 1);
  // simulacro completo y solo test: en curso, confirmación, resultado
  for (const k of ['c', 't']) {
    const abre = async p => { await p.evaluate(k => TEOUI.nuevo(k, [1, 4, 6]), k); await espera(1500); };
    await go('te-sim' + k + '-curso', abre, 1);
    await go('te-sim' + k + '-curso-resp', async p => { await abre(p); await p.evaluate(() => { const o = document.querySelector('#v-teoria .opt'); if (o) o.click(); }); await espera(300); await p.evaluate(() => scrollTo(0, document.scrollingElement.scrollHeight)); await espera(300); });
    await go('te-sim' + k + '-confirma', async p => { await abre(p); await p.evaluate(() => TEOUI.entrega()); await espera(500); }, 1);
    await go('te-sim' + k + '-resultado', async p => { await abre(p); await p.evaluate(() => TEOUI.entrega()); await espera(400); const c = p.locator('.scrim .btn:has-text("Entregar")'); if (await c.count()) await c.first().click(); await espera(1400); }, 1);
  }
  // cortas: veredicto, justificación, modelo, autoevaluación
  for (const [k, n] of [['veredicto', 1], ['justifica', 2], ['modelo', 3], ['auto', 4]]) await go('te-corta-' + k, async p => { await T('corta', { id: 'v4-02' })(p); await espera(900); await p.evaluate(async n => {
    const w = ms => new Promise(r => setTimeout(r, ms)), bt = t => [...document.querySelectorAll('#v-teoria button')].find(x => x.textContent.trim().startsWith(t));
    const f = bt('Verdadera'); if (f) f.click(); await w(150); if (n === 1) return; const ta = document.querySelector('#v-teoria textarea'); if (ta) { ta.value = 'Mi justificación: el turno rotatorio reparte la unidad de proceso por cuantos y la espera depende del número de procesos.'; ta.dispatchEvent(new Event('input', { bubbles: true })); } if (n === 2) return; const c = bt('Comparar'); if (c) c.click(); await w(400); if (n === 3) return; const a = [...document.querySelectorAll('#v-teoria button')].find(x => /^(Bien|Regular|Mal|La tengo)/.test(x.textContent.trim())); if (a) a.click(); await w(400); }, n); await espera(400); }, k === 'modelo');
  // ejercicios: lista con cada filtro de tema y cada dificultad
  for (const f of [1, 2, 3]) await go('te-ej-lista-d' + f, async p => { await p.evaluate(f => { TEOUI.T().cfg.dif = f; }, f); await T('ejercicios')(p); await p.waitForSelector('.t-gen'); }, f === 2);
  const temasEj = await p.evaluate(async () => { await new Promise(r => { TEOUI.ir('ejercicios'); setTimeout(r, 900); }); return [...document.querySelectorAll('.nx-ej-fil .chip')].map(b => +b.dataset.t).filter(Boolean); }).catch(() => []);
  for (const t of temasEj) await go('te-ej-filtro-t' + t, async p => { await T('ejercicios')(p); await p.waitForSelector('.t-gen'); await p.click('.nx-ej-fil .chip[data-t="' + t + '"]'); await espera(400); await p.evaluate(() => document.querySelectorAll('.nx-ej-res').forEach(d => d.open = true)); });
  // generadores: cada uno en Fácil, Media y Difícil (abrir, mal, bien, el método)
  const gens = await p.evaluate(async () => { await new Promise(r => { TEOUI.ir('ejercicios'); setTimeout(r, 900); }); return [...new Set([...document.querySelectorAll('.t-gen')].map(b => b.dataset.g))]; }).catch(() => []);
  for (const g of gens) for (const f of (completo ? [1, 2, 3] : [2])) {
    const abre = async p => { await p.evaluate(([g, f]) => { TEOUI.T().cfg.dif = f; TEOUI.ir('ejercicio', { x: TEOUI.nuevoEj(g, f) }); }, [g, f]); await p.waitForSelector('.nx-ej-hoja'); await espera(250); };
    const nm = 'ej-' + g + '-d' + f;
    await go(nm, abre, g === gens[0] && f === 2);
    await go(nm + '-mal', async p => { await abre(p); await p.waitForSelector('.nx-comprobar', { timeout: 6000 }); await p.evaluate(() => { document.querySelectorAll('.nx-ej-hoja .blank input').forEach(i => { i.value = '0'; i.dispatchEvent(new Event('input', { bubbles: true })); }); document.querySelector('.nx-comprobar').click(); }); await p.waitForSelector('.nx-veredicto', { timeout: 5000 }); await espera(300); });
    await go(nm + '-bien', async p => { await abre(p); await p.waitForSelector('.nx-comprobar', { timeout: 6000 }); await p.evaluate(() => { const R = TEOUI.ruta(), e = TEOUI.ejDe(R.x), s = TEOUI.corrigeEj(e, {}).sol; document.querySelectorAll('.nx-ej-hoja .blank input').forEach((i, k) => { i.value = String(s[k]).replace(/^✓ /, ''); i.dispatchEvent(new Event('input', { bubbles: true })); }); document.querySelector('.nx-comprobar').click(); }); await p.waitForSelector('.nx-veredicto', { timeout: 5000 }); await espera(300); });
    if (f === 2 || !completo) await go(nm + '-metodo', async p => { await abre(p); const mb = p.locator('.nx-metodo-b'); if (await mb.count()) { await mb.click(); await espera(500); } });
  }
  // repaso rápido (abanico), trayecto de T3 y puertas Prácticas ↔ Teoría
  await go('te-repaso-abanico', async p => { await T('repaso', { ts: [4] })(p); await espera(600); await p.evaluate(() => { const b = [...document.querySelectorAll('#v-teoria button')].find(x => /Empezar|Abanico|Repasar/.test(x.textContent)); if (b) b.click(); }); await espera(700); });
  await go('pu-a-practicas', async p => { await T('inicio')(p); await p.click('.mundo [data-m=pr]'); await espera(1200); });
  await go('pu-a-teoria', async p => { await p.click('.mundo [data-m=te]'); await espera(1200); });
  // prácticas: paleta, nivel, bienvenida, examen, tarjeta girada, toast
  await go('pr-paleta', async p => { await P('inicio')(p); await espera(400); await p.keyboard.press('Control+k'); await p.keyboard.type('fork'); await espera(400); });
  await go('pr-nivel', async p => { await P('ajustes')(p); await espera(500); await p.locator('#setPlace').click(); await espera(600); });
  await go('pr-bienvenida', async p => { await P('ajustes')(p); await espera(500); await p.locator('#setOnb').click(); await espera(600); }, 1);
  await go('pr-tarjeta-girada', async p => { await P('tarjetas')(p); await espera(500); await p.evaluate(() => { const c = document.querySelector('#v-tarjetas .fc, #v-tarjetas .card3d, #v-tarjetas .flip, #v-tarjetas [class*="card"]'); if (c) c.click(); }); await espera(600); });
  await go('pr-toast', async p => { await P('inicio')(p); await p.evaluate(() => SA.ui.toast('Meta diaria cumplida. Racha: 1 día.')); await espera(400); });
  await go('pr-examen', async p => { await P('practicar')(p); await espera(600); await p.locator('#v-practicar .mode:has-text("Examen tipo test")').click(); await espera(800); const x = p.locator('#v-practicar .btn.acc:has-text("Empezar")').first(); if (await x.count()) await x.click(); await espera(900); }, 1);
  await go('pr-examen-resp', async p => { await P('practicar')(p); await espera(600); await p.locator('#v-practicar .mode:has-text("Examen tipo test")').click(); await espera(800); const x = p.locator('#v-practicar .btn.acc:has-text("Empezar")').first(); if (await x.count()) await x.click(); await espera(900); await p.evaluate(() => { const o = document.querySelectorAll('#sdx .opt')[1]; if (o) o.click(); }); await espera(300); });
  await go('pr-examen-resultado', async p => { await P('practicar')(p); await espera(600); await p.locator('#v-practicar .mode:has-text("Examen tipo test")').click(); await espera(800); const x = p.locator('#v-practicar .btn.acc:has-text("Empezar")').first(); if (await x.count()) await x.click(); await espera(900);
    await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); for (let g = 0; g < 200 && SA.ex.run(); g++) { const r = SA.ex.run(), id = r.ids[r.cur], q = SA.Q[id]; if (!(r.ans[id] != null || r.done[id]) && q.o) { const o = [...document.querySelectorAll('#sdQ .opt')].find(b => +b.dataset.i === (Array.isArray(q.a) ? q.a[0] : q.type === 'tf' ? (q.a ? 0 : 1) : q.a)); if (o) o.click(); await w(30); const c = document.querySelector('#exChk'); if (c && !c.disabled) c.click(); } if (r.cur < r.ids.length - 1 && document.querySelector('#sdNext')) { document.querySelector('#sdNext').click(); await w(30); } else { const s = document.querySelector('[data-a=send]'); if (s) s.click(); await w(200); const c = document.querySelector('.sdconf .btn.acc'); if (c) c.click(); await w(600); break; } } }); await espera(900); }, 1);
  // otros modos de Practicar (cada tarjeta de modo, abierta)
  const modos = await p.evaluate(async () => { SA.go('practicar'); await new Promise(r => setTimeout(r, 600)); return [...document.querySelectorAll('#v-practicar .mode')].map(m => m.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)); }).catch(() => []);
  for (let i = 0; i < modos.length; i++) await go('pr-modo' + (i + 1), async p => { await P('practicar')(p); await espera(500); await p.locator('#v-practicar .mode').nth(i).click(); await espera(900); });
  // lecciones paso a paso: teoría (90) y prácticas (P01–P11); en los casos ligeros, la primera de cada tema/unidad
  const lecs = await p.evaluate(async () => { const t = []; for (let k = 1; k <= 10; k++) { const ids = await new Promise(r => TEOUI.con([['t' + String(k).padStart(2, '0') + '-lec.js']], () => r(TEO.lec[k].lessons.map(l => l.id)))); t.push(...ids); } return { te: t, pr: SA.LESSONS.map(l => l.id) }; }).catch(() => ({ te: [], pr: [] }));
  const sel = (a, f) => completo ? a : a.filter((id, i) => i === 0 || f(a[i - 1]) !== f(id));
  for (const [mundo, ids] of [['te', sel(lecs.te, x => x.split('-')[0])], ['pr', sel(lecs.pr, x => x.replace(/-?\d+$/, '').slice(0, 3))]]) for (const id of ids) {
    const pn = 'lec-' + id; if (PANT_ && !PANT_.split(',').some(q => pn.startsWith(q) || q.startsWith(pn))) continue;
    try {
      if (mundo === 'te') { await T('inicio')(p); await p.evaluate(id => TEOUI.leccion(id), id); } else { await P('inicio')(p); await p.evaluate(id => SA.openLesson(id), id); }
      await p.waitForSelector('#player:not([hidden])', { timeout: 10000 }); await espera(500);
      let paso = 0, mal = 0;
      for (let g = 0; g < 80; g++) {
        await mide(p, cn, pn + '#' + paso, o);
        const r = await p.evaluate(pasoPlayer, false);
        if (r === 'fin' || r === 'cerrado') { break; } if (r == null) { errores.push(cn + ' ' + pn + ': paso ' + paso + ' sin respuesta automática'); break; }
        await espera(r === 'sigue' ? 160 : 260); if (r !== 'sigue' && r !== 'demo') { await mide(p, cn, pn + '#' + paso + '-resp', o); mal++; }
        if (r === 'sigue') paso++;
      }
      await mide(p, cn, pn + '#fin', o);
    } catch (e) { errores.push(cn + ' ' + pn + ': ' + e.message.split('\n')[0]); }
    await cierra(p);
  }
}
async function contexto(cn, o, look) {
  const c = await b.newContext(o); const p = await c.newPage(); let pant = '';
  p.on('pageerror', e => errores.push(cn + ' error de página: ' + e.message.split('\n')[0]));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_ABORTED|net::ERR_FAILED.*mp4|Range Not Satisfiable|^Failed to load resource/.test(m.text())) errores.push(cn + ' consola: ' + m.text().slice(0, 160)); });
  p.on('requestfailed', r => { const u = r.url(); if (!/\.mp4($|\?)|favicon|data:/.test(u) && !/ERR_ABORTED/.test(r.failure() && r.failure().errorText || '')) errores.push(cn + ' petición fallida: ' + u.replace(URL0, '') + ' ' + (r.failure() || {}).errorText); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(cn + ' HTTP ' + r.status() + ': ' + r.url().replace(URL0, '')); });
  await p.addInitScript(l => { if (sessionStorage.getItem('x')) return; localStorage.clear(); localStorage.setItem('sudoaprobar-v2', JSON.stringify({ onboarded: true, look: l })); localStorage.setItem('sudoaprobar-v2-mundo', 'te'); sessionStorage.setItem('x', 1); }, look);
  await p.goto(URL0 + '/'); await p.waitForFunction(() => window.SA && window.TEOUI && document.querySelector('.mundo'), null, { timeout: 60000 }); await espera(500); await p.evaluate(() => SA.go('teoria')); await espera(600);
  return [c, p];
}
for (const [cn, o, look, completo] of CASOS) {
  if (CASOS_ && !CASOS_.split(',').includes(cn)) continue;
  const [c, p] = await contexto(cn, o, look); await visita(p, cn, o, completo); await c.close(); console.log('caso ' + cn + ' hecho: ' + fallos.filter(f => f.caso === cn).length + ' fallos');
}
// letras × relieve × esquinas: pasada rápida por títulos y botones (tema 9, ejercicios, ejercicio y simulacro), en escritorio y móvil
if (!CASOS_ || CASOS_.split(',').includes('letras')) for (const font of LETRAS) for (let k = 0; k < 9; k++) for (const [vn, vo] of [['esc', W], ['mov', M]]) {
  const look = { font, relief: RELIEVES[k % 3], corners: ESQUINAS[Math.floor(k / 3)] }, cn = 'letra-' + font + '-' + look.relief + '-' + look.corners + '-' + vn;
  const [c, p] = await contexto(cn, vo, look);
  for (const [pn, fn] of [['te-tema9', T('tema', { t: 9 })], ['te-ejercicios', T('ejercicios')], ['te-ejercicio', ej(3)], ['te-simc', async p => { await p.evaluate(() => TEOUI.nuevo('c', [9])); await espera(1500); }], ['pr-inicio', P('inicio')], ['pr-ajustes', P('ajustes')]]) {
    if (PANT_ && !PANT_.split(',').some(q => pn.startsWith(q))) continue;
    try { await fn(p); await espera(700); await mide(p, cn, pn, vo); } catch (e) { errores.push(cn + ' ' + pn + ': ' + e.message.split('\n')[0]); } await cierra(p);
  }
  await c.close();
}
await b.close();
/* informe */
const L = [], grupo = (arr, kf) => { const g = new Map(); arr.forEach(f => { const k = kf(f); const x = g.get(k) || { n: 0, ej: f, donde: new Set() }; x.n++; x.donde.add(f.caso + ':' + f.pant); g.set(k, x); }); return [...g.values()].sort((a, b2) => b2.n - a.n); };
const porTipo = {}; fallos.forEach(f => porTipo[f.tipo] = (porTipo[f.tipo] || 0) + 1);
const errU = [...new Set(errores)];
L.push('Auditoría de botones y formatos · ' + new Date().toISOString().slice(0, 16) + ' · ' + URL0, 'pantallas medidas: ' + hechas.length, '');
L.push('RESUMEN DE FALLOS POR TIPO'); Object.entries(porTipo).sort((a, b2) => b2[1] - a[1]).forEach(([t, n]) => L.push('  ' + t.padEnd(12) + n)); L.push('  errores'.padEnd(14) + errU.length, '');
L.push('FALLOS AGRUPADOS (tipo · selector · ejemplo · dónde)');
grupo(fallos, f => f.tipo + '|' + f.sel.split(' > ').slice(-2).join(' > ') + '|' + (f.tipo === 'texto' ? f.med : '')).forEach(g => L.push(String(g.n).padStart(5) + '× ' + g.ej.tipo + ' · ' + g.ej.sel + ' · «' + g.ej.txt + '» · ' + g.ej.med + ' · ' + [...g.donde].slice(0, 4).join(' ') + (g.donde.size > 4 ? ' … (' + g.donde.size + ')' : '')));
L.push('', 'ERRORES'); errU.slice(0, 200).forEach(e => L.push('  ' + e));
L.push('', 'AVISOS AGRUPADOS'); grupo(avisos, f => f.nivel + '|' + f.tipo + '|' + f.sel.split(' > ').slice(-2).join(' > ')).slice(0, 120).forEach(g => L.push(String(g.n).padStart(5) + '× [' + g.ej.nivel + '] ' + g.ej.tipo + ' · ' + g.ej.sel + ' · «' + g.ej.txt + '» · ' + g.ej.med + (g.ej.motivo ? ' · motivo: ' + g.ej.motivo : '') + ' · ' + [...g.donde].slice(0, 3).join(' ')));
L.push('', 'PANTALLAS (caso pantalla fallos)'); L.push(hechas.join(' · '));
L.push('', 'DETALLE DE FALLOS'); fallos.slice(0, 4000).forEach(f => L.push(f.caso + ' · ' + f.pant + ' · ' + f.tipo + ' · ' + f.sel + ' · «' + f.txt + '» · ' + f.med));
L.push('', 'fallos ' + fallos.length + ' · errores ' + errU.length + ' · avisos ' + avisos.length);
fs.writeFileSync(OUT, L.join('\n') + '\n'); fs.writeFileSync(OUT.replace(/\.txt$/, '') + '.json', JSON.stringify({ fallos, avisos, errores: errU, hechas })); console.log(L.slice(0, 40).join('\n')); console.log('fallos ' + fallos.length + ' · errores ' + errU.length + ' · avisos ' + avisos.length);
process.exit(fallos.length + errU.length ? 1 : 0);
