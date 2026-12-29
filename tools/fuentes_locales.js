/* Letras para abrir la app con doble clic (file://): Chrome y Edge no cargan .woff2 desde file:// por CORS, así que
   este script copia todas las reglas @font-face de nx/nx.css y nx/nx-d.css en app/nx/fuentes-locales.css con cada
   letra incrustada como data: URI. index.html solo carga ese archivo cuando la página se abre como file://.
   Uso: node tools/fuentes_locales.js   (volver a ejecutarlo si cambian las letras o sus @font-face) */
'use strict';
const fs = require('fs'), path = require('path');
const NX = path.resolve(__dirname, '../app/nx'), reglas = [];
['nx.css', 'nx-d.css'].forEach(f => {
  const css = fs.readFileSync(path.join(NX, f), 'utf8');
  (css.match(/@font-face\s*\{[^}]*\}/g) || []).forEach(r => reglas.push(r.replace(/url\((["']?)(fuentes\/[\w.-]+\.woff2)\1\)/g, (m, q, u) =>
    'url(data:font/woff2;base64,' + fs.readFileSync(path.join(NX, u)).toString('base64') + ')')));
});
if (!reglas.length) throw new Error('no hay @font-face en nx.css ni en nx-d.css');
const out = path.join(NX, 'fuentes-locales.css');
fs.writeFileSync(out, '/* generado por tools/fuentes_locales.js: las @font-face de nx.css y nx-d.css con las letras incrustadas, para file:// */\n' + reglas.join('\n') + '\n');
console.log(reglas.length + ' reglas, ' + Math.round(fs.statSync(out).size / 1024) + ' KB → ' + path.relative(process.cwd(), out));
