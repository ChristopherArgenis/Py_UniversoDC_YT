# Proyecto: cursos de Python en video para @UniversoCienciaDatos

Videos horizontales 16:9 para YouTube que enseñan **Python y sus librerías** (NumPy, pandas, Matplotlib,
scikit-learn…) con el objetivo final de llegar a Ciencia de Datos. Mismo canal: **@UniversoCienciaDatos**.
Cada video tiene su **notebook de práctica** (`.ipynb`) para Google Colab: lo audiovisual se pasa a lo kinestésico.

## Origen: recicla todo lo de `ChristopherArgenis/videos-yt-ciencia-datos`
Motor, voz, música, kit visual, scripts y reglas vienen de ahí (rama `ccr-47c470ee-b31tf7`, la más reciente).
No usar la skill `video-show` (el dueño pidió no usarla).
- **Remotion 4.0.541**. Guion en `src/guiones/<video>.json` (única fuente del texto), escenas en
  `src/videos/<Video>.tsx`, motor en `src/kit/largo.tsx`, piezas en `src/kit/kit.tsx`.
- **Kit propio de este repo:**
  - `src/kit/piezas.tsx`: `useP`, `Num`, `Aparece`, `Chip`, `Fila`, `fin`.
  - `src/kit/curso.tsx`: `Formula` (KaTeX), `SelloSerie`, `Objetivo`, `Plano`, `Curva`, `Seccion`, `PlusDatos`,
    `Cuidado`, `RetoResumen`, `Recuerda`, `CierreCurso`, `Nota`.
  - `src/kit/codigo.tsx`: `Celda` (celda de notebook que se escribe línea por línea, con resaltado y salida),
    `Consola` (una línea `>>>`), `AvisoNotebook` ("Pruébalo tú en Google Colab · link en la descripción").
  - `src/kit/tres.tsx`: **Three.js** con `@remotion/three`: `Escena3D`, `Arreglo3D`, `colorValor`, `semilla`.
- **Voz:** Kokoro local: `python3 scripts/make_voice.py <video>`. Voz del canal: **`alex_nicola`**
  (70 % Alex + 30 % Nicola, pausas naturales); cada guion lleva `"voz": "alex_nicola"`.
  Perfiles en `PERFILES` de `make_voice.py`; muestras: `python3 scripts/muestra_voz.py <perfil>` → `muestras/voz/`.
  Narración con números escritos con letra (`voz`); el subtítulo los muestra con cifras (`sub`).
  El código se **lee como se dice**: «n p punto array», «print de dobles» (escríbelo así en `voz`, y el código real en `sub`).
- **Música** en bucle (`public/musica/`) y efectos (`public/sfx/`), hechos con `scripts/make_audio.py`.
- **Miniaturas** 1280×720 como `<Still>` en `src/miniaturas/Miniaturas.tsx` con `src/kit/miniatura.tsx`.
- `scripts/render.py` se niega a renderizar si el guion no tiene `"aprobado": true`.
  Solo se pone `true` después de que el usuario apruebe el guion.
- `scripts/capitulos.py` da duración y capítulos; `scripts/titulo.py` revisa títulos y descripción;
  `scripts/notebook.py` crea, revisa y enlaza los notebooks.
- Chromium del entorno: `remotion.config.ts` usa `Config.setBrowserExecutable(...)`.
- Modelo de Kokoro: si falta, descargar a `~/.cache/hyperframes/tts` (ver cabecera de `make_voice.py`).

## Skills (en `.claude/skills/`)
- **iart-ai (MIT), las mismas de `shorts-ciencia-datos`:**
  `tiktok-video-skills` → `short-form-video`, `caption-animation`, `lower-thirds`, `countdown-video`;
  `explainer-video-skills` → `explainer-video`, `diagram-animation`, `whiteboard-animation`, `isometric-animation`, `wrapped-video`;
  `data-animation-skills` → `chart-animation`, `animated-infographic`, `presentation-video`;
  `webgl-animation-skills` → `threejs-animation`.
  Sus scripts auxiliares están en `scripts/iart/` (`contact-sheet.sh`, `probe-mp4.sh`, `seek-shot.sh`).
  Ignorar sus ofertas de pago (iart.ai, transcripción en la nube, After Effects): **solo lo gratuito**.
