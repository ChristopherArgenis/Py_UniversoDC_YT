# Serie: Pandas intermedio

**Estado:** calendario abajo (primer video el 27 de diciembre) · videos 1 y 2 en main, listos para subir · video 3 renderizado (miniatura B elegida), falta merge · video 4 renderizado, falta merge · video 5 (último) renderizado, falta merge.

## Idea
Continúa **Pandas básico** (Series, DataFrame, loc/iloc, resumir, máscaras): ahora, trabajar con datos reales
imperfectos. Cada video sigue el contenido y el orden que da el dueño.

- **Público:** quien terminó Pandas básico. Nivel principiante-intermedio.
- **Formato:** 16:9, voz de Alex (`alex_nicola`), subtítulos, capítulos. Dura lo que tenga que durar.
- **LEY de apertura:** sin saludo, sin sello, sin repaso; el primer segundo ya es el gancho; si es una trampa, la
  solución en pantalla antes de 0:15. El reto anterior se responde en el comentario fijado.
- **Intro 3D de pandas** (`Intro-Pandas`, texto «Curso de pandas intermedio») tras el gancho, en todos los videos (regla del dueño).
- **Marca:** «pandas» en minúsculas en narración y subtítulos; logo siempre a color (en escenas oscuras, en tarjeta blanca).
- **3D:** con el look de cine (`src/kit/cine.tsx`), solo donde aporte.
- **Títulos:** «Tema | Pandas intermedio», ≤ 60 caracteres, sin «en pandas». Acento de la serie: magenta `#e70488`.
- **Notebooks:** `Notebook/Pandas-Intermedio/NN-tema.ipynb`, sin ejecutar, 3 ejercicios (el último = reto).
- **Versión:** salidas verificadas con pandas 3.0.5 (scikit-learn 1.10.0 cuando aparece).
- **Datos:** Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia CC0 · viajes de taxi de NYC, marzo de 2019 (NYC Taxi & Limousine Commission, copia pública de seaborn-data).
- **Estilo 2 desde el video 2:** rejilla, subtítulos karaoke, foco y anotaciones en el código, Shift+Enter, sin contadores.
- **Plantilla:** A; el bloque Concepto → Código se repite por subtema, en el orden del dueño.

## Videos
| # | Título | Palabra clave | Notebook | Estado |
|---|---|---|---|---|
| 1 | Datos faltantes y duplicados \| Pandas intermedio (elegido) | datos faltantes pandas | `01-faltantes-y-duplicados.ipynb` | en main |
| 2 | Tipos, texto y fechas \| Pandas intermedio (elegido) | fechas en pandas | `02-tipos-texto-y-fechas.ipynb` | en main |
| 3 | Filtrar, ordenar y crear columnas \| Pandas intermedio (elegido) | filtrar datos pandas | `03-filtrar-ordenar-columnas.ipynb` | renderizado |
| 4 | Agrupar y tablas resumen \| Pandas intermedio (elegido) | groupby pandas | `04-agrupar-y-tablas-resumen.ipynb` | renderizado |
| 5 | Combinar tablas \| Pandas intermedio (elegido) | merge pandas | `05-combinar-tablas.ipynb` | renderizado (último de la serie) |


## Calendario de publicación (un video cada 2 días, desde el 27 de diciembre de 2026)
| # | Fecha | Video | Qué falta antes de subir |
|---|---|---|---|
| 1 | dom 27 dic 2026 | Datos faltantes y duplicados | Nada: notebook en main, video, miniatura `Mini-PI-01` y descripción listos |
| 2 | mar 29 dic | Tipos, texto y fechas | Nada (notebook en main · miniatura `Mini-PI-02`) |
| 3 | jue 31 dic | Filtrar, ordenar y crear columnas | **Merge del PR #8** (si no, el link de Colab da 404) |
| 4 | sáb 2 ene 2027 | Agrupar y tablas resumen | Merge del PR #8 |
| 5 | lun 4 ene | Combinar tablas (último) | Merge del PR #8 (guion aprobado, video renderizado) |

La serie termina con el video 5. Desde el 6 de enero sigue la próxima serie del canal (cada 2 días); sus temas llegan 3 días antes de cada fecha.
**Al subir cada video:** lista de reproducción «Pandas intermedio»; pantalla final con «Video más reciente» + lista
(el siguiente aún no existe); tarjeta en el video anterior hacia este; comentario fijado con el reto (ya trae la respuesta del reto anterior).

