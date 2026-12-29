window.TEO = window.TEO || {};
(TEO.rep = TEO.rep || {})[1] = {
  t: 1, title: 'Conceptos generales', block: 'I',
  desc: 'Qué es un sistema operativo, por qué ejecuta varios procesos a la vez y cómo se le pide algo sin poder saltarse su control.',
  min: 8,
  quick: {
    ideas: [
      'El <b>núcleo</b> es el sistema operativo propiamente dicho: lo único que se ejecuta en modo núcleo y lo que atiende las llamadas al sistema. El intérprete, el compilador y los editores son <b>programas del sistema</b>: vienen en el mismo paquete, pero se ejecutan en modo usuario.',
      'Tiene <b>dos caras</b>, que son dos miradas sobre el mismo software. Hacia arriba, <b>máquina extendida</b>: ofrece procesos, ficheros y memoria propia en lugar de registros y sectores. Hacia abajo, <b>administrador de recursos</b>: reparte lo que hay entre procesos que compiten.',
      '<b>Virtualizar no crea recursos.</b> Cada proceso cree tener la máquina para él, pero sigue habiendo una sola memoria y unas pocas unidades de proceso. Por eso hace falta también la segunda cara.',
      'Cada recurso se reparte a su manera: la unidad de proceso, <b>en el tiempo</b>; la memoria, <b>en el espacio</b> y con protección; un disco o una impresora, <b>poniendo orden en una cola</b>.',
      'El sistema operativo es software: <b>mientras se ejecuta un proceso, él no se está ejecutando</b> y no vigila nada. Recupera el mando cuando llega una interrupción, una excepción o una llamada al sistema.',
      'En <b>monoprogramación</b>, cada espera de E/S deja parada la unidad de proceso, porque no hay otro proceso en memoria. La <b>multiprogramación</b> mantiene varios y conmuta cuando uno espera: el trabajo útil es el mismo, lo que baja es el tiempo total.',
      'La multiprogramación necesita dos apoyos del hardware: las <b>interrupciones</b>, que libran al procesador de la espera, y el <b>DMA</b>, que lo libra de transportar los datos.',
      'Aumentar el <b>grado de multiprogramación</b> mejora el aprovechamiento hasta un óptimo. Después lo hunde: a cada proceso le toca muy poca memoria y el sistema se dedica a mover datos (<b>hiperpaginación</b>).',
      'El <b>tiempo compartido</b> añade el reloj: interrumpe a intervalos regulares y el sistema retira la unidad de proceso aunque nadie la ceda. La multiprogramación busca aprovechamiento; el tiempo compartido, además, respuesta y equidad.',
      'Una <b>llamada al sistema</b> no es un salto: el proceso deja un número en un registro y ejecuta la <b>interrupción software</b>. El hardware salva PC y PSW, pasa a modo núcleo y salta a una <b>dirección fija</b>. Una tabla convierte el número en la rutina.',
      'La dirección es fija para que toda petición pase por las mismas comprobaciones. Si el proceso eligiera el destino, entraría a mitad de una rutina, <b>después</b> de la comprobación de permisos.',
      'El <b>bit de modo</b> lo consulta el procesador antes de cada instrucción. Una instrucción privilegiada en modo usuario no se ejecuta: provoca una excepción. Sin ese apoyo del hardware (Intel 8088 con MS-DOS) no hay protección posible por software.'
    ],
    formulas: [
      { n: 'Duración en monoprogramación', f: 'suma de todas las ráfagas, de ejecución y de E/S', x: 'Los trabajos van uno detrás de otro. Se desprecia el tiempo del sistema operativo.' },
      { n: 'Aprovechamiento de la unidad de proceso', f: 'suma de las ráfagas de ejecución / duración total', x: 'En multiprogramación cambia la duración, no el numerador: 8/13 = 61,5 % y 8/9 = 88,9 %.' },
      { n: 'Aprovechamiento del dispositivo', f: 'suma de las E/S de ese dispositivo / duración total', x: 'Con dos dispositivos se calcula uno por uno.' },
      { n: 'Aprovechamiento contando el sistema', f: 'trabajo útil / (duración + intervenciones · coste)', x: 'El tiempo del sistema alarga la duración, pero no es trabajo útil. 6 intervenciones de 0,5: 8/12 = 66,7 %.' },
      { n: 'Tiempo de retorno', f: 'T<sub>fin</sub> − T<sub>llegada</sub>', x: 'Si todos llegan en 0, coincide con el instante en que terminan.' },
      { n: 'Cambios del bit de modo', f: '2 · número de llamadas al sistema', x: 'Uno al entrar en el núcleo y otro al volver, también cuando la llamada falla.' },
      { n: 'Llamadas con búfer', f: '⌈bytes que se escriben / tamaño del búfer⌉', x: '8 KB con un búfer de 4 KB: 2 llamadas. Byte a byte: 8192.' },
      { n: 'Copiar un fichero por bloques', f: 'write = ⌈tamaño / bloque⌉ &nbsp;·&nbsp; read = write + 1', x: 'La lectura de más devuelve 0 y avisa del fin del fichero. 100 KB con bloques de 4 KB: 25 write y 26 read.' }
    ],
    comps: [
      { h: 'Monoprogramación, multiprogramación y tiempo compartido', cols: ['', 'Monoprogramación', 'Multiprogramación', 'Tiempo compartido'], rows: [
        ['Procesos en memoria', 'Uno', 'Varios', 'Varios'],
        ['Cuándo se cambia de proceso', 'Cuando termina', 'Cuando espera o termina', 'También al agotar su turno'],
        ['Qué devuelve el mando', 'El fin del trabajo', 'La petición de E/S y la interrupción del dispositivo', 'Además, la interrupción de reloj'],
        ['Qué persigue', 'Sencillez', 'Aprovechar los recursos', 'Respuesta y equidad'],
        ['Punto débil', 'La unidad de proceso se para en cada E/S', 'Un cálculo largo no deja pasar a nadie', 'El coste de cambiar de contexto']
      ] },
      { h: 'Interrupción software, interrupción hardware y excepción', cols: ['', 'Software', 'Hardware', 'Excepción'], rows: [
        ['Quién la provoca', 'El proceso, a propósito', 'Un dispositivo o el reloj', 'El proceso, con una instrucción que no puede ejecutarse'],
        ['Cuándo', 'Síncrona', 'Asíncrona, entre dos instrucciones', 'Síncrona'],
        ['Se reproduce', 'Sí, en el mismo punto', 'No', 'Sí'],
        ['Para qué', 'Pedir un servicio', 'Avisar: reloj, E/S o DMA', 'Que el núcleo decida qué hacer con el proceso'],
        ['En común', 'Salvar el contexto', 'Pasar a modo núcleo', 'Ejecutar una rutina del sistema']
      ] },
      { h: 'Interfaz de usuario frente a interfaz con el sistema', cols: ['', 'Interfaz de usuario', 'Interfaz con el sistema operativo'], rows: [
        ['Quién la usa', 'Personas', 'Procesos'],
        ['Formas', 'Terminal o entorno gráfico', 'Llamadas al sistema'],
        ['Se puede sustituir', 'Sí', 'No: es el único paso al núcleo'],
        ['Ejemplo', '<code>rm</code> o el explorador de ficheros', '<code>unlink</code>']
      ] },
      { h: '¿Qué instrucciones son privilegiadas?', cols: ['Instrucción', 'Tipo', 'Razón'], rows: [
        ['Sumar dos registros', 'Ordinaria', 'Solo afecta al propio proceso'],
        ['Leer la hora', 'Ordinaria', 'No altera nada ajeno'],
        ['Interrupción software', 'Ordinaria', 'Es la puerta para pedir servicios'],
        ['Inhabilitar interrupciones', '<b>Privilegiada</b>', 'El núcleo no podría recuperar el mando'],
        ['Cargar el temporizador', '<b>Privilegiada</b>', 'Gobierna el reparto del procesador'],
        ['Escribir en el controlador de disco', '<b>Privilegiada</b>', 'Se saltaría los permisos'],
        ['Cambiar los límites de memoria', '<b>Privilegiada</b>', 'Anula la protección de memoria'],
        ['Cambiar el bit de modo', '<b>Privilegiada</b>', 'Sería entrar sin pasar por la puerta'],
        ['Detener el procesador', '<b>Privilegiada</b>', 'Para a todos, no solo a quien la ejecuta']
      ] }
    ],
    traps: [
      { m: 'El intérprete de órdenes es parte del sistema operativo.', r: 'Es un proceso más, en modo usuario, y se puede cambiar por otro. Un guion de <code>bash</code> se programa <b>sobre</b> el sistema operativo, no dentro.' },
      { m: 'Con multiprogramación la unidad de proceso nunca está ociosa.', r: 'Lo está si no hay ningún proceso listo. En el ejemplo de A y B queda una unidad vacía: 8 de 9, un 88,9 %.' },
      { m: 'La multiprogramación hace que cada proceso acabe antes.', r: 'Mejora el conjunto, no a cada uno. En el ejercicio de tres trabajos, A pasa de terminar en 6 a terminar en 8.' },
      { m: 'Con interrupciones, atender la E/S es gratis.', r: 'La rutina de tratamiento se ejecuta en la unidad de proceso. Lo que se ahorra es la espera activa, que duraría toda la E/S.' },
      { m: 'El proceso pone el bit de modo a núcleo cuando hace una llamada.', r: 'Solo ejecuta la interrupción software. El bit lo cambia el hardware, las dos veces: al entrar y al volver.' },
      { m: 'Al volver, el PC apunta a la instrucción que hizo la llamada.', r: 'Apunta a la <b>siguiente</b>. Si volviera a la misma, la llamada se repetiría sin fin.' },
      { m: 'El retorno restaura todos los registros, también el del resultado.', r: 'Lo salvado por el hardware es PC y PSW. El registro del resultado conserva su valor: es la respuesta.' },
      { m: 'La interrupción software debería ser privilegiada, porque entra en el núcleo.', r: 'Entonces ningún proceso podría pedir servicios. Es segura porque el destino lo fija el sistema, no el proceso.' },
      { m: 'POSIX estandariza las llamadas al sistema, así que el ejecutable vale en Linux y en macOS.', r: 'Estandariza la <b>API</b>. Lo portable es el código fuente, que hay que recompilar.' },
      { m: 'El búfer de <code>printf</code> hace que se escriba menos.', r: 'Se escribe lo mismo con menos cruces de la frontera. Ahorra viajes, no bytes.' }
    ],
    terms: [
      ['Núcleo (kernel)', 'código que se ejecuta en modo núcleo y atiende las llamadas al sistema'],
      ['Programas del sistema', 'intérprete, compiladores, editores y utilidades: se distribuyen con el núcleo, pero van en modo usuario'],
      ['Gestor de dispositivo (driver)', 'módulo que traduce las operaciones genéricas del núcleo a las órdenes de un aparato concreto'],
      ['Interfaz', 'parte de un objeto accesible desde fuera, con la que se usa y se consulta su estado sin conocer su interior'],
      ['Capa de nivel i', 'usa la interfaz del nivel i − 1 y ofrece al nivel i + 1 otra más sencilla'],
      ['Unidad de proceso (core)', 'el hardware que ejecuta las instrucciones; la CPU es el chip, que contiene una o varias'],
      ['Ráfaga de proceso', 'intervalo en que un proceso ejecuta instrucciones entre dos esperas de E/S'],
      ['Programa y proceso', 'el programa es un fichero inerte en disco; el proceso, ese programa en ejecución con su estado'],
      ['Grado de multiprogramación', 'número de procesos que se mantienen en memoria en un momento dado'],
      ['Espera activa (sondeo)', 'preguntar una y otra vez al controlador si ha terminado, sin hacer trabajo útil'],
      ['RTI', 'rutina de tratamiento de la interrupción: código del sistema operativo que la atiende'],
      ['DMA', 'acceso directo a memoria: el controlador mueve los datos sin pasar por el procesador'],
      ['Cuanto', 'tiempo máximo seguido que un proceso conserva la unidad de proceso en tiempo compartido'],
      ['Sistema multiusuario', 'atiende a varias personas a la vez; cada proceso y cada fichero tienen dueño'],
      ['Tiempo real estricto y flexible', 'en el estricto, incumplir un plazo es un fallo; en el flexible, solo baja la calidad'],
      ['Llamada al sistema', 'petición de un servicio al núcleo, mediante la interrupción software'],
      ['API', 'conjunto de funciones que usan los programas en lugar de las llamadas directas: POSIX, Win32'],
      ['Contexto de ejecución', 'lo que hay que guardar para reanudar un proceso donde estaba; como mínimo, PC y PSW'],
      ['PSW', 'palabra de estado del procesador: contiene el bit de modo y los indicadores'],
      ['Vector de interrupción', 'da la dirección fija a la que salta el hardware; la establece el sistema al arrancar'],
      ['Tabla de llamadas', 'traduce el número de llamada en la dirección de su rutina'],
      ['Instrucción privilegiada', 'solo se ejecuta en modo núcleo; en modo usuario provoca una excepción'],
      ['strace', 'orden de Linux que muestra las llamadas de un proceso, con sus argumentos y su resultado'],
      ['Monitor residente', 'programa de los años cincuenta que encadenaba los trabajos de un lote sin intervención humana'],
      ['Spooling', 'usar el disco de intermediario con los periféricos lentos, como en la cola de impresión']
    ]
  },
  short: [
    {
      id: 'c1-01', l: 'T1-2', o: 'nu',
      q: 'Define sistema operativo y explica sus dos funciones. Pon un ejemplo de cada una.',
      a: '<p>Es el conjunto de programas que <b>controla directamente los recursos hardware</b> del ordenador y ofrece una máquina virtual más fácil de usar que el hardware.</p><p>Como <b>máquina extendida</b>, mirando hacia arriba, oculta el hardware tras abstracciones. Por ejemplo, permite abrir <code>notas.txt</code> por su nombre sin saber en qué sectores está.</p><p>Como <b>administrador de recursos</b>, mirando hacia abajo, reparte procesador, memoria y dispositivos entre procesos que compiten, buscando aprovechamiento y equidad. Por ejemplo, decide en qué orden atiende el disco las peticiones de tres procesos.</p><p>No son dos componentes, sino dos miradas sobre el mismo software. Y hacen falta las dos: virtualizar no crea recursos, así que hay que repartir los que existen.</p>',
      pts: ['Controla directamente el hardware', 'Máquina extendida: abstracciones más cómodas', 'Administrador: reparte recursos escasos', 'Un ejemplo correcto de cada función', 'Dos miradas sobre el mismo software'],
      err: ['Presentarlas como dos partes separadas del sistema', 'Poner el intérprete o el escritorio como ejemplo de sistema operativo', 'Dar como ejemplo de reparto una abstracción, como el nombre de un fichero']
    },
    {
      id: 'c1-02', l: 'T1-1', o: 'nu',
      q: 'Una distribución de Linux instala el núcleo, los gestores de dispositivo, <code>bash</code> y un compilador. ¿Qué forma parte del sistema operativo en sentido estricto y qué no? Justifícalo.',
      a: '<p>El sistema operativo propiamente dicho es el <b>núcleo</b>: el código que se ejecuta en modo núcleo y que atiende las llamadas al sistema. Incluye la gestión de procesos, la memoria, los ficheros y la red.</p><p>Los <b>gestores de dispositivo</b> están en su parte inferior. Traducen las operaciones genéricas del núcleo a las órdenes de cada aparato, y por eso un dispositivo nuevo solo exige añadir su gestor.</p><p><code>bash</code> y el compilador son <b>programas del sistema</b>. Se distribuyen con el núcleo, pero se ejecutan en <b>modo usuario</b> y le piden servicios con llamadas al sistema, igual que un navegador.</p><p>El criterio es quién acepta las llamadas y quién las hace. Además, <code>bash</code> se puede sustituir por otro intérprete sin tocar el sistema.</p>',
      pts: ['El núcleo es el sistema operativo propiamente dicho', 'Los gestores están en el núcleo y traducen órdenes', 'bash y el compilador van en modo usuario', 'Criterio: aceptar llamadas frente a hacerlas'],
      err: ['Incluir todo lo que viene en el paquete de instalación', 'Decir que bash se ejecuta en modo núcleo porque crea procesos']
    },
    {
      id: 'c1-03', l: 'T1-3', o: 'nu',
      q: 'A necesita ejecución 3, E/S 2 y ejecución 2. B necesita ejecución 2, E/S 3 y ejecución 1. Los dos están listos en 0 y A va primero. Calcula la duración y el aprovechamiento de la unidad de proceso con monoprogramación y con multiprogramación, y explica la diferencia.',
      a: '<p><b>Monoprogramación.</b> Van uno detrás de otro: A dura 7 y B dura 6, en total <b>13</b>. La unidad de proceso trabaja 3 + 2 + 2 + 1 = 8: 8/13 = <b>61,5 %</b>.</p><p><b>Multiprogramación.</b> A ejecuta de 0 a 3 y pide E/S. B ejecuta de 3 a 5 mientras el dispositivo atiende a A. En 5 se cruzan: A ejecuta de 5 a 7 y B hace su E/S de 5 a 8. De 7 a 8 no hay nadie listo. B termina de 8 a 9. Duración <b>9</b> y aprovechamiento 8/9 = <b>88,9 %</b>.</p><p>El trabajo útil es el mismo, 8 unidades de ejecución y 5 de E/S. La mejora viene de que los dos recursos trabajan <b>a la vez</b>. No se llega al 100 % porque queda un hueco sin nadie listo.</p>',
      pts: ['13 unidades y 61,5 %', '9 unidades y 88,9 %', 'Cronograma o intervalos de cada proceso', 'Mismo trabajo útil, menos tiempo total', 'Hueco de 7 a 8'],
      err: ['Suponer que con multiprogramación siempre se llega al 100 %', 'Contar la E/S como tiempo de la unidad de proceso', 'Atender dos peticiones a la vez en un solo dispositivo']
    },
    {
      id: 'c1-04', l: 'T1-4', o: 'nu',
      q: '¿Por qué la multiprogramación necesita interrupciones y acceso directo a memoria? ¿Qué pasaría si faltara cada uno?',
      a: '<p>La multiprogramación solo compensa si el procesador queda libre mientras un proceso espera su E/S.</p><p><b>Sin interrupciones</b>, tendría que preguntar una y otra vez al controlador si ha terminado. Esa <b>espera activa</b> lo mantiene ocupado sin hacer nada útil, y no podría ejecutar otro proceso.</p><p><b>Sin DMA</b>, la interrupción avisaría del final, pero el procesador tendría que copiar los datos uno a uno entre el controlador y la memoria. Seguiría ocupado durante la transferencia.</p><p>En resumen, la interrupción lo libra de <b>la espera</b> y el DMA lo libra del <b>transporte</b>. Atender la interrupción no es gratis, porque la rutina de tratamiento se ejecuta en la unidad de proceso, pero dura un instante.</p>',
      pts: ['Sin interrupciones hay espera activa', 'Sin DMA el procesador copia los datos', 'La interrupción libra de la espera', 'El DMA libra del transporte', 'La rutina de tratamiento también cuesta, pero poco'],
      err: ['Decir que la interrupción mueve los datos', 'Decir que el DMA elimina la interrupción final', 'Afirmar que atender una interrupción no consume tiempo']
    },
    {
      id: 'c1-05', l: 'T1-4', o: 'nu',
      q: 'Compara multiprogramación y tiempo compartido: cuándo se cambia de proceso, qué mecanismo lo permite y qué objetivo persigue cada uno.',
      a: '<p>En la <b>multiprogramación</b> se cambia de proceso cuando el que se ejecuta no puede seguir: pide E/S o termina. La interrupción del dispositivo avisa después de que su E/S ha acabado. El objetivo es <b>aprovechar los recursos</b>. Su límite es que un cálculo largo conserva la unidad de proceso y los demás esperan.</p><p>El <b>tiempo compartido</b> es una extensión: también hay varios procesos en memoria, pero el <b>reloj</b> interrumpe a intervalos regulares. Al agotarse el cuanto, el sistema operativo recupera la unidad de proceso y elige a otro, aunque nadie la haya cedido. El objetivo es que todos obtengan <b>respuesta</b> y un reparto equitativo.</p><p>El precio son más cambios de contexto, tiempo que no es trabajo útil.</p>',
      pts: ['Multiprogramación: se cambia al esperar o terminar', 'Tiempo compartido: además, al agotar el cuanto', 'La interrupción de reloj devuelve el mando', 'Aprovechamiento frente a respuesta y equidad', 'Coste: más cambios de contexto'],
      err: ['Decir que el tiempo compartido sustituye a la multiprogramación', 'Atribuir al dispositivo la interrupción que retira la unidad de proceso', 'Creer que el reloj elimina el coste de cambiar']
    },
    {
      id: 'c1-06', l: 'T1-4', o: 'nu',
      q: '¿Qué es el grado de multiprogramación y cómo influye en el aprovechamiento de la unidad de proceso? ¿Conviene aumentarlo siempre?',
      a: '<p>Es el <b>número de procesos que se mantienen en memoria</b> en un momento dado.</p><p>Con pocos procesos, es fácil que todos estén esperando E/S a la vez y la unidad de proceso quede ociosa. Al añadir procesos, es más probable que haya alguno listo y el aprovechamiento <b>sube</b>.</p><p>Se llega a un <b>punto óptimo</b>: casi siempre hay alguien listo y a cada proceso le alcanza la memoria que necesita.</p><p>Pasado ese punto, <b>empeora</b>. A cada proceso le toca muy poca memoria y el sistema pasa más tiempo moviendo datos entre la memoria y el disco que ejecutando. Es la <b>hiperpaginación</b>.</p><p>No conviene aumentarlo siempre. Si la unidad de proceso apenas hace trabajo útil y el disco no para, lo correcto es <b>reducirlo</b>.</p>',
      pts: ['Número de procesos en memoria', 'Con pocos, la unidad de proceso queda ociosa', 'Hay un óptimo intermedio', 'Con demasiados, hiperpaginación', 'Ante ese síntoma, reducir el grado'],
      err: ['Afirmar que cuantos más procesos, mejor', 'Confundirlo con el número de unidades de proceso', 'Proponer más procesos cuando ya hay hiperpaginación']
    },
    {
      id: 'c1-07', l: 'T1-6', o: 'nu',
      q: 'Describe en orden lo que ocurre desde que un proceso pide <code>read</code> hasta que sigue ejecutándose. Indica quién hace cada paso y cuándo cambia el bit de modo.',
      a: '<p>1. El <b>proceso</b>, a través de la biblioteca, deja el número de llamada y los argumentos en registros y ejecuta la <b>interrupción software</b>. Sigue en modo usuario.</p><p>2. El <b>hardware</b> salva el contexto, PC y PSW, pone el bit en <b>modo núcleo</b> y salta a la dirección fija del vector.</p><p>3. El <b>núcleo</b> consulta la tabla de llamadas con ese número y obtiene la dirección de la rutina.</p><p>4. La <b>rutina</b> comprueba los argumentos, hace la lectura, deja los datos en el búfer del proceso y el resultado en un registro.</p><p>5. El <b>retorno de la interrupción</b> restaura PC y PSW, y con ellos el <b>modo usuario</b>. El proceso sigue en la instrucción siguiente.</p><p>El bit cambia dos veces, en los pasos 2 y 5, y siempre lo cambia el hardware.</p>',
      pts: ['Número en un registro e interrupción software', 'El hardware salva PC y PSW, cambia el modo y salta', 'Salto a una dirección fija', 'La tabla traduce el número en rutina', 'El retorno restaura PC y PSW', 'Dos cambios del bit, ambos del hardware'],
      err: ['Decir que el proceso cambia el bit de modo', 'Consultar la tabla antes de entrar en modo núcleo', 'Volver a la instrucción que hizo la llamada']
    },
    {
      id: 'c1-08', l: 'T1-7', o: 'nu',
      q: '¿Por qué una llamada al sistema lleva siempre a una dirección fija y no a la que indique el proceso? Explica qué podría hacer un proceso malintencionado en caso contrario.',
      a: '<p>La dirección la establece el sistema operativo al arrancar, y el <b>hardware</b> salta siempre a ella. Así <b>toda petición pasa por el mismo código</b>, que comprueba el número de llamada, los argumentos y los permisos. El proceso solo elige el <b>número de servicio</b> y sus argumentos.</p><p>Si pudiera elegir el destino, saltaría al interior de la rutina de lectura, <b>después de las comprobaciones</b>. El código se ejecutaría en modo núcleo y podría leer un fichero para el que no tiene permiso.</p><p>Por eso la llamada al sistema es también una <b>frontera de seguridad</b>. Se apoya en dos condiciones: una entrada que fija el sistema y un bit de modo que el proceso no puede cambiar por su cuenta.</p>',
      pts: ['El destino lo fija el sistema al arrancar', 'Todas las peticiones pasan por las comprobaciones', 'El ataque: saltar después de la comprobación', 'El proceso solo controla el número y los argumentos', 'Es una frontera de seguridad'],
      err: ['Justificarlo por rapidez o por ahorro de memoria', 'Decir que basta con ocultar las direcciones del núcleo']
    },
    {
      id: 'c1-09', l: 'T1-7', o: 'nu',
      q: 'Compara la interrupción software y la interrupción hardware: quién las provoca, cuándo ocurren, para qué sirven y qué tienen en común.',
      a: '<p>La <b>interrupción software</b> la provoca el propio proceso con una instrucción, para pedir un servicio. Es <b>síncrona</b> y reproducible: ocurre siempre en el mismo punto. El interrumpido es quien la pidió, y espera un resultado.</p><p>La <b>interrupción hardware</b> la provoca un dispositivo, ajeno al proceso, para avisar de algo: el reloj, el fin de una E/S o de una transferencia por DMA. Es <b>asíncrona</b>: puede llegar entre dos instrucciones cualesquiera y no se reproduce igual. El interrumpido es quien esté ejecutándose, que no ha pedido nada.</p><p>El <b>mecanismo es el mismo</b>: el hardware salva el contexto, pasa a modo núcleo y salta a una rutina del sistema operativo. Al terminar, se restaura el contexto.</p>',
      pts: ['Software: la provoca el proceso; hardware: un dispositivo', 'Síncrona frente a asíncrona', 'Pedir un servicio frente a avisar de un suceso', 'A quién interrumpe cada una', 'Mismo mecanismo de salvar, saltar y restaurar'],
      err: ['Decir que son dos mecanismos distintos', 'Creer que la interrupción del disco interrumpe al proceso que pidió la lectura']
    },
    {
      id: 'c1-10', l: 'T1-7', o: 'nu',
      q: '¿Qué es el modo dual y qué hace que una instrucción deba ser privilegiada? Clasifica y justifica: leer la hora, cargar el temporizador y ejecutar la interrupción software.',
      a: '<p>El procesador distingue <b>modo usuario</b> y <b>modo núcleo</b> con un bit de la PSW, que consulta antes de cada instrucción. En modo usuario, una instrucción privilegiada no se ejecuta: provoca una <b>excepción</b> y el control pasa al núcleo.</p><p>Una instrucción debe ser privilegiada si puede <b>afectar a otros o eludir la protección</b>.</p><ul><li><b>Leer la hora</b>: ordinaria. Solo consulta un valor.</li><li><b>Cargar el temporizador</b>: privilegiada. Un proceso podría poner un plazo enorme y quedarse con la unidad de proceso.</li><li><b>Interrupción software</b>: ordinaria. Si no lo fuera, ningún proceso podría pedir servicios. Es segura porque el destino no lo elige el proceso.</li></ul>',
      pts: ['Bit de modo en la PSW, comprobado por el procesador', 'Privilegiada en modo usuario: excepción', 'Criterio: afecta a otros o elude la protección', 'Leer la hora, ordinaria; temporizador, privilegiada', 'Interrupción software, ordinaria por necesidad'],
      err: ['Decir que el bit lo comprueba el sistema operativo', 'Clasificar como privilegiada la interrupción software', 'Confundir leer el reloj con cargar el temporizador']
    },
    {
      id: 'c1-11', l: 'T1-5', o: 'nu',
      q: 'Describe el ciclo del intérprete de órdenes al ejecutar <code>ls</code> y explica por qué <code>cd</code> tiene que ser una orden interna.',
      a: '<p>El intérprete muestra el indicador, lee la orden y la identifica. <code>ls</code> es <b>externa</b>, un programa del disco, así que usa tres llamadas al sistema: <code>fork</code> crea un proceso hijo, <code>exec</code> carga en él el programa y <code>wait</code> hace que el intérprete espere a que termine. Después vuelve a mostrar el indicador.</p><p><code>cd</code> cambia el directorio de trabajo <b>del propio intérprete</b>. Si se ejecutara en un hijo, cambiaría el directorio del hijo y, al terminar este, el padre seguiría donde estaba. Por eso es <b>interna</b>: la resuelve el intérprete sin crear ningún proceso. Con <code>exit</code> pasa lo mismo.</p><p>El intérprete no es parte del núcleo. Es un proceso en modo usuario que se puede sustituir.</p>',
      pts: ['Indicador, leer, identificar, repetir', 'fork, exec y wait, con su función', 'cd cambia el estado del propio intérprete', 'En un hijo, el cambio se perdería', 'El intérprete es un proceso de usuario'],
      err: ['Decir que cd es interna porque va más rápido', 'Creer que las órdenes internas se ejecutan en modo núcleo', 'Invertir el papel de fork y exec']
    },
    {
      id: 'c1-12', l: 'T1-5', o: 'nu',
      q: '¿Qué diferencia hay entre una API y una llamada al sistema? ¿Por qué un programa POSIX se puede llevar de Linux a macOS y, sin embargo, su ejecutable no sirve?',
      a: '<p>Una <b>API</b> es un conjunto de funciones que usan los programas. Una <b>llamada al sistema</b> es la petición al núcleo, con cambio a modo núcleo. La biblioteca hace de puente: <code>printf</code> es una función de la API de C, se ejecuta en modo usuario y acaba invocando la llamada <code>write</code>.</p><p>No hay correspondencia de una a una: muchas llamadas a <code>printf</code> pueden terminar en un solo <code>write</code>.</p><p><b>POSIX estandariza la API</b>, no las llamadas concretas de cada núcleo. Linux y macOS ofrecen las mismas funciones, así que el <b>código fuente</b> compila en los dos. El ejecutable ya está ligado a un sistema, y hay que <b>recompilar</b>. En Windows, la API nativa es Win32 y el mismo código no compilaría sin cambios.</p>',
      pts: ['API: funciones para los programas', 'Llamada: petición al núcleo', 'printf acaba en write', 'POSIX estandariza la API', 'Portable el código fuente, no el binario'],
      err: ['Usar API y llamada al sistema como sinónimos', 'Decir que printf es una llamada al sistema', 'Afirmar que POSIX hace portables los ejecutables']
    },
    {
      id: 'c1-13', l: 'T1-8', o: 'nu',
      q: 'Un proceso escribe 8 KB en un fichero, primero con un <code>write</code> por byte y después con un búfer de 4 KB. Calcula las llamadas y los cambios del bit de modo, y explica por qué el búfer mejora el rendimiento.',
      a: '<p>8 KB son 8192 bytes.</p><p><b>Byte a byte</b>: 8192 llamadas. Cada una cambia el bit dos veces, a núcleo al entrar y a usuario al volver: <b>16 384 cambios</b>.</p><p><b>Con búfer de 4 KB</b>: 8192 / 4096 = <b>2 llamadas</b> y <b>4 cambios</b>.</p><p>Los bytes escritos son los mismos. Lo que baja es el número de <b>cruces de la frontera</b>. Cada cruce tiene un coste fijo, porque hay que salvar el contexto, saltar, buscar la rutina y restaurar. Con el búfer, la biblioteca acumula los datos en memoria de usuario y reparte ese coste entre muchos bytes.</p><p>El inconveniente es que lo acumulado todavía no se ha entregado al núcleo: si el proceso termina de forma anormal, puede perderse.</p>',
      pts: ['8192 llamadas y 16 384 cambios', '2 llamadas y 4 cambios', 'Dos cambios por llamada', 'Cada cruce tiene un coste fijo', 'Mismos bytes, menos cruces'],
      err: ['Contar un solo cambio por llamada', 'Decir que el búfer reduce los bytes escritos', 'Situar el búfer de la biblioteca en el núcleo']
    },
    {
      id: 'c1-14', l: 'T1-9', o: 'nu',
      q: 'Explica qué problema resolvieron el procesamiento por lotes, la multiprogramación y el tiempo compartido, y qué quedaba sin resolver en cada paso.',
      a: '<p>El <b>procesamiento por lotes</b> (años 50) resolvió la espera de la máquina por las personas. El monitor residente encadenaba los trabajos sin operador. Seguía habiendo un solo trabajo en memoria, así que la unidad de proceso se paraba en cada E/S.</p><p>La <b>multiprogramación</b> (años 60) resolvió esa espera: varios trabajos en memoria y cambio cuando uno pide E/S. Exigió interrupciones, protección de memoria y planificación. Pero no era interactiva: se entregaba el trabajo y se esperaba el resultado.</p><p>El <b>tiempo compartido</b> (años 60 y 70) resolvió la espera de las personas por la máquina. El temporizador reparte turnos muy cortos entre los terminales y cada usuario cree tener el ordenador para él.</p><p>Las ideas se acumulan: un sistema actual conserva las tres.</p>',
      pts: ['Lotes: la máquina espera a las personas', 'Multiprogramación: la unidad de proceso espera a la E/S', 'Tiempo compartido: las personas esperan a la máquina', 'Qué quedaba pendiente en cada paso', 'Las ideas se acumulan'],
      err: ['Decir que los lotes eliminaron la espera por la E/S', 'Atribuir el temporizador a la multiprogramación', 'Presentar cada modelo como sustituto del anterior']
    }
  ]
};
