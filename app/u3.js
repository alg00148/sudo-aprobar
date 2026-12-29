/* u3.js — Práctica 03: El sistema de ficheros */
(window.UNITS = window.UNITS || []).push({
id: 'u3', order: 3, n: 'P03', title: 'El sistema de ficheros', bossKey: '3',
desc: 'Tipos de fichero, nombres, rutas, ls a fondo, la jerarquía de directorios y todo sobre permisos: rwx, directorios, chmod, bits especiales y umask.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l3-1', title: 'Tipos de fichero y nombres', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'En un listado <code>ls -l</code>, ¿qué letra aparece al principio de la línea de un <b>directorio</b>?', o: ['d', '-', 'l', 'f'], a: 0, mono: true, e: '<p>- es fichero ordinario, d directorio, l enlace simbólico.</p>' },
 { k: 'learn', h: 'Tres tipos de fichero', b: `
<p>El sistema de ficheros de UNIX es un conjunto de ficheros de tres tipos:</p>
<ul><li><b>Ordinarios</b>: contienen datos.</li>
<li><b>Directorios</b>: contienen información sobre otros ficheros; sirven para localizar un fichero por su ruta. UNIX trata un subdirectorio como un fichero de tipo especial.</li>
<li><b>Especiales</b>: representan dispositivos reales (impresora, terminal, disco). Suelen estar en <code>/dev</code>.</li></ul>
<p>Todo cuelga de un único <b>árbol invertido</b> con la <b>raíz</b> (<code>/</code>, <i>root</i>) arriba.</p>
<div class="tbl"><table><tr><th>1.ª letra en ls -l</th><th>Tipo</th></tr>
<tr><td><code>-</code></td><td>fichero ordinario</td></tr><tr><td><code>d</code></td><td>directorio</td></tr><tr><td><code>l</code></td><td>enlace simbólico (se ve <code>nombre -&gt; destino</code>)</td></tr>
<tr><td><code>b</code></td><td>dispositivo de bloques</td></tr><tr><td><code>c</code></td><td>dispositivo de caracteres</td></tr><tr><td><code>p</code></td><td>tubería con nombre</td></tr></table></div>` },
 { k: 'learn', h: 'Bloques, caracteres y tuberías', b: `
<div class="tbl"><table><tr><th></th><th>De bloques (b)</th><th>De caracteres (c)</th></tr>
<tr><td>Cómo se transfieren los datos</td><td>en bloques de tamaño fijo, en cualquier orden, a través de la caché de bloques</td><td>carácter a carácter, sin caché (acceso «crudo», <i>raw</i>)</td></tr>
<tr><td>Ejemplos</td><td><b>discos</b>: <code>/dev/sda</code></td><td><b>terminales</b>, teclado, <code>/dev/null</code></td></tr></table></div>
<p><b>Tuberías</b>: las <b>sin nombre</b> (las de <code>|</code>) viven en memoria, son temporales y comunican a un proceso con sus hijos. Las <b>con nombre</b> (tipo <code>p</code>) existen en el sistema de ficheros, no son temporales, se usan con open/close/read/write y comunican procesos <b>sin parentesco</b>.</p>` },
 { k: 'demo', h: 'Míralo en /dev', cmds: ['ls -l /dev', 'ls -ld /tmp /bin'], notes: ['c para los terminales y /dev/null; b para los discos sda.', '/tmp es un directorio (d) y /bin un enlace simbólico (l) que apunta a usr/bin.'] },
 { k: 'q', type: 'match', q: 'Empareja cada letra de <code>ls -l</code> con su tipo.', pairs: [['<code>d</code>', 'directorio'], ['<code>l</code>', 'enlace simbólico'], ['<code>b</code>', 'dispositivo de bloques (discos)'], ['<code>c</code>', 'dispositivo de caracteres (terminales)'], ['<code>p</code>', 'tubería con nombre']] },
 { k: 'learn', h: 'Nombres de ficheros', b: `
<ul><li>Longitud máxima: <b>14 caracteres</b> en System V, <b>255</b> en BSD. En Linux con ext4, <b>255 bytes</b>; en UTF-8 una tilde o la ñ ocupa 2 bytes, así que caben menos caracteres.</li>
<li>Puede llevar <b>cualquier carácter excepto <code>/</code></b>. El guion (<code>-</code>) y el espacio dan problemas en la línea de órdenes. Seguros: letras, dígitos y <code>+ = _ : .</code></li>
<li>Si empieza por <b>punto</b> es un fichero <b>oculto</b> (de iniciación o configuración): no sale en los listados salvo con <code>ls -a</code>, y los comodines no lo cubren si no escribes el punto.</li>
<li>Distingue mayúsculas: <code>datos</code>, <code>Datos</code> y <code>DATOS</code> son tres ficheros distintos.</li>
<li>Buenas prácticas: minúsculas, <code>_</code> en vez de espacios, extensiones coherentes, nombres cortos y descriptivos.</li></ul>` },
 { k: 'q', type: 'mc', q: '¿Qué carácter <b>no</b> puede aparecer nunca en un nombre de fichero?', o: ['/', '-', 'espacio', '.'], a: 0, mono: true, e: '<p>La barra separa los componentes de una ruta. El guion y el espacio están permitidos, aunque molestan.</p>' },
 { k: 'q', type: 'tf', q: 'En Linux con ext4 caben siempre 255 caracteres en un nombre, aunque lleven tildes.', a: false, e: '<p>El límite es de 255 <b>bytes</b>: cada tilde o ñ ocupa 2, así que caben menos caracteres.</p>' },
 { k: 'recap', points: ['Tipos: ordinarios, directorios y especiales (en /dev).', 'ls -l: - ordinario, d directorio, l simbólico, b bloques (discos), c caracteres (terminales), p tubería con nombre.', 'Nombres: hasta 255 bytes en ext4 (14 en System V), cualquier carácter salvo /, punto inicial = oculto, mayúsculas distintas.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-2', title: 'Rutas absolutas y relativas', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Estás en <code>/usr/humberto</code>. ¿A qué ruta se refiere <code>../lara</code>?', o: ['/usr/lara', '/usr/humberto/lara', '/lara', '/humberto/lara'], a: 0, mono: true, e: '<p>.. es el directorio padre (/usr); desde ahí, lara.</p>' },
 { k: 'learn', h: 'Dos formas de nombrar un fichero', b: `
<figure class="dia"><svg viewBox="0 0 520 190" role="img" aria-label="Árbol de directorios desde la raíz">
<rect class="bxa" x="235" y="6" width="50" height="28" rx="6"/><text x="260" y="25" text-anchor="middle">/</text>
<path class="ln" d="M250 34 L110 64"/><path class="ln" d="M260 34 L260 64"/><path class="ln" d="M270 34 L410 64"/>
<rect class="bx" x="80" y="64" width="60" height="26" rx="6"/><text x="110" y="82" text-anchor="middle">etc</text>
<rect class="bx" x="225" y="64" width="70" height="26" rx="6"/><text x="260" y="82" text-anchor="middle">home</text>
<rect class="bx" x="380" y="64" width="60" height="26" rx="6"/><text x="410" y="82" text-anchor="middle">usr</text>
<path class="ln" d="M250 90 L190 120"/><path class="ln" d="M270 90 L330 120"/>
<rect class="bxb" x="150" y="120" width="80" height="26" rx="6"/><text x="190" y="138" text-anchor="middle">luis</text>
<rect class="bxb" x="290" y="120" width="80" height="26" rx="6"/><text x="330" y="138" text-anchor="middle">pedro</text>
<path class="ln" d="M190 146 L190 160"/><text x="190" y="178" text-anchor="middle" class="acc">Carta.txt</text>
</svg><figcaption>Absoluta: /home/luis/Carta.txt. Desde /home/pedro, relativa: ../luis/Carta.txt</figcaption></figure>
<ul><li><b>Absoluta</b>: empieza por <code>/</code> (la raíz) y recorre el árbol desde arriba. Sirve desde cualquier sitio.</li>
<li><b>Relativa</b>: <b>no</b> empieza por <code>/</code>; parte del <b>directorio de trabajo</b> del proceso (se guarda en su BCP). Un simple nombre de fichero ya es una ruta relativa.</li></ul>
<div class="analogy"><b>Piénsalo así</b>La absoluta es una dirección postal completa; la relativa es «dos puertas más allá»: solo tiene sentido según dónde estés.</div>
<p>Usa la relativa cuando el destino está cerca (<code>../../bin</code>) y la absoluta cuando está lejos o en guiones.</p>` },
 { k: 'learn', h: 'Punto, dos puntos, ~ y el directorio base', b: `
<ul><li><code>.</code> = el directorio actual. <code>..</code> = su padre. Desde <code>/usr/humberto</code>: <code>..</code> es /usr y <code>../..</code> es /.</li>
<li><b>La raíz es su propio padre</b>: <code>/..</code> es <code>/</code>.</li>
<li><b>Directorio base (home)</b>: el tuyo, guardado en la variable <code>HOME</code> (<code>echo $HOME</code>). System V: <code>/usr/usuario</code>; BSD: <code>/u/usuario</code>; Ubuntu: <code>/home/usuario</code>.</li>
<li><code>~</code> = tu directorio base; <code>~usuario</code> = el de ese usuario (<code>~root</code> es /root). Lo reconocen todos los shells menos el Bourne original.</li>
<li>Directorio base ≠ directorio de trabajo: el base es fijo; el de trabajo es donde estás ahora.</li>
<li><code>cd</code> sin argumentos (o <code>cd ~</code>) te lleva al base. <b>cd es una orden interna</b> porque el directorio actual es una propiedad del proceso: si lo cambiara un proceso hijo, solo cambiaría en el hijo.</li>
<li><code>pwd</code> muestra el directorio de trabajo; <code>-L</code> lo muestra con los enlaces simbólicos (por defecto en el pwd de bash) y <code>-P</code> los resuelve.</li>
<li>Variables de entorno: pares clave=valor; <code>printenv</code>, <code>env</code> o <code>echo $VARIABLE</code>.</li></ul>` },
 { k: 'demo', h: 'Moverse por el árbol', cmds: ['pwd', 'cd /usr/bin', 'pwd', 'cd ..', 'pwd', 'cd', 'pwd', 'echo ~root', 'cd /..', 'pwd'], notes: ['Empiezas en tu directorio base.', 'Ruta absoluta.', '', '.. sube un nivel.', '', 'cd sin nada vuelve a casa.', '', '~usuario es el directorio base de ese usuario.', 'El padre de la raíz es la raíz.', ''] },
 { k: 'q', type: 'fill', q: 'Estás en <code>/home/pedro</code> y quieres llegar a <code>/home/luis/Carta.txt</code>. Escribe la ruta relativa más corta y la absoluta.', blanks: [{ l: 'Relativa', a: ['../luis/Carta.txt'], s: '../luis/Carta.txt' }, { l: 'Absoluta', a: ['/home/luis/Carta.txt'], s: '/home/luis/Carta.txt' }] },
 { k: 'q', type: 'mc', q: '¿Por qué <code>cd</code> es una orden interna del shell y no un programa aparte?', o: ['Un hijo cambiaría su propio directorio, no el del shell', 'Por velocidad: así no hay que crear un proceso nuevo', 'Porque /bin/cd ocuparía demasiado espacio en disco', 'Por seguridad: así nadie puede sustituir el programa cd'], a: 0 },
 { k: 'term', task: 'Estás en lo más profundo de un proyecto. <b>Sin usar rutas absolutas</b>, ve al directorio <code>bin</code> que cuelga de <code>interfaz</code>.', setup: { mk: [['proyecto', 'd'], ['proyecto/interfaz', 'd'], ['proyecto/interfaz/src', 'd'], ['proyecto/interfaz/src/header', 'd'], ['proyecto/interfaz/bin', 'd']], cwd: '~/proyecto/interfaz/src/header' }, checks: [{ t: 'cwd', p: '~/proyecto/interfaz/bin', l: 'Estás en ~/proyecto/interfaz/bin' }, { t: 'cmd', re: '^cd \\.\\.', l: 'Has usado una ruta relativa con ..' }], hint: 'Mira dónde estás con pwd. Tienes que subir dos niveles y bajar a bin.', sol: ['cd ../../bin'] },
 { k: 'term', task: 'Vuelve a tu directorio base con la orden más corta posible y muestra desde ahí el fichero <code>/etc/apt/sources.list</code> con su ruta absoluta.', setup: { cwd: '/usr/share' }, checks: [{ t: 'cwd', p: '~', l: 'Estás en tu directorio base' }, { t: 'out', re: 'deb822', l: 'Has mostrado el contenido del fichero' }], sol: ['cd', 'cat /etc/apt/sources.list'] },
 { k: 'trap', b: '<code>cd</code> solo entra en <b>directorios</b>. En el simulacro, <code>cd ../../tmp/diario</code> con diario siendo un fichero fallaría, pero lo que se pide es la ruta resuelta: <code>/tmp/diario</code>. Para un fichero <code>f</code> de tu home desde cualquier sitio: <code>~/f</code>.' },
 { k: 'recap', points: ['Absoluta empieza por /; relativa parte del directorio de trabajo.', '. actual, .. padre, /.. = /.', '~ = tu home (HOME); ~usuario = el de otro.', 'cd sin argumentos va al home; cd es interna porque el directorio actual es del proceso.', 'pwd -L muestra enlaces, -P los resuelve.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-3', title: 'ls a fondo', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Con qué opción muestra ls el <b>propio directorio</b> en vez de su contenido?', o: ['-d', '-a', '-R', '-i'], a: 0, mono: true, e: '<p>Con -l, <code>ls -ld dir</code> enseña los permisos del directorio.</p>' },
 { k: 'learn', h: 'Las opciones, agrupadas por lo que hacen', b: `
<p><code>ls [opciones] nombre…</code>. Sin nombre, usa <code>.</code>. Si el nombre es un fichero lo muestra; si es un directorio, lista su contenido; si no existe, no lista nada.</p>
<div class="tbl"><table><tr><th>Qué controlan</th><th>Opciones</th></tr>
<tr><td>Qué se lista</td><td><code>-a</code> todo, también ocultos, . y .. · <code>-d</code> el directorio, no su contenido · <code>-R</code> recursivo · <code>-f</code> en el orden en que se guardaron (anula -l -t -s -r e implica -a)</td></tr>
<tr><td>Qué información</td><td><code>-l</code> formato largo · <code>-F</code> / tras directorios y * tras ejecutables · <code>-i</code> número de nodo i · <code>-s</code> tamaño en bloques</td></tr>
<tr><td>Cómo se colocan</td><td><code>-C</code> columnas en vertical · <code>-x</code> columnas en horizontal · <code>-m</code> separados por comas</td></tr>
<tr><td>Orden</td><td><code>-t</code> por fecha, más recientes primero · <code>-r</code> invierte el orden</td></tr>
<tr><td>Qué fecha</td><td>por defecto, última modificación · <code>-u</code> último acceso · <code>-c</code> último cambio del <b>nodo i</b> (no es la creación). Si van -u y -c, manda -u.</td></tr></table></div>` },
 { k: 'learn', h: 'Leer una línea de ls -l', b: `
<div class="lsline"><span class="a">-<small>tipo</small></span><span class="b">rw-r--r--<small>permisos u g o</small></span><span>1<small>enlaces duros</small></span><span>root<small>usuario</small></span><span>root<small>grupo</small></span><span>940<small>bytes</small></span><span>sep 28 16:37<small>última modificación</small></span><span>/etc/passwd<small>nombre</small></span></div>
<ul><li>La línea <code>total</code> de arriba son los bloques que ocupa lo listado (en Linux, en unidades de 1024 bytes).</li>
<li>Un directorio tiene varios enlaces: cada subdirectorio tiene un <code>..</code> que apunta a él.</li>
<li>El <code>*</code> de <code>-F</code> sale si hay una <code>x</code> en <b>cualquiera</b> de los tres grupos.</li></ul>` },
 { k: 'demo', h: 'Lectura en vivo', setup: { mk: [['dl', 'd'], ['loockup', 'f', 0o755, '0123456789'], ['news', 'f', 0o664, 'hola\n'], ['mark', 'l', 'tmp/marvin']] }, cmds: ['ls -laF', 'ls -ld .', 'ls -i', 'ls -lt'], notes: ['Mira el tipo, los permisos, el / de dl, el * de loockup y la flecha del enlace mark.', 'Solo el directorio actual, no su contenido.', 'El número de nodo i delante de cada nombre.', 'Ordenado por fecha, lo más reciente arriba.'] },
 { k: 'q', type: 'match', q: 'Empareja cada opción de ls con su efecto.', pairs: [['<code>-a</code>', 'incluye los ocultos'], ['<code>-d</code>', 'el directorio, no su contenido'], ['<code>-R</code>', 'recursivo'], ['<code>-i</code>', 'número de nodo i'], ['<code>-t</code>', 'ordena por fecha']] },
 { k: 'q', type: 'mc', q: '<code>ls -lc</code> muestra en la columna de fecha:', o: ['El último cambio del nodo i', 'La fecha de creación del fichero', 'El último acceso al fichero', 'La fecha de instalación del sistema'], a: 0, e: '<p>Es la trampa clásica: -c no es «creación». El último acceso es -u.</p>' },
 { k: 'term', task: 'Muestra en formato largo los permisos del <b>propio directorio</b> <code>Documentos</code>, no lo que tiene dentro.', checks: [{ t: 'out', re: '^d\\S+ .*Documentos$', l: 'Se ve una sola línea que empieza por d y acaba en Documentos' }], hint: 'Formato largo + la opción que muestra el directorio en sí.', sol: ['ls -ld Documentos'] },
 { k: 'recap', points: ['-a ocultos · -d el directorio · -R recursivo · -i nodo i · -F marca / y * · -t por fecha · -r invierte.', '-u último acceso, -c cambio del nodo i (no creación).', 'ls -l: tipo, permisos, enlaces duros, usuario, grupo, bytes, fecha, nombre.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-4', title: 'La jerarquía de directorios', min: 6, steps: [
 { k: 'predict', type: 'mc', q: '¿Dónde suelen estar los programas de uso diario como ls, cat o vi?', o: ['/usr/bin', '/etc', '/usr/include', '/var'], a: 0, mono: true },
 { k: 'learn', h: 'Qué hay en cada directorio', b: `
<div class="tbl"><table><tr><th>Directorio</th><th>Contiene</th></tr>
<tr><td><code>/bin</code></td><td>programas esenciales para todos (ls…). En Ubuntu es un enlace simbólico a /usr/bin</td></tr>
<tr><td><code>/boot</code></td><td>lo necesario para arrancar, incluido el kernel <code>vmlinuz-versión</code></td></tr>
<tr><td><code>/dev</code></td><td>ficheros de dispositivo, de caracteres y de bloques</td></tr>
<tr><td><code>/etc</code></td><td>configuración del sistema: <code>passwd</code>, <code>group</code>. Según el estándar FHS, sin ejecutables</td></tr>
<tr><td><code>/home</code></td><td>los directorios base de los usuarios</td></tr>
<tr><td><code>/lib</code></td><td>bibliotecas de C compiladas</td></tr>
<tr><td><code>/lost+found</code></td><td>ficheros recuperados por <code>fsck</code> tras un fallo, sin directorio</td></tr>
<tr><td><code>/mnt</code> · <code>/media</code></td><td>montajes temporales con mount · montaje automático de USB</td></tr>
<tr><td><code>/opt</code></td><td>software de terceros: <code>/opt/paquete/bin</code></td></tr>
<tr><td><code>/proc</code></td><td>sistema de ficheros <b>virtual</b> (no ocupa disco): un directorio por PID, /proc/cpuinfo…</td></tr>
<tr><td><code>/root</code></td><td>directorio base de root</td></tr>
<tr><td><code>/usr</code></td><td>de «user»: programas, bibliotecas y manuales no esenciales. <code>/usr/bin</code> <b>ejecutables</b>, <code>/usr/include</code> <b>cabeceras C/C++</b>, <code>/usr/lib</code> bibliotecas, <code>/usr/src</code> código fuente</td></tr>
<tr><td><code>/tmp</code></td><td>temporales; se borran al reiniciar (en 26.04 es tmpfs, en RAM). Tiene sticky bit</td></tr>
<tr><td><code>/var</code></td><td>datos que cambian: <code>/var/log</code> registros, <code>/var/spool</code> colas, cachés</td></tr></table></div>
<p>Directorios históricos que ya no existen en Ubuntu: <code>/usr/adm</code> (hoy /var/log), <code>/usr/spool</code> (hoy /var/spool), <code>/usr/tmp</code> (hoy /var/tmp) y <code>/usr/ucb</code> (programas de Berkeley).</p>` },
 { k: 'demo', h: 'Paseo por la raíz', cmds: ['ls /', 'ls -l /bin', 'ls /boot', 'ls -ld /tmp'], notes: ['Los directorios de primer nivel.', '/bin es un enlace simbólico a usr/bin.', 'El kernel vmlinuz.', 'La t final es el sticky bit.'] },
 { k: 'q', type: 'match', q: 'Empareja cada directorio con lo que contiene.', pairs: [['<code>/etc</code>', 'configuración del sistema'], ['<code>/usr/include</code>', 'cabeceras de C y C++'], ['<code>/proc</code>', 'información de procesos generada por el núcleo'], ['<code>/var/log</code>', 'registros del sistema'], ['<code>/lost+found</code>', 'ficheros recuperados por fsck']] },
 { k: 'q', type: 'mc', q: '¿Qué tiene de especial <code>/proc</code>?', o: ['Es virtual: lo genera el núcleo y no ocupa disco', 'Guarda los programas instalados por los usuarios', 'Es la papelera donde van los ficheros borrados', 'Contiene los procesos que ya han terminado'], a: 0 },
 { k: 'recap', points: ['/usr/bin ejecutables, /usr/include cabeceras, /lib bibliotecas.', '/etc configuración, /home usuarios, /root home de root.', '/proc virtual, /dev dispositivos, /tmp temporales con sticky, /var datos que cambian.', '/lost+found recuperados por fsck, /boot kernel, /opt software de terceros.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-5', title: 'Usuarios y permisos rwx', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>/etc/passwd</code> tiene <code>-rw-r--r-- root root</code>. Tú (un usuario normal), ¿puedes leerlo?', o: ['Sí, «otros» tienen r', 'No, solo root', 'Solo si eres del grupo root', 'No, porque no tiene x'], a: 0 },
 { k: 'learn', h: 'El sistema te conoce por números', b: `
<ul><li>Tu nombre de inicio de sesión es solo una etiqueta: el sistema te identifica por tu <b>uid</b> (identificador de usuario) y tu <b>gid</b> (identificador de grupo). En Ubuntu cada usuario tiene un grupo propio con su nombre.</li>
<li><code>/etc/passwd</code> guarda una línea por usuario, con campos separados por <code>:</code>:</li></ul>
<pre class="code">alumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash
nombre:x:uid:gid:varios:directorio base:shell</pre>
<p>La <code>x</code> indica que la clave está en otro sitio (<code>/etc/shadow</code>). <code>/etc/passwd</code> es <code>-rw-r--r-- 1 root root</code>: dueño <b>root</b>, grupo <b>root</b>, <b>1</b> enlace. Solo root lo modifica; todos lo leen.</p>` },
 { k: 'learn', h: 'Tres permisos, tres clases', b: `
<div class="tbl"><table><tr><th>Permiso</th><th>Sobre un fichero</th></tr>
<tr><td><b>r</b> (read)</td><td>leer su contenido</td></tr><tr><td><b>w</b> (write)</td><td>cambiar su contenido (<b>no</b> es borrarlo)</td></tr><tr><td><b>x</b> (execute)</td><td>ejecutarlo como programa</td></tr></table></div>
<div class="lsline"><span class="a">-<small>tipo</small></span><span class="b">rw-<small>propietario (u)</small></span><span class="b">r--<small>grupo (g)</small></span><span class="b">r--<small>otros (o)</small></span></div>
<div class="key"><b>Clave: solo cuenta una clase</b>Si eres el propietario, se usan los bits de u; si no, pero eres del grupo, los de g; si no, los de o. Con <code>-wxrwxrwx</code> el propietario <b>no</b> puede leer, aunque grupo y otros sí.</div>` },
 { k: 'demo', h: 'Tu identidad y la de /etc/passwd', cmds: ['grep alumno /etc/passwd', 'id', 'ls -l /etc/passwd'], notes: ['Tu línea: uid 1000, gid 1000, home /home/alumno, shell /bin/bash.', 'Lo mismo, visto por el sistema.', 'rw- para root, r-- para el grupo root y r-- para los demás.'] },
 { k: 'q', type: 'fill', q: 'Para la línea <code>alumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash</code>, indica:', blanks: [{ l: 'uid', a: ['1000'], s: '1000' }, { l: 'Directorio base', a: ['/home/alumno'], s: '/home/alumno' }, { l: 'Shell de inicio', a: ['/bin/bash'], s: '/bin/bash' }] },
 { k: 'q', type: 'mc', q: 'Un fichero tiene <code>-wxrwxrwx</code> y eres su propietario. ¿Puedes leerlo?', o: ['No: se aplican solo los permisos del propietario', 'Sí, porque el grupo y los otros tienen permiso r', 'Sí, si además perteneces al grupo del fichero', 'Solo con cat, que no comprueba los permisos'], a: 0 },
 { k: 'q', type: 'tf', q: 'El permiso w sobre un fichero permite borrarlo.', a: false, e: '<p>w sobre el fichero es cambiar su contenido. Borrar depende de los permisos del <b>directorio</b> (lo vemos en la lección siguiente).</p>' },
 { k: 'recap', points: ['El sistema te identifica por uid y gid.', '/etc/passwd: nombre:x:uid:gid:varios:home:shell; es root root, 1 enlace, rw-r--r--.', 'r leer, w cambiar el contenido, x ejecutar.', 'Clases u, g, o; se aplica solo la primera que te corresponde.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-6', title: 'Permisos en directorios', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Un directorio tiene solo permiso <b>x</b> para ti. Sabes que dentro hay <code>f</code>, con permiso de lectura. ¿Qué puedes hacer?', o: ['cat d/f sí; ls d no', 'ls d sí; cat d/f no', 'Las dos cosas', 'Ninguna'], a: 0, mono: true, e: '<p>x deja atravesar el directorio y llegar a un fichero cuyo nombre conoces; r es lo que deja listar.</p>' },
 { k: 'learn', h: 'En un directorio, rwx significa otra cosa', b: `
<div class="analogy"><b>Piénsalo así</b>Un directorio es una agenda de nombres. <b>r</b> es poder leer la agenda, <b>w</b> es poder escribir o tachar nombres en ella y <b>x</b> es la llave para entrar y usar lo que hay dentro.</div>
<div class="tbl"><table><tr><th>Bit</th><th>Permite</th><th>No permite por sí solo</th></tr>
<tr><td><b>r</b></td><td>listar los nombres</td><td>acceder a los ficheros (falta x)</td></tr>
<tr><td><b>w</b></td><td>crear, borrar y renombrar entradas</td><td>modificar un fichero (eso es la w del fichero)</td></tr>
<tr><td><b>x</b></td><td>atravesarlo, situarse en él y acceder a un fichero si sabes su nombre</td><td>listar su contenido</td></tr></table></div>
<ul><li><b>Borrar un fichero</b> depende del <b>directorio</b> (w y x), <b>no</b> de los permisos del fichero. Si el fichero no tiene w, rm solo pregunta «¿borrar fichero protegido contra escritura?».</li>
<li><b>Modificar un fichero</b> exige llegar hasta él (x en los directorios del camino) y w en el fichero.</li></ul>` },
 { k: 'demo', h: 'El experimento de la práctica', setup: { mk: [['d', 'd', 0o755], ['d/f', 'f', 0o644, 'murcielago\n']] }, cmds: ['ls -ld d', 'chmod 100 d', 'cat d/f', 'ls d', 'chmod 400 d', 'ls d', 'cat d/f', 'chmod 755 d'], notes: ['Permisos normales.', 'Solo x para el propietario.', 'Funciona: sabes el nombre y puedes atravesar.', 'No puedes listar: falta r.', 'Ahora solo r.', 'Ves el nombre f (con un aviso), pero no puedes acceder a él.', 'Falla: sin x no se atraviesa el directorio.', 'Todo como al principio.'] },
 { k: 'learn', h: 'Los cuatro casos del simulacro', b: `
<p>Usuario normal que <b>no</b> es el propietario. Fíjate en «otros»:</p>
<div class="tbl"><table><tr><th>/ (raíz)</th><th>/f</th><th>Resultado</th></tr>
<tr><td>rwxrwxrwx</td><td>rw-------</td><td>puede <b>borrarlo</b>, no modificarlo</td></tr>
<tr><td>rwxrwxrwx</td><td>rw-rw-rw-</td><td>todos lo pueden <b>editar y borrar</b></td></tr>
<tr><td>rwx--x--x</td><td>rw-rw-rw-</td><td><b>no</b> puede borrarlo, <b>sí</b> modificarlo</td></tr>
<tr><td>rwx--x--x</td><td>rw-r--r--</td><td>puede <b>leerlo</b>, ni modificar ni borrar</td></tr></table></div>
<p>Método: <b>borrar</b> → mira w de «otros» en el directorio. <b>Modificar o leer</b> → mira x de «otros» en el directorio y w/r de «otros» en el fichero.</p>` },
 { k: 'q', type: 'mc', q: 'Usuario normal, no propietario. <code>/</code> tiene <code>rwxr-xr-x</code> y <code>/f</code> tiene <code>rw-rw-rw-</code>. ¿Qué puede hacer con /f?', o: ['Modificarlo, pero no borrarlo', 'Borrarlo, pero no modificarlo', 'Borrarlo y modificarlo', 'Nada'], a: 0, e: '<p>Otros no tienen w en /: no puede borrar. Sí tienen x en / y w en f: puede modificar.</p>' },
 { k: 'q', type: 'multi', q: '¿Qué hace falta para <b>borrar</b> un fichero de un directorio (sin sticky bit)?', o: ['w en el directorio', 'x en el directorio', 'w en el propio fichero', 'r en el propio fichero'], a: [0, 1], e: '<p>Borrar es quitar una entrada del directorio. Los permisos del fichero no lo impiden (solo hacen que rm pregunte).</p>' },
 { k: 'term', task: 'Ajusta los permisos del directorio <code>d</code> para que <b>tú</b> puedas listar sus nombres pero <b>no</b> puedas acceder a los ficheros de dentro. Compruébalo con <code>ls d</code> y <code>cat d/f</code>.', setup: { mk: [['d', 'd', 0o755], ['d/f', 'f', 0o644, 'hola\n']] }, checks: [{ t: 'bits', p: 'd', who: 'u', has: 'r', not: 'x', l: 'El propietario tiene r pero no x en d' }, { t: 'cmd', re: '^cat d/f', l: 'Has comprobado que <code>cat d/f</code> falla' }], hint: 'r sin x. En octal, el propietario sería 4.', sol: ['chmod 400 d', 'ls d', 'cat d/f'] },
 { k: 'recap', points: ['Directorio: r listar, w crear/borrar entradas, x atravesar.', 'Borrar = w+x del directorio. Modificar = w del fichero + x del camino.', 'x sin r: accedes si sabes el nombre. r sin x: ves nombres, no accedes.'], feyn: 'Explica por qué alguien puede borrar un fichero que no puede leer ni modificar.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-7', title: 'chmod: cambiar permisos', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué permisos deja <code>chmod 644 f</code>?', o: ['rw-r--r--', 'rwxr--r--', 'rw-rw-r--', 'r--r--r--'], a: 0, mono: true },
 { k: 'learn', h: 'Forma simbólica', b: `
<p><code>chmod modo fichero…</code>. Solo puede usarlo el <b>propietario o root</b>, y no hace falta tener w sobre el fichero ni sobre el directorio.</p>
<p>Cada cambio = <b>quién</b> + <b>operador</b> + <b>permisos</b>; varios cambios se separan con comas.</p>
<div class="tbl"><table><tr><th>Quién</th><th>Operador</th><th>Permisos</th></tr>
<tr><td><code>u</code> propietario · <code>g</code> grupo · <code>o</code> otros · <code>a</code> todos</td><td><code>+</code> añade · <code>-</code> quita · <code>=</code> deja exactamente esos (y quita el resto de esa clase)</td><td><code>r w x</code> · <code>s</code> setuid/setgid · <code>t</code> sticky</td></tr></table></div>
<ul><li><code>chmod ug+wx,o+x sartre</code>: w y x a propietario y grupo, x a otros.</li>
<li><code>chmod o=wx kafka</code>: otros quedan con -wx; u y g no cambian.</li>
<li>Sin letra de quién (<code>chmod +x f</code>) equivale a <code>a</code>, <b>pero filtrado por la umask</b>: con umask 027, <code>chmod +x camus</code> da x a u y g, no a otros.</li></ul>` },
 { k: 'learn', h: 'Forma octal', b: `
<p>Cada clase es un dígito: <b>r = 4, w = 2, x = 1</b>, y se suman.</p>
<div class="tbl"><table><tr><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
<tr><td><code>---</code></td><td><code>--x</code></td><td><code>-w-</code></td><td><code>-wx</code></td><td><code>r--</code></td><td><code>r-x</code></td><td><code>rw-</code></td><td><code>rwx</code></td></tr></table></div>
<ul><li>Hasta 4 dígitos; si escribes menos, se rellenan con ceros por la izquierda: <code>chmod 7 f</code> = <code>0007</code>.</li>
<li><code>chmod -R</code> aplica el cambio a todo un árbol (ver <code>man chmod</code>).</li>
<li>Restricciones: setgid solo lo pone un usuario del grupo del fichero y si el grupo tiene x; <code>s</code> no tiene sentido para otros.</li></ul>
<div class="mnemo"><b>Para recordarlo</b>«Lee 4, escribe 2, ejecuta 1»: rwx = 7, rw- = 6, r-x = 5, r-- = 4.</div>` },
 { k: 'demo', h: 'Las dos formas en acción', cmds: ['touch f', 'ls -l f', 'chmod 750 f', 'ls -l f', 'chmod g+w,o=r f', 'ls -l f', 'chmod 7 f', 'ls -l f'], notes: ['Recién creado: rw-rw-r-- (umask 002 de Ubuntu).', '', '7 = rwx, 5 = r-x, 0 = ---.', '', 'Añade w al grupo y deja a otros exactamente r.', '', '7 se lee como 007: nadie salvo «otros» tiene nada.', ''] },
 { k: 'q', type: 'fill', q: 'Escribe en octal:', blanks: [{ l: 'rwxr-x---', a: ['750', '0750'], s: '750' }, { l: 'rw-r--r--', a: ['644', '0644'], s: '644' }, { l: '-wx--x--x', a: ['311', '0311'], s: '311' }] },
 { k: 'q', type: 'mc', q: 'Tras <code>chmod 311 f</code>, ¿quién puede <b>leer</b> f?', o: ['Nadie (salvo root)', 'Solo el propietario', 'El propietario y el grupo', 'Todo el mundo'], a: 0, e: '<p>3 = -wx, 1 = --x, 1 = --x: ninguna clase tiene r.</p>' },
 { k: 'term', task: 'Configura los tres directorios: <code>publico</code> → propietario todo, grupo leer y entrar, otros nada; <code>privado</code> → solo el propietario, todo; <code>compartido</code> → propietario y grupo todo, otros leer y entrar.', setup: { mk: [['publico', 'd'], ['privado', 'd'], ['compartido', 'd']] }, checks: [{ t: 'mode', p: 'publico', v: '750', l: 'publico: rwxr-x---' }, { t: 'mode', p: 'privado', v: '700', l: 'privado: rwx------' }, { t: 'mode', p: 'compartido', v: '775', l: 'compartido: rwxrwxr-x' }], hint: '«Leer y entrar» en un directorio es r-x = 5.', sol: ['chmod 750 publico', 'chmod 700 privado', 'chmod 775 compartido'] },
 { k: 'term', task: 'Da permiso de ejecución <b>solo al grupo</b> a todo lo que hay en la rama <code>proyecto</code>, incluido el propio directorio, sin tocar los demás permisos.', setup: { umask: '022', mk: [['proyecto', 'd', 0o755], ['proyecto/a', 'f', 0o644], ['proyecto/sub', 'd', 0o700], ['proyecto/sub/b', 'f', 0o600]] }, checks: [{ t: 'bits', p: 'proyecto/a', who: 'g', has: 'x', l: 'proyecto/a tiene x para el grupo' }, { t: 'bits', p: 'proyecto/sub/b', who: 'g', has: 'x', l: 'proyecto/sub/b tiene x para el grupo' }, { t: 'mode', p: 'proyecto/sub/b', v: '610', l: 'El resto de permisos de b no ha cambiado (rw---x---)' }], hint: 'chmod tiene una opción recursiva.', sol: ['chmod -R g+x proyecto'] },
 { k: 'q', type: 'tf', q: 'Con umask 027, <code>chmod +x camus</code> da permiso de ejecución también a «otros».', a: false, e: '<p>Sin letra de quién, chmod respeta la umask: el 7 de «otros» lo bloquea.</p>' },
 { k: 'recap', points: ['Solo propietario o root; no hace falta w.', 'Simbólico: [ugoa][+-=][rwxst], separados por comas; = deja exactamente esos.', 'Octal: r4 w2 x1; chmod 7 = 0007.', 'chmod -R recursivo; +x sin quién respeta la umask.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-8', title: 'setuid, setgid y sticky', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Un usuario normal ejecuta <code>passwd</code> y se modifica <code>/etc/shadow</code>, que solo puede escribir root. ¿Cómo es posible?', o: ['passwd es de root y tiene el bit set-uid', 'El usuario se convierte en root al iniciar sesión', '/etc/shadow tiene permisos 777', 'passwd tiene el sticky bit'], a: 0 },
 { k: 'learn', h: 'Tres bits más', b: `
<div class="tbl"><table><tr><th>Bit</th><th>Octal</th><th>Dónde se ve</th><th>Efecto</th></tr>
<tr><td><b>set-uid</b></td><td>4000</td><td><code>s</code> en la x del propietario</td><td>el programa se ejecuta con los permisos de su <b>propietario</b>, no con los de quien lo lanza</td></tr>
<tr><td><b>set-gid</b></td><td>2000</td><td><code>s</code> en la x del grupo</td><td>igual, con el grupo del programa o del directorio (en Ubuntu, /var/local y /var/mail)</td></tr>
<tr><td><b>sticky</b></td><td>1000</td><td><code>t</code> en la x de otros</td><td>solo en directorios: nadie borra ni renombra ficheros ajenos (salvo su dueño, el dueño del directorio o root)</td></tr></table></div>
<div class="analogy"><b>Piénsalo así</b>setuid es una llave maestra prestada solo mientras dura el programa: puedes usar records a través del juego, pero no abrirlo tú directamente.</div>
<ul><li>Ejemplo de la práctica: el juego de groucho escribe en <code>records</code> cuando lo ejecuta homer, sin que homer pueda tocar records directamente.</li>
<li>Linux solo respeta setuid en programas <b>compilados</b>; lo ignora en guiones de shell. No es exclusivo del superusuario. Lo llevan <b>algunos ejecutables</b>.</li>
<li><code>/tmp</code> es <code>drwxrwxrwt</code>; también /var/tmp y /run/lock.</li></ul>` },
 { k: 'learn', h: 'Mayúsculas y octal de 4 cifras', b: `
<ul><li><b>s o t en minúscula</b>: bit especial + x activa. <b>S o T en mayúscula</b>: el bit especial está, pero <b>falta la x</b> debajo. Es un error que investigar (ni el propietario puede ejecutarlo).</li>
<li>En octal se añade un dígito delante: <code>rwsr-x--x</code> = <b>4751</b>; <code>chmod 1755 dir</code> → <code>drwxr-xr-t</code>.</li>
<li>Buscar programas con setuid: <code>find / -type f -perm -4000 2&gt;/dev/null</code>.</li></ul>` },
 { k: 'demo', h: 'Mira las letras especiales', cmds: ['ls -l /usr/bin/passwd', 'ls -ld /tmp', 'touch p', 'chmod u+s p', 'ls -l p', 'chmod 4755 p', 'ls -l p', 'mkdir t', 'chmod 1777 t', 'ls -ld t'], notes: ['rws: set-uid activo.', 'rwt: sticky bit.', '', '', 'S mayúscula: set-uid sin permiso de ejecución.', '', 'Ahora s minúscula: hay x.', '', '', 'Un directorio como /tmp.'] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['4000', 'set-uid'], ['2000', 'set-gid'], ['1000', 'sticky bit'], ['<code>S</code> mayúscula', 'bit especial sin x debajo'], ['<code>/tmp</code>', 'drwxrwxrwt']] },
 { k: 'q', type: 'fill', q: 'Escribe en octal (4 cifras):', blanks: [{ l: 'rwsr-x--x', a: ['4751'], s: '4751' }, { l: 'drwxrwxrwt (solo los permisos)', a: ['1777'], s: '1777' }] },
 { k: 'term', task: 'Crea un directorio <code>comun</code> donde <b>todos</b> puedan crear ficheros pero nadie pueda borrar los de otros, igual que /tmp.', checks: [{ t: 'exists', p: 'comun', k: 'd', l: 'Existe el directorio comun' }, { t: 'mode', p: 'comun', v: '1777', l: 'Sus permisos son rwxrwxrwt (1777)' }], hint: 'rwx para todos + el bit que impide borrar lo ajeno.', sol: ['mkdir comun', 'chmod 1777 comun'] },
 { k: 'q', type: 'mc', q: '¿Qué ficheros llevan el bit set-uid?', o: ['Algunos ejecutables', 'Todos los ejecutables', 'Algunos directorios', 'Todos los directorios'], a: 0 },
 { k: 'recap', points: ['set-uid (4000, s en u): se ejecuta con los permisos del propietario. passwd.', 'set-gid (2000, s en g). sticky (1000, t en o): no borrar lo ajeno. /tmp = 1777.', 'Mayúscula = bit especial sin x (error).', 'Linux ignora set-uid en guiones de shell.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l3-9', title: 'umask: permisos al nacer', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Con <code>umask 022</code>, ¿con qué permisos se crea un fichero con <code>touch</code>?', o: ['rw-r--r--', 'rwxr-xr-x', 'rw-rw-rw-', '-----w--w-'], a: 0, mono: true },
 { k: 'learn', h: 'Los programas piden, la umask quita', b: `
<ul><li>Al crear algo, el programa <b>pide</b> unos permisos: <b>666</b> (<code>rw-rw-rw-</code>) para ficheros de datos, <b>777</b> para <b>directorios y ejecutables</b>. mkdir pide 777; el compilador crea ejecutables con x; el shell crea con 666 los ficheros de <code>&gt;</code>.</li>
<li>La <b>umask</b> dice qué permisos se <b>quitan</b>: permisos finales = <b>pedidos AND (NOT umask)</b>.</li>
<li><code>umask</code> sin argumento muestra la actual (con 4 dígitos); <code>umask 022</code> la cambia mientras dure el shell. Ubuntu usa <b>0002</b>: ficheros 664 y directorios 775.</li></ul>
<div class="analogy"><b>Piénsalo así</b>La umask es una plantilla de cinta adhesiva: tapa ciertos bits. Lo que estaba tapado no se ve, pero la cinta nunca añade nada.</div>
<div class="tbl"><table><tr><th>umask</th><th>Fichero (666)</th><th>Directorio (777)</th></tr>
<tr><td>000</td><td>rw-rw-rw-</td><td>rwxrwxrwx</td></tr><tr><td>002</td><td>rw-rw-r--</td><td>rwxrwxr-x</td></tr><tr><td>022</td><td>rw-r--r--</td><td>rwxr-xr-x</td></tr>
<tr><td>027</td><td>rw-r-----</td><td>rwxr-x---</td></tr><tr><td>077</td><td>rw-------</td><td>rwx------</td></tr></table></div>` },
 { k: 'learn', h: 'Dos cálculos que caen siempre', b: `
<div class="trap"><b>No es una resta</b>umask 005 sobre un fichero: 6 − 5 = 1 es <b>incorrecto</b>. Bit a bit, rw- quitando r-x deja -w- = 2. Resultado: <b>rw-rw--w-</b> (662).</div>
<p><b>Buscar la umask</b> para unos permisos deseados: complemento a 7 en cada clase. Para <code>r--r--r-x</code> (445) → <b>umask 332</b>. Para que los ficheros se creen como mucho con <code>rwxr-x---</code> → <b>027</b>.</p>
<p><b>Por requisitos</b>: «el propietario no puede borrar» → quitarle w (2); «el grupo tiene control total» → 0; «el resto solo modifica» → quitar r y x (5). Resultado: <b>0205</b>.</p>
<p><code>chmod</code> cambia ficheros que ya existen; para <b>crear</b> con ciertos permisos, se usa <code>umask</code>.</p>` },
 { k: 'demo', h: 'La misma creación con tres máscaras', cmds: ['umask', 'touch a', 'mkdir da', 'ls -l', 'umask 022', 'touch b', 'mkdir db', 'ls -l', 'umask 077', 'touch c', 'ls -l c'], notes: ['La de Ubuntu: 0002.', '', '', 'a: rw-rw-r-- y da: rwxrwxr-x. Los directorios sí llevan x porque mkdir pide 777.', '', '', '', 'b: rw-r--r-- y db: rwxr-xr-x.', '', '', 'Solo el propietario: rw-------.'] },
 { k: 'q', type: 'mc', q: 'Con <code>umask 027</code>, ¿con qué permisos se crea un directorio con mkdir?', o: ['rwxr-x---', 'rw-r-----', 'rwxrwx---', 'r-x-w----'], a: 0, mono: true },
 { k: 'q', type: 'fill', q: '¿Qué umask harías para que tus ficheros de datos se creen con <code>rw-r-----</code>?', blanks: [{ l: 'umask', a: ['027', '0027', '137', '0137', '037', '0037'], s: '027 (también valen 037 o 137: el resultado sobre 666 es el mismo)' }], e: '<p>666 AND NOT 027 = 640 = rw-r-----.</p>' },
 { k: 'term', task: 'Configura la máscara para que los ficheros nuevos se creen <code>rw-r-----</code> y crea un fichero llamado <code>secreto</code>.', checks: [{ t: 'mode', p: 'secreto', v: '640', l: 'secreto tiene rw-r----- (640)' }, { t: 'cmd', re: '^umask \\d', l: 'Has cambiado la umask' }], hint: 'Quitar w al grupo y todo a otros.', sol: ['umask 027', 'touch secreto'] },
 { k: 'term', task: 'Pon la máscara a <code>000</code>, crea un fichero <code>f2</code> con una redirección y un directorio <code>d3</code>. Observa con <code>ls -l</code> por qué tienen permisos distintos.', checks: [{ t: 'mode', p: 'f2', v: '666', l: 'f2: rw-rw-rw- (el shell pide 666)' }, { t: 'mode', p: 'd3', v: '777', l: 'd3: rwxrwxrwx (mkdir pide 777)' }], sol: ['umask 000', 'echo basura > f2', 'mkdir d3', 'ls -l'] },
 { k: 'q', type: 'tf', q: 'Una umask puede añadir el permiso x a un fichero de datos.', a: false, e: '<p>Solo quita bits. Un fichero de datos parte de 666, sin x.</p>' },
 { k: 'recap', points: ['Ficheros piden 666, directorios y ejecutables 777.', 'Final = pedido AND NOT umask: quita, nunca añade, y no es una resta.', 'Ubuntu 0002 → 664/775; típica 022 → 644/755.', 'umask buscada = complemento a 7 (445 → 332); por requisitos: 0205.'], feyn: 'Explica por qué con umask 000 un fichero sale rw-rw-rw- y un directorio rwxrwxrwx.' }
]}
]});
