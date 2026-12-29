/* Prueba del motor de ejercicios: node tools/test_ej.js [casos por generador]
 * 1) contra los problemas resueltos de la web oficial, 2) contra una segunda implementación escrita de otro modo,
 * 3) generadores y corrección. Termina con «errores 0» si todo va bien. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'app', 'teo');
global.window = global;
for (const f of ['ej.js', 'ej-datos.js']) { const r = path.join(dir, f); if (fs.existsSync(r)) vm.runInThisContext(fs.readFileSync(r, 'utf8'), { filename: f }); }
const { alg: A, gen: G, ejU: U } = TEO, N = +process.argv[2] || 500;
let errores = 0; const cuenta = {}; let grupo = '';
const ok = (c, m) => { cuenta[grupo] = (cuenta[grupo] || 0) + 1; if (!c) { errores++; if (errores < 60) console.log('  FALLO [' + grupo + '] ' + m); } };
const ig = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + '\n    sale     ' + JSON.stringify(a) + '\n    esperado ' + JSON.stringify(b));
const cerca = (a, b, m, t) => ok(Math.abs(a - b) <= (t || 0.0051), m + ': sale ' + a + ', esperado ' + b);
const g$ = r => r.gantt.filter(x => x.tipo === 'cpu').map(x => x.p + x.de + '-' + x.a + (x.nivel === undefined ? '' : '/' + x.nivel)).join(' ');
const m$ = r => ['espera', 'retorno', 'normalizado', 'respuesta'].map(k => +r.medias[k].toFixed(2));
const fin$ = r => r.porProceso.map(p => p.fin);
// l: vacío o una lección que exista en indice.js
const LEC = new Set(); { const f = path.join(dir, 'indice.js'); if (fs.existsSync(f)) { vm.runInThisContext(fs.readFileSync(f, 'utf8')); (TEO.idx || []).forEach(t => t.lec.forEach(l => LEC.add(l[0]))); } }
const lecOk = (l, t) => l === '' || (LEC.has(l) && l.startsWith('T' + t + '-'));

/* ═══ Tema 4 · planificación ═══ */
/* Segunda implementación: unidad a unidad, sin colas; cada proceso listo lleva una marca (instante, clase de entrada, posición) y se ordena por ella */
function cpu2(procs, al, q, o) {
  o = o || {}; const c = o.c || 0, L = [1, 2, 4], ml = al === 'MLFQ';
  const P = procs.map((p, i) => ({ i, n: p[0], ll: p[1], R: [].concat(p[2]), pr: p[3], k: 0, h: 0, est: 'fuera', niv: 0, m: null, esp: 0, espD: 0, ini: -1, fin: -1 }));
  const menor = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
  const queda = p => p.R[p.k] - p.h, linea = [];
  let x = null, us = 0, ult = null, pausa = 0, t = 0;
  const cl = p => al === 'SJF' || al === 'SRTF' ? [queda(p), p.ll, p.i] : al === 'PRI' || al === 'PRIP' ? [p.pr, p.ll, p.i] : al === 'HRRN' ? [-(t - p.m[0] + queda(p)) / queda(p), p.ll, p.i] : [p.niv].concat(p.m);
  for (; P.some(p => p.est !== 'fin'); t++) {
    P.forEach(p => { if (p.est === 'fuera' && p.ll === t) { p.est = 'listo'; p.m = [t, 0, p.i]; } if (p.est === 'disp' && queda(p) === 0) { p.k++; p.h = 0; p.est = 'listo'; p.m = [t, 1, p.i]; } });
    if (x && pausa === 0) {
      if (queda(x) === 0) { if (x.k === x.R.length - 1) { x.est = 'fin'; x.fin = t; } else { x.k++; x.h = 0; x.est = 'coladisp'; x.m = [t, 0, 0]; } x = null; }
      else if ((al === 'RR' && us === q) || (ml && us === L[x.niv])) { us = 0; if (P.some(p => p.est === 'listo')) { if (ml) x.niv = Math.min(2, x.niv + 1); x.est = 'listo'; x.m = [t, 2, 0]; x = null; } }
    }
    if (!P.some(p => p.est === 'disp')) { const z = P.filter(p => p.est === 'coladisp').sort((a, b) => a.m[0] - b.m[0])[0]; if (z) z.est = 'disp'; }
    let l = P.filter(p => p.est === 'listo');
    const top = () => l.reduce((a, b) => a && !menor(cl(b), cl(a)) ? a : b, null);
    if (x && l.length && pausa === 0) { const b = top(); if (((al === 'SRTF' || al === 'PRIP') && cl(b)[0] < cl(x)[0]) || (ml && o.expulsa && b.niv < x.niv)) { x.est = 'listo'; x.m = [t, 2, 0]; x = null; l = P.filter(p => p.est === 'listo'); } }
    if (!x && l.length) { x = top(); x.est = 'cpu'; us = 0; pausa = ult && ult !== x ? c : 0; ult = x; }
    P.forEach(p => { if (p.est === 'listo' || (p === x && pausa)) p.esp++; if (p.est === 'coladisp') p.espD++; if (p.est === 'disp') p.h++; });
    if (x && pausa) { pausa--; linea.push('#'); } else if (x) { if (x.ini < 0) x.ini = t; x.h++; us++; linea.push(x.n); } else if (P.some(p => p.est !== 'fin')) linea.push('.');
  }
  return { linea, P };
}
const linea = r => r.gantt.reduce((a, x) => a.concat(Array(x.a - x.de).fill(x.p || (x.tipo === 'cambio' ? '#' : '.'))), []);
(function () {
  const REF = [['A', 0, 3], ['B', 2, 6], ['C', 4, 4], ['D', 6, 5], ['E', 8, 2]], P2 = [['A', 0, 7], ['B', 2, 7], ['C', 4, 2], ['D', 7, 2], ['E', 9, 2]], P1 = [['A', 0, 6], ['B', 2, 1], ['C', 4, 1], ['D', 5, 2]];
  grupo = 'oficial T4 · sesión 5b';
  [['FIFO', , [4.6, 8.6, 2.56, 4.6], 'A0-3 B3-9 C9-13 D13-18 E18-20'], ['RR', 1, [6.8, 10.8, 2.71, 0.8], 'A0-2 B2-3 A3-4 B4-5 C5-6 B6-7 D7-8 C8-9 B9-10 E10-11 D11-12 C12-13 B13-14 E14-15 D15-16 C16-17 B17-18 D18-20'], ['RR', 4, [6, 10, 2.71, 3.6], 'A0-3 B3-7 C7-11 D11-15 B15-17 E17-19 D19-20'],
    ['SJF', , [3.6, 7.6, 1.84, 3.6], 'A0-3 B3-9 E9-11 C11-15 D15-20'], ['SRT', , [3.2, 7.2, 1.59, 2], 'A0-3 B3-4 C4-8 E8-10 B10-15 D15-20'], ['HRN', , [4, 8, 2.14, 4], 'A0-3 B3-9 C9-13 E13-15 D15-20'],
    ['MLFQ', [1, 2, 4], [6.6, 10.6, 2.63, 0.2], 'A0-2/0 B2-3/0 A3-4/1 C4-5/0 B5-7/1 D7-8/0 E8-9/0 C9-11/1 D11-13/1 E13-14/1 B14-17/2 C17-18/2 D18-20/2']]
    .forEach(([a, q, m, g]) => { const r = A.cpu(REF, a, q); ig(m$(r), m, 'medias ' + a + ' ' + q); ig(g$(r), g, 'gantt ' + a + ' ' + q); });
  let r = A.cpu(REF, 'MLFQ', [1, 2, 4], { expulsa: true }); ig(fin$(r), [4, 18, 15, 20, 16], 'multinivel expulsiva'); ig(m$(r), [6.6, 10.6, 2.71, 0], 'medias expulsiva');
  ig(A.cpu(REF, 'RR', 1).sistema.cambios, 17, 'cambios RR q=1'); cerca(A.cpu(REF, 'RR', 6).medias.retorno, 8.6, 'RR q=6 = FIFO');
  r = A.cpu([['A', 0, 2], ['B', 0, 4], ['C', 3, 1], ['D', 3, 1], ['E', 3, 1]], 'SJF'); cerca(r.medias.retorno, 4.6, 'contraejemplo SJF'); cerca(A.cpu([['A', 0, 2], ['B', 0, 4], ['C', 3, 1], ['D', 3, 1], ['E', 3, 1]], 'SRT').medias.retorno, 3.4, 'contraejemplo SRT');
  ig(A.rafaga([4, 4, 4, 12, 12], 0.5, 8).tau, [8, 6, 5, 4.5, 8.25, 10.125], 'media exponencial');
  cerca(A.cuanto(20, 5, 10).perdido, 0.2, 'cuanto 20 ms'); cerca(A.cuanto(500, 5, 10).perdido, 0.0099, 'cuanto 500 ms', 1e-4);
  grupo = 'oficial T4 · animación seis políticas';
  const J = [['J', 0, 3], ['K', 1, 3], ['L', 2, 3], ['M', 4, 1]]; ig(m$(A.cpu(J, 'SRT')), [2, 4.5, 1.67, 1.75], 'JKLM SRT'); ig(m$(A.cpu(J, 'RR', 2)), [4.25, 6.75, 2.92, 1.5], 'JKLM RR');
  grupo = 'oficial T4 · colección de problemas';
  ig(m$(A.cpu(P1, 'SRT')), [1, 3.5, 1.17, 0], 'P1 SRT'); ig(m$(A.cpu(P1, 'RR', 2)), [1.5, 4, 1.54, 0.5], 'P1 RR');
  [['FIFO', , [6.6, 10.6, 3.94, 6.6], [7, 12, 12, 11, 11]], ['RR', 2, [7, 11, 2.86, 2.4], [19, 18, 4, 7, 7]], ['SJF', , [3.6, 7.6, 2.01, 3.6], [7, 18, 5, 4, 4]], ['SRT', , [3.4, 7.4, 1.77, 3], [9, 18, 2, 4, 4]], ['HRN', , [5.6, 9.6, 3.3, 5.6], [7, 14, 5, 11, 11]], ['MLFQ', [1, 2, 4], [6, 10, 2.57, 0.4], [16, 18, 7, 5, 4]]]
    .forEach(([a, q, m, f]) => { const r = A.cpu(P2, a, q); ig(m$(r), m, 'P2 ' + a); ig(r.porProceso.map(p => p.retorno), f, 'P2 F ' + a); });
  r = A.cpu(P2, 'MLFQ', [1, 2, 4], { expulsa: true }); ig(m$(r), [7, 11, 2.86, 0], 'P3 variante b'); ig(g$(r), 'A0-2/0 B2-3/0 A3-4/1 C4-5/0 B5-7/1 D7-8/0 A8-9/1 E9-10/0 C10-11/1 D11-12/1 A12-14/1 E14-15/1 B15-19/2 A19-20/2', 'P3 gantt b');
  ig([A.cpu(P2, 'MLFQ').sistema.cambios, r.sistema.cambios], [11, 13], 'P3 cambios');
  [[1, 18, 38, 22.4, 2.8], [2, 9, 29, 16.4, 4.4], [4, 6, 26, 13.4, 5.2], [6, 4, 24, 10.6, 6.6], [3, 7, 27]].forEach(([q, k, f, F, R]) => { const r = A.cpu(REF, 'RR', q, { c: 1 }); ig([r.sistema.cambios, r.sistema.fin], [k, f], 'P4 q=' + q); if (F) { cerca(r.medias.retorno, F, 'P4 F q=' + q); cerca(r.medias.respuesta, R, 'P4 R q=' + q); } });
  const P5 = (a, b) => [['P1', 0, [2, ['disco', 1], 1, [b, 2], 2]], ['P2', 1, [3, ['disco', 1], 2, [b, 1], 1]], ['P3', 2, [1, ['disco', 2], 2, [b, 1], 2]]];
  r = A.cpu(P5(0, 'impresora'), 'FIFO'); ig(fin$(r), [13, 14, 16], 'P5 FIFO'); ig(m$(r), [5.33, 13.33, 2.52, 1.33], 'P5 FIFO medias'); cerca(r.sistema.utilDisp.disco, 0.25, 'P5 disco');
  r = A.cpu(P5(0, 'impresora'), 'RR', 2); ig(fin$(r), [11, 16, 15], 'P5 RR'); ig(m$(r), [5, 13, 2.43, 1], 'P5 RR medias');
  r = A.cpu(P5(0, 'disco'), 'RR', 2); ig(fin$(r), [11, 16, 15], 'P5 un disco'); ig(r.disp.disco.map(x => x.p + x.de + '-' + x.a).join(' '), 'P1' + '2-3 P35-7 P17-9 P29-10 P310-11 P213-14', 'P5 disco'); ig(r.porProceso.map(p => p.espera + p.esperaDisp), [3, 7, 5], 'P5 espera total');
  const P6 = [['P1', 0, [1, ['disco1', 3], 2, ['impresora', 6], 1]], ['P2', 0, [6, ['disco1', 1], 3, ['disco2', 2], 1, ['impresora', 1], 2]]];
  r = A.cpu(P6, 'FIFO'); ig(fin$(r), [16, 18], 'P6'); ig(g$(r), 'P10-1 P21-7 P17-9 P29-12 P214-15 P115-16 P216-18', 'P6 gantt'); cerca(r.sistema.util, 0.889, 'P6 util', 1e-3);
  const P7 = [['P1', 0, [3, 10, 4]], ['P2', 0, 6], ['P3', 0, [3, 4, 1]]]; r = A.cpuInt(P7);
  ig(r.unidades.join(' '), 'IR P1 P1 P1 IR IS P2 P2 IR P2 P2 P2 IR P3 P3 P3 IH IR IS P1 IR P1 P1 IH IR P3 IS P2 IR IS P1 IS', 'P7 diagrama'); ig(fin$(r), [31, 28, 26], 'P7 fines'); ig(r.es, [{ p: 'P1', de: 6, a: 16 }, { p: 'P3', de: 19, a: 23 }], 'P7 E/S');
  ig([r.sistema.ir, r.sistema.is, r.sistema.ih, r.sistema.cambios, r.sistema.fin], [8, 5, 2, 6, 32], 'P7 cuentas'); ig(['espera', 'retorno', 'normalizado', 'respuesta'].map(k => +r.medias[k].toFixed(2)), [18, 28.33, 5.2, 6.67], 'P7 medias');
  ig(fin$(A.cpuInt(P7, { alFinal: true })), [28, 20, 31], 'P7 al final');
  const P12 = [['P1', 0, [2, 6, 3]], ['P2', 0, 7], ['P3', 0, [2, 3, 2]]]; r = A.cpuInt(P12, { alFinal: true }); ig(fin$(r), [22, 26, 30], 'P12'); cerca(r.medias.retorno, 26, 'P12 F'); ig(fin$(A.cpuInt(P12)), [16, 24, 30], 'P12 al principio');
  const P8 = [['L', 0, 3]].concat(Array.from({ length: 29 }, (_, i) => ['c' + (i + 1), i + 1, 1])); [[undefined, 32], [5, 13], [10, 23], [7, 17]].forEach(([S, f]) => ig(A.cpu(P8, 'MLFQ', [1, 2, 4], { ascenso: S }).porProceso[0].fin, f, 'P8 ascenso ' + S));
  ig(Math.max(...A.cpu(P8, 'MLFQ', [1, 2, 4], { ascenso: 5 }).porProceso.slice(1).map(p => p.retorno)), 3, 'P8 F máximo de los cortos');
  [[2, 20, 72.5, 3], [8, 5.9, 246.5, 1], [20, 2.4, 594.5, 1]].forEach(([q, p, e, n]) => { const r = A.cuanto(q, 0.5, 30, 6); cerca(100 * r.perdido, p, 'P8b ' + q, 0.06); cerca(r.esperaMax, e, 'P8b espera'); ig(r.turnos, n, 'P8b turnos'); });
  grupo = 'oficial T4 · propuestos, con la solución de la autoevaluación';
  const P9 = [['A', 0, 3], ['B', 1, 5], ['C', 3, 2], ['D', 9, 5], ['E', 12, 5]];
  ig(g$(A.cpu(P9, 'HRN')), g$(A.cpu(P9, 'FIFO')), 'P9 HRN = FIFO'); ig(g$(A.cpu(P9, 'SJF')), g$(A.cpu(P9, 'SRT')), 'P9 SJF = SRT'); cerca(A.cpu(P9, 'SJF').medias.retorno, 5.6, 'P9 SJF'); r = A.cpu(P9, 'MLFQ'); cerca(r.medias.retorno, 7, 'P9 multinivel'); cerca(r.medias.respuesta, 0.4, 'P9 R');
  const P10 = [['P1', 0, [5, 3, 2]], ['P2', 0, [2, 4, 3]], ['P3', 0, [4, 1, 1]], ['P4', 0, [1, 6, 2]]]; r = A.cpu(P10, 'SJF', 0, { propio: true }); ig(r.gantt.filter(x => x.tipo === 'ocio').map(x => [x.de, x.a]), [[18, 21]], 'P10 SJF ociosa'); cerca(A.cpu(P10, 'RR', 3, { propio: true }).porProceso[3].normalizado, 6.67, 'P10 RR P4');
  const b = [['A', 0, 8], ['B', 3, 4]]; r = A.cpu(b, 'SRT', 0, { c: 1 }); ig(r.porProceso.reduce((s, p) => s + p.retorno, 0), 19, 'P13 con expulsión'); r = A.cpu(b, 'SJF', 0, { c: 1 }); ig(r.porProceso.reduce((s, p) => s + p.retorno, 0), 18, 'P13 sin expulsión');
  r = A.cpu([['A', 0, 4], ['B', 1, 1], ['C', 3, 2]], 'MLFQ'); ig(r.porProceso[2].fin, 6, 'pb-09 a'); r = A.cpu([['A', 0, 4], ['B', 1, 1], ['C', 3, 2]], 'MLFQ', [1, 2, 4], { expulsa: true }); ig(r.porProceso[2].fin, 7, 'pb-09 b');
  r = A.cpu([['A', 0, 5], ['B', 1, 3], ['C', 2, 1]], 'RR', 2, { c: 1 }); ig([r.porProceso[2].fin, r.porProceso[2].espera], [7, 4], 'pb-11');
  r = A.cpu([['X', 0, [2, 3, 1]], ['Y', 1, [2, 2, 1]]], 'FIFO'); ig([r.porProceso[1].espera, r.porProceso[1].esperaDisp], [1, 1], 'pb-12 E (listos + disco = 2)'); cerca(r.sistema.util, 0.75, 'pb-12 util');
  cerca(A.cuanto(10, 1, 20).esperaMax, 209, 'pb-17');
  const c11 = A.cpu([['A', 0, 8], ['C', 1, [3, ['d', 1], 1, ['d', 1], 1, ['d', 1], 1]], ['D', 2, [3, ['e', 4], 5]]], 'MLFQ', [2, 4, 8]); ig(c11.porProceso[1].retorno + 0, 20, 'P11 C sin ascenso (F = 20)');
  r = A.bsd(40, 0, 1, 1); ig(r.pasos.map(p => [p.pcpu, p.pri, p.cola]), [[40, 60, 15], [26, 56, 14]], '6a ejercicio 1: 4.3BSD');

  grupo = 'dos implementaciones · planificación';
  const rnd = U.rng(4), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 6000; i++) {
    const es = i % 3 === 2, al = ['FCFS', 'SJF', 'SRTF', 'RR', 'PRI', 'PRIP', 'HRRN', 'MLFQ'][i % 8], q = ri(1, 4), o = { c: i % 5 === 0 && !/SRTF|PRIP|MLFQ/.test(al) ? ri(1, 2) : 0, expulsa: i % 16 > 7 };
    const pr = Array.from({ length: ri(1, 6) }, (_, j) => ['P' + j, ri(0, 12), es ? Array.from({ length: 2 * ri(0, 2) + 1 }, () => ri(1, 6)) : ri(1, 9), ri(1, 4)]);
    const a = A.cpu(pr, al, al === 'MLFQ' ? [1, 2, 4] : q, o), b = cpu2(pr, al, q, o);
    const igual = linea(a).join('') === b.linea.join('') && a.porProceso.every((p, j) => p.fin === b.P[j].fin && p.espera === b.P[j].esp && p.esperaDisp === b.P[j].espD && p.respuesta === b.P[j].ini - b.P[j].ll);
    ok(igual, al + ' q=' + q + ' ' + JSON.stringify(o) + ' ' + JSON.stringify(pr) + '\n    ' + linea(a).join('') + '\n    ' + b.linea.join(''));
    ok(a.pasos.every((s, j) => j === 0 ? s.t === 0 || true : s.t === a.pasos[j - 1].hasta) && a.pasos.every(s => s.hasta === s.t || !s.cola.includes(s.elige)), 'pasos encadenados');
    if (!igual && errores > 8) break;
  }
})();

