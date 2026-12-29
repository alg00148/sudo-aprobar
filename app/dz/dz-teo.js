/* dz-teo.js — capa de diseño, fase 2: Teoría (y el reproductor de lecciones, que comparte con Prácticas).
   Decora lo que pinta teo.js cada vez que cambia la vista; no toca datos ni lógica.
   · inicio: anillo de temas (cada arco, el dominio de un tema), cifras que ruedan y cinta curva con la cuenta atrás;
   · tema: el horizonte en la cabecera, más alto cuanto más dominado, que baja al hacer scroll;
   · resultado: anillo con la nota y minigráfica de los simulacros anteriores;
   · tarjetas de modo de cristal con luz que sigue al puntero;
   · navegación de Teoría: dock que crece (ordenador) y pestañas que se abren (móvil);
   · reproductor: pasos con puntos en lugar de la barra. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DZ = window.DZ || {}, calma = DZ.calma || (() => matchMedia('(prefers-reduced-motion: reduce)').matches);
const NS = 'http://www.w3.org/2000/svg';
const ic = d => `<svg class="dz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  inicio: ic('<path d="m4 11 8-7 8 7v9h-5.5v-6h-5v6H4z"/>'), test: ic('<path d="m4 6.5 1.5 1.5L8 5M4 13l1.5 1.5L8 11.5M4 19.5 5.5 21 8 18M12 6.5h8M12 13h8M12 19.5h8"/>'),
  simulacro: ic('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'), cortas: ic('<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19 4 20ZM14 6.5l3.5 3.5"/>'),
  ejercicios: ic('<path d="M3 20h18M4 6h7v4H4zM9 13h9v4H9z"/>'), repaso: ic('<path d="M13 3 5 13.5h6L10 21l8.5-11h-6z"/>'), plan: ic('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>')
};
const BLOQUE = [[1, 2, '#ff8a5c'], [3, 5, '#d36fb4'], [6, 7, '#ffc08f'], [8, 10, '#a98bd8']];
const color = t => (BLOQUE.find(b => t >= b[0] && t <= b[1]) || BLOQUE[0])[2];

/* cifras que ruedan: cuenta hasta el valor con frenada suave */
function rueda(nodo, hasta, fmt, ms = 1100) {
  fmt = fmt || (x => String(Math.round(x)));
  if (calma()) { nodo.textContent = fmt(hasta); return; }
  const t0 = performance.now(), paso = t => { const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 4); nodo.textContent = fmt(hasta * e); if (u < 1 && nodo.isConnected) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

/* ---------- inicio: anillo de temas + cinta ---------- */
function arco(cx, cy, r, a0, a1) { const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; }
function inicio(v) {
  if ($('.dz-hero', v)) return;
  const filas = $$('.t-bloque .t-tema', v).map(b => ({ b, t: +($('b', b) || {}).textContent, p: parseInt(($('em', b) || {}).textContent, 10) || 0, n: ($('span', b) || {}).textContent || '' })).filter(x => x.t);
  if (filas.length < 3) return;
  const cab = $('.t-cab', v), m = cab && /Quedan (\d+) d/.exec(cab.textContent), dias = m ? +m[1] : null, media = Math.round(filas.reduce((s, x) => s + x.p, 0) / filas.length);
  const h = document.createElement('section'); h.className = 'dz-hero'; h.setAttribute('aria-hidden', 'true');
  const N = filas.length, paso = Math.PI * 2 / N, hueco = .07;
  let svg = `<svg class="dz-anillo" viewBox="0 0 240 240">`;
  filas.forEach((x, i) => {
    const a0 = -Math.PI / 2 + i * paso + hueco, a1 = a0 + paso - 2 * hueco, d = arco(120, 120, 92, a0, a1), am = (a0 + a1) / 2;
    svg += `<g class="dz-arc${x.p > 0 ? '' : ' cero'}" data-i="${i}" style="--c:${color(x.t)}"><path class="dz-pista" d="${d}" pathLength="100"/><path class="dz-lleno" d="${d}" pathLength="100" style="--p:${Math.max(x.p, 0)}"/><path class="dz-toque" d="${d}"/>` +
      `<text x="${(120 + 114 * Math.cos(am)).toFixed(1)}" y="${(120 + 114 * Math.sin(am)).toFixed(1)}">${x.t}</text></g>`;
  });
  svg += `</svg>`;
  h.innerHTML = `<div class="dz-hcen">${svg}<div class="dz-centro"><b class="dz-cifra">0</b><span class="dz-cu">%</span><small class="dz-qu">dominado</small></div></div>` +
    `<div class="dz-hlado"><p class="dz-ojo">Teoría · examen del 21 de enero</p><p class="dz-dias">${dias != null ? '<b class="dz-cifra2">0</b> días' : ''}</p><p class="dz-pista-txt">Pasa por un arco para ver el tema; púlsalo para abrirlo.</p></div>`;
  cab.after(h);
  if (DZ.horizonte) { const hz = DZ.horizonte(h, { nivel: .16 + media / 100 * .35, alto: .2, centro: .3, ancho: .45, grosor: .8 }); h._hz = hz; }
  const cifra = $('.dz-cifra', h), qu = $('.dz-qu', h), cu = $('.dz-cu', h); rueda(cifra, media);
  if (dias != null) rueda($('.dz-cifra2', h), dias);
  if (!calma()) requestAnimationFrame(() => h.classList.add('va')); else h.classList.add('va');
  const pon = (i) => {
    $$('.dz-arc', h).forEach((g, k) => g.classList.toggle('on', k === i)); filas.forEach((x, k) => x.b.classList.toggle('dz-luz', k === i));
    if (i == null) { cifra.textContent = media; cu.textContent = '%'; qu.textContent = 'dominado'; if (h._hz) h._hz.pon({ centro: .3 }); return; }
    const x = filas[i]; cifra.textContent = x.p; cu.textContent = '%'; qu.textContent = 'Tema ' + x.t + ' · ' + x.n; if (h._hz) h._hz.pon({ centro: .15 + .7 * (i / (N - 1)) });
  };
  $$('.dz-arc', h).forEach((g, i) => { g.addEventListener('pointerenter', () => pon(i)); g.addEventListener('pointerleave', () => pon(null)); g.addEventListener('click', () => filas[i].b.click()); });
  filas.forEach((x, i) => { x.b.addEventListener('pointerenter', () => pon(i)); x.b.addEventListener('pointerleave', () => pon(null)); x.b.addEventListener('focus', () => pon(i)); x.b.addEventListener('blur', () => pon(null)); });
  cinta(h, dias);
}
function cinta(h, dias) {
  const t = (dias != null ? `Quedan ${dias} ${dias === 1 ? 'día' : 'días'} · ` : '') + 'Examen del 21 de enero · Test · Cortas de verdadero o falso · Planificación · Memoria · Memoria virtual · Nodo i · ';
  const w = document.createElement('div'); w.className = 'dz-cinta';
  w.innerHTML = `<svg viewBox="0 0 1200 90" preserveAspectRatio="none"><defs><path id="dz-cp" d="M-1200 60 C -900 10, -600 10, -300 50 S 300 90, 600 45 S 1200 10, 1500 50 S 2100 90, 2400 45"/></defs><path class="dz-cfondo" d="M-1200 60 C -900 10, -600 10, -300 50 S 300 90, 600 45 S 1200 10, 1500 50 S 2100 90, 2400 45"/><text><textPath href="#dz-cp" startOffset="0">${(t).repeat(8)}</textPath></text></svg>`;
  h.appendChild(w);
  const tp = $('textPath', w); let u = 0, off = 0, raf = 0, ult = 0, vis = true;
  const medir = () => { try { const tx = $('text', w), L = tx.getComputedTextLength(); u = L / 8; } catch (e) { u = 0; } };
  const mueve = tt => { raf = 0; if (!w.isConnected || !vis || calma() || !u) return; const dt = Math.min(.05, (tt - ult) / 1000 || .016); ult = tt; off = (off - dt * 38) % u; tp.setAttribute('startOffset', (off + 300).toFixed(1)); raf = requestAnimationFrame(mueve); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !raf) { if (!u) medir(); raf = requestAnimationFrame(mueve); } }).observe(w);
}