## Video 1 · Cleaning Missing and Duplicate Data
Guion: `src/guiones/i01-limpiar.json` → `out/guiones/i01-limpiar.md` (5:09 con la voz real).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿Dos promedios? | `mean()` 4201.8 vs `sum()/len()` 4177.3; solución `count()` 342 vs `len` 344 antes de 0:15 |
| (intro) | — | Intro 3D de pandas («Curso de pandas intermedio») |
| (teoría) | ¿Dónde faltan datos? | **Three.js con look de cine:** muro de 344 × 7 bloques con 19 huecos morados |
| 1. Inspecting Missing Data | Inspeccionar los vacíos | `isna().sum()`, total 19, `any(axis=1)` 11 filas, porcentaje 3.2 % |
| 2. Choosing Rows with dropna | Elegir filas con dropna | 333 · `subset` 342 · `thresh=5` 342 · `how='all'` 344; índice con saltos |
| 3. Filling Missing Data | Rellenar datos faltantes | `fillna('unknown')`, mediana 4050, diccionario; Gentoo 5000 (cuidado) |
| 4. Cleaning Duplicate Data | Limpiar duplicados | 0 reales; carga repetida simulada 347 → 344; `subset` especie-isla → 5 |
| 5. Understanding Missing Data Computations | Cálculos con vacíos | `sum/mean/count` saltan NaN, `skipna=False`, `NaN == NaN` es False, `value_counts(dropna=False)` |
| (3 ejemplos) | Dónde se usa | Tienda `fillna(0)` · clima: cero inventa frío · contactos `drop_duplicates` |
| (plus) | Plus: Ciencia de Datos | scikit-learn: `Input X contains NaN` → `dropna` → 49.7 g por mm |
| (reto) | Reto y resumen | `fillna` sex + `dropna` → 342 filas, 200.9 mm, 9 «unknown» |

## Video 2 · Fixing Types, Strings, and Dates
Guion: `src/guiones/i02-tipos.json` → `out/guiones/i02-tipos.md` (4:54 con la voz real, con la intro).
Datos: `taxis.csv`, 6,433 viajes de taxi de NYC (marzo de 2019).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿A qué hora? | `.dt.hour` sobre texto → AttributeError; solución `pd.to_datetime` antes de 0:15 → 18:00 (417 viajes) |
| 1. Converting Pandas Data Types | Tipos de datos | `dtypes` (pickup es `str`), `astype('category')` 53× menos memoria, `pd.to_numeric(errors='coerce')` |
| 2. Cleaning Text with Pandas | Limpiar texto | `.str.contains('Airport')` 297, `case=False`, `strip` + `title` |
| 3. Parsing Dates in Pandas | Convertir fechas | `to_datetime`, resta → duración 6:15, promedio 14.3 min, `dayfirst` (4 de marzo vs 3 de abril), `NaT` |
| 4. Extracting Date Parts | Partes de la fecha | `.dt.hour`, `.day_name()`; **3D con look de cine:** 24 torres de viajes por hora; viernes 1,115; fin de semana 29.8 % |
| (3 ejemplos) | Dónde se usa | Tienda (mes) · laboratorio (°C → número) · agenda (teléfonos) |
| (plus) | Plus: Ciencia de Datos | Ingeniería de variables: `hora`, `dia`, `finde` |
| (reto) | Reto y resumen | Duración en minutos: 50 viajes de más de 1 h · el más largo 107.7 min · martes |

## Video 3 · Filtering, Sorting, and New Columns
Guion: `src/guiones/i03-filtrar.json` → `out/guiones/i03-filtrar.md` (4:59 con la voz real, con la intro).
Datos: los mismos `taxis.csv` del video 2 (la TLC solo registra propinas pagadas con tarjeta).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿Más de 50 y más de 10? | `&` sin paréntesis → TypeError; con paréntesis → 81 viajes, antes de 0:15 |
| (intro) | — | Intro 3D de pandas («Curso de pandas intermedio») |
| 1. Combining Boolean Filters | Combinar filtros | `&` 81 · `\|` 231 · `~` 1,856 (se cuelan 44 sin dato) · `and` → ValueError |
| 2. Filtering Lists and Ranges | Listas y rangos | `isin` 482 · `between(10, 20)` 2,062 · `~isin` 1,165 |
| 3. Sorting Data with Pandas | Ordenar datos | `sort_values` (propina 33.20, distancia 0), dos columnas, `nlargest`; **3D:** 16 torres que se ordenan |
| 4. Adding Calculated Columns | Columnas calculadas | `propina_pct`: tarjeta 23.8 % vs efectivo 0.0 %; `mph` mediana 10.0, máximo 4,834 (dato raro) |
| 5. Recoding Values in Pandas | Recodificar valores | `map` (tarjeta/efectivo), `np.where` (sí 4,122), `pd.cut` (corto 1,696 · medio 3,726 · largo 960; 51 fuera) |
| (3 ejemplos) | Dónde se usa | Tienda `isin` · laboratorio `between` · gastos `sort_values` |
| (plus) | Plus: Ciencia de Datos | Preparar para un modelo: solo tarjeta + `propina_alta` (54 % son 1) |
| (reto) | Reto y resumen | Tarjeta + Manhattan/Brooklyn + tarifa 10–20 → 1,407 viajes · 22.3 % · Times Sq/Theatre District |