/* ═══ Temas 6 y 7 · memoria ═══ */
/* Segundas implementaciones, escritas con otra idea que las del motor */
// huecos como intervalos de direcciones; se ordenan los candidatos en lugar de recorrer la lista
function huecos2(tams, procs, alg) {
  let d = 0; const H = tams.map(t => { const h = { ini: d, fin: d + t }; d += t + 1000; return h; }), donde = []; let ult = -1;
  for (const t of procs) {
    const c = H.map((h, i) => ({ i, t: h.fin - h.ini })).filter(x => x.t >= t);
    if (alg === 'mejor') c.sort((a, b) => a.t - b.t || a.i - b.i); else if (alg === 'peor') c.sort((a, b) => b.t - a.t || a.i - b.i);
    else if (alg === 'siguiente') { const tras = c.filter(x => x.i > ult), antes = c.filter(x => x.i <= ult); c.length = 0; c.push(...tras, ...antes); }
    if (!c.length) { donde.push(null); continue; }
    H[c[0].i].ini += t; ult = c[0].i; donde.push(c[0].i);
  }
  return { donde, quedan: H.map(h => h.fin - h.ini) };
}
// FIFO y reloj con una cola (segunda oportunidad: el que tiene el bit a 1 vuelve al final), LRU con una pila, OPT por búsqueda exhaustiva de estados
function paginas2(ref, m, alg) {
  if (alg === 'OPT') {
    let est = new Map([['', 0]]);
    for (const x of ref) {
      const sig = new Map(), pon = (k, v) => { if (!sig.has(k) || sig.get(k) > v) sig.set(k, v); };
      for (const [k, v] of est) { const s = k ? k.split(',') : []; if (s.includes(String(x))) pon(k, v); else if (s.length < m) pon(s.concat(String(x)).sort().join(), v + 1); else for (const y of s) pon(s.filter(z => z !== y).concat(String(x)).sort().join(), v + 1); }
      est = sig;
    }
    return { fallos: Math.min(...est.values()) };
  }
  let c = [], fallos = 0; const tras = [];
  for (const x of ref) {
    const j = c.findIndex(e => e.x === x);
    if (j >= 0) { if (alg === 'LRU') c.push(c.splice(j, 1)[0]); else c[j].r = 1; }
    else { fallos++; if (c.length === m) { if (alg === 'RELOJ') while (c[0].r) { c[0].r = 0; c.push(c.shift()); } c.shift(); } c.push({ x, r: 1 }); }
    tras.push(c.map(e => e.x).sort((a, b) => a - b).join());
  }
  return { fallos, tras };
}
(function () {
  let r;
  grupo = 'oficial T6 · sesiones 7b, 8a, 8b y 9a';
  ig([1200, 9000].map(d => d < 8192 ? 24576 + d : null), [25776, null], '7b ejercicio 1');
  r = A.partFijas(8, 7, [2, 6, 9, 7]); ig([r.interna, r.fuera], [9, [9]], '7b ejercicio 2');
  const H = [8, 12, 22, 18, 8, 6, 14, 36]; [['primero', 22, 6], ['mejor', 18, 2], ['peor', 36, 20]].forEach(([a, h, q]) => { const x = A.huecos(H, [16], a).pasos[0]; ig([H[x.elige], x.resto], [h, q], '8a ' + a); });
  ig(A.huecos(H, [16], 'primero').pasos[0].examina.length, 3, '8a entradas vistas');
  const C = [16, 20, 6, 12, 18]; r = A.huecos(H, C, 'primero'); ig([r.colocados, r.examinadas, r.huecos.filter(x => x).sort((a, b) => a - b)], [5, 18, [2, 6, 6, 8, 14, 16]], 'carrera de huecos: primer ajuste');
  r = A.huecos(H, C, 'mejor'); ig([r.colocados, r.examinadas], [5, 40], 'carrera: mejor ajuste'); r = A.huecos(H, C, 'peor'); ig([r.colocados, Math.max(...r.huecos), r.libre], [4, 14, 70], 'carrera: peor ajuste');
  const H2 = [12, 8, 25, 16, 6, 30]; [['mejor', 16, 1], ['primero', 25, 10], ['peor', 30, 15]].forEach(([a, h, q]) => { const x = A.huecos(H2, [15], a).pasos[0]; ig([H2[x.elige], x.resto], [h, q], '8a propuesto ' + a); });
  cerca(A.compactar(72 * 1048576, 8, 8), 75.5, 'compactar 72 MiB', 0.01); cerca(A.compactar(64 * 1048576, 8, 8), 67.1, 'compactar 64 MiB', 0.01);
  ig(A.paginacion(1502, 1024, [[0, 5], [1, 6]]).fisica, 6622, '8b: 1502'); const t4 = [[0, 1], [1, 4], [2, 3], [3, 7]]; ig([10, 4].map(d => A.paginacion(d, 4, t4).fisica), [14, 16], '8b: páginas de 4 bytes'); ig([29, 13, 25].map(d => A.paginacionInv(d, 4, t4).logica), [13, 9, null], '8b: de física a lógica');
  const t8 = [[0, 5], [1, 2], [2, 7], [3, 0]]; ig([1500, 2048, 4095].map(d => A.paginacion(d, 1024, t8).fisica), [2524, 7168, 1023], '8b ejercicio 1'); ig([A.paginacionInv(2049, 1024, t8).logica, A.paginacionInv(3500, 1024, t8).logica], [1025, null], '8b ejercicio 1, al revés');
  r = A.paginas_proceso(25000, 4096); ig([r.paginas, r.interna], [7, 3672], '8b: 25 000 bytes'); ig(A.tablaPaginas(32, 4096, 4).bytes, 4194304, 'tabla de 4 MiB'); ig(A.paginas_proceso(2280 * 1024, 4096).paginas * 8, 4560, '2280 KiB: 4560 bytes');
  [[0.8, 1, 140], [0.9, 1, 130], [0.98, 1, 122], [0.98, 2, 124], [0.98, 3, 126], [0.98, 4, 128], [0.95, 4, 140], [0.8, 4, 200], [0.8, 2, 160]].forEach(([a, n, t]) => cerca(A.taef(100, 20, a, n).t, t, 'TLB ' + a + ' ' + n, 1e-6));
  cerca(A.taefMin(80, 10, 92), 0.975, 'TLB, tasa mínima', 1e-9); cerca(A.taef(80, 10, 0.95).t, 94, 'TLB 95 %', 1e-9);
  grupo = 'oficial T7 · sesiones 9b, 10a, 10b, 11a y problemas';
  cerca(A.taefFallo(200, 8e6, 1e-3), 8199.8, '9b mecánico', 0.01); ig(Math.round(A.fallosMax(200, 8e6, 220).cada), 399990, '9b cota 10 %'); cerca(A.taefFallo(200, 75000, 1e-3), 274.8, '9b NVMe', 0.01);
  [[220, 3740], [240, 1870], [210, 7480]].forEach(([l, c]) => ig(Math.round(A.fallosMax(200, 75000, l).cada), c, '9b NVMe cota ' + l)); cerca(A.taefFallo(100, 1e7, 1e-4), 1099.99, '9b ejercicio');
  cerca(A.servicio(8, 16, 0.4), 11.2, 'problema 1', 1e-9); r = A.fallosMax(100, 11.2e6, 150); cerca(r.p * 1e6, 4.46, 'problema 1, p'); ig(Math.round(r.cada), 223998, 'problema 1, cada'); ig(Math.round(A.fallosMax(200, 1e7, 220).cada), 499990, '200 ns, 10 ms'); ig(Math.round(A.fallosMax(100, 1e7, 150).cada), 199998, '100 ns, 10 ms');
  const S = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], B = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], f4 = (c, m, l) => l.map(a => A.paginas(c, m, a).fallos), L4 = ['FIFO', 'LRU', 'OPT', 'RELOJ'];
  ig(f4(S, 3, L4), [15, 12, 9, 14], 'cadena de Silberschatz'); ig([f4(B, 3, L4.slice(0, 3)), f4(B, 4, L4.slice(0, 3))], [[9, 10, 7], [10, 8, 6]], 'Belady');
  ig(f4([1, 2, 3, 4, 2, 1, 5, 6, 2, 1, 2, 3, 7, 6, 3, 2, 1, 2, 3, 6], 3, L4.slice(0, 3)), [16, 15, 11], 'propuesto 10a'); ig(f4([2, 3, 2, 1, 5, 2, 4, 5, 3, 2, 5, 2], 3, L4), [9, 7, 6, 8], 'Stallings'); ig(f4([1, 2, 3, 2, 4, 1, 5, 2], 3, ['RELOJ']), [7], 'reloj propuesto');
  ig([1, 3].map(m => A.paginas([1, 4, 1, 6, 1, 6, 1, 6, 1, 6, 1], m, 'FIFO').fallos), [11, 3], '10a: 1, 4, 1, 6…');
  const w = (c, d) => c.map(x => A.conjunto(x.split(' ').map(Number), d).length), w1 = ['1 2 1 2 3 3 3 4', '5 6 7 5 6 7 5 6', '8 8 9 8 9 9 8 9'], w2 = ['1 2 3 1 2 4 4 4', '5 6 5 6 5 6 5 6', '7 8 9 7 8 8 7 8']; ig([w(w1, 4), w(w1, 8), w(w2, 4), w(w2, 8)], [[2, 3, 2], [4, 3, 2], [2, 2, 2], [4, 2, 3]], 'conjuntos de trabajo');
  ig(A.envejecimiento([[1, 0, 1], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]]).valores, [152, 48, 72], 'envejecimiento'); ig(A.envejecimiento([[1, 0, 1, 1], [0, 1, 1, 0], [1, 0, 0, 0], [0, 1, 0, 1]]).valores, [80, 160, 48, 144], 'envejecimiento propuesto');
  ig([[48, [15, 35, 100]], [62, [10, 127]], [70, [10, 40, 110]], [50, [10, 40, 100]]].map(([m, t]) => { const x = A.proporcional(m, t); return x.reparto.concat(x.resto); }), [[4, 11, 32, 1], [4, 57, 1], [4, 17, 48, 1], [3, 13, 33, 1]], 'reparto proporcional');
  r = A.matriz(512, 512, 8, 4096); ig([r.porColumnas, r.porFilas], [262144, 512], 'matriz double'); r = A.matriz(1024, 1024, 4, 4096); ig([r.porColumnas, r.porFilas], [1048576, 1024], 'matriz int'); r = A.matriz(128, 128, 4, 512); ig([r.porColumnas, r.porFilas], [16384, 128], 'matriz 128 × 128');
  r = A.multinivel(0x01403010, [10, 10], 12); ig([r.indices, r.desp], [[5, 3], 16], 'dos niveles'); ig(A.tablasDosNiveles([16, 4], 4), 6, '16 MiB y 4 de pila');

  grupo = 'dos implementaciones · memoria'; const rnd = U.rng(67), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 4000; i++) {
    const h = Array.from({ length: ri(1, 9) }, () => ri(1, 30)), p = Array.from({ length: ri(1, 8) }, () => ri(1, 25)), al = ['primero', 'mejor', 'peor', 'siguiente'][i % 4], a = A.huecos(h, p, al), b = huecos2(h, p, al); ig([a.pasos.map(x => x.elige), a.huecos], [b.donde, b.quedan], 'huecos ' + al + ' ' + h + ' / ' + p);
    const ref = Array.from({ length: ri(1, 16) }, () => ri(0, 6)), m = ri(1, 5), l = L4[i % 4], x = A.paginas(ref, m, l), y = paginas2(ref, m, l); ig(x.fallos, y.fallos, l + ' ' + m + ' ' + ref);
    if (y.tras) ig(x.pasos.map(z => z.marcos.filter(q => q !== null).sort((c, d) => c - d).join()), y.tras, 'contenido ' + l + ' ' + m + ' ' + ref);
    ok(x.pasos.every((z, j) => z.marcos.includes(ref[j]) && (z.sale === null || !z.marcos.includes(z.sale))) && x.fallos === x.pasos.filter(z => z.fallo).length, 'pasos de ' + l);
    // paginación con los bits escritos como texto
    const db = ri(8, 13), bits = ri(db + 2, 24), v = Math.floor(rnd() * Math.pow(2, bits)), bin = v.toString(2).padStart(bits, '0'), pg = parseInt(bin.slice(0, bits - db), 2), mc = ri(0, 63), t = A.paginacion(v, Math.pow(2, db), [[pg, mc]]);
    ig([t.pag, t.fisica], [pg, parseInt(mc.toString(2) + bin.slice(bits - db), 2)], 'paginación ' + v); ig(A.paginacionInv(t.fisica, Math.pow(2, db), [[pg, mc]]).logica, v, 'ida y vuelta');
    const u = Math.floor(rnd() * 4294967296), bu = u.toString(2).padStart(32, '0'), q = A.multinivel(u, [10, 10], 12); ig([q.indices, q.desp], [[bu.slice(0, 10), bu.slice(10, 20)].map(z => parseInt(z, 2)), parseInt(bu.slice(20), 2)], 'multinivel ' + u);
    // segmentación: memoria marcada dirección a dirección
    const sg = ['a', 'b', 'c'].map((n, j) => [n, j * 100 + ri(0, 20), ri(1, 60)]), k = ri(0, 2), de = ri(0, 70), mem = {}; sg.forEach((s, j) => { for (let z = 0; z < s[2]; z++) mem[j + ':' + z] = s[1] + z; }); ig(A.segmentacion(sg, k, de).fisica, mem[k + ':' + de] === undefined ? null : mem[k + ':' + de], 'segmentación');
    // tiempo efectivo sumando 10 000 accesos uno por uno
    if (i % 20 === 0) { const M = ri(50, 200), T = ri(1, 20), ac = ri(80, 99), n = ri(1, 4); let s = 0; for (let z = 0; z < 10000; z++) { s += T + M; if (z % 100 >= ac) s += n * M; } cerca(A.taef(M, T, ac / 100, n).t, s / 10000, 'TLB sumada', 1e-6); const F = ri(1, 99) * 1000, pe = ri(100, 5000); let f = 0; for (let z = 0; z < pe; z++) f += z ? M : F; cerca(A.taefFallo(M, F, 1 / pe), f / pe, 'fallos sumados', 1e-6); cerca(A.taefFallo(M, F, A.fallosMax(M, F, M * 1.2).p), M * 1.2, 'cota', 1e-6); }
    const ch = Array.from({ length: 12 }, () => ri(0, 5)), dl = ri(1, 12); let un = []; for (let z = 11; z > 11 - dl; z--) if (un.indexOf(ch[z]) < 0) un.push(ch[z]); ig(A.conjunto(ch, dl), un.sort((a, b) => a - b), 'conjunto');
    const ts = Array.from({ length: ri(1, 5) }, () => ri(1, 200)), mm = ri(5, 200), su = BigInt(ts.reduce((a, b) => a + b)); ig(A.proporcional(mm, ts).reparto, ts.map(z => Number(BigInt(mm) * BigInt(z) / su)), 'reparto');
    const I = ri(1, 8), bt = Array.from({ length: I }, () => [0, 1, 2].map(() => ri(0, 1))); ig(A.envejecimiento(bt).valores, [0, 1, 2].map(c => bt.reduce((s, f, z) => s + f[c] * Math.pow(2, 7 - (I - 1 - z)), 0)), 'envejecimiento');
    if (i % 40 === 0) { const fl = ri(6, 20), el = [4, 8][ri(0, 1)], pg2 = 64, co = pg2 / el * ri(1, 3), sim = porCol => { const c = []; let f = 0; for (let a = 0; a < (porCol ? co : fl); a++) for (let b = 0; b < (porCol ? fl : co); b++) { const g = Math.floor(((porCol ? b : a) * co + (porCol ? a : b)) * el / pg2), j = c.indexOf(g); if (j < 0) { f++; if (c.length === fl - 1) c.shift(); } else c.splice(j, 1); c.push(g); } return f; }, z = A.matriz(fl, co, el, pg2); ig([z.porFilas, z.porColumnas], [sim(false), sim(true)], 'matriz simulada ' + fl + '×' + co); }
    if (i % 10 === 0) { const b2 = ri(16, 48), d2 = ri(9, 14), z = A.tablaPaginas(b2, Math.pow(2, d2), 8); ig(String(z.bytes), String((1n << BigInt(b2)) / (1n << BigInt(d2)) * 8n), 'tabla'); const by = ri(1, 99999), pz = A.paginas_proceso(by, 4096); let np = 0, lib = -by; while (lib < 0) { np++; lib += 4096; } ig([pz.paginas, pz.interna], [np, lib], 'páginas'); }
  }
})();