/* ---------- tema: horizonte en la cabecera ---------- */
function tema(v) {
  const cab = $('.t-cab', v); if (!cab || cab._dz || !$('.t-dom', cab)) return; cab._dz = 1; cab.classList.add('dz-tcab');
  const p = parseInt(($('.t-dom b', cab) || {}).textContent, 10) || 0;
  if (!DZ.horizonte) return;
  const base = .14 + p / 100 * .4, hz = DZ.horizonte(cab, { nivel: calma() ? base : .02, alto: .22, centro: .72, ancho: .4, grosor: .75 });
  if (!calma()) setTimeout(() => hz.pon({ nivel: base }), 60);
  const sc = () => { if (!cab.isConnected) { removeEventListener('scroll', sc); return; } const r = cab.getBoundingClientRect(), u = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height))); hz.pon({ nivel: base - u * .12, centro: .72 - u * .2 }); };
  if (!calma()) addEventListener('scroll', sc, { passive: true });
}

/* ---------- resultado: anillo con la nota y minigráfica ---------- */
const num = s => parseFloat(String(s).replace(',', '.'));
function resultado(v) {
  const p = $('.t-res', v); if (!p) return; const g = $('.t-gran', p); if (!g || $('.dz-nota', p)) return;
  const nota = num(g.firstChild && g.firstChild.textContent), max = num(($('small', g) || {}).textContent.replace(/[^\d,.]/g, '')); if (!(max > 0) || isNaN(nota)) return;
  const f = Math.max(0, Math.min(1, nota / max)), d = document.createElement('div'); d.className = 'dz-nota'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<svg viewBox="0 0 120 120"><circle class="dz-rp" cx="60" cy="60" r="50" pathLength="100"/><circle class="dz-rl" cx="60" cy="60" r="50" pathLength="100" style="--p:0"/></svg><div><b>0</b><small>%</small></div>`;
  p.prepend(d); p.classList.add('dz-res');
  const rl = $('.dz-rl', d); requestAnimationFrame(() => requestAnimationFrame(() => rl.style.setProperty('--p', Math.round(f * 100))));
  d.style.setProperty('--c', f >= .5 ? 'var(--ok)' : 'var(--accent)'); rueda($('b', d), f * 100);
  // minigráfica: notas (sobre 1) de los simulacros guardados, la última es esta
  try {
    const ex = ((window.SA && SA.S().teo || {}).ex || []).filter(e => e && e.nota != null).slice(-10).map(e => { const m = (e.pts || 0) + (e.corPts || 0) + (e.ejPts || 0); return m ? Math.max(0, Math.min(1, e.nota / m)) : null; }).filter(x => x != null);
    if (ex.length >= 2) {
      const W = 160, H = 44, pts = ex.map((y, i) => [i / (ex.length - 1) * W, H - 4 - y * (H - 8)]), dd = 'M' + pts.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L'), u = pts[pts.length - 1];
      const s = document.createElement('div'); s.className = 'dz-mini'; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}"><path class="dz-ma" d="${dd}L${W} ${H}L0 ${H}Z"/><path class="dz-ml" d="${dd}" pathLength="100"/><circle cx="${u[0]}" cy="${u[1]}" r="4"/></svg><small>Tus últimos ${ex.length} simulacros</small>`;
      d.after(s);
    }
  } catch (e) { /* sin historial */ }
}

