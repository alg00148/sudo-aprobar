/* teo.js — parte de Teoría de sudo aprobar. Se carga después de app.js y usa su motor a través de window.SA.
   Datos: indice.js, bNN.js (banco oficial etiquetado), tNN-rep.js, tNN-lec.js, ej.js y ej-datos.js (ver FORMATO_TEORIA.md).
   Estado: S.teo, dentro del mismo guardado que las prácticas. */
(function () {
'use strict';
const SA = window.SA, TEO = window.TEO = window.TEO || {};
if (!SA || !TEO.idx) return;
['rep', 'lec', 'bank', 'gen'].forEach(k => { TEO[k] = TEO[k] || {}; }); TEO.ej = TEO.ej || [];
const { $, $$, el, esc, shuffle, pick, DAY, fmt2, mmss, toast, addXP, sheet, REDUCED } = SA.ui;
const N2 = t => String(t).padStart(2, '0');

/* ================= EXAMEN: único sitio donde se fija el formato ================= */
/* −⅓ por fallo en el test: no está confirmado que el examen reste, y la app va sobre seguro. */
const EXAMEN = { fecha: '2027-01-21', pen: 1 / 3 };
/* Plantillas. Cada problema del examen sale de un tema, y dentro de él se prefieren los generadores con la forma del examen
   (los que aparecen dos veces en g salen el doble: mem-examen y tae-examen tienen la forma de los dos problemas de memoria). */
const PLANT = {
  real24: { nom: 'Formato del examen', test: { pts: 5, n: 25 }, cortas: { pts: 1, n: 2, vf: true },
    ej: { pts: 4, n: 4, txt: 'uno de planificación, dos de memoria y uno de nodo i', temas: [{ t: 4, g: ['cpu-int', 'cpu-rutina', 'cpu-2', 'gantt', 'cpu-es', 'cpu'] }, { t: 6, g: ['mem-examen', 'mem-examen', 'pag-frag', 'tabla', 'trad', 'seg'] }, { t: 7, g: ['tae-examen', 'tae-examen', 'fallo', 'pag', 'reloj-m', 'mnivel', 'pag-mixta'] }, { t: 10, g: ['inodo', 'inodo-multi', 'puntero', 'ruta-bloques'] }] },
    min: 150, minTest: 35,
    de: 'Dura 2 h 30 min. El test vale 5 puntos: 25 preguntas de 0,2. Hay dos preguntas cortas de 0,5 en las que se justifica si una afirmación es verdadera o falsa; contestar solo V o F vale 0. Y cuatro problemas de 1 punto: planificación, dos de memoria y nodo i. No está confirmado que el test reste: la app aplica −⅓ por fallo para ir sobre seguro. Los 35 minutos del simulacro solo de test son una estimación.' },
  usuario: { nom: 'Lo que dijo el usuario', test: { pts: 5, n: 40 }, cortas: { pts: 2, n: 2 }, ej: { pts: 3, n: 3 }, min: 120, minTest: 50,
    de: 'Es lo que contaste: 5 puntos de test, dos preguntas cortas y 3 puntos de problemas. Los 2 puntos de las cortas salen de restar (10 − 5 − 3). El número de preguntas, el de problemas y la duración son supuestos.' }
};
const PL0 = 'real24', plant = () => PLANT[T().cfg.plant] ? T().cfg.plant : PL0;
const CAMPOS = ['testPts', 'testN', 'corPts', 'corN', 'ejPts', 'ejN', 'min', 'minTest'];
const cfg = () => { const c = T().cfg, P = PLANT[plant()], v = (k, d) => c[k] != null ? c[k] : d; return {
  fecha: c.fecha || EXAMEN.fecha, plant: P, min: v('min', P.min), minTest: v('minTest', P.minTest),
  test: { pts: v('testPts', P.test.pts), n: v('testN', P.test.n), pen: EXAMEN.pen },
  cortas: { pts: v('corPts', P.cortas.pts), n: v('corN', P.cortas.n), vf: !!P.cortas.vf },
  ej: { pts: v('ejPts', P.ej.pts), n: v('ejN', P.ej.n), temas: P.ej.temas, txt: P.ej.txt } }; };

/* ================= ESTADO ================= */
const S = () => SA.S(), save = () => SA.save();
function T() {
  const s = S(); if (!s.teo || typeof s.teo !== 'object' || Array.isArray(s.teo)) s.teo = {};
  const o = s.teo; ['c', 'les', 'sh', 'ej', 'cfg', 'rep'].forEach(k => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; });
  if (!Array.isArray(o.ex)) o.ex = [];
  if (o.run && (!Array.isArray(o.run.ids) || !o.run.ans || !Array.isArray(o.run.ord))) o.run = null;
  return o;
}
/* tarjeta de una pregunta: [caja, próximo día, veces, fallos, última bien (1/0), último día, lección] */
const IVL = [0, 1, 3, 7, 14, 30];
const diasExamen = () => Math.floor(Date.parse(cfg().fecha + 'T00:00:00Z') / 864e5) - DAY();
function nota1(id, ok, lec) {
  const d = DAY(), t = T(), c = t.c[id] || [0, d, 0, 0, 0, 0, lec || '']; const tocaba = c[2] > 0 && c[1] <= d, primera = !c[2];
  const repe = c[5] === d && c[4] === 1; // acertarla otra vez el mismo día no alarga el intervalo
  c[2]++; c[5] = d; if (lec) c[6] = lec;
  if (ok) {
    if (!repe) c[0] = Math.min(5, c[0] + 1);
    let iv = IVL[c[0]]; const left = diasExamen(); if (left > 1 && iv >= left) iv = Math.max(1, left - 1); // que vuelva antes del examen
    c[1] = d + iv; c[4] = 1; SA.ui.dly().ok++;
  } else { c[3]++; c[0] = 0; c[1] = d + 1; c[4] = 0; }
  t.c[id] = c; save();
  if (ok) addXP(primera ? 8 : tocaba ? 6 : 2, '', true); else SA.ui.header();
  return c;
}
const temaDe = id => { const m = /^[a-z]+(\d+)-/i.exec(id); return m ? +m[1] : 0; };
const pendientes = () => { const d = DAY(), c = T().c; return Object.keys(c).filter(id => c[id][1] <= d && c[id][0] < 5); };
const fallos = () => { const c = T().c; return Object.keys(c).filter(id => c[id][2] && !c[id][4]); };

/* Dominio: cada pregunta recordada vale más cuanto más espaciada va; una lección está al 100 % con el equivalente
   a 4 preguntas bien fijadas, y el tema es la media de sus lecciones. */
const idx = t => TEO.idx.find(i => i.t === t);
const TODOS = TEO.idx.map(i => i.t);
const BLOQ = { I: 'Fundamentos', II: 'Procesos', III: 'Memoria', IV: 'E/S y almacenamiento' };
const valor = k => k[4] ? Math.min(1, (k[0] + 1) / 4) : 0;
function fuerza(t) {
  const I = idx(t), c = T().c, por = {}; let tot = 0;
  Object.keys(c).forEach(id => { if (temaDe(id) === t) { const x = valor(c[id]), l = c[id][6] || '?'; por[l] = (por[l] || 0) + x; tot += x; } });
  if (!I.lec.length) return Math.min(1, tot / 24);
  return I.lec.reduce((a, l) => a + Math.min(1, (por[l[0]] || 0) / 4), 0) / I.lec.length;
}
const pct = t => Math.round(fuerza(t) * 100);
/* nivel de dominio de una lección, solo para mostrarlo (mismos cortes que mastery() de Prácticas sobre fuerzaLec) */
const NIVL = ['Sin empezar', 'Vista', 'Familiar', 'Competente', 'Dominada'];
const nivelLec = (id, f) => !T().les[id] && !f ? 0 : f >= .95 ? 4 : f >= .75 ? 3 : f >= .45 ? 2 : 1;
function fuerzaLec(id) { const c = T().c; let s = 0; Object.keys(c).forEach(k => { if (c[k][6] === id) s += valor(c[k]); }); return Math.min(1, s / 4); }

/* ================= CARGA PEREZOSA ================= */
const cargas = {};
const num = f => +(/\d+/.exec(f) || [0])[0];
const tiene = f => f === 'ej.js' ? Object.keys(TEO.gen).length > 0 : f === 'ej-datos.js' ? TEO.ej.length > 0 : f[0] === 'b' ? !!TEO.bank[num(f)] : /-rep/.test(f) ? !!TEO.rep[num(f)] : /-lec/.test(f) ? !!TEO.lec[num(f)] : false;
function carga(f) {
  if (tiene(f)) return Promise.resolve(); if (cargas[f]) return cargas[f];
  return cargas[f] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'teo/' + f; s.onload = () => res(); s.onerror = () => { delete cargas[f]; s.remove(); rej(new Error(f)); }; document.head.appendChild(s); });
}
const fRep = t => idx(t).rep ? ['t' + N2(t) + '-rep.js'] : [];
const fLec = t => idx(t).lec.length || idx(t).nqs ? ['t' + N2(t) + '-lec.js'] : [];
const fTest = t => ['b' + N2(t) + '.js'].concat(fLec(t));
const fVf = () => TEO.fvf || [];
const fEj = () => TEO.fej || []; // archivos de ejercicios que existen (los anota indice.js)
/* con([listas de archivos], fn): carga lo que falte y ejecuta fn */
function con(fs, fn) {
  const falta = [...new Set([].concat(...fs))].filter(f => !tiene(f)); if (!falta.length) { registra(); return Promise.resolve(fn()); }
  const av = setTimeout(() => toast('Cargando…'), 700);
  return Promise.all(falta.map(carga)).then(() => { clearTimeout(av); registra(); return fn(); }, e => { clearTimeout(av); console.error(e); toast('No se ha podido cargar parte del contenido. Comprueba la conexión e inténtalo otra vez.'); });
}

/* ================= PREGUNTAS ================= */
const Q = {}, regd = {};
function registra() {
  TODOS.forEach(t => {
    if (TEO.bank[t] && !regd['b' + t]) { regd['b' + t] = 1; TEO.bank[t].forEach(a => { Q[a[0]] = { id: a[0], t, q: a[1], o: a[2], a: 0, e: a[3], r: a[4], l: a[5], org: 'of', type: 'mc', html: true, opc: opcPre(a[0]) }; }); }
    if (TEO.lec[t] && !regd['l' + t]) {
      regd['l' + t] = 1; const L = TEO.lec[t];
      (L.qs || []).forEach(q => { Q[q.id] = { id: q.id, t, q: q.q, o: q.o, a: q.a || 0, w: q.w, r: q.r || 2, l: q.l, org: q.org || 'nu', type: 'mc', html: true, opc: opcId(q.id) || opcLec(q.l) }; });
      L.lessons.forEach(l => { let n = 0; l.steps.forEach(s => { if (s.k !== 'recap' && opcPaso(l.id, s)) s.opc = true; if (s.k !== 'q' && s.k !== 'predict') return; s.id = l.id + (s.k === 'q' ? '-q' : '-p') + (++n); s.html = true; if (s.k === 'q') Q[s.id] = Object.assign({}, s, { t, l: l.id, org: 'nu', r: 2, enLec: true }); }); });
    }
  });
}
const temaLec = id => { const m = /^T(\d+)-/.exec(id || ''); return m ? +m[1] : 0; };
const lecInfo = id => { const i = idx(temaLec(id)); return i && i.lec.find(l => l[0] === id); };
const sello = o => '<span class="t-org ' + (o === 'of' ? 'of' : 'nu') + '">' + (o === 'of' ? 'Oficial' : 'Nuevo') + '</span>';
const aLec = l => lecInfo(l) ? ' <button type="button" class="linkbtn" data-tles="' + l + '">Repasar: ' + esc(lecInfo(l)[1]) + '</button>' : '';
/* contenido opcional (teo/opcional.js): lo que amplía el temario */
const OPC = TEO.opc || {}, sinEt = s => String(s || '').replace(/<[^>]+>/g, '').trim();
const opcPre = id => (OPC.bloques || []).includes(String(id).replace(/-\d+$/, ''));
const opcLec = id => (OPC.lecciones || []).includes(id);
const opcPaso = (lid, s) => opcLec(lid) || ((OPC.pasos || {})[lid] || []).some(a => sinEt(s.h || s.q).startsWith(a));
const opcId = id => ['nuevas', 'cortas', 'ejercicios'].some(k => (OPC[k] || []).includes(id));
const opcGen = g => (OPC.generadores || []).includes(g);
const ETQ_OPC = '<span class="t-opc" title="Amplía el temario: no entra en los simulacros">Opcional</span>';
const opcRep = (t, n) => ((OPC.repaso || {})[t] || []).includes(sinEt(n)) ? ' ' + ETQ_OPC : '';
const origen = (o, l, op) => '<div class="t-src">' + sello(o) + (op ? ETQ_OPC : '') + aLec(l) + '</div>';
/* explicación: por qué es la buena, por qué fallan las otras, su sello y la lección */
function explica(q) {
  const h = q.w ? '<p>' + q.w[q.a] + '</p><ul class="t-malas">' + q.o.map((o, i) => i === q.a ? '' : '<li><b>' + o + '</b> ' + q.w[i] + '</li>').join('') + '</ul>' : '<div>' + (q.e || '') + '</div>';
  return h + origen(q.org, q.l, q.opc);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tles]'); if (b) { e.preventDefault(); verLeccion(b.dataset.tles); } });
/* lectura de una lección en una hoja, sin salir de la pregunta */
function verLeccion(id) {
  const t = temaLec(id);
  con([fLec(t)], () => {
    const l = TEO.lec[t] && TEO.lec[t].lessons.find(x => x.id === id); if (!l) return;
    sheet('<div class="eyebrow">Tema ' + t + '</div><h3>' + esc(l.title) + '</h3><div class="learn">' + l.steps.filter(s => s.k === 'learn' || s.k === 'trap').map(s => (s.h ? '<h4>' + s.h + '</h4>' : '') + (s.k === 'trap' ? '<div class="trap"><b>Cuidado</b>' + s.b + '</div>' : s.b)).join('') + '</div>', { center: true });
  });
}

/* Elegir n preguntas: primero lo fallado y lo que toca, luego lo no visto por relevancia; repartidas entre temas
   y sin repetir lección mientras queden otras. */
function elige(ts, n, o) {
  o = o || {}; const c = T().c, d = DAY(), por = {}, opc = o.opc !== undefined ? o.opc : !!T().cfg.opc;
  const vale = q => ts.includes(q.t) && !q.enLec && (opc || !q.opc) && q.r >= (o.rmin || 2) && (!o.lec || q.l === o.lec) && (!o.solo || (o.solo === 'fallos' ? c[q.id] && !c[q.id][4] : !c[q.id]));
  ts.forEach(t => { por[t] = []; });
  Object.keys(Q).forEach(id => { const q = Q[id]; if (!vale(q)) return; const k = c[id]; let p = Math.random() * 1.2 + (q.r === 3 ? 1.4 : 0); if (!o.azar) p += !k ? 1.6 : k[1] <= d ? (k[4] ? 1.4 : 2.6) : -2; por[q.t].push([p, id]); });
  ts.forEach(t => por[t].sort((a, b) => b[0] - a[0]));
  const usadas = {}, out = []; let quedan = shuffle(ts.filter(t => por[t].length));
  while (out.length < n && quedan.length) {
    for (const t of quedan) {
      if (out.length >= n) break; const P = por[t]; let k = 0, mejor = Infinity;
      for (let i = 0; i < Math.min(14, P.length); i++) { const u = (usadas[Q[P[i][1]].l || '?' + t] || 0) - P[i][0] / 10; if (u < mejor) { mejor = u; k = i; } }
      const id = P.splice(k, 1)[0][1], l = Q[id].l || '?' + t; usadas[l] = (usadas[l] || 0) + 1; out.push(id);
    }
    quedan = quedan.filter(t => por[t].length);
  }
  return shuffle(out);
}
function sesion(titulo, ids, extra) {
  ids = ids.filter(id => Q[id]); if (!ids.length) { toast('No hay preguntas con esa selección. Prueba con otro tema u otro filtro.'); return; }
  SA.openPlayer(Object.assign({ mode: 'teo', title: titulo, relearn: true,
    queue: ids.map(id => { const q = Q[id]; return Object.assign({}, q, { k: 'q', h: '', e: q.enLec ? (q.e || '') + '<div class="t-src">' + aLec(q.l) + '</div>' : explica(q), label: 'Tema ' + q.t + ' · ' + idx(q.t).title }); }),
    grade: (id, ok) => nota1(id, ok, Q[id] && Q[id].l) }, extra || {}));
}
function deTarjetas(ids, titulo, max) { const ts = [...new Set(ids.map(temaDe))].filter(t => t && idx(t)); return con(ts.map(fTest), () => sesion(titulo, shuffle(ids.filter(i => Q[i])).slice(0, max))); }
function repasar() { const ids = pendientes(); if (!ids.length) { toast('No tienes repasos para hoy.'); return; } return deTarjetas(ids, 'Repaso de hoy', 30); }
function testFallos() { const ids = fallos(); if (!ids.length) { toast('Aún no tienes fallos guardados.'); return; } return deTarjetas(ids, 'Tus fallos', 20); }
function testRapido(ts, n, o) { n = n || T().cfg.n || 10; return con(ts.map(fTest), () => sesion(ts.length === 1 ? 'Tema ' + ts[0] + ', ' + idx(ts[0]).title : 'Test', elige(ts, n, o))); }