/* ═══ Temas 9, 10, 1, 3, 5 y 8 ═══ */
// brazo: avanza de cilindro en cilindro y atiende lo que encuentra
function disco2(ref, cab, alg, cil, dir) {
  let x = cab, tot = 0, d = dir; const q = ref.slice(), ord = [], ult = cil - 1;
  const sirve = () => { for (let i; (i = q.indexOf(x)) >= 0;) { ord.push(x); q.splice(i, 1); } };
  const hasta = a => { while (x !== a) { x += Math.sign(a - x); tot++; } };
  if (alg === 'FCFS') { for (const a of ref) { hasta(a); ord.push(a); } return { tot, ord }; }
  if (alg === 'SSTF') { while (q.length) { let r = 0; while (!q.includes(x - r) && !q.includes(x + r)) r++; const i = q.findIndex(a => a === x - r || a === x + r); hasta(q[i]); ord.push(q[i]); q.splice(i, 1); } return { tot, ord }; }
  sirve();
  while (q.length) {
    const delante = q.some(a => (a - x) * d > 0);
    if (alg[0] === 'C') { if (!delante) { if (alg === 'CSCAN') { hasta(d > 0 ? ult : 0); hasta(d > 0 ? 0 : ult); } else hasta(d > 0 ? Math.min(...q) : Math.max(...q)); sirve(); continue; } }
    else if (!delante && (alg === 'LOOK' || x === (d > 0 ? ult : 0))) { d = -d; continue; }
    x += d; tot++; sirve();
  }
  return { tot, ord };
}
// fork: un proceso cada vez, con contador de programa propio sobre instrucciones planas
function fork2(prog, x0) {
  const I = [], mete = pr => pr.forEach(o => { if (o[0] === 'bucle') { for (let i = 0; i < o[1]; i++) mete(o[2]); } else if (o[0] === 'hijo' || o[0] === 'padre') { const k = I.push([o[0], 0]) - 1; mete(o[1]); I[k][1] = I.length; } else I.push(o); });
  mete(prog); const cola = [{ pc: 0, x: x0 === undefined ? 0 : x0 }], sal = []; let n = 1;
  while (cola.length) { const p = cola.pop(); while (p.pc < I.length) { const o = I[p.pc++]; if (o[0] === 'fork') { n++; cola.push({ pc: p.pc, x: p.x }); } else if (o[0] === 'hijo') { n++; cola.push({ pc: p.pc, x: p.x }); p.pc = o[1]; } else if (o[0] === 'padre') { n++; cola.push({ pc: o[1], x: p.x }); } else if (o[0] === 'x') p.x = o[1] === '+' ? p.x + o[2] : p.x * o[2]; else if (o[0] === 'print') sal.push(p.x); else if (o[0] === 'exit') break; } }
  return { procesos: n, valores: sal.sort((a, b) => a - b) };
}
(function () {
  let r;
  grupo = 'oficial T9 · sesión 12a, animaciones y comp-raid';
  const C = [98, 183, 37, 122, 14, 124, 65, 67], dt = (a, dir) => A.disco(C, 53, a, { cil: 200, dir }).total;
  ig([dt('FCFS'), dt('SSTF'), dt('SCAN', -1), dt('LOOK', -1), dt('CSCAN', 1), dt('CLOOK', 1)], [640, 236, 236, 208, 382, 322], 'cabezal en 53'); ig(A.disco(C, 53, 'SSTF').orden, [65, 67, 37, 14, 98, 122, 124, 183], 'orden SSTF');
  const T = [1, 36, 16, 34, 9, 12], t2 = a => A.disco(T, 11, a, { cil: 40, dir: 1 }).total; ig([t2('FCFS'), t2('SSTF'), t2('LOOK'), t2('CSCAN')], [111, 61, 60, 76], 'Tanenbaum, 40 cilindros'); ig(A.disco(T, 11, 'SSTF').orden, [12, 9, 16, 1, 34, 36], 'Tanenbaum, orden');
  const d1 = { rpm: 7500, busca: 4, porPista: 500 }; r = A.accesoDisco(d1); ig([r.vuelta, r.latencia], [8, 4], '7500 rpm'); cerca(r.transferencia, 0.016, 'un sector', 1e-9); cerca(r.total, 8.016, 'acceso', 1e-9); cerca(A.accesoDisco({ rpm: 10000, busca: 0, porPista: 1 }).latencia, 3, '10 000 rpm', 1e-9);
  r = A.lecturaDisco(d1, 5); cerca(r.secuencial, 64, '2500 sectores seguidos', 1e-9); cerca(r.aleatoria, 20040, 'al azar', 1e-6); ig(Math.round(r.veces), 313, 'veces'); cerca(A.lecturaDisco(d1, 10).secuencial, 124, '10 pistas', 1e-9);
  ig([A.raid(0, 5, 4).util, A.raid(5, 6, 4).util, A.raid(5, 6, 8).util, A.raid(6, 6, 8).util], [20, 20, 40, 32], 'capacidad'); ig([0, 1, 10, 5, 6].map(v => A.raid(v, 4, 1).fallos), [0, 1, 1, 1, 2], 'fallos seguros'); ig([0, 1, 5, 6].map(v => A.raid(v, 4, 1).escritura), [4, 2, 1, null], 'escritura pequeña');
  ig([0, 1, 2, 3].map(i => A.raidDonde(5, 4, 3 * i).paridad), [3, 2, 1, 0], '13b: discos de P'); ig([6, 7, 8].map(k => A.raidDonde(5, 4, k).disco), [0, 2, 3], '13b: tercera tira'); ig([1, 5, 9].map(k => A.raidDonde(0, 4, k).disco), [1, 1, 1], '13b: RAID 0'); ig([0, 2, 4, 1, 3, 5].map(k => A.raidDonde(1, 4, k).disco), [0, 0, 0, 2, 2, 2], '13b: RAID 1');
  const b = s => parseInt(s, 2); ig([A.paridad(['1011', '0110', '1100'].map(b)), A.paridadNueva(b('1100'), b('1010'), 1), A.paridadNueva(b('1011'), b('0011'), 1), A.paridadNueva(b('1011'), 0, 1)], [1, b('0111'), b('1001'), b('1010')], 'paridad al rescate');
  ig(A.paridad([b('10100110'), b('01011001'), b('10010011')]), b('01101100'), '13b: rehacer el bloque 7'); ig(A.paridad(['1011', '1100', '0001'].map(b)), 6, 'tira 0 reconstruida'); ig(A.paridad(['0101', '1000', '0011'].map(b)), 14, 'tira 1 reconstruida'); ig(A.paridad(['1001', '0111', '1010'].map(b)), 4, 'paridad 2'); ig(A.paridad([b('11000011'), b('01010101'), b('00001111')]), b('10011001'), '13b ejercicio 6');
  ig([A.reconstruir(18, 250) / 3600, A.reconstruir(4, 250)], [20, 16000], 'reconstrucción');

  grupo = 'oficial T10 · sesiones 13a y 13b y animaciones';
  const e = { bloque: 1024, punt: 4, directos: 10 }, n = k => { const x = A.inodo(e, k * 1024); return [x.nivel].concat(x.indices); };
  ig([5, 10, 100, 265, 266, 300, 10000, 65802, 100000].map(n), [[0, 5], [1, 0], [1, 90], [1, 255], [2, 0, 0], [2, 0, 34], [2, 38, 6], [3, 0, 0, 0], [3, 0, 133, 150]], 'escalera de nodos i'); ig(A.inodo(e, 5 * 1024).lecturas, 1, 'lecturas, directa'); ig(A.inodo(e, 0).maxBloques, 16843018, 'máximo');
  const x2 = { bloque: 4096, punt: 4, directos: 12 }, m = k => { const x = A.inodo(x2, k); return [x.n, x.nivel].concat(x.indices); }; ig([40000, 300000, 10000000].map(m), [[9, 0, 9], [73, 1, 61], [2441, 2, 1, 381]], 'ext2'); ig(A.inodo({ bloque: 4096, punt: 4, directos: 12, niveles: 1 }, 0).maxBloques, 1036, 'directas y simple'); ig(A.inodo({ bloque: 2048, punt: 4, directos: 12, niveles: 2 }, 0).maxBloques, 262668, '13a ejercicio 1'); ig(A.inodo({ bloque: 2048, punt: 4, directos: 12, niveles: 2 }, 1000000).nivel, 1, '13a: byte 1 000 000'); ig(A.bloquesIndices(e, 50 * 1024), 201, '50 MB: bloques de índices');
  const F = { 4: 7, 7: 2, 2: 10, 10: 12, 12: -1, 6: 3, 3: 11, 11: 14, 14: -1 }; r = A.fat(F, 4, 2); ig([r.cadena, r.bloque], [[4, 7, 2, 10, 12], 2], 'FAT, fichero A'); ig(A.fat(F, 6, 0).cadena, [6, 3, 11, 14], 'FAT, fichero B'); ig(A.fat(F, 4, 4).entradas, 4, 'entradas'); ig(A.enlazada([2, 9, 5, 12], 3), { bloque: 12, lecturas: 4 }, 'enlazada, cuarto bloque'); ig(A.enlazada([], 50).lecturas, 51, 'enlazada, bloque 50');
  const G1 = 1073741824, te = 1024 * G1; ig([A.tamFat(te, 1024, 4).bytes, A.tamFat(64 * G1, 4096, 4).entradas, A.tamFat(64 * G1, 4096, 4).bytes, A.tamFat(64 * G1, 32768, 4).bytes, A.tamFat(2 * te, 4096, 4).bytes], [4 * G1, 16777216, 67108864, 8388608, 2 * G1], 'tamaño de la FAT');
  ig([A.extension([[4, 3], [10, 2]], 4).bloque, A.extension([[20, 4], [64, 2], [80, 3]], 5).bloque, A.extension([[20, 4], [64, 2], [80, 3]], 7).bloque], [11, 65, 81], 'extensiones'); ig([A.mapaBits(256 * G1, 4096).bloques, A.mapaBits(256 * G1, 4096).bloquesMapa, A.mapaBits(2 * te, 4096).bytes], [67108864, 2048, 67108864], 'mapa de bits');
  ig(A.fsck([1, 0, 1, 2, 0, 1], [0, 0, 0, 0, 1, 0]), ['bien', 'perdido', 'bien', 'en dos ficheros', 'bien', 'bien'], 'fsck'); ig([['usr', 'ast', 'mbox'], ['mbox'], ['..', 'jim'], ['usr', 'jim']].map(c => A.ruta(c).lecturas), [6, 2, 4, 4], 'rutas');

  grupo = 'oficial T1, T3, T5 y T8 · autoevaluación y sesiones';
  [[0.9, 8, 4.71], [0.9, 16, 6.4], [0.95, 8, 5.93], [0.85, 8, 3.9], [0.85, 16, 4.92], [0.75, 2, 1.6], [0.75, 4, 2.29], [0.75, 8, 2.91], [0.8, 16, 4], [0.9, 8, 4.71], [0.95, 20, 10.26], [0.6, 3, 1.67]].forEach(([f, k, a]) => cerca(A.amdahl(f, k).a, a, 'Amdahl ' + f + ' ' + k));
  cerca(A.amdahl(0.8, 6).eficiencia, 0.5, 'eficiencia', 1e-9); cerca(A.amdahl(0.8, 2).tiempo * 100, 60, '6b ejercicio 1', 1e-9); cerca(A.amdahl(0.95, 8).tope, 20, 'tope', 1e-9); ig([Math.ceil(A.amdahlN(0.9, 6)), Math.ceil(A.amdahlN(0.95, 6)), Math.round(A.amdahlN(0.8, 4)), A.amdahlN(0.9, 10.1)], [14, 9, 16, Infinity], 'unidades necesarias'); cerca(A.amdahlF(3, 4), 8 / 9, '90 s a 30 s', 1e-9); cerca(A.amdahlF(2.5, 4), 0.8, '100 s a 40 s', 1e-9); cerca(1 / (1 - A.amdahlF(4, 10)), 6, '200 s a 50 s', 1e-9);
  cerca(A.gustafson(0.1, 64), 57.7, 'Gustafson', 1e-9); cerca(A.gustafson(0.05, 32), 30.45, 'Gustafson 32', 1e-9); cerca(A.amdahl(0.95, 32).a, 12.55, 'Amdahl 32'); cerca(A.amdahlSobrecarga(0.9, 15, 0.004), 4.55, 'sobrecarga');
  ig([A.bufer(8, 5, 1), A.bufer(6, 9, 0.5)].map(z => [z.sin, z.uno, z.dos]), [[13, 9, 8], [15, 9.5, 9]], 'búferes'); r = A.esCaracter(1000, 100, 10); ig([r.total, r.interrupciones], [10000, 10], 'impresora'); cerca(r.fraccion, 0.001, 'fracción', 1e-12); ig(A.esCaracter(2000, 100, 10).interrupciones, 20, '2000 caracteres');
  const fk = (p, x) => { const z = A.fork(p, x); return [z.procesos, z.lineas]; }, f1 = ['fork'], pr = ['print']; ig([fk([f1, f1, pr]), fk([['hijo', [f1]], pr]), fk([['bucle', 3, [f1]], pr])], [[4, 4], [3, 3], [8, 8]], '4b ejercicio 1');
  r = A.fork([['padre', [['x', '+', 1], ['hijo', [['x', '*', 3]]]]], ['fork'], pr], 5); ig(r.procesos, 6, 'arbol.c con F3'); ig(r.valores, [5, 5, 6, 6, 18, 18], 'arbol.c con F3, valores');
  ig(A.cpu([['A', 0, [3, 2, 2]], ['B', 0, [2, 3, 1]]], 'FCFS').sistema.fin, 9, 'la CPU nunca descansa'); ig(A.cpu([['A', 0, [1, 4, 1]], ['B', 0, [4, 1, 1]]], 'FCFS').sistema.fin, 7, 'perfiles complementarios');

  grupo = 'exámenes y relaciones de los PDF, resueltos de nuevo';
  r = A.cpuInt([['P1', 0, [3, 10, 4]], ['P2', 0, 6], ['P3', 0, [3, 4, 1]]]); ig([r.porProceso.map(z => z.fin), r.sistema.ocupada, r.sistema.fin], [[31, 28, 26], 17, 32], 'examen de enero de 2024, problema 4');
  const dv = (k, d) => [d, k]; r = A.cpu([['P1', 0, [2, dv(4, 'imp'), 3, dv(4, 'dis'), 2], 40], ['P2', 0, [3, dv(2, 'plo'), 1], 30], ['P3', 1, [5, dv(3, 'plo'), 6, dv(2, 'dis'), 2], 20], ['P4', 3, [2, dv(2, 'imp'), 1], 10]], 'PRIP', 0, { c: 1 }); ig(r.porProceso.map(z => z.fin), [45, 26, 29, 10], 'prioridades con tres dispositivos: la traza del PDF');
  r = A.inodo({ bloque: 1024, punt: 2, directos: 10 }, 536000); ig([r.n, r.nivel, r.indices, r.lecturas], [523, 2, [0, 1], 3], 'examen de enero de 2024, problema 3'); ig(A.bloquesIndices({ bloque: 1024, punt: 2, directos: 10 }, Math.ceil(624145 / 1024)), 3, 'bloques de punteros: 3, no 4');
  ig(A.bloquesIndices({ bloque: 2048, punt: 4, directos: 10 }, Math.ceil(55e6 / 2048)), 54, '55 millones de bytes'); ig(Math.ceil(55e6 / 2044), 26909, 'lo mismo, enlazada'); ig(A.bloquesIndices({ bloque: 2048, punt: 4, directos: 12 }, 2560), 6, '5 MB: 6 bloques de índices'); ig(A.inodo({ bloque: 4096, punt: 8, directos: 12 }, 0).maxBloques, 134480396, 'máximo con direcciones de 8 bytes'); ig(7991 + A.bloquesIndices({ bloque: 8192, punt: 8, directos: 10 }, 7991), 8000, '8000 bloques en total');
  ig(A.paginacion(7167, 2048, [[0, 7], [1, 4], [2, null], [3, 10], [4, 8]]).fisica, 21503, 'páginas de 2 KB'); const t6 = [[0, 4], [1, 7], [2, null], [3, 2], [4, null], [5, 0]]; ig([10760, 33550, 52721].map(z => A.paginacion(z, 8192, t6).fisica), [59912, null, null], 'páginas de 8 KB'); const t9 = [[0, 8], [3, 2], [8, 32]]; ig([1475, 1892, 4396].map(z => A.paginacion(z, 512, t9).fisica), [null, 1380, 16684], 'páginas de 512 bytes');
  cerca(A.taefMin(80, 10, 100), 0.875, 'TLB para 100 ns', 1e-9); cerca(A.taefMin(80, 10, 120), 0.625, 'TLB para 120 ns', 1e-9); cerca(A.taef(12, 1, 0.9, 2).t, 15.4, 'segmentación paginada', 1e-9); ig(A.paginas_proceso(86016, 4096).interna, 0, 'segmento de 86 016 bytes: sin fragmentación'); ig(A.paginas_proceso(7553, 2048), { paginas: 4, ultima: 1409, interna: 639 }, '7553 bytes'); ig(327680 + 83400, 411080, 'segmento 20');
  const p3 = (c, k, l) => l.map(a => A.paginas(c, k, a).fallos); ig(p3([4, 2, 4, 1, 6, 3, 2, 5, 6, 4, 1, 3, 5, 3], 4, ['FIFO', 'LRU', 'OPT']), [8, 11, 7], 'cadena con 4 marcos'); ig(p3([1, 2, 3, 2, 1, 5, 6, 3, 2, 1], 3, ['FIFO', 'LRU', 'OPT']), [7, 8, 6], 'cadena con 3 marcos');
  ig(A.segmentacion([['0', 500, 300], ['1', 1800, 600], ['2', 100, 320], ['3', 2364, 650], ['4', 900, 45]], 0, 128).fisica, 628, 'examen de enero de 2024, segmentos');

  grupo = 'dos implementaciones · disco, ficheros y resto'; const rnd = U.rng(91), ri = (a, b) => U.ri(rnd, a, b);
  const lista = { bloque: 32, punt: 4, directos: 5 }, todos = []; for (let i = 0; i < 5; i++) todos.push([0, [i], []]); for (let i = 0; i < 8; i++) todos.push([1, [i], ['S']]); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) todos.push([2, [i, j], ['D', 'D' + i]]); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) for (let k = 0; k < 8; k++) todos.push([3, [i, j, k], ['T', 'T' + i, 'T' + i + j]]);
  const usados = new Set(); todos.forEach((z, k) => { const q = A.inodo(lista, k * 32 + ri(0, 31)); ig([q.n, q.nivel, q.indices, q.lecturas], [k, z[0], z[1], z[2].length + 1], 'inodo, bloque ' + k); z[2].forEach(u => usados.add(u)); ig(A.bloquesIndices(lista, k + 1), usados.size, 'bloques de índices para ' + (k + 1)); }); ig([A.inodo(lista, 0).maxBloques, A.inodo(lista, todos.length * 32).nivel], [todos.length, null], 'máximo enumerado');
  for (let i = 0; i < 3000; i++) {
    const cil = ri(20, 200), cab = ri(0, cil - 1), q = Array.from({ length: ri(1, 10) }, () => ri(0, cil - 1)), dir = ri(0, 1) ? 1 : -1; ['FCFS', 'SCAN', 'LOOK', 'CSCAN', 'CLOOK', 'SSTF'].forEach(al => { const a = A.disco(q, cab, al, { cil, dir }), z = disco2(q, cab, al, cil, dir); if (al === 'SSTF' && a.empate) return; ig([a.total, a.orden], [z.tot, z.ord], al + ' ' + dir + ' ' + cab + ' ' + q); ok(a.pasos.every((s, k) => s.de === (k ? a.pasos[k - 1].a : cab)) && a.orden.length === q.length, 'tramos encadenados ' + al); });
    const azar = (h, t) => Array.from({ length: ri(1, 3) }, () => { const k = ri(0, t ? 7 : 5); return k < 2 ? ['fork'] : k === 2 ? ['print'] : k === 3 ? ['x', '+', ri(1, 3)] : k === 4 ? ['x', '*', 2] : k === 5 ? ['exit'].slice(0, 1) : k === 6 ? [ri(0, 1) ? 'hijo' : 'padre', azar(h + 1, h < 2)] : ['bucle', 2, azar(h + 1, false)]; }), pg = azar(0, true).concat([['print']]), fa = A.fork(pg, 1), fb = fork2(pg, 1); if (fb.procesos < 600) ig([fa.procesos, fa.lineas, fa.valores], [fb.procesos, fb.valores.length, fb.valores], 'fork ' + JSON.stringify(pg));
    const ext = Array.from({ length: ri(1, 5) }, () => [ri(0, 500), ri(1, 6)]), pl = ext.flatMap(z => Array.from({ length: z[1] }, (_, k) => z[0] + k)), k = ri(0, pl.length + 2); ig(A.extension(ext, k).bloque, k < pl.length ? pl[k] : null, 'extensiones');
    const ca = U.shuffle(rnd, Array.from({ length: 20 }, (_, z) => z)).slice(0, ri(1, 12)), tb = {}; ca.forEach((z, j) => { tb[z] = j + 1 < ca.length ? ca[j + 1] : -1; }); const kk = ri(0, ca.length - 1); let bl = ca[0]; for (let z = 0; z < kk; z++) bl = tb[bl]; ig([A.fat(tb, ca[0], kk).bloque, A.enlazada(ca, kk).bloque], [bl, bl], 'FAT');
    const by = Array.from({ length: ri(2, 6) }, () => ri(0, 255)), col = Array.from({ length: 8 }, (_, z) => by.filter(v => v.toString(2).padStart(8, '0')[z] === '1').length % 2).join(''); ig(U.bin(A.paridad(by), 8), col, 'paridad por columnas'); const nv = ri(0, 255); ig(A.paridadNueva(by[0], nv, A.paridad(by)), A.paridad([nv].concat(by.slice(1))), 'paridad actualizada');
    const rp = ri(40, 250) * 60, sp = ri(50, 900), bu = ri(1, 12), se = ri(1, 20); cerca(A.accesoDisco({ rpm: rp, busca: bu, porPista: sp, sectores: se }).total, 1000 * (bu / 1000 + 1 / (2 * (rp / 60)) + se / ((rp / 60) * sp)), 'Ta = Tb + 1/(2r) + b/(rN)', 1e-9);
    if (i % 10 === 0) { // búferes: cadena de bloques simulada; Amdahl: búsqueda a ciegas; multiprogramación: todas las combinaciones
      const Td = ri(1, 20), Cp = ri(1, 20), M = ri(1, 4), sim = (bufs, mm) => { const K = 400, lleno = [], libre = []; let disp = 0, pro = 0; for (let j = 0; j < K; j++) { const ini = Math.max(disp, j >= bufs ? libre[j - bufs] : 0); disp = lleno[j] = ini + Td; const cop = Math.max(lleno[j], pro) + mm; libre[j] = cop; pro = cop + Cp; } return (libre[K - 1] - libre[199]) / 200; }, z = A.bufer(Td, Cp, M); cerca(sim(1, M), z.uno, 'un búfer, simulado', 1e-9); cerca(sim(2, 0), z.dos, 'dos búferes, simulados', 1e-9);
      const f = ri(5, 99) / 100, N1 = ri(2, 64), W = 1e6, t = W * (1 - f) + W * f / N1; cerca(A.amdahl(f, N1).a, W / t, 'Amdahl en tiempos', 1e-9); cerca(A.amdahlF(W / t, N1), f, 'f estimada', 1e-9); const ob = ri(11, 90) / 10, nm = Math.ceil(A.amdahlN(f, ob) - 1e-9); let c2 = 1; while (c2 < 5000 && W / (W * (1 - f) + W * f / c2) < ob - 1e-9) c2++; if (c2 < 5000) ig(nm, c2, 'N mínima'); const cc = ri(1, 20) / 1000, op = Math.sqrt(f / cc); let mj = 1; for (let g = 1; g < 400; g++) if (A.amdahlSobrecarga(f, g, cc) > A.amdahlSobrecarga(f, mj, cc) + 1e-12) mj = g; ok(Math.abs(mj - op) <= 1 || op < 1, 'óptimo con sobrecarga ' + f + ' ' + cc);
      const pe = ri(1, 9) / 10, np = ri(1, 10); let oc = 0; for (let g = 0; g < 1 << np; g++) { let pr2 = 1, alg = false; for (let h = 0; h < np; h++) { if (g >> h & 1) { pr2 *= pe; } else { pr2 *= 1 - pe; alg = true; } } if (alg) oc += pr2; } cerca(A.multiprog(pe, np), oc, 'multiprogramación', 1e-9); const ut = 0.5 + ri(0, 49) / 100, mi = A.multiprogMin(pe, ut); ok(1 - Math.pow(pe, mi) >= ut - 1e-9 && (mi === 1 || 1 - Math.pow(pe, mi - 1) < ut), 'grado mínimo');
      const cn = ri(100, 900), ve = ri(1, 50) * 10, us = ri(1, 50); let g0 = 0; for (let j = 0; j < cn; j++) g0 += us; ig(A.esCaracter(cn, ve, us).interrupciones, g0 / 1000, 'interrupciones sumadas');
      const pot = ri(30, 42), bb = ri(9, 15), mb = A.mapaBits(Math.pow(2, pot), Math.pow(2, bb)), nb = 1n << BigInt(pot - bb); ig([String(mb.bloques), String(mb.bytes), String(A.tamFat(Math.pow(2, pot), Math.pow(2, bb), 4).bytes)], [String(nb), String(nb / 8n), String(nb * 4n)], 'mapa y FAT');
    }
  }
  // RAID: se colocan los bloques y se prueban todas las combinaciones de discos rotos
  [[0, 4], [0, 6], [10, 4], [10, 6], [1, 4], [5, 4], [5, 5], [5, 6], [6, 4], [6, 6]].forEach(([v, d]) => {
    const R = A.raid(v, d, 1), T0 = v === 6 ? d : d * 4, tiras = {}; let datos = 0;
    if (v !== 6) for (let k = 0; ; k++) { const w = A.raidDonde(v, d, k); if (w.tira >= T0) break; datos++; (tiras[w.tira] = tiras[w.tira] || []).push(w); }
    if (v !== 6) cerca(datos / T0, R.util, 'RAID ' + v + ': discos útiles contados', 1e-9); if (v === 5) Object.values(tiras).forEach(t => ig(t.map(w => w.disco).concat(t[0].paridad).sort(), Array.from({ length: d }, (_, z) => z), 'RAID 5: cada tira usa todos los discos'));
    const vive = rotos => v === 6 ? rotos.length <= 2 : Object.values(tiras).every(t => v === 5 ? rotos.length <= 1 : t.every(w => !rotos.includes(w.disco) || (w.copia !== undefined && !rotos.includes(w.copia)))); let seg = d, sue = 0; for (let g = 1; g < 1 << d; g++) { const ro = Array.from({ length: d }, (_, z) => z).filter(z => g >> z & 1); if (vive(ro)) sue = Math.max(sue, ro.length); else seg = Math.min(seg, ro.length - 1); } ig([seg, sue], [R.fallos, R.fallosSuerte], 'RAID ' + v + ' con ' + d + ': fallos que aguanta');
  });
  // rutas sobre un árbol de directorios con números de nodo i, contando cada lectura distinta
  const arb = { 1: ['d', { usr: 6, '..': 1 }], 6: ['d', { ast: 26, jim: 45, '..': 1 }], 26: ['d', { mbox: 60, '..': 6 }], 60: ['f'], 45: ['f'] }, lee = (ini, cs) => { let i = ini, l = 0; for (const c of cs) { l++; i = arb[i][1][c]; l++; } return l; }; [[1, ['usr', 'ast', 'mbox']], [26, ['mbox']], [26, ['..', 'jim']], [1, ['usr', 'jim']]].forEach(([i, c]) => ig(A.ruta(c).lecturas, lee(i, c), 'ruta ' + c.join('/')));
})();