/* ---------- tarjetas de cristal: luz que sigue al puntero ---------- */
document.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.t-modo,.t-plantb,.dz-ent .ent-op button'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });

/* ---------- navegación de Teoría: iconos para el dock y las pestañas que se abren ---------- */
function nav() {
  const n = $('#tnav'); if (!n) return; n.classList.add('dz-dock');
  $$('.tab', n).forEach(b => { if (b._dz) return; const k = b.dataset.t, i = ICON[k]; if (!i) return; b._dz = 1; const txt = b.textContent; b.textContent = ''; b.insertAdjacentHTML('beforeend', i + '<span class="dz-et">' + txt + '</span>'); });
}

/* ---------- reproductor: pasos con puntos (Teoría y Prácticas) ---------- */
const jugador = () => { const P = window.SA_PL && window.SA_PL(), pl = $('#player'); return P && pl && !pl.hidden ? P : null; };
function puntos() {
  const bar = $('#pBar'); if (!bar) return; const pb = bar.parentElement; if (!pb) return;
  let d = $('.dz-dots', pb); if (!d) { d = document.createElement('div'); d.className = 'dz-dots'; d.setAttribute('aria-hidden', 'true'); pb.appendChild(d); }
  const P = jugador(), n = P && P.queue ? P.queue.length : 0;
  if (n > 40 || n < 2) { pb.classList.remove('dz-conp'); return; }
  const i = Math.min(P.i, n), fin = !!P.done; pb.classList.add('dz-conp');
  if (d.children.length !== n) d.innerHTML = '<span></span>'.repeat(n);
  [...d.children].forEach((x, k) => { x.className = fin || k < i ? 'h' : k === i ? 'a' : ''; });
}

/* ---------- test de Teoría: el horizonte del pie sube con cada acierto ---------- */
let aciertos = 0, pie = null, antes = '', sesion = null;
function sube() {
  const f = $('#pFoot'), P = jugador(); if (!f || !DZ.horizonte || !P) return;
  if (!pie) { f.classList.add('dz-pie'); pie = DZ.horizonte(f, { nivel: .02, alto: .12, centro: .5, ancho: .6, grosor: .7 }); }
  const tot = Math.max(4, Math.min(40, P.queue.length || 10)), u = Math.min(1, aciertos / tot); pie.pon({ nivel: .02 + u * .34, centro: .3 + u * .4 });
}
function miraPie() {
  const f = $('#pFoot'); if (!f) return; const P = jugador(), c = f.className, nuestro = !!(P && P.mode === 'teo');
  if (P !== sesion) { sesion = P; aciertos = 0; if (nuestro) sube(); }
  f.classList.toggle('dz-pie-on', nuestro); if (nuestro && / ok\b/.test(c) && !/ ok\b/.test(antes)) { aciertos++; sube(); } antes = c;
}

/* ---------- vigilancia ---------- */
function decora() {
  const v = $('#v-teoria'); if (v && !v.hidden) { tema(v); resultado(v); }
  puntos(); // el inicio y la navegación los pinta ahora teo.js con nx.css
}
let pend = 0; const pide = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; decora(); }); };
function arranca() {
  const v = $('#v-teoria'); if (v) new MutationObserver(pide).observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const n = $('#tnav'); if (n) new MutationObserver(pide).observe(n, { childList: true });
  const pf = $('#pFoot'); if (pf) new MutationObserver(miraPie).observe(pf, { attributes: true, attributeFilter: ['class'] });
  const info = $('#pInfo'), bar = $('#pBar'); if (info) new MutationObserver(pide).observe(info, { childList: true, subtree: true, characterData: true }); if (bar) new MutationObserver(pide).observe(bar, { attributes: true, attributeFilter: ['style'] });
  decora();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();
