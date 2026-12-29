/* w.js — diagramas interactivos de teoría: TEO.w(nombre, parámetros) → elemento. Parámetros en FORMATO_TEORIA.md.
   Los algoritmos (cpu, páginas, disco, huecos) son los de ej.js (TEO.alg); aquí solo se pintan. */
(function () {
'use strict';
const TEO = window.TEO = window.TEO || {}, W = {};
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const n2 = (x, d) => (Math.round(x * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d)).toString().replace('.', ',');
const mil = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
TEO.w = (k, p) => { if (!W[k]) return null; const c = el('div', 'tw tw-' + k); try { W[k](c, p || {}); } catch (e) { console.error('Diagrama ' + k, e); return null; } return c; };
TEO.w.tipos = () => Object.keys(W);

/* recorrido por pasos: botones, barra y texto que se lee en voz alta */
function pasos(c, n, pinta, ini) {
  const b = el('div', 'tw-ctl'), a = el('button', 'btn ghost', 'Anterior'), s = el('button', 'btn', 'Siguiente'), r = el('input'), t = el('span', 'tw-n'); r.type = 'range'; r.min = 0; r.setAttribute('aria-label', 'Paso'); a.type = s.type = 'button'; let i = ini || 0, N = n;
  const ve = k => { i = Math.max(0, Math.min(N - 1, k)); r.value = i; t.textContent = (i + 1) + ' de ' + N; a.disabled = i === 0; s.disabled = i === N - 1; pinta(i); };
  a.onclick = () => ve(i - 1); s.onclick = () => ve(i + 1); r.oninput = () => ve(+r.value); b.append(a, r, t, s); c.appendChild(b); r.max = N - 1; ve(i);
  return { ve, pon(m) { N = m; r.max = N - 1; ve(0); } };
}
function opciones(c, ops, cur, fn, etq) { const w = el('div', 'row tw-ops'); if (etq) w.setAttribute('aria-label', etq); w.setAttribute('role', 'group'); ops.forEach(([k, n]) => { const b = el('button', 'chip', n); b.type = 'button'; b.setAttribute('aria-pressed', k === cur); b.onclick = () => { w.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(k); }; w.appendChild(b); }); c.appendChild(w); return w; }
function campo(c, etq, v, min, max, paso, fn, u) { const l = el('label', 'tw-campo', '<span>' + etq + '</span>'), i = el('input'), o = el('b'); i.type = 'range'; i.min = min; i.max = max; i.step = paso; i.value = v; const m = () => { o.textContent = n2(+i.value, 3) + (u || ''); }; i.oninput = () => { m(); fn(+i.value); }; m(); l.append(i, o); c.appendChild(l); return i; }
const NOM = { FCFS: 'FIFO', SJF: 'SJF', SRTF: 'SRT', RR: 'Turno rotatorio', PRI: 'Prioridad', PRIP: 'Prioridad apropiativa', HRRN: 'HRN', MLFQ: 'Multinivel', FIFO: 'FIFO', OPT: 'Óptimo', LRU: 'LRU', RELOJ: 'Reloj', SSTF: 'SSTF', SCAN: 'SCAN', CSCAN: 'C-SCAN', LOOK: 'LOOK', CLOOK: 'C-LOOK', primero: 'Primer ajuste', mejor: 'Mejor ajuste', peor: 'Peor ajuste', siguiente: 'Siguiente ajuste' };

/* ---------- planificación de procesos ---------- */
W.cpu = (c, p) => {
  let alg = p.alg || 'FCFS'; const q = Array.isArray(p.q) ? 2 : p.q || 2, nom = k => NOM[k] + (k === 'RR' ? ', quantum ' + q : ''); const algs = (p.algs || []).includes(alg) || !p.algs ? p.algs : [alg].concat(p.algs);
  let R, T; const ids = p.procs.map(x => x[0]); const g = el('div', 'tw-gantt'), txt = el('p', 'tw-txt'), cola = el('p', 'tw-cola'), tb = el('div', 'tbl'); txt.setAttribute('aria-live', 'polite');
  const calc = () => { R = TEO.alg.cpu(p.procs, alg, alg === 'MLFQ' ? (Array.isArray(p.q) ? p.q : [1, 2, 4]) : q, p.opt); T = Math.max(...R.gantt.map(x => x.a)); g.dataset.n = R.gantt.length; };
  const dib = i => {
    const s = R.pasos[i], t = s.t; g.innerHTML = ids.map((n, k) => '<div class="tw-fila"><b>' + n + '</b><div class="tw-pista">' + R.gantt.filter(x => x.p === n && x.tipo === 'cpu').map(x => '<i class="p' + k % 6 + (x.de > t ? ' fut' : x.a > t ? ' act' : '') + '" style="left:' + x.de / T * 100 + '%;width:' + (x.a - x.de) / T * 100 + '%"><span>' + (x.a - x.de) + '</span></i>').join('') + Object.keys(R.disp || {}).map(d => R.disp[d].filter(x => x.p === n).map(x => '<i class="es' + (x.de > t ? ' fut' : '') + '" style="left:' + x.de / T * 100 + '%;width:' + (x.a - x.de) / T * 100 + '%" title="E/S"><span>E/S</span></i>').join('')).join('') + '<u style="left:' + p.procs[k][1] / T * 100 + '%" title="llega"></u></div></div>').join('') + '<div class="tw-fila"><b></b><div class="tw-eje">' + [...new Set([0].concat(R.gantt.map(x => x.a)))].map(x => '<span style="left:' + x / T * 100 + '%">' + x + '</span>').join('') + '<em style="left:' + t / T * 100 + '%"></em></div></div>';
    txt.innerHTML = '<b>Instante ' + t + '.</b> ' + (s.sucesos.length ? s.sucesos.join('; ') + '. ' : '') + (s.elige ? (s.cambio ? 'Cambio de proceso a <b>' + s.elige + '</b>.' : s.nuevo && s.por ? 'Se elige <b>' + s.elige + '</b>: ' + s.por + '.' : 'Sigue <b>' + s.elige + '</b>.') : i === R.pasos.length - 1 ? 'Han terminado todos.' : 'La unidad de proceso queda libre.');
    cola.textContent = (s.colas ? s.colas.map((x, k) => 'Nivel ' + k + ': ' + (x.join(', ') || 'vacío')).join(' · ') : 'Cola de listos: ' + (s.cola.join(', ') || 'vacía')) + (s.disp || []).map(d => ' · ' + d.d + ': ' + (d.usa || 'libre') + (d.cola.length ? ', esperan ' + d.cola.join(', ') : '')).join('');
    tb.innerHTML = i < R.pasos.length - 1 ? '' : (es => '<table><tr><th>Proceso</th><th>Finalización</th><th>Espera</th>' + (es ? '<th>Espera de E/S</th>' : '') + '<th>Respuesta</th></tr>' + R.porProceso.map(x => [x.n, x]).concat([['Media', R.medias]]).map(([n, x]) => '<tr><th>' + n + '</th>' + ['retorno', 'espera'].concat(es ? ['esperaDisp'] : [], 'respuesta').map(k => '<td>' + n2(x[k]) + '</td>').join('') + '</tr>').join('') + '</table>')(R.porProceso.some(x => x.tES));
  };
  calc(); let ctl; if (algs && algs.length > 1) opciones(c, algs.map(k => [k, nom(k)]), alg, k => { alg = k; calc(); ctl.pon(R.pasos.length); }, 'Política'); else c.appendChild(el('p', 'small muted', nom(alg)));
  c.append(g, txt, cola); ctl = pasos(c, R.pasos.length, dib); c.appendChild(tb);
};

/* ---------- pasos genéricos sobre un SVG ---------- */
W.pasos = (c, p) => { const b = el('div', 'tw-svg', p.svg), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); c.append(b, t); const ids = [...new Set([].concat(...p.steps.map(s => s.on)))]; const de = id => b.querySelector('[id="' + id + '"]'); pasos(c, p.steps.length, i => { ids.forEach(id => { const x = de(id); if (x) x.classList.toggle('on', p.steps[i].on.includes(id)); }); t.innerHTML = p.steps[i].t; }); };

/* ---------- modelo de estados: trayecto (Taxiing Jet Steps rehecho) ----------
   Mismos estados y transiciones que antes (los de la teoría). El proceso es un punto que viaja por la curva de la transición
   que pulsas; desde cada estado solo se ofrecen las que existen. «Siguiente flecha» las recorre todas en orden. */
W.estados = (c, p) => {
  const E = { nuevo: [50, 50, 'Nuevo'], listo: [140, 120, 'Listo'], ejec: [270, 120, 'En ejecución'], bloq: [205, 215, 'Bloqueado'], fin: [355, 50, 'Terminado'], ls: [70, 300, 'Listo suspendido'], bs: [300, 300, 'Bloqueado suspendido'] };
  const A = [['nuevo', 'listo', 'Admisión', 'El sistema crea el proceso y lo deja esperando la unidad de proceso.'], ['listo', 'ejec', 'Activación', 'El planificador lo elige y el despachador le da la unidad de proceso.'], ['ejec', 'listo', 'Expulsión', 'Agota su turno o llega otro más prioritario. No espera nada: puede seguir en cuanto lo elijan.'], ['ejec', 'bloq', 'Bloqueo', 'Pide algo que tarda, como una lectura. Lo provoca el propio proceso.'], ['bloq', 'listo', 'Desbloqueo', 'Ocurre lo que esperaba. Vuelve a listo, nunca directamente a ejecución.'], ['ejec', 'fin', 'Terminación', 'Acaba o el sistema lo termina.']];
  if (p.n === 7) A.push(['bloq', 'bs', 'Suspensión', 'Falta memoria: el sistema lo lleva al disco mientras sigue esperando.'], ['bs', 'ls', 'Desbloqueo', 'Ocurre lo que esperaba, pero sigue en el disco.'], ['ls', 'listo', 'Reanudación', 'Hay memoria: vuelve del disco y puede competir por la unidad de proceso.'], ['listo', 'ls', 'Suspensión', 'Se lleva al disco un proceso que podía ejecutarse.']);
  const H = p.n === 7 ? 335 : 250, usa = Object.keys(E).filter(k => A.some(a => a.includes(k))), nom = k => E[k][2].toLowerCase();
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
  const dir = (x, y, cx, cy) => { const d = Math.hypot(cx - x, cy - y) || 1; return [(cx - x) / d, (cy - y) / d]; };
  const borde = (ux, uy) => Math.min(46 / Math.max(Math.abs(ux), .01), 21 / Math.max(Math.abs(uy), .01));
  const geo = a => { const [x1, y1] = E[a[0]], [x2, y2] = E[a[1]], d = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / d, ny = (x2 - x1) / d, k = A.some(z => z[0] === a[1] && z[1] === a[0]) ? .2 : .1,
    cx = (x1 + x2) / 2 + nx * d * k, cy = (y1 + y2) / 2 + ny * d * k, u = dir(x1, y1, cx, cy), v = dir(x2, y2, cx, cy), s1 = borde(...u) + 2, s2 = borde(...v) + 7,
    P0 = [x1 + u[0] * s1, y1 + u[1] * s1], P2 = [x2 + v[0] * s2, y2 + v[1] * s2], M = [.25 * P0[0] + .5 * cx + .25 * P2[0], .25 * P0[1] + .5 * cy + .25 * P2[1]];
    return { d: 'M' + P0.map(Math.round).join(' ') + ' Q' + Math.round(cx) + ' ' + Math.round(cy) + ' ' + P2.map(Math.round).join(' '), P0, P2, M, n: [nx, ny] }; };
  const G = A.map(geo);
  const caja = el('div', 'tw-svg tw-tray'), t = el('p', 'tw-txt'), sal = el('div', 'tw-sal'), ctl = el('div', 'tw-ctl tw-tray-ctl'); t.setAttribute('aria-live', 'polite');
  sal.setAttribute('role', 'group'); sal.setAttribute('aria-label', 'Transiciones posibles desde el estado actual');
  caja.innerHTML = '<svg viewBox="0 0 410 ' + H + '" role="img" aria-label="Diagrama de estados del proceso"><defs><marker id="twf' + p.n + '" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0l8 4-8 4z" class="s-fill"/></marker></defs>' +
    G.map((g, k) => '<g class="tw-tr" data-k="' + k + '"><path d="' + g.d + '" class="s-line" marker-end="url(#twf' + p.n + ')"/><path d="' + g.d + '" class="tw-hit"/><rect x="' + Math.round(g.M[0] + g.n[0] * 11 - A[k][2].length * 3.1 - 5) + '" y="' + Math.round(g.M[1] + g.n[1] * 11 - 8) + '" width="' + Math.round(A[k][2].length * 6.2 + 10) + '" height="15" rx="7.5" class="tw-tlb"/><text x="' + Math.round(g.M[0] + g.n[0] * 11) + '" y="' + Math.round(g.M[1] + g.n[1] * 11 + 3) + '" class="tw-tl">' + A[k][2] + '</text></g>').join('') +
    usa.map(k => { const [x, y, n] = E[k], w = n.split(' '); return '<g class="tw-st" data-e="' + k + '"><rect x="' + (x - 46) + '" y="' + (y - 21) + '" width="92" height="42" rx="21" class="s-box"/>' + (n.length > 13 ? '<text x="' + x + '" y="' + (y - 2) + '" class="s-txt">' + w[0] + '</text><text x="' + x + '" y="' + (y + 13) + '" class="s-txt">' + w[1] + '</text>' : '<text x="' + x + '" y="' + (y + 4) + '" class="s-txt">' + n + '</text>') + '</g>'; }).join('') +
    '<g class="tw-proc"><circle r="11" class="tw-halo"/><circle r="6.5" class="tw-pt"/></g></svg>';
  const svg = caja.firstChild, pr = svg.querySelector('.tw-proc'), trs = [...svg.querySelectorAll('.tw-tr')], sts = [...svg.querySelectorAll('.tw-st')];
  let cur = 'nuevo', gi = 0, anim = 0;
  const sitio = (x, y) => pr.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
  const reposo = k => { const [x, y] = E[k]; sitio(x + 34, y - 21); };
  const marca = (hecha) => { sts.forEach(g => g.classList.toggle('on', g.dataset.e === cur)); trs.forEach((g, k) => { g.classList.toggle('can', A[k][0] === cur); g.classList.toggle('on', k === hecha); });
    sal.innerHTML = ''; const ops = A.map((a, k) => [a, k]).filter(([a]) => a[0] === cur);
    if (!ops.length) { const b = el('button', 'btn ghost', 'Crear otro proceso'); b.type = 'button'; b.onclick = () => { cur = 'nuevo'; gi = 0; reposo(cur); marca(-1); t.innerHTML = 'Un proceso nuevo: el sistema está construyendo su BCP y su imagen.'; cuenta(); }; sal.append(el('span', 'tw-sal-t', 'El proceso ha terminado. Su BCP todavía existe hasta que lo recojan.'), b); return; }
    ops.forEach(([a, k]) => { const b = el('button', 'chip tw-op', '<b>' + a[2] + '</b> → ' + nom(a[1])); b.type = 'button'; b.onclick = () => viaja(k); sal.appendChild(b); }); };
  const viaja = (k, guiado) => { const a = A[k], g = G[k], path = trs[k].querySelector('.s-line'); cancelAnimationFrame(anim);
    if (cur !== a[0]) { cur = a[0]; reposo(cur); }
    t.innerHTML = '<b>' + a[2] + ':</b> de ' + nom(a[0]) + ' a ' + nom(a[1]) + '. ' + a[3]; cur = a[1]; marca(k); cuenta();
    const fin = () => reposo(cur);
    if (quieto() || !path.getTotalLength) { fin(); return; }
    const L = path.getTotalLength(), [x0, y0] = (() => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(pr.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : g.P0; })(), t0 = performance.now(), D = 260, T = 700 + L * 2.2, [xe, ye] = E[cur];
    const paso = now => { const e = now - t0;
      if (e < D) { const q = e / D, s = q * q * (3 - 2 * q); sitio(x0 + (g.P0[0] - x0) * s, y0 + (g.P0[1] - y0) * s); }
      else if (e < D + T) { const q = (e - D) / T, s = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, pt = path.getPointAtLength(L * s); sitio(pt.x, pt.y); }
      else if (e < D * 2 + T) { const q = (e - D - T) / D, s = q * q * (3 - 2 * q); sitio(g.P2[0] + (xe + 34 - g.P2[0]) * s, g.P2[1] + (ye - 21 - g.P2[1]) * s); }
      else { fin(); return; } anim = requestAnimationFrame(paso); };
    anim = requestAnimationFrame(paso); };
  const sig = el('button', 'btn', ''), ini = el('button', 'btn ghost', 'Empezar de nuevo'); sig.type = ini.type = 'button';
  const cuenta = () => { sig.textContent = gi < A.length ? 'Siguiente flecha (' + (gi + 1) + ' de ' + A.length + ')' : 'Todas recorridas'; sig.disabled = gi >= A.length; };
  sig.onclick = () => { if (gi < A.length) { const k = gi; gi++; viaja(k, true); } };
  ini.onclick = () => { cancelAnimationFrame(anim); cur = 'nuevo'; gi = 0; reposo(cur); marca(-1); cuenta(); t.innerHTML = 'El punto es el proceso. Pulsa una transición, aquí abajo o en el diagrama, y míralo viajar.'; };
  trs.forEach((g, k) => g.addEventListener('click', () => { if (A[k][0] === cur) viaja(k); else t.innerHTML = 'Desde <b>' + nom(cur) + '</b> no sale la ' + A[k][2].toLowerCase() + ': esa flecha empieza en ' + nom(A[k][0]) + '.'; }));
  ctl.append(sig, ini); c.append(caja, sal, t, ctl); ini.onclick();
};

/* ---------- ley de Amdahl ---------- */
W.amdahl = (c, p) => {
  let f = p.p != null ? p.p : .75, n = p.n || 8; const b = el('div', 'tw-am'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); c.append(b);
  const d = () => { const s = 1 / (1 - f + f / n); b.innerHTML = '<div class="tw-am1"><i class="p1" style="width:' + (1 - f) * 100 + '%"></i><i class="p0" style="width:' + f * 100 + '%"></i></div><div class="tw-am1"><i class="p1" style="width:' + (1 - f) * 100 + '%"></i><i class="p0" style="width:' + f / n * 100 + '%"></i></div>'; t.innerHTML = 'Arriba, un núcleo; abajo, ' + n + '. Aceleración = 1 / (' + n2(1 - f, 3) + ' + ' + n2(f, 3) + ' / ' + n + ') = <b>' + n2(s) + '</b>. Con infinitos núcleos no pasaría de ' + (f >= 1 ? 'ningún límite' : n2(1 / (1 - f))) + '.'; };
  campo(c, 'Parte paralela', f, 0, 1, .01, x => { f = x; d(); }); campo(c, 'Núcleos', n, 1, 64, 1, x => { n = x; d(); }); c.appendChild(t); d();
};

/* ---------- tiempo de acceso efectivo ---------- */
W.taef = (c, p) => {
  const mem = p.mem || 100, f = el('p', 'tw-for'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite');
  if (p.fallo) { let pf = p.p || .001; const d = () => { const x = (1 - pf) * mem + pf * p.fallo; f.innerHTML = '(1 − p) × ' + mil(mem) + ' + p × ' + mil(p.fallo) + ' = <b>' + mil(Math.round(x)) + ' ns</b>'; t.textContent = Math.round(x / mem * 10) / 10 <= 1 ? 'Va casi igual de rápido que sin fallos de página.' : 'Va ' + n2(x / mem, 1) + ' veces más lento que sin fallos de página.'; }; const l = campo(c, 'Probabilidad de fallo, p', pf, 0, Math.max(.002, pf * 4), pf / 20, x => { pf = x; d(); }); l.setAttribute('aria-valuetext', pf); c.append(f, t); d(); return; }
  let a = p.acierto != null ? p.acierto : .9, tl = p.tlb || 10; const d = () => { const N = p.niveles || 1, x = a * (tl + mem) + (1 - a) * (tl + (N + 1) * mem); f.innerHTML = n2(a, 3) + ' × (' + tl + ' + ' + mem + ') + ' + n2(1 - a, 3) + ' × (' + tl + ' + ' + (N > 1 ? N + ' × ' : '') + mem + ' + ' + mem + ') = <b>' + n2(x) + ' ns</b>'; t.textContent = 'Sin TLB serían ' + (N + 1) * mem + ' ns: ' + (N > 1 ? N + ' accesos a las tablas' : 'un acceso a la tabla') + ' y otro al dato.'; };
  campo(c, 'Tasa de aciertos en la TLB', a, 0, 1, .01, x => { a = x; d(); }); campo(c, 'Tiempo de la TLB', tl, 1, 50, 1, x => { tl = x; d(); }, ' ns'); c.append(f, t); d();
};

/* ---------- traducción por paginación ---------- */
W.trad = (c, p) => {
  const tam = Math.pow(2, p.desp), np = Math.pow(2, p.bits - p.desp), m = new Map(p.tabla); let v = p.dir; const l = el('label', 'tw-campo', '<span>Dirección lógica</span>'), i = el('input', 'inp'), o = el('div', 'tw-trad'); i.type = 'number'; i.min = 0; i.max = Math.pow(2, p.bits) - 1; i.value = v; l.appendChild(i); c.append(l, o); o.setAttribute('aria-live', 'polite');
  const d = () => { const pg = Math.floor(v / tam), of = v % tam, mk = m.get(pg), bin = v.toString(2).padStart(p.bits, '0'); o.innerHTML = '<p class="tw-bits"><b>' + bin.slice(0, p.bits - p.desp) + '</b><i>' + bin.slice(p.bits - p.desp) + '</i></p><p>Página = ' + mil(v) + ' div ' + mil(tam) + ' = <b>' + pg + '</b>. Desplazamiento = ' + mil(v) + ' mod ' + mil(tam) + ' = <b>' + of + '</b>.</p><div class="tbl"><table><tr><th>Página</th><th>Marco</th></tr>' + p.tabla.map(x => '<tr class="' + (x[0] === pg ? 'on' : '') + '"><td>' + x[0] + '</td><td>' + (x[1] == null ? 'no está en memoria' : x[1]) + '</td></tr>').join('') + '</table></div><p>' + (mk == null ? (m.has(pg) ? '<b>Fallo de página:</b> la página ' + pg + ' no está en memoria.' : '<b>Dirección no válida:</b> la tabla no tiene la página ' + pg + '.') : 'Dirección física = ' + mk + ' × ' + mil(tam) + ' + ' + of + ' = <b>' + mil(mk * tam + of) + '</b>.') + '</p>'; };
  i.oninput = () => { const x = Math.floor(+i.value); if (i.value !== '' && x >= 0 && x < np * tam) { v = x; d(); } }; d();
};
W.seg = (c, p) => {
  let s = p.seg || 0, v = p.desp || 0; const o = el('div', 'tw-trad'); o.setAttribute('aria-live', 'polite'); opciones(c, p.segs.map((x, k) => [k, k + ', ' + x[0]]), s, k => { s = k; d(); }, 'Segmento'); const mx = Math.max(...p.segs.map(x => x[2])); campo(c, 'Desplazamiento', v, 0, Math.ceil(mx * 1.25), 1, x => { v = x; d(); }); c.appendChild(o);
  function d() { const [, b, l] = p.segs[s], ok = v < l; o.innerHTML = '<div class="tbl"><table><tr><th>Segmento</th><th>Base</th><th>Límite</th></tr>' + p.segs.map((x, k) => '<tr class="' + (k === s ? 'on' : '') + '"><td>' + k + ', ' + x[0] + '</td><td>' + mil(x[1]) + '</td><td>' + mil(x[2]) + '</td></tr>').join('') + '</table></div><p>¿' + mil(v) + ' &lt; ' + mil(l) + '? ' + (ok ? 'Sí. Dirección física = ' + mil(b) + ' + ' + mil(v) + ' = <b>' + mil(b + v) + '</b>.' : '<b>No: error de direccionamiento.</b> El desplazamiento se sale del segmento.') + '</p>'; } d();
};

/* ---------- nodo-i: en qué nivel cae un desplazamiento ---------- */
W.inodo = (c, p) => {
  const B = p.bloque || 4096, P = B / (p.punt || 4), D = p.directos || 12, L = [['Directos', D], ['Indirecto simple', P], ['Indirecto doble', P * P], ['Indirecto triple', P * P * P]]; let v = p.despl || 0;
  const l = el('label', 'tw-campo', '<span>Byte del fichero</span>'), i = el('input', 'inp'), o = el('div', 'tw-trad'); o.setAttribute('aria-live', 'polite'); i.type = 'number'; i.min = 0; i.value = v; l.appendChild(i); c.append(l, o);
  const d = () => { const b = Math.floor(v / B); let a = 0, k = 0; while (k < 4 && b >= a + L[k][1]) a += L[k++][1]; let ac = 0; o.innerHTML = '<ol class="tw-niv">' + L.map(([n, q], j) => { const de = ac; ac += q; return '<li class="' + (j === k ? 'on' : '') + '"><b>' + n + '</b><span>bloques ' + mil(de) + ' a ' + mil(ac - 1) + '</span></li>'; }).join('') + '</ol><p>Bloque lógico = ' + mil(v) + ' div ' + mil(B) + ' = <b>' + mil(b) + '</b>, byte ' + mil(v % B) + ' dentro del bloque. Punteros por bloque: ' + mil(P) + '.</p><p>' + (k > 3 ? 'Se sale del tamaño máximo del fichero.' : k === 0 ? 'Lo apunta el propio nodo-i: con el nodo-i en memoria, <b>1 acceso</b> a disco.' : 'Con el nodo-i en memoria hacen falta <b>' + (k + 1) + ' accesos</b>: ' + k + (k > 1 ? ' bloques' : ' bloque') + ' de punteros y el de datos.') + '</p>'; };
  i.oninput = () => { const x = Math.floor(+i.value); if (i.value !== '' && x >= 0 && x < 1e15) { v = x; d(); } }; d();
};

/* ---------- RAID ---------- */
W.raid = (c, p) => {
  let nv = p.nivel || 0, N = p.discos || 4, roto = -1; const o = el('div', 'tw-rd'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); opciones(c, [[0, 'RAID 0'], [1, 'RAID 1'], [5, 'RAID 5'], [6, 'RAID 6'], [10, 'RAID 10']], nv, k => { nv = k; roto = -1; d(); }, 'Nivel'); c.append(el('p', 'small muted', 'Pulsa un disco para estropearlo.'), o, t);
  const n = () => nv === 1 ? 2 : nv === 10 ? Math.max(4, N - N % 2) : nv === 6 ? Math.max(4, N) : nv === 5 ? Math.max(3, N) : N;
  const bl = (f, k, m) => { if (nv === 0) return 'D' + (f * m + k); if (nv === 1) return 'D' + f; if (nv === 10) return 'D' + (f * m / 2 + (k >> 1)); const pa = m - 1 - f % m, q = (pa + 1) % m; if (k === pa) return 'P' + f; if (nv === 6 && k === q) return 'Q' + f; const datos = nv === 6 ? m - 2 : m - 1; let j = 0; for (let x = 0; x < k; x++) if (x !== pa && !(nv === 6 && x === q)) j++; return 'D' + (f * datos + j); };
  function d() { const m = n(); o.innerHTML = ''; for (let k = 0; k < m; k++) { const b = el('button', roto === k ? 'roto' : '', '<b>Disco ' + k + '</b>' + [0, 1, 2, 3].map(f => { const x = bl(f, k, m); return '<i class="' + (x[0] === 'D' ? '' : 'par') + '">' + (roto === k ? '✕' : x) + '</i>'; }).join('')); b.type = 'button'; b.setAttribute('aria-pressed', roto === k); b.onclick = () => { roto = roto === k ? -1 : k; d(); }; o.appendChild(b); }
    const cap = { 0: m, 1: 1, 5: m - 1, 6: m - 2, 10: m / 2 }[nv], tol = { 0: 'No tolera ningún fallo', 1: 'Tolera el fallo de uno de los dos', 5: 'Tolera el fallo de un disco', 6: 'Tolera el fallo de dos discos cualesquiera', 10: 'Tolera un fallo por pareja' }[nv]; t.innerHTML = 'Capacidad útil: <b>' + cap + ' de ' + m + '</b> discos. ' + tol + '.' + (roto < 0 ? '' : nv === 0 ? ' Con el disco ' + roto + ' roto, <b>se pierden los datos</b>.' : nv === 1 || nv === 10 ? ' Los datos del disco ' + roto + ' siguen en su <b>copia</b>.' : ' Los bloques del disco ' + roto + ' se <b>recalculan</b> con los demás de su franja.'); } d();
};

/* ---------- reemplazo de páginas, disco y huecos: usan TEO.alg ---------- */
W.pag = (c, p) => {
  let alg = p.alg || 'FIFO', R; const algs = p.algs || [alg], o = el('div', 'tbl tw-pag'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); const calc = () => { R = TEO.alg.paginas(p.ref, p.marcos, alg); }; calc(); let ctl; if (algs.length > 1) opciones(c, algs.map(k => [k, NOM[k] || k]), alg, k => { alg = k; calc(); ctl.pon(p.ref.length); }, 'Algoritmo'); else c.appendChild(el('p', 'small muted', NOM[alg])); c.append(o, t);
  ctl = pasos(c, p.ref.length, i => { const S = R.pasos; o.innerHTML = '<table><tr><th></th>' + p.ref.map((x, k) => '<th class="' + (k === i ? 'on' : '') + '">' + x + '</th>').join('') + '</tr>' + Array.from({ length: p.marcos }, (_, f) => '<tr><th>M' + f + '</th>' + p.ref.map((x, k) => '<td class="' + (k === i ? 'on' : '') + (k <= i && S[k].fallo && S[k].marco === f ? ' nuevo' : '') + '">' + (k <= i && S[k].marcos[f] != null ? S[k].marcos[f] + (S[k].bits ? '<sup>' + S[k].bits[f] + '</sup>' : '') + (S[k].aguja === f ? '<span class="ag" title="aguja">◂</span>' : '') : '') + '</td>').join('') + '</tr>').join('') + '<tr><th>Fallo</th>' + p.ref.map((x, k) => '<td class="' + (k === i ? 'on' : '') + '">' + (k <= i && S[k].fallo ? '✕' : '') + '</td>').join('') + '</tr></table>'; const s = S[i], n = S.slice(0, i + 1).filter(x => x.fallo).length; t.innerHTML = (!s.fallo ? 'Acierto: la página ' + s.ref + ' ya está.' : s.libre ? 'Fallo: entra ' + s.ref + ' en un marco libre.' : 'Fallo: entra ' + s.ref + ' y sale ' + s.sale + ', porque ' + s.por + '.') + ' Llevas <b>' + n + (n === 1 ? ' fallo' : ' fallos') + '</b>.'; });
};
W.disco = (c, p) => {
  let alg = p.alg || 'FCFS', R; const algs = p.algs || [alg], cil = p.cil || 200, o = el('div', 'tw-svg'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); const calc = () => { R = TEO.alg.disco(p.ref, p.cab, alg, { cil, dir: p.dir == null ? 1 : p.dir }); }; calc(); let ctl; if (algs.length > 1) opciones(c, algs.map(k => [k, k === 'FCFS' ? k : NOM[k] || k]), alg, k => { alg = k; calc(); ctl.pon(R.pasos.length); }, 'Algoritmo'); else c.appendChild(el('p', 'small muted', alg === 'FCFS' ? alg : NOM[alg])); c.append(o, t);
  const X = v => 16 + v / (cil - 1) * 328;
  ctl = pasos(c, R.pasos.length, i => { const H = 34 + R.pasos.length * 20; let y = 30, s = ''; R.pasos.forEach((m, k) => { s += '<path d="M' + X(m.de) + ' ' + y + 'L' + X(m.a) + ' ' + (y + 20) + '" class="s-line' + (k <= i ? ' on' : '') + '" opacity="' + (k <= i ? 1 : .2) + '"/>' + (k <= i ? '<circle cx="' + X(m.a) + '" cy="' + (y + 20) + '" r="4" class="s-acc"/>' : ''); y += 20; }); o.innerHTML = '<svg viewBox="0 0 360 ' + H + '" role="img" aria-label="Recorrido de la cabeza"><path d="M16 22H344" class="s-line"/>' + p.ref.map(v => '<path d="M' + X(v) + ' 17v10" class="s-line"/>').join('') + '<text x="16" y="13" class="s-txt" text-anchor="start">0</text><text x="344" y="13" class="s-txt" text-anchor="end">' + (cil - 1) + '</text><circle cx="' + X(p.cab) + '" cy="30" r="5" class="s-fill"/>' + s + '</svg>'; const m = R.pasos[i], tot = R.pasos.slice(0, i + 1).reduce((a, x) => a + Math.abs(x.a - x.de), 0); t.innerHTML = 'De ' + m.de + ' a <b>' + m.a + '</b>: ' + Math.abs(m.a - m.de) + ' cilindros' + (p.ref.includes(m.a) ? '' : ' (aquí no hay petición)') + '. Total: <b>' + tot + '</b>.'; });
};
W.huecos = (c, p) => {
  let alg = p.alg || 'primero', R; const algs = p.algs || [alg], o = el('div', 'tw-hue'), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); const calc = () => { R = TEO.alg.huecos(p.huecos, p.procs, alg); }; calc(); let ctl; if (algs.length > 1) opciones(c, algs.map(k => [k, NOM[k] || k]), alg, k => { alg = k; calc(); ctl.pon(R.pasos.length); }, 'Estrategia'); else c.appendChild(el('p', 'small muted', NOM[alg])); c.append(o, t);
  const mx = Math.max(...p.huecos); ctl = pasos(c, R.pasos.length, i => { const en = p.huecos.map(() => []); R.pasos.slice(0, i + 1).forEach((s, k) => { if (s.elige !== null) en[s.elige].push([s.pide, s.pide, k === i]); }); o.innerHTML = p.huecos.map((h, k) => { const u = en[k].reduce((a, x) => a + x[1], 0); return '<div><b>' + h + '</b><div class="tw-hu" style="width:' + h / mx * 100 + '%">' + en[k].map(x => '<i class="' + (x[2] ? 'p0' : 'p1') + '" style="width:' + x[1] / h * 100 + '%">' + x[1] + '</i>').join('') + '</div><span>quedan ' + (h - u) + '</span></div>'; }).join(''); const s = R.pasos[i], x = p.procs[i]; t.innerHTML = 'Examina ' + s.examina.length + (s.examina.length === 1 ? ' hueco' : ' huecos') + '. ' + (s.elige !== null ? 'El proceso de <b>' + x + '</b> entra en el de ' + s.antes[s.elige] + ' y sobran ' + s.resto + '.' : 'El proceso de <b>' + x + '</b> no cabe en ninguno: espera.'); });
};
const esc = x => String(x).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);