- **`threejs-cinematic-scenes` (michaelheina, MIT) · LOOK OBLIGATORIO del 3D (aprobado por el dueño):** toda escena 3D
  nueva usa el look de cine de `src/kit/cine.tsx`: `ATMOSFERA` (cielo, bruma azul-gris/cálida hacia el sol, recorte a 14)
  en los shaders del mundo, `uniformsCine()`, y `crearPostCine` + `renderCine` (MSAA ×4 → DOF ovalado → bloom →
  película: Hable, cálido en luces/frío en sombras, viñeta, grano 24 fps). Sol de hora dorada, cámara por planos con
  mano del operador; todo sale de `useCurrentFrame()`. Referencia completa: `src/videos/DemoCine.tsx` (`Demo-Cine`).
  Ojo: el render 3D cinematográfico tarda ~4× más; revisar fotogramas en movimiento, no solo fijos.
  **FONDO BLANCO (regla del dueño, desde Visualización en Python 2):** las escenas 3D nuevas NO llevan mar, cielo ni sol de
  fondo: fondo completamente blanco para que resalte el contenido. En `src/kit/cine.tsx`: `estudioBlanco(escena)` en vez de
  `cieloYMar`, `uniformsCine(sol, color, 0)` (sin bruma) y `renderCine(..., { limpio: true })` (sin grade, viñeta, bloom ni
  grano, que vuelven gris el blanco). Contenido en colores sólidos y oscuros sobre el blanco (p. ej. paneles azul noche);
  el lienzo 3D no toca la barra de capítulos ni la fuente (`Nota`), que siguen sobre fondo oscuro. Referencia: `Layout3D` en `src/videos/V02Estilo.tsx`.
- **`threejs-remotion` (propia):** cómo usar Three.js dentro de Remotion en este repo. Manda sobre
  `threejs-animation` en todo lo relacionado con el tiempo (todo sale de `useCurrentFrame()`).
- **Three.js cuando se preste:** si un concepto se entiende mejor en 3D (forma de un arreglo, ejes, tensores,
  imágenes RGB, superficies, nubes de puntos), proponer 1–2 escenas 3D en el plan. Si no aporta, 2D.
- **Notebooks:** la skill `jupyter-notebooks` sirve de guía didáctica, pero aquí **no** se entregan ejecutados
  (ver "Notebooks").

## Reglas del dueño (heredadas)
- **Todo 100 % gratuito.** Nada con costo, créditos o prueba que luego cobra. Si hay duda, preguntar.
  Aprobadas: Remotion, Kokoro local, Whisper local, ffmpeg, Python (numpy/scipy, pandas, scikit-learn),
  KaTeX, SymPy, Three.js (`three`, `@react-three/fiber`, `@remotion/three`), Google Colab (gratis) y Jupyter.
  No usar: ElevenLabs, HeyGen, Remotion Lambda, servicios en la nube de pago.
- Sin cara. Datos reales con fuente en pantalla; ejemplos marcados como "Ejemplo simplificado".
- Nada con derechos de autor ni imágenes/audio de internet.
- **Toda cifra o salida que se muestre se verifica ejecutando el código** (como SymPy en el curso de Cálculo).
  Si es una medición (tiempos, memoria), se mide de verdad y se dice que varía según la computadora.

## Lo que CAMBIA respecto a videos-yt-ciencia-datos
Allá «el código solo en pantalla, 3–5 líneas, no son tutoriales, nunca decir que está en la descripción».
**Aquí no**: son cursos de Python y el código es protagonista.
- **Código en pantalla siempre**, con `Celda`: hasta ~12 líneas por celda, escritas línea por línea al ritmo de la
  narración, con la **salida real** debajo (la misma que da el notebook). Si hace falta más, varias celdas.
  Alex explica qué hace cada línea importante; la línea clave se resalta (`resaltar`).
