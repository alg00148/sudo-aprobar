/* u6.js — Práctica 06: Administración Linux. Gestionando usuarios */
(window.UNITS = window.UNITS || []).push({
id: 'u6', order: 6, n: 'P06', title: 'Gestionando usuarios',
desc: 'Cuentas y grupos, UID y GID, /etc/passwd, /etc/shadow y /etc/group, crear, modificar y eliminar cuentas, contraseñas y caducidad con chage, su frente a sudo, y gestión de grupos.',
practiceDesc: 'Todos los formatos sobre cuentas, grupos, /etc/passwd y /etc/shadow, useradd, usermod, chage, su y sudo.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l6-1', title: 'Cuentas de usuario y root', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Linux es multiusuario. ¿Cómo distingue internamente a dos usuarios?', o: ['Por un número, el UID', 'Por su nombre de usuario', 'Por su contraseña', 'Por su directorio personal'], a: 0 },
 { k: 'learn', h: 'Dos perfiles de usuario', b: `
<p>En todo sistema Unix hay dos tipos de usuario:</p>
<ul><li>El <b>administrador</b>, <code>root</code>, que controla el funcionamiento completo del sistema.</li>
<li>Los <b>usuarios finales</b>.</li></ul>
<div class="analogy"><b>Piénsalo así</b>root es la llave maestra del edificio: abre todo, pero si la pierdes o te equivocas con ella, el daño es para todos. Se usa solo cuando hace falta y se vuelve enseguida a tu llave normal.</div>
<p>Los cambios de root pueden comprometer la seguridad de todo el sistema. Por eso se usa <b>solo cuando es estrictamente necesario</b> y, al terminar, se vuelve a trabajar con el usuario normal.</p>
<p>Administrar usuarios es crear y configurar <b>cuentas de usuario</b> y <b>grupos</b>.</p>` },
 { k: 'learn', h: 'Qué es una cuenta', b: `
<p>Una <b>cuenta de usuario</b> es el conjunto de estructuras de datos y procedimientos con toda la información necesaria para distinguir a dos usuarios dentro del sistema. Es una <b>identidad</b> creada para una persona.</p>
<p>También hay cuentas para <b>entidades de la máquina</b>: cuentas de servicio que ejecutan programas, cuentas del sistema para ficheros y procesos del sistema, y las cuentas de administrador y raíz.</p>
<p>Cada usuario tiene un <b>nombre de usuario</b> único, el que usa para entrar. Es simbólico, para el administrador; internamente el usuario es un número: su <b>UID</b> (User IDentifier).</p>
<p>Los usuarios se guardan en <code>/etc/passwd</code> y, en casi todos los Linux actuales, sus contraseñas en <code>/etc/shadow</code>.</p>
<div class="key"><b>Ubuntu 26.04</b>Usa <code>sudo-rs</code> en vez de sudo (pide la contraseña con «[sudo: authenticate] Contraseña:» y muestra un asterisco por carácter), no trae <code>newgrp</code> (paquete util-linux-extra) y su adduser admite mayúsculas. Los ejemplos de la práctica son de Ubuntu 24.04, la versión del aula.</div>` },
 { k: 'learn', h: 'Nombres de usuario', b: `
<div class="tbl"><table><tr><th>Regla o consejo</th><th>Detalle</th></tr>
<tr><td>Caracteres</td><td>letras (a-z), números (0-9), guion bajo (_) y punto (.). El <b>espacio no se admite</b>.</td></tr>
<tr><td>Empezar por letra</td><td>Conviene. <code>adduser</code> lo exige y rechaza <code>45u</code>; <code>useradd</code> lo acepta.</td></tr>
<tr><td>Longitud</td><td>Hasta <b>32</b> caracteres. Se recomendaban 8 como máximo porque algunas utilidades truncan los nombres largos (hoy casi imposible de cumplir).</td></tr>
<tr><td>Mayúsculas</td><td>Linux las distingue: <code>juan</code> y <code>Juan</code> son usuarios distintos. Se recomienda usar solo minúsculas; en Ubuntu 24.04 <code>adduser</code> rechaza las mayúsculas.</td></tr></table></div>
<p>Nombres típicos: <code>alumno</code>, <code>alumno2</code>, <code>mlopez</code>, <code>m_lopez</code>, <code>m.lopez</code>. Seguir un sistema (iniciales + apellido) ayuda a localizar la cuenta de una persona.</p>` },
 { k: 'demo', h: '¿Quién soy?', cmds: ['whoami', 'id', 'sudo whoami', 'cat /etc/shadow'], notes: ['Tu nombre de usuario.', 'Internamente eres el UID 1000, con grupo primario 1000 y varios grupos secundarios.', 'Con sudo, la orden se ejecuta como root.', 'Las contraseñas cifradas no las puede leer un usuario normal.'] },
 { k: 'q', type: 'multi', q: '¿Qué nombres de usuario cumplen las recomendaciones de la práctica?', o: ['m.lopez', 'm_lopez', 'alumno2', 'Juan Lopez', '45u', 'MLopez'], a: [0, 1, 2], e: '<p>El espacio no se admite, conviene empezar por letra y se recomiendan solo minúsculas.</p>' },
 { k: 'q', type: 'tf', q: 'Para Linux, <code>juan</code> y <code>Juan</code> son el mismo usuario.', a: false, e: '<p>Linux distingue mayúsculas de minúsculas: son dos usuarios distintos.</p>' },
 { k: 'q', type: 'mc', q: '¿Cuántos caracteres puede tener como máximo un nombre de usuario?', o: ['32', '8', '16', '255'], a: 0, e: '<p>32 es el máximo; 8 era la recomendación clásica porque algunas utilidades truncaban.</p>' },
 { k: 'trap', b: '«<code>useradd</code> rechaza 45u» es falso: lo acepta. El que lo rechaza es <code>adduser</code>, que también rechaza mayúsculas en Ubuntu 24.04.' },
 { k: 'recap', points: ['Dos perfiles: root (administrador) y usuarios finales; root solo cuando haga falta.', 'Cuenta = identidad con toda la información para distinguir usuarios; también hay cuentas de servicio y de sistema.', 'Internamente cada usuario es un número: el UID.', 'Nombres: letras, números, _ y .; sin espacios; hasta 32; distingue mayúsculas; mejor minúsculas.', 'adduser exige empezar por letra (rechaza 45u); useradd lo acepta.'], feyn: 'Explica por qué no conviene trabajar siempre como root y qué diferencia hay entre el nombre de usuario y el UID.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-2', title: 'Grupos: primario y secundarios', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Creas un fichero nuevo. ¿A qué grupo pertenece?', o: ['A tu grupo primario', 'A todos tus grupos', 'Al grupo root', 'A ninguno hasta que uses chgrp'], a: 0 },
 { k: 'learn', h: 'Para qué sirven los grupos', b: `
<p>Los grupos son un medio para <b>organizar</b> a los usuarios. <b>Un grupo NO es una cuenta</b>: es una forma de agrupar cuentas.</p>
<ul><li>Su finalidad principal es la <b>seguridad</b>: cada fichero está asociado a un grupo y se pueden dar permisos al grupo, que tendrán todos sus miembros.</li>
<li>Linux da acceso al hardware a través de ficheros, así que con los permisos de grupo se controla también quién usa el hardware.</li>
<li>Un grupo puede tener a todos los usuarios, a ninguno o a cualquier número intermedio.</li>
<li>La pertenencia se guarda en <code>/etc/group</code>. Un usuario puede pertenecer (y de hecho pertenece) a varios grupos.</li>
<li>Ejemplos: un grupo por clase, por proyecto o por departamento. Un estudiante en varias clases pertenece a varios grupos.</li></ul>` },
 { k: 'learn', h: 'Primario y secundarios', b: `
<p>Cada usuario tiene un <b>grupo por defecto o primario</b>. Al entrar en el sistema se le asocia, y todo fichero que cree o programa que ejecute queda asociado a ese grupo.</p>
<p>Puede pertenecer además a otros grupos (<b>secundarios</b>): si un fichero es de otro grupo al que pertenece y tiene permisos para el grupo, puede acceder a él.</p>
<div class="key"><b>Imprescindible</b>Un usuario debe pertenecer <b>al menos a un grupo, su grupo primario</b>. Si no pertenece a ninguno, <b>no puede hacer login</b>.</div>
<p>En Ubuntu, el grupo primario se llama por defecto <b>igual que el usuario</b> (<code>alumno</code> → grupo <code>alumno</code>).</p>` },
 { k: 'learn', h: 'newgrp: cambiar de grupo primario un rato', b: `
<p>Para crear ficheros con <b>otro grupo</b> de los tuyos, eliges ese grupo con <code>newgrp</code>. Abre un <b>intérprete nuevo</b>: desde ese momento lo que crees será de ese grupo hasta que salgas con <code>exit</code>.</p>
<pre class="code">alumno@so-lab01:~$ newgrp adm
alumno@so-lab01:~$ touch fichero_adm
alumno@so-lab01:~$ ls -l fichero_adm
-rw-rw-r-- 1 alumno adm 0 oct 3 10:12 fichero_adm
alumno@so-lab01:~$ exit</pre>
<p>Si pides con newgrp un grupo al que <b>no perteneces</b>, te pedirá la <b>contraseña del grupo</b>.</p>` },
 { k: 'demo', h: 'newgrp en vivo', cmds: ['id', 'touch normal', 'newgrp adm', 'touch fichero_adm', 'ls -l normal fichero_adm', 'exit', 'groups'], notes: ['Primario: alumno (1000). Secundarios: adm, cdrom, sudo, dip, plugdev, users.', 'Este fichero será del grupo alumno.', 'Nuevo intérprete con adm como grupo efectivo.', '', 'Mira la cuarta columna: alumno frente a adm.', 'Vuelves al intérprete anterior.', 'groups sin argumentos: tus grupos.'] },
 { k: 'q', type: 'tf', q: 'Un grupo es un tipo especial de cuenta con la que se puede iniciar sesión.', a: false, e: '<p>Los grupos NO son cuentas: organizan conjuntos de cuentas.</p>' },
 { k: 'q', type: 'mc', q: '¿Qué le pasa a un usuario que no pertenece a ningún grupo?', o: ['No puede hacer login', 'Entra como invitado', 'Se le asigna el grupo root', 'Nada, el grupo es opcional'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['Grupo primario', 'el que reciben los ficheros que creas'], ['Grupo secundario', 'otro grupo al que también perteneces'], ['newgrp grupo', 'abre un intérprete con otro grupo efectivo'], ['/etc/group', 'lista de grupos y sus miembros']] },
 { k: 'term', task: 'Crea un fichero llamado <code>informe</code> cuyo grupo sea <code>adm</code> <b>sin usar chgrp</b>, y vuelve después a tu intérprete normal.', setup: {}, checks: [{ t: 'fgroup', p: 'informe', g: 'adm', l: '<code>informe</code> pertenece al grupo adm' }, { t: 'cmd', re: '^exit$', l: 'Has salido del intérprete de newgrp' }], hint: 'newgrp abre un intérprete con otro grupo; exit lo cierra.', sol: ['newgrp adm', 'touch informe', 'exit'] },
 { k: 'trap', b: 'newgrp <b>no cambia</b> el grupo de los ficheros que ya existen: solo afecta a lo que crees mientras dure ese intérprete.' },
 { k: 'recap', points: ['Los grupos organizan cuentas; no son cuentas. Sirven para dar permisos a varios usuarios.', 'Pertenencia en /etc/group; un usuario puede estar en varios grupos.', 'Grupo primario: el que reciben los ficheros que creas. En Ubuntu se llama como el usuario.', 'Sin ningún grupo no se puede hacer login.', 'newgrp g: intérprete nuevo con g como grupo; exit vuelve. Si no eres miembro, pide la contraseña del grupo.'], feyn: 'Explica con un ejemplo de proyecto por qué los grupos permiten que varios usuarios trabajen sobre los mismos ficheros sin que el resto pueda acceder.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-3', title: 'UID y GID', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué UID tiene siempre root?', o: ['0', '1', '1000', '65534'], a: 0 },
 { k: 'learn', h: 'Nombres para ti, números para Linux', b: `
<p>Internamente Linux identifica usuarios y grupos con números: <b>UID</b> (user ID) y <b>GID</b> (group ID). Cuando usas un nombre, el sistema busca en <code>/etc/passwd</code> y <code>/etc/group</code> su número y trabaja con él.</p>
<div class="tbl"><table><tr><th>Rango</th><th>Uso</th></tr>
<tr><td><b>0</b></td><td><b>root</b> (usuario y grupo)</td></tr>
<tr><td>0–99</td><td>reservados para el sistema</td></tr>
<tr><td>100–999</td><td>en Ubuntu, cuentas de sistema que crean los paquetes o <code>useradd -r</code></td></tr>
<tr><td><b>1000</b> en adelante</td><td>usuarios normales. El primero recibe <b>1000</b> en Ubuntu (500 en otras distribuciones)</td></tr></table></div>
<p>Los IDs de sistema no están estandarizados: el UID 2 es <code>daemon</code> en Red Hat y SUSE, pero <code>bin</code> en Debian y Ubuntu (daemon tiene el 1). Por eso es mejor usar <b>nombres</b>, que sí son iguales en todas las distribuciones.</p>
<p><b>Usuarios especiales</b>: bin, daemon, adm, lp, sync, shutdown, mail, operator, www-data (servidor web), proxy, messagebus… Tienen parte de los privilegios de root, <b>no tienen contraseña</b> y no sirven para iniciar sesión: cuentas <i>nologin</i>. Se crean al instalar Linux o la aplicación.</p>` },
 { k: 'learn', h: '/etc/login.defs y cómo se asignan', b: `
<p>Los límites están en <code>/etc/login.defs</code>: <code>UID_MIN</code>, <code>UID_MAX</code>, <code>GID_MIN</code> y <code>GID_MAX</code>.</p>
<pre class="code">$ grep -E '^(UID|GID)_(MIN|MAX)' /etc/login.defs | grep -v '#'
UID_MIN    1000
UID_MAX   60000
GID_MIN    1000
GID_MAX   60000</pre>
<ul><li>Al crear un usuario se usa el <b>siguiente ID más alto no utilizado</b>: 1001, 1002…</li>
<li>Si borras una cuenta, su ID <b>no suele reutilizarse</b> mientras existan IDs mayores: con 1000, 1001 y 1002, borras 1001 y la siguiente cuenta recibe <b>1003</b>, no 1001.</li>
<li>No es problema: desde el núcleo 2.4 los IDs son de <b>32 bits</b> (más de 4000 millones).</li>
<li><b>Peligro</b>: borrar una cuenta no siempre borra sus ficheros. Si su ID se reutiliza, esos ficheros pasan automáticamente a ser del nuevo usuario.</li></ul>
<p><code>id [opciones] [usuario]</code> muestra UID, GID y grupos secundarios; sin usuario, los tuyos.</p>` },
 { k: 'demo', h: 'Huecos en los UID', cmds: ['id root', "grep -E '^(UID|GID)_(MIN|MAX)' /etc/login.defs | grep -v '#'", 'sudo useradd u1', 'sudo useradd u2', 'sudo useradd u3', 'sudo userdel u2', 'sudo useradd u4', 'tail -n 3 /etc/passwd'], notes: ['root: uid=0 y gid=0.', 'La tubería quita las líneas comentadas (#SYS_UID_MIN…).', 'u1 recibe 1002 (alumno es 1000 y alumno2 1001).', '', '', 'Borramos el 1003.', '¿1003 o 1005?', 'u4 recibe 1005: el hueco del 1003 no se reutiliza porque hay IDs mayores.'] },
 { k: 'q', type: 'mc', q: 'Existen cuentas con UID 1000, 1001 y 1002. Borras la 1001 y creas una nueva. ¿Qué UID recibe?', o: ['1003', '1001', '1000', '999'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa.', blanks: [{ l: 'Fichero donde se definen UID_MIN y UID_MAX', a: ['/etc/login.defs', 'login.defs'], s: '/etc/login.defs' }, { l: 'UID del primer usuario normal en Ubuntu', a: ['1000'], s: '1000' }, { l: 'Bits de los UID desde el núcleo 2.4', a: ['32'], s: '32' }] },
 { k: 'q', type: 'tf', q: 'En Debian y Ubuntu el UID 2 corresponde al usuario daemon.', a: false, e: '<p>En Debian/Ubuntu el 2 es bin (daemon es el 1). En Red Hat y SUSE sí es daemon. Por eso mejor usar nombres.</p>' },
 { k: 'term', task: 'Averigua con <b>una sola orden con tubería</b> los valores de UID y GID mínimos y máximos definidos en tu Ubuntu (ejercicio 10).', setup: {}, checks: [{ t: 'out', re: '^UID_MIN\\s+1000', l: 'Se ve UID_MIN 1000' }, { t: 'out', re: '^GID_MAX\\s+60000', l: 'Se ve GID_MAX 60000' }, { t: 'cmd', re: 'login\\.defs.*\\|', l: 'Has usado una tubería' }], hint: 'grep -E con el patrón ^(UID|GID)_(MIN|MAX) sobre /etc/login.defs, y otro grep -v para quitar comentarios.', sol: ["grep -E '^(UID|GID)_(MIN|MAX)' /etc/login.defs | grep -v '#'"] },
 { k: 'trap', b: 'Que se reutilice un UID es peligroso: los ficheros que dejó el usuario borrado pasan a ser del nuevo. Por eso conviene borrar también sus ficheros (o localizarlos con <code>find -uid</code>).' },
 { k: 'recap', points: ['UID/GID: números con los que Linux identifica usuarios y grupos.', '0 = root · 0–99 sistema · 100–999 cuentas de sistema en Ubuntu (paquetes, useradd -r) · 1000+ usuarios.', 'Usuarios especiales (bin, daemon, www-data…): sin contraseña, nologin.', '/etc/login.defs: UID_MIN 1000, UID_MAX 60000, GID_MIN, GID_MAX.', 'Siguiente ID más alto libre; los huecos no se reutilizan si hay IDs mayores.', 'id [usuario]: UID, GID y grupos.'], feyn: 'Explica por qué es peligroso que se reutilice el UID de una cuenta borrada.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-4', title: '/etc/passwd y /etc/group', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué hay en el segundo campo de una línea de /etc/passwd en un Linux actual?', o: ['Una x', 'La contraseña cifrada', 'El UID', 'El nombre completo'], a: 0 },
 { k: 'learn', h: 'Los 7 campos de /etc/passwd', b: `
<p>Toda la información de los usuarios, <b>salvo la contraseña</b>, está en <code>/etc/passwd</code>: una línea por usuario y <b>7 campos</b> separados por dos puntos.</p>
<pre class="code">alumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash</pre>
<div class="tbl"><table><tr><th>#</th><th>Campo</th><th>Ejemplo</th></tr>
<tr><td>1</td><td>nombre de usuario</td><td>alumno</td></tr>
<tr><td>2</td><td><b>x</b>: la contraseña cifrada está en /etc/shadow</td><td>x</td></tr>
<tr><td>3</td><td>UID</td><td>1000</td></tr>
<tr><td>4</td><td>GID del <b>grupo primario</b></td><td>1000</td></tr>
<tr><td>5</td><td><b>Gecos</b>: información para identificarlo (nombre completo)</td><td>Alumno,,,</td></tr>
<tr><td>6</td><td>directorio personal</td><td>/home/alumno</td></tr>
<tr><td>7</td><td>intérprete (shell) por defecto</td><td>/bin/bash</td></tr></table></div>
<p><b>Gecos</b> viene de GCOS (General Comprehensive Operating System), sistemas de General Electric para mainframes; la primera versión es de <b>1962</b> (originalmente GECOS). Parte de él lo muestra <code>finger</code>, que no viene instalado (<code>sudo apt install finger</code>).</p>
<p><code>/etc/shells</code> lista los intérpretes permitidos, los instalados (tcsh solo aparece tras instalarlo).</p>` },
 { k: 'learn', h: 'Los 4 campos de /etc/group', b: `
<p><code>/etc/group</code> es legible por todos (<i>world-readable</i>): un grupo por línea, <b>4 campos</b>.</p>
<pre class="code">adm:x:4:alumno
alumno:x:1000:</pre>
<ol><li><b>Nombre</b> del grupo.</li><li><b>Contraseña</b> cifrada del grupo, o <b>x</b> si se usan contraseñas ocultas.</li><li><b>GID</b>.</li><li><b>Lista de miembros</b> separada por comas, <b>excepto</b> aquellos para los que es su grupo primario.</li></ol>
<p>Por eso <code>alumno:x:1000:</code> aparece con la lista vacía: alumno es miembro, pero como grupo primario, y eso lo dice /etc/passwd.</p>` },
 { k: 'demo', h: 'Leyendo los ficheros', cmds: ['grep alumno /etc/passwd', "grep -E '^(adm|alumno):' /etc/group", 'cat /etc/shells', "grep -E 'nologin|false' /etc/passwd"], notes: ['Dos líneas: grep busca el texto en cualquier parte (alumno2 también lo contiene).', 'alumno es miembro secundario de adm; en su propio grupo no aparece porque es el primario.', 'Intérpretes permitidos.', 'Cuentas de sistema: no pueden iniciar sesión.'] },
 { k: 'q', type: 'order', q: 'Ordena los campos de una línea de /etc/passwd.', items: ['nombre', 'x', 'UID', 'GID', 'Gecos', 'directorio personal', 'intérprete'], sep: ':' },
 { k: 'q', type: 'mc', q: 'En <code>alovelace:x:1002:1002:Ada Lovelace:/home/alovelace:/bin/bash</code>, el 4.º campo (1002) es:', o: ['El GID de su grupo primario', 'Su UID', 'El número de grupos', 'Los días desde el último cambio de contraseña'], a: 0 },
 { k: 'q', type: 'tf', q: 'En /etc/group, la lista de miembros incluye también a los usuarios para los que ese grupo es el primario.', a: false, e: '<p>Los excluye: su pertenencia ya consta en el 4.º campo de /etc/passwd.</p>' },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['Gecos', 'nombre completo e información del usuario'], ['/etc/shells', 'intérpretes permitidos'], ['finger', 'muestra información del usuario (no instalado)'], ['x en /etc/passwd', 'contraseña en /etc/shadow']] },
 { k: 'term', task: 'Muestra las líneas de <code>/etc/passwd</code> de los usuarios con intérprete <code>/usr/sbin/nologin</code> <b>o</b> <code>/bin/false</code> en una sola orden (ejercicio 1).', setup: {}, checks: [{ t: 'out', re: '^tss:.*:/bin/false$', l: 'Aparece tss, con /bin/false' }, { t: 'out', re: '^www-data:.*nologin$', l: 'Aparece www-data, con nologin' }], hint: 'grep -E admite alternativas con |, entre comillas.', sol: ["grep -E 'nologin|false' /etc/passwd"], e: '<p>Son cuentas de sistema o de servicio: tienen ese intérprete para que nadie pueda iniciar sesión con ellas.</p>' },
 { k: 'trap', b: 'El <b>4.º</b> campo de /etc/passwd es el GID, no la lista de grupos. Los grupos <b>secundarios</b> se ven en /etc/group (4.º campo) o con <code>groups</code> e <code>id</code>.' },
 { k: 'recap', points: ['/etc/passwd: nombre:x:UID:GID:Gecos:home:intérprete (7 campos). x = contraseña en /etc/shadow.', 'Gecos viene de GCOS (General Electric, 1962): nombre completo.', '/etc/shells: intérpretes permitidos.', '/etc/group: nombre:x:GID:miembros (4 campos), legible por todos.', 'Los miembros de /etc/group no incluyen a quienes lo tienen como primario.'], feyn: 'Explica por qué alumno no aparece en la lista de miembros de su grupo alumno en /etc/group.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-5', title: '/etc/shadow, gshadow y ficheros de arranque', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'En /etc/shadow, ¿qué significa una contraseña que empieza por <code>!</code>?', o: ['Que la cuenta está bloqueada', 'Que la cuenta no tiene contraseña', 'Que es la cuenta de root', 'Que la contraseña caduca hoy'], a: 0 },
 { k: 'learn', h: 'Los 9 campos de /etc/shadow', b: `
<p>Solo lo pueden leer <b>root y el grupo shadow</b> (al que pertenecen programas que lo necesitan, como chage). Contiene las contraseñas cifradas, una línea por usuario y <b>9 campos</b>:</p>
<pre class="code">alumno:$y$j9T$VKHS…:20729:0:99999:7:::</pre>
<div class="tbl"><table><tr><th>#</th><th>Campo</th></tr>
<tr><td>1</td><td>nombre de usuario</td></tr>
<tr><td>2</td><td>contraseña cifrada. <b>!</b> = cuenta bloqueada · <b>*</b> = cuenta de servicio o sistema (bin, daemon, nobody…), nunca para sesión interactiva · <code>$y$</code> = yescrypt (Ubuntu) · <code>$6$</code> = SHA-512</td></tr>
<tr><td>3</td><td>último cambio de contraseña, en <b>días desde el 01/01/1970</b> (20729 = 3 de octubre de 2026). <b>0</b> = debe cambiarla en el siguiente acceso</td></tr>
<tr><td>4</td><td>días <b>mínimos</b> entre cambios (0)</td></tr>
<tr><td>5</td><td>días <b>máximos</b> antes de tener que cambiarla (99999)</td></tr>
<tr><td>6</td><td>días de <b>aviso</b> antes de que caduque (7)</td></tr>
<tr><td>7</td><td>días de <b>inactividad</b> tras caducar: si no la cambia en ese plazo, la cuenta se deshabilita</td></tr>
<tr><td>8</td><td><b>caducidad de la cuenta</b> (días desde 1970); vacío = nunca caduca</td></tr>
<tr><td>9</td><td>reservado</td></tr></table></div>` },
 { k: 'learn', h: '/etc/gshadow', b: `
<p>Contraseñas cifradas de los <b>grupos</b>, legible solo por root y usuarios con privilegios de root. <b>4 campos</b>:</p>
<ol><li>Nombre del grupo.</li><li>Contraseña cifrada: la usa quien <b>no es miembro</b> y quiere unirse con <code>newgrp</code>. Si empieza por <b>!</b>, nadie puede acceder con newgrp.</li><li><b>Administradores</b> del grupo (pueden cambiar la contraseña y añadir o quitar miembros con gpasswd).</li><li><b>Miembros</b>.</li></ol>` },
 { k: 'learn', h: 'Ficheros de administración y de arranque', b: `
<div class="tbl"><table><tr><th>Fichero</th><th>Para qué</th></tr>
<tr><td><code>.bash_logout</code></td><td>se ejecuta al <b>abandonar</b> la sesión</td></tr>
<tr><td><code>.bash_profile</code> o <code>.profile</code></td><td>se ejecuta <b>solo al iniciar sesión</b> (login): variables que duran toda la sesión, como PATH</td></tr>
<tr><td><code>.bashrc</code></td><td>cada vez que se abre una <b>terminal nueva</b> o un bash interactivo: alias, aspecto del indicador, variables</td></tr>
<tr><td><code>/etc/group</code> · <code>/etc/gshadow</code></td><td>grupos y sus usuarios · contraseñas de grupos</td></tr>
<tr><td><code>/etc/login.defs</code></td><td>valores por defecto al crear usuarios: rango de UID y GID, caducidad, longitud de contraseña…</td></tr>
<tr><td><code>/etc/passwd</code> · <code>/etc/shadow</code></td><td>usuarios · contraseñas cifradas y fechas</td></tr></table></div>
<ul><li><code>/etc/skel</code> guarda los ficheros de configuración que se <b>copian al HOME</b> al crear una cuenta (en Ubuntu: .bash_logout, .bashrc y .profile).</li>
<li>Son ocultos (empiezan por punto): se ven con <code>ls -a</code>.</li>
<li>Si existe <code>.bash_profile</code>, bash <b>no lee</b> .profile. Ubuntu solo crea .profile.</li></ul>` },
 { k: 'demo', h: 'shadow en vivo', cmds: ['sudo grep alumno /etc/shadow', 'sudo grep root /etc/shadow', 'sudo useradd nuevo', 'sudo grep nuevo /etc/shadow', 'ls -a /etc/skel'], notes: ['$y$ = yescrypt. 20729 días desde 1970 = 3 de octubre de 2026.', 'root tiene *: en Ubuntu está bloqueado por defecto.', '', 'Recién creada: ! en la contraseña. Está bloqueada hasta que se le ponga una con passwd.', 'Lo que se copia al directorio personal al crear la cuenta.'] },
 { k: 'q', type: 'match', q: 'Empareja el 2.º campo de /etc/shadow con su significado.', pairs: [['<code>!</code>', 'cuenta bloqueada'], ['<code>*</code>', 'cuenta de servicio, sin sesión interactiva'], ['<code>$y$…</code>', 'cifrada con yescrypt'], ['<code>$6$…</code>', 'cifrada con SHA-512']] },
 { k: 'q', type: 'mc', q: 'El tercer campo de /etc/shadow vale 0. Significa que:', o: ['Debe cambiar la contraseña al entrar', 'La cuenta no caduca nunca', 'La cuenta no tiene contraseña', 'Es la cuenta de root (UID 0)'], a: 0 },
 { k: 'q', type: 'match', q: '¿Cuándo se ejecuta cada fichero?', pairs: [['.bashrc', 'cada terminal o bash interactivo nuevo'], ['.profile', 'solo al iniciar sesión'], ['.bash_logout', 'al abandonar la sesión'], ['/etc/skel', 'plantilla copiada al crear la cuenta']] },
 { k: 'q', type: 'tf', q: 'Si en tu HOME existen .bash_profile y .profile, bash lee los dos al iniciar sesión.', a: false, e: '<p>Si existe .bash_profile, bash no lee .profile.</p>' },
 { k: 'term', task: 'Comprueba que como usuario normal <b>no</b> puedes leer <code>/etc/shadow</code> y después muestra solo tu línea de ese fichero usando sudo.', setup: {}, checks: [{ t: 'out', re: 'shadow: Permiso denegado', l: 'Has visto el Permiso denegado' }, { t: 'out', re: '^alumno:\\$y\\$', l: 'Se ve tu línea con la contraseña yescrypt' }], hint: 'Primero cat sin sudo; luego sudo grep alumno /etc/shadow.', sol: ['cat /etc/shadow', 'sudo grep alumno /etc/shadow'] },
 { k: 'trap', b: 'El campo 8 es la caducidad de la <b>cuenta</b>; el 5 (máximo) es la de la <b>contraseña</b>. Una cuenta caducada no se borra: simplemente no se puede usar.' },
 { k: 'recap', points: ['/etc/shadow: solo root y grupo shadow. 9 campos: nombre:contraseña:último cambio:mín:máx:aviso:inactividad:caducidad:reservado.', '! bloqueada · * servicio · $y$ yescrypt · $6$ SHA-512 · último cambio 0 = cambiarla al entrar.', 'Fechas en días desde 01/01/1970.', '/etc/gshadow: nombre:contraseña:administradores:miembros.', '.bashrc cada terminal · .profile/.bash_profile al login · .bash_logout al salir · /etc/skel se copia al crear la cuenta.'], feyn: 'Explica qué diferencia hay entre una cuenta con ! y una con * en /etc/shadow.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-6', title: 'Crear cuentas: useradd y adduser', min: 11, steps: [
 { k: 'predict', type: 'mc', q: 'Ejecutas <code>sudo useradd pepe</code> sin más. ¿Se crea /home/pepe?', o: ['No: hace falta -m', 'Sí, siempre', 'Solo si pepe tiene contraseña', 'Sí, pero vacío'], a: 0 },
 { k: 'learn', h: 'useradd', b: `
<pre class="code">useradd [-c comentario] [-d home] [-e fecha] [-f días] [-g grupo] [-G grupo[,…]]
        [-m [-k esqueleto] | -M] [-p password] [-s shell] [-u UID [-o]] [-r] [-N] nombre</pre>
<p>Lo mínimo: <code>sudo useradd -m nombre</code> crea la cuenta y su directorio personal. En Ubuntu el intérprete por omisión de useradd es <b>/bin/sh</b> (<code>SHELL</code> en <code>/etc/default/useradd</code>): para bash hay que añadir <code>-s /bin/bash</code>. El resto de valores por defecto vienen de <code>/etc/login.defs</code>.</p>
<div class="key"><b>Justo después</b>Asigna una contraseña con <code>passwd</code>. Sin contraseña la cuenta queda <b>bloqueada</b> y no se puede iniciar sesión.</div>` },
 { k: 'learn', h: 'Opciones de useradd', b: `
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-c</code></td><td>texto del campo Gecos (5.º de /etc/passwd). useradd lo deja vacío si no se usa</td></tr>
<tr><td><code>-d</code></td><td>directorio personal; por defecto /home/nombre</td></tr>
<tr><td><code>-e AAAA-MM-DD</code></td><td>fecha en que la cuenta deja de estar activa (no se borra). Ideal para cuentas temporales</td></tr>
<tr><td><code>-f días</code></td><td>días tras caducar la contraseña hasta deshabilitar la cuenta. Por defecto <b>-1</b>: nunca</td></tr>
<tr><td><code>-g</code></td><td>grupo primario. En Ubuntu, por defecto, un grupo nuevo con el nombre del usuario</td></tr>
<tr><td><code>-G a,b</code></td><td>grupos adicionales, separados por comas</td></tr>
<tr><td><code>-m</code> [<code>-k dir</code>]</td><td>crea el HOME copiando <code>/etc/skel</code> (o la plantilla de -k). Sin -m la cuenta no es utilizable: solo podría crear ficheros en /tmp</td></tr>
<tr><td><code>-M</code></td><td>no crear HOME (incompatible con -m y -k). Útil en cuentas de sistema</td></tr>
<tr><td><code>-p</code></td><td>contraseña <b>ya cifrada</b>. Solo útil en guiones: mejor passwd después</td></tr>
<tr><td><code>-s</code></td><td>intérprete. Cuentas de sistema: <code>/bin/false</code> (cierra consola, ssh, telnet y ftp, sin mensaje) o <code>/usr/sbin/nologin</code> (igual, pero no evita ftp y muestra «This account is currently not available», configurable en /etc/nologin.txt)</td></tr>
<tr><td><code>-u UID</code> [<code>-o</code>]</td><td>UID concreto; si ya existe, error. Con -o se permite repetirlo: un usuario con dos nombres</td></tr>
<tr><td><code>-r</code></td><td>cuenta de sistema: UID menor que UID_MIN</td></tr>
<tr><td><code>-N</code></td><td>no crear grupo de usuario: se le asigna el <b>grupo 100 (users)</b></td></tr></table></div>
<div class="trap"><b>Seguridad</b>Un intruso suele crear una cuenta con <b>UID 0</b> (acceso total, como root). Revisa de vez en cuando /etc/passwd y elimina cuentas sospechosas con UID 0.</div>` },
 { k: 'learn', h: 'useradd frente a adduser', b: `
<ul><li><code>useradd</code> es la utilidad <b>estándar</b> de casi todas las distribuciones; se comporta igual en todas. Sus valores por defecto dependen de <code>/etc/login.defs</code> y <code>/etc/default/useradd</code>.</li>
<li>En las basadas en Debian (Debian, Ubuntu, Mint, Kali…) existe <code>adduser</code>, un <b>guion de Perl</b> que usa useradd por debajo. <b>Pide la contraseña y los datos del Gecos</b> durante la creación.</li>
<li>Su gran ventaja: <b>crea el HOME automáticamente</b> (useradd necesita -m).</li>
<li>Inconveniente: no es del núcleo de GNU/Linux, así que puede no funcionar bien en todas las distribuciones.</li></ul>` },
 { k: 'demo', h: 'Ada Lovelace (ejemplo 1 de la práctica)', cmds: ['sudo useradd -c "Ada Lovelace" -s /bin/bash -m alovelace', 'grep alovelace /etc/passwd', 'sudo grep alovelace /etc/shadow', 'sudo ls -a /home/alovelace', 'sudo useradd sinhome', 'grep sinhome /etc/passwd', 'ls /home', 'sudo adduser pepe'], notes: ['Gecos, intérprete y HOME en una orden.', 'UID 1002: el siguiente libre.', '! = bloqueada: aún no tiene contraseña.', 'Los ficheros de /etc/skel.', 'Sin -m ni -s…', '…intérprete /bin/sh y un HOME que no existe.', 'No hay /home/sinhome.', 'adduser lo hace todo: grupo, HOME, contraseña y Gecos.'] },
 { k: 'q', type: 'multi', q: '¿Qué hace por defecto <code>sudo useradd -m pepe</code> en Ubuntu?', o: ['Crea un grupo pepe como primario', 'Copia /etc/skel en /home/pepe', 'Le pone /bin/sh como intérprete', 'Le pide una contraseña', 'Le pone /bin/bash como intérprete'], a: [0, 1, 2] },
 { k: 'q', type: 'match', q: 'Empareja cada opción de useradd.', pairs: [['-c', 'Gecos'], ['-d', 'directorio personal'], ['-e', 'fecha de caducidad de la cuenta'], ['-g', 'grupo primario'], ['-G', 'grupos adicionales'], ['-s', 'intérprete']] },
 { k: 'q', type: 'mc', q: 'Con <code>useradd -N</code> el usuario recibe como grupo primario:', o: ['El grupo 100 (users)', 'Un grupo nuevo con su nombre', 'El grupo root', 'Ninguno'], a: 0 },
 { k: 'q', type: 'mc', q: 'Diferencia entre /bin/false y /usr/sbin/nologin como intérprete:', o: ['nologin puede dar un mensaje y no corta el ftp; false lo corta todo', 'Son exactamente iguales: los dos cierran la sesión', 'false permite entrar por ssh pero no en local', 'nologin borra la cuenta la primera vez que se usa'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que crea la cuenta <code>mlopez</code> con su directorio personal y bash como intérprete.', a: ['sudo useradd -m -s /bin/bash mlopez', 'sudo useradd -s /bin/bash -m mlopez', 'sudo useradd -ms /bin/bash mlopez'], s: 'sudo useradd -m -s /bin/bash mlopez' },
 { k: 'term', task: 'Crea la cuenta de <b>Ada Lovelace</b>: login <code>alovelace</code>, nombre completo en el Gecos, intérprete bash y directorio personal.', setup: {}, checks: [{ t: 'acct', n: 'alovelace', f: { gecos: 'Ada Lovelace' }, l: 'Gecos «Ada Lovelace»' }, { t: 'acct', n: 'alovelace', f: { shell: '/bin/bash' }, l: 'Intérprete /bin/bash' }, { t: 'exists', p: '/home/alovelace', k: 'd', l: 'Existe /home/alovelace' }], hint: 'useradd -c "…" -s … -m alovelace (con sudo).', sol: ['sudo useradd -c "Ada Lovelace" -s /bin/bash -m alovelace'] },
 { k: 'term', task: 'Ejercicio 3: con los grupos <code>depto1</code> y <code>depto2</code> y el disco montado en <code>/home2</code>, crea una cuenta <b>completamente operativa</b> (con contraseña) para Juan López, login <code>jlopez</code>: HOME en /home2, grupo primario depto1, también en depto2 e intérprete tcsh (instálalo antes).', setup: { run: ['groupadd depto1', 'groupadd depto2', 'mkdir /home2'] }, checks: [{ t: 'pkg', n: 'tcsh', st: 'ii', l: 'tcsh instalado' }, { t: 'acct', n: 'jlopez', f: { group: 'depto1', groups: ['depto2'] }, l: 'Primario depto1 y secundario depto2' }, { t: 'acct', n: 'jlopez', f: { home: '/home2/jlopez', shell: '/bin/tcsh' }, l: 'HOME /home2/jlopez e intérprete /bin/tcsh' }, { t: 'exists', p: '/home2/jlopez', k: 'd', l: 'El directorio existe' }, { t: 'acct', n: 'jlopez', f: { haspw: true }, l: 'Tiene contraseña' }], hint: 'sudo apt install tcsh; useradd con -c, -d, -m, -g, -G y -s; después sudo passwd jlopez.', sol: ['sudo apt update', 'sudo apt install tcsh', 'sudo useradd -c "Juan López" -d /home2/jlopez -m -g depto1 -G depto2 -s /bin/tcsh jlopez', 'sudo passwd jlopez'] },
 { k: 'trap', b: '<code>-g</code> (minúscula) = grupo <b>primario</b>, uno solo. <code>-G</code> (mayúscula) = lista de grupos <b>adicionales</b>. Y sin <code>-m</code> no hay directorio personal.' },
 { k: 'recap', points: ['sudo useradd -m nombre; en Ubuntu el intérprete por defecto es /bin/sh (-s /bin/bash para bash).', 'Después, passwd: sin contraseña la cuenta queda bloqueada.', '-c Gecos · -d HOME · -e caducidad · -f inactividad (-1 nunca) · -g primario · -G adicionales · -m/-k/-M HOME · -p cifrada · -s intérprete · -u/-o UID · -r sistema · -N grupo users (100).', '/bin/false cierra todo; nologin no evita ftp y muestra un mensaje.', 'adduser (Debian/Ubuntu, Perl): pide contraseña y Gecos y crea el HOME solo.'], feyn: 'Explica qué tienes que hacer después de useradd para que la cuenta se pueda usar, y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-7', title: 'Contraseñas: passwd', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Una cuenta recién creada con useradd no tiene contraseña. ¿Qué pasa si haces <code>sudo passwd -u</code> sobre ella?', o: ['Da error: dejaría una cuenta sin contraseña', 'Queda desbloqueada sin contraseña', 'Se borra la cuenta', 'Se le asigna la contraseña del administrador'], a: 0 },
 { k: 'learn', h: 'passwd y sus opciones', b: `
<p>useradd -p exige la contraseña ya cifrada, así que es más rápido crear la cuenta sin -p y luego usar <code>passwd</code>:</p>
<pre class="code">passwd [-l] [-u] [-d] [-S] nombreusuario</pre>
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-l</code> (lock)</td><td><b>bloquea</b>: pone un <b>!</b> delante de la contraseña cifrada en /etc/shadow. Los ficheros siguen ahí y es fácil desbloquear: útil mientras investigas actividad sospechosa</td></tr>
<tr><td><code>-u</code> (unlock)</td><td>desbloquea quitando el ! inicial. Sobre una cuenta recién creada con useradd da <b>error</b> («desbloquear la contraseña dejaría una cuenta sin contraseña»): antes hay que asignarle una</td></tr>
<tr><td><code>-d</code></td><td>elimina la contraseña: cuenta <b>sin password</b></td></tr>
<tr><td><code>-S</code></td><td>estado: <b>P</b> tiene contraseña, <b>L</b> bloqueada, <b>NP</b> sin contraseña</td></tr></table></div>
<p>Un usuario normal solo puede ver y cambiar <b>su propia</b> cuenta, y no puede usar -l, -u, -f ni -d: hace falta root o sudo.</p>` },
 { k: 'learn', h: 'Cambiar la contraseña', b: `
<pre class="code">alumno@so-lab01:~$ passwd
Cambiando la contraseña de alumno.
Contraseña actual:
Nueva contraseña:
Vuelva a escribir la nueva contraseña:
passwd: contraseña actualizada correctamente</pre>
<ul><li>No se ve nada al escribir: así nadie que mire puede verla. Se pide dos veces para evitar errores de tecleo.</li>
<li><b>root no necesita la contraseña actual</b>: así puede poner una nueva a quien la haya olvidado. Nadie, ni siquiera root, puede <b>ver</b> la contraseña de otro.</li>
<li>Se admite cualquier combinación de letras, números y signos, distinguiendo mayúsculas.</li>
<li>Para generar contraseñas fuertes: <code>pwgen</code> (pronunciables) o <code>apg</code> (aleatorias).</li></ul>` },
 { k: 'learn', h: 'root, bloqueado por defecto', b: `
<p>En Ubuntu <b>root está bloqueado</b> (<code>root:*:…</code> en /etc/shadow): nadie puede entrar como root, lo que daría acceso total. Un administrador sí ejecuta órdenes como root con sudo.</p>
<p>Si hace falta, se desbloquea siendo administrador:</p>
<ol><li><code>sudo -s</code>: el indicador acaba en <b>#</b> (modo root). El directorio de trabajo <b>no cambia</b>: el indicador muestra la ruta del HOME del usuario anterior, porque el de root es /root.</li>
<li><code>passwd</code>: como eres root, le asigna una contraseña y la cuenta queda desbloqueada.</li></ol>
<p>A partir de ahí se puede entrar como root en consola y en modo gráfico.</p>` },
 { k: 'demo', h: 'Ciclo de vida de una contraseña', setup: { run: ['useradd -m alovelace'] }, cmds: ['sudo passwd -S alovelace', 'sudo passwd -u alovelace', 'sudo passwd alovelace', 'sudo passwd -S alovelace', 'sudo passwd -l alovelace', 'sudo grep alovelace /etc/shadow', 'sudo passwd -u alovelace', 'sudo passwd -S alovelace'], notes: ['L: bloqueada (recién creada).', 'Error: dejaría una cuenta sin contraseña.', 'root no necesita la contraseña actual.', 'P: ya tiene contraseña.', '', 'El ! delante de $y$: bloqueada, pero la contraseña se conserva.', '', 'Otra vez P.'] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['passwd -l', 'bloquea (! en /etc/shadow)'], ['passwd -u', 'desbloquea'], ['passwd -d', 'deja la cuenta sin contraseña'], ['passwd -S', 'estado: P, L o NP']] },
 { k: 'q', type: 'tf', q: 'Cuando root cambia la contraseña de otro usuario con passwd, le pide la contraseña actual de ese usuario.', a: false, e: '<p>No se la pide: así puede restablecer la de quien la ha olvidado.</p>' },
 { k: 'q', type: 'mc', q: 'Un usuario normal ejecuta <code>passwd -l alumno2</code>. Resultado:', o: ['Se le deniega: solo root o sudo pueden usar -l', 'Bloquea la cuenta de alumno2 al momento', 'Se bloquea a sí mismo en vez de a alumno2', 'Cambia la contraseña de alumno2 tras pedirla'], a: 0 },
 { k: 'q', type: 'cmd', q: 'El usuario <code>empleado1</code> ha olvidado su contraseña. Escribe la orden para ponerle una nueva (ejercicio 7).', a: ['sudo passwd empleado1'], s: 'sudo passwd empleado1' },
 { k: 'term', task: 'Crea con useradd la cuenta <code>pepe</code> con HOME, comprueba con passwd que está bloqueada, ponle contraseña y entra como pepe con su.', setup: {}, checks: [{ t: 'out', re: '^pepe L ', l: 'Has visto que estaba bloqueada (L)' }, { t: 'acct', n: 'pepe', f: { haspw: true }, l: 'pepe tiene contraseña' }, { t: 'user', v: 'pepe', l: 'Ahora eres pepe' }], hint: 'sudo passwd -S pepe muestra el estado; sudo passwd pepe le pone contraseña.', sol: ['sudo useradd -m pepe', 'sudo passwd -S pepe', 'sudo passwd pepe', 'su pepe'] },
 { k: 'term', task: 'Sospechas de la cuenta de <code>alumno2</code>: bloquéala sin borrar su contraseña ni sus ficheros y comprueba su estado.', setup: {}, checks: [{ t: 'acct', n: 'alumno2', f: { locked: true }, l: 'alumno2 bloqueada (!)' }, { t: 'exists', p: '/home/alumno2', k: 'd', l: 'Sus ficheros siguen ahí' }, { t: 'out', re: '^alumno2 L', l: 'Has comprobado el estado: L' }], hint: 'passwd -l (o usermod -L) y luego passwd -S.', sol: ['sudo passwd -l alumno2', 'sudo passwd -S alumno2'] },
 { k: 'trap', b: '<code>passwd -d</code> <b>no</b> bloquea: deja la cuenta <b>sin contraseña</b> (NP), que es todavía menos seguro. Para bloquear es <code>-l</code>.' },
 { k: 'recap', points: ['passwd [usuario]: cambia la contraseña; root no necesita la actual.', '-l bloquea (! delante) · -u desbloquea · -d sin contraseña · -S estado P/L/NP.', 'useradd crea cuentas bloqueadas sin contraseña: passwd -u da error; usa passwd.', 'Un usuario normal solo gestiona la suya y sin -l -u -f -d.', 'root bloqueado en Ubuntu (*); se activa con sudo -s + passwd (o sudo passwd root).'], feyn: 'Explica por qué un administrador bloquearía una cuenta en vez de borrarla.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-8', title: 'Modificar cuentas: usermod y chage', min: 12, steps: [
 { k: 'predict', type: 'mc', q: 'alumno está en adm, cdrom y sudo. Haces <code>sudo usermod -G proyecto alumno</code>. ¿En qué grupos secundarios queda?', o: ['Solo en proyecto', 'adm, cdrom, sudo y proyecto', 'Ninguno', 'adm, cdrom y sudo'], a: 0 },
 { k: 'learn', h: 'usermod', b: `
<p>Editar /etc/passwd a mano es posible, pero es mucho mejor usar <code>passwd</code>, <code>usermod</code> o <code>chage</code>.</p>
<pre class="code">usermod [-d dir [-m]] [-G grupo[,…] [-a]] [-l nuevonombre] [-L] [-U] [-u UID [-o]] usuario</pre>
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-d dir</code></td><td>cambia el HOME, pero <b>no mueve</b> los ficheros. Con <code>-m</code> sí los mueve</td></tr>
<tr><td><code>-G a,b</code></td><td>fija los grupos <b>suplementarios</b> (sin espacios). La lista anterior <b>se sustituye</b>: cuidado con no olvidar ninguno</td></tr>
<tr><td><code>-a -G</code></td><td>con -a, la lista se <b>añade</b> a la actual en vez de reemplazarla</td></tr>
<tr><td><code>-l nuevo</code></td><td>cambia el nombre de usuario. El grupo primario y el HOME <b>conservan el nombre anterior</b> (se cambian con <code>groupmod -n</code> y <code>usermod -d -m</code>)</td></tr>
<tr><td><code>-L</code> · <code>-U</code></td><td>bloquea · desbloquea la cuenta</td></tr>
<tr><td><code>-u UID</code> [<code>-o</code>]</td><td>cambia el UID (error si ya existe; -o fuerza repetirlo). Cambia el propietario de los ficheros del HOME, <b>no</b> los de otros lugares</td></tr></table></div>
<pre class="code">$ sudo find / -xdev -uid UID_ANTIGUO -exec chown nombreUsuario {} +</pre>
<p>Esa orden busca en el sistema de ficheros raíz los ficheros que conservan el UID antiguo y les asigna el nuevo propietario.</p>
<div class="key"><b>Antes de modificar</b>Cambiar una cuenta mientras su usuario está conectado puede tener efectos no deseados: ejecuta <code>who</code> para comprobar quién está conectado.</div>` },
 { k: 'learn', h: 'chage: caducidad', b: `
<p>Una cuenta puede caducar si la contraseña no se cambia en un plazo o si se pasa una fecha prefijada:</p>
<pre class="code">chage [-l] [-m mín] [-M máx] [-d último] [-I inactividad] [-E fecha] [-W aviso] usuario</pre>
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-l</code></td><td>muestra la información de caducidad</td></tr>
<tr><td><code>-m</code></td><td>días <b>mínimos</b> entre cambios. 0 (por defecto) = cuando quiera; 1 = una vez al día; 2 = una vez cada dos días</td></tr>
<tr><td><code>-M</code></td><td>días <b>máximos</b>: 30 = al menos una vez cada 30 días. Por defecto 99999 (unos 270 años: nunca). Si la cambia antes, la cuenta atrás se reinicia</td></tr>
<tr><td><code>-d</code></td><td>fija el día del último cambio (normalmente lo mantiene el sistema)</td></tr>
<tr><td><code>-I</code></td><td>días desde que caduca la contraseña hasta que se bloquea la cuenta</td></tr>
<tr><td><code>-E</code></td><td>fecha en que la cuenta deja de estar activa: AAAA-MM-DD (también AAAA/MM/DD)</td></tr>
<tr><td><code>-W</code></td><td>días de aviso antes de que caduque. Por defecto 7</td></tr></table></div>
<p>Solo root puede usar chage, <b>salvo</b> <code>-l</code> sobre la propia cuenta.</p>` },
 { k: 'demo', h: '-G frente a -a -G, y chage', cmds: ['groups alumno2', 'sudo usermod -G audio alumno2', 'groups alumno2', 'sudo usermod -G video alumno2', 'groups alumno2', 'sudo usermod -a -G audio alumno2', 'groups alumno2', 'sudo chage -E 2026-12-15 -m 10 -M 20 alumno2', 'sudo chage -l alumno2'], notes: ['Solo su grupo primario.', '', 'audio.', 'Sin -a…', '…audio ha desaparecido: -G sustituye.', 'Con -a se añade.', 'video y audio.', 'Ejemplo 8 de la práctica.', 'Caduca el 23 de octubre: último cambio (3 oct) + 20 días.'] },
 { k: 'q', type: 'mc', q: '¿Qué orden añade a alovelace al grupo babbage <b>sin quitarle</b> los que ya tiene?', o: ['sudo usermod -a -G babbage alovelace', 'sudo usermod -G babbage alovelace', 'sudo usermod -g babbage alovelace', 'sudo useradd -G babbage alovelace'], a: 0, mono: true },
 { k: 'q', type: 'tf', q: '<code>usermod -l fconde conde</code> cambia también el nombre del grupo primario y del directorio personal a fconde.', a: false, e: '<p>Conservan el nombre anterior; se cambian con groupmod -n y usermod -d -m.</p>' },
 { k: 'q', type: 'match', q: 'Empareja cada opción de chage.', pairs: [['-m', 'días mínimos entre cambios'], ['-M', 'días máximos antes de cambiarla'], ['-W', 'días de aviso'], ['-I', 'días de inactividad tras caducar'], ['-E', 'fecha de caducidad de la cuenta']] },
 { k: 'q', type: 'mc', q: 'Último cambio de contraseña: 3 de octubre de 2026. Con <code>chage -M 20</code>, ¿cuándo caduca la contraseña?', o: ['23 de octubre de 2026', '13 de octubre de 2026', '20 de octubre de 2026', 'Nunca'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que cambia el directorio personal de <code>conde</code> a <code>/home/fconde</code> <b>moviendo</b> sus ficheros.', a: ['sudo usermod -d /home/fconde -m conde', 'sudo usermod -m -d /home/fconde conde'], s: 'sudo usermod -d /home/fconde -m conde' },
 { k: 'term', task: 'Ejemplos 6 y 8 de la práctica: añade a <code>alovelace</code> al grupo <code>babbage</code> conservando sus grupos, y fija la caducidad de la cuenta el 15 de diciembre de 2026, mínimo 10 días y máximo 20 entre cambios de contraseña. Comprueba el resultado.', setup: { run: ['useradd -c "Ada Lovelace" -s /bin/bash -m alovelace', 'passwd alovelace', 'groupadd babbage'] }, checks: [{ t: 'acct', n: 'alovelace', f: { groups: ['babbage'] }, l: 'alovelace está en babbage' }, { t: 'acct', n: 'alovelace', f: { exp: '2026-12-15' }, l: 'La cuenta caduca el 2026-12-15' }, { t: 'acct', n: 'alovelace', f: { min: 10, max: 20 }, l: 'Mínimo 10 y máximo 20' }, { t: 'out', re: 'La contraseña caduca: oct 23, 2026', l: 'Has visto con chage -l que la contraseña caduca el 23 de octubre' }], hint: 'usermod -a -G; chage -E -m -M; chage -l.', sol: ['sudo usermod -a -G babbage alovelace', 'sudo chage -E 2026-12-15 -m 10 -M 20 alovelace', 'sudo chage -l alovelace'] },
 { k: 'term', task: 'Cambia el nombre de la cuenta <code>conde</code> a <code>fconde</code> y deja también su grupo primario y su directorio personal (con sus ficheros) con el nombre nuevo.', setup: { run: ['useradd -m -s /bin/bash conde'] }, checks: [{ t: 'noacct', n: 'conde', l: 'Ya no existe la cuenta conde' }, { t: 'acct', n: 'fconde', f: { group: 'fconde' }, l: 'Grupo primario fconde' }, { t: 'acct', n: 'fconde', f: { home: '/home/fconde' }, l: 'HOME /home/fconde' }, { t: 'exists', p: '/home/fconde/.bashrc', l: 'Los ficheros se han movido' }], hint: 'usermod -l, groupmod -n y usermod -d … -m.', sol: ['sudo usermod -l fconde conde', 'sudo groupmod -n fconde conde', 'sudo usermod -d /home/fconde -m fconde'] },
 { k: 'trap', b: 'El error más típico del tema: <code>usermod -G</code> <b>sin -a</b> borra al usuario de todos los grupos secundarios que no escribas. Si quitas así a alumno del grupo sudo, ¡deja de poder usar sudo!' },
 { k: 'recap', points: ['usermod -d dir (-m mueve) · -G sustituye secundarios · -a -G añade · -l renombra (grupo y HOME no) · -L/-U · -u UID (-o).', 'Tras -u: find / -xdev -uid ANTIGUO -exec chown usuario {} + para los ficheros de fuera del HOME.', 'who antes de modificar una cuenta.', 'chage -l · -m mín · -M máx (99999 = nunca) · -d último · -I inactividad · -E fecha · -W aviso (7).', 'Solo root, salvo chage -l de la propia cuenta.', 'Caducidad de la contraseña = último cambio + máximo.'], feyn: 'Explica la diferencia entre usermod -G y usermod -a -G con un ejemplo que acabe mal.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-9', title: 'Eliminar cuentas: userdel', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '<code>sudo userdel user1</code> (sin opciones), ¿borra /home/user1?', o: ['No: solo la cuenta; hace falta -r', 'Sí, siempre borra el directorio personal', 'Solo si /home/user1 está vacío', 'Lo mueve a /tmp para poder recuperarlo'], a: 0 },
 { k: 'learn', h: 'userdel', b: `
<p>Las cuentas que ya no se usan son un problema de seguridad: el administrador debe eliminarlas de vez en cuando.</p>
<pre class="code">userdel [-r [-f]] nombreusuario</pre>
<ul><li><code>-r</code>: elimina también el <b>directorio personal</b> con sus ficheros y el <b>correo</b>. Sin -r se borra la cuenta pero no sus ficheros, lo que puede confundir.</li>
<li>Con -r se borra el HOME <b>completo</b>, incluidos ficheros de otros usuarios que haya dentro.</li>
<li><code>-f</code> fuerza la eliminación aunque el usuario tenga una sesión abierta o comparta su HOME con otra cuenta.</li></ul>` },
 { k: 'learn', h: 'Copia de seguridad antes de borrar', b: `
<p>Para conservar el trabajo de alguien que deja la empresa, se combinan <code>find</code> (como root) y <code>tar</code>, guardando la copia en el directorio de root, donde solo él puede leerla:</p>
<pre class="code">$ sudo find / -xdev -user user1 -type f -print0 | sudo tar --null -czf /root/user1.tar.gz -T -</pre>
<ul><li><code>-exec orden {} \\;</code> aplica la orden a cada fichero encontrado: <code>{}</code> se sustituye por el fichero y <code>\\;</code> marca el final (la barra evita que el shell interprete el punto y coma). Con <code>+</code> en vez de <code>\\;</code> se pasan todos de una vez.</li>
<li>Si olvidaste <code>-r</code>, ya no puedes buscar por nombre (<code>-user</code>): usa <code>-uid id</code>.</li>
<li>¿No recuerdas el UID? Mira con <code>ls -l</code> los ficheros de <code>/home/nombreusuario</code>: aparecerá el número.</li></ul>` },
 { k: 'demo', h: 'Lo que deja un userdel sin -r', setup: { run: ['useradd -m user1', 'touch /tmp/notas', 'chown user1 /tmp/notas'] }, cmds: ['sudo find / -xdev -user user1 -type f', 'sudo find / -xdev -user user1 -type f -print0 | sudo tar --null -czf /root/user1.tar.gz -T -', 'sudo tar -tzf /root/user1.tar.gz', 'sudo userdel user1', 'ls -l /tmp', 'ls /home', 'sudo find / -xdev -uid 1002 2>/dev/null'], notes: ['Sus ficheros: los de /etc/skel y uno en /tmp.', 'Copia comprimida en /root.', 'Contenido de la copia.', 'Sin -r…', '…/tmp/notas aparece con el número 1002: ya no hay nombre para ese UID.', 'Y su HOME sigue ahí.', 'Sin nombre, se buscan por UID.'] },
 { k: 'q', type: 'mc', q: 'Borraste una cuenta sin -r y quieres localizar sus ficheros con find. ¿Qué opción usas?', o: ['-uid seguido de su UID', '-user seguido de su nombre', '-name seguido de su nombre', '-group seguido de su nombre'], a: 0 },
 { k: 'q', type: 'tf', q: '<code>userdel -r</code> solo borra del HOME los ficheros que pertenecen al usuario eliminado.', a: false, e: '<p>Borra el HOME completo, incluidos ficheros de otros usuarios.</p>' },
 { k: 'q', type: 'order', q: 'Ordena el proceso para eliminar a user1 conservando su trabajo.', items: ['localizar sus ficheros con find -user user1', 'empaquetarlos con tar en /root', 'borrar sus ficheros fuera del HOME (por ejemplo, en /tmp)', 'userdel -r user1'] },
 { k: 'q', type: 'fill', q: 'En <code>find /tmp -user user1 -exec rm {} \\;</code>:', blanks: [{ l: '¿Qué sustituye {}?', a: ['cada fichero', 'el fichero', 'cada fichero encontrado', 'el fichero encontrado', 'el nombre del fichero'], s: 'cada fichero encontrado' }, { l: '¿Para qué es la barra antes del punto y coma?', a: ['para que no lo interprete el shell', 'escapar el punto y coma', 'para escapar el punto y coma', 'que no lo interprete el shell', 'escaparlo'], s: 'para que el shell no interprete el punto y coma' }] },
 { k: 'term', task: 'Ejercicio 4: elimina <b>por completo</b> la cuenta <code>user1</code> (HOME en /home/user1 y algunos ficheros en /tmp), haciendo antes una copia de seguridad de todos sus ficheros en <code>/root/user1.tar.gz</code>.', setup: { run: ['useradd -m user1', 'touch /tmp/notas_user1', 'chown user1 /tmp/notas_user1', 'touch /home/user1/tfg.txt', 'chown user1 /home/user1/tfg.txt'] }, checks: [{ t: 'data', p: '/root/user1.tar.gz', re: 'notas_user1', l: 'La copia incluye el fichero de /tmp' }, { t: 'data', p: '/root/user1.tar.gz', re: 'tfg\\.txt', l: 'La copia incluye los ficheros del HOME' }, { t: 'missing', p: '/tmp/notas_user1', l: 'Ya no queda nada suyo en /tmp' }, { t: 'noacct', n: 'user1', l: 'La cuenta no existe' }, { t: 'missing', p: '/home/user1', l: 'Su HOME ha desaparecido' }], hint: 'find -user … -print0 | tar --null -czf … -T -; find /tmp -user user1 -exec rm {} \\; ; userdel -r.', sol: ['sudo find / -xdev -user user1 -type f -print0 | sudo tar --null -czf /root/user1.tar.gz -T -', 'sudo find /tmp -user user1 -exec rm {} \\;', 'sudo userdel -r user1'] },
 { k: 'trap', b: 'Haz la copia <b>antes</b> de borrar: después de userdel ya no existe el nombre y <code>find -user user1</code> no encuentra nada (habría que usar <code>-uid</code>).' },
 { k: 'recap', points: ['userdel nombre: borra la cuenta, no sus ficheros.', '-r: borra HOME completo (incluso ficheros ajenos dentro) y correo · -f: aunque esté conectado o comparta HOME.', 'Copia: sudo find / -xdev -user u -type f -print0 | sudo tar --null -czf /root/u.tar.gz -T -', '-exec orden {} \\; ({} = cada fichero; \\; fin; + = todos de una vez).', 'Si olvidaste -r: find -uid id; el UID se ve con ls -l en su antiguo HOME.'], feyn: 'Explica por qué hay que hacer la copia de seguridad antes del userdel y no después.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-10', title: 'su y sudo', min: 10, steps: [
 { k: 'predict', type: 'mc', q: 'Estás en /home/alumno y ejecutas <code>su alumno2</code>. ¿En qué directorio quedas?', o: ['En /home/alumno', 'En /home/alumno2', 'En /', 'En /root'], a: 0 },
 { k: 'learn', h: 'su: switch user', b: `
<p><code>su</code> no es un diminutivo de sudo: son órdenes totalmente distintas. <b>su</b> = <i>Switch User</i>: cambia de usuario sin cerrar la sesión.</p>
<pre class="code">alumno@so-lab01:~$ su alumno2
Contraseña:
alumno2@so-lab01:/home/alumno$ pwd
/home/alumno
alumno2@so-lab01:/home/alumno$ echo $HOME
/home/alumno2</pre>
<ul><li>Pide la contraseña <b>del usuario al que cambias</b>.</li>
<li>Cambia algunas variables (<b>HOME, SHELL, USER y LOGNAME</b>) pero <b>no el directorio de trabajo</b> ni las demás. Importante al hacerse root.</li>
<li><code>su - alumno2</code> (con guion): cambia también a su HOME y al resto de su entorno.</li></ul>` },
 { k: 'learn', h: 'sudo: superuser do', b: `
<p><code>sudo</code> (<i>superuser do</i> o <i>substitute user do</i>) permite ejecutar acciones con los privilegios de root de forma segura. Está en <code>/usr/bin</code>.</p>
<ul><li>Ubuntu trae <b>desactivada la cuenta root</b>. Los miembros del grupo <b>sudo</b> obtienen permisos de root con sudo. El usuario que instaló Ubuntu está en ese grupo.</li>
<li>El acceso lo decide <code>/etc/sudoers</code>, que se edita con <b>visudo</b> (mejor añadir ficheros en /etc/sudoers.d/).</li></ul>
<div class="tbl"><table><tr><th>Línea de sudoers</th><th>Significado</th></tr>
<tr><td><code>root ALL=(ALL:ALL) ALL</code></td><td>root puede ejecutar cualquier orden</td></tr>
<tr><td><code>%admin ALL=(ALL) ALL</code></td><td><b>%</b> = grupo. El grupo admin ya no existe en Ubuntu: la línea se conserva por compatibilidad</td></tr>
<tr><td><code>%sudo ALL=(ALL:ALL) ALL</code></td><td>los del grupo sudo pueden ejecutar cualquier orden</td></tr>
<tr><td><code>@includedir /etc/sudoers.d</code></td><td>lee también los ficheros de ese directorio</td></tr>
<tr><td><code>#…</code></td><td>comentario</td></tr></table></div>` },
 { k: 'learn', h: 'Hacerse root, y volver', b: `
<ul><li>Lo mejor en Ubuntu: <code>sudo orden</code> en cada orden. La contraseña se recuerda <b>15 minutos</b>.</li>
<li>Para muchas órdenes seguidas: <code>sudo -i</code> (login como root: va a /root, indicador <b>#</b>). Mejor que entrar con la cuenta root. Se sale con <code>exit</code> («cerrar sesión»).</li>
<li><code>sudo -s</code>: intérprete de root sin cambiar de directorio.</li>
<li>su puede dejar <b>abierta indefinidamente</b> una shell de root: peligro. sudo lo limita.</li>
<li>Activar root: <code>sudo passwd root</code> (o <code>sudo -u root passwd</code>); después <code>su -</code> entra como root.</li>
<li>Para que solo valga la contraseña de root habría que comentar en sudoers la línea <code>%sudo ALL=(ALL:ALL) ALL</code>. Las aplicaciones gráficas usan <b>PolicyKit</b>.</li>
<li>Volver a bloquear root: <code>sudo passwd -dl root</code>.</li></ul>` },
 { k: 'demo', h: 'su, su -, sudo -s y sudo -i', cmds: ['whoami', 'su alumno2', 'pwd', 'echo $HOME', 'exit', 'su - alumno2', 'pwd', 'sudo ls', 'exit', 'sudo -s', 'pwd', 'exit', 'sudo -i', 'pwd', 'exit', 'su -'], notes: ['', 'Cambias a alumno2…', '…pero sigues en /home/alumno…', '…aunque HOME ya es el suyo.', '', 'Con guion…', '…vas a su HOME.', 'alumno2 no está en el grupo sudo.', '', 'Indicador # sin cambiar de directorio.', '', '', 'Login de root: a /root.', '', '«cerrar sesión».', 'root está bloqueado: Fallo de autenticación.'] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['su alumno2', 'cambia de usuario sin cambiar de directorio'], ['su - alumno2', 'cambia de usuario y a su entorno y HOME'], ['sudo orden', 'una orden con privilegios de root'], ['sudo -i', 'intérprete de root con login (va a /root)'], ['sudo -s', 'intérprete de root sin cambiar de directorio']] },
 { k: 'q', type: 'mc', q: 'En /etc/sudoers, ¿qué indica el símbolo % en <code>%sudo ALL=(ALL:ALL) ALL</code>?', o: ['Que sudo es un grupo', 'Que es un comentario', 'Que es un alias de orden', 'Que se lee de otro fichero'], a: 0 },
 { k: 'q', type: 'tf', q: 'Tras teclear la contraseña con sudo, Ubuntu no la vuelve a pedir durante 15 minutos.', a: true },
 { k: 'q', type: 'mc', q: 'Con <code>su alumno2</code>, ¿qué variables cambian?', o: ['HOME, SHELL, USER y LOGNAME', 'Todas, también el directorio de trabajo (PWD)', 'Ninguna: solo cambia el UID', 'Solo USER'], a: 0 },
 { k: 'term', task: 'Activa la cuenta root dándole contraseña, entra como root con <code>su -</code> y comprueba quién eres, vuelve a tu usuario y deja root bloqueado otra vez.', setup: {}, checks: [{ t: 'cmd', re: 'passwd root$|^sudo -u root passwd$', l: 'Has dado contraseña a root' }, { t: 'out', re: '^root$', l: 'whoami dijo root' }, { t: 'user', v: 'alumno', l: 'Has vuelto a alumno' }, { t: 'acct', n: 'root', f: { locked: true }, l: 'root bloqueado de nuevo' }], hint: 'sudo passwd root; su -; whoami; exit; sudo passwd -dl root.', sol: ['sudo passwd root', 'su -', 'whoami', 'exit', 'sudo passwd -dl root'] },
 { k: 'term', task: 'Cámbiate a <code>alumno2</code> conservando tu directorio de trabajo y comprueba su HOME; vuelve, y entra después como alumno2 con <b>su entorno completo</b> (acabando en su HOME).', setup: {}, checks: [{ t: 'cmd', re: '^su alumno2$', l: 'su sin guion' }, { t: 'out', re: '^/home/alumno2$', l: 'Has visto el HOME de alumno2' }, { t: 'cmd', re: '^su - alumno2$', l: 'su con guion' }, { t: 'cwd', p: '/home/alumno2', l: 'Estás en /home/alumno2' }, { t: 'user', v: 'alumno2', l: 'Eres alumno2' }], hint: 'echo $HOME muestra el HOME; exit para volver.', sol: ['su alumno2', 'echo $HOME', 'exit', 'su - alumno2'] },
 { k: 'trap', b: '<code>su</code> pide la contraseña del usuario <b>destino</b> (la de root para hacerse root, y root está bloqueado en Ubuntu). <code>sudo</code> pide la <b>tuya</b> y exige que estés en el grupo sudo.' },
 { k: 'recap', points: ['su = switch user: pide la contraseña del destino; cambia HOME, SHELL, USER y LOGNAME, no el directorio. su - cambia también de entorno y HOME.', 'sudo = superuser do: tu contraseña, grupo sudo, /etc/sudoers (visudo). Se recuerda 15 min.', 'sudoers: root ALL=(ALL:ALL) ALL · %grupo · %sudo ALL=(ALL:ALL) ALL · @includedir /etc/sudoers.d.', 'sudo -i: login de root (/root, #); sudo -s: root sin cambiar de directorio; exit para volver.', 'Activar root: sudo passwd root, luego su -. Bloquear: sudo passwd -dl root.'], feyn: 'Explica por qué Ubuntu prefiere sudo a tener una cuenta root con contraseña.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l6-11', title: 'Gestionar grupos', min: 11, steps: [
 { k: 'predict', type: 'mc', q: 'Intentas borrar con groupdel un grupo que es el primario de un usuario. ¿Qué pasa?', o: ['Da error y no lo borra', 'Lo borra y el usuario queda sin grupo', 'Borra también al usuario', 'Lo borra y asigna users'], a: 0 },
 { k: 'learn', h: 'groupadd y groupmod', b: `
<p>Las órdenes de grupos se parecen a las de usuarios. Necesitan root o sudo.</p>
<pre class="code">groupadd [-g GID [-o]] [-r] nombregrupo
groupmod [-g GID [-o]] [-n nuevonombre] nombregrupo</pre>
<ul><li><code>groupadd -g GID</code>: GID concreto. Sin él, el siguiente libre mayor que GID_MIN. Si el GID ya existe, error; <code>-o</code> (solo con -g) fuerza repetirlo: un grupo con varios nombres.</li>
<li><code>groupadd -r</code>: grupo de sistema, GID menor que GID_MIN.</li>
<li>Normalmente no hace falta ninguna opción: <code>sudo groupadd proyecto1</code>.</li>
<li><code>groupmod -g 800 administradores</code>: cambia el GID (error si ya existe; -o fuerza, pero es <b>peligroso</b>: colisión de GID y problemas de permisos).</li>
<li><code>groupmod -n programacion desarrollo</code>: renombra el grupo desarrollo a programacion.</li></ul>` },
 { k: 'learn', h: 'Añadir y quitar miembros', b: `
<p>Con <code>usermod -G grp1,grp2,grp3 usuario1</code> el usuario queda en esos grupos y <b>sale de los demás</b>: escribe todos. Para ver sus grupos: <code>groups usuario</code> o <code>/etc/group</code>.</p>
<pre class="code">$ groups alumno
alumno : alumno adm cdrom sudo dip plugdev users</pre>
<p>Ojo: <code>cat /etc/group | grep alumno</code> también muestra la línea <code>alumno2:x:1001:</code>, porque grep busca el texto en cualquier parte.</p>
<p>Muchos administradores prefieren <code>gpasswd</code>: añade usuarios sin escribir todos sus grupos, menos propenso a errores.</p>
<pre class="code">gpasswd [-a usuario] [-d usuario] [-R] [-r] [-A usuario1[,…]] [-M usuario1[,…]] grupo</pre>
<div class="tbl"><table><tr><th>Opción</th><th>Efecto</th></tr>
<tr><td><code>-a</code></td><td>añade un miembro dejando los demás igual (preferible a usermod -G)</td></tr>
<tr><td><code>-d</code></td><td>quita un miembro</td></tr>
<tr><td><code>-R</code></td><td>impide usar newgrp en este grupo</td></tr>
<tr><td><code>-r</code></td><td>elimina la contraseña del grupo</td></tr>
<tr><td><code>-A</code></td><td><b>sustituye</b> la lista de administradores (pueden añadir y quitar miembros y cambiar la contraseña)</td></tr>
<tr><td><code>-M</code></td><td><b>sustituye</b> la lista de miembros</td></tr>
<tr><td>sin opciones</td><td>cambia la contraseña del grupo</td></tr></table></div>
<p>La contraseña de grupo afecta a <code>newgrp</code>: los miembros no la necesitan; a los no miembros se les pide. En Ubuntu moderno está prácticamente obsoleta.</p>` },
 { k: 'learn', h: 'groupdel', b: `
<pre class="code">groupdel nombregrupo</pre>
<ul><li>Si es el <b>grupo primario</b> de algún usuario, da error y no lo borra: antes hay que cambiar el primario de ese usuario.</li>
<li>Como con los usuarios, quedan ficheros con el GID antiguo: se buscan con <code>find / -gid 1000</code>.</li>
<li>Después: <b>reasignarlos</b> a otro grupo con chgrp (<code>sudo find / -gid 1000 -exec chgrp administradores {} \\;</code>) o <b>eliminarlos</b> si ya no hacen falta.</li></ul>` },
 { k: 'demo', h: 'Grupos en vivo', cmds: ['sudo groupadd proyecto1', 'grep proyecto1 /etc/group', 'sudo gpasswd -a alumno2 proyecto1', 'sudo gpasswd -a alumno proyecto1', 'grep proyecto1 /etc/group', 'sudo groupmod -n programacion proyecto1', 'sudo gpasswd -d alumno2 programacion', 'sudo groupdel alumno2', 'sudo groupdel programacion'], notes: ['', 'GID 1002, sin miembros.', '', '', 'Ahora tiene dos miembros.', 'Renombrado; los miembros se conservan.', '', 'Es el primario de alumno2: no se puede.', 'Este sí.'] },
 { k: 'q', type: 'mc', q: '¿Por qué se prefiere <code>gpasswd -a</code> a <code>usermod -G</code> para añadir a alguien a un grupo?', o: ['No hay que repetir los grupos que ya tiene', 'Porque gpasswd no necesita sudo', 'Porque también crea el grupo si no existe', 'Porque además cambia el grupo primario'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['groupadd -r', 'grupo de sistema (GID < GID_MIN)'], ['groupmod -n', 'renombrar el grupo'], ['gpasswd -A', 'sustituir los administradores del grupo'], ['gpasswd -M', 'sustituir los miembros'], ['gpasswd -R', 'impedir newgrp en el grupo']] },
 { k: 'q', type: 'tf', q: 'La opción -o de groupadd se puede usar sola para crear un grupo duplicado.', a: false, e: '<p>Solo se puede usar junto con -g.</p>' },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que añade a <code>alumno2</code> al grupo <code>proyecto1</code> con gpasswd.', a: ['sudo gpasswd -a alumno2 proyecto1'], s: 'sudo gpasswd -a alumno2 proyecto1' },
 { k: 'term', task: 'Crea el grupo <code>proyecto1</code>, añade a <code>alumno</code> y a <code>alumno2</code> con gpasswd, haz a alumno administrador del grupo y, por último, renómbralo a <code>proyecto</code>.', setup: {}, checks: [{ t: 'nogrp', g: 'proyecto1', l: 'Ya no existe proyecto1' }, { t: 'grp', g: 'proyecto', members: ['alumno', 'alumno2'], l: 'proyecto tiene a alumno y alumno2' }, { t: 'grp', g: 'proyecto', admins: ['alumno'], l: 'alumno es administrador del grupo' }], hint: 'groupadd; gpasswd -a (dos veces); gpasswd -A; groupmod -n nuevo viejo.', sol: ['sudo groupadd proyecto1', 'sudo gpasswd -a alumno proyecto1', 'sudo gpasswd -a alumno2 proyecto1', 'sudo gpasswd -A alumno proyecto1', 'sudo groupmod -n proyecto proyecto1'] },
 { k: 'term', task: 'Elimina el grupo <code>practicas</code>. Es el grupo primario de <code>becario</code>: antes cámbialo al grupo <code>users</code>, y reasigna también al grupo users el fichero <code>/srv/informe</code>, que conserva el GID de practicas (1002).', setup: { run: ['groupadd practicas', 'useradd -m -g practicas becario', 'mkdir /srv', 'touch /srv/informe', 'chgrp practicas /srv/informe'] }, checks: [{ t: 'nogrp', g: 'practicas', l: 'El grupo practicas no existe' }, { t: 'acct', n: 'becario', f: { group: 'users' }, l: 'becario tiene users como primario' }, { t: 'fgroup', p: '/srv/informe', g: 'users', l: '/srv/informe es del grupo users' }], hint: 'usermod -g users becario; find / -gid 1002 -exec chgrp users {} \\; ; groupdel practicas.', sol: ['sudo usermod -g users becario', 'sudo find / -gid 1002 -exec chgrp users {} \\; 2>/dev/null', 'sudo groupdel practicas'] },
 { k: 'trap', b: 'Ejercicio 9 de la práctica: si se pudiera borrar el grupo primario de un usuario, ese usuario se quedaría <b>sin ningún grupo</b> y <b>no podría hacer login</b>; además sus ficheros quedarían con un GID sin nombre. Por eso groupdel lo impide.' },
 { k: 'recap', points: ['groupadd [-g GID [-o]] [-r] grupo; -o solo con -g.', 'groupmod -g nuevoGID (-o peligroso) · -n nuevo viejo.', 'usermod -G sustituye; gpasswd -a añade (preferible) · -d quita · -A admins · -M miembros · -R sin newgrp · -r sin contraseña.', 'groups usuario o /etc/group para ver grupos (cuidado: grep encuentra alumno2 al buscar alumno).', 'groupdel falla si es primario de alguien. Luego find / -gid N y chgrp o borrar.'], feyn: 'Explica qué pasaría si se pudiera borrar el grupo primario de un usuario (ejercicio 9).' }
]}
],
/* ---------------------------------------------------------------- */
bossQs: [
 { id: 'b6-1', ref: 'l6-1', q: '¿Qué orden de creación de cuentas rechaza el nombre <code>45u</code> en Ubuntu 24.04?', o: ['adduser', 'useradd', 'usermod', 'Ninguna'], a: 0 },
 { id: 'b6-2', ref: 'l6-2', q: 'Un usuario debe pertenecer como mínimo a:', o: ['Su grupo primario', 'El grupo sudo', 'El grupo users (GID 100)', 'Ningún grupo'], a: 0 },
 { id: 'b6-3', ref: 'l6-2', q: '<code>newgrp adm</code> sirve para:', o: ['Abrir un shell cuyos ficheros nuevos son del grupo adm', 'Crear el grupo adm si todavía no existe', 'Añadirte de forma permanente al grupo adm', 'Cambiar el grupo de todos tus ficheros a adm'], a: 0 },
 { id: 'b6-4', ref: 'l6-3', q: 'Rango de UID que usa Ubuntu para las cuentas de sistema creadas por paquetes o useradd -r:', o: ['100 a 999', '0 a 99', '1000 a 60000', '60000 en adelante'], a: 0 },
 { id: 'b6-5', ref: 'l6-3', q: 'Los valores UID_MIN, UID_MAX, GID_MIN y GID_MAX están en:', o: ['/etc/login.defs', '/etc/default/useradd', '/etc/passwd', '/etc/shadow'], a: 0 },
 { id: 'b6-6', ref: 'l6-4', q: '¿Cuántos campos tiene una línea de /etc/passwd?', o: ['7', '9', '4', '5'], a: 0 },
 { id: 'b6-7', ref: 'l6-4', q: 'El quinto campo de /etc/passwd se llama:', o: ['Gecos', 'Shell', 'Home', 'Shadow'], a: 0 },
 { id: 'b6-8', ref: 'l6-5', q: '¿Cuántos campos tiene una línea de /etc/shadow?', o: ['9', '7', '4', '8'], a: 0 },
 { id: 'b6-9', ref: 'l6-5', q: 'En /etc/shadow, el tercer campo se expresa como:', o: ['Días desde el 01/01/1970', 'Fecha AAAA-MM-DD', 'Segundos desde 1970', 'Días hasta que caduque'], a: 0 },
 { id: 'b6-10', ref: 'l6-5', q: 'Cada vez que abres una terminal nueva se ejecuta:', o: ['~/.bashrc', '~/.profile', '~/.bash_logout', '/etc/skel'], a: 0 },
 { id: 'b6-11', ref: 'l6-6', q: 'En Ubuntu, <code>sudo useradd pepe</code> sin opciones le pone como intérprete:', o: ['/bin/sh', '/bin/bash', '/usr/sbin/nologin', '/bin/false'], a: 0 },
 { id: 'b6-12', ref: 'l6-6', q: 'La opción de useradd que crea el directorio personal copiando /etc/skel es:', o: ['-m', '-M', '-d', '-k'], a: 0 },
 { id: 'b6-13', ref: 'l6-6', q: 'Con <code>useradd -N</code> el usuario recibe como grupo:', o: ['users (100)', 'Uno nuevo con su nombre', 'root', 'nogroup'], a: 0 },
 { id: 'b6-14', ref: 'l6-7', q: 'Después de <code>sudo passwd -l pepe</code>, en /etc/shadow:', o: ['La contraseña cifrada empieza por !', 'El campo de la contraseña queda vacío', 'Aparece un * en lugar de la contraseña', 'El campo 8 (caducidad) pasa a valer 0'], a: 0 },
 { id: 'b6-15', ref: 'l6-7', q: 'Salida de <code>passwd -S</code> para una cuenta sin contraseña:', o: ['NP', 'L', 'P', 'NL'], a: 0 },
 { id: 'b6-16', ref: 'l6-8', q: '<code>sudo usermod -G grp1,grp2 usuario1</code>:', o: ['Deja a usuario1 solo en grp1 y grp2 como secundarios', 'Añade grp1 y grp2 a los grupos que ya tenía', 'Cambia su grupo primario a grp1 y añade grp2', 'Crea los grupos grp1 y grp2 y lo mete en ellos'], a: 0 },
 { id: 'b6-17', ref: 'l6-8', q: 'El valor por defecto de días máximos entre cambios de contraseña (chage -M) es:', o: ['99999', '0', '36500', '7'], a: 0 },
 { id: 'b6-18', ref: 'l6-9', q: 'Para eliminar la cuenta y su directorio personal:', o: ['sudo userdel -r usuario', 'sudo userdel usuario', 'sudo userdel -f usuario', 'sudo deluser -h usuario'], a: 0 },
 { id: 'b6-19', ref: 'l6-10', q: 'Diferencia entre <code>su alumno2</code> y <code>su - alumno2</code>:', o: ['Con guion también cambia al entorno y al HOME de alumno2', 'Sin guion no pide la contraseña de alumno2', 'Con guion la orden se ejecuta como root', 'Ninguna: el guion solo es opcional'], a: 0 },
 { id: 'b6-20', ref: 'l6-11', q: 'groupdel da error cuando el grupo:', o: ['Es el grupo primario de algún usuario', 'Todavía tiene miembros secundarios', 'Tiene una contraseña de grupo puesta', 'Tiene un GID mayor que 1000'], a: 0 }
],
practice: [
 { id: 'p6-1', ref: 'l6-1', type: 'mc', q: 'Según la práctica, ¿cuándo se debe usar root?', o: ['Solo cuando haga falta, y volver al usuario normal', 'Siempre, para no tener problemas de permisos', 'Nunca: en Ubuntu está prohibido usar root', 'Solo cuando trabajas en modo gráfico'], a: 0 },
 { id: 'p6-2', ref: 'l6-1', type: 'multi', q: '¿Qué tipos de cuentas existen además de las de las personas?', o: ['Cuentas de servicio para ejecutar programas', 'Cuentas del sistema para ficheros y procesos del sistema', 'Cuentas de administrador y raíz', 'Cuentas de grupo, compartidas por varios para iniciar sesión'], a: [0, 1, 2] },
 { id: 'p6-3', ref: 'l6-1', type: 'tf', q: 'En Ubuntu 26.04, sudo muestra un asterisco por cada carácter de la contraseña.', a: true, e: '<p>Usa sudo-rs. En 24.04 (la del aula) no se ve nada.</p>' },
 { id: 'p6-4', ref: 'l6-2', type: 'mc', q: 'En Ubuntu, al crear el usuario alumno, su grupo primario por defecto es:', o: ['Un grupo llamado alumno', 'users (GID 100)', 'sudo, para administrar', 'adm, el de los registros'], a: 0 },
 { id: 'p6-5', ref: 'l6-2', type: 'mc', q: 'Pides <code>newgrp proyecto</code> y no perteneces a proyecto. El sistema:', o: ['Te pide la contraseña del grupo', 'Te añade al grupo', 'Ignora la orden', 'Te pide la contraseña de root'], a: 0 },
 { id: 'p6-6', ref: 'l6-2', type: 'fill', q: 'Completa.', blanks: [{ l: 'Fichero donde se guarda qué usuarios pertenecen a cada grupo', a: ['/etc/group'], s: '/etc/group' }, { l: 'Orden para salir del intérprete que abrió newgrp', a: ['exit'], s: 'exit' }] },
 { id: 'p6-7', ref: 'l6-3', type: 'mc', q: 'Los usuarios especiales como bin, daemon, www-data o proxy:', o: ['No tienen contraseña y no sirven para iniciar sesión', 'Tienen todos los privilegios de root', 'Son los primeros usuarios humanos del sistema', 'Tienen siempre un UID mayor que 1000'], a: 0 },
 { id: 'p6-8', ref: 'l6-3', type: 'tf', q: 'Es preferible referirse a usuarios y grupos por su número, porque los nombres cambian entre distribuciones.', a: false, e: '<p>Al revés: los nombres son iguales; los números de sistema varían.</p>' },
 { id: 'p6-9', ref: 'l6-3', type: 'cmd', q: 'Escribe la orden que muestra el UID, el GID y los grupos de <code>alumno2</code>.', a: ['id alumno2'], s: 'id alumno2' },
 { id: 'p6-10', ref: 'l6-3', type: 'mc', q: '¿Qué riesgo tiene reutilizar el UID de una cuenta borrada?', o: ['Que los ficheros que dejó pasen a ser del nuevo usuario', 'Que el nuevo usuario no pueda iniciar sesión', 'Que se corrompa el fichero /etc/passwd', 'Ninguno: el sistema lo impide'], a: 0 },
 { id: 'p6-11', ref: 'l6-4', type: 'fill', q: 'Interpreta <code>jgarcia:x:1005:100:Juan García:/home/jgarcia:/bin/bash</code>.', blanks: [{ l: 'UID', a: ['1005'], s: '1005' }, { l: 'GID del grupo primario', a: ['100'], s: '100 (users)' }, { l: 'Intérprete', a: ['/bin/bash', 'bash'], s: '/bin/bash' }] },
 { id: 'p6-12', ref: 'l6-4', type: 'mc', q: 'Gecos viene de:', o: ['GCOS, sistemas operativos de General Electric (1962)', 'GNU Common Operating System, del proyecto GNU', 'Group Configuration Options de /etc/group', 'Generic Encrypted Code, por la contraseña'], a: 0 },
 { id: 'p6-13', ref: 'l6-4', type: 'mc', q: '<code>alumno:x:1000:</code> en /etc/group tiene vacía la lista de miembros porque:', o: ['alumno lo tiene como primario y esos no se listan', 'Nadie pertenece todavía a ese grupo', 'El grupo está bloqueado y no admite miembros', 'Es un error del fichero que hay que corregir'], a: 0 },
 { id: 'p6-14', ref: 'l6-4', type: 'cmd', q: 'Escribe una orden que muestre los intérpretes permitidos en el sistema.', a: ['cat /etc/shells', 'less /etc/shells', 'more /etc/shells'], s: 'cat /etc/shells' },
 { id: 'p6-15', ref: 'l6-5', type: 'fill', q: 'Interpreta la línea de /etc/shadow <code>ana:$y$j9T$Qm…:20729:5:30:10:3::</code>.', blanks: [{ l: 'Días mínimos entre cambios', a: ['5'], s: '5' }, { l: 'Días máximos', a: ['30'], s: '30' }, { l: 'Días de aviso', a: ['10'], s: '10' }, { l: 'Días de inactividad', a: ['3'], s: '3' }] },
 { id: 'p6-16', ref: 'l6-5', type: 'mc', q: '¿Quién puede leer /etc/shadow?', o: ['root y el grupo shadow', 'Todos los usuarios', 'Solo el propietario de cada línea', 'Nadie, ni siquiera root'], a: 0 },
 { id: 'p6-17', ref: 'l6-5', type: 'mc', q: '¿Qué contiene el tercer campo de /etc/gshadow?', o: ['Los administradores del grupo', 'Los miembros secundarios', 'El GID del grupo', 'La contraseña cifrada'], a: 0 },
 { id: 'p6-18', ref: 'l6-5', type: 'multi', q: '¿Qué ficheros hay en /etc/skel en Ubuntu?', o: ['.bashrc', '.profile', '.bash_logout', '.bash_profile', '.login'], a: [0, 1, 2] },
 { id: 'p6-19', ref: 'l6-6', type: 'mc', q: 'Te piden una cuenta temporal para un becario que acaba el 30 de junio de 2027. ¿Qué opción de useradd usas?', o: ['-e 2027-06-30', '-f 2027-06-30', '-d 2027-06-30', '-E 2027-06-30'], a: 0, mono: true },
 { id: 'p6-20', ref: 'l6-6', type: 'mc', q: 'Por qué no conviene usar <code>useradd -p</code>:', o: ['Exige la contraseña ya cifrada; mejor passwd después', 'Porque no funciona en Ubuntu', 'Porque deja la contraseña visible en /etc/passwd', 'Porque bloquea la cuenta'], a: 0 },
 { id: 'p6-21', ref: 'l6-6', type: 'tf', q: 'adduser es un guion de Perl que usa useradd por debajo y crea el HOME automáticamente.', a: true },
 { id: 'p6-22', ref: 'l6-6', type: 'cmd', q: 'Escribe la orden que crea una cuenta de sistema llamada <code>backupd</code> (UID menor que UID_MIN).', a: ['sudo useradd -r backupd', 'sudo useradd -r -M backupd', 'sudo useradd -M -r backupd', 'sudo useradd -rM backupd'], s: 'sudo useradd -r backupd' },
 { id: 'p6-23', ref: 'l6-6', type: 'mc', q: 'Por seguridad, ¿qué debes buscar de vez en cuando en /etc/passwd?', o: ['Cuentas sospechosas con UID 0', 'Cuentas con /bin/bash como shell', 'Cuentas sin comentario Gecos', 'Cuentas con GID 100 (users)'], a: 0 },
 { id: 'p6-24', ref: 'l6-7', type: 'order', q: 'Ordena los pasos para dejar operativa una cuenta nueva creada con useradd.', items: ['sudo useradd -m -s /bin/bash pepe', 'sudo passwd pepe', 'su pepe'] },
 { id: 'p6-25', ref: 'l6-7', type: 'mc', q: '¿Qué orden vuelve a bloquear la cuenta root en Ubuntu, según la práctica?', o: ['sudo passwd -dl root', 'sudo passwd -u root', 'sudo userdel root', 'sudo passwd -S root'], a: 0, mono: true },
 { id: 'p6-26', ref: 'l6-7', type: 'multi', q: '¿Qué opciones de passwd puede usar un usuario normal sobre su propia cuenta?', o: ['passwd (sin opciones)', 'passwd -S (ver estado)', 'passwd -l (bloquear)', 'passwd -d (quitar contraseña)', 'passwd -u (desbloquear)'], a: [0, 1] },
 { id: 'p6-27', ref: 'l6-8', type: 'mc', q: 'Tras <code>sudo usermod -u 2000 pepe</code>, los ficheros de pepe en /tmp:', o: ['Conservan el UID antiguo; hay que usar find y chown', 'Cambian solos al nuevo UID 2000', 'Se borran porque su dueño ya no existe', 'Pasan a ser de root automáticamente'], a: 0 },
 { id: 'p6-28', ref: 'l6-8', type: 'cmd', q: 'Escribe la orden que hace que la contraseña de <code>pepe</code> deba cambiarse al menos cada 30 días.', a: ['sudo chage -M 30 pepe'], s: 'sudo chage -M 30 pepe' },
 { id: 'p6-29', ref: 'l6-8', type: 'mc', q: '¿Qué orden conviene ejecutar antes de modificar una cuenta?', o: ['who, para ver si el usuario está conectado', 'id, para ver su UID y todos sus grupos', 'passwd -S, para ver si la cuenta está bloqueada', 'groups, para listar los grupos a los que pertenece'], a: 0 },
 { id: 'p6-30', ref: 'l6-8', type: 'tf', q: 'Un usuario normal puede ejecutar <code>chage -l</code> sobre su propia cuenta.', a: true },
 { id: 'p6-31', ref: 'l6-9', type: 'mc', q: 'En <code>find … -print0 | tar --null -czf /root/user1.tar.gz -T -</code>, el último <code>-</code> indica que tar:', o: ['Lee la lista de ficheros de su entrada estándar', 'Borra los ficheros después de copiarlos', 'Comprime en el directorio actual, no en /root', 'Ignora los errores de permisos al leer'], a: 0 },
 { id: 'p6-32', ref: 'l6-9', type: 'mc', q: 'La opción -f de userdel:', o: ['Fuerza el borrado aunque el usuario esté conectado', 'Borra también el directorio personal (HOME)', 'Hace una copia de seguridad antes de borrar', 'Borra solo el grupo primario del usuario'], a: 0 },
 { id: 'p6-33', ref: 'l6-10', type: 'mc', q: '¿Qué orden usa Ubuntu para administrar en vez de entrar como root?', o: ['sudo', 'su', 'root', 'admin'], a: 0 },
 { id: 'p6-34', ref: 'l6-10', type: 'match', q: 'Empareja cada línea de /etc/sudoers.', pairs: [['root ALL=(ALL:ALL) ALL', 'root sin límites'], ['%sudo ALL=(ALL:ALL) ALL', 'el grupo sudo puede ejecutar cualquier orden'], ['%admin ALL=(ALL) ALL', 'grupo que ya no existe en Ubuntu'], ['@includedir /etc/sudoers.d', 'lee también ese directorio']] },
 { id: 'p6-35', ref: 'l6-6', type: 'term', task: 'Ejercicio 2: crea con <code>useradd</code> <b>sin opciones</b> la cuenta <code>prueba</code> y comprueba en /etc/passwd qué intérprete y HOME le ha puesto según /etc/default/useradd; comprueba también si existe su directorio.', setup: {}, checks: [{ t: 'acct', n: 'prueba', f: { shell: '/bin/sh', home: '/home/prueba' }, l: 'prueba creada con los valores por defecto' }, { t: 'out', re: '^prueba:x:', l: 'Has visto su línea de /etc/passwd' }, { t: 'cmd', re: '^ls( -[a-z]+)* /home', l: 'Has mirado /home' }], sol: ['sudo useradd prueba', 'grep prueba /etc/passwd', 'ls /home'], e: '<p>SHELL=/bin/sh en /etc/default/useradd y, sin -m, no hay directorio personal.</p>' },
 { id: 'p6-36', ref: 'l6-6', type: 'term', task: 'Crea la cuenta de sistema <code>backupd</code>: UID por debajo de 1000, sin directorio personal e intérprete <code>/usr/sbin/nologin</code>.', setup: {}, checks: [{ t: 'acct', n: 'backupd', f: { sys: true }, l: 'UID de sistema' }, { t: 'acct', n: 'backupd', f: { shell: '/usr/sbin/nologin' }, l: 'Intérprete nologin' }, { t: 'missing', p: '/home/backupd', l: 'Sin directorio personal' }], sol: ['sudo useradd -r -M -s /usr/sbin/nologin backupd'] },
 { id: 'p6-37', ref: 'l6-7', type: 'term', task: '<code>empleado1</code> ha olvidado su contraseña: ponle una nueva y obliga a que la cambie en su siguiente acceso.', setup: { run: ['useradd -m -s /bin/bash empleado1', 'passwd empleado1'] }, checks: [{ t: 'cmd', re: '^sudo passwd empleado1$', l: 'Le has puesto una contraseña nueva' }, { t: 'acct', n: 'empleado1', f: { last: 0 }, l: 'Debe cambiarla al entrar (último cambio = 0)' }], hint: 'chage -d 0 (o passwd -e).', sol: ['sudo passwd empleado1', 'sudo chage -d 0 empleado1'] },
 { id: 'p6-38', ref: 'l6-11', type: 'term', task: 'Ejercicio 5: averigua a qué grupos pertenece <code>alumno</code> de <b>tres</b> formas distintas: groups, id y /etc/group.', setup: {}, checks: [{ t: 'cmd', re: '^groups', l: 'Con groups' }, { t: 'cmd', re: '^id', l: 'Con id' }, { t: 'cmd', re: '/etc/group', l: 'Mirando /etc/group' }], sol: ['groups alumno', 'id alumno', 'grep alumno /etc/group'] },
 { id: 'p6-39', ref: 'l6-8', type: 'term', task: '<code>alumno2</code> ya está en el grupo dip. Añádelo también a <code>audio</code> y <code>video</code> <b>sin quitarle</b> dip.', setup: { run: ['gpasswd -a alumno2 dip'] }, checks: [{ t: 'acct', n: 'alumno2', f: { groups: ['audio', 'video', 'dip'] }, l: 'alumno2 en audio, video y dip' }], hint: '¡Cuidado con -G sin -a!', sol: ['sudo usermod -a -G audio,video alumno2'] },
 { id: 'p6-40', ref: 'l6-8', type: 'term', task: 'Cambia el UID de <code>alumno2</code> a 1500 y haz que <code>/tmp/apuntes</code>, que era suyo, siga siendo suyo.', setup: { run: ['touch /tmp/apuntes', 'chown alumno2 /tmp/apuntes'] }, checks: [{ t: 'acct', n: 'alumno2', f: { uid: 1500 }, l: 'alumno2 tiene UID 1500' }, { t: 'fuser', p: '/tmp/apuntes', u: 'alumno2', l: '/tmp/apuntes es de alumno2' }, { t: 'fuser', p: '/home/alumno2', u: 'alumno2', l: 'Su HOME sigue siendo suyo' }], hint: 'usermod -u y luego find / -xdev -uid 1001 -exec chown alumno2 {} +', sol: ['sudo usermod -u 1500 alumno2', 'sudo find / -xdev -uid 1001 -exec chown alumno2 {} +'] }
],
flash: [
 ['root', 'Administrador, UID 0. En Ubuntu está bloqueado (* en /etc/shadow): se administra con sudo.'],
 ['Nombres de usuario', 'letras, números, _ y . · sin espacios · hasta 32 · distingue mayúsculas · adduser exige empezar por letra'],
 ['Grupo primario', 'El que reciben los ficheros que creas. En Ubuntu se llama como el usuario. Sin grupo no hay login.'],
 ['newgrp grupo', 'Intérprete nuevo con ese grupo efectivo (exit vuelve). Si no eres miembro, pide la contraseña del grupo.'],
 ['Rangos de UID', '0 root · 0–99 sistema · 100–999 cuentas de sistema (Ubuntu) · 1000+ usuarios'],
 ['/etc/login.defs', 'UID_MIN 1000 · UID_MAX 60000 · GID_MIN · GID_MAX'],
 ['/etc/passwd (7)', 'nombre:x:UID:GID:Gecos:home:intérprete'],
 ['/etc/group (4)', 'nombre:x:GID:miembros (sin los que lo tienen como primario)'],
 ['/etc/shadow (9)', 'nombre:contraseña:último cambio:mín:máx:aviso:inactividad:caducidad:reservado'],
 ['! · * · $y$ · $6$', 'bloqueada · cuenta de servicio · yescrypt · SHA-512'],
 ['Ficheros de arranque', '.bashrc cada terminal · .profile/.bash_profile al login · .bash_logout al salir · /etc/skel se copia al crear'],
 ['useradd', '-c Gecos · -d HOME · -e caducidad · -f inactividad · -g primario · -G adicionales · -m HOME · -s intérprete · -u UID · -r sistema · -N users'],
 ['useradd frente a adduser', 'useradd estándar (intérprete /bin/sh, sin HOME sin -m) · adduser (Debian, Perl): pide contraseña y Gecos, crea HOME'],
 ['passwd', '-l bloquea · -u desbloquea · -d sin contraseña · -S estado (P, L, NP)'],
 ['usermod', '-d (-m mueve) · -G sustituye · -a -G añade · -l renombra · -L/-U · -u UID'],
 ['chage', '-l ver · -m mín · -M máx (99999) · -d último · -I inactividad · -E fecha · -W aviso (7)'],
 ['userdel', '-r borra HOME y correo · -f aunque esté conectado. Copia antes con find + tar.'],
 ['su frente a sudo', 'su: cambia de usuario (su - con entorno); contraseña del destino · sudo: orden como root; tu contraseña; grupo sudo; /etc/sudoers'],
 ['Grupos', 'groupadd [-g [-o]] [-r] · groupmod -g / -n · gpasswd -a -d -A -M -R -r · groupdel (no si es primario)']
],
cheat: `
<div class="panel"><h3>P06 · Ficheros de cuentas</h3><table><tr><td><code>/etc/passwd</code></td><td>nombre:x:UID:GID:Gecos:home:shell (7)</td></tr><tr><td><code>/etc/group</code></td><td>nombre:x:GID:miembros (4)</td></tr><tr><td><code>/etc/shadow</code></td><td>nombre:pw:últ:mín:máx:aviso:inact:caduca:res (9) · solo root y grupo shadow</td></tr><tr><td><code>/etc/gshadow</code></td><td>nombre:pw:admins:miembros (4)</td></tr><tr><td>pw</td><td>! bloqueada · * servicio · vacío sin pw · $y$ yescrypt · $6$ SHA-512</td></tr><tr><td>Fechas</td><td>días desde 1-1-1970 (20729 = 3-10-2026) · últ 0 = cambiarla al entrar</td></tr><tr><td><code>/etc/login.defs</code></td><td>UID_MIN 1000 · UID_MAX 60000 · GID_MIN/MAX</td></tr><tr><td>UID</td><td>0 root · 1–99 sistema · 100–999 sistema Ubuntu · 1000+ personas · no reutiliza huecos</td></tr><tr><td><code>/etc/skel</code></td><td>.bashrc · .profile · .bash_logout</td></tr></table></div>
<div class="panel"><h3>P06 · Órdenes</h3><table><tr><td><code>useradd -m -s /bin/bash -c "N" -g p -G a,b u</code></td><td>sin -m no hay HOME; intérprete por defecto /bin/sh; luego passwd</td></tr><tr><td><code>passwd [-l|-u|-d|-S] u</code></td><td>bloquea · desbloquea · sin pw · estado P/L/NP</td></tr><tr><td><code>usermod -a -G g u</code></td><td>añade (sin -a sustituye) · -l nuevo viejo · -d dir -m · -L/-U · -u UID</td></tr><tr><td><code>chage -l | -m | -M | -E | -W | -I | -d</code></td><td>caduca la pw = último + máx</td></tr><tr><td><code>userdel -r u</code></td><td>con HOME · antes: find -user + tar a /root</td></tr><tr><td><code>su [-] u</code> · <code>sudo -i | -s</code></td><td>contraseña del destino · la tuya (grupo sudo, 15 min)</td></tr><tr><td><code>groupadd · groupmod -n/-g · groupdel</code></td><td>groupdel no si es primario</td></tr><tr><td><code>gpasswd -a | -d | -A | -M g</code></td><td>añadir · quitar · admins · miembros</td></tr><tr><td><code>id · groups · who · newgrp</code></td><td>identidad · grupos · conectados · grupo efectivo</td></tr><tr><td><code>sudo passwd root</code> / <code>sudo passwd -dl root</code></td><td>activar / bloquear root</td></tr></table></div>`
});
