# Cursos de Python: paquete de publicación

Canal: @UniversoCienciaDatos · Formato: horizontal 1920×1080, ~5–7 min (más si el tema lo amerita), sin cara.
Voz: Alex (`alex_nicola`, Kokoro, gratis). Cada video tiene su notebook en `Notebook/<Serie>/`.

**Antes de publicar:** merge a `main` y `python3 scripts/notebook.py link <ruta>` debe decir "Está en main".

Plantilla por video:

```
## Serie · NN · Tema
**Título:** Tema | Serie (≤ 60 caracteres, palabra clave al inicio, sin #N)
**Alternativas:** …
**Plantilla:** A / B / C
**Miniatura:** `Mini-NN-Tema` → "3–4 PALABRAS"
**Notebook:** Notebook/<Serie>/<NN-tema>.ipynb (¿en main? sí/no)

**Descripción:**
> [Línea 1: qué da el video, con las palabras que la gente busca]
> [Línea 2: valor concreto]
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/<Serie>/<NN-tema>.ipynb
>
> [Resumen breve]
>
> Capítulos:
> 00:00 …
> (El código está en el minuto mm:ss)
>
> Fuentes: …
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125

**#:** #python #numpy #cienciadedatos … (3 a 5)
**Comentario fijado:** …
```

---

## Numpy 1D · 01 · De listas a arreglos
**Título:** De listas a arreglos | Numpy 1D
**Alternativas:** NumPy desde cero: de listas a arreglos | Numpy 1D · Tu primer arreglo de NumPy | Numpy 1D
**Plantilla:** A (6 bloques Concepto → Código)
**Video:** `out/N01-ListasArreglos.mp4` (5:18, 1920×1080)
**Miniatura:** `Mini-N01-ListasArreglos` → "1 MILLÓN DE NÚMEROS": LISTA [1, 2, 3] 36 MB (rojo) → NUMPY [1 2 3] 8 MB (verde). Dato del video (01:24).
**Notebook:** Notebook/Numpy-1D/01-listas-a-arreglos.ipynb (¿en main? **sí**: el link de Colab funciona)
**Descripción:** `videos/n01-listas-arreglos/descripcion.txt`

**Descripción:**
> Aprende NumPy desde cero: pasa de listas de Python a arreglos (arrays) y entiende por qué son más rápidos.
> Creas tu primer arreglo, ves sus tipos de datos (dtype), los cambias con astype, fabricas arreglos con zeros, arange y linspace, y los graficas con Matplotlib.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Numpy-1D/01-listas-a-arreglos.ipynb
>
> Video 1 de Numpy 1D, el curso de NumPy desde cero para llegar a Ciencia de Datos. Mismos números, misma operación… pero una lista y un arreglo dan resultados distintos. Aquí ves por qué, con código real y ejemplos de industria, ciencia y día a día.
>
> Capítulos:
> 00:00 La pregunta
> 00:17 ¿Qué es NumPy?
> 00:43 Tu primer arreglo
> 01:24 Arreglos vs listas
> 01:56 Tipos de datos
> 02:26 Cambiar el tipo
> 03:01 Funciones fábrica
> 03:34 Graficar arreglos
> 03:57 Dónde se usa
> 04:20 Plus: Ciencia de Datos
> 04:42 Reto y resumen
> 05:04 Cierre
>
> El código está en pantalla desde el minuto 00:43, y completo en el notebook.
> Reto: ¿por qué la gráfica sale en escalones? Respóndelo en los comentarios.
>
> Fuentes: documentación oficial de NumPy (numpy.org). Tiempos y memoria medidos en el notebook (varían según la computadora). Ejemplos simplificados.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #numpy #cienciadedatos #programacion

**#:** #python #numpy #cienciadedatos #programacion
**Comentario fijado:** 🧩 Reto: crea 50 números entre 0 y 10 con linspace, conviértelos a enteros y grafícalos. ¿Por qué sale en escalones? Respóndelo aquí 👇 (el notebook de Colab está en la descripción). La respuesta, en el próximo video.

---

## Numpy 1D · 02 · Índices y cortes
**Título:** Índices y cortes en NumPy | Numpy 1D
**Alternativas:** Accede a los elementos al estilo NumPy | Numpy 1D · Cómo leer y cambiar un arreglo de NumPy | Numpy 1D
**Plantilla:** A (3 bloques + respuesta del reto del video 1)
**Video:** `out/N02-IndicesCortes.mp4` (4:02, 1920×1080)
**Miniatura:** `Mini-N02-IndicesCortes` → casillas 10 [0 30 40] 50 con el corte [1:4] marcado + "¡CAMBIÓ EL ORIGINAL!" (la trampa del gancho)
**Notebook:** Notebook/Numpy-1D/02-indices-y-cortes.ipynb (en main ✓, link de Colab funcionando)
**Descripción:** `videos/n02-indices-cortes/descripcion.txt`

**Descripción:**
> Aprende índices y cortes (slicing) en NumPy: cómo leer, cambiar y seleccionar los elementos de un arreglo.
> Usas índices positivos y negativos, cortes con inicio, fin y paso, listas de posiciones (fancy indexing) y entiendes la diferencia entre vista y copia.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Numpy-1D/02-indices-y-cortes.ipynb
>
> Video 2 de Numpy 1D, el curso de NumPy desde cero para llegar a Ciencia de Datos. Cambias una parte de una lista y el original sigue igual; haces lo mismo con un arreglo y el original cambia. Aquí ves por qué, con código real y ejemplos de industria, ciencia y día a día.
>
> Capítulos:
> 00:00 La trampa
> 00:18 Respuesta del reto
> 00:35 Tres formas de leer
> 00:53 Índices de un arreglo
> 01:28 Modificar con cortes
> 02:10 Elementos dispersos
> 02:37 Dónde se usa
> 03:05 Plus: Ciencia de Datos
> 03:26 Reto y resumen
> 03:48 Cierre
>
> El código está en pantalla desde el minuto 00:53, y completo en el notebook.
> Reto: del 1 al 10, invertido y uno de cada tres, en un solo corte. ¿Qué sale? Respóndelo en los comentarios.
>
> Video anterior: De listas a arreglos | Numpy 1D
>
> Fuentes: documentación oficial de NumPy (numpy.org). Ejemplos simplificados con datos inventados.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #numpy #cienciadedatos #programacion

**#:** #python #numpy #cienciadedatos #programacion
**Comentario fijado:** 🧩 Reto: crea los números del 1 al 10 con arange, inviértelos y quédate con uno de cada tres en UN solo corte. ¿Qué sale? Respóndelo aquí 👇 (el notebook de Colab está en la descripción). La respuesta, en el próximo video.

---

## Numpy 1D · 03 · Operaciones vectorizadas
**Título:** Operaciones vectorizadas en NumPy | Numpy 1D
**Alternativas:** Adiós al ciclo for: vectoriza con NumPy | Numpy 1D · Calcula sin ciclos for con NumPy | Numpy 1D
**Plantilla:** A (5 bloques + respuesta del reto del video 2)
**Video:** `out/N03-Vectorizadas.mp4` (4:46, 1920×1080)
**Miniatura:** `Mini-N03-Vectorizadas` → ×1,000,000 · CICLO FOR 74 ms (rojo) → NUMPY 1.5 ms (verde) (el dato del gancho)
**Notebook:** Notebook/Numpy-1D/03-operaciones-vectorizadas.ipynb (en main ✓, link de Colab funcionando)
**Descripción:** `videos/n03-vectorizadas/descripcion.txt`

