/* Reglas para quitar de los textos las citas a la procedencia (sesiones, diapositivas, figuras y recuadros del material
   de clase) sin tocar el contenido. Las usa tools/genera_banco.js con los bancos y sirvieron una vez para los textos
   escritos a mano (lecciones, repasos, cortas y ejercicios). Lo que las reglas no resuelven bien va en EXACTAS.
   limpia(texto, tema) → texto. Funciona sobre HTML o sobre el código fuente de un archivo de datos: nunca cruza
   comillas rectas ni etiquetas de bloque. */
'use strict';
const SES = { '1b': 1, '2a': 1, '2b': 2, '3a': 2, '3b': 3, '4a': 3, '4b': 3, '5a': 4, '5b': 4, '6a': 4, '6b': 5, '7a': 5, '7b': 6, '8a': 6, '8b': 6, '9a': 6, '9b': 7, '10a': 7, '10b': 7, '11a': 7, '11b': 8, '12a': 9, '12b': 9, '13a': 10, '13b': 10 };
/* trozo de frase: sin fin de frase, sin comillas rectas y sin etiquetas de bloque (sí con <strong>, <code>…) */
const C = String.raw`(?:[^.!?:;<>"'\\«]|«[^»"'<>]{0,90}»|<\/?(?:strong|em|b|i|code|sub|sup|span)[^>]*>|\.(?=\d))`;
const INI = String.raw`(?<=^|<p>|<li>|<br>|[.!?»)]\s|["'])`;
const N = String.raw`(?: \d+(?![-.]\d))`;
const CITA = String.raw`(?:diapositivas?|recuadros?|figuras?${N}?|sesi[oó]n \d+[ab]|transparencias?|autoevaluaci[oó]n de la animaci[oó]n)`;
const CITA2 = String.raw`(?:diapositivas?|recuadros?|figuras?${N}?|transparencias?|autoevaluaci[oó]n de la animaci[oó]n)`;
const X = '\u0001'; // marca de lo borrado: al final se arreglan los espacios a su alrededor
const may = s => s.replace(/^((?:<[^>]+>|«|\s)*)([a-záéíóúñ])/, (m, a, b) => a + b.toUpperCase());

