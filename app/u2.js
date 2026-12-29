/* u2.js — Práctica 02: Introducción al SO Linux */
(window.UNITS = window.UNITS || []).push({
id: 'u2', order: 2, n: 'P02', title: 'Introducción a Linux', bossKey: '2',
desc: 'Qué es Linux, cómo se escribe una orden, cómo crea procesos el shell (fork, exec, wait), comodines, redirecciones y tuberías.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l2-1', title: 'Entrar en Linux', min: 6, steps: [
 { k: 'predict', type: 'mc', q: 'Linux es «multiusuario». ¿Qué significa?', o: ['Varios usuarios pueden usar el sistema a la vez', 'Varios programas se ejecutan a la vez en la CPU', 'Funciona igual en varios ordenadores distintos', 'Tiene varias interfaces gráficas para elegir'], a: 0, e: '<p>Multi<b>usuario</b> habla de personas. Que varios <b>programas</b> se ejecuten a la vez es otra cosa: multi<b>proceso</b>.</p>' },
 { k: 'learn', h: 'De dónde sale UNIX (y Linux)', b: `
<p>En <b>1969</b>, Ken <b>Thompson</b> y Dennis <b>Ritchie</b> empezaron UNIX en los <b>laboratorios Bell</b>. Funcionó por primera vez en un ordenador <b>PDP-7 en 1970</b>.</p>
<ol><li>Primer hito: pasarlo del <b>PDP-7 al PDP-11</b>.</li><li>Siguiente hito: <b>reescribirlo en lenguaje C</b>. Hoy casi todos los UNIX están escritos en C.</li></ol>
<p>Linux hereda esa forma de trabajar y es:</p>
<div class="tbl"><table><tr><th>Adjetivo</th><th>Quiere decir</th></tr>
<tr><td><b>Multiproceso</b></td><td>en un instante dado se ejecutan varios procesos o programas a la vez</td></tr>
<tr><td><b>Multiusuario</b></td><td>muchos usuarios pueden estar usando el sistema a la vez</td></tr>
<tr><td><b>Interactivo</b></td><td>respondes y el sistema contesta al momento</td></tr></table></div>
<div class="mnemo"><b>Para recordarlo</b>«Thompson y Ritchie, 69-70: del 7 al 11 y luego a C».</div>` },
 { k: 'q', type: 'mc', q: 'Después de portar UNIX del PDP-7 al PDP-11, ¿cuál fue el siguiente hito importante?', o: ['Reescribirlo en lenguaje C', 'Añadirle interfaz gráfica', 'Hacerlo multiusuario', 'Reescribirlo en ensamblador'], a: 0, e: '<p>Por eso hoy casi todas las implementaciones de UNIX están escritas en C.</p>' },
 { k: 'learn', h: 'Identificarse: cuentas y credenciales', b: `
<p>Si muchos usuarios comparten el sistema, este tiene que saber <b>quién es quién</b>. Para eso existe la conexión (<b>login</b>) y la desconexión (<b>logout</b> o logoff).</p>
<div class="analogy"><b>Piénsalo así</b>La cuenta de usuario es tu ficha en una biblioteca: hay datos tuyos y una taquilla (tu carpeta). Las credenciales son el carné y el PIN que demuestran que eres tú.</div>
<ul><li><b>Cuenta de usuario</b>: información sobre el usuario + una carpeta en disco que es suya. La crea, modifica y elimina el <b>administrador del sistema</b>.</li>
<li><b>Credenciales</b> = <b>nombre de usuario (login)</b> + <b>contraseña (password)</b>. La contraseña no se ve mientras la escribes.</li>
<li>UNIX <b>distingue mayúsculas</b> (<i>case sensitive</i>): <code>Woody.Al</code> no es <code>woody.al</code>.</li>
<li>Al entrar ves un mensaje y el <b>prompt</b>: indica que el <b>intérprete de órdenes (shell)</b> espera órdenes. <code>$</code> es el de <b>bash</b> (Bourne Again Shell); <code>%</code> el de <b>tcsh</b>.</li>
<li><code>passwd</code> cambia tu contraseña: pide la actual y la nueva dos veces.</li></ul>` },
 { k: 'q', type: 'match', q: 'Empareja cada término con su significado.', pairs: [['login', 'nombre de usuario'], ['password', 'contraseña'], ['<code>$</code>', 'prompt de bash'], ['<code>%</code>', 'prompt de tcsh'], ['<code>passwd</code>', 'cambiar tu contraseña']] },
 { k: 'learn', h: 'Modo texto y modo gráfico', b: `
<p>Ubuntu puede arrancar de dos formas. systemd (el gestor que arranca los servicios) las llama <b>objetivos</b> (<i>targets</i>):</p>
<div class="tbl"><table><tr><th>Modo</th><th>Objetivo de systemd</th><th>Antiguo nivel de ejecución</th></tr>
<tr><td>Consola multiusuario con red, sin entorno gráfico</td><td><code>multi-user.target</code></td><td>runlevel <b>3</b></td></tr>
<tr><td>Gráfico (con escritorio)</td><td><code>graphical.target</code></td><td>runlevel <b>5</b></td></tr></table></div>
<ul><li>Los <i>runlevels</i> clásicos van del 0 al 6 y vienen de System V. <code>systemctl get-default</code> dice con cuál arranca tu equipo.</li>
<li><kbd>Ctrl+Alt+F3</kbd> pasa a una consola de texto; <kbd>Ctrl+Alt+F2</kbd> vuelve al escritorio. <kbd>Ctrl+Alt+T</kbd> abre un terminal (en Ubuntu 26.04 se llama Ptyxis).</li>
<li>Para salir: <code>exit</code>, <code>logout</code> o <kbd>Ctrl+D</kbd> (a veces desactivado para evitar salidas sin querer).</li></ul>
<div class="trap"><b>Trampa</b>La versión antigua de la práctica decía «modo 3» para consola y «modo 2» para gráfico. Con runlevels: consola = 3, gráfico = 5.</div>` },
 { k: 'demo', h: 'Pruébalo: ¿quién soy y dónde estoy?', cmds: ['whoami', 'hostname', 'uname', 'systemctl get-default'], notes: ['Tu identidad de usuario.', 'El nombre del ordenador al que estás conectado.', 'Información del sistema operativo.', 'El objetivo con el que arranca: modo gráfico.'] },
 { k: 'q', type: 'tf', q: '<code>graphical.target</code> equivale al antiguo runlevel 3.', a: false, e: '<p>Falso: graphical.target = runlevel 5. El 3 es <code>multi-user.target</code> (consola).</p>' },
 { k: 'q', type: 'multi', q: '¿Con qué puedes cerrar la sesión en una consola de texto?', o: ['exit', 'logout', 'Ctrl+D', 'passwd', 'Ctrl+Alt+T'], a: [0, 1, 2], e: '<p>passwd cambia la contraseña y Ctrl+Alt+T abre un terminal nuevo.</p>' },
 { k: 'recap', points: ['UNIX: Thompson y Ritchie, Bell, 1969; PDP-7 (1970) → PDP-11 → reescrito en C.', 'Linux es multiproceso, multiusuario e interactivo.', 'Credenciales = login + contraseña; la cuenta la gestiona el administrador; distingue mayúsculas.', 'Prompt $ = bash, % = tcsh. passwd cambia la clave.', 'Consola = multi-user.target (3); gráfico = graphical.target (5).'], feyn: 'Explica qué diferencia hay entre multiusuario y multiproceso, con un ejemplo de cada uno.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-2', title: 'Anatomía de una orden', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué diferencia hay entre <code>ls -lF</code> y <code>ls -l -F</code>?', o: ['Ninguna, hacen lo mismo', 'La primera da error', 'La segunda lista solo directorios', '-lF es una opción distinta llamada «lF»'], a: 0, mono: false, e: '<p>Las opciones de una letra se pueden juntar tras un solo guion o ir separadas.</p>' },
 { k: 'learn', h: 'Cómo se escribe una orden', b: `
<pre class="code">$ orden [-opciones] [argumentos de las opciones] [argumentos de la orden]</pre>
<ul><li>Lo que va entre <code>[ ]</code> es opcional. El nombre de la orden va en minúsculas.</li>
<li><b>Parámetros fijos (opciones)</b>: cambian <i>cómo</i> trabaja la orden; van con guion: <code>-l</code>, <code>-a</code>.</li>
<li><b>Parámetros variables</b>: sobre <i>qué</i> trabaja (ficheros, directorios): en <code>ls -l /bin</code>, <code>/bin</code>.</li></ul>
<div class="analogy"><b>Piénsalo así</b>La orden es el verbo, las opciones son adverbios («lista <i>en largo</i>») y los argumentos son el complemento («lista <i>/bin</i>»).</div>
<p>Con <code>ls</code>: <code>-l</code> listado largo, <code>-F</code> añade <code>/</code> a los directorios y <code>*</code> a los ejecutables, <code>-a</code> muestra también los ocultos (los que empiezan por punto).</p>
<div class="key"><b>Defecto de UNIX</b>Las opciones no son coherentes entre órdenes: en unas se pueden juntar y en otras no, en unas van antes o después de los argumentos y la misma letra cambia de sentido (<code>-r</code> es «recursivo» en unas órdenes y en otras la recursión es <code>-s</code>).</div>` },
 { k: 'demo', h: 'Mira cómo cambia ls con cada opción', setup: { mk: [['archivo.txt', 'f', 0o664, 'hola\n'], ['proceso', 'f', 0o775, 'echo proceso'], ['otros_programas', 'd'], ['.oculto', 'f', 0o664, 'x\n']] }, cmds: ['ls', 'ls -l', 'ls -lF', 'ls -a'], notes: ['Solo nombres, en orden alfabético. No aparece .oculto.', 'Una línea por fichero con permisos, enlaces, dueño, grupo, tamaño, fecha y nombre.', 'Fíjate en la / tras el directorio y el * tras el ejecutable.', 'Ahora sí aparecen . (este directorio), .. (el padre) y .oculto.'] },
 { k: 'q', type: 'multi', q: '¿Cuáles equivalen a <code>ls -l -a</code>?', o: ['ls -la', 'ls -al', 'ls -a -l', 'ls la', 'ls --la'], a: [0, 1, 2], mono: true, e: '<p><code>ls la</code> listaría un fichero llamado «la», y <code>--la</code> no es una opción larga válida.</p>' },
 { k: 'learn', h: 'La caja de herramientas básica', b: `
<div class="tbl"><table><tr><th>Orden</th><th>Para qué sirve</th></tr>
<tr><td><code>pwd</code></td><td>muestra el directorio de trabajo</td></tr>
<tr><td><code>cd [dir]</code></td><td>cambia de directorio; sin argumento, al directorio base (home)</td></tr>
<tr><td><code>cat fich</code></td><td>concatena y muestra ficheros; sin argumentos lee del teclado</td></tr>
<tr><td><code>more</code> / <code>less</code></td><td>paginadores: Enter = línea, espacio = pantalla, <code>h</code> = ayuda</td></tr>
<tr><td><code>cp</code> · <code>mv</code> · <code>rm</code></td><td>copiar · mover · borrar (rm borra <b>enlaces</b>)</td></tr>
<tr><td><code>touch f</code></td><td>crea un fichero vacío si no existe</td></tr>
<tr><td><code>man orden</code></td><td>manual. Sección <b>1</b> órdenes, <b>2</b> llamadas al sistema, <b>3</b> funciones de biblioteca (<code>man 2 fork</code>)</td></tr>
<tr><td><code>apropos palabra</code></td><td>busca la palabra en las descripciones del manual</td></tr>
<tr><td><code>whatis</code> · <code>whereis</code></td><td>descripción corta · dónde están binario, fuentes y manual</td></tr>
<tr><td><code>whoami</code> · <code>hostname</code> · <code>uname</code></td><td>tu usuario · nombre del equipo · datos del sistema</td></tr>
<tr><td><code>wc</code></td><td>cuenta: <code>-c</code> bytes, <code>-m</code> caracteres, <code>-w</code> palabras, <code>-l</code> líneas</td></tr>
<tr><td><code>echo</code></td><td>muestra texto; <code>-n</code> sin salto final, <code>-e</code> interpreta <code>\\n</code>, <code>\\t</code></td></tr>
<tr><td><code>head -n N</code> · <code>tail -n N</code></td><td>primeras · últimas N líneas</td></tr></table></div>` },
 { k: 'q', type: 'match', q: 'Empareja cada opción de <code>wc</code> con lo que cuenta.', pairs: [['<code>-l</code>', 'líneas'], ['<code>-w</code>', 'palabras'], ['<code>-c</code>', 'bytes'], ['<code>-m</code>', 'caracteres']] },
 { k: 'q', type: 'mc', q: 'La sección 2 del manual (<code>man 2 …</code>) contiene:', o: ['Llamadas al sistema', 'Órdenes de usuario', 'Funciones de biblioteca de C', 'Ficheros de configuración'], a: 0, e: '<p>1 órdenes · 2 llamadas al sistema · 3 funciones de biblioteca. Por eso <code>man 2 fork</code> y <code>man 3 printf</code>.</p>' },
 { k: 'term', h: 'Tu turno', task: 'Crea un fichero vacío llamado <code>notas.txt</code> y después lista el directorio para comprobar que está.', checks: [{ t: 'exists', p: 'notas.txt', k: 'f', l: 'Existe el fichero <code>notas.txt</code>' }, { t: 'cmd', re: '^ls', l: 'Has listado el directorio con <code>ls</code>' }], hint: 'La orden que crea un fichero vacío empieza por <code>t</code>.', sol: ['touch notas.txt', 'ls'], e: '<p><code>touch</code> crea el fichero si no existe (si existe, solo actualiza su fecha).</p>' },
 { k: 'term', task: 'Muestra cuántas <b>líneas</b> tiene el fichero <code>/etc/passwd</code>.', checks: [{ t: 'out', re: '^17\\b', l: 'La salida muestra el número de líneas (17)' }], hint: 'wc cuenta; ¿qué opción cuenta líneas?', sol: ['wc -l /etc/passwd'], e: '<p><code>wc -l</code> cuenta líneas. Sin opciones, wc muestra líneas, palabras y bytes.</p>' },
 { k: 'trap', b: 'En la versión antigua de la práctica <code>wc -c</code> «cuenta caracteres». En la nueva cuenta <b>bytes</b>, y los caracteres son <code>-m</code>. Con texto sin tildes ni ñ ambos coinciden.' },
 { k: 'recap', points: ['Orden = nombre + opciones (fijas, con guion) + argumentos (variables).', 'ls: -l largo, -F marca / y *, -a muestra ocultos.', 'man: 1 órdenes, 2 llamadas al sistema, 3 biblioteca.', 'wc: -l líneas, -w palabras, -c bytes, -m caracteres.', 'Las opciones de UNIX no son coherentes entre órdenes.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-3', title: 'Procesos y fork()', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Un programa ejecuta <code>fork()</code> una vez. ¿Cuántos procesos hay justo después?', o: ['2', '1', '3', 'Depende del planificador'], a: 0, e: '<p>fork crea un proceso nuevo: el original (padre) sigue vivo y aparece una copia (hijo).</p>' },
 { k: 'learn', h: 'Programa y proceso no son lo mismo', b: `
<div class="analogy"><b>Piénsalo así</b>Un <b>programa</b> es una receta escrita; un <b>proceso</b> es alguien cocinándola ahora mismo. Puede haber varias personas cocinando la misma receta a la vez.</div>
<p>Cuando escribes una orden, el shell tiene que convertirla en un proceso. En UNIX solo hay <b>una</b> llamada al sistema para crear procesos: <code>fork()</code>, sin parámetros (<code>pid_t fork(void)</code>, en <code>&lt;unistd.h&gt;</code>).</p>
<p>fork crea un proceso nuevo que es una <b>copia</b> del que lo llama: su código, sus datos, su pila y su bloque de control de proceso (<b>BCP</b>), pero con <b>otro PID</b>.</p>
<ul><li>El que llama a fork es el <b>padre</b>.</li><li>El recién creado es el <b>hijo</b>.</li></ul>` },
 { k: 'learn', h: 'Lo que devuelve fork: la clave de todo', b: `
<figure class="dia"><svg viewBox="0 0 520 210" role="img" aria-label="Tras fork, el padre recibe el PID del hijo y el hijo recibe 0">
<rect class="bxb" x="170" y="8" width="180" height="40" rx="8"/><text x="260" y="33" text-anchor="middle">pid = fork();</text>
<path class="lna" d="M220 48 L120 105"/><path class="lna" d="M300 48 L400 105"/>
<rect class="bxa" x="20" y="105" width="200" height="90" rx="8"/><text x="120" y="130" text-anchor="middle">PADRE (PID 2345)</text><text x="120" y="158" text-anchor="middle" class="acc">pid = 2346</text><text x="120" y="182" text-anchor="middle" class="mut">el PID de su hijo</text>
<rect class="bxo" x="300" y="105" width="200" height="90" rx="8"/><text x="400" y="130" text-anchor="middle">HIJO (PID 2346)</text><text x="400" y="158" text-anchor="middle" class="acc">pid = 0</text><text x="400" y="182" text-anchor="middle" class="mut">siempre cero</text>
</svg><figcaption>Una llamada, dos procesos, dos valores distintos.</figcaption></figure>
<div class="tbl"><table><tr><th>Valor devuelto</th><th>Quién lo recibe</th></tr>
<tr><td>el <b>PID del hijo</b> (positivo)</td><td>el padre</td></tr><tr><td><b>0</b></td><td>el hijo</td></tr><tr><td><b>negativo</b></td><td>el padre, si fork falló (no hay hijo)</td></tr></table></div>
<p>Por eso se dice que fork se <b>llama una vez y devuelve dos veces</b>. Los dos procesos siguen <b>justo en el retorno de fork</b> (en la asignación a <code>pid</code>) cuando el planificador les dé la CPU: el <b>orden no está garantizado</b>.</p>
<pre class="code">if (pid &lt; 0)       { /* error: no se creó el hijo */ }
else if (pid == 0) { /* esto solo lo ejecuta el HIJO */ }
else               { /* esto solo lo ejecuta el PADRE */ }</pre>` },
 { k: 'q', type: 'mc', q: '¿Qué valor recibe el <b>hijo</b> como resultado de <code>fork()</code>?', o: ['0', 'Su propio PID', 'El PID del padre', '-1'], a: 0, e: '<p>El hijo siempre recibe 0. Si quiere saber su PID usa <code>getpid()</code>, y el de su padre, <code>getppid()</code>.</p>' },
 { k: 'q', type: 'tf', q: 'Tras un fork que funciona, el padre siempre se ejecuta antes que el hijo.', a: false, e: '<p>Lo decide el planificador del sistema operativo. Nunca des por hecho un orden.</p>' },
 { k: 'learn', h: 'Copias separadas: no comparten memoria', b: `
<p>Las memorias del padre y del hijo son <b>disjuntas</b>. Al principio las variables valen lo mismo (es una copia), pero si uno cambia una variable, solo cambia <b>su</b> copia.</p>
<pre class="code">int x = 1;
if (fork() == 0) cout &lt;&lt; "Soy el hijo, x=" &lt;&lt; x;     // imprime 1
else { x = 33;    cout &lt;&lt; "Soy el padre, x=" &lt;&lt; x; }  // imprime 33</pre>
<p>Salen «hijo, x=1» y «padre, x=33», en un orden que depende del planificador.</p>` },
 { k: 'q', type: 'mc', q: '¿Qué imprime cada proceso?', code: 'int x = 5;\nif (fork() == 0) {\n    x = x + 1;\n    printf("%d\\n", x);\n} else {\n    wait(NULL);\n    printf("%d\\n", x);\n}', o: ['El hijo 6 y el padre 5', 'Los dos 6', 'El hijo 5 y el padre 6', 'Los dos 5'], a: 0, e: '<p>El hijo cambia <i>su</i> x a 6. El del padre sigue siendo 5 porque no comparten memoria.</p>' },
 { k: 'learn', h: 'Contar procesos sin liarse', b: `
<p>Regla: cada <code>fork()</code> lo ejecutan <b>todos</b> los procesos vivos en ese momento, así que <b>duplica</b> el número de procesos. Con <i>n</i> forks seguidos hay <b>2<sup>n</sup></b> procesos.</p>
<figure class="dia"><svg viewBox="0 0 520 170" role="img" aria-label="Árbol de procesos con dos fork">
<rect class="bxb" x="225" y="6" width="70" height="30" rx="6"/><text x="260" y="26" text-anchor="middle">P</text>
<path class="ln" d="M245 36 L140 70"/><path class="ln" d="M275 36 L380 70"/><text x="160" y="58" class="mut">fork 1</text>
<rect class="bxb" x="105" y="70" width="70" height="30" rx="6"/><text x="140" y="90" text-anchor="middle">P</text>
<rect class="bxo" x="345" y="70" width="70" height="30" rx="6"/><text x="380" y="90" text-anchor="middle">H1</text>
<path class="ln" d="M125 100 L80 132"/><path class="ln" d="M155 100 L200 132"/><path class="ln" d="M365 100 L320 132"/><path class="ln" d="M395 100 L440 132"/><text x="20" y="122" class="mut">fork 2</text>
<rect class="bxb" x="45" y="132" width="70" height="30" rx="6"/><text x="80" y="152" text-anchor="middle">P</text>
<rect class="bxo" x="165" y="132" width="70" height="30" rx="6"/><text x="200" y="152" text-anchor="middle">H2</text>
<rect class="bxo" x="285" y="132" width="70" height="30" rx="6"/><text x="320" y="152" text-anchor="middle">H1</text>
<rect class="bxo" x="405" y="132" width="70" height="30" rx="6"/><text x="440" y="152" text-anchor="middle">H3</text>
</svg><figcaption>fork(); fork(); → 4 procesos, así que un printf posterior sale 4 veces.</figcaption></figure>
<p>Lo que está escrito <b>antes</b> del primer fork solo lo ejecuta el proceso original: una vez.</p>` },
 { k: 'q', type: 'fill', q: '<code>fork(); fork(); fork(); printf("hola\\n");</code> ¿Cuántas veces se imprime «hola»?', blanks: [{ l: 'Número de veces', a: ['8', 'ocho'], s: '8' }], e: '<p>2 × 2 × 2 = 8 procesos, y todos ejecutan el printf.</p>' },
 { k: 'q', type: 'mc', q: '<code>printf("A\\n"); fork(); printf("B\\n");</code> ¿Qué sale?', o: ['Una A y dos B', 'Dos A y dos B', 'Una A y una B', 'Dos A y una B'], a: 0, mono: false, e: '<p>La A va antes del fork: solo la imprime el padre. La B la imprimen padre e hijo.</p>' },
 { k: 'trap', b: 'Si el padre imprime <b>antes</b> de su <code>wait</code>, el orden de las líneas puede variar entre ejecuciones. Y si cada proceso imprime la dirección de una variable distinta (una con <code>malloc</code> en el hijo, otra local en el padre), las direcciones no son «las mismas».' },
 { k: 'recap', points: ['fork crea un hijo copia del padre (código, datos, pila, BCP) con otro PID.', 'Devuelve el PID del hijo al padre, 0 al hijo y negativo si falla: una llamada, dos retornos.', 'Padre e hijo no comparten memoria; el orden de ejecución no está garantizado.', 'n forks seguidos → 2ⁿ procesos; lo de antes del fork se ejecuta una vez.'], feyn: '¿Cómo sabe cada proceso, después de fork, si es el padre o el hijo?' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-4', title: 'exec, wait y el shell por dentro', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Un proceso llama a <code>execlp("ls", "ls", NULL)</code> y funciona. ¿Se ejecutan las líneas que hay después en su código?', o: ['No, su código ha sido sustituido por el de ls', 'Sí, cuando ls termina vuelve a la línea siguiente', 'Sí, se ejecutan a la vez que ls, en paralelo', 'Solo si el proceso que llama es el padre'], a: 0, e: '<p>exec reemplaza el programa del proceso. Solo vuelve si falla.</p>' },
 { k: 'learn', h: 'exec: el mismo proceso, otro programa', b: `
<div class="analogy"><b>Piénsalo así</b>fork clona al actor; exec le cambia el guion. El actor (el proceso, con su PID) es el mismo, pero ahora interpreta otra obra.</div>
<ul><li><code>exec</code> (con variantes como <code>execlp</code>) <b>reemplaza</b> el código del proceso por el de otro programa.</li>
<li>Las líneas escritas después de exec <b>solo se ejecutan si exec falla</b>. Por eso detrás suele ir el mensaje de error.</li>
<li><b>fork + exec</b> es lo que otros sistemas llaman «crear un proceso nuevo»; UNIX lo separa en dos llamadas.</li></ul>` },
 { k: 'learn', h: 'wait: el padre espera al hijo', b: `
<ul><li><code>wait(&amp;estado)</code> <b>bloquea</b> al padre hasta que <b>algún hijo termina</b>. Devuelve el <b>PID</b> de ese hijo y deja en <code>estado</code> su código de terminación.</li>
<li><code>waitpid(pid, &amp;estado, 0)</code> espera a un hijo concreto.</li>
<li>Es un mecanismo de <b>sincronización</b> entre padre e hijos.</li>
<li>Códigos de terminación: <b>0 = todo bien</b>; distinto de 0 = error. Se comunican con <code>exit(n)</code>; en C/C++ es mejor terminar main con <code>return</code>, que libera recursos y luego llama a exit.</li></ul>` },
 { k: 'learn', h: 'Un shell en pocas líneas', b: `
<p>Así es el shell simplificado de la práctica. Cada vuelta del bucle ejecuta una orden:</p>
<pre class="code">while (getline(cin, orden)) {           // Ctrl+D (fin de fichero) termina el bucle
  pid = fork();                          // 1) crea un hijo
  if (pid &lt; 0)       return 127;         //    no se pudo crear
  else if (pid == 0) {                   // 2) HIJO: se convierte en la orden
    execlp(orden, orden, nullptr);
    cerr &lt;&lt; "No se pudo ejecutar"; return 126;   // solo si exec falla
  } else waitpid(pid, &amp;status, 0);      // 3) PADRE: espera y vuelve a pedir orden
}</pre>
<ul><li>Limitación: <b>no admite argumentos</b>; solo <code>ls</code>, no <code>ls -l</code>.</li>
<li>Se compila con <code>g++ -std=c++17 -Wall -Wextra shell.cpp -o shell</code> y se ejecuta con <code>./shell</code>. Sin <code>-std=c++17</code> usa un C++ antiguo; sin <code>-Wall -Wextra</code> no ves los avisos. El compilador se instala con <code>sudo apt install build-essential</code>.</li></ul>` },
 { k: 'q', type: 'order', q: 'Ordena lo que hace el shell simplificado en cada vuelta del bucle.', items: ['lee la línea con getline', 'fork() crea un hijo', 'el hijo hace execlp de la orden', 'el padre espera con waitpid', 'vuelve a mostrar el prompt'] },
 { k: 'q', type: 'mc', q: '¿Qué devuelve <code>wait(&amp;estado)</code>?', o: ['El PID del hijo que ha terminado', 'El código de salida del hijo', 'Siempre 0', 'El PID del padre'], a: 0, e: '<p>El código de salida queda en la variable a la que apunta el parámetro (<code>estado</code>).</p>' },
 { k: 'q', type: 'tf', q: 'Si execlp falla, el hijo ejecuta las líneas que hay después (el mensaje de error y el return).', a: true, e: '<p>Exacto: esas líneas solo se ejecutan cuando exec no ha podido cambiar el programa.</p>' },
 { k: 'q', type: 'multi', q: '¿Qué copia fork en el proceso hijo?', o: ['El código', 'Los datos', 'La pila', 'El BCP, con otro PID', 'El mismo PID que el padre'], a: [0, 1, 2, 3], e: '<p>Es una copia completa, pero el PID siempre es nuevo.</p>' },
 { k: 'recap', points: ['exec reemplaza el programa del proceso; lo de después solo corre si falla.', 'wait bloquea hasta que termina un hijo y devuelve su PID; waitpid espera a uno concreto.', 'Código 0 = éxito; return en main llama a exit.', 'Shell = bucle de getline → fork → exec (hijo) → wait (padre).'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-5', title: 'Cómo lee el shell una orden', min: 8, steps: [
 { k: 'predict', type: 'mc', q: 'Tienes el ejecutable <code>prog</code> en tu directorio. Escribes <code>prog</code> y sale «orden no encontrada». ¿Por qué?', o: ['Tu directorio no está en la variable PATH', 'Le falta permiso de lectura para tu usuario', 'Hay que compilarlo otra vez antes de usarlo', 'Solo root puede ejecutar programas propios'], a: 0, e: '<p>El shell solo busca programas en los directorios de PATH. Para ejecutarlo hay que darle la ruta: <code>./prog</code>.</p>' },
 { k: 'learn', h: 'PATH: dónde busca el shell', b: `
<ul><li><b>PATH</b> es una variable de entorno con la lista de directorios donde hay ejecutables, separados por <code>:</code>. Se ve con <code>echo "$PATH"</code>.</li>
<li>Si tu directorio no está en PATH, hay que indicar la ruta: <b>absoluta</b> (<code>/home/alumno/prog</code>) o <b>relativa</b> con el punto, que significa «aquí» (<code>./prog</code>).</li>
<li><code>type orden</code> o <code>which orden</code> dicen dónde está una orden (o si es interna del shell).</li></ul>` },
 { k: 'demo', h: 'Míralo en la terminal', cmds: ['echo $PATH', 'type cd', 'type ls'], notes: ['Directorios separados por dos puntos: ahí busca el shell.', 'cd es una orden interna: la ejecuta el propio shell.', 'ls es un programa externo que vive en /usr/bin.'] },
 { k: 'learn', h: 'Lo que hace el shell con cada línea, en orden', b: `
<ol><li>Separa órdenes por <code>;</code> y divide cada una en <b>tokens</b> (orden + argumentos).</li>
<li>Comprueba la <b>sintaxis</b>: si hay un error, <b>no se ejecuta nada</b>.</li>
<li>Expande <b>funciones</b> del shell y después <b>alias</b> (también alias dentro de alias).</li>
<li>Sustituye las <b>variables</b> por su valor.</li>
<li>Expande los <b>comodines</b>.</li>
<li>Decide si la orden es <b>interna</b> o un programa <b>externo</b> (buscándolo en PATH).</li>
<li>Prepara <b>redirecciones y tuberías</b>.</li>
<li>Hace <b>fork()</b>; el hijo hace <b>exec()</b> del programa y el padre espera.</li></ol>
<p>Si escribes <code>. script</code> (punto, espacio, script), lo ejecuta el <b>propio shell</b>, sin crear un hijo.</p>` },
 { k: 'q', type: 'order', q: 'Ordena las fases en que el shell procesa una línea.', items: ['tokens y comprobación de sintaxis', 'funciones y alias', 'variables', 'comodines', 'buscar la orden (interna o en PATH)', 'redirecciones y tuberías', 'fork() y exec()'] },
 { k: 'learn', h: 'Argumentos: argc y argv', b: `
<p>Todo programa en C/C++ recibe sus argumentos en <code>int main(int argc, char *argv[])</code>:</p>
<ul><li><code>argc</code> = cuántos hay. <code>argv[i]</code> = el argumento i, empezando en 0.</li>
<li><b><code>argv[0]</code> es el nombre del programa</b> tal como se escribió.</li>
<li><b>Las redirecciones no cuentan</b>, y <code>&amp;</code> y <code>;</code> separan órdenes.</li></ul>
<div class="tbl"><table><tr><th>Línea</th><th>argc</th><th>argv</th></tr>
<tr><td><code>vi pepe.txt</code></td><td>2</td><td>"vi", "pepe.txt"</td></tr>
<tr><td><code>cat a b &gt;x</code></td><td>3</td><td>"cat", "a", "b"</td></tr>
<tr><td><code>ls -l /usr/include &amp;&gt;pepe.txt</code></td><td>3</td><td>"ls", "-l", "/usr/include"</td></tr></table></div>
<pre class="code">// eco: muestra sus argumentos en una línea
int main(int argc, char *argv[]) {
  for (int i = 1; i &lt; argc; i++) { cout &lt;&lt; argv[i]; if (i &lt; argc - 1) cout &lt;&lt; ' '; }
  cout &lt;&lt; endl;
}</pre>` },
 { k: 'q', type: 'fill', q: 'Para <code>sort -r datos.txt &gt; ordenado.txt</code>, ¿cuánto valen argc y argv[1]?', blanks: [{ l: 'argc', a: ['3', 'tres'], s: '3' }, { l: 'argv[1]', a: ['-r', '"-r"'], s: '"-r"' }], e: '<p>argv = {"sort", "-r", "datos.txt"}. La redirección la gestiona el shell y no llega al programa.</p>' },
 { k: 'q', type: 'mc', q: 'Al ejecutar <code>./eco *</code> en un directorio con los ficheros a y b, eco recibe:', o: ['argv = {"./eco", "a", "b"}', 'argv = {"./eco", "*"}', 'argv = {"eco", "a", "b", "*"}', 'argv = {"a", "b"}'], a: 0, mono: true, e: '<p>El shell expande el asterisco <b>antes</b> de llamar a eco, y argv[0] es el nombre tal como se escribió.</p>' },
 { k: 'term', task: 'Crea un guion <code>hola.sh</code> que contenga la línea <code>echo Hola desde el guion</code>, dale permiso de ejecución y ejecútalo con una ruta relativa.', checks: [{ t: 'data', p: 'hola.sh', re: 'echo', l: '<code>hola.sh</code> contiene una orden echo' }, { t: 'cmd', re: '^\\./hola\\.sh', l: 'Lo has ejecutado como <code>./hola.sh</code>' }, { t: 'out', re: 'Hola desde el guion', l: 'Se ha visto el mensaje del guion' }], hint: 'Puedes crear el fichero con <code>echo "…" &gt; hola.sh</code> y darle permiso con <code>chmod +x</code>.', sol: ['echo "echo Hola desde el guion" > hola.sh', 'chmod +x hola.sh', './hola.sh'], e: '<p>Sin el <code>./</code> el shell buscaría hola.sh en PATH y no lo encontraría.</p>' },
 { k: 'recap', points: ['PATH = directorios donde se buscan ejecutables; si no estás en él, usa ./programa o la ruta absoluta.', 'Orden de interpretación: tokens y sintaxis → funciones → alias → variables → comodines → buscar orden → redirecciones → fork/exec.', '". script" lo ejecuta el propio shell.', 'argv[0] es el programa; las redirecciones no son argumentos.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-6', title: 'Comodines', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'En el directorio hay <code>cap1</code>, <code>cap2</code> y <code>cap10</code>. ¿Qué muestra <code>echo cap?</code>?', o: ['cap1 cap2', 'cap1 cap2 cap10', 'cap?', 'cap10'], a: 0, mono: true, e: '<p>? significa exactamente <b>un</b> carácter: cap10 tiene dos tras «cap».</p>' },
 { k: 'learn', h: 'El shell sustituye el patrón por la lista', b: `
<div class="analogy"><b>Piénsalo así</b>El shell es un secretario: antes de pasar tu orden al programa, cambia <code>cap*</code> por la lista de ficheros que encajan. El programa nunca ve el asterisco.</div>
<div class="tbl"><table><tr><th>Comodín</th><th>Significa</th><th>Ejemplo</th></tr>
<tr><td><code>*</code></td><td>cualquier cadena, <b>incluida la vacía</b></td><td><code>rm *.save</code></td></tr>
<tr><td><code>?</code></td><td><b>exactamente un</b> carácter</td><td><code>ls cap?.1</code> → cap1.1, no cap10.1</td></tr>
<tr><td><code>[...]</code></td><td>un carácter del conjunto; admite rangos</td><td><code>cap[1-46-9]*</code> → 1,2,3,4,6,7,8,9</td></tr>
<tr><td><code>[!...]</code></td><td>un carácter que <b>no</b> esté en el conjunto</td><td><code>[A-Z]*[!0-9]</code></td></tr>
<tr><td><code>{a,b}</code> <code>{1..10}</code></td><td>expansión de llaves: genera nombres aunque no existan</td><td><code>touch archivo_{1..10}.txt</code></td></tr></table></div>` },
 { k: 'demo', h: 'Pruébalos', setup: { mk: [['cap1', 'f'], ['cap2', 'f'], ['cap10', 'f'], ['cap1.1', 'f'], ['cap2.1', 'f'], ['.oculto', 'f']] }, cmds: ['ls', 'echo cap*', 'echo cap?', 'echo cap[!1]*', 'echo *.1', 'echo noexiste*'], notes: ['Fíjate en el orden: cap10 sale antes que cap2. Es orden alfabético, no numérico.', 'Todo lo que empieza por cap. .oculto no aparece: el punto inicial hay que escribirlo.', 'Solo un carácter tras cap.', 'Empieza por cap y el siguiente carácter no es 1.', 'Cualquier cosa que acabe en .1', 'Si nada encaja, el shell deja el patrón tal cual.'] },
 { k: 'q', type: 'mc', q: 'Solo existen <code>ab</code>, <code>abc</code> y <code>abcd</code>. ¿Qué muestra <code>echo ab?*</code>?', o: ['abc abcd', 'ab abc abcd', 'abcd', 'ab?*'], a: 0, mono: true, e: '<p>Tras «ab» tiene que haber al menos un carácter (el ?), y luego lo que sea (el *).</p>' },
 { k: 'learn', h: 'Cinco detalles que caen', b: `
<ol><li><b>Orden</b>: la lista sale ordenada alfabéticamente según la configuración regional (<code>LC_COLLATE</code>): <code>cap1 cap10 cap2</code>. Con <code>LC_ALL=C</code> manda el código ASCII (mayúsculas antes).</li>
<li><b>Solo ficheros que ya existen</b>: <code>mv cap* capitulo*</code> no funciona, porque <code>capitulo*</code> no casa con nada. En MS-DOS sí funcionaba, porque allí era <code>move</code> quien interpretaba el asterisco.</li>
<li><b>Ocultos</b>: un punto al principio del nombre (o tras <code>/</code>) hay que escribirlo: <code>*</code> no muestra <code>.bashrc</code>. Y <code>*</code> nunca cubre una <code>/</code>.</li>
<li><b>En rutas</b>: <code>/usr/*/calendar</code> busca en cada subdirectorio de /usr.</li>
<li><b>Quitar el significado especial</b>: <code>'*'</code>, <code>"*"</code> o <code>\\*</code>.</li></ol>` },
 { k: 'q', type: 'multi', q: '¿Qué órdenes muestran literalmente un asterisco, aunque haya ficheros en el directorio?', o: ['echo \\*', "echo '*'", 'echo "*"', 'echo *'], a: [0, 1, 2], mono: true, e: '<p>Sin protección, el shell sustituye * por la lista de ficheros.</p>' },
 { k: 'term', task: 'En el directorio están <code>hugo luis paco ana a1 b22</code>. Lista <b>solo</b> los ficheros cuyo nombre tiene exactamente 4 caracteres y acaba en <code>o</code>.', setup: { mk: [['hugo', 'f'], ['luis', 'f'], ['paco', 'f'], ['ana', 'f'], ['a1', 'f'], ['b22', 'f']] }, checks: [{ t: 'out', re: '^hugo\\s+paco$', l: 'La salida es exactamente <code>hugo paco</code>' }], hint: 'Tres caracteres cualesquiera y luego una o.', sol: ['ls ???o'], e: '<p>Cada ? es un carácter: ???o = 4 caracteres acabados en o.</p>' },
 { k: 'term', task: 'Borra de una vez todos los ficheros que terminan en <code>.tmp</code>, sin tocar los demás.', setup: { mk: [['a.tmp', 'f'], ['b.tmp', 'f'], ['c.txt', 'f'], ['d.tmp.bak', 'f']] }, checks: [{ t: 'missing', p: 'a.tmp', l: 'a.tmp borrado' }, { t: 'missing', p: 'b.tmp', l: 'b.tmp borrado' }, { t: 'exists', p: 'c.txt', l: 'c.txt sigue ahí' }, { t: 'exists', p: 'd.tmp.bak', l: 'd.tmp.bak sigue ahí (no termina en .tmp)' }], hint: 'rm con un patrón que acabe en .tmp', sol: ['rm *.tmp'] },
 { k: 'q', type: 'tf', q: '<code>mv cap* capitulo*</code> renombra todos los ficheros cap1, cap2… a capitulo1, capitulo2…', a: false, e: '<p>capitulo* no casa con ningún fichero existente, así que mv recibe una lista que no tiene sentido. Los patrones solo encajan con ficheros que ya existen.</p>' },
 { k: 'trap', h: 'El caso E*', b: 'Si solo existe <code>Estrella</code>: <code>echo E*</code> muestra <b>Estrella</b>; <code>echo E"*"</code>, <code>echo E\\*</code> y <code>echo E\'*\'</code> muestran el literal <b>E*</b>. Y con f2, f3 y f28: <code>echo f2?</code> da solo <b>f28</b>; <code>echo f?</code> da <b>f2 f3</b>.' },
 { k: 'recap', points: ['Los comodines los expande el shell antes de ejecutar; la orden recibe la lista.', '* = 0 o más; ? = exactamente 1; [..] uno del conjunto; [!..] negación.', 'Solo casan con ficheros existentes; si no casa nada, queda el patrón literal.', 'El orden es alfabético (cap10 antes que cap2) y los ocultos necesitan el punto.', "Literal con \\*, '*' o \"*\"."] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-7', title: 'Redirección de entrada y salida', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Ejecutas <code>ls &gt; lista.txt</code>. ¿Dónde aparece el listado?', o: ['Solo dentro de lista.txt', 'En pantalla y en lista.txt', 'Solo en pantalla', 'En ningún sitio: da error'], a: 0, e: '<p>&gt; desvía la salida estándar al fichero en lugar de a la pantalla.</p>' },
 { k: 'learn', h: 'Todo es un fichero, con tres ya abiertos', b: `
<p>En UNIX toda la entrada/salida se hace con ficheros (hasta el terminal es un fichero). Todo programa empieza con tres abiertos:</p>
<figure class="dia"><svg viewBox="0 0 520 150" role="img" aria-label="Un proceso con stdin del teclado y stdout y stderr hacia la pantalla">
<rect class="bx" x="10" y="55" width="100" height="40" rx="8"/><text x="60" y="80" text-anchor="middle">teclado</text>
<rect class="bxb" x="200" y="35" width="120" height="80" rx="10"/><text x="260" y="80" text-anchor="middle">proceso</text>
<rect class="bx" x="410" y="20" width="100" height="40" rx="8"/><text x="460" y="45" text-anchor="middle">pantalla</text>
<rect class="bx" x="410" y="90" width="100" height="40" rx="8"/><text x="460" y="115" text-anchor="middle">pantalla</text>
<path class="lna" d="M110 75 L200 75"/><text x="155" y="68" text-anchor="middle" class="acc">0</text>
<path class="lna" d="M320 60 L410 40"/><text x="365" y="42" text-anchor="middle" class="acc">1</text>
<path class="lna" d="M320 95 L410 110"/><text x="365" y="120" text-anchor="middle" class="acc">2</text>
</svg><figcaption>0 = entrada estándar, 1 = salida estándar, 2 = error estándar.</figcaption></figure>
<div class="tbl"><table><tr><th>Descriptor</th><th>Nombre</th><th>En C++</th><th>Por defecto</th></tr>
<tr><td>0</td><td>entrada estándar (stdin)</td><td><code>std::cin</code></td><td>teclado</td></tr>
<tr><td>1</td><td>salida estándar (stdout)</td><td><code>std::cout</code></td><td>pantalla</td></tr>
<tr><td>2</td><td>error estándar (stderr)</td><td><code>std::cerr</code></td><td>pantalla</td></tr></table></div>` },
 { k: 'learn', h: 'Los operadores de redirección', b: `
<div class="tbl"><table><tr><th>Operador</th><th>Qué hace</th></tr>
<tr><td><code>&gt; f</code></td><td>stdout al fichero f: lo crea si no existe y lo <b>sobrescribe</b> si existe</td></tr>
<tr><td><code>&gt;&gt; f</code></td><td>stdout <b>añadida al final</b> de f (lo crea vacío si no existe)</td></tr>
<tr><td><code>2&gt; f</code> · <code>2&gt;&gt; f</code></td><td>stderr a f (sobrescribe · añade)</td></tr>
<tr><td><code>&amp;&gt; f</code> o <code>&gt; f 2&gt;&amp;1</code></td><td>stdout <b>y</b> stderr al mismo fichero</td></tr>
<tr><td><code>&lt; f</code></td><td>stdin desde el fichero f</td></tr>
<tr><td><code>&lt;&lt;</code></td><td>usa como stdin las líneas que escribas a continuación</td></tr>
<tr><td><code>&lt;&gt; f</code></td><td>f como entrada y salida a la vez</td></tr></table></div>
<div class="key"><b>Clave</b>La redirección la hace <b>el shell</b>, antes de ejecutar. El programa ni se entera: <code>&gt;borrar</code> no aparece en argv. Los espacios alrededor de &lt; &gt; son opcionales.</div>` },
 { k: 'demo', h: 'Redirecciones en directo', fail: [7], cmds: ['echo hola > f', 'cat f', 'echo adios >> f', 'cat f', 'ls noexiste', 'ls noexiste 2> err', 'cat err', 'woh > usuarios', 'ls -l usuarios'], notes: ['Nada en pantalla: la salida ha ido a f.', '', '>> añade al final sin borrar.', 'Ahora f tiene dos líneas.', 'El error va por stderr, a la pantalla.', '2> manda solo el error al fichero err.', '', 'woh no existe: error en pantalla…', '…pero el fichero usuarios se ha creado vacío (tamaño 0): el shell lo crea antes de intentar ejecutar.'] },
 { k: 'q', type: 'match', q: 'Empareja cada operador con su efecto.', pairs: [['<code>&gt;</code>', 'salida a fichero, sobrescribiendo'], ['<code>&gt;&gt;</code>', 'salida añadida al final'], ['<code>2&gt;</code>', 'solo los errores a fichero'], ['<code>&amp;&gt;</code>', 'salida y errores al mismo fichero'], ['<code>&lt;</code>', 'entrada desde fichero']] },
 { k: 'term', task: 'Guarda en <code>listado.txt</code> el contenido de <code>/etc</code> (con ls) y después <b>añade</b> al final una línea con la palabra <code>FIN</code>, sin borrar lo anterior.', checks: [{ t: 'data', p: 'listado.txt', re: 'passwd', l: 'listado.txt contiene el listado de /etc' }, { t: 'data', p: 'listado.txt', re: '^FIN$', l: 'La última línea añadida es FIN' }], hint: 'Primero &gt;, luego &gt;&gt;.', sol: ['ls /etc > listado.txt', 'echo FIN >> listado.txt'] },
 { k: 'term', task: 'Ejecuta <code>cat noexiste</code> guardando <b>solo el mensaje de error</b> en <code>errores.txt</code>.', checks: [{ t: 'data', p: 'errores.txt', re: 'No existe', l: 'errores.txt contiene el mensaje de error' }], hint: 'El error estándar es el descriptor 2.', sol: ['cat noexiste 2> errores.txt'] },
 { k: 'learn', h: 'Filtros, y argumento frente a redirección', b: `
<ul><li><b>Filtro</b>: programa que lee su entrada estándar, la transforma y escribe en su salida estándar (<code>sort</code>, <code>grep</code>, <code>wc</code>, <code>cat</code>, el <code>mayus</code> de la práctica…).</li>
<li><code>./mayus2 &lt;fich</code>: el shell conecta fich a la entrada estándar; mayus2 <b>no recibe argumentos</b>.<br><code>./mayus2 fich</code>: mayus2 recibe <code>fich</code> en <code>argv[1]</code> y lo abre él. Mismo resultado, mecanismo distinto.</li>
<li><code>cat &gt; nuevo</code> crea un fichero con lo que escribas hasta Ctrl+D. <code>sort</code> sin ficheros ordena lo que escribas.</li>
<li><code>cin.get()</code> devuelve un <b>int</b> para poder representar los 256 valores de un byte <b>y además</b> EOF (−1). Con char, el byte 0xFF se confundiría con EOF.</li></ul>` },
 { k: 'q', type: 'tf', q: 'En <code>./mayus2 &lt;fich</code>, el programa mayus2 recibe «fich» en argv[1].', a: false, e: '<p>La redirección la procesa el shell: argc vale 1 y mayus2 lee de su entrada estándar.</p>' },
 { k: 'trap', b: '<b>woh &gt;usuarios</b>: aunque la orden no exista, el fichero usuarios se crea <b>vacío</b>. Y la versión antigua de la práctica (y el simulacro) usa <code>&gt;&amp;</code> para «redirigir el error estándar», que es notación de csh; en bash <code>&gt;&amp; f</code> manda salida <b>y</b> error a f. Solo el error es <code>2&gt; f</code>.' },
 { k: 'recap', points: ['0 stdin (teclado), 1 stdout (pantalla), 2 stderr (pantalla).', '> sobrescribe, >> añade, 2> errores, &> o >f 2>&1 ambos, < entrada.', 'La redirección la hace el shell antes de ejecutar: no aparece en argv y crea el fichero aunque la orden falle.', 'Filtro = lee stdin, transforma, escribe stdout.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l2-8', title: 'Tuberías', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Al ejecutar <code>who | sort</code>, ¿cuántos procesos crea el shell?', o: ['2', '1', '3', 'Ninguno'], a: 0, e: '<p>Uno para who y otro para sort, conectados por una tubería.</p>' },
 { k: 'learn', h: 'Conectar la salida de una orden con la entrada de otra', b: `
<figure class="dia"><svg viewBox="0 0 520 90" role="img" aria-label="who escribe en la tubería y sort lee de ella">
<rect class="bxb" x="10" y="25" width="110" height="40" rx="8"/><text x="65" y="50" text-anchor="middle">who</text>
<rect class="bxa" x="200" y="30" width="120" height="30" rx="15"/><text x="260" y="50" text-anchor="middle">tubería |</text>
<rect class="bxb" x="400" y="25" width="110" height="40" rx="8"/><text x="455" y="50" text-anchor="middle">sort</text>
<path class="lna" d="M120 45 L200 45"/><text x="160" y="38" text-anchor="middle" class="acc">1</text><path class="lna" d="M320 45 L400 45"/><text x="360" y="38" text-anchor="middle" class="acc">0</text>
</svg><figcaption>La salida estándar (1) de who entra por la entrada estándar (0) de sort.</figcaption></figure>
<ul><li><code>a | b</code>: el shell crea <b>dos procesos</b> y une la salida estándar de a con la entrada estándar de b. Ninguno de los dos lo sabe.</li>
<li>Ese canal se llama <b>pipe</b> (interconexión, tubo, tubería). Sustituye a hacer <code>who &gt;temp</code> y luego <code>sort &lt;temp</code>.</li>
<li>Se pueden encadenar y combinar con redirecciones: <code>ls | wc -l &gt; num</code>.</li></ul>
<div class="tbl"><table><tr><th>Orden</th><th>Resultado</th></tr>
<tr><td><code>ls | wc -l</code></td><td>número de entradas del directorio</td></tr>
<tr><td><code>who | grep pepe | wc -l</code></td><td>sesiones abiertas de pepe</td></tr>
<tr><td><code>ps ax | wc -l</code></td><td>número de procesos</td></tr>
<tr><td><code>head -n 3 f | tail -n 1</code></td><td>la tercera línea de f</td></tr></table></div>` },
 { k: 'demo', h: 'Encadenando filtros', cmds: ['cat /etc/passwd', 'cat /etc/passwd | wc -l', 'grep nologin /etc/passwd', 'head -n 3 /etc/passwd | tail -n 1', 'ls /etc | wc -l > num', 'cat num'], notes: ['Diecisiete líneas: una por cuenta, de sistema o de persona.', 'wc cuenta lo que le llega por la tubería.', 'grep se queda con las líneas que contienen el patrón.', 'head deja las 3 primeras y tail se queda con la última de esas: la tercera.', 'Tubería y redirección en la misma orden: nada en pantalla.', ''] },
 { k: 'q', type: 'order', q: 'Construye la orden que muestra la <b>tercera línea</b> de <code>/etc/passwd</code>.', items: ['head -n 3 /etc/passwd', '|', 'tail -n 1'], sep: ' ' },
 { k: 'term', task: 'Muestra <b>cuántas</b> líneas de <code>/etc/passwd</code> contienen la palabra <code>nologin</code>.', checks: [{ t: 'out', re: '^12$', l: 'La salida es el número 12' }], hint: 'grep filtra las líneas y wc -l las cuenta.', sol: ['grep nologin /etc/passwd | wc -l'] },
 { k: 'q', type: 'mc', q: 'En <code>foo | bar &gt; foobar</code>:', o: ['bar escribe su salida en el fichero foobar', 'foo escribe su salida en el fichero bar', 'No es una orden válida', 'foobar recibe sus argumentos de bar'], a: 0, e: '<p>La salida de foo va por la tubería a bar, y la salida de bar se redirige a foobar.</p>' },
 { k: 'trap', b: '<code>wc -l &gt; ps ax</code> o <code>ps ax &lt; wc -l</code> no conectan órdenes: tratan «ps» o «wc» como <b>nombres de fichero</b>. Para conectar órdenes, siempre <code>|</code>.' },
 { k: 'recap', points: ['a | b: dos procesos; stdout de a → stdin de b.', 'Se encadenan (a | b | c) y se combinan con redirecciones.', 'Tercera línea: head -n 3 f | tail -n 1.', 'Contar resultados: … | wc -l.'] }
]}
]});

window.CHEAT = `
<div class="panel"><h3>fork / exec / wait</h3><ul><li>fork → hijo recibe <b>0</b>, padre recibe <b>PID del hijo</b>, error <b>&lt;0</b></li><li>Una llamada, dos retornos. Memorias separadas.</li><li>n forks seguidos → <b>2ⁿ</b> procesos. Lo de antes del fork: 1 vez.</li><li>exec reemplaza; lo de después solo si falla.</li><li>wait bloquea hasta que acaba un hijo; devuelve su PID.</li><li>Orden padre/hijo: lo decide el planificador.</li></ul></div>
<div class="panel"><h3>Redirección y tuberías</h3><table><tr><td><code>&gt;</code></td><td>stdout, sobrescribe</td></tr><tr><td><code>&gt;&gt;</code></td><td>stdout, añade</td></tr><tr><td><code>2&gt;</code></td><td>stderr</td></tr><tr><td><code>&amp;&gt;</code> / <code>&gt;f 2&gt;&amp;1</code></td><td>ambas</td></tr><tr><td><code>&gt;&amp;</code></td><td>versión antigua: error estándar</td></tr><tr><td><code>&lt;</code></td><td>stdin</td></tr><tr><td><code>|</code></td><td>stdout de a → stdin de b</td></tr><tr><td>fd</td><td>0 stdin · 1 stdout · 2 stderr</td></tr></table></div>
<div class="panel"><h3>Comodines y argumentos</h3><ul><li><code>*</code> 0 o más · <code>?</code> exactamente 1 · <code>[a-c]</code> uno · <code>[!0-9]</code> negación</li><li>Los expande el shell; solo casan con ficheros existentes.</li><li>Literal: <code>\\*</code>, <code>'*'</code>, <code>"*"</code></li><li>Orden alfabético: cap1 cap10 cap2</li><li>argv: redirecciones no cuentan; argv[0] = programa</li><li>PATH: usa ./prog si tu directorio no está</li></ul></div>
<div class="panel"><h3>Permisos de directorio</h3><ul><li><b>r</b> listar nombres · <b>w</b> crear/borrar entradas · <b>x</b> atravesar</li><li>Borrar fichero = w+x del <b>directorio</b></li><li>Modificar fichero = w del <b>fichero</b> + x del camino</li><li>Solo se aplica tu clase (u, g u o)</li></ul></div>
<div class="panel"><h3>Octal y bits especiales</h3><table><tr><td>r=4 w=2 x=1</td><td>7 rwx · 6 rw- · 5 r-x · 4 r--</td></tr><tr><td>setuid 4 · setgid 2 · sticky 1</td><td>s · s · t (mayúscula = sin x)</td></tr><tr><td>chmod 7</td><td>= 0007</td></tr><tr><td>4751</td><td>rwsr-x--x</td></tr><tr><td>311</td><td>-wx--x--x (nadie lee)</td></tr></table></div>
<div class="panel"><h3>umask</h3><ul><li>final = pedido AND NOT umask (no es una resta)</li><li>fichero 666 · directorio/ejecutable 777</li><li>022 → 644 / 755 · 002 → 664 / 775 · 005 → 662</li><li>umask buscada = 7 − permiso en cada clase (445 → 332)</li></ul></div>
<div class="panel"><h3>Enlaces e inodos</h3><ul><li>Duro: mismo inodo, contador +1, no entre sistemas de ficheros, no a rutas inexistentes</li><li>Simbólico: inodo propio, tamaño = bytes de la ruta, más lento, se rompe</li><li>Directorio: 2 + nº de subdirectorios enlaces</li><li>Inodo: todo menos el nombre. Raíz = 2.</li></ul></div>
<div class="panel"><h3>Órdenes de ficheros</h3><ul><li><code>cp -r</code> recursivo · <code>-p</code> conserva · <code>-i -n -b -u</code></li><li><code>dir/.</code> = solo el contenido</li><li><code>mv</code> en el mismo sistema = solo enlaces</li><li><code>mkdir -p -m 755</code> · <code>rmdir</code> solo vacíos</li><li><code>rm -r</code> árbol · <code>-f</code> gana a <code>-i</code></li><li><code>find ruta -name "pat"</code> · -size en bloques de 512</li><li><code>chmod -R</code> recursivo</li></ul></div>
<div class="panel"><h3>Números que caen</h3><ul><li>1969 Thompson y Ritchie · 1970 PDP-7 · luego PDP-11 · luego C</li><li>Nombres: 14 (System V) · 255 (BSD) · 255 bytes (ext4)</li><li>FAT32: 4 GiB por fichero</li><li>ls total: bloques de 1024 · find -size: bloques de 512</li><li>Consola = multi-user.target (3) · gráfico = graphical.target (5)</li><li>man: 1 órdenes · 2 llamadas · 3 biblioteca</li></ul></div>
<div class="panel"><h3>Directorios</h3><ul><li><code>/usr/bin</code> ejecutables · <code>/usr/include</code> cabeceras C</li><li><code>/etc</code> configuración (passwd: root root 1 rw-r--r--)</li><li><code>/dev</code> dispositivos · <code>/proc</code> virtual</li><li><code>/tmp</code> sticky · <code>/lost+found</code> fsck · <code>/var/log</code> logs</li></ul></div>`;
