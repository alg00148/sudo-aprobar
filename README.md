# sudo aprobar

Web para estudiar **Sistemas Operativos**: prácticas de Linux y Bash, y teoría del sistema operativo. Está en español y funciona en el navegador, sin instalar nada y sin cuentas. El progreso se queda en tu navegador.

Es para quien prepara la asignatura y quiere practicar con preguntas corregidas al momento, una terminal simulada, problemas que se generan solos y simulacros con el formato del examen.

> [!WARNING]
> **Aviso.** La ha hecho un estudiante. El profesorado no la ha revisado ni la respalda, y puede tener errores. Las preguntas y los problemas llevan un sello: **Oficial** si los ha hecho el profesorado de la asignatura y **Nuevo** si se han escrito para la app.

---

## Qué tiene

La app tiene dos partes, **Prácticas** y **Teoría**, y se pasa de una a otra con el selector de arriba.

### Prácticas (P01–P11)

| Práctica | Tema | Lecciones |
|---|---|---|
| P01 | Virtualización e instalación de Ubuntu | 11 |
| P02 | Introducción a Linux | 8 |
| P03 | El sistema de ficheros | 9 |
| P04 | Gestión de ficheros | 6 |
| P05 | Gestionando el software | 8 |
| P06 | Gestionando usuarios | 11 |
| P07 | Shell scripts: primeros pasos | 10 |
| P08 | Shell scripts: ejecución condicional | 10 |
| P09 | Shell scripts: listas, vectores y bucles | 11 |
| P10 | Shell scripts: aritmética y bucles | 11 |
| P11 | Shell scripts: cadenas y printf | 11 |

En total son **106 lecciones** y **1476 preguntas**. Incluye:

- **Ruta**: las lecciones en orden. Cada lección mezcla explicaciones, demostraciones (95), preguntas de varios tipos (test, varias respuestas, completar, ordenar, emparejar, escribir la orden…) y **128 ejercicios de terminal**. Se puede saltar una lección si superas su prueba.
- **Terminal simulada**: un Bash con su sistema de ficheros, usuarios, permisos, paquetes y procesos que corre en el navegador. Los ejercicios de terminal se corrigen solos (lo que escribes, lo que sale y cómo queda el sistema), y también hay una terminal libre.
- **Practicar**: repaso espaciado de las preguntas falladas, bancos por práctica, retos infinitos generados al azar (12 tipos: permisos, umask, comodines, fork, dpkg, cuentas, VirtualBox, condiciones, variables, aritmética, bucles y cadenas) y exámenes con −⅓ por fallo.
- **Tarjetas**: 242 tarjetas de memoria con tres cajas.
- **Repaso**: un repaso rápido por práctica.
- **Simulacros y parciales**:
  - Simulacro oficial (65 preguntas) y simulacro definitivo (110 preguntas).
  - 2.º parcial: 73 preguntas resueltas y explicadas, y un simulacro de 30 (10 de P01, 10 de P05 y 10 de P06).
  - 3.er parcial (P07–P09): ruta del tipo test en 10 bloques, 65 cuestiones (25 oficiales), 76 scripts resueltos en 4 niveles y 8 simulacros.
  - 4.º parcial (P10–P11): 10 bloques, 111 cuestiones (42 oficiales), 61 scripts resueltos (55 oficiales), 13 simulacros fijos, otro aleatorio y un resumen rápido de 9 temas (83 filas y 7 recetas, con las salidas comprobadas en bash).
  - Packs de los cuatro parciales.
- **Chuleta**: 120 órdenes con sus opciones, filtrables por práctica y lección, y con buscador.
- **Paleta de órdenes** (Ctrl + K): busca y abre cualquier lección, script, simulacro o ajuste.
- **Motivación**: puntos (XP), meta diaria, racha con días protegidos, 6 niveles (de `nobody` a `root`) y 30 logros.
- **Ajustes**: aspecto, tema claro u oscuro, sonidos, copia de seguridad del progreso (exportar e importar un `.json`) y borrar el progreso.

### Teoría (10 temas)

| Bloque | Tema | Lecciones |
|---|---|---|
| I | 1. Conceptos generales | 9 |
| I | 2. Estructuras de los sistemas operativos | 9 |
| II | 3. Gestión de procesos | 9 |
| II | 4. Planificación de procesos | 10 |
| II | 5. Hilos | 9 |
| III | 6. Gestión de memoria | 9 |
| III | 7. Memoria virtual | 9 |
| IV | 8. Gestión de entrada/salida | 8 |
| IV | 9. Almacenamiento y planificación de disco | 9 |
| IV | 10. Sistema de ficheros | 9 |

Incluye:

