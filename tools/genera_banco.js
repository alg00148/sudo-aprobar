/* Une el banco oficial (fuentes/banco) con las etiquetas (app/teo/tNN-tags.json) y genera
   app/teo/bNN.js (preguntas del tema, carga perezosa) y app/teo/indice.js (lecciones y recuentos).
   Uso: node tools/genera_banco.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..'), A = path.join(R, 'app/teo');
/* Fase I: en la app no queda ninguna cita a la procedencia: ni enlaces, ni «dónde» (sesión y diapositiva), ni URL por tema.
   Los textos pasan por tools/sin_fuentes_reglas.js, que quita las menciones a sesiones, diapositivas, figuras y recuadros. */
const { limpia: sinFuente } = require('./sin_fuentes_reglas.js');
const N2 = t => String(t).padStart(2, '0');
const TIT = ['', 'Conceptos generales', 'Estructuras', 'Gestión de procesos', 'Planificación de procesos', 'Hilos', 'Gestión de memoria', 'Memoria virtual', 'Entrada/salida', 'Almacenamiento y planificación de disco', 'Sistema de ficheros'];
const BLO = ['', 'I', 'I', 'II', 'II', 'II', 'III', 'III', 'IV', 'IV', 'IV'];
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
const run = f => { if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); };
for (let t = 1; t <= 10; t++) { run(path.join(A, 't' + N2(t) + '-rep.js')); run(path.join(A, 't' + N2(t) + '-lec.js')); }
const TEO = ctx.TEO || {}; TEO.rep = TEO.rep || {}; TEO.lec = TEO.lec || {};
/* Mientras un tema está sin etiquetar, se apartan las preguntas que solo se entienden viendo su animación, figura o ejercicio */
const DEPENDE = /\b(escena|animaci[oó]n|figuras?|dibujo|diagrama|simulador|esta página|esta sesión|la sesión|el ejemplo|del ejemplo|el ejercicio|del ejercicio|el enunciado|del problema|el problema \d|apartado|la tabla anterior|el paso \d|la parte \d|recuadro|la pieza|de la traza|la traza|monográfico|práctica guiada|transacción \d)\b/i;
const suelta = q => !/anim-/.test(q.enlace || '') && !DEPENDE.test((q.enunciado + ' ' + q.opciones.join(' ')).replace(/<[^>]+>/g, ''));
/* temas con generadores o problemas */
function temasEj() { ['ej.js', 'ej-datos.js'].forEach(f => run(path.join(A, f))); const s = new Set(Object.values(ctx.TEO.gen || {}).map(g => g.t).concat((ctx.TEO.ej || []).map(e => e.t))); return [...s].sort((a, b) => a - b); }
const idx = [], avisos = [];
for (let t = 1; t <= 10; t++) {
  const limpia = s => String(s).trim().replace(/\s*\n\s*/g, ' ')
    .replace(/<a\s[^>]*>([\s\S]*?)<\/a>/g, '$1')
    .replace(/^<p>([\s\S]*)<\/p>$/, (m, x) => x.includes('<p>') ? m : x);
  const j = JSON.parse(fs.readFileSync(path.join(R, 'fuentes/banco/temas_tema' + N2(t) + '_autoevaluacion.json'), 'utf8'));
  const ft = path.join(A, 't' + N2(t) + '-tags.json'); const tags = fs.existsSync(ft) ? JSON.parse(fs.readFileSync(ft, 'utf8')) : null;
  const L = TEO.lec[t] ? TEO.lec[t].lessons : []; const lids = new Set(L.map(l => l.id)); const ids = new Set(j.preguntas.map(q => q.id));
  if (tags) { for (const k of Object.keys(tags)) if (!ids.has(k)) avisos.push('T' + t + ' etiqueta de una pregunta que no existe: ' + k); }
  const qs = []; const cuenta = [0, 0, 0, 0]; const porLec = {};
  j.preguntas.forEach(q => {
    const g = tags && tags[q.id]; if (tags && !g) avisos.push('T' + t + ' sin etiqueta: ' + q.id);
    const r = g ? g.r : tags ? 2 : suelta(q) ? 2 : 0; cuenta[r]++; if (!r) return;
    const l = g && g.l || ''; if (l && L.length && !lids.has(l)) avisos.push('T' + t + ' ' + q.id + ' apunta a una lección que no existe: ' + l);
    if (r >= 2) porLec[l] = (porLec[l] || 0) + 1;
    const L2 = x => sinFuente(limpia(x), t);
    qs.push([q.id, g && g.q ? sinFuente(g.q, t) : L2(q.enunciado), q.opciones.map(L2), g && g.e ? sinFuente(g.e, t) : L2(q.explicacion), r, l]);
  });
  fs.writeFileSync(path.join(A, 'b' + N2(t) + '.js'), '/* Generado por tools/genera_banco.js. Preguntas del tema ' + t + ' con sello «Oficial»: [id, enunciado, opciones, explicación, relevancia, lección]. La opción 0 es la correcta; la app baraja. */\nwindow.TEO=window.TEO||{};(TEO.bank=TEO.bank||{})[' + t + ']=[\n' + qs.map(q => JSON.stringify(q)).join(',\n') + '\n];\n');
  const rep = TEO.rep[t];
  idx.push({ t, title: rep ? rep.title : TIT[t], block: BLO[t], desc: rep ? rep.desc : '', nq: qs.length, rel: cuenta, tags: !!tags, rep: !!rep, lec: L.map(l => [l.id, l.title, l.min, porLec[l.id] || 0]), short: rep ? rep.short.length : 0, nqs: TEO.lec[t] && TEO.lec[t].qs ? TEO.lec[t].qs.length : 0 });
}
fs.writeFileSync(path.join(A, 'indice.js'), '/* Generado por tools/genera_banco.js */\nwindow.TEO=window.TEO||{};TEO.idx=' + JSON.stringify(idx, null, 1) + ';\nTEO.fej=' + JSON.stringify(['ej.js', 'ej-datos.js'].filter(f => fs.existsSync(path.join(A, f)))) + ';\nTEO.fvf=' + JSON.stringify(['vf.js'].filter(f => fs.existsSync(path.join(A, f)))) + ';\nTEO.ejt=' + JSON.stringify(temasEj()) + ';\n');
console.log(idx.map(i => 'T' + i.t + ': ' + i.nq + ' oficiales (' + i.rel.join('/') + ' por relevancia 0–3' + (i.tags ? '' : ', SIN etiquetar') + '), ' + i.nqs + ' nuevas, ' + i.lec.length + ' lecciones, ' + i.short + ' cortas').join('\n'));
if (avisos.length) { console.log('AVISOS (' + avisos.length + '):\n' + avisos.slice(0, 40).join('\n')); process.exitCode = 1; }