**Descripción:**
> Aprende operaciones vectorizadas en NumPy: calcula con arreglos completos sin escribir ciclos for, y mucho más rápido.
> Usas suma, resta, multiplicación y división con arreglos, potencias, división entera y residuo, combinas arreglos elemento a elemento, encadenas operaciones y usas funciones matemáticas como np.sqrt y np.exp.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Numpy-1D/03-operaciones-vectorizadas.ipynb
>
> Video 3 de Numpy 1D, el curso de NumPy desde cero para llegar a Ciencia de Datos. Un millón de temperaturas de Celsius a Fahrenheit: con un ciclo for tarda 74 milisegundos; con NumPy, 1.5. Aquí ves cómo y por qué, con código real y ejemplos de comercio, ciencia y día a día.
>
> Capítulos:
> 00:00 Adiós al for
> 00:22 Respuesta del reto
> 00:34 ¿Qué es vectorizar?
> 00:56 Operaciones vectorizadas
> 01:18 Potencias, división entera y residuo
> 01:52 Combinar arreglos
> 02:22 Encadenar operaciones
> 02:48 Funciones matemáticas
> 03:13 Dónde se usa
> 03:39 Plus: Ciencia de Datos
> 04:05 Reto y resumen
> 04:32 Cierre
>
> El código está en pantalla desde el minuto 00:56, y completo en el notebook.
> Reto: suma los cuadrados de los números impares del 1 al 10, en una sola línea y sin for. Respóndelo en los comentarios.
>
> Video anterior: Índices y cortes en NumPy | Numpy 1D
>
> Fuentes: documentación oficial de NumPy (numpy.org). Tiempos medidos con timeit en el notebook (varían según la computadora). Ejemplos simplificados con datos inventados.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #numpy #cienciadedatos #programacion

**#:** #python #numpy #cienciadedatos #programacion
**Comentario fijado:** 🧩 Reto: suma los cuadrados de los impares del 1 al 10 en UNA línea y sin for (pista: a % 2). ¿Cuánto te dio? Respóndelo aquí 👇 (el notebook de Colab está en la descripción). La respuesta, en el próximo video.

---

## Numpy 1D · 04 · Máscaras booleanas
**Título:** Máscaras booleanas en NumPy | Numpy 1D
**Alternativas:** Filtra datos sin for: máscaras de NumPy | Numpy 1D · Arreglos booleanos y máscaras | Numpy 1D
**Plantilla:** A (4 bloques + respuesta del reto del video 3)
**Video:** `out/N04-Mascaras.mp4` (4:13, 1920×1080)
**Miniatura (A, elegida por el dueño):** `Mini-N04-Mascaras` → DATOS [21 33 19 35 28 31 24] → MÁSCARA > 30 (plantilla con huecos) → SOLO PASAN [33 35 31]
**Notebook:** Notebook/Numpy-1D/04-mascaras-booleanas.ipynb (en main ✓, link de Colab funcionando)
**Descripción:** `videos/n04-mascaras/descripcion.txt`

**Descripción:**
> Aprende máscaras booleanas en NumPy: filtra, cuenta y cambia datos con condiciones, sin escribir ciclos for.
> Creas máscaras con comparaciones, las combinas con y, o y no, filtras arreglos, cuentas con sum, mides proporciones con mean y cambias valores con máscaras y np.where.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Numpy-1D/04-mascaras-booleanas.ipynb
>
> Video 4 de Numpy 1D, el curso de NumPy desde cero para llegar a Ciencia de Datos. Un año de temperaturas: cuántos días pasaron de 30 grados, cuál fue su promedio y qué días fueron. Tres preguntas, tres líneas, con código real y ejemplos de industria, ciencia y día a día.
>
> Capítulos:
> 00:00 Tres preguntas
> 00:20 Respuesta del reto
> 00:36 ¿Qué es una máscara?
> 00:55 Crear máscaras
> 01:26 Filtrar con máscaras
> 01:56 Reducir a respuestas
> 02:22 Cambiar con máscaras
> 02:45 Dónde se usa
> 03:13 Plus: Ciencia de Datos
> 03:35 Reto y resumen
> 03:59 Cierre
>
> El código está en pantalla desde el minuto 00:55, y completo en el notebook.
> Reto: de los números del 1 al 50, ¿cuántos son múltiplos de 3 o de 5? Una línea, con máscaras. Respóndelo en los comentarios.
>
> Video anterior: Operaciones vectorizadas en NumPy | Numpy 1D
>
> Fuentes: documentación oficial de NumPy (numpy.org). Ejemplos simplificados: el año de temperaturas es simulado y los demás datos son inventados.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #numpy #cienciadedatos #programacion

**#:** #python #numpy #cienciadedatos #programacion
**Comentario fijado:** 🧩 Reto: de los números del 1 al 50, ¿cuántos son múltiplos de 3 o de 5? UNA línea con máscaras. Respóndelo aquí 👇 (el notebook de Colab está en la descripción). La respuesta, en el próximo video.

---

## Numpy 1D · 05 · Resumir datos (último de la serie)
**Título:** Resumir datos con NumPy | Numpy 1D
**Alternativas:** Promedio, máximo y argmax en NumPy | Numpy 1D · Estadística básica con NumPy | Numpy 1D
**Plantilla:** A (5 bloques + práctica guiada + respuesta del reto del video 4)
**Video:** `out/N05-Resumir.mp4` (4:56, 1920×1080)
**Miniatura (original, elegida por el dueño):** `Mini-N05-Resumir` → 30 DÍAS (barras) → TOTAL $43,176 · MEJOR DÍA 11 · DÍAS > META 4
**Notebook:** Notebook/Numpy-1D/05-resumir-datos.ipynb (en main ✓, link de Colab funcionando)
**Descripción:** `videos/n05-resumir/descripcion.txt`

**Descripción:**
> Aprende a resumir datos con NumPy: total, promedio, mediana, desviación estándar, máximo, mínimo y en qué posición están.
> Usas agregados como sum, mean, median y std, cuentas con máscaras, encuentras extremos con argmax y argmin, y resumes solo los datos filtrados.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Numpy-1D/05-resumir-datos.ipynb
>
> Video 5, el último de Numpy 1D, el curso de NumPy desde cero para llegar a Ciencia de Datos. Treinta días de ventas convertidos en cinco números: el total, el promedio, el mejor día, cuántos días se superó la meta y su promedio. Cerramos la serie con una práctica que usa todo lo aprendido.
>
> Capítulos:
> 00:00 Un mes en 5 números
> 00:25 Respuesta del reto
> 00:41 ¿Qué es resumir?
> 01:00 Agregados
> 01:31 Contar con máscaras
> 01:55 Posiciones extremas
> 02:22 Resumir lo filtrado
> 02:48 Práctica: el mes de ventas
> 03:27 Dónde se usa
> 03:54 Plus: Ciencia de Datos
> 04:15 Reto y resumen
> 04:41 Cierre
>
> El código está en pantalla desde el minuto 01:00, y completo en el notebook.
> Reto final: con el mes de ventas, ¿cuántos días se vendió más que el promedio? ¿Qué día fue el peor? La solución está en el comentario fijado.
>
> Video anterior: Máscaras booleanas en NumPy | Numpy 1D
>
> Fuentes: documentación oficial de NumPy (numpy.org) y de pandas (pandas.pydata.org). Ejemplos simplificados: el mes de ventas es simulado y los demás datos son inventados.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #numpy #cienciadedatos #estadistica