/* ═══ siguiente familia ═══ */

/* ═══ examen real: inicio ═══ */
/* Nodo i con varias direcciones de cada nivel: se construye el árbol entero, bloque a bloque, con el camino de bloques de punteros de cada uno */
function arbolN(c) {
  const q = c.bloque / c.punt, B = [];
  for (let k = 0; k < c.d; k++) B.push({ nivel: 0, cual: k, ind: [], camino: [] });
  c.n.forEach((cuantas, i) => {
    const nv = i + 1;
    for (let j = 0; j < cuantas; j++) {
      const rec = pref => { if (pref.length === nv) { B.push({ nivel: nv, cual: j, ind: pref, camino: pref.map((_, z) => nv + '/' + j + '/' + pref.slice(0, z).join('.')) }); return; } for (let e = 0; e < q; e++) rec(pref.concat(e)); };
      rec([]);
    }
  });
  return B;
}
(function () {
  grupo = 'examen real · nodo i con varias indirectas';
  const C5 = { bloque: 2048, punt: 8, d: 5, n: [3, 2, 1] }, b5 = Math.ceil(1548 * 1024 / 2048);
  ig([A.inodoN(C5, 0).porBloque, b5, A.indicesN(C5, b5).total, A.indicesN(C5, b5).usadas.map(u => u.bloques)], [256, 774, 5, [1, 1, 1, 2]], 'relación de ficheros, problema 3: 5 bloques de enlaces (los PDF dan 3 y 4)');
  ig(A.inodoN(C5, 0).maxBloques, 5 + 3 * 256 + 2 * 65536 + 16777216, 'problema 3: máximo'); ig(A.indicesN(C5, 773).total, 3, 'problema 3: con un bloque menos bastan las simples');
  const c10 = { bloque: 1024, punt: 4, d: 10, n: [1, 1, 1] }, viejo = { bloque: 1024, punt: 4, directos: 10 }, rnd = U.rng(2024), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 300; i++) { const by = ri(0, 16843017) * 1024 + ri(0, 1023), a = A.inodoN(c10, by), b = A.inodo(viejo, by), k = ri(1, 200000); ig([a.n, a.nivel, a.indices.length ? a.indices : [b.indices[0]], a.lecturas, A.indicesN(c10, k).total], [b.n, b.nivel, b.nivel ? b.indices : [b.indices[0]], b.lecturas, A.bloquesIndices(viejo, k)], 'una de cada nivel = el nodo i de siempre, byte ' + by); }
  grupo = 'dos implementaciones · nodo i con varias indirectas';
  for (let i = 0; i < 500; i++) {
    const q = ri(2, 4), c = { bloque: q * 8, punt: 8, d: ri(0, 5), n: [ri(0, 3), ri(0, 3), ri(0, 1)] }, T = arbolN(c), usados = new Set();
    ig(A.inodoN(c, 0).maxBloques, T.length, 'máximo ' + JSON.stringify(c));
    T.forEach((b, k) => { const r = A.inodoN(c, k * c.bloque + ri(0, c.bloque - 1)); ig([r.n, r.nivel, r.cual, r.indices, r.lecturas], [k, b.nivel, b.cual, b.ind, b.camino.length + 1], 'bloque ' + k + ' de ' + JSON.stringify(c)); b.camino.forEach(x => usados.add(x)); ig(A.indicesN(c, k + 1).total, usados.size, 'punteros con ' + (k + 1) + ' bloques, ' + JSON.stringify(c)); });
    ig(A.inodoN(c, T.length * c.bloque).nivel, null, 'fuera del máximo');
  }
})();

