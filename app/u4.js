/* u4.js — Práctica 04: Gestión de ficheros */
(window.UNITS = window.UNITS || []).push({
id: 'u4', order: 4, n: 'P04', title: 'Gestión de ficheros', bossKey: '4',
desc: 'Sistemas de ficheros y montaje, nodos i, enlaces duros y simbólicos, y las órdenes ln, mv, cp, mkdir, rm, rmdir y find.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l4-1', title: 'Sistemas de ficheros y montaje', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Conectas un pendrive en Linux. ¿Cómo aparecen sus ficheros?', o: ['Colgando de un directorio del único árbol', 'Como una unidad nueva E:, igual que en Windows', 'En un árbol separado con su propia raíz /pendrive', 'No se ven hasta que reinicias el sistema'], a: 0, e: '<p>Unix tiene una sola raíz. Los demás dispositivos se «enganchan» en un directorio de ese árbol.</p>' },
 { k: 'learn', h: 'Un árbol, varios dispositivos', b: `
<p>Partes del árbol (subárboles llamados <b>sistemas de ficheros</b>) pueden estar en <b>otros discos o particiones</b>. Hay dos razones:</p>
<ol><li>Un solo disco puede no tener sitio para toda la jerarquía.</li><li>Hay dispositivos que no están conectados siempre (un pendrive tiene su propio sistema de ficheros).</li></ol>
<figure class="dia"><svg viewBox="0 0 520 170" role="img" aria-label="Un pendrive montado en /media/usb">
<rect class="bxa" x="40" y="10" width="50" height="28" rx="6"/><text x="65" y="29" text-anchor="middle">/</text>
<path class="ln" d="M65 38 L65 60"/><rect class="bx" x="25" y="60" width="80" height="26" rx="6"/><text x="65" y="78" text-anchor="middle">media</text>
<path class="ln" d="M65 86 L65 110"/><rect class="bxb" x="25" y="110" width="80" height="26" rx="6"/><text x="65" y="128" text-anchor="middle">usb</text>
<text x="65" y="158" text-anchor="middle" class="mut">punto de montaje</text>
<path class="lna" d="M110 123 L260 123"/><text x="185" y="113" text-anchor="middle" class="acc">mount</text>
<rect class="bxo" x="270" y="60" width="230" height="100" rx="10"/><text x="385" y="82" text-anchor="middle">sistema de ficheros del pendrive</text>
<text x="385" y="110" text-anchor="middle">raíz → fotos/  docs/</text><text x="385" y="138" text-anchor="middle" class="mut">se ve en /media/usb/fotos</text>
</svg><figcaption>La raíz del pendrive pasa a corresponderse con /media/usb.</figcaption></figure>
<ul><li><b>Punto de montaje</b>: directorio de un sistema de ficheros que se corresponde con la <b>raíz de otro</b>.</li>
<li>El sistema <b>primario</b> es el que surge de la raíz verdadera, <code>/</code>. Los <b>secundarios</b> se enlazan con él mediante <code>mount</code> (punto de montaje + ubicación del sistema). <code>umount</code> los desmonta e <b>invalida</b> las rutas que pasan por ese punto.</li>
<li>Conviene conocer los límites por dos motivos: <b>no se pueden crear enlaces duros</b> entre sistemas de ficheros, y al desmontar <b>pierdes el acceso</b> a sus ficheros.</li>
<li><code>mount</code> lista todos los montajes (también los virtuales); <code>df -h</code> lista discos y particiones montados con su espacio, en formato legible.</li></ul>` },
 { k: 'learn', h: 'Reales y virtuales', b: `
<div class="tbl"><table><tr><th>Reales (en disco, persistentes)</th><th>Virtuales (en memoria, desaparecen al apagar)</th></tr>
<tr><td><b>ext4</b>: el de Ubuntu por defecto, mejora de ext3</td><td><b>procfs</b> → <code>/proc</code>: procesos y kernel</td></tr>
<tr><td><b>XFS</b>: escalable, servidores con muchos datos</td><td><b>sysfs</b> → <code>/sys</code>: hardware y kernel</td></tr>
<tr><td><b>Btrfs</b>: instantáneas, sumas de verificación, compresión</td><td><b>tmpfs</b> → <code>/run</code>, <code>/dev/shm</code>: temporales en RAM</td></tr>
<tr><td><b>NTFS</b>: el de Windows</td><td><b>devtmpfs</b> → <code>/dev</code>: nodos de dispositivo</td></tr>
<tr><td><b>FAT32</b>: USB y SD, fichero máximo <b>4 GiB</b> (exFAT no tiene ese límite)</td><td><b>cgroup2</b> → <code>/sys/fs/cgroup</code>: control de recursos</td></tr></table></div>` },
 { k: 'q', type: 'mc', q: 'El sistema de ficheros <b>primario</b> es:', o: ['El que surge de la raíz verdadera, /', 'El del directorio base del usuario, /home/usuario', 'El que está en el disco más grande', 'El primero que se monta con mount'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja cada sistema de ficheros virtual con dónde se monta.', pairs: [['procfs', '/proc'], ['sysfs', '/sys'], ['tmpfs', '/run y /dev/shm'], ['devtmpfs', '/dev'], ['cgroup2', '/sys/fs/cgroup']] },
 { k: 'q', type: 'multi', q: '¿Por qué conviene saber dónde acaba cada sistema de ficheros?', o: ['No se pueden hacer enlaces duros de uno a otro', 'Al desmontarlo dejas de tener acceso a sus ficheros', 'cp no puede copiar ficheros entre sistemas de ficheros distintos', 'Los permisos rwx dejan de aplicarse en el sistema montado'], a: [0, 1] },
 { k: 'q', type: 'tf', q: 'En FAT32 se puede guardar un fichero de 8 GiB.', a: false, e: '<p>El máximo en FAT32 es 4 GiB por fichero. exFAT no tiene ese límite.</p>' },
 { k: 'recap', points: ['Una sola raíz /; otros dispositivos se enganchan en puntos de montaje.', 'mount monta (y lista), umount desmonta e invalida las rutas.', 'Primario = el de /. No hay enlaces duros entre sistemas.', 'Reales: ext4, XFS, Btrfs, NTFS, FAT32 (4 GiB). Virtuales: procfs, sysfs, tmpfs, devtmpfs, cgroup2.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l4-2', title: 'Nodos i y directorios', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Dónde se guarda el <b>nombre</b> de un fichero?', o: ['En la entrada del directorio que lo contiene', 'En su nodo i, junto al tamaño y los permisos', 'En el primero de sus bloques de datos', 'En /etc/passwd, junto al propietario'], a: 0, e: '<p>El nodo i guarda todo sobre el fichero <b>menos</b> su nombre.</p>' },
 { k: 'learn', h: 'El nodo i: la ficha del fichero', b: `
<p>Cada fichero tiene asociada en disco una pequeña estructura, el <b>nodo i</b> (inodo). Su número es <b>único dentro de un sistema de ficheros</b>.</p>
<figure class="dia"><svg viewBox="0 0 520 180" role="img" aria-label="Entradas de directorio que apuntan a un nodo i y este a los bloques de datos">
<rect class="bxb" x="10" y="20" width="150" height="110" rx="8"/><text x="85" y="40" text-anchor="middle">directorio</text>
<text x="25" y="68">informe → 33</text><text x="25" y="93">notas   → 47</text><text x="25" y="118">copia   → 33</text>
<rect class="bxa" x="210" y="20" width="160" height="140" rx="8"/><text x="290" y="40" text-anchor="middle">nodo i 33</text>
<text x="222" y="64" class="mut">uid, gid, permisos</text><text x="222" y="84" class="mut">tamaño</text><text x="222" y="104" class="mut">atime mtime ctime</text><text x="222" y="124" class="mut">enlaces duros: 2</text><text x="222" y="144" class="mut">punteros a bloques</text>
<path class="lna" d="M140 64 L210 64"/><path class="lna" d="M140 114 L210 80"/>
<rect class="bxo" x="420" y="60" width="90" height="60" rx="8"/><text x="465" y="95" text-anchor="middle">datos</text>
<path class="ln" d="M370 140 L420 100"/>
</svg><figcaption>Dos nombres (informe y copia) apuntan al mismo nodo i: son enlaces duros.</figcaption></figure>
<ul><li>Guarda: uid y gid, permisos, tamaño, fechas (<b>atime</b> acceso, <b>mtime</b> modificación del contenido, <b>ctime</b> cambio del propio nodo i; ext4 añade la de creación), punteros a los bloques de datos y el <b>número de enlaces duros</b>.</li>
<li><b>No guarda el nombre.</b></li>
<li><code>ls -i</code> muestra el número de nodo i; <code>ls -di</code> el del propio directorio; <code>df -i</code> cuántos hay usados y libres.</li>
<li>En ext2/3/4: el 0 no se usa, el 1 es para bloques defectuosos y el <b>2 es la raíz</b>.</li>
<li>El número de nodos i es <b>limitado</b> y no depende del espacio: puedes quedarte sin sitio porque se llena el disco <b>o</b> porque se acaban los nodos i.</li></ul>` },
 { k: 'learn', h: 'Directorios y apertura de un fichero', b: `
<ul><li>Un <b>directorio</b> es un fichero especial cuyas entradas son <b>enlaces</b>: pares <b>(nombre, número de nodo i)</b>.</li>
<li>Todo directorio tiene al menos <code>.</code> (él mismo) y <code>..</code> (su padre), creados automáticamente.</li>
<li>Por eso un directorio tiene <b>2 + nº de subdirectorios</b> enlaces duros: su nombre en el padre, su <code>.</code> y el <code>..</code> de cada hijo.</li></ul>
<p><b>Abrir un fichero</b>: el proceso pide una ruta con una llamada al sistema → el SO localiza el nodo i en disco y, si hay permisos, lo <b>carga en memoria</b> → las lecturas y escrituras usan esa copia en memoria (más rápida que el disco).</p>
<p>Para <code>/d2/f2</code>: nodo i de la raíz → leer <code>/</code> y buscar d2 → nodo i de d2 → leer d2 y buscar f2 → nodo i de f2 → comprobar permisos y cargarlo. Las rutas relativas empiezan en el nodo i del directorio de trabajo, guardado en el BCP.</p>` },
 { k: 'demo', h: 'Números de nodo i y enlaces de directorios', setup: { mk: [['d', 'd'], ['d/sub1', 'd'], ['d/sub2', 'd'], ['d/f', 'f', 0o664, 'hola\n']] }, cmds: ['ls -i', 'ls -di d', 'ls -ld d', 'mkdir d/sub3', 'ls -ld d'], notes: ['Cada nombre con su número de nodo i.', 'El nodo i del propio directorio d.', 'd tiene 4 enlaces: 2 + 2 subdirectorios (el fichero f no cuenta).', '', 'Un subdirectorio más: 5 enlaces.'] },
 { k: 'q', type: 'mc', q: 'El nodo i <b>no</b> contiene:', o: ['El nombre del fichero', 'Los permisos', 'El número de enlaces duros', 'Los punteros a los bloques'], a: 0 },
 { k: 'q', type: 'fill', q: 'Un directorio tiene dentro 4 subdirectorios y 10 ficheros. ¿Cuántos enlaces duros tiene?', blanks: [{ l: 'Enlaces', a: ['6', 'seis'], s: '6' }], e: '<p>2 + 4 subdirectorios. Los ficheros no suman.</p>' },
 { k: 'q', type: 'order', q: 'Ordena los pasos para abrir <code>/d2/f2</code>.', items: ['nodo i de la raíz', 'leer / y buscar d2', 'nodo i de d2 y leer su contenido', 'buscar f2 y obtener su nodo i', 'comprobar permisos y cargar el nodo i en memoria'] },
 { k: 'term', task: 'Muestra el número de nodo i del directorio <code>Documentos</code> (del directorio en sí, no de su contenido).', checks: [{ t: 'out', re: '^\\d+ Documentos$', l: 'Una línea con el número y el nombre Documentos' }], hint: 'Combina la opción del nodo i con la del directorio en sí.', sol: ['ls -di Documentos'] },
 { k: 'recap', points: ['Nodo i: todo menos el nombre; número único por sistema de ficheros; raíz = 2.', 'Directorio = lista de pares (nombre, nodo i); siempre con . y ..', 'Enlaces de un directorio = 2 + subdirectorios.', 'Abrir: se resuelve la ruta nodo a nodo y el nodo i se carga en memoria.', 'Puedes quedarte sin nodos i aunque quede espacio (df -i).'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l4-3', title: 'Enlaces duros y simbólicos', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'Haces <code>ln f ed</code> y después <code>rm f</code>. ¿Puedes seguir leyendo <code>ed</code>?', o: ['Sí, el fichero sigue existiendo mientras quede un enlace', 'No, ed era solo una copia de f que se borra con él', 'No, ed queda roto apuntando a un nombre que no existe', 'Solo si eres root o el propietario de f'], a: 0 },
 { k: 'learn', h: 'Enlace duro: otro nombre para el mismo nodo i', b: `
<ul><li>Un enlace duro es otra entrada de directorio que apunta al <b>mismo nodo i</b>. Abrir cualquiera de los dos nombres da el mismo fichero.</li>
<li>El nodo i guarda el <b>contador de enlaces duros</b>. Borrar un nombre baja el contador; el fichero solo desaparece cuando llega a <b>0</b>.</li>
<li>Entre enlaces duros no hay «original»: todos los nombres valen lo mismo.</li>
<li>Normalmente no se permiten a directorios, y nunca entre sistemas de ficheros distintos (cada uno numera sus nodos i).</li></ul>
<div class="analogy"><b>Piénsalo así</b>Un enlace duro es un segundo nombre en el buzón de la misma casa. Quitar un nombre no derriba la casa; solo cuando no queda ningún nombre se derriba.</div>` },
 { k: 'learn', h: 'Enlace simbólico: un fichero que contiene una ruta', b: `
<ul><li>Es un fichero pequeño, con <b>su propio nodo i</b>, cuyo contenido es una <b>ruta</b>. Un bit del nodo i indica que es simbólico; al abrirlo, el SO lee la ruta y la sigue.</li>
<li>Por eso es <b>más lento</b> (más accesos a disco), puede apuntar a <b>otro sistema de ficheros</b> o a una ruta que <b>no existe</b>, y se <b>rompe</b> si borras el destino.</li></ul>
<div class="tbl"><table><tr><th></th><th>Duro</th><th>Simbólico (<code>ln -s</code>)</th></tr>
<tr><td>Nodo i</td><td>el mismo</td><td>uno propio</td></tr>
<tr><td>Tamaño</td><td>el del fichero</td><td>bytes de la ruta (<code>/home/alumno/f</code> = 14)</td></tr>
<tr><td>Permisos</td><td>los mismos</td><td><code>lrwxrwxrwx</code>, que no se usan: mandan los del destino</td></tr>
<tr><td>Otro sistema de ficheros</td><td><b>no</b></td><td>sí, pasando por el punto de montaje</td></tr>
<tr><td>Ruta inexistente</td><td><b>no</b> (no hay nodo i al que apuntar)</td><td>sí</td></tr>
<tr><td>Si borras el original</td><td>sigue funcionando</td><td>queda <b>roto</b></td></tr>
<tr><td>Velocidad</td><td>directa</td><td>más lento</td></tr></table></div>` },
 { k: 'learn', h: 'La orden ln', b: `
<ul><li><code>ln [-s] destino enlace</code>: crea <code>enlace</code> apuntando a <code>destino</code>. Orden: primero lo que existe, después el nombre nuevo (como en cp).</li>
<li><code>ln [-s] destino1 destino2 … dir</code>: un enlace por fichero dentro de dir, con el mismo nombre.</li>
<li>Por defecto crea enlaces <b>duros</b> y <b>no</b> sustituye: si el nombre ya existe, da error («El archivo ya existe»).</li>
<li><code>-s</code> simbólico · <code>-f</code> borra el que exista · <code>-i</code> pregunta antes de sustituir.</li></ul>` },
 { k: 'demo', h: 'La secuencia de la práctica', cmds: ['echo abc > f', 'ln f ed', 'ln -s ~/f es', 'ls -li f ed es', 'rm f', 'cat ed', 'cat es', 'echo nuevo > f', 'cat es', 'ls -li f ed es'], notes: ['', 'Enlace duro.', 'Enlace simbólico (guarda la ruta /home/alumno/f).', 'f y ed: mismo nodo i y contador 2. es: otro nodo i, tamaño 14.', '', 'ed sigue funcionando.', 'es está roto: su ruta ya no existe.', 'Creas un fichero NUEVO con el mismo nombre.', 'es vuelve a funcionar: apunta al nuevo f.', 'ed conserva el contenido antiguo y su contador es 1; f tiene otro nodo i.'] },
 { k: 'q', type: 'mc', q: 'Tres nombres llevan al mismo fichero: <code>a</code> (nodo i 5), <code>b</code> (nodo i 5) y <code>c</code> (nodo i 9). Entonces:', o: ['a y b son enlaces duros; c es simbólico', 'Los tres son enlaces duros al mismo fichero', 'a y b son simbólicos; c es un enlace duro', 'No se puede saber sin ver el contenido'], a: 0 },
 { k: 'q', type: 'tf', q: 'Se puede crear un enlace duro a una ruta que no existe.', a: false, e: '<p>Un enlace duro es (nombre, nº de nodo i). Si no hay fichero, no hay nodo i que poner.</p>' },
 { k: 'term', task: 'Crea un enlace <b>duro</b> llamado <code>copia_dura</code> y uno <b>simbólico</b> llamado <code>atajo</code>, los dos hacia <code>informe.txt</code>.', setup: { mk: [['informe.txt', 'f', 0o664, 'datos importantes\n']] }, checks: [{ t: 'samei', a: 'copia_dura', b: 'informe.txt', l: 'copia_dura comparte nodo i con informe.txt' }, { t: 'link', p: 'atajo', l: 'atajo es un enlace simbólico' }, { t: 'data', p: 'atajo', re: 'importantes', l: 'atajo lleva al contenido de informe.txt' }], hint: 'ln destino nombre; con -s para el simbólico.', sol: ['ln informe.txt copia_dura', 'ln -s informe.txt atajo'] },
 { k: 'term', task: 'El enlace simbólico <code>viejo</code> está roto porque apunta a <code>datos.txt</code>, que no existe. Arréglalo <b>sin tocar el enlace</b>.', setup: { mk: [['viejo', 'l', 'datos.txt']] }, checks: [{ t: 'link', p: 'viejo', to: 'datos.txt', l: 'viejo sigue siendo el mismo enlace a datos.txt' }, { t: 'data', p: 'viejo', re: '', l: 'Abrir viejo ya funciona' }], hint: 'Un simbólico solo guarda una ruta: haz que esa ruta exista.', sol: ['echo hola > datos.txt', 'cat viejo'] },
 { k: 'q', type: 'multi', q: '¿Qué es cierto de los enlaces simbólicos?', o: ['Tienen su propio nodo i', 'Su tamaño es el número de bytes de la ruta', 'Pueden apuntar a otro sistema de ficheros', 'Son más rápidos que los duros', 'Aumentan el contador de enlaces del destino'], a: [0, 1, 2] },
 { k: 'recap', points: ['Duro: mismo nodo i, contador +1; el fichero vive mientras quede un nombre.', 'Simbólico: nodo i propio con una ruta; más lento; se rompe; vale entre sistemas y hacia rutas inexistentes.', 'ln destino enlace; -s simbólico, -f sustituye, -i pregunta; por defecto duro y sin sustituir.', 'lrwxrwxrwx no se usa: mandan los permisos del destino.'], feyn: 'Explica qué pasa con un enlace duro y con uno simbólico cuando borras el fichero original.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l4-4', title: 'mv y cp', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'Mueves con <code>mv</code> un árbol de 10 GB a otro directorio <b>del mismo disco</b>. ¿Cuánto tarda?', o: ['Casi nada: solo cambia enlaces, no mueve datos', 'Lo mismo que copiar 10 GB, porque mueve los datos', 'El doble que copiar: copia y después borra', 'No se puede: mv no mueve directorios enteros'], a: 0 },
 { k: 'learn', h: 'mv: mover y renombrar', b: `
<ul><li><b>Mismo sistema de ficheros</b>: mv solo <b>cambia enlaces</b> (crea la entrada nueva y borra la vieja). No toca los datos.</li>
<li><b>Distinto sistema</b>: copia los datos, crea los enlaces en el destino y borra los originales.</li>
<li>Conserva permisos y fechas (y el propietario, si quien ejecuta tiene privilegios).</li>
<li><code>mv f1 f2</code> renombra; si f2 existía, se destruye ese <b>enlace</b>. <code>mv f… dir</code> mueve conservando los nombres.</li>
<li>El resultado <b>depende de si el destino es un directorio</b>: con <code>mv a b</code>, si b es directorio a queda dentro (b/a); si b es un fichero, a pasa a llamarse b.</li>
<li><code>-i</code> pregunta siempre · <code>-f</code> nunca · <code>-n</code> no sobrescribe. Por defecto pregunta al sustituir un fichero sin permiso de escritura.</li></ul>
<div class="trap"><b>Trampa</b><code>mv</code> es la orden que renombra o mueve. <code>rename</code> (no se ve en prácticas) cambia una cadena en los nombres de varios ficheros. Si un enunciado cruza las descripciones, todas son falsas.</div>` },
 { k: 'learn', h: 'cp: copiar de verdad', b: `
<ul><li>A diferencia de ln y mv, cp <b>copia los datos</b>: el destino nuevo tiene <b>otro nodo i</b> y es independiente.</li>
<li><code>cp fich_origen fich_destino</code> o <code>cp origenes… directorio</code>. El <b>último argumento</b> es siempre el destino.</li>
<li>Destino que <b>no existe</b>: se crea con los permisos del origen reducidos por la umask y con propietario = quien copia.</li>
<li>Destino que <b>existe</b>: se sobrescribe su contenido y conserva <b>su</b> nodo i, propietario y permisos. Si no tiene w, cp da «Permiso denegado» (salvo <code>-f</code>, que lo borra y crea uno nuevo).</li></ul>
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-i</code></td><td>pregunta antes de sobrescribir</td></tr><tr><td><code>-n</code></td><td>no sobrescribe (forma recomendada: <code>--update=none</code>)</td></tr>
<tr><td><code>-b</code></td><td>sobrescribe dejando copia de seguridad acabada en <code>~</code></td></tr><tr><td><code>-u</code></td><td>solo si el origen es más reciente o el destino no existe</td></tr>
<tr><td><code>-r</code> / <code>-R</code></td><td>recursivo, para directorios (System V solo copiaba sin recursión)</td></tr><tr><td><code>-p</code></td><td>conserva modo y fechas; el <b>propietario solo si copia root</b></td></tr></table></div>
<ul><li><code>cp -r dir destino</code>: si destino <b>existe</b> → queda <code>destino/dir</code>; si <b>no existe</b> → destino pasa a ser la copia de dir.</li>
<li>Solo el contenido: <code>cp -r dir/. destino</code>.</li></ul>` },
 { k: 'demo', h: 'cp y mv en acción', setup: { mk: [['origen', 'd'], ['origen/a', 'f', 0o664, 'A\n'], ['origen/b', 'f', 0o664, 'B\n']] }, cmds: ['cp origen/a copia_a', 'ls -li origen/a copia_a', 'cp -r origen destino', 'ls destino', 'cp -r origen destino', 'ls destino', 'mkdir solo', 'cp -r origen/. solo', 'ls solo', 'mv copia_a renombrado', 'ls'], notes: ['', 'Nodos i distintos: son ficheros independientes.', 'destino no existía: se crea como copia de origen.', '', 'Ahora destino ya existe: origen se copia DENTRO.', 'Aparece destino/origen.', '', 'Con /. se copia solo el contenido.', '', 'Renombrar es mover.', ''] },
 { k: 'q', type: 'match', q: 'Empareja cada opción de cp con su efecto.', pairs: [['<code>-i</code>', 'pregunta antes de sobrescribir'], ['<code>-n</code>', 'no sobrescribe'], ['<code>-b</code>', 'copia de seguridad acabada en ~'], ['<code>-u</code>', 'solo si el origen es más nuevo'], ['<code>-p</code>', 'conserva modo y fechas']] },
 { k: 'term', task: 'Estás en <code>d3</code>. Con rutas relativas: copia todo lo que hay en d3 (incluida la carpeta <code>sub</code>) dentro de <code>d</code>, y después renombra <code>d</code> a <code>d1</code>.', setup: { mk: [['d', 'd'], ['d3', 'd'], ['d3/f3', 'f', 0o664, 'f3\n'], ['d3/sub', 'd'], ['d3/sub/f5', 'f', 0o664, 'f5\n']], cwd: '~/d3' }, checks: [{ t: 'exists', p: '~/d1/f3', k: 'f', l: 'd1/f3 existe' }, { t: 'exists', p: '~/d1/sub/f5', k: 'f', l: 'd1/sub/f5 existe' }, { t: 'missing', p: '~/d', l: 'd ya no existe (renombrado)' }], hint: 'cp necesita -r por la carpeta sub. Renombrar es mv.', sol: ['cp -r * ../d', 'mv ../d ../d1'] },
 { k: 'term', task: 'Copia <code>/etc/passwd</code> a tu directorio base <b>conservando</b> su fecha y sus permisos.', checks: [{ t: 'exists', p: '~/passwd', k: 'f', l: 'Existe ~/passwd' }, { t: 'mode', p: '~/passwd', v: '644', l: 'Conserva rw-r--r--' }, { t: 'cmd', re: '^cp .*-\\w*[pa]', l: 'Has usado la opción que conserva atributos' }], sol: ['cp -p /etc/passwd ~'] },
 { k: 'q', type: 'tf', q: 'Después de <code>cp a1 a2</code>, a1 y a2 son el mismo fichero (mismo nodo i).', a: false, e: '<p>cp crea un fichero nuevo con su propio nodo i. Lo de compartir nodo i es un enlace duro (ln).</p>' },
 { k: 'q', type: 'mc', q: 'Hay que pasar un árbol grande a <b>otro disco</b>. ¿Qué da por buena el simulacro?', o: ['Copiar primero con cp y luego borrar el árbol original', 'Usar rename, que lo mueve entre discos sin copiar', 'Da igual, mv nunca tiene ningún riesgo', 'Usar ln para enlazarlo desde el otro disco'], a: 0, e: '<p>Entre discos hay que copiar los datos sí o sí; copiando primero puedes comprobar la copia antes de borrar. En el mismo disco, en cambio, mv es lo eficiente.</p>' },
 { k: 'recap', points: ['mv en el mismo sistema solo cambia enlaces; entre sistemas, copia y borra.', 'mv a b depende de si b es directorio.', 'cp copia datos (nodo i nuevo); el último argumento es el destino.', 'cp -r dir dest: dest/dir si dest existe; dir/. copia solo el contenido.', '-p conserva modo y fechas (propietario solo si eres root).'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l4-5', title: 'mkdir, rm y rmdir', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Haces <code>rmdir fotos</code> y fotos tiene ficheros dentro. ¿Qué pasa?', o: ['Da error: rmdir solo borra directorios vacíos', 'Borra fotos y todo su contenido sin preguntar', 'Borra solo el contenido y deja fotos vacío', 'Pregunta si quieres continuar con cada fichero'], a: 0 },
 { k: 'learn', h: 'mkdir', b: `
<ul><li>Crea directorios con sus entradas <code>.</code> y <code>..</code>. Permisos: <b>777 reducidos por la umask</b>. Dueño y grupo: los del proceso. Hace falta <b>w en el directorio padre</b>.</li>
<li><code>-m modo</code> fija los permisos al crear: <code>mkdir -m 700 privado</code>.</li>
<li><code>-p</code> crea los directorios intermedios que falten: <code>mkdir -p proyecto/documentos/informes</code>.</li>
<li>Con llaves se crea un árbol entero en una orden (la expansión de llaves no es una expresión regular):</li></ul>
<pre class="code">mkdir -p Musica/{Pop,Metal/Heavy,BSO,Rock/{Gotico,Progresivo},Clasica/Barroca}</pre>
<p>Crea 10 directorios. <code>tree</code> los dibuja (se instala con <code>sudo apt install tree</code>) y <code>tree -d</code> muestra solo directorios.</p>` },
 { k: 'learn', h: 'rm y rmdir', b: `
<ul><li>«Eliminar» es <b>quitar un enlace</b> de un directorio. El fichero solo desaparece al quitar el <b>último enlace duro</b>.</li>
<li><code>rm</code> borra ficheros; con <code>-r</code>, directorios con todo su contenido. Pide confirmación si el fichero no tiene permiso de escritura.</li>
<li><code>-i</code> pregunta en cada uno · <code>-r</code> recursivo · <code>-f</code> no pregunta nunca; si van juntos, <b>-f gana a -i</b>.</li>
<li>Sin w en el directorio <b>no se puede borrar</b>, con ninguna opción. rm devuelve 0 si todo fue bien.</li>
<li><code>rmdir</code> solo borra directorios <b>vacíos</b>. <code>-p</code> borra también los padres que queden vacíos; <code>-v</code> va diciendo lo que borra; <code>--ignore-fail-on-non-empty</code> no da error si alguno no está vacío.</li></ul>` },
 { k: 'demo', h: 'Crear un árbol y deshacerlo', cmds: ['mkdir -p Musica/{Pop,Metal/Heavy,Rock/{Gotico,Progresivo}}', 'ls -R Musica', 'ls -ld Musica Musica/Rock', 'rmdir Musica', 'rm -r Musica/Metal', 'rmdir -v Musica/Pop', 'ls Musica'], notes: ['Una sola orden.', '', 'Musica: 2 + 3 subdirectorios = 5. Rock: 2 + 2 = 4.', 'No está vacío: error.', 'rm -r borra la rama entera.', 'Pop está vacío: rmdir sí puede.', 'Solo queda Rock.'] },
 { k: 'q', type: 'fill', q: 'Escribe la orden que crea el directorio <code>privado</code> con permisos <code>rwx------</code> en el mismo momento de crearlo.', blanks: [{ l: 'Orden', a: ['mkdir -m 700 privado', 'mkdir -m700 privado', 'mkdir --mode=700 privado', 'mkdir -m 0700 privado'], s: 'mkdir -m 700 privado' }] },
 { k: 'term', task: 'Crea con <b>una sola orden</b> esta estructura: <code>Contactos</code> con <code>Clientes</code> y <code>Proveedores</code>, y dentro de cada uno <code>Pedidos</code> y <code>Facturas</code>.', checks: [{ t: 'exists', p: 'Contactos/Clientes/Pedidos', k: 'd', l: 'Contactos/Clientes/Pedidos' }, { t: 'exists', p: 'Contactos/Clientes/Facturas', k: 'd', l: 'Contactos/Clientes/Facturas' }, { t: 'exists', p: 'Contactos/Proveedores/Pedidos', k: 'd', l: 'Contactos/Proveedores/Pedidos' }, { t: 'exists', p: 'Contactos/Proveedores/Facturas', k: 'd', l: 'Contactos/Proveedores/Facturas' }], hint: 'mkdir -p con dos grupos de llaves seguidos.', sol: ['mkdir -p Contactos/{Clientes,Proveedores}/{Pedidos,Facturas}'] },
 { k: 'term', task: 'Borra el directorio <code>basura</code> con todo lo que tiene dentro.', setup: { mk: [['basura', 'd'], ['basura/a', 'f'], ['basura/sub', 'd'], ['basura/sub/b', 'f']] }, checks: [{ t: 'missing', p: 'basura', l: 'basura ya no existe' }], hint: 'rmdir no sirve: no está vacío.', sol: ['rm -r basura'] },
 { k: 'q', type: 'mc', q: 'Ejecutas <code>rm -i -f fichero</code>. ¿Qué opción manda?', o: ['-f: no pregunta', '-i: pregunta', 'Da error por incompatibles', 'Pregunta dos veces'], a: 0 },
 { k: 'q', type: 'tf', q: '<code>rm f</code> borra los datos de f aunque exista otro enlace duro al mismo fichero.', a: false, e: '<p>rm quita un enlace. Los datos siguen mientras quede otro.</p>' },
 { k: 'recap', points: ['mkdir: 777 & ~umask, w en el padre, -m modo, -p padres, llaves para árboles.', 'rm quita enlaces; -r recursivo, -i pregunta, -f no pregunta y gana a -i.', 'Sin w en el directorio no se borra nada.', 'rmdir solo vacíos; -p también los padres vacíos.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l4-6', title: 'find: buscar ficheros', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Por qué se escribe <code>find /usr -name "v*.h"</code> con comillas?', o: ['Para que el shell no expanda el asterisco y lo interprete find', 'Porque find solo acepta los patrones escritos entre comillas', 'Por si el nombre del fichero contiene espacios', 'Para buscar ficheros con un asterisco literal en el nombre'], a: 0 },
 { k: 'learn', h: 'Cómo se usa find', b: `
<pre class="code">find rutas criterios</pre>
<ul><li>Busca <b>recursivamente</b> en las rutas indicadas. Escribe rutas absolutas si la de partida lo es, y relativas si no.</li>
<li><b>Entrecomilla los patrones</b>: si no, el shell expandiría el comodín con los ficheros del directorio actual antes de llamar a find.</li></ul>
<div class="tbl"><table><tr><th>Criterio</th><th>Busca</th></tr>
<tr><td><code>-name "patrón"</code> · <code>-iname</code></td><td>por nombre (con comodines) · sin distinguir mayúsculas</td></tr>
<tr><td><code>-type f</code> · <code>-type d</code></td><td>ficheros ordinarios · directorios</td></tr>
<tr><td><code>-atime 7</code> · <code>-atime -2</code> · <code>-atime +5</code></td><td>accedidos hace 7 días · hace menos de 2 · hace más de 5</td></tr>
<tr><td><code>-mtime -1</code></td><td>modificados en el último día</td></tr>
<tr><td><code>-size 10</code> · <code>-size +10M</code></td><td>tamaño en <b>bloques de 512 bytes</b> · más de 10 MB</td></tr>
<tr><td><code>-user alumno</code></td><td>del usuario alumno</td></tr>
<tr><td><code>-perm -4000</code> · <code>-perm /g+w,o+w</code></td><td>con setuid · con escritura para grupo u otros</td></tr>
<tr><td><code>-o</code></td><td>O lógico entre criterios</td></tr></table></div>
<p><code>-print</code> muestra las rutas (es lo que hace por defecto). Con <code>2&gt;/dev/null</code> descartas los «Permiso denegado».</p>` },
 { k: 'demo', h: 'Buscando en un proyecto', setup: { mk: [['proyecto', 'd'], ['proyecto/main.c', 'f'], ['proyecto/util.h', 'f'], ['proyecto/lib', 'd'], ['proyecto/lib/lista.c', 'f'], ['proyecto/lib/lista.h', 'f'], ['proyecto/README', 'f']] }, cmds: ['find proyecto', 'find proyecto -name "*.c"', 'find proyecto -type d', 'find proyecto -name "*.h" -o -name "*.c"', 'find / -name "pass*"'], notes: ['Sin criterios: todo, recursivamente.', 'Solo los .c, en cualquier nivel.', 'Solo directorios.', 'Uno u otro.', 'Desde la raíz: rutas absolutas. Los errores de permisos irían por stderr.'] },
 { k: 'q', type: 'match', q: 'Empareja cada criterio de find con su significado.', pairs: [['<code>-type f</code>', 'ficheros ordinarios'], ['<code>-atime -2</code>', 'accedidos hace menos de 2 días'], ['<code>-atime +5</code>', 'accedidos hace más de 5 días'], ['<code>-size 10</code>', '10 bloques de 512 bytes'], ['<code>-iname</code>', 'nombre sin distinguir mayúsculas']] },
 { k: 'term', task: 'Muestra las rutas de <b>todos</b> los ficheros cuyo nombre empieza por <code>f</code>, en todo el árbol de tu directorio base.', setup: { mk: [['f1', 'f'], ['docs', 'd'], ['docs/f2', 'f'], ['docs/g', 'f'], ['x', 'd'], ['x/y', 'd'], ['x/y/fz', 'f']] }, checks: [{ t: 'out', re: '(?=[\\s\\S]*f1)(?=[\\s\\S]*docs/f2)(?=[\\s\\S]*x/y/fz)', l: 'Aparecen f1, docs/f2 y x/y/fz' }], hint: 'find, tu directorio base y -name con el patrón entre comillas.', sol: ['find ~ -name "f*"'] },
 { k: 'term', task: 'Muestra <b>cuántos</b> ficheros <code>.txt</code> hay en todo el árbol de tu directorio base.', setup: { mk: [['a.txt', 'f'], ['b', 'd'], ['b/c.txt', 'f'], ['b/d.md', 'f'], ['e', 'd'], ['e/f', 'd'], ['e/f/g.txt', 'f']] }, checks: [{ t: 'out', re: '^3$', l: 'La salida es 3' }], hint: 'find para listarlos y una tubería a wc -l para contarlos.', sol: ['find . -name "*.txt" | wc -l'] },
 { k: 'q', type: 'mc', q: '<code>find -size 10</code> busca ficheros de 10…', o: ['bloques de 512 bytes', 'kilobytes', 'bloques de 1024 bytes', 'bytes'], a: 0, e: '<p>El total de ls usa bloques de 1024; find -size, de 512. Es otra trampa clásica.</p>' },
 { k: 'recap', points: ['find rutas criterios: recursivo.', 'Patrones entre comillas para que no los expanda el shell.', '-name/-iname, -type f/d, -atime ±N, -mtime, -size (bloques de 512), -user, -perm, -o.', 'Contar resultados: find … | wc -l.'] }
]}
]});
