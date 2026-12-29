/* u10.js — Práctica 10: Programación en shell. Aritmética y bucles */
(window.UNITS = window.UNITS || []).push({
id: 'u10', order: 10, n: 'P10', title: 'Shell scripts: aritmética y bucles',
desc: 'La sustitución aritmética $(( )), todos los operadores enteros (división entera, resto, potencia, bits y complemento a dos) y sus errores (decimales, división por cero, octal y 10#), la evaluación aritmética (( )) con ++, += y su código de salida, los scripts de segundos y de borrados, los bucles while y until, la indirección ${!var}, ${!i} y ${!#} con el script de copiar, la lectura de archivos con while read, IFS= read -r, < <( ) y la tubería, y el filtro cut con /etc/passwd (existe.sh).',
practiceDesc: 'Todos los formatos sobre $(( )), operadores aritméticos y de bits, (( )), while, until, indirección, while read y cut.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l10-1', title: 'Todo es texto: la sustitución aritmética $(( ))', min: 6, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>resultado=1+2; echo ${resultado}</code>?', o: ['1+2', '3', '12', 'Un error de sintaxis'], a: 0 },
 { k: 'learn', h: 'Para bash, todo es una cadena', b: `
<p>En un shell script <b>todos los valores son cadenas de caracteres</b>. Por eso la orden</p>
<pre class="code">resultado=1+2</pre>
<p>no guarda el número 3, sino el <b>texto</b> «1+2»: bash no sabe que eso es una suma.</p>
<p>Para hacer una operación hay que pedirlo expresamente con la <b>sustitución aritmética</b> (en <code>man bash</code>, <i>Arithmetic Expansion</i>):</p>
<pre class="code">$(( expresión ))</pre>
<pre class="code">resultado=$(( 1+2 ))     # ahora sí: resultado vale 3</pre>
<div class="key"><b>$(( )) se sustituye por el resultado</b>Igual que <code>$( orden )</code> se sustituye por la salida de una orden, <code>$(( expresión ))</code> se sustituye por el <b>resultado de la cuenta</b>. Se puede usar en cualquier sitio: en una asignación, en un <code>echo</code>, en una condición…</div>` },
 { k: 'learn', h: 'Variables dentro de $(( )): sin $', b: `
<p>Dentro de una expresión aritmética se pueden usar variables, y <b>no hace falta el signo $</b>:</p>
<pre class="code">var1=2
resultado=$(( var1 * 3 ))      # 6
resultado=$(( \${var1} * 3 ))   # también 6: el $ está permitido</pre>
<p>La práctica usa las dos formas: <code>borrados=$(( borrados+1 ))</code> y <code>i=$(( \${i}+1 ))</code>. Los espacios dentro de los paréntesis son <b>opcionales</b>: <code>$((1+2))</code> y <code>$(( 1 + 2 ))</code> dan lo mismo.</p>
<div class="tbl"><table><tr><th>Orden</th><th>Qué guarda</th></tr>
<tr><td><code>r=1+2</code></td><td>el texto «1+2»</td></tr>
<tr><td><code>r=$(( 1+2 ))</code></td><td>3</td></tr>
<tr><td><code>r=$(( var1 * 3 ))</code></td><td>6 (con var1=2)</td></tr>
<tr><td><code>r=$(( nada + 1 ))</code></td><td>1: una variable sin definir vale 0 dentro de <code>$(( ))</code></td></tr></table></div>` },
 { k: 'demo', h: 'Texto frente a cuenta', setup: {}, cmds: ['resultado=1+2', 'echo ${resultado}', 'resultado=$(( 1+2 ))', 'echo ${resultado}', 'var1=2', 'echo $(( var1 * 3 ))', 'echo $(( ${var1} * 3 ))', 'echo $(( nada + 1 ))', 'resultado = $(( 1+2 ))'], fail: [8], notes: ['Sin $(( )): se guarda el texto.', 'Escribe 1+2.', 'Con sustitución aritmética.', 'Ahora 3.', '', 'Sin $ dentro: 6.', 'Con $ también vale.', 'Una variable sin definir cuenta como 0.', 'Con espacios alrededor del =, bash busca una orden llamada resultado.'] },
 { k: 'trap', b: 'La asignación sigue siendo una asignación: <b>sin espacios alrededor del =</b>. <code>resultado = $(( 1+2 ))</code> no asigna nada: bash intenta ejecutar una orden llamada <code>resultado</code> con los argumentos <code>=</code> y <code>3</code>. Los espacios sólo se permiten <b>dentro</b> de los dobles paréntesis.' },
 { k: 'q', type: 'mc', q: '<code>var1=2</code>. ¿Qué escribe <code>echo $(( var1 * 3 ))</code>?', o: ['6', 'var1 * 3', '2 * 3', '23'], a: 0 },
 { k: 'q', type: 'tf', q: 'Dentro de <code>$(( ))</code> es obligatorio poner <code>$</code> delante de cada variable.', a: false, e: '<p>La práctica lo dice expresamente: dentro de una expresión aritmética se puede usar sustitución de parámetros, «pero no es necesario el signo $». <code>$(( var1 * 3 ))</code> y <code>$(( ${var1} * 3 ))</code> dan lo mismo.</p>' },
 { k: 'q', type: 'cmd', q: 'Guarda en la variable <code>total</code> la suma de las variables <code>a</code> y <code>b</code>.', a: ['total=\\$\\(\\( ?\\$?\\{?a\\}? ?\\+ ?\\$?\\{?b\\}? ?\\)\\)'], s: 'total=$(( a + b ))' },
 { k: 'term', task: 'Crea la variable <code>n</code> con el valor <code>21</code>, guarda en <code>doble</code> el doble de n con una sustitución aritmética y escribe <code>doble</code>.', setup: {}, checks: [{ t: 'cmd', re: 'doble=\\$\\(\\(', l: 'Has usado doble=$(( … ))' }, { t: 'out', re: '^42$', l: 'Ha escrito 42' }], hint: 'doble=$(( n * 2 ))', sol: ['n=21', 'doble=$(( n * 2 ))', 'echo ${doble}'] },
 { k: 'recap', points: ['Para bash todo es texto: r=1+2 guarda «1+2».', 'Las cuentas se piden con la sustitución aritmética $(( expresión )).', 'Dentro de $(( )) las variables no necesitan $ (aunque se permite).', 'Los espacios son libres dentro de los paréntesis, pero no alrededor del =.', 'Una variable sin definir vale 0 dentro de $(( )).'], feyn: 'Explica por qué resultado=1+2 no guarda un 3.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-2', title: 'Operadores aritméticos: división entera, resto, potencia (y errores)', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>echo $(( 7 / 2 ))</code>?', o: ['3', '3.5', '4', '3,5'], a: 0 },
 { k: 'learn', h: 'Sólo enteros', b: `
<p>Todos los operadores de bash hacen <b>operaciones enteras</b>:</p>
<div class="tbl"><table><tr><th>Operador</th><th>Operación</th><th>Ejemplo</th><th>Resultado</th></tr>
<tr><td><code>-x</code></td><td>Cambio de signo (unario)</td><td><code>$(( -5 + 2 ))</code></td><td>-3</td></tr>
<tr><td><code>+</code> · <code>-</code></td><td>Suma · resta</td><td><code>$(( 5 - 2 ))</code></td><td>3</td></tr>
<tr><td><code>*</code></td><td>Multiplicación</td><td><code>$(( 5 * 2 ))</code></td><td>10</td></tr>
<tr><td><code>/</code></td><td><b>División entera</b></td><td><code>$(( 1 / 3 ))</code></td><td>0</td></tr>
<tr><td><code>%</code></td><td>Módulo (resto de la división)</td><td><code>$(( 7 % 3 ))</code></td><td>1</td></tr>
<tr><td><code>**</code></td><td>Exponenciación (potencia)</td><td><code>$(( 2 ** 4 ))</code></td><td>16</td></tr></table></div>
<p>Las prioridades son las de matemáticas: primero <code>**</code>, después <code>* / %</code> y por último <code>+ -</code>. Los paréntesis cambian el orden: <code>$(( 2 + 3 * 4 ))</code> vale 14 y <code>$(( (2 + 3) * 4 ))</code> vale 20.</p>
<div class="key"><b>/ y % van juntos</b><code>/</code> da el <b>cociente</b> y <code>%</code> el <b>resto</b>: 7 entre 2 es 3 y sobra 1. Con esa pareja se pasan segundos a horas y minutos, se sabe si un número es par (<code>n % 2</code> vale 0) o se sacan sus cifras.</div>` },
 { k: 'learn', h: 'La letra pequeña de la práctica', b: `
<p>La nota al pie de la práctica avisa de varios casos que conviene saber:</p>
<div class="tbl"><table><tr><th>Expresión</th><th>Resultado</th><th>Por qué</th></tr>
<tr><td><code>$(( -7 / 2 ))</code></td><td>-3</td><td>La división <b>trunca hacia cero</b> (no redondea, ni baja a -4)</td></tr>
<tr><td><code>$(( -7 % 2 ))</code></td><td>-1</td><td>El resto lleva el signo del dividendo</td></tr>
<tr><td><code>$(( 3.5 + 1 ))</code></td><td>error</td><td>Los decimales no existen: «error sintáctico: operador aritmético no válido»</td></tr>
<tr><td><code>$(( 5 / 0 ))</code></td><td>error</td><td>«división por cero»</td></tr>
<tr><td><code>$(( 08 + 1 ))</code></td><td>error</td><td>Un número con un <b>cero delante se lee en octal</b>, y 8 no es una cifra octal: «valor demasiado grande para la base»</td></tr>
<tr><td><code>$(( 10#08 + 1 ))</code></td><td>9</td><td><code>10#</code> obliga a leerlo en base 10</td></tr>
<tr><td><code>$(( 010 + 1 ))</code></td><td>9</td><td>010 en octal es 8</td></tr></table></div>
<p>El mensaje completo de la división por cero en el aula es:</p>
<pre class="code">$ echo $((5/0))
bash: 5/0: división por cero (el elemento de error es «0»)</pre>
<div class="analogy"><b>¿Dónde aparece un 08?</b>En horas, días y meses con dos cifras: <code>date +%H</code> a las ocho da <code>08</code>, y <code>$(( hora + 1 ))</code> falla. Se arregla con <code>$(( 10#\${hora} + 1 ))</code>.</div>` },
 { k: 'demo', h: 'Operadores y errores', setup: {}, cmds: ['echo $(( 1 / 3 ))', 'echo $(( 7 % 3 ))', 'echo $(( 2 ** 4 ))', 'echo $(( 2 + 3 * 4 )) $(( (2 + 3) * 4 ))', 'echo $(( -7 / 2 ))', 'echo $(( 3.5 + 1 ))', 'echo $(( 5/0 ))', 'echo $(( 08 + 1 ))', 'echo $(( 10#08 + 1 ))'], notes: ['División entera: 0.', 'Resto de 7 entre 3.', 'Potencia.', 'Prioridades y paréntesis.', 'Trunca hacia cero: -3.', 'Los decimales dan error.', 'División por cero.', '08 se lee en octal: error.', 'Con 10# se lee en decimal: 9.'] },
 { k: 'trap', b: 'Lo que más se olvida de <code>$(( ))</code>: la división trunca hacia cero (<code>-7/2</code> vale <code>-3</code>), los decimales y la división entre 0 dan error, y <code>$(( 08 + 1 ))</code> falla por el octal, mientras que <code>$(( 10#08 + 1 ))</code> vale 9. Entra en el examen.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo $(( -7 / 2 ))</code>?', o: ['-3', '-4', '-3.5', 'Un error'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja cada expresión con su resultado.', pairs: [['$(( 1 / 3 ))', '0'], ['$(( 2 ** 4 ))', '16'], ['$(( 7 % 3 ))', '1'], ['$(( 10#08 + 1 ))', '9'], ['$(( 2 + 3 * 4 ))', '14']] },
 { k: 'q', type: 'multi', q: '¿Qué expresiones dan <b>error</b>?', o: ['$(( 3.5 + 1 ))', '$(( 5 / 0 ))', '$(( 08 + 1 ))', '$(( 010 + 1 ))', '$(( 10#08 + 1 ))'], a: [0, 1, 2], e: '<p>010 es un octal válido (vale 8, así que da 9) y 10#08 se lee en decimal (9). Los decimales, la división entre 0 y 08 (8 no es cifra octal) dan error.</p>' },
 { k: 'term', task: 'Escribe en pantalla, con una sustitución aritmética, el resultado de <b>2 elevado a 10</b>.', setup: {}, checks: [{ t: 'cmd', re: '\\*\\*', l: 'Has usado el operador **' }, { t: 'out', re: '^1024$', l: 'Ha escrito 1024' }], hint: 'echo $(( 2 ** 10 ))', sol: ['echo $(( 2 ** 10 ))'] },
 { k: 'recap', points: ['Operadores: -x + - * / % ** (todos enteros).', '/ es división entera (1/3 = 0) y trunca hacia cero (-7/2 = -3); % es el resto.', '** es la potencia: 2**4 = 16.', 'Decimales y división entre 0: error.', 'Un 0 delante = octal: 08 da error; 10#08 + 1 = 9.'], feyn: 'Explica por qué $(( 08 + 1 )) da error y cómo se arregla.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-3', title: 'Operadores a nivel de bits y complemento a dos', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>echo $(( ~5 ))</code>?', o: ['-6', '-5', '2', '10'], a: 0 },
 { k: 'learn', h: 'AND, OR y XOR bit a bit', b: `
<p>Estos operadores trabajan sobre la <b>representación binaria</b> del número, bit a bit:</p>
<div class="tbl"><table><tr><th>Operador</th><th>Operación</th><th>Regla por bit</th></tr>
<tr><td><code>&amp;</code></td><td>AND</td><td>1 si los dos bits son 1</td></tr>
<tr><td><code>|</code></td><td>OR</td><td>1 si alguno es 1</td></tr>
<tr><td><code>^</code></td><td>XOR</td><td>1 si son distintos</td></tr>
<tr><td><code>~</code></td><td>NOT (complemento)</td><td>cambia cada 0 por 1 y cada 1 por 0</td></tr></table></div>
<pre class="code">  6 = 110          6 = 110          6 = 110
  3 = 011          3 = 011          3 = 011
6&amp;3 = 010 = 2    6|3 = 111 = 7    6^3 = 101 = 5</pre>
<p>Los <b>desplazamientos</b> mueven los bits: cada posición a la izquierda <b>multiplica por 2</b> y cada posición a la derecha <b>divide entre 2</b>.</p>
<pre class="code">$(( 2 &lt;&lt; 2 ))   # 10 → 1000: 8  (2 × 2 × 2)
$(( 8 &gt;&gt; 1 ))   # 1000 → 100: 4  (8 / 2)</pre>` },
 { k: 'learn', h: 'FAQ de la práctica: ¿por qué ~5 es -6?', b: `
<p>Bash trabaja con enteros con signo de <b>64 bits</b> en <b>complemento a dos</b>. La práctica lo explica con 8 bits para que se vea mejor:</p>
<pre class="code">5          = 0000 0101
~5         = 1111 1010     (se invierten todos los bits)</pre>
<p>En complemento a dos, el bit de más peso a 1 indica un número <b>negativo</b>, y ese bit vale -128:</p>
<pre class="code">1111 1010 = -128 + 64 + 32 + 16 + 8 + 0 + 2 + 0 = -6</pre>
<div class="key"><b>Regla rápida</b><code>~x</code> vale siempre <code>-x - 1</code>: <code>~5</code> = -6, <code>~0</code> = -1, <code>~2</code> = -3, <code>~-1</code> = 0.</div>
<pre class="code">$ echo $(( ~0 ))
-1
$ echo $(( ~5 ))
-6</pre>` },
 { k: 'demo', h: 'Bits en la terminal', setup: {}, cmds: ['echo $(( 6 & 3 ))', 'echo $(( 6 | 3 ))', 'echo $(( 6 ^ 3 ))', 'echo $(( ~5 ))', 'echo $(( ~0 ))', 'echo $(( 2 << 2 ))', 'echo $(( 8 >> 1 ))', 'echo $(( 1 << 10 ))', 'echo $(( 2 ^ 4 ))'], notes: ['110 AND 011 = 010.', '110 OR 011 = 111.', '110 XOR 011 = 101.', 'Complemento: -5 - 1.', 'Todos los bits a 1: -1.', 'Dos posiciones a la izquierda: × 4.', 'Una posición a la derecha: / 2.', '1 × 2¹⁰.', '¡Ojo! ^ es XOR, no potencia: 010 ^ 100 = 110.'] },
 { k: 'trap', b: '<code>^</code> <b>no</b> es la potencia, como en una calculadora: es el XOR. <code>$(( 2 ^ 4 ))</code> vale <b>6</b> (010 XOR 100 = 110). La potencia es <code>**</code>: <code>$(( 2 ** 4 ))</code> vale 16.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo $(( ~0 ))</code>?', o: ['-1', '0', '1', 'Un error'], a: 0 },
 { k: 'q', type: 'match', q: 'Empareja cada expresión con su resultado.', pairs: [['$(( 6 & 3 ))', '2'], ['$(( 6 | 3 ))', '7'], ['$(( 6 ^ 3 ))', '5'], ['$(( 2 << 2 ))', '8'], ['$(( 8 >> 1 ))', '4']] },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo $(( 2 ^ 4 ))</code>?', o: ['6', '16', '8', '2'], a: 0, e: '<p>^ es el XOR bit a bit: 0010 XOR 0100 = 0110 = 6. Para la potencia, <code>2 ** 4</code>.</p>' },
 { k: 'q', type: 'fill', q: 'Completa la regla del complemento: <code>~x</code> vale…', blanks: [{ l: '-x ___ 1', a: ['-'], s: '-' }, { l: 'Por tanto, ~7 vale ___', a: ['-8'], s: '-8' }] },
 { k: 'term', task: 'Calcula <b>3 por 8</b> usando sólo un <b>desplazamiento de bits</b> (sin <code>*</code>) y escribe el resultado.', setup: {}, checks: [{ t: 'cmd', re: '<<', l: 'Has usado el desplazamiento <<' }, { t: 'out', re: '^24$', l: 'Ha escrito 24' }], hint: 'Multiplicar por 8 es desplazar 3 posiciones a la izquierda: echo $(( 3 << 3 ))', sol: ['echo $(( 3 << 3 ))'] },
 { k: 'recap', points: ['& AND, | OR, ^ XOR (no es la potencia), ~ NOT.', '<< n multiplica por 2ⁿ (2<<2 = 8); >> n divide entre 2ⁿ (8>>1 = 4).', 'Bash usa enteros de 64 bits en complemento a dos.', '~x = -x - 1: ~5 = -6, ~0 = -1.', '1111 1010 = -128 + 64 + 32 + 16 + 8 + 2 = -6.'], feyn: 'Explica con 8 bits por qué ~5 vale -6.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-4', title: 'La evaluación aritmética (( )): ++, +=, comparaciones y código de salida', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>(( 5 > 7 )); echo $?</code>?', o: ['1', '0', 'false', 'Nada'], a: 0 },
 { k: 'learn', h: '$(( )) se sustituye; (( )) se ejecuta', b: `
<p>Sin el <code>$</code> delante, <code>(( expresión ))</code> es una <b>orden</b>: calcula la expresión, <b>no escribe nada</b> y termina con un código de salida:</p>
<div class="tbl"><table><tr><th>Resultado de la expresión</th><th>Código de salida <code>$?</code></th><th>Para if/while</th></tr>
<tr><td>distinto de 0</td><td>0</td><td>verdadero</td></tr>
<tr><td>0</td><td>1</td><td>falso</td></tr></table></div>
<p>Por eso sirve como condición. La práctica escribe así el bucle del 1 al 10:</p>
<pre class="code">i=1
while (( i &lt;= 10 ))
do
    echo "\${i}"
    (( i++ ))
done</pre>
<p>Dentro de <code>(( ))</code> y de <code>$(( ))</code> también valen las <b>comparaciones</b> (<code>&lt; &lt;= &gt; &gt;= == !=</code>), que valen 1 (cierto) o 0 (falso), los operadores lógicos <code>&amp;&amp; || !</code> y el <b>condicional</b> <code>c ? a : b</code>.</p>
<div class="key"><b>Dos «verdades» distintas</b><code>echo $(( 3 &lt; 5 ))</code> escribe <b>1</b> (el valor de la comparación), pero <code>(( 3 &lt; 5 )); echo $?</code> escribe <b>0</b> (el código de una orden que ha ido bien).</div>` },
 { k: 'learn', h: 'Asignaciones: ++, --, +=', b: `
<p>Dentro de los dobles paréntesis se puede <b>modificar</b> una variable, sin <code>$</code>:</p>
<div class="tbl"><table><tr><th>Orden</th><th>Equivale a</th></tr>
<tr><td><code>(( i++ ))</code></td><td><code>i=$(( i + 1 ))</code></td></tr>
<tr><td><code>(( i-- ))</code></td><td><code>i=$(( i - 1 ))</code></td></tr>
<tr><td><code>(( i += 5 ))</code></td><td><code>i=$(( i + 5 ))</code> (también <code>-= *= /= %=</code>)</td></tr>
<tr><td><code>(( x = y * 2 ))</code></td><td><code>x=$(( y * 2 ))</code></td></tr>
<tr><td><code>let i=i+1</code></td><td>la orden <code>let</code> hace lo mismo que <code>(( ))</code></td></tr></table></div>
<p><code>i++</code> devuelve el valor <b>antiguo</b> y después suma; <code>++i</code> suma primero:</p>
<pre class="code">$ i=5; echo $(( i++ )) \${i}
5 6
$ i=5; echo $(( ++i )) \${i}
6 6</pre>
<p>Compara con <code>[ ]</code>: allí los números se comparan con <code>-lt -le -gt -ge -eq -ne</code>, y <code>&lt;</code> sería una redirección. En <code>(( ))</code> se usan los símbolos de matemáticas.</p>` },
 { k: 'demo', h: '(( )) en marcha', setup: {}, cmds: ['x=5', '(( x += 2 ))', 'echo ${x}', '(( x++ ))', 'echo ${x}', 'echo $(( x++ )) ${x}', '(( 3 > 2 )) && echo verdadero', '(( 0 )); echo $?', 'echo $(( 3 < 5 )) $(( 3 == 4 ))', 'echo $(( x > 5 ? 100 : 200 ))'], notes: ['', 'Suma 2 sin escribir nada.', '7.', 'Suma 1.', '8.', 'i++ devuelve 8 y deja 9.', 'Una comparación cierta: código 0.', 'Una expresión que vale 0: código 1.', 'Dentro de $(( )): 1 y 0.', 'Condicional: x vale 9.'] },
 { k: 'trap', b: '<code>i=0; (( i++ ))</code> termina con código <b>1</b>, aunque haya sumado: la expresión <code>i++</code> vale el valor antiguo, 0, y eso es «falso». No uses el código de <code>(( i++ ))</code> como condición, y no escribas <code>(( i++ )) &amp;&amp; …</code> esperando que siempre se ejecute lo de después.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo $(( 3 < 5 ))</code>?', o: ['1', '0', 'true', 'Nada: crea un fichero llamado 5'], a: 0 },
 { k: 'q', type: 'multi', q: '<code>i</code> vale 4. ¿Qué órdenes dejan <code>i</code> con el valor <b>5</b>?', o: ['(( i++ ))', 'i=$(( i + 1 ))', '(( i += 1 ))', 'let i=i+1', 'i=i+1', 'i=$i+1'], a: [0, 1, 2, 3], e: '<p><code>i=i+1</code> guarda el texto «i+1» y <code>i=$i+1</code> el texto «4+1»: sin sustitución aritmética no hay cuenta.</p>' },
 { k: 'q', type: 'tf', q: '<code>(( 0 ))</code> termina con código de salida 0.', a: false, e: '<p>Si la expresión vale 0, (( )) termina con código 1 (falso). Termina con 0 cuando la expresión vale cualquier otra cosa.</p>' },
 { k: 'q', type: 'mc', q: '<code>i=5</code>. ¿Qué escribe <code>echo $(( i++ )) ${i}</code>?', o: ['5 6', '6 6', '5 5', '6 5'], a: 0 },
 { k: 'term', task: 'Crea la variable <code>n</code> con el valor <code>10</code>, súmale 5 con la evaluación aritmética <code>(( ))</code> y el operador <code>+=</code>, y escribe n.', setup: {}, checks: [{ t: 'cmd', re: '^\\(\\(\\s*n\\s*\\+=\\s*5\\s*\\)\\)', l: 'Has usado (( n += 5 ))' }, { t: 'out', re: '^15$', l: 'Ha escrito 15' }], hint: '(( n += 5 )) y después echo ${n}', sol: ['n=10', '(( n += 5 ))', 'echo ${n}'] },
 { k: 'recap', points: ['(( expr )) es una orden: no escribe nada; código 0 si expr ≠ 0 y 1 si expr = 0.', 'Comparaciones < <= > >= == != valen 1 o 0; también && || ! y c ? a : b.', '(( i++ )), (( i-- )), (( i += 5 )) modifican la variable sin $; let hace lo mismo.', 'i++ devuelve el valor antiguo; ++i, el nuevo.', 'En [ ] se usa -lt; en (( )) se usa <.'], feyn: 'Explica por qué echo $(( 3 < 5 )) escribe 1 pero (( 3 < 5 )); echo $? escribe 0.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-5', title: 'Scripts con cuentas: segundos a días/horas/minutos y contador de borrados', min: 12, steps: [
 { k: 'predict', type: 'mc', q: 'Un script pasa segundos a «días horas minutos segundos». ¿Qué debe escribir con <code>3599</code>?', o: ['0 0 59 59', '0 1 0 0', '0 0 60 59', '0 59 59 0'], a: 0 },
 { k: 'learn', h: 'segundos.sh', b: `
<p>Dado un número de segundos, el script escribe los días, horas, minutos y segundos equivalentes. La idea: dividir (<code>/</code>) para saber cuántos caben y quedarse con el resto (<code>%</code>) para seguir.</p>
<pre class="code">#!/bin/bash
# Autor: Francisco de Asís Conde Rodríguez
# Descripción: Cambia formato de tiempo.

seg_en_dia=86400
seg_en_hora=3600
min_en_hora=60
seg_en_minuto=60

dias=$(( \${1} / \${seg_en_dia} ))
seg_restantes=$(( \${1} % \${seg_en_dia} ))
horas=$(( \${seg_restantes} / \${seg_en_hora} ))
seg_restantes=$(( \${seg_restantes} % \${seg_en_hora} ))
minutos=$(( \${seg_restantes} / \${seg_en_minuto} ))
seg_restantes=$(( \${seg_restantes} % \${seg_en_minuto} ))

echo \${dias} \${horas} \${minutos} \${seg_restantes}</pre>
<p>Con 90061 segundos: 90061 / 86400 = <b>1</b> día y sobran 3661; 3661 / 3600 = <b>1</b> hora y sobran 61; 61 / 60 = <b>1</b> minuto y sobra <b>1</b> segundo.</p>
<pre class="code">$ ./segundos.sh 90061
1 1 1 1
$ ./segundos.sh 3599
0 0 59 59</pre>
<p>(La variable <code>min_en_hora</code> se define pero no se usa: está así en el ejemplo de P10.)</p>` },
 { k: 'learn', h: 'Contar los archivos borrados', b: `
<p>El primer ejemplo de la práctica borra los archivos no ejecutables de <code>~/bin</code> y al final dice cuántos ha borrado. Un contador es una variable que empieza en 0 y se incrementa:</p>
<pre class="code">#!/bin/bash
# Descripción: Borra aquellos archivos del directorio
#              ~/bin o \${HOME}/bin que no sean ejecutables.
borrados=0
for a in \${HOME}/bin/*
do
    if [ -f "\${a}" ] &amp;&amp; [ ! -x "\${a}" ]
    then
        rm "\${a}" &amp;&amp; borrados=$(( borrados+1 ))
    fi
done
echo "Se han borrado \${borrados} archivo(s)"</pre>
<div class="key"><b>¿Por qué rm … &amp;&amp; borrados=…?</b>La cuenta sólo se incrementa si <code>rm</code> termina bien (código 0). Si no se pudiera borrar, no se contaría.</div>
<p><b>Ejercicio 7</b> de la práctica: comprobar que llega exactamente un argumento y que es un entero no negativo, con el error por la salida de errores y un código distinto de cero:</p>
<pre class="code">if [ \${#} -ne 1 ] || [[ ! "\${1}" =~ ^[0-9]+$ ]]
then
    echo "Uso: \${0} segundos (un entero no negativo)" &gt;&amp;2
    exit 1
fi</pre>
<p>Sin esta comprobación, <code>./segundos.sh</code> sin argumentos deja <code>$(( / 86400 ))</code> y bash da el error «se esperaba un operando».</p>` },
 { k: 'demo', h: 'Los dos scripts', setup: { mk: [['segundos.sh', 'f', 0o755, '#!/bin/bash\n# Autor: Francisco de Asís Conde Rodríguez\n# Descripción: Cambia formato de tiempo.\n\nseg_en_dia=86400\nseg_en_hora=3600\nmin_en_hora=60\nseg_en_minuto=60\n\ndias=$(( ${1} / ${seg_en_dia} ))\nseg_restantes=$(( ${1} % ${seg_en_dia} ))\nhoras=$(( ${seg_restantes} / ${seg_en_hora} ))\nseg_restantes=$(( ${seg_restantes} % ${seg_en_hora} ))\nminutos=$(( ${seg_restantes} / ${seg_en_minuto} ))\nseg_restantes=$(( ${seg_restantes} % ${seg_en_minuto} ))\n\necho ${dias} ${horas} ${minutos} ${seg_restantes}\n'], ['bin', 'd', 0o755], ['bin/notas.txt', 'f', 0o644, 'apuntes\n'], ['bin/copia.sh', 'f', 0o755, '#!/bin/bash\n'], ['bin/lista', 'f', 0o600, 'x\n'], ['bin/viejos', 'd', 0o755], ['borra.sh', 'f', 0o755, '#!/bin/bash\nborrados=0\nfor a in ${HOME}/bin/*\ndo\n    if [ -f "${a}" ] && [ ! -x "${a}" ]\n    then\n        rm "${a}" && borrados=$(( borrados+1 ))\n    fi\ndone\necho "Se han borrado ${borrados} archivo(s)"\n']] }, cmds: ['./segundos.sh 90061', './segundos.sh 3599', './segundos.sh 86400', 'ls bin', './borra.sh', 'ls bin'], notes: ['Un día, una hora, un minuto y un segundo.', 'Una hora menos un segundo.', 'Un día exacto.', 'Dos archivos no ejecutables, uno ejecutable y un directorio.', 'Borra notas.txt y lista.', 'Quedan el ejecutable y el directorio.'] },
 { k: 'trap', b: 'Ojo con la ruta del comentario del primer ejemplo: <code>${HOME}bin</code>, sin la barra, está mal. Lo correcto es <code>${HOME}/bin</code> (como en el <code>for</code> del script): sin la barra se pegaría el texto y saldría <code>/home/alumnobin</code>.' },
 { k: 'q', type: 'fill', q: 'Completa el paso de los segundos que sobran a horas.', blanks: [{ l: 'horas=$(( seg_restantes ___ 3600 ))', a: ['/'], s: '/' }, { l: 'seg_restantes=$(( seg_restantes ___ 3600 ))', a: ['%'], s: '%' }] },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>./segundos.sh 7322</code>?', o: ['0 2 2 2', '0 2 22 2', '2 2 2 0', '0 1 62 2'], a: 0, e: '<p>7322 / 86400 = 0 días; 7322 / 3600 = 2 horas y sobran 122; 122 / 60 = 2 minutos y sobran 2.</p>' },
 { k: 'q', type: 'mc', q: 'En el script de borrados, ¿para qué sirve <code>rm "${a}" && borrados=$(( borrados+1 ))</code>?', o: ['Para contar sólo los archivos que rm ha borrado de verdad', 'Para borrar dos veces', 'Para que rm no pida confirmación', 'Para que el bucle sea más rápido'], a: 0 },
 { k: 'q', type: 'order', q: 'Ordena las líneas del cálculo de segundos.sh.', items: ['dias=$(( ${1} / ${seg_en_dia} ))', 'seg_restantes=$(( ${1} % ${seg_en_dia} ))', 'horas=$(( ${seg_restantes} / ${seg_en_hora} ))', 'seg_restantes=$(( ${seg_restantes} % ${seg_en_hora} ))', 'minutos=$(( ${seg_restantes} / ${seg_en_minuto} ))', 'echo ${dias} ${horas} ${minutos} ${seg_restantes}'] },
 { k: 'term', task: 'Crea <code>segundos.sh</code> (con shebang) que reciba un número de segundos y escriba <b>días horas minutos segundos</b> separados por espacios, usando <code>/</code> y <code>%</code>. Hazlo ejecutable y pruébalo con <code>90061</code>.', setup: {}, checks: [{ t: 'data', p: 'segundos.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene shebang' }, { t: 'data', p: 'segundos.sh', re: '%', l: 'Usa el resto %' }, { t: 'bits', p: 'segundos.sh', who: 'u', has: 'x', l: 'Es ejecutable' }, { t: 'out', re: '^1 1 1 1$', l: 'Con 90061 escribe 1 1 1 1' }], hint: 'd=$(( ${1} / 86400 )); r=$(( ${1} % 86400 )); h=$(( r / 3600 )); r=$(( r % 3600 )) …', sol: ["echo '#!/bin/bash' > segundos.sh", "echo 'd=$(( ${1} / 86400 )); r=$(( ${1} % 86400 ))' >> segundos.sh", "echo 'h=$(( r / 3600 )); r=$(( r % 3600 ))' >> segundos.sh", "echo 'm=$(( r / 60 )); s=$(( r % 60 ))' >> segundos.sh", "echo 'echo ${d} ${h} ${m} ${s}' >> segundos.sh", 'chmod 755 segundos.sh', './segundos.sh 90061'] },
 { k: 'term', task: 'La variable <code>minutos</code> vale <code>135</code>. Escribe en una sola orden <code>2 horas y 15 minutos</code>, calculando las horas con <code>/</code> y los minutos con <code>%</code>.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\(\\(.*/.*\\)\\).*\\$\\(\\(.*%.*\\)\\)', l: 'Has usado / y % en sustituciones aritméticas' }, { t: 'out', re: '^2 horas y 15 minutos$', l: 'Ha escrito 2 horas y 15 minutos' }], hint: 'echo "$(( minutos / 60 )) horas y $(( minutos % 60 )) minutos"', sol: ['minutos=135', 'echo "$(( minutos / 60 )) horas y $(( minutos % 60 )) minutos"'] },
 { k: 'recap', points: ['Pasar unidades: / da cuántas caben y % lo que sobra.', 'segundos.sh 90061 → 1 1 1 1; 3599 → 0 0 59 59.', 'Contador: borrados=0 y borrados=$(( borrados+1 )).', 'rm "${a}" && … cuenta sólo si rm termina bien.', 'Ejercicio 7: comprobar ${#} y ^[0-9]+$, error con >&2 y exit distinto de 0.'], feyn: 'Explica paso a paso por qué 90061 segundos son 1 1 1 1.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-6', title: 'El bucle while', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué pasa con este bucle?<pre class="code">i=1\nwhile [ ${i} -le 3 ]\ndo\n    echo ${i}\ndone</pre>', o: ['No termina nunca: escribe 1 sin parar', 'Escribe 1, 2 y 3', 'No escribe nada', 'Da un error de sintaxis'], a: 0 },
 { k: 'learn', h: 'Mientras la condición sea verdadera', b: `
<p>El bucle <code>while</code> ejecuta el cuerpo <b>mientras la condición de prueba sea verdadera</b> (código de salida 0):</p>
<pre class="code">while condición_de_prueba
do
    # Cuerpo del bucle
done</pre>
<p>Los diez primeros números naturales, con <code>[ ]</code> y con la evaluación aritmética:</p>
<pre class="code">i=1                              i=1
while [ \${i} -le 10 ]            while (( i &lt;= 10 ))
do                               do
    echo "\${i}"                      echo "\${i}"
    i=$(( \${i}+1 ))                  (( i++ ))
done                             done</pre>
<div class="key"><b>Algo tiene que cambiar</b>Como en cualquier <code>while</code> o <code>until</code>, alguna orden del cuerpo debe <b>modificar lo que comprueba la condición</b>. Si no, el bucle no termina nunca (se corta con <kbd>Ctrl</kbd>+<kbd>C</kbd>).</div>` },
 { k: 'learn', h: '¿Cuándo hay que usar while?', b: `
<p>Los bucles <code>while</code> se usan cuando <b>no hay una lista</b> de elementos, pero sí una <b>condición</b> que se puede comprobar. Si tienes una lista que hay que recorrer entera, lo mejor es <code>for</code>.</p>
<p>La condición puede ser <b>cualquier orden</b>: <code>[ ]</code>, <code>[[ ]]</code>, <code>(( ))</code>, <code>read</code>, <code>grep -q</code>…</p>
<pre class="code"># Sumar del 1 al 100
suma=0
i=1
while (( i &lt;= 100 ))
do
    (( suma += i ))
    (( i++ ))
done
echo \${suma}            # 5050

# Contar las cifras de un número: dividir entre 10 hasta llegar a 0
n=12345
cifras=0
while (( n &gt; 0 ))
do
    (( n /= 10 ))
    (( cifras++ ))
done
echo \${cifras}          # 5</pre>` },
 { k: 'demo', h: 'while con [ ] y con (( ))', setup: {}, cmds: ['i=1; while [ ${i} -le 5 ]; do echo "${i}"; i=$(( ${i}+1 )); done', 'i=1; while (( i <= 5 )); do echo -n "${i} "; (( i++ )); done; echo', 'suma=0; i=1; while (( i <= 100 )); do (( suma += i )); (( i++ )); done; echo ${suma}', 'n=12345; cifras=0; while (( n > 0 )); do (( n /= 10 )); (( cifras++ )); done; echo ${cifras}', 'i=10; while [ ${i} -le 5 ]; do echo nunca; done; echo "fin"'], notes: ['Del 1 al 5 con [ ].', 'Igual con (( )).', 'Suma del 1 al 100.', 'Cinco cifras.', 'La condición es falsa desde el principio: cero vueltas.'] },
 { k: 'q', type: 'mc', q: '¿Qué escribe la última línea?<pre class="code">i=0\nwhile [ ${i} -lt 5 ]\ndo\n    i=$(( i + 2 ))\ndone\necho ${i}</pre>', o: ['6', '5', '4', '7'], a: 0, e: '<p>i pasa por 0, 2, 4 y 6. Con 6 la condición -lt 5 ya es falsa y el bucle termina.</p>' },
 { k: 'q', type: 'tf', q: 'Si la condición de un while es falsa desde el principio, el cuerpo se ejecuta una vez.', a: false, e: '<p>while comprueba la condición antes de cada vuelta: si es falsa al empezar, hay cero vueltas.</p>' },
 { k: 'q', type: 'order', q: 'Ordena el bucle que escribe del 1 al 10 (versión de la práctica).', items: ['i=1', 'while [ ${i} -le 10 ]', 'do', '    echo "${i}"', '    i=$(( ${i}+1 ))', 'done'] },
 { k: 'q', type: 'mc', q: 'Según la práctica, ¿cuándo se usa un bucle while en lugar de un for?', o: ['Cuando no hay una lista de elementos, pero sí una condición que comprobar', 'Siempre que se recorra una lista', 'Sólo para leer números', 'Nunca: for es siempre mejor'], a: 0 },
 { k: 'term', task: 'Con un bucle <code>while</code>, escribe los <b>múltiplos de 3 menores que 20</b> (3, 6, 9, 12, 15, 18), uno por línea.', setup: {}, checks: [{ t: 'cmd', re: '^(.*;\\s*)?while ', l: 'Has usado while' }, { t: 'out', re: '^3\\n6\\n9\\n12\\n15\\n18$', l: 'Salen 3 6 9 12 15 18' }], hint: 'i=3; while (( i < 20 )); do echo ${i}; (( i += 3 )); done', sol: ['i=3; while (( i < 20 )); do echo ${i}; (( i += 3 )); done'] },
 { k: 'term', task: 'Con un bucle <code>while</code>, calcula la <b>suma de los números del 1 al 50</b> en la variable <code>suma</code> y escríbela.', setup: {}, checks: [{ t: 'cmd', re: 'while ', l: 'Has usado while' }, { t: 'out', re: '^1275$', l: 'Ha escrito 1275' }], hint: 'suma=0; i=1; while (( i <= 50 )); do (( suma += i )); (( i++ )); done; echo ${suma}', sol: ['suma=0; i=1; while (( i <= 50 )); do (( suma += i )); (( i++ )); done', 'echo ${suma}'] },
 { k: 'recap', points: ['while condición; do …; done: repite mientras la condición sea verdadera (código 0).', 'Condición con [ ${i} -le 10 ] o con (( i <= 10 )).', 'El cuerpo debe cambiar lo que comprueba la condición: si no, bucle infinito (Ctrl+C).', 'Si la condición es falsa al empezar, cero vueltas.', 'while: hay una condición; for: hay una lista.'], feyn: 'Explica por qué un while sin i=$(( i+1 )) no termina nunca.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-7', title: 'El bucle until y cuándo usar cada bucle', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe?<pre class="code">i=1\nuntil [ ${i} -gt 3 ]\ndo\n    echo ${i}\n    i=$(( ${i} + 1 ))\ndone</pre>', o: ['1, 2 y 3', 'Nada', '4', 'No termina nunca'], a: 0 },
 { k: 'learn', h: 'Hasta que se cumpla la condición', b: `
<p>El bucle <code>until</code> se parece a <code>while</code>, pero repite el cuerpo <b>hasta que la condición se cumpla</b>: se ejecuta mientras la condición sea <b>falsa</b>.</p>
<pre class="code">until condición_de_prueba
do
    # Cuerpo del bucle
done</pre>
<pre class="code">i=1
until [ \${i} -gt 10 ]
do
    echo \${i}
    i=$(( \${i} + 1 ))
done</pre>
<div class="key"><b>until = while con la condición al revés</b><code>while [ \${i} -le 10 ]</code> y <code>until [ \${i} -gt 10 ]</code> hacen lo mismo. Igual que while, si la condición ya se cumple al empezar, el cuerpo no se ejecuta ninguna vez.</div>` },
 { k: 'learn', h: 'Qué bucle elegir', b: `
<div class="tbl"><table><tr><th>Bucle</th><th>Cuándo</th><th>Ejemplo</th></tr>
<tr><td><code>for</code></td><td>Hay una <b>lista</b> que recorrer entera</td><td>ficheros (<code>dir/*</code>), argumentos (<code>"\${@}"</code>), un vector</td></tr>
<tr><td><code>while</code></td><td>Repetir <b>mientras</b> algo sea cierto</td><td>contadores, leer un archivo línea a línea</td></tr>
<tr><td><code>until</code></td><td>Repetir <b>hasta que</b> algo sea cierto</td><td>cuenta atrás, esperar a que aparezca un fichero</td></tr></table></div>
<pre class="code"># Cuenta atrás
n=5
until (( n == 0 ))
do
    echo -n "\${n} "
    (( n-- ))
done
echo "¡Despegue!"           # 5 4 3 2 1 ¡Despegue!

# Esperar hasta que exista el fichero listo
until [ -e listo ]
do
    sleep 1
done</pre>
<p>Además, en cualquier bucle <code>break</code> sale del bucle y <code>continue</code> salta a la siguiente vuelta.</p>` },
 { k: 'demo', h: 'until en la terminal', setup: {}, cmds: ['i=1; until [ ${i} -gt 10 ]; do echo -n "${i} "; i=$(( ${i} + 1 )); done; echo', 'n=5; until (( n == 0 )); do echo -n "${n} "; (( n-- )); done; echo "¡Despegue!"', 'i=20; until [ ${i} -gt 10 ]; do echo nunca; done; echo "cero vueltas"', 'i=1; while [ ${i} -le 3 ]; do echo -n "w${i} "; i=$(( i + 1 )); done; echo', 'i=1; until [ ${i} -gt 3 ]; do echo -n "u${i} "; i=$(( i + 1 )); done; echo'], notes: ['El ejemplo de la práctica: del 1 al 10.', 'Cuenta atrás con (( )).', 'La condición ya se cumple: no entra.', 'while con -le…', '…y until con -gt hacen lo mismo.'] },
 { k: 'q', type: 'mc', q: '¿Qué condición de <code>until</code> equivale a <code>while [ ${i} -lt 5 ]</code>?', o: ['until [ ${i} -ge 5 ]', 'until [ ${i} -lt 5 ]', 'until [ ${i} -gt 5 ]', 'until [ ${i} -le 5 ]'], a: 0 },
 { k: 'q', type: 'multi', q: 'Partiendo de <code>i=1</code> y sumando 1 en cada vuelta, ¿qué cabeceras escriben exactamente 1, 2 y 3?', o: ['while [ ${i} -le 3 ]', 'until [ ${i} -gt 3 ]', 'while (( i < 4 ))', 'until [ ${i} -eq 3 ]', 'until [ ${i} -le 3 ]'], a: [0, 1, 2], e: '<p>until [ ${i} -eq 3 ] para al llegar a 3 sin escribirlo (sólo 1 y 2); until [ ${i} -le 3 ] es cierta desde el principio y no da ninguna vuelta.</p>' },
 { k: 'q', type: 'match', q: 'Empareja cada situación con el bucle más adecuado.', pairs: [['Recorrer todos los ficheros de un directorio', 'for'], ['Leer un archivo línea a línea', 'while'], ['Esperar hasta que aparezca un fichero', 'until']] },
 { k: 'term', task: 'Con un bucle <code>until</code>, haz una <b>cuenta atrás de 5 a 1</b>, un número por línea.', setup: {}, checks: [{ t: 'cmd', re: 'until ', l: 'Has usado until' }, { t: 'out', re: '^5\\n4\\n3\\n2\\n1$', l: 'Sale 5 4 3 2 1' }], hint: 'n=5; until [ ${n} -lt 1 ]; do echo ${n}; n=$(( n - 1 )); done', sol: ['n=5; until [ ${n} -lt 1 ]; do echo ${n}; n=$(( n - 1 )); done'] },
 { k: 'recap', points: ['until condición; do …; done: repite hasta que la condición se cumpla (mientras sea falsa).', 'while [ ${i} -le 10 ] ≡ until [ ${i} -gt 10 ].', 'Si la condición ya se cumple al empezar, cero vueltas.', 'for: lista; while: mientras; until: hasta que.', 'break sale del bucle; continue pasa a la siguiente vuelta.'], feyn: 'Explica la diferencia entre while y until con el ejemplo del 1 al 10.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-8', title: 'Indirección ${!var} (y por qué ${${nvar}} es erróneo)', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '<code>hola=3; nvar=hola</code>. ¿Qué escribe <code>echo ${hola} ${nvar} ${!nvar}</code>?', o: ['3 hola 3', '3 hola hola', '3 hola nvar', '3 3 3'], a: 0 },
 { k: 'learn', h: 'Una variable que guarda el nombre de otra', b: `
<p>La <b>indirección</b> permite acceder al contenido de una variable <b>cuyo nombre está guardado en otra variable</b>. Se escribe con <code>!</code> dentro de las llaves:</p>
<pre class="code">$ hola=3
$ nvar=hola
$ echo \${hola} \${nvar} \${!nvar}
3 hola 3</pre>
<ul><li><code>\${nvar}</code> es el contenido de nvar: el texto <code>hola</code>.</li>
<li><code>\${!nvar}</code> es el contenido de <b>la variable cuyo nombre está en nvar</b>: el de <code>hola</code>, que vale 3.</li></ul>
<div class="analogy"><b>Como una nota en un cajón</b>nvar es un cajón con una nota que dice «mira en el cajón hola». <code>\${nvar}</code> te da la nota; <code>\${!nvar}</code> va al cajón que indica la nota y te da lo que hay dentro.</div>` },
 { k: 'learn', h: '${${nvar}} no existe', b: `
<p>Parece lógico anidar las llaves, pero es un error. En su lugar se usa la indirección:</p>
<pre class="code">$ echo \${\${nvar}}
bash: \${\${nvar}}: sustitución errónea</pre>
<p>La indirección es de <b>un solo nivel</b>: con <code>a=b; b=c; c=hola</code>, <code>\${!a}</code> vale <code>c</code> (el contenido de b), no hola.</p>
<p>Sirve, por ejemplo, para recorrer variables con nombres numerados:</p>
<pre class="code">n1=lunes; n2=martes; n3=miércoles
for i in 1 2 3
do
    v="n\${i}"            # el nombre: n1, n2, n3
    echo "\${!v}"         # su contenido
done</pre>` },
 { k: 'demo', h: 'Indirección', setup: {}, cmds: ['hola=3', 'nvar=hola', 'echo ${hola} ${nvar} ${!nvar}', 'echo ${${nvar}}', 'nvar=HOME', 'echo ${!nvar}', 'n1=lunes; n2=martes; n3=miércoles', 'for i in 1 2 3; do v="n${i}"; echo "${!v}"; done'], notes: ['', 'nvar guarda el nombre de la variable.', 'El ejemplo de la práctica.', 'Anidar llaves es un error.', 'Ahora nvar apunta a HOME.', 'El contenido de HOME.', '', 'Construir el nombre y leerlo con ${!v}.'] },
 { k: 'trap', b: 'El <code>!</code> va <b>dentro</b> de las llaves. <code>$!nvar</code> no es una indirección: <code>$!</code> es otra variable especial (el PID del último proceso en segundo plano), así que bash escribe ese PID (o nada) seguido del texto <code>nvar</code>.' },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>echo ${${nvar}}</code>?', o: ['Un error: sustitución errónea', 'El valor de la variable cuyo nombre está en nvar', 'El texto ${nvar}', 'Una línea vacía'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>a=b; b=c; c=hola</code>. ¿Qué escribe <code>echo ${!a}</code>?', o: ['c', 'hola', 'b', 'a'], a: 0, e: '<p>La indirección es de un nivel: ${!a} es el contenido de la variable llamada b, que vale c.</p>' },
 { k: 'q', type: 'fill', q: 'Completa para escribir el contenido de la variable cuyo nombre está en <code>nombre</code>.', blanks: [{ l: 'echo ${___nombre}', a: ['!'], s: '!' }] },
 { k: 'term', task: 'Crea <code>color=verde</code> y <code>nombre=color</code>, y escribe <code>verde</code> usando una <b>indirección</b> a través de la variable <code>nombre</code>.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{!nombre\\}', l: 'Has usado ${!nombre}' }, { t: 'out', re: '^verde$', l: 'Ha escrito verde' }], hint: 'echo ${!nombre}', sol: ['color=verde', 'nombre=color', 'echo ${!nombre}'] },
 { k: 'recap', points: ['${!nvar}: contenido de la variable cuyo nombre está en nvar.', 'hola=3; nvar=hola → ${hola} ${nvar} ${!nvar} = 3 hola 3.', '${${nvar}} → bash: sustitución errónea.', 'Es de un solo nivel.', '$!nvar no es indirección: $! es el PID del último proceso en segundo plano.'], feyn: 'Explica la diferencia entre ${nvar} y ${!nvar}.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-9', title: 'Indirección y parámetros posicionales: ${!i}, ${!#} y el script de copiar', min: 12, steps: [
 { k: 'predict', type: 'mc', q: 'En el parámetro posicional 2 llega <code>fconde</code>. ¿Qué escribe <code>i=2; echo ${2} ${i} ${!i}</code>?', o: ['fconde 2 fconde', 'fconde 2 2', '2 2 fconde', 'fconde i fconde'], a: 0 },
 { k: 'learn', h: '${!i} y ${!#}', b: `
<p>La indirección también funciona con los <b>parámetros posicionales</b>: si <code>i</code> vale 2, <code>\${!i}</code> es <code>\${2}</code>.</p>
<pre class="code">i=2
echo \${2} \${i} \${!i}     # fconde 2 fconde</pre>
<p>Así se puede recorrer con un bucle <b>una parte</b> de los argumentos, cosa que <code>for a in "\${@}"</code> no permite. Y como <code>\${#}</code> es el <b>número</b> de argumentos, <code>\${!#}</code> es el <b>valor del último</b>:</p>
<div class="tbl"><table><tr><th>Con <code>./s a b c</code></th><th>Valor</th></tr>
<tr><td><code>\${#}</code></td><td>3 (cuántos hay)</td></tr>
<tr><td><code>\${!#}</code></td><td>c (el último)</td></tr>
<tr><td><code>\${!i}</code> con i=1</td><td>a</td></tr>
<tr><td><code>$(( \${#}-1 ))</code></td><td>2 (todos menos el último)</td></tr></table></div>` },
 { k: 'learn', h: 'Copiar los n-1 primeros en el último', b: `
<p>El script recibe 2 argumentos como mínimo; el último es un directorio y los primeros, archivos o directorios que se copian en él. Versión de la práctica sin anidamientos:</p>
<pre class="code">#!/bin/bash
if [ \${#} -lt 2 ]
then
    echo "Error. Se deben dar mínimo dos argumentos." &gt;&amp;2
    exit 1
fi
if [ ! -d "\${!#}" ]                     # 1
then
    echo "Error. El último debe ser directorio." &gt;&amp;2
    exit 2
fi
i=1
while [ \${i} -le $(( \${#}-1 )) ]       # 2
do
    if [ -e "\${!i}" ]                   # 3
    then
        cp -r "\${!i}" "\${!#}"           # 4
    fi
    i=$(( \${i} + 1 ))                   # 5
done</pre>
<ol><li>¿El último argumento es un directorio? Hace falta la indirección: no interesa su número, sino su valor.</li>
<li>Se recorren los n-1 primeros argumentos.</li>
<li>¿Existe el i-ésimo argumento? Otra vez indirección.</li>
<li>Se copia en el último; <code>-r</code> porque puede ser un directorio.</li>
<li>Se incrementa i: sin esto, el bucle sería infinito.</li></ol>` },
 { k: 'demo', h: 'copia.sh con un nombre con espacios', setup: { mk: [['notas.txt', 'f', 0o644, 'apuntes\n'], ['mi foto.jpg', 'f', 0o644, 'jpg\n'], ['docs', 'd', 0o755], ['docs/tema1.txt', 'f', 0o644, 'tema 1\n'], ['dest', 'd', 0o755], ['dest2', 'd', 0o755], ['copia.sh', 'f', 0o755, '#!/bin/bash\nif [ ${#} -lt 2 ]\nthen\n    echo "Error. Se deben dar mínimo dos argumentos." >&2\n    exit 1\nfi\nif [ ! -d "${!#}" ] # 1\nthen\n    echo "Error. El último debe ser directorio." >&2\n    exit 2\nfi\ni=1\nwhile [ ${i} -le $(( ${#}-1 )) ] # 2\ndo\n    if [ -e "${!i}" ] # 3\n    then\n        cp -r "${!i}" "${!#}" # 4\n    fi\n    i=$(( ${i} + 1 )) # 5\ndone\n'], ['copiamala.sh', 'f', 0o755, '#!/bin/bash\ni=1\nwhile [ ${i} -le $(( $# - 1 )) ]\ndo\n    if [ -e ${!i} ]; then\n        cp -r ${!i} ${!#}\n    fi\n    i=$(( i + 1 ))\ndone\n']] }, cmds: ['set -- a fconde', 'i=2; echo ${2} ${i} ${!i}', 'set -- x y z; echo ${#} ${!#}', './copia.sh notas.txt "mi foto.jpg" docs noexiste dest', 'ls dest', './copia.sh notas.txt; echo $?', './copia.sh notas.txt notas.txt; echo $?', './copiamala.sh notas.txt "mi foto.jpg" dest2', 'ls dest2'], notes: ['set -- da valor a los parámetros posicionales en la terminal.', 'El ejemplo de la práctica.', 'Tres argumentos; el último es z.', 'noexiste se salta porque no pasa el -e.', 'Se han copiado los tres que existían.', 'Un solo argumento: error y código 1.', 'El último no es un directorio: código 2.', 'Sin comillas, «mi foto.jpg» se parte en dos palabras.', 'Sólo se ha copiado notas.txt.'] },
 { k: 'trap', b: 'Si copias este script <b>sin comillas</b> (<code>[ ! -d ${!#} ]</code>, <code>[ -e ${!i} ]</code>, <code>cp -r ${!i} ${!#}</code>) y sacas los errores por la salida estándar (sin <code>&gt;&amp;2</code>), falla con un nombre con espacios, como <code>"mi foto.jpg"</code>. Entrecomilla <code>"${!i}"</code> y <code>"${!#}"</code> y manda los errores a <code>&gt;&amp;2</code>: hazlo así en el examen.' },
 { k: 'q', type: 'mc', q: 'Un script se ejecuta con <code>./s uno dos tres</code>. ¿Qué escribe <code>echo ${#} ${!#}</code>?', o: ['3 tres', 'tres 3', '3 3', '3 uno'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa la condición que recorre los n-1 primeros argumentos.', blanks: [{ l: 'while [ ${i} -le $(( ${#}___1 )) ]', a: ['-'], s: '-' }, { l: 'cp -r "${___i}" "${!#}"', a: ['!'], s: '!' }] },
 { k: 'q', type: 'mc', q: '¿Por qué se escribe <code>"${!i}"</code> entre comillas en el script de copiar?', o: ['Para que un nombre con espacios llegue como un solo argumento', 'Porque sin comillas la indirección no funciona', 'Para que cp copie directorios', 'No hace falta: es igual con o sin comillas'], a: 0 },
 { k: 'term', task: 'Crea <code>ultimo.sh</code> (con shebang) que escriba sólo su <b>último argumento</b> usando <code>${!#}</code>. Hazlo ejecutable y pruébalo con <code>uno dos tres</code>.', setup: {}, checks: [{ t: 'data', p: 'ultimo.sh', re: '^#!\\s*/(usr/)?bin/bash', l: 'Tiene shebang' }, { t: 'data', p: 'ultimo.sh', re: '\\$\\{!#\\}', l: 'Usa ${!#}' }, { t: 'out', re: '^tres$', l: 'Con uno dos tres escribe tres' }], hint: "echo 'echo \"${!#}\"' >> ultimo.sh", sol: ["echo '#!/bin/bash' > ultimo.sh", "echo 'echo \"${!#}\"' >> ultimo.sh", 'chmod +x ultimo.sh', './ultimo.sh uno dos tres'] },
 { k: 'term', task: 'Crea <code>numera.sh</code> que, con un <code>while</code> y <code>${!i}</code>, escriba cada argumento precedido de su número y dos puntos (<code>1: rojo</code>). Hazlo ejecutable y pruébalo con <code>rojo verde</code>.', setup: {}, checks: [{ t: 'data', p: 'numera.sh', re: 'while ', l: 'Usa un while' }, { t: 'data', p: 'numera.sh', re: '\\$\\{!i\\}', l: 'Usa ${!i}' }, { t: 'out', re: '^1: rojo\\n2: verde$', l: 'Escribe 1: rojo y 2: verde' }], hint: 'i=1; while [ ${i} -le ${#} ]; do echo "${i}: ${!i}"; i=$(( i + 1 )); done', sol: ["echo '#!/bin/bash' > numera.sh", "echo 'i=1' >> numera.sh", "echo 'while [ ${i} -le ${#} ]; do echo \"${i}: ${!i}\"; i=$(( i + 1 )); done' >> numera.sh", 'chmod +x numera.sh', './numera.sh rojo verde'] },
 { k: 'recap', points: ['${!i}: el parámetro posicional cuyo número está en i.', '${#} = cuántos argumentos; ${!#} = el último.', 'Recorrer los n-1 primeros: while [ ${i} -le $(( ${#}-1 )) ].', 'Comillas en "${!i}" y "${!#}", errores con >&2, exit 1 y exit 2.', 'Sin comillas falla con espacios.'], feyn: 'Explica por qué el script de copiar necesita la indirección en ${!#}.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-10', title: 'Leer archivos línea a línea: while read, IFS= read -r, < <( ) y la tubería', min: 12, steps: [
 { k: 'predict', type: 'mc', q: 'En un directorio con 3 ficheros: <code>n=0; ls | while read f; do n=$(( n+1 )); done; echo ${n}</code>. ¿Qué escribe?', o: ['0', '3', '1', 'Un error'], a: 0 },
 { k: 'learn', h: 'while read variable … done < archivo', b: `
<p>Uno de los usos más potentes de <code>while</code> es <b>leer un archivo línea a línea</b>:</p>
<pre class="code">while read variable
do
    # Cuerpo del bucle
done &lt; archivo</pre>
<p>Hay <b>tantas vueltas como líneas</b>. En cada una, <code>read</code> guarda la línea en la variable; cuando ya no quedan líneas, <code>read</code> falla (código distinto de 0) y el bucle termina. La redirección <code>&lt;</code> va <b>detrás del done</b>: afecta a todo el bucle.</p>
<pre class="code">while read linea
do
    echo \${linea}
done &lt; "\${1}"           # escribe el archivo que se pasa como argumento</pre>
<p>Con <b>varias variables</b>, <code>read</code> parte la línea por el IFS y la <b>última recibe el resto</b>. Con <code>IFS=:</code> se trocea /etc/passwd:</p>
<pre class="code">while IFS=: read -r usuario x uid resto
do
    echo "\${usuario} tiene UID \${uid}"
done &lt; /etc/passwd</pre>` },
 { k: 'learn', h: 'Las limitaciones del read básico', b: `
<p>La práctica avisa: <code>while read linea</code> <b>pierde los espacios del principio y del final</b> de cada línea, <b>descarta las barras invertidas</b> y <b>no procesa la última línea</b> si no acaba en salto de línea. Además, <code>echo \${linea}</code> sin comillas junta varios espacios seguidos en uno.</p>
<pre class="code">$ printf '  dos espacios\\nuna barra \\\\t aquí\\n' &gt; datos
$ while read linea; do echo "[$linea]"; done &lt; datos
[dos espacios]
[una barra t aquí]
$ while IFS= read -r linea; do echo "[$linea]"; done &lt; datos
[  dos espacios]
[una barra \\t aquí]</pre>
<ul><li><code>IFS=</code> (sin nada detrás del =): separador vacío; read no quita los espacios. Escrito <b>delante de read</b>, sólo afecta a esa orden.</li>
<li><code>read -r</code>: la <code>\\</code> no se trata de forma especial.</li>
<li><code>|| [ -n "$linea" ]</code>: procesa también una última línea sin salto de línea.</li></ul>
<div class="key"><b>La forma robusta</b><code>while IFS= read -r linea || [ -n "\${linea}" ]</code> … <code>done &lt; archivo</code>, y la variable siempre entre comillas: <code>"\${linea}"</code>.</div>` },
 { k: 'learn', h: 'La salida de una orden: < <( ) frente a la tubería', b: `
<p>Para recorrer la salida de una orden se usa la <b>sustitución de procesos</b> <code>&lt; &lt;( orden )</code> (hay un espacio entre los dos <code>&lt;</code>):</p>
<pre class="code">while IFS= read -r archivo
do
    echo "Archivo: $archivo"
done &lt; &lt;(ls)</pre>
<p>La tubería <code>ls | while …</code> también recorre las líneas, pero el bucle se ejecuta en un <b>subintérprete</b> y los cambios de sus variables <b>se pierden</b> al terminar:</p>
<pre class="code">~/prueba$ touch a "b c" d
~/prueba$ n=0
~/prueba$ ls | while IFS= read -r f; do n=$(( n+1 )); done
~/prueba$ echo \${n}
0
~/prueba$ n=0
~/prueba$ while IFS= read -r f; do n=$(( n+1 )); done &lt; &lt;(ls)
~/prueba$ echo \${n}
3</pre>
<p>Otra forma que funciona en el propio intérprete: <code>done &lt;&lt;&lt; "$(ls)"</code>.</p>` },
 { k: 'demo', h: 'read básico frente a IFS= read -r', setup: {}, cmds: ["printf '  dos espacios\\nuna barra \\\\t aquí\\n' > datos", 'cat datos', 'while read linea; do echo "[$linea]"; done < datos', 'while IFS= read -r linea; do echo "[$linea]"; done < datos', "printf 'uno\\ndos' > sinfin", 'while read l; do echo "${l}"; done < sinfin', 'while IFS= read -r l || [ -n "${l}" ]; do echo "${l}"; done < sinfin'], notes: ['La primera línea empieza por dos espacios; la segunda tiene una barra invertida.', '', 'Se pierden los espacios y la barra.', 'Se conserva todo.', 'La última línea no acaba en salto de línea.', 'El read básico pierde «dos».', 'Con || [ -n ] también sale.'] },
 { k: 'demo', h: 'La tubería pierde la variable', setup: { mk: [['prueba', 'd', 0o755], ['prueba/a', 'f', 0o644, ''], ['prueba/b c', 'f', 0o644, ''], ['prueba/d', 'f', 0o644, '']] }, cmds: ['cd prueba', 'n=0', 'ls | while IFS= read -r f; do n=$(( n+1 )); done', 'echo ${n}', 'n=0', 'while IFS= read -r f; do n=$(( n+1 )); done < <(ls)', 'echo ${n}', 'while IFS= read -r archivo; do echo "Archivo: ${archivo}"; done < <(ls)'], notes: ['Tres ficheros, uno con espacio.', '', 'El bucle va en un subintérprete…', '…y n sigue valiendo 0.', '', 'Con < <( ) el bucle va en el propio intérprete.', 'Ahora 3.', '«b c» llega entero: una línea por fichero.'] },
 { k: 'trap', b: 'No basta con saber la forma <code>IFS= read -r</code>: hay que conocer las limitaciones del <code>while read</code> básico (pierde los espacios del principio y del final, las <code>\\</code> y la última línea si no acaba en salto de línea) y saber que <code>ls | while …</code> pierde las variables porque se ejecuta en un subintérprete. Es pregunta típica.' },
 { k: 'q', type: 'mc', q: 'El archivo <code>datos</code> tiene la línea <code>   hola</code> (tres espacios delante). ¿Qué escribe <code>while read l; do echo "[$l]"; done < datos</code>?', o: ['[hola]', '[   hola]', '[ hola]', '[]'], a: 0 },
 { k: 'q', type: 'multi', q: '¿Qué hace cada parte de <code>while IFS= read -r linea || [ -n "$linea" ]</code>? Marca las afirmaciones correctas.', o: ['IFS= evita que se quiten los espacios del principio y del final', '-r evita que la barra invertida se trate de forma especial', '|| [ -n "$linea" ] procesa una última línea sin salto de línea', 'IFS= cambia IFS para el resto del guion', '-r lee el archivo al revés'], a: [0, 1, 2] },
 { k: 'term', task: 'Cuenta las líneas de <code>lista.txt</code> con un bucle <code>while read</code> que incremente la variable <code>n</code>, y escribe n.', setup: { mk: [['lista.txt', 'f', 0o644, 'pan\nleche\nhuevos de corral\nfruta\n']] }, checks: [{ t: 'cmd', re: 'while .*read ', l: 'Has usado while read' }, { t: 'cmd', re: 'done\\s*<\\s*"?lista\\.txt', l: 'Has redirigido lista.txt al bucle' }, { t: 'out', re: '^4$', l: 'Ha escrito 4' }], hint: 'n=0; while IFS= read -r l; do n=$(( n+1 )); done < lista.txt; echo ${n}', sol: ['n=0; while IFS= read -r l; do n=$(( n+1 )); done < lista.txt', 'echo ${n}'] },
 { k: 'term', task: 'Cuenta los ficheros de la carpeta <code>fotos</code> recorriendo la salida de <code>ls fotos</code> con <code>while read</code> y <b>sustitución de procesos</b> (no tubería), y escribe el total.', setup: { mk: [['fotos', 'd', 0o755], ['fotos/playa.jpg', 'f', 0o644, ''], ['fotos/mi perro.jpg', 'f', 0o644, ''], ['fotos/nieve.png', 'f', 0o644, '']] }, checks: [{ t: 'cmd', re: '<\\s*<\\(\\s*ls', l: 'Has usado < <(ls …)' }, { t: 'out', re: '^3$', l: 'Ha escrito 3' }], hint: 'n=0; while IFS= read -r f; do n=$(( n+1 )); done < <(ls fotos); echo ${n}', sol: ['n=0; while IFS= read -r f; do n=$(( n+1 )); done < <(ls fotos)', 'echo ${n}'] },
 { k: 'recap', points: ['while read v; do …; done < archivo: una vuelta por línea.', 'El read básico pierde espacios iniciales/finales, las \\ y la última línea sin salto.', 'Forma robusta: while IFS= read -r l || [ -n "${l}" ] y "${l}" entre comillas.', 'IFS=: read -r a b resto: varias variables; la última recibe el resto.', 'orden | while: subintérprete, las variables se pierden; done < <(orden) las conserva.'], feyn: 'Explica por qué ls | while da 0 y < <(ls) da 3.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l10-11', title: 'El filtro cut y /etc/passwd (script existe.sh)', min: 10, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>echo "aa:bb:cc:dd" | cut -d: -f3</code>?', o: ['cc', 'aa:bb:cc', 'cc:dd', 'bb'], a: 0 },
 { k: 'learn', h: 'Campos con -d y -f', b: `
<p><code>cut</code> toma cada línea y la divide en <b>campos</b> según el carácter separador que se le indica:</p>
<ul><li><code>-d</code> (<i>delimiter</i>): el separador. Si no se indica, es el <b>tabulador</b>. <code>cut</code> <b>no tiene en cuenta IFS</b>.</li>
<li><code>-f</code> (<i>fields</i>): el campo o campos que interesan.</li></ul>
<div class="tbl"><table><tr><th>Orden</th><th>Salida</th></tr>
<tr><td><code>echo "aa:bb:cc:dd" | cut -d: -f3</code></td><td>cc</td></tr>
<tr><td><code>echo "aa:bb:cc:dd" | cut -d: -f1,3</code></td><td>aa:cc (campos 1 y 3, con el separador)</td></tr>
<tr><td><code>echo "aa:bb:cc:dd" | cut -d: -f2-4</code></td><td>bb:cc:dd (del 2 al 4, ambos incluidos)</td></tr>
<tr><td><code>echo "aa  bb" | cut -d" " -f2</code></td><td>una línea vacía</td></tr></table></div>
<div class="key"><b>Cada separador delimita un campo</b>Con dos espacios seguidos hay un campo vacío entre ellos: por eso <code>-f2</code> de «aa␣␣bb» sale vacío. cut no junta separadores repetidos.</div>
<p>En <code>/etc/passwd</code> hay una línea por usuario con 7 campos separados por <code>:</code>:</p>
<pre class="code">alumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash
  1    2   3    4      5          6           7
login     UID  GID   GECOS     directorio    shell</pre>` },
 { k: 'learn', h: 'existe.sh: ¿existe este usuario?', b: `
<pre class="code">#!/bin/bash
# Descripción: Comprueba si existe o no un usuario
#              analizando el archivo /etc/passwd
if [ \${#} -ne 1 ]
then
    echo "Error. Hay que escribir un argumento." &gt;&amp;2
    exit 1
fi
while IFS= read -r linea                          # 2
do
    usuario=$(echo "\${linea}" | cut -d: -f1)     # 3
    if [ "\${1}" = "\${usuario}" ]                 # 4
    then
        echo "El usuario \${1} existe"
        exit 0
    fi
done &lt; /etc/passwd                                # 1
echo "El usuario \${1} no existe"                  # 5
exit 2</pre>
<ol><li>La entrada del bucle es <code>/etc/passwd</code>.</li>
<li>Cada línea se lee en <code>linea</code>.</li>
<li><code>cut</code> saca el primer campo: el nombre de usuario.</li>
<li>Si coincide, el usuario existe y el script termina con <code>exit 0</code>.</li>
<li>Si se acaba el archivo sin coincidencias, no existe: <code>exit 2</code>.</li></ol>
<pre class="code">$ ./existe.sh alumno
El usuario alumno existe
$ ./existe.sh nadie
El usuario nadie no existe
$ echo $?
2</pre>` },
 { k: 'demo', h: 'cut y existe.sh', setup: { mk: [['existe.sh', 'f', 0o755, '#!/bin/bash\n# Descripción: Comprueba si existe o no un usuario\n#              analizando el archivo /etc/passwd\nif [ ${#} -ne 1 ]\nthen\n    echo "Error. Hay que escribir un argumento." >&2\n    exit 1\nfi\nwhile IFS= read -r linea # 2\ndo\n    usuario=$(echo "${linea}" | cut -d: -f1) # 3\n    if [ "${1}" = "${usuario}" ] # 4\n    then\n        echo "El usuario ${1} existe"\n        exit 0\n    fi\ndone < /etc/passwd # 1\necho "El usuario ${1} no existe" # 5\nexit 2\n']] }, cmds: ['echo "aa:bb:cc:dd" | cut -d: -f3', 'echo "aa:bb:cc:dd" | cut -d: -f1,3', 'echo "aa:bb:cc:dd" | cut -d: -f2-4', 'echo "aa  bb" | cut -d" " -f2', 'grep "^alumno:" /etc/passwd | cut -d: -f3,7', './existe.sh alumno', './existe.sh nadie', 'echo $?', './existe.sh; echo $?'], notes: ['El tercer campo.', 'Campos 1 y 3.', 'Del 2 al 4.', 'Dos espacios: el campo 2 está vacío.', 'UID y shell de alumno.', 'Existe: exit 0.', 'No existe…', '…código 2.', 'Sin argumentos: error y código 1.'] },
 { k: 'trap', b: 'existe.sh termina con <b><code>exit 2</code></b> y el mensaje <b>«El usuario X no existe»</b> (no con <code>exit 3</code> ni con otro mensaje), y el ejemplo comprueba con <code>echo $?</code> que sale <b>2</b>.' },
 { k: 'q', type: 'match', q: 'Con <code>echo "aa:bb:cc:dd" | cut -d: …</code>, empareja cada opción con su salida.', pairs: [['-f3', 'cc'], ['-f1,3', 'aa:cc'], ['-f2-4', 'bb:cc:dd'], ['-f4', 'dd']] },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>./existe.sh nadie; echo $?</code> con el script de la práctica (nadie no es un usuario)?', o: ['El usuario nadie no existe y después 2', 'El usuario nadie no existe y después 1', 'El usuario nadie no existe y después 3', 'Sólo 0'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que saca de <code>/etc/passwd</code> el <b>nombre de usuario y el UID</b> (campos 1 y 3) de todos los usuarios.', a: ['cut -d ?["\']?:["\']? -f ?1,3 /etc/passwd', 'cut -f ?1,3 -d ?["\']?:["\']? /etc/passwd'], s: 'cut -d: -f1,3 /etc/passwd' },
 { k: 'term', task: 'Escribe el <b>shell</b> (campo 7) del usuario <code>alumno</code>: busca su línea en <code>/etc/passwd</code> con <code>grep</code> y saca el campo con <code>cut</code>.', setup: {}, checks: [{ t: 'cmd', re: 'cut -d ?["\']?:["\']? -f ?7', l: 'Has usado cut -d: -f7' }, { t: 'out', re: '^/bin/bash$', l: 'Ha escrito /bin/bash' }], hint: 'grep "^alumno:" /etc/passwd | cut -d: -f7', sol: ['grep "^alumno:" /etc/passwd | cut -d: -f7'] },
 { k: 'term', task: '<code>existe.sh</code> (el de la práctica) ya está en tu carpeta. Ejecútalo con un usuario que <b>no exista</b> y después muestra su <b>código de terminación</b>.', setup: { mk: [['existe.sh', 'f', 0o755, '#!/bin/bash\nif [ ${#} -ne 1 ]\nthen\n    echo "Error. Hay que escribir un argumento." >&2\n    exit 1\nfi\nwhile IFS= read -r linea\ndo\n    usuario=$(echo "${linea}" | cut -d: -f1)\n    if [ "${1}" = "${usuario}" ]\n    then\n        echo "El usuario ${1} existe"\n        exit 0\n    fi\ndone < /etc/passwd\necho "El usuario ${1} no existe"\nexit 2\n']] }, checks: [{ t: 'out', re: '^El usuario \\S+ no existe$', l: 'Dice que el usuario no existe' }, { t: 'cmd', re: '^echo \\$\\{?\\?\\}?$', l: 'Has mostrado $?' }, { t: 'out', re: '^2$', l: 'El código es 2' }], hint: './existe.sh pepe y luego echo $?', sol: ['./existe.sh pepe', 'echo $?'] },
 { k: 'term', task: 'Recorre <code>/etc/passwd</code> con <code>while IFS=: read -r</code> repartiendo cada línea en <b>varias variables</b> y escribe el nombre de los usuarios cuyo shell (campo 7) es <code>/bin/bash</code>.', setup: {}, checks: [{ t: 'cmd', re: 'while IFS=["\']?:["\']? read', l: 'Has usado while IFS=: read' }, { t: 'cmd', re: 'done\\s*<\\s*/etc/passwd', l: 'Has leído /etc/passwd' }, { t: 'out', re: '^root\\nalumno\\nalumno2$', l: 'Salen root, alumno y alumno2' }], hint: 'while IFS=: read -r u x uid gid gecos home sh; do [ "${sh}" = /bin/bash ] && echo "${u}"; done < /etc/passwd', sol: ['while IFS=: read -r u x uid gid gecos home sh; do [ "${sh}" = /bin/bash ] && echo "${u}"; done < /etc/passwd'] },
 { k: 'recap', points: ['cut -d: -f3 → un campo; -f1,3 → varios (aa:cc); -f2-4 → rango (bb:cc:dd).', 'Sin -d, el separador es el tabulador; cut no usa IFS.', 'Separadores repetidos = campos vacíos.', '/etc/passwd: login:x:UID:GID:GECOS:directorio:shell.', 'existe.sh: while IFS= read -r … done < /etc/passwd, cut -d: -f1, exit 0 / exit 2 (exit 1 sin argumento).'], feyn: 'Explica cómo existe.sh decide que un usuario no existe y qué código devuelve.' }
]}
],
bossQs: [
 { id: 'u10b1', ref: 'l10-1', q: '¿Qué escribe <code>r=1+2; echo ${r}</code>?', o: ['1+2', '3', '12', 'Nada'], a: 0 },
 { id: 'u10b2', ref: 'l10-1', q: '<code>a=4</code>. ¿Qué escribe <code>echo $(( a * 3 ))</code>?', o: ['12', 'a * 3', '4 * 3', 'Un error: falta el $ de a'], a: 0 },
 { id: 'u10b3', ref: 'l10-2', q: '¿Qué escribe <code>echo $(( 1 / 3 ))</code>?', o: ['0', '0.33', '0,33', '1'], a: 0 },
 { id: 'u10b4', ref: 'l10-2', q: '¿Qué escribe <code>echo $(( -7 / 2 ))</code>?', o: ['-3', '-4', '-3.5', '3'], a: 0 },
 { id: 'u10b5', ref: 'l10-2', q: '¿Qué ocurre con <code>echo $(( 08 + 1 ))</code>?', o: ['Da error: 08 se lee en octal y 8 no es una cifra octal', 'Escribe 9', 'Escribe 09', 'Escribe 1'], a: 0 },
 { id: 'u10b6', ref: 'l10-2', q: '¿Qué escribe <code>echo $(( 10#08 + 1 ))</code>?', o: ['9', '81', 'Un error', '17'], a: 0 },
 { id: 'u10b7', ref: 'l10-3', q: '¿Qué escribe <code>echo $(( ~5 ))</code>?', o: ['-6', '-5', '2', '250'], a: 0 },
 { id: 'u10b8', ref: 'l10-3', q: '¿Qué escribe <code>echo $(( 2 << 2 ))</code>?', o: ['8', '4', '22', '16'], a: 0 },
 { id: 'u10b9', ref: 'l10-3', q: '¿Qué operador calcula la potencia en bash?', o: ['**', '^', 'pow', '^^'], a: 0 },
 { id: 'u10b10', ref: 'l10-4', q: '¿Qué escribe <code>(( 0 )); echo $?</code>?', o: ['1', '0', 'false', 'Nada'], a: 0 },
 { id: 'u10b11', ref: 'l10-4', q: '<code>i=5</code>. ¿Qué escribe <code>echo $(( i++ )) ${i}</code>?', o: ['5 6', '6 6', '5 5', '6 7'], a: 0 },
 { id: 'u10b12', ref: 'l10-5', q: '¿Qué escribe <code>./segundos.sh 90061</code>?', o: ['1 1 1 1', '0 25 1 1', '1 1 1 0', '1 0 61 1'], a: 0 },
 { id: 'u10b13', ref: 'l10-6', q: '¿Cuántas veces se ejecuta el cuerpo de <code>i=1; while [ ${i} -le 10 ]; do echo ${i}; done</code>?', o: ['Infinitas: i nunca cambia', '10', '9', '0'], a: 0 },
 { id: 'u10b14', ref: 'l10-7', q: '¿Qué cabecera de until equivale a <code>while [ ${i} -le 10 ]</code>?', o: ['until [ ${i} -gt 10 ]', 'until [ ${i} -le 10 ]', 'until [ ${i} -lt 10 ]', 'until [ ${i} -eq 10 ]'], a: 0 },
 { id: 'u10b15', ref: 'l10-8', q: '<code>hola=3; nvar=hola</code>. ¿Qué escribe <code>echo ${hola} ${nvar} ${!nvar}</code>?', o: ['3 hola 3', '3 hola hola', '3 3 3', 'Un error: sustitución errónea'], a: 0 },
 { id: 'u10b16', ref: 'l10-9', q: 'Con <code>./s a b c</code>, ¿qué vale <code>${!#}</code>?', o: ['c', '3', 'a', '#'], a: 0 },
 { id: 'u10b17', ref: 'l10-9', q: 'En el script de copiar, ¿qué condición recorre los n-1 primeros argumentos?', o: ['while [ ${i} -le $(( ${#}-1 )) ]', 'while [ ${i} -le ${#} ]', 'while [ ${i} -lt ${!#} ]', 'while [ ${!i} -le ${#} ]'], a: 0 },
 { id: 'u10b18', ref: 'l10-10', q: 'En un directorio con 3 ficheros, <code>n=0; ls | while read f; do n=$(( n+1 )); done; echo ${n}</code> escribe…', o: ['0, porque el bucle va en un subintérprete', '3', '1', 'Un error'], a: 0 },
 { id: 'u10b19', ref: 'l10-10', q: '¿Qué forma de leer conserva los espacios del principio y las barras invertidas?', o: ['while IFS= read -r linea', 'while read linea', 'while read -n linea', 'for linea in $(cat f)'], a: 0 },
 { id: 'u10b20', ref: 'l10-11', q: '¿Qué escribe <code>echo "aa:bb:cc:dd" | cut -d: -f2-4</code>?', o: ['bb:cc:dd', 'bb dd', 'aa:bb:cc:dd', 'bb:dd'], a: 0 }
],
practice: [
 { id: 'u10p1', ref: 'l10-1', type: 'mc', q: '¿Cómo se llama en <code>man bash</code> el mecanismo <code>$(( expresión ))</code>?', o: ['Arithmetic Expansion (expansión aritmética)', 'Command Substitution', 'Process Substitution', 'Brace Expansion'], a: 0 },
 { id: 'u10p2', ref: 'l10-1', type: 'tf', q: '<code>resultado=1+2</code> guarda el número 3.', a: false, e: '<p>Guarda la cadena «1+2»: para bash todo es texto mientras no se pida una sustitución aritmética.</p>' },
 { id: 'u10p3', ref: 'l10-1', type: 'mc', q: '<code>x=7</code>. ¿Qué escribe <code>echo $(( x + ${x} ))</code>?', o: ['14', 'x + 7', '77', 'Un error'], a: 0 },
 { id: 'u10p4', ref: 'l10-1', type: 'mc', q: '¿Qué escribe <code>echo $(( nada + 1 ))</code> si <code>nada</code> no está definida?', o: ['1', 'Un error', 'nada + 1', '0'], a: 0 },
 { id: 'u10p5', ref: 'l10-2', type: 'mc', q: '¿Qué escribe <code>echo $(( 17 % 5 ))</code>?', o: ['2', '3', '3.4', '85'], a: 0 },
 { id: 'u10p6', ref: 'l10-2', type: 'mc', q: '¿Qué escribe <code>echo $(( (2 + 3) * 4 ))</code>?', o: ['20', '14', '24', '9'], a: 0 },
 { id: 'u10p7', ref: 'l10-2', type: 'match', q: 'Empareja cada expresión con lo que ocurre.', pairs: [['$(( 3.5 + 1 ))', 'error: operador aritmético no válido'], ['$(( 5 / 0 ))', 'error: división por cero'], ['$(( 08 + 1 ))', 'error: valor demasiado grande para la base'], ['$(( 010 + 1 ))', '9'], ['$(( 7 / 2 ))', '3']] },
 { id: 'u10p8', ref: 'l10-2', type: 'fill', q: 'La variable <code>hora</code> vale <code>08</code>. Completa para sumarle 1 sin error.', blanks: [{ l: 'echo $(( ___${hora} + 1 ))', a: ['10#'], s: '10#' }] },
 { id: 'u10p9', ref: 'l10-2', type: 'tf', q: 'En bash, <code>$(( 7 / 2 ))</code> redondea al entero más cercano y vale 4.', a: false, e: '<p>La división es entera y trunca hacia cero: 7/2 = 3 y -7/2 = -3.</p>' },
 { id: 'u10p10', ref: 'l10-2', type: 'cmd', q: 'Escribe la orden que muestra el <b>resto</b> de dividir la variable <code>n</code> entre 2.', a: ['echo "?\\$\\(\\( ?\\$?\\{?n\\}? ?% ?2 ?\\)\\)"?'], s: 'echo $(( n % 2 ))' },
 { id: 'u10p11', ref: 'l10-3', type: 'mc', q: '¿Qué escribe <code>echo $(( 6 & 3 ))</code>?', o: ['2', '7', '5', '9'], a: 0 },
 { id: 'u10p12', ref: 'l10-3', type: 'mc', q: '¿Qué escribe <code>echo $(( 6 ^ 3 ))</code>?', o: ['5', '216', '7', '2'], a: 0 },
 { id: 'u10p13', ref: 'l10-3', type: 'mc', q: '¿Qué escribe <code>echo $(( 8 >> 1 ))</code>?', o: ['4', '16', '81', '7'], a: 0 },
 { id: 'u10p14', ref: 'l10-3', type: 'mc', q: 'En complemento a dos con 8 bits, ¿qué número es <code>1111 1010</code>?', o: ['-6', '250', '-5', '-122'], a: 0, e: '<p>-128 + 64 + 32 + 16 + 8 + 0 + 2 + 0 = -6.</p>' },
 { id: 'u10p15', ref: 'l10-3', type: 'multi', q: '¿Qué expresiones valen <b>-1</b>?', o: ['$(( ~0 ))', '$(( -7 % 2 ))', '$(( 0 - 1 ))', '$(( ~1 ))', '$(( 1 >> 1 ))'], a: [0, 1, 2], e: '<p>~0 = -1; -7 % 2 = -1 (el resto lleva el signo del dividendo); ~1 = -2; 1 >> 1 = 0.</p>' },
 { id: 'u10p16', ref: 'l10-4', type: 'mc', q: '¿Qué escribe <code>(( 3 > 2 )) && echo sí || echo no</code>?', o: ['sí', 'no', '1', 'Nada'], a: 0 },
 { id: 'u10p17', ref: 'l10-4', type: 'mc', q: '<code>x=9</code>. ¿Qué escribe <code>echo $(( x > 5 ? 100 : 200 ))</code>?', o: ['100', '200', '1', '9'], a: 0 },
 { id: 'u10p18', ref: 'l10-4', type: 'mc', q: '<code>i=0</code>. ¿Qué escribe <code>(( i++ )); echo $? ${i}</code>?', o: ['1 1', '0 1', '0 0', '1 0'], a: 0, e: '<p>i++ vale el valor antiguo (0, falso), así que el código es 1; pero i sí pasa a valer 1.</p>' },
 { id: 'u10p19', ref: 'l10-4', type: 'match', q: 'Empareja cada orden con su equivalente.', pairs: [['(( i++ ))', 'i=$(( i + 1 ))'], ['(( i += 5 ))', 'i=$(( i + 5 ))'], ['(( i-- ))', 'i=$(( i - 1 ))'], ['let i=i*2', 'i=$(( i * 2 ))']] },
 { id: 'u10p20', ref: 'l10-4', type: 'tf', q: 'Dentro de <code>(( ))</code> los números se comparan con <code>-lt</code> y <code>-gt</code>, igual que en <code>[ ]</code>.', a: false, e: '<p>En (( )) se usan los símbolos < <= > >= == !=. -lt y compañía son de test / [ ].</p>' },
 { id: 'u10p21', ref: 'l10-5', type: 'mc', q: '¿Qué escribe <code>./segundos.sh 3599</code>?', o: ['0 0 59 59', '0 1 0 0', '0 0 60 0', '0 59 59 0'], a: 0 },
 { id: 'u10p22', ref: 'l10-5', type: 'mc', q: '¿Qué escribe <code>./segundos.sh 86400</code>?', o: ['1 0 0 0', '0 24 0 0', '0 0 0 86400', '1 1 0 0'], a: 0 },
 { id: 'u10p23', ref: 'l10-5', type: 'mc', q: 'Ejercicio 7: ¿qué condición detecta que no llega un entero no negativo como único argumento?', o: ['[ ${#} -ne 1 ] || [[ ! "${1}" =~ ^[0-9]+$ ]]', '[ ${#} -eq 1 ] && [[ "${1}" =~ ^[0-9]+$ ]]', '[ -z ${1} ]', '[ ${1} -lt 0 ]'], a: 0 },
 { id: 'u10p24', ref: 'l10-5', type: 'fill', q: 'Completa el contador del script de borrados.', blanks: [{ l: 'borrados=___', a: ['0'], s: '0' }, { l: 'rm "${a}" ___ borrados=$(( borrados+1 ))', a: ['&&'], s: '&&' }] },
 { id: 'u10p25', ref: 'l10-6', type: 'mc', q: '¿Qué escribe?<pre class="code">n=1\nwhile (( n < 100 ))\ndo\n    (( n *= 3 ))\ndone\necho ${n}</pre>', o: ['243', '81', '99', '100'], a: 0, e: '<p>n pasa por 1, 3, 9, 27, 81 y 243. Con 243 la condición ya es falsa.</p>' },
 { id: 'u10p26', ref: 'l10-6', type: 'order', q: 'Ordena el bucle de la práctica con evaluación aritmética.', items: ['i=1', 'while (( i <= 10 ))', 'do', '    echo "${i}"', '    (( i++ ))', 'done'] },
 { id: 'u10p27', ref: 'l10-6', type: 'tf', q: 'Si ninguna orden del cuerpo de un while modifica lo que comprueba la condición, el bucle puede no terminar nunca.', a: true },
 { id: 'u10p28', ref: 'l10-7', type: 'mc', q: '¿Cuántas vueltas da <code>i=20; until [ ${i} -gt 10 ]; do i=$(( i+1 )); done</code>?', o: ['0', '10', '11', 'Infinitas'], a: 0 },
 { id: 'u10p29', ref: 'l10-7', type: 'tf', q: '<code>until</code> repite el cuerpo mientras la condición sea falsa.', a: true },
 { id: 'u10p30', ref: 'l10-8', type: 'mc', q: '<code>dia=lunes; v=dia</code>. ¿Qué escribe <code>echo ${!v}</code>?', o: ['lunes', 'dia', 'v', 'Un error'], a: 0 },
 { id: 'u10p31', ref: 'l10-11', type: 'tf', q: 'Si no se indica <code>-d</code>, cut separa los campos por el contenido de IFS (espacios).', a: false, e: '<p>Sin -d, el separador de cut es el tabulador, y cut no tiene en cuenta IFS.</p>' },
 { id: 'u10p32', ref: 'l10-9', type: 'mc', q: 'Con <code>./s x y z</code> e <code>i=2</code>, ¿qué escribe <code>echo ${!i}</code>?', o: ['y', '2', 'x', 'z'], a: 0 },
 { id: 'u10p33', ref: 'l10-9', type: 'multi', q: '¿Qué hace bien el script de copiar de P10 frente a una versión descuidada?', o: ['Entrecomilla "${!i}" y "${!#}"', 'Manda los mensajes de error a >&2', 'Usa un for en lugar de un while', 'No comprueba el número de argumentos'], a: [0, 1] },
 { id: 'u10p34', ref: 'l10-9', type: 'mc', q: 'Con <code>./copia.sh f1 f2</code>, siendo <code>f2</code> un fichero normal, ¿qué código de salida da el script de la práctica?', o: ['2', '1', '0', '3'], a: 0 },
 { id: 'u10p35', ref: 'l10-10', type: 'mc', q: 'El archivo <code>f</code> contiene <code>uno\\ndos</code> sin salto de línea al final. ¿Cuántas líneas escribe <code>while read l; do echo "$l"; done < f</code>?', o: ['1 (uno)', '2', '0', '3'], a: 0 },
 { id: 'u10p36', ref: 'l10-10', type: 'mc', q: '¿Qué forma recorre la salida de <code>ls</code> <b>sin</b> perder las variables del bucle?', o: ['done < <(ls)', 'ls | while … done', 'done < ls', 'done << ls'], a: 0 },
 { id: 'u10p37', ref: 'l10-10', type: 'cmd', q: 'Escribe la cabecera de un while que lea líneas en la variable <code>linea</code> conservando los espacios y las barras invertidas.', a: ['while IFS= read -r linea( \\|\\| \\[ -n "\\$\\{?linea\\}?" \\])?'], s: 'while IFS= read -r linea' },
 { id: 'u10p38', ref: 'l10-11', type: 'mc', q: '¿Qué escribe <code>echo "aa:bb:cc:dd" | cut -d: -f1,3</code>?', o: ['aa:cc', 'aa cc', 'aa:bb:cc', 'cc'], a: 0 },
 { id: 'u10p39', ref: 'l10-11', type: 'mc', q: '¿Qué campo de <code>/etc/passwd</code> es el UID?', o: ['El 3', 'El 1', 'El 4', 'El 7'], a: 0 },
 { id: 'u10p40', ref: 'l10-11', type: 'mc', q: '¿Qué escribe <code>echo "aa  bb" | cut -d" " -f2</code> (dos espacios entre aa y bb)?', o: ['Una línea vacía', 'bb', 'aa', ' bb'], a: 0 }
],
flash: [
 ['Todo es texto', 'r=1+2 guarda «1+2» · para contar: r=$(( 1+2 ))'],
 ['$(( expresión ))', 'Sustitución aritmética: se sustituye por el resultado · variables sin $'],
 ['Variable sin definir', 'Vale 0 dentro de $(( )): $(( nada + 1 )) = 1'],
 ['/ y %', 'Cociente entero y resto · 1/3 = 0 · 7%3 = 1'],
 ['**', 'Potencia: 2**4 = 16 (¡^ no es la potencia!)'],
 ['División negativa', 'Trunca hacia cero: -7/2 = -3 · -7%2 = -1'],
 ['Errores aritméticos', '3.5 + 1 (decimales) · 5/0 (división por cero) · 08 (octal)'],
 ['Octal y 10#', '010 = 8 · 08 error · 10#08 + 1 = 9'],
 ['& | ^', 'AND, OR, XOR bit a bit · 6&3 = 2 · 6|3 = 7 · 6^3 = 5'],
 ['<< y >>', 'Multiplicar / dividir por 2ⁿ · 2<<2 = 8 · 8>>1 = 4'],
 ['~x', 'Complemento a dos: -x - 1 · ~5 = -6 · ~0 = -1'],
 ['(( expr ))', 'Orden sin salida · código 0 si expr ≠ 0, 1 si expr = 0'],
 ['$(( 3 < 5 )) / (( 3 < 5 ))', 'Escribe 1 / código de salida 0'],
 ['++ y +=', '(( i++ )) · (( i += 5 )) · let i=i+1 · i++ devuelve el valor antiguo'],
 ['c ? a : b', 'Condicional: $(( x > 5 ? 100 : 200 ))'],
 ['segundos.sh', '/ 86400, % 86400, / 3600, % 3600, / 60, % 60 · 90061 → 1 1 1 1'],
 ['Contador de borrados', 'borrados=0 · rm "${a}" && borrados=$(( borrados+1 ))'],
 ['while', 'Repite mientras la condición sea verdadera · el cuerpo debe cambiarla'],
 ['until', 'Repite hasta que la condición se cumpla · until [ ${i} -gt 10 ] ≡ while [ ${i} -le 10 ]'],
 ['¿Qué bucle?', 'for: lista · while: mientras · until: hasta que'],
 ['${!nvar}', 'Indirección: valor de la variable cuyo nombre está en nvar · hola=3; nvar=hola → 3'],
 ['${${nvar}}', 'Error: «sustitución errónea»'],
 ['${!i} y ${!#}', 'Parámetro número i · último argumento (${#} es cuántos hay)'],
 ['Copiar n-1 argumentos', 'while [ ${i} -le $(( ${#}-1 )) ] · cp -r "${!i}" "${!#}" · errores >&2'],
 ['while read', 'while read l; do …; done < archivo · una vuelta por línea'],
 ['IFS= read -r', 'Conserva espacios y \\ · || [ -n "${l}" ] para la última línea sin salto'],
 ['< <( ) frente a |', 'ls | while … pierde las variables (subintérprete) · done < <(ls) las conserva'],
 ['cut', '-d separador (tabulador por defecto) · -f3 · -f1,3 → aa:cc · -f2-4 → bb:cc:dd'],
 ['existe.sh', 'while IFS= read -r … done < /etc/passwd · cut -d: -f1 · exit 0 / exit 2']
],
cheat: `
<div class="panel"><h3>P10 · Aritmética</h3><table><tr><td><code>r=$(( a + 1 ))</code></td><td>sustitución aritmética (variables sin $)</td></tr><tr><td><code>+ - * / % **</code></td><td>enteros · 1/3 = 0 · 7%3 = 1 · 2**4 = 16</td></tr><tr><td><code>-7/2</code> · <code>-7%2</code></td><td>-3 (trunca hacia cero) · -1</td></tr><tr><td><code>3.5+1</code> · <code>5/0</code> · <code>08</code></td><td>errores: decimales · división por cero · octal</td></tr><tr><td><code>010</code> · <code>10#08</code></td><td>8 (octal) · 8 en decimal (10#08 + 1 = 9)</td></tr><tr><td><code>&amp; | ^ ~</code></td><td>AND OR XOR NOT · 6&amp;3=2 · 6|3=7 · 6^3=5 · ~5=-6</td></tr><tr><td><code>&lt;&lt; &gt;&gt;</code></td><td>× 2ⁿ · ÷ 2ⁿ · 2&lt;&lt;2 = 8 · 8&gt;&gt;1 = 4</td></tr><tr><td><code>(( i++ ))</code> · <code>(( i += 5 ))</code> · <code>let</code></td><td>modificar sin $</td></tr><tr><td><code>(( expr ))</code></td><td>código 0 si expr ≠ 0 · 1 si expr = 0</td></tr><tr><td><code>&lt; &lt;= == != ?:</code></td><td>comparaciones (1/0) y condicional</td></tr></table></div>
<div class="panel"><h3>P10 · Bucles e indirección</h3><table><tr><td><code>while [ \${i} -le 10 ]</code></td><td>mientras sea verdadera</td></tr><tr><td><code>while (( i &lt;= 10 ))</code></td><td>igual, con evaluación aritmética</td></tr><tr><td><code>until [ \${i} -gt 10 ]</code></td><td>hasta que se cumpla</td></tr><tr><td>for · while · until</td><td>lista · mientras · hasta que</td></tr><tr><td><code>\${!nvar}</code></td><td>valor de la variable cuyo nombre está en nvar</td></tr><tr><td><code>\${\${nvar}}</code></td><td>error: sustitución errónea</td></tr><tr><td><code>\${!i}</code> · <code>\${!#}</code></td><td>parámetro número i · último argumento</td></tr><tr><td><code>$(( \${#}-1 ))</code></td><td>todos menos el último</td></tr><tr><td><code>cp -r "\${!i}" "\${!#}"</code></td><td>con comillas · errores con &gt;&amp;2</td></tr></table></div>
<div class="panel"><h3>P10 · Leer archivos y cut</h3><table><tr><td><code>while read l; do …; done &lt; f</code></td><td>una vuelta por línea</td></tr><tr><td><code>while IFS= read -r l || [ -n "\${l}" ]</code></td><td>conserva espacios, \\ y la última línea</td></tr><tr><td><code>IFS=: read -r u x uid resto</code></td><td>varias variables; la última, el resto</td></tr><tr><td><code>done &lt; &lt;(ls)</code></td><td>salida de una orden (conserva variables)</td></tr><tr><td><code>ls | while …</code></td><td>subintérprete: las variables se pierden</td></tr><tr><td><code>cut -d: -f3</code> · <code>-f1,3</code> · <code>-f2-4</code></td><td>cc · aa:cc · bb:cc:dd</td></tr><tr><td><code>cut</code> sin <code>-d</code></td><td>tabulador (no usa IFS)</td></tr><tr><td><code>login:x:UID:GID:GECOS:dir:shell</code></td><td>campos de /etc/passwd</td></tr><tr><td><code>existe.sh</code></td><td>exit 0 existe · exit 2 no existe · exit 1 sin argumento</td></tr></table></div>`
});