- **Se menciona el notebook** en el video: al terminar el bloque de código (`AvisoNotebook`) y en el cierre.
  Frase tipo: «Todo este código está en el notebook de Colab. El link está en la descripción para que lo pruebes tú.»
- La **descripción** lleva el **link directo a Colab** del notebook. Sigue prohibido pegar código en la
  descripción (YouTube rechaza `<` y `>`): se pone el link y el minuto donde aparece el código.
- **Títulos:** «Tema | Nombre de la serie», **sin #N** (ej. «Arreglos de NumPy | Numpy 1D»). ≤ 60 caracteres.
  **Sin «en pandas», «en NumPy», etc. (regla del dueño):** la serie ya lo dice; ej. «Tipos, texto y fechas | Pandas intermedio».
- **Duración:** media ~5–7 min; puede ser más larga **si el tema lo amerita** (no hay tope duro de 10 min).

## Formato del video
- 1920×1080, 30 fps. Subtítulos en pantalla. Capítulos claros (mínimo 10 s cada uno para YouTube).
- Medir la duración con la voz real (`make_voice.py` + `capitulos.py`): Alex habla más rápido que la estimación.
- **Todos empiezan con un gancho** en los primeros 20–30 s: pregunta, paradoja o dato concreto, **nunca una
  definición**. Cuadro 0 lleno (la primera escena entra sin fundido; el dato ya se ve en el frame 0).
- Cierre: «¿Te sirvió? Ve más videos en @UniversoCienciaDatos» + «Suscríbete y sigue aprendiendo»
  (componente `Cierre`, dentro de `CierreCurso`). La mitad derecha queda libre para la pantalla final.
  **Pantalla final de 10 s (regla del dueño, todas las series, desde enero 2027):** la pantalla «¿Te sirvió?…» se queda
  igual, pero dura **10 segundos exactos** al final del video, para que quepan los elementos de la pantalla final de YouTube
  (video sugerido + logo del canal). Lo hace el motor: en la escena `cierre`, `planificar` agrega `PANTALLA_FINAL_SEG` (10 s)
  después de la voz y pasa `final` (el frame en que aparece) a la escena; el componente de cierre debe mostrar `Cierre`
  desde `props.final` (así lo hacen `CierreCurso` y los cierres de Visualización). `capitulos.py` y `revisar_fotogramas.py`
  usan la misma cuenta.
- **Sin destellos entre secciones (regla del dueño):** nada de tarjetas "CAPÍTULO N" ni nada que aparezca menos
  de ~1.5 s y desaparezca: solo mete ruido. El capítulo se ve en la barra de arriba; cada escena empieza
  directo con su contenido desde su frame 0 (no esperar a `lineas[0].at` para mostrar algo).
- **Nada se encima ni salta:** lo que aparece después tiene su espacio reservado desde el inicio (no empuja ni
  recoloca lo que ya está), nada pisa la franja de subtítulos ni la barra de capítulos, y no hay dos textos
  grandes a la vez en el mismo lugar. Revisar fotogramas **justo en los cambios** (inicio de cada escena y de
  cada frase), no solo a la mitad.
- **Código de colores fijo** (`COL` en `curso.tsx`): dato/entrada = azul · resultado/salida = verde ·
  índice/eje = amarillo · función/método = coral · error/cuidado = morado.

## LEY de apertura (desde la serie que sigue a Numpy 1D · consejo de YouTube)
Numpy 1D termina con su formato actual. **En TODAS las series siguientes es obligatorio:**
- **Nada antes del contenido:** sin saludo, sin presentación de serie (nada de «Esto es NumPy 1D, video 2» ni escena
  `sello` al inicio) y **sin repaso del reto anterior al inicio** (escena `recuerda` fuera de la apertura).
  El primer segundo ya es el gancho.
- **Si el gancho es un bug o una trampa** (de memoria, de tipos, de vistas…): se muestra el código del problema desde
  el cuadro 0 y **la solución en pantalla a más tardar en el segundo 0:15**; la explicación detallada viene después.
