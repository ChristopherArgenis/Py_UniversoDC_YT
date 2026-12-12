# Serie: Pandas básico

**Estado:** video 1 renderizado (falta merge a main y subirlo). Los demás videos los define el dueño poco a poco (como en Numpy 1D).

## Idea
Aprender **pandas desde cero**: de las listas y los arreglos de NumPy a las Series y los DataFrame, con datos reales
y ejemplos marcados como "Ejemplo simplificado". Cada video sigue el contenido y el orden que da el dueño.

- **Público:** quien ya vio Numpy 1D (o sabe listas y arreglos). Nivel principiante.
- **Formato:** 16:9, voz de Alex (`alex_nicola`), subtítulos, capítulos. Dura lo que tenga que durar.
- **LEY de apertura (primera serie que la aplica):** sin saludo, sin sello, sin repaso del reto anterior al inicio;
  el primer segundo ya es el gancho; si es una trampa, la solución en pantalla antes de 0:15. El reto anterior se
  responde en el comentario fijado.
- **Intro 3D de pandas** (`Intro-Pandas`, 7 s) justo después del gancho: en el video 1 y en videos clave, no en todos.
- **Marca pandas:** siempre «pandas» en minúsculas; logo sin alterar; a todo color solo sobre fondo claro
  (en escenas oscuras, la versión blanca). Fuente: `doc/source/about/citing.md` de pandas-dev/pandas.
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