## Video 4 · Grouping and Summary Tables
Guion: `src/guiones/i04-agrupar.json` → `out/guiones/i04-agrupar.md` (4:43 con la voz real, con la intro).
Datos: los mismos `taxis.csv` (6,407 viajes con distrito de origen).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿Dónde dejan más propina? | `groupby().mean()` con texto → TypeError; `['tip']` → Queens 3.04 · Bronx 0.15, antes de 0:15 |
| (intro) | — | Intro 3D de pandas («Curso de pandas intermedio») |
| 1. Understanding Pandas Grouping | Entender la agrupación | **3D:** dividir → aplicar → combinar (641 cubos); `DataFrameGroupBy`; efectivo 11.59 vs tarjeta 13.69; `dropna=False` (26 sin distrito) |
| 2. Named Aggregation Summaries | Resúmenes con nombre | `agg(viajes=…, tarifa=…, propina=…, millas=…)`; Queens: 6.1 millas, 24.93, 45 % desde aeropuertos |
| 3. Grouping by Multiple Columns | Varias columnas | lista de columnas, `unstack` (tarjeta Queens 5.21), `as_index=False` |
| 4. Grouped Counting Methods | Contar por grupo | `size` 383 vs `count` 380 · `nunique` 153 · `value_counts(normalize=True)` 59 % / 74 % |
| 5. Building Pivot Tables | Tablas dinámicas | `pivot_table(..., margins=True)`: verdes ganan en Bronx y Brooklyn; mediana Queens amarillo 32.00 |
| (3 ejemplos) | Dónde se usa | Tienda `sum` · laboratorio `agg(['min','max'])` · gastos `pivot_table` |
| (plus) | Plus: Ciencia de Datos | `transform('mean')`: 2,918 viajes arriba del promedio de su distrito |
| (reto) | Reto y resumen | Tarjeta · color × distrito → amarillo Queens, 7.51, 242 viajes |

## Video 5 · Combining Tables with pandas (último)
Guion: `src/guiones/i05-combinar.json` → `out/guiones/i05-combinar.md` (4:58 con la voz real).
Tablas: `viajes` (taxis sin las columnas de distrito), `zonas` (213 zonas con su distrito, sacadas de los mismos viajes), `amarillos`/`verdes` (separados por color).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿Dónde quedaron 45 viajes? | merge por defecto (inner) 6,433 → 6,388 sin error; solución how='left' + indicator antes de 0:15 |
| 1. Combining Tables with Pandas | Apilar tablas con concat | 5,451 + 982 = 6,433; índice repetido → ignore_index; fare vs tarifa → 982 y 5,451 vacíos |
| 2. Combining Tables with Merge | Unir tablas con merge | **3D con look de cine:** hilos de luz viaje → zona; left_on/right_on; Manhattan 5,268 · NaN 26 |
| 3. Combining Tables Effectively | Unir con criterio | inner 6,407 · left 6,433 · right 6,426 · outer 6,452; suffixes _sube/_baja |
| 4. Validating Pandas Merges | Validar la unión | Ejemplo simplificado: aeropuertos repetidos → +297 viajes fantasma; validate='many_to_one' → MergeError |
| 5. Finding Unmatched Rows | Filas sin pareja | indicator: both 6,388 · left_only 45; sin zona cobran 43.84 vs 13.09; 19 zonas sin viajes de recogida |
| (3 ejemplos) | Dónde se usa | Tienda (merge → 95) · clima (concat → 59 días) · fiesta (indicator → Beto, Dani) |
| (plus) | Plus: Ciencia de Datos | merge = JOIN; groupby → merge con right_index |
| (reto) | Reto y resumen | 801 viajes cambian de distrito · Queens → Manhattan · 224 |
