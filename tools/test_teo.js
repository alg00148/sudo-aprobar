/* Comprueba los datos de teoría. Uso: node tools/test_teo.js app [--completo]
   Con --completo, que falte un tema o una etiqueta es un error; sin él, solo un aviso. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const D = path.resolve(process.argv[2] || 'app'), FULL = process.argv.includes('--completo'), A = path.join(D, 'teo'), N2 = t => String(t).padStart(2, '0');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
let errs = 0, av = 0; const bad = m => { errs++; console.log('ERR', m); }, falta = m => { if (FULL) bad(m); else { av++; console.log('aviso', m); } };
const run = f => { const p = path.join(A, f); if (!fs.existsSync(p)) return false; try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f }); } catch (e) { bad(f + ': ' + e.message); } return true; };
run('indice.js'); for (let t = 1; t <= 10; t++) { run('b' + N2(t) + '.js'); if (!run('t' + N2(t) + '-rep.js')) falta('tema ' + t + ' sin repaso'); if (!run('t' + N2(t) + '-lec.js')) falta('tema ' + t + ' sin lecciones'); if (!fs.existsSync(path.join(A, 't' + N2(t) + '-tags.json'))) falta('tema ' + t + ' sin etiquetar'); }
if (!run('ej.js')) falta('sin ej.js'); if (!run('ej-datos.js')) falta('sin ej-datos.js');
const T = ctx.TEO; ['rep', 'lec', 'bank', 'gen'].forEach(k => { T[k] = T[k] || {}; }); T.ej = T.ej || [];
const ids = new Set(), uno = (id, d) => { if (!id) bad(d + ' sin id'); else if (ids.has(id)) bad('id repetido ' + id); ids.add(id); };
const LID = new Set(); Object.values(T.lec).forEach(L => L.lessons.forEach(l => LID.add(l.id)));
const lecOk = (l, d, t) => { if (l && T.lec[t] && !LID.has(l)) bad(d + ' apunta a la lección ' + l + ', que no existe'); };
/* etiquetas HTML equilibradas y permitidas */
const VAC = new Set(['br', 'img', 'hr', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse', 'use']);
function html(s, d) {
  if (typeof s !== 'string') return bad(d + ': no es texto'); if (/<script|onclick|onerror|javascript:/i.test(s)) bad(d + ': código en el texto'); if (/undefined|NaN|\[object/.test(s.replace(/<code>[\s\S]*?<\/code>/g, ''))) bad(d + ': «undefined», «NaN» u objeto en el texto');
  const pila = []; for (const m of s.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*?(\/?)>/gi)) { const n = m[2].toLowerCase(); if (m[3] || VAC.has(n) && !m[1]) continue; if (!m[1]) pila.push(n); else if (VAC.has(n)) continue; else if (pila.pop() !== n) return bad(d + ': etiqueta </' + n + '> mal cerrada'); }
  if (pila.length) bad(d + ': sin cerrar <' + pila.join('>, <') + '>'); if (/<(?![a-z/!])/i.test(s)) bad(d + ': «<» sin escapar: ' + s.slice(Math.max(0, s.search(/<(?![a-z/!])/i) - 20)).slice(0, 50));
}
const pl = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); let larga = 0, nmc = 0, largaN = 0, nN = 0;
function mc(q, d, nueva) {
  html(q.q, d); if (!Array.isArray(q.o) || q.o.length !== 4 && !d.includes('#')) bad(d + ': no tiene 4 opciones'); q.o.forEach((o, i) => html(o, d + ' opción ' + i));
  if (!(q.a >= 0 && q.a < q.o.length)) bad(d + ': respuesta fuera de rango'); if (new Set(q.o.map(o => String(o).replace(/\s+/g, ' ').trim())).size !== q.o.length) bad(d + ': opciones repetidas');
  const L = q.o.map(o => pl(o).length), mx = L[q.a] === Math.max(...L) && L.filter(x => x === L[q.a]).length === 1; if (nueva) { nN++; if (mx) largaN++; } else { nmc++; if (mx) larga++; }
}
const tot = { of: 0, nu: 0, cortas: 0, lec: 0, pasos: 0 };
for (let t = 1; t <= 10; t++) {
  const B = T.bank[t]; if (!B || !B.length) { bad('tema ' + t + ' sin banco'); continue; }
  B.forEach(a => { const d = a[0]; uno(a[0], d); mc({ q: a[1], o: a[2], a: 0 }, d); html(a[3], d + ' explicación'); if (!a[3]) bad(d + ' sin explicación'); if (/\b(primera|segunda|tercera|cuarta|última) opción\b/i.test(pl(a[3]))) falta(d + ': la explicación cita una opción por su orden y la app las baraja'); if (a.length !== 6) bad(d + ' no tiene la forma [id, enunciado, opciones, explicación, relevancia, lección]'); if (/<a\s/i.test(a[1] + a[3] + a[2].join(''))) bad(d + ' lleva un enlace'); if (![1, 2, 3].includes(a[4])) bad(d + ' relevancia'); lecOk(a[5], d, t); tot.of++; });
  const R = T.rep[t]; if (R) {
    const d = 'repaso ' + t, q = R.quick; if (R.t !== t || !R.title || !R.desc) bad(d + ' cabecera'); if (q.ideas.length < 5) bad(d + ' con pocas ideas'); q.ideas.forEach((x, i) => html(x, d + ' idea ' + i)); (q.formulas || []).forEach(f => { html(f.n + f.f + (f.x || ''), d + ' fórmula ' + f.n); }); (q.comps || []).forEach(c => { html(c.h, d); c.rows.forEach((f, i) => { if (f.length !== c.cols.length) bad(d + ' tabla «' + c.h + '» fila ' + i + ' con ' + f.length + ' celdas de ' + c.cols.length); f.forEach(x => html(x, d + ' tabla ' + c.h)); }); }); q.traps.forEach(x => { if (!x.m || !x.r) bad(d + ' trampa incompleta'); html(x.m + x.r, d + ' trampa'); }); q.terms.forEach(x => { if (x.length !== 2) bad(d + ' término'); html(x[1], d + ' término ' + x[0]); });
    R.short.forEach(c => { const e = 'corta ' + c.id; uno(c.id, e); if (!new RegExp('^c' + t + '-').test(c.id)) bad(e + ' no es del tema ' + t); html(c.q, e); html(c.a, e); if (!(c.pts.length >= 2)) bad(e + ' sin puntos clave'); c.pts.concat(c.err || []).forEach(x => html(x, e)); if (!['of', 'nu'].includes(c.o)) bad(e + ' sin origen'); lecOk(c.l, e, t); tot.cortas++; });
  }
  const L = T.lec[t]; if (L) {
    L.lessons.forEach(l => { tot.lec++; if (!new RegExp('^T' + t + '-').test(l.id)) bad('lección ' + l.id); if (!l.title || !l.min) bad(l.id + ' cabecera'); const ks = l.steps.map(s => s.k); if (!ks.includes('learn') || !ks.includes('q') || ks[ks.length - 1] !== 'recap') bad(l.id + ' sin concepto, pregunta o resumen final');
      l.steps.forEach((s, i) => { const d = l.id + '#' + i + ' (' + s.k + ')'; tot.pasos++;
        if (['learn', 'trap'].includes(s.k)) { html(s.b, d); if (pl(s.b).split(' ').length > 190) console.log('aviso', d, 'largo:', pl(s.b).split(' ').length, 'palabras'); } else if (s.k === 'recap') { if (!s.points.length) bad(d); s.points.forEach(p => html(p, d)); }
        else if (s.k === 'w') { if (!s.w || !s.p) bad(d + ' sin diagrama'); if (s.w === 'pasos') { html(s.p.svg, d); s.p.steps.forEach(x => x.on.forEach(id => { if (!s.p.svg.includes('id="' + id + '"')) bad(d + ' resalta «' + id + '», que no está en el dibujo'); })); } if (s.w === 'trayecto' && (!(s.p.paradas || []).length || !s.p.textos || s.p.textos.length !== s.p.paradas.length || (s.p.comp && s.p.comp.length !== s.p.paradas.length))) bad(d + ' trayecto: paradas, textos y componentes no cuadran'); if (s.w === 'antes' && (!Array.isArray(s.p.ref) || !s.p.marcos)) bad(d + ' antes y después sin cadena o sin marcos'); }
        else if (['q', 'predict'].includes(s.k)) { const y = s.type || 'mc'; html(s.q, d); if (s.e) html(s.e, d); else bad(d + ' sin explicación');
          if (y === 'mc') { if (s.o.length < 2) bad(d); mc(s, d); } else if (y === 'tf') { if (typeof s.a !== 'boolean') bad(d + ' vf'); } else if (y === 'multi') { if (!Array.isArray(s.a) || !s.a.length || s.a.some(x => x >= s.o.length)) bad(d + ' múltiple'); s.o.forEach(x => html(x, d)); } else if (y === 'fill') { if (!s.blanks || s.blanks.some(b => !b.l || !Array.isArray(b.a) || !b.a.length || b.s == null)) bad(d + ' huecos'); } else if (y === 'order') { if (!s.items || s.items.length < 3 || new Set(s.items).size !== s.items.length) bad(d + ' orden'); if (s.items.some(x => /<[a-z]/.test(x))) bad(d + ' HTML en piezas de orden'); } else if (y === 'match') { if (!s.pairs || s.pairs.length < 2 || new Set(s.pairs.map(p => p[1])).size !== s.pairs.length) bad(d + ' parejas'); } else bad(d + ' tipo ' + y); }
        else bad(d + ' paso desconocido'); }); });
    (L.qs || []).forEach(q => { const d = q.id; uno(q.id, d); if (!new RegExp('^n' + t + '-').test(q.id)) bad(d + ' no es del tema ' + t); mc(q, d, true); if (!q.w || q.w.length !== q.o.length) bad(d + ' sin explicación de cada opción'); else q.w.forEach(x => html(x, d)); lecOk(q.l, d, t); tot.nu++; });
  }
}
/* cortas del examen real: afirmaciones que se justifican como verdaderas o falsas, mitad y mitad por tema */
if (!run('vf.js')) falta('sin vf.js (cortas de verdadero o falso)'); else { const VF = T.vf || {}; for (let t = 1; t <= 10; t++) { const L = VF[t] || []; if (!L.length) { falta('tema ' + t + ' sin cortas V/F'); continue; } let nv = 0;
  L.forEach(c => { const d = 'V/F ' + c.id; uno(c.id, d); if (!new RegExp('^v' + t + '-').test(c.id) || c.t !== t) bad(d + ' no es del tema ' + t); if (typeof c.v !== 'boolean') bad(d + ' sin veredicto'); if (c.v) nv++; html(c.af, d); html(c.a, d);
    if (!new RegExp('^<p><b>' + (c.v ? 'Verdadera' : 'Falsa') + '\\.</b>').test(c.a)) bad(d + ': la respuesta modelo no empieza por su veredicto'); if (!Array.isArray(c.pts) || c.pts.length < 2 || c.pts.length > 4) bad(d + ' con ' + (c.pts || []).length + ' puntos (de 2 a 4)'); (c.pts || []).concat(c.err || []).forEach(x => html(x, d));
    if (!['of', 'nu'].includes(c.o)) bad(d + ' sin origen'); lecOk(c.l, d, t); tot.vf = (tot.vf || 0) + 1; });
  if (Math.abs(2 * nv - L.length) > 1) bad('tema ' + t + ': ' + nv + ' verdaderas de ' + L.length + ' en las V/F (tienen que ser mitad y mitad)'); } console.log('cortas V/F ' + (tot.vf || 0)); }
/* ejercicios: la solución propia se corrige como buena y ningún campo queda vacío */
T.ej.forEach(e => { const d = 'ejercicio ' + e.id; uno(e.id, d); revEj(e, d); if (!['of', 'nu'].includes(e.org)) bad(d + ' sin origen'); lecOk(e.l, d, e.t); });
function revEj(e, d) { html(e.q, d); if (!e.f || !e.f.length) return bad(d + ' sin campos'); if (!e.s || !e.s.length) bad(d + ' sin pasos'); (e.s || []).forEach(s => html(s, d)); e.f.forEach(f => { html(f.l, d); if (Array.isArray(f.a) ? !f.a.length || !f.a[0] : !Number.isFinite(f.a)) bad(d + ' campo «' + f.l + '»: ' + f.a); }); const g = T.gradeEj(e, e.f.map(f => Array.isArray(f.a) ? f.a[0] : String(f.a).replace('.', ','))); if (!g.ok) bad(d + ' no acepta su propia solución: ' + e.f.filter((f, i) => !g.campos[i].ok).map(f => f.l + '=' + f.a).join(' · ')); if (T.gradeEj(e, e.f.map(() => '')).n) bad(d + ' da por buena una respuesta vacía'); }
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let ng = 0; Object.keys(T.gen).forEach(g => { const G = T.gen[g]; if (!G.n || !G.t || !G.metodo) bad('generador ' + g + ' sin nombre, tema o método'); for (const dif of [1, 2, 3]) for (let s = 1; s <= 25; s++) { const d = 'generador ' + g + ' dif ' + dif + ' semilla ' + s; try { const e = G.make(dif, rng(s * 7919)); ng++; revEj(e, d); if (JSON.stringify(G.make(dif, rng(s * 7919))) !== JSON.stringify(e)) bad(d + ' no es reproducible'); } catch (x) { bad(d + ': ' + x.message); } } });
/* contenido opcional: todo lo que nombra teo/opcional.js existe y está bien escrito */
if (run('opcional.js')) { const O = T.opc || {}, sin = s => pl(s || ''), PRE = new Set(); let no = 0;
  Object.values(T.bank).forEach(B => B.forEach(a => PRE.add(a[0].replace(/-\d+$/, ''))));
  (O.bloques || []).forEach(p => { if (!PRE.has(p)) bad('opcional: no hay preguntas con el prefijo ' + p); else no += [].concat(...Object.values(T.bank)).filter(a => a[0].replace(/-\d+$/, '') === p).length; });
  (O.lecciones || []).forEach(l => { if (!LID.has(l)) bad('opcional: no existe la lección ' + l); });
  let np = 0; Object.entries(O.pasos || {}).forEach(([lid, xs]) => { const t = +lid.slice(1).split('-')[0], L = T.lec[t] && T.lec[t].lessons.find(l => l.id === lid); if (!L) return bad('opcional: no existe la lección ' + lid);
    xs.forEach(a => { const n = L.steps.filter(s => s.k !== 'recap' && sin(s.h || s.q).startsWith(a)).length; if (n !== 1) bad('opcional: ' + lid + ' «' + a + '» señala ' + n + ' pasos'); else np++; });
    if (L.steps.filter(s => s.k !== 'recap').every(s => xs.some(a => sin(s.h || s.q).startsWith(a)))) bad('opcional: ' + lid + ' tiene todos los pasos opcionales; ponla en lecciones'); });
  const QN = new Set(); Object.values(T.lec).forEach(L => (L.qs || []).forEach(q => QN.add(q.id)));
  (O.nuevas || []).forEach(id => { if (!QN.has(id)) bad('opcional: no existe la pregunta ' + id); });
  (O.cortas || []).forEach(id => { if (!Object.values(T.rep).some(R => R.short.some(c => c.id === id))) bad('opcional: no existe la corta ' + id); });
  (O.ejercicios || []).forEach(id => { if (!T.ej.some(e => e.id === id)) bad('opcional: no existe el ejercicio ' + id); });
  (O.generadores || []).forEach(g => { if (!T.gen[g]) bad('opcional: no existe el generador ' + g); });
  Object.entries(O.repaso || {}).forEach(([t, xs]) => { const q = T.rep[t] && T.rep[t].quick; if (!q) return; const ns = (q.formulas || []).map(f => f.n).concat(q.terms.map(x => sin(x[0]))); xs.forEach(n => { if (!ns.includes(n)) bad('opcional: el repaso ' + t + ' no tiene «' + n + '»'); }); });
  console.log('opcional: ' + no + ' preguntas oficiales, lecciones enteras ' + (O.lecciones || []).length + ' y ' + np + ' pasos de ' + Object.keys(O.pasos || {}).length + ' lecciones'); } else falta('sin opcional.js');
console.log('preguntas oficiales ' + tot.of + ' | nuevas ' + tot.nu + ' | cortas ' + tot.cortas + ' | lecciones ' + tot.lec + ' (' + tot.pasos + ' pasos) | ejercicios ' + T.ej.length + ' | generadores ' + Object.keys(T.gen).length + ' (' + ng + ' problemas probados)');
console.log('la correcta es la más larga: banco y lecciones ' + Math.round(larga / Math.max(1, nmc) * 100) + ' % | nuevas ' + Math.round(largaN / Math.max(1, nN) * 100) + ' % (al azar, 25 %)'); if (nN > 40 && largaN / nN > .4) bad('en las nuevas, la correcta se adivina por ser la más larga');
console.log('errores ' + errs + ' | avisos ' + av); process.exitCode = errs ? 1 : 0;
