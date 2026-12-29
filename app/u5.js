/* u5.js — Práctica 05: Administración Linux. Gestionando el software */
(window.UNITS = window.UNITS || []).push({
id: 'u5', order: 5, n: 'P05', title: 'Gestionando el software',
desc: 'Paquetes y dependencias, RPM frente a Debian, depósitos y sources.list, APT frente a dpkg, estados de dpkg -l, y cómo instalar, eliminar y actualizar.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l5-1', title: 'Paquetes y dependencias', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Vas a instalar el programa A y te avisa de que antes necesita las bibliotecas C y D. ¿Cómo se llama lo que necesita?', o: ['Dependencias', 'Depósitos', 'Checksums', 'Paquetes fuente'], a: 0 },
 { k: 'learn', h: 'Por qué existen los paquetes', b: `
<p>Los programas de Linux son muy <b>modulares</b>: casi ninguno lleva dentro todo lo que necesita. Las <b>dependencias</b> son el software que tiene que estar instalado para que un programa funcione bien.</p>
<div class="analogy"><b>Piénsalo así</b>Un paquete es un kit de montaje: trae las piezas (binarios, configuración) y unas instrucciones (qué otras piezas necesitas, qué hacer antes y qué hacer después de montarlo).</div>
<p>Un <b>paquete de software</b> es un fichero (a veces grande) con el producto a instalar y unas <b>reglas</b>:</p>
<ul><li><b>Gestión de dependencias</b>: solo se instala si lo que necesita ya está.</li>
<li><b>Preinstalación</b>: acciones antes de instalar (cambiar permisos, crear directorios…).</li>
<li><b>Postinstalación</b>: acciones después (ajustar la configuración, compilaciones anexas…).</li></ul>
<p>Si gestionas las dependencias a mano llegas al <b>infierno de las dependencias</b> (<i>dependency hell</i>): «para instalar A necesitas B, C y D…». Fue una de las razones por las que los novatos no usaban Linux.</p>
<p>Hoy cada distribución tiene un <b>sistema de paquetes</b>, basado en dos ideas: el <b>paquete</b> y el <b>depósito</b> (almacén o repositorio) de software.</p>` },
 { k: 'learn', h: 'Flatpak, Snap y AppImage', b: `
<p>Son alternativas que pueden convivir con el gestor de paquetes normal y tienen sus propios depósitos. La diferencia:</p>
<ul><li>Cada aplicación lleva <b>todas sus dependencias dentro</b>, aunque ya estén instaladas por otra.</li>
<li>Suelen ejecutarse en <b>entornos restringidos</b> que evitan interferir con otras aplicaciones.</li>
<li>Ventaja: a los desarrolladores les resulta fácil publicar una versión que funcione en <b>cualquier distribución</b>.</li>
<li>Inconveniente: <b>redundancia</b> de dependencias en disco e incluso en memoria.</li>
<li>Conclusión de la práctica: son más adecuadas para <b>aplicaciones de usuario final</b>; en <b>servidores</b>, donde importa usar bien los recursos, se siguen usando los gestores convencionales.</li>
<li><b>Flatpak</b> es una iniciativa de <b>Red Hat</b>; <b>Snap</b>, de <b>Canonical</b> (Ubuntu).</li></ul>` },
 { k: 'q', type: 'multi', q: '¿Qué reglas puede incluir un paquete de software?', o: ['Gestión de dependencias', 'Acciones de preinstalación', 'Acciones de postinstalación', 'Compilar siempre el código fuente', 'Pedir una licencia de pago'], a: [0, 1, 2] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['Snap', 'Canonical'], ['Flatpak', 'Red Hat'], ['Dependency hell', 'cadenas de dependencias gestionadas a mano'], ['Postinstalación', 'acciones tras instalar el producto']] },
 { k: 'q', type: 'tf', q: 'Las aplicaciones Snap o Flatpak comparten sus dependencias con las demás para ahorrar espacio.', a: false, e: '<p>Al revés: cada una trae las suyas, aunque ya existan. Por eso hay redundancia en disco y memoria.</p>' },
 { k: 'recap', points: ['Dependencias = software que tiene que estar instalado para que otro funcione.', 'Paquete = producto + reglas (dependencias, preinstalación, postinstalación).', 'Dependency hell: gestionar dependencias a mano.', 'Snap (Canonical), Flatpak (Red Hat), AppImage: traen sus dependencias; buenos para usuario final, no para servidores.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-2', title: 'Qué controla el sistema de paquetes', min: 7, steps: [
 { k: 'predict', type: 'mc', q: 'Desinstalas un programa que dejó 200 ficheros repartidos por el disco. ¿Tienes que saber dónde están?', o: ['No: el sistema de paquetes lleva la cuenta de todos', 'Sí, hay que buscarlos y borrarlos a mano', 'Solo los de configuración, que apt no conoce', 'Solo si los instaló root en vez de tu usuario'], a: 0 },
 { k: 'learn', h: 'Cinco conceptos clave', b: `
<ul><li><b>Paquete</b>: colección de archivos que se instalan juntos (programas, auxiliares, configuración). Se distribuye como un único archivo parecido a un tar o zip. Al instalarlo se copian decenas o cientos de ficheros y se ejecuta un guion de configuración.</li>
<li><b>Base de datos de archivos instalados</b>: cada fichero instalado, el paquete al que pertenece y más información.</li>
<li><b>Dependencias</b>: si MiPrograma necesita MiBibliotecaDeArbolesB, el sistema avisa e <b>impide</b> instalar el primero sin la segunda (o la instala él), y también impide <b>desinstalar</b> la biblioteca mientras MiPrograma siga instalado.</li>
<li><b>Checksums</b>: un número calculado a partir de un archivo. Si el archivo se daña o se modifica, ya no coincide con el guardado. La comprobación <b>no es automática</b>: se pide con <code>dpkg --verify</code> (o <code>dpkg -V</code>) y el paquete se arregla con <code>apt install --reinstall</code>.</li>
<li><b>Actualizar y desinstalar</b> es sencillo porque el sistema sabe qué ficheros son de cada paquete y qué depende de qué.</li></ul>` },
 { k: 'learn', h: 'RPM y Debian: dos sistemas incompatibles', b: `
<div class="tbl"><table><tr><th></th><th>Red Hat Package Manager</th><th>Debian Package System</th></tr>
<tr><td>Formato</td><td><code>.rpm</code></td><td><code>.deb</code></td></tr>
<tr><td>Distribuciones</td><td>Red Hat, Fedora, Rocky Linux, Alma Linux, y openSUSE (que no deriva de Red Hat)</td><td>Debian, Ubuntu, Linux Mint, Elementary OS</td></tr></table></div>
<ul><li>Hacen lo mismo pero son <b>incompatibles</b>: distinto formato y distinta base de datos. No se instala un .rpm directamente en Debian ni al revés.</li>
<li>Se pueden tener los dos en un sistema, pero es <b>desaconsejable</b>: con bases de datos separadas, ninguno sabe lo que instaló el otro y el sistema puede quedar inestable. Por eso cada distribución usa solo uno.</li></ul>` },
 { k: 'q', type: 'match', q: 'Empareja cada distribución con su sistema de paquetes.', pairs: [['Fedora', 'RPM (.rpm)'], ['openSUSE', 'RPM (.rpm), aunque no deriva de Red Hat'], ['Ubuntu', 'Debian (.deb)'], ['Linux Mint', 'Debian (.deb)']] },
 { k: 'q', type: 'mc', q: '¿Para qué sirve un checksum en el sistema de paquetes?', o: ['Para detectar si un archivo instalado ha cambiado', 'Para resolver las dependencias del paquete', 'Para comprimir el paquete antes de descargarlo', 'Para firmar los depósitos y saber que son oficiales'], a: 0, e: '<p>Y la comprobación hay que pedirla: <code>dpkg -V</code>.</p>' },
 { k: 'q', type: 'tf', q: 'Instalar el mismo programa con RPM y con el sistema Debian a la vez es seguro, porque comparten la base de datos.', a: false, e: '<p>Sus bases de datos son distintas: uno no sabe lo que hizo el otro y el sistema puede quedar inestable.</p>' },
 { k: 'recap', points: ['El sistema de paquetes guarda qué fichero es de qué paquete y las dependencias.', 'Impide instalar sin dependencias y quitar algo que otro necesita.', 'Checksums: detectan daños; se comprueban con dpkg -V y se arregla con apt install --reinstall.', 'RPM (.rpm: Red Hat, Fedora, Rocky, Alma, openSUSE) y Debian (.deb: Debian, Ubuntu, Mint): incompatibles.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-3', title: 'Depósitos y sources.list', min: 10, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué es un depósito (repositorio) de software?', o: ['Un catálogo de paquetes, normalmente en un servidor', 'La carpeta donde se instala cada programa', 'Un paquete grande que contiene otros paquetes', 'La base de datos local de dpkg con lo instalado'], a: 0 },
 { k: 'learn', h: 'Depósitos', b: `
<ul><li>Un <b>depósito o almacén de software</b> es una lista o catálogo de paquetes instalables. Así el sistema de paquetes sabe qué software hay para instalar o actualizar, y de dónde descargarlo.</li>
<li>Suele estar en un servidor de confianza de la distribución (también puede ser un CD o DVD). Ubuntu: <code>http://archive.ubuntu.com</code> (principal) y <code>http://security.ubuntu.com</code> (solo actualizaciones de seguridad).</li>
<li>El administrador <b>no accede directamente</b> a los depósitos: lo hace a través de las herramientas del sistema de paquetes.</li></ul>
<p>Ubuntu clasifica los paquetes en <b>categorías</b>:</p>
<div class="tbl"><table><tr><th>Categoría</th><th>¿Libre?</th><th>¿Soporte de Canonical?</th></tr>
<tr><td><b>main</b></td><td>sí</td><td><b>sí</b>: lo que se instala normalmente; sistema estable y con soporte</td></tr>
<tr><td><b>restricted</b></td><td><b>no</b> (drivers de NVidia, red, paneles táctiles; software de pago)</td><td>sí</td></tr>
<tr><td><b>universe</b></td><td>sí</td><td>no</td></tr>
<tr><td><b>multiverse</b></td><td>no</td><td>no</td></tr></table></div>
<p><b>Backports</b> no es una categoría, sino un depósito aparte (<code>noble-backports</code>) con versiones más nuevas de algunos programas, traídas de versiones posteriores de Ubuntu. Tiene paquetes de las cuatro categorías y APT no instala nada de él salvo que se le pida.</p>
<div class="mnemo"><b>Para recordarlo</b>main y restricted tienen soporte; universe y multiverse no. main y universe son libres; restricted y multiverse no.</div>` },
 { k: 'learn', h: 'Leer /etc/apt/sources.list', b: `
<p>Formato clásico (<code>.list</code>), una línea por depósito, con 4 o más campos:</p>
<pre class="code">deb http://es.archive.ubuntu.com/ubuntu/ precise main restricted
 ①           ②                         ③         ④</pre>
<ol><li><b>Tipo</b>: <code>deb</code> = paquetes <b>binarios</b> (ya compilados y enlazados, listos para instalar); <code>deb-src</code> = paquetes de <b>código fuente</b> (hay que compilarlos).</li>
<li><b>Dirección</b> del depósito: una URL, el CD de instalación o un directorio local.</li>
<li><b>Distribución</b>: el nombre en clave de la versión (precise = 12.04 LTS).</li>
<li><b>Categorías</b> (main, restricted…). En el CD de instalación solo hay main y restricted.</li></ol>
<p>Entre el 1.º y el 2.º puede ir una lista de opciones entre corchetes: <code>[arch=amd64 signed-by=/usr/share/keyrings/clave.gpg]</code>.</p>
<p>Lectura: «en el depósito de esa URL hay paquetes binarios de la distribución precise, de las categorías main y restricted».</p>
<p><b>Formato moderno</b> (deb822, ficheros <code>.sources</code>). Desde Ubuntu 24.04 la instalación escribe en <code>/etc/apt/sources.list.d/ubuntu.sources</code> y sources.list solo tiene un comentario:</p>
<pre class="code">Types: deb                                      ← campo 1
URIs: http://archive.ubuntu.com/ubuntu/         ← campo 2
Suites: noble noble-updates noble-backports     ← campo 3 (admite varias)
Components: main restricted universe multiverse ← campos 4 y siguientes
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg   ← clave que firma el depósito</pre>` },
 { k: 'learn', h: 'Nombres de versiones y de paquetes', b: `
<ul><li>Cada versión de Ubuntu tiene un adjetivo + un animal. Desde la 6.06 Dapper Drake van en orden alfabético. El número es <b>año.mes</b>; la primera fue la 4.10 Warty Warthog. LTS = Long Term Support.</li></ul>
<div class="tbl"><table><tr><th>Versión</th><th>Nombre</th><th>En los ficheros</th></tr>
<tr><td>12.04 LTS</td><td>Precise Pangolin</td><td>precise</td></tr><tr><td>20.04 LTS</td><td>Focal Fossa</td><td>focal</td></tr>
<tr><td>22.04 LTS</td><td>Jammy Jellyfish</td><td>jammy</td></tr><tr><td><b>24.04 LTS (aula)</b></td><td><b>Noble Numbat</b></td><td>noble</td></tr><tr><td>26.04 LTS (casa)</td><td>Resolute Raccoon</td><td>resolute</td></tr></table></div>
<p><b>Nombre de un paquete Debian</b>: <code>nombre_versión-revisión_arquitectura.deb</code></p>
<div class="lsline"><span class="a">zsh<small>paquete</small></span><span>_</span><span class="b">5.9<small>versión del programa</small></span><span>-</span><span class="b">6ubuntu2<small>revisión Debian 6, 2.ª de Ubuntu</small></span><span>_</span><span class="a">amd64<small>arquitectura</small></span><span>.deb</span></div>
<p>Arquitecturas: <code>amd64</code>, <code>arm64</code> o <code>all</code> (no depende de ella, como la documentación).</p>` },
 { k: 'demo', h: 'Los depósitos del aula', cmds: ['cat /etc/apt/sources.list', 'cat /etc/apt/sources.list.d/ubuntu.sources'], notes: ['En 24.04 solo queda un comentario que remite al otro fichero.', 'Formato deb822: dos bloques, el principal y el de seguridad.'] },
 { k: 'q', type: 'order', q: 'Ordena los campos de una línea clásica de sources.list.', items: ['deb', 'http://es.archive.ubuntu.com/ubuntu/', 'precise', 'main restricted'], sep: ' ' },
 { k: 'q', type: 'match', q: 'Empareja cada categoría con su descripción.', pairs: [['main', 'libre y con soporte de Canonical'], ['restricted', 'no libre, con soporte (drivers)'], ['universe', 'libre, sin soporte oficial'], ['multiverse', 'no libre, sin soporte'], ['backports', 'depósito con versiones más nuevas']] },
 { k: 'q', type: 'fill', q: 'Descompón el paquete <code>zsh_5.9-6ubuntu2_amd64.deb</code>.', blanks: [{ l: 'Nombre', a: ['zsh'], s: 'zsh' }, { l: 'Versión del programa', a: ['5.9'], s: '5.9' }, { l: 'Revisión', a: ['6ubuntu2'], s: '6ubuntu2' }, { l: 'Arquitectura', a: ['amd64'], s: 'amd64' }] },
 { k: 'q', type: 'tf', q: 'Una línea que empieza por <code>deb-src</code> describe un depósito de paquetes binarios listos para instalar.', a: false, e: '<p>deb-src es código fuente; deb, binarios.</p>' },
 { k: 'recap', points: ['Depósito = catálogo de paquetes (archive.ubuntu.com, security.ubuntu.com); se usa a través de las herramientas.', 'main (libre+soporte), restricted (no libre+soporte), universe (libre), multiverse (no libre); backports aparte.', 'Línea clásica: tipo (deb/deb-src) · URL · distribución · categorías.', 'deb822: Types, URIs, Suites, Components, Signed-By. 24.04 = noble.', 'nombre_versión-revisión_arquitectura.deb'], feyn: 'Lee en voz alta, como frase, la línea «deb http://es.archive.ubuntu.com/ubuntu/ precise main restricted».' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-4', title: 'APT y dpkg', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Cuál de las dos herramientas puede <b>descargar</b> un paquete de un depósito e instalarlo con sus dependencias?', o: ['apt (o apt-get)', 'dpkg, con la opción -i', 'Las dos, apt y dpkg', 'Ninguna de las dos'], a: 0 },
 { k: 'learn', h: 'Dos herramientas, dos niveles', b: `
<figure class="dia"><svg viewBox="0 0 520 170" role="img" aria-label="APT usa los depósitos y dpkg; dpkg instala ficheros .deb locales">
<rect class="bx" x="10" y="20" width="140" height="44" rx="8"/><text x="80" y="47" text-anchor="middle">depósitos</text>
<rect class="bxa" x="200" y="20" width="120" height="44" rx="8"/><text x="260" y="47" text-anchor="middle">APT</text>
<rect class="bxb" x="200" y="110" width="120" height="44" rx="8"/><text x="260" y="137" text-anchor="middle">dpkg</text>
<rect class="bxo" x="370" y="110" width="140" height="44" rx="8"/><text x="440" y="137" text-anchor="middle">sistema</text>
<path class="lna" d="M150 42 L200 42"/><text x="175" y="34" text-anchor="middle" class="acc">descarga</text>
<path class="lna" d="M260 64 L260 110"/><text x="300" y="92" class="acc">usa por debajo</text>
<path class="lna" d="M320 132 L370 132"/>
<rect class="bx" x="10" y="110" width="140" height="44" rx="8"/><text x="80" y="137" text-anchor="middle">fichero.deb local</text><path class="ln" d="M150 132 L200 132"/>
</svg><figcaption>APT resuelve dependencias y descarga; dpkg instala lo que ya tienes en disco.</figcaption></figure>
<ul><li>El sistema de paquetes Debian trae la suite <b>APT</b> (Advanced Packaging Tool) y la orden <b>dpkg</b> (Debian PacKaGe tool). Con interfaz más elaborada: dselect, aptitude y synaptic.</li>
<li><code>apt-get</code> o <code>apt</code> (desde Ubuntu 14.04): lee los depósitos de <code>/etc/apt/sources.list</code> y <code>/etc/apt/sources.list.d/</code>, y los paquetes instalados de la base de datos de dpkg (<code>/var/lib/dpkg/status</code>).</li>
<li>Las acciones que <b>modifican</b> el sistema (install, remove, update…) necesitan root: van con <b>sudo</b>. Las de <b>consulta</b> (list, show, search) no.</li>
<li><code>apt [opciones] [acción] [paquetes]</code> · <code>dpkg [opciones] [acción] [fichero.deb | nombre de paquete]</code>. Un paquete de código fuente no es un único fichero, sino un <code>.dsc</code> con uno o varios comprimidos.</li></ul>` },
 { k: 'learn', h: 'Diferencias que caen', b: `
<div class="tbl"><table><tr><th></th><th>APT</th><th>dpkg</th></tr>
<tr><td>Relación</td><td>usa dpkg por debajo</td><td>la herramienta «oculta»</td></tr>
<tr><td>Descarga de depósitos</td><td><b>sí</b>, en una sola orden</td><td><b>no</b>: solo ficheros .deb locales</td></tr>
<tr><td>Dependencias</td><td>las busca e instala solo</td><td><b>no las instala</b>: avisa con un error</td></tr>
<tr><td>Listar</td><td><code>apt list</code>: todo lo que conoce; <code>apt list --installed</code>: lo instalado</td><td><code>dpkg --list</code>: solo lo local</td></tr></table></div>
<ul><li>Si instalas con dpkg y faltan dependencias, después ejecuta <code>sudo apt install -f</code> para repararlas.</li>
<li>APT también instala un .deb local resolviendo dependencias: <code>sudo apt install ./fichero.deb</code> (el <code>./</code> indica que es un fichero, no un nombre de paquete).</li></ul>` },
 { k: 'demo', h: 'Sin sudo no se instala', cmds: ['apt list --installed', 'apt install tree', 'sudo apt install tree', 'tree'], notes: ['Consultar no necesita root.', 'Instalar sin sudo: error de bloqueo, «¿Es usted root?».', 'Con sudo sí.', 'La orden ya existe.'] },
 { k: 'q', type: 'match', q: '¿Qué herramienta harías servir?', pairs: [['Descargar e instalar con dependencias', 'apt'], ['Instalar un .deb que ya tienes, sin resolver dependencias', 'dpkg -i'], ['Reparar dependencias rotas', 'apt install -f'], ['Listar todo lo que hay en los depósitos', 'apt list']] },
 { k: 'term', task: 'Muestra <b>cuántas</b> líneas da la lista de paquetes instalados usando <code>apt</code> y <code>wc</code>.', checks: [{ t: 'cmd', re: 'apt(-get)? list .*--installed.*\\|\\s*wc -l|apt list -i.*\\|\\s*wc -l', l: 'Has conectado apt list --installed con wc -l' }, { t: 'out', re: '^\\d+$', l: 'La salida es un número' }], hint: 'apt list con la opción de instalados, y una tubería a wc.', sol: ['apt list --installed | wc -l'], e: '<p>Ojo: apt list añade una línea «Listando… Hecho», así que el número real de paquetes es uno menos.</p>' },
 { k: 'term', task: 'En tu directorio tienes <code>nmap_7.94_amd64.deb</code>. Instálalo con <b>dpkg</b>; verás que faltan dependencias. Después repáralo con <b>APT</b>.', setup: { mk: [['nmap_7.94_amd64.deb', 'f', 0o644, '!<arch>']] }, checks: [{ t: 'cmd', re: 'dpkg (-i|--install) ', l: 'Has usado dpkg -i' }, { t: 'pkg', n: 'nmap', st: 'ii', l: 'nmap queda instalado (estado ii)' }], hint: 'sudo dpkg -i fichero; luego la opción de APT que arregla dependencias.', sol: ['sudo dpkg -i nmap_7.94_amd64.deb', 'sudo apt install -f'] },
 { k: 'q', type: 'tf', q: 'dpkg puede buscar un paquete en los depósitos y descargarlo.', a: false, e: '<p>dpkg solo trabaja con ficheros locales y con lo instalado.</p>' },
 { k: 'recap', points: ['APT (apt/apt-get) usa dpkg por debajo, descarga y resuelve dependencias.', 'dpkg: solo .deb locales y no instala dependencias (luego sudo apt install -f).', 'Modificar = sudo; consultar (list, show, search) no.', 'apt list (todo) · apt list --installed · dpkg --list (solo local).'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-5', title: 'Estado de los paquetes: dpkg -l', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '<code>dpkg -l</code> muestra <code>ii</code> delante de bash. ¿Qué significa?', o: ['Debería estar instalado y lo está, sin errores', 'Está instalado dos veces, en dos versiones', 'Está instalado pero a medias, incompleto', 'Está pendiente de instalar en la próxima actualización'], a: 0 },
 { k: 'learn', h: 'Tres caracteres de estado', b: `
<p><code>dpkg -l</code> lista todos los paquetes instalados (en el terminal, con paginador: espacio avanza, <code>q</code> sale). La primera columna tiene tres caracteres:</p>
<div class="lsline"><span class="a">r<small>1.º deseado</small></span><span class="b">c<small>2.º actual</small></span><span> <small>3.º error</small></span></div>
<div class="tbl"><table><tr><th>1.º · estado deseado</th><th>2.º · estado actual</th><th>3.º · error</th></tr>
<tr><td><b>i</b> debería estar instalado<br><b>r</b> debería estar eliminado, conservando la configuración<br><b>p</b> debería estar purgado (también la configuración)<br><b>h</b> retenido (no se puede modificar)<br><b>u</b> desconocido</td>
<td><b>i</b> instalado<br><b>c</b> solo quedan los ficheros de configuración<br><b>n</b> no instalado<br><b>U</b> desempaquetado: el guion de configuración no terminó<br><b>F</b> medio configurado<br><b>H</b> medio instalado<br><b>W</b>/<b>t</b> esperando disparadores (<i>triggers</i>)</td>
<td>espacio = sin errores<br><b>R</b> requiere reinstalación</td></tr></table></div>
<ul><li>Los más vistos: <b>ii</b> (todo bien) y <b>rc</b> (eliminado, pero quedan sus ficheros de configuración).</li>
<li>La <b>retención no es un error</b>: va en el primer carácter (<code>hi</code>) y se activa con <code>sudo apt-mark hold paquete</code>.</li></ul>` },
 { k: 'learn', h: 'Consultar un paquete', b: `
<div class="tbl"><table><tr><th>Orden</th><th>Qué muestra</th></tr>
<tr><td><code>dpkg -l 'zi*'</code></td><td>el estado de los paquetes cuyo nombre encaja (patrón entre comillas)</td></tr>
<tr><td><code>dpkg -L zip</code></td><td>todos los ficheros que instaló el paquete (binario, manual, documentación…)</td></tr>
<tr><td><code>dpkg -s zip</code></td><td>información (estado, tamaño, dependencias, recomendados…) <b>solo si está instalado</b></td></tr>
<tr><td><code>apt show zip</code></td><td>lo mismo, también para paquetes <b>no</b> instalados; su <b>Section</b> dice la categoría (<code>universe/utils</code> = universe; sin prefijo = main) y <b>Homepage</b> la web del proyecto</td></tr>
<tr><td><code>apt policy zip</code></td><td>versión instalada, candidata y de qué depósito viene (también lo dice APT-Sources en apt show)</td></tr>
<tr><td><code>whereis zsh</code></td><td>dónde hay ficheros relacionados (no consulta el sistema de paquetes, mira directorios habituales)</td></tr></table></div>` },
 { k: 'demo', h: 'Interrogando a zip y tree', cmds: ["dpkg -l 'zi*'", 'dpkg -L zip', 'dpkg -s zip', 'apt show tree', 'apt policy tree'], notes: ['ii: instalado y bien.', 'No solo /usr/bin/zip: también manuales y documentación.', 'Depends y Recommends.', 'tree no está instalado y aun así apt show lo describe. Section: universe/utils.', 'Instalados: (ninguno).'] },
 { k: 'q', type: 'match', q: 'Empareja cada letra con su significado en <code>dpkg -l</code>.', pairs: [['1.º <code>r</code>', 'debería estar eliminado, conservando configuración'], ['1.º <code>h</code>', 'retenido'], ['2.º <code>c</code>', 'solo quedan ficheros de configuración'], ['2.º <code>U</code>', 'desempaquetado, sin configurar'], ['3.º <code>R</code>', 'requiere reinstalación']] },
 { k: 'q', type: 'mc', q: '¿Qué significa el estado <code>rc</code>?', o: ['Se eliminó y solo quedan sus ficheros de configuración', 'Requiere configuración: el guion de instalación falló', 'Está retenido y configurado, no se actualizará', 'Reinstalación completada después de un error'], a: 0 },
 { k: 'q', type: 'mc', q: 'Quieres ver la información de un paquete que <b>todavía no has instalado</b>. ¿Qué orden usas?', o: ['apt show paquete', 'dpkg -s paquete', 'dpkg -L paquete', 'dpkg -l paquete'], a: 0, e: '<p>dpkg -s y dpkg -L solo funcionan con paquetes instalados.</p>' },
 { k: 'term', task: 'Averigua <b>qué ficheros instaló</b> el paquete <code>zip</code> y después consulta su <b>información</b> (estado, dependencias) con dpkg.', checks: [{ t: 'cmd', re: '^dpkg (-L|--listfiles) zip', l: 'Has listado sus ficheros' }, { t: 'cmd', re: '^dpkg (-s|--status) zip', l: 'Has consultado su información' }], sol: ['dpkg -L zip', 'dpkg -s zip'] },
 { k: 'recap', points: ['dpkg -l: 1.º deseado (i r p h u), 2.º actual (i c n U F H W t), 3.º error (R).', 'ii = todo bien; rc = eliminado con configuración residual; hi = retenido (apt-mark hold).', "dpkg -l 'patrón', dpkg -L ficheros, dpkg -s info (instalados), apt show (todos), apt policy (depósito)."] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-6', title: 'Instalar paquetes', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Antes de instalar nada, ¿qué orden conviene ejecutar?', o: ['sudo apt update', 'sudo apt install', 'dpkg -l', 'sudo apt autoremove'], a: 0, e: '<p>Actualiza la lista de paquetes para instalar la versión más reciente y evitar errores.</p>' },
 { k: 'learn', h: 'apt install y sus cuatro fases', b: `
<pre class="code">sudo apt install nombrePaquete       (recomendado para el usuario)
sudo apt-get install nombrePaquete   (para guiones y uso avanzado)</pre>
<ul><li>Busca el paquete en los depósitos, lo descarga en <code>/var/cache/apt/archives/</code>, lo instala y ejecuta el guion de postinstalación. <b>apt</b> borra después esos .deb para no ocupar espacio; <b>apt-get</b> los deja.</li>
<li>Si tiene dependencias, las descarga e instala también.</li></ul>
<ol><li><b>Leer</b> los depósitos: lista de paquetes disponibles, árbol de dependencias y estado actual. Así sabe si se puede instalar.</li>
<li><b>Mensajes</b>: paquetes adicionales que necesita (dependencias), paquetes <b>sugeridos</b> (no se instalan) y, si hay adicionales, pide confirmación <code>[S/n]</code>.</li>
<li><b>Descargar</b> los .deb, desempaquetarlos e instalarlos.</li>
<li><b>Configurar</b>: guion de postinstalación. El paquete queda listo.</li></ol>
<ul><li><code>-d</code> o <code>--download-only</code>: solo descarga en /var/cache/apt/archives/ (para llevarlo en un pendrive a un equipo sin red).</li>
<li>En Ubuntu el programa del paquete bat se llama <code>batcat</code>; en 26.04 neofetch no existe y su equivalente es <code>fastfetch</code>.</li>
<li>Paquetes divertidos para probar: sl, cowsay, fortune, tree, figlet, cmatrix, asciiquarium…</li></ul>` },
 { k: 'demo', h: 'Instalación completa de nmap', cmds: ['sudo apt update', 'sudo apt install nmap', 'dpkg -l nmap', 'nmap'], notes: ['Fase previa: refrescar la lista.', 'Mira las fases: dependencias adicionales, confirmación, descarga, desempaquetado y «Configurando».', 'ii', 'Ya funciona.'] },
 { k: 'q', type: 'order', q: 'Ordena las fases de <code>apt install</code>.', items: ['leer depósitos y construir el árbol de dependencias', 'informar de paquetes adicionales y sugeridos, y pedir confirmación', 'descargar, desempaquetar e instalar', 'ejecutar el guion de postinstalación'] },
 { k: 'term', task: 'Actualiza la lista de paquetes, instala <code>tree</code> y úsalo para ver tu directorio.', checks: [{ t: 'order', res: ['apt(-get)? update', 'apt(-get)? install .*tree'], l: 'Primero update, después install' }, { t: 'pkg', n: 'tree', st: 'ii', l: 'tree queda instalado (ii)' }, { t: 'cmd', re: '^tree', l: 'Has ejecutado tree' }], sol: ['sudo apt update', 'sudo apt install tree', 'tree'] },
 { k: 'term', task: 'Descarga <b>sin instalar</b> el paquete <code>nmap</code> y sus dependencias, para llevarlos a un ordenador sin red. Comprueba dónde quedan.', checks: [{ t: 'deb', re: '^nmap_', l: 'El .deb de nmap está en /var/cache/apt/archives/' }, { t: 'pkg', n: 'nmap', st: 'un', l: 'nmap no se ha instalado' }], hint: 'apt-get install con la opción de solo descarga.', sol: ['sudo apt-get install -d nmap', 'ls /var/cache/apt/archives'] },
 { k: 'q', type: 'mc', q: '¿Dónde descarga apt-get los ficheros .deb?', o: ['/var/cache/apt/archives/', '/etc/apt/sources.list.d/', '/var/lib/dpkg/', '/usr/share/doc/'], a: 0, mono: true },
 { k: 'q', type: 'tf', q: '<code>apt install tree</code> sin sudo instala el paquete solo para tu usuario.', a: false, e: '<p>Falla: instalar modifica el sistema y exige root. Verás «¿Es usted root?».</p>' },
 { k: 'recap', points: ['Antes de instalar: sudo apt update.', 'sudo apt install p (o apt-get): descarga a /var/cache/apt/archives/, instala dependencias y configura.', 'Fases: leer y resolver → avisos y confirmación → descargar e instalar → postinstalación.', '-d / --download-only solo descarga. apt borra los .deb; apt-get no.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-7', title: 'Eliminar paquetes', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'Tras <code>sudo apt remove zsh</code>, ¿se borran sus ficheros de configuración?', o: ['No, se conservan', 'Sí, todos', 'Solo los de tu usuario', 'Depende de la umask'], a: 0 },
 { k: 'learn', h: 'remove, purge y autoremove', b: `
<div class="tbl"><table><tr><th>Orden</th><th>Qué elimina</th><th>Estado en dpkg -l</th></tr>
<tr><td><code>sudo apt remove p</code></td><td>el paquete, <b>no</b> su configuración</td><td><b>rc</b></td></tr>
<tr><td><code>sudo apt remove --purge p</code> = <code>sudo apt purge p</code></td><td>el paquete <b>y</b> su configuración</td><td>desaparece</td></tr>
<tr><td><code>sudo apt autoremove</code></td><td>las dependencias instaladas automáticamente que ya nadie necesita</td><td></td></tr>
<tr><td><code>sudo apt autoremove --purge</code></td><td>esas dependencias y su configuración</td><td></td></tr>
<tr><td><code>-y</code> · <code>--yes</code> · <code>--assume-yes</code></td><td>responde «sí» a todo: no pregunta</td><td></td></tr></table></div>
<p><b>Fases de remove</b>: (1) leer depósitos y comprobar que quitarlo no rompe nada; (2) mensajes, por ejemplo «se instalaron de forma automática y ya no son necesarios… use sudo apt autoremove»; (3) pedir confirmación; (4) borrar los ficheros del paquete, <b>salvo la configuración</b>; (5) guion de posdesinstalación (por ejemplo, rehacer el índice del manual, man-db).</p>
<div class="key"><b>El caso zsh</b>Tras <code>remove</code>, <code>dpkg -l zsh</code> muestra <b>rc</b>. Sus ficheros de <code>/etc/zsh</code> son del paquete <code>zsh-common</code>, instalado como dependencia, que sigue ahí. Para no dejar nada: <code>sudo apt purge zsh</code> y <code>sudo apt autoremove --purge</code>.</div>` },
 { k: 'demo', h: 'Quitar zsh paso a paso', setup: { pkgs: { zsh: 'ii', 'zsh-common': 'ii' }, auto: ['zsh-common'] }, cmds: ['dpkg -l zsh', 'sudo apt-get remove zsh', 'dpkg -l zsh', 'zsh', 'whereis zsh', 'sudo apt purge zsh', 'sudo apt autoremove --purge', 'dpkg -l zsh'], notes: ['ii', 'Avisa de que zsh-common ya no hace falta.', 'rc: eliminado, con configuración residual.', 'Ya no se puede ejecutar.', 'Quedan /etc/zsh y /usr/share/zsh (de zsh-common).', 'Purga la configuración de zsh.', 'Y retira zsh-common con la suya.', 'Ya no queda nada.'] },
 { k: 'q', type: 'match', q: 'Empareja cada orden con su efecto.', pairs: [['<code>apt remove p</code>', 'quita p, deja su configuración'], ['<code>apt purge p</code>', 'quita p y su configuración'], ['<code>apt autoremove</code>', 'quita dependencias que ya no se usan'], ['<code>-y</code>', 'no pide confirmación']] },
 { k: 'term', task: 'Desinstala <code>cowsay</code> <b>sin que te pregunte nada</b>.', setup: { pkgs: { cowsay: 'ii' } }, checks: [{ t: 'pkg', n: 'cowsay', st: ['un', 'rc'], l: 'cowsay ya no está instalado' }, { t: 'cmd', re: '(^|\\s)(-y|--yes|--assume-yes)(\\s|$)', l: 'Has usado la opción que responde sí' }], sol: ['sudo apt-get -y remove cowsay'] },
 { k: 'term', task: 'Elimina <code>zsh</code> <b>por completo</b>: el paquete, su configuración y la dependencia <code>zsh-common</code> que se instaló con él.', setup: { pkgs: { zsh: 'ii', 'zsh-common': 'ii' }, auto: ['zsh-common'] }, checks: [{ t: 'pkg', n: 'zsh', st: 'un', l: 'zsh purgado' }, { t: 'pkg', n: 'zsh-common', st: 'un', l: 'zsh-common purgado' }], hint: 'purge para zsh y autoremove con --purge para lo que queda.', sol: ['sudo apt purge zsh', 'sudo apt autoremove --purge'] },
 { k: 'q', type: 'mc', q: 'Tras <code>sudo apt-get remove zsh</code>, <code>dpkg -l zsh</code> muestra:', o: ['rc', 'ii', 'un', 'pn'], a: 0, mono: true },
 { k: 'recap', points: ['remove deja la configuración (estado rc); purge o remove --purge la quita.', 'autoremove quita dependencias automáticas huérfanas; con --purge, también su configuración.', '-y / --yes / --assume-yes: no pregunta.', 'remove: leer → mensajes → confirmar → borrar (menos configuración) → posdesinstalación.'] }
]},
/* ---------------------------------------------------------------- */
{ id: 'l5-8', title: 'Actualizar el sistema', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué hace <code>sudo apt update</code>?', o: ['Actualiza la lista de paquetes disponibles; no instala nada', 'Instala las versiones nuevas de todos los paquetes', 'Actualiza el núcleo y reinicia si hace falta', 'Borra los paquetes antiguos que ya no se usan'], a: 0 },
 { k: 'learn', h: 'update, upgrade y full-upgrade', b: `
<div class="tbl"><table><tr><th>Orden</th><th>Qué hace</th></tr>
<tr><td><code>sudo apt update</code> / <code>apt-get update</code></td><td>actualiza la <b>lista</b> de paquetes disponibles desde los depósitos de sources.list y sources.list.d. Imprescindible antes de actualizar o instalar.</td></tr>
<tr><td><code>sudo apt upgrade</code></td><td>actualiza los paquetes instalados <b>sin instalar ni eliminar</b> ninguno</td></tr>
<tr><td><code>sudo apt-get dist-upgrade</code> = <code>sudo apt full-upgrade</code></td><td>actualiza todo resolviendo dependencias en el mejor orden; <b>puede</b> instalar o eliminar paquetes si hace falta</td></tr>
<tr><td><code>sudo apt-mark hold p</code></td><td>retiene p para que no se actualice (estado hi)</td></tr></table></div>
<p>El orden para dejar el sistema al día: <b>update</b> y después <b>dist-upgrade</b> (con apt, full-upgrade). Puede tardar minutos según la conexión y el tiempo desde la última vez.</p>` },
 { k: 'learn', h: 'Repaso: instalar y quitar zsh de principio a fin', b: `
<ol><li><code>sudo apt update</code> (y recomendable <code>sudo apt upgrade</code>).</li>
<li>Comprobar que no está: <code>dpkg -l zsh</code> («no se ha encontrado ningún paquete») o <code>dpkg -L zsh</code> («no está instalado»).</li>
<li>Instalar: <code>sudo apt-get install zsh</code>.</li>
<li>Comprobar: <code>dpkg -l zsh</code> → <b>ii</b>; <code>dpkg -L zsh</code> → sus ficheros; <code>ls -al /bin/zsh*</code> → zsh y zsh5 (zsh5 es un guion de compatibilidad que avisa de que desaparecerá).</li>
<li>Probarlo: <code>zsh</code> (la primera vez sale zsh-newuser-install; <code>q</code> sale sin crear nada); <code>echo $ZSH_VERSION</code>; <code>exit</code>.</li>
<li>Quitarlo: <code>sudo apt-get remove zsh</code> (o con <code>-y</code>) → <code>dpkg -l zsh</code> muestra <b>rc</b>. En el mismo terminal, zsh da «/usr/bin/zsh: No existe el archivo»; en uno nuevo, «No se ha encontrado la orden zsh, pero se puede instalar con sudo apt install zsh».</li>
<li>Limpiar del todo: <code>sudo apt purge zsh</code> y <code>sudo apt autoremove --purge</code>.</li></ol>` },
 { k: 'q', type: 'order', q: 'Ordena el ciclo completo con zsh.', items: ['sudo apt update', 'dpkg -l zsh (no está)', 'sudo apt install zsh', 'dpkg -l zsh (ii)', 'sudo apt remove zsh', 'dpkg -l zsh (rc)', 'sudo apt purge zsh'] },
 { k: 'term', task: 'Deja el sistema completamente actualizado: refresca la lista de paquetes y haz la actualización que <b>puede</b> instalar o eliminar paquetes si hace falta.', checks: [{ t: 'order', res: ['apt(-get)? update', 'apt(-get)? (full-upgrade|dist-upgrade)'], l: 'update y después full-upgrade (o dist-upgrade)' }], sol: ['sudo apt update', 'sudo apt full-upgrade'] },
 { k: 'q', type: 'match', q: 'Empareja.', pairs: [['<code>apt update</code>', 'refresca la lista de paquetes'], ['<code>apt upgrade</code>', 'actualiza sin instalar ni eliminar'], ['<code>apt full-upgrade</code>', 'actualiza pudiendo instalar o eliminar'], ['<code>apt-mark hold</code>', 'impide que un paquete se actualice']] },
 { k: 'q', type: 'tf', q: '<code>sudo apt upgrade</code> puede eliminar paquetes instalados si hace falta para actualizar.', a: false, e: '<p>Eso lo hace full-upgrade (dist-upgrade con apt-get). upgrade no instala ni elimina.</p>' },
 { k: 'recap', points: ['update refresca la lista; upgrade actualiza sin instalar ni quitar; full-upgrade/dist-upgrade puede hacerlo.', 'Orden: update y luego dist-upgrade (full-upgrade).', 'Ciclo: comprobar (dpkg -l) → instalar → ii → remove → rc → purge.'], feyn: 'Explica a un compañero la diferencia entre update y upgrade.' }
]}
],
bossQs: [
 { id: 'b5-1', ref: 'l5-1', q: 'Las dependencias de un programa son:', o: ['Otro software que necesita para funcionar', 'Los ficheros de configuración del programa', 'Los depósitos de donde se descarga el programa', 'Los usuarios que tienen permiso para usarlo'], a: 0 },
 { id: 'b5-2', ref: 'l5-1', q: 'Snap es una iniciativa de:', o: ['Canonical', 'Red Hat', 'Debian', 'Linux Foundation'], a: 0 },
 { id: 'b5-3', ref: 'l5-1', q: 'Principal inconveniente de Flatpak, Snap y AppImage:', o: ['Redundancia de dependencias en disco y en memoria', 'Solo funcionan en Ubuntu y sus derivadas', 'No pueden convivir con los paquetes de apt', 'No tienen depósitos: hay que descargarlos a mano'], a: 0 },
 { id: 'b5-4', ref: 'l5-2', q: '¿Qué orden comprueba los checksums de los ficheros instalados?', o: ['dpkg --verify (dpkg -V)', 'dpkg -s (--status)', 'dpkg -L (--listfiles)', 'sudo apt update && upgrade'], a: 0 },
 { id: 'b5-5', ref: 'l5-2', q: 'openSUSE usa el sistema de paquetes:', o: ['RPM, aunque no deriva de Red Hat', 'Debian (.deb), como Ubuntu', 'Snap, como paquetes universales', 'pacman, el de Arch Linux'], a: 0 },
 { id: 'b5-6', ref: 'l5-2', q: 'Instalar RPM y el sistema Debian en la misma máquina es desaconsejable porque:', o: ['Cada uno tiene su base de datos y no ve lo del otro', 'Es imposible técnicamente tenerlos a la vez', 'Los dos juntos consumen demasiada CPU', 'Comparten los mismos ficheros .deb y se pisan'], a: 0 },
 { id: 'b5-7', ref: 'l5-3', q: 'La categoría de Ubuntu con software <b>no libre</b> pero <b>con soporte</b> de Canonical es:', o: ['restricted', 'main', 'universe', 'multiverse'], a: 0 },
 { id: 'b5-8', ref: 'l5-3', q: 'En <code>deb http://es.archive.ubuntu.com/ubuntu/ precise main restricted</code>, el tercer campo es:', o: ['El nombre de la distribución', 'El tipo de paquete (binario o fuente)', 'La URL del depósito', 'La categoría del software'], a: 0 },
 { id: 'b5-9', ref: 'l5-3', q: 'Desde Ubuntu 24.04, los depósitos se definen en:', o: ['/etc/apt/sources.list.d/ubuntu.sources', '/etc/apt/sources.list.d/ubuntu.list', '/etc/apt/sources.list', '/var/lib/apt/lists/ubuntu.sources'], a: 0 },
 { id: 'b5-10', ref: 'l5-3', q: 'En el formato deb822, el campo que admite varias distribuciones a la vez es:', o: ['Suites', 'Types', 'URIs', 'Components'], a: 0 },
 { id: 'b5-11', ref: 'l5-3', q: 'Backports es:', o: ['Depósito extra con versiones nuevas, no usado por defecto', 'Una quinta categoría de software libre, junto a main', 'Un depósito solo con parches de seguridad urgentes', 'El nombre en clave de Ubuntu 24.04 LTS'], a: 0 },
 { id: 'b5-12', ref: 'l5-4', q: 'Instalas un .deb con dpkg y faltan dependencias. ¿Qué haces?', o: ['sudo apt install -f', 'sudo dpkg --verify', 'sudo apt update', 'sudo apt autoremove'], a: 0 },
 { id: 'b5-13', ref: 'l5-4', q: '¿Cuál necesita sudo?', o: ['apt install', 'apt list', 'apt show', 'apt search'], a: 0 },
 { id: 'b5-14', ref: 'l5-5', q: 'El primer carácter de estado en <code>dpkg -l</code> indica:', o: ['El estado deseado', 'El estado actual', 'Si hay errores', 'La arquitectura'], a: 0 },
 { id: 'b5-15', ref: 'l5-5', q: 'Estado actual <code>U</code> (desempaquetado) significa:', o: ['Se instaló pero el guion de configuración no terminó bien', 'Está actualizado a la última versión del depósito', 'Su estado es desconocido para dpkg', 'Requiere reinstalación porque está dañado'], a: 0 },
 { id: 'b5-16', ref: 'l5-5', q: '<code>dpkg -L zip</code> muestra:', o: ['Los ficheros instalados por el paquete zip', 'El estado del paquete zip (instalado o no)', 'La información y dependencias de zip', 'Los paquetes que dependen de zip'], a: 0 },
 { id: 'b5-17', ref: 'l5-6', q: 'Opción de apt-get install para solo descargar el paquete:', o: ['-d (--download-only)', '-y (--yes)', '-f (--fix-broken)', '--purge (con remove)'], a: 0 },
 { id: 'b5-18', ref: 'l5-6', q: 'Diferencia entre apt y apt-get al instalar:', o: ['apt borra los .deb descargados tras instalar; apt-get los deja', 'apt no resuelve las dependencias y apt-get sí', 'apt-get no necesita sudo para instalar', 'Ninguna: apt es solo otro nombre de apt-get'], a: 0 },
 { id: 'b5-19', ref: 'l5-7', q: 'Para eliminar un paquete <b>y</b> su configuración:', o: ['sudo apt remove --purge p (o sudo apt purge p)', 'sudo apt remove p (borra también la configuración)', 'sudo apt autoremove p (quita dependencias)', 'sudo dpkg -L p && sudo apt remove p'], a: 0 },
 { id: 'b5-20', ref: 'l5-8', q: '¿Qué orden actualiza el sistema pudiendo instalar o eliminar paquetes?', o: ['sudo apt full-upgrade (apt-get dist-upgrade)', 'sudo apt upgrade (apt-get upgrade)', 'sudo apt update (apt-get update)', 'sudo apt-mark hold (retiene paquetes)'], a: 0 }
],
practice: [
 { id: 'p5-1', ref: 'l5-1', type: 'mc', q: 'El «infierno de las dependencias» (dependency hell) es:', o: ['Conseguir a mano, en cadena, todo lo que necesita', 'Que un paquete tenga demasiados ficheros repartidos', 'Un virus de Linux que borra las dependencias', 'Que un depósito esté caído al actualizar'], a: 0 },
 { id: 'p5-2', ref: 'l5-1', type: 'tf', q: 'Las aplicaciones Snap, Flatpak o AppImage son las más adecuadas para servidores, donde importa usar bien los recursos.', a: false, e: '<p>Al llevar sus propias dependencias son redundantes: la práctica las recomienda para aplicaciones de usuario final.</p>' },
 { id: 'p5-3', ref: 'l5-1', type: 'multi', q: '¿Qué es cierto de Snap, Flatpak y AppImage?', o: ['Cada aplicación lleva sus dependencias', 'Suelen ejecutarse en entornos restringidos', 'Facilitan publicar una versión para cualquier distribución', 'No pueden coexistir en el mismo sistema con apt', 'Ahorran disco y memoria compartiendo las bibliotecas del sistema'], a: [0, 1, 2] },
 { id: 'p5-4', ref: 'l5-2', type: 'fill', q: 'Completa: el sistema de paquetes guarda una ___ de archivos instalados con cada fichero, el ___ al que pertenece e información adicional.', blanks: [{ l: 'Hueco 1', a: ['base de datos', 'bd'], s: 'base de datos' }, { l: 'Hueco 2', a: ['paquete', 'nombre del paquete'], s: 'paquete' }] },
 { id: 'p5-5', ref: 'l5-2', type: 'mc', q: 'Intentas desinstalar MiBibliotecaDeArbolesB y MiPrograma la necesita. El sistema de paquetes:', o: ['Avisa e impide la desinstalación', 'La desinstala y rompe MiPrograma', 'Desinstala los dos sin avisar', 'Reinstala MiPrograma'], a: 0 },
 { id: 'p5-6', ref: 'l5-2', type: 'match', q: 'Empareja formato y distribuciones.', pairs: [['.rpm', 'Red Hat, Fedora, Rocky, Alma'], ['.deb', 'Debian, Ubuntu, Mint, Elementary'], ['Checksum', 'detectar ficheros dañados'], ['apt install --reinstall', 'reparar un paquete dañado']] },
 { id: 'p5-7', ref: 'l5-2', type: 'cmd', q: 'Escribe la orden que comprueba (con checksums) qué ficheros instalados por los paquetes se han modificado.', a: ['dpkg -V', 'dpkg --verify', 'sudo dpkg -V', 'sudo dpkg --verify'], s: 'dpkg -V' },
 { id: 'p5-8', ref: 'l5-3', type: 'mc', q: '¿Dónde está el depósito que contiene solo las actualizaciones de seguridad de Ubuntu?', o: ['http://security.ubuntu.com', 'http://archive.ubuntu.com', 'http://backports.ubuntu.com', 'http://updates.ubuntu.com'], a: 0, mono: true },
 { id: 'p5-9', ref: 'l5-3', type: 'mc', q: 'Si solo instalas software de la categoría <b>main</b>:', o: ['Un sistema estable con soporte de Canonical', 'No tendrás controladores de ningún tipo', 'Todo el software instalado será de pago', 'No recibirás actualizaciones de seguridad'], a: 0 },
 { id: 'p5-10', ref: 'l5-3', type: 'fill', q: 'Interpreta la línea <code>deb http://es.archive.ubuntu.com/ubuntu/ precise main restricted</code>.', blanks: [{ l: 'Tipo de paquetes', a: ['binarios', 'paquetes binarios', 'binario'], s: 'binarios' }, { l: 'Distribución', a: ['precise', 'precise pangolin', '12.04', '12.04 lts'], s: 'precise (12.04 LTS)' }, { l: 'Categorías', a: ['main restricted', 'main y restricted', 'main, restricted'], s: 'main y restricted' }] },
 { id: 'p5-11', ref: 'l5-3', type: 'match', q: 'Empareja cada campo deb822 con su equivalente del formato clásico.', pairs: [['Types', 'campo 1 (deb o deb-src)'], ['URIs', 'campo 2 (dirección)'], ['Suites', 'campo 3 (distribución)'], ['Components', 'campos 4 y siguientes (categorías)'], ['Signed-By', 'clave que firma el depósito']] },
 { id: 'p5-12', ref: 'l5-3', type: 'mc', q: 'La versión de Ubuntu del aula, 24.04 LTS, se llama:', o: ['Noble Numbat', 'Jammy Jellyfish', 'Focal Fossa', 'Resolute Raccoon'], a: 0 },
 { id: 'p5-13', ref: 'l5-3', type: 'tf', q: 'En una versión de Ubuntu como 22.04, el primer número es el año y el segundo el mes de lanzamiento.', a: true },
 { id: 'p5-14', ref: 'l5-3', type: 'mc', q: 'La arquitectura <code>all</code> en un paquete indica:', o: ['Que no depende de la arquitectura', 'Que funciona solo en amd64 y arm64', 'Que incluye todas sus dependencias', 'Que es un paquete de código fuente'], a: 0 },
 { id: 'p5-15', ref: 'l5-3', type: 'multi', q: '¿Qué categorías tienen soporte oficial de Canonical?', o: ['main', 'restricted', 'universe', 'multiverse'], a: [0, 1] },
 { id: 'p5-16', ref: 'l5-3', type: 'order', q: 'Ordena las partes del nombre de un paquete Debian.', items: ['nombre', '_versión', '-revisión', '_arquitectura', '.deb'], sep: '' },
 { id: 'p5-17', ref: 'l5-4', type: 'mc', q: 'apt obtiene la lista de paquetes instalados de:', o: ['La base de datos de dpkg (/var/lib/dpkg/status)', 'La lista de depósitos de /etc/apt/sources.list', 'La caché de paquetes de /var/cache/apt/archives', 'Internet, consultando el depósito cada vez'], a: 0 },
 { id: 'p5-18', ref: 'l5-4', type: 'cmd', q: 'Escribe la orden que instala el fichero local <code>paquete.deb</code> (en tu directorio) con APT, resolviendo sus dependencias.', a: ['sudo apt install \\./paquete\\.deb', 'sudo apt-get install \\./paquete\\.deb'], s: 'sudo apt install ./paquete.deb', e: '<p>El ./ indica que es un fichero, no el nombre de un paquete del depósito.</p>' },
 { id: 'p5-19', ref: 'l5-4', type: 'multi', q: '¿Qué órdenes se pueden ejecutar <b>sin</b> sudo?', o: ['apt list', 'apt show zip', 'apt search tree', 'apt update', 'apt remove zip'], a: [0, 1, 2] },
 { id: 'p5-20', ref: 'l5-4', type: 'mc', q: '¿Qué orden lista también paquetes que no están instalados?', o: ['apt list', 'dpkg --list', 'dpkg -L', 'dpkg -s'], a: 0 },
 { id: 'p5-21', ref: 'l5-4', type: 'cmd', q: 'Escribe la orden que cuenta las líneas de la lista de paquetes instalados usando apt y wc.', a: ['apt list --installed ?\\| ?wc -l', 'apt list -i ?\\| ?wc -l'], s: 'apt list --installed | wc -l' },
 { id: 'p5-22', ref: 'l5-5', type: 'match', q: 'Empareja cada estado de dpkg -l con su significado.', pairs: [['<code>ii</code>', 'debe estar instalado y lo está'], ['<code>rc</code>', 'eliminado; quedan sus ficheros de configuración'], ['<code>hi</code>', 'instalado y retenido'], ['<code>iU</code>', 'instalado pero sin configurar']] },
 { id: 'p5-23', ref: 'l5-5', type: 'mc', q: '¿Cómo se pone un paquete en estado de retención (hold)?', o: ['sudo apt-mark hold paquete', 'sudo dpkg -h paquete', 'sudo apt hold paquete', 'Es un estado de error: no se pone a propósito'], a: 0, mono: true },
 { id: 'p5-24', ref: 'l5-5', type: 'tf', q: 'La retención (hold) se indica en el tercer carácter, el de errores.', a: false, e: '<p>Va en el primero (estado deseado): por ejemplo hi. No es un error.</p>' },
 { id: 'p5-25', ref: 'l5-5', type: 'fill', q: '¿Qué orden de dpkg usarías para…?', blanks: [{ l: '…ver los ficheros que instaló zip', a: ['dpkg -L zip', 'dpkg --listfiles zip'], s: 'dpkg -L zip' }, { l: '…ver estado, tamaño y dependencias de zip', a: ['dpkg -s zip', 'dpkg --status zip'], s: 'dpkg -s zip' }, { l: '…ver el estado de los paquetes que empiezan por zi', a: ["dpkg -l 'zi*'", 'dpkg -l "zi*"', 'dpkg -l zi*'], s: "dpkg -l 'zi*'" }] },
 { id: 'p5-26', ref: 'l5-5', type: 'mc', q: 'En la salida de <code>apt show bat</code>, el campo <code>Section: universe/utils</code> indica:', o: ['Que el paquete es de la categoría universe', 'Que se instala en el directorio /usr/universe', 'Que es de main, con soporte de Canonical', 'Que es un paquete de código fuente'], a: 0 },
 { id: 'p5-27', ref: 'l5-5', type: 'mc', q: '¿Qué orden dice de qué depósito se ha descargado un paquete?', o: ['apt policy paquete', 'dpkg -L paquete', 'whereis paquete', 'apt list paquete'], a: 0 },
 { id: 'p5-28', ref: 'l5-6', type: 'mc', q: 'Al instalar nmap aparecen «Paquetes sugeridos: ncat ndiff zenmap». Esos paquetes:', o: ['No se instalan', 'Se instalan siempre', 'Se instalan si confirmas con S', 'Se descargan pero no se instalan'], a: 0 },
 { id: 'p5-29', ref: 'l5-6', type: 'cmd', q: 'Escribe la orden que instala el paquete <code>curl</code>.', a: ['sudo apt install curl', 'sudo apt-get install curl', 'sudo apt install -y curl', 'sudo apt-get install -y curl', 'sudo apt -y install curl', 'sudo apt-get -y install curl'], s: 'sudo apt install curl' },
 { id: 'p5-30', ref: 'l5-6', type: 'tf', q: 'apt install ejecuta el guion de postinstalación, que deja el paquete configurado y listo para usar.', a: true },
 { id: 'p5-31', ref: 'l5-6', type: 'mc', q: 'En Ubuntu, tras instalar el paquete <code>bat</code>, la orden se llama:', o: ['batcat', 'bat', 'catbat', 'bat-cli'], a: 0, e: '<p>El nombre bat lo usa otro paquete, como explica apt show bat.</p>' },
 { id: 'p5-32', ref: 'l5-7', type: 'cmd', q: 'Escribe la orden que elimina <code>nmap</code> junto con sus ficheros de configuración.', a: ['sudo apt purge nmap', 'sudo apt-get purge nmap', 'sudo apt remove --purge nmap', 'sudo apt-get remove --purge nmap', 'sudo apt --purge remove nmap', 'sudo apt-get --purge remove nmap'], s: 'sudo apt purge nmap' },
 { id: 'p5-33', ref: 'l5-7', type: 'order', q: 'Ordena las fases de <code>apt remove</code>.', items: ['leer depósitos y comprobar que no rompe nada', 'mensajes (por ejemplo, dependencias ya innecesarias)', 'pedir confirmación', 'borrar los ficheros del paquete salvo la configuración', 'guion de posdesinstalación'] },
 { id: 'p5-34', ref: 'l5-7', type: 'mc', q: 'Tras quitar nmap, apt dice que nmap-common y otras bibliotecas «ya no son necesarias». ¿Qué orden las elimina?', o: ['sudo apt autoremove', 'sudo apt clean', 'sudo apt remove --deps', 'sudo dpkg -r'], a: 0 },
 { id: 'p5-35', ref: 'l5-7', type: 'tf', q: 'whereis consulta la base de datos del sistema de paquetes para decir dónde están los ficheros de un programa.', a: false, e: '<p>whereis mira en los directorios habituales, no en el sistema de paquetes.</p>' },
 { id: 'p5-36', ref: 'l5-8', type: 'order', q: 'Ordena las órdenes para dejar el sistema totalmente actualizado.', items: ['sudo apt-get update', 'sudo apt-get dist-upgrade'] },
 { id: 'p5-37', ref: 'l5-8', type: 'mc', q: '¿Por qué hay que ejecutar <code>apt update</code> antes de actualizar?', o: ['Para tener la información más reciente de paquetes', 'Para descargar los paquetes que se van a actualizar', 'Para borrar la caché de paquetes descargados', 'Para obtener los permisos de root necesarios'], a: 0 },
 { id: 'p5-38', ref: 'l5-5', type: 'term', task: 'Comprueba si el paquete <code>zsh</code> está instalado; instálalo; verifica que su estado es ii.', setup: {}, checks: [{ t: 'cmd', re: '^dpkg -(l|L) zsh', l: 'Has comprobado el estado con dpkg' }, { t: 'pkg', n: 'zsh', st: 'ii', l: 'zsh instalado (ii)' }], sol: ['dpkg -l zsh', 'sudo apt update', 'sudo apt install zsh', 'dpkg -l zsh'] },
 { id: 'p5-39', ref: 'l5-7', type: 'term', task: 'Tienes <code>zsh</code> instalado. Elimínalo dejando su configuración, comprueba que ha quedado en estado <code>rc</code> y luego purga lo que queda de zsh.', setup: { pkgs: { zsh: 'ii', 'zsh-common': 'ii' }, auto: ['zsh-common'] }, checks: [{ t: 'cmd', re: 'apt(-get)? (-y )?remove( -y)? zsh', l: 'Has hecho remove' }, { t: 'cmd', re: '^dpkg -l zsh', l: 'Has comprobado el estado con dpkg -l' }, { t: 'pkg', n: 'zsh', st: 'un', l: 'Al final no queda nada de zsh' }], sol: ['sudo apt remove zsh', 'dpkg -l zsh', 'sudo apt purge zsh'] },
 { id: 'p5-40', ref: 'l5-6', type: 'term', task: 'Instala de una vez <code>tree</code>, <code>curl</code> y <code>cowsay</code>, y haz hablar a la vaca con <code>cowsay Aprobado</code>.', setup: {}, checks: [{ t: 'pkg', n: 'tree', st: 'ii', l: 'tree instalado' }, { t: 'pkg', n: 'curl', st: 'ii', l: 'curl instalado' }, { t: 'pkg', n: 'cowsay', st: 'ii', l: 'cowsay instalado' }, { t: 'out', re: 'Aprobado', l: 'La vaca ha hablado' }], sol: ['sudo apt update', 'sudo apt install tree curl cowsay', 'cowsay Aprobado'] }
],
flash: [
 ['Dependencias', 'Software que tiene que estar instalado para que otro programa funcione.'],
 ['Reglas de un paquete', 'Gestión de dependencias · preinstalación · postinstalación.'],
 ['Snap · Flatpak · AppImage', 'Traen sus dependencias. Snap = Canonical, Flatpak = Red Hat. Para usuario final; redundancia en disco y memoria.'],
 ['Checksum', 'Número calculado de un archivo para detectar daños. dpkg -V comprueba; apt install --reinstall repara.'],
 ['RPM frente a Debian', '.rpm (Red Hat, Fedora, Rocky, Alma, openSUSE) · .deb (Debian, Ubuntu, Mint). Incompatibles; no mezclarlos.'],
 ['Categorías de Ubuntu', 'main (libre, soporte) · restricted (no libre, soporte) · universe (libre) · multiverse (no libre). Backports: depósito aparte.'],
 ['Campos de sources.list', 'deb/deb-src · URL · distribución · categorías'],
 ['Formato deb822', 'Types · URIs · Suites · Components · Signed-By. En 24.04: /etc/apt/sources.list.d/ubuntu.sources'],
 ['Nombre de un .deb', 'nombre_versión-revisión_arquitectura.deb (zsh_5.9-6ubuntu2_amd64.deb)'],
 ['24.04 · 22.04 · 20.04 · 26.04', 'Noble Numbat · Jammy Jellyfish · Focal Fossa · Resolute Raccoon'],
 ['APT frente a dpkg', 'APT descarga y resuelve dependencias usando dpkg por debajo. dpkg solo .deb locales, sin dependencias (luego apt install -f).'],
 ['Estados de dpkg -l', '1.º deseado (i r p h u) · 2.º actual (i c n U F H) · 3.º error (R)'],
 ['ii · rc · hi', 'instalado bien · eliminado con configuración residual · retenido'],
 ['dpkg -L · -s · -l', 'ficheros del paquete · información (solo instalados) · estado'],
 ['apt show · apt policy', 'información aunque no esté instalado · depósito y versiones'],
 ['Dónde descarga apt-get', '/var/cache/apt/archives/ (apt los borra tras instalar). -d = solo descargar.'],
 ['remove · purge · autoremove', 'deja configuración (rc) · quita también la configuración · quita dependencias huérfanas'],
 ['update · upgrade · full-upgrade', 'refresca la lista · actualiza sin instalar ni quitar · actualiza pudiendo instalar o quitar (= dist-upgrade)']
],
cheat: `
<div class="panel"><h3>P05 · Paquetes y depósitos</h3><ul><li>Paquete = producto + reglas (dependencias, pre y postinstalación)</li><li>RPM (.rpm: Red Hat, Fedora, Rocky, Alma, openSUSE) · Debian (.deb: Ubuntu, Mint)</li><li>Snap (Canonical), Flatpak (Red Hat), AppImage: llevan sus dependencias</li><li>Checksums: <code>dpkg -V</code>; reparar: <code>apt install --reinstall</code></li><li>main/restricted con soporte · main/universe libres · backports aparte</li><li>Línea: <code>deb URL distribución categorías</code>; deb-src = fuentes</li><li>deb822: Types · URIs · Suites · Components · Signed-By</li><li>24.04 = noble · <code>nombre_ver-rev_arq.deb</code></li></ul></div>
<div class="panel"><h3>P05 · APT y dpkg</h3><table><tr><td><code>sudo apt update</code></td><td>refresca la lista</td></tr><tr><td><code>sudo apt install p</code></td><td>descarga a /var/cache/apt/archives, instala y configura</td></tr><tr><td><code>-d</code></td><td>solo descarga</td></tr><tr><td><code>remove</code> · <code>purge</code></td><td>deja config (rc) · borra config</td></tr><tr><td><code>autoremove [--purge]</code></td><td>dependencias huérfanas</td></tr><tr><td><code>-y</code></td><td>no pregunta</td></tr><tr><td><code>upgrade</code> · <code>full-upgrade</code></td><td>sin / con instalar o quitar</td></tr><tr><td><code>dpkg -i f.deb</code> + <code>apt install -f</code></td><td>local + reparar dependencias</td></tr><tr><td><code>dpkg -l · -L · -s</code></td><td>estado · ficheros · info</td></tr><tr><td><code>apt show · policy</code></td><td>info (aunque no esté) · depósito</td></tr><tr><td>Estados</td><td>ii bien · rc config residual · hi retenido · iU sin configurar</td></tr></table></div>`
});
