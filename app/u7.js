/* u7.js — Práctica 07: Programación en shell. Primeros pasos */
(window.UNITS = window.UNITS || []).push({
id: 'u7', order: 7, n: 'P07', title: 'Shell scripts: primeros pasos',
desc: 'Qué es un shell script y para qué sirve, el shebang, los comentarios, nano, chmod +x y ./, type -a y la carpeta ~/bin, read y $( ), depuración con bash -x -v -n, parámetros posicionales y especiales ($0 $# $* $@ $$), variables y comillas.',
practiceDesc: 'Todos los formatos sobre anatomía de un script, ejecución y PATH, parámetros, variables, comillas y depuración.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l7-1', title: 'Por qué automatizar con scripts', min: 6, steps: [
 { k: 'predict', type: 'mc', q: 'Dos usuarios distintos, <code>pepe</code> y <code>juan</code>, tienen el mismo UID 3000. ¿Qué pasa?', o: ['El sistema no los distingue: cada uno puede acceder a los ficheros del otro', 'Nada: el sistema los distingue por el nombre de usuario', 'El segundo usuario no puede iniciar sesión', 'Linux impide que dos cuentas tengan el mismo UID'], a: 0 },
 { k: 'learn', h: 'Tareas repetitivas', b: `
<p>Linux trae cientos de órdenes listas para usar, pero siempre hay tareas <b>repetitivas</b>, con <b>secuencias largas</b> de órdenes o con una <b>sintaxis difícil de recordar</b>. Conviene automatizarlas para ahorrar tiempo y, sobre todo, para <b>evitar errores</b>.</p>
<p>La forma de automatizarlas son pequeños programas que ejecuta el intérprete de órdenes: los <b>shell scripts</b> (guiones).</p>
<div class="key"><b>Versiones</b>Ubuntu 26.04 LTS trae bash 5.3 y Ubuntu 24.04 LTS, bash 5.2. Los ejemplos de la práctica se comportan igual en las dos; solo cambia la redacción de algunos mensajes de error (por ejemplo el de <code>bash -n</code>). Los ejemplos son de Ubuntu 24.04, la versión del aula.</div>` },
 { k: 'learn', h: 'El ejemplo de la práctica: UID repetidos', b: `
<p>Una tarea de auditoría: comprobar que no hay dos usuarios con el <b>mismo UID</b>. El sistema siempre usa el UID, así que dos cuentas con el mismo número pueden entrar en los ficheros de la otra aunque tengan nombres distintos.</p>
<p>A mano habría que mirar que en <code>/etc/passwd</code> no haya dos líneas con la tercera columna igual. Con una sola orden:</p>
<pre class="code">cat /etc/passwd | awk -F: '{print $3}' | sort | uniq -d</pre>
<div class="tbl"><table><tr><th>Trozo</th><th>Qué hace</th></tr>
<tr><td><code>awk -F:</code></td><td>procesa texto; <code>-F:</code> fija los dos puntos como separador de campos</td></tr>
<tr><td><code>'{print $3}'</code></td><td>imprime el tercer campo de cada línea: el UID</td></tr>
<tr><td><code>sort</code></td><td>ordena, porque <code>uniq</code> solo detecta repetidas si son <b>adyacentes</b></td></tr>
<tr><td><code>uniq -d</code></td><td>muestra solo las líneas duplicadas</td></tr></table></div>
<p>Es difícil de recordar y escribir, así que se guarda en un script, <code>urepetidos.sh</code>, que hace lo mismo con solo llamarlo: <code>./urepetidos.sh</code> → <code>3000</code>.</p>` },
 { k: 'demo', h: 'La orden en directo', setup: { run: ['useradd -m -u 3000 pepe', 'useradd -m -o -u 3000 juan'] }, cmds: ['tail -3 /etc/passwd', "cat /etc/passwd | awk -F: '{print $3}'", "cat /etc/passwd | awk -F: '{print $3}' | sort | uniq -d", "cat /etc/passwd | awk -F: '{print $3}' | uniq -d"], notes: ['pepe y juan comparten UID 3000.', 'awk deja solo el tercer campo de cada línea.', 'Ordenado y con uniq -d sale el UID repetido.', 'Sin sort, las dos líneas 3000 son adyacentes aquí por casualidad; en general no lo serán y uniq -d no las detectaría.'] },
 { k: 'q', type: 'order', q: 'Ordena la tubería que muestra los UID repetidos.', items: ['cat /etc/passwd', "awk -F: '{print $3}'", 'sort', 'uniq -d'], sep: '|' },
 { k: 'q', type: 'tf', q: '<code>uniq -d</code> detecta todas las líneas repetidas de un fichero aunque no estén seguidas.', a: false, e: '<p>uniq solo compara cada línea con la anterior. Por eso la práctica ordena antes con <code>sort</code>.</p>' },
 { k: 'q', type: 'mc', q: 'En <code>awk -F: \'{print $3}\'</code>, ¿qué indica <code>-F:</code>?', o: ['Que el separador de campos son los dos puntos', 'Que se lea el fichero de configuración', 'Que se impriman 3 campos', 'Que se ignoren las líneas con dos puntos'], a: 0 },
 { k: 'term', task: 'En <code>cuentas.txt</code> hay líneas con el formato de <code>/etc/passwd</code>. Muestra <b>solo</b> los UID que están repetidos.', setup: { mk: [['cuentas.txt', 'f', 0o664, 'root:x:0:0:root:/root:/bin/bash\nana:x:1001:1001::/home/ana:/bin/bash\nluis:x:1002:1002::/home/luis:/bin/bash\neva:x:1003:1003::/home/eva:/bin/bash\nsara:x:1002:1004::/home/sara:/bin/bash\nleo:x:1005:1005::/home/leo:/bin/bash\n']] }, checks: [{ t: 'out', re: '^1002$', l: 'Sale el UID repetido, 1002' }, { t: 'cmd', re: 'uniq -d', l: 'Has usado <code>uniq -d</code>' }, { t: 'cmd', re: 'sort', l: 'Has ordenado antes de uniq' }], hint: 'El UID es el tercer campo y el separador son los dos puntos.', sol: ["cat cuentas.txt | awk -F: '{print $3}' | sort | uniq -d"] },
 { k: 'trap', b: 'En el ejemplo de <code>urepetidos.sh</code> de la práctica falta <code>sort</code> (<code>… | awk -F: \'{print $3}\' | uniq -d</code>), pero el texto de la página 3 sí lo pone. Sin sort, uniq -d solo ve las repetidas si están seguidas: la versión correcta es la que ordena.' },
 { k: 'recap', points: ['Un shell script automatiza tareas repetitivas, largas o difíciles de recordar, y evita errores.', 'Dos cuentas con el mismo UID son un fallo grave: el sistema siempre identifica por UID.', 'awk -F: \'{print $3}\' saca el tercer campo; sort ordena; uniq -d muestra las repetidas adyacentes.', 'Ubuntu 26.04 trae bash 5.3; 24.04 (aula), bash 5.2: solo cambian algunos mensajes.'], feyn: 'Explica a un compañero por qué hace falta sort antes de uniq -d.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-2', title: 'Anatomía de un script', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué indica la primera línea <code>#!/bin/bash</code> de un script?', o: ['Qué intérprete debe ejecutarlo', 'Que es un comentario sin importancia', 'El directorio donde se guarda', 'Que el script necesita permisos de root'], a: 0 },
 { k: 'learn', h: 'Qué es un shell script', b: `
<p>Un shell script es un <b>fichero de texto</b> con una o más órdenes que realizan una tarea concreta. Son las mismas órdenes que escribirías a mano; el intérprete las lee <b>una a una</b> y las ejecuta por orden.</p>
<p>Los scripts <b>no se compilan</b>: basta escribirlos con un editor de textos y darles permiso de ejecución.</p>
<pre class="code">#!/bin/bash
# Autor: Francisco Conde Rodríguez
# Descripción: Escribe los UID repetidos
cat /etc/passwd | awk -F: '{print $3}' | sort | uniq -d</pre>` },
 { k: 'learn', h: 'Las tres partes', b: `
<div class="tbl"><table><tr><th>Parte</th><th>Qué es</th></tr>
<tr><td>(1) Cabecera, el <b>shebang</b></td><td>Primera línea. Empieza por <code>#!</code> seguido de la <b>ruta absoluta</b> del intérprete. Dice al sistema qué shell debe ejecutar el fichero.</td></tr>
<tr><td>(2) <b>Comentarios</b></td><td>Empiezan con <code>#</code>. Como mínimo, el autor y para qué sirve. El intérprete ignora desde <code>#</code> hasta el final de la línea.</td></tr>
<tr><td>(3) <b>Órdenes</b></td><td>Se escriben igual que en la consola.</td></tr></table></div>
<div class="key"><b>Importante</b><code>#!</code> deben ser los <b>dos primeros bytes</b> del fichero. Si hay una línea en blanco o un espacio delante, el sistema no lo reconoce.</div>
<div class="key"><b>Cuándo # es comentario</b>Solo si va al <b>principio de una línea o de una palabra</b>. En medio o al final de una palabra es un carácter normal: <code>echo a#b</code> escribe <code>a#b</code>; <code>echo a #b</code> escribe <code>a</code>.</div>` },
 { k: 'learn', h: 'Nombre, shebang y estilo', b: `
<p>Por convención los scripts de bash terminan en <code>.sh</code>, pero <b>funcionan sin la extensión</b>: lo único imprescindible para ejecutarlos es el <b>permiso de ejecución</b>.</p>
<p>Al shebang también se le llama <b>hash-bang</b> o <b>sharpbang</b>: hash (<code>#</code>) + bang (<code>!</code>). La ruta de bash se averigua con <code>which bash</code> → <code>/usr/bin/bash</code>. En Ubuntu <code>/bin</code> es un enlace simbólico a <code>/usr/bin</code>, así que <code>#!/bin/bash</code> y <code>#!/usr/bin/bash</code> son el mismo programa.</p>
<p>Normas de estilo: empezar con comentarios que digan quién lo escribió, cuándo y qué hace:</p>
<pre class="code">#!/bin/bash
# Título: prueba
# Fecha: 5/10/2024
# Autor: Profesor de SO
# Versión: 1.0
# Descripción: Guion de prueba para la práctica x
# Opciones: Ninguna
# Uso: prueba directorio</pre>` },
 { k: 'demo', h: 'Dónde está bash', setup: { mk: [['urepetidos.sh', 'f', 0o775, "#!/bin/bash\n# Autor: Francisco Conde Rodríguez\n# Descripción: Escribe los UID repetidos\ncat /etc/passwd | awk -F: '{print $3}' | sort | uniq -d\n"]], run: ['useradd -m -u 3000 pepe', 'useradd -m -o -u 3000 juan'] }, cmds: ['which bash', 'ls -ld /bin', 'cat urepetidos.sh', './urepetidos.sh', 'echo a#b', 'echo a #b'], notes: ['La ruta real de bash.', '/bin apunta a usr/bin: las dos rutas sirven en el shebang.', 'Shebang, dos comentarios y la orden.', 'Hace el trabajo de la tubería larga.', '# en medio de una palabra no es comentario.', 'Al principio de una palabra, sí: #b no se escribe.'] },
 { k: 'q', type: 'order', q: 'Ordena las partes de un script tal como aparecen en el fichero.', items: ['Shebang: #!/bin/bash', 'Comentarios: autor y descripción', 'Órdenes'] },
 { k: 'q', type: 'multi', q: '¿Qué afirmaciones sobre el shebang son ciertas?', o: ['Debe ocupar los dos primeros bytes del fichero', 'Va seguido de la ruta absoluta del intérprete', 'También se llama hash-bang o sharpbang', 'Puede ir en cualquier línea si empieza por #!', 'Sin él el script no se puede ejecutar nunca'], a: [0, 1, 2], e: '<p>Si no hay shebang, bash ejecuta el fichero con bash igualmente; el shebang sirve para elegir el intérprete correcto.</p>' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo precio#10 #oferta</code>?', o: ['precio#10', 'precio#10 #oferta', 'precio', 'Nada: es un comentario'], a: 0, e: '<p>El primer # está en medio de una palabra (no es comentario); el segundo empieza palabra y comenta el resto.</p>' },
 { k: 'q', type: 'tf', q: 'Un script llamado <code>copia</code> (sin <code>.sh</code>) no se puede ejecutar.', a: false, e: '<p>.sh es solo una convención: basta con el permiso de ejecución.</p>' },
 { k: 'q', type: 'fill', q: 'Completa.', blanks: [{ l: 'Orden que muestra la ruta de bash', a: ['which bash'], s: 'which bash' }, { l: 'Caracteres con los que empieza el shebang', a: ['#!'], s: '#!' }, { l: 'En Ubuntu, /bin es un enlace simbólico a…', a: ['/usr/bin', 'usr/bin'], s: '/usr/bin' }] },
 { k: 'trap', b: 'El # no solo es comentario «al principio de una línea»: lo es <b>al principio de una línea o de una palabra</b>: <code>ls -l # listado</code> también lleva comentario.' },
 { k: 'recap', points: ['Script = fichero de texto con órdenes; no se compila; se ejecuta línea a línea.', 'Partes: shebang (#! + ruta absoluta, dos primeros bytes), comentarios (autor y descripción) y órdenes.', '# es comentario al principio de línea o de palabra.', '.sh es convención; lo imprescindible es el permiso de ejecución.', 'which bash → /usr/bin/bash; /bin es enlace a /usr/bin.'], feyn: 'Explica qué pasaría si el shebang estuviera en la segunda línea del fichero.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-3', title: '¡Hola mundo!: escribir y ejecutar', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Acabas de crear <code>holamundo.sh</code> en tu carpeta personal y le has dado permiso de ejecución. Escribes <code>holamundo.sh</code>. ¿Qué pasa?', o: ['El intérprete no lo encuentra', 'Se ejecuta y escribe ¡Hola Mundo!', 'Se abre en el editor', 'Pide la contraseña'], a: 0 },
 { k: 'learn', h: 'Paso 1: escribirlo con nano', b: `
<p>Desde tu directorio base (<code>cd</code> sin argumentos te lleva a él):</p>
<pre class="code">nano holamundo.sh</pre>
<p>Escribe el programa:</p>
<pre class="code">#!/bin/bash
# Autor: Francisco de Asís Conde Rodríguez
# Descripción: Primer programa shell
echo ¡Hola Mundo!</pre>
<div class="tbl"><table><tr><th>En nano</th><th>Acción</th></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>O</kbd></td><td>guardar (pide confirmar el nombre con <kbd>Intro</kbd>)</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>X</kbd></td><td>salir (si hay cambios sin guardar, pregunta)</td></tr></table></div>
<p>Si prefieres el editor gráfico: <code>gnome-text-editor holamundo.sh &amp;</code>. El <code>&amp;</code> lo lanza en <b>segundo plano</b>: la terminal no se queda bloqueada esperando a que cierres el editor.</p>
<div class="analogy"><b>En esta web</b>La terminal tiene su propio nano: escribe <code>nano fichero</code>, edita, guarda con <kbd>Ctrl</kbd>+<kbd>O</kbd> (o el botón ^O) y sal con <kbd>Ctrl</kbd>+<kbd>X</kbd>.</div>` },
 { k: 'learn', h: 'Pasos 2 y 3: permiso y ejecución', b: `
<pre class="code">chmod +x holamundo.sh
./holamundo.sh
¡Hola Mundo!</pre>
<p>Si escribes solo <code>holamundo.sh</code>, el intérprete responde <code>holamundo.sh: no se encontró la orden</code>. Busca las órdenes en los directorios de la variable <b>PATH</b>, y el directorio actual <b>no está</b> entre ellos. Por eso hay que decir dónde está, aunque sea con una ruta relativa: <code>./holamundo.sh</code>.</p>
<div class="key"><b>Dos permisos, dos errores</b>Sin <code>x</code>: <code>bash: ./holamundo.sh: Permiso denegado</code>. Sin <code>./</code>: no se encuentra la orden. También puedes ejecutarlo sin permiso x pasándoselo al intérprete: <code>bash holamundo.sh</code> (solo necesita lectura).</div>
<div class="trap"><b>Dos redacciones del mismo error</b>En el Ubuntu de la práctica el mensaje es <code>holamundo.sh: no se encontró la orden</code>. La terminal de esta web escribe <code>orden no encontrada</code> cuando tecleas la orden a mano y <code>no se encontró la orden</code> dentro de un script. Las dos significan lo mismo: el nombre no está en ningún directorio del PATH.</div>` },
 { k: 'demo', h: 'Los tres pasos', setup: {}, cmds: ["echo '#!/bin/bash' > holamundo.sh", "echo 'echo ¡Hola Mundo!' >> holamundo.sh", 'cat holamundo.sh', './holamundo.sh', 'chmod +x holamundo.sh', 'holamundo.sh', './holamundo.sh', 'bash holamundo.sh'], fail: [5], notes: ['Aquí lo escribimos con echo; en clase, con nano.', '>> añade la segunda línea.', 'El script completo.', 'Todavía no tiene permiso de ejecución.', 'Ahora sí: chmod +x.', 'Sin ./ el intérprete lo busca en el PATH y no lo encuentra.', 'Con la ruta relativa funciona.', 'bash fichero solo necesita permiso de lectura.'] },
 { k: 'q', type: 'order', q: 'Ordena los pasos para ejecutar tu primer script.', items: ['nano holamundo.sh', 'Escribir el shebang y las órdenes', 'Guardar con Ctrl+O y salir con Ctrl+X', 'chmod +x holamundo.sh', './holamundo.sh'] },
 { k: 'q', type: 'match', q: 'Empareja cada mensaje con su causa.', pairs: [['holamundo.sh: no se encontró la orden', 'falta ./ y el directorio no está en el PATH'], ['bash: ./holamundo.sh: Permiso denegado', 'falta el permiso de ejecución'], ['¡Hola Mundo!', 'tiene permiso x y se ha llamado con ./']] },
 { k: 'q', type: 'mc', q: '¿Para qué sirve el <code>&amp;</code> en <code>gnome-text-editor holamundo.sh &amp;</code>?', o: ['Para lanzar el editor en segundo plano y seguir usando la terminal', 'Para abrirlo como root', 'Para guardar automáticamente', 'Para abrir dos ficheros a la vez'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que da permiso de ejecución a <code>holamundo.sh</code>.', a: ['chmod \\+x holamundo\\.sh', 'chmod u\\+x holamundo\\.sh', 'chmod a\\+x holamundo\\.sh', 'chmod 7[57][57] holamundo\\.sh'], s: 'chmod +x holamundo.sh' },
 { k: 'term', task: 'Crea <code>holamundo.sh</code> con el shebang de bash y una orden que escriba <code>¡Hola Mundo!</code>, dale permiso de ejecución y ejecútalo. Puedes usar <code>nano holamundo.sh</code> o <code>echo</code> con redirecciones.', setup: {}, checks: [{ t: 'data', p: 'holamundo.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'La primera línea es el shebang de bash' }, { t: 'bits', p: 'holamundo.sh', who: 'u', has: 'x', l: 'Tiene permiso de ejecución' }, { t: 'out', re: '¡Hola Mundo!', l: 'Al ejecutarlo escribe ¡Hola Mundo!' }], hint: 'Con echo: primero <code>echo \'#!/bin/bash\' &gt; holamundo.sh</code> y luego añade la orden con <code>&gt;&gt;</code>. Las comillas simples evitan que bash interprete la exclamación.', sol: ["echo '#!/bin/bash' > holamundo.sh", "echo 'echo ¡Hola Mundo!' >> holamundo.sh", 'chmod +x holamundo.sh', './holamundo.sh'] },
 { k: 'trap', b: 'En una terminal real, <code>echo "#!/bin/bash"</code> con comillas <b>dobles</b> falla: en bash interactivo <code>!</code> dentro de comillas dobles activa la expansión del historial. Usa comillas simples o escribe el script con nano. Dentro de un script no pasa.' },
 { k: 'recap', points: ['nano fichero: Ctrl+O guarda (confirmar con Intro), Ctrl+X sale.', 'gnome-text-editor fichero &: editor gráfico en segundo plano.', 'chmod +x da permiso de ejecución; sin él: Permiso denegado.', 'Se ejecuta con ./script: el directorio actual no está en el PATH.', 'bash script lo ejecuta sin permiso x (basta con lectura).'], feyn: 'Explica por qué hace falta escribir ./ delante del nombre del script.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-4', title: 'Nombre y sitio: type -a y ~/bin', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Llamas <code>test</code> a tu script y escribes <code>test</code>. ¿Qué se ejecuta?', o: ['La orden interna test del intérprete', 'Tu script', 'Nada: da error', 'Primero tu script y luego la orden'], a: 0 },
 { k: 'learn', h: 'Elegir un nombre libre', b: `
<p>Si el nombre ya es de una orden interna del intérprete o de una orden del sistema, habrá confusiones. Antes de elegirlo se comprueba con:</p>
<pre class="code">type -a nombre</pre>
<pre class="code">$ type -a holamundo.sh
bash: type: holamundo.sh: no encontrado
$ type -a test
test es una orden interna del intérprete de órdenes
test is /usr/bin/test
test is /bin/test</pre>
<p><code>holamundo.sh</code> está libre; <code>test</code> (o <code>ls</code>) no.</p>` },
 { k: 'learn', h: 'La carpeta ~/bin', b: `
<p>El script puede ir en cualquier carpeta donde tengas permisos, pero se recomienda una carpeta para tus ejecutables: <code>~/bin</code>, colgando de tu directorio base.</p>
<p>En Ubuntu, <code>~/.profile</code> se ejecuta al <b>iniciar la sesión</b> y añade <code>~/bin</code> (y <code>~/.local/bin</code>) al <b>PATH</b> <b>si el directorio existe</b>. Lo ves con <code>echo $PATH</code>.</p>
<pre class="code">mkdir ~/bin
mv holamundo.sh ~/bin/
# cerrar la sesión y volver a entrar
cd /tmp
holamundo.sh
¡Hola Mundo!</pre>
<div class="key"><b>¿Por qué cerrar la sesión?</b>~/.profile solo se lee al entrar. Si creas ~/bin con la sesión abierta, el PATH todavía no la incluye. <b>En esta web</b>, <code>exit</code> en la terminal principal simula volver a entrar (y <code>source ~/.profile</code> también lo relee).</div>` },
 { k: 'demo', h: 'De ./ a ejecutarlo desde cualquier sitio', setup: { mk: [['holamundo.sh', 'f', 0o775, '#!/bin/bash\necho ¡Hola Mundo!\n']] }, cmds: ['type -a holamundo.sh', 'type -a test', 'echo $PATH', 'mkdir ~/bin', 'mv holamundo.sh ~/bin/', 'holamundo.sh', 'exit', 'echo $PATH', 'cd /tmp', 'holamundo.sh', 'type holamundo.sh'], fail: [5], notes: ['Nombre libre.', 'Nombre ocupado: orden interna y programas.', 'Aún no aparece ~/bin.', '', '', 'Todavía no: el PATH se calculó al entrar.', 'Simulamos cerrar y abrir la sesión.', 'Ahora /home/alumno/bin está al principio del PATH.', '', 'Desde cualquier directorio y sin ./', 'type muestra dónde lo encuentra.'] },
 { k: 'q', type: 'mc', q: '¿Qué orden comprueba si un nombre ya pertenece a una orden interna o del sistema?', o: ['type -a nombre', 'which -a nombre', 'ls -a nombre', 'find / -name nombre'], a: 0 },
 { k: 'q', type: 'tf', q: 'Tras <code>mkdir ~/bin</code>, los scripts que copies allí se pueden ejecutar por su nombre inmediatamente, sin cerrar la sesión.', a: false, e: '<p>~/.profile añade ~/bin al PATH al iniciar la sesión y solo si ya existe. Hay que cerrar la sesión y volver a entrar.</p>' },
 { k: 'q', type: 'multi', q: '¿Qué directorios añade <code>~/.profile</code> al PATH si existen?', o: ['~/bin', '~/.local/bin', '. (el directorio actual)', '/tmp', '~/Escritorio'], a: [0, 1] },
 { k: 'q', type: 'mc', q: 'Escribes <code>type -a ls</code>. ¿Qué esperas?', o: ['Una o varias rutas: ls es una orden del sistema', 'bash: type: ls: no encontrado', 'ls es una palabra clave del intérprete', 'El contenido del directorio'], a: 0 },
 { k: 'term', task: 'Tienes <code>holamundo.sh</code> (ya ejecutable) en tu carpeta personal. Déjalo en <code>~/bin</code>, «vuelve a entrar» en la sesión con <code>exit</code> y ejecútalo <b>por su nombre</b> estando en <code>/tmp</code>.', setup: { mk: [['holamundo.sh', 'f', 0o775, '#!/bin/bash\necho ¡Hola Mundo!\n']] }, checks: [{ t: 'exists', p: '/home/alumno/bin/holamundo.sh', l: 'El script está en ~/bin' }, { t: 'cwd', p: '/tmp', l: 'Estás en /tmp' }, { t: 'cmd', re: '^holamundo\\.sh$', l: 'Lo has llamado solo por su nombre' }, { t: 'out', re: '¡Hola Mundo!', l: 'Se ha ejecutado' }], hint: 'mkdir ~/bin, mv, exit (simula cerrar la sesión), cd /tmp y el nombre.', sol: ['mkdir ~/bin', 'mv holamundo.sh ~/bin/', 'exit', 'cd /tmp', 'holamundo.sh'] },
 { k: 'trap', b: '<code>type -a</code> en un nombre libre no dice «no existe»: dice <code>bash: type: holamundo.sh: no encontrado</code>. Y con <code>-a</code> las rutas salen en inglés («test is /usr/bin/test»), aunque el resto esté en español.' },
 { k: 'recap', points: ['type -a nombre: comprueba si el nombre ya es una orden (interna, palabra clave o programa).', 'Carpeta recomendada: ~/bin.', '~/.profile añade ~/bin y ~/.local/bin al PATH al iniciar la sesión, si existen.', 'Tras crear ~/bin hay que cerrar la sesión y volver a entrar.', 'Con ~/bin en el PATH, el script se ejecuta por su nombre desde cualquier directorio.'], feyn: 'Explica qué hace ~/.profile con ~/bin y por qué no basta con crear la carpeta.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-5', title: 'Leer datos: read y $( )', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>echo "Hoy es $(date)"</code>?', o: ['Hoy es seguido de la fecha y hora actuales', 'Hoy es $(date)', 'Hoy es date', 'Un error de sintaxis'], a: 0 },
 { k: 'learn', h: 'El script de la práctica', b: `
<pre class="code">#!/bin/bash
# Autora: Lina García Cabrera
# Descripción: Imprime la fecha y el contenido de una
# carpeta que lee de la entrada

echo "Hoy es $(date)"

echo -e "\\nEscribe la ruta al directorio"
read la_ruta

echo -e "\\n tu ruta tiene los siguientes archivos y carpetas: "
ls "$la_ruta"</pre>
<div class="tbl"><table><tr><th>Línea</th><th>Qué hace</th></tr>
<tr><td><code>$(date)</code></td><td><b>Sustitución de órdenes</b>: ejecuta date y pone su salida en su lugar. La forma antigua, con comillas invertidas <code>\`date\`</code>, también funciona, pero se lee peor y <b>no se puede anidar</b>.</td></tr>
<tr><td><code>echo -e</code></td><td>interpreta los caracteres de escape: <code>\\n</code> es un salto de línea</td></tr>
<tr><td><code>read la_ruta</code></td><td>lee una línea del teclado y la guarda en la variable <code>la_ruta</code></td></tr>
<tr><td><code>ls "$la_ruta"</code></td><td>las comillas dobles hacen que una ruta con espacios llegue entera a ls</td></tr></table></div>` },
 { k: 'demo', h: 'Pruébalo', setup: { mk: [['leer.sh', 'f', 0o775, '#!/bin/bash\n# Autora: Lina García Cabrera\necho "Hoy es $(date)"\necho -e "\\nEscribe la ruta al directorio"\nread la_ruta\necho -e "\\n tu ruta tiene los siguientes archivos y carpetas: "\nls "$la_ruta"\n'], ['Mis fotos', 'd'], ['Mis fotos/playa.jpg', 'f'], ['Mis fotos/rio.jpg', 'f']] }, cmds: ['./leer.sh', 'Mis fotos', 'echo "Somos $(whoami) en $(pwd)"', 'echo -e "uno\\tdos\\ntres"', 'echo "uno\\tdos"'], notes: ['El script espera a que escribas la ruta.', 'Lo que escribes es la línea que lee read; con comillas en el script, el espacio no rompe la ruta.', 'Varias sustituciones en una misma línea.', '-e interpreta \\t y \\n.', 'Sin -e, bash escribe la barra tal cual.'] },
 { k: 'q', type: 'mc', q: '¿Por qué la práctica escribe <code>ls "$la_ruta"</code> con comillas?', o: ['Para que una ruta con espacios llegue entera a ls', 'Para que ls muestre colores', 'Porque read lo exige', 'Para que la variable no se expanda'], a: 0 },
 { k: 'q', type: 'multi', q: '¿Qué afirmaciones sobre <code>$(orden)</code> son ciertas?', o: ['Se llama sustitución de órdenes', 'Pone la salida de la orden en su lugar', 'Equivale a la forma antigua con comillas invertidas', 'Las comillas invertidas se pueden anidar igual de bien', 'Solo funciona con date'], a: [0, 1, 2] },
 { k: 'q', type: 'mc', q: '¿Qué hace <code>read nombre</code>?', o: ['Lee una línea de la entrada y la guarda en la variable nombre', 'Lee el fichero llamado nombre', 'Muestra el valor de nombre', 'Lee la primera palabra del script'], a: 0 },
 { k: 'q', type: 'tf', q: '<code>echo "a\\nb"</code> (sin -e) escribe a y b en dos líneas.', a: false, e: '<p>En bash, echo solo interpreta \\n con -e.</p>' },
 { k: 'term', task: 'Ejecuta <code>leer.sh</code> y, cuando te pida la ruta, responde con la carpeta <code>Mis fotos</code> (tiene un espacio en el nombre).', setup: { mk: [['leer.sh', 'f', 0o775, '#!/bin/bash\necho "Hoy es $(date)"\necho -e "\\nEscribe la ruta al directorio"\nread la_ruta\necho -e "\\n tu ruta tiene los siguientes archivos y carpetas: "\nls "$la_ruta"\n'], ['Mis fotos', 'd'], ['Mis fotos/playa.jpg', 'f'], ['Mis fotos/rio.jpg', 'f']] }, checks: [{ t: 'cmd', re: '^\\./leer\\.sh$|^bash leer\\.sh$', l: 'Has ejecutado leer.sh' }, { t: 'out', re: 'playa\\.jpg', l: 'Lista el contenido de Mis fotos' }], hint: 'Primero ./leer.sh; luego escribe la ruta cuando la pida.', sol: ['./leer.sh', 'Mis fotos'] },
 { k: 'trap', b: 'Si el script tuviera <code>ls $la_ruta</code> sin comillas, la ruta <code>Mis fotos</code> llegaría a ls como dos argumentos, <code>Mis</code> y <code>fotos</code>, y daría dos errores «No existe el archivo o el directorio».' },
 { k: 'recap', points: ['$(orden): sustitución de órdenes; la forma `orden` es antigua y no se anida.', 'echo -e interpreta escapes: \\n salto de línea, \\t tabulador.', 'read variable lee una línea del teclado.', 'Las variables con rutas van entre comillas dobles: "$la_ruta".'], feyn: 'Explica qué hace el intérprete cuando encuentra $(date) dentro de unas comillas dobles.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-6', title: 'Depurar guiones', min: 6, steps: [
 { k: 'predict', type: 'mc', q: 'Quieres ver cada orden de tu script justo antes de que se ejecute, ya con las variables sustituidas. ¿Qué usas?', o: ['bash -x guion', 'bash -n guion', 'bash -v guion', 'chmod -x guion'], a: 0 },
 { k: 'learn', h: 'Herramientas de depuración', b: `
<p>Hay analizadores, como <b>shellcheck</b> (<code>sudo apt install shellcheck</code>), que señalan errores y malas prácticas, como una variable sin comillas. Además, bash tiene tres opciones:</p>
<div class="tbl"><table><tr><th>Opción</th><th>Qué hace</th></tr>
<tr><td><code>bash -x guion</code></td><td>ejecuta el guion mostrando antes cada orden que ejecuta (con <code>+</code> delante y ya expandida)</td></tr>
<tr><td><code>bash -v guion</code></td><td>modo <b>verbose</b>: muestra las líneas tal como las lee, <b>antes de cualquier expansión</b>, y las ejecuta</td></tr>
<tr><td><code>bash -n guion</code></td><td>comprueba la sintaxis <b>sin ejecutar</b>. Solo detecta errores de sintaxis: una orden que no existe o una variable vacía no aparecen hasta que se ejecuta</td></tr></table></div>
<p>Otra forma sencilla: poner <code>echo</code> en puntos críticos para seguir el rastro de las variables importantes.</p>
<div class="key"><b># también en la terminal</b>La opción <code>interactive_comments</code> de bash está activada por omisión, así que <code>echo a # b</code> escribe solo <code>a</code>.</div>` },
 { k: 'demo', h: '-x, -v y -n', setup: { mk: [['prueba.sh', 'f', 0o775, '#!/bin/bash\nnombre=Ana\necho "Hola $nombre"\n'], ['roto.sh', 'f', 0o775, '#!/bin/bash\nif [ 1 -eq 1 ]\n  echo "sin then"\nfi\n']] }, cmds: ['bash -x prueba.sh', 'bash -v prueba.sh', 'bash -n prueba.sh', 'bash -n roto.sh', 'echo a # b'], notes: ['Con + delante va cada orden ya expandida: Hola Ana.', 'Las líneas tal cual, con $nombre sin sustituir, y luego su resultado.', 'Sintaxis correcta: no dice nada y no ejecuta.', 'Falta then: lo detecta sin ejecutar.', 'El comentario también funciona en la terminal.'] },
 { k: 'q', type: 'match', q: 'Empareja cada opción con lo que hace.', pairs: [['bash -x', 'muestra cada orden antes de ejecutarla'], ['bash -v', 'muestra las líneas tal como las lee, antes de expandir'], ['bash -n', 'comprueba la sintaxis sin ejecutar'], ['shellcheck', 'analizador que señala errores y malas prácticas']] },
 { k: 'q', type: 'tf', q: '<code>bash -n</code> detecta que una orden del script no existe.', a: false, e: '<p>-n solo revisa la sintaxis; una orden inexistente solo falla al ejecutar.</p>' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo hola # adiós</code> en la terminal?', o: ['hola', 'hola # adiós', 'adiós', 'Nada'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que ejecuta <code>copia.sh</code> mostrando cada orden antes de ejecutarla.', a: ['bash -x (\\./)?copia\\.sh'], s: 'bash -x copia.sh' },
 { k: 'term', task: '<code>pruebavariables01.sh</code> no hace lo que esperas. Ejecútalo con la opción de depuración que <b>muestra cada orden antes de ejecutarla</b> y fíjate en qué falla.', setup: { mk: [['pruebavariables01.sh', 'f', 0o775, '#!/bin/bash\n# Autor: Francisco de Asís Conde Rodríguez\n# Descripción: Pruebas de uso de variables\nvar1=hola\nvar2="hola mundo"\nvar3=hola mundo\necho El contenido de var1 es: ${var1}\necho El contenido de var2 es: ${var2}\necho El contenido de var3 es: ${var3}\n']] }, checks: [{ t: 'cmd', re: '^bash -x (\\./)?pruebavariables01\\.sh$', l: 'Lo has ejecutado con bash -x' }, { t: 'out', re: 'mundo: no se encontró la orden', l: 'Ves el error: mundo se toma como una orden' }], hint: 'La opción es -x.', sol: ['bash -x pruebavariables01.sh'] },
 { k: 'recap', points: ['shellcheck: analizador de errores y malas prácticas.', 'bash -x: traza cada orden expandida antes de ejecutarla.', 'bash -v: muestra las líneas tal como se leen, antes de expandir.', 'bash -n: solo sintaxis, sin ejecutar.', 'echo en puntos críticos; # comenta también en la terminal (interactive_comments).'], feyn: 'Explica la diferencia entre lo que enseñan bash -v y bash -x en una línea con una variable.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-7', title: 'Parámetros y variables', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué pasa al escribir <code>nombre = Francisco</code> (con espacios)?', o: ['Error: el intérprete toma nombre como una orden', 'Se asigna Francisco a nombre', 'Se asigna " Francisco" con un espacio delante', 'Se compara nombre con Francisco'], a: 0 },
 { k: 'learn', h: 'Tres tipos de parámetros', b: `
<p>Para que un script sea útil debe usar parámetros. El manual dice que un parámetro es «una entidad que almacena valores» y hay tres tipos:</p>
<div class="tbl"><table><tr><th>Tipo</th><th>Qué es</th><th>Ejemplo</th></tr>
<tr><td><b>Posicionales</b></td><td>los argumentos de la llamada, referenciados por su posición</td><td>en <code>ls /bin</code>, <code>/bin</code> es el 1</td></tr>
<tr><td><b>Especiales</b></td><td>los rellena el intérprete con información de su estado; caracteres no alfanuméricos</td><td><code>*</code>, <code>#</code></td></tr>
<tr><td><b>Variables</b></td><td>las crea el programador para guardar información; se referencian por un nombre</td><td><code>resultado</code></td></tr></table></div>
<p>Nombre de variable: letras, números o <code>_</code>, y <b>empieza por letra o _</b>. Válidos: <code>resultado</code>, <code>res_1</code>, <code>_res</code>. No válido: <code>1res</code>.</p>
<div class="key"><b>Nunca en MAYÚSCULAS</b>Por convenio, los nombres en mayúsculas son de las variables de entorno y del intérprete (PATH, HOME, USER…). Si sobrescribes una, el script puede dejar de funcionar.</div>` },
 { k: 'learn', h: 'Acceder y asignar', b: `
<p>Se accede con <code>$</code> + identificador (sustitución de parámetros): <code>$2</code>, <code>$#</code>, <code>$resultado</code>. También entre llaves: <code>\${2}</code>, <code>\${#}</code>, <code>\${resultado}</code>, el método <b>preferible</b> porque delimita bien el nombre.</p>
<div class="key"><b>Llaves obligatorias</b>Para posicionales por encima del 9: <code>\${15}</code>. <code>$15</code> sería <code>$1</code> seguido de un 5.</div>
<pre class="code">nombre=Francisco      # sin espacios alrededor del =
nombre = Francisco    # nombre: no se encontró la orden
unset nombre          # elimina la variable</pre>
<p>Ejemplo, <code>saludo.sh</code>:</p>
<pre class="code">#!/bin/bash
echo Buenos días \${1}</pre>
<pre class="code">$ ./saludo.sh Juan Antonio
Buenos días Juan</pre>
<p>Hay dos posicionales, pero echo solo usa el primero. Los posicionales sirven para pasar <b>argumentos</b> (el directorio en el que trabajar, el archivo que comprobar) y <b>opciones</b> (precedidas de guion).</p>` },
 { k: 'demo', h: 'Variables en la terminal', setup: { mk: [['saludo.sh', 'f', 0o775, '#!/bin/bash\necho Buenos días ${1}\n'], ['diez.sh', 'f', 0o775, '#!/bin/bash\necho "1º: $1 · 10º con llaves: ${10} · $10 sin llaves"\n']] }, cmds: ['nombre=Francisco', 'echo $nombre ${nombre}', 'nombre = Francisco', 'unset nombre', 'echo "[$nombre]"', './saludo.sh Juan Antonio', './diez.sh a b c d e f g h i j'], fail: [2], notes: ['Asignación correcta.', 'Las dos formas de acceder.', 'Con espacios, nombre se toma como una orden.', '', 'Tras unset la variable está vacía (no da error).', 'Solo se imprime el primer posicional.', '$10 es $1 seguido de 0: con llaves sí sale el décimo.'] },
 { k: 'q', type: 'multi', q: '¿Qué nombres de variable son válidos?', o: ['resultado', 'res_1', '_res', '1res', 'mi-var'], a: [0, 1, 2], e: '<p>Deben empezar por letra o _, y solo llevan letras, números y _.</p>' },
 { k: 'q', type: 'mc', q: '¿Por qué no se deben usar mayúsculas en los nombres de tus variables?', o: ['Por convenio son de las variables de entorno y del intérprete; podrías sobrescribir alguna', 'Porque bash no admite mayúsculas en los nombres', 'Porque ocupan más memoria', 'Porque se convierten en minúsculas'], a: 0 },
 { k: 'q', type: 'mc', q: 'Quieres el parámetro posicional 12. ¿Cómo lo escribes?', o: ['${12}', '$12', '$(12)', '#12'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa.', blanks: [{ l: 'Asigna el valor 5 a la variable n', a: ['n=5'], s: 'n=5' }, { l: 'Orden que elimina la variable n', a: ['unset n'], s: 'unset n' }, { l: 'Salida de ./saludo.sh Ana Belén', a: ['Buenos días Ana'], s: 'Buenos días Ana' }] },
 { k: 'term', task: 'Crea <code>saludo.sh</code> (con shebang) que escriba <code>Buenos días</code> seguido del <b>primer</b> parámetro posicional, hazlo ejecutable y ejecútalo como <code>./saludo.sh Juan Antonio</code>.', setup: {}, checks: [{ t: 'data', p: 'saludo.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene el shebang' }, { t: 'data', p: 'saludo.sh', re: '\\$\\{?1\\}?', l: 'Usa el parámetro posicional 1' }, { t: 'cmd', re: 'saludo\\.sh Juan Antonio$', l: 'Lo has llamado con Juan Antonio' }, { t: 'out', re: '^Buenos días Juan$', l: 'Escribe Buenos días Juan' }], hint: "echo 'echo Buenos días ${1}' >> saludo.sh (comillas simples: así ${1} se guarda sin sustituir).", sol: ["echo '#!/bin/bash' > saludo.sh", "echo 'echo Buenos días ${1}' >> saludo.sh", 'chmod +x saludo.sh', './saludo.sh Juan Antonio'] },
 { k: 'trap', b: '<code>unset nombre</code> y luego <code>echo $nombre</code> <b>no da error</b>: un parámetro que no existe se sustituye por la cadena vacía. Es justo lo que hace peligrosos los scripts que no comprueban sus argumentos.' },
 { k: 'recap', points: ['Tres tipos: posicionales ($1, $2…), especiales ($#, $*…) y variables.', 'Nombres: letras, números y _, empezando por letra o _; nunca en MAYÚSCULAS.', 'Acceso: $nombre o ${nombre} (preferible); llaves obligatorias por encima de 9: ${15}.', 'Asignación sin espacios: nombre=valor; unset nombre la elimina.', 'Los posicionales pasan argumentos y opciones al script.'], feyn: 'Explica qué hace el intérprete con la línea nombre = Francisco y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-8', title: 'Parámetros especiales y comillas', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Llamas <code>./s.sh uno "dos tres"</code>. ¿Cuánto vale <code>$#</code>?', o: ['2', '3', '1', '0'], a: 0 },
 { k: 'learn', h: '$#, $* y $@', b: `
<div class="tbl"><table><tr><th>Parámetro</th><th>Contiene</th></tr>
<tr><td><code>$#</code></td><td>el número de argumentos recibidos (es una <b>cadena</b> de caracteres)</td></tr>
<tr><td><code>$*</code> y <code>$@</code></td><td>todos los argumentos. <b>Sin comillas se comportan igual.</b></td></tr>
<tr><td><code>"$*"</code></td><td>un <b>único</b> token con todos los argumentos, unidos por el primer carácter de <b>IFS</b> (por defecto, el espacio): <code>"$1 $2 $3…"</code></td></tr>
<tr><td><code>"$@"</code></td><td>un token <b>por cada</b> argumento: <code>"$1" "$2" "$3"…</code></td></tr></table></div>
<p>IFS (<i>Internal Field Separator</i>) es el separador de campos del intérprete.</p>` },
 { k: 'learn', h: 'Comillas dobles y simples', b: `
<div class="tbl"><table><tr><th></th><th>Comillas dobles <code>" "</code></th><th>Comillas simples <code>' '</code></th></tr>
<tr><td>Variables <code>$var</code></td><td>se expanden</td><td>literales</td></tr>
<tr><td><code>$( )</code> y <code>\` \`</code></td><td>se ejecutan</td><td>literales</td></tr>
<tr><td>Barra <code>\\</code></td><td>solo es especial delante de <code>$</code>, <code>\`</code>, <code>"</code>, <code>\\</code> o un salto de línea</td><td>sin efecto</td></tr></table></div>
<pre class="code">$ var="Mundo"
$ echo "Hola $var"
Hola Mundo
$ echo "El precio es \\$50"
El precio es $50
$ echo 'Hola $var'
Hola $var
$ echo 'El precio es \\$50'
El precio es \\$50</pre>` },
 { k: 'learn', h: 'muestrainfo.sh', b: `
<pre class="code">#!/bin/bash
echo "La ruta del script es: \${0}"
echo "El número de parámetros posicionales: \${#}"
echo "Los parámetros son: \${*}"
echo "El PID del proceso actual: \${$}"</pre>
<pre class="code">$ ./muestrainfo.sh hola 23 dato
La ruta del script es: ./muestrainfo.sh
El número de parámetros posicionales: 3
Los parámetros son: hola 23 dato
El PID del proceso actual: 169</pre>
<div class="tbl"><table><tr><th>Especial</th><th>Se sustituye por</th></tr>
<tr><td><code>0</code></td><td>el nombre con el que se ha invocado el script (<code>./muestrainfo.sh</code>), o la <b>ruta completa</b> si se encontró en un directorio del PATH como ~/bin</td></tr>
<tr><td><code>#</code></td><td>el número de posicionales</td></tr>
<tr><td><code>*</code></td><td>todos los posicionales</td></tr>
<tr><td><code>$</code></td><td>el PID del proceso actual (el intérprete que ejecuta el guion)</td></tr></table></div>
<p>Hay <b>ocho</b> parámetros especiales; los otros cuatro (<code>@ ? ! -</code>) se ven en prácticas posteriores.</p>` },
 { k: 'demo', h: 'Comillas y argumentos', setup: { mk: [['muestrainfo.sh', 'f', 0o775, '#!/bin/bash\necho "La ruta del script es: ${0}"\necho "El número de parámetros posicionales: ${#}"\necho "Los parámetros son: ${*}"\necho "El PID del proceso actual: ${$}"\n'], ['cuenta.sh', 'f', 0o775, '#!/bin/bash\necho "Con \\"\\$*\\":"; for a in "$*"; do echo "  [$a]"; done\necho "Con \\"\\$@\\":"; for a in "$@"; do echo "  [$a]"; done\n']] }, cmds: ['./muestrainfo.sh hola 23 dato', './muestrainfo.sh "hola 23" dato', 'bash muestrainfo.sh', './cuenta.sh uno "dos tres"', 'var="Mundo"', 'echo "Hola $var" \'Hola $var\'', 'echo "El precio es \\$50" \'El precio es \\$50\''], notes: ['Tres argumentos; el PID cambia en cada ejecución.', 'Las comillas agrupan: ahora son dos.', '$0 es el nombre con que se llamó: muestrainfo.sh.', '"$*" da un único token; "$@", uno por argumento.', '', 'Dobles: se expande. Simples: literal.', 'La barra solo actúa en las dobles.'] },
 { k: 'q', type: 'match', q: 'Empareja cada parámetro especial con su contenido.', pairs: [['$0', 'nombre con el que se invocó el script'], ['$#', 'número de argumentos'], ['$*', 'todos los argumentos'], ['$$', 'PID del intérprete que ejecuta el guion']] },
 { k: 'q', type: 'mc', q: 'Con <code>./s.sh a "b c" d</code>, ¿cuántas vueltas da <code>for x in "$@"</code>?', o: ['3', '4', '1', '2'], a: 0, e: '<p>"$@" da un token por argumento: a, «b c» y d.</p>' },
 { k: 'q', type: 'mc', q: 'Y con <code>for x in "$*"</code> y los mismos argumentos?', o: ['1', '3', '4', '0'], a: 0, e: '<p>"$*" junta todo en un único token: «a b c d».</p>' },
 { k: 'q', type: 'mc', q: '<code>var=Mundo; echo \'Hola $var\'</code> escribe:', o: ['Hola $var', 'Hola Mundo', 'Hola', 'Hola \'Mundo\''], a: 0 },
 { k: 'q', type: 'mc', q: '<code>echo "El precio es \\$50"</code> escribe:', o: ['El precio es $50', 'El precio es \\$50', 'El precio es 0', 'El precio es'], a: 0 },
 { k: 'q', type: 'tf', q: 'Si <code>muestrainfo.sh</code> está en <code>~/bin</code> y lo llamas por su nombre, <code>$0</code> vale <code>muestrainfo.sh</code>.', a: false, e: '<p>Cuando el intérprete lo encuentra en el PATH, $0 es la ruta completa: /home/alumno/bin/muestrainfo.sh.</p>' },
 { k: 'term', task: 'Ejecuta <code>muestrainfo.sh</code> de forma que diga que ha recibido <b>2</b> parámetros, siendo el primero <code>hola mundo</code>.', setup: { mk: [['muestrainfo.sh', 'f', 0o775, '#!/bin/bash\necho "La ruta del script es: ${0}"\necho "El número de parámetros posicionales: ${#}"\necho "Los parámetros son: ${*}"\necho "El PID del proceso actual: ${$}"\n']] }, checks: [{ t: 'out', re: 'posicionales: 2$', l: 'Ha recibido 2 parámetros' }, { t: 'out', re: 'son: hola mundo ', l: 'El primero es hola mundo' }], hint: 'Las comillas agrupan varias palabras en un solo argumento.', sol: ['./muestrainfo.sh "hola mundo" 23'] },
 { k: 'trap', b: 'Se suele decir que <code>$*</code> o <code>$@</code> «rompen las comillas». Lo que rompe es <b>no entrecomillarlos</b>: sin comillas los dos se dividen por IFS; con comillas, "$*" da un token y "$@" uno por argumento.' },
 { k: 'recap', points: ['$# número de argumentos (cadena); $* y $@ todos los argumentos.', '"$*" = un token unido por el primer carácter de IFS; "$@" = un token por argumento.', 'Comillas dobles: expanden $var, $( ) y ` `; \\ solo ante $ ` " \\ o salto de línea.', 'Comillas simples: todo literal, incluida la barra.', '$0 nombre de invocación (o ruta completa vía PATH); $$ PID; hay 8 especiales.'], feyn: 'Explica con un ejemplo la diferencia entre "$*" y "$@".' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-9', title: 'Todo son cadenas: ejercicios de variables', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Tras <code>var2=1+2</code>, ¿qué escribe <code>echo $var2</code>?', o: ['1+2', '3', 'Un error', 'Nada'], a: 0 },
 { k: 'learn', h: 'usavariables.sh', b: `
<pre class="code">#!/bin/bash
var1=hola
var2=1+2
var3=\${1}
echo El contenido de var1 es: \${var1}
echo El contenido de var2 es: \${var2}
echo El contenido de var3 es: \${var3}</pre>
<pre class="code">$ ./usavariables.sh parametro
El contenido de var1 es: hola
El contenido de var2 es: 1+2
El contenido de var3 es: parametro</pre>
<ul><li>Todos los valores son <b>cadenas de caracteres</b>: <code>1+2</code> se guarda como el texto «1+2», no como 3.</li>
<li>En una asignación se puede usar el valor de otros parámetros: <code>var3=\${1}</code>.</li></ul>` },
 { k: 'learn', h: 'Los tres ejercicios de la práctica', b: `
<div class="tbl"><table><tr><th>Script</th><th>Clave</th><th>Resultado</th></tr>
<tr><td><code>pruebavariables01.sh</code><br><code>var3=hola mundo</code></td><td>Sin comillas, el espacio corta: se ejecuta la orden <code>mundo</code> con <code>var3=hola</code> solo para ella.</td><td><code>mundo: no se encontró la orden</code>; var3 queda <b>vacía</b>. Se arregla con <code>var3="hola mundo"</code>.</td></tr>
<tr><td><code>pruebavariables02.sh</code><br><code>var2=\${var1}hola</code><br><code>var3=$var1hola</code></td><td>Con llaves el nombre termina en <code>}</code>; sin llaves bash busca la variable <code>var1hola</code>.</td><td>var2 = <code>3hola</code>; var3 = vacía, <b>sin error</b>: una variable inexistente vale la cadena vacía.</td></tr>
<tr><td><code>pruebavariables03.sh</code><br><code>unset var1</code></td><td>Tras unset la variable deja de existir.</td><td>La segunda línea escribe «El contenido de var1 es:» sin valor y <b>sin error</b>.</td></tr></table></div>` },
 { k: 'demo', h: 'Los ejercicios en directo', setup: { mk: [['pruebavariables01.sh', 'f', 0o775, '#!/bin/bash\nvar1=hola\nvar2="hola mundo"\nvar3=hola mundo\necho El contenido de var1 es: ${var1}\necho El contenido de var2 es: ${var2}\necho El contenido de var3 es: ${var3}\n'], ['pruebavariables02.sh', 'f', 0o775, '#!/bin/bash\nvar1=3\nvar2=${var1}hola\nvar3=$var1hola\necho El contenido de var1 es: ${var1}\necho El contenido de var2 es: ${var2}\necho El contenido de var3 es: ${var3}\n'], ['pruebavariables03.sh', 'f', 0o775, '#!/bin/bash\nvar1=3\necho El contenido de var1 es: ${var1}\nunset var1\necho El contenido de var1 es: ${var1}\n'], ['usavariables.sh', 'f', 0o775, '#!/bin/bash\nvar1=hola\nvar2=1+2\nvar3=${1}\necho El contenido de var1 es: ${var1}\necho El contenido de var2 es: ${var2}\necho El contenido de var3 es: ${var3}\n']] }, cmds: ['./usavariables.sh parametro', './pruebavariables01.sh', './pruebavariables02.sh', './pruebavariables03.sh'], notes: ['1+2 es texto.', 'mundo se toma como orden y var3 queda vacía.', '${var1}hola = 3hola; $var1hola es otra variable, vacía.', 'Tras unset, vacía y sin error.'] },
 { k: 'q', type: 'mc', q: 'En <code>pruebavariables01.sh</code>, ¿qué contiene <code>var3</code> tras <code>var3=hola mundo</code>?', o: ['Nada: queda vacía', 'hola mundo', 'hola', 'mundo'], a: 0, e: '<p>var3=hola es una asignación solo para la orden mundo, que además no existe.</p>' },
 { k: 'q', type: 'fill', q: 'Con <code>var1=3</code>, completa lo que escribe cada echo.', blanks: [{ l: 'echo ${var1}hola', a: ['3hola'], s: '3hola' }, { l: 'echo $var1hola (escribe «vacío» si no sale nada)', a: ['vacío', 'vacio', 'nada'], s: 'vacío' }, { l: 'echo $var1-hola', a: ['3-hola'], s: '3-hola' }] },
 { k: 'q', type: 'tf', q: 'Usar una variable que no existe provoca un error en bash.', a: false, e: '<p>Se sustituye por la cadena vacía, sin error.</p>' },
 { k: 'q', type: 'mc', q: '¿Cómo se corrige <code>var3=hola mundo</code>?', o: ['var3="hola mundo"', 'var3 = hola mundo', '$var3=hola mundo', 'var3=(hola mundo)'], a: 0 },
 { k: 'term', task: 'En la terminal, crea <code>v1</code> con el valor <code>3</code> y <code>v2</code> con el valor de v1 seguido del texto <code>hola</code> (sin escribir el 3 a mano). Después muestra v2.', setup: {}, checks: [{ t: 'cmd', re: '^v2=("?)\\$\\{v1\\}hola\\1$', l: 'Has usado ${v1}hola' }, { t: 'out', re: '^3hola$', l: 'v2 vale 3hola' }], hint: 'Sin llaves, $v1hola sería otra variable.', sol: ['v1=3', 'v2=${v1}hola', 'echo $v2'] },
 { k: 'recap', points: ['En bash todos los valores son cadenas: var2=1+2 guarda «1+2».', 'En una asignación se pueden usar otros parámetros: var3=${1}.', 'var3=hola mundo → ejecuta mundo; var3 queda vacía. Solución: comillas.', '${var1}hola = 3hola; $var1hola es la variable var1hola (vacía).', 'Variable inexistente o tras unset = cadena vacía, sin error.'], feyn: 'Explica por qué pruebavariables02.sh no da error en var3.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l7-10', title: 'Ejemplos y propuestas de scripts', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'Quieres contar cuántas veces aparece una palabra en un fichero, aunque haya varias en la misma línea. ¿Qué combinas?', o: ['grep -o palabra fichero | wc -l', 'grep -c palabra fichero', 'wc -w fichero', 'grep palabra fichero | wc -c'], a: 0 },
 { k: 'learn', h: 'Dos ejemplos de la práctica', b: `
<pre class="code">#!/bin/bash
# Autora: Lina García-Cabrera
# Descripción: Este guion duerme durante x segundos
# Uso: duerme.sh segundos
echo "Espera $1 segundos"
sleep $1
echo "Completado"</pre>
<pre class="code">echo -n "Imprimiendo texto sin nueva línea"
echo "Imprimiendo texto con nueva línea"
echo -e "\\nInterpretación \\t Caracteres \\t Tabulador\\n"
echo "\\nNO Interpretación \\t Caracteres \\t Tabulador\\n"
# mostrar los parámetros de entrada con tabulador
echo -e "\\nLos 3 parámetros de entrada son \\t$1 \\t$2 \\t$3\\n"</pre>
<p><code>-n</code>: no añade el salto de línea final (la siguiente salida sigue en la misma línea). <code>-e</code>: interpreta <code>\\n</code> y <code>\\t</code>; sin -e salen tal cual.</p>` },
 { k: 'learn', h: 'Las cinco propuestas', b: `
<div class="tbl"><table><tr><th>Script</th><th>Qué hace</th><th>Pista</th></tr>
<tr><td><code>cpalabra.sh fichero "frase"</code></td><td>cuenta las veces que aparece la palabra o frase</td><td><code>grep -o "$2" "$1" | wc -l</code> (-o: solo las coincidencias)</td></tr>
<tr><td><code>uniq_all.sh entrada salida</code></td><td>quita las líneas repetidas, estén o no seguidas</td><td><code>sort "$1" | uniq &gt; "$2"</code> (o <code>sort -u</code>)</td></tr>
<tr><td><code>queocupa.sh dir .ext num</code></td><td>los num ficheros con esa extensión que más ocupan</td><td><code>du -ah "$1" | grep "$2" | sort -hr | head -n "$3"</code></td></tr>
<tr><td><code>masenlaces.sh dir n</code></td><td>los n ficheros o directorios con más enlaces duros</td><td><code>ls -l "$1" | tail -n +2 | sort -k2,2 -nr | head -n "$2"</code></td></tr>
<tr><td><code>num_duplicados.sh campo fichero</code></td><td>números repetidos en ese campo de /etc/passwd o /etc/group</td><td><code>cut -d: -f"$1" "$2" | sort | uniq -d</code></td></tr></table></div>
<div class="key"><b>Opciones clave</b><code>du -h</code>: tamaños legibles (K, M, G…); <code>sort -h</code> ordena esos tamaños con sufijo; <code>-r</code> invierte. <code>tail -n +2</code> empieza en la línea 2 (se salta «total XX» de ls -l). <code>sort -k2,2 -n</code> ordena numéricamente por la columna 2 (los enlaces). <code>cut -d: -f3</code> saca el campo 3.</div>` },
 { k: 'demo', h: 'Las piezas', setup: { mk: [['texto.txt', 'f', 0o664, 'el gato y el perro\nel ratón\nmi gato duerme\n'], ['nombres.txt', 'f', 0o664, 'Julio Lorenzo\nPedro Andión\nCelia Fernández\nCelia Fernández\nJuan Fernández\nEnrique Peña\nJulio Lorenzo\nPedro Andión\nCelia Fernández\nJuan Fernández\nEnrique Peña\nJulio Lorenzo\n'], ['fotos', 'd'], ['fotos/a.jpg', 'f'], ['fotos/b.jpg', 'f'], ['fotos/c.png', 'f']], sizes: [['fotos/a.jpg', 3145728], ['fotos/b.jpg', 512000], ['fotos/c.png', 8388608]] }, cmds: ['grep -c el texto.txt', 'grep -o el texto.txt | wc -l', 'uniq nombres.txt', 'sort nombres.txt | uniq', 'du -ah fotos', 'du -ah fotos | grep .jpg | sort -hr | head -n 1', 'ls -l / | tail -n +2 | sort -k2,2 -nr | head -n 3', 'cut -d: -f3 /etc/group | sort | uniq -d'], notes: ['-c cuenta líneas, no apariciones.', '-o saca cada coincidencia en su línea: ahora sí.', 'uniq solo quita las repetidas seguidas.', 'Ordenado primero, quita todas.', 'Tamaños legibles de cada fichero y el total.', 'La .jpg que más ocupa.', 'Los tres con más enlaces duros en /.', 'Sin duplicados: no sale nada.'] },
 { k: 'q', type: 'mc', q: '¿Qué opción de <code>sort</code> ordena tamaños como los escribe <code>du -h</code> (4,0K, 3,0M…)?', o: ['-h', '-n', '-k', '-u'], a: 0 },
 { k: 'q', type: 'mc', q: '¿Qué hace <code>tail -n +2</code>?', o: ['Muestra desde la línea 2 hasta el final', 'Muestra las 2 últimas líneas', 'Muestra solo la línea 2', 'Omite las 2 últimas líneas'], a: 0 },
 { k: 'q', type: 'tf', q: '<code>grep -c palabra fichero</code> cuenta todas las apariciones de la palabra aunque haya varias en una línea.', a: false, e: '<p>-c cuenta líneas que coinciden. Para contar apariciones: grep -o … | wc -l.</p>' },
 { k: 'q', type: 'order', q: 'Ordena la tubería de <code>masenlaces.sh dir n</code>.', items: ['ls -l "$1"', 'tail -n +2', 'sort -k2,2 -nr', 'head -n "$2"'], sep: '|' },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que muestra los números repetidos del campo 3 de <code>/etc/group</code> usando <code>cut</code>.', a: ['cut -d ?: -f ?3 /etc/group \\| sort \\| uniq -d', 'cut -f ?3 -d ?: /etc/group \\| sort \\| uniq -d', 'sort /etc/group \\| cut -d ?: -f ?3 \\| sort \\| uniq -d'], s: 'cut -d: -f3 /etc/group | sort | uniq -d' },
 { k: 'term', task: 'Escribe <code>queocupa.sh</code> (directorio, extensión, número) que muestre los N ficheros con esa extensión que más ocupan, hazlo ejecutable y pruébalo con <code>./queocupa.sh fotos .jpg 2</code>.', setup: { mk: [['fotos', 'd'], ['fotos/a.jpg', 'f'], ['fotos/b.jpg', 'f'], ['fotos/c.png', 'f'], ['fotos/d.jpg', 'f']], sizes: [['fotos/a.jpg', 3145728], ['fotos/b.jpg', 512000], ['fotos/c.png', 8388608], ['fotos/d.jpg', 20480]] }, checks: [{ t: 'data', p: 'queocupa.sh', re: 'du -[a-z]*h', l: 'Usa du con tamaños legibles' }, { t: 'data', p: 'queocupa.sh', re: 'sort -[a-z]*h', l: 'Ordena con sort -h' }, { t: 'cmd', re: 'queocupa\\.sh fotos \\.jpg 2$', l: 'Lo has probado con fotos .jpg 2' }, { t: 'out', re: 'fotos/a\\.jpg\\n500K\\tfotos/b\\.jpg$', l: 'Salen a.jpg y b.jpg, de mayor a menor' }], hint: "du -ah \"$1\" | grep \"$2\" | sort -hr | head -n \"$3\". Escríbelo con nano o con echo y comillas simples.", sol: ["echo '#!/bin/bash' > queocupa.sh", "echo 'du -ah \"$1\" | grep \"$2\" | sort -hr | head -n \"$3\"' >> queocupa.sh", 'chmod +x queocupa.sh', './queocupa.sh fotos .jpg 2'] },
 { k: 'term', task: 'Escribe <code>uniq_all.sh</code> que reciba dos ficheros y guarde en el segundo las líneas del primero <b>sin repetidas</b> (estén o no seguidas). Pruébalo con <code>nombres.txt</code> y <code>limpio.txt</code>.', setup: { mk: [['nombres.txt', 'f', 0o664, 'Julio Lorenzo\nPedro Andión\nCelia Fernández\nCelia Fernández\nJuan Fernández\nEnrique Peña\nJulio Lorenzo\nPedro Andión\nCelia Fernández\nJuan Fernández\nEnrique Peña\nJulio Lorenzo\n']] }, checks: [{ t: 'exists', p: 'uniq_all.sh', l: 'Existe uniq_all.sh' }, { t: 'cmd', re: 'uniq_all\\.sh nombres\\.txt limpio\\.txt$', l: 'Lo has ejecutado con nombres.txt limpio.txt' }, { t: 'nlines', p: 'limpio.txt', v: 5, l: 'limpio.txt tiene 5 líneas, una por persona' }, { t: 'data', p: 'limpio.txt', re: 'Enrique Peña', l: 'Contiene los nombres' }], hint: 'sort "$1" | uniq > "$2"', sol: ["echo '#!/bin/bash' > uniq_all.sh", "echo 'sort \"$1\" | uniq > \"$2\"' >> uniq_all.sh", 'chmod +x uniq_all.sh', './uniq_all.sh nombres.txt limpio.txt'] },
 { k: 'trap', b: 'Ojo con <code>queocupa.sh</code>: si escribes <code>du -ah $1 | sort -hr | grep $3 | head -$2</code>, <b>$2 y $3 están cambiados</b>. Según el enunciado, $2 es la extensión y $3 el número. Y si <code>cpalabra.sh</code> usa <code>$2</code> sin comillas, así que una <b>frase</b> se rompe en varias palabras: va <code>"$2"</code>.' },
 { k: 'recap', points: ['echo -n sin salto final; echo -e interpreta \\n y \\t.', 'cpalabra: grep -o "$2" "$1" | wc -l.', 'uniq_all: sort "$1" | uniq > "$2".', 'queocupa: du -ah "$1" | grep "$2" | sort -hr | head -n "$3".', 'masenlaces: ls -l | tail -n +2 | sort -k2,2 -nr | head; num_duplicados: cut -d: -f"$1" "$2" | sort | uniq -d.'], feyn: 'Explica por qué grep -c no sirve para cpalabra.sh.' }
]}
],
bossQs: [
 { id: 'b7-1', ref: 'l7-1', q: '¿Para qué sirve <code>sort</code> en <code>cat /etc/passwd | awk -F: \'{print $3}\' | sort | uniq -d</code>?', o: ['Para que las líneas repetidas queden juntas y uniq -d las detecte', 'Para ordenar los usuarios por nombre', 'Para quitar las líneas vacías', 'No hace falta: uniq -d ya busca en todo el fichero'], a: 0 },
 { id: 'b7-2', ref: 'l7-2', q: 'Los caracteres <code>#!</code> del shebang deben estar:', o: ['En los dos primeros bytes del fichero', 'En cualquier línea antes de la primera orden', 'Al final del fichero', 'En un comentario con el nombre del autor'], a: 0 },
 { id: 'b7-3', ref: 'l7-2', q: '¿Qué escribe <code>echo uno#dos #tres</code>?', o: ['uno#dos', 'uno', 'uno#dos #tres', 'Nada'], a: 0 },
 { id: 'b7-4', ref: 'l7-2', q: 'Un script sin la extensión <code>.sh</code>:', o: ['Se ejecuta igual si tiene permiso de ejecución', 'No se puede ejecutar nunca', 'Solo se ejecuta con sudo', 'Se ejecuta solo con sh'], a: 0 },
 { id: 'b7-5', ref: 'l7-3', q: 'Tras crear <code>holamundo.sh</code> y darle permiso x, escribes <code>holamundo.sh</code>. Resultado:', o: ['holamundo.sh: no se encontró la orden', '¡Hola Mundo!', 'Permiso denegado', 'Se abre nano'], a: 0 },
 { id: 'b7-6', ref: 'l7-3', q: 'En nano, <kbd>Ctrl</kbd>+<kbd>O</kbd>…', o: ['Guarda el fichero', 'Sale del editor', 'Abre otro fichero', 'Deshace el último cambio'], a: 0 },
 { id: 'b7-7', ref: 'l7-4', q: '<code>type -a test</code> responde:', o: ['Que es una orden interna y también un programa en /usr/bin y /bin', 'bash: type: test: no encontrado', 'Que es una palabra clave', 'El contenido del fichero test'], a: 0 },
 { id: 'b7-8', ref: 'l7-4', q: 'Creas <code>~/bin</code>, copias allí un script y escribes su nombre. Dice que no se encuentra. ¿Por qué?', o: ['~/.profile añade ~/bin al PATH al iniciar la sesión: hay que volver a entrar', 'Falta darle permiso de lectura a ~/bin', '~/bin no se añade nunca al PATH', 'Hay que llamarlo con sudo'], a: 0 },
 { id: 'b7-9', ref: 'l7-5', q: 'En <code>echo "Hoy es $(date)"</code>, <code>$(date)</code> es:', o: ['Una sustitución de órdenes', 'Una variable llamada date', 'Un comentario', 'Una expansión aritmética'], a: 0 },
 { id: 'b7-10', ref: 'l7-5', q: '¿Qué ventaja tiene <code>$(orden)</code> sobre las comillas invertidas?', o: ['Se lee mejor y se puede anidar', 'Es más rápida', 'Funciona sin bash', 'Ninguna: son idénticas en todo'], a: 0 },
 { id: 'b7-11', ref: 'l7-6', q: '¿Qué opción de bash comprueba la sintaxis sin ejecutar el guion?', o: ['-n', '-x', '-v', '-s'], a: 0 },
 { id: 'b7-12', ref: 'l7-6', q: '<code>bash -v guion</code> muestra las líneas…', o: ['Tal como las lee, antes de cualquier expansión', 'Ya con las variables sustituidas', 'Solo las que tienen errores', 'Sin ejecutarlas'], a: 0 },
 { id: 'b7-13', ref: 'l7-7', q: '¿Cuál es un nombre de variable válido?', o: ['_res', '1res', 'mi-res', 'res 1'], a: 0 },
 { id: 'b7-14', ref: 'l7-7', q: 'Para acceder al parámetro posicional 15 hay que escribir:', o: ['${15}', '$15', '$(15)', '"$15"'], a: 0 },
 { id: 'b7-15', ref: 'l7-7', q: '<code>./saludo.sh Juan Antonio</code>, con <code>echo Buenos días ${1}</code>, escribe:', o: ['Buenos días Juan', 'Buenos días Juan Antonio', 'Buenos días Antonio', 'Buenos días ${1}'], a: 0 },
 { id: 'b7-16', ref: 'l7-8', q: 'Con <code>./s.sh a "b c"</code>, <code>$#</code> vale:', o: ['2', '3', '1', 'a "b c"'], a: 0 },
 { id: 'b7-17', ref: 'l7-8', q: '<code>"$*"</code> frente a <code>"$@"</code>:', o: ['"$*" es un único token; "$@" es un token por argumento', 'Son idénticos también entre comillas', '"$@" es un único token; "$*" uno por argumento', '"$*" solo incluye el primer argumento'], a: 0 },
 { id: 'b7-18', ref: 'l7-8', q: '<code>echo \'El precio es \\$50\'</code> escribe:', o: ['El precio es \\$50', 'El precio es $50', 'El precio es 50', 'El precio es'], a: 0 },
 { id: 'b7-19', ref: 'l7-9', q: 'Tras <code>var3=hola mundo</code> en un script, var3 contiene:', o: ['Nada (está vacía)', 'hola mundo', 'hola', 'mundo'], a: 0 },
 { id: 'b7-20', ref: 'l7-10', q: 'En <code>queocupa.sh dir .ext num</code>, la orden correcta es:', o: ['du -ah "$1" | grep "$2" | sort -hr | head -n "$3"', 'du -ah $1 | sort -hr | grep $3 | head -$2', 'du -s "$1" | grep "$3" | sort -n | head -n "$2"', 'ls -l "$1" | grep "$2" | sort -hr | head -n "$3"'], a: 0 }
],
practice: [
 { id: 'p7-1', ref: 'l7-1', type: 'mc', q: '¿Por qué es grave que dos cuentas tengan el mismo UID?', o: ['El sistema usa siempre el UID: no distingue quién es quién', 'Porque se borra una de las dos', 'Porque ninguna puede usar sudo', 'No es grave si los nombres son distintos'], a: 0 },
 { id: 'p7-2', ref: 'l7-1', type: 'multi', q: '¿Qué tareas conviene automatizar con un script, según la práctica?', o: ['Las repetitivas', 'Las que incluyen secuencias largas de órdenes', 'Las de sintaxis compleja difícil de recordar', 'Las que solo se hacen una vez y son muy cortas'], a: [0, 1, 2] },
 { id: 'p7-3', ref: 'l7-1', type: 'tf', q: 'Ubuntu 24.04 incluye bash 5.2 y Ubuntu 26.04, bash 5.3.', a: true },
 { id: 'p7-4', ref: 'l7-1', type: 'fill', q: 'Completa la tubería que muestra los UID repetidos.', blanks: [{ l: 'cat /etc/passwd | awk -F: \'{print $3}\' | ___ | uniq -d', a: ['sort'], s: 'sort' }, { l: 'Opción de uniq que muestra solo las repetidas', a: ['-d'], s: '-d' }] },
 { id: 'p7-5', ref: 'l7-2', type: 'mc', q: 'Los shell scripts…', o: ['No se compilan: basta escribirlos y darles permiso de ejecución', 'Se compilan con gcc', 'Necesitan un IDE', 'Solo se ejecutan como root'], a: 0 },
 { id: 'p7-6', ref: 'l7-2', type: 'match', q: 'Empareja.', pairs: [['#!/bin/bash', 'shebang'], ['# Autor: …', 'comentario'], ['which bash', 'muestra la ruta del intérprete'], ['.sh', 'extensión por convención']] },
 { id: 'p7-7', ref: 'l7-2', type: 'tf', q: 'En Ubuntu, <code>#!/bin/bash</code> y <code>#!/usr/bin/bash</code> ejecutan el mismo programa.', a: true, e: '<p>/bin es un enlace simbólico a /usr/bin.</p>' },
 { id: 'p7-8', ref: 'l7-2', type: 'multi', q: '¿Qué datos recomiendan las normas de estilo en la cabecera?', o: ['Título', 'Fecha', 'Autor', 'Versión', 'Contraseña del usuario'], a: [0, 1, 2, 3] },
 { id: 'p7-9', ref: 'l7-3', type: 'order', q: 'Ordena: guardar en nano y salir.', items: ['Ctrl+O', 'Intro para confirmar el nombre', 'Ctrl+X'] },
 { id: 'p7-10', ref: 'l7-3', type: 'mc', q: '¿Por qué hay que escribir <code>./holamundo.sh</code>?', o: ['El directorio actual no está en el PATH', 'Porque el script no tiene shebang', 'Porque así se ejecuta como root', 'Porque nano lo exige'], a: 0 },
 { id: 'p7-11', ref: 'l7-3', type: 'mc', q: 'Sin permiso de ejecución, <code>./holamundo.sh</code> da:', o: ['bash: ./holamundo.sh: Permiso denegado', 'holamundo.sh: no se encontró la orden', '¡Hola Mundo!', 'Error de sintaxis'], a: 0 },
 { id: 'p7-12', ref: 'l7-3', type: 'tf', q: '<code>bash holamundo.sh</code> funciona aunque el fichero no tenga permiso de ejecución.', a: true, e: '<p>Así lo ejecuta bash leyéndolo: basta con permiso de lectura.</p>' },
 { id: 'p7-13', ref: 'l7-3', type: 'cmd', q: 'Abre el editor gráfico con <code>notas.sh</code> sin bloquear la terminal.', a: ['gnome-text-editor notas\\.sh ?&'], s: 'gnome-text-editor notas.sh &' },
 { id: 'p7-14', ref: 'l7-4', type: 'cmd', q: 'Comprueba si el nombre <code>copia</code> ya pertenece a alguna orden.', a: ['type -a copia'], s: 'type -a copia' },
 { id: 'p7-15', ref: 'l7-4', type: 'mc', q: '¿Qué fichero añade <code>~/bin</code> al PATH en Ubuntu?', o: ['~/.profile', '/etc/passwd', '~/.bash_logout', '/etc/skel/bin'], a: 0 },
 { id: 'p7-16', ref: 'l7-4', type: 'fill', q: 'Completa.', blanks: [{ l: 'Orden que muestra el PATH', a: ['echo $PATH', 'echo ${PATH}'], s: 'echo $PATH' }, { l: 'Carpeta recomendada para tus scripts', a: ['~/bin', '$HOME/bin', '/home/alumno/bin'], s: '~/bin' }] },
 { id: 'p7-17', ref: 'l7-4', type: 'tf', q: '<code>type -a holamundo.sh</code> sobre un nombre libre responde «bash: type: holamundo.sh: no encontrado».', a: true },
 { id: 'p7-18', ref: 'l7-5', type: 'mc', q: '¿Qué hace la opción <code>-e</code> de echo?', o: ['Interpreta caracteres de escape como \\n', 'Termina el script', 'Escribe en la salida de error', 'Evita el salto de línea final'], a: 0 },
 { id: 'p7-19', ref: 'l7-5', type: 'cmd', q: 'Lee una línea del teclado y guárdala en la variable <code>ruta</code>.', a: ['read ruta'], s: 'read ruta' },
 { id: 'p7-20', ref: 'l7-5', type: 'multi', q: '¿Qué escriben lo mismo que <code>echo "Usuario: $(whoami)"</code>?', o: ['echo "Usuario: `whoami`"', 'echo Usuario: $(whoami)', "echo 'Usuario: $(whoami)'", 'echo "Usuario: whoami"'], a: [0, 1] },
 { id: 'p7-21', ref: 'l7-6', type: 'mc', q: '¿Qué hace <code>shellcheck</code>?', o: ['Analiza el script y señala errores y malas prácticas', 'Ejecuta el script paso a paso', 'Da permiso de ejecución', 'Comprueba si el nombre está libre'], a: 0 },
 { id: 'p7-22', ref: 'l7-6', type: 'tf', q: 'En la terminal, <code>echo a # b</code> escribe <code>a # b</code>.', a: false, e: '<p>interactive_comments está activada por omisión: # empieza un comentario.</p>' },
 { id: 'p7-23', ref: 'l7-6', type: 'mc', q: 'Con <code>bash -x</code>, cada orden aparece…', o: ['Con + delante y ya expandida, antes de ejecutarse', 'Sin expandir, tal como está escrita', 'Solo si da error', 'Al final de la ejecución'], a: 0 },
 { id: 'p7-24', ref: 'l7-7', type: 'match', q: 'Empareja cada tipo de parámetro con un ejemplo.', pairs: [['Posicional', '$1'], ['Especial', '$#'], ['Variable', '$resultado']] },
 { id: 'p7-25', ref: 'l7-7', type: 'mc', q: '¿Qué pasa con <code>nombre = Francisco</code>?', o: ['nombre: no se encontró la orden', 'Se guarda Francisco', 'Se guarda «= Francisco»', 'Nada'], a: 0 },
 { id: 'p7-26', ref: 'l7-7', type: 'tf', q: 'El método preferible para acceder a un parámetro es entre llaves, como <code>${resultado}</code>.', a: true },
 { id: 'p7-27', ref: 'l7-7', type: 'mc', q: 'Los parámetros posicionales sirven para…', o: ['Pasar argumentos y opciones al script', 'Guardar el PID', 'Definir el intérprete', 'Comentar el código'], a: 0 },
 { id: 'p7-28', ref: 'l7-8', type: 'mc', q: '<code>$#</code> es de tipo…', o: ['Cadena de caracteres', 'Entero', 'Booleano', 'Lista'], a: 0 },
 { id: 'p7-29', ref: 'l7-8', type: 'multi', q: '¿Qué se expande dentro de comillas dobles?', o: ['$var', '$(orden)', '`orden`', 'Nada: todo es literal'], a: [0, 1, 2] },
 { id: 'p7-30', ref: 'l7-8', type: 'fill', q: '<code>./muestrainfo.sh hola 23 dato</code>. Completa.', blanks: [{ l: '${0}', a: ['./muestrainfo.sh'], s: './muestrainfo.sh' }, { l: '${#}', a: ['3'], s: '3' }, { l: '${*}', a: ['hola 23 dato'], s: 'hola 23 dato' }] },
 { id: 'p7-31', ref: 'l7-8', type: 'mc', q: '¿Cuántos parámetros especiales hay en total?', o: ['8', '4', '10', '3'], a: 0 },
 { id: 'p7-32', ref: 'l7-8', type: 'mc', q: '<code>"$*"</code> une los argumentos con…', o: ['El primer carácter de IFS (por defecto, el espacio)', 'Una coma', 'Un salto de línea', 'Nada: los pega'], a: 0 },
 { id: 'p7-33', ref: 'l7-9', type: 'mc', q: 'Con <code>var1=3</code>, <code>echo ${var1}hola</code> escribe:', o: ['3hola', 'hola', 'var1hola', '3 hola'], a: 0 },
 { id: 'p7-34', ref: 'l7-9', type: 'mc', q: 'Con <code>var1=3</code>, <code>echo $var1hola</code> escribe:', o: ['Nada (cadena vacía)', '3hola', 'Un error', '$var1hola'], a: 0 },
 { id: 'p7-35', ref: 'l7-9', type: 'tf', q: 'En bash, <code>var2=1+2</code> guarda el número 3.', a: false },
 { id: 'p7-36', ref: 'l7-9', type: 'mc', q: 'Tras <code>unset var1</code>, <code>echo El contenido es: ${var1}</code>…', o: ['Escribe «El contenido es:» sin valor y sin error', 'Da error: variable no definida', 'Escribe ${var1}', 'Termina el script'], a: 0 },
 { id: 'p7-37', ref: 'l7-10', type: 'mc', q: '¿Qué orden necesita <code>cpalabra.sh</code> para contar apariciones?', o: ['grep -o "$2" "$1" | wc -l', 'grep -c "$2" "$1"', 'wc -w "$1"', 'grep "$2" "$1" | wc -w'], a: 0 },
 { id: 'p7-38', ref: 'l7-10', type: 'mc', q: '<code>uniq_all.sh</code> se resuelve con:', o: ['sort "$1" | uniq > "$2"', 'uniq "$1" > "$2"', 'uniq -d "$1" > "$2"', 'cat "$1" > "$2"'], a: 0 },
 { id: 'p7-39', ref: 'l7-10', type: 'match', q: 'Empareja cada opción con su efecto.', pairs: [['du -h', 'tamaños legibles con K, M, G'], ['sort -h', 'ordena tamaños con sufijo'], ['sort -k2,2 -n', 'ordena numéricamente por la columna 2'], ['cut -d: -f3', 'saca el tercer campo separado por :']] },
 { id: 'p7-40', ref: 'l7-10', type: 'tf', q: '<code>echo -n "hola"</code> no añade el salto de línea final.', a: true }
],
flash: [
 ['Shell script', 'Fichero de texto con órdenes; el intérprete las lee una a una; no se compila; necesita permiso x'],
 ['UID repetidos', "cat /etc/passwd | awk -F: '{print $3}' | sort | uniq -d (uniq solo ve repetidas adyacentes)"],
 ['Partes de un script', '(1) shebang #!/ruta (dos primeros bytes) · (2) comentarios con autor y descripción · (3) órdenes'],
 ['# comentario', 'Al principio de una línea o de una palabra; en medio de una palabra es un carácter normal'],
 ['Shebang', 'hash-bang o sharpbang; which bash → /usr/bin/bash; /bin → usr/bin'],
 ['.sh', 'Solo convención: lo imprescindible es el permiso de ejecución'],
 ['nano', 'Ctrl+O guarda (Intro confirma) · Ctrl+X sale · gnome-text-editor f & en segundo plano'],
 ['./script', 'El directorio actual no está en el PATH; sin ./: «no se encontró la orden»; sin x: «Permiso denegado»'],
 ['type -a nombre', 'Comprueba si el nombre ya es una orden; libre: «bash: type: X: no encontrado»'],
 ['~/bin', '~/.profile la añade al PATH al iniciar sesión, si existe (también ~/.local/bin); hay que volver a entrar'],
 ['$(orden)', 'Sustitución de órdenes; `orden` es la forma antigua: se lee peor y no se anida'],
 ['read var', 'Lee una línea de la entrada y la guarda en var'],
 ['echo -e / -n', '-e interpreta \\n y \\t · -n sin salto de línea final'],
 ['bash -x / -v / -n', '-x traza cada orden expandida · -v líneas tal como se leen · -n solo sintaxis, sin ejecutar'],
 ['Tipos de parámetros', 'Posicionales ($1…) · especiales ($# $* $@ $0 $$…) · variables'],
 ['Nombres de variable', 'Letras, números y _, empiezan por letra o _ (1res no); nunca en MAYÚSCULAS'],
 ['${15}', 'Llaves obligatorias por encima de 9; ${var} es la forma preferible'],
 ['Asignar', 'nombre=valor sin espacios; con espacios: «nombre: no se encontró la orden»; unset nombre la elimina'],
 ['$# $* $@', '$# número (cadena) · "$*" un único token (unido por IFS) · "$@" un token por argumento'],
 ['$0 y $$', '$0 nombre de invocación (ruta completa si viene del PATH) · $$ PID del intérprete'],
 ['Comillas dobles', 'Expanden $var, $( ) y ` `; \\ solo ante $ ` " \\ o salto de línea'],
 ['Comillas simples', 'Todo literal: \'Hola $var\' → Hola $var'],
 ['Todo es cadena', 'var2=1+2 guarda «1+2»'],
 ['var3=hola mundo', 'Ejecuta la orden mundo; var3 queda vacía; arreglo: var3="hola mundo"'],
 ['${var1}hola frente a $var1hola', '3hola · variable var1hola, vacía y sin error'],
 ['Propuestas P07', 'cpalabra: grep -o | wc -l · uniq_all: sort | uniq · queocupa: du -ah | grep | sort -hr | head · masenlaces: ls -l | tail -n +2 | sort -k2,2 -nr | head · num_duplicados: cut -d: -f | sort | uniq -d']
],
cheat: `
<div class="panel"><h3>P07 · Escribir y ejecutar</h3><table><tr><td><code>#!/bin/bash</code></td><td>shebang: dos primeros bytes, ruta absoluta (which bash)</td></tr><tr><td><code># texto</code></td><td>comentario al principio de línea o de palabra</td></tr><tr><td><code>nano f</code></td><td>^O guardar (Intro) · ^X salir · <code>gnome-text-editor f &amp;</code></td></tr><tr><td><code>chmod +x f</code> · <code>./f</code></td><td>sin x: Permiso denegado · sin ./: no se encontró la orden</td></tr><tr><td><code>bash f</code></td><td>basta con permiso de lectura</td></tr><tr><td><code>type -a nombre</code></td><td>¿nombre ocupado? libre: «no encontrado»</td></tr><tr><td><code>~/bin</code></td><td>en el PATH vía ~/.profile al iniciar sesión, si existe</td></tr><tr><td><code>bash -x | -v | -n</code></td><td>traza · líneas sin expandir · solo sintaxis</td></tr><tr><td><code>shellcheck</code></td><td>analizador de errores y malas prácticas</td></tr></table></div>
<div class="panel"><h3>P07 · Parámetros y comillas</h3><table><tr><td><code>$1 … \${10}</code></td><td>posicionales (llaves por encima de 9)</td></tr><tr><td><code>$0 $# $* $@ $$</code></td><td>nombre · número · todos · todos · PID (8 especiales)</td></tr><tr><td><code>"$*"</code> / <code>"$@"</code></td><td>un token / uno por argumento</td></tr><tr><td><code>v=valor</code> · <code>unset v</code></td><td>sin espacios · inexistente = vacía, sin error</td></tr><tr><td><code>\${v}x</code> / <code>$vx</code></td><td>v seguido de x / variable vx</td></tr><tr><td><code>"…"</code></td><td>expande $ $( ) \` \`; \\ ante $ \` " \\</td></tr><tr><td><code>'…'</code></td><td>todo literal</td></tr><tr><td><code>$(orden)</code></td><td>sustitución de órdenes (anidable)</td></tr><tr><td><code>read v</code> · <code>echo -e</code> · <code>echo -n</code></td><td>leer línea · escapes · sin salto final</td></tr></table></div>
<div class="panel"><h3>P07 · Piezas de las propuestas</h3><table><tr><td><code>awk -F: '{print $3}'</code></td><td>tercer campo con separador :</td></tr><tr><td><code>sort | uniq -d</code></td><td>repetidas (ordenar antes)</td></tr><tr><td><code>grep -o x f | wc -l</code></td><td>apariciones (grep -c cuenta líneas)</td></tr><tr><td><code>du -ah d | sort -hr</code></td><td>tamaños legibles de mayor a menor</td></tr><tr><td><code>ls -l | tail -n +2</code></td><td>sin la línea «total»</td></tr><tr><td><code>sort -k2,2 -nr</code></td><td>por la columna 2, numérico, descendente</td></tr><tr><td><code>cut -d: -f3</code></td><td>campo 3</td></tr></table></div>`
});
