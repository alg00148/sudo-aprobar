/* u8.js — Práctica 08: Programación en shell. Ejecución condicional de órdenes */
(window.UNITS = window.UNITS || []).push({
id: 'u8', order: 8, n: 'P08', title: 'Shell scripts: ejecución condicional',
desc: 'if/then/elif/else/fi y el código de terminación, test y [ ] (espacios obligatorios), operadores de archivos (-r -x -h -f -d -s -e -O -G -nt -ot), numéricos (-eq -ne -gt -ge -lt -le) y de cadenas (-z -n = != \\< \\>), condiciones compuestas, [[ ]] con =~ y comodines, y los ejemplos, ejercicios y propuestas de la práctica.',
practiceDesc: 'Todos los formatos sobre if, test y [ ], operadores de archivos, números y cadenas, condiciones compuestas, [[ ]] y comprobación de argumentos.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l8-1', title: 'La estructura if - then - else', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'En bash, una orden que termina con código <code>0</code> en la condición de un <code>if</code>…', o: ['Es verdadera: se ejecuta la parte then', 'Es falsa: se ejecuta la parte else', 'Da error de sintaxis', 'Depende de la orden'], a: 0 },
 { k: 'learn', h: 'Palabras clave, no órdenes', b: `
<p>A veces un script debe ejecutar unas órdenes si se cumple una condición y otras si no: es la <b>ejecución condicional</b>. Para eso existe la estructura <code>if-then-else</code>, formada por <b>palabras clave</b> (reservadas) del intérprete:</p>
<pre class="code">$ type -a if
if es una palabra clave del intérprete de órdenes</pre>
<pre class="code">if orden_o_condición
then
    órdenes si es verdadera (código de terminación 0)
elif otra_condición        # opcional; puede repetirse
then
    órdenes si la otra condición es verdadera
else                       # opcional
    órdenes en cualquier otro caso
fi</pre>
<div class="key"><b>0 es verdadero</b>Si la orden de la condición termina con código <b>0</b> se ejecuta <code>then</code>; con cualquier otro código, <code>else</code>. Es el criterio <b>contrario</b> al de C o Java, donde el cero es falso.</div>
<p>La estructura empieza por <code>if</code> y termina por <code>fi</code> (if al revés). La condición puede ser <b>cualquier orden</b>: <code>if grep -q ana /etc/passwd</code> funciona, porque grep termina con 0 si encuentra algo.</p>` },
 { k: 'learn', h: 'Dónde va then', b: `
<p><code>then</code> va en la <b>línea siguiente</b> al <code>if</code>, o en la misma línea separada por <b>punto y coma</b>:</p>
<pre class="code">if [ \${#} -ne 2 ]; then
    echo "Faltan argumentos"
fi</pre>
<p>Sin el punto y coma, <code>then</code> se toma como un argumento más de la condición y se produce un <b>error de sintaxis</b>. El sangrado es opcional, pero hace el código mucho más legible.</p>
<div class="analogy"><b>Una palabra clave por línea</b>Si ves <code>if [ … ] then</code> o <code>… fi fi</code> en la misma línea, falta un salto de línea o un <code>;</code>. Escríbelos con cada palabra clave en su línea (o con <code>;</code>).</div>` },
 { k: 'demo', h: 'Código 0 = verdadero', setup: {}, cmds: ['type -a if', 'true; echo $?', 'false; echo $?', 'if true; then echo "then"; else echo "else"; fi', 'if false; then echo "then"; else echo "else"; fi', 'if grep -q alumno /etc/passwd; then echo "alumno existe"; fi', 'if ls /noexiste; then echo sí; else echo "ls falló con código $?"; fi'], notes: ['if es una palabra clave, no una orden.', 'true termina con 0.', 'false termina con 1.', 'Código 0 → then.', 'Código distinto de 0 → else.', 'Cualquier orden sirve de condición: grep -q no escribe nada, solo devuelve el código.', 'En else, $? aún guarda el código de ls (2).'] },
 { k: 'q', type: 'order', q: 'Ordena las palabras clave de un condicional completo.', items: ['if', 'then', 'elif', 'then', 'else', 'fi'] },
 { k: 'q', type: 'tf', q: 'En shell script, como en C, el valor 0 se interpreta como falso.', a: false, e: '<p>Al revés: código 0 = éxito = verdadero.</p>' },
 { k: 'q', type: 'multi', q: '¿Qué formas de escribir <code>then</code> son correctas?', o: ['En la línea siguiente al if', 'En la misma línea tras un punto y coma: if [ … ]; then', 'En la misma línea sin punto y coma: if [ … ] then', 'Después de fi'], a: [0, 1] },
 { k: 'q', type: 'mc', q: '¿Qué responde <code>type -a if</code>?', o: ['if es una palabra clave del intérprete de órdenes', 'if es una orden interna del intérprete de órdenes', 'if is /usr/bin/if', 'bash: type: if: no encontrado'], a: 0 },
 { k: 'term', task: 'Escribe en una sola línea un <code>if</code> que use <code>grep -q</code> para comprobar si el usuario <code>alumno</code> aparece en <code>/etc/passwd</code> y, si aparece, escriba <code>existe</code>.', setup: {}, checks: [{ t: 'cmd', re: '^if .*grep', l: 'Has usado if con grep como condición' }, { t: 'out', re: '^existe$', l: 'Ha escrito existe' }], hint: 'if orden; then echo existe; fi', sol: ['if grep -q alumno /etc/passwd; then echo existe; fi'] },
 { k: 'recap', points: ['if, then, elif, else y fi son palabras clave del intérprete.', 'Código de terminación 0 = verdadero → then; otro código → else (al revés que C o Java).', 'La condición puede ser cualquier orden (grep -q, ls…).', 'then en la línea siguiente o tras ;. Sin ;, error de sintaxis.', 'elif y else son opcionales; elif puede repetirse.'], feyn: 'Explica por qué if grep -q ana /etc/passwd funciona sin corchetes.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-2', title: 'test y [ ]: los espacios importan', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué pasa con <code>if [-d ${HOME}/bin]; then echo existe; fi</code>?', o: ['El intérprete busca una orden llamada [-d y no la encuentra', 'Escribe existe si ~/bin existe', 'No escribe nada', 'Crea el directorio ~/bin'], a: 0 },
 { k: 'learn', h: '[ es una orden', b: `
<p>Para comparar se usa <code>test</code> o <code>[</code>. Son <b>totalmente equivalentes</b> y los dos son órdenes <b>internas</b> de bash. Con <code>[</code> hay que cerrar con su pareja <code>]</code>, que es su <b>último argumento</b>.</p>
<p>Como <code>[</code> es una orden y lo de dentro son sus argumentos, los <b>espacios son obligatorios</b>:</p>
<div class="tbl"><table><tr><th>Escrito</th><th>Resultado</th></tr>
<tr><td><code>if [-d \${HOME}/bin]; …</code></td><td><code>[-d: no se encontró la orden</code>: busca una orden llamada «[-d»</td></tr>
<tr><td><code>if [ -d \${HOME}/bin]; …</code></td><td><code>bash: [: falta un \`]'</code>: el último argumento es «…/bin]», no «]»</td></tr>
<tr><td><code>if [ -d \${HOME}/bin ]; …</code></td><td><code>existe</code></td></tr></table></div>
<p>Las condiciones se construyen con valores, sustituciones de parámetros y operadores. Por ejemplo <code>[ -r "\${1}" ]</code> comprueba si el parámetro 1 es el nombre de un archivo que existe y se puede leer (<i>readable</i>).</p>
<div class="key"><b>test ≡ [</b><code>test -d /tmp</code> y <code>[ -d /tmp ]</code> hacen exactamente lo mismo. <code>type -a [</code> muestra que es una orden interna (y que también existe /usr/bin/[).</div>` },
 { k: 'demo', h: 'Espacios y corchetes', setup: { mk: [['bin', 'd']] }, cmds: ['if [-d ${HOME}/bin]; then echo existe; fi', 'if [ -d ${HOME}/bin]; then echo existe; fi', 'if [ -d ${HOME}/bin ]; then echo existe; fi', 'test -d ${HOME}/bin; echo $?', '[ -d ${HOME}/bin ]; echo $?', '[ -d /noexiste ]; echo $?', 'type -a ['], fail: [0], notes: ['Sin espacio tras [: busca la orden «[-d» (en el aula: «[-d: no se encontró la orden»).','Sin espacio antes de ]: falta el último argumento.', 'Con los espacios funciona.', 'test es la misma orden.', 'El código 0 indica verdadero.', 'Falso: código 1.', '[ es una orden interna.'] },
 { k: 'q', type: 'match', q: 'Empareja cada línea con lo que ocurre.', pairs: [['[-d ~/bin ]', '[-d: orden no encontrada'], ['[ -d ~/bin]', 'bash: [: falta un `]\''], ['[ -d ~/bin ]', 'se evalúa la condición'], ['test -d ~/bin', 'equivale a [ -d ~/bin ]']] },
 { k: 'q', type: 'tf', q: '<code>test</code> y <code>[</code> son órdenes equivalentes e internas de bash.', a: true },
 { k: 'q', type: 'mc', q: '¿Qué comprueba <code>[ -r "${1}" ]</code>?', o: ['Que el parámetro 1 es un archivo que existe y tiene permiso de lectura', 'Que el parámetro 1 no está vacío', 'Que el script tiene un argumento', 'Que el archivo se puede borrar'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe con <code>test</code> (sin corchetes) la condición que comprueba si <code>/tmp</code> es un directorio.', a: ['test -d /tmp/?'], s: 'test -d /tmp' },
 { k: 'term', task: 'El script <code>roto.sh</code> debería escribir <code>existe</code> porque <code>~/bin</code> existe, pero tiene la condición mal escrita. Arréglalo (con nano o reescribiéndolo) y ejecútalo.', setup: { mk: [['bin', 'd'], ['roto.sh', 'f', 0o775, '#!/bin/bash\nif [-d ${HOME}/bin]; then echo existe; fi\n']] }, checks: [{ t: 'data', p: 'roto.sh', re: '\\[ -d "?\\$\\{?HOME\\}?/bin"? \\]', l: 'La condición tiene los espacios correctos' }, { t: 'out', re: '^existe$', l: 'Al ejecutarlo escribe existe' }], hint: 'Un espacio después de [ y otro antes de ].', sol: ["echo '#!/bin/bash' > roto.sh", "echo 'if [ -d ${HOME}/bin ]; then echo existe; fi' >> roto.sh", './roto.sh'] },
 { k: 'trap', b: '<code>if [ -d $DIR]</code> parece correcto. <b>No lo es</b>: falta el espacio antes de <code>]</code> y bash responde <code>[: falta un `]\'</code>. Lo correcto es <code>if [ -d "$DIR" ]</code>.' },
 { k: 'recap', points: ['test y [ son la misma orden interna; [ necesita ] como último argumento.', 'Espacio obligatorio tras [ y antes de ].', '[-d …: no se encontró la orden «[-d». [ -d …]: falta un `]\'.', '[ -r "${1}" ]: el parámetro 1 existe y se puede leer.'], feyn: 'Explica por qué [ necesita espacios si fuera una orden como ls.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-3', title: 'Operadores para archivos', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Un enlace simbólico apunta a un fichero que ya no existe. ¿Qué dan <code>[ -h enlace ]</code> y <code>[ -e enlace ]</code>?', o: ['-h verdadero, -e falso', 'Los dos verdaderos', 'Los dos falsos', '-h falso, -e verdadero'], a: 0 },
 { k: 'learn', h: 'Los once operadores', b: `
<p>Los <b>nueve primeros son unarios</b> (<code>[ operador archivo ]</code>) y los <b>dos últimos, binarios</b> (<code>[ archivo1 operador archivo2 ]</code>):</p>
<div class="tbl"><table><tr><th>Op.</th><th>De</th><th>Verdadero si el archivo…</th></tr>
<tr><td><code>-r</code></td><td>Readable</td><td>existe y tiene permiso de lectura</td></tr>
<tr><td><code>-x</code></td><td>eXecutable</td><td>existe y es ejecutable</td></tr>
<tr><td><code>-h</code> / <code>-L</code></td><td>symbolic link</td><td>existe y es un enlace simbólico. Con un enlace <b>roto</b>, -h es verdadero y -e falso</td></tr>
<tr><td><code>-f</code></td><td>regular File</td><td>existe y es un fichero regular (ni directorio ni especial)</td></tr>
<tr><td><code>-d</code></td><td>Directory</td><td>existe y es un directorio</td></tr>
<tr><td><code>-s</code></td><td>Size</td><td>existe y no está vacío (tamaño &gt; 0)</td></tr>
<tr><td><code>-e</code></td><td>Exists</td><td>existe</td></tr>
<tr><td><code>-O</code></td><td>Owned</td><td>es propiedad de quien ejecuta el script (letra <b>O</b> mayúscula, no un cero)</td></tr>
<tr><td><code>-G</code></td><td>Group owned</td><td>pertenece al grupo de quien ejecuta el script</td></tr>
<tr><td><code>a -nt b</code></td><td>Newer Than</td><td>a tiene fecha de modificación más reciente que b</td></tr>
<tr><td><code>a -ot b</code></td><td>Older Than</td><td>a tiene fecha de modificación más antigua que b</td></tr></table></div>
<div class="analogy"><b>¿Por qué h?</b>Según la práctica, cuando se crearon las primeras herramientas, la <code>l</code> ya se usaba para otras cosas y se asoció la <code>h</code> a la familia de los enlaces (hard/soft).</div>` },
 { k: 'demo', h: 'Probando operadores', setup: { mk: [['vacio', 'f', 0o664, ''], ['lleno', 'f', 0o664, 'hola\n'], ['guion.sh', 'f', 0o775, '#!/bin/bash\n'], ['roto', 'l', 0o777, '/no/existe']] }, cmds: ['[ -f lleno ]; echo $?', '[ -d lleno ]; echo $?', '[ -s vacio ]; echo $?', '[ -s lleno ]; echo $?', '[ -x guion.sh ]; echo $?', '[ -h roto ]; echo $?', '[ -e roto ]; echo $?', '[ -O lleno ]; echo $?', '[ -O /etc/passwd ]; echo $?', 'touch nuevo', '[ nuevo -nt lleno ]; echo $?', '[ -r /etc/shadow ]; echo $?'], notes: ['Fichero regular: 0.', 'No es un directorio: 1.', 'Vacío: -s falso.', 'Con contenido: -s verdadero.', 'Tiene permiso x.', 'Es un enlace simbólico aunque esté roto.', 'Pero su destino no existe.', 'lleno es tuyo.', '/etc/passwd es de root.', '', 'nuevo se modificó después.', 'shadow solo lo puede leer root.'] },
 { k: 'q', type: 'match', q: 'Empareja cada operador con su significado.', pairs: [['-f', 'fichero regular'], ['-d', 'directorio'], ['-s', 'existe y no está vacío'], ['-h', 'enlace simbólico'], ['-O', 'propiedad de quien ejecuta el script']] },
 { k: 'q', type: 'mc', q: '¿Qué operador comprueba que <code>a</code> se modificó después que <code>b</code>?', o: ['[ a -nt b ]', '[ a -ot b ]', '[ a -gt b ]', '[ a -ef b ]'], a: 0 },
 { k: 'q', type: 'tf', q: 'En <code>-O</code>, el carácter es un cero.', a: false, e: '<p>Es la letra O mayúscula (Owned).</p>' },
 { k: 'q', type: 'multi', q: '¿Qué operadores son verdaderos para un directorio vacío tuyo, con permisos rwx?', o: ['-d', '-e', '-x', '-f', '-h'], a: [0, 1, 2], e: '<p>Un directorio no es un fichero regular (-f) ni un enlace (-h). En un directorio, x significa que se puede atravesar.</p>' },
 { k: 'q', type: 'mc', q: 'En la tabla de operadores de archivos de la práctica, ¿cuántos son binarios?', o: ['2 (-nt y -ot)', '9', 'Ninguno', '11'], a: 0, e: 'En la tabla de la práctica sólo -nt y -ot comparan dos archivos. bash tiene un tercero que la práctica no recoge: -ef (los dos nombres son el mismo archivo, por ejemplo un enlace duro).' },
 { k: 'term', task: 'En tu carpeta hay un enlace llamado <code>enlace</code>. Escribe una condición compuesta que escriba <code>roto</code> si es un enlace simbólico <b>y</b> su destino <b>no</b> existe.', setup: { mk: [['enlace', 'l', 0o777, 'documento_borrado.txt']] }, checks: [{ t: 'cmd', re: '-[hL] ', l: 'Has usado -h (o -L)' }, { t: 'cmd', re: '! -e|-e .*\\|\\|', l: 'Has comprobado que no existe' }, { t: 'out', re: '^roto$', l: 'Ha escrito roto' }], hint: '[ -h enlace ] && [ ! -e enlace ] && echo roto', sol: ['if [ -h enlace ] && [ ! -e enlace ]; then echo roto; fi'] },
 { k: 'recap', points: ['Unarios: -r -x -h/-L -f -d -s -e -O -G. Binarios: -nt -ot.', '-f fichero regular; -d directorio; -s no vacío; -e existe.', 'Enlace roto: -h verdadero, -e falso.', '-O (letra O) dueño = quien ejecuta; -G grupo de quien ejecuta.', 'a -nt b: a más reciente; a -ot b: a más antiguo.'], feyn: 'Explica por qué un enlace roto da -h verdadero y -e falso.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-4', title: 'Operadores para números', min: 6, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué devuelve <code>[ 5 -eq 05 ]</code>?', o: ['Verdadero: como números son iguales', 'Falso: las cadenas son distintas', 'Error de sintaxis', 'Depende del idioma'], a: 0 },
 { k: 'learn', h: 'Seis operadores binarios', b: `
<div class="tbl"><table><tr><th>Op.</th><th>De</th><th>Verdadero si…</th></tr>
<tr><td><code>-eq</code></td><td>equal</td><td>los dos números son iguales</td></tr>
<tr><td><code>-ne</code></td><td>not equal</td><td>son distintos</td></tr>
<tr><td><code>-ge</code></td><td>greater or equal</td><td>el primero es mayor o igual</td></tr>
<tr><td><code>-gt</code></td><td>greater than</td><td>el primero es mayor estricto</td></tr>
<tr><td><code>-le</code></td><td>less or equal</td><td>el primero es menor o igual</td></tr>
<tr><td><code>-lt</code></td><td>less than</td><td>el primero es menor estricto</td></tr></table></div>
<p>Todos son <b>binarios</b>: <code>[ n1 -gt n2 ]</code>, con un número a cada lado. Comparan como <b>enteros</b>, así que <code>5 -eq 05</code> es verdadero; con <code>=</code> se compararían como texto y sería falso.</p>
<div class="key"><b>Si no es un número</b><code>[ 1 -eq a ]</code> → <code>bash: [: a: se esperaba una expresión entera</code> y código 2.</div>` },
 { k: 'demo', h: 'Números y texto', setup: {}, cmds: ['[ 5 -eq 05 ]; echo $?', '[ 5 = 05 ]; echo $?', '[ 3 -gt 10 ]; echo $?', '[ 3 -lt 10 ]; echo $?', '[ 10 -ge 10 ]; echo $?', '[ 1 -eq a ]; echo $?', 'n=7; if [ $n -ne 0 ]; then echo "distinto de cero"; fi'], notes: ['Como enteros, iguales.', 'Como cadenas, distintas.', '3 no es mayor que 10.', '', 'Igual cuenta para -ge.', 'a no es un entero: error y código 2.', ''] },
 { k: 'q', type: 'match', q: 'Empareja cada operador con su significado.', pairs: [['-eq', 'igual'], ['-ne', 'distinto'], ['-gt', 'mayor estricto'], ['-ge', 'mayor o igual'], ['-lt', 'menor estricto'], ['-le', 'menor o igual']] },
 { k: 'q', type: 'mc', q: '¿Qué condición comprueba que el script NO ha recibido exactamente 2 argumentos?', o: ['[ ${#} -ne 2 ]', '[ ${#} -eq 2 ]', '[ ${#} -gt 2 ]', '[ ${#} != -2 ]'], a: 0 },
 { k: 'q', type: 'tf', q: '<code>[ ${#} -ne 2 ]</code> y <code>[ ! ${#} -eq 2 ]</code> comprueban lo mismo.', a: true },
 { k: 'q', type: 'fill', q: 'Completa la condición «entre 2 y 4 argumentos».', blanks: [{ l: '[ ${#} ___ 2 ]', a: ['-ge'], s: '-ge' }, { l: '[ ${#} ___ 4 ]', a: ['-le'], s: '-le' }] },
 { k: 'term', task: 'Crea la variable <code>n</code> con el valor <code>17</code> y escribe un <code>if</code> que escriba <code>menor</code> si n es menor que 18 y <code>mayor</code> en otro caso.', setup: {}, checks: [{ t: 'cmd', re: '^n=17', l: 'Has creado n=17' }, { t: 'cmd', re: '-(lt|le|ge|gt) ', l: 'Has usado un operador numérico' }, { t: 'out', re: '^menor$', l: 'Ha escrito menor' }], hint: 'if [ $n -lt 18 ]; then …; else …; fi', sol: ['n=17', 'if [ $n -lt 18 ]; then echo menor; else echo mayor; fi'] },
 { k: 'trap', b: 'Hay tablas de operadores numéricos con una columna «Equivalente» que pone <code>==</code> y <code>&gt;</code>. Dentro de <code>[ ]</code> eso <b>no</b> son comparaciones numéricas: <code>==</code> compara cadenas y <code>&gt;</code> sin barra es una <b>redirección</b>. Para números usa siempre -eq, -gt, etc.' },
 { k: 'recap', points: ['Numéricos, todos binarios: -eq -ne -gt -ge -lt -le.', 'Comparan como enteros: 5 -eq 05 es verdadero; 5 = 05 es falso.', 'Si un operando no es entero: «se esperaba una expresión entera».', '[ ${#} -ne 2 ] ≡ [ ! ${#} -eq 2 ].'], feyn: 'Explica la diferencia entre [ 5 -eq 05 ] y [ 5 = 05 ].' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-5', title: 'Operadores para cadenas', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué hace <code>[ 3 &gt; 10 ]</code> (sin barra invertida)?', o: ['Redirige la salida de [ 3 ] a un fichero llamado 10 y devuelve verdadero', 'Compara 3 y 10 como números', 'Compara 3 y 10 como cadenas', 'Da un error de sintaxis'], a: 0 },
 { k: 'learn', h: 'Seis operadores', b: `
<p>Los <b>dos primeros son unarios</b> y los <b>cuatro últimos, binarios</b>. Hay que dejar espacios a ambos lados de cada operador.</p>
<div class="tbl"><table><tr><th>Op.</th><th>Verdadero si…</th></tr>
<tr><td><code>-z cad</code></td><td>la cadena tiene longitud cero (vacía)</td></tr>
<tr><td><code>-n cad</code></td><td>la longitud es mayor que cero (no vacía)</td></tr>
<tr><td><code>a = b</code></td><td>las cadenas son iguales</td></tr>
<tr><td><code>a != b</code></td><td>son distintas</td></tr>
<tr><td><code>a \\&lt; b</code></td><td>a es menor que b: comparación <b>lexicográfica</b>, carácter a carácter («adiós» &lt; «hola»)</td></tr>
<tr><td><code>a \\&gt; b</code></td><td>a es mayor que b</td></tr></table></div>
<div class="key"><b>&lt; y &gt; son también redirecciones</b>Dentro de <code>[ ]</code> se escriben con barra invertida: <code>\\&lt;</code> y <code>\\&gt;</code>. Dentro de <code>[[ ]]</code>, sin ella.</div>
<div class="key"><b>El orden depende del idioma</b>En <code>es_ES.UTF-8</code>, «Zorro» va <b>detrás</b> de «abeja» (orden de diccionario). Con <code>LC_ALL=C</code> va <b>delante</b>, porque las mayúsculas se ordenan antes que las minúsculas.</div>` },
 { k: 'demo', h: 'Cadenas, vacías y orden', setup: {}, cmds: ['[ -z "" ]; echo $?', 'v=hola; [ -n "$v" ]; echo $?', '[ "abc" = "abc" ]; echo $?', '[ adiós \\< hola ]; echo $?', '[ 3 > 10 ]; echo $?', 'ls', '[[ Zorro > abeja ]]; echo $?', 'LC_ALL=C', '[[ Zorro > abeja ]]; echo $?', 'unset LC_ALL'], notes: ['Vacía: -z verdadero.', 'No vacía: -n verdadero.', 'Iguales.', 'adiós va antes que hola.', 'Sin barra, > redirige: se crea un fichero llamado 10.', 'Ahí está el fichero 10.', 'En español, Zorro va detrás de abeja.', 'Ordenación C: mayúsculas primero.', 'Ahora Zorro va delante.', ''] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['-z', 'cadena vacía'], ['-n', 'cadena no vacía'], ['=', 'cadenas iguales'], ['!=', 'cadenas distintas'], ['\\<', 'menor lexicográficamente dentro de [ ]']] },
 { k: 'q', type: 'mc', q: '¿Cómo se escribe «a menor que b» como cadenas dentro de corchetes simples?', o: ['[ "$a" \\< "$b" ]', '[ "$a" < "$b" ]', '[ "$a" -lt "$b" ]', '[ "$a" << "$b" ]'], a: 0 },
 { k: 'q', type: 'tf', q: 'Con <code>LC_ALL=C</code>, «Zorro» va antes que «abeja».', a: true, e: '<p>En C se ordena por código: las mayúsculas van antes que las minúsculas.</p>' },
 { k: 'q', type: 'mc', q: '<code>x=</code> (vacía). ¿Qué devuelve <code>[ -n $x ]</code> sin comillas?', o: ['Verdadero: queda [ -n ], que comprueba si «-n» no está vacía', 'Falso, porque x está vacía', 'Error de sintaxis', 'Depende del idioma'], a: 0, e: '<p>Sin comillas $x desaparece y [ recibe un único argumento, «-n», que no es vacío. Por eso hay que poner las variables entre comillas: [ -n "$x" ] da falso.</p>' },
 { k: 'term', task: 'Comprueba con <b>corchetes simples</b> si la cadena <code>adiós</code> va antes que <code>hola</code> y, si es así, escribe <code>antes</code>.', setup: {}, checks: [{ t: 'cmd', re: '^(if )?\\[ .*\\\\< .*\\]', l: 'Has usado [ ] con \\<' }, { t: 'out', re: '^antes$', l: 'Ha escrito antes' }], hint: 'Dentro de [ ] el < va con barra invertida.', sol: ['[ adiós \\< hola ] && echo antes'] },
 { k: 'trap', b: 'Se suele decir que <code>&lt;</code> y <code>&gt;</code> «requieren [[ ]]». No es así: con corchetes simples funcionan si se escriben <code>\\&lt;</code> y <code>\\&gt;</code>. Lo que no funciona es ponerlos <b>sin barra</b> en [ ]: eso es una redirección.' },
 { k: 'recap', points: ['-z vacía · -n no vacía (unarios).', '= iguales · != distintas · \\< \\> orden lexicográfico (binarios).', 'En [ ] < y > van con barra; en [[ ]], sin ella.', 'Sin barra, > en [ ] redirige y crea un fichero.', 'El orden depende del idioma: es_ES (diccionario) frente a LC_ALL=C (mayúsculas primero).'], feyn: 'Explica qué pasa realmente con [ 3 > 10 ].' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-6', title: 'Condiciones compuestas y [[ ]]', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>r=sí; [[ $r =~ ^s(i)?$ ]] && echo vale || echo no</code>?', o: ['no: la í con tilde no casa con i', 'vale', 'Un error de sintaxis', 'Nada'], a: 0 },
 { k: 'learn', h: '&&, || y !', b: `
<p>Para comprobar varias cosas a la vez se separan condiciones simples con <code>&&</code> (y) y <code>||</code> (o):</p>
<pre class="code">[ -r "\${file}" ] && [ -x "\${file}" ]</pre>
<p>El operador unario <code>!</code> niega una condición: <code>[ ! -e "\${1}" ]</code> es verdadero si el archivo <b>no</b> existe.</p>` },
 { k: 'learn', h: 'Los dobles corchetes', b: `
<p><code>[[ ]]</code> es una mejora de los corchetes simples en algunas situaciones:</p>
<ul><li><b>No hacen falta comillas</b> en las variables: trabaja bien con los espacios. <code>[ -f "\${file}" ]</code> equivale a <code>[[ -f \${file} ]]</code>.</li>
<li>Dentro se pueden usar <code>||</code>, <code>&&</code>, y <code>&lt;</code> <code>&gt;</code> sin barra para comparar cadenas.</li>
<li><code>=~</code> compara con una <b>expresión regular</b>: <code>[[ \${respuesta} =~ ^s(i)?$ ]]</code> es verdadero solo para «s» o «si» exactos. No casa con «sí» (con tilde), « s » (con espacios), «no» ni «siempre».</li>
<li>Con <code>==</code> se pueden usar <b>comodines</b>: <code>[[ abc == a* ]]</code> es verdadero (a seguida de cualquier cosa). Entre comillas, el comodín pierde su significado.</li></ul>
<div class="key"><b>¿Por qué seguir usando [ ?</b>Por <b>compatibilidad</b>: <code>[[</code> es una extensión de bash que no existe en <code>sh</code>. En Ubuntu, sh es <b>dash</b>, y un guion con <code>#!/bin/sh</code> que use [[ termina con <code>[[: not found</code>. Con <code>#!/bin/bash</code> se puede usar sin problemas.</div>` },
 { k: 'demo', h: 'Probando [[ ]]', setup: { mk: [['mi fichero', 'f', 0o664, 'x\n'], ['viejo.sh', 'f', 0o775, '#!/bin/sh\nif [[ a == a ]]; then echo si; fi\n']] }, cmds: ['f="mi fichero"', '[ -f $f ]; echo $?', '[ -f "$f" ]; echo $?', '[[ -f $f ]]; echo $?', 'r=si; [[ $r =~ ^s(i)?$ ]] && echo vale', 'r=siempre; [[ $r =~ ^s(i)?$ ]] || echo no', '[[ abc == a* ]]; echo $?', '[[ abc == "a*" ]]; echo $?', '[[ 3 -gt 1 && -e "$f" ]]; echo $?', './viejo.sh'], notes: ['', 'Sin comillas, [ recibe «-f mi fichero»: error.', 'Con comillas funciona.', '[[ no necesita comillas.', 's o si exactos.', 'siempre no casa: hay más letras tras la i.', 'Comodín: a seguida de cualquier cosa.', 'Entre comillas es literal.', '&& dentro de [[ ]].', 'Con #!/bin/sh se ejecuta con dash, que no conoce [[.'] },
 { k: 'q', type: 'multi', q: '¿Qué valores de <code>r</code> hacen verdadera <code>[[ $r =~ ^s(i)?$ ]]</code>?', o: ['s', 'si', 'sí', 'siempre', 'no'], a: [0, 1] },
 { k: 'q', type: 'mc', q: '¿Qué ventaja NO es de <code>[[ ]]</code> frente a <code>[ ]</code>?', o: ['Funciona en cualquier shell, incluido sh (dash)', 'No necesita comillas en las variables', 'Admite =~ con expresiones regulares', 'Admite < y > sin barra'], a: 0 },
 { k: 'q', type: 'tf', q: 'Un guion con <code>#!/bin/sh</code> en Ubuntu puede usar <code>[[ ]]</code> sin problemas.', a: false, e: '<p>sh es dash: «[[: not found».</p>' },
 { k: 'q', type: 'mc', q: '¿Qué devuelve <code>[[ abc == a* ]]</code>?', o: ['Verdadero', 'Falso', 'Error', 'Depende de los ficheros del directorio'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la condición compuesta con corchetes simples que comprueba que <code>$file</code> se puede leer <b>y</b> ejecutar.', a: ['\\[ -r "\\$\\{?file\\}?" \\] && \\[ -x "\\$\\{?file\\}?" \\]', '\\[ -x "\\$\\{?file\\}?" \\] && \\[ -r "\\$\\{?file\\}?" \\]'], s: '[ -r "${file}" ] && [ -x "${file}" ]' },
 { k: 'term', task: 'Crea la variable <code>resp</code> con el valor <code>si</code> y usa <code>[[ ]]</code> con <code>=~</code> para escribir <code>afirmativo</code> si resp es «s» o «si».', setup: {}, checks: [{ t: 'cmd', re: '^resp="?si"?', l: 'Has creado resp=si' }, { t: 'cmd', re: '\\[\\[ .*=~ .*\\]\\]', l: 'Has usado [[ … =~ … ]]' }, { t: 'out', re: '^afirmativo$', l: 'Ha escrito afirmativo' }], hint: '[[ $resp =~ ^s(i)?$ ]] && echo afirmativo', sol: ['resp=si', '[[ $resp =~ ^s(i)?$ ]] && echo afirmativo'] },
 { k: 'recap', points: ['[ c1 ] && [ c2 ]: las dos; [ c1 ] || [ c2 ]: alguna; ! niega.', '[[ ]]: sin comillas, con && || < > dentro.', '=~ expresión regular: ^s(i)?$ solo casa con s o si.', '== con comodines: [[ abc == a* ]]; entre comillas es literal.', '[[ es de bash: con #!/bin/sh (dash) da «[[: not found».'], feyn: 'Explica por qué ^s(i)?$ no acepta «siempre».' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-7', title: 'Comprobar argumentos, archivos y cadenas', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Por qué un script que necesita argumentos debe comprobar <code>${#}</code>?', o: ['Porque un parámetro que no existe se sustituye por la cadena vacía y puede causar errores', 'Porque si no, bash no ejecuta el script', 'Porque $# es obligatorio', 'Para que el script vaya más rápido'], a: 0 },
 { k: 'learn', h: '¿Se han pasado dos argumentos?', b: `
<pre class="code">#!/bin/bash
# Autor: Francisco de Asís Conde Rodríguez
# Descripción: Comprueba si al script se le han pasado
#              justamente dos argumentos.
if [ ! \${#} -eq 2 ]
then
    echo "Error, se han pasado \${#} argumento(s)"
fi</pre>
<p><code>#</code> contiene el número de parámetros posicionales, así que comprobando si es distinto de 2 sabemos si el script ha recibido justo dos argumentos. Es importante porque <b>un parámetro que no existe se sustituye siempre por la cadena vacía</b>.</p>` },
 { k: 'learn', h: '¿Existe y es ejecutable en ~/bin?', b: `
<pre class="code">#!/bin/bash
if [ \${#} -ne 1 ]
then
    echo "Error. Se debe pasar un argumento"
    exit 1
fi
if [ ! -e "\${HOME}/bin/\${1}" ]
then
    echo "No existe el script: \${1}"
else
    if [ ! -x "\${HOME}/bin/\${1}" ]
    then
        echo "\${1} no es un ejecutable"
    fi
fi</pre>
<ul><li><code>exit 1</code> termina el script con código 1 (error).</li>
<li><code>HOME</code> contiene la ruta del directorio base de quien ejecuta el script.</li>
<li><b>Llaves</b>: necesarias cuando tras el nombre viene un carácter que podría formar parte de él (letra, dígito o _): <code>\${v}_x</code>. Aquí no hacen falta, porque la barra no puede formar parte de un nombre: <code>$HOME/bin/$1</code> funciona igual.</li>
<li><b>Comillas</b>: sí son necesarias; sin ellas, un nombre con espacios rompe la condición.</li></ul>` },
 { k: 'learn', h: '¿Son distintos los dos argumentos?', b: `
<pre class="code">#!/bin/bash
if [ \${#} -ne 2 ]
then
    echo "Error. No se han dado dos argumentos"
else
    if [ "\${1}" = "\${2}" ]
    then
        echo "Error. Los argumentos son iguales"
    fi
fi</pre>
<p>En shell script todo se trata como cadena salvo que se indique lo contrario. Esta comprobación sirve, por ejemplo, antes de renombrar un archivo: si el nombre viejo y el nuevo son iguales, no se debe ejecutar mv.</p>` },
 { k: 'demo', h: 'Los ejemplos en directo', setup: { mk: [['dosargs.sh', 'f', 0o775, '#!/bin/bash\nif [ ! ${#} -eq 2 ]\nthen\n    echo "Error, se han pasado ${#} argumento(s)"\nfi\n'], ['enbin.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 1 ]\nthen\n    echo "Error. Se debe pasar un argumento"\n    exit 1\nfi\nif [ ! -e "${HOME}/bin/${1}" ]\nthen\n    echo "No existe el script: ${1}"\nelse\n    if [ ! -x "${HOME}/bin/${1}" ]\n    then\n        echo "${1} no es un ejecutable"\n    fi\nfi\n'], ['bin', 'd'], ['bin/hola.sh', 'f', 0o775, '#!/bin/bash\necho hola\n'], ['bin/notas.txt', 'f', 0o664, 'x\n']] }, cmds: ['./dosargs.sh uno', './dosargs.sh uno dos', './enbin.sh; echo "código $?"', './enbin.sh adios.sh', './enbin.sh notas.txt', './enbin.sh hola.sh; echo "código $?"'], notes: ['Un argumento: error.', 'Dos: no dice nada.', 'exit 1 deja el código 1.', 'No está en ~/bin.', 'Existe pero no es ejecutable.', 'Existe y es ejecutable: no dice nada, código 0.'] },
 { k: 'q', type: 'mc', q: '¿Qué hace <code>exit 1</code> en un script?', o: ['Termina el script con código de terminación 1', 'Sale de la sesión', 'Vuelve a la primera línea', 'Salta al siguiente if'], a: 0 },
 { k: 'q', type: 'multi', q: '¿En qué casos son necesarias las llaves?', o: ['${v}_x', '${1}0 (parámetro 1 seguido de un 0)', '${10}', '$HOME/bin', '"$1"'], a: [0, 1, 2], e: '<p>Cuando lo que sigue podría formar parte del nombre (letra, dígito o _) y para posicionales de más de un dígito. La barra o las comillas cortan el nombre.</p>' },
 { k: 'q', type: 'tf', q: 'En <code>[ ! -e "${HOME}/bin/${1}" ]</code> se pueden quitar las comillas sin riesgo.', a: false, e: '<p>Sin comillas, un nombre con espacios llega a [ como varios argumentos y la condición se rompe.</p>' },
 { k: 'q', type: 'mc', q: '¿Qué condición comprueba que los dos argumentos son iguales?', o: ['[ "${1}" = "${2}" ]', '[ ${1} -eq ${2} ]', '[ "${1}" == ${2} ]]', '[ "$1" != "$2" ]'], a: 0, e: '<p>Son cadenas: =. -eq solo serviría para números.</p>' },
 { k: 'term', task: 'Escribe <code>dosargs.sh</code> (con shebang) que, si no recibe exactamente 2 argumentos, escriba <code>Error, se han pasado N argumento(s)</code> con N el número recibido. Hazlo ejecutable y pruébalo con <b>un</b> solo argumento.', setup: {}, checks: [{ t: 'data', p: 'dosargs.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene shebang' }, { t: 'data', p: 'dosargs.sh', re: 'if \\[ .*\\$\\{?#\\}? ', l: 'Comprueba ${#} en un if' }, { t: 'out', re: '^Error, se han pasado 1 argumento\\(s\\)$', l: 'Con un argumento da el error' }], hint: 'if [ ${#} -ne 2 ]; then echo "Error, se han pasado ${#} argumento(s)"; fi', sol: ["echo '#!/bin/bash' > dosargs.sh", "echo 'if [ ${#} -ne 2 ]; then echo \"Error, se han pasado ${#} argumento(s)\"; fi' >> dosargs.sh", 'chmod +x dosargs.sh', './dosargs.sh uno'] },
 { k: 'recap', points: ['Comprueba siempre ${#}: un parámetro inexistente es la cadena vacía.', 'exit 1 termina el script con código de error.', '${HOME}: directorio base de quien ejecuta el script.', 'Llaves si sigue letra, dígito o _; comillas siempre en rutas y nombres.', 'Comparar argumentos como cadenas: [ "${1}" = "${2}" ].'], feyn: 'Explica qué hace el script de ~/bin cuando el fichero existe pero no es ejecutable.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-8', title: 'Números y expresiones: triangulo.sh', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué valores hacen verdadera <code>[[ "${v}" =~ ^[0-9]+$ ]]</code>?', o: ['Solo cadenas formadas por uno o más dígitos', 'Cualquier cadena que contenga un dígito', 'Los números negativos', 'La cadena vacía'], a: 0 },
 { k: 'learn', h: '¿Es un número?', b: `
<pre class="code">[[ "\${variable}" =~ ^[0-9]+$ ]]</pre>
<p>Entre el comienzo (<code>^</code>) y el final (<code>$</code>) hay <b>una o más</b> veces (<code>+</code>) un carácter del rango 0 a 9 (<code>[0-9]</code>). Es verdadero si todos los caracteres son dígitos y falso si alguno no lo es (ni <code>-3</code> ni <code>3.5</code> ni la cadena vacía pasan).</p>` },
 { k: 'learn', h: 'triangulo.sh', b: `
<pre class="code">#!/bin/bash
# Autor/a: Lina García Cabrera
# Descripción: Tipo de triángulo: EQUILÁTERO, ISÓSCELES o ESCALENO.
if [ \${#} -ne 3 ]
then
    echo "No has pasado 3 argumentos."
    echo "Sintaxis: \${0} lado1 lado2 lado3"
else
    if [[ "\${1}" =~ ^[0-9]+$ && "\${2}" =~ ^[0-9]+$ && "\${3}" =~ ^[0-9]+$ ]]
    then
        if [ \${1} -eq \${2} ] && [ \${2} -eq \${3} ] && [ \${1} -eq \${3} ]
        then
            echo "El triángulo es EQUILÁTERO"
        elif [ \${1} -eq \${2} ] || [ \${2} -eq \${3} ] || [ \${1} -eq \${3} ]
        then
            echo "El triángulo es ISÓSCELES"
        else
            echo "El triángulo es ESCALENO"
        fi
    else
        echo "Alguno de los argumentos no es un número"
        echo "Sintaxis: \${0} lado1 lado2 lado3"
    fi
fi</pre>
<ul><li>Primero el número de argumentos, después que sean números y solo entonces se comparan con -eq.</li>
<li><b>Equilátero</b>: tres lados iguales (&&). <b>Isósceles</b>: dos iguales (||). <b>Escaleno</b>: todos distintos.</li>
<li>El orden de if/elif importa: si 3 3 3 se mirara primero con ||, saldría ISÓSCELES.</li></ul>` },
 { k: 'demo', h: 'Probando triangulo.sh', setup: { mk: [['triangulo.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 3 ]\nthen\n    echo "No has pasado 3 argumentos."\n    echo "Sintaxis: ${0} lado1 lado2 lado3"\nelse\n    if [[ "${1}" =~ ^[0-9]+$ && "${2}" =~ ^[0-9]+$ && "${3}" =~ ^[0-9]+$ ]]\n    then\n        if [ ${1} -eq ${2} ] && [ ${2} -eq ${3} ] && [ ${1} -eq ${3} ]\n        then\n            echo "El triángulo es EQUILÁTERO"\n        elif [ ${1} -eq ${2} ] || [ ${2} -eq ${3} ] || [ ${1} -eq ${3} ]\n        then\n            echo "El triángulo es ISÓSCELES"\n        else\n            echo "El triángulo es ESCALENO"\n        fi\n    else\n        echo "Alguno de los argumentos no es un número"\n        echo "Sintaxis: ${0} lado1 lado2 lado3"\n    fi\nfi\n']] }, cmds: ['./triangulo.sh 3 3 3', './triangulo.sh 3 4 3', './triangulo.sh 3 4 5', './triangulo.sh 3 x 5', './triangulo.sh 3 4', 'v=-3; [[ "$v" =~ ^[0-9]+$ ]]; echo $?'], notes: ['', '', '', 'x no es un número.', 'Faltan argumentos.', 'El signo menos no es un dígito.'] },
 { k: 'q', type: 'mc', q: '<code>./triangulo.sh 5 5 8</code> escribe:', o: ['El triángulo es ISÓSCELES', 'El triángulo es EQUILÁTERO', 'El triángulo es ESCALENO', 'Alguno de los argumentos no es un número'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>./triangulo.sh 3 4,5 5</code> escribe:', o: ['Alguno de los argumentos no es un número', 'El triángulo es ESCALENO', 'No has pasado 3 argumentos.', 'Un error de sintaxis'], a: 0 },
 { k: 'q', type: 'tf', q: 'En triangulo.sh se podrían comparar los lados con <code>-eq</code> antes de comprobar que son números sin ningún problema.', a: false, e: '<p>Si un lado no es entero, -eq daría «se esperaba una expresión entera». Por eso se comprueba antes con =~.</p>' },
 { k: 'q', type: 'fill', q: 'Completa la expresión regular «solo dígitos, al menos uno».', blanks: [{ l: '[[ "$v" =~ ___ ]]', a: ['^[0-9]+$'], s: '^[0-9]+$' }] },
 { k: 'term', task: 'Usa <code>triangulo.sh</code> para obtener un triángulo <b>ISÓSCELES</b> y, después, el mensaje de que <b>alguno de los argumentos no es un número</b>.', setup: { mk: [['triangulo.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 3 ]\nthen\n    echo "No has pasado 3 argumentos."\n    echo "Sintaxis: ${0} lado1 lado2 lado3"\nelse\n    if [[ "${1}" =~ ^[0-9]+$ && "${2}" =~ ^[0-9]+$ && "${3}" =~ ^[0-9]+$ ]]\n    then\n        if [ ${1} -eq ${2} ] && [ ${2} -eq ${3} ] && [ ${1} -eq ${3} ]\n        then\n            echo "El triángulo es EQUILÁTERO"\n        elif [ ${1} -eq ${2} ] || [ ${2} -eq ${3} ] || [ ${1} -eq ${3} ]\n        then\n            echo "El triángulo es ISÓSCELES"\n        else\n            echo "El triángulo es ESCALENO"\n        fi\n    else\n        echo "Alguno de los argumentos no es un número"\n        echo "Sintaxis: ${0} lado1 lado2 lado3"\n    fi\nfi\n']] }, checks: [{ t: 'out', re: 'ISÓSCELES', l: 'Has obtenido ISÓSCELES' }, { t: 'out', re: 'no es un número', l: 'Has obtenido el aviso de no número' }], hint: 'Dos lados iguales; luego una letra como lado.', sol: ['./triangulo.sh 3 3 5', './triangulo.sh 3 x 5'] },
 { k: 'recap', points: ['[[ "$v" =~ ^[0-9]+$ ]]: solo dígitos, al menos uno.', 'Orden: número de argumentos → que sean números → comparar con -eq.', 'Equilátero con &&; isósceles con ||; escaleno en else.', 'El orden de if/elif importa.'], feyn: 'Explica por qué triangulo.sh comprueba EQUILÁTERO antes que ISÓSCELES.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-9', title: 'Ejercicios de la práctica', min: 12, steps: [
 { k: 'predict', type: 'mc', q: 'Quieres comprobar si ya existe una orden llamada <code>copia</code> sin que se vea nada por pantalla. ¿Qué usas?', o: ['type copia &> /dev/null y después mirar $?', 'ls copia', 'echo copia', 'cat copia > /dev/null'], a: 0 },
 { k: 'learn', h: 'Ejercicios 1 a 3', b: `
<div class="tbl"><table><tr><th>Ej.</th><th>Enunciado</th><th>Idea</th></tr>
<tr><td>1</td><td>Reescribir <code>if [ ! \${#} -eq 2 ]</code> con otros operadores</td><td><code>if [ \${#} -ne 2 ]</code> · <code>if [ \${#} -lt 2 ] || [ \${#} -gt 2 ]</code> · <code>if [[ \${#} != 2 ]]</code></td></tr>
<tr><td>2</td><td>Entre dos y cuatro argumentos; si no, error; si sí, escribirlos</td><td><code>if [ \${#} -ge 2 ] && [ \${#} -le 4 ]; then echo "\${@}"; else echo "Error…"; fi</code></td></tr>
<tr><td>3</td><td>Un argumento (directorio): si no existe, crearlo; en todo caso, permisos <code>drwx------</code></td><td><code>[ ! -d "\${1}" ] && mkdir "\${1}"</code> y después <code>chmod 700 "\${1}"</code></td></tr></table></div>` },
 { k: 'learn', h: 'Ejercicios 4 a 6', b: `
<div class="tbl"><table><tr><th>Ej.</th><th>Enunciado</th><th>Idea</th></tr>
<tr><td>4</td><td>Recibe un usuario; si en su directorio base no existe <code>.profile</code>, lo copia de <code>/etc/skel</code> con permisos <code>-rw-r--r--</code></td><td><code>cp /etc/skel/.profile /home/\${1}/</code>, <code>chown \${1}: …</code>, <code>chmod 644 …</code>. Se ejecuta con <b>sudo</b>: solo root puede escribir en el directorio de otro usuario. Tras copiar, <b>chown</b> para que el usuario pueda modificarlo.</td></tr>
<tr><td>5</td><td>Dos cadenas: ¿está la primera ordenada alfabéticamente respecto a la segunda?</td><td><code>[[ "\${1}" &lt; "\${2}" ]]</code> o <code>[ "\${1}" \\&lt; "\${2}" ]</code></td></tr>
<tr><td>6</td><td>Crear un script nuevo: comprobar que el nombre no existe, escribirlo con shebang, darle x y dejarlo en ~/bin</td><td><code>type "\${1}" &amp;&gt; /dev/null</code> y después <code>\${?}</code>: si es 0, el nombre ya existe</td></tr></table></div>
<div class="key"><b>$? y &amp;&gt;</b><code>$?</code> contiene el código de terminación de la <b>última</b> orden (0 si terminó sin error). <code>&amp;&gt; /dev/null</code> redirige a la vez la salida y los errores a la papelera.</div>` },
 { k: 'demo', h: 'Ejercicios 3, 5 y 6', setup: { mk: [['e3.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 1 ]; then echo "Uso: ${0} directorio"; exit 1; fi\nif [ ! -d "${1}" ]; then mkdir "${1}"; fi\nchmod 700 "${1}"\n'], ['e5.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 2 ]; then echo "Uso: ${0} cadena1 cadena2"; exit 1; fi\nif [[ "${1}" < "${2}" ]]; then echo "${1} va antes que ${2}"; else echo "${1} no va antes que ${2}"; fi\n'], ['e6.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 1 ]; then echo "Uso: ${0} nombre"; exit 1; fi\ntype "${1}" &> /dev/null\nif [ ${?} -eq 0 ]\nthen\n    echo "El nombre ${1} ya existe"\n    exit 1\nfi\nmkdir -p ~/bin\necho \'#!/bin/bash\' > ~/bin/"${1}"\nchmod +x ~/bin/"${1}"\necho "Creado ~/bin/${1}"\n']] }, cmds: ['./e3.sh privado', 'ls -ld privado', './e5.sh abeja Zorro', './e5.sh hola adiós', './e6.sh ls', './e6.sh copia', 'ls -l ~/bin'], notes: ['Crea el directorio y le pone 700.', 'drwx------', '', '', 'ls ya existe: type termina con 0.', 'copia está libre: se crea.', 'Listo y ejecutable en ~/bin.'] },
 { k: 'q', type: 'multi', q: 'Ejercicio 1: ¿qué condiciones equivalen a <code>[ ! ${#} -eq 2 ]</code>?', o: ['[ ${#} -ne 2 ]', '[ ${#} -lt 2 ] || [ ${#} -gt 2 ]', '[[ ${#} != 2 ]]', '[ ${#} -eq 2 ]', '[ ${#} -gt 2 ]'], a: [0, 1, 2] },
 { k: 'q', type: 'mc', q: 'Ejercicio 3: ¿qué orden da los permisos <code>drwx------</code>?', o: ['chmod 700 "${1}"', 'chmod 600 "${1}"', 'chmod 077 "${1}"', 'chmod u-rwx "${1}"'], a: 0 },
 { k: 'q', type: 'multi', q: 'Ejercicio 4: ¿qué hace falta?', o: ['Ejecutarlo con sudo', 'cp /etc/skel/.profile al directorio del usuario', 'chown para que el fichero sea del usuario', 'chmod 644 (-rw-r--r--)', 'Borrar /etc/skel'], a: [0, 1, 2, 3] },
 { k: 'q', type: 'mc', q: 'Ejercicio 6: tras <code>type "${1}" &amp;&gt; /dev/null</code>, ¿qué indica <code>${?}</code> igual a 0?', o: ['Que el nombre ya existe como orden o script', 'Que el nombre está libre', 'Que hubo un error de sintaxis', 'Que /dev/null está lleno'], a: 0 },
 { k: 'term', task: 'Ejercicio 3: escribe <code>privado.sh</code>, que recibe un directorio, lo crea si no existe y en cualquier caso le pone permisos <code>drwx------</code>. Hazlo ejecutable y pruébalo con <code>./privado.sh secreto</code>.', setup: {}, checks: [{ t: 'data', p: 'privado.sh', re: '-d ', l: 'Comprueba si es un directorio con -d' }, { t: 'exists', p: 'secreto', k: 'd', l: 'Existe el directorio secreto' }, { t: 'mode', p: 'secreto', v: '700', l: 'secreto tiene permisos drwx------' }], hint: 'if [ ! -d "${1}" ]; then mkdir "${1}"; fi y luego chmod 700 "${1}".', sol: ["echo '#!/bin/bash' > privado.sh", "echo 'if [ ! -d \"${1}\" ]; then mkdir \"${1}\"; fi' >> privado.sh", "echo 'chmod 700 \"${1}\"' >> privado.sh", 'chmod +x privado.sh', './privado.sh secreto'] },
 { k: 'term', task: 'Ejercicio 4: el usuario <code>pepa</code> no tiene <code>.profile</code>. El script <code>perfil.sh</code> ya está escrito. Ejecútalo <b>de forma que funcione</b> para pepa y comprueba que el fichero queda de pepa con permisos <code>-rw-r--r--</code>.', setup: { run: ['useradd -m pepa', 'rm /home/pepa/.profile'], mk: [['perfil.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 1 ]; then echo "Uso: ${0} usuario"; exit 1; fi\nif [ ! -e "/home/${1}/.profile" ]\nthen\n    cp /etc/skel/.profile "/home/${1}/.profile"\n    chown "${1}": "/home/${1}/.profile"\n    chmod 644 "/home/${1}/.profile"\n    echo "Copiado .profile a /home/${1}"\nelse\n    echo "/home/${1}/.profile ya existe"\nfi\n']] }, checks: [{ t: 'exists', p: '/home/pepa/.profile', l: 'Existe /home/pepa/.profile' }, { t: 'fuser', p: '/home/pepa/.profile', u: 'pepa', l: 'Es propiedad de pepa' }, { t: 'mode', p: '/home/pepa/.profile', v: '644', l: 'Tiene permisos -rw-r--r--' }], hint: 'Solo root puede escribir en /home/pepa.', sol: ['sudo ./perfil.sh pepa'] },
 { k: 'recap', points: ['Ej. 1: -ne, o -lt || -gt, o [[ != ]].', 'Ej. 2: -ge 2 && -le 4.', 'Ej. 3: [ ! -d ] && mkdir; chmod 700.', 'Ej. 4: sudo + cp /etc/skel/.profile + chown + chmod 644.', 'Ej. 5: [[ "$1" < "$2" ]]. Ej. 6: type &> /dev/null y $?.'], feyn: 'Explica por qué el ejercicio 4 necesita sudo y chown.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l8-10', title: 'Propuestas con comprobaciones', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'En <code>queocupa.sh dir .ext num</code>, ¿cómo compruebas que el segundo argumento empieza por un punto?', o: ['[[ "${2}" == .* ]]', '[ -f "${2}" ]', '[ "${2}" -eq . ]', '[ -n "${2}" ]'], a: 0 },
 { k: 'learn', h: 'Las propuestas de P07, ahora con comprobaciones', b: `
<p>Las cinco propuestas se repiten, pero el script debe <b>comprobar sus argumentos</b> antes de trabajar:</p>
<div class="tbl"><table><tr><th>Script</th><th>Comprobaciones</th></tr>
<tr><td><code>cpalabra.sh fichero "frase"</code></td><td><code>[ \${#} -ne 2 ]</code> · <code>[ -f "\${1}" ]</code> · <code>[ -n "\${2}" ]</code></td></tr>
<tr><td><code>queocupa.sh dir .ext num</code></td><td><code>[ -d "\${1}" ]</code> · <code>[[ "\${2}" == .* ]]</code> · <code>[[ "\${3}" =~ ^[0-9]+$ ]]</code></td></tr>
<tr><td><code>uniq_all.sh entrada salida</code></td><td>2 argumentos, ficheros <b>ordinarios</b> (<code>-f</code>) y con permiso de <b>lectura</b> (<code>-r</code>)</td></tr>
<tr><td><code>masenlaces.sh dir n</code></td><td><code>[ -d "\${1}" ]</code> · <code>[[ "\${2}" =~ ^[0-9]+$ ]]</code></td></tr>
<tr><td><code>num_duplicados.sh campo fichero</code></td><td>número en \$1; \$2 fichero que se puede leer (<code>-f</code> y <code>-r</code>)</td></tr></table></div>
<pre class="code">#!/bin/bash
# cpalabra.sh: cuenta las apariciones de una palabra o frase
if [ \${#} -ne 2 ]; then
    echo "Uso: \${0} fichero \\"frase\\""; exit 1
fi
if [ ! -f "\${1}" ]; then
    echo "\${1} no es un fichero"; exit 1
fi
if [ -z "\${2}" ]; then
    echo "La frase está vacía"; exit 1
fi
grep -o "\${2}" "\${1}" | wc -l</pre>
<p><code>./num_duplicados.sh 3 /etc/group</code> (GID) · <code>./num_duplicados.sh 3 /etc/passwd</code> (UID).</p>` },
 { k: 'demo', h: 'cpalabra.sh con comprobaciones', setup: { mk: [['texto.txt', 'f', 0o664, 'el gato y el perro\nel gato duerme\nun gato negro\n'], ['cpalabra.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 2 ]; then\n    echo "Uso: ${0} fichero \\"frase\\""; exit 1\nfi\nif [ ! -f "${1}" ]; then\n    echo "${1} no es un fichero"; exit 1\nfi\nif [ -z "${2}" ]; then\n    echo "La frase está vacía"; exit 1\nfi\ngrep -o "${2}" "${1}" | wc -l\n']] }, cmds: ['./cpalabra.sh', './cpalabra.sh /tmp gato', './cpalabra.sh texto.txt ""', './cpalabra.sh texto.txt gato', './cpalabra.sh texto.txt "el gato"', '[[ .jpg == .* ]]; echo $?', '[[ jpg == .* ]]; echo $?'], notes: ['Sin argumentos.', '/tmp no es un fichero regular.', 'Frase vacía.', 'Tres apariciones.', 'Con comillas, la frase entera: dos.', 'Empieza por punto.', 'No empieza por punto.'] },
 { k: 'q', type: 'mc', q: 'En <code>uniq_all.sh</code>, ¿qué comprueba <code>[ -f "${1}" ] && [ -r "${1}" ]</code>?', o: ['Que el primer argumento es un fichero ordinario y se puede leer', 'Que el fichero existe y está vacío', 'Que se puede ejecutar', 'Que es un directorio legible'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja cada comprobación con su condición.', pairs: [['es un directorio', '[ -d "${1}" ]'], ['es un número', '[[ "${3}" =~ ^[0-9]+$ ]]'], ['empieza por punto', '[[ "${2}" == .* ]]'], ['se puede leer', '[ -r "${2}" ]']] },
 { k: 'q', type: 'tf', q: 'En <code>[[ "${2}" == .* ]]</code>, el asterisco es un comodín y no una expresión regular.', a: true, e: '<p>Con == dentro de [[ ]], la parte derecha sin comillas es un patrón de comodines: punto seguido de cualquier cosa.</p>' },
 { k: 'term', task: 'Escribe <code>cpalabra.sh</code> que compruebe que recibe 2 argumentos y que el primero es un fichero, y que después cuente las apariciones del segundo. Pruébalo con <code>./cpalabra.sh texto.txt "el gato"</code>.', setup: { mk: [['texto.txt', 'f', 0o664, 'el gato y el perro\nel gato duerme\nun gato negro\n']] }, checks: [{ t: 'data', p: 'cpalabra.sh', re: '\\$\\{?#\\}? -(ne|eq|lt|gt) 2', l: 'Comprueba el número de argumentos' }, { t: 'data', p: 'cpalabra.sh', re: '-f "?\\$\\{?1\\}?"?', l: 'Comprueba que $1 es un fichero' }, { t: 'data', p: 'cpalabra.sh', re: 'grep -[a-z]*o', l: 'Usa grep -o' }, { t: 'out', re: '^2$', l: '«el gato» aparece 2 veces' }], hint: 'Comillas en "${2}": la frase tiene un espacio.', sol: ["echo '#!/bin/bash' > cpalabra.sh", "echo 'if [ ${#} -ne 2 ]; then echo \"Uso: ${0} fichero frase\"; exit 1; fi' >> cpalabra.sh", "echo 'if [ ! -f \"${1}\" ]; then echo \"${1} no es un fichero\"; exit 1; fi' >> cpalabra.sh", "echo 'grep -o \"${2}\" \"${1}\" | wc -l' >> cpalabra.sh", 'chmod +x cpalabra.sh', './cpalabra.sh texto.txt "el gato"'] },
 { k: 'trap', b: 'Si en cpalabra.sh escribes <code>grep -o $2 $1</code> sin comillas, con la frase «el gato» grep recibe <code>el</code> como patrón y <code>gato</code> como <b>fichero</b>: «grep: gato: No existe el archivo o el directorio». Es un fallo muy frecuente.' },
 { k: 'recap', points: ['Antes de trabajar: número de argumentos y tipo de cada uno.', 'Fichero: -f (y -r si hay que leerlo). Directorio: -d.', 'Número: [[ "$x" =~ ^[0-9]+$ ]]. Extensión: [[ "$2" == .* ]].', 'Frases siempre entre comillas: "${2}".', 'Ante un error: mensaje de uso y exit 1.'], feyn: 'Explica por qué cpalabra.sh debe comprobar que $1 es un fichero antes de llamar a grep.' }
]}
],
bossQs: [
 { id: 'b8-1', ref: 'l8-1', q: 'En un if de bash, la parte then se ejecuta cuando la condición termina con código…', o: ['0', '1', 'Cualquier número distinto de 0', '-1'], a: 0 },
 { id: 'b8-2', ref: 'l8-1', q: '<code>if [ $# -ne 2 ] then</code> (sin punto y coma) produce…', o: ['Un error de sintaxis', 'Funciona igual', 'Se ejecuta siempre then', 'Se ignora la condición'], a: 0 },
 { id: 'b8-3', ref: 'l8-1', q: '<code>type -a if</code> indica que if es…', o: ['Una palabra clave del intérprete de órdenes', 'Una orden interna', 'Un programa en /usr/bin', 'Un alias'], a: 0 },
 { id: 'b8-4', ref: 'l8-2', q: '<code>if [ -d ~/bin]; then echo sí; fi</code> responde:', o: ['bash: [: falta un `]\'', 'sí', '[-d: no se encontró la orden', 'Nada'], a: 0 },
 { id: 'b8-5', ref: 'l8-2', q: '<code>test -f x</code> y <code>[ -f x ]</code>:', o: ['Son equivalentes', 'test solo vale para números', '[ solo vale en [[ ]]', 'test es una palabra clave y [ un programa'], a: 0 },
 { id: 'b8-6', ref: 'l8-3', q: 'Con un enlace simbólico roto:', o: ['-h verdadero y -e falso', '-h falso y -e verdadero', 'Los dos verdaderos', 'Los dos falsos'], a: 0 },
 { id: 'b8-7', ref: 'l8-3', q: '¿Qué operador comprueba que el archivo existe y no está vacío?', o: ['-s', '-e', '-z', '-n'], a: 0 },
 { id: 'b8-8', ref: 'l8-3', q: '<code>-O</code> comprueba que el archivo…', o: ['Es propiedad de quien ejecuta el script', 'Es de root', 'Tiene permisos 000', 'Es más antiguo que otro'], a: 0 },
 { id: 'b8-9', ref: 'l8-3', q: '<code>[ a -ot b ]</code> es verdadero si…', o: ['a tiene una fecha de modificación más antigua que b', 'a es más nuevo que b', 'a y b son el mismo fichero', 'a es más pequeño que b'], a: 0 },
 { id: 'b8-10', ref: 'l8-4', q: '<code>[ 5 -eq 05 ]</code> y <code>[ 5 = 05 ]</code> dan:', o: ['Verdadero y falso', 'Falso y verdadero', 'Los dos verdaderos', 'Los dos falsos'], a: 0 },
 { id: 'b8-11', ref: 'l8-4', q: '<code>[ 1 -eq a ]</code> produce…', o: ['bash: [: a: se esperaba una expresión entera', 'Falso sin mensajes', 'Verdadero', '[-eq: no se encontró la orden'], a: 0 },
 { id: 'b8-12', ref: 'l8-5', q: 'Dentro de <code>[ ]</code>, para comparar si una cadena es menor que otra se escribe:', o: ['\\<', '<', '-lt', '<<'], a: 0 },
 { id: 'b8-13', ref: 'l8-5', q: '<code>[ 3 &gt; 10 ]</code> sin barra…', o: ['Redirige a un fichero llamado 10', 'Compara como números', 'Compara como cadenas', 'Da error de sintaxis'], a: 0 },
 { id: 'b8-14', ref: 'l8-5', q: 'Con <code>LC_ALL=C</code>, <code>[[ Zorro &lt; abeja ]]</code> es…', o: ['Verdadero: las mayúsculas van antes', 'Falso: Z va después de a', 'Un error', 'Depende de bash 5.2 o 5.3'], a: 0 },
 { id: 'b8-15', ref: 'l8-6', q: '<code>[[ $r =~ ^s(i)?$ ]]</code> es verdadero para…', o: ['s y si', 's, si y sí', 'si y siempre', 'Cualquier palabra que empiece por s'], a: 0 },
 { id: 'b8-16', ref: 'l8-6', q: 'Un guion con <code>#!/bin/sh</code> que usa [[ en Ubuntu…', o: ['Termina con «[[: not found»', 'Funciona igual que en bash', 'Se convierte en [', 'Pide instalar bash'], a: 0 },
 { id: 'b8-17', ref: 'l8-6', q: '<code>[[ abc == a* ]]</code>:', o: ['Verdadero: a* es un comodín', 'Falso: compara literalmente', 'Error', 'Verdadero solo si existe un fichero que empiece por a'], a: 0 },
 { id: 'b8-18', ref: 'l8-7', q: '¿Por qué hay que comprobar el número de argumentos?', o: ['Un parámetro que no existe se sustituye por la cadena vacía', 'bash no ejecuta scripts sin argumentos', 'Para que $# exista', 'Por estilo, no cambia nada'], a: 0 },
 { id: 'b8-19', ref: 'l8-8', q: '<code>./triangulo.sh 4 4 4</code> escribe:', o: ['El triángulo es EQUILÁTERO', 'El triángulo es ISÓSCELES', 'El triángulo es ESCALENO', 'No has pasado 3 argumentos.'], a: 0 },
 { id: 'b8-20', ref: 'l8-9', q: 'Ejercicio 6: para saber si un nombre ya existe sin que salga nada por pantalla:', o: ['type "${1}" &> /dev/null; y comprobar ${?}', 'ls "${1}" > /dev/null', 'which "${1}" 2> /dev/null', '[ -e "${1}" ]'], a: 0 }
],
practice: [
 { id: 'p8-1', ref: 'l8-1', type: 'mc', q: '¿Cómo termina un bloque if?', o: ['fi', 'end', 'done', 'endif'], a: 0 },
 { id: 'p8-2', ref: 'l8-1', type: 'tf', q: 'elif y else son opcionales, y elif puede repetirse.', a: true },
 { id: 'p8-3', ref: 'l8-1', type: 'mc', q: '<code>if ls /noexiste; then echo A; else echo B; fi</code> escribe (además del error de ls):', o: ['B', 'A', 'A y B', 'Nada'], a: 0 },
 { id: 'p8-4', ref: 'l8-1', type: 'cmd', q: 'Escribe en una línea: si existe el directorio <code>/tmp</code>, escribir <code>ok</code>.', a: ['if \\[ -d /tmp/? \\]; then echo "?ok"?; fi', '\\[ -d /tmp/? \\] && echo "?ok"?', 'if test -d /tmp/?; then echo "?ok"?; fi'], s: 'if [ -d /tmp ]; then echo ok; fi' },
 { id: 'p8-5', ref: 'l8-2', type: 'mc', q: '<code>if [-f nota.txt ]</code> da…', o: ['[-f: no se encontró la orden', 'bash: [: falta un `]\'', 'Verdadero', 'Falso'], a: 0 },
 { id: 'p8-6', ref: 'l8-2', type: 'multi', q: '¿Qué escrituras son correctas?', o: ['[ -d "$d" ]', 'test -d "$d"', '[-d "$d" ]', '[ -d "$d"]', '[[ -d $d ]]'], a: [0, 1, 4] },
 { id: 'p8-7', ref: 'l8-2', type: 'tf', q: '<code>]</code> es el último argumento de la orden <code>[</code>.', a: true },
 { id: 'p8-8', ref: 'l8-2', type: 'mc', q: '<code>[ -r "${1}" ]</code> es verdadero si…', o: ['El parámetro 1 es un archivo que existe y se puede leer', 'El parámetro 1 existe como variable', 'Hay al menos un argumento', 'El archivo se puede leer aunque no exista'], a: 0 },
 { id: 'p8-9', ref: 'l8-3', type: 'match', q: 'Empareja.', pairs: [['-r', 'lectura'], ['-x', 'ejecutable'], ['-e', 'existe'], ['-G', 'grupo de quien ejecuta']] },
 { id: 'p8-10', ref: 'l8-3', type: 'mc', q: '¿Qué otro nombre tiene <code>-h</code>?', o: ['-L', '-l', '-H', '-s'], a: 0 },
 { id: 'p8-11', ref: 'l8-3', type: 'tf', q: '<code>[ -f /etc ]</code> es verdadero.', a: false, e: '<p>/etc es un directorio, no un fichero regular.</p>' },
 { id: 'p8-12', ref: 'l8-3', type: 'multi', q: '¿Qué operadores de archivos son binarios?', o: ['-nt', '-ot', '-e', '-s', '-O'], a: [0, 1], e: '-nt y -ot comparan dos archivos (f1 -nt f2); los demás reciben uno solo. bash tiene además -ef, que la práctica no recoge.' },
 { id: 'p8-13', ref: 'l8-3', type: 'fill', q: 'Completa.', blanks: [{ l: 'Existe y no está vacío', a: ['-s'], s: '-s' }, { l: 'Es un fichero regular', a: ['-f'], s: '-f' }, { l: 'Es un directorio', a: ['-d'], s: '-d' }] },
 { id: 'p8-14', ref: 'l8-4', type: 'mc', q: 'Menor o igual en números:', o: ['-le', '-lt', '-ge', '<='], a: 0 },
 { id: 'p8-15', ref: 'l8-4', type: 'mc', q: '<code>[ 10 -ge 10 ]</code> es…', o: ['Verdadero', 'Falso', 'Error', 'Depende del idioma'], a: 0 },
 { id: 'p8-16', ref: 'l8-4', type: 'cmd', q: 'Condición: el script ha recibido más de 3 argumentos.', a: ['\\[ "?\\$\\{?#\\}?"? -gt 3 \\]', '\\[ "?\\$\\{?#\\}?"? -ge 4 \\]'], s: '[ ${#} -gt 3 ]' },
 { id: 'p8-17', ref: 'l8-4', type: 'tf', q: 'Los seis operadores numéricos son binarios.', a: true },
 { id: 'p8-18', ref: 'l8-5', type: 'mc', q: '¿Qué operador comprueba que una cadena está vacía?', o: ['-z', '-n', '-e', '-s'], a: 0 },
 { id: 'p8-19', ref: 'l8-5', type: 'mc', q: 'En es_ES.UTF-8, ¿cómo quedan «Zorro» y «abeja»?', o: ['abeja va antes que Zorro', 'Zorro va antes que abeja', 'Son iguales', 'No se pueden comparar'], a: 0 },
 { id: 'p8-20', ref: 'l8-5', type: 'tf', q: 'Dentro de <code>[[ ]]</code>, <code>&lt;</code> se escribe sin barra invertida.', a: true },
 { id: 'p8-21', ref: 'l8-5', type: 'multi', q: '¿Qué operadores de cadenas son binarios?', o: ['=', '!=', '\\<', '\\>', '-z'], a: [0, 1, 2, 3] },
 { id: 'p8-22', ref: 'l8-5', type: 'mc', q: '«adiós» \\< «hola» es…', o: ['Verdadero (comparación lexicográfica)', 'Falso', 'Error por la tilde', 'Depende de la longitud'], a: 0 },
 { id: 'p8-23', ref: 'l8-6', type: 'mc', q: '¿Qué hace <code>!</code> en <code>[ ! -e "$f" ]</code>?', o: ['Niega la condición', 'Ejecuta la orden anterior del historial', 'Fuerza la comprobación', 'Indica root'], a: 0 },
 { id: 'p8-24', ref: 'l8-6', type: 'mc', q: '<code>[ -f "${file}" ]</code> equivale a…', o: ['[[ -f ${file} ]]', '[ -f ${file} ]', '[[ -e "${file}" ]]', 'test -d "${file}"'], a: 0 },
 { id: 'p8-25', ref: 'l8-6', type: 'tf', q: 'Con [[ ]] se pueden usar && y || dentro de los corchetes.', a: true },
 { id: 'p8-26', ref: 'l8-6', type: 'multi', q: '¿Con qué no casa <code>^s(i)?$</code>?', o: ['sí', ' s ', 'no', 'siempre', 'si'], a: [0, 1, 2, 3] },
 { id: 'p8-27', ref: 'l8-6', type: 'mc', q: '¿Por qué se sigue usando [ en lugar de [[?', o: ['Por compatibilidad: [[ no existe en sh (dash)', 'Porque [[ es más lento', 'Porque [[ no admite variables', 'Porque [ admite expresiones regulares'], a: 0 },
 { id: 'p8-28', ref: 'l8-7', type: 'mc', q: '¿Qué contiene la variable HOME?', o: ['La ruta del directorio base de quien ejecuta el script', 'La ruta del script', '/home', 'El nombre del usuario'], a: 0 },
 { id: 'p8-29', ref: 'l8-7', type: 'tf', q: 'En <code>"${HOME}/bin/${1}"</code> las llaves son imprescindibles.', a: false, e: '<p>La barra no puede formar parte del nombre: "$HOME/bin/$1" funciona igual. Las comillas sí son necesarias.</p>' },
 { id: 'p8-30', ref: 'l8-7', type: 'mc', q: 'Para comprobar que dos argumentos son iguales como cadenas:', o: ['[ "${1}" = "${2}" ]', '[ ${1} -eq ${2} ]', '[ "${1}" -ne "${2}" ]', '[ ${1} == ${2} ]]'], a: 0 },
 { id: 'p8-31', ref: 'l8-7', type: 'order', q: 'Ordena el script que comprueba si un nombre está en ~/bin y es ejecutable.', items: ['if [ ${#} -ne 1 ]; then echo "Error"; exit 1; fi', 'if [ ! -e "${HOME}/bin/${1}" ]', 'then echo "No existe el script: ${1}"', 'else if [ ! -x "${HOME}/bin/${1}" ]; then echo "${1} no es un ejecutable"; fi', 'fi'] },
 { id: 'p8-32', ref: 'l8-8', type: 'mc', q: '<code>[[ "3.5" =~ ^[0-9]+$ ]]</code> es…', o: ['Falso: el punto no es un dígito', 'Verdadero', 'Error', 'Verdadero solo con LC_ALL=C'], a: 0 },
 { id: 'p8-33', ref: 'l8-8', type: 'mc', q: '<code>./triangulo.sh 2 3 4</code> escribe:', o: ['El triángulo es ESCALENO', 'El triángulo es ISÓSCELES', 'El triángulo es EQUILÁTERO', 'Alguno de los argumentos no es un número'], a: 0 },
 { id: 'p8-34', ref: 'l8-8', type: 'tf', q: 'En triangulo.sh, el caso ISÓSCELES usa <code>||</code> entre las tres comparaciones.', a: true },
 { id: 'p8-35', ref: 'l8-9', type: 'mc', q: 'Ejercicio 2: «entre dos y cuatro argumentos» es:', o: ['[ ${#} -ge 2 ] && [ ${#} -le 4 ]', '[ ${#} -gt 2 ] && [ ${#} -lt 4 ]', '[ ${#} -ge 2 ] || [ ${#} -le 4 ]', '[ ${#} -eq 2 ] && [ ${#} -eq 4 ]'], a: 0 },
 { id: 'p8-36', ref: 'l8-9', type: 'mc', q: '¿Qué contiene <code>$?</code>?', o: ['El código de terminación de la última orden', 'El número de argumentos', 'El PID', 'El nombre del script'], a: 0 },
 { id: 'p8-37', ref: 'l8-9', type: 'fill', q: 'Ejercicio 4: completa.', blanks: [{ l: 'Fichero de origen', a: ['/etc/skel/.profile'], s: '/etc/skel/.profile' }, { l: 'Permisos -rw-r--r-- en octal', a: ['644'], s: '644' }, { l: 'Orden para que el fichero sea del usuario', a: ['chown'], s: 'chown' }] },
 { id: 'p8-38', ref: 'l8-9', type: 'tf', q: '<code>&amp;&gt; /dev/null</code> redirige a la vez la salida estándar y la de errores.', a: true },
 { id: 'p8-39', ref: 'l8-10', type: 'multi', q: '¿Qué debe comprobar <code>uniq_all.sh</code> antes de trabajar?', o: ['Que recibe 2 argumentos', 'Que son ficheros ordinarios (-f)', 'Que tienen permiso de lectura (-r)', 'Que el segundo es un directorio', 'Que los dos están vacíos'], a: [0, 1, 2] },
 { id: 'p8-40', ref: 'l8-10', type: 'mc', q: 'En <code>queocupa.sh</code>, para comprobar que el tercer argumento es un número:', o: ['[[ "${3}" =~ ^[0-9]+$ ]]', '[ -n "${3}" ]', '[ "${3}" -eq "${3}" ] siempre', '[[ "${3}" == [0-9] ]]'], a: 0 }
],
flash: [
 ['if … fi', 'if cond; then …; elif cond; then …; else …; fi · palabras clave del intérprete'],
 ['Código 0', 'Verdadero → then; distinto de 0 → else (al revés que C o Java)'],
 ['then', 'En la línea siguiente o tras ; en la misma; sin ; → error de sintaxis'],
 ['test ≡ [', 'Órdenes internas equivalentes; [ necesita ] como último argumento'],
 ['[-d …', '«[-d: no se encontró la orden» (falta el espacio tras [)'],
 ['[ -d …]', '«bash: [: falta un `]\'» (falta el espacio antes de ])'],
 ['-r -x -e', 'lectura · ejecutable · existe'],
 ['-f -d -s', 'fichero regular · directorio · existe y no está vacío'],
 ['-h / -L', 'Enlace simbólico; con un enlace roto, -h verdadero y -e falso'],
 ['-O -G', 'Dueño = quien ejecuta (letra O) · grupo de quien ejecuta'],
 ['-nt -ot', 'a más nuevo que b · a más viejo que b (binarios)'],
 ['Numéricos', '-eq -ne -gt -ge -lt -le (binarios, enteros); [ 5 -eq 05 ] verdadero'],
 ['No entero', '«se esperaba una expresión entera», código 2'],
 ['-z / -n', 'Cadena vacía · cadena no vacía'],
 ['= != \\< \\>', 'Cadenas: iguales, distintas, menor, mayor (lexicográfico)'],
 ['< > sin barra en [ ]', 'Son redirecciones: [ 3 > 10 ] crea el fichero 10'],
 ['Idioma', 'es_ES: abeja < Zorro · LC_ALL=C: Zorro < abeja (mayúsculas antes)'],
 ['&& || !', '[ c1 ] && [ c2 ] · [ c1 ] || [ c2 ] · [ ! c ]'],
 ['[[ ]]', 'Sin comillas, && || < > dentro, =~ regex, == comodines; solo bash'],
 ['=~ ^s(i)?$', 'Solo «s» o «si»; no «sí», « s », «no», «siempre»'],
 ['[[ abc == a* ]]', 'Verdadero: comodín (entre comillas sería literal)'],
 ['#!/bin/sh + [[', 'sh es dash: «[[: not found»'],
 ['Comprobar argumentos', '[ ${#} -ne N ] → mensaje + exit 1; un parámetro inexistente es la cadena vacía'],
 ['¿Es un número?', '[[ "${v}" =~ ^[0-9]+$ ]]'],
 ['triangulo.sh', 'Argumentos → números → equilátero (&&) → isósceles (||) → escaleno'],
 ['$? y &>', 'Código de la última orden · &> /dev/null tira salida y errores'],
 ['Ejercicio 4', 'sudo · cp /etc/skel/.profile · chown usuario: · chmod 644']
],
cheat: `
<div class="panel"><h3>P08 · if y test</h3><table><tr><td><code>if c; then …; elif c; then …; else …; fi</code></td><td>código 0 = verdadero</td></tr><tr><td><code>test e</code> ≡ <code>[ e ]</code></td><td>órdenes internas; espacios obligatorios</td></tr><tr><td><code>[-d x ]</code> / <code>[ -d x]</code></td><td>«[-d: no se encontró la orden» / «falta un \`]'»</td></tr><tr><td><code>exit N</code> · <code>$?</code></td><td>terminar con código N · código de la última orden</td></tr><tr><td><code>&amp;&gt; /dev/null</code></td><td>tirar salida y errores</td></tr></table></div>
<div class="panel"><h3>P08 · Operadores</h3><table><tr><td><code>-r -x -e</code></td><td>lectura · ejecutable · existe</td></tr><tr><td><code>-f -d -s</code></td><td>regular · directorio · no vacío</td></tr><tr><td><code>-h</code>/<code>-L</code> · <code>-O</code> · <code>-G</code></td><td>enlace (roto: -h sí, -e no) · dueño · grupo</td></tr><tr><td><code>a -nt b</code> · <code>a -ot b</code></td><td>más nuevo · más viejo</td></tr><tr><td><code>-eq -ne -gt -ge -lt -le</code></td><td>números enteros</td></tr><tr><td><code>-z -n</code></td><td>cadena vacía · no vacía</td></tr><tr><td><code>= != \\&lt; \\&gt;</code></td><td>cadenas (en [ ], &lt; y &gt; con barra)</td></tr><tr><td><code>LC_ALL=C</code></td><td>mayúsculas antes que minúsculas</td></tr></table></div>
<div class="panel"><h3>P08 · Compuestas y [[ ]]</h3><table><tr><td><code>[ a ] &amp;&amp; [ b ]</code> · <code>[ a ] || [ b ]</code> · <code>[ ! a ]</code></td><td>y · o · no</td></tr><tr><td><code>[[ -f \${f} ]]</code></td><td>sin comillas; &amp;&amp; || &lt; &gt; dentro</td></tr><tr><td><code>[[ \$r =~ ^s(i)?$ ]]</code></td><td>expresión regular</td></tr><tr><td><code>[[ abc == a* ]]</code></td><td>comodines</td></tr><tr><td><code>[[ "\$v" =~ ^[0-9]+$ ]]</code></td><td>¿es un número?</td></tr><tr><td><code>#!/bin/sh</code></td><td>dash: «[[: not found»</td></tr></table></div>`
});
