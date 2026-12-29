/* Vídeos por tema: lee una carpeta con tNN/partes.json y tNN/tNN-N.mp4 y deja en <salida>/videos/ lo que la app necesita:
   tNN/partes.json (sin «fuente»), los .mp4 que existan (hasta 32 MiB, el límite por archivo del artifact), indice.json y videos.js.
   videos.js lleva el índice y las partes en un <script>, para que los vídeos funcionen también abriendo index.html con doble clic (file://),
   donde fetch no puede leer archivos. Comprueba además que las preguntas citadas (id_banco, id_vf) existen en la app.
   Uso: node tools/videos_indice.js                       → rehace app/videos/ a partir de lo que ya hay en app/videos/tNN/
        node tools/videos_indice.js <carpeta> [salida]     → copia los vídeos de <carpeta> en <salida>/videos/ (por defecto app/)
   (prepara_beta.js lo usa con { blob: true }) */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MAX = 32 * 1024 * 1024;
/* Si existe videos-blob.json (vídeos subidos como adjuntos de la beta, porque una versión del artifact no pasa de 256 MiB),
   indice.json lleva por tema url[archivo] = '/_blob/<id>' y solo lista los .mp4 subidos; la app usa esa url y, si falla
   (en local), la copia de videos/tNN/. Los .mp4 se siguen copiando para las pruebas locales, pero no se suben. */
const BLOBJ = () => { try { const j = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../videos-blob.json'), 'utf8')); return j && j.sha && typeof j.sha === 'object' ? j.sha : null; } catch (e) { return null; } };
const APP = path.resolve(__dirname, '../app');
/* Fase I: la copia de partes.json no lleva el campo «fuente» y sus textos pasan por las reglas que quitan las citas al material */
const { limpia } = require('./sin_fuentes_reglas.js');
const sinFuente = (o, t) => typeof o === 'string' ? limpia(o, t) : Array.isArray(o) ? o.map(x => sinFuente(x, t)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'fuente').map(([k, v]) => [k, sinFuente(v, t)])) : o;
const N2 = t => String(t).padStart(2, '0');
function idsApp() {
  const T = path.join(APP, 'teo'), s = new Set();
  fs.readdirSync(T).filter(f => /^(b\d\d|t\d\d-lec|vf)\.js$/.test(f)).forEach(f => {
    const x = fs.readFileSync(path.join(T, f), 'utf8'); let m;
    const re = /\["(t\d+-[\w-]+)",|\bid:\s*'([\w-]+)'/g; while ((m = re.exec(x))) s.add(m[1] || m[2]);
  });
  return s;
}
function prepara(dir, out, opt) {
  const temas = {}, partes = {}, files = [], avisos = [], ids = idsApp(), BLOB = opt && opt.blob ? BLOBJ() : null;
  const enSitio = path.resolve(dir) === path.resolve(out, 'videos');
  if (!fs.existsSync(dir)) return { temas, files, avisos: ['no existe ' + dir] };
  fs.readdirSync(dir).filter(d => /^t\d\d$/.test(d)).sort().forEach(d => {
    const t = +d.slice(1), f = path.join(dir, d, 'partes.json'); if (!fs.existsSync(f)) return;
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { avisos.push(d + '/partes.json no es JSON válido: ' + e.message); return; }
    if (!j || !Array.isArray(j.partes) || (j.tema != null && +j.tema !== t)) { avisos.push(d + '/partes.json sin «partes» o con otro tema'); return; }
    const od = path.join(out, 'videos', d); fs.mkdirSync(od, { recursive: true });
    partes[t] = sinFuente(j, t); fs.writeFileSync(path.join(od, 'partes.json'), JSON.stringify(partes[t], null, 1) + '\n'); files.push('videos/' + d + '/partes.json');
    const mp4 = [], url = {};
    j.partes.forEach(p => {
      [].concat((p.test || []).map(x => x.id_banco), (p.cortas || []).map(x => x.id_vf)).filter(Boolean).forEach(id => { if (!ids.has(id)) avisos.push(d + ' parte ' + p.n + ': ' + id + ' no está en la app'); });
      if (!/^[\w.-]+\.mp4$/.test(p.archivo || '')) { avisos.push(d + ' parte ' + p.n + ': nombre de archivo raro ' + p.archivo); return; }
      const v = path.join(dir, d, p.archivo); if (!fs.existsSync(v)) return;
      const b = fs.statSync(v).size; if (b > MAX) { avisos.push(d + '/' + p.archivo + ' ocupa ' + (b / 1048576).toFixed(1) + ' MiB: pasa de 32 MiB y no se copia'); return; }
      if (!enSitio) fs.copyFileSync(v, path.join(od, p.archivo)); files.push('videos/' + d + '/' + p.archivo); mp4.push(p.archivo);
      if (BLOB) { const id = BLOB[crypto.createHash('sha256').update(fs.readFileSync(v)).digest('hex').slice(0, 8)];
        if (id && /^[0-9a-f]{32}$/.test(id)) url[p.archivo] = '/_blob/' + id; else avisos.push(d + '/' + p.archivo + ' no está subido como adjunto (videos-blob.json): en la beta no se verá'); }
    });
    temas[t] = BLOB ? { mp4: mp4.filter(a => url[a]), url } : { mp4 };
  });
  fs.mkdirSync(path.join(out, 'videos'), { recursive: true });
  fs.writeFileSync(path.join(out, 'videos', 'indice.json'), JSON.stringify({ v: 1, temas }) + '\n'); files.push('videos/indice.json');
  fs.writeFileSync(path.join(out, 'videos', 'videos.js'), '/* generado por tools/videos_indice.js: índice y partes de los vídeos, para que funcionen también con file:// */\nwindow.SA_VID = ' + JSON.stringify({ v: 1, temas, partes }) + ';\n'); files.push('videos/videos.js');
  return { temas, files, avisos };
}
module.exports = { prepara };
if (require.main === module) {
  const [, , dir = path.join(APP, 'videos'), out = APP] = process.argv;
  const r = prepara(path.resolve(dir), path.resolve(out));
  console.log(Object.keys(r.temas).map(t => 'tema ' + t + ': ' + r.temas[t].mp4.length + ' mp4').join(' · ') || 'ningún tema con partes.json');
  r.avisos.forEach(a => console.log('aviso: ' + a));
}