/* Turno rotatorio con dos unidades: por sucesos, saltando de un instante de suceso al siguiente, con la cola como lista de índices */
function cpuN2(pr, q) {
  const S = pr.map(([n, ll, r]) => ({ ll, raf: [].concat(r), j: 0, rem: [].concat(r)[0], vuelve: -1, ult: -1, esp: 0, fin: -1 }));
  const en = [-1, -1], ini = [0, 0], uso = [0, 0], tira = [[], []]; let cola = [], t = 0;
  while (true) {
    const entra = [];
    S.forEach((s, i) => { if (s.ll === t) entra.push([0, i]); if (s.vuelve === t) { s.vuelve = -1; entra.push([1, i]); } });
    for (const u of [0, 1]) {
      const i = en[u]; if (i < 0) continue; const s = S[i];
      if (!s.rem) { en[u] = -1; if (s.j + 1 >= s.raf.length) s.fin = t; else { s.vuelve = t + s.raf[s.j + 1]; s.j += 2; s.rem = s.raf[s.j]; } }
      else if (t - ini[u] === q) { en[u] = -1; entra.push([2, i]); }
    }
    entra.sort((a, b) => a[0] - b[0] || a[1] - b[1]); cola = cola.concat(entra.map(x => x[1]));
    if (S.every(s => s.fin >= 0)) { [0, 1].forEach(u => { const ul = tira[u][tira[u].length - 1]; if (ul && ul[0] === -1) ul[2] = t; else if (!ul || ul[2] < t) tira[u].push([-1, ul ? ul[2] : 0, t]); }); break; }
    let libre = [0, 1].filter(u => en[u] < 0); const k = Math.min(libre.length, cola.length), elegidos = cola.slice(0, k); cola = cola.slice(k);
    const sin = elegidos.filter(i => { if (libre.includes(S[i].ult)) { en[S[i].ult] = i; ini[S[i].ult] = t; libre = libre.filter(u => u !== S[i].ult); return false; } return true; });
    sin.forEach(i => { const u = Math.min(...libre); libre = libre.filter(v => v !== u); en[u] = i; ini[u] = t; S[i].ult = u; });
    // siguiente suceso: llegada, vuelta de E/S, fin de ráfaga o fin de cuanto
    const prox = [];
    S.forEach(s => { if (s.ll > t) prox.push(s.ll); if (s.vuelve > t) prox.push(s.vuelve); });
    [0, 1].forEach(u => { if (en[u] >= 0) prox.push(t + Math.min(S[en[u]].rem, q - (t - ini[u]))); });
    const t2 = Math.min(...prox), d = t2 - t;
    cola.forEach(i => { S[i].esp += d; });
    [0, 1].forEach(u => { const i = en[u], ul = tira[u][tira[u].length - 1]; if (i >= 0) { S[i].rem -= d; uso[u] += d; } if (ul && ul[0] === i && ul[2] === t) ul[2] = t2; else tira[u].push([i, t, t2]); });
    t = t2;
  }
  return { fin: S.map(s => s.fin), esp: S.map(s => s.esp), uso, T: t, tira: tira.map(g => g.map(([i, a, b]) => (i < 0 ? 'ociosa' : pr[i][0]) + ' ' + a + '–' + b).join(' · ')) };
}
(function () {
  grupo = 'examen real · dos unidades de proceso';
  const A7 = [['P0', 0, [4, 4, 3]], ['P1', 2, [4, 4, 4]], ['P2', 2, [4, 3, 3]]], r = A.cpuN(A7, 3);
  ig(r.gantt.map(g => g.map(x => (x.p || '-') + x.de + '-' + x.a).join(' ')), ['P00-3 P23-7 -7-10 P210-13 -13-17', '-0-2 P12-5 P05-6 P16-7 -7-10 P010-13 P113-17'], 'relación de procesos, problema 5: diagrama');
  ig([r.porProceso.map(z => z.fin), r.porProceso.map(z => z.retorno), r.porProceso.map(z => z.espera), r.ocupada, r.fin], [[13, 17, 13], [13, 15, 11], [2, 3, 1], [10, 12], 17], 'problema 5: fines, F, E (la solución da 39/3 como espera: es F) y uso 10/17 y 12/17');
  grupo = 'dos implementaciones · dos unidades de proceso';
  const rnd = U.rng(52), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 3000; i++) {
    const q = ri(1, 4), pr = Array.from({ length: ri(1, 5) }, (_, j) => ['P' + j, ri(0, 8), i % 3 ? Array.from({ length: 2 * ri(0, 2) + 1 }, () => ri(1, 6)) : ri(1, 9)]);
    const a = A.cpuN(pr, q), b = cpuN2(pr, q);
    ig([a.porProceso.map(z => z.fin), a.porProceso.map(z => z.espera), a.ocupada, a.fin, a.gantt.map(g => g.map(x => (x.p || 'ociosa') + ' ' + x.de + '–' + x.a).join(' · '))], [b.fin, b.esp, b.uso, b.T, b.tira], 'q=' + q + ' ' + JSON.stringify(pr));
    if (errores > 8) break;
  }
})();