**#:** #python #numpy #cienciadedatos #estadistica
**Comentario fijado:** 🧩 Solución del reto final: 1) 15 días se vendió más que el promedio → (ventas > ventas.mean()).sum(). 2) El peor día fue el 25, con $732 → ventas.argmin() + 1 y ventas.min(). ¿Te salió igual? 👇 Gracias por terminar Numpy 1D 🎉

---

## Pandas básico · 01 · De listas a Series (primer video de la serie)
**Título (elegido por el dueño):** De listas a Series | Pandas básico
**Alternativas:** Series de pandas desde cero | Pandas básico · Qué es una Series en pandas | Pandas básico
**Plantilla:** A con la LEY de apertura (gancho con la trampa del NaN → intro 3D del logo de pandas → contenido)
**Video:** `out/P01-ListasSeries.mp4` (5:06, 1920×1080)
**Miniatura:** `Mini-P01-ListasSeries` → BUSCA POR NOMBRE · Series lun 120 · mar 95 · mié 140 · logo de pandas a todo color en tarjeta blanca (reglas del Asistente de IA)
**Notebook:** Notebook/Pandas-Basico/01-listas-a-series.ipynb (en main ✓, link de Colab funcionando)
**Descripción:** `videos/p01-listas-series/descripcion.txt`

**Descripción:**
> Aprende qué es una Series de pandas y cómo pasar de listas de Python a Series: crear, usar el índice, sumar por etiquetas y elegir el tipo de dato.
> ¿Por qué al sumar dos Series de pandas te salen NaN y decimales? Aquí lo entiendes y lo arreglas con fill_value.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Basico/01-listas-a-series.ipynb
>
> Video 1 de Pandas básico, el curso de pandas desde cero para llegar a Ciencia de Datos. Creas tu primera Series con pd.Series, usas su índice con loc e iloc, entiendes por qué pandas suma etiqueta con etiqueta (y no posición con posición) y conoces sus tipos de datos: int64, float64, bool, str e Int64. Todo con pandas 3; si usas pandas 2, en pantalla se dice qué cambia.
>
> Capítulos:
> 00:00 ¿Por qué NaN?
> 00:24 De listas a Series
> 00:48 Tu primera Series
> 01:23 El índice
> 02:10 Sumar por etiquetas
> 02:53 Tipos de datos
> 03:41 Dónde se usa
> 04:11 Plus: Ciencia de Datos
> 04:28 Reto y resumen
> 04:54 Cierre
>
> El código está en pantalla desde el minuto 00:48, y completo en el notebook.
> Reto: a tiene 3 valores y b solo 2 con índice 1 y 2. ¿Qué da a + b? ¿Cómo lo dejas en enteros sin perder datos? Escribe tu respuesta en los comentarios.
>
> Serie anterior: Numpy 1D (NumPy desde cero).
>
> Fuentes: documentación oficial de pandas (pandas.pydata.org) y de NumPy (numpy.org). Ejemplos simplificados con datos inventados. Logos de Python y pandas usados sin alterar, según sus guías de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #analisisdedatos

**#:** #python #pandas #cienciadedatos #analisisdedatos
**Comentario fijado:** 🧩 ¿Qué te dio a + b en el reto? Pista: pandas alinea por etiqueta, así que la etiqueta 0 se queda sin pareja. Escribe tu resultado (y cómo lo dejaste en enteros) aquí abajo 👇 La solución completa está en el notebook.
**Solución (para responder comentarios):** a + b → 0 NaN · 1 12.0 · 2 23.0; a.add(b, fill_value=0).astype(int) → 1 · 12 · 23


## Pandas básico · 02 · Conoce el DataFrame
**Título (elegido por el dueño):** Conoce el DataFrame | Pandas básico
**Alternativas:** DataFrame de pandas desde cero | Pandas básico · Revisa tu tabla con pandas | Pandas básico
**Plantilla:** A con la LEY de apertura (gancho 181 → 181.0 con la respuesta en 0:08 → contenido; sin intro del logo: no es el primer video)
**Escenas 3D:** teoría (3 Series que se juntan en un DataFrame) y chequeo de salud (mapa de 344×7 con los 19 vacíos en morado)
**Video:** `out/P02-DataFrame.mp4` (4:36, 1920×1080)
**Miniatura:** `Mini-P02-DataFrame` → TU PRIMER DATAFRAME · tabla limpia (especie · isla · masa_g, índice 0–2) · logo de pandas a todo color en tarjeta blanca
**Notebook:** Notebook/Pandas-Basico/02-conoce-el-dataframe.ipynb (en main ✓, link de Colab funcionando)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/p02-dataframe/descripcion.txt`

**Descripción:**
> Aprende qué es un DataFrame de pandas y cómo revisar cualquier tabla: crearlo, ver su estructura (shape, dtypes, info), cargar un CSV y hacer el chequeo de salud de tus datos.
> ¿Por qué el archivo dice 181 y pandas muestra 181.0? Lo descubres en una línea con isna().sum().
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Basico/02-conoce-el-dataframe.ipynb
>
> Video 2 de Pandas básico, el curso de pandas desde cero para llegar a Ciencia de Datos. Creas tu primer DataFrame con pd.DataFrame, sacas columnas (una da una Series, dos corchetes dan otra tabla), lees su estructura con shape, columns, index y dtypes, cargas un CSV real con read_csv, lo inspeccionas con head, tail e info, y haces el chequeo de salud: datos faltantes, filas repetidas y valores con sentido (isna, duplicated, describe y value_counts). Todo con pandas 3; si usas pandas 2, verás object en lugar de str.
>
> Capítulos:
> 00:00 ¿181 o 181.0?
> 00:21 De Series a DataFrame
> 00:42 Tu primer DataFrame
> 01:16 Su estructura
> 01:40 Cargar un CSV
> 02:20 Chequeo de salud
> 03:10 Dónde se usa
> 03:42 Plus: Ciencia de Datos
> 03:59 Reto y resumen
> 04:24 Cierre
>
> El código está en pantalla desde el minuto 00:42, y completo en el notebook.
> Reto: con los 344 pingüinos, ¿qué columna tiene más datos faltantes y qué porcentaje de las filas representan (1 decimal)? Comparte tu porcentaje en los comentarios.
>
> Video anterior: De listas a Series | Pandas básico.
>
> Fuentes: datos Palmer Penguins (Gorman, Williams y Fraser, 2014, PLoS ONE 9(3): e90081; Palmer Station LTER), licencia CC0, copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org) y de scikit-learn (scikit-learn.org). Pedidos y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #analisisdedatos

**#:** #python #pandas #cienciadedatos #analisisdedatos
**Comentario fijado:** 🐧 Reto: ¿qué columna tiene más datos faltantes y qué porcentaje de los 344 pingüinos son? Escribe tu porcentaje aquí abajo 👇 La solución está oculta en el notebook. (Y la respuesta del reto del video 1: a + b da 0 NaN · 1 12.0 · 2 23.0, y con a.add(b, fill_value=0).astype(int) queda 1 · 12 · 23.)
**Solución (para responder comentarios):** sex, 11 vacíos → 11 / 344 = 3.2 %


## Pandas básico · 03 · loc e iloc: selecciona datos
**Título (elegido por el dueño):** loc e iloc: selecciona datos | Pandas básico
**Alternativas:** Seleccionar datos en pandas | Pandas básico · Filas y columnas con loc e iloc | Pandas básico
**Plantilla:** A con la LEY de apertura (gancho por_masa.loc[0] ≠ el más ligero → solución .iloc[0] en ≈0:13 → contenido; sin intro del logo)
**Escena 3D:** teoría (6 pingüinos: al ordenar, las filas viajan con su etiqueta y las posiciones se quedan)
**Video:** `out/P03-Seleccionar.mp4` (4:39, 1920×1080)
**Miniatura:** `Mini-P03-Seleccionar` → loc ≠ iloc · .loc[0] 3750 g vs .iloc[0] 2700 g · logo de pandas a todo color en tarjeta blanca
**Notebook:** Notebook/Pandas-Basico/03-seleccionar-datos.ipynb (en main ✓, link de Colab funcionando)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/p03-seleccionar/descripcion.txt`