/* ---------- antes y después: dos algoritmos sobre la misma cadena; un indicador que se arrastra separa uno del otro ---------- */
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
W.antes = (c, p) => {
  const [A, B] = p.algs || ['FIFO', 'LRU'], RA = TEO.alg.paginas(p.ref, p.marcos, A), RB = TEO.alg.paginas(p.ref, p.marcos, B), n = p.ref.length;
  const tabla = R => '<table><tr><th></th>' + p.ref.map(x => '<th>' + x + '</th>').join('') + '</tr>' + Array.from({ length: p.marcos }, (_, f) => '<tr><th>M' + f + '</th>' + R.pasos.map(s => '<td class="' + (s.fallo && s.marco === f ? 'nuevo' : '') + '">' + (s.marcos[f] != null ? s.marcos[f] : '') + '</td>').join('') + '</tr>').join('') + '<tr><th>Fallo</th>' + R.pasos.map(s => '<td class="tw-f">' + (s.fallo ? '✗' : '') + '</td>').join('') + '</tr></table>';
  const sc = el('div', 'tw-ab-sc'), caja = el('div', 'tw-ab'), base = el('div', 'tw-ab-capa', tabla(RB)), enc = el('div', 'tw-ab-capa tw-ab-enc', tabla(RA)), asa = el('div', 'tw-ab-asa', '<i aria-hidden="true">⇆</i>');
  const etq = el('div', 'tw-ab-etq', '<span class="a">' + (NOM[A] || A) + '</span><span class="b">' + (NOM[B] || B) + '</span>'), r = el('input'), t = el('p', 'tw-txt');
  base.setAttribute('aria-hidden', 'true'); enc.setAttribute('aria-hidden', 'true'); t.setAttribute('aria-live', 'polite');
  r.type = 'range'; r.min = 0; r.max = n; r.className = 'tw-ab-r'; r.setAttribute('aria-label', 'Indicador: referencias que se ven con ' + (NOM[A] || A));
  caja.append(base, enc, asa); sc.appendChild(caja); c.append(etq, sc, r, t);
  let k = Math.round(n / 2);
  const borde = j => { const ths = base.querySelectorAll('tr:first-child th'); const th = ths[Math.min(j, n) + (j >= n ? 0 : 1)]; if (!th) return 0; return j >= n ? th.offsetLeft + th.offsetWidth : th.offsetLeft; };
  const cuenta = (R, j) => R.pasos.slice(0, j).filter(s => s.fallo).length;
  const ve = j => { k = Math.max(0, Math.min(n, j)); r.value = k; const x = borde(k); enc.style.clipPath = 'inset(0 ' + Math.max(0, caja.offsetWidth - x) + 'px 0 0)'; asa.style.left = x + 'px';
    t.innerHTML = k === 0 ? 'Todo con <b>' + (NOM[B] || B) + '</b>: ' + RB.fallos + ' fallos en ' + n + ' referencias. Arrastra el indicador para ver ' + (NOM[A] || A) + '.' : k === n ? 'Todo con <b>' + (NOM[A] || A) + '</b>: ' + RA.fallos + ' fallos en ' + n + ' referencias.' : 'Hasta la referencia ' + k + ' (la página ' + p.ref[k - 1] + '): <b>' + (NOM[A] || A) + '</b> lleva ' + cuenta(RA, k) + ' fallos y <b>' + (NOM[B] || B) + '</b>, ' + cuenta(RB, k) + '. Al final: ' + RA.fallos + ' frente a ' + RB.fallos + '.'; };
  r.oninput = () => ve(+r.value);
  const arrastra = e => { const R0 = caja.getBoundingClientRect(), x = e.clientX - R0.left; let mejor = 0, d = 1e9; for (let j = 0; j <= n; j++) { const dd = Math.abs(borde(j) - x); if (dd < d) { d = dd; mejor = j; } } ve(mejor); };
  caja.addEventListener('pointerdown', e => { caja.setPointerCapture(e.pointerId); caja.classList.add('mueve'); arrastra(e); });
  caja.addEventListener('pointermove', e => { if (caja.hasPointerCapture && caja.hasPointerCapture(e.pointerId)) arrastra(e); });
  caja.addEventListener('pointerup', () => caja.classList.remove('mueve')); caja.addEventListener('pointercancel', () => caja.classList.remove('mueve'));
  const pon = () => ve(k); requestAnimationFrame(pon); if (window.ResizeObserver) new ResizeObserver(pon).observe(caja); else addEventListener('resize', pon);
};