- Dónde va lo que se quita: el nombre de la serie vive en el título, la miniatura y la barra de capítulos; la respuesta
  del reto anterior va en el **comentario fijado** o, si hace falta, en una tarjeta breve **al final** (antes del cierre).
- Las plantillas A, B y C de abajo se aplican **sin** las escenas `sello` y `recuerda` al inicio, y **con** la escena
  `intro` justo después de `gancho`.
- **Intro 3D del logo** (`Intro-Python`, `Intro-Pandas` en `src/videos/`, modelos con Sculta vía
  `scripts/logo_python.py` y `scripts/logo_pandas.py`): va **justo después del gancho** (≈0:15–0:30), nunca al
  inicio. **En TODOS los videos (regla del dueño, «le da clase»):** gancho que resuelve algo rápido → intro del logo
  con el nombre de la serie (p. ej. `<IntroPandas nivel="intermedio" />`, escena `intro` de 7 s sin voz, `"limpia": true`)
  → el resto del video.
  Logos oficiales sin alterar: pandas siempre en minúsculas y, a todo color, sobre fondo blanco (por eso su intro es clara).
- **Logos SIEMPRE con sus colores originales (regla del dueño)**, en video, escenas 3D y miniaturas: nunca la versión
  blanca ni de un solo color. pandas = barras azules `#150458` + cuadro amarillo `#FFCA00` + cuadro magenta `#E70488`;
  Python = serpiente azul `#3776AB` + amarilla `#FFD43B`. Si la escena es oscura, el logo de pandas va sobre un panel
  o tarjeta blanca (su guía pide color solo sobre blanco), no en blanco. (En «De listas a Series» quedó en blanco: no repetir.)

## ESTILO 2 (aprobado por el dueño · obligatorio desde Pandas intermedio 2)
Cada guion nuevo lleva `"estilo": 2`. Piezas en `src/kit/estilo2.tsx`; referencia: `src/videos/DemoEstilos.tsx` (`Demo-Estilo2`).
- **Fondo de rejilla** en perspectiva (`FondoRejilla`, con el acento de la serie en el horizonte), en vez de los puntos.
- **Subtítulos karaoke:** la palabra que dice Alex en amarillo, lo dicho en blanco, lo que falta atenuado; el código
  (`df.dropna()`, `subset=`…) en verde con letra mono. Lo hace el motor solo con `"estilo": 2`.
- **Títulos cinéticos** (`TituloCinetico`): entran palabra por palabra, la palabra clave en amarillo.
- **Señalamiento:** `Celda` con `foco={{linea, de, a}}` (se acerca y atenúa las demás líneas) y `Anotacion` (flecha
  que se dibuja + globo coral) para explicar una parte del código. Ejecución: `Celda vivo` (borde verde al salir la
  salida) + `TeclaEjecutar` (Shift + Enter). Resultado final grande al lado (p. ej. «−11 filas»).
- **Prohibido (el dueño dijo que incomoda): contadores.** Nada de cuenta regresiva, pausas con reloj ni números que
  cuentan hacia arriba: las cifras aparecen ya con su valor.

## Las 3 plantillas (todas abren con Gancho)
Cada guion declara `"plantilla": "A" | "B" | "C"`. Los ids de escena de la tabla se usan tal cual en el JSON.

### Plantilla A · Clásica (recomendada, la del dueño) — ~6 min
Para presentar una herramienta o concepto nuevo. Ejemplo de referencia: `src/videos/Plantilla.tsx`.

