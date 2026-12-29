/* Copia app/ a la carpeta que se publica y completa index.html (la app guarda solo el contenido, sin cabecera de documento).
   Uso: node tools/prepara_beta.js carpeta_de_salida   → escribe la lista de archivos en <carpeta>/../beta_files.json */
'use strict';
const fs = require('fs'), path = require('path'); const A = path.resolve(__dirname, '../app'), O = path.resolve(process.argv[2]), L = [];
(function copia(d) { fs.readdirSync(path.join(A, d), { withFileTypes: true }).forEach(e => { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) return copia(r); if (!/\.(html|js|css|woff2|txt)$/.test(e.name)) return; fs.mkdirSync(path.dirname(path.join(O, r)), { recursive: true }); fs.copyFileSync(path.join(A, r), path.join(O, r)); L.push(r); }); })('');
const F = path.join(O, 'index.html'); let h = fs.readFileSync(F, 'utf8'); const t = '<title>sudo aprobar</title>'; if (!h.includes(t)) throw new Error('index.html sin el título esperado');
h = h.replace(t, '<title>sudo aprobar · beta</title>\n<meta name="claude:search" content="Web para estudiar Sistemas Operativos. Tiene una parte de prácticas de Linux y Bash con lecciones, terminal simulada y simulacros, y otra de teoría con test, simulacros de examen, preguntas cortas, ejercicios que se generan y corrigen solos, repasos rápidos y un plan de estudio. En español, en naranja y berenjena.">');
fs.writeFileSync(F, '<!DOCTYPE html>\n<html lang="es">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + h);
// vídeos por tema (fase G): partes.json, los .mp4 que haya (hasta 32 MiB) e indice.json; la carpeta del director solo se lee
{ const V = require('./videos_indice.js').prepara(process.env.SA_VIDEOS || path.resolve(__dirname, '../../videos'), O); V.files.forEach(f => L.push(f)); V.avisos.forEach(x => console.log('aviso vídeos: ' + x)); }
fs.writeFileSync(path.join(O, '..', 'beta_files.json'), JSON.stringify(L.map(r => ({ as: r, path: path.join(O, r) })), null, 1)); console.log(L.length + ' archivos, ' + Math.round(L.reduce((a, r) => a + fs.statSync(path.join(O, r)).size, 0) / 1024) + ' KB');