/* ---------- trayecto: una ruta con paradas (bloques de directorio y nodos i) y un contador de lecturas ---------- */
W.trayecto = (c, p) => {
  const P = p.paradas, N = P.length, comp = p.comp || [], partes = (p.ruta || '').split('/').map((x, i) => i ? x : '/').filter(Boolean);
  const fila1 = Math.ceil(N / 2), pts = P.map((_, i) => i < fila1 ? [54 + i * (246 / Math.max(1, fila1 - 1)), 46] : [300 - (i - fila1) * (230 / Math.max(1, N - fila1 - 1 || 1)), 158]);
  const d = 'M54 46H300C352 46 352 158 300 158H' + pts[N - 1][0];
  const svg = '<svg viewBox="0 0 360 222" role="img" aria-label="Trayecto de ' + esc(p.ruta || '') + '"><path class="tw-tr-via" d="' + d + '"/><path class="tw-tr-hecho" d="' + d + '"/>' + P.map((s, i) => { const [x, y] = pts[i], b = s[2] === 'b'; return '<g class="tw-tr-p ' + (b ? 'blq' : 'ino') + '" data-i="' + i + '">' + (b ? '<rect x="' + (x - 12) + '" y="' + (y - 12) + '" width="24" height="24" rx="5"/>' : '<circle cx="' + x + '" cy="' + y + '" r="12"/>') + '<text class="t" x="' + x + '" y="' + (y + 31) + '">' + esc(s[0]) + '</text><text class="s" x="' + x + '" y="' + (y + 44) + '">' + esc(s[1]) + '</text></g>'; }).join('') + '<circle class="tw-tr-yo" r="7" cx="' + pts[0][0] + '" cy="' + pts[0][1] + '"/></svg>';
  const cab = el('div', 'tw-tr-cab', '<div class="tw-tr-ruta">' + partes.map((x, i) => (i > 1 ? '<i></i>' : '') + '<span data-c="' + i + '">' + esc(x) + '</span>').join('') + '</div><div class="tw-tr-cnt"><b>0</b><small>lecturas de disco</small></div>');
  const o = el('div', 'tw-svg tw-tr', svg), t = el('p', 'tw-txt'); t.setAttribute('aria-live', 'polite'); c.append(cab, o, t);
  const via = o.querySelector('.tw-tr-hecho'), yo = o.querySelector('.tw-tr-yo'); let L = 0, lens = [], ahora = 0, raf = 0;
  const mide = () => { try { L = via.getTotalLength(); } catch (e) { L = 0; } if (!L) return; const M = 400, sm = []; for (let j = 0; j <= M; j++) { const q = via.getPointAtLength(L * j / M); sm.push([q.x, q.y, L * j / M]); } lens = pts.map(([x, y]) => sm.reduce((m, q) => { const dd = (q[0] - x) ** 2 + (q[1] - y) ** 2; return dd < m[0] ? [dd, q[2]] : m; }, [1e9, 0])[1]); via.style.strokeDasharray = L + ' ' + L; };
  const coloca = l => { ahora = l; via.style.strokeDashoffset = L - l; if (L) { const q = via.getPointAtLength(l); yo.setAttribute('cx', q.x); yo.setAttribute('cy', q.y); } };
  const va = l => { cancelAnimationFrame(raf); if (!L || calmo()) { coloca(l); return; } const de = ahora, t0 = performance.now(), ms = 300 + Math.min(500, Math.abs(l - de) * 2); const f = tt => { const u = Math.min(1, (tt - t0) / ms), e = 1 - Math.pow(1 - u, 3); coloca(de + (l - de) * e); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  pasos(c, N, i => {
    if (!L) mide(); va(lens[i] || 0); let lee = 0;
    o.querySelectorAll('.tw-tr-p').forEach((g, j) => { g.classList.toggle('hecho', j < i); g.classList.toggle('on', j === i); if (j <= i && P[j][3]) lee++; });
    const cn = cab.querySelector('.tw-tr-cnt b'); if (cn.textContent !== String(lee)) { cn.textContent = lee; cn.classList.remove('sube'); void cn.offsetWidth; cn.classList.add('sube'); }
    cab.querySelectorAll('[data-c]').forEach(s => { const ci = +s.dataset.c, ac = comp[i] == null ? -1 : comp[i]; s.className = ci < ac ? 'hecho' : ci === ac ? 'on' : ''; });
    t.innerHTML = (p.textos || [])[i] || '';
  });
};
})();
