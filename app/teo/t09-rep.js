window.TEO = window.TEO || {};
(TEO.rep = TEO.rep || {})[9] = {
  t: 9, title: 'Almacenamiento y planificación de disco', block: 'IV',
  desc: 'Cuánto cuesta un acceso a disco, en qué orden mover el brazo, qué cambia con un SSD y cómo se juntan varios discos en un RAID.',
  min: 9,
  quick: {
    ideas: [
      'Un acceso a un disco mecánico paga tres tiempos: <b>búsqueda</b> (mover el brazo), <b>latencia rotacional</b> (esperar al sector) y <b>transferencia</b>. Las dos primeras dominan: con 4 ms de búsqueda y 7500 rpm, un sector cuesta 4 + 4 + 0,016 ms.',
      'Por eso <b>leer en orden es cientos de veces más rápido que leer al azar</b>: en orden, la búsqueda se paga una vez; al azar, la búsqueda y la latencia se pagan en cada sector. En el ejemplo de Stallings, 64 ms frente a 20 040 ms.',
      'Planificar el brazo es elegir el orden de la cola para recorrer menos cilindros, <b>sin dejar a nadie esperando para siempre</b>. Se valora con la productividad, el tiempo medio de respuesta y la varianza de las esperas.',
      '<b>FCFS</b> es justo, pero ignora la posición. <b>SSTF</b> va siempre a la más cercana: recorre mucho menos, pero puede causar <b>inanición</b> y no garantiza el recorrido mínimo, porque decide paso a paso.',
      '<b>SCAN</b> es el ascensor: atiende en un sentido, llega al extremo e invierte. <b>C-SCAN</b> atiende en un solo sentido y vuelve de un salto al otro extremo: recorre más, pero las esperas son más parecidas.',
      'Convención de la asignatura: <b>SCAN y C-SCAN llegan al extremo del disco y el retorno de C-SCAN cuenta</b>. LOOK y C-LOOK se paran en la última petición; el salto de vuelta de C-LOOK también cuenta.',
      'En un disco actual el sistema operativo solo ve <b>bloques lógicos numerados</b>. Ordenar por número de bloque sigue valiendo; medir la distancia real del brazo, no: eso lo sabe el controlador.',
      'Un <b>SSD</b> no tiene búsqueda ni latencia rotacional. A cambio, se lee y se programa por <b>páginas</b>, se borra por <b>bloques enteros</b>, no se puede escribir encima y cada celda aguanta un número limitado de borrados.',
      'La <b>FTL</b>, dentro del SSD, traduce direcciones lógicas a páginas físicas y escribe siempre <b>fuera de lugar</b>. Las copias viejas quedan inválidas y la <b>recolección de basura</b> las recupera: copia lo válido y borra el bloque.',
      'Esas copias son escrituras que nadie ha pedido: la <b>amplificación de escritura</b>. <b>TRIM</b> la reduce, porque avisa al SSD de qué direcciones ya no contienen nada útil.',
      'Con un SSD ordenar por posición casi no sirve, pero sigue teniendo sentido <b>juntar peticiones contiguas, poner plazos y repartir con equidad</b>. Linux da por omisión <code>mq-deadline</code> a los dispositivos con una sola cola hardware y <code>none</code> a los que tienen varias, como los NVMe.',
      'Un <b>RAID</b> presenta varios discos como uno solo. Nivel 0: tiras, sin protección. Nivel 1: espejos, la mitad de la capacidad. Nivel 5: paridad repartida, aguanta un fallo. Nivel 6: dos paridades, aguanta dos. <b>RAID no es una copia de seguridad.</b>'
    ],
    formulas: [
      { n: 'Tiempo de una vuelta', f: 'T<sub>vuelta</sub> = 60 000 / rpm &nbsp;(en ms)', x: '7500 rpm son 8 ms; 10 000 rpm, 6 ms; 15 000 rpm, 4 ms.' },
      { n: 'Latencia rotacional media', f: 'T<sub>vuelta</sub> / 2 = 1 / (2r)', x: 'r en vueltas por segundo. Es media vuelta, no una entera.' },
      { n: 'Transferencia', f: 'b / (r · N)', x: 'b bytes pedidos, N bytes por pista. Un sector: T<sub>vuelta</sub> / sectores por pista. Una pista entera: una vuelta.' },
      { n: 'Tiempo medio de un acceso', f: 'T<sub>a</sub> = T<sub>b</sub> + 1/(2r) + b/(r · N)', x: 'Suma la búsqueda media, la latencia media y la transferencia. No incluye la espera en la cola.' },
      { n: 'Lectura secuencial de n pistas contiguas', f: '(T<sub>b</sub> + T<sub>lat</sub> + T<sub>vuelta</sub>) + (n − 1) · (T<sub>lat</sub> + T<sub>vuelta</sub>)', x: 'Solo la primera pista paga búsqueda. Al azar: número de sectores × tiempo de un acceso.' },
      { n: 'Amplificación de escritura', f: 'A = páginas que programa la flash / páginas que pide escribir el sistema', x: 'El ideal es 1. Si recolectas un bloque de P páginas con v válidas y luego escribes las P − v ganadas, A = P / (P − v).' },
      { n: 'Tamaño de la tabla de la FTL', f: '(capacidad / unidad de traducción) · bytes por entrada', x: '1 TB con páginas de 4 KB y entradas de 4 B: 2<sup>28</sup> × 4 B = 1 GB.' },
      { n: 'Capacidad útil de un RAID', f: 'RAID 0: N·B &nbsp;·&nbsp; RAID 1 y 10: N·B/2 &nbsp;·&nbsp; RAID 5: (N − 1)·B &nbsp;·&nbsp; RAID 6: (N − 2)·B', x: 'N discos de capacidad B.' },
      { n: 'Paridad', f: 'P = D<sub>0</sub> ⊕ D<sub>1</sub> ⊕ … &nbsp;·&nbsp; P<sub>nueva</sub> = (D<sub>vieja</sub> ⊕ D<sub>nueva</sub>) ⊕ P<sub>vieja</sub>', x: 'El bloque perdido es el XOR de todos los demás de su tira, paridad incluida.' },
      { n: 'Reconstrucción mínima', f: 'capacidad del disco / velocidad de transferencia', x: '18 TB a 250 MB/s son 72 000 s: 20 horas. Es una cota inferior.' }
    ],
    comps: [
      { h: 'Planificación del brazo (cabezal en 53; cola 98, 183, 37, 122, 14, 124, 65, 67; cilindros 0 a 199)', cols: ['Algoritmo', 'Orden', 'Cilindros', 'Inanición', 'Varianza'], rows: [
        ['FCFS', '98, 183, 37, 122, 14, 124, 65, 67', '640', 'No', 'Baja, con esperas largas'],
        ['SSTF', '65, 67, 37, 14, 98, 122, 124, 183', '236', '<b>Sí</b>', 'Alta'],
        ['SCAN, hacia el 0', '37, 14, (0), 65, 67, 98, 122, 124, 183', '236', 'No', 'Media'],
        ['LOOK, hacia el 0', '37, 14, 65, 67, 98, 122, 124, 183', '208', 'No', 'Media'],
        ['C-SCAN, hacia el 199', '65, 67, 98, 122, 124, 183, (199), (0), 14, 37', '382', 'No', 'Baja'],
        ['C-LOOK, hacia el 199', '65, 67, 98, 122, 124, 183, 14, 37', '322', 'No', 'Baja']
      ] },
      { h: 'Disco mecánico frente a SSD', cols: ['', 'Disco mecánico', 'SSD'], rows: [
        ['Lectura al azar', 'unos 8 ms', 'decenas de µs'],
        ['Secuencial frente a aleatoria', 'más de 100 veces más rápida', 'unas 4 veces'],
        ['Escribir encima', 'Sí', 'No: antes hay que borrar el bloque'],
        ['Unidades', 'sector', 'página para leer y programar; bloque para borrar'],
        ['Desgaste por escribir', 'No es el límite', 'Ciclos limitados por celda'],
        ['Qué aporta el planificador', 'Reducir el recorrido del brazo', 'Juntar, poner plazos y repartir']
      ] },
      { h: 'Planificadores de E/S de Linux', cols: ['', 'Qué hace', 'Para qué'], rows: [
        ['<code>mq-deadline</code>', 'Orden por sector en lotes de hasta 16, con plazos: 0,5 s lecturas, 5 s escrituras', 'Por omisión con una sola cola hardware (SATA)'],
        ['<code>bfq</code>', 'Reparte el ancho de banda según pesos; favorece a los interactivos', 'Escritorio; cuesta más por petición'],
        ['<code>kyber</code>', 'Objetivos de latencia: limita cuántas peticiones deja pasar', 'Dispositivos rápidos con varias colas'],
        ['<code>none</code>', 'No reordena', 'Por omisión con varias colas hardware (NVMe)']
      ] },
      { h: 'Niveles de RAID con N discos', cols: ['Nivel', 'Capacidad útil', 'Fallos que aguanta', 'Escritura aleatoria'], rows: [
        ['0 · tiras', 'N', 'Ninguno', 'Como N discos'],
        ['1 · espejos', 'N / 2', '1 seguro; hasta N / 2 con suerte', 'Como N / 2 discos'],
        ['5 · paridad repartida', 'N − 1', '1', 'Como N / 4 discos'],
        ['6 · dos paridades', 'N − 2', '2', 'Menos que RAID 5']
      ] }
    ],
    traps: [
      { m: 'La latencia rotacional media es lo que dura una vuelta', r: 'Es <b>media</b> vuelta. A 7500 rpm la vuelta dura 8 ms y la latencia media, 4 ms.' },
      { m: 'El «tiempo de acceso» siempre incluye la transferencia', r: 'En la línea de tiempo de Stallings, el tiempo de acceso agrupa <b>búsqueda y latencia</b>. La fórmula del tiempo medio de un acceso, T<sub>a</sub>, sí suma la transferencia. Lee qué se pide.' },
      { m: 'SCAN se da la vuelta en la última petición', r: 'Eso es <b>LOOK</b>. SCAN llega al cilindro extremo aunque allí no haya ninguna petición, y ese tramo se suma.' },
      { m: 'El retorno de C-SCAN no se cuenta porque no atiende a nadie', r: 'Aquí <b>sí cuenta</b>: el brazo se mueve de verdad. En un disco de 200 cilindros son 199 más.' },
      { m: 'SSTF da siempre el menor recorrido', r: 'Elige lo mejor en cada paso, no en conjunto. Con la cola del ejemplo, SSTF recorre 236 cilindros y LOOK hacia el 0, 208.' },
      { m: 'C-SCAN es mejor que SCAN porque recorre menos', r: 'Suele recorrer <b>más</b>. Lo que mejora es la varianza: no favorece a los cilindros del centro.' },
      { m: 'La página y el bloque de flash son los de la memoria y el disco', r: 'Comparten nombre, nada más. La página de flash es la unidad de lectura y programación; el bloque de flash, de 64 a 256 páginas, la de borrado.' },
      { m: 'Al borrar un fichero, el SSD sabe que esas páginas están libres', r: 'Solo lo sabe si recibe <b>TRIM</b>. Sin él las sigue copiando al recolectar, hasta que se reescriban esas direcciones.' },
      { m: 'TRIM borra las páginas en ese momento', r: 'Solo las marca como inválidas. El borrado llega después, con la recolección, y es del bloque entero.' },
      { m: 'Con RAID 5 sobran las copias de seguridad', r: 'RAID protege del fallo de un disco. Un borrado por error, un programa que estropea un fichero o un incendio afectan al conjunto entero.' }
    ],
    terms: [
      ['Pista', 'circunferencia de una superficie del plato'],
      ['Sector', 'trozo de una pista; unidad mínima de lectura y escritura del disco'],
      ['Cilindro', 'pistas que ocupan la misma posición en todas las superficies; se leen sin mover el brazo'],
      ['Tiempo de búsqueda', 'lo que tarda el brazo en llegar al cilindro'],
      ['Latencia rotacional', 'espera hasta que el sector pasa bajo el cabezal'],
      ['Varianza', 'cuánto se separan las esperas de la media; baja significa disco predecible'],
      ['Inanición', 'una petición espera sin fin porque siempre hay otra preferida'],
      ['N-step-SCAN', 'parte la cola en grupos de N y atiende cada uno con SCAN; evita que un proceso retenga el brazo'],
      ['FSCAN', 'lo mismo con dos colas: una se atiende y la otra recoge las llegadas'],
      ['LBA', 'direccionamiento lógico de bloques: el disco se ve como una lista de bloques numerados desde 0'],
      ['Zona', 'grupo de pistas con el mismo número de sectores; las exteriores tienen más'],
      ['Página de flash', 'unidad para leer y programar, de unos 4 KB'],
      ['Bloque de flash', 'unidad de borrado; suele tener de 64 a 256 páginas'],
      ['FTL', 'capa de traducción flash: programa del controlador que traduce direcciones lógicas a páginas físicas'],
      ['Recolección de basura', 'copiar las páginas válidas de un bloque a otro y borrar el bloque entero'],
      ['Nivelación de desgaste', 'repartir los borrados entre todos los bloques'],
      ['Reserva de espacio', 'flash de más que el SSD no anuncia y que permite recolectar sin prisa'],
      ['TRIM', 'orden que avisa al SSD de qué direcciones lógicas ya no tienen nada útil'],
      ['NVMe', 'interfaz para SSD sobre PCI Express, con al menos un par de colas por unidad de proceso'],
      ['Timbre (doorbell)', 'registro del controlador NVMe en el que se escribe para avisar de que hay órdenes nuevas'],
      ['Tira (stripe)', 'fila de bloques repartidos entre los discos de un RAID'],
      ['Paridad', 'XOR bit a bit de los bloques de datos de una tira'],
      ['Degradado', 'RAID que funciona con un disco menos, sin la protección que tenía'],
      ['Disco de reserva (spare)', 'disco conectado y sin usar, listo para empezar a reconstruir']
    ]
  },
  short: [
    {
      id: 'c9-01', l: 'T9-1', o: 'nu',
      q: 'Describe los tres tiempos de un acceso a un disco mecánico y calcula lo que tarda de media leer un sector en un disco de 10 000 rpm, con 5 ms de búsqueda media y 400 sectores por pista.',
      a: '<p>El <b>tiempo de búsqueda</b> es lo que tarda el brazo en llegar al cilindro. La <b>latencia rotacional</b> es la espera hasta que el sector pasa bajo el cabezal: en promedio, media vuelta. La <b>transferencia</b> es el tiempo que el sector tarda en pasar mientras se lee o se escribe.</p><p>A 10 000 rpm, una vuelta dura 60 000 / 10 000 = 6 ms. La latencia media es de 3 ms. Un sector ocupa 1/400 de vuelta: 6 / 400 = 0,015 ms.</p><p>T<sub>a</sub> = 5 + 3 + 0,015 = <b>8,015 ms</b>.</p><p>La búsqueda y la latencia son casi todo el tiempo. Por eso interesa colocar juntos los datos que se leen juntos y ordenar las peticiones.</p>',
      pts: ['Búsqueda: mover el brazo hasta el cilindro', 'Latencia: media vuelta en promedio, 3 ms', 'Transferencia: 6 / 400 = 0,015 ms', 'Total: 8,015 ms', 'Búsqueda y latencia dominan'],
      err: ['Usar la vuelta entera como latencia media', 'Confundir rpm con vueltas por segundo', 'Sumar el tiempo de leer la pista completa para un solo sector']
    },
    {
      id: 'c9-02', l: 'T9-1', o: 'nu',
      q: '¿Por qué leer un fichero de forma secuencial es cientos de veces más rápido que leer los mismos sectores al azar en un disco mecánico? ¿Qué puede hacer el sistema operativo?',
      a: '<p>En la lectura secuencial, la búsqueda se paga una vez, al llegar a la primera pista. En las siguientes solo hay latencia y lectura. En la aleatoria, <b>cada sector paga su búsqueda y su latencia</b>, que son mucho mayores que la transferencia.</p><p>Con 4 ms de búsqueda, 7500 rpm y 500 sectores por pista, leer 2500 sectores en cinco pistas contiguas cuesta 16 + 4 × 12 = <b>64 ms</b>. Al azar, 2500 × 8,016 = <b>20 040 ms</b>: unas 313 veces más.</p><p>El sistema operativo actúa en dos frentes. Decide <b>dónde coloca los datos</b>, para que lo que se lee junto esté junto, que es tarea del sistema de ficheros. Y decide <b>en qué orden atiende</b> las peticiones que esperan, que es la planificación de disco.</p>',
      pts: ['En orden, la búsqueda solo se paga en la primera pista', 'Al azar, cada sector paga búsqueda y latencia', 'Las cifras del ejemplo o la proporción de cientos de veces', 'El sistema coloca los datos juntos', 'El sistema ordena las peticiones pendientes'],
      err: ['Decir que al azar se transfiere más despacio', 'Olvidar la latencia de cada pista en la lectura secuencial', 'Aplicar la conclusión a un SSD, donde la diferencia es de unas 4 veces']
    },
    {
      id: 'c9-03', l: 'T9-2', o: 'nu',
      q: 'Compara FCFS y SSTF como políticas de planificación de disco. ¿Es SSTF óptima? ¿Qué riesgo tiene?',
      a: '<p><b>FCFS</b> atiende por orden de llegada. Es simple y justa, y ninguna petición queda sin atender, pero ignora la posición del cabezal: el brazo cruza el disco una y otra vez. Con mucha carga, el disco se satura.</p><p><b>SSTF</b> elige la petición más cercana al cabezal, como SJF elige el proceso más corto. Reduce mucho el recorrido: con la cola 98, 183, 37, 122, 14, 124, 65, 67 y el cabezal en 53, baja de 640 a 236 cilindros.</p><p><b>No es óptima</b>, porque decide paso a paso: con esa misma cola, bajar primero al 37 y al 14 y subir después cuesta 208 cilindros.</p><p>Su riesgo es la <b>inanición</b>: si siguen llegando peticiones cerca del cabezal, una lejana puede esperar sin fin. Por eso su varianza es alta.</p>',
      pts: ['FCFS: orden de llegada, justa, sin mirar la posición', 'SSTF: la más cercana al cabezal; recorre mucho menos', 'No garantiza el recorrido mínimo: decide paso a paso', 'Inanición de las peticiones lejanas', 'Varianza alta'],
      err: ['Afirmar que SSTF da siempre el menor recorrido', 'Decir que FCFS puede causar inanición', 'Medir la cercanía desde la posición inicial y no desde la actual']
    },
    {
      id: 'c9-04', l: 'T9-3', o: 'nu',
      q: 'Explica en qué se diferencian SCAN y C-SCAN. Si C-SCAN suele recorrer más cilindros, ¿por qué puede interesar?',
      a: '<p><b>SCAN</b>, el algoritmo del ascensor, mueve el brazo en un sentido y atiende todo lo que encuentra hasta el extremo; entonces invierte y vuelve atendiendo las demás. Acota la espera a dos barridos y evita la inanición, pero <b>favorece el centro</b>: una petición de un extremo que acaba de quedar atrás espera la ida y la vuelta.</p><p><b>C-SCAN</b> solo atiende en un sentido. Al llegar al extremo vuelve de un salto al otro, sin atender nada, y empieza otro barrido igual.</p><p>El retorno alarga el recorrido, pero todos los cilindros reciben el mismo trato: la espera máxima es un barrido y su retorno. <b>La varianza es menor</b> y el disco, más predecible. Interesa cuando importa más que nadie espere demasiado que ahorrar recorrido.</p>',
      pts: ['SCAN atiende en los dos sentidos y C-SCAN en uno', 'C-SCAN vuelve al otro extremo sin atender', 'SCAN favorece el centro del disco', 'C-SCAN reduce la varianza de las esperas', 'Ninguno de los dos causa inanición'],
      err: ['Decir que C-SCAN recorre menos que SCAN', 'Atender peticiones durante el retorno de C-SCAN', 'Decir que SCAN produce inanición']
    },
    {
      id: 'c9-05', l: 'T9-3', o: 'nu',
      q: 'Un disco tiene los cilindros 0 a 99, el cabezal en el 50 y las peticiones 20, 80, 45, 60 y 95. Con el brazo subiendo, calcula el recorrido de SCAN, LOOK, C-SCAN y C-LOOK y explica la diferencia entre ellos.',
      a: '<p><b>LOOK</b>: 60, 80, 95, 45, 20. Recorre 45 + 75 = <b>120</b> cilindros. Invierte en la última petición, el 95.</p><p><b>SCAN</b>: 60, 80, 95, (99), 45, 20. Recorre 49 + 79 = <b>128</b>. Llega al extremo aunque allí no haya nada: son 4 cilindros de más al subir y otros 4 al bajar.</p><p><b>C-LOOK</b>: 60, 80, 95, 20, 45. Recorre 45 + 75 + 25 = <b>145</b>. Salta de la petición más alta a la más baja.</p><p><b>C-SCAN</b>: 60, 80, 95, (99), (0), 20, 45. Recorre 49 + 99 + 45 = <b>193</b>. Llega al extremo, vuelve al 0 y el retorno cuenta.</p><p>Las versiones circulares solo atienden subiendo; las LOOK no pasan de la última petición.</p>',
      pts: ['LOOK = 120', 'SCAN = 128, llegando al 99', 'C-LOOK = 145, saltando del 95 al 20', 'C-SCAN = 193, con los 99 del retorno', 'Las variantes LOOK se detienen en la última petición'],
      err: ['No llegar al extremo con SCAN o C-SCAN', 'No contar el retorno de las circulares', 'Atender el 45 antes que el 20 en las circulares']
    },
    {
      id: 'c9-06', l: 'T9-4', o: 'nu',
      q: '¿Por qué un sistema operativo actual ya no planifica por cilindros? ¿Qué parte de la planificación conserva y cuál pasa al controlador del disco?',
      a: '<p>El disco actual oculta su geometría. Tiene <b>zonas</b>, con más sectores por pista en las exteriores, y presenta al sistema una lista de <b>bloques lógicos numerados desde 0</b> (LBA). El controlador traduce cada número a su zona, pista y sector.</p><p>Como la numeración avanza siempre hacia dentro, <b>ordenar por número de bloque conserva el orden de un barrido</b>, y eso lo puede seguir haciendo el sistema. Lo que no puede es medir el recorrido: la misma distancia en bloques son más pistas en una zona interior que en una exterior.</p><p>El sistema ordena por bloque, <b>junta peticiones contiguas</b> y pone <b>plazos</b>. El controlador, si acepta varias peticiones pendientes, aplica los algoritmos clásicos con la geometría real.</p>',
      pts: ['El disco presenta bloques lógicos numerados, no cilindros', 'Las zonas tienen distinto número de sectores por pista', 'Ordenar por número de bloque sigue siendo una buena aproximación', 'La distancia real del brazo solo la conoce el controlador', 'El sistema conserva ordenar, juntar y poner plazos'],
      err: ['Decir que ordenar ya no sirve en un disco mecánico', 'Suponer que todas las pistas tienen los mismos sectores', 'Atribuir al sistema operativo el cálculo del cilindro real']
    },
    {
      id: 'c9-07', l: 'T9-5', o: 'nu',
      q: '¿Qué operaciones admite la memoria flash y con qué unidad trabaja cada una? ¿Cómo consigue la FTL que el sistema operativo vea un disco normal?',
      a: '<p>La flash admite tres operaciones. Se <b>lee</b> una página y se <b>programa</b> una página libre, pero solo se <b>borra</b> un bloque entero, de decenas o cientos de páginas. Leer es lo más rápido; borrar, lo más lento y lo que más desgasta. Una página escrita no se puede volver a escribir sin borrar antes su bloque.</p><p>La <b>capa de traducción flash</b> (FTL), un programa del controlador del SSD, oculta todo eso. Mantiene una tabla que traduce cada dirección lógica a una página física, como una tabla de páginas.</p><p>Al reescribir una dirección, la FTL <b>escribe fuera de lugar</b>: programa la copia nueva en una página libre, actualiza la tabla y deja la antigua inválida. El sistema sigue usando la misma dirección lógica.</p>',
      pts: ['Leer y programar, por páginas', 'Borrar, por bloques enteros', 'No se puede escribir encima de una página ya escrita', 'La FTL traduce direcciones lógicas a páginas físicas', 'Escritura fuera de lugar: copia nueva, tabla nueva, vieja inválida'],
      err: ['Decir que se puede borrar una página suelta', 'Situar la FTL en el sistema operativo', 'Confundir la página de flash con la página de memoria']
    },
    {
      id: 'c9-08', l: 'T9-6', o: 'nu',
      q: 'Explica la recolección de basura de un SSD y la amplificación de escritura. Calcula la amplificación si se recolecta un bloque de 64 páginas con 16 válidas y después el sistema escribe tantas páginas como se han ganado.',
      a: '<p>Las páginas inválidas ocupan sitio y solo se recuperan borrando su bloque. La <b>recolección de basura</b> elige un bloque, copia sus páginas válidas a otro, actualiza la tabla de la FTL y borra el bloque entero. Conviene hacerla con el SSD ocioso.</p><p>Las copias son escrituras que el sistema no ha pedido. La <b>amplificación de escritura</b> es el cociente entre lo que programa la flash y lo que pide el sistema. El ideal es 1; cuanto mayor, más lento y más desgaste.</p><p>Con 16 válidas, se copian 16 páginas y se ganan 64 − 16 = 48. El sistema escribe 48 y la flash programa 48 + 16 = 64. La amplificación es 64 / 48 ≈ <b>1,33</b>.</p><p>La mejor víctima es el bloque con menos páginas válidas.</p>',
      pts: ['Copiar las válidas y después borrar el bloque entero', 'Amplificación = lo que escribe la flash entre lo que pide el sistema', 'Copia 16 y gana 48', '64 / 48 ≈ 1,33', 'Mejor víctima: menos páginas válidas'],
      err: ['Invertir el cociente y obtener menos de 1', 'Decir que se ganan 64 páginas sin descontar las copias', 'Borrar el bloque antes de copiar lo válido']
    },
    {
      id: 'c9-09', l: 'T9-6', o: 'nu',
      q: '¿Qué problema resuelve la orden TRIM? Explica qué ocurre sin ella y cómo se aplica en Ubuntu 24.04.',
      a: '<p>Al borrar un fichero, el sistema de ficheros marca sus bloques como libres en sus propias estructuras, pero <b>el SSD no se entera</b>. Para la FTL, esas páginas siguen siendo válidas. Es la brecha semántica entre el sistema de ficheros y la FTL.</p><p>Sin TRIM, la recolección de basura copia esos datos muertos de un bloque a otro: más amplificación y más desgaste. El SSD solo descubre que no valen cuando el sistema reescribe esas direcciones.</p><p><b>TRIM</b> comunica qué direcciones lógicas ya no contienen nada útil. La FTL las quita de su tabla y marca sus páginas como inválidas; el borrado llega después, al recolectar.</p><p>Ubuntu 24.04 lo aplica <b>una vez por semana</b> con el temporizador <code>fstrim.timer</code>. El TRIM continuo, con la opción de montaje <code>discard</code>, está desactivado por omisión en ext4.</p>',
      pts: ['El SSD no sabe qué ha borrado el sistema de ficheros', 'Sin TRIM se copian páginas inútiles', 'TRIM retira las entradas y marca las páginas como inválidas', 'Menos amplificación y menos desgaste', 'Ubuntu: una vez por semana con fstrim.timer'],
      err: ['Decir que TRIM borra las páginas en el acto', 'Decir que sin TRIM el SSD no funciona', 'Creer que rm avisa siempre al SSD']
    },
    {
      id: 'c9-10', l: 'T9-6', o: 'nu',
      q: '¿Por qué se desgasta un SSD y qué es la nivelación de desgaste? ¿Por qué una celda TLC dura menos que una SLC?',
      a: '<p>Cada programación y cada borrado dejan en la celda un poco de carga que ya no sale. Tras un número limitado de <b>ciclos de programación y borrado</b>, los valores dejan de distinguirse y el bloque queda inservible.</p><p>Una <b>SLC</b> guarda 1 bit y distingue 2 niveles de carga, muy separados. Una <b>TLC</b> guarda 3 bits y distingue 8 niveles en el mismo intervalo: están más juntos y basta menos carga sobrante para confundirlos. A cambio, la TLC da más capacidad y es más barata; también es más lenta.</p><p>La <b>nivelación de desgaste</b> reparte los borrados entre todos los bloques para que ninguno muera antes. También mueve de vez en cuando los datos que nunca cambian, porque su bloque no se gastaría. Esa copia aumenta la amplificación de escritura.</p>',
      pts: ['Número limitado de ciclos de programación y borrado', 'n bits por celda exigen 2<sup>n</sup> niveles de carga', 'TLC: niveles más juntos, menos ciclos y más lenta, pero más barata', 'Nivelar es repartir los borrados entre bloques', 'También hay que mover los datos fríos, lo que amplifica la escritura'],
      err: ['Creer que TLC significa tres niveles de carga', 'Decir que las lecturas son lo que agota la celda', 'Dejar quietos los bloques con datos que no cambian']
    },
    {
      id: 'c9-11', l: 'T9-7', o: 'nu',
      q: 'Si un SSD no tiene brazo, ¿qué queda de la planificación de E/S? Relaciona cada objetivo con un planificador de Linux.',
      a: '<p>Ordenar por posición pierde casi todo su valor: en un SSD, leer en orden es unas 4 veces más rápido que al azar, frente a más de 100 en un disco mecánico. Quedan otros objetivos:</p><ul><li><b>Juntar peticiones contiguas</b>, para enviar menos órdenes y más grandes, y <b>poner plazos</b>, para que ninguna espere sin fin: <code>mq-deadline</code>, con 0,5 s para las lecturas y 5 s para las escrituras.</li><li><b>Repartir con equidad</b> entre procesos y favorecer a los interactivos: <code>bfq</code>.</li><li><b>Cumplir un objetivo de latencia</b> con poco coste: <code>kyber</code>.</li><li><b>No gastar en decidir más de lo que se ahorra</b>: <code>none</code>, que no reordena.</li></ul><p>Si nadie lo cambia, el núcleo da <code>mq-deadline</code> a los dispositivos con una sola cola hardware y <code>none</code> a los que tienen varias.</p>',
      pts: ['Ordenar por posición apenas aporta en un SSD', 'Juntar y poner plazos: mq-deadline', 'Repartir entre procesos: bfq', 'Objetivo de latencia: kyber', 'No reordenar: none, por omisión en NVMe'],
      err: ['Decir que con un SSD no hace falta ningún planificador', 'Citar noop, deadline o cfq como actuales', 'Pensar que los plazos de mq-deadline son estrictos: se comprueban entre lotes']
    },
    {
      id: 'c9-12', l: 'T9-7', o: 'nu',
      q: '¿Qué ofrece NVMe frente a SATA y por qué le importa al sistema operativo? Describe los pasos de una petición.',
      a: '<p>SATA se diseñó para discos mecánicos: <b>una sola cola</b> con pocas entradas. NVMe se diseñó para la flash sobre PCI Express y ofrece, como mínimo, <b>una cola de peticiones y una de terminaciones por unidad de proceso</b>. Admite hasta 64K colas de hasta 64K órdenes.</p><p>Una petición sigue cuatro pasos: la unidad de proceso escribe la orden en su cola de peticiones; avisa escribiendo en un registro del controlador, el <b>timbre</b>; el controlador atiende las colas en paralelo y reparte el trabajo entre los chips; y deja el resultado en la cola de terminaciones.</p><p>Al sistema le importa porque <b>nadie comparte una cola protegida con un cerrojo</b>: las peticiones de varias unidades de proceso avanzan a la vez. Por eso Linux tiene una capa de bloques con varias colas.</p>',
      pts: ['SATA: una sola cola corta', 'NVMe: un par de colas por unidad de proceso', 'Aviso con el timbre, un registro del controlador', 'Resultado en la cola de terminaciones', 'Sin cerrojo común y con paralelismo entre chips'],
      err: ['Decir que hay una cola por cada chip de flash', 'Confundir el timbre con una interrupción', 'Atribuir la ventaja solo a que el bus es más rápido']
    },
    {
      id: 'c9-13', l: 'T9-8', o: 'nu',
      q: 'Con 6 discos de 4 TB, compara RAID 0, RAID 1 (parejas de espejos), RAID 5 y RAID 6 en capacidad útil, fallos que aguantan y escritura. ¿Cuándo elegirías cada uno?',
      a: '<p><b>RAID 0</b> reparte los bloques en tiras. 24 TB y ningún fallo: si cae un disco, se pierde todo. Solo para rendimiento con datos prescindibles.</p><p><b>RAID 1</b> guarda cada bloque dos veces. 12 TB; aguanta un fallo seguro y hasta tres si cada uno es de una pareja distinta. Para escrituras pequeñas al azar con fiabilidad, pagando capacidad.</p><p><b>RAID 5</b> reparte una paridad. 20 TB y un fallo. Cada escritura pequeña cuesta cuatro operaciones. Para capacidad y fiabilidad con pocas escrituras pequeñas.</p><p><b>RAID 6</b> guarda dos paridades. 16 TB y dos fallos, con escrituras aún más lentas. Para discos grandes, porque reconstruir lleva horas y puede fallar otro.</p><p>Ninguno sustituye a una copia de seguridad.</p>',
      pts: ['RAID 0: 24 TB, 0 fallos', 'RAID 1: 12 TB, 1 fallo seguro y hasta 3 con suerte', 'RAID 5: 20 TB, 1 fallo, cuatro operaciones por escritura pequeña', 'RAID 6: 16 TB, 2 fallos', 'Uso adecuado de cada nivel'],
      err: ['Decir que RAID 0 tiene redundancia', 'Asegurar que RAID 1 aguanta siempre la mitad de los discos', 'No descontar la paridad de RAID 5 porque está repartida']
    },
    {
      id: 'c9-14', l: 'T9-9', o: 'nu',
      q: 'Explica cómo recupera RAID 5 un disco perdido. Usa la tira D0 = 1010, D1 = 0011 y D2 = 1111, calcula la paridad y recupera D1. ¿Qué ocurre mientras dura la reconstrucción?',
      a: '<p>RAID 5 guarda en cada tira la <b>paridad</b>, el XOR bit a bit de los datos, y la va rotando de disco. Con la paridad incluida, cada columna tiene un número par de unos; por eso el XOR de los que quedan devuelve el que falta.</p><p>P = 1010 ⊕ 0011 ⊕ 1111 = <b>0110</b>. Si se pierde D1: D0 ⊕ D2 ⊕ P = 1010 ⊕ 1111 ⊕ 0110 = <b>0011</b>.</p><p>Al fallar un disco, el conjunto queda <b>degradado</b>: funciona, pero leer un bloque del disco perdido exige leer todos los demás de su tira, y <b>un segundo fallo lo pierde todo</b>. Reconstruir obliga a leer los demás discos y escribir entero el nuevo; con discos grandes son horas. Por eso se prefiere RAID 6 en ese caso.</p>',
      pts: ['Paridad = XOR bit a bit de los datos de la tira', 'P = 0110', 'D1 = D0 ⊕ D2 ⊕ P = 0011', 'Degradado: los datos se leen, pero no aguanta otro fallo', 'La reconstrucción escribe el disco entero y dura horas'],
      err: ['Olvidar la paridad al recuperar el dato', 'Sumar con acarreo en lugar de hacer XOR', 'Decir que los datos son inaccesibles hasta reconstruir']
    }
  ]
};
