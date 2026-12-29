/* u11.js — Práctica 11: Programación en shell. Cadenas */
(window.UNITS = window.UNITS || []).push({
id: 'u11', order: 11, n: 'P11', title: 'Shell scripts: cadenas y printf',
desc: 'Expansión de parámetros: longitud (${#v}), quitar sufijos (% y %%) y prefijos (# y ##) para sacar directorio, nombre y extensión, sustituir (/ y //, con comillas por el *), subcadenas (${v:inicio:tamaño}), mayúsculas y minúsculas (^ ^^ , ,,), los ejemplos rutas.sh, invertir.sh e invertir2.sh, y printf: especificadores, secuencias de escape, ancho, alineación, precisión, printf -v y la pirámide de asteriscos.',
practiceDesc: 'Todos los formatos sobre expansión de parámetros (longitud, prefijos, sufijos, sustitución, subcadenas, mayúsculas) y printf (formato, ancho, precisión, -v).',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l11-1', title: 'Longitud de una cadena ${#v}', min: 6, steps: [
 { k: 'predict', type: 'mc', q: 'Tras <code>set -- primero adios</code>, ¿qué escribe <code>echo ${#2}</code>?', o: ['5', '2', '7', 'adios'], a: 0 },
 { k: 'learn', h: 'Todo son cadenas', b: `
<p>El intérprete trata <b>todos los datos como cadenas de caracteres</b>. Por eso trae un conjunto muy potente de herramientas para analizarlas y transformarlas sin llamar a órdenes externas como <code>cut</code>, <code>tr</code> o <code>basename</code>: es la <b>expansión de parámetros</b>.</p>
<p>La primera es la <b>longitud</b>: <code>\${#nombrepar}</code> se expande al número de caracteres del valor del parámetro <code>nombrepar</code>. Vale para variables y para parámetros posicionales:</p>
<pre class="code">$ set -- primero adios
$ var="hola mundo"
$ echo \${#2} \${2}
5 adios
$ echo \${#var} \${var}
10 hola mundo</pre>
<p><code>set -- primero adios</code> fija los parámetros posicionales en la terminal, como si un script se hubiera llamado con esos dos argumentos. El espacio de «hola mundo» <b>cuenta</b> como un carácter más.</p>` },
 { k: 'learn', h: 'Tres almohadillas que no hay que confundir', b: `
<div class="tbl"><table><tr><th>Expresión</th><th>Significado</th><th>Con <code>set -- primero adios</code></th></tr>
<tr><td><code>\${#}</code></td><td>Número de parámetros posicionales (P07)</td><td>2</td></tr>
<tr><td><code>\${#1}</code></td><td>Longitud del parámetro 1</td><td>7</td></tr>
<tr><td><code>\${#var}</code></td><td>Longitud de la variable var</td><td>10 si var="hola mundo"</td></tr>
<tr><td><code>\${#v[*]}</code></td><td>Número de elementos del vector v (P09)</td><td>—</td></tr></table></div>
<div class="key"><b>Llaves obligatorias</b>La longitud siempre se escribe con llaves: <code>\${#var}</code>. Una variable vacía (o que no existe) tiene longitud 0.</div>` },
 { k: 'demo', h: 'Longitudes en la terminal', setup: {}, cmds: ['set -- primero adios', 'var="hola mundo"', 'echo ${#2} ${2}', 'echo ${#var} ${var}', 'echo ${#}', 'echo ${#1}', 'vacia=""', 'echo ${#vacia}', 'echo $#var'], notes: ['Dos parámetros posicionales.', '', 'adios tiene 5 caracteres.', 'El espacio cuenta: 10.', 'Número de parámetros.', 'Longitud de «primero».', '', 'Cadena vacía: 0.', 'Sin llaves: $# (2) seguido del texto var.'] },
 { k: 'trap', b: '<code>$#var</code> <b>no</b> es la longitud de var: bash sustituye <code>$#</code> (el número de parámetros) y escribe detrás el texto <code>var</code>. Con dos parámetros, <code>echo $#var</code> escribe <code>2var</code>. La longitud se escribe siempre <code>${#var}</code>.' },
 { k: 'q', type: 'mc', q: '<code>var="hola mundo"</code>. ¿Qué escribe <code>echo ${#var}</code>?', o: ['10', '9', '2', 'hola mundo'], a: 0, e: '<p>«hola» (4) + espacio (1) + «mundo» (5) = 10. El espacio es un carácter más.</p>' },
 { k: 'q', type: 'tf', q: 'En un script llamado con <code>./s.sh Toronto</code>, <code>${#}</code> y <code>${#1}</code> valen lo mismo.', a: false, e: '<p><code>${#}</code> es el número de argumentos (1) y <code>${#1}</code> la longitud del primero (7).</p>' },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que muestra la <b>longitud del primer parámetro posicional</b>.', a: ['echo "?\\$\\{#1\\}"?'], s: 'echo ${#1}' },
 { k: 'term', task: 'Escribe <code>cuenta.sh</code> (con shebang) que escriba <code>PALABRA tiene N caracteres</code>, con PALABRA el primer argumento y N su longitud. Hazlo ejecutable y pruébalo con <code>./cuenta.sh Toronto</code>.', setup: {}, checks: [{ t: 'data', p: 'cuenta.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene el shebang' }, { t: 'data', p: 'cuenta.sh', re: '\\$\\{#1\\}', l: 'Usa ${#1}' }, { t: 'out', re: '^Toronto tiene 7 caracteres$', l: 'Escribe Toronto tiene 7 caracteres' }], hint: "echo 'echo \"${1} tiene ${#1} caracteres\"' >> cuenta.sh (comillas simples por fuera: así se guarda ${1} sin sustituir).", sol: ["echo '#!/bin/bash' > cuenta.sh", "echo 'echo \"${1} tiene ${#1} caracteres\"' >> cuenta.sh", 'chmod +x cuenta.sh', './cuenta.sh Toronto'] },
 { k: 'recap', points: ['El intérprete trata todos los datos como cadenas: la expansión de parámetros las manipula sin órdenes externas.', '${#v} = longitud de v; ${#2} = longitud del parámetro 2.', 'Los espacios cuentan; una variable vacía tiene longitud 0.', '${#} es el número de parámetros, no una longitud.', '$#var (sin llaves) = $# seguido del texto var.'], feyn: 'Explica qué diferencia hay entre ${#}, ${#1} y $#1.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-2', title: 'Quitar sufijos: ${v%p} y ${v%%p}', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>var=Toronto</code>. ¿Qué escribe <code>echo ${var%%o*}</code>?', o: ['T', 'Toront', 'Tor', 'ronto'], a: 0 },
 { k: 'learn', h: 'El sufijo más corto y el más largo', b: `
<p>Estas dos expansiones devuelven el valor del parámetro <b>sin una subcadena del final</b> que coincide con un <b>patrón</b>:</p>
<ul><li><code>\${nombrepar%patrón}</code>: quita el sufijo <b>más corto</b> que coincide.</li>
<li><code>\${nombrepar%%patrón}</code>: quita el sufijo <b>más largo</b> que coincide.</li></ul>
<p>Con <code>var=Toronto</code> y el patrón <code>o*</code> («una o y luego cualquier cosa»), los finales que coinciden son <code>o</code>, <code>onto</code> y <code>oronto</code>:</p>
<div class="tbl"><table><tr><th>Orden</th><th>Sufijo que se quita</th><th>Salida</th></tr>
<tr><td><code>echo \${var%o*}</code></td><td>o (el más corto)</td><td>Toront</td></tr>
<tr><td><code>echo \${var%%o*}</code></td><td>oronto (el más largo)</td><td>T</td></tr></table></div>
<div class="key"><b>El parámetro no cambia</b>La expansión <b>devuelve</b> una cadena nueva; <code>var</code> sigue valiendo Toronto. Para conservar el resultado hay que asignarlo: <code>corto="\${var%o*}"</code>.</div>
<div class="analogy"><b>Truco para recordarlo</b>En el teclado, <code>#</code> está a la izquierda de <code>$</code> (quita por el <b>principio</b>) y <code>%</code> a la derecha (quita por el <b>final</b>). Un símbolo = lo más corto; dos = lo más largo.</div>` },
 { k: 'learn', h: 'Uso típico: el directorio de una ruta', b: `
<p>Quitando el sufijo más corto que empieza por <code>/</code> se obtiene el <b>directorio</b> donde está un archivo:</p>
<pre class="code">$ fichero=/usr/bin/calendar
$ echo \${fichero%/*}
/usr/bin</pre>
<p>Y quitando el sufijo que empieza por punto, el nombre <b>sin extensión</b>:</p>
<pre class="code">f=informe.final.pdf
echo \${f%.*}     # informe.final  (quita «.pdf»)
echo \${f%%.*}    # informe        (quita «.final.pdf»)
echo \${f%.txt}   # informe.final.pdf (no coincide: no quita nada)</pre>
<p>Los patrones son los <b>comodines</b> de siempre (<code>*</code>, <code>?</code>, <code>[ ]</code>), no expresiones regulares: en <code>.*</code> el punto es un punto de verdad y <code>*</code> es «cualquier cosa».</p>` },
 { k: 'demo', h: '% y %% en acción', setup: {}, cmds: ['var=Toronto', 'echo ${var%o*}', 'echo ${var%%o*}', 'echo ${var}', 'fichero=/usr/bin/calendar', 'echo ${fichero%/*}', 'f=informe.final.pdf', 'echo ${f%.*}', 'echo ${f%%.*}', 'echo ${f%.txt}'], notes: ['', 'Quita la o final.', 'Quita desde la primera o.', 'var no ha cambiado.', '', 'El directorio.', '', 'Sin la última extensión.', 'Hasta el primer punto.', 'El patrón no coincide: la cadena sale entera.'] },
 { k: 'trap', b: 'Si el patrón <b>no coincide</b>, la cadena sale <b>entera</b>, sin error. Con <code>f=calendar</code> (sin barra), <code>${f%/*}</code> da <code>calendar</code>, no una cadena vacía ni «.». Por eso <code>${ruta%/*}</code> no sustituye del todo a <code>dirname</code> cuando la ruta no tiene barras.' },
 { k: 'q', type: 'match', q: 'Con <code>f=informe.final.pdf</code>, empareja cada expansión con su valor.', pairs: [['${f%.*}', 'informe.final'], ['${f%%.*}', 'informe'], ['${f%.txt}', 'informe.final.pdf'], ['${f%l.pdf}', 'informe.fina']] },
 { k: 'q', type: 'mc', q: '<code>ruta=/home/alumno/docs/notas.txt</code>. ¿Qué escribe <code>echo ${ruta%/*}</code>?', o: ['/home/alumno/docs', 'notas.txt', '/home', '/home/alumno/docs/'], a: 0 },
 { k: 'q', type: 'tf', q: 'Después de <code>var=Toronto; echo ${var%o*}</code>, la variable var vale Toront.', a: false, e: '<p>La expansión no modifica el parámetro: var sigue valiendo Toronto.</p>' },
 { k: 'term', task: 'Guarda en la variable <code>ruta</code> el valor <code>/home/alumno/docs/notas.txt</code> y escribe <b>sólo el directorio</b> con una expansión de parámetros.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{ruta%/\\*\\}', l: 'Has usado ${ruta%/*}' }, { t: 'out', re: '^/home/alumno/docs$', l: 'Ha escrito /home/alumno/docs' }], hint: 'echo ${ruta%/*}', sol: ['ruta=/home/alumno/docs/notas.txt', 'echo ${ruta%/*}'] },
 { k: 'term', task: 'En el directorio <code>docs</code> hay tres ficheros <code>.txt</code>. Con un bucle <code>for</code> y la expansión <code>${f%.txt}</code>, renómbralos todos a <code>.bak</code> (a.txt pasa a ser a.bak).', setup: { mk: [['docs', 'd', 0o775], ['docs/a.txt', 'f', 0o664, 'uno\n'], ['docs/b.txt', 'f', 0o664, 'dos\n'], ['docs/c.txt', 'f', 0o664, 'tres\n']] }, checks: [{ t: 'cmd', re: '\\$\\{\\w+%\\.txt\\}', l: 'Has usado ${f%.txt}' }, { t: 'exists', p: 'docs/a.bak', l: 'Existe docs/a.bak' }, { t: 'exists', p: 'docs/c.bak', l: 'Existe docs/c.bak' }, { t: 'missing', p: 'docs/b.txt', l: 'Ya no queda docs/b.txt' }], hint: 'for f in docs/*.txt; do mv "${f}" "${f%.txt}.bak"; done', sol: ['for f in docs/*.txt; do mv "${f}" "${f%.txt}.bak"; done', 'ls docs'] },
 { k: 'recap', points: ['${v%p}: quita el sufijo más corto que coincide con p.', '${v%%p}: quita el sufijo más largo.', 'Toronto: %o* → Toront; %%o* → T.', '${ruta%/*} = directorio; ${f%.*} = nombre sin la última extensión.', 'Patrones de comodines, no regex; si no coincide, sale la cadena entera.', 'El parámetro no se modifica.'], feyn: 'Explica por qué ${var%o*} y ${var%%o*} dan resultados distintos con Toronto.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-3', title: 'Quitar prefijos: ${v#p} y ${v##p}', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>var=Toronto</code>. ¿Qué escribe <code>echo ${var#*o}</code>?', o: ['ronto', 'Toront', 'T', 'Una línea vacía'], a: 0 },
 { k: 'learn', h: 'El prefijo más corto y el más largo', b: `
<ul><li><code>\${nombrepar#patrón}</code>: quita el prefijo <b>más corto</b> que coincide con el patrón.</li>
<li><code>\${nombrepar##patrón}</code>: quita el prefijo <b>más largo</b>.</li></ul>
<p>Con <code>var=Toronto</code> y el patrón <code>*o</code> («cualquier cosa y una o»), los principios que coinciden son <code>To</code>, <code>Toro</code> y <code>Toronto</code>:</p>
<div class="tbl"><table><tr><th>Orden</th><th>Prefijo que se quita</th><th>Salida</th></tr>
<tr><td><code>echo \${var#*o}</code></td><td>To (el más corto)</td><td>ronto</td></tr>
<tr><td><code>echo \${var##*o}</code></td><td>Toronto (el más largo)</td><td>(cadena vacía)</td></tr></table></div>
<p>Fíjate en la posición del asterisco: para quitar por el <b>principio</b> el patrón es <code>*o</code> (el comodín delante); para quitar por el <b>final</b> era <code>o*</code> (el comodín detrás).</p>` },
 { k: 'learn', h: 'Uso típico: nombre de archivo y extensión', b: `
<pre class="code">$ fichero=/usr/bin/calendar
$ echo \${fichero##*/}
calendar</pre>
<p><code>##*/</code> quita todo hasta la <b>última</b> barra: queda el nombre del archivo. Con el punto se saca la extensión:</p>
<pre class="code">f=copia.tar.gz
echo \${f##*.}   # gz      (todo hasta el último punto)
echo \${f#*.}    # tar.gz  (todo hasta el primer punto)</pre>
<div class="tbl"><table><tr><th>Quiero…</th><th>Expansión</th><th>Con /home/alumno/docs/informe.final.pdf</th></tr>
<tr><td>Directorio</td><td><code>\${r%/*}</code></td><td>/home/alumno/docs</td></tr>
<tr><td>Nombre del archivo</td><td><code>\${r##*/}</code></td><td>informe.final.pdf</td></tr>
<tr><td>Extensión (del nombre)</td><td><code>\${n##*.}</code></td><td>pdf</td></tr>
<tr><td>Nombre sin extensión</td><td><code>\${n%.*}</code></td><td>informe.final</td></tr></table></div>
<div class="key"><b>Equivalentes a basename y dirname</b><code>\${r##*/}</code> hace lo que <code>basename</code> y <code>\${r%/*}</code> lo que <code>dirname</code>, pero sin lanzar ninguna orden externa (con la salvedad de las rutas sin barra).</div>` },
 { k: 'demo', h: '# y ## en acción', setup: {}, cmds: ['var=Toronto', 'echo ${var#*o}', 'echo "[${var##*o}]"', 'fichero=/usr/bin/calendar', 'echo ${fichero##*/}', 'echo ${fichero#*/}', 'basename /usr/bin/calendar', 'f=copia.tar.gz', 'echo ${f##*.}', 'echo ${f#*.}'], notes: ['', 'Quita «To».', 'Quita todo: los corchetes muestran que queda vacía.', '', 'El nombre del archivo.', 'Con una sola #: sólo quita la primera barra.', 'La orden externa da lo mismo.', '', 'La última extensión.', 'Desde el primer punto.'] },
 { k: 'trap', b: 'Si el nombre <b>no tiene punto</b>, <code>${f##*.}</code> no da una extensión vacía: el patrón no coincide y sale el nombre <b>entero</b>. Con <code>f=Makefile</code>, <code>${f##*.}</code> es <code>Makefile</code>. Si importa, compruébalo antes con <code>[[ ${f} == *.* ]]</code>.' },
 { k: 'q', type: 'mc', q: '<code>f=copia.tar.gz</code>. ¿Qué escribe <code>echo ${f#*.}</code>?', o: ['tar.gz', 'gz', 'copia', 'copia.tar'], a: 0 },
 { k: 'q', type: 'multi', q: '<code>r=/usr/bin/calendar</code>. ¿Qué expresiones escriben <code>calendar</code>?', o: ['echo ${r##*/}', 'basename ${r}', 'echo ${r#*/}', 'echo ${r%/*}'], a: [0, 1] },
 { k: 'q', type: 'fill', q: 'Completa para sacar la extensión <code>pdf</code> de <code>n=informe.final.pdf</code>.', blanks: [{ l: 'echo ${n___*.}', a: ['##'], s: '##' }] },
 { k: 'term', task: 'Guarda <code>copia.tar.gz</code> en la variable <code>nombre</code> y escribe su extensión (<code>gz</code>) en el fichero <code>ext.txt</code> usando una expansión de parámetros.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{nombre##\\*\\.\\}', l: 'Has usado ${nombre##*.}' }, { t: 'data', p: 'ext.txt', re: '^gz$', l: 'ext.txt contiene gz' }], hint: 'echo ${nombre##*.} > ext.txt', sol: ['nombre=copia.tar.gz', 'echo ${nombre##*.} > ext.txt', 'cat ext.txt'] },
 { k: 'recap', points: ['${v#p}: quita el prefijo más corto; ${v##p}: el más largo.', 'Toronto: #*o → ronto; ##*o → cadena vacía.', 'Prefijo: comodín delante (*o); sufijo: comodín detrás (o*).', '${r##*/} = nombre del archivo; ${n##*.} = extensión; ${n#*.} = desde el primer punto.', 'Sin punto en el nombre, ${f##*.} devuelve el nombre entero.'], feyn: 'Explica por qué ${var##*o} da una cadena vacía con Toronto.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-4', title: 'Ejemplo: rutas y correos (rutas.sh)', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '<code>email=ana@ujaen.es</code>. ¿Qué expansión da <code>ana</code>?', o: ['${email%%@*}', '${email##*@}', '${email#@*}', '${email%*@}'], a: 0 },
 { k: 'learn', h: 'El enunciado y el script', b: `
<p>Un script que recibe una <b>ruta</b> y un <b>email</b> y muestra la ruta, el directorio, el nombre completo del fichero, el nombre sin extensión, la extensión (lo que va tras el <b>último</b> punto), el usuario del email y el dominio:</p>
<pre class="code">#!/bin/bash
# Autora: Lina García Cabrera
# Verificamos dos argumentos (ruta y email)
if [ $# -ne 2 ]
then
     echo "Uso: $0 &lt;ruta_al_archivo&gt; &lt;correo_electronico&gt;" &gt;&amp;2
     exit 1
else
     ruta="$1"
     email="$2"
     directorio="\${ruta%/*}"
     nombre_completo="\${ruta##*/}"
     nombre_sin_extension="\${nombre_completo%.*}"
     # se usa ##: si la extensión es fichero.tar.gz extrae gz
     extension="\${nombre_completo##*.}"
     # si se usa # extrae tar.gz
     #extension="\${nombre_completo#*.}"
     usuario_email="\${email%%@*}"
     dominio_email="\${email##*@}"
     echo "Ruta completa: $ruta"
     echo "Nombre completo del directorio: $directorio"
     echo "Nombre completo del archivo: $nombre_completo"
     echo "Nombre del archivo sin extensión: $nombre_sin_extension"
     echo "Extensión del archivo: $extension"
     echo "Nombre de usuario del email: $usuario_email"
     echo "Dominio del email: $dominio_email"
fi</pre>` },
 { k: 'learn', h: 'Qué hace cada expansión', b: `
<pre class="code">$ ./rutas.sh /home/alumno/docs/informe.final.pdf ana@ujaen.es</pre>
<div class="tbl"><table><tr><th>Variable</th><th>Expansión</th><th>Valor</th></tr>
<tr><td>directorio</td><td><code>\${ruta%/*}</code></td><td>/home/alumno/docs</td></tr>
<tr><td>nombre_completo</td><td><code>\${ruta##*/}</code></td><td>informe.final.pdf</td></tr>
<tr><td>nombre_sin_extension</td><td><code>\${nombre_completo%.*}</code></td><td>informe.final</td></tr>
<tr><td>extension</td><td><code>\${nombre_completo##*.}</code></td><td>pdf</td></tr>
<tr><td>usuario_email</td><td><code>\${email%%@*}</code></td><td>ana</td></tr>
<tr><td>dominio_email</td><td><code>\${email##*@}</code></td><td>ujaen.es</td></tr></table></div>
<div class="key"><b>Por qué se trabaja sobre nombre_completo</b>La extensión y el nombre sin extensión se sacan del <b>nombre</b>, no de la ruta: si un directorio tuviera un punto (<code>/home/ana/v1.2/leeme</code>), <code>\${ruta##*.}</code> daría <code>2/leeme</code>.</div>
<p>Como sólo hay una arroba, para el email da igual <code>%</code> que <code>%%</code> y <code>#</code> que <code>##</code>; con <code>%%</code> y <code>##</code> el script es más robusto.</p>` },
 { k: 'demo', h: 'rutas.sh en marcha', setup: { mk: [['rutas.sh', 'f', 0o775, '#!/bin/bash\n# Autora: Lina García Cabrera\n# Descripción: Recibe dos argumentos una ruta y un email\n# extrae parte de la ruta y del email\n# Verificamos dos argumentos (ruta y email)\nif [ $# -ne 2 ]\nthen\n     echo "Uso: $0 <ruta_al_archivo> <correo_electronico>" >&2\n     exit 1\nelse\n     ruta="$1"\n     email="$2"\n     directorio="${ruta%/*}"\n     nombre_completo="${ruta##*/}"\n     nombre_sin_extension="${nombre_completo%.*}"\n     extension="${nombre_completo##*.}"\n     #extension="${nombre_completo#*.}"\n     usuario_email="${email%%@*}"\n     dominio_email="${email##*@}"\n     echo "Ruta completa: $ruta"\n     echo "Nombre completo del directorio: $directorio"\n     echo "Nombre completo del archivo: $nombre_completo"\n     echo "Nombre del archivo sin extensión: $nombre_sin_extension"\n     echo "Extensión del archivo: $extension"\n     echo "Nombre de usuario del email: $usuario_email"\n     echo "Dominio del email: $dominio_email"\nfi\n']] }, cmds: ['./rutas.sh /home/alumno/docs/informe.final.pdf ana@ujaen.es', './rutas.sh /tmp/copia.tar.gz pepe@red.ujaen.es', './rutas.sh solo_uno', 'echo $?'], notes: ['El ejemplo de la práctica.', 'Extensión gz (la última); dominio red.ujaen.es.', 'Un solo argumento: mensaje de uso por la salida de error.', 'Código 1.'] },
 { k: 'trap', b: 'El mensaje de uso de rutas.sh no va por la salida estándar: va a la <b>salida de error</b>, con <code>&gt;&amp;2</code>, que es lo correcto para un mensaje de error: así no se mezcla con los resultados si se redirige la salida.' },
 { k: 'q', type: 'mc', q: 'En rutas.sh, si se cambia la línea de la extensión por <code>extension="${nombre_completo#*.}"</code>, ¿qué escribe con <code>informe.final.pdf</code>?', o: ['final.pdf', 'pdf', 'informe', 'informe.final'], a: 0 },
 { k: 'q', type: 'match', q: 'Con <code>email=pepe@red.ujaen.es</code>, empareja.', pairs: [['${email%%@*}', 'pepe'], ['${email##*@}', 'red.ujaen.es'], ['${email##*.}', 'es'], ['${email%.*}', 'pepe@red.ujaen']] },
 { k: 'q', type: 'tf', q: 'En rutas.sh, el mensaje «Uso: …» va a la salida de error porque lleva <code>&gt;&amp;2</code>.', a: true },
 { k: 'term', task: 'Escribe <code>nombre.sh</code> (con shebang) que reciba una ruta y escriba <b>sólo el nombre del archivo</b>, sin el directorio, usando una expansión de parámetros (sin basename). Hazlo ejecutable y pruébalo con <code>./nombre.sh /usr/bin/calendar</code>.', setup: {}, checks: [{ t: 'data', p: 'nombre.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene el shebang' }, { t: 'data', p: 'nombre.sh', re: '\\$\\{1##\\*/\\}', l: 'Usa ${1##*/}' }, { t: 'out', re: '^calendar$', l: 'Escribe calendar' }], hint: "echo 'echo \"${1##*/}\"' >> nombre.sh", sol: ["echo '#!/bin/bash' > nombre.sh", "echo 'echo \"${1##*/}\"' >> nombre.sh", 'chmod +x nombre.sh', './nombre.sh /usr/bin/calendar'] },
 { k: 'recap', points: ['Directorio: ${ruta%/*}. Nombre: ${ruta##*/}.', 'Sin extensión: ${nombre%.*}. Extensión: ${nombre##*.} (con # sería tar.gz).', 'Usuario del email: ${email%%@*}. Dominio: ${email##*@}.', 'La extensión se saca del nombre, no de la ruta.', 'Los mensajes de error, con >&2 (es fácil olvidarlo).'], feyn: 'Explica por qué rutas.sh saca la extensión de nombre_completo y no de ruta.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-5', title: 'Sustituir: ${v/p/c} y ${v//p/c}', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>contrasena=aJds34.$</code>. ¿Qué escribe <code>echo "${contrasena/?/*}"</code>?', o: ['*Jds34.$', '********', 'aJds34.*', '*'], a: 0 },
 { k: 'learn', h: 'Sustituir la primera o todas las coincidencias', b: `
<ul><li><code>\${nombrepar/patrón/cadena}</code>: sustituye la <b>primera</b> aparición del patrón por la cadena.</li>
<li><code>\${nombrepar//patrón/cadena}</code>: sustituye <b>todas</b> las apariciones.</li></ul>
<pre class="code">$ contrasena=aJds34.$
$ echo "\${contrasena//?/*}"
********
$ echo "\${contrasena/?/*}"
*Jds34.$</pre>
<p>El patrón <code>?</code> significa «<b>cualquier carácter</b>»: con la doble barra se cambia cada carácter por un asterisco (8 caracteres, 8 asteriscos); con una sola barra, sólo el primero.</p>
<p>Si la cadena de sustitución se deja <b>vacía</b>, se borran las coincidencias:</p>
<pre class="code">frase="hola mundo cruel"
echo "\${frase// /_}"   # hola_mundo_cruel
echo "\${frase/ /_}"    # hola_mundo cruel
echo "\${frase// /}"    # holamundocruel</pre>` },
 { k: 'learn', h: 'Por qué las comillas dobles', b: `
<p>La práctica insiste: hay que escribir <code>"\${contrasena//?/*}"</code> <b>entre comillas dobles</b>. Sin ellas, el resultado <code>********</code> pasa por la expansión de nombres de archivo, y <code>********</code> es un patrón que equivale a <code>*</code>: bash lo cambia por <b>los nombres de los archivos del directorio actual</b>.</p>
<pre class="code">$ echo \${contrasena//?/*}
Descargas docs Documentos notas.txt   # ¡el contenido del directorio!
$ echo "\${contrasena//?/*}"
********</pre>
<div class="key"><b>Regla práctica</b>Cuando el resultado de una expansión pueda contener <code>*</code>, <code>?</code> o <code>[</code>, o espacios, ponla entre comillas dobles.</div>` },
 { k: 'demo', h: 'Sustituciones', setup: { mk: [['docs', 'd', 0o775], ['notas.txt', 'f', 0o664, 'x\n']] }, cmds: ['contrasena=aJds34.$', 'echo "${contrasena//?/*}"', 'echo "${contrasena/?/*}"', 'echo ${contrasena//?/*}', 'frase="hola mundo cruel"', 'echo "${frase// /_}"', 'echo "${frase/ /_}"', 'echo "${frase// /}"', 'f=foto.jpg', 'echo "${f/jpg/png}"'], notes: ['El $ final, sin nada detrás, es un carácter normal.', 'Todos los caracteres.', 'Sólo el primero.', 'Sin comillas: salen los archivos del directorio.', '', 'Todos los espacios.', 'Sólo el primero.', 'Cadena vacía: se borran.', '', 'Cambiar un trozo de texto.'] },
 { k: 'trap', b: '<code>${v/p/c}</code> cambia la <b>primera</b> coincidencia, esté donde esté. Para cambiar una extensión es más seguro quitarla con <code>%</code> y añadir la nueva: con <code>f=txt.txt</code>, <code>${f/txt/bak}</code> da <code>bak.txt</code>, mientras que <code>${f%.txt}.bak</code> da <code>txt.bak</code>.' },
 { k: 'q', type: 'mc', q: '<code>s=banana</code>. ¿Qué escribe <code>echo "${s//a/o}"</code>?', o: ['bonono', 'bonana', 'banano', 'bnn'], a: 0 },
 { k: 'q', type: 'mc', q: '¿Por qué hay que escribir <code>"${contrasena//?/*}"</code> entre comillas dobles?', o: ['Para que los asteriscos no se cambien por los nombres de los archivos del directorio', 'Porque sin comillas da error de sintaxis', 'Para que ? signifique cualquier carácter', 'No hace falta: da lo mismo'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa para borrar <b>todos</b> los espacios de <code>frase</code>.', blanks: [{ l: 'echo "${frase___ /}"', a: ['//'], s: '//' }] },
 { k: 'term', task: 'Guarda en la variable <code>titulo</code> el texto <code>mi primer script.sh</code> (con sus espacios) y escríbelo con <b>todos</b> los espacios cambiados por guiones bajos.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{titulo// /_\\}', l: 'Has usado ${titulo// /_}' }, { t: 'out', re: '^mi_primer_script\\.sh$', l: 'Ha escrito mi_primer_script.sh' }], hint: 'titulo="mi primer script.sh" y echo "${titulo// /_}"', sol: ['titulo="mi primer script.sh"', 'echo "${titulo// /_}"'] },
 { k: 'recap', points: ['${v/p/c}: la primera coincidencia; ${v//p/c}: todas.', '? = cualquier carácter: "${contrasena//?/*}" → ********.', 'Cadena vacía: borra (${v// /}).', 'Entre comillas dobles: si no, el * se expande a los archivos del directorio.', 'Para cambiar extensiones, mejor ${f%.txt}.bak.'], feyn: 'Explica qué escribe echo ${contrasena//?/*} sin comillas y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-6', title: 'Subcadenas ${v:inicio:tamaño}', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '<code>dato="abc123"</code>. ¿Qué escribe <code>echo ${dato:2:3}</code>?', o: ['c12', 'bc1', 'c123', 'abc'], a: 0 },
 { k: 'learn', h: 'Desde una posición, tantos caracteres', b: `
<p><code>\${nombrepar:inicio:tamaño}</code> devuelve la subcadena que <b>empieza en la posición inicio</b> y tiene <b>tamaño</b> caracteres. Se empieza a contar en <b>0</b>.</p>
<pre class="code">dato="abc123"
#     012345
$ echo \${dato:2:3}
c12
$ echo \${dato:3:1}
1</pre>
<p>Para quedarse con <b>un solo carácter</b> basta con poner su posición y tamaño 1. Ya lo viste en P09: sin <code>:tamaño</code> llega hasta el final, y con un número negativo (con un espacio delante) se cuenta desde el final.</p>
<div class="tbl"><table><tr><th>Orden</th><th>Salida</th></tr>
<tr><td><code>echo \${dato:3}</code></td><td>123</td></tr>
<tr><td><code>echo \${dato:0:1}</code></td><td>a (el primero)</td></tr>
<tr><td><code>echo \${dato: -1}</code></td><td>3 (el último)</td></tr>
<tr><td><code>echo \${dato:\${#dato}-1:1}</code></td><td>3 (el último, calculado con la longitud)</td></tr></table></div>` },
 { k: 'learn', h: 'Con variables y parámetros posicionales', b: `
<p>La posición puede venir de una variable y el parámetro puede ser un posicional. Es lo que hace el ejemplo de la palabra al revés:</p>
<pre class="code">\${1:\${i}:1}
#  │   │   └─ tamaño: un carácter
#  │   └───── desde la posición que guarda i
#  └───────── del parámetro posicional 1</pre>
<pre class="code">set -- hola
i=0
while [ \${i} -lt \${#1} ]
do
    echo "\${1:\${i}:1}"     # h, o, l, a (uno por línea)
    i=$(( \${i} + 1 ))
done</pre>
<div class="key"><b>Recorrer una cadena</b>Las posiciones válidas van de <code>0</code> a <code>\${#v}-1</code>. Por eso el bucle sigue mientras <code>i &lt; \${#v}</code>.</div>` },
 { k: 'demo', h: 'Subcadenas y caracteres sueltos', setup: {}, cmds: ['dato="abc123"', 'echo ${dato:2:3}', 'echo ${dato:3:1}', 'echo ${dato:3}', 'echo ${dato: -1}', 'set -- hola', 'i=0', 'while [ ${i} -lt ${#1} ]; do echo "${1:${i}:1}"; i=$(( ${i} + 1 )); done'], notes: ['Posiciones de la 0 a la 5.', 'Tres caracteres desde la 2.', 'El carácter de la posición 3.', 'Desde la 3 hasta el final.', 'El último (espacio antes del menos).', 'El parámetro 1 vale hola.', '', 'Un carácter por vuelta.'] },
 { k: 'q', type: 'match', q: 'Con <code>s=Sistemas</code> (8 caracteres), empareja.', pairs: [['${s:0:3}', 'Sis'], ['${s:3:1}', 't'], ['${s:4}', 'emas'], ['${s: -2}', 'as']] },
 { k: 'q', type: 'mc', q: '<code>dato="abc123"</code>. ¿Qué escribe <code>echo ${dato:3:1}</code>?', o: ['1', 'c', '123', '3'], a: 0, e: '<p>Se cuenta desde 0: a=0, b=1, c=2, 1=3.</p>' },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que muestra el <b>primer carácter</b> del parámetro posicional 1 con la notación <code>${v:inicio:tamaño}</code>.', a: ['echo "?\\$\\{1:0:1\\}"?'], s: 'echo ${1:0:1}' },
 { k: 'term', task: 'Guarda <code>12345678Z</code> en la variable <code>dni</code> y escribe sólo la <b>letra</b> (el carácter de la posición 8) con <code>${v:inicio:tamaño}</code>.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{dni:\\s*(8|-1)', l: 'Has usado ${dni:8:1} (o ${dni: -1})' }, { t: 'out', re: '^Z$', l: 'Ha escrito Z' }], hint: 'echo ${dni:8:1}', sol: ['dni=12345678Z', 'echo ${dni:8:1}'] },
 { k: 'recap', points: ['${v:i:n}: n caracteres desde la posición i (desde 0).', '${v:i:1}: el carácter de la posición i.', '${v:i}: hasta el final; ${v: -n}: los n últimos.', '${1:${i}:1}: un carácter del parámetro 1 en la posición i.', 'Posiciones válidas: de 0 a ${#v}-1.'], feyn: 'Explica qué significa cada número en ${1:${i}:1}.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-7', title: 'Mayúsculas y minúsculas: ^ ^^ , ,,', min: 6, steps: [
 { k: 'predict', type: 'mc', q: '<code>dato="HOLA MUNDO"</code>. ¿Qué escribe <code>echo ${dato,}</code>?', o: ['hOLA MUNDO', 'hola mundo', 'hOLA mUNDO', 'HOLA MUNDO,'], a: 0 },
 { k: 'learn', h: 'Cuatro expansiones propias de bash', b: `
<div class="tbl"><table><tr><th>Expansión</th><th>Qué hace</th><th>Ejemplo</th><th>Salida</th></tr>
<tr><td><code>\${dato^}</code></td><td>Primer carácter en mayúscula</td><td>dato="hola mundo"</td><td>Hola mundo</td></tr>
<tr><td><code>\${dato^^}</code></td><td>Todo en mayúsculas</td><td>dato="hola mundo"</td><td>HOLA MUNDO</td></tr>
<tr><td><code>\${dato,}</code></td><td>Primer carácter en minúscula</td><td>dato="HOLA MUNDO"</td><td>hOLA MUNDO</td></tr>
<tr><td><code>\${dato,,}</code></td><td>Todo en minúsculas</td><td>dato="HOLA MUNDO"</td><td>hola mundo</td></tr></table></div>
<div class="analogy"><b>Cómo recordarlo</b>El acento circunflejo <code>^</code> «apunta hacia arriba»: mayúsculas. La coma <code>,</code> «cuelga hacia abajo»: minúsculas. Uno = sólo el primero; dos = todos.</div>
<p>La práctica avisa de que estas cuatro son <b>propias de bash</b>: no existen en <code>sh</code>. Antes se hacía con <code>tr</code>: <code>echo "\${dato}" | tr a-z A-Z</code>.</p>` },
 { k: 'learn', h: 'Uso típico: comparar sin distinguir mayúsculas', b: `
<pre class="code">read -p "¿Continuar? (si/no) " resp
if [ "\${resp,,}" = "si" ]
then
    echo "Continuamos"
fi</pre>
<p>Da igual que el usuario escriba <code>si</code>, <code>SI</code> o <code>Si</code>: se compara la versión en minúsculas. Y para que un nombre empiece por mayúscula: <code>nombre="\${nombre^}"</code>.</p>` },
 { k: 'demo', h: 'Cambiar mayúsculas y minúsculas', setup: {}, cmds: ['dato="hola mundo"', 'echo ${dato^}', 'echo ${dato^^}', 'dato="HOLA MUNDO"', 'echo ${dato,}', 'echo ${dato,,}', 'resp=SI', 'if [ "${resp,,}" = "si" ]; then echo "Continuamos"; fi', 'echo "hola mundo" | tr a-z A-Z'], notes: ['', 'Sólo la h.', 'Todo.', '', 'Sólo la H.', 'Todo.', '', 'SI pasado a minúsculas es si.', 'La alternativa clásica con tr.'] },
 { k: 'trap', b: '<code>${v^}</code> pone en mayúscula el primer carácter <b>de la cadena</b>, no el de cada palabra: <code>dato="hola mundo"; echo ${dato^}</code> escribe <code>Hola mundo</code>, no <code>Hola Mundo</code>.' },
 { k: 'q', type: 'match', q: 'Con <code>v="sistemas Operativos"</code>, empareja.', pairs: [['${v^}', 'Sistemas Operativos'], ['${v^^}', 'SISTEMAS OPERATIVOS'], ['${v,,}', 'sistemas operativos'], ['${v,}', 'sistemas Operativos']] },
 { k: 'q', type: 'tf', q: '<code>${v^^}</code> funciona igual en <code>sh</code> que en <code>bash</code>.', a: false, e: '<p>Las expansiones de mayúsculas y minúsculas son propias de bash.</p>' },
 { k: 'q', type: 'mc', q: '¿Qué condición acepta <code>si</code>, <code>SI</code> y <code>Si</code>?', o: ['[ "${resp,,}" = "si" ]', '[ "${resp^^}" = "si" ]', '[ "${resp,}" = "si" ]', '[ "${resp}" = "si" ]'], a: 0 },
 { k: 'term', task: 'Escribe <code>mayus.sh</code> (con shebang) que escriba su primer argumento <b>todo en mayúsculas</b> con una expansión de parámetros. Hazlo ejecutable y pruébalo con <code>./mayus.sh ujaen</code>.', setup: {}, checks: [{ t: 'data', p: 'mayus.sh', re: '\\$\\{1\\^\\^\\}', l: 'Usa ${1^^}' }, { t: 'out', re: '^UJAEN$', l: 'Escribe UJAEN' }], hint: "echo 'echo \"${1^^}\"' >> mayus.sh", sol: ["echo '#!/bin/bash' > mayus.sh", "echo 'echo \"${1^^}\"' >> mayus.sh", 'chmod +x mayus.sh', './mayus.sh ujaen'] },
 { k: 'recap', points: ['${v^}: primer carácter en mayúscula; ${v^^}: todo.', '${v,}: primer carácter en minúscula; ${v,,}: todo.', 'Sólo el primer carácter de la cadena, no de cada palabra.', 'Son propias de bash (en sh no existen).', 'Comparar sin distinguir: [ "${resp,,}" = "si" ].'], feyn: 'Explica cómo comprobarías una respuesta «sí» sin que importen las mayúsculas.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-8', title: 'Palabra al revés y palíndromos', min: 10, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>./invertir.sh "hola mundo"</code> con el script de la práctica?', o: ['odnum aloh', 'odnumaloh', 'aloh odnum', 'Error. Debes escribir un solo argumento.'], a: 0 },
 { k: 'learn', h: 'invertir.sh', b: `
<pre class="code">#!/bin/bash
# Autor: Francisco de Asís Conde Rodríguez
# Descripción: Recibe como argumento una palabra y la escribe al revés
if [ \${#} -ne 1 ]
then
    echo "Error. Debes escribir un solo argumento." &gt;&amp;2
    exit 1
else
    i=$(( \${#1} - 1 ))
    while [ \${i} -ge 0 ]       #1
    do
        echo -n "\${1:\${i}:1}"  #2
        i=$(( \${i} - 1 ))
    done
    echo                       #3
fi</pre>
<ol><li>Se recorren los caracteres del parámetro 1 <b>de atrás hacia delante</b>: <code>i</code> empieza en la última posición, <code>\${#1} - 1</code>, y baja hasta 0.</li>
<li><code>echo -n</code> no escribe salto de línea tras cada carácter. <code>\${1:\${i}:1}</code> toma un carácter (el último 1) del parámetro 1 (el primer 1) en la posición <code>i</code>.</li>
<li>El <code>echo</code> final pone el salto de línea al terminar la palabra.</li></ol>
<pre class="code">$ ./invertir.sh hola
aloh
$ ./invertir.sh "hola mundo"
odnum aloh</pre>` },
 { k: 'learn', h: 'invertir2.sh: guardar y comparar', b: `
<p>Para comprobar si es un <b>palíndromo</b> (se lee igual en los dos sentidos) hay que <b>guardar</b> la palabra al revés en una variable, concatenando carácter a carácter:</p>
<pre class="code">#!/bin/bash
if [ \${#} -ne 1 ]
then
    echo "Error. Debes escribir un solo argumento." &gt;&amp;2
    exit 1
else
    i=$(( \${#1} - 1 ))
    invertida=""          # Variable para acumular la palabra al revés
    while [ \${i} -ge 0 ]
    do
        # Extraemos el carácter actual y lo añadimos a la palabra al revés.
        invertida="\${invertida}\${1:$i:1}"
        i=$(( \${i} - 1 ))
    done
    echo "Al revés: $invertida"
    # Un palíndromo se lee igual en los dos sentidos
    if [ "$invertida" = "$1" ]
    then
        echo "$1 es un palíndromo"
    fi
fi</pre>
<pre class="code">$ ./invertir2.sh hola
Al revés: aloh
$ ./invertir2.sh reconocer
Al revés: reconocer
reconocer es un palíndromo</pre>` },
 { k: 'demo', h: 'Los dos scripts', setup: { mk: [['invertir.sh', 'f', 0o775, '#!/bin/bash\n# Autor: Francisco de Asís Conde Rodríguez\n# Descripción: Recibe como argumento una palabra y\n# la escribe al revés\nif [ ${#} -ne 1 ]\nthen\n    echo "Error. Debes escribir un solo argumento." >&2\n    exit 1\nelse\n    i=$(( ${#1} - 1 ))\n    while [ ${i} -ge 0 ]       #1\n    do\n        echo -n "${1:${i}:1}"  #2\n        i=$(( ${i} - 1 ))\n    done\n    echo                       #3\nfi\n'], ['invertir2.sh', 'f', 0o775, '#!/bin/bash\n# Autor: Francisco de Asís Conde Rodríguez\n# Descripción: Recibe como argumento una palabra, la escribe\n# al revés e indica si es un palíndromo\nif [ ${#} -ne 1 ]\nthen\n    echo "Error. Debes escribir un solo argumento." >&2\n    exit 1\nelse\n    i=$(( ${#1} - 1 ))\n    invertida=""          # Variable para acumular la palabra al revés\n    while [ ${i} -ge 0 ]\n    do\n        # Extraemos el carácter actual y lo añadimos a la palabra al revés.\n        invertida="${invertida}${1:$i:1}"\n        i=$(( ${i} - 1 ))\n    done\n    echo "Al revés: $invertida" # Mostramos el resultado.\n    # Un palíndromo se lee igual en los dos sentidos\n    if [ "$invertida" = "$1" ]\n    then\n        echo "$1 es un palíndromo"\n    fi\nfi\n']] }, cmds: ['./invertir.sh hola', './invertir.sh "hola mundo"', './invertir.sh hola mundo', './invertir2.sh hola', './invertir2.sh reconocer'], notes: ['', 'Con las comillas de #2 se conserva el espacio.', 'Dos argumentos: error.', 'No es palíndromo: sólo escribe la palabra al revés.', 'Sí lo es.'] },
 { k: 'trap', b: 'Las comillas de la marca #2 importan: con <code>echo -n ${1:${i}:1}</code> sin comillas, cuando el carácter es un espacio la expansión queda vacía (el espacio separa palabras) y <code>echo -n</code> no escribe nada. <code>"hola mundo"</code> saldría como <code>odnumaloh</code>.' },
 { k: 'q', type: 'mc', q: '¿Por qué el bucle empieza en <code>i=$(( ${#1} - 1 ))</code> y no en <code>${#1}</code>?', o: ['Porque las posiciones se cuentan desde 0: la última es la longitud menos 1', 'Para saltarse el último carácter', 'Porque ${#1} da error dentro de $(( ))', 'Para que el bucle dé una vuelta más'], a: 0 },
 { k: 'q', type: 'order', q: 'Ordena las líneas del bucle de invertir.sh.', items: ['i=$(( ${#1} - 1 ))', 'while [ ${i} -ge 0 ]', 'do', '    echo -n "${1:${i}:1}"', '    i=$(( ${i} - 1 ))', 'done', 'echo'] },
 { k: 'q', type: 'fill', q: 'Completa la línea de invertir2.sh que acumula la palabra al revés.', blanks: [{ l: 'invertida="${invertida}${1:$i:___}"', a: ['1'], s: '1' }] },
 { k: 'q', type: 'mc', q: '¿Para qué sirve el <code>echo</code> solo, después del bucle de invertir.sh?', o: ['Para escribir el salto de línea final, que echo -n no ha escrito', 'Para borrar la pantalla', 'Para escribir la palabra original', 'No hace nada'], a: 0 },
 { k: 'term', task: 'Escribe <code>alreves.sh</code> (con shebang) que escriba al revés su primer argumento usando un bucle <code>while</code> y <code>${1:${i}:1}</code>. Hazlo ejecutable y pruébalo con <code>./alreves.sh Toronto</code>.', setup: {}, checks: [{ t: 'data', p: 'alreves.sh', re: 'while', l: 'Usa un bucle while' }, { t: 'data', p: 'alreves.sh', re: '\\$\\{1:\\$\\{?i\\}?:1\\}', l: 'Usa ${1:${i}:1}' }, { t: 'out', re: '^otnoroT$', l: 'Escribe otnoroT' }], hint: "Una línea por echo: 'i=$(( ${#1} - 1 ))', luego 'while [ ${i} -ge 0 ]; do echo -n \"${1:${i}:1}\"; i=$(( ${i} - 1 )); done' y por último 'echo'.", sol: ["echo '#!/bin/bash' > alreves.sh", "echo 'i=$(( ${#1} - 1 ))' >> alreves.sh", "echo 'while [ ${i} -ge 0 ]; do echo -n \"${1:${i}:1}\"; i=$(( ${i} - 1 )); done' >> alreves.sh", "echo 'echo' >> alreves.sh", 'chmod +x alreves.sh', './alreves.sh Toronto'] },
 { k: 'recap', points: ['i empieza en ${#1} - 1 y baja hasta 0.', '${1:${i}:1}: el carácter de la posición i del parámetro 1.', 'echo -n no escribe salto de línea; el echo final lo pone.', 'Comillas en "${1:${i}:1}" para no perder los espacios.', 'Palíndromo: acumular en invertida="${invertida}${1:$i:1}" y comparar con "$1".'], feyn: 'Explica cómo invertir2.sh decide si una palabra es un palíndromo.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-9', title: 'printf: formato, especificadores y secuencias de escape', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Cuántas líneas escribe <code>printf "%s\\n" uno dos tres</code>?', o: ['3', '1', '0: falta un %s por argumento', 'Da error'], a: 0 },
 { k: 'learn', h: 'Por qué printf y no echo', b: `
<p><code>echo</code> escribe el texto tal cual. Cuando la salida necesita <b>formato</b> (columnas alineadas, decimales…) se usa <code>printf</code>. Una columna de números con echo queda alineada a la izquierda:</p>
<pre class="code">for i in 10 100 1000
do
    echo \${i}
done</pre>
<pre class="code">10
100
1000</pre>
<p>Con <code>printf "%4d\\n"</code> cada número ocupa 4 columnas y queda alineado a la derecha:</p>
<pre class="code">for i in 10 100 1000
do
    printf "%4d\\n" \${i}
done</pre>
<pre class="code">  10
 100
1000</pre>` },
 { k: 'learn', h: 'printf formato argumentos...', b: `
<p>El <b>formato</b> es una cadena que puede llevar tres cosas:</p>
<ul><li><b>Caracteres normales</b>, que se escriben tal cual: <code>"el resultado es: "</code>.</li>
<li><b>Secuencias de escape</b>: una barra invertida y un carácter. <code>\\n</code> salto de línea, <code>\\t</code> tabulador, <code>\\\\</code> la propia barra invertida.</li>
<li><b>Especificadores de formato</b>: <code>%</code> y una letra. Cada uno indica cómo se imprime <b>su</b> argumento: <code>%s</code> cadena, <code>%d</code> número entero, <code>%f</code> número real.</li></ul>
<pre class="code">$ printf "Nombre:\\t%s\\nEdad:\\t%d\\n" Ana 20
Nombre:	Ana
Edad:	20</pre>
<div class="key"><b>Más o menos argumentos que especificadores</b>Si hay <b>más</b> argumentos, el formato se vuelve a aplicar a los que sobran: <code>printf "%s-%s\\n" a b c</code> escribe <code>a-b</code> y <code>c-</code>. Si <b>faltan</b>, se toman como cadena vacía o como 0.</div>` },
 { k: 'demo', h: 'echo frente a printf', setup: {}, cmds: ['for i in 10 100 1000; do echo ${i}; done', 'for i in 10 100 1000; do printf "%4d\\n" ${i}; done', 'printf "Nombre:\\t%s\\nEdad:\\t%d\\n" Ana 20', 'printf "%s\\n" uno dos tres', 'printf "%s-%s\\n" a b c', 'printf "[%s] [%d]\\n"', "printf 'C:\\\\carpeta\\n'"], notes: ['Alineado a la izquierda.', 'Alineado a la derecha en 4 columnas.', '\\t es un tabulador.', 'El formato se repite: una línea por argumento.', 'Sobra c: se reaplica el formato y falta el segundo.', 'Sin argumentos: cadena vacía y 0.', '\\\\ escribe una barra invertida.'] },
 { k: 'trap', b: '<code>printf</code> <b>no</b> añade el salto de línea al final, al contrario que <code>echo</code>. <code>printf "Hola"</code> deja el cursor justo detrás de «Hola» y el prompt sale pegado. Acaba el formato con <code>\\n</code>.' },
 { k: 'q', type: 'match', q: 'Empareja cada elemento del formato con lo que hace.', pairs: [['%s', 'Imprime una cadena'], ['%d', 'Imprime un número entero'], ['%f', 'Imprime un número real'], ['\\n', 'Salto de línea'], ['\\t', 'Tabulador']] },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>printf "%s-%s\\n" a b c</code>?', o: ['a-b y, en otra línea, c-', 'a-b-c', 'a-b (c se ignora)', 'Un error: sobra un argumento'], a: 0 },
 { k: 'q', type: 'tf', q: 'Igual que echo, printf termina siempre con un salto de línea aunque el formato no lleve <code>\\n</code>.', a: false },
 { k: 'term', task: 'Con <b>una sola</b> orden <code>printf</code>, escribe los números <code>7</code>, <code>42</code> y <code>365</code> uno por línea, alineados a la derecha en <b>5 columnas</b>.', setup: {}, checks: [{ t: 'cmd', re: '^printf ["\']%5d\\\\n["\'] 7 42 365$', l: 'Un solo printf con %5d y los tres números' }, { t: 'out', re: '^    7\\n   42\\n  365$', l: 'Salen alineados a la derecha' }], hint: 'El formato se repite para cada argumento: printf "%5d\\n" 7 42 365', sol: ['printf "%5d\\n" 7 42 365'] },
 { k: 'recap', points: ['printf formato argumentos...: formato con texto, escapes y especificadores.', 'Escapes: \\n, \\t, \\\\.', 'Especificadores: %s cadena, %d entero, %f real.', 'Sobran argumentos: el formato se reaplica. Faltan: cadena vacía o 0.', 'printf no añade salto de línea: termina el formato con \\n.'], feyn: 'Explica qué escribe printf "%s-%s\\n" a b c y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-10', title: 'printf: ancho, alineación, precisión y printf -v', min: 10, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>printf "%-8s:%s\\n" hola mundo</code>?', o: ['hola    :mundo (hola y 4 espacios)', '    hola:mundo', 'hola:mundo', 'hola :mundo (un espacio)'], a: 0 },
 { k: 'learn', h: 'El ancho y el signo menos', b: `
<p>Un número justo después del <code>%</code> es el <b>ancho mínimo</b> en caracteres. Si el argumento es más corto, se rellena con espacios y queda <b>alineado a la derecha</b>:</p>
<pre class="code">$ printf "%6s\\n" hola
  hola
$ printf "%8s\\n" hola
    hola</pre>
<p>Con un <b>signo menos</b> delante del número, se alinea a la <b>izquierda</b> (los espacios van detrás):</p>
<pre class="code">$ printf "%-8s:%s\\n" hola mundo
hola    :mundo</pre>
<p>Así se hacen tablas: columnas de texto a la izquierda y de números a la derecha.</p>
<pre class="code">$ printf "%-10s%5d\\n" ana 7 luis 120
ana           7
luis        120</pre>` },
 { k: 'learn', h: 'Precisión: %10.3f y %10.3s', b: `
<p>Con <code>%f</code>, en <code>%10.3f</code> el primer número es el <b>total</b> de caracteres y el segundo cuántos son <b>decimales</b>:</p>
<pre class="code">$ printf "%10.3f\\n" 1234,45433
  1234,454</pre>
<div class="key"><b>Coma decimal en el aula</b>El locale del aula es <code>es_ES</code>: printf usa la <b>coma</b> como separador decimal, tanto al leer el número como al escribirlo. Con punto, <code>printf "%10.3f\\n" 1234.45433</code> protesta con <code>printf: 1234.45433: número no válido</code> y sólo aprovecha la parte entera (<code>1234,000</code>).</div>
<p>Con <code>%s</code>, en <code>%10.3s</code> el primer número es el ancho mínimo y el segundo el <b>máximo de caracteres</b> que se toman de la cadena:</p>
<pre class="code">$ printf "%10.3s %8.2s\\n" hola mundo
       hol       mu</pre>
<p>De «hola» se toman 3 caracteres (<code>hol</code>) en 10 columnas; de «mundo», 2 (<code>mu</code>) en 8.</p>` },
 { k: 'learn', h: 'printf -v: formatear en una variable', b: `
<p>Con <code>-v nombre</code>, printf no escribe nada: <b>guarda</b> el resultado en la variable.</p>
<pre class="code">$ printf -v res "%10.3f\\n" 1234,45433
$ echo \${res}
1234,454
$ echo "[\${res}]"
[  1234,454
]</pre>
<p>La variable <b>sí</b> contiene los dos espacios iniciales y el salto de línea final. Es <code>echo \${res}</code> sin comillas el que no los muestra (la división en palabras se los come). Con comillas y corchetes se ven.</p>` },
 { k: 'demo', h: 'Ancho, precisión y -v', setup: {}, cmds: ['printf "%6s\\n" hola', 'printf "%8s\\n" hola', 'printf "%-8s:%s\\n" hola mundo', 'printf "%10.3f\\n" 1234,45433', 'printf "%10.3s %8.2s\\n" hola mundo', 'printf "%-10s%5d\\n" ana 7 luis 120', 'printf -v res "%10.3f\\n" 1234,45433', 'echo ${res}', 'echo "[${res}]"'], notes: ['Dos espacios y hola.', 'Cuatro espacios y hola.', 'Alineado a la izquierda.', 'Coma decimal (locale es_ES).', 'hol en 10 columnas, mu en 8.', 'Una tabla: el formato se reaplica por cada pareja.', 'No escribe nada.', 'Sin comillas: no se ven los espacios.', 'Con comillas: espacios y salto de línea.'] },
 { k: 'trap', b: 'Tras <code>printf -v res "%10.3f\\n" 1234,45433</code>, <code>echo "${res}"</code> no muestra solo «  1234,454»: con comillas también sale el <b>salto de línea guardado</b>, así que aparece una línea vacía de más. Se ve bien con <code>echo "[${res}]"</code>, donde el corchete de cierre cae en la línea siguiente.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>printf "%10.3s|\\n" hola</code>?', o: ['       hol| (7 espacios)', 'hol       |', '      hola|', 'hola|'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja cada formato con lo que escribe para el argumento indicado.', pairs: [['"%6s" hola', '  hola'], ['"%-6s|" hola', 'hola  |'], ['"%.2s" hola', 'ho'], ['"%5d" 42', '   42']] },
 { k: 'q', type: 'multi', q: 'Tras <code>printf -v res "%6s\\n" ab</code>, ¿qué es cierto?', o: ['printf no ha escrito nada en la pantalla', 'res empieza por cuatro espacios', 'res termina con un salto de línea', 'echo ${res} muestra los espacios iniciales'], a: [0, 1, 2] },
 { k: 'term', task: 'Con <b>una sola</b> orden <code>printf</code>, escribe esta tabla: los nombres alineados a la izquierda en <b>10 columnas</b>, dos puntos, y los números alineados a la derecha en <b>3 columnas</b>. Datos: <code>ana 7</code> y <code>luis 10</code>.<pre class="code">ana       :  7\nluis      : 10</pre>', setup: {}, checks: [{ t: 'cmd', re: '^printf "%-10s:%3d\\\\n"', l: 'Has usado el formato "%-10s:%3d\\n"' }, { t: 'out', re: '^ana {7}: {2}7\\nluis {6}: 10$', l: 'Sale la tabla alineada' }], hint: 'printf "%-10s:%3d\\n" ana 7 luis 10', sol: ['printf "%-10s:%3d\\n" ana 7 luis 10'] },
 { k: 'term', task: 'Con <code>printf -v</code>, guarda en la variable <code>num</code> el número <code>3,14159</code> en <b>6 columnas con 2 decimales</b> (sin salto de línea) y escríbelo entre corchetes con <code>echo "[${num}]"</code>.', setup: {}, checks: [{ t: 'cmd', re: '^printf -v num ', l: 'Has usado printf -v num' }, { t: 'out', re: '^\\[  3,14\\]$', l: 'Sale [  3,14]' }], hint: 'printf -v num "%6.2f" 3,14159 (con coma: locale es_ES)', sol: ['printf -v num "%6.2f" 3,14159', 'echo "[${num}]"'] },
 { k: 'recap', points: ['%6s: ancho mínimo 6, alineado a la derecha; %-8s: a la izquierda.', '%10.3f: 10 caracteres en total, 3 decimales; en el aula, coma decimal.', '%10.3s: ancho 10, como mucho 3 caracteres de la cadena.', 'printf -v var …: guarda en var en vez de escribir.', 'echo "[${res}]" muestra espacios y salto de línea; echo ${res} los oculta.'], feyn: 'Explica qué significa cada número en %10.3f y en %10.3s.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l11-11', title: 'Ejemplo: la pirámide de asteriscos', min: 10, steps: [
 { k: 'predict', type: 'mc', q: '<code>cad="********************"</code>. ¿Cuántos asteriscos escribe <code>printf "%6.2s%-6.2s\\n" "${cad}" "${cad}"</code>?', o: ['4', '2', '12', '20'], a: 0, e: '<p>Cada especificador toma como mucho 2 caracteres: 2 + 2 = 4 asteriscos, rodeados de espacios hasta 12 columnas.</p>' },
 { k: 'learn', h: 'El script', b: `
<p>Recibe un número menor o igual que 20 y dibuja una pirámide de asteriscos con tantos pisos:</p>
<pre class="code">#!/bin/bash
# Autor: Francisco de Asís Conde Rodríguez
if [ \${#} -ne 1 ] || [[ -z \${1} || \${1} = *[^0-9]* ]] # 1
then
     echo "Error. Debes dar solo un argumento numérico." &gt;&amp;2
     exit 1
else
     if [ "\${1}" -gt 20 ] # 2
     then
          echo "Error. Número mayor que 20" &gt;&amp;2
          exit 2
     else
          cad="********************" # 3
          i=1
          while [ \${i} -le "\${1}" ] # 4
          do
               printf "%\${1}.\${i}s%-\${1}.\${i}s\\n" "\${cad}" "\${cad}" # 5
               i=$(( \${i}+1 ))
          done
     fi
fi</pre>
<pre class="code">$ ./piramideasteriscos 6
     **
    ****
   ******
  ********
 **********
************</pre>` },
 { k: 'learn', h: 'Cómo funciona', b: `
<ol><li>Error si el número de argumentos no es 1, si el argumento <b>está vacío</b> (<code>-z</code>) o si contiene <b>algún carácter que no es una cifra</b> (<code>*[^0-9]*</code>: cualquier cosa, un carácter que no está entre 0 y 9, cualquier cosa). Así se asegura de que es un número.</li>
<li>Error si el número es mayor que 20.</li>
<li>Una cadena de <b>20 asteriscos</b>, el máximo que hará falta. De ella sólo se imprime una parte.</li>
<li><code>i</code> va desde 1 hasta el número de pisos.</li>
<li>Los <b>anchos salen de variables</b>: con <code>\${1}=6</code> e <code>i=2</code>, el formato queda <code>"%6.2s%-6.2s\\n"</code>.</li></ol>
<div class="tbl"><table><tr><th>Especificador</th><th>Qué hace</th></tr>
<tr><td><code>%\${1}.\${i}s</code></td><td>Una cadena (s) en un ancho de n caracteres (n = \${1}), de la que sólo se toman los i primeros: alineada a la <b>derecha</b>.</td></tr>
<tr><td><code>%-\${1}.\${i}s</code></td><td>Lo mismo, alineado a la <b>izquierda</b>.</td></tr></table></div>
<p>La mitad izquierda acaba en asteriscos y la derecha empieza por ellos: juntas forman el piso, centrado en <code>2·n</code> columnas.</p>` },
 { k: 'demo', h: 'La pirámide en marcha', setup: { mk: [['piramideasteriscos', 'f', 0o775, '#!/bin/bash\n# Autor: Francisco de Asís Conde Rodríguez\n# Descripción: Imprime por pantalla una pirámide de\n# asteriscos del tamaño que se pasa como\n# argumento\nif [ ${#} -ne 1 ] || [[ -z ${1} || ${1} = *[^0-9]* ]] # 1\nthen\n     echo "Error. Debes dar solo un argumento numérico." >&2\n     exit 1\nelse\n     if [ "${1}" -gt 20 ] # 2\n     then\n          echo "Error. Número mayor que 20" >&2\n          exit 2\n     else\n          cad="********************" # 3\n          i=1\n          while [ ${i} -le "${1}" ] # 4\n          do\n               printf "%${1}.${i}s%-${1}.${i}s\\n" "${cad}" "${cad}" # 5\n               i=$(( ${i}+1 ))\n          done\n     fi\nfi\n']] }, cmds: ['./piramideasteriscos 6', './piramideasteriscos 3', './piramideasteriscos 4x', './piramideasteriscos 25', 'echo $?', './piramideasteriscos ""', 'echo $?'], notes: ['El ejemplo de la práctica.', 'Tres pisos.', 'Tiene un carácter que no es cifra.', 'Mayor que 20.', 'Código 2.', 'Argumento vacío: lo detecta -z.', 'Código 1.'] },
 { k: 'trap', b: 'Si la validación es <code>[[ ${1} = *[^0-9]* ]]</code>, <b>sin</b> <code>-z</code>, con <code>./piramide.sh ""</code> el argumento vacío pasa el filtro (no tiene ningún carácter que no sea cifra) y después <code>[ ${1} -gt 20 ]</code> se queda en <code>[ -gt 20 ]</code> y bash protesta con <code>[: -gt: se esperaba un operador unario</code>. Hay que comprobar <code>-z</code> y mandar los errores a la salida de error con <code>&gt;&amp;2</code>.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>./piramideasteriscos 4x</code>?', o: ['Error. Debes dar solo un argumento numérico.', 'Una pirámide de 4 pisos', 'Error. Número mayor que 20', 'Nada'], a: 0 },
 { k: 'q', type: 'mc', q: 'Con <code>${1}=6</code>, en la vuelta <code>i=3</code>, ¿qué formato recibe printf?', o: ['"%6.3s%-6.3s\\n"', '"%3.6s%-3.6s\\n"', '"%6s%-6s\\n"', '"%${1}.${i}s%-${1}.${i}s\\n" sin sustituir'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa la condición que detecta un argumento vacío o con caracteres que no son cifras.', blanks: [{ l: '[[ ___ ${1} || ${1} = *[^0-9]* ]]', a: ['-z'], s: '-z' }, { l: '[[ -z ${1} || ${1} = *[^___]* ]]', a: ['0-9'], s: '0-9' }] },
 { k: 'q', type: 'mc', q: '¿Por qué <code>cad</code> tiene exactamente 20 asteriscos?', o: ['Porque es el máximo de pisos: nunca hará falta tomar más de 20', 'Porque printf sólo admite cadenas de 20 caracteres', 'Para que la pirámide tenga 20 columnas', 'Es un valor cualquiera'], a: 0 },
 { k: 'term', task: 'Con <code>n=4</code> y <code>cad="****"</code>, escribe un bucle que use <code>printf "%${n}.${i}s\\n"</code> (el ancho sale de las variables) para dibujar esta escalera alineada a la derecha:<pre class="code">   *\n  **\n ***\n****</pre>', setup: {}, checks: [{ t: 'cmd', re: 'printf "%\\$\\{n\\}\\.\\$\\{i\\}s', l: 'El formato toma el ancho y la precisión de n e i' }, { t: 'out', re: '^   \\*\\n  \\*\\*\\n \\*\\*\\*\\n\\*\\*\\*\\*$', l: 'Sale la escalera' }], hint: 'for (( i=1; i<=n; i++ )); do printf "%${n}.${i}s\\n" "${cad}"; done', sol: ['n=4', 'cad="****"', 'for (( i=1; i<=n; i++ )); do printf "%${n}.${i}s\\n" "${cad}"; done'] },
 { k: 'recap', points: ['Validación: [ ${#} -ne 1 ] || [[ -z ${1} || ${1} = *[^0-9]* ]].', 'cad con 20 asteriscos: de ella se toman los i primeros.', 'Los anchos de printf pueden salir de variables: %${1}.${i}s.', '%${1}.${i}s a la derecha + %-${1}.${i}s a la izquierda = un piso centrado.', 'No olvides -z ni >&2.'], feyn: 'Explica por qué la pirámide sale centrada al juntar %${1}.${i}s y %-${1}.${i}s.' }
]}
],
bossQs: [
 { id: 'u11b1', ref: 'l11-1', q: 'Tras <code>set -- uno Toronto</code>, ¿qué escribe <code>echo ${#2}</code>?', o: ['7', '2', '3', 'Toronto'], a: 0 },
 { id: 'u11b2', ref: 'l11-1', q: 'En un script llamado con <code>./s.sh hola mundo</code>, ¿qué escribe <code>echo ${#}</code>?', o: ['2', '4', '10', '9'], a: 0 },
 { id: 'u11b3', ref: 'l11-2', q: '<code>var=Toronto</code>. ¿Qué escribe <code>echo ${var%o*}</code>?', o: ['Toront', 'T', 'ronto', 'Toronto'], a: 0 },
 { id: 'u11b4', ref: 'l11-2', q: '<code>fichero=/usr/bin/calendar</code>. ¿Qué expansión da <code>/usr/bin</code>?', o: ['${fichero%/*}', '${fichero##*/}', '${fichero%%/*}', '${fichero#*/}'], a: 0 },
 { id: 'u11b5', ref: 'l11-2', q: '<code>f=copia.tar.gz</code>. ¿Qué escribe <code>echo ${f%%.*}</code>?', o: ['copia', 'copia.tar', 'gz', 'tar.gz'], a: 0 },
 { id: 'u11b6', ref: 'l11-3', q: '<code>var=Toronto</code>. ¿Qué da <code>${var##*o}</code>?', o: ['La cadena vacía', 'ronto', 'T', 'o'], a: 0 },
 { id: 'u11b7', ref: 'l11-3', q: '<code>f=copia.tar.gz</code>. ¿Qué escribe <code>echo ${f#*.}</code>?', o: ['tar.gz', 'gz', 'copia', 'copia.tar'], a: 0 },
 { id: 'u11b8', ref: 'l11-3', q: '¿Qué expansión da el <b>nombre del archivo</b> de la ruta guardada en <code>r</code>?', o: ['${r##*/}', '${r%/*}', '${r#/*}', '${r%%/*}'], a: 0 },
 { id: 'u11b9', ref: 'l11-4', q: 'En rutas.sh, ¿cómo se saca el dominio de <code>email=ana@ujaen.es</code>?', o: ['${email##*@}', '${email%%@*}', '${email#@}', '${email%@*}'], a: 0 },
 { id: 'u11b10', ref: 'l11-4', q: 'Con <code>./rutas.sh /home/alumno/docs/informe.final.pdf ana@ujaen.es</code>, ¿qué nombre sin extensión escribe?', o: ['informe.final', 'informe', 'final', 'informe.final.pdf'], a: 0 },
 { id: 'u11b11', ref: 'l11-5', q: '<code>contrasena=aJds34.$</code>. ¿Qué escribe <code>echo "${contrasena//?/*}"</code>?', o: ['********', '*Jds34.$', 'Los archivos del directorio', '*'], a: 0 },
 { id: 'u11b12', ref: 'l11-5', q: '<code>s="a b c"</code>. ¿Qué escribe <code>echo "${s/ /-}"</code>?', o: ['a-b c', 'a-b-c', 'abc', 'a b-c'], a: 0 },
 { id: 'u11b13', ref: 'l11-6', q: '<code>dato="abc123"</code>. ¿Qué escribe <code>echo ${dato:3:1}</code>?', o: ['1', 'c', '3', '123'], a: 0 },
 { id: 'u11b14', ref: 'l11-6', q: '<code>dato="abc123"</code>. ¿Qué escribe <code>echo ${dato:2:3}</code>?', o: ['c12', 'bc1', 'c123', '123'], a: 0 },
 { id: 'u11b15', ref: 'l11-7', q: '<code>dato="hola mundo"</code>. ¿Qué escribe <code>echo ${dato^}</code>?', o: ['Hola mundo', 'Hola Mundo', 'HOLA MUNDO', 'hola mundo'], a: 0 },
 { id: 'u11b16', ref: 'l11-8', q: 'En invertir.sh, ¿por qué se usa <code>echo -n</code> dentro del bucle?', o: ['Para que no se escriba un salto de línea tras cada carácter', 'Para escribir en minúsculas', 'Para que no se interpreten los escapes', 'Para escribir el número de caracteres'], a: 0 },
 { id: 'u11b17', ref: 'l11-9', q: '¿Cuántas líneas escribe <code>printf "%s\\n" a b c</code>?', o: ['3', '1', '0', 'Da error'], a: 0 },
 { id: 'u11b18', ref: 'l11-10', q: '¿Qué escribe <code>printf "%10.3s %8.2s\\n" hola mundo</code>?', o: ['7 espacios, hol, 7 espacios y mu', 'hol mu', 'hola mundo', '10 espacios, hola, 8 espacios y mundo'], a: 0 },
 { id: 'u11b19', ref: 'l11-10', q: 'En el aula (locale es_ES), ¿qué orden escribe <code>  1234,454</code> sin errores?', o: ['printf "%10.3f\\n" 1234,45433', 'printf "%10.3f\\n" 1234.45433', 'printf "%3.10f\\n" 1234,45433', 'printf "%10.3d\\n" 1234,45433'], a: 0 },
 { id: 'u11b20', ref: 'l11-11', q: 'En la pirámide, ¿qué parte de la condición detecta <code>./piramideasteriscos ""</code>?', o: ['-z ${1}', '${1} = *[^0-9]*', '[ ${#} -ne 1 ]', '[ "${1}" -gt 20 ]'], a: 0 }
],
practice: [
 { id: 'u11p1', ref: 'l11-1', type: 'mc', q: '<code>s="Sistemas Operativos"</code>. ¿Qué escribe <code>echo ${#s}</code>?', o: ['19', '18', '2', '17'], a: 0 },
 { id: 'u11p2', ref: 'l11-1', type: 'mc', q: 'Con <code>set -- primero adios</code>, ¿qué escribe <code>echo $#2</code> (sin llaves)?', o: ['22', '5', '7', 'adios'], a: 0, e: '<p>Sin llaves es <code>$#</code> (2) seguido del texto 2.</p>' },
 { id: 'u11p3', ref: 'l11-1', type: 'cmd', q: 'Escribe la orden que muestra la longitud de la variable <code>clave</code>.', a: ['echo "?\\$\\{#clave\\}"?'], s: 'echo ${#clave}' },
 { id: 'u11p4', ref: 'l11-1', type: 'tf', q: 'Una variable que no existe tiene longitud 0: <code>${#noexiste}</code> vale 0.', a: true },
 { id: 'u11p5', ref: 'l11-2', type: 'mc', q: '<code>f=informe.final.pdf</code>. ¿Qué escribe <code>echo ${f%.*}</code>?', o: ['informe.final', 'informe', 'pdf', 'final.pdf'], a: 0 },
 { id: 'u11p6', ref: 'l11-2', type: 'mc', q: '<code>f=calendar</code> (sin barras). ¿Qué escribe <code>echo ${f%/*}</code>?', o: ['calendar', 'Una línea vacía', '.', 'Un error'], a: 0 },
 { id: 'u11p7', ref: 'l11-2', type: 'fill', q: 'Completa para cambiar la extensión <code>.txt</code> por <code>.bak</code>.', blanks: [{ l: 'mv "${f}" "${f___.txt}.bak"', a: ['%'], s: '%' }] },
 { id: 'u11p8', ref: 'l11-2', type: 'mc', q: '<code>v=abcabc</code>. ¿Qué escribe <code>echo ${v%b*}</code>?', o: ['abca', 'a', 'abc', 'cabc'], a: 0 },
 { id: 'u11p9', ref: 'l11-2', type: 'mc', q: '<code>v=abcabc</code>. ¿Qué escribe <code>echo ${v%%b*}</code>?', o: ['a', 'abca', 'abc', 'c'], a: 0 },
 { id: 'u11p10', ref: 'l11-3', type: 'mc', q: '<code>v=abcabc</code>. ¿Qué escribe <code>echo ${v#*b}</code>?', o: ['cabc', 'c', 'abc', 'a'], a: 0 },
 { id: 'u11p11', ref: 'l11-3', type: 'mc', q: '<code>v=abcabc</code>. ¿Qué escribe <code>echo ${v##*b}</code>?', o: ['c', 'cabc', 'abc', 'Una línea vacía'], a: 0 },
 { id: 'u11p12', ref: 'l11-3', type: 'mc', q: '<code>f=Makefile</code>. ¿Qué escribe <code>echo ${f##*.}</code>?', o: ['Makefile', 'Una línea vacía', '.', 'file'], a: 0 },
 { id: 'u11p13', ref: 'l11-3', type: 'cmd', q: 'La variable <code>r</code> guarda una ruta. Escribe la orden que muestra sólo el nombre del archivo, con una expansión de parámetros.', a: ['echo "?\\$\\{r##\\*/\\}"?'], s: 'echo ${r##*/}' },
 { id: 'u11p14', ref: 'l11-3', type: 'match', q: 'Con <code>r=/home/alumno/docs/informe.final.pdf</code>, empareja.', pairs: [['${r%/*}', '/home/alumno/docs'], ['${r##*/}', 'informe.final.pdf'], ['${r##*.}', 'pdf'], ['${r#*/}', 'home/alumno/docs/informe.final.pdf']] },
 { id: 'u11p15', ref: 'l11-4', type: 'mc', q: 'En rutas.sh, ¿por qué la extensión se calcula con <code>##*.</code> y no con <code>#*.</code>?', o: ['Para quedarse con lo que va tras el último punto (gz y no tar.gz)', 'Porque # no funciona con el punto', 'Para quitar el directorio', 'Da igual: dan lo mismo'], a: 0 },
 { id: 'u11p16', ref: 'l11-4', type: 'mc', q: '<code>email=pepe@red.ujaen.es</code>. ¿Qué escribe <code>echo ${email##*@}</code>?', o: ['red.ujaen.es', 'pepe', 'es', 'ujaen.es'], a: 0 },
 { id: 'u11p17', ref: 'l11-4', type: 'order', q: 'Ordena las asignaciones de rutas.sh (cada una usa la anterior cuando hace falta).', items: ['ruta="$1"', 'nombre_completo="${ruta##*/}"', 'nombre_sin_extension="${nombre_completo%.*}"', 'extension="${nombre_completo##*.}"'] },
 { id: 'u11p18', ref: 'l11-4', type: 'tf', q: 'Con la ruta <code>/home/ana/v1.2/leeme</code>, <code>${ruta##*.}</code> da una extensión vacía.', a: false, e: '<p>Da <code>2/leeme</code>: el último punto está en el nombre del directorio. Por eso rutas.sh saca la extensión del nombre del archivo.</p>' },
 { id: 'u11p19', ref: 'l11-5', type: 'mc', q: '<code>f="mi foto de playa.jpg"</code>. ¿Qué escribe <code>echo "${f// /_}"</code>?', o: ['mi_foto_de_playa.jpg', 'mi_foto de playa.jpg', 'mifotodeplaya.jpg', 'mi foto de playa.jpg'], a: 0 },
 { id: 'u11p20', ref: 'l11-5', type: 'mc', q: '<code>s=banana</code>. ¿Qué escribe <code>echo "${s/a/o}"</code>?', o: ['bonana', 'bonono', 'banano', 'onana'], a: 0 },
 { id: 'u11p21', ref: 'l11-5', type: 'mc', q: '<code>s=banana</code>. ¿Qué escribe <code>echo "${s//a/}"</code>?', o: ['bnn', 'banana', 'bnana', 'Una línea vacía'], a: 0 },
 { id: 'u11p22', ref: 'l11-5', type: 'tf', q: 'En el patrón de <code>${v//?/*}</code>, el <code>?</code> significa «cualquier carácter».', a: true },
 { id: 'u11p23', ref: 'l11-6', type: 'mc', q: '<code>s=Linux</code>. ¿Qué escribe <code>echo ${s:1:3}</code>?', o: ['inu', 'Lin', 'nux', 'inux'], a: 0 },
 { id: 'u11p24', ref: 'l11-6', type: 'mc', q: '<code>set -- hola</code> e <code>i=2</code>. ¿Qué escribe <code>echo ${1:${i}:1}</code>?', o: ['l', 'o', 'la', 'h'], a: 0 },
 { id: 'u11p25', ref: 'l11-6', type: 'fill', q: 'Completa para escribir el <b>último</b> carácter de <code>v</code> calculando su posición.', blanks: [{ l: 'echo ${v:${#v}-___:1}', a: ['1'], s: '1' }] },
 { id: 'u11p26', ref: 'l11-7', type: 'mc', q: '<code>n=ana</code>. ¿Qué escribe <code>echo ${n^^}</code>?', o: ['ANA', 'Ana', 'anA', 'ana'], a: 0 },
 { id: 'u11p27', ref: 'l11-7', type: 'cmd', q: 'Escribe la orden que muestra la variable <code>nombre</code> con la primera letra en mayúscula.', a: ['echo "?\\$\\{nombre\\^\\}"?'], s: 'echo ${nombre^}' },
 { id: 'u11p28', ref: 'l11-7', type: 'mc', q: '<code>v=ABC</code>. ¿Qué escribe <code>echo ${v,}</code>?', o: ['aBC', 'abc', 'ABC', 'Abc'], a: 0 },
 { id: 'u11p29', ref: 'l11-8', type: 'mc', q: '¿Qué escribe <code>./invertir2.sh radar</code>?', o: ['Al revés: radar y radar es un palíndromo', 'Al revés: radar', 'radar es un palíndromo', 'Error. Debes escribir un solo argumento.'], a: 0 },
 { id: 'u11p30', ref: 'l11-8', type: 'mc', q: 'En invertir.sh, ¿qué pasa si se quitan las comillas de <code>echo -n "${1:${i}:1}"</code> y se llama con <code>"hola mundo"</code>?', o: ['Se pierde el espacio: odnumaloh', 'Sale igual: odnum aloh', 'Da error', 'Sale al derecho'], a: 0 },
 { id: 'u11p31', ref: 'l11-8', type: 'tf', q: 'En invertir2.sh, la palabra es un palíndromo si <code>"$invertida"</code> es igual a <code>"$1"</code>.', a: true },
 { id: 'u11p32', ref: 'l11-9', type: 'mc', q: '¿Qué escribe <code>printf "%d-%d\\n" 1 2 3</code>?', o: ['1-2 y, en otra línea, 3-0', '1-2-3', '1-2', '1-2 y, en otra línea, 3-'], a: 0, e: '<p>El formato se reaplica a 3 y el %d que falta toma el valor 0.</p>' },
 { id: 'u11p33', ref: 'l11-9', type: 'multi', q: '¿Cuáles son secuencias de escape que estudia la práctica para printf?', o: ['\\n', '\\t', '\\\\', '%s', '%d'], a: [0, 1, 2] },
 { id: 'u11p34', ref: 'l11-9', type: 'mc', q: '¿Qué hace <code>printf "%4d\\n" 10</code>?', o: ['Escribe 10 alineado a la derecha en 4 columnas', 'Escribe 4 veces el 10', 'Escribe 10,0000', 'Escribe 0010'], a: 0 },
 { id: 'u11p35', ref: 'l11-10', type: 'mc', q: '¿Qué escribe <code>printf "%8s|\\n" hola</code>?', o: ['    hola| (4 espacios delante)', 'hola    |', 'hola|', '        hola|'], a: 0 },
 { id: 'u11p36', ref: 'l11-10', type: 'mc', q: 'En el aula, ¿qué escribe <code>printf "%.1f\\n" 2,75</code>?', o: ['2,8', '2,7', '2.8', '3'], a: 0, e: '<p>Redondea a un decimal: 2,8 (con coma, por el locale es_ES).</p>' },
 { id: 'u11p37', ref: 'l11-10', type: 'cmd', q: 'Guarda en la variable <code>res</code>, con printf, el texto <code>hola</code> alineado a la derecha en 6 columnas (sin salto de línea).', a: ['printf -v res "%6s" "?hola"?'], s: 'printf -v res "%6s" hola' },
 { id: 'u11p38', ref: 'l11-10', type: 'mc', q: 'Tras <code>printf -v res "%10.3f\\n" 1234,45433</code>, ¿por qué <code>echo ${res}</code> no muestra los espacios iniciales?', o: ['Porque sin comillas la división en palabras se come los espacios y el salto de línea', 'Porque printf -v no guarda los espacios', 'Porque res está vacía', 'Porque %10.3f no rellena con espacios'], a: 0 },
 { id: 'u11p39', ref: 'l11-11', type: 'mc', q: 'Con <code>./piramideasteriscos 3</code>, ¿cuál es la primera línea?', o: ['Dos espacios, dos asteriscos y dos espacios', 'Un asterisco', 'Seis asteriscos', 'Tres espacios y un asterisco'], a: 0 },
 { id: 'u11p40', ref: 'l11-11', type: 'mc', q: '¿Qué detecta <code>${1} = *[^0-9]*</code> dentro de <code>[[ ]]</code>?', o: ['Que el argumento contiene algún carácter que no es una cifra', 'Que el argumento empieza por una cifra', 'Que el argumento es mayor que 9', 'Que el argumento está vacío'], a: 0 }
],
flash: [
 ['Expansión de parámetros', 'Herramientas de bash para manipular cadenas sin órdenes externas'],
 ['${#v}', 'Longitud de v · ${#2} longitud del parámetro 2 · ${#} nº de parámetros'],
 ['$#var', '¡No es la longitud! $# seguido del texto var'],
 ['${v%p}', 'Quita el sufijo MÁS CORTO que coincide con p'],
 ['${v%%p}', 'Quita el sufijo MÁS LARGO que coincide con p'],
 ['${v#p}', 'Quita el prefijo MÁS CORTO que coincide con p'],
 ['${v##p}', 'Quita el prefijo MÁS LARGO que coincide con p'],
 ['Toronto', '%o* → Toront · %%o* → T · #*o → ronto · ##*o → (vacía)'],
 ['# frente a %', 'En el teclado # está a la izquierda de $ (principio) y % a la derecha (final)'],
 ['Directorio de una ruta', '${ruta%/*} · /usr/bin/calendar → /usr/bin'],
 ['Nombre del archivo', '${ruta##*/} · /usr/bin/calendar → calendar'],
 ['Extensión', '${n##*.} → gz · ${n#*.} → tar.gz (con n=copia.tar.gz)'],
 ['Nombre sin extensión', '${n%.*} → informe.final (n=informe.final.pdf)'],
 ['Email', '${email%%@*} usuario · ${email##*@} dominio'],
 ['Patrón sin coincidencia', 'La cadena sale entera, sin error'],
 ['${v/p/c}', 'Sustituye la primera coincidencia de p por c'],
 ['${v//p/c}', 'Sustituye todas · "${contrasena//?/*}" → ******** · c vacía = borrar'],
 ['Comillas y *', '"${v//?/*}": sin comillas, los * se expanden a los archivos del directorio'],
 ['${v:i:n}', 'n caracteres desde la posición i (desde 0) · abc123 → ${dato:2:3}=c12'],
 ['${1:${i}:1}', 'Un carácter del parámetro 1 en la posición i'],
 ['^ ^^ , ,,', 'Primera mayúscula · todo mayúsculas · primera minúscula · todo minúsculas (sólo bash)'],
 ['Palabra al revés', 'i=$(( ${#1} - 1 )); while [ ${i} -ge 0 ]; echo -n "${1:${i}:1}"; echo final'],
 ['printf', 'printf formato argumentos... · no añade \\n al final'],
 ['Especificadores', '%s cadena · %d entero · %f real · escapes \\n \\t \\\\'],
 ['Reutilizar el formato', 'Sobran argumentos: se reaplica · faltan: cadena vacía o 0'],
 ['Ancho', '%6s derecha · %-8s izquierda · "%-8s:%s" hola mundo → hola, 4 espacios y :mundo'],
 ['Precisión', '%10.3f: 10 en total, 3 decimales (coma en es_ES) · %10.3s: como mucho 3 caracteres'],
 ['printf -v', 'printf -v res "…" … guarda en res · echo "[${res}]" muestra espacios y \\n'],
 ['Pirámide', 'printf "%${1}.${i}s%-${1}.${i}s\\n" "${cad}" "${cad}" · validar con -z y *[^0-9]*']
],
cheat: `
<div class="panel"><h3>P11 · Longitud, prefijos y sufijos</h3><table><tr><td><code>\${#v}</code> · <code>\${#1}</code></td><td>longitud · ¡<code>\${#}</code> es el nº de parámetros!</td></tr><tr><td><code>\${v%p}</code> · <code>\${v%%p}</code></td><td>quita sufijo corto · largo</td></tr><tr><td><code>\${v#p}</code> · <code>\${v##p}</code></td><td>quita prefijo corto · largo</td></tr><tr><td>Toronto</td><td>%o* Toront · %%o* T · #*o ronto · ##*o vacía</td></tr><tr><td><code>\${r%/*}</code> · <code>\${r##*/}</code></td><td>directorio · nombre del archivo</td></tr><tr><td><code>\${n%.*}</code> · <code>\${n##*.}</code> · <code>\${n#*.}</code></td><td>sin extensión · extensión · desde el primer punto</td></tr><tr><td><code>\${e%%@*}</code> · <code>\${e##*@}</code></td><td>usuario · dominio del email</td></tr><tr><td><code>mv "\${f}" "\${f%.txt}.bak"</code></td><td>cambiar la extensión</td></tr></table></div>
<div class="panel"><h3>P11 · Sustituir, subcadenas, mayúsculas</h3><table><tr><td><code>"\${v/p/c}"</code> · <code>"\${v//p/c}"</code></td><td>primera · todas (con comillas)</td></tr><tr><td><code>"\${c//?/*}"</code></td><td>aJds34.$ → ********</td></tr><tr><td><code>"\${v// /_}"</code> · <code>"\${v// /}"</code></td><td>espacios por _ · borrar espacios</td></tr><tr><td><code>\${v:i:n}</code> · <code>\${v:i:1}</code></td><td>subcadena desde i (desde 0) · un carácter</td></tr><tr><td><code>\${1:\${i}:1}</code></td><td>carácter i del parámetro 1</td></tr><tr><td><code>\${v^}</code> · <code>\${v^^}</code></td><td>primera mayúscula · todo mayúsculas</td></tr><tr><td><code>\${v,}</code> · <code>\${v,,}</code></td><td>primera minúscula · todo minúsculas</td></tr><tr><td><code>echo -n "\${1:\${i}:1}"</code></td><td>invertir: i de \${#1}-1 a 0</td></tr></table></div>
<div class="panel"><h3>P11 · printf</h3><table><tr><td><code>printf formato args</code></td><td>sin \\n automático</td></tr><tr><td><code>%s</code> · <code>%d</code> · <code>%f</code></td><td>cadena · entero · real</td></tr><tr><td><code>\\n</code> · <code>\\t</code> · <code>\\\\</code></td><td>salto · tabulador · barra</td></tr><tr><td><code>%6s</code> · <code>%-8s</code></td><td>derecha · izquierda</td></tr><tr><td><code>%10.3f</code> · <code>1234,45433</code></td><td>1234,454 con 2 espacios delante (coma: locale es_ES)</td></tr><tr><td><code>%10.3s</code></td><td>ancho 10, máx. 3 caracteres</td></tr><tr><td><code>printf -v res …</code></td><td>guarda en res · <code>echo "[\${res}]"</code></td></tr><tr><td><code>%\${1}.\${i}s%-\${1}.\${i}s</code></td><td>anchos desde variables (pirámide)</td></tr></table></div>`
});