/* Sustituciones exactas (texto que dejan las reglas → texto final) para los casos que las reglas no resuelven bien. Se aplican al final. */
/* Antes de las reglas: frases con contenido que las reglas borrarían enteras */
const PREVIAS = [
  ['Es un cambio de contexto sin cambio de proceso, la fila superior de la figura 9 de la sesión 4b.', 'Es un cambio de contexto sin cambio de proceso.'],
  ['Es el recuadro «¿Por qué no se pueden tener todos?» de la diapositiva 6, y el peso', 'El peso'],
  ['Es la única espera inicial de la figura 12, y por eso', 'Es la única espera inicial, y por eso'],
  ['Es exactamente la clase 1 de la figura 4 de la diapositiva 6, «no usada', 'Es exactamente la clase 1, «no usada'],
  ['Son mucho más baratos que los fallos de la figura 6 de la sesión 9b, que leen del disco.', 'Son mucho más baratos que los fallos que leen del disco.'],
  ['Es la idea de síncrona por fuera y asíncrona por dentro de la diapositiva 8 de la sesión 11b.', 'Es la idea de síncrona por fuera y asíncrona por dentro.'],
  ['Es el riesgo que la ficha de la sesión 5b del Tema 4 define, y el que corre SJF.', 'Es el riesgo que define el tema 4, y el que corre SJF.'],
  ['La sesión clasifica los estados', 'El tema clasifica los estados'],
];
const EXACTAS = [
  ['pero en este material «controlador» nombra siempre', 'pero en la asignatura «controlador» nombra siempre'],
  ['En un material antiguo aparece', 'En algunos textos antiguos aparece'],
  ['La web oficial cuenta además 30 cambios de contexto, porque', 'Si se cuentan también los cambios de contexto salen 30, porque'],
  ['La teoría califica de erratas las dos afirmaciones, que figuraban en el material de cursos anteriores.', 'Las dos afirmaciones son erratas.'],
  ['como hacía el material de cursos anteriores, es un error', 'como hacían algunos apuntes antiguos, es un error'],
  ['Unas 18 veces, como en el ejemplo de cursos anteriores.', 'Unas 18 veces, como en un ejemplo antiguo.'],
  ['El esquema, tomada de la figura', 'El esquema, tomado de la figura'],
  ['es el componente que la autoevaluación (A3) describe como generado en cada equipo, y por eso', 'es el componente que se genera en cada equipo, y por eso'],
  ['la imagen se sustituye entera —figura 5— y', 'la imagen se sustituye entera y'],
  [' (recuadro «¿Quién puede suspender?», cuyo diagrama reproduce la escena)', ''],
  ['que el tema 4 presentó en sus diapositivas 5 y 6.', 'que se vio en el tema 4.'],
  ['aparecería el problema de la teoría de esa sesión, que es otro asunto', 'aparecería el problema de la condición de carrera, que es otro asunto'],
  ['Toda esta sesión y la siguiente suponen que', 'Hasta las particiones dinámicas se supone que'],
  [' —la tabla de páginas y sus bits de permiso en las sesiones 8b y 9a—,', ' —la tabla de páginas y sus bits de permiso—,'],
  ['con la ironía que la propia diapositiva señala: reaparece', 'con una ironía: reaparece'],
  ['Esta sesión resuelve ese coste con la TLB', 'La TLB resuelve ese coste'],
  [', que las sesiones de este tema suponían que no existía.', ', que el tema 6 supone que no existe.'],
  ['Las sesiones del tema suponen que', 'El tema 6 supone que'],
  ['frente a las estrategias de colocación de la 8a. La obtención es la materia de esta sesión, y el reemplazo ocupa las sesiones 10a, 10b y 11a precisamente porque', 'frente a las estrategias de colocación de las particiones. La obtención de la página es lo primero, y el reemplazo ocupa mucho más precisamente porque'],
  ['La secuencia de esta sesión supone que', 'Esta secuencia supone que'],
  ['el algoritmo de reemplazo de esta sesión, y', 'el algoritmo de reemplazo, y'],
  ['El tema 10 lo dice en su diapositiva 8: un programa', 'Un programa'],
];