**Descripción:**
> Aprende a seleccionar datos en pandas con loc e iloc: columnas, filas por posición, filas por etiqueta, filas y columnas a la vez, y la diferencia entre etiquetas y posiciones en una Series.
> ¿Por qué al ordenar una tabla, df.loc[0] ya no es la primera fila? Lo entiendes en 15 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Basico/03-seleccionar-datos.ipynb
>
> Video 3 de Pandas básico, el curso de pandas desde cero para llegar a Ciencia de Datos. Eliges columnas con corchetes (una da una Series, una lista da un DataFrame), filas por posición con iloc, filas por etiqueta con loc, filas y columnas a la vez con [filas, columnas] y un solo valor. Ves por qué loc incluye el final del corte e iloc no, y la trampa de los corchetes solos en una Series con índice de números. Todo con pandas 3; si usas pandas 2, verás object en lugar de str.
>
> Capítulos:
> 00:00 ¿El 0 es el primero?
> 00:27 Etiqueta o posición
> 00:54 Seleccionar columnas
> 01:15 Filas por posición
> 01:37 Filas por etiqueta
> 02:03 Filas y columnas
> 02:36 Series: etiquetas y posiciones
> 03:12 Dónde se usa
> 03:43 Plus: Ciencia de Datos
> 04:03 Reto y resumen
> 04:27 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: ¿cuánto pesa el pingüino con etiqueta 100? ¿Y el que queda en la posición 100 de la tabla ordenada por peso? Escribe los dos pesos en los comentarios.
>
> Video anterior: Conoce el DataFrame | Pandas básico.
>
> Fuentes: datos Palmer Penguins (Gorman, Williams y Fraser, 2014, PLoS ONE 9(3): e90081; Palmer Station LTER), licencia CC0, copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org). Inventario y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #analisisdedatos

**#:** #python #pandas #cienciadedatos #analisisdedatos
**Comentario fijado:** 🐧 Reto: ¿cuánto pesa el pingüino con etiqueta 100 y cuánto el de la posición 100 en la tabla ordenada por peso? Escribe los dos pesos aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video 2: la columna sex tiene 11 vacíos → 3.2 % de las 344 filas.)
**Solución (para responder comentarios):** df.loc[100, 'body_mass_g'] → 3725.0 · por_masa.iloc[100]['body_mass_g'] → 3650.0

## Pandas básico · 04 · Resume tus datos con pandas
**Título (elegido por el dueño):** Resume tus datos con pandas | Pandas básico
**Alternativas:** describe y value_counts en pandas | Pandas básico · Resumir columnas en pandas | Pandas básico
**Plantilla:** A con la LEY de apertura (gancho df.mean() → TypeError → solución numeric_only=True en ≈0:09 → contenido; sin intro del logo)
**Escena 3D:** describe() (los 342 pesos ordenados como esferas; planos en los cuartiles 25 % 3550 · 50 % 4050 · 75 % 4750)
**Video:** `out/P04-Resumir.mp4` (3:31, 1920×1080)
**Miniatura (elegida por el dueño, opción A):** `Mini-P04-A` → 344 FILAS → 8 NÚMEROS · filas borrosas → tabla de describe() (valores reales) · logo de pandas a todo color en tarjeta blanca
**Notebook:** Notebook/Pandas-Basico/04-resumir-columnas.ipynb (en main ✓, link de Colab funcionando)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/p04-resumir/descripcion.txt`

**Descripción:**
> Aprende a resumir columnas en pandas: mean, median, min, max y agg para números, describe() explicado (count, mean, std y cuartiles), value_counts para contar categorías e idxmax y nlargest para encontrar las filas extremas.
> ¿Por qué df.mean() da error en una tabla con texto? La solución aparece en los primeros 10 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Basico/04-resumir-columnas.ipynb
>
> Video 4 de Pandas básico, el curso de pandas desde cero para llegar a Ciencia de Datos. Con los 344 pingüinos de Palmer resumes una columna de números con sus métodos clásicos y con agg en una sola línea, lees describe() fila por fila (con los cuartiles vistos en 3D), cuentas categorías con value_counts y sus proporciones con normalize, y encuentras al pingüino más pesado con idxmax, loc y nlargest. Todo con pandas 3; si usas pandas 2, el mensaje de error cambia y en describe se usa include='object'.
>
> Capítulos:
> 00:00 ¿Promedio de qué?
> 00:22 Columnas numéricas
> 00:50 Entender describe()
> 01:23 Contar con value_counts
> 01:46 Filas extremas
> 02:08 Dónde se usa
> 02:36 Plus: Ciencia de Datos
> 02:53 Reto y resumen
> 03:19 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: ¿qué isla tiene más pingüinos y qué porcentaje del total son? ¿Cuál es la etiqueta del pingüino con la aleta más larga? Escribe tus respuestas en los comentarios.
>
> Video anterior: loc e iloc: selecciona datos | Pandas básico.
>
> Fuentes: datos Palmer Penguins (Gorman, Williams y Fraser, 2014, PLoS ONE 9(3): e90081; Palmer Station LTER), licencia CC0, copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org). Tickets y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #analisisdedatos

**#:** #python #pandas #cienciadedatos #analisisdedatos
**Comentario fijado:** 🐧 Reto: ¿qué isla tiene más pingüinos y qué % del total son? ¿Y la etiqueta del pingüino con la aleta más larga? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video 3: etiqueta 100 → 3725.0 g; posición 100 de la tabla ordenada → 3650.0 g.)
**Solución (para responder comentarios):** df['island'].value_counts(normalize=True) → Biscoe 48.8 % · df['flipper_length_mm'].idxmax() → 283 (231 mm, Gentoo)

## Pandas básico · 05 · Máscaras booleanas (final de la serie)
**Título (elegido por el dueño):** Máscaras booleanas | Pandas básico
**Alternativas:** Filtrar datos en pandas | Pandas básico · Filtra y cambia datos con loc | Pandas básico
**Plantilla:** A con la LEY de apertura (gancho: asignación encadenada → siguen 11 vacíos → solución con un solo .loc en ≈0:10; sin intro del logo)
**Cierre:** fin de la serie con sus 5 temas + «Pandas intermedio · ya disponible en el canal»
**Video:** `out/P05-Mascaras.mp4` (3:50, 1920×1080)
**Miniatura (elegida por el dueño, opción A):** `Mini-P05-A` → SOLO LOS TRUE · filas reales 220–224 con su masa y la máscara (False apagadas, True en verde) · logo de pandas a todo color en tarjeta blanca
**Notebook:** Notebook/Pandas-Basico/05-filtrar-y-actualizar.ipynb (en main ✓, link de Colab funcionando)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/p05-filtrar/descripcion.txt`