/* Rutinas tras la E/S: otra forma de verlo. Se guarda el instante en que cada cosa queda libre y se avanza de suceso en suceso;
 * las rutinas pendientes se apilan como «unidades de sistema que faltan» y el proceso interrumpido no cuenta cuanto mientras tanto */
function rutina2(pr, q, ru, tras) {
  const S = pr.map(([n, ll, r]) => ({ n, ll, r: [].concat(r), j: 0, rem: [].concat(r)[0], fin: -1 }));
  let t = 0, cpu = -1, gast = 0, sis = 0, sisDe = [], disp = null, dq = [], rq = [], ult = -1, cam = 0, ocu = 0;
  const vuelta = [];
  for (let paso = 0; paso < 100000; paso++) {
    const ent = [];
    S.forEach((s, i) => { if (s.ll === t) ent.push(i); });
    if (disp && disp.f === t) { const i = disp.i; S[i].j++; S[i].rem = S[i].r[S[i].j]; sisDe.push(i); disp = null; if (!tras) ent.push(i); }
    if (tras) for (const v of vuelta.filter(v => v.f === t)) ent.push(v.i);
    if (cpu >= 0 && !(sis > 0)) {
      const s = S[cpu];
      if (s.rem === 0) { s.j++; if (s.j >= s.r.length) s.fin = t; else dq.push(cpu); cpu = -1; }
      else if (gast === q) { ent.push(cpu); cpu = -1; }
    }
    rq = rq.concat(ent);
    if (!disp && dq.length) { const i = dq.shift(); disp = { i, f: t + S[i].r[S[i].j] }; }
    if (S.every(s => s.fin >= 0)) return { fin: S.map(s => s.fin), cam, ocu, T: t };
    if (sis === 0 && sisDe.length) { const i = sisDe.shift(); sis = ru; if (tras) vuelta.push({ i, f: t + ru }); }
    if (sis === 0 && cpu < 0 && rq.length) { cpu = rq.shift(); gast = 0; if (ult >= 0 && ult !== cpu) cam++; ult = cpu; }
    // hasta el próximo suceso
    const c = [];
    S.forEach(s => { if (s.ll > t) c.push(s.ll); });
    if (disp) c.push(disp.f);
    if (sis > 0) c.push(t + sis); else if (cpu >= 0) c.push(t + Math.min(S[cpu].rem, q - gast));
    vuelta.forEach(v => { if (v.f > t) c.push(v.f); });
    const t2 = Math.min(...c), d = t2 - t;
    if (sis > 0) sis -= d; else if (cpu >= 0) { S[cpu].rem -= d; gast += d; ocu += d; }
    t = t2;
  }
}
(function () {
  grupo = 'examen real · rutina del sistema tras la E/S';
  const A8 = [['P1', 0, [4, 2, 4, 2, 4]], ['P2', 0, [2, 3, 3]], ['P3', 0, [7]], ['P4', 0, [3, 1, 3, 2, 3]], ['P5', 0, [2, 2, 2]]];
  let r = A.cpuRutina(A8, 3, 2);
  ig(r.gantt.map(x => (x.tipo === 'rutina' ? 'Int' : x.p || '-') + x.de + '-' + x.a).join(' '), 'P10-3 P23-5 P35-8 Int8-10 P410-13 P513-14 Int14-16 P516-17 P117-18 P218-19 Int19-23 P223-25 P325-28 P428-31 P531-33 Int33-35 P135-38 P338-39 P439-42 P142-43 -43-45 Int45-47 P147-51', 'relación de procesos, problema 6: diagrama');
  ig([r.porProceso.map(z => z.fin), r.medias.retorno, r.porProceso.map(z => z.espera), r.ocupada, r.fin, r.cambios, r.rutinas], [[51, 25, 39, 42, 33], 38, [35, 17, 32, 30, 27], 37, 51, 13, 6], 'problema 6: fines (la solución da 53, 26, 41, 44, 34 por las erratas), E 28,2, uso 37/51, 13 cambios');
  cerca(r.utilRut, 49 / 51, 'problema 6: con rutinas 96,08 % (la solución divide entre 53)');
  r = A.cpuRutina(A8, 3, 2, { tras: true }); ig([r.porProceso.map(z => z.fin), r.medias.retorno], [[51, 28, 39, 42, 33], 38.6], 'problema 6, variante: el desbloqueado entra al acabar su rutina');
  grupo = 'dos implementaciones · rutina del sistema tras la E/S';
  const rnd = U.rng(66), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 3000; i++) {
    const q = ri(1, 4), ru = ri(1, 3), tras = i % 4 === 3, pr = Array.from({ length: ri(1, 5) }, (_, j) => ['P' + (j + 1), ri(0, 6), Array.from({ length: 2 * ri(0, 2) + 1 }, () => ri(1, 5))]);
    const a = A.cpuRutina(pr, q, ru, { tras }), b = rutina2(pr, q, ru, tras);
    ig([a.porProceso.map(z => z.fin), a.cambios, a.ocupada, a.fin], [b.fin, b.cam, b.ocu, b.T], 'q=' + q + ' ru=' + ru + (tras ? ' tras' : '') + ' ' + JSON.stringify(pr));
    if (errores > 8) break;
  }
})();

/* FIFO local y LRU global: cola FIFO por proceso local y una lista de marcos ordenada del menos al más reciente para LRU */
function mixta2(acc, pag, m, tope) {
  const marco = {}, libres = Array.from({ length: m }, (_, i) => i), fifo = {}, rec = []; let fallos = 0; const fis = [];
  const quita = k => { const c = Object.keys(marco).find(c => marco[c] === k); delete marco[c]; const [pr] = c.split(':'); if (fifo[pr]) fifo[pr] = fifo[pr].filter(x => x !== c); rec.splice(rec.indexOf(k), 1); };
  for (const [pr, dir] of acc) {
    const c = pr + ':' + Math.floor(dir / pag);
    if (!(c in marco)) {
      fallos++; let k;
      const mios = fifo[pr] || [];
      if (pr in tope && mios.length && (mios.length >= tope[pr] || !libres.length)) { k = marco[mios[0]]; quita(k); }
      else if (libres.length) { libres.sort((a, b) => a - b); k = libres.shift(); }
      else { k = rec[0]; quita(k); }
      marco[c] = k; if (pr in tope) (fifo[pr] = fifo[pr] || []).push(c);
    }
    const k = marco[c]; if (rec.includes(k)) rec.splice(rec.indexOf(k), 1); rec.push(k);
    fis.push(k * pag + dir % pag);
  }
  return { fallos, fis };
}
(function () {
  grupo = 'examen real · FIFO local y LRU global';
  const B11 = [['SYS', 550], ['A', 2309], ['SYS', 1500], ['B', 3001], ['SYS', 1504], ['B', 1990], ['B', 3002], ['A', 2500], ['SYS', 2800], ['A', 3300], ['SYS', 64], ['B', 990]];
  const r = A.memMixta(B11, 1024, 4, { A: 2, B: 2 });
  ig([r.fallos, r.pasos.map(z => z.fisica), r.pasos.map(z => z.sale || '')], [10, [550, 1285, 2524, 4025, 2528, 4038, 4026, 1476, 752, 1252, 2112, 4062], ['', '', '', '', '', 'B:2', 'B:1', '', 'SYS:0', 'A:2', 'SYS:1', 'B:2']], 'relación de memoria, ejercicio 5: 10 fallos y las físicas (la solución no da las físicas y pone SYS:0 donde está SYS:2)');
  ig(r.marcos, ['SYS:2', 'A:3', 'SYS:0', 'B:0'], 'ejercicio 5: contenido final');
  grupo = 'dos implementaciones · FIFO local y LRU global';
  const rnd = U.rng(511), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 4000; i++) {
    const pag = U.pick(rnd, [100, 1024]), m = ri(2, 5), tope = i % 3 ? { A: ri(1, 3), B: ri(1, 3) } : { A: ri(1, 2) };
    const acc = Array.from({ length: ri(1, 14) }, () => [U.pick(rnd, ['A', 'B', 'SYS', 'SYS']), ri(0, 4 * pag - 1)]);
    const a = A.memMixta(acc, pag, m, tope), b = mixta2(acc, pag, m, tope);
    ig([a.fallos, a.pasos.map(z => z.fisica), a.pasos.filter(z => z.fallo).length], [b.fallos, b.fis, b.fallos], JSON.stringify([pag, m, tope, acc]));
    if (errores > 8) break;
  }
})();

/* Qué política fue: con la segunda implementación del planificador se comprueba que cada diagrama mostrado sale de una sola candidata, la de la solución */
(function () {
  grupo = 'examen real · qué política produjo cada diagrama';
  const d = (n, c) => ['d' + n, c], P = [['P1', 0, [4, d(1, 2), 4], 2], ['P2', 2, [1, d(2, 3), 6], 1], ['P3', 3, [2], 0], ['P4', 4, [2, d(4, 2), 2], 3]];
  const fin = (al, q, pr) => { const r = A.cpu(pr || P, al, q); return [r.porProceso.map(z => z.fin), r.medias.retorno, r.medias.espera]; };
  ig([fin('SJF'), fin('SRTF'), fin('RR', 2), fin('FCFS'), fin('PRIP')], [[[13, 21, 7, 15], 11.75, 4.75], [[13, 21, 7, 15], 11.75, 4.75], [[19, 21, 7, 15], 13.25, 6.25], [[13, 19, 7, 21], 12.75, 5.75], [[19, 12, 5, 21], 12, 5]], 'relación de procesos, problema 4: los cinco diagramas (la solución llama espera a F y pone 48/7 por 48/4)');
  ig(A.cpu(P, 'RR', 4).gantt.filter(x => x.p === 'P2').map(x => [x.de, x.a]), [[4, 5], [13, 17], [19, 21]], 'problema 4: RR q = 4 se descarta, parte a P2 en 13-17 y 19-21');
  ok(A.cpu(P.map(z => [z[0], z[1], z[2], 3 - z[3]]), 'PRIP').gantt.some(x => x.p === 'P4' && x.de === 4), 'problema 4: con 3 la prioridad más alta, P4 expulsa en 4');
  ok(linea(A.cpu(P, 'SJF')).join('') !== linea(A.cpu(P, 'SRTF')).join('') && linea(A.cpu(P, 'SJF')).slice(0, 2).join('') === linea(A.cpu(P, 'SRTF')).slice(0, 2).join(''), 'problema 4: SJF y SRT se separan en el instante 2');
  grupo = 'dos implementaciones · qué política produjo cada diagrama';
  const C = { FCFS: ['FCFS'], SJF: ['SJF'], SRTF: ['SRTF'], RR2: ['RR', 2], RR4: ['RR', 4], PRI: ['PRI'], PRIP: ['PRIP'] };
  for (const dif of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const x = G.gantt.caso(dif, U.rng(9000 + i)), L2 = x.L.map(k => cpu2(x.pr, C[k][0], C[k][1]).linea.join(''));
    x.muestra.forEach(k => { const mio = linea(x.R[k]).join(''); ig(L2.map((l, j) => l === mio ? j : -1).filter(j => j >= 0), [k], 'dif ' + dif + ' semilla ' + (9000 + i) + ': ' + x.L[k] + ' debe ser la única'); });
    if (errores > 8) break;
  }
})();