/* iconos de la navegación y de los modos (trazo de 24 px) */
const TICO = {
  inicio: '<path d="m4 11 8-7 8 7v9h-5.5v-6h-5v6H4z"/>', test: '<path d="m4 6.5 1.5 1.5L8 5M4 13l1.5 1.5L8 11.5M4 19.5 5.5 21 8 18M12 6.5h8M12 13h8M12 19.5h8"/>',
  simulacro: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>', cortas: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19 4 20ZM14 6.5l3.5 3.5"/>',
  ejercicios: '<path d="M3 20h18M4 6h7v4H4zM9 13h9v4H9z"/>', repaso: '<path d="M13 3 5 13.5h6L10 21l8.5-11h-6z"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  solo: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.5 2.3 2.3L15.5 10"/>'
};
const icono = k => '<svg class="nx-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TICO[k] || '') + '</svg>';
/* ================= RUTAS Y NAVEGACIÓN ================= */
let R = { v: 'inicio' };
const NAV = [['inicio', 'Inicio'], ['test', 'Test'], ['simulacro', 'Simulacros'], ['cortas', 'Cortas'], ['ejercicios', 'Ejercicios'], ['repaso', 'Repaso'], ['plan', 'Plan']];
const PADRE = { tema: 'inicio', examen: 'simulacro', resultado: 'simulacro', corta: 'cortas', ejercicio: 'ejercicios', creditos: 'inicio', video: 'inicio', vfij: 'inicio' };
const V = () => $('#v-teoria');
function ir(v, o) { R = Object.assign({ v }, o || {}); if (V().hidden) SA.go('teoria'); else SA.ui.vt(pinta); try { scrollTo({ top: 0 }); } catch (e) { /* */ } }
const VISTAS = {};
let tecla = null;
function pinta() {
  const v = V(); v.innerHTML = ''; paraReloj(); tecla = null;
  document.body.classList.toggle('t-enexamen', R.v === 'examen'); document.body.classList.toggle('nx-foco', R.v === 'corta' || R.v === 'video' || R.v === 'vfij'); v.classList.toggle('nx-ancho', R.v === 'inicio'); v.dataset.v = R.v;
  $$('#tnav .tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === (PADRE[R.v] || R.v)));
  (VISTAS[R.v] || VISTAS.inicio)(v);
}
function fuera() { paraReloj(); document.body.classList.remove('t-enexamen', 'nx-foco'); }
const nav = $('#tnav'); if (nav) NAV.forEach(([k, n]) => { const b = el('button', 'tab', icono(k) + '<span class="nx-et">' + n + '</span>'); b.dataset.t = k; b.setAttribute('role', 'tab'); b.onclick = () => ir(k); nav.appendChild(b); });
const cab = (v, t, d) => { v.insertAdjacentHTML('beforeend', '<div class="t-cab"><h2 class="title">' + t + '</h2>' + (d ? '<p class="lead">' + d + '</p>' : '') + '</div>'); };
const boton = (txt, cls, fn) => { const b = el('button', 'btn ' + (cls || ''), txt); b.type = 'button'; b.onclick = fn; return b; };
const enlace = (txt, fn) => { const b = el('button', 'linkbtn', txt); b.type = 'button'; b.onclick = fn; return b; };
const barra = p => '<span class="t-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>';
const fila = (n, txt, p, der, fn, cls) => { const b = el('button', 't-tema ' + (cls || ''), '<b>' + n + '</b><span>' + txt + '</span>' + (p == null ? '' : barra(p)) + '<em>' + der + '</em>'); b.type = 'button'; b.onclick = fn; return b; };
const modo = (n, d, fn, cls) => { const b = el('button', 't-modo ' + (cls || ''), '<b>' + n + '</b><small>' + d + '</small>'); b.type = 'button'; b.onclick = fn; return b; };

/* selector de temas: todos, por bloque o sueltos */
function selTemas(sel, cambia) {
  const w = el('div', 't-sel'), set = new Set(sel), f1 = el('div', 'row'), f2 = el('div', 'row');
  const del = k => k === 'todo' ? TODOS : TEO.idx.filter(i => i.block === k).map(i => i.t);
  const pin = () => { $$('[data-t]', w).forEach(b => b.setAttribute('aria-pressed', set.has(+b.dataset.t))); $$('[data-b]', w).forEach(b => { const ts = del(b.dataset.b); b.setAttribute('aria-pressed', ts.length === set.size && ts.every(t => set.has(t))); }); cambia([...set].sort((a, b) => a - b)); };
  [['todo', 'Todo el temario']].concat(Object.entries(BLOQ)).forEach(([k, n]) => { const b = el('button', 'chip', n); b.dataset.b = k; b.onclick = () => { set.clear(); del(k).forEach(t => set.add(t)); pin(); }; f1.appendChild(b); });
  TEO.idx.forEach(i => { const b = el('button', 'chip t-num', String(i.t)); b.dataset.t = i.t; b.title = i.title; b.setAttribute('aria-label', 'Tema ' + i.t + ', ' + i.title); b.onclick = () => { if (set.size === TODOS.length) { set.clear(); set.add(i.t); } else if (!set.has(i.t)) set.add(i.t); else if (set.size > 1) set.delete(i.t); else { toast('Deja al menos un tema'); return; } pin(); }; f2.appendChild(b); });
  w.append(f1, f2); pin(); return w;
}
function unaDe(ops, cur, cambia) { const w = el('div', 'row ' + (ops.every(o => typeof o[1] === 'number') ? 'nx-rn' : ops.some(o => String(o[1]).length > 12) ? 'nx-rc' : '')); ops.forEach(([k, n]) => { const b = el('button', 'chip', n); b.dataset.k = k; b.setAttribute('aria-pressed', k === cur); b.onclick = () => { $$('.chip', w).forEach(x => x.setAttribute('aria-pressed', x === b)); cambia(k); }; w.appendChild(b); }); return w; }
const selN = (ns, cur, cambia) => unaDe(ns.map(n => [n, n]), cur, cambia);

/* ================= PLAN HASTA EL EXAMEN ================= */
/* Función pura: (días que quedan, dominio por tema 0–100, repasos de hoy) → lista de días.
   Primero los temas por dominar, con más días para los que más pesan; después, simulacros y lo más flojo. */
const PESO = { 1: 1, 2: 1, 3: 1.2, 4: 1.6, 5: 1, 6: 1.5, 7: 1.6, 8: .9, 9: 1.3, 10: 1.4 };
function plan(left, dom, hoyRep) {
  const dias = []; if (left < 0) return dias;
  const falta = TODOS.filter(t => dom[t] < 70).map(t => [t, PESO[t] * (1 - dom[t] / 100)]);
  const fin = left >= 12 ? Math.min(8, Math.round(left * .28)) : left >= 5 ? 2 : left >= 2 ? 1 : 0; // días de simulacros al final (incluye la víspera)
  const est = Math.max(0, left - fin), cola = [], tot = falta.reduce((a, x) => a + x[1], 0) || 1;
  if (falta.length && est >= falta.length) {
    let rest = est; falta.forEach(([t, p], i) => { const quedan = falta.length - i - 1; let n = Math.max(1, Math.min(4, Math.round(est * p / tot), rest - quedan)); rest -= n; for (let k = 0; k < n; k++) cola.push([[t, k + 1, n]]); });
  } else if (falta.length && est > 0) { const por = Math.ceil(falta.length / est); for (let i = 0; i < falta.length; i += por) cola.push(falta.slice(i, i + por).map(x => [x[0], 1, 1])); }
  else if (falta.length && left > 0) cola.push(falta.map(x => [x[0], 1, 1]));
  const flojo = TODOS.slice().sort((a, b) => dom[a] - dom[b]); let f = 0, alt = 0;
  for (let k = 0; k <= left; k++) {
    const it = []; if (k === 0 && hoyRep) it.push({ k: 'rep', n: hoyRep });
    if (k === left) it.push({ k: 'examen' });
    else if (cola.length && (k < left - 1 || left === 1)) { cola.shift().forEach(([t, p, n]) => it.push({ k: 'tema', t, p, n })); if (k % 7 === 6) it.push({ k: 'simt' }); }
    else if (k === left - 1) it.push({ k: 'rapido' }, { k: 'fallos' });
    else if (alt++ % 2 === 0) it.push({ k: 'simc' });
    else { it.push({ k: 'flojo', ts: [flojo[f % 10], flojo[(f + 1) % 10]] }, { k: 'fallos' }); f += 2; }
    dias.push({ i: k, it });
  }
  return dias;
}
const miPlan = () => { const dom = {}; TODOS.forEach(t => { dom[t] = pct(t); }); return plan(diasExamen(), dom, pendientes().length); };
/* texto, acción y minutos de cada cosa del plan */
function tarea(x) {
  if (x.k === 'rep') return ['Repaso de hoy: ' + x.n + (x.n === 1 ? ' pregunta' : ' preguntas'), repasar, Math.max(1, Math.round(Math.min(30, x.n) * .6))];
  if (x.k === 'tema') return ['Tema ' + x.t + ', ' + idx(x.t).title + (x.n > 1 ? ' (día ' + x.p + ' de ' + x.n + ')' : ''), () => ir('tema', { t: x.t }), 35];
  if (x.k === 'simt') return ['Simulacro solo de test', () => ir('simulacro'), cfg().minTest];
  if (x.k === 'simc') return ['Simulacro completo', () => ir('simulacro'), cfg().min];
  if (x.k === 'flojo') return ['Lo más flojo: temas ' + x.ts.join(' y '), () => ir('test', { ts: x.ts }), 25];
  if (x.k === 'fallos') return ['Test con tus fallos', testFallos, 15];
  if (x.k === 'rapido') return ['Repaso rápido de todo el temario', () => ir('repaso', { ts: TODOS }), 60];
  return ['Examen', null, 0];
}
const fechaTxt = f => new Date(f + 'T00:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/* ================= INICIO ================= */
const COLB = { I: '#ff8a5c', II: '#e0619d', III: '#f2a93b', IV: '#9b7fe0' };
const arcoD = (r, a0, a1) => { const p = a => [200 + r * Math.cos(a), 200 + r * Math.sin(a)], [x0, y0] = p(a0), [x1, y1] = p(a1); return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2); };
/* anillo de temas: un arco por tema; la pista se ve siempre en el color de su bloque, así que al 0 % no queda vacío */
function anillo() {
  const ts = TEO.idx, N = ts.length, paso = 2 * Math.PI / N, h = .05;
  let s = '<svg class="nx-anillo" viewBox="0 0 400 400" role="group" aria-label="Dominio por tema: elige un arco para abrir su tema"><circle class="nx-an-guia" cx="200" cy="200" r="112"/><circle class="nx-an-cometa" cx="200" cy="200" r="122"/>';
  ts.forEach((i, k) => {
    const a0 = -Math.PI / 2 + k * paso + h, a1 = a0 + paso - 2 * h, d = arcoD(150, a0, a1), am = (a0 + a1) / 2, p = pct(i.t);
    s += '<g class="nx-arco" data-k="' + k + '" data-t="' + i.t + '" tabindex="0" role="link" aria-label="Tema ' + i.t + ', ' + esc(i.title) + ', ' + p + ' % dominado" style="--c:' + COLB[i.block] + ';--p:' + p + '"><title>Tema ' + i.t + ' · ' + esc(i.title) + ' · ' + p + ' %</title><path class="pista" d="' + d + '" pathLength="100"/><path class="lleno" d="' + d + '" pathLength="100"/>' +
      '<circle class="semilla" cx="' + (200 + 150 * Math.cos(a0)).toFixed(1) + '" cy="' + (200 + 150 * Math.sin(a0)).toFixed(1) + '" r="6"/><path class="toque" d="' + d + '"/>' +
      '<text x="' + (200 + 186 * Math.cos(am)).toFixed(1) + '" y="' + (200 + 186 * Math.sin(am)).toFixed(1) + '" aria-hidden="true">' + i.t + '</text></g>';
  });
  return s + '</svg>';
}
VISTAS.inicio = v => {
  const left = diasExamen(), hoy = (miPlan()[0] || { it: [] }).it, run = T().run, n = T().cfg.n || 10;
  const media = Math.round(TODOS.reduce((a, t) => a + pct(t), 0) / TODOS.length), tareas = hoy.map(x => [x].concat(tarea(x))), pri = tareas.find(x => x[2]);
  /* portada: parte clara con la cuenta atrás y el anillo de temas, horizonte y parte berenjena con los modos */
  const h = el('section', 'nx-hero nx-hero-te'); h.dataset.hz = 'te'; h.dataset.media = media;
  const cuenta = left > 1 ? '<b class="nx-num" data-n="' + left + '">' + left + '</b><span class="nx-num-u">días</span>' : left === 1 ? '<b class="nx-num" data-n="1">1</b><span class="nx-num-u">día</span>' : left === 0 ? '<b class="nx-num nx-num-txt">Hoy</b>' : '<b class="nx-num nx-num-txt">Ya pasó</b>';
  const sub = left > 0 ? 'para el examen del ' + fechaTxt(cfg().fecha) + '.' : left === 0 ? 'Hoy es el examen. Repasa con calma.' : 'El examen ya ha pasado. Puedes cambiar la fecha en Plan.';
  const cinta = (left > 0 ? 'Quedan ' + left + (left === 1 ? ' día · ' : ' días · ') : '') + 'Examen del ' + fechaTxt(cfg().fecha) + ' · Test · Cortas · Planificación · Memoria · Memoria virtual · Archivos · Discos · ';
  h.innerHTML = '<div class="nx-hero-in"><div class="nx-hero-txt"><h1 class="nx-h1">Teoría</h1><p class="nx-cuenta">' + cuenta + '</p><p class="nx-hero-sub">' + sub + '</p><div class="nx-acc"></div></div>' +
    '<div class="nx-an-caja">' + anillo() + '<div class="nx-an-centro" aria-hidden="true"><b class="nx-an-n" data-n="' + media + '">' + media + '</b><span class="nx-an-u">%</span><small class="nx-an-q">dominado de media</small></div></div></div>' +
    '<div class="nx-hz" aria-hidden="true"><div class="nx-cinta"><span>' + esc(cinta.repeat(4)) + '</span></div></div><div class="nx-hero-abajo"></div>';
  const acc = $('.nx-acc', h);
  if (run) { acc.classList.add('exresume'); acc.appendChild(boton('<small>' + esc(run.title) + ' a medias</small>Seguir', 'big acc nx-cta nx-cta2', () => ir('examen'))); }
  else if (pri) acc.appendChild(boton('<small>Para hoy · ' + pri[3] + ' min</small>' + esc(pri[1]), 'big acc nx-cta nx-cta2', pri[2]));
  else acc.appendChild(boton('Test de ' + n + ' preguntas', 'big acc nx-cta', () => testRapido(TODOS)));
  const g = el('div', 't-modos'), con_ = (k, b) => { b.insertAdjacentHTML('afterbegin', icono(k)); return b; };
  g.append(
    con_('test', modo('Test de ' + n + ' preguntas', 'De todo el temario, con la explicación al momento', () => testRapido(TODOS), 'nx-m-gran')),
    con_('simulacro', modo('Simulacro completo', 'Test, cortas y ejercicios, con tiempo', () => nuevo('c', TODOS))),
    con_('solo', modo('Simulacro solo test', cfg().test.n + ' preguntas, cada fallo resta un tercio', () => nuevo('t', TODOS))),
    con_('cortas', modo('Preguntas cortas', 'Escribes y comparas con la respuesta modelo', () => ir('cortas'))),
    con_('ejercicios', modo('Ejercicios', 'Problemas distintos cada vez, corregidos', () => ir('ejercicios'))),
    con_('repaso', modo('Repaso rápido', 'Cada tema de un vistazo', () => ir('repaso'))));
  $('.nx-hero-abajo', h).appendChild(g);
  v.appendChild(h);
  $$('.nx-arco', h).forEach(a => { a.addEventListener('click', () => { if (a.dataset.toque === 'resalta') { a.dataset.toque = ''; return; } ir('tema', { t: +a.dataset.t }); }); a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir('tema', { t: +a.dataset.t }); } }); });
  /* para hoy */
  if (tareas.length) {
    const s = el('section', 'nx-sec t-hoy'); s.innerHTML = '<header class="nx-sec-cab"><h2>Para hoy</h2></header>'; $('header', s).appendChild(enlace('Ver el plan completo', () => ir('plan')));
    const tg = el('div', 'nx-tareas'); tareas.forEach(([x, txt, fn, m], k) => { if (!fn) { tg.appendChild(el('p', 'nx-tarea-txt', esc(txt))); return; } const b = el('button', 't-tarea nx-tarea' + (k ? '' : ' pri'), '<i>' + (k + 1) + '</i><span>' + esc(txt) + '</span><em>' + m + ' min</em>'); b.type = 'button'; b.onclick = fn; tg.appendChild(b); });
    s.appendChild(tg); v.appendChild(s);
  }
  /* temas: carpetas de cristal */
  const st = el('section', 'nx-sec'); st.innerHTML = '<header class="nx-sec-cab"><h2>Temas</h2><p>' + media + ' % dominado de media · cada tema tiene lecciones, test y simulacro</p></header>';
  const tg = el('div', 'nx-temas');
  TEO.idx.forEach(i => { const p = pct(i.t), nl = (i.lec || []).length, b = el('button', 'nx-carpeta', '<span class="nx-ca-pes">' + BLOQ[i.block] + '</span><span class="nx-ca-n">' + String(i.t).padStart(2, '0') + '</span><b>' + esc(i.title) + '</b><span class="nx-ca-meta">' + (nl ? nl + ' lecciones · ' : '') + p + ' %</span><span class="nx-ca-barra" aria-hidden="true"><i style="width:' + p + '%"></i></span>');
    b.type = 'button'; b.dataset.t = i.t; b.style.setProperty('--c', COLB[i.block]); b.setAttribute('aria-label', 'Tema ' + i.t + ', ' + i.title + ', ' + p + ' % dominado'); b.onclick = () => ir('tema', { t: i.t }); tg.appendChild(b); });
  st.appendChild(tg); v.appendChild(st);
  const f = el('p', 'small muted nx-pie'); f.appendChild(enlace('Acerca de esta app', () => ir('creditos'))); v.appendChild(f);
};

