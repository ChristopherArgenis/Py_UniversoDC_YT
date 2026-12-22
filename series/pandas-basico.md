# Serie: Pandas básico

**Estado:** videos 1, 2, 3 y 4 listos y en main (falta subirlos a YouTube). Video 5 (final de la serie) renderizado, falta merge a main. Sigue la serie Pandas intermedio.

## Idea
Aprender **pandas desde cero**: de las listas y los arreglos de NumPy a las Series y los DataFrame, con datos reales
y ejemplos marcados como "Ejemplo simplificado". Cada video sigue el contenido y el orden que da el dueño.

- **Público:** quien ya vio Numpy 1D (o sabe listas y arreglos). Nivel principiante.
- **Formato:** 16:9, voz de Alex (`alex_nicola`), subtítulos, capítulos. Dura lo que tenga que durar.
- **LEY de apertura (primera serie que la aplica):** sin saludo, sin sello, sin repaso del reto anterior al inicio;
  el primer segundo ya es el gancho; si es una trampa, la solución en pantalla antes de 0:15. El reto anterior se
  responde en el comentario fijado.
- **Intro 3D de pandas** (`Intro-Pandas`, 7 s) justo después del gancho: en el video 1 y en videos clave, no en todos.
- **Marca pandas:** siempre «pandas» en minúsculas; logo sin alterar y SIEMPRE con sus colores originales
  (regla del dueño); en escenas oscuras, sobre un panel o tarjeta blanca, nunca en versión blanca. Fuente: `doc/source/about/citing.md` de pandas-dev/pandas.
- **Títulos:** «Tema | Pandas básico» (el dueño eligió «Pandas» con mayúscula en el nombre de la serie; en narración y subtítulos se escribe «pandas»), sin número, ≤ 60 caracteres. Acento de la serie: magenta `#e70488`.
- **Notebooks:** `Notebook/Pandas-Basico/NN-tema.ipynb` (carpeta sin acentos ni espacios), sin ejecutar,
  3 ejercicios (el último = reto). Primera celda: `pd.__version__` (en pandas 2 cambian algunas salidas).
- **Versión:** salidas verificadas con pandas 3.0.5. Diferencias con pandas 2 que se dicen en pantalla:
  texto `str` (pandas 2: `object`), `ventas[0]` con índice de texto da `KeyError` (pandas 2: aviso y posición).
- **Lista de reproducción:** "pandas básico: pandas desde cero (curso de Python para Ciencia de Datos)".
- **Plantilla:** A; el bloque Concepto → Código se repite por subtema, en el orden del dueño.

## Videos
| # | Título | Palabra clave | Notebook | Estado |
|---|---|---|---|---|
| 1 | De listas a Series \| Pandas básico (elegido) | pandas series | `01-listas-a-series.ipynb` | renderizado |
| 2 | Conoce el DataFrame \| Pandas básico (elegido) | pandas dataframe | `02-conoce-el-dataframe.ipynb` | renderizado |
| 3 | loc e iloc: selecciona datos \| Pandas básico (elegido) | loc iloc pandas | `03-seleccionar-datos.ipynb` | renderizado |
| 4 | Resume tus datos con pandas \| Pandas básico (elegido) | resumir datos pandas | `04-resumir-columnas.ipynb` | renderizado |
| 5 | Máscaras booleanas \| Pandas básico (elegido, final) | máscaras booleanas pandas | `05-filtrar-y-actualizar.ipynb` | renderizado |

## Video 1 · De listas a Series
Guion: `src/guiones/p01-listas-series.json` → `out/guiones/p01-listas-series.md` (~6:16 estimado).

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿Por qué NaN? | `tienda_a + tienda_b` → NaN y decimales; solución `.add(fill_value=0)` antes de 0:15 |
| (intro) | — | **Intro 3D de pandas** (7 s) |
| (teoría) | De listas a Series | **Three.js:** logo de Python sobre una lista → logo de pandas sobre la Series (valores + índice) |
| 1. Creating Your First Series | Tu primera Series | `pd.Series` de lista y de diccionario, `index=`, `name=`, `.values`, `.index` |
| 2. Understanding Series Indexes | El índice | `[]`, `.loc`, `.iloc`, corte por etiquetas incluye el final, `in`; trampa `ventas[0]` y etiquetas numéricas |
| 3. Adding Series by Labels | Sumar por etiquetas | lista vs NumPy vs pandas; alinear, NaN, `fill_value=0` |
| 4. Understanding Series Data Types | Tipos de datos | int64, float64, bool, str; None → NaN → float64; `'Int64'`; textos que se pegan `'102030'` |
| (3 ejemplos) | Dónde se usa | Industria: inventario · Ciencia: °C → °F por estación · Día a día: pasos (`idxmax`) |
| (plus) | Plus: Ciencia de Datos | **Three.js:** columna de un DataFrame = Series; `df.dtypes` |
| (reto) | Reto y resumen | `a + b` con índices distintos → NaN; dejarlo en enteros con `fill_value` + `astype(int)` |

**Uso de los modelos 3D (sin abusar):** intro de pandas tras el gancho; logos de Python y pandas pequeños en la
teoría (el paso de lista a Series); las celdas de la intro reaparecen en el Plus (tabla → columna = Series).

**Títulos (≤ 60, revisados con `scripts/titulo.py`):**
1. De listas a Series | pandas básico (34)
2. Series de pandas desde cero | pandas básico (43)
3. Tu primera Series de pandas | pandas básico (43)

## Video 2 · Conoce el DataFrame
Guion: `src/guiones/p02-dataframe.json` → `out/guiones/p02-dataframe.md` (~5:21 estimado).
**Datos reales:** Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia **CC0**.
Se carga en el video y en el notebook con `pd.read_csv` desde `raw.githubusercontent.com/mwaskom/seaborn-data`.

| Contenido del dueño | Capítulo | Qué se ve |
|---|---|---|
| (gancho) | ¿181 o 181.0? | El CSV dice 181 y pandas muestra 181.0; solución `.isna().sum()` → 2 antes de 0:15 |
| (teoría) | De Series a DataFrame | **Three.js:** tres Series se juntan en una tabla con un índice compartido |
| 1. Meet the DataFrame | Tu primer DataFrame | `pd.DataFrame` de un diccionario; una columna = Series; `[[ ]]` vs `[ ]` → KeyError |
| 2. Inspecting DataFrame Structure | Su estructura | `shape`, `columns`, `index`, `dtypes` |
| 3. Loading and Inspecting DataFrames | Cargar un CSV | `read_csv(url)`, `head`, `shape` (344, 7), `tail`, `info` |
| 4. DataFrame Health Checks | Chequeo de salud | **Three.js:** mapa de los 19 vacíos; `isna().sum()`, `duplicated().sum()`, `describe()`, `value_counts(dropna=False)` |
| (3 ejemplos) | Dónde se usa | Industria: precio como texto · Ciencia: especies de Palmer · Día a día: gasto vacío que `sum` se salta |
| (plus) | Plus: Ciencia de Datos | revisar → limpiar → analizar; scikit-learn falla con NaN |
| (reto) | Reto y resumen | ¿Qué columna tiene más vacíos y qué % de las 344 filas? (respuesta: sex, 11, 3.2 %) |

**Sin intro del logo** (solo en el video 1 y en videos clave). **Títulos propuestos (≤ 60):**
1. Conoce el DataFrame | Pandas básico (35)
2. DataFrame de pandas desde cero | Pandas básico (46)
3. Cargar y revisar un CSV con pandas | Pandas básico (50)