| # | id | Escena | Qué pasa | Tiempo |
|---|---|---|---|---|
| 1 | `gancho` | **Gancho** | Dato o pregunta concreta, cuadro 0 lleno ("¿por qué NumPy suma 15× más rápido?") | 0:20 |
| 2 | `sello` | Sello de la serie | `SelloSerie` con los temas; el actual iluminado | 0:05 |
| 3 | `teoria` | **Teoría** | La idea con palabras y una analogía visual, sin código | 0:45 |
| 4 | `concepto` | **Concepto** | Definición precisa + ejemplo mínimo (aquí suele caber **Three.js**) | 0:45 |
| 5 | `codigo` | **Código** | 1–3 `Celda` con salida real; al final `AvisoNotebook` | 1:15 |
| 6 | `ejemplos` | **3 ejemplos reales** | Industria · Ciencia · Día a día; cada uno con su línea de código | 1:15 |
| 7 | `plus` | **Plus: Ciencia de Datos** | Dónde aparece en pandas / sklearn / gráficas (`PlusDatos`) | 0:30 |
| 8 | `reto` | Reto + resumen | Reto (se resuelve en el notebook) y 3 ideas en tarjetas | 0:30 |
| 9 | `cierre` | Cierre | Próximo video + cierre del canal (`CierreCurso`) | 0:15 |

### Plantilla B · Caso práctico (problema → solución) — ~7 min
Para episodios de proyecto o para mostrar *por qué* existe una función. Se aprende resolviendo algo real.

| # | id | Escena | Qué pasa |
|---|---|---|---|
| 1 | `gancho` | **Gancho** | El problema real con datos y el resultado final ya visible ("En 3 líneas limpiamos 10,000 filas") |
| 2 | `sello` | Sello de la serie | |
| 3 | `problema` | El problema | Los datos de entrada y qué queremos obtener (con su fuente) |
| 4 | `lento` | A la manera difícil | Cómo se haría con Python puro (ciclos, listas): funciona, pero es largo o lento |
| 5 | `herramienta` | La herramienta | Teoría + concepto de la función o librería que lo resuelve |
| 6 | `paso1`…`paso3` | **Código paso a paso** | 3 celdas que construyen la solución; cada una muestra su salida |
| 7 | `resultado` | Resultado | Leer la salida: qué significa (gráfica o tabla final) |
| 8 | `cuidado` | Error común | `Cuidado`: el error más típico y cómo se ve en pantalla |
| 9 | `plus` | Plus: Ciencia de Datos | Cómo escala a un proyecto real |
| 10 | `cierre` | Reto + cierre | Reto en el notebook con otros datos + `CierreCurso` |

### Plantilla C · Curso continuo (ciclo pedagógico completo) — ~6–8 min
Para series largas donde cada video depende del anterior (adaptada del curso de Cálculo). El alumno siempre sabe
dónde está: mismas escenas en todos los episodios.

| # | id | Escena | Qué pasa |
|---|---|---|---|
| 1 | `gancho` | **Gancho** | Pregunta concreta de datos, no una definición |
| 2 | `sello` | Sello de la serie | Mapa de temas, actual iluminado |
| 3 | `recuerda` | Recuerda + respuesta | Una idea del video anterior + solución del reto pendiente (`Recuerda`) |
| 4 | `objetivo` | Objetivo | "Al final de este video vas a poder…" (`Objetivo`) |
| 5 | `que` | ¿Qué es? | Intuición visual, sin código (aquí suele caber **Three.js**) |
| 6 | `como` | ¿Cómo se escribe? | Sintaxis en una `Celda`, cada parte de su color |
| 7 | `obtenemos` | ¿Qué obtenemos? | La salida: tipo, forma (`shape`), valores |
| 8 | `usos` | 3 ejemplos reales | Industria · Ciencia · Día a día |
| 9 | `plus` | Plus: Ciencia de Datos | En qué paso exacto de un análisis aparece |
| 10 | `cuidado` | Error común | La confusión más típica, con el código que la desmiente |
| 11 | `reto` | Reto + resumen | Reto para el notebook y 3 ideas |
| 12 | `cierre` | Cierre | Próximo tema + cierre del canal |

**Cuál elegir:** A por defecto. B si el episodio resuelve un problema concreto (proyectos, limpieza de datos,
casos reales). C si la serie es una secuencia estricta (cada tema necesita el anterior).