/* ================= TEMA ================= */
/* miniatura de una lección (Nombres con su miniatura, fusionado con la lista): la primera idea de la lección, sin tapar el selector de estado */
function miniLec(s, t, i) {
  const fl = fLec(t)[0]; if (fl && !tiene(fl)) carga(fl).catch(() => {});
  const m = el('div', 'nx-lmini'); m.setAttribute('aria-hidden', 'true'); s.appendChild(m); s.classList.add('nx-conmini'); let cur = null;
  const idea = id => { const L = TEO.lec && TEO.lec[t], l = L && (L.lessons || []).find(x => x.id === id), st = l && l.steps.find(x => x.k === 'learn'); if (!st) return null;
    const tx = String(st.b || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), fr = (tx.match(/^.*?[.:;](?=\s|$)/) || [tx])[0]; return [st.h || '', fr.length > 180 ? fr.slice(0, 177) + '…' : fr]; };
  const pon = b => { if (cur === b) return; cur = b; if (!b) { m.classList.remove('on'); return; }
    const n = b.querySelector('b'), d = idea(b.dataset.l), num = n ? n.textContent : '';
    m.innerHTML = '<span class="nx-lmini-ic" style="--c:' + (COLB[i.block] || 'var(--accent)') + '">' + esc(num) + '</span><span class="nx-lmini-t"><small>' + (d ? esc(d[0]) : 'Lección de ' + esc(b.dataset.min || '') + ' min') + '</small>' + (d ? '<span>' + esc(d[1]) + '</span>' : '<span>' + esc((b.querySelector('span') || {}).textContent || '') + '</span>') + '</span>';
    const w = b.parentElement, top = w.offsetTop, h = m.offsetHeight || 80; m.style.top = (top - h - 8 < 40 ? top + w.offsetHeight + 8 : top - h - 8) + 'px'; m.classList.add('on'); };
  s.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.nx-lecf > .t-tema'); if (b) pon(b); else if (!e.target.closest('.nx-lmini')) pon(null); });
  s.addEventListener('pointerleave', () => pon(null)); s.addEventListener('focusin', e => { const b = e.target.closest('.nx-lecf > .t-tema'); pon(b && b.matches(':focus-visible') ? b : null); }); s.addEventListener('focusout', () => pon(null));
}
VISTAS.tema = v => {
  const i = idx(R.t), t = i.t, les = T().les; cab(v, esc(i.title), i.desc || '');
  v.lastChild.insertAdjacentHTML('afterbegin', '<div class="eyebrow">Tema ' + t + ' · ' + BLOQ[i.block] + '</div>'); v.lastChild.insertAdjacentHTML('beforeend', '<div class="t-dom nx-dom" style="--p:' + pct(t) + '">' + barra(pct(t)) + '<b><span>' + pct(t) + '</span> % dominado</b></div>');
  const sig = i.lec.find(l => !les[l[0]]), g = el('div', 't-modos'); let n = T().cfg.n || 10;
  if (i.lec.length) g.appendChild(modo(sig ? 'Lección: ' + esc(sig[1]) : 'Lecciones completas', sig ? sig[2] + ' min' : 'Has hecho las ' + i.lec.length + '. Puedes repetirlas', () => sig ? leccion(sig[0]) : $('.t-lecs', v).scrollIntoView({ behavior: REDUCED() ? 'auto' : 'smooth' }), 'pri'));
  const bt = el('div', 't-modo t-test'), bb = el('button', '', '<b>Test de <i>' + n + '</i> preguntas</b><small>Solo de este tema, corregido al momento</small>'); bb.onclick = () => testRapido([t], n); const sn = selN([5, 10, 20, 40], n, x => { n = x; T().cfg.n = x; save(); $('i', bb).textContent = x; }); sn.className = 'seg nx-segn'; sn.setAttribute('role', 'group'); sn.setAttribute('aria-label', 'Número de preguntas'); bt.append(bb, sn); g.appendChild(bt);
  g.append(modo('Simulacro completo', 'El formato del examen, solo con este tema', () => nuevo('c', [t])), modo('Simulacro solo test', 'Con tiempo, penalización y nota', () => nuevo('t', [t])));
  if (i.short) g.appendChild(modo('Preguntas cortas', i.short + ' con respuesta modelo', () => ir('cortas', { ts: [t] })));
  if ((TEO.ejt || []).includes(t)) g.appendChild(modo('Ejercicios', 'Problemas de este tema', () => ir('ejercicios', { t }))); if (i.rep) g.appendChild(modo('Repaso rápido', 'El tema de un vistazo', () => ir('repaso', { ts: [t] }))); v.appendChild(g);
  if (i.lec.length) { const s = el('section', 't-bloque t-lecs', '<h3>Lecciones</h3>'); i.lec.forEach((l, k) => { const f = fuerzaLec(l[0]), w = el('div', 'nx-lecf'), e = nivelLec(l[0], f); w.appendChild(fila(les[l[0]] ? '✓' : k + 1, esc(l[1]) + (opcLec(l[0]) ? ' ' + ETQ_OPC : (OPC.pasos || {})[l[0]] ? ' <span class="t-opc t-opcp" title="Algunos pasos amplían el temario y se pueden saltar">Parte opcional</span>' : ''), Math.round(f * 100), l[2] + ' min', () => leccion(l[0]), les[l[0]] ? 'hecha' : '')); w.appendChild(el('span', 'nx-est', NIVL[e])); const h = w.lastChild; h.dataset.k = e; h.dataset.tl = l[0]; h.dataset.hecha = les[l[0]] ? 1 : 0; w.firstChild.dataset.l = l[0]; w.firstChild.dataset.min = l[2]; s.appendChild(w); }); miniLec(s, t, i); v.appendChild(s); zonaVid(v, t, s); }
  { const f = [!i.lec.length && 'las lecciones', !i.short && 'las preguntas cortas', !i.rep && 'el repaso rápido', !i.tags && 'la revisión de una parte de las preguntas oficiales'].filter(Boolean); if (f.length) v.appendChild(el('p', 't-falta', '<b>En preparación:</b> ' + (f.length > 1 ? f.slice(0, -1).join(', ') + ' y ' + f[f.length - 1] : f[0]) + '.')); }
};
function leccion(id) {
  const t = temaLec(id); return con([fLec(t), fEj()], () => {
    const L = TEO.lec[t].lessons, l = L.find(x => x.id === id); if (!l) return; const sig = L[L.indexOf(l) + 1];
    SA.openPlayer({ mode: 'teo', leccion: true, lesson: { id: l.id, title: l.title }, title: 'Tema ' + t + ' · ' + l.title, relearn: true, queue: l.steps.map(s => Object.assign({}, s)), grade: (q, ok) => nota1(q, ok, l.id),
      after: () => sig ? leccion(sig.id) : testRapido([t]), afterTxt: sig ? 'Siguiente lección' : 'Test del tema',
      fin: P => { const d = T().les[id]; T().les[id] = { d: DAY(), p: P.tot ? Math.round(P.ok / P.tot * 100) : 100, n: (d && d.n || 0) + 1 }; SA.ui.dly().les++; save(); addXP(d ? 8 : 20, 'lección completada', true); } });
  });
}

/* ================= VÍDEOS DEL TEMA (fase G) =================
   El director deja en videos/tNN/partes.json hasta 5 partes por tema y el usuario graba videos/tNN/tNN-N.mp4.
   tools/videos_indice.js escribe videos/indice.json con los temas que tienen partes.json y los .mp4 que existen.
   Estado, opcional y compatible con guardados antiguos: S.teo.vmod {tema: 'l' | 'v'} (cómo estudia cada tema) y
   S.teo.vid {'tema-parte': {t: segundo por el que iba, r: [[desde, hasta]] visto, f: fracción vista, q: {ok, tot} del test,
   c: día en que terminó las cortas, cr: día en que contó como sus lecciones}}. */