/* Tamaño de puntero: se prueban los tres tamaños de menor a mayor con aritmética de exponentes; el mayor fichero, añadiendo bloques de uno en uno */
function puntero2(bloque, discoBits, d) {
  const eb = Math.log2(bloque), nb = discoBits - eb;
  for (const pb of [16, 32, 64]) if (pb >= nb) { const e = eb - Math.log2(pb / 8), alc = b => d + 2 ** e + 2 ** (2 * e) + 2 ** (3 * e) >= 2 ** b; return { bits: nb, punt: pb, q: 2 ** e, llega: alc(nb), llega64: d + 2 ** (eb - 3) + 2 ** (2 * (eb - 3)) + 2 ** (3 * (eb - 3)) >= 2 ** nb }; }
  return { bits: nb, punt: undefined };
}
function datosMax2(q, d, total) {
  let D = 0, P = 0; // P: bloques de punteros con D bloques de datos (simple, doble y triple)
  const punt = D => { if (D <= d) return 0; let r = D - d, n = 1; if (r <= q) return n; r -= q; n += 1 + Math.ceil(Math.min(r, q * q) / q); if (r <= q * q) return n; r -= q * q; return n + 1 + Math.ceil(r / (q * q)) + Math.ceil(r / q); };
  while (D + 1 <= d + q + q * q + q * q * q && D + 1 + punt(D + 1) <= total) D++;
  P = punt(D); return { datos: D, punteros: P };
}
(function () {
  grupo = 'examen real · tamaño de los punteros';
  let r = A.puntero(8192, 44, 10); ig([r.bits, r.punt, r.q, r.llega, r.llega64], [31, 32, 2048, true, false], 'relación de ficheros, problema 5 a): 2^31 bloques, punteros de 32 bits; con 64 no llega');
  ig(A.datosMax({ bloque: 8192, punt: 8, d: 10, n: [1, 1, 1] }, 8000), { datos: 7991, punteros: 9 }, 'problema 5 c): 7991 de datos y 9 de punteros (la solución da 8000 y 9)');
  grupo = 'dos implementaciones · tamaño de los punteros';
  const rnd = U.rng(77), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 2000; i++) {
    const bl = 1024 * 2 ** ri(0, 3), db = ri(20, 72), d = ri(0, 12), a = A.puntero(bl, db, d), b = puntero2(bl, db, d);
    ig([a.bits, a.punt, a.punt && a.q, a.punt && a.llega, a.llega64], [b.bits, b.punt, b.punt && b.q, b.punt && b.llega, b.punt ? b.llega64 : a.llega64], JSON.stringify([bl, db, d]));
    const q = ri(2, 5), tot = ri(0, q * q * q + q * q + 30), c = { bloque: q * 8, punt: 8, d, n: [1, 1, 1] };
    ig(A.datosMax(c, tot), datosMax2(q, d, tot), 'datosMax ' + JSON.stringify([q, d, tot]));
    if (errores > 8) break;
  }
})();

/* Ruta con directorios de varios bloques: se simula un disco con una caché de bloques leídos; los nodos i van cada uno en su bloque o todos en el mismo */
function rutaDisco(comp, juntos, raizEnMemoria) {
  const leidos = new Set(); let lect = 0;
  const lee = id => { if (!leidos.has(id)) { leidos.add(id); lect++; } };
  const nodo = n => juntos ? 'tabla de nodos i' : 'nodo i ' + n;
  if (!raizEnMemoria) lee(nodo('/')); else leidos.add(nodo('/'));
  let dir = '/';
  for (const [n, k] of comp) { for (let b = 1; b <= 100; b++) { lee(dir + ' bloque ' + b); if (b === k) break; } lee(nodo(dir + n)); dir += n + '/'; }
  return lect;
}
(function () {
  grupo = 'examen real · ruta con directorios largos';
  const C4 = [['home', 5], ['usr2', 1], ['so', 1], ['p1', 1], ['p1.c', 2]], r = A.rutaBloques(C4);
  ig([r.dir, r.nodos, r.total, r.sinRaiz, r.minimo], [10, 5, 15, 16, 11], 'relación de ficheros, problema 2 b): 10 bloques de directorio, 11 como mínimo, 15 con la convención de la web (16 sin la raíz en memoria)');
  ig(A.inodoN({ bloque: 4096, punt: 8, d: 12, n: [1, 1, 1] }, 0).maxBytes, 513 * 2 ** 30 + 2 * 2 ** 20 + 48 * 1024, 'problema 2 a): 513 GB + 2 MB + 48 KB');
  grupo = 'dos implementaciones · ruta con directorios largos';
  const rnd = U.rng(13), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 3000; i++) {
    const comp = Array.from({ length: ri(1, 7) }, (_, j) => ['c' + j, ri(1, 8)]), a = A.rutaBloques(comp);
    ig([a.total, a.sinRaiz, a.minimo], [rutaDisco(comp, false, true), rutaDisco(comp, false, false), rutaDisco(comp, true, false)], JSON.stringify(comp));
    if (errores > 8) break;
  }
})();

/* fsck: los contadores con un Map por bloque y la reparación hecha de verdad, moviendo bloques entre la lista y los ficheros */
function fsck2(fich, libres, n) {
  const enUso = new Map(), enLib = new Map();
  for (const bs of Object.values(fich)) for (const b of bs) enUso.set(b, (enUso.get(b) || 0) + 1);
  for (const b of libres) enLib.set(b, (enLib.get(b) || 0) + 1);
  const per = [], rep = [], dos = [];
  for (let b = 0; b < n; b++) { const u = enUso.get(b) || 0, l = enLib.get(b) || 0; if (u + l === 0) per.push(b); else if (u === 0 && l > 1) rep.push(b); else if (u > 1) dos.push(b); }
  let lista = [...new Set(libres)].concat(per), copias = 0;
  const F = Object.fromEntries(Object.entries(fich).map(([k, v]) => [k, v.slice()])), visto = new Set();
  for (const k of Object.keys(F)) F[k] = F[k].map(b => { if (!visto.has(b)) { visto.add(b); return b; } copias++; return lista.shift(); });
  return { per, rep, dos, copias, libresTras: lista.length };
}
(function () {
  grupo = 'examen real · coherencia de bloques';
  const u = [1, 0, 1, 2, 0, 1], l = [0, 0, 0, 0, 1, 0];
  const F = { A: [0, 3], B: [2, 3, 5] }, r = A.fsckRep(F, [4], 6);
  ig([r.uso, r.lib, r.perdidos, r.repLibres, r.dosFicheros, r.copias, r.libresTras], [u, l, [1], [], [3], 1, 1], 'sesión 13b, ejercicio 2: el 1 perdido y el 3 en dos ficheros (la relación dice «uno o más ficheros»: son dos o más)');
  grupo = 'dos implementaciones · coherencia de bloques';
  const rnd = U.rng(88), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 3000; i++) {
    const n = ri(3, 14), F = { A: [], B: [], C: [] }, L = [];
    for (let b = 0; b < n; b++) { const z = ri(0, 9); if (z < 4) F['ABC'[ri(0, 2)]].push(b); else if (z < 7) L.push(b); else if (z === 7) L.push(b, b); else if (z === 8) { F.A.push(b); F.C.push(b); if (ri(0, 1)) F.B.push(b); } }
    const a = A.fsckRep(F, U.shuffle(rnd, L), n), b = fsck2(F, L, n);
    if (b.libresTras + 0 !== b.libresTras || a.libresTras < 0) continue; // sin libres suficientes para las copias no se compara
    ig([a.perdidos, a.repLibres, a.dosFicheros, a.copias, a.libresTras], [b.per, b.rep, b.dos, b.copias, b.libresTras], JSON.stringify([n, F, L]));
    if (errores > 8) break;
  }
})();

/* Examen, problema 1: con exponentes enteros y bucles, sin divisiones: se cuentan las páginas que hace falta ir llenando */
function memMax2(c) {
  let ep = 0; while (2 ** ep < c.pag) ep++;
  const eV = c.swap < c.log ? c.swap : c.log;
  const llena = b => { let n = 0, r = b; while (r > 0) { r -= c.pag; n++; } return n; };
  const sep = c.reg.reduce((a, b) => a + llena(b), 0), jun = llena(c.reg.reduce((a, b) => a + b, 0));
  return { fisica: 2 ** c.bus, virtual: 2 ** eV, paginas: 2 ** (eV - ep), entradas: c.juntas ? jun : sep, sep, jun };
}
(function () {
  grupo = 'examen real · memoria física, virtual y entradas';
  const e17 = { bus: 24, log: 27, pag: 512, swap: 35, reg: [3712, 2816, 2816], juntas: false }, r = A.memMax(e17);
  ig([r.fisica / 2 ** 20, r.virtual / 2 ** 20, r.limita, r.paginas, r.porReg, r.entradas, r.juntas], [16, 128, false, 262144, [8, 6, 6], 20, 19], 'examen de enero de 2024, problema 1 (e6-17): 16 MiB, 128 MiB, 2^18 páginas, 8 + 6 + 6 = 20; seguidas, 19 (la solución que circula da 19 sin decir la hipótesis)');
  const lim = A.memMax({ bus: 24, log: 27, pag: 512, swap: 26, reg: [3712, 2816, 2816] }); ig([lim.virtual / 2 ** 20, lim.limita, lim.paginas], [64, true, 131072], 'con un intercambio de 64 MiB manda el intercambio');
  grupo = 'dos implementaciones · memoria física, virtual y entradas';
  const rnd = U.rng(124), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 1000; i++) {
    const ep = ri(9, 13), c = { bus: ri(16, 36), log: ri(20, 44), pag: 2 ** ep, swap: ri(20, 46), reg: [ri(1, 20000), ri(1, 20000), ri(1, 20000)], juntas: i % 2 === 1 };
    const a = A.memMax(c), b = memMax2(c);
    ig([a.fisica, a.virtual, a.paginas, a.entradas, a.separadas, a.juntas], [b.fisica, b.virtual, b.paginas, b.entradas, b.sep, b.jun], JSON.stringify(c));
    if (errores > 8) break;
  }
})();

/* Examen, problema 2: el tiempo efectivo como esperanza sobre un árbol de casos (fallo de página, acierto o fallo de la TLB), con el disco en segundos */
function taeArbol(c) {
  const casos = [[c.p, (c.busq + c.lat) / 1000 + c.pag / (c.tasa * 2 ** 20)], [(1 - c.p) * c.h2, (c.tlb + c.mem) * 1e-9], [(1 - c.p) * (1 - c.h2), (c.tlb + c.mem * (c.niv + 1)) * 1e-9]];
  const tl = h => [[h, c.tlb + c.mem], [1 - h, c.tlb + c.mem + c.niv * c.mem]].reduce((s, [pr, t]) => s + pr * t, 0);
  return { pagSin: c.mem * (1 + c.niv), tlb1: tl(c.h1), serv: casos[0][1] * 1000, efectivo: casos.reduce((s, [pr, t]) => s + pr * t, 0) * 1e9 };
}
(function () {
  grupo = 'examen real · tiempo efectivo de la TLB al disco';
  const e09 = { mem: 50, tlb: 5, niv: 1, h1: 0.8, h2: 0.95, p: 1e-6, busq: 3, lat: 1, tasa: 4, pag: 4096 }, r = A.taeExamen(e09);
  ok(r.sin === 50 && r.pagSin === 100 && Math.abs(r.tlb1 - 65) < 1e-9 && Math.abs(r.serv - 4.9765625) < 1e-9 && Math.abs(r.efectivo - 62.48) < 0.005, 'examen de enero de 2024, problema 2 (e7-09): 50, 100, 65 ns, 4,977 ms y 62,48 ns (la solución que circula olvida la transferencia y da 61,50)');
  cerca((1 - 1e-6) * 57.5 + 1e-6 * 4e6, 61.4999, 'problema 2: sin transferencia sale 61,50, la errata');
  const p4 = n => A.taeExamen({ mem: 100, tlb: 20, niv: n, h1: 0.98, h2: 1, p: 0, busq: 0, lat: 0, tasa: 1, pag: 1 }).tlb1;
  ok(Math.abs(p4(1) - 122) < 1e-9 && Math.abs(p4(2) - 124) < 1e-9 && Math.abs(p4(4) - 128) < 1e-9, 'web, tema 7, problema 4: 122, 124 y 128 ns con 1, 2 y 4 niveles');
  ok(Math.abs(A.taeExamen({ mem: 200, tlb: 0, niv: 1, h1: 1, h2: 1, p: 0.001, busq: 8, lat: 0, tasa: 1e12, pag: 0 }).efectivo - 8199.8) < 1e-6, 'web, sesión 9b: 8199,8 ns con los datos de Silberschatz');
  grupo = 'dos implementaciones · tiempo efectivo de la TLB al disco';
  const rnd = U.rng(209), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 1000; i++) {
    const c = { mem: ri(10, 200), tlb: ri(0, 30), niv: ri(1, 4), h1: ri(0, 100) / 100, h2: ri(0, 100) / 100, p: ri(0, 100) * 1e-7, busq: ri(0, 10), lat: ri(0, 6), tasa: 2 ** ri(0, 8), pag: 1024 * 2 ** ri(0, 4) };
    const a = A.taeExamen(c), b = taeArbol(c);
    ok(a.pagSin === b.pagSin && Math.abs(a.tlb1 - b.tlb1) < 1e-9 && Math.abs(a.serv - b.serv) < 1e-9 && Math.abs(a.efectivo - b.efectivo) < 1e-6 * Math.max(1, a.efectivo), JSON.stringify(c) + ' ' + JSON.stringify([a.efectivo, b.efectivo]));
    if (errores > 8) break;
  }
})();

