# Serie: Pandas intermedio

**Estado:** video 1 en main, listo para subir · video 2 renderizado; falta elegir miniatura y hacer merge.

## Idea
Continúa **Pandas básico** (Series, DataFrame, loc/iloc, resumir, máscaras): ahora, trabajar con datos reales
imperfectos. Cada video sigue el contenido y el orden que da el dueño.

- **Público:** quien terminó Pandas básico. Nivel principiante-intermedio.
- **Formato:** 16:9, voz de Alex (`alex_nicola`), subtítulos, capítulos. Dura lo que tenga que durar.
- **LEY de apertura:** sin saludo, sin sello, sin repaso; el primer segundo ya es el gancho; si es una trampa, la
  solución en pantalla antes de 0:15. El reto anterior se responde en el comentario fijado.
- **Intro 3D de pandas** (`Intro-Pandas`, texto «Curso de pandas intermedio») tras el gancho del video 1 y en videos clave.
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
| 2 | Tipos, texto y fechas \| Pandas intermedio (elegido) | fechas en pandas | `02-tipos-texto-y-fechas.ipynb` | renderizado |
| 4 | Filtrar, ordenar y crear columnas \| Pandas intermedio (propuesto) | filtrar datos pandas | `04-filtrar-ordenar-columnas.ipynb` | guion para aprobar |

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

## Video 4 · Filtering, Sorting, and New Columns
Guion: `src/guiones/i04-filtrar.json` → `out/guiones/i04-filtrar.md` (~5:48 estimado; con la voz real suele bajar).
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