function limpia(s, tema) {
  if (typeof s !== 'string' || !s) return s;
  for (const [a, b] of PREVIAS) s = s.split(a).join(b);
  // 0) notas y paréntesis con recuadros: «(En las opciones, la «figura 8» es…)», «(franja del esquema y recuadro «…»)»
  s = s.replace(/\(En las opciones, (?:la )?«figura \d+»/g, '(En las opciones, «el esquema»');
  s = s.replace(/\s*\((?:franja de(?:l esquema| la figura(?: \d+)?) y |último )?recuadros? «[^»]*»(?:[^()]|\([^()]*\))*?\)/g, X);
  // 1) paréntesis que solo citan: «(diapositiva 12)», «(figura 13 de la sesión 2a)», «(véase la sesión 4b)»
  s = s.replace(new RegExp(String.raw`\s*\((?:v[eé]ase |ver |como en |en |lo dice |seg[uú]n )?(?:la |el |las |los )?` + CITA + String.raw`(?:[^()"'<>]{0,60})\)`, 'gi'), X);
  // 2) frase que solo cita: «Lo dice el recuadro «…».», «Es la definición de la diapositiva 4.», «Son los cuatro pasos de la figura 5.»
  s = s.replace(new RegExp(INI + String.raw`\s*(?:Lo|Es|Son|As[ií] lo)\b` + C + '{0,90}?' + String.raw`\b` + CITA2 + C + String.raw`{0,90}?\.(?=\s|$|<\/|["'])`, 'g'), m => /:/.test(m.replace(/«[^»]*»/g, '')) ? m : X);
  // 3) introducción que solo cita, con dos puntos: «La diapositiva 3 lo plantea con este mismo ejemplo: el …» → «El …»
  s = s.replace(new RegExp(INI + String.raw`(\s*)(?:El|La|Los|Las)\s+(?:[a-záéíóúñ«»\s]{0,40}?\s+de\s+la\s+)?` + CITA + String.raw`(?:\s\d+)?(?:\s+de la sesi[oó]n \d+[ab])?(?:\s+(?:lo|la|los|las|le|les))?\s+[a-záéíóúñ]+(?:\s+(?:así|expresamente|fila a fila|en \w+ filas|con este mismo ejemplo|bien|claramente|con claridad|a una pregunta|el paso \d))?:\s*(` + C + ')', 'g'), (m, sp, sig) => sp + may(sig));
  // 4) incisos: «Como dice la figura 13, …», «, como resume la figura 17 de la sesión 1b»
  s = s.replace(new RegExp(INI + String.raw`(\s*)(?:Como|Seg[uú]n)\s+(?:(?:lo\s+)?[a-záéíóúñ]+\s+)?(?:la|el|las|los)\s+` + CITA2 + String.raw`(?:\s\d+)?(?:\s+de la sesi[oó]n \d+[ab])?,\s*(` + C + ')', 'g'), (m, sp, sig) => sp + may(sig));
  s = s.replace(new RegExp(String.raw`,\s*(?:como|seg[uú]n|tal como)\s+(?:(?:lo\s+)?[a-záéíóúñ]+\s+)?(?:la|el|las|los)\s+` + CITA2 + String.raw`(?:\s\d+)?(?:\s+de la sesi[oó]n \d+[ab])?(?=[,.;:])`, 'g'), X);
  s = s.replace(/ que (?:recoge|usa|sigue|cita) la sesi[oó]n \d+[ab]\b/g, X);
  // 5) restos: «de la diapositiva 7» → nada; «la sesión 1b» → «el tema 1»; «la diapositiva» → «la teoría»; «la figura 5» → «el esquema»
  s = s.replace(/ (?:de|en) la diapositiva \d+(?: de la sesi[oó]n \d+[ab])?(?=[.,;:])/g, X);
  s = s.replace(/\b(de|en|a) la sesi[oó]n (\d+[ab])\b/gi, (m, p, k) => SES[k] ? (p.toLowerCase() === 'de' ? 'del' : p.toLowerCase() === 'a' ? 'al' : 'en el') + ' tema ' + SES[k] : m);
  s = s.replace(/\b([Ll])a sesi[oó]n (\d+[ab])\b/g, (m, l, k) => SES[k] ? (l === 'L' ? 'E' : 'e') + 'l tema ' + SES[k] : m);
  s = s.replace(/\b([Ll])a diapositiva(?: \d+)?\b/g, '$1a teoría').replace(/\b([Ll])as diapositivas(?: \d+(?: y \d+)?)?\b/g, '$1a teoría');
  s = s.replace(/\bEs (?:la figura|el recuadro «[^»]{1,90}») \d*;\s*c/g, 'C').replace(/\bLa figura \d+\b(?![-.]\d)/g, 'El esquema').replace(/\bLas figuras \d+(?: y \d+)?\b(?![-.]\d)/g, 'Los esquemas');
  s = s.replace(/\b(de|a|en|[Dd]e|A|En) la figura \d+\b(?![-.]\d)/g, (m, p) => ({ de: 'del', De: 'Del', a: 'al', A: 'Al', en: 'en el', En: 'En el' })[p] + ' esquema');
  s = s.replace(/\b(de|a|en|[Dd]e|A|En) las figuras \d+(?: y \d+)?\b(?![-.]\d)/g, (m, p) => ({ de: 'de los', De: 'De los', a: 'a los', A: 'A los', en: 'en los', En: 'En los' })[p] + ' esquemas');
  s = s.replace(/\bla figura \d+\b(?![-.]\d)/g, 'el esquema').replace(/\blas figuras \d+(?: y \d+)?\b(?![-.]\d)/g, 'los esquemas');
  // 6) piezas del material: «el monográfico» → «la ampliación», «la animación» → «el ejemplo», «el recuadro «…»» → «el apartado «…»», «la figura» → «el esquema»
  const ART = { el: 'la', El: 'La', del: 'de la', Del: 'De la', al: 'a la', Al: 'A la', este: 'esta', Este: 'Esta', ese: 'esa', otro: 'otra', Otro: 'Otra', un: 'una', su: 'su', primer: 'primera', 'último': 'última' };
  s = s.replace(/\b(el|El|del|Del|al|Al|este|Este|ese|otro|Otro|un|su|primer|último) monogr[aá]fico\b/g, (m, a) => ART[a] + ' ampliación').replace(/\bmonogr[aá]ficos\b/g, 'ampliaciones').replace(/\bmonogr[aá]fico\b/g, 'ampliación');
  const ART2 = { la: 'el', La: 'El', 'de la': 'del', 'De la': 'Del', 'a la': 'al', 'A la': 'Al', esta: 'este', Esta: 'Este', esa: 'ese', una: 'un', otra: 'otro', propia: 'propio', 'misma': 'mismo' };
  s = s.replace(/\b(la|La|de la|De la|a la|A la|esta|Esta|esa|una|otra|propia|misma) animaci[oó]n(?: oficial| de la asignatura)?\b/g, (m, a) => ART2[a] + ' ejemplo').replace(/\b(las|Las) animaciones\b/g, (m, a) => (a === 'Las' ? 'Los' : 'los') + ' ejemplos').replace(/\banimaci[oó]n oficial\b/g, 'ejemplo');
  s = s.replace(/\b(la|La|de la|De la|a la|A la|en la|En la|esta|Esta) figura\b(?! \d| de (?:Stallings|Tanenbaum|Silberschatz))/g, (m, a) => ({ la: 'el', La: 'El', 'de la': 'del', 'De la': 'Del', 'a la': 'al', 'A la': 'Al', 'en la': 'en el', 'En la': 'En el', esta: 'este', Esta: 'Este' })[a] + ' esquema');
  s = s.replace(/\b(el|El|del|al|último|un|los|Los|dos|del primer) recuadros?(?= «| final| de (?:contexto|definición|la conclusión|la teoría|Linux|la parte))/g, (m, a) => a + (/s$/.test(m) ? ' apartados' : ' apartado'));
  // la sesión de clase sin número → «la teoría»; la sesión de usuario (arranque, terminal) se queda
  s = s.replace(/(?<!(?:antes|gestor|l[ií]der|servicio|orden|inicio) de )(?<!(?:llega|llegado) a )(?<!(?:marcha|arrancado|servicios y|9,|y 9,|systemd y|hasta|\ba) )\b([Ll])a sesi[oó]n\b(?! (?:de usuario|gr[aá]fica|del terminal|de trabajo|remota|de Ubuntu|siguiente|anterior))/g, '$1a teoría');
  s = s.replace(/\b([Ll])a sesi[oó]n siguiente\b/g, (m, l) => (l === 'L' ? 'E' : 'e') + 'l apartado siguiente').replace(/\b([Tt])oda la teoría supone\b/g, '$1oda la teoría del tema supone');
  for (const [a, b] of EXACTAS) s = s.split(a).join(b);
  // «el material» (el de la asignatura) → «la teoría»
  s = s.replace(/\bdel material clásico\b/g, 'de los textos clásicos').replace(/\bVocabulario del material\b/g, 'Vocabulario de la asignatura')
    .replace(/\b([Dd])el material\b(?! (?:auxiliar|de (?:laboratorio|construcci)))/g, '$1e la teoría').replace(/\b([Ee])n el material\b/g, '$1n la teoría').replace(/\b([Ee])l material\b(?! (?:auxiliar|de (?:laboratorio|construcci)))/g, (m, e) => (e === 'E' ? 'L' : 'l') + 'a teoría');
  // espacios alrededor de lo borrado
  s = s.replace(/[ \t]*\u0001+[ \t]*(?=[.,;:)»]|<\/|$)/g, '').replace(/(^|[>(])[ \t]*\u0001+[ \t]*/g, '$1').replace(/[ \t]*\u0001+[ \t]*/g, ' ').replace(/<p>\s*<\/p>/g, '');
  return s;
}
module.exports = { limpia, PREVIAS, EXACTAS, SES };