/* Reloj: la memoria como una cola que gira, con la aguja siempre en la cabeza; la víctima se busca rotando la cola */
function reloj2(ref, m, mej, borra, ini) {
  let q = ini ? ini.marcos.slice(ini.aguja).concat(ini.marcos.slice(0, ini.aguja)).map(x => [x.p, x.R, x.M]) : [], pos = ini ? ini.aguja : 0, fallos = 0, esc = 0; const salen = [], exam = [];
  // q[0] es el marco de la aguja; pos, su número de marco. Mientras quedan vacíos, los marcos libres van detrás de los ocupados en el orden del círculo
  const gira = () => { q.push(q.shift()); pos = (pos + 1) % m; };
  ref.forEach(([p, t], i) => {
    if (borra && i && i % borra === 0) q.forEach(x => { x[1] = 0; });
    const w = t === 'E' ? 1 : 0, h = q.find(x => x[0] === p);
    if (h) { h[1] = 1; h[2] = h[2] || w; salen.push(null); exam.push(0); return; }
    fallos++;
    if (q.length < m) { q.push([p, 1, w]); pos = (pos + 1) % m; q = q.slice(-1).concat(q.slice(0, -1)); q.push(q.shift()); salen.push(null); exam.push(0); return; }
    let n = 0;
    if (!mej) { while (q[0][1]) { q[0][1] = 0; gira(); n++; } }
    else {
      const busca = (r, mm, apaga) => { for (let j = 0; j < m; j++) { n++; if (q[0][1] === r && q[0][2] === mm) return true; if (apaga) q[0][1] = 0; gira(); } return false; };
      if (!busca(0, 0, false) && !busca(0, 1, true) && !busca(0, 0, false)) busca(0, 1, true);
      n--;
    }
    n++; salen.push(q[0][0]); exam.push(n); if (q[0][2]) esc++;
    q[0] = [p, 1, w]; gira();
  });
  return { fallos, esc, salen, exam, aguja: pos };
}
(function () {
  grupo = 'examen real · reloj y reloj mejorado';
  const sil = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1].map(x => [x, 'L']), bel = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5].map(x => [x, 'L']);
  ig([3, 4, 5].map(m => A.relojM(sil, m).fallos).concat([3, 4].map(m => A.relojM(bel, m).fallos)), [14, 9, 9, 9, 10], 'web: reloj con Silberschatz 14/9/9 y con Belady 9/10 (un PDF de estudiantes da 11 con tres marcos)');
  const ocho = { marcos: [[12, 1], [7, 0], [31, 1], [5, 1], [20, 0], [9, 1], [44, 0], [3, 1]].map(([p, R]) => ({ p, R, M: 0 })), aguja: 2 };
  let r = A.relojM([7, 50, 9, 44, 60, 70].map(x => [x, 'L']), 8, { ini: ocho });
  ig(r.pasos.filter(z => z.fallo).map(z => [z.sale, z.examina]), [[20, 3], [31, 6], [5, 1]], 'animación de la aguja, parte 2 y A1: salen 20, 31 y 5 tras examinar 3, 6 y 1 marcos');
  const abcd = { marcos: [['A', 1, 1], ['B', 1, 0], ['C', 1, 1], ['D', 1, 0]].map(([p, R, M]) => ({ p, R, M })), aguja: 0 };
  r = A.relojM([['E', 'L']], 4, { mejorado: true, ini: abcd }); const z = r.pasos[0];
  ig([z.sale, z.paso, z.examina, z.marcos.map(c => c.p + c.R + c.M).join(' '), z.aguja], ['B', 3, 10, 'A01 E10 C01 D00', 2], 'animación de la aguja, parte 4: sale B en el paso ③ tras examinar 4 + 4 + 2, E entra con (1, 0) y la aguja queda en C');
  r = A.relojM([['E', 'L']], 4, { mejorado: true, ini: { marcos: [['A', 0, 1], ['B', 1, 1], ['C', 1, 0], ['D', 0, 1]].map(([p, R, M]) => ({ p, R, M })), aguja: 0 } });
  ig([r.pasos[0].sale, r.pasos[0].paso, r.pasos[0].examina], ['A', 2, 5], 'autoevaluación A5: sale A en el paso ②, tras cinco marcos');
  r = A.relojM([['E', 'L']], 3, { mejorado: true, ini: { marcos: [['A', 1, 1], ['B', 1, 1], ['C', 1, 1]].map(([p, R, M]) => ({ p, R, M })), aguja: 1 } });
  ig([r.pasos[0].sale, r.pasos[0].paso, r.escrituras], ['B', 4, 1], 'todas modificadas: el ③ no encuentra la clase 0 y hace falta repetir el ② (la web dice que el ③ ya la encuentra)');
  grupo = 'dos implementaciones · reloj y reloj mejorado';
  const rnd = U.rng(1007), ri = (a, b) => U.ri(rnd, a, b);
  for (let i = 0; i < 3000; i++) {
    const m = ri(1, 5), mej = i % 3 > 0, borra = i % 5 === 0 ? ri(2, 5) : 0, ref = Array.from({ length: ri(1, 18) }, () => [ri(1, m + 3), ri(0, 2) ? 'L' : 'E']);
    const a = A.relojM(ref, m, { mejorado: mej, borra }), b = reloj2(ref, m, mej, borra);
    ig([a.fallos, a.escrituras, a.pasos.map(z => z.sale), a.pasos.map(z => z.fallo && z.sale !== null ? z.examina : 0), a.pasos[a.pasos.length - 1].aguja], [b.fallos, mej ? b.esc : a.escrituras, b.salen, b.exam, b.aguja], JSON.stringify([m, mej, borra, ref]));
    if (!mej && !borra) ig(a.fallos, A.paginas(ref.map(z => z[0]), m, 'RELOJ').fallos, 'reloj sencillo = generador pag con RELOJ');
    if (errores > 8) break;
  }
})();
/* ═══ examen real: fin ═══ */
/* ═══ generadores ═══ */
(function () {
  for (const tipo in G) {
    grupo = 'generador ' + tipo; const g = G[tipo]; const distintos = new Set();
    ok(g.n && g.t >= 1 && g.t <= 10 && lecOk(g.l, g.t) && g.metodo.length >= 4 && g.metodo.length <= 7 && g.errores.length >= 2, 'ficha completa');
    for (let i = 0; i < N; i++) {
      const dif = i % 3 + 1, e = g.make(dif, U.rng(1000 + i)), e2 = g.make(dif, U.rng(1000 + i)), id = tipo + ' semilla ' + (1000 + i) + ' dif ' + dif;
      ok(JSON.stringify(e) === JSON.stringify(e2), id + ': no es reproducible'); valida(e, id, tipo); distintos.add(e.q + JSON.stringify(e.f));
      ok(e.dif === dif && e.type === tipo && e.t === g.t, id + ': cabecera');
    }
    ok(distintos.size > N * 0.3, 'poca variedad: ' + distintos.size + ' de ' + N);
  }
})();
// tablas: todas las filas con las mismas celdas que la cabecera, y al menos dos columnas
function tablasOk(h) { return (h.match(/<table>[\s\S]*?<\/table>/g) || []).every(t => { const n = t.split('<tr>').slice(1).map(f => (f.match(/<t[hd]/g) || []).length); return n.length > 1 && n.every(x => x === n[0]) && n[0] > 1; }); }
function valida(e, id) {
  ok(tablasOk(e.q + e.s.join('')), id + ': tabla con filas desiguales'); ok(!/<table>(?=[\s\S]*?Llegada<\/th><\/tr>)/.test(e.q), id + ': tabla de procesos sin ráfagas');
  const todo = JSON.stringify(e);
  ok(!/NaN|undefined|Infinity|\[object|null/.test(todo), id + ': NaN o undefined → ' + (todo.match(/.{60}(NaN|undefined|Infinity|\[object|null).{30}/) || [''])[0]);
  ok(e.h && e.q && e.f.length >= 1 && e.s.length >= 1, id + ': faltan partes');
  ok(!/\d\.\d/.test((e.q + e.s.join(' ') + e.f.map(f => f.l).join(' ')).replace(/<[^>]*>/g, ' ').replace(/4\.3BSD/g, '').replace(/\d+(\.\d+){2,}/g, '')), id + ': punto decimal en el texto');
  const html = e.q + e.s.join(''), pila = [];
  for (const m of html.matchAll(/<(\/?)([a-z]+)[^>]*>/g)) { if (m[2] === 'br') continue; if (m[1]) { if (pila.pop() !== m[2]) { ok(false, id + ': HTML mal cerrado en ' + m[0]); break; } } else pila.push(m[2]); }
  ok(!pila.length, id + ': HTML sin cerrar ' + pila); ok(!/<(?![\/a-z])/.test(html), id + ': < sin escapar');
  e.f.forEach(f => ok(f.l && (Array.isArray(f.a) ? f.a.length && f.a.every(x => typeof x === 'string' && x) : Number.isFinite(f.a) && f.tol >= 0), id + ': campo ' + JSON.stringify(f)));
  const sol = TEO.gradeEj(e, e.f.map(f => Array.isArray(f.a) ? f.a[0] : String(f.a))), sol2 = TEO.gradeEj(e, e.f.map(f => U.solCampo(f).replace(/<sup>/g, '^').replace(/<[^>]*>/g, '')));
  ok(sol.ok, id + ': la solución no aprueba'); ok(sol2.ok, id + ': la solución escrita no aprueba: ' + JSON.stringify(sol2.campos.map(c => [c.dado, c.ok])));
  ok(!TEO.gradeEj(e, e.f.map(() => '')).n, id + ': en blanco no puede puntuar'); ok(!TEO.gradeEj(e, e.f.map(f => Array.isArray(f.a) ? 'zz' : String(f.a + Math.max(1, 3 * f.tol + Math.abs(f.a) * 0.01)))).n, id + ': una respuesta mala puntúa');
  e.s.forEach(s => ok(s.length > 5, id + ': paso vacío'));
}

/* ═══ corrección ═══ */
(function () {
  grupo = 'corrección tolerante';
  const si = (a, d, u, tol) => ok(U.okCampo({ l: 'x', a, tol: tol || 0, u }, d), 'debe valer «' + d + '» para ' + a + ' ' + (u || '')), no = (a, d, u, tol) => ok(!U.okCampo({ l: 'x', a, tol: tol || 0, u }, d), 'no debe valer «' + d + '» para ' + a + ' ' + (u || ''));
  si(9.5, '9,5'); si(9.5, '9.5'); si(9.5, ' 9,50 ms ', 'ms'); si(9.5, '9,5ms', 'ms'); si(1234.5, '1.234,5'); si(1234.5, '1,234.5'); si(8000000, '8 000 000', 'ns'); si(8000000, '8.000.000'); si(8000000, '8 ms', 'ns'); si(8, '8000 µs', 'ms'); si(1234, '1.234'); si(1.234, '1.234'); si(88.9, '88,9 %', '%'); si(88.9, '88.9%', '%');
  si(4.46e-6, '4,46·10^-6', undefined, 1e-8); si(4.46e-6, '4,46e-6', undefined, 1e-8); si(4.46e-6, '4.46 x 10⁻⁶', undefined, 1e-8); si(0.001, '10^-3'); si(2 / 3, '2/3', undefined, 1e-6); si(-3, '−3'); si(12, '12 marcos', 'marcos'); si(4, '4 KiB', 'KiB'); si(4096, '4 KiB', 'bytes'); si(4096, '4 KB', 'bytes'); si(0, '0');
  no(9.5, '95'); no(9.5, ''); no(9.5, 'abc'); no(9.5, '9,6'); no(8, '8 s', 'ms'); no(8, '8 KiB', 'ms'); no(12, '1 2 3'); no(5, 'x5');
  si(['P1 P3 P2'], 'p1, p3 → P2'); si(['P1 P3 P2'], 'P1P3P2'); si(['ABA'], 'a-b-a') ; si(['A B A'], 'aba'); no(['P1 P3 P2'], 'P1 P2 P3'); si(['fallo de página'], 'Fallo de pagina'); si(['sí', 'si'], 'SÍ'); si(['53 65 67'], '53, 65, 67'); no(['53 65 67'], '536567'); si(['0110'], '0110'); no(['0110'], '110');
})();

/* ═══ ejercicios escritos ═══ */
(function () {
  if (!TEO.ej) { console.log('(ej-datos.js todavía no existe)'); return; }
  grupo = 'ej-datos.js'; const ids = new Set();
  TEO.ej.forEach(e => { ok(/^e\d+-\d\d$/.test(e.id) && !ids.has(e.id), 'id ' + e.id); ids.add(e.id); ok(e.id.startsWith('e' + e.t + '-') && lecOk(e.l, e.t) && [1, 2, 3].includes(e.dif) && ['of', 'nu'].includes(e.org) && G[e.type], e.id + ': cabecera'); valida(e, e.id); });
  const tipos = new Set(TEO.ej.map(e => e.type)); Object.keys(G).forEach(t => ok(tipos.has(t), 'tipo sin ejercicio: ' + t));
  console.log('ej-datos: ' + TEO.ej.length + ' ejercicios (' + TEO.ej.filter(e => e.org === 'of').length + ' oficiales), por dificultad ' + [1, 2, 3].map(d => TEO.ej.filter(e => e.dif === d).length).join('/'));
})();

console.log('\nComprobaciones por grupo'); Object.keys(cuenta).forEach(k => console.log('  ' + k.padEnd(62) + cuenta[k]));
console.log('\n' + Object.keys(G).length + ' generadores · ' + N + ' casos cada uno · ' + Object.values(cuenta).reduce((a, b) => a + b, 0) + ' comprobaciones · errores ' + errores);
process.exit(errores ? 1 : 0);