**Descripción:**
> Aprende a filtrar datos en pandas con máscaras booleanas: filtros con True y False, condiciones con & y |, contar y sacar porcentajes con sum y mean, resumir lo filtrado y cambiar datos con loc sin perder los cambios.
> ¿Por qué df[mascara]['col'] = valor no cambia nada? La solución aparece en los primeros 10 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Basico/05-filtrar-y-actualizar.ipynb
>
> Video 5 y final de Pandas básico, el curso de pandas desde cero para llegar a Ciencia de Datos. Con los 344 pingüinos de Palmer creas una máscara (los que pesan más de 5000 g), filtras las filas, cuentas cuántos cumplen y qué porcentaje son, comparas el largo de las aletas de cada grupo y creas una columna nueva con loc. Al final entiendes por qué la asignación encadenada falla y cómo hacer cambios que sí se guardan, con un solo loc o con copy. Todo con pandas 3; en pandas 2 el aviso se llama SettingWithCopyWarning.
>
> La siguiente serie, Pandas intermedio, ya está disponible en el canal.
>
> Capítulos:
> 00:00 ¿Por qué no cambió?
> 00:21 Filtrar con True y False
> 00:52 Resumir una máscara
> 01:10 Resumir lo filtrado
> 01:31 Cambiar datos con loc
> 01:55 Cambios que sí se guardan
> 02:22 Dónde se usa
> 02:52 Plus: Ciencia de Datos
> 03:11 Reto y resumen
> 03:34 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: ¿cuántos pingüinos tienen la aleta de más de 210 mm y qué porcentaje son? ¿Cuál es su masa promedio? Escribe tus respuestas en los comentarios.
>
> Video anterior: Resume tus datos con pandas | Pandas básico.
>
> Fuentes: datos Palmer Penguins (Gorman, Williams y Fraser, 2014, PLoS ONE 9(3): e90081; Palmer Station LTER), licencia CC0, copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org). Pedidos y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #analisisdedatos

**#:** #python #pandas #cienciadedatos #analisisdedatos
**Comentario fijado:** 🐧 Reto: ¿cuántos pingüinos tienen la aleta de más de 210 mm, qué % son y cuál es su masa promedio? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video 4: Biscoe tiene más pingüinos, 48.8 %; la aleta más larga es la etiqueta 283.) Y si terminaste Pandas básico: Pandas intermedio ya está en el canal 🐼
**Solución (para responder comentarios):** largas = df['flipper_length_mm'] > 210 → 100 pingüinos, 29.1 % · masa promedio 5194.0 g

