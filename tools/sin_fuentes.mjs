/* Busca en lo que se sirve (app/ y, si se pasa, la carpeta de salida de la beta) menciones a la procedencia de los
   contenidos: enlaces a la web de la asignatura, «web oficial», sesiones y diapositivas, fotos, cuaderno, guiones,
   PDF, exámenes reales, autoevaluaciones de la web… La etiqueta «Oficial» de las preguntas se queda: no se busca.
   Uso: node tools/sin_fuentes.mjs [carpeta ...] [--txt informe.txt]   (sin carpetas: app/)
   Sale con 1 si encuentra algo. Las excepciones justificadas van en EXC, con su motivo. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); let txt = null; const dirs = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--txt') txt = args[++i]; else dirs.push(path.resolve(args[i])); }
if (!dirs.length) dirs.push(path.join(RAIZ, 'app'));

/* [nombre, expresión]. Todas sin distinguir mayúsculas salvo PDF (para no pillar «informe.pdf»). */
const PAT = [
  ['web de la asignatura', /ssoo-uja|gitlab\.io|so-uja\//i],
  ['web oficial', /web oficial|p[aá]gina oficial|asignatura oficial|material(?:es)? (?:oficial|original)(?:es)?|pieza oficial|materiales de sistemas operativos/i],
  ['universidad', /universidad de ja[eé]n|\bUJA\b|departamento de inform[aá]tica/i],
  ['licencia del material', /creative commons|by-nc-nd/i],
  ['sesión o diapositiva', /diapositiva|\bslides?\b|slide-\d|sesi[oó]n[ -]?\d+[ab]?\b|\btema\d\d\/|comp-problemas|anim-[a-z]/i],
  ['pieza del material', /figuras? \d+(?![-.]\d)|recuadros? «|monogr[aá]fico|transparencias?\b|(?:esta|toda la|toda esta) sesi[oó]n\b|las sesiones\b|(?<!(?:antes|gestor|l[ií]der|servicio|orden|inicio) )(?:seg[uú]n|de|en) la sesi[oó]n\b(?! (?:de usuario|gr[aá]fica|del terminal|de trabajo|remota|de Ubuntu|anterior))|\bla sesi[oó]n (?:dice|advierte|explica|lo|la|las|los|demuestra|presenta|llama|responde|no|abre|precisa|muestra|omite|añade|deja|fija|concluye|clasifica|siguiente)\b|animaci[oó]n (?:oficial|de la asignatura)/i],
  ['autoevaluación de la web', /autoevaluaci[oó]n(?:es)? (?:oficial|de la web|del tema|de los temas)|\blas autoevaluaciones\b|autoevaluaci[oó]n oficial/i],
  ['fotos', /fotos? de (?:la carpeta|clase|examen)|\(foto\)|\b(?:la|las|una|de la|en la) fotos?\b|\bfotos? \d|foto ·|'foto'|"foto"|juegos? de las fotos/i],
  ['cuaderno', /cuaderno/i],
  ['guion de prácticas', /gui[oó]n(?:es)? de (?:P\d|la pr[aá]ctica|las pr[aá]cticas)|(?:sólo|solo|fuera) del? gui[oó]n\b|(?:cita|dice|confirma|explica|explican|pone|trae) (?:el|los) gui[oó]n(?:es)?\b|(?:el|los) gui[oó]n(?:es)? (?:cita|dice|confirma|explica|explican|pone|trae|de P|de la|de las|oficial)|en el gui[oó]n\b(?! <code>)|(?:los|sus) guiones\b/i],
  ['PDF', /\bPDFs?\b|pdf\d/],
  ['exámenes reales', /ex[aá]menes reales|examen real|examen de (?:enero|febrero|junio|julio|septiembre|noviembre|diciembre) de 20\d\d|cursos anteriores|relaci[oó]n de problemas|enunciado reconstruido|hoja del examen/i],
  ['«el material»', /\b(?:el|del|en el|este|un) material\b(?! (?:de construcci|nuevo|auxiliar))/i],
  ['el guion (documento)', /(?<!(?:exec le cambia|desde|último|nombre|mensaje|\(el|un|dentro de un|todos|ejecuta|ejecutar|llamó|termina|todo|resto|todos los|en|pásale un) )\b(?:[Ee]l|[Dd]el|[Aa]l|[Ll]os|de los) gui[oó]n(?:es)?\b(?! (?:de (?:configuraci|instalaci|postinstalaci|posdesinstalaci|compatibilidad|Perl)|\(<code>-<\/code>\)|y el espacio|«-»|bash|lanzado|hola|<code>|solo es opcional|bajo))(?!\.sh)/],
  ['guía auxiliar', /gu[ií]a auxiliar|material auxiliar|practica\d+\.md|pdf\d-ejercicios|cobertura\//i],
  ['otras fuentes', /wuolah|fuentes y cr[eé]ditos|\bvFuente\b|"fuente"\s*:/i],
];

/* Excepciones: [archivo (relativo a la carpeta, con /), expresión que debe casar con la línea, motivo] */
const SOLO = { 'el guion (documento)': /^(?!teo\/)/, 'pieza del material': /^teo\// }; // patrones que solo se buscan en esos archivos
const EXC = [
  [/^nx\/fuentes\/OFL-[\w-]+\.txt$/, /./, 'licencia OFL de las letras: el texto de la licencia y la web del proyecto de la letra'],
  [/^teo\//, /\b(?:la|una|de la|en la) foto\b|«foto»/i, 'en teoría «foto» es una instantánea del sistema de ficheros (copia en escritura): contenido'],
  [/^(?!teo\/)/, /gui[oó]n de postinstalaci|todos los guiones|una foto de la m[aá]quina virtual/i, 'en prácticas: «guion» de postinstalación (un script), «guiones» como signos y la instantánea de una máquina virtual'],
  [/^(?!teo\/)/, /\.\/\w+ fotos \d|"fotos \d"|\bfotos (?:ocupa|es un directorio|\d{3}-\d{3})|guardar en PDF/, 'en prácticas: «fotos» es un directorio de los ejemplos de bash, y «guardar en PDF» es el botón de imprimir de la app'],
  [/./, /cuaderno de errores/i, 'el cuaderno de errores es una función de la app'],
  [/./, /\bslides?\b.*(?:carrusel|slider|transform|translate)|(?:carrusel|slider)[^\n]*\bslides?\b/i, 'carrusel de la interfaz (slide en CSS/JS), no son diapositivas'],
];

const EXT = /\.(?:html|js|mjs|css|json|txt|md)$/i;
const hall = [], porArch = {}, porPat = {};
function recorre(base, d) {
  for (const e of fs.readdirSync(path.join(base, d), { withFileTypes: true })) {
    const r = d ? d + '/' + e.name : e.name;
    if (e.isDirectory()) { recorre(base, r); continue; }
    if (!EXT.test(e.name)) continue;
    const lin = fs.readFileSync(path.join(base, r), 'utf8').split(/\r?\n/);
    lin.forEach((l, i) => {
      for (const [n, re] of PAT) {
        if (SOLO[n] && !SOLO[n].test(r)) continue;
        const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); let m;
        while ((m = g.exec(l))) {
          const ctx = l.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60);
          if (EXC.some(([fa, fl]) => fa.test(r) && fl.test(ctx))) continue;
          const k = path.basename(base) + '/' + r;
          hall.push(k + ':' + (i + 1) + ' [' + n + '] …' + ctx.replace(/\s+/g, ' ') + '…');
          porArch[k] = (porArch[k] || 0) + 1; porPat[n] = (porPat[n] || 0) + 1;
        }
      }
    });
  }
}
for (const d of dirs) { if (!fs.existsSync(d)) { console.error('No existe ' + d); process.exit(2); } recorre(d, ''); }
const out = ['sin_fuentes: ' + dirs.map(d => path.relative(RAIZ, d) || '.').join(', ') + ' · ' + new Date().toISOString().slice(0, 10),
  hall.length + ' hallazgos',
  '', 'Por tipo:', ...Object.entries(porPat).sort((a, b) => b[1] - a[1]).map(([k, v]) => '  ' + v + '\t' + k),
  '', 'Por archivo:', ...Object.entries(porArch).sort((a, b) => b[1] - a[1]).map(([k, v]) => '  ' + v + '\t' + k),
  '', 'Excepciones aplicadas:', ...EXC.map(([a, l, m]) => '  ' + a + ' · ' + l + ' → ' + m),
  '', 'Hallazgos:', ...hall].join('\n') + '\n';
if (txt) fs.writeFileSync(txt, out); else process.stdout.write(out);
console.log(hall.length + ' hallazgos');
process.exit(hall.length ? 1 : 0);
