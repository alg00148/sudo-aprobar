/* Generado por tools/genera_banco.js */
window.TEO=window.TEO||{};TEO.idx=[
 {
  "t": 1,
  "title": "Conceptos generales",
  "block": "I",
  "desc": "Qué es un sistema operativo, por qué ejecuta varios procesos a la vez y cómo se le pide algo sin poder saltarse su control.",
  "nq": 179,
  "rel": [
   3,
   37,
   86,
   56
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T1-1",
    "Dónde termina el sistema operativo: núcleo, capas e interfaz",
    6,
    6
   ],
   [
    "T1-2",
    "Las dos caras: máquina extendida y administrador de recursos",
    7,
    8
   ],
   [
    "T1-3",
    "De la monoprogramación a la multiprogramación",
    8,
    31
   ],
   [
    "T1-4",
    "Interrupciones, DMA, reloj y grado de multiprogramación",
    8,
    16
   ],
   [
    "T1-5",
    "Servicios, intérprete de órdenes, interfaces y API",
    7,
    13
   ],
   [
    "T1-6",
    "La llamada al sistema por dentro",
    8,
    21
   ],
   [
    "T1-7",
    "Interrupción hardware y software, modo dual y protección",
    8,
    21
   ],
   [
    "T1-8",
    "La llamada en Linux: coste, strace y errores",
    8,
    18
   ],
   [
    "T1-9",
    "De los lotes a la nube: historia, multiusuario y tiempo real",
    8,
    8
   ]
  ],
  "short": 14,
  "nqs": 21
 },
 {
  "t": 2,
  "title": "Estructuras de los sistemas operativos",
  "block": "I",
  "desc": "Cómo se organiza el núcleo por dentro, cómo conviven varios sistemas en una máquina y qué ocurre desde el botón de encendido hasta la sesión.",
  "nq": 205,
  "rel": [
   5,
   64,
   72,
   69
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T2-1",
    "Qué se ejecuta en modo núcleo: la decisión de fondo",
    6,
    8
   ],
   [
    "T2-2",
    "Monolítica, en niveles e híbrida",
    8,
    11
   ],
   [
    "T2-3",
    "Micronúcleo: lo que cuesta un mismo read()",
    9,
    33
   ],
   [
    "T2-4",
    "Máquinas virtuales e hipervisores",
    8,
    16
   ],
   [
    "T2-5",
    "Contenedores y Docker",
    9,
    18
   ],
   [
    "T2-6",
    "¿Máquina virtual o contenedor?",
    8,
    18
   ],
   [
    "T2-7",
    "Clasificación de los sistemas operativos",
    6,
    4
   ],
   [
    "T2-8",
    "El arranque: del botón de encendido a la sesión",
    8,
    18
   ],
   [
    "T2-9",
    "UEFI por dentro: firmas, averías y medida",
    9,
    15
   ]
  ],
  "short": 14,
  "nqs": 23
 },
 {
  "t": 3,
  "title": "Gestión de procesos",
  "block": "II",
  "desc": "Qué es un proceso, en qué estados puede estar, qué guarda el sistema de él y cómo se crea, termina y conmuta.",
  "nq": 267,
  "rel": [
   3,
   59,
   104,
   104
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T3-1",
    "Programa y proceso: una ejecución, no un fichero",
    6,
    6
   ],
   [
    "T3-2",
    "Tres estados, cuatro transiciones y sus colas",
    8,
    21
   ],
   [
    "T3-3",
    "Suspender un proceso: cinco y siete estados, y las letras de Linux",
    9,
    29
   ],
   [
    "T3-4",
    "La imagen del proceso: qué ocupa en memoria",
    6,
    9
   ],
   [
    "T3-5",
    "El bloque de control (BCP), /proc y task_struct",
    9,
    22
   ],
   [
    "T3-6",
    "Crear procesos: fork, copia en escritura y exec",
    10,
    43
   ],
   [
    "T3-7",
    "Terminar: exit, wait, zombis y huérfanos",
    9,
    22
   ],
   [
    "T3-8",
    "Cambio de modo, de contexto y de proceso",
    9,
    32
   ],
   [
    "T3-9",
    "El planificador: elegir y cambiar de proceso",
    8,
    24
   ]
  ],
  "short": 14,
  "nqs": 20
 },
 {
  "t": 4,
  "title": "Planificación de procesos",
  "block": "II",
  "desc": "Qué proceso listo ocupa la unidad de proceso, con qué criterio se elige y cómo se calcula a mano lo que espera cada uno.",
  "nq": 298,
  "rel": [
   92,
   139,
   108,
   51
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T4-1",
    "Quién decide y a quién conviene atender",
    6,
    8
   ],
   [
    "T4-2",
    "Medir: espera, finalización y respuesta",
    7,
    15
   ],
   [
    "T4-3",
    "Expulsar, esperar para siempre y el reloj",
    6,
    9
   ],
   [
    "T4-4",
    "FIFO, turno rotatorio y el quantum",
    8,
    32
   ],
   [
    "T4-5",
    "SJF, SRT y HRN: elegir por la duración",
    8,
    21
   ],
   [
    "T4-6",
    "Colas multinivel y comparación final",
    7,
    11
   ],
   [
    "T4-7",
    "Resolver un problema de planificación",
    8,
    14
   ],
   [
    "T4-8",
    "De UNIX a EEVDF: planificar con el pasado",
    8,
    34
   ],
   [
    "T4-9",
    "Tiempo real, varias unidades y órdenes",
    8,
    15
   ],
   [
    "T4-10",
    "El problema de planificación del examen",
    10,
    0
   ]
  ],
  "short": 14,
  "nqs": 24
 },
 {
  "t": 5,
  "title": "Hilos",
  "block": "II",
  "desc": "Qué comparte y qué no comparte un hilo, quién lo planifica, cuánto acelera un programa repartido y por qué dos hilos que escriben lo mismo se pisan.",
  "nq": 205,
  "rel": [
   8,
   50,
   82,
   73
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T5-1",
    "Qué es un hilo: lo propio y lo compartido",
    7,
    8
   ],
   [
    "T5-2",
    "Proceso frente a hilo: crear, cambiar, comunicar y fallar",
    8,
    20
   ],
   [
    "T5-3",
    "Por qué varios hilos: concurrencia y paralelismo",
    6,
    5
   ],
   [
    "T5-4",
    "La ley de Amdahl: aceleración, tope y eficiencia",
    9,
    27
   ],
   [
    "T5-5",
    "Hilos de usuario, hilos de núcleo y los modelos M:1, 1:1 y M:N",
    9,
    25
   ],
   [
    "T5-6",
    "El 1:1 en Linux y cómo se llegó a él",
    8,
    15
   ],
   [
    "T5-7",
    "Programar con hilos: Pthreads, Java y conjuntos de hilos",
    9,
    15
   ],
   [
    "T5-8",
    "El retorno del M:N: hilos virtuales, gorrutinas y corrutinas",
    8,
    10
   ],
   [
    "T5-9",
    "Condición de carrera y sección crítica",
    8,
    30
   ]
  ],
  "short": 14,
  "nqs": 20
 },
 {
  "t": 6,
  "title": "Gestión de memoria",
  "block": "III",
  "desc": "Cómo se reparte la memoria principal entre los procesos, cómo se traduce cada dirección y qué memoria se desperdicia con cada técnica.",
  "nq": 264,
  "rel": [
   36,
   56,
   119,
   89
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T6-1",
    "Dónde cabe cada proceso",
    6,
    10
   ],
   [
    "T6-2",
    "Particiones fijas, reubicación y protección",
    7,
    17
   ],
   [
    "T6-3",
    "Particiones dinámicas: huecos, fusión y compactación",
    8,
    29
   ],
   [
    "T6-4",
    "Dónde colocar lo que llega, y el intercambio",
    7,
    17
   ],
   [
    "T6-5",
    "Paginación: páginas, marcos y traducción",
    8,
    26
   ],
   [
    "T6-6",
    "La tabla en memoria, la TLB y el tamaño de página",
    8,
    31
   ],
   [
    "T6-7",
    "Proteger y compartir página a página",
    8,
    47
   ],
   [
    "T6-8",
    "Segmentación y segmentación paginada",
    7,
    7
   ],
   [
    "T6-9",
    "Linux por dentro: asignadores del núcleo y memoria comprimida",
    6,
    24
   ]
  ],
  "short": 13,
  "nqs": 22
 },
 {
  "t": 7,
  "title": "Memoria virtual",
  "block": "III",
  "desc": "Ejecutar procesos que no están enteros en memoria: fallos de página, reemplazo, reparto de marcos, hiperpaginación y tablas de páginas reales.",
  "nq": 318,
  "rel": [
   12,
   88,
   137,
   93
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T7-1",
    "Ejecutar sin estar entero en memoria",
    6,
    8
   ],
   [
    "T7-2",
    "El fallo de página, paso a paso",
    6,
    24
   ],
   [
    "T7-3",
    "Cuánto cuesta un fallo",
    8,
    22
   ],
   [
    "T7-4",
    "Sin marco libre: víctima, FIFO y Belady",
    7,
    24
   ],
   [
    "T7-5",
    "El óptimo y LRU",
    8,
    27
   ],
   [
    "T7-6",
    "El bit de referencia: envejecimiento y reloj",
    7,
    39
   ],
   [
    "T7-7",
    "Reloj mejorado, NRU y el reemplazo en Linux",
    7,
    20
   ],
   [
    "T7-8",
    "Marcos por proceso, hiperpaginación y conjunto de trabajo",
    8,
    45
   ],
   [
    "T7-9",
    "Tablas de páginas reales y TLB",
    7,
    21
   ]
  ],
  "short": 14,
  "nqs": 20
 },
 {
  "t": 8,
  "title": "Gestión de entrada/salida",
  "block": "IV",
  "desc": "Cómo habla el sistema operativo con los dispositivos, cómo se entera de que han terminado y qué le pasa al proceso mientras tanto.",
  "nq": 140,
  "rel": [
   10,
   36,
   71,
   33
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T8-1",
    "El mundo exterior: dispositivos muy distintos",
    6,
    3
   ],
   [
    "T8-2",
    "Controlador, gestor y las capas de la E/S",
    7,
    5
   ],
   [
    "T8-3",
    "Espera activa frente a interrupciones",
    8,
    25
   ],
   [
    "T8-4",
    "El DMA: una interrupción por bloque",
    7,
    9
   ],
   [
    "T8-5",
    "Búferes, caché, spooling y protección",
    8,
    6
   ],
   [
    "T8-6",
    "El ciclo de una read(), de principio a fin",
    8,
    26
   ],
   [
    "T8-7",
    "E/S que no bloquea: select, epoll e io_uring",
    8,
    22
   ],
   [
    "T8-8",
    "La pila de E/S de Linux",
    7,
    8
   ]
  ],
  "short": 14,
  "nqs": 19
 },
 {
  "t": 9,
  "title": "Almacenamiento y planificación de disco",
  "block": "IV",
  "desc": "Cuánto cuesta un acceso a disco, en qué orden mover el brazo, qué cambia con un SSD y cómo se juntan varios discos en un RAID.",
  "nq": 198,
  "rel": [
   12,
   37,
   85,
   76
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T9-1",
    "El disco por dentro y lo que cuesta un acceso",
    7,
    12
   ],
   [
    "T9-2",
    "Planificar el brazo: FCFS y SSTF",
    7,
    12
   ],
   [
    "T9-3",
    "Los barridos: SCAN, C-SCAN, LOOK y C-LOOK",
    8,
    19
   ],
   [
    "T9-4",
    "Elegir algoritmo y el disco de hoy",
    6,
    2
   ],
   [
    "T9-5",
    "El SSD por dentro: páginas, bloques y FTL",
    8,
    19
   ],
   [
    "T9-6",
    "Recolección, amplificación, desgaste y TRIM",
    8,
    34
   ],
   [
    "T9-7",
    "NVMe y los planificadores de E/S de Linux",
    7,
    12
   ],
   [
    "T9-8",
    "RAID: tiras, espejos y comparación de niveles",
    7,
    12
   ],
   [
    "T9-9",
    "La paridad: RAID 5, RAID 6 y reconstrucción",
    8,
    39
   ]
  ],
  "short": 14,
  "nqs": 21
 },
 {
  "t": 10,
  "title": "Sistema de ficheros",
  "block": "IV",
  "desc": "Cómo se llega del nombre de un fichero a sus bloques y cómo sobrevive la información a un corte de luz, a un disco roto o a un borrado.",
  "nq": 340,
  "rel": [
   14,
   78,
   152,
   110
  ],
  "tags": true,
  "rep": true,
  "lec": [
   [
    "T10-1",
    "Ficheros, directorios y enlaces",
    7,
    14
   ],
   [
    "T10-2",
    "El bloque, la asignación contigua y enlazada, y la FAT",
    8,
    27
   ],
   [
    "T10-3",
    "El nodo i y su escalera de direcciones",
    9,
    35
   ],
   [
    "T10-4",
    "Extensiones y sistemas reales: ext4, exFAT, NTFS y APFS",
    8,
    23
   ],
   [
    "T10-5",
    "De la ruta al bloque",
    8,
    23
   ],
   [
    "T10-6",
    "Espacio libre, coherencia y fsck",
    8,
    45
   ],
   [
    "T10-7",
    "El diario",
    8,
    47
   ],
   [
    "T10-8",
    "Copia en escritura, instantáneas, VFS y caché",
    8,
    30
   ],
   [
    "T10-9",
    "RAID, copias de seguridad y cifrado",
    8,
    18
   ]
  ],
  "short": 14,
  "nqs": 21
 }
];
TEO.fej=["ej.js","ej-datos.js"];
TEO.fvf=["vf.js"];
TEO.ejt=[1,3,4,5,6,7,8,9,10];