- **90 lecciones** (1106 pasos) con esquemas animados, ejemplos paso a paso y preguntas. Cada tema se estudia en modo **Lecciones** o en modo **Vídeo**: vídeos por partes, cada uno con su test y sus preguntas cortas.
- **Test**: 2414 preguntas oficiales y 211 nuevas, por temas, de 5, 10, 20 o 40 preguntas. Cada respuesta explica por qué la buena es la buena y por qué fallan las demás.
- **Simulacros** con el formato del examen: 2 h 30 min, test de 25 preguntas (5 puntos), dos preguntas cortas de verdadero o falso justificado (0,5 cada una) y cuatro problemas de 1 punto (planificación, dos de memoria y nodo i). Hay también un simulacro solo de test. El test resta ⅓ por fallo. Se puede elegir otro formato en el mismo panel.
- **Preguntas cortas**: 139, con respuesta modelo y puntos clave para corregirte.
- **Ejercicios**: 103 problemas resueltos y **51 generadores** que crean problemas nuevos en tres niveles (fácil, media y difícil), con la solución paso a paso, el método y los errores típicos. Se corrigen solos.
- **Repaso rápido** de cada tema.
- **Contenido opcional**: lo que amplía el temario lleva la etiqueta **Opcional** (una lección entera, 60 pasos de otras 14 lecciones, 708 preguntas oficiales y unas pocas nuevas, cortas, ejercicios y términos del repaso). No se quita nada: se puede estudiar, pero los simulacros no lo incluyen y los test solo lo incluyen si se elige «Incluirlo». En las lecciones, un enlace salta los pasos opcionales. La lista está en `app/teo/opcional.js`.
- **Plan de estudio** día a día, que se rehace con lo que ya dominas, con la fecha del examen (21 de enero de 2027 por defecto, se puede cambiar) y una **cuenta atrás** en el inicio.

### Aspecto

En Ajustes se cambia:

- **Letra**: cinco combinaciones (Unbounded + DM Sans, Bricolage Grotesque + DM Sans, Unbounded + Manrope, Syne + Plus Jakarta Sans y Lexend, pensada para leer con menos esfuerzo) o la del sistema.
- **Relieve**: suave, equilibrado o intenso.
- **Esquinas**: medias, rectas o muy redondas.
- **Tamaño del texto**: normal o grande.
- **Movimiento**: como el sistema o reducido.
- **Tema**: claro u oscuro, o el del sistema.

### Accesibilidad

- Se puede usar entera con el teclado: enlace para saltar al contenido, foco visible y Ctrl + K.
- Los textos cumplen el contraste WCAG AA en claro y en oscuro, en escritorio y en móvil, medido con `tools/contraste.mjs`.
- Los botones tienen un tamaño cómodo para pulsar.
- Respeta «reducir movimiento» del sistema, y además se puede reducir desde Ajustes.
- Los avisos y resultados se anuncian a los lectores de pantalla (`aria-live`).
- La letra Lexend y el tamaño grande facilitan la lectura.

### Progreso

Todo se guarda en el `localStorage` del navegador. No hay cuentas, no hay servidor y no se envía nada a ningún sitio. Si cambias de navegador o borras sus datos, pierdes el progreso. Por eso conviene exportar una copia de seguridad desde Ajustes.

---

## Cómo abrirla

No hay que instalar ni compilar nada: es HTML, CSS y JavaScript sin dependencias.

1. Descarga el repositorio (botón **Code › Download ZIP** en GitHub) y descomprímelo, o clónalo con git.
2. Abre la carpeta `app/` y haz doble clic en **`index.html`**. Se abre en tu navegador (Edge, Chrome, Firefox o Safari) y funciona sin internet, con los vídeos incluidos.

Las letras van dentro de la app (`app/nx/fuentes/`). Lo único que se carga de internet, si hay conexión, es la animación de confeti al completar algo.

El progreso de cada persona se guarda en su navegador. Si un día prefieres servirla como web (por ejemplo, para abrirla desde el móvil en tu red), vale cualquier servidor estático:

```sh
python -m http.server 8000 --directory app
```

### Versión para publicar

`node tools/prepara_beta.js <carpeta>` copia `app/` en otra carpeta, pone el título de la versión publicada y prepara los vídeos para servirlos como adjuntos.

### Vídeos

Los 50 vídeos de teoría están en el repositorio, en `app/videos/`: una carpeta por tema (`t01/` … `t10/`) con sus `.mp4` (`t01-1.mp4`, `t01-2.mp4`…) y un `partes.json` que dice qué lecciones sustituye cada parte y qué preguntas lleva. Cada vídeo ocupa menos de 32 MB, por debajo del límite de 100 MB por archivo de GitHub.

Para añadir o cambiar un vídeo:

1. Copia el `.mp4` en la carpeta de su tema, por ejemplo `app/videos/t03/t03-2.mp4`, y añade o corrige su parte en `app/videos/t03/partes.json`:

   ```json
   {
    "tema": 3,
    "partes": [
     {
      "n": 2,
      "titulo": "Suspender un proceso",
      "archivo": "t03-2.mp4",
      "duracion_min": 9.4,
      "lecciones": ["T3-3", "T3-4"],
      "test": [{ "id_banco": "t3-3b-24" }, { "nueva": { "enunciado": "…", "opciones": ["…", "…"], "correcta": 0, "explicacion": "…" } }],
      "cortas": [{ "id_vf": "v3-08" }, { "nueva": { "afirmacion": "…", "verdadera": true, "respuesta_modelo": "…", "puntos_clave": ["…"] } }]
     }
    ]
   }
   ```

   `id_banco` e `id_vf` apuntan a preguntas que ya están en la app; `nueva` es una pregunta propia del vídeo.