## Pandas intermedio · 01 · Datos faltantes y duplicados (primer video de la serie)
**Título (elegido por el dueño):** Datos faltantes y duplicados | Pandas intermedio
**Alternativas:** Limpia datos con dropna y fillna | Pandas intermedio · NaN y duplicados en pandas | Pandas intermedio
**Plantilla:** A con la LEY de apertura (gancho: mean 4201.8 vs sum/len 4177.3 → count 342 vs len 344 en ≈0:10) + Intro 3D de pandas «Curso de pandas intermedio»
**3D:** muro de 344 × 7 bloques con los 19 huecos reales, con el look de cine (`src/kit/cine.tsx`)
**Video:** `out/I01-Limpiar.mp4` (5:09, 1920×1080)
**Miniatura (identidad de Pandas intermedio, pedida por el dueño):** `Mini-PI-01` · «NaN» + «¿dos promedios?» · masa 4201.8 vs 4177.3 · fichas de los temas en árbol bajo el logo de pandas, fondo de hoja de cálculo índigo con horizonte magenta (`src/kit/miniPandas.tsx`). Antes: `Mini-I01-B`; el neón queda solo para la serie Big Data del dueño.
**Notebook:** Notebook/Pandas-Intermedio/01-faltantes-y-duplicados.ipynb (en main ✓, link de Colab funcionando)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/i01-limpiar/descripcion.txt`

**Descripción:**
> Aprende a limpiar datos faltantes y duplicados en pandas: encontrar los NaN con isna, quitar filas con dropna, rellenar con fillna, borrar filas repetidas con drop_duplicates y entender cómo calcula pandas cuando faltan datos.
> ¿Por qué la misma columna da dos promedios distintos? La respuesta aparece en los primeros 10 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Intermedio/01-faltantes-y-duplicados.ipynb
>
> Video 1 de Pandas intermedio, la serie que sigue a Pandas básico, para llegar a Ciencia de Datos. Con los 344 pingüinos de Palmer cuentas los 19 huecos de la tabla, decides qué filas quitar con dropna (subset, thresh y how), rellenas el sexo con una etiqueta y la masa con la mediana, limpias una carga repetida y ves qué especies viven en cada isla con drop_duplicates. Al final entiendes por qué mean salta los NaN, qué hace skipna y por qué NaN no es igual a NaN. Plus: un modelo de scikit-learn no entrena si hay NaN. Todo con pandas 3.
>
> Capítulos:
> 00:00 ¿Dos promedios?
> 00:34 ¿Dónde faltan datos?
> 00:52 Inspeccionar los vacíos
> 01:22 Elegir filas con dropna
> 01:56 Rellenar datos faltantes
> 02:28 Limpiar duplicados
> 03:01 Cálculos con vacíos
> 03:39 Dónde se usa
> 04:08 Plus: Ciencia de Datos
> 04:28 Reto y resumen
> 04:52 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: rellena sex con unknown y quita las filas que aún tengan huecos. ¿Cuántas filas quedan, cuál es el promedio de la aleta y cuántos unknown sobreviven? Escribe tus respuestas en los comentarios.
>
> Serie anterior: Pandas básico (5 videos, en la lista de reproducción del canal).
>
> Fuentes: datos Palmer Penguins (Gorman, Williams y Fraser, 2014, PLoS ONE 9(3): e90081; Palmer Station LTER), licencia CC0, copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org) y de scikit-learn. Carga repetida, tienda, clima y contactos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #limpiezadedatos

**#:** #python #pandas #cienciadedatos #limpiezadedatos
**Comentario fijado:** 🐧 Reto: rellena sex con 'unknown' y quita las filas que aún tengan huecos. ¿Cuántas filas quedan, cuál es el promedio de la aleta y cuántos 'unknown' sobreviven? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto final de Pandas básico: 100 pingüinos con aleta de más de 210 mm, 29.1 %, masa promedio 5194.0 g.)
**Solución (para responder comentarios):** df.fillna({'sex': 'unknown'}).dropna() → 342 filas · aleta 200.9 mm · 9 'unknown' (las filas 3 y 339 se van por no tener medidas)

## Pandas intermedio · 02 · Tipos, texto y fechas
**Título (elegido por el dueño):** Tipos, texto y fechas | Pandas intermedio
**Alternativas:** Limpiar texto y fechas | Pandas intermedio · Fechas y tipos de datos | Pandas intermedio
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: `.dt.hour` sobre texto → AttributeError → `pd.to_datetime` en ≈0:11 → 18:00, 417 viajes; intro del logo después del gancho)
**3D:** skyline de 24 torres (viajes por hora, alturas reales) con el look de cine
**Video:** `out/I02-Tipos.mp4` (4:54, 1920×1080)
**Miniatura (identidad de Pandas intermedio, pedida por el dueño):** `Mini-PI-02` · «18:00» + «¿texto o fecha?» · 417 de 6,433 viajes · fichas de los temas en árbol bajo el logo de pandas, fondo de hoja de cálculo índigo con horizonte magenta (`src/kit/miniPandas.tsx`). Antes: `Mini-I02-D`; el neón queda solo para la serie Big Data del dueño.
**Notebook:** Notebook/Pandas-Intermedio/02-tipos-texto-y-fechas.ipynb (en main ✅, PR #7)
**Datos:** viajes de taxi de NYC, marzo de 2019 (NYC TLC) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/taxis.csv
**Descripción:** `videos/i02-tipos/descripcion.txt`

**Descripción:**
> Aprende a corregir tipos de datos, limpiar texto y convertir fechas en pandas: astype, to_numeric, el accesor str, to_datetime y cómo sacar la hora, el día y el mes con dt.
> ¿Por qué pandas truena al pedir la hora de una fecha? La solución aparece en los primeros 15 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Intermedio/02-tipos-texto-y-fechas.ipynb
>
> Video 2 de Pandas intermedio, para llegar a Ciencia de Datos. Con 6,433 viajes reales de taxi de Nueva York descubres que las fechas llegaron como texto, conviertes una columna a category para usar 53 veces menos memoria, rescatas números sucios con to_numeric y errors coerce, buscas los viajes a los aeropuertos con str.contains y limpias texto con strip y title. Después conviertes las fechas, calculas cuánto dura cada viaje, evitas la trampa del día y el mes con dayfirst y descubres a qué hora y qué día se piden más taxis. Plus: ingeniería de variables para un modelo. Todo con pandas 3.
>
> Capítulos:
> 00:00 ¿A qué hora?
> 00:37 Tipos de datos
> 01:21 Limpiar texto
> 02:05 Convertir fechas
> 02:47 Partes de la fecha
> 03:25 Dónde se usa
> 03:53 Plus: Ciencia de Datos
> 04:13 Reto y resumen
> 04:41 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: calcula la duración de cada viaje en minutos. ¿Cuántos viajes duraron más de una hora, cuánto duró el más largo y qué día de la semana fue? Escribe tus respuestas en los comentarios.
>
> Video anterior: Datos faltantes y duplicados | Pandas intermedio.
>
> Fuentes: viajes de taxi de Nueva York, marzo de 2019 (NYC Taxi and Limousine Commission, datos abiertos), copia pública de seaborn-data. Documentación oficial de pandas (pandas.pydata.org). Números sucios, texto de Manhattan, tienda, laboratorio y agenda: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #limpiezadedatos

**#:** #python #pandas #cienciadedatos #limpiezadedatos
**Comentario fijado:** 🚕 Reto: calcula cuánto dura cada viaje en minutos. ¿Cuántos viajes duraron más de una hora, cuánto duró el más largo y qué día de la semana fue? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video 1: 342 filas, aleta promedio 200.9 mm y 9 'unknown'.)
**Solución (para responder comentarios):** minutos = (dropoff - pickup).dt.total_seconds() / 60 → 50 viajes de más de 60 min · el más largo 107.7 min · martes (Tuesday)

## Pandas intermedio · 03 · Filtrar, ordenar y crear columnas
**Título (elegido por el dueño):** Filtrar, ordenar y crear columnas | Pandas intermedio
**Alternativas:** Filtros, orden y columnas nuevas | Pandas intermedio · Filtros combinados y columnas nuevas | Pandas intermedio
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: `&` sin paréntesis → TypeError → con paréntesis 81 viajes en ≈0:12; intro del logo después del gancho)
**3D:** 16 torres (propinas reales de los primeros 16 viajes con tarjeta) que se ordenan de mayor a menor, con el look de cine
**Video:** `out/I03-Filtrar.mp4` (4:59, 1920×1080)
**Miniatura (identidad de Pandas intermedio, pedida por el dueño):** `Mini-PI-03` · «(&)» + «¿por qué truena?» · fichas de los temas en árbol bajo el logo de pandas, fondo de hoja de cálculo índigo con horizonte magenta (`src/kit/miniPandas.tsx`). Antes: `Mini-I03-B` (neón); el neón queda solo para la serie Big Data del dueño.
**Notebook:** Notebook/Pandas-Intermedio/03-filtrar-ordenar-columnas.ipynb (en main ✅, PR #8)
**Datos:** viajes de taxi de NYC, marzo de 2019 (NYC TLC) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/taxis.csv
**Descripción:** `videos/i03-filtrar/descripcion.txt`

**Descripción:**
> Aprende a filtrar, ordenar y crear columnas nuevas en pandas: combinar filtros con & | ~, isin, between, sort_values, nlargest, columnas calculadas, map, np.where y pd.cut.
> ¿Por qué truena un filtro con dos condiciones? La solución aparece en los primeros 15 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Intermedio/03-filtrar-ordenar-columnas.ipynb
>
> Pandas intermedio, para llegar a Ciencia de Datos. Con 6,433 viajes reales de taxi de Nueva York combinas filtros (y por qué siempre van entre paréntesis), filtras con listas y rangos, ordenas por una y por dos columnas, calculas el porcentaje de propina y la velocidad de cada viaje (y descubres un dato imposible) y recodificas valores en categorías nuevas. Plus: cómo se preparan los datos para un modelo. Todo con pandas 3.
>
> Capítulos:
> 00:00 ¿Más de 50 y más de 10?
> 00:36 Combinar filtros
> 01:14 Listas y rangos
> 01:45 Ordenar datos
> 02:18 Columnas calculadas
> 02:59 Recodificar valores
> 03:35 Dónde se usa
> 03:49 Plus: Ciencia de Datos
> 04:11 Reto y resumen
> 04:45 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: quédate con los viajes pagados con tarjeta que salieron de Manhattan o Brooklyn, con tarifa entre 10 y 20 dólares. ¿Cuántos son, cuál es su porcentaje de propina promedio y de qué zona salió el que dejó el mayor porcentaje? Escribe tus respuestas en los comentarios.
>
> Video anterior: Tipos, texto y fechas | Pandas intermedio.
>
> Fuentes: viajes de taxi de Nueva York, marzo de 2019 (NYC Taxi and Limousine Commission, datos abiertos), copia pública de seaborn-data. En estos datos solo se registran las propinas pagadas con tarjeta. Documentación oficial de pandas (pandas.pydata.org). Tienda, laboratorio y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca.
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #filtrardatos

**#:** #python #pandas #cienciadedatos #filtrardatos
**Comentario fijado:** 🚕 Reto: viajes con tarjeta, desde Manhattan o Brooklyn y con tarifa entre 10 y 20 dólares. ¿Cuántos son, cuál es su porcentaje de propina promedio y de qué zona salió el que dejó el mayor porcentaje? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: 50 viajes de más de 1 hora · el más largo duró 107.7 min · fue en martes.)
**Solución (para responder comentarios):** 1,407 viajes · 22.3 % · Times Sq/Theatre District

## Pandas intermedio · 04 · Agrupar y tablas resumen
**Título (elegido por el dueño):** Agrupar y tablas resumen | Pandas intermedio
**Alternativas:** groupby y tablas dinámicas | Pandas intermedio · Agrupa datos y crea tablas resumen | Pandas intermedio
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: groupby().mean() con texto → TypeError → ['tip'] → Queens 3.04 · Bronx 0.15 en ≈0:10; intro del logo después del gancho)
**3D:** dividir → aplicar → combinar con el look de cine (641 cubos = 6,407 viajes → 4 montones → 4 torres de propina promedio)
**Video:** `out/I04-Agrupar.mp4` (4:43, 1920×1080)
**Miniatura (identidad de Pandas intermedio, pedida por el dueño):** `Mini-PI-04` · «×20» + «¿misma ciudad?» · Queens 3.04 vs Bronx 0.15 · fichas de los temas en árbol bajo el logo de pandas, fondo de hoja de cálculo índigo con horizonte magenta (`src/kit/miniPandas.tsx`). Antes: `Mini-I04` (neón); el neón queda solo para la serie Big Data del dueño.
**Notebook:** Notebook/Pandas-Intermedio/04-agrupar-y-tablas-resumen.ipynb (en main ✅, PR #8)
**Datos:** viajes de taxi de NYC, marzo de 2019 (NYC TLC) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/taxis.csv
**Descripción:** `videos/i04-agrupar/descripcion.txt`

**Descripción:**
> Aprende a agrupar datos y crear tablas resumen con pandas: groupby, agg con nombre, agrupar por varias columnas, size vs count, nunique, value_counts y tablas dinámicas con pivot_table.
> ¿Por qué truena groupby().mean()? La solución aparece en los primeros 15 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Intermedio/04-agrupar-y-tablas-resumen.ipynb
>
> Pandas intermedio, para llegar a Ciencia de Datos. Con 6,433 viajes reales de taxi de Nueva York ves en 3D cómo funciona agrupar (dividir, aplicar, combinar), armas un resumen por distrito con columnas que tú nombras, agrupas por dos columnas, cuentas por grupo sin confundir size con count y construyes tablas dinámicas con totales. Descubres por qué en Queens la propina promedio es 20 veces la del Bronx. Plus: transform para comparar cada fila con su grupo. Todo con pandas 3.
>
> Capítulos:
> 00:00 ¿Dónde dejan más propina?
> 00:34 Entender la agrupación
> 01:10 Resúmenes con nombre
> 01:39 Varias columnas
> 02:10 Contar por grupo
> 02:43 Tablas dinámicas
> 03:21 Dónde se usa
> 03:37 Plus: Ciencia de Datos
> 04:00 Reto y resumen
> 04:31 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: quédate con los viajes pagados con tarjeta y agrupa por color de taxi y distrito de origen, con viajes y propina promedio. ¿Qué combinación deja más propina, de cuánto es y cuántos viajes tiene? Escribe tus respuestas en los comentarios.
>
> Video anterior: Filtrar, ordenar y crear columnas | Pandas intermedio.
>
> Fuentes: viajes de taxi de Nueva York, marzo de 2019 (NYC Taxi and Limousine Commission, datos abiertos), copia pública de seaborn-data. En estos datos solo se registran las propinas pagadas con tarjeta. Documentación oficial de pandas (pandas.pydata.org). Tienda, laboratorio y gastos: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca. Iconos: Lucide (licencia ISC).
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #groupby

**#:** #python #pandas #cienciadedatos #groupby
**Comentario fijado:** 🚕 Reto: solo viajes con tarjeta, agrupados por color de taxi y distrito de origen. ¿Qué combinación deja más propina, de cuánto es y cuántos viajes tiene? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: 1,407 viajes · 22.3 % · Times Sq/Theatre District.)
**Solución (para responder comentarios):** taxi amarillo desde Queens · 7.51 dólares · 242 viajes


## Pandas intermedio · 05 · Combinar tablas (último de la serie)
**Título (elegido por el dueño):** Combinar tablas | Pandas intermedio
**Alternativas:** Unir tablas con merge y concat | Pandas intermedio · Merge sin perder filas | Pandas intermedio
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: merge por defecto (inner) 6,433 → 6,388 sin error → how='left' + indicator → 6,433 y 45 left_only en ≈0:13; intro del logo después del gancho)
**3D:** cada viaje lanza un hilo de luz a su zona y se trae el distrito, con el look de cine (muestra real: 15 viajes por distrito + 4 sin zona)
**Video:** `out/I05-Combinar.mp4` (4:58, 1920×1080)
**Fecha de publicación (calendario):** lun 4 ene 2027
**Miniatura (elegida por el dueño):** `Mini-PI-05` · «−45» + «¿y sin error?» · fichas CONCAT · MERGE · HOW · VALIDAR · SIN PAREJA bajo el logo de pandas (identidad de Pandas intermedio)
**Notebook:** Notebook/Pandas-Intermedio/05-combinar-tablas.ipynb (en main ✅, PR #8)
**Datos:** viajes de taxi de NYC, marzo de 2019 (NYC TLC) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/taxis.csv
**Descripción:** `videos/i05-combinar/descripcion.txt`

**Descripción:**
> Aprende a combinar tablas con pandas: apilar con concat e ignore_index, unir con merge (left_on, right_on, how, suffixes), validar la unión con validate y encontrar las filas sin pareja con indicator.
> ¿Por qué un merge pierde filas sin dar error? La solución aparece en los primeros 15 segundos.
>
> 📓 Practica con el notebook en Google Colab (gratis, sin instalar nada):
> https://colab.research.google.com/github/ChristopherArgenis/Py_UniversoDC_YT/blob/main/Notebook/Pandas-Intermedio/05-combinar-tablas.ipynb
>
> Último video de Pandas intermedio, para llegar a Ciencia de Datos. Con 6,433 viajes reales de taxi de Nueva York y su tabla de zonas, apilas taxis amarillos y verdes con concat, ves en 3D cómo merge busca la pareja de cada fila, comparas inner, left, right y outer, detectas filas duplicadas con validate y encuentras los 45 viajes sin zona de destino con indicator, que cobran más del triple que el resto. Plus: merge es el JOIN de SQL y devuelve un resumen de groupby a cada fila. Todo con pandas 3.
>
> Capítulos:
> 00:00 ¿Dónde quedaron 45 viajes?
> 00:40 Apilar tablas con concat
> 01:14 Unir tablas con merge
> 01:46 Unir con criterio
> 02:16 Validar la unión
> 02:50 Filas sin pareja
> 03:25 Dónde se usa
> 03:46 Plus: Ciencia de Datos
> 04:11 Reto y resumen
> 04:43 Cierre
>
> El código está en pantalla desde el inicio (00:00), y completo en el notebook.
> Reto: une los viajes con las zonas dos veces, la de subida y la de bajada. Sin contar los vacíos, ¿cuántos viajes cambian de distrito, cuál es la ruta más común y cuántos viajes tiene? Escribe tus respuestas en los comentarios.
>
> Video anterior: Agrupar y tablas resumen | Pandas intermedio.
>
> Fuentes: viajes de taxi de Nueva York, marzo de 2019 (NYC Taxi and Limousine Commission, datos abiertos), copia pública de seaborn-data. La tabla de zonas sale de esos mismos viajes; la tabla con los aeropuertos repetidos es un ejemplo simplificado. Documentación oficial de pandas (pandas.pydata.org). Tienda, estación del clima y fiesta: ejemplos simplificados con datos inventados. Logo de pandas usado sin alterar, según su guía de marca. Iconos: Lucide (licencia ISC).
>
> Suscríbete a @UniversoCienciaDatos · TikTok @argenis2125 · Instagram @kriz2125
>
> #python #pandas #cienciadedatos #merge

**#:** #python #pandas #cienciadedatos #merge
**Comentario fijado:** 🚕 Reto: une los viajes con las zonas dos veces (subida y bajada). Sin contar los vacíos, ¿cuántos viajes cambian de distrito, cuál es la ruta más común y cuántos viajes tiene? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: taxi amarillo desde Queens · 7.51 dólares · 242 viajes.)
**Solución (para responder comentarios):** 801 viajes cambian de distrito · ruta más común Queens → Manhattan · 224 viajes

## Visualización en Python · 01 · Gráficas básicas con Matplotlib (primer video de la serie)
**Título (elegido por el dueño):** Gráficas básicas con Matplotlib | Visualización en Python
**Alternativas:** Matplotlib desde cero | Visualización en Python · Tus primeras gráficas | Visualización en Python
**Publicación:** lista de reproducción «Visualización en Python» (decisión del dueño: no como curso de YouTube)
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: plt.plot sobre los pingüinos → garabato; plt.scatter → tendencia en ≈0:09; intro del logo de Python con «Visualización en Python» después del gancho)
**3D:** anatomía de una gráfica (figura → ejes → línea real de viajes por hora), capas que se separan, look de cine
**Video:** `out/V01-Graficas.mp4` (subido y programado por el dueño en su versión original de 4:22, sin la pantalla final de 10 s)
**Fecha de publicación (calendario):** mié 6 ene 2027
**Miniatura:** `Mini-V01` · «1 PALABRA LO ARREGLA» + garabato ✗ → dispersión ✓ + logo de Python (identidad nueva: lienzo de gráfica, `src/kit/miniViz.tsx`)
**Notebook:** Notebook/Visualizacion-Python/01-graficas-basicas.ipynb (falta merge a main)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv · taxis NYC TLC marzo 2019 · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/taxis.csv
**Descripción:** `videos/v01-graficas/descripcion.txt`
**#:** #python #matplotlib #cienciadedatos #visualizaciondedatos
**Comentario fijado:** 🐧 Reto: haz el histograma del largo de la aleta con 10 bins. ¿Cuántos picos tiene, en qué rango está la barra más alta y cuántos pingüinos tiene? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook.
**Solución (para responder comentarios):** 2 picos (el segundo son los Gentoo) · barra más alta de 189.7 a 195.6 mm · 79 pingüinos

## Visualización en Python · 02 · Personaliza tus gráficas
**Título (elegido por el dueño):** Personaliza tus gráficas | Visualización en Python
**Alternativas:** Colores, temas y estilo | Visualización en Python · Gráficas con estilo en Matplotlib | Visualización en Python
**Publicación:** lista de reproducción «Visualización en Python»
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: gráfica por defecto → 5 líneas de estilo, en pantalla ≈0:08; intro del logo de Python después del gancho)
**3D:** cuatro ejes vuelan y se acomodan en una figura de 2×2 con su etiqueta axs[f, c], look de cine
**Video:** `out/V02-Estilo.mp4` (subido y programado por el dueño en su versión original de 4:14, sin la pantalla final de 10 s)
**Fecha de publicación (calendario):** vie 8 ene 2027
**Miniatura:** `Mini-V02` · «MISMOS DATOS, OTRO NIVEL» + abanico de la misma gráfica con 3 temas y la versión final ✓ + logo de Python (identidad lienzo de gráfica)
**Notebook:** Notebook/Visualizacion-Python/02-personalizar-graficas.ipynb (falta merge a main)
**Datos:** Palmer Penguins (CC0) · taxis NYC TLC marzo 2019 (copias de seaborn-data)
**Descripción:** `videos/v02-estilo/descripcion.txt`
**#:** #python #matplotlib #cienciadedatos #visualizaciondedatos
**Comentario fijado:** 🎨 Reto: figura de 1×3 con sharex=True y el histograma de la aleta de cada especie. ¿Qué especie tiene las aletas más largas, cuál es su mediana y qué dos especies se traslapan? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: 2 picos · barra más alta de 189.7 a 195.6 mm · 79 pingüinos.)
**Solución (para responder comentarios):** Gentoo · mediana 216 mm · Adelie y Chinstrap se traslapan (medianas 190 y 196 mm)

## Visualización en Python · 03 · Gráficas rápidas con Seaborn
**Título (elegido por el dueño):** Gráficas rápidas con Seaborn | Visualización en Python
**Alternativas:** Seaborn a fondo | Visualización en Python · Seaborn: gráficas en una línea | Visualización en Python
**Publicación:** lista de reproducción «Visualización en Python»
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: cuadrícula vacía de 16 → sns.pairplot en 1 línea, en pantalla ≈0:11; intro del logo de Python después del gancho)
**3D (fondo blanco):** los 123 pesos reales de los Gentoo caen y forman la caja de un boxplot (Q1 4700 · mediana 5000 · Q3 5500 · bigotes 3950–6300 g)
**Video:** `out/V03-Seaborn.mp4` (3:58, 1920×1080, con la pantalla final de 10 s)
**Fecha de publicación (calendario):** dom 10 ene 2027
**Miniatura:** `Mini-V03` · «16 EN 1 LÍNEA» (logo de Python en tarjeta junto al 16, subrayado verde) + pairplot real ✓ con borde verde; bloque de texto y tarjeta con el mismo alto, sin los ejes amarillos del lienzo (pedido del dueño)
**Notebook:** Notebook/Visualizacion-Python/03-seaborn.ipynb (falta merge a main)
**Datos:** Palmer Penguins (CC0) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv
**Descripción:** `videos/v03-seaborn/descripcion.txt`
**#:** #python #seaborn #cienciadedatos #visualizaciondedatos
**Comentario fijado:** 📦 Reto: boxplot del largo de la aleta por especie con hue='sex'. ¿Qué grupo tiene la mediana más alta y en qué especie es mayor la diferencia entre machos y hembras? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: Gentoo · mediana 216 mm · Adelie y Chinstrap se traslapan.)
**Solución (para responder comentarios):** Gentoo macho, 221 mm · mayor diferencia en Gentoo: 9 mm (221 − 212); Chinstrap 8.5 mm, Adelie 5 mm

## Visualización en Python · 04 · Gráficas de series de tiempo (último de la serie)
**Título (elegido por el dueño):** Gráficas de series de tiempo | Visualización en Python
**Alternativas:** Series de tiempo con Seaborn | Visualización en Python · Tendencias y temporadas | Visualización en Python
**Publicación:** lista de reproducción «Visualización en Python» (cierra la serie)
**Plantilla:** A con la LEY de apertura y ESTILO 2 (gancho: línea en zigzag → sns.heatmap en 1 línea, en pantalla ≈0:09; intro del logo de Python después del gancho)
**3D (fondo blanco):** la tabla 12 × 12 como torres con color viridis; el verano es la cresta cada año y julio de 1960 el máximo (622 mil)
**Video:** `out/V04-Tiempo.mp4` (3:58, 1920×1080, con la pantalla final de 10 s)
**Fecha de publicación (calendario):** mar 12 ene 2027
**Miniatura:** `Mini-V04` · «VERANO SIEMPRE GANA» (logo junto a GANA, subrayado verde) + la serie de tiempo real de 144 meses con el pico de cada año marcado ✓ (siempre julio o agosto: 7 y 5 años, comprobado); mismo acomodo aprobado en Mini-V03
**Notebook:** Notebook/Visualizacion-Python/04-series-de-tiempo.ipynb (falta merge a main)
**Datos:** pasajeros aéreos internacionales por mes 1949–1960, en miles (Box y Jenkins, 1976) · https://raw.githubusercontent.com/mwaskom/seaborn-data/master/flights.csv
**Descripción:** `videos/v04-tiempo/descripcion.txt`
**#:** #python #seaborn #cienciadedatos #seriesdetiempo
**Comentario fijado:** ✈️ Reto: suma los pasajeros de cada año y usa pct_change(). ¿Qué año creció más respecto al anterior y en qué porcentaje? ¿Qué mes fue el más bajo de 1960? Escribe tus respuestas aquí abajo 👇 La solución está oculta en el notebook. (Y la del reto del video anterior: Gentoo macho, 221 mm · la mayor diferencia entre sexos también es en Gentoo, 9 mm.)
**Solución (para responder comentarios):** 1951, +21.8 % respecto a 1950 · el mes más bajo de 1960 fue noviembre, con 390 mil
