window.TEO = window.TEO || {};
(TEO.rep = TEO.rep || {})[4] = {
  t: 4, title: 'Planificación de procesos', block: 'II',
  desc: 'Qué proceso listo ocupa la unidad de proceso, con qué criterio se elige y cómo se calcula a mano lo que espera cada uno.',
  min: 8,
  quick: {
    ideas: [
      'Hay <b>tres niveles</b>: el largo plazo admite procesos nuevos y fija el grado de multiprogramación; el medio plazo suspende y reanuda; el <b>corto plazo</b> elige, muchas veces por segundo, qué proceso listo se ejecuta. Cuando se dice «el planificador» a secas, es el de corto plazo.',
      'La vida de un proceso alterna <b>ráfagas de proceso</b> y de E/S. Lo que distingue a un proceso limitado por la E/S es que sus ráfagas de proceso son <b>cortas</b>, no que su E/S sea larga. Atenderlo antes mejora la respuesta y mantiene ocupados los dispositivos.',
      'Ninguna política gana en todo. El usuario quiere finalización y respuesta cortas; el sistema, productividad y utilización altas. <b>Responder enseguida exige cambiar a menudo, y cada cambio resta productividad.</b>',
      '<b>No apropiativa</b>: el proceso conserva la unidad de proceso hasta que termina o se bloquea. <b>Apropiativa</b>: el sistema se la puede quitar, al llegar otro proceso, al desbloquearse uno o por el reloj.',
      'La expulsión por tiempo la hace posible la <b>interrupción de reloj</b>: en cada tic el núcleo actualiza la hora, carga el tic al proceso en ejecución y comprueba si ha agotado su quantum.',
      '<b>FIFO</b> es simple y sin inanición, pero provoca el <b>efecto convoy</b>: los cortos y los limitados por la E/S esperan detrás de uno largo.',
      '<b>Turno rotatorio</b> reparte por quantum. Pequeño: buena respuesta y mucha sobrecarga. Grande: poca sobrecarga y se parece a FIFO. Si el quantum es mayor o igual que la ráfaga más larga, <b>es</b> FIFO.',
      '<b>SJF</b> da el menor tiempo medio de finalización entre las no apropiativas si todos están presentes desde el principio. <b>SRT</b> es su versión apropiativa. Las dos necesitan conocer la ráfaga (se estima) y las dos pueden dejar sin atender a los largos.',
      '<b>HRN</b> elige la mayor tasa (w + s) / s. Favorece a los cortos, pero la espera hace subir la tasa de los largos: no es apropiativo y <b>no hay inanición</b>.',
      'Las <b>colas multinivel con retroalimentación</b> no necesitan conocer la ráfaga: todos entran arriba y quien agota su quantum baja de nivel. Los de abajo pueden sufrir inanición; se evita subiéndolos cada cierto tiempo.',
      'Los sistemas reales usan el <b>pasado</b> en lugar del futuro: 4.3BSD con un contador de uso que decae; CFS con el <b>tiempo virtual</b>; EEVDF, además, con un <b>plazo virtual</b> entre los que son elegibles.',
      'Linux mira las clases por orden: plazos, tiempo real, normal y ociosa. Un proceso de tiempo real listo se ejecuta siempre antes que uno normal, por bajo que sea el valor <code>nice</code> de este.'
    ],
    formulas: [
      { n: 'Tiempo de finalización (retorno)', f: 'F = fin − llegada', x: 'Sin E/S, F = E + t. Con E/S, F = E + t + tiempo bloqueado. t es el tiempo de servicio: la suma de las ráfagas de proceso.' },
      { n: 'Tiempo de espera', f: 'E = F − t &nbsp;(sin E/S)', x: 'Es la suma de todos los tramos en la cola de listos, no solo el primero. Con E/S, réstale también lo que pasa bloqueado.' },
      { n: 'Penalización', f: 'P = F / t', x: 'Cuántas veces más tarda que si tuviera la máquina para él. Vale 1 como mínimo. Stallings la llama tiempo de retorno normalizado.' },
      { n: 'Tiempo de respuesta', f: 'R = primera ejecución − llegada', x: 'Coincide con E si no hay expulsiones ni E/S.' },
      { n: 'Utilización y productividad', f: 'U = t<sub>ocupada</sub> / t<sub>total</sub> &nbsp;·&nbsp; productividad = terminados / t<sub>total</sub>', x: 'Cinco procesos que suman 20 unidades sin huecos: 100 % y 5 / 20 = 0,25 procesos por unidad.' },
      { n: 'Fracción perdida con turno rotatorio', f: 'c / (q + c)', x: 'c es el coste del cambio y q el quantum. Solo es exacta si todos los turnos agotan el quantum. Con c = 5 ms: q = 20 pierde el 20 %; q = 500, el 1 %.' },
      { n: 'Espera máxima de un turno', f: '(n − 1) · q &nbsp;·&nbsp; con coste, (n − 1) · (q + c)', x: 'n procesos listos. Con 20 procesos, q = 10 ms y c = 1 ms: 19 · 11 = 209 ms.' },
      { n: 'Tasa de respuesta (HRN)', f: 'tasa = (w + s) / s', x: 'w es lo que lleva esperando y s su tiempo de servicio. Se elige la <b>mayor</b>, y se calcula solo cuando la unidad de proceso queda libre.' },
      { n: 'Estimación de la ráfaga', f: 'τ<sub>n+1</sub> = α · t<sub>n</sub> + (1 − α) · τ<sub>n</sub>', x: 'Media exponencial. Con α = 0,5, τ = 10 y ráfagas 6 y 4: 8 y después 6. Un α grande reacciona antes; uno pequeño es más estable.' },
      { n: 'Prioridad en 4.3BSD', f: 'p<sub>usrpri</sub> = 50 + p<sub>cpu</sub> / 4 + 2 · p<sub>nice</sub>', x: 'Divisiones enteras, tope 127. Número <b>menor</b> = más prioridad. Cada segundo p<sub>cpu</sub> = p<sub>cpu</sub> · 2c / (2c + 1) + p<sub>nice</sub>, con c la carga media.' },
      { n: 'Tiempo virtual (CFS y EEVDF)', f: 'tv += Δ · 1024 / peso', x: 'Con nice 0 el peso es 1024 y el tiempo virtual avanza como el real. La fracción que recibe cada uno es su peso entre la suma de pesos.' },
      { n: 'Plazo virtual (EEVDF)', f: 'plazo = tv + quantum · 1024 / peso', x: 'Se elige el plazo más próximo entre los elegibles: los que tienen tv ≤ V, la media ponderada de los tiempos virtuales.' }
    ],
    comps: [
      { h: 'Las seis políticas', cols: ['', 'Elige', '¿Expulsa?', '¿Inanición?', 'A quién favorece'], rows: [
        ['FIFO (FCFS)', 'El que más lleva esperando', 'No', 'No', 'Largos y limitados por la unidad de proceso'],
        ['Turno rotatorio (RR)', 'El primero de la cola', 'Sí, al agotar el quantum', 'No', 'A nadie: reparto equitativo'],
        ['SJF (SPN)', 'Menor ráfaga', 'No', 'Posible', 'Cortos'],
        ['SRT (SRTF)', 'Menor tiempo restante', 'Sí, en cada llegada', 'Posible', 'Cortos'],
        ['HRN (HRRN)', 'Mayor (w + s) / s', 'No', 'No', 'Equilibrio entre cortos y largos'],
        ['Colas multinivel', 'El nivel más alto no vacío', 'Sí, al agotar el quantum', 'Posible', 'Limitados por la E/S']
      ] },
      { h: 'La misma carga con todas: A(0,3) B(2,6) C(4,4) D(6,5) E(8,2), como (llegada, servicio)', cols: ['', 'E medio', 'F medio', 'P media', 'R medio'], rows: [
        ['FIFO', '4,60', '8,60', '2,56', '4,60'],
        ['RR, q = 1', '6,80', '10,80', '2,71', '0,80'],
        ['RR, q = 4', '6,00', '10,00', '2,71', '3,60'],
        ['SJF', '3,60', '7,60', '1,84', '3,60'],
        ['SRT', '<b>3,20</b>', '<b>7,20</b>', '<b>1,59</b>', '2,00'],
        ['HRN', '4,00', '8,00', '2,14', '4,00'],
        ['Multinivel (1, 2, 4)', '6,60', '10,60', '2,63', '<b>0,20</b>']
      ] },
      { h: 'Los tres niveles de planificación', cols: ['', 'Qué decide', 'Cada cuánto', 'Hoy'], rows: [
        ['Largo plazo', 'Si un proceso nuevo se admite', 'Segundos o minutos', 'Propio de los lotes; en tiempo compartido se admite casi todo'],
        ['Medio plazo', 'Qué proceso se suspende o se reanuda', 'Intermedio', 'Desplazado por la memoria virtual, que mueve páginas'],
        ['Corto plazo', 'Qué listo ocupa la unidad de proceso', 'Muchas veces por segundo', 'Imprescindible: es «el planificador»']
      ] },
      { h: '¿Número alto o bajo? Depende de la escala', cols: ['Escala', 'Rango', 'Más prioridad'], rows: [
        ['Prioridad de 4.3BSD', '0 a 127', 'Número <b>bajo</b>'],
        ['Valor <code>nice</code>', '−20 a 19 en Linux', 'Número <b>bajo</b>'],
        ['Prioridad interna de Linux', '0 a 139', 'Número <b>bajo</b>'],
        ['Tiempo real con <code>chrt</code>', '1 a 99', 'Número <b>alto</b>'],
        ['Nivel de las colas multinivel', '0, 1, 2…', 'Nivel <b>0</b>']
      ] }
    ],
    traps: [
      { m: 'HRN es apropiativo y puede dejar a alguien sin atender.', r: 'Ni una cosa ni la otra. Decide solo cuando la unidad de proceso queda libre, y la tasa de quien espera crece hasta que le toca.' },
      { m: 'Un proceso es limitado por la E/S porque su E/S dura mucho.', r: 'Lo decide la ráfaga de proceso: corta y frecuente. Un proceso con ráfagas de 300 ms y E/S de 30 ms sigue siendo limitado por la unidad de proceso.' },
      { m: 'La espera es lo que tarda en ejecutarse por primera vez.', r: 'Eso es R. E suma también todas las veces que vuelve a la cola después de una expulsión.' },
      { m: 'En turno rotatorio, si un proceso llega justo cuando otro agota su quantum, va detrás del expulsado.', r: 'Con las reglas de la asignatura es al revés: <b>primero entra el que llega</b> y después el expulsado.' },
      { m: 'SJF es siempre el mejor en tiempo medio de finalización.', r: 'Solo entre las no apropiativas y con todos presentes desde el principio. Con llegadas escalonadas, SRT puede mejorarlo.' },
      { m: 'SRT expulsa siempre que llega alguien.', r: 'Solo si el que llega necesita <b>estrictamente menos</b> que lo que le queda al que se ejecuta. Con empate, sigue el que estaba.' },
      { m: 'Un quantum más pequeño mejora la finalización media.', r: 'Mejora la respuesta. F suele empeorar porque todos avanzan a trozos y terminan tarde, y con coste de cambio empeora más.' },
      { m: 'Con q = 10 y c = 1 se pierde el 10 %.', r: 'El ciclo completo dura q + c: 1 / 11 = 9,1 %.' },
      { m: 'Tardar mucho en terminar es inanición.', r: 'Inanición es que <b>no haya garantía</b> de que le toque nunca. En turno rotatorio se tarda, pero el turno llega siempre.' },
      { m: 'Subir el valor <code>nice</code> da más prioridad.', r: 'La baja: se es más «amable» con los demás. Bajarlo es lo que exige privilegios.' }
    ],
    terms: [
      ['Planificador', 'Parte del sistema operativo que elige qué proceso listo ocupa la unidad de proceso.'],
      ['Grado de multiprogramación', 'Número de procesos activos a la vez. Lo controla el largo plazo.'],
      ['Ráfaga de proceso', 'Tramo en que el proceso usa la unidad de proceso entre dos bloqueos.'],
      ['Apropiativa', 'Política en la que el sistema puede quitar la unidad de proceso a quien la tiene.'],
      ['Expulsión', 'Pasar al proceso en ejecución a la cola de listos sin que lo haya pedido.'],
      ['Quantum (cuanto)', 'Tiempo máximo seguido que un proceso puede ejecutarse en su turno. Es un número entero de tics en el esquema clásico.'],
      ['Tic', 'Cada interrupción periódica del reloj. Con 250 por segundo, dura 4 ms.'],
      ['Productividad', 'Procesos terminados por unidad de tiempo.'],
      ['Utilización', 'Fracción del tiempo en que la unidad de proceso está ocupada.'],
      ['Penalización', 'F / t. También se llama tiempo de retorno normalizado.'],
      ['Inanición', 'Aplazamiento indefinido: un proceso listo puede no ejecutarse nunca.'],
      ['Envejecimiento', 'Subir la prioridad de quien lleva tiempo esperando para evitar la inanición.'],
      ['Efecto convoy', 'Varios procesos cortos quedan en fila detrás de uno largo y los dispositivos se quedan parados.'],
      ['Equidad', 'Que ningún proceso quede relegado frente a otros comparables. No significa tratar a todos igual.'],
      ['Media exponencial', 'Estimación de la próxima ráfaga que pesa la última medida y la historia.'],
      ['Retroalimentación', 'Usar el comportamiento pasado del proceso para cambiarlo de cola.'],
      ['Tiempo virtual', 'Tiempo de proceso recibido, ponderado por el peso. Crece más despacio con más peso.'],
      ['Retraso (lag)', 'En EEVDF, lo que se debe a un proceso menos lo que ha recibido. Es elegible si no es negativo.'],
      ['Peso', 'Valor que se obtiene del <code>nice</code> y fija la fracción de la unidad de proceso. Nice 0 equivale a 1024.'],
      ['Afinidad', 'Conjunto de unidades de proceso en las que un proceso puede ejecutarse. Se cambia con <code>taskset</code>.'],
      ['Equilibrado de carga', 'Mover procesos entre las colas de las unidades de proceso para que ninguna quede ociosa.'],
      ['Migración', 'Paso de un proceso a otra unidad de proceso. Cuesta porque la caché está fría.'],
      ['Plazo estricto', 'Plazo que no se puede incumplir. En el flexible, incumplirlo alguna vez solo degrada.'],
      ['Proceso inadaptado', 'El que necesita más capacidad que la que da la unidad de proceso en la que está.']
    ]
  },
  short: [
    {
      id: 'c4-01', l: 'T4-1', o: 'nu',
      q: 'Explica los tres niveles de planificación: qué decide cada uno, con qué frecuencia actúa y qué papel conserva hoy.',
      a: '<p>El planificador a <b>largo plazo</b> decide si un proceso nuevo se admite en el sistema, y con ello controla el grado de multiprogramación. Actúa cada segundos o minutos y es propio de los sistemas por lotes; en tiempo compartido se admite casi todo.</p><p>El de <b>medio plazo</b> suspende procesos y los lleva enteros al disco cuando falta memoria, y los reanuda después. Su frecuencia es intermedia. Hoy ha perdido peso porque la memoria virtual mueve páginas sueltas, no procesos completos.</p><p>El de <b>corto plazo</b> elige qué proceso de la cola de listos ocupa la unidad de proceso. Actúa muchas veces por segundo, así que debe ser rápido, y es imprescindible en todos los sistemas: es el que se llama planificador sin más.</p>',
      pts: ['Largo plazo: admite procesos nuevos y fija el grado de multiprogramación', 'Medio plazo: suspende y reanuda procesos enteros según la memoria', 'Corto plazo: elige qué proceso listo se ejecuta', 'Orden de frecuencia: corto, medio y largo', 'La memoria virtual ha desplazado al medio plazo'],
      err: ['Decir que el corto plazo admite procesos nuevos', 'Confundir suspender un proceso con bloquearlo por E/S', 'Olvidar la frecuencia con la que actúa cada uno']
    },
    {
      id: 'c4-02', l: 'T4-1', o: 'nu',
      q: '¿Qué diferencia a un proceso limitado por la unidad de proceso de uno limitado por la E/S? ¿Por qué conviene atender antes al segundo?',
      a: '<p>La diferencia está en la longitud de sus <b>ráfagas de proceso</b>. El limitado por la unidad de proceso tiene ráfagas largas y escasas, como un compilador. El limitado por la E/S tiene ráfagas cortas y frecuentes, como un editor: calcula poco y vuelve a pedir E/S. No cuenta cuánto dura la operación de E/S.</p><p>Conviene atender antes al segundo porque apenas retrasa a los demás: usa la unidad de proceso un momento y se bloquea. Mientras su dispositivo trabaja, el otro proceso calcula, de modo que <b>unidad de proceso y dispositivo trabajan a la vez</b>. Si se hace al revés, el dispositivo queda parado mientras dura la ráfaga larga. Además mejora la respuesta, porque los procesos interactivos suelen ser de este tipo.</p>',
      pts: ['Los distingue la longitud de las ráfagas de proceso', 'Largas y escasas frente a cortas y frecuentes', 'La duración de la E/S no es el criterio', 'Atender antes al de E/S solapa dispositivo y unidad de proceso', 'Mejora la respuesta de los procesos interactivos'],
      err: ['Clasificarlos por la duración de la E/S', 'Decir solo «usa mucha E/S» sin hablar de ráfagas', 'Justificar la preferencia solo por justicia, sin el solapamiento']
    },
    {
      id: 'c4-03', l: 'T4-2', o: 'nu',
      q: 'Un proceso llega en el instante 3, se ejecuta de 5 a 8, hace E/S de 8 a 12 en un dispositivo libre, espera hasta el 13 y se ejecuta de 13 a 15, cuando termina. Define y calcula t, E, F, P y R.',
      a: '<ul><li><b>t</b>, tiempo de servicio, es la suma de las ráfagas de proceso: 3 + 2 = <b>5</b>.</li><li><b>E</b>, espera, suma todos los tramos en la cola de listos: de 3 a 5 y de 12 a 13, 2 + 1 = <b>3</b>.</li><li><b>F</b>, finalización, va de la llegada al fin: 15 − 3 = <b>12</b>.</li><li><b>P</b>, penalización, es F / t = 12 / 5 = <b>2,4</b>.</li><li><b>R</b>, respuesta, va de la llegada a la primera ejecución: 5 − 3 = <b>2</b>.</li></ul><p>Comprobación: F = E + t + tiempo en E/S = 3 + 5 + 4 = 12. El tiempo en E/S cuenta en F, pero no es espera ni tiempo de servicio. Aquí E y R no coinciden porque el proceso vuelve a la cola después de su E/S.</p>',
      pts: ['t = 5, solo las ráfagas de proceso', 'E = 3, con los dos tramos en la cola de listos', 'F = 12, desde la llegada y no desde 0', 'P = F / t = 2,4', 'R = 2, hasta la primera ejecución', 'Comprobación F = E + t + E/S'],
      err: ['Calcular F desde el instante 0', 'Incluir la E/S en E al restar solo F − t', 'Confundir R con E', 'Sumar la E/S a t']
    },
    {
      id: 'c4-04', l: 'T4-3', o: 'nu',
      q: 'Compara la planificación apropiativa con la no apropiativa: en qué momentos decide cada una, qué ventaja tiene expulsar y qué costes añade.',
      a: '<p>En la <b>no apropiativa</b> el planificador solo decide cuando la unidad de proceso queda libre: el proceso termina o se bloquea. En la <b>apropiativa</b> decide también cuando un proceso pasa a listo, porque llega o se desbloquea, y cuando el reloj marca el fin del quantum; en esos casos puede expulsar al que se ejecuta.</p><p>La ventaja es que un proceso largo no acapara la máquina: los cortos y los interactivos responden antes y la penalización media baja.</p><p>Los costes son dos. Hay <b>más cambios de proceso</b>, que es tiempo sin trabajo útil. Y aparecen <b>condiciones de carrera</b>: el proceso puede ser expulsado a mitad de actualizar datos compartidos, y otro los encuentra incoherentes, así que hace falta sincronización.</p>',
      pts: ['No apropiativa: solo al terminar o bloquearse', 'Apropiativa: además al llegar o desbloquearse otro y por el reloj', 'Mejora la respuesta de cortos e interactivos', 'Coste: más cambios de proceso', 'Coste: condiciones de carrera en datos compartidos'],
      err: ['Decir que la no apropiativa no permite bloquearse', 'Limitar la expulsión al reloj', 'Olvidar el problema de los datos compartidos']
    },
    {
      id: 'c4-05', l: 'T4-3', o: 'nu',
      q: '¿Qué es la inanición? ¿Qué políticas de planificación la pueden provocar y cómo se evita?',
      a: '<p>La inanición, o aplazamiento indefinido, ocurre cuando un proceso listo puede <b>no ejecutarse nunca</b> porque siempre hay otro preferido. No es lo mismo que terminar tarde: lo que falta es la garantía de que le llegue el turno.</p><p>La pueden provocar las políticas que eligen por un criterio en el que los recién llegados ganan siempre: prioridades estáticas, <b>SJF</b> y <b>SRT</b> si no dejan de llegar procesos cortos, y las <b>colas multinivel</b> en sus niveles bajos. FIFO, turno rotatorio y HRN no la provocan.</p><p>Se evita con <b>envejecimiento</b>: la prioridad sube con el tiempo de espera. HRN lo lleva dentro de su fórmula, y en las colas multinivel basta con subir periódicamente a todos al nivel más alto.</p>',
      pts: ['Un proceso listo puede no ejecutarse nunca', 'No equivale a tardar mucho', 'Posible en prioridades estáticas, SJF, SRT y multinivel', 'No ocurre en FIFO, turno rotatorio ni HRN', 'Remedio: envejecimiento o ascenso periódico'],
      err: ['Confundirla con el interbloqueo', 'Atribuirla a HRN o al turno rotatorio', 'Decir que el remedio es bajar la prioridad del que espera']
    },
    {
      id: 'c4-06', l: 'T4-4', o: 'nu',
      q: 'Describe FIFO como política de planificación y explica el efecto convoy. ¿Para qué se sigue usando?',
      a: '<p>FIFO atiende la cola de listos por <b>orden de llegada</b>. No es apropiativo, así que cada proceso se ejecuta hasta terminar o bloquearse, y no provoca inanición. Su sobrecarga es mínima.</p><p>Su problema es que penaliza a los cortos. Si un proceso largo ocupa la unidad de proceso, los demás se acumulan detrás: es el <b>efecto convoy</b>. Con procesos limitados por la E/S es peor: mientras esperan, sus dispositivos están parados; cuando por fin pasan, piden todos E/S casi a la vez y entonces es la unidad de proceso la que se queda ociosa. Baja el aprovechamiento de las dos partes.</p><p>Se sigue usando como criterio secundario: para desempatar, o dentro de cada nivel en otras políticas.</p>',
      pts: ['Orden de llegada, no apropiativo, sin inanición', 'Sobrecarga mínima', 'Convoy: los cortos esperan detrás de uno largo', 'Dispositivos y unidad de proceso se quedan ociosos por turnos', 'Uso actual: criterio de desempate'],
      err: ['Decir que provoca inanición', 'Describir el convoy sin mencionar los dispositivos', 'Afirmar que ya no se usa para nada']
    },
    {
      id: 'c4-07', l: 'T4-4', o: 'nu',
      q: 'En el turno rotatorio, ¿qué ocurre si el quantum es muy pequeño o muy grande? ¿Cómo se elige? Cuantifica la pérdida con un cambio de proceso de 2 ms y quantums de 20 y de 100 ms.',
      a: '<p>Un quantum <b>pequeño</b> mejora la respuesta, porque el turno llega antes, pero multiplica los cambios de proceso. Uno <b>grande</b> reduce la sobrecarga y empeora la respuesta; si supera la ráfaga más larga, nadie lo agota y la política se convierte en FIFO.</p><p>Si todos agotan su quantum, se pierde la fracción c / (q + c):</p><ul><li>q = 20 ms: 2 / 22 = <b>9,1 %</b>.</li><li>q = 100 ms: 2 / 102 = <b>2,0 %</b>.</li></ul><p>A cambio, con n procesos listos el último espera (n − 1)(q + c): con diez procesos, 198 ms frente a 918 ms.</p><p>El criterio es que el quantum sea <b>algo mayor que una interacción típica</b>, para que la mayoría termine en un solo turno; otra forma de decirlo es que el 80 % de las ráfagas sean más cortas que él.</p>',
      pts: ['Pequeño: mejor respuesta y más sobrecarga', 'Grande: menos sobrecarga y peor respuesta', 'Mayor que toda ráfaga: es FIFO', 'Pérdida c / (q + c): 9,1 % y 2,0 %', 'Criterio: algo mayor que la interacción típica'],
      err: ['Dividir c entre q en lugar de entre q + c', 'Decir que un quantum pequeño mejora siempre F', 'Elegirlo sin relacionarlo con las ráfagas']
    },
    {
      id: 'c4-08', l: 'T4-5', o: 'nu',
      q: '¿Por qué se dice que SJF es óptimo y bajo qué condición? ¿Qué impide aplicarlo tal cual en un sistema real y cómo se resuelve?',
      a: '<p>SJF elige el proceso de menor ráfaga. Da el <b>menor tiempo medio de finalización entre las políticas no apropiativas</b> cuando todos los procesos están presentes desde el principio. El motivo es que el primero en ejecutarse retrasa a todos los que siguen, así que conviene que sea el más corto. Con ráfagas de 8, 4 y 2, FIFO termina en 8, 12 y 14, media 11,33; SJF termina en 2, 6 y 14, media 7,33.</p><p>El obstáculo es que <b>la duración de la próxima ráfaga no se conoce</b>. Se estima con una media exponencial de las anteriores: τ<sub>n+1</sub> = α · t<sub>n</sub> + (1 − α) · τ<sub>n</sub>. Con α grande pesa más la última ráfaga. Además puede provocar inanición a los procesos largos.</p>',
      pts: ['Óptimo en F medio entre no apropiativas', 'Condición: todos presentes desde el principio', 'Lo corto primero retrasa menos a los demás', 'No se conoce la ráfaga futura', 'Se estima con la media exponencial', 'Riesgo de inanición de los largos'],
      err: ['Decir que es óptimo siempre', 'Confundirlo con SRT', 'Decir que la ráfaga la declara siempre el usuario']
    },
    {
      id: 'c4-09', l: 'T4-5', o: 'nu',
      q: 'Compara SJF y SRT. Traza con las dos los procesos P1 (llega en 0, 6 unidades), P2 (en 1, 3) y P3 (en 2, 1) y calcula el tiempo medio de finalización.',
      a: '<p>SJF elige el de menor ráfaga y <b>no expulsa</b>. SRT elige el de menor <b>tiempo restante</b> y sí expulsa: si llega un proceso que necesita estrictamente menos que lo que le queda al actual, se lo quita. Las dos favorecen a los cortos, necesitan estimar la ráfaga y pueden provocar inanición.</p><ul><li><b>SJF</b>: P1 de 0 a 6, P3 de 6 a 7 y P2 de 7 a 10. F: 6, 9 y 5; media 20 / 3 = <b>6,67</b>.</li><li><b>SRT</b>: P1 de 0 a 1, P2 de 1 a 2, P3 de 2 a 3, P2 de 3 a 5 y P1 de 5 a 10. F: 10, 4 y 1; media 15 / 3 = <b>5</b>.</li></ul><p>SRT mejora la media a costa de P1, que termina en 10 en vez de en 6.</p>',
      pts: ['SJF: menor ráfaga, sin expulsar', 'SRT: menor tiempo restante, expulsa en cada llegada', 'Expulsa solo si es estrictamente menor', 'Traza SJF y F medio 6,67', 'Traza SRT y F medio 5', 'El largo sale perjudicado'],
      err: ['Comparar en SRT con la ráfaga total y no con la restante', 'Olvidar restar la llegada al calcular F', 'Expulsar con empate']
    },
    {
      id: 'c4-10', l: 'T4-5', o: 'nu',
      q: 'Explica cómo elige HRN y por qué no provoca inanición. La unidad de proceso queda libre en el instante 5 y esperan P2 (llegó en 1, necesita 3), P3 (en 2, necesita 1) y P4 (en 4, necesita 4): ¿a quién elige?',
      a: '<p>HRN calcula para cada proceso listo la tasa <b>(w + s) / s</b>, con w lo que lleva esperando y s su tiempo de servicio, y elige la <b>mayor</b>. No es apropiativo: solo decide cuando la unidad de proceso queda libre.</p><ul><li>P2: (4 + 3) / 3 = 2,33.</li><li>P3: (3 + 1) / 1 = <b>4</b>.</li><li>P4: (1 + 4) / 4 = 1,25.</li></ul><p>Elige a <b>P3</b>.</p><p>Al dividir entre s favorece a los cortos, como SJF. Pero w está en el numerador: mientras un proceso largo espera, su tasa no deja de crecer y acaba superando a la de los recién llegados, que empiezan en 1. Es un envejecimiento incluido en la propia fórmula, y por eso no hay inanición.</p>',
      pts: ['Tasa (w + s) / s y se elige la mayor', 'No apropiativo: decide al quedar libre', 'Tasas 2,33, 4 y 1,25: elige P3', 'Favorece a los cortos por dividir entre s', 'La espera hace crecer la tasa: sin inanición'],
      err: ['Decir que es apropiativo', 'Usar w / s y olvidar el + s', 'Recalcular las tasas mientras alguien se ejecuta']
    },
    {
      id: 'c4-11', l: 'T4-6', o: 'nu',
      q: 'Describe el funcionamiento de las colas multinivel con retroalimentación. ¿Qué ventaja tienen frente a SJF y qué problemas presentan?',
      a: '<p>Hay varias colas de listos con distinta prioridad y un <b>quantum mayor cuanto más bajo es el nivel</b>. Un proceso nuevo entra en la cola más alta. Si agota su quantum, baja un nivel; si se bloquea antes, conserva su nivel o sube, según la variante. Siempre se elige de la cola más alta que no esté vacía.</p><p>La ventaja es que <b>no necesita conocer las ráfagas</b>: aprende del comportamiento pasado. Los cortos y los limitados por la E/S se quedan arriba, y los largos acaban abajo, con turnos más largos y menos cambios.</p><p>Tiene dos problemas. Los procesos de abajo pueden sufrir <b>inanición</b>, que se evita subiendo a todos cada cierto tiempo. Y un programa puede <b>hacer trampa</b> cediendo justo antes de agotar el quantum; se evita contando el tiempo total consumido en cada nivel.</p>',
      pts: ['Varias colas, quantum creciente hacia abajo', 'Entra arriba y baja si agota el quantum', 'Se atiende la cola no vacía más alta', 'No necesita conocer la ráfaga', 'Inanición abajo: ascenso periódico', 'Trampa de ceder antes: contar el total por nivel'],
      err: ['Decir que cada proceso se queda fijo en su cola', 'Poner el quantum mayor arriba', 'Olvidar la inanición']
    },
    {
      id: 'c4-12', l: 'T4-8', o: 'nu',
      q: 'Explica qué es el tiempo virtual y cómo lo usa CFS para elegir. ¿Qué cambia con EEVDF?',
      a: '<p>El <b>tiempo virtual</b> es el tiempo de proceso recibido, ponderado por el peso: en cada intervalo Δ suma Δ · 1024 / peso. El peso depende del valor <code>nice</code>; con más peso avanza más despacio.</p><p><b>CFS</b> elige siempre al listo de <b>menor tiempo virtual</b>, el más atrasado. Así los tiempos virtuales avanzan juntos y cada uno recibe una fracción proporcional a su peso. No hay inanición, porque el que espera no avanza y acaba siendo el menor.</p><p><b>EEVDF</b>, en Linux desde la versión 6.6, mantiene tiempo virtual y pesos, pero elige en dos pasos. Primero, solo son <b>elegibles</b> los que tienen tiempo virtual no mayor que la media ponderada V. Después, entre ellos, gana el de <b>plazo virtual</b> más próximo: tv + quantum · 1024 / peso. Con ello el retraso de cada proceso queda acotado.</p>',
      pts: ['tv += Δ · 1024 / peso', 'CFS elige el menor tiempo virtual', 'Reparto proporcional al peso y sin inanición', 'EEVDF: elegible si tv ≤ V', 'Entre elegibles, el plazo virtual más próximo'],
      err: ['Decir que más peso hace avanzar más deprisa el tiempo virtual', 'Elegir en EEVDF el plazo más próximo sin filtrar los elegibles', 'Confundir el peso con el valor nice']
    },
    {
      id: 'c4-13', l: 'T4-9', o: 'nu',
      q: 'Enumera las clases de planificación de Linux por orden de preferencia y explica en qué se diferencian SCHED_FIFO, SCHED_RR y SCHED_DEADLINE.',
      a: '<p>El núcleo consulta las clases por orden: la de <b>plazos</b>, la de <b>tiempo real</b>, la <b>normal</b> y la <b>ociosa</b>. (Por encima hay una clase de parada, de uso interno.) Solo se llega a una clase si las anteriores no tienen a nadie listo.</p><ul><li><b>SCHED_FIFO</b>: tiempo real con prioridad fija de 1 a 99, donde más es más prioridad. No tiene quantum: se ejecuta hasta bloquearse, terminar o ser expulsado por otro más prioritario.</li><li><b>SCHED_RR</b>: igual, pero con un quantum de 100 ms; al agotarlo pasa detrás de los de su misma prioridad.</li><li><b>SCHED_DEADLINE</b>: se declaran ejecución, plazo y periodo. El núcleo hace una <b>prueba de admisión</b> y rechaza la tarea si no cabe.</li></ul><p>Para que el tiempo real no bloquee la máquina, por omisión solo puede usar 0,95 s de cada segundo.</p>',
      pts: ['Orden: plazos, tiempo real, normal, ociosa', 'FIFO: prioridad fija y sin quantum', 'RR: prioridad fija con quantum de 100 ms', 'DEADLINE: ejecución, plazo y periodo con prueba de admisión', 'Límite de 0,95 s por segundo'],
      err: ['Creer que un nice de −20 gana a un proceso de tiempo real', 'Decir que en chrt un número menor es más prioridad', 'Confundir SCHED_FIFO con el FIFO de la cola de listos general']
    },
    {
      id: 'c4-14', l: 'T4-9', o: 'nu',
      q: 'En un ordenador con varias unidades de proceso, ¿por qué se prefiere una cola de listos por unidad a una cola común? ¿Qué problema crea y cómo se resuelve?',
      a: '<p>Con una <b>cola común</b> todas las unidades de proceso tienen que coordinarse para acceder a ella en cada elección, y un proceso salta de una unidad a otra. Cada salto es caro porque llega a una <b>caché fría</b>. Con una <b>cola por unidad de proceso</b> cada una elige solo entre los suyos y el proceso tiende a quedarse donde tiene sus datos.</p><p>El problema es el <b>desequilibrio</b>: una unidad puede quedar ociosa mientras otra tiene varios esperando. Se resuelve con el <b>equilibrado de carga</b>, que migra procesos entre colas. En Linux actúa de forma periódica, cuando una unidad se queda sin trabajo y al despertar un proceso. Respeta siempre la afinidad fijada con <code>taskset</code> y evita mover a los que se acaban de ejecutar.</p>',
      pts: ['Cola común: coordinación en cada elección y saltos', 'Migrar cuesta por la caché fría', 'Cola propia: conserva la afinidad', 'Problema: desequilibrio entre colas', 'Equilibrado periódico, al quedar ociosa y al despertar', 'Respeta la afinidad'],
      err: ['Decir que la cola común deja unidades ociosas con trabajo pendiente', 'Olvidar la caché al justificar el coste', 'Decir que el equilibrado puede saltarse la afinidad']
    }
  ]
};