2. Actualiza el índice con una sola orden, desde la raíz del repositorio:

   ```sh
   node tools/videos_indice.js
   ```

   Rehace `app/videos/videos.js` (lo que lee la app, también al abrirla con doble clic) e `indice.json`, y avisa si falta un vídeo o si una pregunta citada no existe.

---

## Cómo se usa

1. Elige **Prácticas** o **Teoría** arriba.
2. En **Prácticas**, sigue la **Ruta**: lección a lección, con la terminal cuando toca. Cuando termines una práctica, ve a **Practicar** para repasar lo que fallas, usa las **Tarjetas** y haz los simulacros de cada parcial.
3. En **Teoría**, abre un tema y estudia sus lecciones o sus vídeos. Después haz tests del tema, practica los ejercicios generados y, cuando lleves varios temas, haz un simulacro completo.
4. Mira el **Plan** de Teoría: reparte lo que te queda hasta la fecha del examen, día a día, y se rehace con lo que ya dominas.
5. Ctrl + K abre la paleta para ir a cualquier sitio.

---

## Estructura

```
app/                 la web: doble clic en app/index.html
  index.html         cabecera y estructura de la app
  app.js             Prácticas: navegación, lecciones, preguntas, exámenes, ajustes
  shell.js, bash.js  la terminal simulada
  u1.js … u11.js     lecciones y preguntas de P01–P11
  bank.js, sim.js, sim2.js   bancos y simulacros de prácticas
  p3.js, p3data.js   3.er parcial: ruta, cuestiones y scripts resueltos
  p4.js, p4data.js   4.º parcial
  cmds.js            la chuleta
  teo/               Teoría: teo.js (vistas), indice.js, b01–b10.js (bancos),
                     t01–t10-lec.js (lecciones), t01–t10-rep.js (repasos),
                     vf.js (cortas), ej.js (generadores), ej-datos.js (ejercicios), w.js (esquemas),
                     opcional.js (lo que se marca como opcional)
  nx/                capa de diseño, componentes y letras (nx/fuentes)
  dz/                capa de diseño: fondo, barra y botones
  videos/            los 50 vídeos por tema, sus partes.json y el índice (videos.js)
tools/               generadores y pruebas
diseno/              informes de auditoría y contraste
```

`tools/genera_banco.js` regenera `app/teo/b01–b10.js` e `indice.js` a partir de datos de trabajo que no se incluyen en el repositorio. Los bancos ya generados sí van en `app/teo/`.

---

## Pruebas

Todas se lanzan desde la raíz del repositorio.

| Prueba | Qué comprueba | Cómo |
|---|---|---|
| `tools/test_v2.js` | Prácticas: lecciones, preguntas, ejercicios de terminal, parciales y chuleta | `node tools/test_v2.js app` |
| `tools/test_teo.js` | Teoría: bancos, lecciones, cortas, ejercicios, generadores y que todo lo que nombra `opcional.js` existe | `node tools/test_teo.js app` |
| `tools/test_ej.js` | Los 51 generadores, 500 casos de cada uno y cada nivel | `node tools/test_ej.js` |
| `tools/e2e_p3.js`, `e2e_p4.js`, `e2e_ex.js`, `e2e3.js` | Recorridos de Prácticas en un DOM simulado | `node tools/e2e3.js app` (necesita jsdom: `cd tools/jsd && npm install`) |
| `tools/e2e_teo.mjs` | Recorrido de Teoría en un navegador real | `node tools/e2e_teo.mjs http://localhost:8000 capturas <carpeta con playwright-core>` |
| `tools/e2e_vid.mjs` | El modo Vídeo | ver la cabecera del script |
| `tools/auditoria.mjs` | Botones, solapes, desbordes, centrado y tamaños de pulsación en varias pantallas, en Edge | `node tools/auditoria.mjs URL <carpeta con playwright-core> informe.txt` |
| `tools/contraste.mjs` | Contraste WCAG AA de todos los textos visibles | `node tools/contraste.mjs URL <carpeta con playwright-core>` |
| `tools/sin_fuentes.mjs` | Que la web no cite procedencias. Sale con 1 si encuentra algo | `node tools/sin_fuentes.mjs app` |

Las pruebas de navegador usan `playwright-core` (`npm install playwright-core` en una carpeta aparte) con Microsoft Edge o con el Chromium de Playwright.

---

## Licencias

- **Letras**: Bricolage Grotesque, DM Sans, Geist, Geist Mono, JetBrains Mono, Lexend, Manrope, Plus Jakarta Sans, Source Sans 3, Syne y Unbounded tienen la licencia SIL Open Font License 1.1. El texto de cada licencia está en `app/nx/fuentes/`.
- **Código**: licencia MIT. El texto está en [`LICENSE`](LICENSE).