const VID = { ix: undefined, ip: null, p: {}, pp: {} };
const ICV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3.5"/><path d="M10.5 9.3v5.4l4.6-2.7z" fill="currentColor"/></svg>';
const tVid = () => { const t = T(); ['vmod', 'vid'].forEach(k => { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; }); return t; };
const vModo = t => { const m = T().vmod; return m && typeof m === 'object' && m[t] === 'v' ? 'v' : 'l'; };
const vLee = (t, n) => { const o = T().vid, x = o && typeof o === 'object' ? o[t + '-' + n] : null; return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
const vRec = (t, n) => { const o = tVid().vid, k = t + '-' + n; if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; return o[k]; };
const jget = u => typeof fetch !== 'function' ? Promise.resolve(null) : fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
/* videos/videos.js (tools/videos_indice.js) trae el índice y las partes en un <script>, que también carga con file:// (doble clic en index.html);
   si no está, se leen indice.json y partes.json con fetch */
const vjs = () => VID.sp || (VID.sp = new Promise(res => { const s = document.createElement('script'); s.src = 'videos/videos.js'; s.onload = () => res(window.SA_VID); s.onerror = () => { s.remove(); res(null); }; document.head.appendChild(s); }).then(x => x && typeof x === 'object' && x.temas && typeof x.temas === 'object' && !Array.isArray(x.temas) ? x : null));
const vidIdx = () => VID.ix !== undefined ? Promise.resolve(VID.ix) : VID.ip || (VID.ip = vjs().then(x => x ? x : jget('videos/indice.json')).then(j => (VID.ix = j && j.temas && typeof j.temas === 'object' && !Array.isArray(j.temas) ? j.temas : null)));
const vstr = (x, max) => typeof x === 'string' ? x.slice(0, max || 4000) : '';
/* lo que llega de los archivos es texto: se escapa. Las preguntas propias de los vídeos llevan el sello «Nuevo» */
const vNuevo = () => '<div class="t-src">' + sello('nu') + '</div>';
function limpiaPartes(j, t, mp4s) {
  if (!j || typeof j !== 'object' || !Array.isArray(j.partes) || (j.tema != null && +j.tema !== t)) return null;
  const lecs = new Set(idx(t).lec.map(l => l[0])), vistas = new Set();
  const ps = j.partes.filter(p => p && typeof p === 'object' && Number.isInteger(+p.n) && +p.n >= 1 && +p.n <= 5 && typeof p.titulo === 'string' && /^[\w.-]+\.mp4$/.test(p.archivo || '')).map(p => ({
    n: +p.n, titulo: vstr(p.titulo, 200), archivo: p.archivo, min: Math.max(0, Math.round(+p.duracion_min || 0)),
    lecs: (Array.isArray(p.lecciones) ? p.lecciones : []).filter(l => lecs.has(l)),
    test: (Array.isArray(p.test) ? p.test : []).filter(x => x && (typeof x.id_banco === 'string' || x.nueva && typeof x.nueva.enunciado === 'string' && Array.isArray(x.nueva.opciones) && x.nueva.opciones.length >= 2 && Number.isInteger(x.nueva.correcta) && x.nueva.correcta >= 0 && x.nueva.correcta < x.nueva.opciones.length)),
    cortas: (Array.isArray(p.cortas) ? p.cortas : []).filter(x => x && (typeof x.id_vf === 'string' || x.nueva && typeof x.nueva.afirmacion === 'string' && typeof x.nueva.verdadera === 'boolean')),
    hay: mp4s.includes(p.archivo) })).filter(p => !vistas.has(p.n) && !!vistas.add(p.n)).sort((a, b) => a.n - b.n);
  return ps.length ? ps : null;
}
const vidTema = t => vidIdx().then(ix => { const e = ix && ix[t]; if (!e || !idx(t)) return null; if (t in VID.p) return VID.p[t];
  return VID.pp[t] || (VID.pp[t] = vjs().then(x => x && x.partes && x.partes[t] ? x.partes[t] : jget('videos/t' + N2(t) + '/partes.json')).then(j => (VID.p[t] = limpiaPartes(j, t, Array.isArray(e.mp4) ? e.mp4 : [])))); });
const vLoc = (t, p) => 'videos/t' + N2(t) + '/' + p.archivo;
/* en la beta los .mp4 van como adjuntos (/_blob/<id>, ver tools/videos_indice.js); si no hay url o falla, la copia local */
const vUrl = (t, p) => { const e = VID.ix && VID.ix[t], u = e && e.url && typeof e.url === 'object' ? e.url[p.archivo] : null; return typeof u === 'string' && /^\/_blob\/[0-9a-f]{32}$/.test(u) ? u : vLoc(t, p); };
const yLista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a.join('');
const lecsTxt = (t, ls) => !ls.length ? 'esta parte' : (ls.length === 1 ? 'la lección ' : 'las lecciones ') + yLista(ls.map(l => idx(t).lec.findIndex(x => x[0] === l) + 1));
const nomL = id => (lecInfo(id) || [id, id])[1];
function vEstado(t, p) {
  const r = vLee(t, p.n), f = r.f || 0;
  if (r.cr) return ['hecha', 'Completada'];
  if (!p.hay) return ['pend', r.c ? 'Pendiente · preguntas hechas' : 'Pendiente'];
  if (f >= .9) return ['vista', 'Vista · faltan las preguntas'];
  if (r.c) return ['prep', 'Preguntas hechas · visto ' + Math.round(f * 100) + ' %'];
  return f > 0 ? ['empez', 'Visto ' + Math.round(f * 100) + ' %'] : ['sin', 'Sin ver'];
}
/* vídeo visto al 90 % y fijación respondida: cuenta como sus lecciones, igual que el final de una lección (sin tocar el dominio) */
function vCuenta(t, p) {
  const r = vRec(t, p.n); if (r.cr || !r.c || !r.q || (r.f || 0) < .9) return false;
  const ps = r.q.tot ? Math.round(r.q.ok / r.q.tot * 100) : 100;
  p.lecs.forEach(id => { const d = T().les[id]; T().les[id] = { d: DAY(), p: ps, n: (d && d.n || 0) + 1 }; SA.ui.dly().les++; addXP(d ? 8 : 20, 'lección completada', true); });
  r.cr = DAY(); save(); return true;
}
/* portada del tema: «Lecciones | Vídeo» encima de la lista; la elección se guarda por tema */
function zonaVid(v, t, s) {
  const cb = el('div', 't-lvcab'), h = el('h3', '', 'Lecciones'), sv = el('section', 't-bloque t-vids'); sv.hidden = true;
  const h0 = $(':scope > h3', s); if (h0) h0.remove();
  const pri = $('.t-modos > .t-modo.pri', v), priH = pri ? pri.innerHTML : '', priF = pri ? pri.onclick : null;
  const pon = m => { const vv = m === 'v'; s.hidden = vv; sv.hidden = !vv; h.textContent = vv ? 'Vídeo del tema' : 'Lecciones'; if (pri) { pri.innerHTML = priH; pri.onclick = priF; } if (vv) pintaVids(t, sv, pri); };
  const sw = unaDe([['l', 'Lecciones'], ['v', 'Vídeo']], vModo(t), m => { tVid().vmod[t] = m; save(); pon(m); });
  sw.className = 'seg nx-segv'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Estudiar el tema con');
  cb.append(h, sw); s.before(cb); s.after(sv); pon(vModo(t));
}
function pintaVids(t, sv, pri) {
  sv.innerHTML = '<p class="small muted">Cargando el vídeo…</p>'; sv.setAttribute('aria-busy', 'true');
  vidTema(t).then(ps => {
    if (!sv.isConnected || sv.hidden) return; sv.removeAttribute('aria-busy'); sv.innerHTML = '';
    if (!ps) {
      const e = el('div', 'nx-vvacio', '<span class="nx-vvacio-ic">' + ICV + '</span><div><h4>Vídeo en preparación</h4><p>Este tema todavía no tiene vídeo. Cuando esté, lo verás aquí completo, en hasta 5 partes, y cada una acabará con preguntas de test y cortas. Mientras, sigue con las lecciones.</p></div>');
      e.lastChild.appendChild(boton('Seguir con las lecciones', 'ghost', () => { const b = $('.nx-segv [data-k="l"]'); if (b) b.click(); })); sv.appendChild(e); return;
    }
    const min = ps.reduce((a, p) => a + p.min, 0), nl = new Set([].concat(...ps.map(p => p.lecs))).size, hech = ps.filter(p => vLee(t, p.n).cr).length, pend = ps.filter(p => !p.hay).length;
    sv.appendChild(el('p', 'nx-vres', '<b>' + ps.length + (ps.length === 1 ? ' parte' : ' partes') + '</b> · ' + min + ' min · en lugar de ' + nl + (nl === 1 ? ' lección' : ' lecciones') + ' · <b>' + hech + ' de ' + ps.length + '</b> completadas' + (pend ? ' · ' + pend + (pend === 1 ? ' pendiente' : ' pendientes') + ' de grabar' : '')));
    ps.forEach(p => {
      const [k, txt] = vEstado(t, p), f = vLee(t, p.n).f || 0, w = el('div', 'nx-vidf');
      w.appendChild(fila(k === 'hecha' ? '✓' : p.n, esc(p.titulo) + '<small class="nx-vsub">En lugar de ' + lecsTxt(t, p.lecs) + '</small>', Math.round(f * 100), p.min + ' min', () => ir('video', { t, n: p.n }), k === 'hecha' ? 'hecha' : k === 'pend' ? 'nx-vpend' : ''));
      w.firstChild.dataset.n = p.n; w.firstChild.title = p.lecs.map(nomL).join(' · ');
      w.firstChild.setAttribute('aria-label', 'Parte ' + p.n + ': ' + p.titulo + '. ' + p.min + ' minutos, en lugar de ' + lecsTxt(t, p.lecs) + '. ' + txt + '.');
      const st = el('span', 'nx-vest', txt); st.dataset.e = k; w.appendChild(st); sv.appendChild(w);
    });
    if (pri) { const sig = ps.find(p => !vLee(t, p.n).cr);
      pri.innerHTML = sig ? '<b>Vídeo: ' + esc(sig.titulo) + '</b><small>Parte ' + sig.n + ' de ' + ps.length + ' · ' + sig.min + ' min' + (sig.hay ? '' : ' · pendiente de grabar') + '</small>' : '<b>Vídeo completo</b><small>Has completado las ' + ps.length + ' partes. Puedes volver a verlas</small>';
      pri.onclick = () => ir('video', { t, n: (sig || ps[0]).n }); }
  });
}
VISTAS.video = v => {
  const { t, n } = R, i = idx(t); if (!i) { R = { v: 'inicio' }; return pinta(); }
  v.appendChild(enlace('Tema ' + t + ', ' + i.title, () => ir('tema', { t })));
  const box = el('div', 'nx-vvista', '<p class="small muted">Cargando el vídeo…</p>'); v.appendChild(box);
  vidTema(t).then(ps => { if (R.v !== 'video' || !box.isConnected) return; const p = ps && ps.find(x => x.n === n); if (!p) { toast('Este vídeo todavía no está disponible.'); ir('tema', { t }); return; } pintaVideo(box, t, p, ps); });
};
function pintaVideo(box, t, p, ps) {
  box.innerHTML = ''; const r = vRec(t, p.n), j = ps.indexOf(p);
  box.insertAdjacentHTML('beforeend', '<div class="t-cab nx-vcab"><div class="eyebrow">Tema ' + t + ' · Vídeo · parte ' + p.n + ' de ' + ps.length + '</div><h2 class="title">' + esc(p.titulo) + '</h2><p class="lead">' + p.min + ' min · en lugar de ' + lecsTxt(t, p.lecs) + (p.lecs.length ? ': ' + p.lecs.map(l => esc(nomL(l))).join(' · ') : '') + '</p></div>');
  const fig = el('figure', 'nx-vfig'), bar = el('div', 'nx-vbar'), vis = el('div', 'nx-vvis'), acc = el('div', 'row nx-vacc'), sigue = el('p', 'small nx-vsigue'); sigue.hidden = true;
  const vels = [[1, '1×'], [1.25, '1,25×'], [1.5, '1,5×'], [2, '2×']], v0 = vels.some(x => x[0] === T().cfg.vvel) ? T().cfg.vvel : 1;
  let vd = null;
  const vel = unaDe(vels, v0, x => { T().cfg.vvel = x; save(); if (vd) { vd.playbackRate = x; vd.defaultPlaybackRate = x; } });
  vel.className = 'seg nx-vvel'; vel.setAttribute('role', 'group'); vel.setAttribute('aria-label', 'Velocidad de reproducción');
  const ver = () => { const f = r.f || 0;
    vis.innerHTML = '<span class="nx-vvis-t">Visto <b>' + Math.round(f * 100) + ' %</b></span>' + barra(Math.round(f * 100)) + '<small>' + (r.cr ? 'Cuenta como ' + lecsTxt(t, p.lecs) + '.' : f >= .9 ? (r.c ? 'Visto y con las preguntas hechas.' : 'Ya lo has visto: faltan las preguntas.') : 'Con el 90 % visto y las preguntas respondidas cuenta como ' + lecsTxt(t, p.lecs) + '.') + '</small>'; };
  const pend = msg => { fig.innerHTML = '<div class="nx-vpendc"><span class="nx-vvacio-ic">' + ICV + '</span><h3>Vídeo pendiente</h3><p>' + msg + '</p></div>'; fig.classList.add('sin'); bar.hidden = true; sigue.hidden = true; };
  if (p.hay) {
    vd = el('video', 'nx-video'); vd.controls = true; vd.preload = 'metadata'; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.setAttribute('aria-label', 'Vídeo: ' + p.titulo); vd.src = vUrl(t, p); fig.appendChild(vd);
    const R0 = (Array.isArray(r.r) ? r.r : []).filter(x => Array.isArray(x) && x.length === 2 && x[1] > x[0]).map(x => [+x[0], +x[1]]);
    let last = null, g0 = 0;
    const une = (a, b) => { R0.push([a, b]); R0.sort((x, y) => x[0] - y[0]); const m = []; R0.forEach(x => { const u = m[m.length - 1]; if (u && x[0] <= u[1] + .5) u[1] = Math.max(u[1], x[1]); else m.push([x[0], x[1]]); }); R0.length = 0; R0.push(...m); };
    const guarda = ya => { const d = vd.duration; if (!(d > 0) || !isFinite(d)) return; const s = R0.reduce((a, x) => a + Math.max(0, Math.min(d, x[1]) - Math.max(0, x[0])), 0);
      r.r = R0.map(x => [Math.floor(x[0] * 10) / 10, Math.ceil(x[1] * 10) / 10]); r.f = Math.max(r.f || 0, Math.min(1, Math.round(s / d * 1000) / 1000)); r.t = vd.ended || vd.currentTime > d - 3 ? 0 : Math.floor(vd.currentTime);
      const ahora = Date.now(); if (ya || ahora - g0 > 4000) { g0 = ahora; save(); } ver(); };
    vd.addEventListener('loadedmetadata', () => { vd.defaultPlaybackRate = vd.playbackRate = T().cfg.vvel || 1;
      if (r.t > 2 && r.t < vd.duration - 3) { vd.currentTime = r.t; sigue.innerHTML = 'Sigues por donde lo dejaste, en el ' + mmss(r.t) + '. '; sigue.appendChild(enlace('Empezar desde el principio', () => { vd.currentTime = 0; sigue.hidden = true; })); sigue.hidden = false; } ver(); });
    vd.addEventListener('timeupdate', () => { const c = vd.currentTime; if (last != null && !vd.seeking && c > last && c - last < 1.6 * Math.max(1, vd.playbackRate)) une(last, c); last = c; guarda(false); });
    vd.addEventListener('seeking', () => { last = null; }); vd.addEventListener('seeked', () => { last = vd.currentTime; });
    vd.addEventListener('pause', () => guarda(true));
    vd.addEventListener('ended', () => { guarda(true); if (vCuenta(t, p)) { toast('Parte ' + p.n + ' completada: cuenta como ' + lecsTxt(t, p.lecs) + '.'); ver(); return; }
      if (!r.c) { toast('Vídeo terminado. Ahora, las preguntas para fijarlo.'); setTimeout(() => { if (R.v === 'video' && R.t === t && R.n === p.n) fijacion(t, p); }, 900); } });
    vd.addEventListener('error', () => { if (vd.getAttribute('src') !== vLoc(t, p)) { vd.src = vLoc(t, p); return; } pend('No se ha podido cargar el vídeo. Puede que todavía no esté subido.'); });
  } else pend('El vídeo de esta parte todavía no está grabado. Puedes hacer ya las preguntas; para que cuente como ' + lecsTxt(t, p.lecs) + ' tendrás que verlo cuando esté.');
  const nq = p.test.length, nc = p.cortas.length;
  acc.append(boton('Ir a las preguntas', 'acc', () => fijacion(t, p)));
  if (ps[j + 1]) acc.append(boton('Siguiente parte', 'ghost', () => ir('video', { t, n: ps[j + 1].n })));
  if (j > 0) acc.append(boton('Parte anterior', 'ghost', () => ir('video', { t, n: ps[j - 1].n })));
  bar.append(vel, vis); ver();
  box.append(fig, sigue, bar, acc, el('p', 'small muted nx-vnota', (p.hay ? 'Al acabar el vídeo se abren solas las preguntas: ' : 'Preguntas de esta parte: ') + nq + ' de test y ' + nc + (nc === 1 ? ' corta' : ' cortas') + ', sin penalización.'));
}
/* fijación: primero el test con el mismo reproductor que el test del tema y después las cortas como en Cortas */
function fijacion(t, p) {
  con([fTest(t)], () => {
    const lab = 'Fijación · parte ' + p.n;
    const qs = p.test.map((x, k) => {
      if (x.id_banco) { const q = Q[x.id_banco]; if (!q) { console.warn('Vídeo: la pregunta no está en el banco', x.id_banco); return null; } return Object.assign({}, q, { k: 'q', h: '', e: q.enLec ? (q.e || '') + '<div class="t-src">' + aLec(q.l) + '</div>' : explica(q), label: lab }); }
      const z = x.nueva; return { id: 'vid' + t + '-' + p.n + '-' + k, k: 'q', type: 'mc', html: true, t, h: '', label: lab, q: esc(vstr(z.enunciado)), o: z.opciones.map(o => esc(String(o))), a: z.correcta, e: '<div>' + esc(vstr(z.explicacion)) + '</div>' + vNuevo() };
    }).filter(Boolean);
    const r = vRec(t, p.n), sigue = () => ir('vfij', { t, n: p.n });
    if (!qs.length) { r.q = { ok: 0, tot: 0 }; save(); return sigue(); }
    SA.openPlayer({ mode: 'teo', title: lab + ' del tema ' + t, relearn: true, queue: qs, grade: (id, ok) => { if (Q[id]) nota1(id, ok, Q[id].l); },
      fin: P => { r.q = { ok: P.ok, tot: P.tot }; save(); }, after: sigue, afterTxt: p.cortas.length ? 'Seguir con las cortas' : 'Terminar la parte' });
  });
}
VISTAS.vfij = v => {
  const { t, n } = R, i = idx(t); if (!i) { R = { v: 'inicio' }; return pinta(); }
  v.appendChild(enlace('Vídeo: parte ' + n, () => ir('video', { t, n })));
  const box = el('div', 'nx-vfij', '<p class="small muted">Cargando las preguntas…</p>'); v.appendChild(box);
  vidTema(t).then(ps => { if (R.v !== 'vfij' || !box.isConnected) return; const p = ps && ps.find(x => x.n === n); if (!p) { ir('tema', { t }); return; } con([fVf()], () => cortasFij(box, t, p, ps)); });
};
function cortasFij(box, t, p, ps) {
  const r = vRec(t, p.n), j = ps.indexOf(p);
  const cs = p.cortas.map((x, k) => {
    if (x.id_vf) { const c = corta(x.id_vf); if (!c) console.warn('Vídeo: la afirmación no está', x.id_vf); return c ? Object.assign({}, c, { banco: true }) : null; }
    const z = x.nueva, af = esc(vstr(z.afirmacion)), pts = (Array.isArray(z.puntos_clave) ? z.puntos_clave : []).map(s => esc(String(s))).filter(Boolean);
    const op = (((OPC.videos || {})['t' + t + '-' + p.n] || {}).cortas || []).includes(k);
    return { id: 'vfn' + t + '-' + p.n + '-' + k, t, v: z.verdadera, af, opc: op, q: (op ? '<p>' + ETQ_OPC + '</p>' : '') + '<p class="t-vfh">Justifica si es verdadera o falsa:</p><blockquote class="t-af">' + af + '</blockquote>', a: '<p>' + esc(vstr(z.respuesta_modelo)) + '</p>' + vNuevo(), pts: pts.length ? pts : ['Tu justificación dice lo mismo que la respuesta modelo'] };
  }).filter(Boolean);
  let k = 0, justo = false;
  const termina = () => { r.c = DAY(); if (r.cr && (r.f || 0) >= .9) r.cr = 0; if (!r.q) r.q = { ok: 0, tot: 0 }; save(); justo = vCuenta(t, p); };
  const cabeza = tit => box.insertAdjacentHTML('beforeend', '<div class="t-cab nx-vcab"><div class="eyebrow">Tema ' + t + ' · fijación · parte ' + p.n + ' de ' + ps.length + '</div><h2 class="title">' + tit + '</h2></div>');
  const final = () => {
    cabeza('Parte ' + p.n + ' fijada'); const f = r.f || 0, q = r.q || { ok: 0, tot: 0 }, pn = el('section', 'panel nx-vfin');
    pn.innerHTML = '<div class="nx-vfin-k"><div><b>' + q.ok + '/' + q.tot + '</b><small>test a la primera</small></div><div><b>' + cs.length + '</b><small>' + (cs.length === 1 ? 'corta justificada' : 'cortas justificadas') + '</small></div><div><b>' + Math.round(f * 100) + ' %</b><small>del vídeo visto</small></div></div>' +
      (r.cr ? '<p class="nx-vok">' + (justo ? 'Cuenta' : 'Ya contaba') + ' como ' + lecsTxt(t, p.lecs) + (p.lecs.length ? ': ' + p.lecs.map(l => esc(nomL(l))).join(' · ') : '') + '. Lo que has fallado vuelve en el repaso.</p>'
        : '<p class="nx-vno">' + (p.hay ? 'Para que cuente como ' + lecsTxt(t, p.lecs) + ', termina de ver el vídeo: llevas el ' + Math.round(f * 100) + ' % y hace falta el 90 %.' : 'El vídeo de esta parte está pendiente de grabar: cuando esté y lo veas, contará como ' + lecsTxt(t, p.lecs) + '.') + '</p>');
    const f2 = el('div', 'row'); if (!r.cr && p.hay) f2.appendChild(boton('Seguir viendo el vídeo', 'acc', () => ir('video', { t, n: p.n })));
    if (ps[j + 1]) f2.appendChild(boton('Siguiente parte', r.cr || !p.hay ? 'acc' : 'ghost', () => ir('video', { t, n: ps[j + 1].n })));
    f2.appendChild(boton('Volver al tema', 'ghost', () => ir('tema', { t }))); pn.appendChild(f2); box.appendChild(pn);
  };
  const paso = () => {
    box.innerHTML = ''; if (k >= cs.length) return final();
    cabeza('Cortas: ' + (k + 1) + ' de ' + cs.length); const c = cs[k], pnl = el('section', 'panel nx-vcor'), tag = '<div class="steptag">Tema ' + t + ' · afirmación ' + (k + 1) + ' de ' + cs.length + '</div>';
    pnl.innerHTML = tag + '<div class="qtxt">' + c.q + '</div>'; let ver = null;
    const ta = el('textarea', 'feyn t-ta'); ta.setAttribute('aria-label', 'Tu justificación'); ta.placeholder = 'Justifícala como en el examen: entre 5 y 10 líneas.';
    pnl.append(veredicto(null, x => { ver = x; }), el('p', 'small t-avf', AVISO_VF), ta);
    const rr = el('div', 'row'); rr.appendChild(boton('Comparar con la respuesta modelo', 'acc big', () => {
      pnl.innerHTML = tag; const m = el('p', 't-auto');
      const g = (s, sel) => { if (c.banco) { const nueva = !T().sh[c.id]; T().sh[c.id] = { s, p: sel, d: DAY(), x: ta.value.slice(0, 2000) }; save(); if (nueva && ta.value.trim().length > 30) addXP(10, 'corta hecha', true); } m.innerHTML = '<b>' + Math.round(s * 100) + ' %</b> de los puntos clave, según tu autoevaluación.'; };
      pnl.append(comparaVf(c, ver, ta.value, g), m); g(0, []);
      const f = el('div', 'row'); f.appendChild(boton(k + 1 < cs.length ? 'Siguiente afirmación' : 'Terminar la parte', 'acc', () => { k++; if (k >= cs.length) termina(); paso(); try { scrollTo({ top: 0 }); } catch (e) { /* */ } })); pnl.appendChild(f);
    }));
    pnl.appendChild(rr); box.appendChild(pnl); setTimeout(() => { if (ta.isConnected) ta.focus({ preventScroll: true }); }, 60);
  };
  if (!cs.length) termina(); paso();
}

/* ================= TEST LIBRE ================= */
VISTAS.test = v => {
  const c = T().cfg; let ts = R.ts || c.ts || TODOS, n = c.n || 10, fb = c.fb || 'ya', solo = '';
  cab(v, 'Test', 'Elige cuántas preguntas y de qué temas. No cuenta como simulacro.');
  const p = el('section', 'panel t-cfg'), go = boton('', 'acc big', () => {
    Object.assign(T().cfg, { n, ts, fb }); save();
    con(ts.map(fTest), () => { const ids = elige(ts, n, { solo }); if (!ids.length) { toast(solo === 'fallos' ? 'No tienes fallos guardados en esos temas.' : 'No quedan preguntas sin ver en esos temas.'); return; } if (fb === 'ya') sesion('Test', ids); else arranca({ k: 'l', title: 'Test de ' + ids.length + ' preguntas', ts, ids, limit: 0, pen: 1 / 3, pts: 10 }); });
  });
  const tx = () => { go.textContent = 'Empezar ' + n + ' preguntas'; }; tx();
  p.append(el('h3', '', 'Preguntas'), selN([5, 10, 20, 30, 40, 60], n, x => { n = x; tx(); }), el('h3', '', 'Temas'), selTemas(ts, x => { ts = x; }),
    el('h3', '', 'Cuáles'), unaDe([['', 'Las que más te convienen'], ['nuevas', 'Solo las que no he visto'], ['fallos', 'Solo mis fallos']], '', x => { solo = x; }),
    el('h3', '', 'Corrección'), unaDe([['ya', 'Al momento, con explicación'], ['fin', 'Al final, con nota']], fb, x => { fb = x; }),
    el('h3', '', 'Lo opcional'), unaDe([['no', 'Sin lo opcional'], ['si', 'Incluirlo']], c.opc ? 'si' : 'no', x => { c.opc = x === 'si'; save(); }), el('p', 'small muted', 'Lo opcional amplía el temario. Los simulacros nunca lo incluyen.'), go); v.appendChild(p);
};

/* ================= SIMULACROS ================= */
const NOMBRE = { c: 'Simulacro completo', t: 'Simulacro solo test' };
VISTAS.simulacro = v => {
  const E = cfg(), run = T().run; let ts = TODOS; cab(v, 'Simulacros', 'Con tiempo y sin correcciones hasta que entregas.');
  if (run) { const p = el('section', 'panel exresume', '<h3>' + esc(run.title) + ' a medias</h3>'); p.appendChild(boton('Seguir', 'acc', () => ir('examen'))); v.appendChild(p); }
  const p = el('section', 'panel t-cfg'); p.append(el('h3', '', 'Temas'), selTemas(ts, x => { ts = x; })); v.appendChild(p);
  const g = el('div', 't-sims');
  const pt = x => String(+(+x).toFixed(2)).replace('.', ','), hm = m => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' minutos';
  const c = el('section', 'panel', '<h3>Simulacro completo</h3><p class="small muted t-plant">Formato: <b>' + esc(E.plant.nom) + '</b></p><ul class="t-rep"><li><b>' + pt(E.test.pts) + '</b> puntos: ' + E.test.n + ' preguntas de test</li><li><b>' + pt(E.cortas.pts) + '</b> ' + (E.cortas.pts === 1 ? 'punto' : 'puntos') + ': ' + E.cortas.n + ' preguntas cortas' + (E.cortas.vf ? ', justificar si una afirmación es verdadera o falsa; <strong>contestar solo V o F vale 0</strong>' : '') + '</li><li><b>' + pt(E.ej.pts) + '</b> puntos: ' + E.ej.n + ' problemas' + (E.ej.txt && E.ej.n === 4 ? ', ' + E.ej.txt : '') + '</li></ul><p class="muted">' + hm(E.min) + '. Cada fallo del test resta un tercio.</p>'); c.appendChild(boton('Empezar el completo', 'acc big', () => nuevo('c', ts)));
  const t = el('section', 'panel', '<h3>Simulacro solo test</h3><p class="small muted t-plant">Formato: <b>' + esc(E.plant.nom) + '</b></p><ul class="t-rep"><li><b>10</b> puntos: ' + E.test.n + ' preguntas de 4 opciones, como las del examen</li></ul><p class="muted">' + hm(E.minTest) + '. Cada fallo resta un tercio.</p>'); t.appendChild(boton('Empezar solo test', 'acc big', () => nuevo('t', ts)));
  g.append(c, t); v.appendChild(g);
  const d = el('details', 'panel t-form', '<summary>Cambiar el formato</summary><h3>Plantilla</h3><div class="t-plants"></div><h3>Ajustes</h3><p class="small muted">Cambian los dos simulacros. Al elegir otra plantilla se vuelve a sus valores.</p><div class="t-campos"></div>');
  if (R.form) d.open = true;
  Object.keys(PLANT).forEach(k => { const P = PLANT[k], b = el('button', 't-plantb', '<b>' + esc(P.nom) + (k === PL0 ? ' <small>(por defecto)</small>' : '') + '</b><span>' + P.test.n + ' de test · ' + P.cortas.n + ' cortas · ' + P.ej.n + ' problemas · ' + hm(P.min) + '</span><small>' + esc(P.de) + '</small>'); b.setAttribute('aria-pressed', plant() === k);
    b.onclick = () => { if (plant() === k) return; CAMPOS.forEach(x => delete T().cfg[x]); T().cfg.plant = k; save(); toast('Formato: ' + P.nom); ir('simulacro', { form: 1 }); }; $('.t-plants', d).appendChild(b); });
  [['testPts', 'Puntos del test', E.test.pts], ['testN', 'Preguntas de test', E.test.n], ['corPts', 'Puntos de las cortas', E.cortas.pts], ['corN', 'Preguntas cortas', E.cortas.n], ['ejPts', 'Puntos de los problemas', E.ej.pts], ['ejN', 'Problemas', E.ej.n], ['min', 'Minutos del completo', E.min], ['minTest', 'Minutos del solo test', E.minTest]].forEach(([k, n, x]) => {
    const l = el('label', '', '<span>' + n + '</span>'), i = el('input', 'inp'); i.type = 'number'; i.min = /Pts|corN|ejN/.test(k) ? 0 : 1; i.max = 300; i.step = /Pts/.test(k) ? 'any' : 1; i.value = x;
    i.onchange = () => { const y = /Pts/.test(k) ? +i.value : Math.round(+i.value); if (i.value === '' || !(y >= +i.min && y <= 300)) { i.value = x; return; } T().cfg[k] = y; save(); toast('Formato guardado'); ir('simulacro', { form: 1 }); }; l.appendChild(i); $('.t-campos', d).appendChild(l); });
  d.appendChild(boton('Volver a los valores de la plantilla', 'ghost', () => { CAMPOS.forEach(k => delete T().cfg[k]); save(); ir('simulacro', { form: 1 }); })); v.appendChild(d);
  const ex = T().ex.filter(x => x.k !== 'l').slice(-8).reverse();
  if (ex.length) { const s = el('section', 'panel', '<h3>Tus notas</h3>'); ex.forEach(x => s.appendChild(el('div', 't-nota', '<b>' + fmt2(x.nota) + '</b><span>' + esc(x.t) + (x.ts && x.ts.length < 10 ? ', temas ' + x.ts.join(', ') : '') + (x.corSin ? ', sin corregir las cortas' : '') + '</span><em>' + new Date(x.d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '</em>'))); v.appendChild(s); }
};
function nuevo(k, ts) {
  const E = cfg();
  const go = () => con(ts.map(fTest).concat(k === 'c' ? (E.cortas.vf && fVf().length ? [fVf()] : ts.map(fRep)).concat([fEj()]) : []), () => {
    const ids = elige(ts, E.test.n, { azar: true, opc: false }), run = { k, title: NOMBRE[k], ts, ids, pen: E.test.pen, pts: k === 'c' ? E.test.pts : 10, limit: (k === 'c' ? E.min : E.minTest) * 60 };
    if (!ids.length) { toast('No hay preguntas de esos temas.'); return; }
    if (k === 'c') { run.cor = E.cortas.vf && TEO.vf ? eligeVf(ts, E.cortas.n) : eligeCor(ts, E.cortas.n); run.corPts = run.cor.length ? E.cortas.pts : 0; run.ejs = eligeEj(ts, E.ej.n, E.ej.temas); run.ejPts = run.ejs.length ? E.ej.pts : 0; }
    arranca(run); });
  aviso(go);
}
/* si hay un examen a medias, pregunta antes de perderlo */
function aviso(go) {
  const r = T().run; if (!r) return go();
  const c = el('div', '', '<h3>Tienes un examen a medias</h3><p>Si empiezas otro, se pierde «' + esc(r.title) + '».</p>'), s = sheet(c, { center: true }), w = el('div', 'row');
  w.append(boton('Seguir con el que tengo', 'acc', () => { s.close(); ir('examen'); }), boton('Empezar otro', 'ghost', () => { s.close(); T().run = null; save(); go(); })); c.appendChild(w);
}
function eligeCor(ts, n) {
  const cs = shuffle([].concat(...ts.filter(t => TEO.rep[t]).map(t => TEO.rep[t].short.map(s => s.id)))).filter(id => !opcId(id)), out = [];
  cs.forEach(id => { if (out.length < n && !out.some(x => temaDe(x) === temaDe(id))) out.push(id); }); cs.forEach(id => { if (out.length < n && !out.includes(id)) out.push(id); }); return out;
}
/* cortas V/F: de temas distintos y, si son dos o más, al menos una verdadera y una falsa */
const vfDe = ts => [].concat(...ts.map(t => TEO.vf && TEO.vf[t] || []));
function eligeVf(ts, n) {
  const cs = shuffle(vfDe(ts)), out = []; const cabe = c => !out.includes(c) && !out.some(x => x.t === c.t);
  if (n >= 2) [true, false].forEach(v => { const c = cs.find(x => x.v === v && cabe(x)); if (c && out.length < n) out.push(c); });
  cs.forEach(c => { if (out.length < n && cabe(c)) out.push(c); }); cs.forEach(c => { if (out.length < n && !out.includes(c)) out.push(c); }); return shuffle(out).map(c => c.id);
}
function arranca(run) {
  if (T().run) return aviso(() => arranca(run));
  T().run = Object.assign({ cor: [], ejs: [], cur: 0, secs: 0, ans: {}, flag: {}, txt: {}, ver: {}, eja: {}, d: Date.now(), ord: run.ids.map(id => shuffle(Q[id].o.map((_, i) => i))) }, run); save(); ir('examen');
}
let reloj = null, marca = 0;
const gasto = r => r.secs + (reloj ? Math.round((Date.now() - marca) / 1000) : 0);
function paraReloj() { if (!reloj) return; const r = T().run, s = r && gasto(r); clearInterval(reloj); reloj = null; if (r) { r.secs = s; save(); } }
const tramo = (r, i) => i < r.ids.length ? ['t', i] : i < r.ids.length + r.cor.length ? ['c', i - r.ids.length] : ['e', i - r.ids.length - r.cor.length];
function respondida(r, i) { const [k, j] = tramo(r, i); return k === 't' ? r.ans[j] != null : k === 'c' ? !!(r.txt[r.cor[j]] || '').trim() || r.ver && r.ver[r.cor[j]] != null : Object.values(r.eja[j] || {}).some(x => String(x).trim()); }
/* las V/F (ids v4-01…) se presentan como una corta más, con su veredicto aparte */
const esVf = id => /^v\d+-/.test(id);
const corta = id => { if (esVf(id)) { const c = vfDe(TODOS).find(x => x.id === id); return c && Object.assign({ q: '<p class="t-vfh">Justifica si es verdadera o falsa:</p><blockquote class="t-af">' + c.af + '</blockquote>' }, c); } const r = TEO.rep[temaDe(id)]; return r && r.short.find(s => s.id === id); };
const AVISO_VF = 'Contestar solo verdadero o falso vale 0: lo que puntúa es la justificación.';
/* botones Verdadera / Falsa; cambia(v) recibe true, false o null */
function veredicto(v, cambia) {
  const w = el('div', 't-ver'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Veredicto');
  [[true, 'Verdadera'], [false, 'Falsa']].forEach(([x, l]) => { const b = el('button', 'chip', l); b.setAttribute('aria-pressed', v === x); b.onclick = () => { v = v === x ? null : x; $$('button', w).forEach((y, i) => y.setAttribute('aria-pressed', v === (i === 0))); cambia(v); }; w.appendChild(b); });
  return w;
}
const TRAMO = { t: 'Test', c: 'Cortas', e: 'Ejercicios' };
VISTAS.examen = v => {
  const r = T().run; if (!r) { R = { v: 'simulacro' }; return pinta(); }
  const nec = [...new Set(r.ids.map(temaDe))].map(fTest).concat(r.cor.map(c => fRep(temaDe(c))), r.ejs.length ? [fEj()] : []);
  if ([].concat(...nec).some(f => !tiene(f))) { v.innerHTML = '<p class="muted">Cargando el examen…</p>'; v.appendChild(enlace('Volver', () => ir('simulacro'))); con(nec, () => { if (R.v === 'examen') pinta(); }); return; }
  registra(); const N = r.ids.length + r.cor.length + r.ejs.length; r.cur = Math.min(r.cur, N - 1); marca = Date.now();
  const cb = el('div', 't-ehead'), ti = el('b', 't-time'), caja = el('div', 't-eq'), mapa = el('div', 't-mapa'), pie = el('div', 't-epie');
  cb.append(boton('Salir', 'ghost', () => { toast('Examen guardado: puedes seguir cuando quieras.'); ir('simulacro'); }), el('span', '', esc(r.title)), ti); v.append(cb, caja, pie, mapa);
  const tic = () => { const s = gasto(r); if (!r.limit) { ti.textContent = mmss(s); return; } const q = r.limit - s; ti.textContent = mmss(Math.max(0, q)); ti.classList.toggle('poco', q < 300); if (q <= 0) { toast('Se acabó el tiempo: examen entregado.'); entrega(); } };
  const ant = boton('Anterior', 'ghost', () => ve(r.cur - 1)), duda = boton('<span class="nx-est-i" aria-hidden="true"></span>Dudosa', 'ghost nx-estado', () => { if (r.flag[r.cur]) delete r.flag[r.cur]; else r.flag[r.cur] = 1; save(); pmapa(); }), sig = boton('Siguiente', 'acc', () => r.cur < N - 1 ? ve(r.cur + 1) : confirma()); pie.append(ant, duda, sig);
  function pmapa() {
    mapa.innerHTML = ''; let g = null, kk = '';
    for (let i = 0; i < N; i++) { const [k, j] = tramo(r, i); if (k !== kk) { kk = k; g = el('div', 't-mgr'); if (N > r.ids.length) g.appendChild(el('span', 'small muted', TRAMO[k])); mapa.appendChild(g); }
      const b = el('button', (respondida(r, i) ? 'si' : '') + (i === r.cur ? ' cur' : '') + (r.flag[i] ? ' duda' : ''), j + 1); b.setAttribute('aria-label', TRAMO[k] + ' ' + (j + 1) + (respondida(r, i) ? ', respondida' : ', sin responder') + (r.flag[i] ? ', dudosa' : '')); if (i === r.cur) b.setAttribute('aria-current', 'true'); b.onclick = () => ve(i); g.appendChild(b); }
    mapa.appendChild(boton('Entregar', 'ghost', confirma)); duda.setAttribute('aria-pressed', !!r.flag[r.cur]); ant.disabled = r.cur === 0; sig.textContent = r.cur < N - 1 ? 'Siguiente' : 'Entregar';
  }
  function ve(i) { r.cur = Math.max(0, Math.min(N - 1, i)); save(); dib(); try { scrollTo({ top: 0 }); } catch (e) { /* */ } }
  function dib() {
    caja.innerHTML = ''; const [k, j] = tramo(r, r.cur); const tit = (n, m) => caja.appendChild(el('div', 'steptag', n + ' ' + (j + 1) + ' de ' + m));
    if (k === 't') {
      const q = Q[r.ids[j]]; tit('Pregunta', r.ids.length); if (!q) { caja.appendChild(el('p', '', 'Esta pregunta ya no está en el banco. No cuenta para la nota.')); return pmapa(); }
      caja.appendChild(el('div', 'qtxt', q.q)); const b = el('div', 'opts');
      r.ord[j].forEach((o, p) => { const x = el('button', 'opt', '<span class="k">' + 'ABCDEF'[p] + '</span><span class="t">' + q.o[o] + '</span>'); x.dataset.i = o; x.setAttribute('aria-pressed', r.ans[j] === o); x.onclick = () => { if (r.ans[j] === o) delete r.ans[j]; else r.ans[j] = o; save(); $$('.opt', b).forEach(y => y.setAttribute('aria-pressed', r.ans[j] === +y.dataset.i)); pmapa(); }; b.appendChild(x); });
      caja.append(b, el('p', 'small muted', 'Pulsa otra vez tu respuesta para dejarla en blanco.'));
    } else if (k === 'c') {
      const id = r.cor[j], s = corta(id); tit('Pregunta corta', r.cor.length); caja.appendChild(el('div', 'qtxt', s ? s.q : 'Esta pregunta ya no está.'));
      if (esVf(id)) { r.ver = r.ver || {}; caja.append(veredicto(r.ver[id] != null ? r.ver[id] : null, x => { if (x == null) delete r.ver[id]; else r.ver[id] = x; save(); pmapa(); }), el('p', 'small t-avf', AVISO_VF)); } const ta = el('textarea', 'feyn t-ta'); ta.setAttribute('aria-label', 'Tu respuesta'); ta.value = r.txt[id] || ''; let w = 0; ta.oninput = () => { r.txt[id] = ta.value; clearTimeout(w); w = setTimeout(() => { save(); if (T().run === r) pmapa(); }, 400); }; caja.appendChild(ta);
    } else { const e = ejDe(r.ejs[j]); tit('Ejercicio', r.ejs.length); if (e) { r.eja[j] = r.eja[j] || {}; caja.appendChild(enunEj(e, r.eja[j], () => { if (T().run === r) { save(); pmapa(); } })); } }
    pmapa();
  }
  function confirma() { let f = 0; for (let i = 0; i < N; i++) if (!respondida(r, i)) f++; const c = el('div', 'sdconf', '<h3>¿Entregar el examen?</h3><p>' + (f ? 'Te quedan ' + f + ' sin responder. En el test, lo que dejas en blanco no resta.' : 'Has respondido todo.') + '</p>'), s = sheet(c, { center: true }), w = el('div', 'row'); w.append(boton('Entregar', 'acc t-si', () => { s.close(); entrega(); }), boton('Seguir', 'ghost', () => s.close())); c.appendChild(w); }
  tecla = e => { if (/input|textarea/i.test(e.target.tagName) || $('.scrim') || e.ctrlKey || e.metaKey || e.altKey) return; const n = '1234'.includes(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && n >= 0) { const b = $$('.opt', caja)[n]; if (b) b.click(); } else if (e.key === 'ArrowRight' && r.cur < N - 1) ve(r.cur + 1); else if (e.key === 'ArrowLeft' && r.cur) ve(r.cur - 1); };
  dib(); reloj = setInterval(tic, 1000); tic();
};
document.addEventListener('keydown', e => { if (tecla && !V().hidden) tecla(e); });
addEventListener('pagehide', paraReloj);

/* Nota del test: (aciertos − fallos/3) / preguntas, nunca negativa */
const notaTest = (ok, ko, n, pen, pts) => n ? Math.max(0, (ok - ko * pen) / n) * pts : 0;
let ULT = null;
function entrega() {
  const r = T().run; if (!r) return; paraReloj(); T().run = null; let ok = 0, ko = 0, n = 0; const mal = [];
  r.ids.forEach((id, i) => { const q = Q[id]; if (!q) return; n++; if (r.ans[i] == null) { mal.push(i); return; } const b = r.ans[i] === q.a; if (b) ok++; else { ko++; mal.push(i); } nota1(id, b, q.l); });
  const res = { k: r.k, t: r.title, d: Date.now(), ts: r.ts, secs: r.secs, ok, ko, n, pts: r.pts, test: notaTest(ok, ko, n, r.pen, r.pts) };
  if (r.ejs.length) { const ps = r.ejs.map((x, k) => { const e = ejDe(x); return e ? corrigeEj(e, r.eja[k] || {}).frac : 0; }); res.ejPts = r.ejPts; res.ej = ps.reduce((a, p) => a + p, 0) / ps.length * r.ejPts; ps.forEach((p, k) => apuntaEj(r.ejs[k], p === 1)); }
  if (r.cor.length) { res.corPts = r.corPts; res.cor = 0; res.corSin = r.cor.some(id => (r.txt[id] || '').trim()); }
  res.nota = res.test + (res.ej || 0) + (res.cor || 0); T().ex.push(res); T().ex = T().ex.slice(-60); save(); addXP(r.k === 'l' ? 10 : r.k === 't' ? 25 : 40, 'examen entregado', true, res.nota / (res.pts + (res.corPts || 0) + (res.ejPts || 0)) < .5);
  ULT = { r, res, mal }; ir('resultado');
}
VISTAS.resultado = v => {
  if (!ULT) { R = { v: 'simulacro' }; return pinta(); } const { r, res, mal } = ULT, max = res.pts + (res.corPts || 0) + (res.ejPts || 0);
  cab(v, esc(r.title), 'Entregado en ' + mmss(res.secs) + '.'); const p = el('section', 'panel t-res'); v.appendChild(p);
  const guarda = () => { const e = T().ex.find(x => x.d === res.d); if (e) Object.assign(e, res); save(); };
  const pin = () => { p.innerHTML = '<div class="t-gran">' + fmt2(res.nota) + '<small> de ' + max + '</small></div><div class="t-des"><div><b>' + fmt2(res.test) + '</b> de ' + res.pts + ' en el test: ' + res.ok + ' bien, ' + res.ko + ' mal y ' + (res.n - res.ok - res.ko) + ' en blanco</div>' + (res.ejPts ? '<div><b>' + fmt2(res.ej) + '</b> de ' + res.ejPts + ' en los ejercicios</div>' : '') + (res.corPts ? '<div>' + (res.corSin ? 'Faltan por corregir las cortas (' + res.corPts + ' puntos): están justo debajo' : '<b>' + fmt2(res.cor) + '</b> de ' + res.corPts + ' en las cortas, según tu autoevaluación') + '</div>' : '') + '</div>'; };
  pin(); if (res.nota / max >= .9) SA.ui.confetti('big');
  if (r.cor.length) { const s = el('section', 'panel', '<h3>Corrige tus cortas</h3><p class="muted">La app no lee tu texto: marca los puntos clave que aparecen en tu respuesta. Esta parte de la nota es una autoevaluación.</p>'), fr = {}; r.cor.forEach(id => { const c = corta(id); if (!c) return; s.appendChild((esVf(id) ? (c, t, f) => comparaVf(c, (r.ver || {})[id], t, f) : comparaCorta)(c, r.txt[id] || '', (x, ps) => { fr[id] = x; T().sh[id] = { s: x, p: ps, d: DAY(), x: (r.txt[id] || '').slice(0, 2000) }; res.cor = r.cor.reduce((a, k) => a + (fr[k] || 0), 0) / r.cor.length * r.corPts; res.corSin = r.cor.some(k => fr[k] == null && (r.txt[k] || '').trim()); res.nota = res.test + (res.ej || 0) + res.cor; guarda(); pin(); })); }); v.appendChild(s); }
  if (r.ejs.length) { const s = el('section', 'panel', '<h3>Ejercicios</h3>'); r.ejs.forEach((x, k) => { const e = ejDe(x); if (e) s.appendChild(solEj(e, r.eja[k] || {})); }); v.appendChild(s); }
  const por = {}; r.ids.forEach((id, i) => { const q = Q[id]; if (!q) return; const o = por[q.t] = por[q.t] || [0, 0]; o[1]++; if (r.ans[i] === q.a) o[0]++; });
  if (Object.keys(por).length > 1) { const s = el('section', 'panel', '<h3>Por temas</h3>'); Object.keys(por).sort((a, b) => por[a][0] / por[a][1] - por[b][0] / por[b][1]).forEach(t => s.appendChild(fila(t, esc(idx(+t).title), Math.round(por[t][0] / por[t][1] * 100), por[t][0] + ' de ' + por[t][1], () => ir('tema', { t: +t })))); v.appendChild(s); }
  const s = el('section', 'panel', '<h3>' + (mal.length ? 'Falladas o en blanco: ' + mal.length : 'Sin fallos en el test') + '</h3>');
  mal.forEach(i => { const q = Q[r.ids[i]], m = r.ans[i]; s.appendChild(el('details', 't-rev', '<summary><span>' + (i + 1) + '. ' + q.q + '</span></summary><div class="opts">' + r.ord[i].map(o => '<div class="opt ' + (o === q.a ? 'right' : o === m ? 'wrong' : '') + '"><span class="t">' + q.o[o] + '</span><small>' + (o === q.a ? 'Correcta' : o === m ? 'Tu respuesta' : '') + '</small></div>').join('') + '</div><div class="exp">' + explica(q) + '</div>')); }); v.appendChild(s);
  const b = el('div', 'row'); if (mal.length) b.appendChild(boton('Practicar estas', 'acc big', () => sesion('Fallos del examen', mal.map(i => r.ids[i])))); b.appendChild(boton('Volver a simulacros', 'ghost', () => ir('simulacro'))); v.appendChild(b);
};

/* ================= CORTAS ================= */
/* la respuesta del estudiante junto a la modelo, con los puntos clave para marcar */
function comparaCorta(c, txt, cambia) {
  const w = el('div', 't-comp', '<div class="qtxt">' + c.q + '</div><div class="t-dos"><div><h4>La tuya</h4><div class="t-mia"></div></div><div><h4>Respuesta modelo</h4>' + c.a + '</div></div><h4>¿Qué puntos has mencionado?</h4><div class="t-pts"></div>' + (c.err && c.err.length ? '<h4>Errores habituales</h4><ul>' + c.err.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '') + origen(c.o, c.l));
  $('.t-mia', w).textContent = txt.trim() || 'En blanco.'; const set = new Set();
  c.pts.forEach((p, i) => { const l = el('label', 't-chk', '<input type="checkbox"><span>' + p + '</span>'), k = $('input', l); k.onchange = () => { if (k.checked) set.add(i); else set.delete(i); cambia(set.size / c.pts.length, [...set]); }; $('.t-pts', w).appendChild(l); });
  return w;
}
/* V/F: sin el veredicto correcto o sin justificar, 0; si no, la parte de los puntos de la justificación que has dado */
function comparaVf(c, ver, txt, cambia) {
  const ok = ver === c.v, nada = !txt.trim(), w = comparaCorta(c, txt, (x, ps) => cambia(ok && !nada ? x : 0, ps));
  const m = el('p', 't-vfres ' + (ok ? 'bien' : 'mal'), ver == null ? 'No marcaste si es verdadera o falsa: <b>0 puntos</b>.' : 'Dijiste <b>' + (ver ? 'verdadera' : 'falsa') + '</b> y es <b>' + (c.v ? 'verdadera' : 'falsa') + '</b>. ' + (!ok ? 'Con el veredicto mal, la pregunta vale 0.' : nada ? AVISO_VF + ' Sin texto, <b>0 puntos</b>.' : 'Ahora marca los puntos de la justificación que has dado.'));
  w.insertBefore(m, w.children[1]); if (!ok || nada) { $$('.t-pts input', w).forEach(i => { i.disabled = true; }); cambia(0, []); } return w;
}
const cortasDe = ts => [].concat(...ts.filter(t => TEO.rep[t]).map(t => TEO.rep[t].short));
function otraVf(ts, no) { const sh = T().sh, cs = vfDe(ts).filter(x => x.id !== no); if (!cs.length) { toast('No hay más afirmaciones de esos temas.'); return; } const sin = cs.filter(c => !sh[c.id]), flo = cs.filter(c => sh[c.id] && sh[c.id].s < .7); ir('corta', { id: pick(sin.length ? sin : flo.length ? flo : cs).id, ts }); }
function otraCorta(ts, no) { const sh = T().sh, cs = cortasDe(ts).filter(x => x.id !== no); if (!cs.length) { toast('No hay más cortas de esos temas.'); return; } const sin = cs.filter(c => !sh[c.id]), flo = cs.filter(c => sh[c.id] && sh[c.id].s < .7); ir('corta', { id: pick(sin.length ? sin : flo.length ? flo : cs).id, ts }); }
VISTAS.cortas = v => {
  cab(v, 'Preguntas cortas', 'En el examen son de verdadero o falso justificado. Las de desarrollo quedan como práctica aparte. La puntuación te la pones tú.'); let ts = R.ts || TODOS; const lista = el('div', 't-lista'), s = el('section', 'panel t-cfg'), vf = el('section', 'panel t-vfp');
  const dibVf = () => { vf.innerHTML = '<h3>Como en el examen: verdadero o falso justificado</h3><p class="small t-avf">' + AVISO_VF + '</p>'; if (!fVf().length) { vf.appendChild(el('p', 'muted', 'En preparación.')); return; }
    con([fVf()], () => { const cs = vfDe(ts), sh = T().sh; if (!cs.length) { vf.appendChild(el('p', 'muted', 'Todavía no hay afirmaciones de esos temas.')); return; } vf.appendChild(el('p', 'small muted', cs.length + ' afirmaciones, la mitad verdaderas. Cada una vale 0,5 en el examen.')); vf.appendChild(boton('Una al azar', 'acc big', () => otraVf(ts)));
      const d = el('details', 't-bloque', '<summary>Ver todas</summary>'); cs.forEach(c => { const h = sh[c.id]; d.appendChild(fila(c.t, c.af, null, h ? Math.round(h.s * 100) + ' %' : '', () => ir('corta', { id: c.id, ts }), 't-cor' + (h ? ' hecha' : ''))); }); vf.appendChild(d); }); };
  const dib = () => {
    dibVf(); lista.innerHTML = '<h3>De desarrollo (práctica)</h3>'; const cs = cortasDe(ts), sh = T().sh; if (!cs.length) { lista.appendChild(el('p', 'muted', 'Todavía no hay cortas de esos temas.')); return; }
    lista.appendChild(boton('Hacer una al azar', 'acc big', () => otraCorta(ts))); const l = el('section', 't-bloque'); cs.forEach(c => { const h = sh[c.id]; l.appendChild(fila(temaDe(c.id), c.q + (opcId(c.id) ? ' ' + ETQ_OPC : ''), null, h ? Math.round(h.s * 100) + ' %' : '', () => ir('corta', { id: c.id, ts }), 't-cor' + (h ? ' hecha' : ''))); }); lista.appendChild(l); };
  s.appendChild(selTemas(ts, x => { ts = x; R.ts = x; con(x.map(fRep), dib); })); v.append(s, vf, lista);
};
VISTAS.corta = v => {
  const { id, ts = TODOS } = R, c = corta(id); if (!c) { con([esVf(id) ? fVf() : fRep(temaDe(id))], () => { if (R.v !== 'corta') return; if (corta(id)) pinta(); else ir('cortas'); }); return; }
  const h = T().sh[id], p = el('section', 'panel'); v.append(enlace('Todas las cortas', () => ir('cortas', { ts })), p); const tag = '<div class="steptag">Tema ' + temaDe(id) + (opcId(id) ? ' ' + ETQ_OPC : '') + '</div>';
  p.innerHTML = tag + '<div class="qtxt">' + c.q + '</div>'; const ta = el('textarea', 'feyn t-ta'); ta.setAttribute('aria-label', 'Tu respuesta'); ta.placeholder = 'Escríbela como en el examen: entre 5 y 10 líneas.'; if (h && h.x) p.insertAdjacentHTML('beforeend', '<p class="small muted">Tu última autoevaluación: ' + Math.round(h.s * 100) + ' %. Inténtalo otra vez de memoria.</p>'); let ver = null; if (esVf(id)) p.append(veredicto(null, x => { ver = x; }), el('p', 'small t-avf', AVISO_VF)); p.appendChild(ta);
  const r = el('div', 'row'); r.appendChild(boton('Comparar con la respuesta modelo', 'acc big', () => {
    p.innerHTML = tag; const m = el('p', 't-auto'); const g = (s, ps) => { const nuevaC = !T().sh[id]; T().sh[id] = { s, p: ps, d: DAY(), x: ta.value.slice(0, 2000) }; save(); if (nuevaC && ta.value.trim().length > 30) addXP(10, 'corta hecha', true); m.innerHTML = '<b>' + Math.round(s * 100) + ' %</b> de los puntos clave, según tu autoevaluación.'; };
    p.append(esVf(id) ? comparaVf(c, ver, ta.value, g) : comparaCorta(c, ta.value, g), m); g(0, []); const f = el('div', 'row'); f.append(esVf(id) ? boton('Otra afirmación', 'acc', () => otraVf(ts, id)) : boton('Otra corta', 'acc', () => con(ts.map(fRep), () => otraCorta(ts, id))), boton('Repetir esta', 'ghost', () => ir('corta', { id, ts }))); p.appendChild(f); }));
  p.appendChild(r); setTimeout(() => { if (ta.isConnected) ta.focus({ preventScroll: true }); }, 60);
};

/* ================= EJERCICIOS ================= */
const semilla = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* referencia guardada: {i:'e4-01'} propuesto con solución, o {g:'cpu', f:2, s:123} generado (la semilla lo rehace igual) */
function ejDe(x) { if (!x) return null; if (x.i) return TEO.ej.find(e => e.id === x.i) || null; const g = TEO.gen[x.g]; if (!g) return null; try { return g.make(x.f, semilla(x.s)); } catch (e) { console.error('Generador ' + x.g, e); return null; } }
const gens = ts => Object.keys(TEO.gen).filter(g => ts.includes(TEO.gen[g].t));
const nuevoEj = (g, f) => ({ g, f, s: Math.floor(Math.random() * 1e9) });
function eligeEj(ts, n, temas) {
  const out = [], libre = g => TEO.gen[g] && !opcGen(g) && !out.some(x => x.g === g), gens = ts => Object.keys(TEO.gen).filter(g => ts.includes(TEO.gen[g].t) && !opcGen(g));
  (temas || []).forEach(sl => { if (out.length >= n || !ts.includes(sl.t)) return; const pref = sl.g.filter(libre), otros = gens([sl.t]).filter(libre), g = pref.length ? pick(pref) : otros.length ? pick(otros) : null; if (g) out.push(nuevoEj(g, 2)); });
  const gs = shuffle(gens(ts)), tem = new Set(out.map(x => TEO.gen[x.g].t)); gs.forEach(g => { if (out.length < n && !tem.has(TEO.gen[g].t)) { tem.add(TEO.gen[g].t); out.push(nuevoEj(g, 2)); } });
  gs.forEach(g => { if (out.length < n && !out.some(x => x.g === g)) out.push(nuevoEj(g, 2)); }); shuffle(TEO.ej.filter(e => ts.includes(e.t) && !opcId(e.id))).forEach(e => { if (out.length < n) out.push({ i: e.id }); }); while (gs.length && out.length < n) out.push(nuevoEj(pick(gs), 2)); return out;
}
/* la corrección tolerante (decimales, miles, unidades, potencias) es de ej.js */
const corrigeEj = (e, a) => { const g = TEO.gradeEj(e, a); return { r: g.campos.map(c => c.ok), frac: g.nota, sol: g.campos.map(c => c.sol) }; };
function apuntaEj(x, ok) { const e = x.g ? null : ejDe(x), k = x.g || e && e.type || 'otro', o = T().ej[k] = T().ej[k] || [0, 0]; o[1]++; if (ok) o[0]++;
  if (x.g && x.f) { const t = T(); if (!t.ejd || typeof t.ejd !== 'object' || Array.isArray(t.ejd)) t.ejd = {}; const d = t.ejd[x.g + ':' + x.f] = t.ejd[x.g + ':' + x.f] || [0, 0]; d[1]++; if (ok) d[0]++; } save(); }
function enunEj(e, a, cambia) {
  const w = el('div', 't-ej', '<h3>' + (e.h || 'Ejercicio') + '</h3><div class="learn">' + e.q + '</div>'), c = el('div', 'blanks');
  e.f.forEach((f, i) => { const id = 'ej' + Math.random().toString(36).slice(2), b = el('div', 'blank', '<label for="' + id + '">' + f.l + (f.u ? ' <small>(' + f.u + ')</small>' : '') + '</label><input class="inp" id="' + id + '" autocomplete="off" spellcheck="false"' + (Array.isArray(f.a) ? '' : ' inputmode="decimal"') + '><div class="sol" hidden></div>'), n = $('input', b); let t = 0; n.value = a[i] || ''; n.oninput = () => { a[i] = n.value; clearTimeout(t); t = setTimeout(() => cambia && cambia(), 400); }; c.appendChild(b); });
  w.appendChild(c); return w;
}
function pasosSol(e) { const d = el('div', 't-pasos', '<h4>Paso a paso</h4><ol>' + (e.s || []).map(s => '<li>' + s + '</li>').join('') + '</ol>'); if (e.w && TEO.w) { const x = TEO.w(e.w.w, e.w.p); if (x) d.appendChild(x); } d.insertAdjacentHTML('beforeend', origen(e.org || 'nu', e.l)); return d; }
function marcaEj(w, e, a) { const r = corrigeEj(e, a); $$('.blank', w).forEach((b, i) => { b.classList.add(r.r[i] ? 'ok' : 'ko'); $('input', b).readOnly = true; const s = $('.sol', b); s.hidden = false; s.textContent = (r.r[i] ? '✓ ' : 'Solución: ') + r.sol[i]; }); return r; }
function solEj(e, a) { const d = el('details', 't-rev'), w = enunEj(e, Object.assign({}, a)), r = marcaEj(w, e, a); d.append(el('summary', '', (e.h || 'Ejercicio') + ': ' + r.r.filter(Boolean).length + ' de ' + r.r.length + ' bien'), w, pasosSol(e)); return d; }
const conEj = v => { if (fEj().length && fEj().every(tiene)) return true; const p = el('p', 'muted', fEj().length ? 'Cargando los ejercicios…' : 'Los ejercicios están en preparación.'); v.appendChild(p); if (fEj().length) { const aqui = R; Promise.all(fEj().map(carga)).then(() => { if (R === aqui) pinta(); }, () => { p.textContent = 'No se han podido cargar los ejercicios. Comprueba la conexión y vuelve a entrar.'; }); } return false; };
/* ---------- ejercicios (fase D): tarjetas por tipo, filtros por tema y dificultad; resolución en dos columnas ----------
   La generación (semilla), la corrección (marcaEj/corrigeEj), las estadísticas (apuntaEj) y la XP son las de siempre. */
const quieto = () => REDUCED() || document.documentElement.dataset.motion === 'reduce';
const DIFS = [[1, 'Fácil', 'datos pequeños'], [2, 'Media', 'como en el examen'], [3, 'Difícil', 'más datos y casos raros']];
const CATEJ = [[/^(cpu|gantt|cuanto|rafaga|bsd|monomulti)/, 'cpu', 'Planificación'], [/^(huecos|particiones)/, 'mem', 'Memoria contigua'], [/^(trad|seg|pag-frag|tabla|tlb|mnivel|mem-examen|puntero)/, 'dir', 'Direcciones'],
  [/^(pag|belady|reloj|ws|reparto|envejecimiento|matriz|fallo|tae)/, 'marcos', 'Marcos y fallos'], [/^(disco|acceso)/, 'disco', 'Disco'], [/^(raid|paridad)/, 'raid', 'RAID'], [/^(inodo|fat|asignacion|espacio|ruta|fsck)/, 'fich', 'Ficheros'],
  [/^fork/, 'proc', 'Procesos'], [/^(amdahl|escalada)/, 'curva', 'Paralelismo'], [/^(multiprog|bufer|interrupciones)/, 'es', 'Entrada/salida']];
const catEj = g => (CATEJ.find(c => c[0].test(g)) || [0, 'otro', 'Cálculo']).slice(1);
const MINI = {
  cpu: '<rect x="4" y="8" width="18" height="8" rx="3"/><rect x="22" y="8" width="12" height="8" rx="3" class="a"/><rect x="34" y="8" width="26" height="8" rx="3"/><rect x="10" y="22" width="18" height="8" rx="3" class="a"/><rect x="28" y="22" width="30" height="8" rx="3"/><path d="M4 36h56" class="l"/>',
  mem: '<rect x="12" y="3" width="40" height="34" rx="5" class="l"/><rect x="12" y="3" width="40" height="10" rx="4"/><rect x="12" y="15" width="40" height="7" rx="2" class="a"/><rect x="12" y="24" width="40" height="13" rx="4"/>',
  dir: '<rect x="4" y="12" width="34" height="15" rx="5"/><rect x="40" y="12" width="20" height="15" rx="5" class="a"/><path d="M21 31v5M50 31v5" class="l"/>',
  marcos: '<rect x="6" y="5" width="14" height="14" rx="4"/><rect x="25" y="5" width="14" height="14" rx="4" class="a"/><rect x="44" y="5" width="14" height="14" rx="4"/><rect x="6" y="24" width="14" height="11" rx="4" class="l"/><rect x="25" y="24" width="14" height="11" rx="4"/><rect x="44" y="24" width="14" height="11" rx="4" class="l"/>',
  disco: '<path d="M6 7h20L14 16h36L30 25h28L40 34" class="l"/><circle cx="6" cy="7" r="3"/><circle cx="50" cy="16" r="3" class="a"/><circle cx="40" cy="34" r="3"/>',
  raid: '<rect x="6" y="5" width="14" height="30" rx="6"/><rect x="25" y="5" width="14" height="30" rx="6"/><rect x="44" y="5" width="14" height="30" rx="6" class="a"/>',
  fich: '<rect x="26" y="2" width="12" height="10" rx="3" class="a"/><path d="M32 12v6M14 18h36M14 18v6M32 18v6M50 18v6" class="l"/><rect x="8" y="24" width="12" height="11" rx="3"/><rect x="26" y="24" width="12" height="11" rx="3"/><rect x="44" y="24" width="12" height="11" rx="3"/>',
  proc: '<circle cx="32" cy="8" r="5" class="a"/><path d="M32 13 18 25M32 13l14 12" class="l"/><circle cx="18" cy="30" r="5"/><circle cx="46" cy="30" r="5"/>',
  curva: '<path d="M6 34C20 30 26 12 58 8" class="l"/><path d="M6 34h52M6 34V4" class="l"/><circle cx="58" cy="8" r="3.4" class="a"/>',
  es: '<path d="M4 20h8l4-10 6 20 6-20 6 20 6-10h20" class="l"/><circle cx="16" cy="10" r="3" class="a"/>',
  otro: '<rect x="14" y="3" width="36" height="34" rx="7" class="l"/><path d="M22 13h20M22 21h8M36 21h6M22 29h8M36 29h6" class="l"/>'
};
const miniEj = k => '<svg class="nx-ej-mini" viewBox="0 0 64 40" aria-hidden="true">' + (MINI[k] || MINI.otro) + '</svg>';
const FLECHA_EJ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const anilloEj = (b, n, cls) => { const r = 15, C = 2 * Math.PI * r, f = n ? b / n : 0; return '<span class="nx-ring ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="bgc" cx="18" cy="18" r="' + r + '"/><circle class="fgc" cx="18" cy="18" r="' + r + '" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - f)).toFixed(1) + '" transform="rotate(-90 18 18)"/></svg></span>'; };
/* los datos del enunciado (cifras con su unidad) quedan resaltados; las tablas y el código no se tocan */
const DATO = /(\d+(?:[.,]\d+)?(?:\s?(?:ms|ns|µs|KiB|MiB|GiB|TiB|KB|MB|GB|bytes?|bits?|B|%|rpm|cilindros?|marcos?|páginas?|bloques?|procesos?|hilos?|accesos?|sectores?|pistas?|unidades?)\b)?)/g;
function resalta(n) {
  if (!n) return; const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest('table, code, pre, sup, sub, mark, kbd, svg, .tw') ? 2 : /\d/.test(t.data) ? 1 : 2 }), ts = [];
  for (let t; (t = tw.nextNode());) ts.push(t);
  ts.forEach(t => { const f = document.createDocumentFragment(); let i = 0; t.data.replace(DATO, (m, g, p) => { if (p > i) f.appendChild(document.createTextNode(t.data.slice(i, p))); const k = document.createElement('mark'); k.className = 'nx-dato'; k.textContent = m; f.appendChild(k); i = p + m.length; return m; }); if (i < t.data.length) f.appendChild(document.createTextNode(t.data.slice(i))); t.replaceWith(f); });
}
/* antes y después: dos políticas sobre los mismos procesos, con un deslizador que descubre una sobre otra */
function compara(e) {
  const p = e.w && e.w.p; if (!e.w || e.w.w !== 'cpu' || !p || !p.algs || p.algs.length < 2 || !TEO.alg.cpu) return null;
  const [A, B] = p.algs, q = Array.isArray(p.q) ? 2 : p.q || 2, ids = p.procs.map(x => x[0]);
  let RA, RB; try { RA = TEO.alg.cpu(p.procs, A, q, p.opt); RB = TEO.alg.cpu(p.procs, B, q, p.opt); } catch (er) { return null; }
  const T0 = Math.max(...RA.gantt.concat(RB.gantt).map(x => x.a)) || 1;
  const gantt = (R, nm) => '<div class="nx-cmp-g"><span class="nx-cmp-et">' + nm + ' · retorno medio ' + fmt2(R.medias.retorno) + '</span>' + ids.map((n, k) => '<div class="nx-cmp-f"><b>' + n + '</b><div class="nx-cmp-p">' + R.gantt.filter(x => x.p === n && x.tipo === 'cpu').map(x => '<i class="p' + k % 6 + '" style="left:' + (x.de / T0 * 100).toFixed(2) + '%;width:' + ((x.a - x.de) / T0 * 100).toFixed(2) + '%"></i>').join('') + '</div></div>').join('') + '</div>';
  const w = el('div', 'nx-cmp', '<h4>Antes y después: ' + esc(A) + ' frente a ' + esc(B) + '</h4><p class="small muted">Mueve el indicador: a la izquierda ves ' + esc(A) + ' y a la derecha ' + esc(B) + ', sobre los mismos procesos.</p><div class="nx-cmp-caja"><div class="nx-cmp-a">' + gantt(RA, A) + '</div><div class="nx-cmp-b" aria-hidden="true">' + gantt(RB, B) + '</div><span class="nx-cmp-h" aria-hidden="true"><i></i></span></div>');
  const caja = $('.nx-cmp-caja', w), r = el('input', 'nx-cmp-r'); r.type = 'range'; r.min = 0; r.max = 100; r.value = 50; r.setAttribute('aria-label', 'Deslizador: ' + A + ' a la izquierda, ' + B + ' a la derecha');
  const pon = v => { caja.style.setProperty('--v', v + '%'); };
  r.addEventListener('input', () => pon(r.value)); pon(50);
  let arr = false; const mueve = ev => { const b = caja.getBoundingClientRect(), v = Math.max(0, Math.min(100, (ev.clientX - b.left) / b.width * 100)); r.value = v; pon(v.toFixed(1)); };
  caja.addEventListener('pointerdown', ev => { arr = true; caja.setPointerCapture(ev.pointerId); mueve(ev); });
  caja.addEventListener('pointermove', ev => { if (arr) mueve(ev); }); caja.addEventListener('pointerup', () => { arr = false; });
  w.appendChild(r); return w;
}
VISTAS.ejercicios = v => {
  cab(v, 'Ejercicios', 'Cada tipo genera problemas distintos y los corrige campo a campo. Elige los temas y la dificultad; dentro tienes el método paso a paso.'); if (!conEj(v)) return;
  const temas = TODOS.filter(t => gens([t]).length || TEO.ej.some(e => e.t === t));
  if (!temas.length) { v.appendChild(el('p', 'muted', 'Este tema no tiene ejercicios de cálculo.')); return; }
  const sel = new Set(R.t && temas.includes(R.t) ? [R.t] : []);
  const ctl = el('div', 'nx-ej-ctl');
  const fil = el('div', 'nx-ej-fil nx-multi'); fil.setAttribute('role', 'group'); fil.setAttribute('aria-label', 'Temas que se ven');
  const chips = [];
  const chip = (t, txt) => { const b = el('button', 'chip nx-ch', '<span class="nx-ch-i" aria-hidden="true"></span>' + txt); b.type = 'button'; b.dataset.t = t; chips.push(b); fil.appendChild(b);
    b.onclick = () => { if (t === 0) sel.clear(); else if (sel.has(t)) sel.delete(t); else sel.add(t); if (sel.size === temas.length) sel.clear(); marca(); pintaLista(); }; };
  chip(0, 'Todos'); temas.forEach(t => chip(t, t + '. ' + esc(idx(t).title)));
  const marca = () => chips.forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === 0 ? sel.size === 0 : sel.has(+b.dataset.t)));
  const dif = el('div', 'nx-dif'); dif.setAttribute('role', 'group'); dif.setAttribute('aria-label', 'Dificultad de los problemas nuevos');
  DIFS.forEach(([f, n, d]) => { const b = el('button', 'nx-difc', '<span class="nx-dif-d" aria-hidden="true">' + '<i></i>'.repeat(3) + '</span><b>' + n + '</b><small>' + d + '</small>'); b.type = 'button'; b.dataset.f = f; b.setAttribute('aria-pressed', (T().cfg.dif || 1) === f);
    b.onclick = () => { if ((T().cfg.dif || 1) === f) return; T().cfg.dif = f; save(); $$('.nx-difc', dif).forEach(x => x.setAttribute('aria-pressed', x === b)); pintaLista(); }; dif.appendChild(b); });
  const cuenta = el('p', 'nx-ej-cuenta'); cuenta.setAttribute('aria-live', 'polite');
  ctl.append(el('p', 'nx-ej-lbl', 'Temas'), fil, el('p', 'nx-ej-lbl', 'Dificultad'), dif, cuenta); v.appendChild(ctl); marca();
  const lista = el('div', 'nx-ej-lista'); v.appendChild(lista);
  const pintaLista = () => {
    lista.innerHTML = ''; let n = 0, nr = 0; const D = T().cfg.dif || 1, DN = DIFS[D - 1][1], tag = '<span class="nx-ej-dn" data-f="' + D + '">' + DN + '</span>', ver = sel.size ? temas.filter(t => sel.has(t)) : temas;
    lista.dataset.f = D; lista.dataset.temas = ver.join(',');
    ver.forEach(t => {
      const i = idx(t), gs = gens([t]), re = TEO.ej.filter(e => e.t === t), s = el('section', 'nx-ej-tema'); s.style.setProperty('--c', COLB[i.block] || 'var(--accent)');
      s.innerHTML = '<h3><span class="nx-ej-tn">' + String(t).padStart(2, '0') + '</span>' + esc(i.title) + '</h3>';
      const g = el('div', 'nx-ej-rej');
      gs.forEach(k => { const h = (T().ejd || {})[k + ':' + D], ht = T().ej[k], [cat, cn] = catEj(k);
        const b = el('button', 't-gen nx-ejc', miniEj(cat) + '<span class="nx-ej-cat">' + cn + '</span><b class="nx-ej-nom">' + esc(TEO.gen[k].n) + (opcGen(k) ? ' ' + ETQ_OPC : '') + '</b><span class="nx-ej-pie">' + (h ? anilloEj(h[0], h[1]) + '<em><span class="nx-ej-n">' + h[0] + '</span> de ' + h[1] + ' bien ' + tag + '</em>' : '<em class="nx-ej-nuevo">Sin intentar ' + tag + (ht ? '<small>' + ht[0] + ' de ' + ht[1] + ' en total</small>' : '') + '</em>') + '<span class="nx-ej-ir">Resolver' + FLECHA_EJ + '</span></span>');
        b.setAttribute('aria-label', TEO.gen[k].n + ', ' + DN.toLowerCase() + ': ' + (h ? h[0] + ' de ' + h[1] + ' bien' : 'sin intentar en este nivel'));
        b.type = 'button'; b.dataset.g = k; b.style.setProperty('--n', n++); b.onclick = () => ir('ejercicio', { x: nuevoEj(k, T().cfg.dif || 1), t: R.t }); g.appendChild(b); });
      s.appendChild(g);
      const reD = re.filter(e => (e.dif || 1) === D); nr += reD.length;
      if (reD.length) { const d = el('details', 't-rev nx-ej-res', '<summary><span class="nx-ej-res-n">' + reD.length + '</span> ' + (reD.length === 1 ? 'problema' : 'problemas') + ' con la solución explicada ' + tag + '</summary>'); reD.forEach(e => { const r = fila(e.dif || 1, e.h + (opcId(e.id) ? ' ' + ETQ_OPC : ''), null, e.org === 'of' ? 'Oficial' : '', () => ir('ejercicio', { x: { i: e.id }, t: R.t })); r.dataset.dif = e.dif || 1; d.appendChild(r); }); s.appendChild(d); }
      else if (re.length) s.appendChild(el('p', 'nx-ej-sinres', 'No hay problemas resueltos de nivel ' + DN.toLowerCase() + ' en este tema; hay ' + re.length + ' de otros niveles.'));
      lista.appendChild(s);
    });
    cuenta.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'tipo' : 'tipos') + ' · dificultad <b>' + DN + '</b>' + (nr ? ' · ' + nr + (nr === 1 ? ' resuelto' : ' resueltos') + ' de ese nivel' : '');
    lista.classList.remove('nx-entra'); if (!quieto()) { void lista.offsetWidth; lista.classList.add('nx-entra'); }
  };
  pintaLista();
};
VISTAS.ejercicio = v => {
  v.appendChild(enlace('Todos los ejercicios', () => ir('ejercicios', R.t ? { t: R.t } : {}))); if (!conEj(v)) return;
  const x = R.x, t0 = R.t, e = ejDe(x); if (!e) { v.appendChild(el('p', 'muted', 'No se ha podido preparar este ejercicio.')); return; }
  const G = x.g && TEO.gen[x.g], tt = e.t || (G && G.t), it = idx(tt) || {};
  const otro = () => ir('ejercicio', { x: G ? nuevoEj(x.g, x.f) : { i: pick(TEO.ej.filter(k => k.t === e.t)).id }, t: t0 });
  /* cabecera: tema, nombre, dificultad (píldora que se desliza), cambiar por otro y el método */
  const cb = el('div', 'nx-ej-cab'); cb.style.setProperty('--c', COLB[it.block] || 'var(--accent)');
  cb.innerHTML = '<p class="nx-ej-ojo">' + (tt ? 'Tema ' + tt + ' · ' + esc(it.title || '') : 'Ejercicio') + (G ? ' · ' + catEj(x.g)[1] : '') + '</p><h2 class="nx-ej-h">' + (e.h || 'Ejercicio') + '</h2>';
  const herr = el('div', 'nx-ej-herr');
  if (G) { const d = el('div', 'seg nx-difs'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Dificultad');
    DIFS.forEach(([f, n]) => { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', f === x.f); b.onclick = () => { if (f === x.f) return; T().cfg.dif = f; save(); ir('ejercicio', { x: nuevoEj(x.g, f), t: t0 }); }; d.appendChild(b); }); herr.appendChild(d); }
  herr.appendChild(boton('Cambiar por otro', 'ghost nx-otro', otro));
  let cajon = null, quien = null;
  const cierra = () => { if (!cajon) return; cajon.classList.remove('abierto'); const c = cajon; setTimeout(() => { c.hidden = true; }, quieto() ? 0 : 320); if (quien) { quien.setAttribute('aria-expanded', 'false'); quien.focus(); } };
  const abre = b => {
    quien = b; if (!cajon) {
      cajon = el('div', 'nx-cajon'); cajon.hidden = true;
      cajon.innerHTML = '<div class="nx-cajon-velo"></div><aside class="nx-cajon-p" role="dialog" aria-modal="true" aria-labelledby="nxMetT"><div class="nx-cajon-cab"><h3 id="nxMetT">El método</h3><button type="button" class="nx-cajon-x" aria-label="Cerrar el método"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><ol class="nx-metodo">' + G.metodo.map((m, k) => '<li><span class="nx-mn">' + (k + 1) + '</span><div>' + m + '</div></li>').join('') + '</ol></aside>';
      $('.nx-cajon-velo', cajon).onclick = cierra; $('.nx-cajon-x', cajon).onclick = cierra;
      cajon.addEventListener('keydown', k => { if (k.key === 'Escape') { k.stopPropagation(); cierra(); } if (k.key === 'Tab') { const f = $$('button, a', $('.nx-cajon-p', cajon)); if (f.length === 1) { k.preventDefault(); f[0].focus(); } } });
      v.appendChild(cajon);
    }
    cajon.hidden = false; b.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => { cajon.classList.add('abierto'); $('.nx-cajon-x', cajon).focus(); });
  };
  if (G && G.metodo) { const mb = boton('Ver el método', 'ghost nx-metodo-b', () => abre(mb)); mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-haspopup', 'dialog'); herr.appendChild(mb); }
  cb.appendChild(herr); v.appendChild(cb);
  /* hoja: enunciado con los datos resaltados a la izquierda y la respuesta por pasos a la derecha */
  const a = {}, p = el('section', 'panel nx-ej-hoja'), w = enunEj(e, a), h3 = $(':scope > h3', w); if (h3) h3.remove(); w.classList.add('nx-ej-w');
  resalta($('.learn', w));
  const bl = $('.blanks', w), bs = $$('.blank', bl);
  const pasos = el('div', 'nx-pasos-cab'), dots = el('div', 'nx-dots'); dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Apartados');
  pasos.innerHTML = '<span class="nx-pasos-t"><b class="nx-dots-n">0</b> de ' + bs.length + (bs.length === 1 ? ' respondido' : ' respondidos') + '</span>'; pasos.appendChild(dots);
  bs.forEach((b, k) => { b.classList.add('nx-paso'); b.style.setProperty('--i', k); b.insertAdjacentHTML('afterbegin', '<span class="nx-paso-n" aria-hidden="true">' + (k + 1) + '</span>');
    const d = el('button', 'nx-dot'); d.type = 'button'; d.setAttribute('aria-label', 'Ir al apartado ' + (k + 1)); d.onclick = () => $('input', b).focus(); dots.appendChild(d); });
  bl.prepend(pasos);
  const cuenta = () => { let n = 0; bs.forEach((b, k) => { const s = !!$('input', b).value.trim(); n += s; dots.children[k].classList.toggle('si', s); b.classList.toggle('lleno', s); }); $('.nx-dots-n', pasos).textContent = n; pasos.style.setProperty('--f', bs.length ? n / bs.length : 0); };
  bl.addEventListener('input', cuenta); bl.addEventListener('focusin', ev => { const k = bs.findIndex(b => b.contains(ev.target)); [...dots.children].forEach((d, j) => d.classList.toggle('ahora', j === k)); bs.forEach((b, j) => b.classList.toggle('ahora', j === k)); });
  cuenta();
  const r = el('div', 'row nx-ej-acc');
  const c = boton('Comprobar', 'acc big nx-comprobar', () => {
    if (c.classList.contains('nx-procesa')) return;
    const fin = () => {
      c.classList.remove('nx-procesa'); c.removeAttribute('aria-busy');
      const z = marcaEj(w, e, a), b = z.r.filter(Boolean).length; apuntaEj(x, z.frac === 1); if (z.frac === 1) { addXP(x.f === 3 ? 12 : 8, 'ejercicio resuelto'); SA.ui.SFX.ok(1); } else SA.ui.SFX.ko();
      r.remove(); p.classList.add('nx-hecho'); $$('.nx-dot', dots).forEach((d, k) => { d.classList.add(z.r[k] ? 'ok' : 'ko'); d.classList.remove('ahora'); }); bs.forEach(x2 => x2.classList.remove('ahora'));
      const ver = el('div', 'nx-veredicto ' + (z.frac === 1 ? 'ok' : 'ko'), anilloEj(b, z.r.length, 'grande') + '<div class="nx-ver-t"><span class="nx-res-n">' + b + '</span><span class="nx-ver-de">de ' + z.r.length + '</span></div>');
      const mal = z.r.length - b; ver.appendChild(el('p', 't-auto', z.frac === 1 ? '<b>Todo bien.</b> Todos los apartados coinciden con la solución.' : b === 0 ? '<b>Ningún apartado coincide.</b> Sigue los pasos de abajo desde el principio.' : '<b>' + (mal === 1 ? 'Falla un apartado' : 'Fallan ' + mal + ' apartados') + '.</b> Busca en los pasos dónde te has separado.'));
      const sol = pasosSol(e), cmp = compara(e); if (cmp) sol.appendChild(cmp);
      const sig = el('div', 'row nx-ej-acc'); sig.appendChild(boton('Otro ejercicio', 'acc big', otro)); if (G && G.metodo) { const mb2 = boton('Ver el método', 'ghost', () => abre(mb2)); sig.appendChild(mb2); }
      p.append(ver, sol, sig); if (ver.scrollIntoView) ver.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' });
    };
    c.classList.add('nx-procesa'); c.setAttribute('aria-busy', 'true'); $$('input', w).forEach(n => { n.readOnly = true; });
    if (quieto()) fin(); else setTimeout(fin, 420);
  });
  r.append(c); p.append(w, r); v.appendChild(p);
  w.addEventListener('keydown', k => { if (k.key !== 'Enter' || !c.isConnected) return; const ins = $$('input', w), i = ins.indexOf(k.target); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else if (i >= 0) c.click(); });
};

/* ================= REPASO RÁPIDO ================= */
VISTAS.repaso = v => {
  cab(v, 'Repaso rápido', 'Para recordar lo que ya sabes. Tapa las respuestas si quieres ponerte a prueba.'); let ts = R.ts || [T().cfg.rep || (TEO.idx.find(i => i.rep) || { t: 1 }).t]; const s = el('section', 'panel t-cfg t-nop'), l = el('div', 't-hojas');
  const tapa = el('button', 'chip', 'Tapar respuestas'); tapa.setAttribute('aria-pressed', 'false'); tapa.onclick = () => { const o = l.classList.toggle('tapado'); $$('.ver', l).forEach(x => x.classList.remove('ver')); tapa.setAttribute('aria-pressed', o); };
  const dib = () => { l.innerHTML = ''; ts.forEach(t => { const r = TEO.rep[t]; l.appendChild(r ? hoja(r) : el('p', 'muted', 'El repaso del tema ' + t + ' está en preparación.')); }); };
  s.append(selTemas(ts, x => { ts = x; R.ts = x; T().cfg.rep = x[0]; con(x.map(fRep), dib); }), tapa);
  const conRep = TEO.idx.filter(i => i.rep), ab = el('div', 'nx-abanico'); ab.setAttribute('role', 'group'); ab.setAttribute('aria-label', 'Elige un tema: arrastra o usa las flechas y pulsa el del centro'); ab.dataset.activa = Math.max(0, conRep.findIndex(i => i.t === ts[0]));
  conRep.forEach(i => { const p = pct(i.t), b = el('button', 'nx-ab-c', '<span class="nx-ab-n">' + String(i.t).padStart(2, '0') + '</span><b>' + esc(i.title) + '</b><span class="nx-ab-p"><i style="width:' + p + '%"></i></span><small>' + p + ' % dominado' + (ts.length === 1 && ts[0] === i.t ? ' · <em>abierto</em>' : '') + '</small>'); b.type = 'button'; b.style.setProperty('--c', COLB[i.block] || 'var(--accent)'); b.setAttribute('aria-label', 'Tema ' + i.t + ', ' + i.title + ', ' + p + ' % dominado'); b.onclick = () => { if (ts.length === 1 && ts[0] === i.t) { l.scrollIntoView({ behavior: REDUCED() ? 'auto' : 'smooth', block: 'start' }); return; } T().cfg.rep = i.t; save(); ir('repaso', { ts: [i.t] }); }; ab.appendChild(b); });
  v.append(ab, s, l);
};
function hoja(r) {
  const q = r.quick, s = el('article', 'panel t-hoja'), dl = (c, xs) => '<dl class="' + c + '">' + xs.map(x => '<div><dt>' + x[0] + '</dt><dd class="t-tapa">' + x[1] + '</dd></div>').join('') + '</dl>';
  s.innerHTML = '<h3>' + r.t + '. ' + esc(r.title) + '</h3><h4>Lo imprescindible</h4><ul>' + q.ideas.map(x => '<li>' + x + '</li>').join('') + '</ul>' + (q.formulas && q.formulas.length ? '<h4>Fórmulas</h4>' + dl('t-for', q.formulas.map(f => [f.n + opcRep(r.t, f.n), '<b>' + f.f + '</b> <span>' + (f.x || '') + '</span>'])) : '') +
    (q.comps || []).map(c => '<h4>' + c.h + '</h4><div class="tbl"><table><tr>' + c.cols.map(x => '<th>' + x + '</th>').join('') + '</tr>' + c.rows.map(f => '<tr>' + f.map((x, i) => i ? '<td class="t-tapa">' + x + '</td>' : '<th>' + x + '</th>').join('') + '</tr>').join('') + '</table></div>').join('') +
    '<h4>Trampas</h4>' + dl('t-tra', q.traps.map(x => [x.m, x.r])) + '<h4>Vocabulario</h4>' + dl('t-voc', q.terms.map(x => [x[0] + opcRep(r.t, x[0]), x[1]]));
  s.addEventListener('click', e => { const t = e.target.closest('.t-tapa'); if (t && t.closest('.tapado')) t.classList.toggle('ver'); });
  const b = el('div', 'row t-nop'); b.append(boton('Comprobar con 10 preguntas', 'acc', () => { T().rep[r.t] = DAY(); save(); testRapido([r.t], 10); }), boton('Ver el tema', 'ghost', () => ir('tema', { t: r.t }))); s.appendChild(b); return s;
}

/* ================= PLAN Y CRÉDITOS ================= */
/* rejilla de días (Grid pulse): dos semanas atrás hasta el examen; encendidos los días con estudio (XP de ese día), hoy late */
function rejillaDias(left) {
  const hoy = DAY(), xp = S().xpDay || {}, meta = S().goal || 50, dk = d => new Date(d * 864e5).toISOString().slice(0, 10);
  const back = Math.max(0, Math.min(13, 83 - left)), ini = hoy - back, fin = Math.min(hoy + left, ini + 83);
  const sec = el('section', 'panel nx-dias'), g = el('div', 'nx-dias-g'); let con = 0, pas = 0;
  for (let d = ini; d <= fin; d++) { const x = xp[dk(d)] || 0, c = el('i'), fe = new Date(d * 864e5).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    if (d < hoy) { pas++; if (x > 0) con++; c.className = 'pas' + (x > 0 ? ' on n' + (x >= meta * 1.5 ? 3 : x >= meta ? 2 : 1) : ''); }
    else if (d === hoy) c.className = 'hoy' + (x > 0 ? ' on n' + (x >= meta ? 2 : 1) : '');
    else c.className = d === hoy + left ? 'fut exa' : 'fut';
    c.title = fe + (d === hoy + left ? ' · examen' : d === hoy ? ' · hoy' : '') + (d <= hoy ? ' · ' + (x ? x + ' XP' : 'sin estudio') : ''); c.style.setProperty('--k', d - ini); g.appendChild(c); }
  g.setAttribute('role', 'img'); g.setAttribute('aria-label', 'Has estudiado ' + con + ' de los últimos ' + pas + ' días. Quedan ' + left + (left === 1 ? ' día' : ' días') + ' para el examen.');
  sec.innerHTML = '<header class="nx-dias-cab"><h3>Días hasta el examen</h3><p><b>' + con + '</b> de ' + pas + ' días con estudio · <b>' + left + '</b> por delante</p></header>'; sec.appendChild(g);
  sec.appendChild(el('p', 'nx-dias-ley', '<span><i class="pas on n2"></i>con estudio</span><span><i class="pas"></i>sin estudio</span><span><i class="hoy"></i>hoy</span><span><i class="fut"></i>por venir</span><span><i class="fut exa"></i>examen</span>')); return sec;
}
VISTAS.plan = v => {
  const left = diasExamen(); cab(v, 'Plan hasta el examen', 'Se rehace cada día con lo que ya dominas y los días que quedan.');
  const f = el('label', 'panel t-fecha', '<span>Fecha del examen</span>'), i = el('input', 'inp'); i.type = 'date'; i.value = cfg().fecha; i.onchange = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(i.value)) { T().cfg.fecha = i.value; save(); ir('plan'); } }; f.append(i, el('b', '', left < 0 ? 'Ya ha pasado' : left + (left === 1 ? ' día' : ' días'))); v.appendChild(f); if (left >= 0) v.appendChild(rejillaDias(left));
  const o = el('ol', 't-plan'); miPlan().forEach(d => { const li = el('li', d.i ? '' : 'hoy'), c = el('div'); li.append(el('span', 't-dia', d.i === 0 ? 'Hoy' : d.i === 1 ? 'Mañana' : new Date((DAY() + d.i) * 864e5).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })), c); d.it.forEach(x => { const [tx, fn, m] = tarea(x), p = el('p'); p.appendChild(fn ? enlace(esc(tx), fn) : el('b', '', esc(tx))); if (m && d.i === 0) p.appendChild(el('small', 'muted', ' ' + m + ' min')); c.appendChild(p); }); o.appendChild(li); }); v.appendChild(o);
};
VISTAS.creditos = v => {
  cab(v, 'Acerca de esta app');
  v.appendChild(el('section', 'panel', '<p><b>sudo aprobar</b> es una web para estudiar Sistemas Operativos. La ha hecho un estudiante: el profesorado no la ha revisado ni la respalda, y puede contener errores.</p><p>Cada pregunta y cada problema lleva un sello: ' + sello('of') + ' si lo ha hecho el profesorado de la asignatura y ' + sello('nu') + ' si se ha escrito para la app.</p><p>El progreso se guarda en este navegador. No hay cuentas.</p><h4>Letras</h4><p>Las letras de la app tienen licencia SIL Open Font License 1.1, y el texto de cada licencia va con ellas, en <code>nx/fuentes/</code>: Bricolage Grotesque, DM Sans, Geist, Geist Mono, JetBrains Mono, Lexend, Manrope, Plus Jakarta Sans, Source Sans 3, Syne y Unbounded.</p>'));
};

window.TEOUI = { pinta, fuera, ir, plan, T, Q, idx, elige, nota1, ejDe, nuevoEj, corrigeEj, notaTest, pct, con, registra, entrega, sesion, leccion, testRapido, nuevo, EXAMEN, cfg, pendientes, ruta: () => R, ult: () => ULT, vid: { tema: vidTema, lee: vLee, modo: vModo } };
if (!V().hidden) pinta();
})();