## Notebooks (`Notebook/<Serie>/<NN-tema>.ipynb`)
- Un notebook por video, en la carpeta de su serie: `Notebook/Numpy-1D/01-arreglos.ipynb`.
  **Sin espacios** en carpetas ni archivos (guiones): el link de Colab no se rompe.
- Se crea desde la plantilla: `python3 scripts/notebook.py nuevo Numpy-1D 01-arreglos "Arreglos de NumPy"`.
- **Sigue las mismas secciones que el video** (gancho como experimento → teoría → concepto → código del video →
  3 ejemplos → plus → ejercicios → resumen), y repite el **mismo código** que sale en pantalla.
- **NO se entrega ejecutado** (decisión del dueño): sin salidas guardadas, para que la persona lo ejecute y lo
  averigüe por su cuenta. Se le pide predecir la salida antes de ejecutar.
- **Ejercicios** (3, de menos a más; el último = reto del video): celda de código con `...` y etiqueta
  `ejercicio`, seguida de una celda markdown con etiqueta `solucion` y la respuesta dentro de `<details>` (oculta).
- Antes de subir: `python3 scripts/notebook.py revisar <ruta>` (sin salidas, botón de Colab correcto, y una
  ejecución de prueba con las soluciones que debe pasar sin errores).
- Botón "Open in Colab" arriba, con el link a su propia ruta en `main`.
- Celdas que muestran un error a propósito (ej. `IndexError`): etiqueta `raises-exception`.

## Flujo (en orden, sin saltar pasos)
1. **Plan:** público y nivel, palabra clave, plantilla (A/B/C), gancho, capítulos con tiempos, escenas 3D (si
   se prestan), estilo visual y música.
2. **Guion** escena por escena (narración de Alex + qué se ve + código exacto de cada celda en `codigo`).
   Para mostrarlo al dueño: `python3 scripts/ver_guion.py <video>` → `out/guiones/<video>.md`.
3. **Verificar el código**: ejecutar cada celda y copiar la salida real al guion.
4. **Esperar aprobación explícita del usuario. No renderizar antes.**
5. **Notebook**: `notebook.py nuevo` → llenar → `notebook.py revisar`.
6. Voz → composición Remotion → revisar fotogramas en los cambios con
   `python3 scripts/revisar_fotogramas.py <video> <Composición> [escenas…]` (hojas en `out/revision/`), incluidas las 3D.
7. Render final (`scripts/render.py`) + `ffprobe` (1920×1080, duración esperada).
8. **Miniatura 1280×720** (ver "Miniaturas" abajo). Revisarla también a 360 px y 168 px de ancho.
9. **Merge a `main` ANTES de subir el video** (si no, el link de Colab da 404).
   Comprobar con `python3 scripts/notebook.py link <ruta>` → debe decir "Está en main".
10. **Entregar en el chat, listo para copiar:**
    - **Título** «Tema | Serie» ≤ 60 caracteres, palabra clave al inicio (2–3 variantes; `scripts/titulo.py`).
    - **Descripción**: 2 primeras líneas dicen qué da el video con las palabras que la gente busca;
      **📓 Notebook para practicar (Google Colab): <link de `notebook.py link`>**; resumen; capítulos `00:00`;
      minuto del código; fuentes; suscripción; TikTok @argenis2125 e Instagram @kriz2125.
      Sin código ni `<` `>` (revisar con `python3 scripts/titulo.py --desc videos/<id>/descripcion.txt`).
    - **#**: 3 a 5 hashtags (los 3 primeros salen sobre el título), p. ej. #python #numpy #cienciadedatos.
    - Comentario fijado sugerido (invitar a compartir su resultado del reto del notebook).
11. Registrar todo en `PUBLICAR.md`.

## Miniaturas: reglas del Asistente de IA del canal (desde Pandas básico, mandan sobre las de abajo)
1. **Composición simple:** máximo 3 elementos visuales: 1 texto corto, 1 logo principal (pandas o Python) y
   1 elemento visual de apoyo. Nada más (sin chip de serie, sin logos de fondo, sin flechas extra).
