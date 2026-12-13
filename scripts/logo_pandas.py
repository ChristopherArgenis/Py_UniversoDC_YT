#!/usr/bin/env python3
"""Logo 3D de pandas (la «marca» de barras) para la intro, modelado con Sculta.

Forma y colores: la marca oficial de pandas a todo color (azul #150458 + amarillo #FFCA00 + magenta #E70488),
sin cambiar sus proporciones. Su guía pide la versión a color solo sobre fondo blanco: la intro usa fondo claro.
Fuente: pandas-dev/pandas, doc/source/_static/img/pandas_mark.svg y doc/source/about/citing.md.

Qué hace:
  1. Pasa los 8 rectángulos de la marca (coordenadas SVG) a unidades del modelo.
  2. Construye cada barra con Sculta (caja con un bisel fino) y exporta public/intro/pandas-logo.glb
     (+ vista previa PNG y plano SVG en out/intro-pandas/).
  3. Escribe src/datos/intro-pandas.json: las barras y las «celdas» en que se parte cada una
     (la animación arma el logo con las celdas de una tabla).

Requisitos: Sculta compilado (git clone + cargo build --release -p sculta-cli).
Uso:  python3 scripts/logo_pandas.py            (SCULTA=/ruta/al/binario si no está en el lugar por defecto)
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SCULTA = os.environ.get("SCULTA", "/home/user/wrong-nebula/sculta/target/release/sculta")

# (x, y, ancho, alto, color) del SVG oficial (viewBox 210.21 × 280.43, y hacia abajo)
RECTS = [
    (35.81, 84.15, 24.09, 166.27, "azul"),
    (74.51, 43.03, 24.09, 50.02, "azul"),
    (74.51, 107.65, 24.09, 23.6, "amarillo"),
    (74.51, 145.78, 24.09, 50.02, "azul"),
    (112.41, 84.21, 24.09, 50.02, "azul"),
    (112.41, 148.84, 24.09, 23.6, "magenta"),
    (112.41, 187.05, 24.09, 50.02, "azul"),
    (150.3, 30.0, 24.09, 166.27, "azul"),
]
COLORES = {"azul": "#150458", "amarillo": "#FFCA00", "magenta": "#E70488"}
RGB = {"azul": (0.082, 0.016, 0.345), "amarillo": (1.0, 0.792, 0.0), "magenta": (0.906, 0.016, 0.533)}

X0, X1 = min(r[0] for r in RECTS), max(r[0] + r[2] for r in RECTS)
Y0, Y1 = min(r[1] for r in RECTS), max(r[1] + r[3] for r in RECTS)
CENTRO = ((X0 + X1) / 2, (Y0 + Y1) / 2)
K = 1.9 / (Y1 - Y0)              # el logo mide 1.9 de alto (igual que el de Python)
PROF = 0.2
BISEL = 0.012


def main():
    barras = []
    for i, (x, y, w, h, col) in enumerate(RECTS):
        cx = (x + w / 2 - CENTRO[0]) * K
        cy = -(y + h / 2 - CENTRO[1]) * K
        barras.append({"id": f"barra_{i}", "cx": round(cx, 4), "cy": round(cy, 4),
                       "w": round(w * K, 4), "h": round(h * K, 4), "color": col,
                       "celdas": max(1, round(h / w))})   # celdas casi cuadradas

    datos = {
        "fuente": "Marca oficial de pandas a todo color, pandas-dev/pandas. Generado por scripts/logo_pandas.py.",
        "prof": PROF,
        "barras": barras,
        "colores": COLORES,
    }
    (RAIZ / "src/datos/intro-pandas.json").write_text(json.dumps(datos, indent=1), encoding="utf-8")

    lineas = []
    for b in barras:
        lineas.append(
            f'{b["id"]} = box({b["w"]}, {b["h"]}, {PROF}, at=({b["cx"]}, {b["cy"]}, 0)) | bevel(sharp, {BISEL}, segs=3)\n'
            f'  | mat("pandas_{b["color"]}", color={RGB[b["color"]]}, metallic=0.1, roughness=0.35)'
        )
    guion = "\n".join(lineas) + "\n"
    out = RAIZ / "out/intro-pandas"
    out.mkdir(parents=True, exist_ok=True)
    (out / "pandas-logo.sculta").write_text(guion, encoding="utf-8")
    (RAIZ / "public/intro").mkdir(parents=True, exist_ok=True)
    cmd = [SCULTA, "eval", "--strict", "--critique", "--scene",
           "--out", str(RAIZ / "public/intro/pandas-logo.glb"),
           "--render", str(out / "sculta-quad.png"), "--view", "quad",
           "--draw", str(out / "sculta-plano.svg"),
           str(out / "pandas-logo.sculta")]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout[-3000:])
    if r.returncode:
        print(r.stderr[-3000:])
        raise SystemExit(r.returncode)
    print("OK →", RAIZ / "public/intro/pandas-logo.glb")


if __name__ == "__main__":
    main()
