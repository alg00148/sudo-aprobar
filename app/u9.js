/* u9.js — Práctica 09: Programación en shell. Listas y bucles */
(window.UNITS = window.UNITS || []).push({
id: 'u9', order: 9, n: 'P09', title: 'Shell scripts: listas, vectores y bucles',
desc: 'Listas en variables, vectores (=( ), +=, [i], [*], [@], trozos :pos:n y : -n), cadenas (${s:pos:long}, ${#s}, +=), sustitución de órdenes que devuelve listas, el bucle for sobre listas, vectores, secuencias ({1..5}, {1..10..2}, seq), ficheros (*), estilo C ((i=0; i<5; i++)) y órdenes ($(cat f)), $* y $@ con y sin comillas, la variable IFS y los cinco ejercicios de la práctica.',
practiceDesc: 'Todos los formatos sobre listas, vectores, cadenas, for en todas sus formas, $* y $@, e IFS.',
lessons: [
/* ---------------------------------------------------------------- */
{ id: 'l9-1', title: 'Listas: palabras separadas por IFS', min: 6, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué ocurre con <code>frutas=manzana piña pera</code> (sin comillas)?', o: ['bash intenta ejecutar la orden piña, y frutas no cambia', 'frutas vale «manzana piña pera»', 'frutas vale «manzana» y se crean las variables piña y pera', 'Da error de sintaxis y no se ejecuta nada'], a: 0 },
 { k: 'learn', h: 'Qué es una lista', b: `
<p>En un shell script, una <b>lista</b> es un conjunto de palabras separadas por <b>espacios o saltos de línea</b>. No tiene índices: es una colección de valores separados por el <b>IFS</b> (<i>Internal Field Separator</i>), que por defecto es el <b>espacio, el tabulador y el salto de línea</b>.</p>
<pre class="code">manzana piña pera</pre>
<p>Una lista se guarda en una variable con una asignación normal, <b>con comillas dobles</b>:</p>
<pre class="code">frutas="manzana piña pera"</pre>
<div class="key"><b>Las comillas son necesarias</b>Sin ellas, el espacio termina la asignación: <code>frutas=manzana piña pera</code> intenta ejecutar la orden <code>piña</code> con <code>frutas=manzana</code> en su entorno, y <code>frutas</code> se queda <b>sin cambiar</b>.</div>` },
 { k: 'learn', h: 'Añadir elementos: concatenar', b: `
<p>Para añadir elementos a una lista basta con <b>concatenar</b>:</p>
<pre class="code">frutas="manzana piña"
frutas="\${frutas} pera papaya"   # manzana piña pera papaya
frutas=\${frutas}" papaya"        # también vale: variable + literal entre comillas</pre>
<p>La lista sigue siendo <b>una sola cadena</b> con varias palabras. Para tratar cada palabra por separado hay que dividirla: con <code>IFS</code> y <code>read</code>, o con un bucle <code>for</code>.</p>
<p>El script <code>ejemlista1.sh</code> de la práctica:</p>
<pre class="code">#!/bin/bash
frutas="manzana piña pera"
echo \${frutas}
frutas=\${frutas}" papaya"
echo \${frutas}</pre>
<pre class="code">$ ./ejemlista1.sh
manzana piña pera
manzana piña pera papaya</pre>` },
 { k: 'demo', h: 'Listas en variables', setup: { mk: [['ejemlista1.sh', 'f', 0o775, '#!/bin/bash\n# Descripción: Ejemplo de uso de listas\nfrutas="manzana piña pera"\necho ${frutas}\nfrutas=${frutas}" papaya"\necho ${frutas}\n']] }, cmds: ['./ejemlista1.sh', 'frutas="manzana piña"', 'frutas="${frutas} pera papaya"', 'echo ${frutas}', 'frutas=manzana piña pera', 'echo ${frutas}'], fail: [4], notes: ['La segunda línea añade papaya al final.', 'Lista con comillas.', 'Concatenar dentro de las comillas.', 'Cuatro palabras en una sola variable.', 'Sin comillas: bash busca la orden piña.', 'frutas no ha cambiado.'] },
 { k: 'q', type: 'mc', q: '¿Cuál es el valor por defecto de IFS?', o: ['Espacio, tabulador y salto de línea', 'Sólo el espacio', 'Coma y punto y coma', 'Está vacío'], a: 0 },
 { k: 'q', type: 'multi', q: '<code>frutas="manzana piña"</code>. ¿Qué asignaciones dejan <code>manzana piña pera</code>?', o: ['frutas="${frutas} pera"', 'frutas=${frutas}" pera"', 'frutas=${frutas} pera', 'frutas="frutas pera"'], a: [0, 1] },
 { k: 'q', type: 'tf', q: 'Una lista tiene índices numéricos: <code>${frutas[1]}</code> da la segunda palabra de <code>frutas="manzana piña pera"</code>.', a: false, e: '<p>Una lista es una sola cadena. <code>${frutas[1]}</code> está vacío: el índice 0 de una variable normal es toda la cadena. Para usar índices hace falta un <b>vector</b>.</p>' },
 { k: 'term', task: 'Guarda en la variable <code>colores</code> la lista <code>rojo verde</code>, añádele <code>azul</code> concatenando y escribe la variable.', setup: {}, checks: [{ t: 'cmd', re: 'colores=.*\\$\\{?colores', l: 'Has concatenado usando la propia variable' }, { t: 'out', re: '^rojo verde azul$', l: 'Se escribe rojo verde azul' }], hint: 'colores="${colores} azul"', sol: ['colores="rojo verde"', 'colores="${colores} azul"', 'echo ${colores}'] },
 { k: 'recap', points: ['Lista = palabras separadas por el IFS (espacio, tabulador, salto de línea).', 'Se guarda con comillas dobles: frutas="manzana piña pera".', 'Sin comillas, la segunda palabra se toma como una orden y la variable no cambia.', 'Añadir: frutas="${frutas} pera" o frutas=${frutas}" pera".', 'La lista es una sola cadena: para recorrerla, for o IFS + read.'], feyn: 'Explica qué hace bash con frutas=manzana piña pera.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-2', title: 'Vectores: crear, añadir y leer', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>animales_domesticos=(gato perro loro)</code>. ¿Qué escribe <code>echo ${#animales_domesticos}</code>?', o: ['4', '3', '13', 'gato'], a: 0 },
 { k: 'learn', h: 'Un vector se crea con paréntesis', b: `
<p>Un <b>vector</b> (array) es una variable que guarda varios elementos en <b>posiciones indexadas</b>. Se crea poniendo los elementos entre <b>paréntesis</b>, separados por espacios:</p>
<pre class="code">animales_domesticos=(gato perro loro)</pre>
<p>Para añadir elementos se usa <code>+=</code>, o se crea otro vector con los elementos del primero:</p>
<pre class="code">animales_domesticos+=(cobaya hámster)
mascotas=("\${animales_domesticos[@]}" cobaya hámster)</pre>
<p>Cada elemento se lee con su <b>índice entre corchetes</b>. Las llaves son obligatorias, y <b>el primer elemento es el 0</b>:</p>
<pre class="code">$ echo \${animales_domesticos[1]}
perro</pre>` },
 { k: 'learn', h: 'Sin índice, el primer elemento', b: `
<p>Si no se indica la posición, bash usa el <b>primer elemento</b>: <code>\${v}</code> equivale a <code>\${v[0]}</code>. Por eso <code>\${#v}</code> no cuenta elementos, sino los <b>caracteres del primero</b>.</p>
<div class="tbl"><table><tr><th>Orden</th><th>Salida</th><th>Por qué</th></tr>
<tr><td><code>echo \${animales_domesticos}</code></td><td>gato</td><td>Sin índice = elemento 0</td></tr>
<tr><td><code>echo \${#animales_domesticos}</code></td><td>4</td><td>¡Longitud de «gato»!</td></tr>
<tr><td><code>echo \${#animales_domesticos[*]}</code></td><td>3</td><td>Con * (o @), número de elementos</td></tr>
<tr><td><code>echo \${animales_domesticos[*]}</code></td><td>gato perro loro</td><td>Todos los elementos</td></tr></table></div>
<div class="key"><b>Contar elementos</b><code>\${#v[*]}</code> o <code>\${#v[@]}</code>. Sin <code>[*]</code>, <code>\${#v}</code> es la longitud del primer elemento.</div>
<p>Si el primer elemento tiene espacios, <code>\${v}</code> lo escribe <b>entero</b>.</p>` },
 { k: 'demo', h: 'Vectores en la terminal', setup: {}, cmds: ['animales_domesticos=(gato perro loro)', 'echo ${animales_domesticos[1]}', 'echo ${animales_domesticos}', 'echo ${#animales_domesticos}', 'echo ${#animales_domesticos[*]}', 'animales_domesticos+=(cobaya hámster)', 'echo ${animales_domesticos[*]}', 'echo ${#animales_domesticos[@]}'], notes: ['Se crea el vector con tres elementos.', 'Índice 1 = segundo elemento.', 'Sin índice: el primero.', 'Trampa: caracteres de «gato».', 'Número de elementos.', '+= añade al final.', 'Todos.', 'Ahora hay cinco.'] },
 { k: 'trap', b: '<code>$v[1]</code> sin llaves <b>no</b> es el elemento 1: bash sustituye <code>$v</code> (el primer elemento) y escribe detrás el texto <code>[1]</code>. Con <code>v=(gato perro)</code>, <code>echo $v[1]</code> escribe <code>gato[1]</code>. Usa siempre <code>${v[1]}</code>.' },
 { k: 'q', type: 'match', q: 'Con <code>v=(sol luna estrella)</code>, empareja cada expresión con su valor.', pairs: [['${v[0]}', 'sol'], ['${v[2]}', 'estrella'], ['${#v}', '3'], ['${#v[*]}', '3 elementos'], ['${v}', 'sol (el primero)']] },
 { k: 'q', type: 'mc', q: '<code>v=(rojo verde)</code>. ¿Qué escribe <code>echo ${#v}</code>?', o: ['4', '2', '9', 'rojo'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa: añadir <code>azul</code> al final del vector <code>colores</code> y contar sus elementos.', blanks: [{ l: 'colores___(azul)', a: ['+='], s: '+=' }, { l: 'echo ${___colores[*]}', a: ['#'], s: '#' }] },
 { k: 'q', type: 'mc', q: '¿Cuál es el índice del primer elemento de un vector en bash?', o: ['0', '1', '-1', 'Depende del vector'], a: 0 },
 { k: 'term', task: 'Crea el vector <code>dias</code> con <code>lunes martes miércoles</code> y escribe cuántos elementos tiene.', setup: {}, checks: [{ t: 'cmd', re: 'dias=\\(', l: 'Has creado el vector con paréntesis' }, { t: 'cmd', re: '\\$\\{#dias\\[[*@]\\]\\}', l: 'Has usado ${#dias[*]} o ${#dias[@]}' }, { t: 'out', re: '^3$', l: 'Ha escrito 3' }], hint: 'echo ${#dias[*]}', sol: ['dias=(lunes martes miércoles)', 'echo ${#dias[*]}'] },
 { k: 'recap', points: ['v=(a b c) crea un vector; v+=(d e) añade al final.', '${v[i]} lee el elemento i; el primero es el 0; llaves obligatorias.', '${v} = ${v[0]}.', '${#v} = longitud del primer elemento (trampa).', '${#v[*]} o ${#v[@]} = número de elementos; ${v[*]} = todos.'], feyn: 'Explica por qué ${#v} no da el número de elementos.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-3', title: 'Trozos de un vector y [*] frente a [@]', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>animales=(elefante loro gato oso perro caballo cerdo pato vaca)</code>. ¿Qué escribe <code>echo ${animales[*]:5:2}</code>?', o: ['caballo cerdo', 'perro caballo', 'caballo cerdo pato vaca', 'gato oso'], a: 0 },
 { k: 'learn', h: 'Desde la posición p, n elementos', b: `
<p>Con <code>\${v[*]:p:n}</code> se extraen <b>n elementos desde la posición p</b>. Sin <code>:n</code>, llega <b>hasta el final</b>. Con un número negativo se cuenta <b>desde el final</b>, y entonces hace falta un <b>espacio antes del menos</b>.</p>
<pre class="code">animales=(elefante loro gato oso perro caballo cerdo pato vaca)
#          0        1    2    3   4     5       6     7    8</pre>
<div class="tbl"><table><tr><th>Orden</th><th>Salida</th></tr>
<tr><td><code>echo \${animales}</code></td><td>elefante</td></tr>
<tr><td><code>echo \${#animales[*]}</code></td><td>9</td></tr>
<tr><td><code>echo \${animales[*]:3}</code></td><td>oso perro caballo cerdo pato vaca</td></tr>
<tr><td><code>echo \${animales[*]:0:1}</code></td><td>elefante</td></tr>
<tr><td><code>echo \${animales[*]:5}</code></td><td>caballo cerdo pato vaca</td></tr>
<tr><td><code>echo \${animales[*]:5:2}</code></td><td>caballo cerdo</td></tr>
<tr><td><code>echo \${animales[*]: -3}</code></td><td>cerdo pato vaca</td></tr>
<tr><td><code>echo \${animales[*]: -4:2}</code></td><td>caballo cerdo</td></tr></table></div>` },
 { k: 'learn', h: '"${v[*]}" es uno; "${v[@]}" son varios', b: `
<p>Entre comillas dobles, <code>*</code> y <code>@</code> se comportan distinto:</p>
<ul><li><code>"\${array[*]}"</code>: todos los elementos en <b>una sola cadena</b>, separados por el primer carácter del IFS (un espacio).</li>
<li><code>"\${array[@]}"</code>: <b>cada elemento por separado</b>, tal como está, aunque tenga espacios.</li></ul>
<pre class="code">frutas=("manzana roja" "pera" "plátano")
$ ./mostrar_num_args.sh "\${frutas[*]}"
Número de argumentos: 1
$ ./mostrar_num_args.sh "\${frutas[@]}"
Número de argumentos: 3</pre>
<p><code>mostrar_num_args.sh</code> sólo hace <code>echo "Número de argumentos: $#"</code>.</p>` },
 { k: 'demo', h: 'Trozos y comillas', setup: { mk: [['mostrar_num_args.sh', 'f', 0o775, '#!/bin/bash\n# Descripción: Muestra el número de argumentos pasados\necho "Número de argumentos: $#"\n']] }, cmds: ['animales=(elefante loro gato oso perro caballo cerdo pato vaca)', 'echo ${animales[*]:3}', 'echo ${animales[*]:5:2}', 'echo ${animales[*]: -3}', 'echo ${animales[*]: -4:2}', 'frutas=("manzana roja" "pera" "plátano")', './mostrar_num_args.sh "${frutas[*]}"', './mostrar_num_args.sh "${frutas[@]}"', './mostrar_num_args.sh ${frutas[@]}'], notes: ['Nueve elementos, del 0 al 8.', 'Desde la posición 3 hasta el final.', 'Desde la 5, dos elementos.', 'Los tres últimos: espacio antes del menos.', 'Desde la cuarta por el final, dos.', '«manzana roja» es un solo elemento.', 'Con * entre comillas: un argumento.', 'Con @ entre comillas: tres.', 'Sin comillas se parte por los espacios: cuatro.'] },
 { k: 'trap', b: 'Sin el espacio, <code>${v[*]:-3}</code> <b>no</b> son los tres últimos: <code>:-</code> es otro operador («valor por defecto si está vacío»). Escribe siempre <code>${v[*]: -3}</code>, con el espacio antes del menos.' },
 { k: 'q', type: 'mc', q: 'Con el vector <code>animales</code> de la práctica, ¿qué escribe <code>echo ${animales[*]: -4:2}</code>?', o: ['caballo cerdo', 'cerdo pato', 'perro caballo', 'pato vaca'], a: 0 },
 { k: 'q', type: 'match', q: 'Con <code>v=(a b c d e f)</code>, empareja.', pairs: [['${v[*]:2}', 'c d e f'], ['${v[*]:1:3}', 'b c d'], ['${v[*]: -2}', 'e f'], ['${v[*]:0:1}', 'a']] },
 { k: 'q', type: 'mc', q: '<code>f=("a b" c)</code>. ¿Cuántos argumentos recibe <code>./s "${f[@]}"</code>?', o: ['2', '1', '3', '0'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>f=("a b" c)</code>. ¿Cuántos argumentos recibe <code>./s "${f[*]}"</code>?', o: ['1', '2', '3', '0'], a: 0 },
 { k: 'term', task: 'Crea <code>n=(uno dos tres cuatro cinco)</code> y escribe sólo los <b>dos últimos</b> elementos con la notación de trozos.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{n\\[[*@]\\]: -2\\}', l: 'Has usado ${n[*]: -2}' }, { t: 'out', re: '^cuatro cinco$', l: 'Ha escrito cuatro cinco' }], hint: 'echo ${n[*]: -2} (con espacio antes del menos)', sol: ['n=(uno dos tres cuatro cinco)', 'echo ${n[*]: -2}'] },
 { k: 'recap', points: ['${v[*]:p} desde p hasta el final; ${v[*]:p:n} n elementos desde p.', '${v[*]: -n} los n últimos: espacio antes del menos.', '${v[*]: -4:2}: desde la cuarta por el final, dos.', '"${v[*]}" = una cadena; "${v[@]}" = un argumento por elemento.'], feyn: 'Explica la diferencia entre "${v[*]}" y "${v[@]}" con un elemento que tenga espacios.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-4', title: 'Cadenas: concatenar, subcadenas y longitud', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '<code>string=abcABC123ABCabc</code>. ¿Qué escribe <code>echo ${string:7:3}</code>?', o: ['23A', '123', '3AB', 'C12'], a: 0 },
 { k: 'learn', h: 'Concatenar y +=', b: `
<p>Para concatenar cadenas basta con <b>escribirlas juntas</b>, sin ningún operador:</p>
<pre class="code">cadena1="Hola"
cadena2="Mundo"
resultado="\${cadena1} \${cadena2}"   # Hola Mundo
cadena1+="!!!"                       # Hola!!!</pre>` },
 { k: 'learn', h: '${cadena:posición:longitud}', b: `
<p>El operador <code>:</code> extrae una <b>subcadena</b>. Se empieza a contar <b>desde 0</b>, y si se omite <code>:longitud</code> llega hasta el final. <code>\${#cadena}</code> da la <b>longitud</b>.</p>
<pre class="code">string=abcABC123ABCabc
#      0123456789 11 13
#                10 12 14</pre>
<div class="tbl"><table><tr><th>Orden</th><th>Salida</th><th>Qué hace</th></tr>
<tr><td><code>\${string:0}</code></td><td>abcABC123ABCabc</td><td>Desde 0, toda</td></tr>
<tr><td><code>\${string:0:1}</code></td><td>a</td><td>Primer carácter</td></tr>
<tr><td><code>\${string:7}</code></td><td>23ABCabc</td><td>Desde la 7 hasta el final</td></tr>
<tr><td><code>\${string:7:3}</code></td><td>23A</td><td>Desde la 7, tres caracteres</td></tr>
<tr><td><code>\${string:7: -3}</code></td><td>23ABC</td><td>Desde la 7, quitando los 3 últimos</td></tr>
<tr><td><code>\${string: -4}</code></td><td>Cabc</td><td>Los 4 últimos (espacio antes del menos)</td></tr>
<tr><td><code>\${string: -4:2}</code></td><td>Ca</td><td>Desde la cuarta por el final, dos</td></tr></table></div>
<pre class="code">cadena=abcdefgh
echo \${cadena:1:1}   # b
echo \${#cadena}      # 8</pre>` },
 { k: 'demo', h: 'Subcadenas', setup: {}, cmds: ['string=abcABC123ABCabc', 'echo ${string:7}', 'echo ${string:7:3}', 'echo ${string:7: -3}', 'echo ${string: -4}', 'echo ${string: -4:2}', 'echo ${#string}', 'cadena1="Hola"', 'cadena1+="!!!"', 'echo ${cadena1}'], notes: ['15 caracteres, del 0 al 14.', 'Desde la posición 7.', 'Tres caracteres.', 'Longitud negativa: quita los 3 últimos.', 'Los cuatro últimos.', 'Dos desde la cuarta por el final.', 'Longitud.', '', '+= concatena.', ''] },
 { k: 'q', type: 'match', q: 'Con <code>s=SistemasOperativos</code> (18 caracteres), empareja.', pairs: [['${s:0:8}', 'Sistemas'], ['${s:8}', 'Operativos'], ['${s: -3}', 'vos'], ['${#s}', '18']] },
 { k: 'q', type: 'mc', q: '<code>cadena=abcdefgh</code>. ¿Qué escribe <code>echo ${cadena:1:1}</code>?', o: ['b', 'a', 'ab', 'bc'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>string=abcABC123ABCabc</code>. ¿Qué escribe <code>echo ${string:7: -3}</code>?', o: ['23ABC', '23ABCabc', 'abc', '23A'], a: 0 },
 { k: 'q', type: 'cmd', q: 'Escribe la orden que muestra la <b>longitud</b> de la variable <code>nombre</code>.', a: ['echo "?\\$\\{#nombre\\}"?'], s: 'echo ${#nombre}' },
 { k: 'term', task: 'Guarda <code>SistemasOperativos</code> en la variable <code>s</code> y escribe sólo <code>Operativos</code> usando una subcadena.', setup: {}, checks: [{ t: 'cmd', re: '\\$\\{s:\\s*(8|-10)', l: 'Has usado ${s:8} (o ${s: -10})' }, { t: 'out', re: '^Operativos$', l: 'Ha escrito Operativos' }], hint: 'Operativos empieza en la posición 8: echo ${s:8}', sol: ['s=SistemasOperativos', 'echo ${s:8}'] },
 { k: 'recap', points: ['Concatenar = escribir juntas: "${a} ${b}"; a+="x" añade al final.', '${s:p:n}: n caracteres desde p (se cuenta desde 0).', '${s:p}: desde p hasta el final.', '${s: -n}: los n últimos (espacio antes del menos); ${s:p: -n}: quita los n últimos.', '${#s}: longitud.'], feyn: 'Explica qué devuelve ${s:7: -3} y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-5', title: 'Órdenes que devuelven listas', min: 7, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué guarda <code>resultado=\'ls\'</code>?', o: ['La cadena «ls»', 'La lista de archivos del directorio', 'Un vector con los archivos', 'Un error'], a: 0 },
 { k: 'learn', h: 'Sustitución de órdenes', b: `
<p>Muchas órdenes devuelven listas: <code>ls</code> devuelve los nombres del directorio. Para usar en un script la salida de una orden hace falta la <b>sustitución de órdenes</b>: la orden entre <b>acentos graves</b> <code>\`orden\`</code> o dentro de <code>$( orden )</code>.</p>
<pre class="code">resultado='ls'      # la cadena «ls» (comillas simples)
resultado=\`ls\`      # la salida de ls
resultado=$( ls )   # la salida de ls</pre>
<div class="key"><b>Acento grave, no apóstrofo</b>No confundas el acento grave <code>\`</code> con el apóstrofo <code>'</code>. Dentro de <code>$( )</code> los espacios <b>no</b> son obligatorios, al contrario que en los corchetes de <code>[ ]</code>.</div>` },
 { k: 'learn', h: 'De la salida a un vector', b: `
<p>Si se envuelve la sustitución entre paréntesis, el resultado es un <b>vector</b>: se divide por espacios o saltos de línea.</p>
<pre class="code">resultado=( $(ls) )
echo \${resultado[0]}   # primer archivo (las llaves son obligatorias)</pre>
<p><code>ejemlista2.sh</code> guarda la salida en una variable normal, así que es una sola cadena:</p>
<pre class="code">resultado=\`ls\`
echo \${resultado}    # bin Descargas Documentos …
echo \${#resultado}   # número de caracteres de la cadena (124 en el aula)</pre>
<p>Y este script escribe el archivo más reciente y el más antiguo:</p>
<pre class="code">elementos=($(ls --sort=time))   # vector, del más nuevo al más viejo
echo "el más reciente es \${elementos[0]}"
echo "el más antiguo es \${elementos[*]: -1}"</pre>` },
 { k: 'demo', h: 'Cadena frente a vector', setup: { run: ['mkdir trabajo', 'touch trabajo/viejo.txt', 'touch trabajo/medio.txt', 'touch trabajo/nuevo.txt'] }, cmds: ['cd trabajo', "resultado='ls'", 'echo ${resultado}', 'resultado=`ls`', 'echo ${resultado}', 'echo ${#resultado}', 'elementos=($(ls --sort=time))', 'echo "el más reciente es ${elementos[0]}"', 'echo "el más antiguo es ${elementos[*]: -1}"', 'echo ${#elementos[*]}'], notes: ['Tres ficheros creados en este orden: viejo, medio y nuevo.', 'Comillas simples: el texto ls.', '', 'Acentos graves: la salida.', '', 'Caracteres de la cadena, no archivos.', 'Paréntesis: un vector ordenado por fecha.', 'El primero es el más reciente.', 'El último, el más antiguo.', 'Número de archivos.'] },
 { k: 'q', type: 'multi', q: '¿Qué asignaciones guardan la <b>salida</b> de <code>ls</code>?', o: ['r=`ls`', 'r=$( ls )', 'r=$(ls)', "r='ls'", 'r="ls"'], a: [0, 1, 2] },
 { k: 'q', type: 'mc', q: '<code>r=$(ls)</code> en un directorio con <code>a.txt b.txt</code>. ¿Qué escribe <code>echo ${#r}</code>?', o: ['11', '2', '5', 'a.txt'], a: 0, e: '<p>r es una cadena («a.txt b.txt», la salida de ls con el salto de línea entre nombres): <code>${#r}</code> cuenta sus 11 caracteres. Para contar archivos, <code>v=($(ls))</code> y <code>${#v[*]}</code>.</p>' },
 { k: 'q', type: 'mc', q: 'Con <code>elementos=($(ls --sort=time))</code>, ¿cuál es el archivo más antiguo?', o: ['${elementos[*]: -1}', '${elementos[0]}', '${elementos}', '${#elementos[*]}'], a: 0 },
 { k: 'term', task: 'Guarda en el <b>vector</b> <code>ficheros</code> la salida de <code>ls caja</code> y escribe cuántos elementos tiene. En <code>caja</code> hay tres ficheros.', setup: { run: ['mkdir caja', 'touch caja/uno caja/dos caja/tres'] }, checks: [{ t: 'cmd', re: 'ficheros=\\(\\s*(\\$\\(|`)', l: 'Has creado un vector con ( $(ls) )' }, { t: 'out', re: '^3$', l: 'Ha escrito 3' }], hint: 'ficheros=( $(ls caja) ) y echo ${#ficheros[*]}', sol: ['ficheros=( $(ls caja) )', 'echo ${#ficheros[*]}'] },
 { k: 'recap', points: ['`orden` o $( orden ): sustitución de órdenes.', "r='ls' guarda el texto ls: el apóstrofo no es el acento grave.", 'Dentro de $( ) los espacios no son obligatorios.', 'r=( $(ls) ) crea un vector: un elemento por palabra.', '${#r} de una cadena cuenta caracteres, no archivos.'], feyn: 'Explica por qué ejemlista2.sh escribe 124 y no el número de archivos.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-6', title: 'El bucle for sobre una lista', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '<code>frutas="manzana pera piña"</code>. ¿Cuántas veces se ejecuta el cuerpo de <code>for f in "${frutas}"</code>?', o: ['1', '3', '0', 'Error de sintaxis'], a: 0 },
 { k: 'learn', h: 'for variable in lista', b: `
<p>El <code>for</code> del shell <b>no comprueba una condición</b>, como en C: recibe una <b>lista</b> y ejecuta el cuerpo <b>una vez por elemento</b>. En cada vuelta, el elemento se guarda en la variable.</p>
<pre class="code">for variable in lista
do
    cuerpo del bucle
done</pre>
<pre class="code">frutas="manzana pera piña"
for f in \${frutas}
do
    echo "Me gustan las \${f}s"
done</pre>
<pre class="code">Me gustan las manzanas
Me gustan las peras
Me gustan las piñas</pre>
<div class="key"><b>La lista, sin comillas</b>Así se divide por el IFS y cada vuelta recibe un elemento. Con comillas (<code>"\${frutas}"</code>) habría <b>una sola vuelta</b> con todo el texto junto.</div>
<p><code>while</code> y <code>until</code> sí comprueban una condición, pero se ven en sesiones posteriores. Para recorrer una lista, lo mejor es <code>for</code>.</p>` },
 { k: 'learn', h: 'Ejemplo: borrar lo que no es ejecutable en ~/bin', b: `
<pre class="code">#!/bin/bash
archivos=\`ls ~/bin\`               # (1) la lista de ~/bin
for a in \${archivos}              # (2) un nombre por vuelta
do
    if [ ! -d ~/bin/"\${a}" ]      # (3) los directorios también tienen x
    then
        if [ ! -x ~/bin/"\${a}" ]  # (4) no ejecutable
        then
            rm ~/bin/"\${a}"
        fi
    fi
done</pre>
<p>También vale <code>for a in \`ls ~/bin\`</code> sin la variable. Pero <b>ojo</b>: la salida de <code>ls</code> se divide en palabras, así que un nombre con espacios llega <b>en trozos</b>. La forma segura que da la práctica es un <b>patrón</b>, que genera un elemento por archivo:</p>
<pre class="code">for a in ~/bin/*
do
    if [ -f "\${a}" ] && [ ! -x "\${a}" ]
    then
        rm "\${a}"
    fi
done</pre>` },
 { k: 'demo', h: 'Con y sin comillas', setup: { mk: [['bin', 'd', 0o775], ['bin/copia.sh', 'f', 0o775, '#!/bin/bash\n'], ['bin/notas.txt', 'f', 0o664, 'apuntes\n'], ['bin/mi lista', 'f', 0o664, 'x\n']] }, cmds: ['frutas="manzana pera piña"', 'for f in ${frutas}; do echo "Me gustan las ${f}s"; done', 'for f in "${frutas}"; do echo "[${f}]"; done', 'for a in `ls ~/bin`; do echo "[${a}]"; done', 'for a in ~/bin/*; do if [ -f "${a}" ] && [ ! -x "${a}" ]; then echo "borraría ${a}"; fi; done'], notes: ['', 'Sin comillas: tres vueltas.', 'Con comillas: una sola vuelta.', 'La salida de ls se parte: «mi lista» llega en dos trozos.', 'Con el patrón, cada archivo es un elemento.'] },
 { k: 'q', type: 'mc', q: '¿Cuántas líneas escribe esto?<pre class="code">frutas="pera manzana"\nfrutas=${frutas}" kiwi"\nfor f in ${frutas}\ndo\n    echo ${f}\ndone</pre>', o: ['1', '2', '3', 'Ninguna: la segunda línea da un error'], a: 2 },
 { k: 'q', type: 'mc', q: '¿Cuántas veces se ejecuta el cuerpo?<pre class="code">var="uno dos"\nfor p in "${var}"\ndo\n    echo ${p}\ndone</pre>', o: ['1', '2', '0', 'Ninguna: es un error de sintaxis'], a: 0 },
 { k: 'q', type: 'order', q: 'Ordena las líneas del bucle.', items: ['for f in ${frutas}', 'do', '    echo "${f}"', 'done'] },
 { k: 'q', type: 'tf', q: 'El for del shell comprueba una condición de parada en cada vuelta, como el de C.', a: false, e: '<p>El <code>for … in</code> recorre una lista: hay tantas vueltas como elementos. Los bucles con condición son while y until.</p>' },
 { k: 'trap', b: '¿Por qué el ejemplo comprueba primero <code>! -d</code>? Porque los <b>directorios también pueden tener permiso de ejecución</b>: sin esa comprobación se intentaría hacer <code>rm</code> de un directorio. En la versión segura, <code>-f</code> ya descarta los directorios.' },
 { k: 'term', task: 'Escribe un bucle <code>for</code> que recorra la lista <code>rojo verde azul</code>, guardada en la variable <code>colores</code>, y escriba cada color en una línea.', setup: {}, checks: [{ t: 'cmd', re: 'for \\w+ in \\$\\{?colores\\}?;?\\s', l: 'Has recorrido ${colores} sin comillas' }, { t: 'out', re: '^rojo\\nverde\\nazul$', l: 'Salen los tres colores, uno por línea' }], hint: 'for c in ${colores}; do echo ${c}; done', sol: ['colores="rojo verde azul"', 'for c in ${colores}; do echo ${c}; done'] },
 { k: 'recap', points: ['for v in lista; do …; done: una vuelta por elemento.', 'La lista sin comillas: se divide por el IFS.', 'Con comillas, una sola vuelta con todo junto.', 'for a in `ls ~/bin`: los nombres con espacios se parten.', 'Forma segura: for a in ~/bin/* con [ -f "${a}" ].'], feyn: 'Explica qué cambia entre for f in ${frutas} y for f in "${frutas}".' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-7', title: 'for con vectores y secuencias', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>n=3</code>. ¿Qué escribe <code>for i in {1..$n}; do echo $i; done</code>?', o: ['{1..3}', '1 2 3, uno por línea', '1 y 3', 'Nada'], a: 0 },
 { k: 'learn', h: 'Recorrer un vector', b: `
<pre class="code">frutas=("manzana" "naranja" "plátano" "kiwi amarillo")
for fruta in "\${frutas[@]}"; do
    echo "Fruta: \${fruta}"
done</pre>
<pre class="code">Fruta: manzana
Fruta: naranja
Fruta: plátano
Fruta: kiwi amarillo</pre>
<div class="key"><b>"\${v[@]}" entre comillas</b>Así cada elemento es una vuelta, aunque tenga espacios. Sin comillas, «kiwi amarillo» daría dos vueltas.</div>` },
 { k: 'learn', h: 'Secuencias de números', b: `
<div class="tbl"><table><tr><th>Forma</th><th>Vueltas</th></tr>
<tr><td><code>for i in 1 2 3 4 5</code></td><td>1 2 3 4 5 (lista escrita a mano)</td></tr>
<tr><td><code>for i in {1..5}</code></td><td>1 2 3 4 5 (rango; desde bash 3.0)</td></tr>
<tr><td><code>for numero in {1..10..2}</code></td><td>1 3 5 7 9 (inicio..fin..paso)</td></tr>
<tr><td><code>for i in $(seq 1 \${n})</code></td><td>de 1 a n (n es una variable)</td></tr></table></div>
<div class="key"><b>Las llaves no admiten variables</b>Las llaves se expanden <b>antes</b> que las variables: <code>{1..$n}</code> no es un rango, se queda como el texto <code>{1..3}</code>. Si el límite está en una variable, usa <code>seq</code> (que escribe una secuencia de números, uno por línea) o el for al estilo C.</div>` },
 { k: 'demo', h: 'Vectores y secuencias', setup: {}, cmds: ['frutas=("manzana" "naranja" "plátano" "kiwi amarillo")', 'for fruta in "${frutas[@]}"; do echo "Fruta: ${fruta}"; done', 'for fruta in ${frutas[@]}; do echo "Fruta: ${fruta}"; done', 'for numero in {1..10..2}; do echo "Número: ${numero}"; done', 'n=3', 'for i in {1..$n}; do echo "[${i}]"; done', 'for i in $(seq 1 ${n}); do echo "[${i}]"; done'], notes: ['', 'Cuatro vueltas.', 'Sin comillas: cinco (kiwi y amarillo por separado).', 'Del 1 al 10 de 2 en 2.', '', 'Una vuelta con el texto {1..3}.', 'seq sí admite variables.'] },
 { k: 'q', type: 'mc', q: '¿Qué números recorre <code>for i in {1..10..2}</code>?', o: ['1 3 5 7 9', '1 2 … 10', '2 4 6 8 10', '1 10 2'], a: 0 },
 { k: 'q', type: 'multi', q: '<code>n=4</code>. ¿Qué bucles dan 4 vueltas, con i de 1 a 4?', o: ['for i in $(seq 1 ${n})', 'for (( i=1; i<=n; i++ ))', 'for i in {1..$n}', 'for i in 1 2 3 4', 'for i in "1 2 3 4"'], a: [0, 1, 3] },
 { k: 'q', type: 'mc', q: '<code>v=("a b" c)</code>. ¿Cuántas vueltas da <code>for x in ${v[@]}</code> (sin comillas)?', o: ['3', '2', '1', '0'], a: 0 },
 { k: 'term', task: 'Escribe un bucle que recorra los números del <b>2 al 10 de 2 en 2</b> con llaves y escriba cada número.', setup: {}, checks: [{ t: 'cmd', re: '\\{2\\.\\.10\\.\\.2\\}', l: 'Has usado {2..10..2}' }, { t: 'out', re: '^2\\n4\\n6\\n8\\n10$', l: 'Sale 2 4 6 8 10, uno por línea' }], hint: 'for i in {2..10..2}; do echo ${i}; done', sol: ['for i in {2..10..2}; do echo ${i}; done'] },
 { k: 'recap', points: ['for x in "${v[@]}": una vuelta por elemento, aunque tenga espacios.', '{1..5} rango; {1..10..2} con paso.', 'Las llaves no admiten variables: {1..$n} se queda como texto.', 'Con variable: $(seq 1 ${n}) o el for estilo C.'], feyn: 'Explica por qué {1..$n} no funciona y cómo se arregla.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-8', title: 'for con ficheros, estilo C y órdenes', min: 9, steps: [
 { k: 'predict', type: 'mc', q: 'En un directorio <b>vacío</b>, ¿qué escribe <code>for a in *; do echo "[$a]"; done</code>?', o: ['[*]', 'Nada', 'Un error', '[.] y [..]'], a: 0 },
 { k: 'learn', h: 'Recorrer los ficheros con *', b: `
<pre class="code">for archivo in *
do
  echo "Archivo: $archivo"
done</pre>
<p><code>*</code> enumera todo lo que hay en el directorio actual, y también vale un patrón como <code>dir/*</code> o <code>*.log</code>. Si no hay nada que encaje, el patrón <b>no se sustituye</b> y el bucle da <b>una vuelta con el propio asterisco</b>. Por eso conviene comprobar dentro con <code>[ -f "\${archivo}" ]</code>.</p>` },
 { k: 'learn', h: 'Estilo C: (( inicio; condición; paso ))', b: `
<pre class="code">for (( EXP1; EXP2; EXP3 ))
do
    órdenes
done</pre>
<pre class="code">for ((i = 0; i < 5; i++)); do      # 0 1 2 3 4
    echo "Iteración: $i"
done
for (( c=1; c<=5; c++ )); do       # 1 … 5
    echo "Bienvenido $c veces"
done
m=7
for (( n=1; n<=m; n++ )); do       # 1 … 7: aquí sí vale una variable
    echo $n
done</pre>
<div class="key"><b>Sin $ dentro de (( ))</b>Las variables dentro de <code>(( ))</code> no necesitan <code>$</code>: se escribe <code>n&lt;=m</code>, no <code>$n&lt;=$m</code>.</div>` },
 { k: 'learn', h: 'La lista que genera una orden', b: `
<pre class="code">echo "En un lugar de la Mancha" > lista.txt
for i in $(cat lista.txt)
do
    echo "Palabra: $i"
done</pre>
<p>Cada <b>palabra</b> es una vuelta, no cada línea: el IFS incluye el espacio. Y <code>ejemlista_array.sh</code> recorre un vector creado con la salida de <code>ls</code>:</p>
<pre class="code">resultado=( $(ls) )
for archivo in "\${resultado[@]}"
do
    echo "$archivo"
done</pre>` },
 { k: 'demo', h: 'Ficheros, estilo C y $(cat)', setup: { mk: [['vacia', 'd', 0o775], ['docs', 'd', 0o775], ['docs/documento.txt', 'f', 0o664, 'x\n'], ['docs/imagen.jpg', 'f', 0o664, 'y\n']] }, cmds: ['for archivo in docs/*; do echo "Archivo: $archivo"; done', 'for a in vacia/*; do echo "[$a]"; done', 'for ((i = 0; i < 5; i++)); do echo "Iteración: $i"; done', 'm=3', 'for (( n=1; n<=m; n++ )); do echo $n; done', 'echo "En un lugar de la Mancha" > lista.txt', 'for i in $(cat lista.txt); do echo "Palabra: $i"; done'], notes: ['Un elemento por archivo.', 'Sin coincidencias: una vuelta con el patrón.', 'Del 0 al 4.', '', 'm sin $ dentro de (( )).', '', 'Seis palabras, seis vueltas.'] },
 { k: 'q', type: 'mc', q: '¿Qué escribe <code>for ((i = 0; i < 3; i++)); do echo -n "$i "; done</code>?', o: ['0 1 2', '1 2 3', '0 1 2 3', '1 2'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>lista.txt</code> contiene la línea <code>En un lugar de la Mancha</code>. ¿Cuántas vueltas da <code>for i in $(cat lista.txt)</code>?', o: ['6', '1', '24', '0'], a: 0 },
 { k: 'q', type: 'tf', q: 'Dentro de <code>(( ))</code> hay que escribir <code>$</code> delante de las variables: <code>for (( n=1; $n<=$m; n++ ))</code>.', a: false, e: '<p>La práctica lo señala: dentro de (( )) las variables no necesitan $.</p>' },
 { k: 'q', type: 'fill', q: 'Completa el bucle que escribe del 1 al 5.', blanks: [{ l: 'for (( c=1; c___5; c++ ))', a: ['<='], s: '<=' }, { l: '___', a: ['do'], s: 'do' }] },
 { k: 'term', task: 'Con un for <b>al estilo C</b>, escribe los números del <b>1 al 4</b>, uno por línea.', setup: {}, checks: [{ t: 'cmd', re: 'for\\s*\\(\\(', l: 'Has usado for (( ))' }, { t: 'out', re: '^1\\n2\\n3\\n4$', l: 'Sale 1 2 3 4' }], hint: 'for (( i=1; i<=4; i++ )); do echo $i; done', sol: ['for (( i=1; i<=4; i++ )); do echo $i; done'] },
 { k: 'recap', points: ['for a in * (o dir/*): un elemento por archivo; sin coincidencias, una vuelta con el patrón.', 'for (( i=0; i<5; i++ )): inicio, condición y paso; admite variables.', 'Dentro de (( )) las variables van sin $.', 'for i in $(cat f): una vuelta por palabra.', 'resultado=( $(ls) ) y for x in "${resultado[@]}".'], feyn: 'Explica por qué un for sobre * en un directorio vacío da una vuelta.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-9', title: 'Listas de parámetros: $* y $@', min: 8, steps: [
 { k: 'predict', type: 'mc', q: '<code>./s 1 2 "3   4" 5</code>. ¿Cuántas vueltas da <code>for i in "${@}"</code>?', o: ['4', '5', '1', '6'], a: 0 },
 { k: 'learn', h: 'difasteriscoat.sh', b: `
<p><code>\${*}</code> y <code>\${@}</code> devuelven la lista de todos los parámetros posicionales. Se diferencian cuando van <b>entre comillas</b>:</p>
<pre class="code">$ ./difasteriscoat.sh 1 2 "3   4" 5
Dólar asterisco.........:1 2 3 4 5        (1) no preserva espacios
Dólar asterisco comillas:1 2 3   4 5      (2) preserva espacios
Dólar arroba............:1 2 3 4 5        (1)
Dólar arroba comillas...:1 2 3   4 5      (2)</pre>
<div class="tbl"><table><tr><th>Bucle</th><th>Vueltas</th><th>Nota de la práctica</th></tr>
<tr><td><code>for i in \${*}</code></td><td>1 · 2 · 3 · 4 · 5</td><td>(3) Ignora las comillas: cada palabra por separado</td></tr>
<tr><td><code>for i in "\${*}"</code></td><td>1 2 3   4 5</td><td>(4) Toda la lista es una sola palabra</td></tr>
<tr><td><code>for i in \${@}</code></td><td>1 · 2 · 3 · 4 · 5</td><td>(5) Igual que \${*} sin comillas</td></tr>
<tr><td><code>for i in "\${@}"</code></td><td>1 · 2 · 3   4 · 5</td><td>(6) Respeta que «3   4» es un único argumento</td></tr></table></div>` },
 { k: 'learn', h: 'Cuál usar', b: `
<ol><li><code>\${*}</code> o <code>\${@}</code> sin comillas: cada palabra es un argumento, aunque en la llamada fuera entre comillas.</li>
<li><code>"\${*}"</code>: todo es <b>un único parámetro</b>. Útil si quieres que el usuario pueda escribir varias palabras sin comillas.</li>
<li><code>"\${@}"</code>: lo entrecomillado es un parámetro y lo demás, palabras sueltas. Es la forma correcta de <b>recorrer los argumentos</b>.</li></ol>
<pre class="code">for usuario in "\${@}"
do
    …
done</pre>` },
 { k: 'demo', h: 'Las cuatro formas', setup: { mk: [['difasteriscoat.sh', 'f', 0o775, '#!/bin/bash\n# Descripción: Muestra las diferencias entre los\n#              parámetros especiales * y @\necho "Dólar asterisco.........:"${*}\necho "Dólar asterisco comillas:${*}"\necho "Dólar arroba............:"${@}\necho "Dólar arroba comillas...:${@}"\necho "Bucle sobre dólar asterisco"\nfor i in ${*}\ndo\n    echo "Parámetro: ${i}"\ndone\necho "Bucle sobre dólar asterisco comillas"\nfor i in "${*}"\ndo\n    echo "Parámetro: ${i}"\ndone\necho "Bucle sobre dólar arroba"\nfor i in ${@}\ndo\n    echo "Parámetro: ${i}"\ndone\necho "Bucle sobre dólar arroba comillas"\nfor i in "${@}"\ndo\n    echo "Parámetro: ${i}"\ndone\n']] }, cmds: ['./difasteriscoat.sh 1 2 "3   4" 5'], notes: ['Compara las cuatro formas con un argumento que tiene espacios.'] },
 { k: 'q', type: 'match', q: 'Con <code>./s a "b c" d</code>, empareja cada bucle con las vueltas que da.', pairs: [['for x in $@', '4 vueltas'], ['for x in "$@"', '3 vueltas'], ['for x in "$*"', '1 vuelta'], ['for x in $*', '4 vueltas (igual que $@)']] },
 { k: 'q', type: 'mc', q: '¿Cuál es la forma correcta de recorrer los argumentos de un script, uno por vuelta, respetando los que llevan espacios?', o: ['for a in "${@}"', 'for a in ${*}', 'for a in "${*}"', 'for a in ${@}'], a: 0 },
 { k: 'q', type: 'mc', q: '<code>./s 1 2 "3   4" 5</code> con <code>echo "Dólar asterisco comillas:${*}"</code>. ¿Qué espacios se ven entre 3 y 4?', o: ['Los tres originales', 'Uno', 'Ninguno', 'Un salto de línea'], a: 0 },
 { k: 'term', task: '<code>args.sh</code> ya existe. Ejecútalo con tres argumentos de forma que el <b>segundo</b> sea <code>b c</code> (con el espacio) y comprueba que escribe tres líneas.', setup: { mk: [['args.sh', 'f', 0o775, '#!/bin/bash\nfor a in "${@}"\ndo\n    echo "[${a}]"\ndone\n']] }, checks: [{ t: 'cmd', re: 'args\\.sh \\S+ ("b c"|\'b c\'|b\\\\ c) \\S+', l: 'Has pasado b c como un solo argumento' }, { t: 'out', re: '^\\[b c\\]$', l: 'Una vuelta recibe [b c]' }], hint: './args.sh a "b c" d', sol: ['./args.sh a "b c" d'] },
 { k: 'recap', points: ['${*} y ${@} sin comillas: cada palabra por separado.', '"${*}": todo en un único parámetro.', '"${@}": un parámetro por argumento, respetando los entrecomillados.', 'Para recorrer argumentos: for x in "${@}".'], feyn: 'Explica qué escribe difasteriscoat.sh en el bucle con "${@}" y por qué.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-10', title: 'La variable IFS', min: 9, steps: [
 { k: 'predict', type: 'mc', q: '¿Qué escribe <code>IFS=. ; read a b c d <<< "10.0.2.15"; echo $d</code>?', o: ['15', '10.0.2.15', '10', 'Nada'], a: 0 },
 { k: 'learn', h: 'Qué es IFS', b: `
<p><b>IFS</b> (<i>Internal Field Separator</i>) indica qué caracteres separan los campos: los usa el bucle <code>for</code> al partir una lista y <code>read</code> al dividir una línea. Su valor por defecto son tres caracteres: <b>espacio, tabulador (\\t) y salto de línea (\\n)</b>.</p>
<p><code>echo \${IFS}</code> no muestra nada: sin comillas, IFS se divide con el propio IFS y no queda ninguna palabra. Para verlo:</p>
<pre class="code">$ echo "\${IFS}" | cat -et
 ^I$
$</pre>
<p><code>cat -e</code> marca el final de cada línea con <code>$</code> y <code>cat -t</code> escribe el tabulador como <code>^I</code>.</p>
<div class="key"><b>Guárdalo antes de cambiarlo</b>Antes de cambiar IFS, guarda su valor en otra variable (<code>old_IFS="\${IFS}"</code>) y recupéralo al terminar (<code>IFS="\${old_IFS}"</code>).</div>` },
 { k: 'learn', h: 'Recorrer líneas con espacios', b: `
<p>Si las líneas tienen espacios, un <code>for</code> sobre <code>$(cat f)</code> las parte: «linea 3» llega en dos vueltas. La solución es dejar <b>sólo el salto de línea</b> como separador:</p>
<pre class="code">old_IFS="\${IFS}"
IFS=$'\\n'
for linea in $(cat fichero)
do
    echo "\${linea}"
done
IFS="\${old_IFS}"</pre>` },
 { k: 'learn', h: 'Partir una línea por un carácter', b: `
<pre class="code">ip="1.2.3.4"
old_IFS="\${IFS}"
IFS=.
read ip1 ip2 ip3 ip4 <<< "\${ip}"
echo "\${ip1} \${ip2} \${ip3} \${ip4}"   # 1 2 3 4
IFS="\${old_IFS}"</pre>
<p><code><<<</code> pasa la cadena a <code>read</code> como entrada, y <code>read</code> reparte los trozos en las variables. Con un <code>for</code> pasa igual:</p>
<pre class="code">old_IFS="\${IFS}"
IFS=","
inputstr="a,b,c,d"
for field in \${inputstr}
do
     echo \${field}        # a, b, c y d en cuatro líneas
done
IFS="\${old_IFS}"</pre>` },
 { k: 'demo', h: 'IFS en acción', setup: { mk: [['lineas.txt', 'f', 0o664, 'linea1\nlinea2\nlinea 3\nlinea4\n']] }, cmds: ['echo "${IFS}" | cat -et', 'for linea in $(cat lineas.txt); do echo "${linea}"; done', 'old_IFS="${IFS}"', "IFS=$'\\n'", 'for linea in $(cat lineas.txt); do echo "${linea}"; done', 'IFS=.', 'read ip1 ip2 ip3 ip4 <<< "1.2.3.4"', 'echo "${ip1} ${ip2} ${ip3} ${ip4}"', 'IFS="${old_IFS}"'], notes: ['Espacio, ^I (tabulador) y el salto de línea.', '«linea 3» sale partida.', 'Se guarda el valor.', 'Sólo el salto de línea.', 'Ahora «linea 3» es una vuelta.', 'El punto como separador.', '', 'Cuatro variables.', 'Se recupera el valor original.'] },
 { k: 'q', type: 'mc', q: 'Al escribir <code>echo "${IFS}" | cat -et</code>, ¿qué significa <code>^I</code>?', o: ['Un tabulador', 'El final de línea', 'Un espacio', 'Un carácter no imprimible cualquiera'], a: 0 },
 { k: 'q', type: 'order', q: 'Ordena las líneas para recorrer un fichero <b>línea a línea</b>.', items: ['old_IFS="${IFS}"', "IFS=$'\\n'", 'for linea in $(cat fichero)', 'do echo "${linea}"; done', 'IFS="${old_IFS}"'] },
 { k: 'q', type: 'mc', q: '<code>IFS=","; v="a,b,c"; for x in ${v}; do echo $x; done</code>. ¿Cuántas líneas escribe?', o: ['3', '1', '5', '0'], a: 0 },
 { k: 'q', type: 'fill', q: 'Completa el reparto de la IP en cuatro variables.', blanks: [{ l: 'IFS=___', a: ['.', '"."', "'.'"], s: '.' }, { l: 'read b1 b2 b3 b4 ___ "${ip}"', a: ['<<<'], s: '<<<' }] },
 { k: 'term', task: 'La variable <code>ip</code> vale <code>192.168.1.20</code>. Cambia IFS para repartirla con <code>read</code> en cuatro variables y escribe <b>sólo el cuarto byte</b>.', setup: {}, checks: [{ t: 'cmd', re: 'IFS=["\']?\\.', l: 'Has puesto el punto como separador' }, { t: 'cmd', re: 'read .*<<<', l: 'Has usado read con <<<' }, { t: 'out', re: '^20$', l: 'Ha escrito 20' }], hint: 'IFS=. ; read a b c d <<< "${ip}"; echo ${d}', sol: ['ip=192.168.1.20', 'IFS=.', 'read a b c d <<< "${ip}"', 'echo ${d}'] },
 { k: 'recap', points: ['IFS por defecto: espacio, tabulador y salto de línea.', 'echo "${IFS}" | cat -et → « ^I$» y «$».', 'Guarda IFS en old_IFS antes de cambiarlo y recupéralo después.', "IFS=$'\\n' para recorrer líneas con espacios.", 'IFS=. + read a b c d <<< "${ip}" para partir una IP.'], feyn: 'Explica por qué un for sobre $(cat f) parte las líneas con espacios y cómo se evita.' }
]},
/* ---------------------------------------------------------------- */
{ id: 'l9-11', title: 'Ejercicios de la práctica', min: 14, steps: [
 { k: 'predict', type: 'mc', q: 'Ejercicio 4: copiar un archivo del primer directorio al segundo si en el segundo no existe <b>o</b> si es más reciente. ¿Qué condición usas?', o: ['[ ! -e "${2}/${a}" ] || [ "${1}/${a}" -nt "${2}/${a}" ]', '[ -e "${2}/${a}" ] && [ "${1}/${a}" -ot "${2}/${a}" ]', '[ "${1}/${a}" -nt "${2}" ]', '[ -f "${2}/${a}" ]'], a: 0 },
 { k: 'learn', h: 'Ejercicios 1 a 3', b: `
<p><b>1.</b> Renombrar los ejecutables de <code>~/bin</code> añadiendo <code>.sh</code>:</p>
<pre class="code">#!/bin/bash
for a in ~/bin/*
do
    if [ -f "\${a}" ] && [ -x "\${a}" ] && [[ "\${a}" != *.sh ]]
    then
        mv "\${a}" "\${a}.sh"
    fi
done</pre>
<p><code>-f</code> descarta los directorios (también tienen x) y el comodín de <code>[[ ]]</code> evita poner <code>.sh</code> dos veces.</p>
<p><b>2.</b> ¿Existen estos usuarios?</p>
<pre class="code">#!/bin/bash
for usuario in "\${@}"
do
    grep "^\${usuario}:" /etc/passwd > /dev/null
    if [ \${?} -eq 0 ]
    then
        echo "El usuario \${usuario} existe"
    else
        echo "El usuario \${usuario} no existe"
    fi
done</pre>
<p><b>3.</b> Listar el contenido de varios directorios:</p>
<pre class="code">#!/bin/bash
for dir in "\${@}"
do
    if [ -d "\${dir}" ]
    then
        echo "Contenido de \${dir}:"
        ls "\${dir}"
    else
        echo "\${dir} no es un directorio accesible"
    fi
done</pre>` },
 { k: 'learn', h: 'Ejercicios 4 y 5', b: `
<p><b>4.</b> Copiar si no existe o si es más reciente (con el patrón de la práctica: la lista de <code>ls</code>):</p>
<pre class="code">#!/bin/bash
if [ \${#} -ne 2 ] || [ ! -d "\${1}" ] || [ ! -d "\${2}" ]
then
    echo "Uso: \${0} dir_origen dir_destino"
    exit 1
fi
for a in $(ls "\${1}")
do
    if [ -f "\${1}/\${a}" ]
    then
        if [ ! -e "\${2}/\${a}" ] || [ "\${1}/\${a}" -nt "\${2}/\${a}" ]
        then
            cp "\${1}/\${a}" "\${2}"
        fi
    fi
done</pre>
<p><b>5.</b> Borrar los archivos de una extensión anteriores a una fecha. La pista de la práctica es <code>ls --full-time</code>, que escribe la fecha como AAAA-MM-DD en el <b>sexto campo</b>. Con ese formato, el orden alfabético coincide con el cronológico, así que basta comparar cadenas con <code>&lt;</code>:</p>
<pre class="code">#!/bin/bash
# Uso: borraviejos directorio AAAA-MM-DD .ext
for f in "\${1}"/*"\${3}"
do
    if [ -f "\${f}" ]
    then
        fecha=$(ls --full-time "\${f}" | cut -d" " -f6)
        if [[ "\${fecha}" < "\${2}" ]]
        then
            rm "\${f}"
        fi
    fi
done</pre>
<div class="analogy"><b>Por qué cut -d" " vale aquí</b>Con un solo fichero, <code>ls --full-time</code> separa las columnas con un único espacio, así que la fecha es el campo 6.</div>` },
 { k: 'demo', h: 'Ejercicios 4 y 5 en marcha', setup: { mk: [['origen', 'd', 0o775], ['destino', 'd', 0o775], ['logs', 'd', 0o775], ['origen/a.txt', 'f', 0o664, 'a nuevo\n'], ['origen/b.txt', 'f', 0o664, 'b origen\n'], ['destino/b.txt', 'f', 0o664, 'b destino\n'], ['logs/red.log', 'f', 0o664, 'red\n'], ['logs/app.log', 'f', 0o664, 'app\n'], ['copianuevos.sh', 'f', 0o775, '#!/bin/bash\nif [ ${#} -ne 2 ] || [ ! -d "${1}" ] || [ ! -d "${2}" ]\nthen\n    echo "Uso: ${0} dir_origen dir_destino"\n    exit 1\nfi\nfor a in $(ls "${1}")\ndo\n    if [ -f "${1}/${a}" ]\n    then\n        if [ ! -e "${2}/${a}" ] || [ "${1}/${a}" -nt "${2}/${a}" ]\n        then\n            cp "${1}/${a}" "${2}"\n            echo "Copiado: ${a}"\n        fi\n    fi\ndone\n'], ['borraviejos.sh', 'f', 0o775, '#!/bin/bash\nfor f in "${1}"/*"${3}"\ndo\n    if [ -f "${f}" ]\n    then\n        fecha=$(ls --full-time "${f}" | cut -d" " -f6)\n        if [[ "${fecha}" < "${2}" ]]\n        then\n            echo "Borrado: ${f} (${fecha})"\n            rm "${f}"\n        fi\n    fi\ndone\n']], dates: [['origen/b.txt', '2024-01-01 09:00'], ['destino/b.txt', '2025-01-01 09:00'], ['logs/red.log', '2024-03-15 10:00']] }, cmds: ['./copianuevos.sh origen destino', 'ls destino', 'ls --full-time logs/red.log', './borraviejos.sh logs 2025-01-01 .log', 'ls logs'], notes: ['a.txt no estaba; b.txt del destino es más reciente.', '', 'La fecha es el sexto campo.', 'Sólo red.log es anterior a 2025.', ''] },
 { k: 'q', type: 'multi', q: 'Ejercicio 1: ¿qué condiciones hacen falta para renombrar <code>${a}</code>?', o: ['[ -f "${a}" ]', '[ -x "${a}" ]', '[[ "${a}" != *.sh ]]', '[ -d "${a}" ]', '[ -s "${a}" ]'], a: [0, 1, 2] },
 { k: 'q', type: 'mc', q: 'Ejercicio 5: ¿por qué se pueden comparar las fechas con <code>[[ "${fecha}" < "${2}" ]]</code>?', o: ['Con el formato AAAA-MM-DD, el orden alfabético coincide con el cronológico', 'Porque [[ ]] convierte las fechas en números', 'Porque < compara números en [[ ]]', 'No se puede: hay que usar -lt'], a: 0 },
 { k: 'q', type: 'mc', q: 'Ejercicio 2: tras <code>grep "^${usuario}:" /etc/passwd > /dev/null</code>, ¿qué indica <code>${?}</code> igual a 0?', o: ['Que el usuario existe', 'Que no existe', 'Que grep falló', 'Que /etc/passwd está vacío'], a: 0 },
 { k: 'term', task: 'Ejercicio 3: <code>listadirs.sh</code> ya existe. Ejecútalo con los argumentos <code>uno</code>, <code>nada</code> y <code>dos</code> (nada no existe) y observa que no se detiene en el error.', setup: { mk: [['uno', 'd', 0o775], ['dos', 'd', 0o775], ['uno/fichero1', 'f', 0o664, ''], ['dos/fichero2', 'f', 0o664, ''], ['listadirs.sh', 'f', 0o775, '#!/bin/bash\nfor dir in "${@}"\ndo\n    if [ -d "${dir}" ]\n    then\n        echo "Contenido de ${dir}:"\n        ls "${dir}"\n    else\n        echo "${dir} no es un directorio accesible"\n    fi\ndone\n']] }, checks: [{ t: 'cmd', re: 'listadirs\\.sh uno nada dos', l: 'Has pasado los tres argumentos' }, { t: 'out', re: '^nada no es un directorio accesible$', l: 'Avisa de nada' }, { t: 'out', re: '^fichero2$', l: 'Sigue y lista dos' }], hint: './listadirs.sh uno nada dos', sol: ['./listadirs.sh uno nada dos'] },
 { k: 'recap', points: ['Ej. 1: for a in ~/bin/*; -f, -x y [[ != *.sh ]]; mv "${a}" "${a}.sh".', 'Ej. 2: for u in "${@}"; grep "^${u}:" /etc/passwd > /dev/null y ${?}.', 'Ej. 3: for d in "${@}"; -d y ls; sin exit dentro del bucle.', 'Ej. 4: no existe (! -e) o es más nuevo (-nt) → cp.', 'Ej. 5: ls --full-time | cut -d" " -f6 y [[ fecha < límite ]].'], feyn: 'Explica por qué el ejercicio 3 no usa exit dentro del bucle.' }
]}
],
bossQs: [
 { id: 'b9-1', ref: 'l9-2', q: '<code>v=(gato perro loro)</code>. ¿Qué escribe <code>echo ${#v}</code>?', o: ['4', '3', 'gato', '13'], a: 0 },
 { id: 'b9-2', ref: 'l9-2', q: '¿Cómo se escribe el número de elementos del vector <code>v</code>?', o: ['${#v[*]}', '${#v}', '${v[#]}', '$#v'], a: 0 },
 { id: 'b9-3', ref: 'l9-3', q: '<code>v=(a b c d e f)</code>. ¿Qué escribe <code>echo ${v[*]:1:3}</code>?', o: ['b c d', 'a b c', 'b c', 'c d e'], a: 0 },
 { id: 'b9-4', ref: 'l9-3', q: '<code>f=("manzana roja" pera)</code>. ¿Cuántos argumentos recibe <code>./s "${f[*]}"</code>?', o: ['1', '2', '3', '0'], a: 0 },
 { id: 'b9-5', ref: 'l9-4', q: '<code>s=abcdefgh</code>. ¿Qué escribe <code>echo ${s: -3}</code>?', o: ['fgh', 'abc', 'defgh', 'Un error'], a: 0 },
 { id: 'b9-6', ref: 'l9-5', q: '¿Qué guarda <code>r=\'ls\'</code>?', o: ['El texto ls', 'La salida de ls', 'Un vector con los archivos', 'Nada'], a: 0 },
 { id: 'b9-7', ref: 'l9-6', q: '<code>var="uno dos tres"</code>. ¿Cuántas vueltas da <code>for p in "${var}"</code>?', o: ['1', '3', '0', '2'], a: 0 },
 { id: 'b9-8', ref: 'l9-7', q: '<code>n=5</code>. ¿Qué recorre <code>for i in {1..$n}</code>?', o: ['Una vuelta con el texto {1..5}', 'Del 1 al 5', 'Nada', 'Del 1 al n'], a: 0 },
 { id: 'b9-9', ref: 'l9-8', q: '¿Qué escribe <code>for ((i=2; i<8; i+=2)); do echo -n "$i "; done</code>?', o: ['2 4 6', '2 4 6 8', '2 3 4 5 6 7', '0 2 4 6'], a: 0 },
 { id: 'b9-10', ref: 'l9-9', q: '<code>./s a "b c" d</code>. ¿Cuántas vueltas da <code>for x in $@</code> (sin comillas)?', o: ['4', '3', '1', '2'], a: 0 },
 { id: 'b9-11', ref: 'l9-10', q: 'Para recorrer las líneas de un fichero que tienen espacios con <code>for l in $(cat f)</code>, ¿qué valor das a IFS?', o: ["$'\\n'", "' '", '","', 'Ninguno: no hace falta'], a: 0 },
 { id: 'b9-12', ref: 'l9-11', q: 'Ejercicio 4: el archivo se copia cuando…', o: ['No existe en el destino o el de origen es más reciente', 'Existe en el destino', 'El de destino es más reciente', 'Siempre'], a: 0 }
],
practice: [
 { id: 'p9-1', ref: 'l9-1', type: 'mc', q: '¿Qué separa los elementos de una lista en shell?', o: ['Los caracteres del IFS: espacio, tabulador y salto de línea', 'Sólo las comas', 'Los corchetes', 'Los dos puntos'], a: 0 },
 { id: 'p9-2', ref: 'l9-1', type: 'tf', q: '<code>frutas=manzana pera</code> guarda las dos palabras en frutas.', a: false, e: '<p>Sin comillas, pera se toma como una orden. Hay que escribir <code>frutas="manzana pera"</code>.</p>' },
 { id: 'p9-3', ref: 'l9-1', type: 'mc', q: '<code>l="a b"; l=${l}" c"</code>. ¿Qué escribe <code>echo ${l}</code>?', o: ['a b c', 'a b" c"', 'c', 'a b'], a: 0 },
 { id: 'p9-4', ref: 'l9-2', type: 'mc', q: '<code>v=(uno dos tres)</code>. ¿Qué escribe <code>echo ${v}</code>?', o: ['uno', 'uno dos tres', '3', 'Nada'], a: 0 },
 { id: 'p9-5', ref: 'l9-2', type: 'mc', q: '<code>v=(uno dos tres)</code>. ¿Qué escribe <code>echo $v[2]</code> (sin llaves)?', o: ['uno[2]', 'tres', 'dos', 'Un error'], a: 0 },
 { id: 'p9-6', ref: 'l9-2', type: 'cmd', q: 'Añade <code>cobaya</code> al final del vector <code>mascotas</code>.', a: ['mascotas\\+=\\("?cobaya"?\\)'], s: 'mascotas+=(cobaya)' },
 { id: 'p9-7', ref: 'l9-2', type: 'mc', q: '<code>v=(a b); v+=(c d)</code>. ¿Qué escribe <code>echo ${#v[@]}</code>?', o: ['4', '2', '1', '3'], a: 0 },
 { id: 'p9-8', ref: 'l9-3', type: 'mc', q: '<code>animales=(elefante loro gato oso perro caballo cerdo pato vaca)</code>. ¿Qué escribe <code>echo ${animales[*]:3}</code>?', o: ['oso perro caballo cerdo pato vaca', 'gato oso perro', 'elefante loro gato', 'oso'], a: 0 },
 { id: 'p9-9', ref: 'l9-3', type: 'mc', q: 'Con el mismo vector, ¿qué escribe <code>echo ${animales[*]: -3}</code>?', o: ['cerdo pato vaca', 'elefante loro gato', 'pato vaca', 'oso perro caballo'], a: 0 },
 { id: 'p9-10', ref: 'l9-3', type: 'tf', q: '<code>${v[*]: -2}</code> y <code>${v[*]:-2}</code> dan lo mismo.', a: false, e: '<p>Sin el espacio, <code>:-</code> es el operador de valor por defecto. Para contar desde el final hace falta el espacio.</p>' },
 { id: 'p9-11', ref: 'l9-3', type: 'mc', q: '<code>v=("x y" z)</code>. ¿Qué expresión, entre comillas, pasa exactamente <b>dos</b> argumentos?', o: ['"${v[@]}"', '"${v[*]}"', '${v[*]}', '"${v}"'], a: 0, e: '<p>Sólo "${v[@]}" da un argumento por elemento (2). "${v[*]}" da uno; ${v[*]} sin comillas da tres; "${v}" es el primer elemento.</p>' },
 { id: 'p9-12', ref: 'l9-4', type: 'mc', q: '<code>s=abcABC123ABCabc</code>. ¿Qué escribe <code>echo ${s: -4:2}</code>?', o: ['Ca', 'Cabc', 'ab', 'BC'], a: 0 },
 { id: 'p9-13', ref: 'l9-4', type: 'mc', q: '<code>s=Linux</code>. ¿Qué escribe <code>echo ${#s}</code>?', o: ['5', '1', 'Linux', '4'], a: 0 },
 { id: 'p9-14', ref: 'l9-4', type: 'fill', q: 'Completa: los tres primeros caracteres de <code>s</code>.', blanks: [{ l: 'echo ${s:___:3}', a: ['0'], s: '0' }] },
 { id: 'p9-15', ref: 'l9-4', type: 'mc', q: '<code>a="Hola"; a+=" mundo"</code>. ¿Qué vale a?', o: ['Hola mundo', 'Hola', ' mundo', 'Hola+ mundo'], a: 0 },
 { id: 'p9-16', ref: 'l9-5', type: 'mc', q: '¿Qué crea <code>r=( $(ls) )</code>?', o: ['Un vector con un elemento por palabra de la salida de ls', 'Una cadena con la salida de ls', 'La cadena «ls»', 'Un error'], a: 0 },
 { id: 'p9-17', ref: 'l9-5', type: 'tf', q: 'En <code>$( orden )</code>, igual que en <code>[ ]</code>, los espacios junto a los paréntesis son obligatorios.', a: false },
 { id: 'p9-18', ref: 'l9-6', type: 'mc', q: '<code>for f in pera kiwi uva; do echo -n "[$f] "; done</code>. ¿Qué escribe?', o: ['[pera] [kiwi] [uva]', '[pera kiwi uva]', '[f] [f] [f]', 'Nada'], a: 0 },
 { id: 'p9-19', ref: 'l9-6', type: 'mc', q: 'En el ejemplo que borra lo no ejecutable de ~/bin, ¿por qué se comprueba antes <code>! -d</code>?', o: ['Porque los directorios también pueden tener permiso de ejecución', 'Porque rm no borra ficheros', 'Porque ls no lista directorios', 'Para que el bucle sea más rápido'], a: 0 },
 { id: 'p9-20', ref: 'l9-6', type: 'mc', q: '¿Por qué <code>for a in ~/bin/*</code> es más seguro que <code>for a in `ls ~/bin`</code>?', o: ['El patrón da un elemento por archivo, aunque el nombre tenga espacios', 'Es más rápido', 'Incluye los ocultos', 'No hay diferencia'], a: 0 },
 { id: 'p9-21', ref: 'l9-7', type: 'mc', q: '¿Qué escribe <code>for i in {1..5}; do echo -n "$i"; done</code>?', o: ['12345', '1..5', '15', '{1..5}'], a: 0 },
 { id: 'p9-22', ref: 'l9-7', type: 'cmd', q: 'Escribe la cabecera de un for que recorra del 1 al valor de la variable <code>n</code> usando <code>seq</code>.', a: ['for \\w+ in \\$\\(\\s*seq 1 "?\\$\\{?n\\}?"?\\s*\\)'], s: 'for i in $(seq 1 ${n})' },
 { id: 'p9-23', ref: 'l9-8', type: 'mc', q: '<code>m=3</code>. ¿Qué escribe <code>for (( n=1; n<=m; n++ )); do echo -n $n; done</code>?', o: ['123', '12', '0123', 'Un error: falta el $ de m'], a: 0 },
 { id: 'p9-24', ref: 'l9-8', type: 'mc', q: 'En un directorio vacío, ¿cuántas vueltas da <code>for a in *</code>?', o: ['1, con el propio asterisco', '0', 'Una por archivo oculto', 'Da error'], a: 0 },
 { id: 'p9-25', ref: 'l9-9', type: 'mc', q: '<code>./s 1 2 "3   4" 5</code>. ¿Cuántas vueltas da <code>for i in "${*}"</code>?', o: ['1', '4', '5', '0'], a: 0 },
 { id: 'p9-26', ref: 'l9-9', type: 'match', q: 'Empareja.', pairs: [['"${@}"', 'un parámetro por argumento'], ['"${*}"', 'todo en un único parámetro'], ['${*}', 'una palabra por parámetro'], ['${#}', 'número de argumentos']] },
 { id: 'p9-27', ref: 'l9-10', type: 'mc', q: '¿Qué escribe <code>echo ${IFS}</code> (sin comillas)?', o: ['Una línea vacía', 'Espacio, tabulador y salto de línea visibles', '^I$', 'Un error'], a: 0 },
 { id: 'p9-28', ref: 'l9-10', type: 'mc', q: '¿Para qué se hace <code>old_IFS="${IFS}"</code>?', o: ['Para recuperar el valor original después de cambiarlo', 'Para borrar IFS', 'Para que IFS sea la coma', 'Es obligatorio antes de cualquier for'], a: 0 },
 { id: 'p9-29', ref: 'l9-11', type: 'mc', q: 'Ejercicio 5: con <code>ls --full-time f | cut -d" " -f6</code>, ¿qué se obtiene?', o: ['La fecha, con el formato AAAA-MM-DD', 'La hora', 'El tamaño', 'El nombre'], a: 0 },
 { id: 'p9-30', ref: 'l9-11', type: 'mc', q: 'Ejercicio 2: ¿qué patrón de grep comprueba que el usuario es exactamente el primer campo?', o: ['"^${usuario}:"', '"${usuario}"', '"${usuario}$"', '":${usuario}:"'], a: 0 }
],
flash: [
 ['Lista', 'Palabras separadas por el IFS · frutas="manzana piña pera" (con comillas)'],
 ['IFS', 'Espacio, tabulador y salto de línea · echo "${IFS}" | cat -et'],
 ['Vector', 'v=(a b c) · v+=(d) · ${v[0]} es el primero'],
 ['${v} / ${#v}', 'El primer elemento / longitud del primer elemento (¡trampa!)'],
 ['${#v[*]}', 'Número de elementos (también ${#v[@]})'],
 ['${v[*]:p:n}', 'n elementos desde p · ${v[*]: -3} los 3 últimos (espacio antes del menos)'],
 ['"${v[*]}" / "${v[@]}"', 'Una sola cadena / un argumento por elemento'],
 ['${s:p:n}', 'Subcadena · ${s:7: -3} quita los 3 últimos · ${#s} longitud'],
 ['Sustitución', '`orden` o $( orden ) · r=\'ls\' es el texto ls · r=( $(ls) ) es un vector'],
 ['for … in', 'for x in lista; do …; done · lista sin comillas'],
 ['Secuencias', '{1..5} · {1..10..2} · las llaves no admiten variables → $(seq 1 ${n})'],
 ['Estilo C', 'for (( i=0; i<5; i++ )) · variables sin $'],
 ['for a in *', 'Un elemento por archivo · vacío → una vuelta con *'],
 ['$* y $@', '"$*" una palabra · "$@" un argumento por parámetro · sin comillas, palabra a palabra'],
 ['Líneas con espacios', "old_IFS=\"${IFS}\"; IFS=$'\\n'; for l in $(cat f) …; IFS=\"${old_IFS}\""],
 ['Partir una IP', 'IFS=. ; read a b c d <<< "${ip}"']
],
cheat: `
<div class="panel"><h3>P09 · Listas y vectores</h3><table><tr><td><code>l="a b c"</code> · <code>l="\${l} d"</code></td><td>lista (comillas) · añadir</td></tr><tr><td><code>v=(a b c)</code> · <code>v+=(d)</code></td><td>vector · añadir</td></tr><tr><td><code>\${v[i]}</code> · <code>\${v}</code></td><td>elemento i (desde 0) · el primero</td></tr><tr><td><code>\${#v[*]}</code> · <code>\${#v}</code></td><td>nº de elementos · ¡longitud del primero!</td></tr><tr><td><code>\${v[*]:p:n}</code> · <code>\${v[*]: -n}</code></td><td>trozo · los n últimos</td></tr><tr><td><code>"\${v[*]}"</code> · <code>"\${v[@]}"</code></td><td>1 cadena · 1 argumento por elemento</td></tr><tr><td><code>r=( $(ls) )</code></td><td>vector con la salida de una orden</td></tr></table></div>
<div class="panel"><h3>P09 · Cadenas</h3><table><tr><td><code>"\${a} \${b}"</code> · <code>a+="x"</code></td><td>concatenar</td></tr><tr><td><code>\${s:p:n}</code> · <code>\${s:p}</code></td><td>subcadena · hasta el final</td></tr><tr><td><code>\${s: -n}</code> · <code>\${s:p: -n}</code></td><td>los n últimos · quitar los n últimos</td></tr><tr><td><code>\${#s}</code></td><td>longitud</td></tr></table></div>
<div class="panel"><h3>P09 · for</h3><table><tr><td><code>for x in \${lista}</code></td><td>sin comillas: una vuelta por palabra</td></tr><tr><td><code>for x in "\${v[@]}"</code> · <code>"\${@}"</code></td><td>vector · argumentos</td></tr><tr><td><code>{1..5}</code> · <code>{1..10..2}</code> · <code>$(seq 1 \${n})</code></td><td>secuencias (llaves sin variables)</td></tr><tr><td><code>for f in dir/*</code></td><td>ficheros (vacío → *)</td></tr><tr><td><code>for (( i=0; i&lt;n; i++ ))</code></td><td>estilo C, sin $</td></tr><tr><td><code>for p in $(cat f)</code></td><td>palabras de una orden</td></tr><tr><td><code>IFS=$'\\n'</code> · <code>IFS=. ; read a b &lt;&lt;&lt; "\${ip}"</code></td><td>líneas · partir por un carácter</td></tr></table></div>`
});