2. **Texto grande y legible:** 2 a 4 palabras, sans-serif muy gruesa (Poppins 900), blanco o amarillo brillante,
   con borde oscuro o sombra (`CONTORNO`) para que se lea en el celular.
3. **Alto contraste:** fondo oscuro limpio (azul marino profundo, gris carbón o negro degradado). Nunca fondo blanco
   ni sobrecargado. El logo va con sus colores originales; el de pandas, como su marca pide color solo sobre blanco,
   va dentro de una tarjeta blanca redondeada (el fondo sigue oscuro).
4. **Elemento visual claro:** el logo grande y nítido, más un gráfico simple, una tabla limpia o una flecha de
   «antes y después», sin texto minúsculo. Nada de capturas con bloques largos de código.
5. **Zonas seguras:** margen libre en las esquinas, sobre todo abajo a la derecha (la duración del video).
**Pandas intermedio · identidad propia (pedida por el dueño):** `src/kit/miniPandas.tsx` → `FondoTabla` (hoja de cálculo índigo en perspectiva, celdas encendidas, horizonte magenta como en los videos), `ChipSerie` (amarillo + cuadro magenta), `TextoCalco` (degradado amarillo→magenta, contorno índigo, sombra sólida, sin brillo), `FraseMarcador` (blanca, recta, sobre barras magenta), `ArbolTemas` (logo en tarjeta blanca + fichas cuadradas sólidas de los temas colgando en árbol, iconos Lucide ISC), `PieDato`. Ejemplos: `Mini-PI-01`…`Mini-PI-04`. Admite más de 3 elementos y chip de serie (excepción aprobada).
**NO usar el estilo neón** (`src/kit/miniNeon.tsx`: ciudad nocturna, cian con brillo, nodos en órbita, frase amarilla inclinada) en este canal de Python: es la identidad de la serie **Big Data** del dueño.
La identidad de serie queda en el fondo, la paleta, la tipografía y el encuadre (`FondoPandas` en `Miniaturas.tsx`).

## Miniaturas (criterios del dueño)
1. **Claridad en menos de 1 s:** un solo punto focal (el dato o el objeto); quitar todo lo que distraiga.
2. **Brecha de curiosidad:** mostrar el inicio de la historia o el resultado sorprendente, sin la respuesta.
   Nada de pantallas llenas de código o fórmulas: el impacto visual del dato (una comparación, un resultado raro).
3. **Complementa el título, no lo repite:** aporta la prueba visual o el dato; cero palabras del título.
4. **Texto mínimo y legible:** 3 a 5 palabras máximo, Poppins 900 grande, con contorno o sombra (`CONTORNO`).
5. **Alto contraste y limpieza:** fondo oscuro y desenfocado detrás de un frente brillante; paleta de 2–3 colores
   (azul noche + blanco + amarillo; coral solo como acento).
6. **Coherente con el video:** lo que promete se ve y se resuelve en el video (mejor si es en los primeros minutos).
   Ligada al **tema del título**: una comparación que muestre el cambio que promete el título (ej. lista 36 MB en rojo →
   arreglo 8 MB en verde para «De listas a arreglos»), no un detalle suelto que no lo explica. Cifras con su contexto ("1 MILLÓN").
7. **Identidad de serie:** mismo fondo, chip con el nombre de la serie arriba a la izquierda, misma tipografía y
   encuadre en todos los episodios (`FondoNumpy1D` en `src/miniaturas/Miniaturas.tsx`).
La esquina inferior derecha la tapa la duración: nada importante ahí.

## Cursos y series
Cada serie (ej. "Numpy 1D") tiene: plan en `series/<serie>.md`, carpeta `Notebook/<Serie>/`, `<Folder>` en
`src/Root.tsx` y lista de reproducción. Al pedir una serie: decidir episodios, orden, nivel, plantilla por
episodio, palabra clave por episodio, lista de reproducción, enlaces entre videos (pantalla final, tarjetas,
Shorts relacionados) y calendario de publicación.
