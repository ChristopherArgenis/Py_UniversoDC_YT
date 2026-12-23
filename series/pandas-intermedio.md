# Serie: Pandas intermedio

**Estado:** video 1 renderizado; miniatura B elegida; falta hacer merge a main antes de subirlo.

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
- **Títulos:** «Tema | Pandas intermedio», ≤ 60 caracteres. Acento de la serie: magenta `#e70488`.
- **Notebooks:** `Notebook/Pandas-Intermedio/NN-tema.ipynb`, sin ejecutar, 3 ejercicios (el último = reto).
- **Versión:** salidas verificadas con pandas 3.0.5 (scikit-learn 1.10.0 cuando aparece).
- **Datos:** Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia CC0.
- **Plantilla:** A; el bloque Concepto → Código se repite por subtema, en el orden del dueño.

## Videos
| # | Título | Palabra clave | Notebook | Estado |
|---|---|---|---|---|
| 1 | Datos faltantes y duplicados \| Pandas intermedio (elegido) | datos faltantes pandas | `01-faltantes-y-duplicados.ipynb` | renderizado |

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
