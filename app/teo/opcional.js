/* opcional.js — Contenido opcional de Teoría: lo que amplía el temario de cada tema.
   Nada se quita: la app lo señala con la etiqueta «Opcional» y lo deja fuera de los test y de los simulacros
   salvo que se pida (Test › «Lo opcional»). Las colecciones de problemas de los temas 4 y 7 no son opcionales.
   La comprobación de que todo lo que se nombra aquí existe está en tools/test_teo.js. */
window.TEO = window.TEO || {};
TEO.opc = {
  /* preguntas oficiales de las piezas complementarias (prefijo del id) */
  bloques: [
    't1-an', 't1-hi',                                   // anatomía de una llamada, historia de los sistemas operativos
    't2-cont', 't2-uefi',                               // contenedores, arranque con UEFI paso a paso
    't3-pl', 't3-px', 't3-zh',                          // el planificador, /proc y task_struct, zombis y huérfanos
    't4-ux', 't4-ev', 't4-gpur', 't4-gpui', 't4-a2p', 't4-aol', // UNIX tradicional, CFS a EEVDF y las cuatro piezas de la GPU
    't5-hv', 't5-am',                                   // hilos virtuales, Amdahl
    't6-c1', 't6-c2', 't6-c3',                          // espacio de direcciones en Linux, asignadores del núcleo, memoria comprimida
    't7-c1', 't7-c2',                                   // Meltdown y KPTI, MGLRU
    't8-c1', 't8-c2',                                   // E/S asíncrona, la pila de E/S de Linux
    't9-c1', 't9-c2',                                   // el SSD por dentro, RAID
    't10-c1', 't10-c2', 't10-c3'                        // diario y copia en escritura, fsck, cifrado
  ],
  /* lecciones enteras */
  lecciones: ['T8-8'],
  /* pasos de una lección: el principio de su título o de su enunciado, sin etiquetas */
  pasos: {
    'T1-8': ['Del modelo a x86-64', 'Relaciona cada pieza de Linux en x86-64', 'Siete etapas', '¿En qué etapa interviene el disco', 'Errores: −1 y errno', 'La traza muestra openat', 'Leer una traza', '¿Qué no aparece en la traza de strace', 'Lo que dice y lo que no dice una traza'],
    'T1-9': ['En los años cincuenta', 'Cada época, un problema', 'Lotes y multiprogramación', 'Ordena estas etapas en el tiempo', 'Tiempo compartido y UNIX', '¿Qué hizo que UNIX pudiera llevarse', 'PC, ventanas y el regreso de la protección', 'Con multitarea cooperativa', 'Del bolsillo a la nube'],
    'T2-5': ['Un proceso, dos números', 'Ejecutas sudo unshare', 'Une cada límite con lo que ocurre', 'Un grupo tiene cpu.max'],
    'T2-9': ['Ubuntu arranca con el arranque seguro activo', 'La partición EFI por dentro', 'Las entradas del firmware', 'Instalas un segundo sistema', 'La ruta por defecto y la recuperación', 'El bloqueo y la clave del propietario', 'Ser administrador no basta', 'Si omites «Enroll MOK»', 'Del gestor al núcleo, y la medida', 'Une cada orden con lo que responde'],
    'T3-7': ['El código de terminación', 'Completa con el valor que se obtiene', 'SIGCHLD: recoger sin bloquearse'],
    'T3-9': ['Elegir sin cambiar'],
    'T4-9': ['La GPU no se planifica igual'],
    'T5-4': ['Un límite optimista', 'Un programa tiene f = 0,9 y cada hilo cuesta', 'La ley de Gustafson demuestra'],
    'T6-7': ['El mapa real en Linux'],
    'T6-9': ['El núcleo necesita a menudo trozos de memoria', 'Asignación por mitades', 'Hay un bloque libre de 1 MiB', 'Losas', 'No es el mejor ajuste del tema', 'Une cada mecanismo con lo que hace', 'zswap funciona aunque no haya'],
    'T7-9': ['KPTI'],
    'T8-7': ['Un hilo por conexión, o select', 'Cuándo compensa cada uno', 'Elige el mecanismo indicado', '¿Qué afirmaciones sobre select', 'Ni select ni epoll leen'],
    'T9-5': ['Por qué no se traduce directamente', 'El tamaño de la tabla', 'Un SSD de 512 GB', 'Si el SSD pierde la alimentación'],
    'T10-9': ['Cifrado del almacenamiento', 'Con el portátil encendido y el disco cifrado']
  },
  /* preguntas nuevas de las lecciones, cortas, ejercicios y generadores */
  nuevas: ['n1-19', 'n2-15', 'n2-22', 'n2-23', 'n3-17', 'n6-21', 'n6-22', 'n8-18', 'n9-10'],
  cortas: ['c1-14'],
  ejercicios: ['e5-03'],
  generadores: ['escalada'],
  /* repaso rápido: términos (dt) y fórmulas (nombre) */
  repaso: {
    1: ['Monitor residente'],
    3: ['Código de terminación', 'Padre adoptivo (child subreaper)'],
    5: ['Activaciones del planificador', 'Con sobrecarga por hilo', 'Ley de Gustafson', 'Ley de Little'],
    7: ['KPTI'],
    9: ['Tamaño de la tabla de la FTL'],
    10: ['lost+found', 'Datos en reposo']
  },
  /* preguntas propias de los vídeos: parte → índices de sus cortas */
  videos: { 't5-4': { cortas: [1] }, 't8-5': { cortas: [1] } }
};
