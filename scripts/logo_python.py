#!/usr/bin/env python3
"""Logo 3D de Python (dos serpientes) para la intro, modelado con Sculta.

Sculta (https://github.com/wrong-nebula/sculta, GPL-3.0, gratis) es un motor de modelado 3D sin GPU:
lo usamos como herramienta para generar la pieza final (no se copia su código al repo).

Forma: el contorno oficial del logo de Python (marca de la Python Software Foundation; se usa sin alterar
la forma ni los colores, para hablar de Python, como permite su política de marca). La serpiente amarilla
es la azul girada 180°.

Qué hace:
  1. Lee el contorno de la serpiente azul (trazo SVG del logo) y lo pasa a unidades del modelo.
  2. Traza por dentro una «columna vertebral» (cola abajo a la izquierda → cabeza con el ojo): por ahí nadan
     los tubos de la animación. Se comprueba que el tubo quepa dentro del contorno.
  3. Construye cada serpiente con `loft` de Sculta (10 contornos encogidos = canto redondeado), le perfora
     el ojo con un `cut` booleano y pone un ojo blanco dentro. Exporta public/intro/python-logo.glb
     (+ vista previa PNG y plano SVG en out/intro/).
  4. Escribe src/datos/intro-python.json para Remotion (columnas vertebrales, radio del tubo, profundidad).

Requisitos: Sculta compilado (git clone + cargo build --release -p sculta-cli), `pip install shapely svgpathtools`.
Uso:  python3 scripts/logo_python.py            (SCULTA=/ruta/al/binario si no está en el lugar por defecto)
"""
from __future__ import annotations

import json
import math
import os
import subprocess
from pathlib import Path

import numpy as np
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from svgpathtools import parse_path

RAIZ = Path(__file__).resolve().parent.parent
SCULTA = os.environ.get("SCULTA", "/home/user/wrong-nebula/sculta/target/release/sculta")

# Serpiente azul del logo oficial (coordenadas SVG, y hacia abajo).
AZUL_SVG = (
    "M 54.918785,9.1927421e-4 C 50.335132,0.02221727 45.957846,0.41313697 42.106285,1.0946693 "
    "30.760069,3.0991731 28.700036,7.2947714 28.700035,15.032169 v 10.21875 h 26.8125 v 3.40625 "
    "h -26.8125 -10.0625 c -7.792459,0 -14.6157588,4.683717 -16.7499998,13.59375 -2.46181998,10.212966 "
    "-2.57101508,16.586023 0,27.25 1.9059283,7.937852 6.4575432,13.593748 14.2499998,13.59375 h 9.21875 "
    "v -12.25 c 0,-8.849902 7.657144,-16.656248 16.75,-16.65625 h 26.78125 c 7.454951,0 13.406253,-6.138164 "
    "13.40625,-13.625 v -25.53125 c 0,-7.2663386 -6.12998,-12.7247771 -13.40625,-13.9374997 "
    "C 64.281548,0.32794397 59.502438,-0.02037903 54.918785,9.1927421e-4 Z"
)
CENTRO = (55.5, 55.875)          # centro de giro entre las dos serpientes
OJO_SVG, OJO_R_SVG = (40.4, 13.35), 5.03
# columna vertebral (SVG): cola en el lóbulo inferior izquierdo → sube → barra → lado derecho → cabeza
COLUMNA_SVG = [(13.5, 74), (13.5, 50), (16, 42.5), (28, 41.5), (62, 41.5), (68.5, 38), (69, 18), (64, 12.5), (42, 12.5)]
R_TUBO_SVG = 8.5

K = 1.9 / 111                    # SVG → unidades del modelo (el logo mide ~1.9 de lado)
PROF = 0.18                      # grosor del logo
FILETE = 0.06                    # radio del canto redondeado
N = 480                          # vértices por contorno (iguales en todas las secciones del loft)
AZUL = (0.216, 0.463, 0.671)     # #3776AB
AMARILLO = (1.0, 0.831, 0.231)   # #FFD43B


def a_modelo(x, y):
    return ((x - CENTRO[0]) * K, -(y - CENTRO[1]) * K)


def chaikin(p, n=3):
    for _ in range(n):
        q = [p[0]]
        for a, b in zip(p[:-1], p[1:]):
            q += [(0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1])]
        q.append(p[-1])
        p = q
    return p


def remuestrear(poly: Polygon, n=N):
    anillo = poly.exterior
    if not anillo.is_ccw:
        anillo = LineString(list(anillo.coords)[::-1])
    L = anillo.length
    # siempre empieza en el punto más cercano a la misma referencia (así el loft une bien las secciones)
    d0 = anillo.project(Point(-5, 5))
    return [(round(p.x, 5), round(p.y, 5)) for p in (anillo.interpolate((d0 + L * i / n) % L) for i in range(n))]


def secciones(poly: Polygon):
    """Perfil con canto redondeado: recto en medio y un cuarto de círculo arriba y abajo."""
    out = []
    plano = PROF / 2 - FILETE
    for signo in (-1, 1):
        angs = [80, 60, 40, 20, 0] if signo < 0 else [0, 20, 40, 60, 80]
        for a in angs:
            t = math.radians(a)
            z = signo * (plano + FILETE * math.sin(t))
            dentro = FILETE * (1 - math.cos(t))
            p = poly.buffer(-dentro, join_style="round", quad_segs=8) if dentro > 1e-6 else poly
            out.append((round(z, 5), remuestrear(p)))
    return out


def lista(pts):
    return "[" + ", ".join(f"({x}, {y})" for x, y in pts) + "]"


def main():
    camino = parse_path(AZUL_SVG)
    svg = [(z.real, z.imag) for z in (camino.point(t) for t in np.linspace(0, 1, 2400))]
    azul_svg = Polygon(svg)
    columna_svg = chaikin(COLUMNA_SVG)
    sobra = LineString(columna_svg).buffer(R_TUBO_SVG).difference(azul_svg).area
    assert sobra < 1.0, f"el tubo se sale del contorno ({sobra:.2f} u² SVG)"

    azul = Polygon([a_modelo(x, y) for x, y in svg]).simplify(0.0005)
    amarilla = affinity.rotate(azul, 180, origin=(0, 0))
    col_azul = [a_modelo(x, y) for x, y in columna_svg]
    col_amarilla = [(-x, -y) for x, y in col_azul]
    ojo = a_modelo(*OJO_SVG)
    ojo_r = OJO_R_SVG * K

    datos = {
        "fuente": "Generado por scripts/logo_python.py a partir del contorno oficial del logo de Python.",
        "r": round(R_TUBO_SVG * K, 4),
        "prof": PROF,
        "azul": [[round(x, 4), round(y, 4)] for x, y in col_azul],
        "amarilla": [[round(x, 4), round(y, 4)] for x, y in col_amarilla],
        "ojos": [[round(ojo[0], 4), round(ojo[1], 4)], [round(-ojo[0], 4), round(-ojo[1], 4)]],
        "colores": {"azul": "#3776AB", "amarilla": "#FFD43B"},
    }
    (RAIZ / "src/datos").mkdir(exist_ok=True)
    (RAIZ / "src/datos/intro-python.json").write_text(json.dumps(datos, indent=1), encoding="utf-8")

    def loft(poly):
        return "loft([" + ", ".join(f"({z}, {lista(c)})" for z, c in secciones(poly)) + "])"

    ox, oy = round(ojo[0], 4), round(ojo[1], 4)
    r_hueco, r_ojo = round(ojo_r, 4), round(ojo_r - 0.006, 4)
    h_ojo = round(PROF * 0.75, 4)
    guion = f"""
_hueco = cyl({r_hueco}, 1, segs=64)
serpiente_azul = {loft(azul)} | smooth(angle=50) | cut(_hueco, at=({ox}, {oy}, 0))
  | mat("python_azul", color={AZUL}, metallic=0.15, roughness=0.32)
serpiente_amarilla = {loft(amarilla)} | smooth(angle=50) | cut(_hueco, at=({-ox}, {-oy}, 0))
  | mat("python_amarillo", color={AMARILLO}, metallic=0.15, roughness=0.32)
ojo_azul = cyl({r_ojo}, {h_ojo}, segs=64, at=({ox}, {oy}, 0)) | mat("ojo", color=(1, 1, 1), roughness=0.25)
ojo_amarillo = cyl({r_ojo}, {h_ojo}, segs=64, at=({-ox}, {-oy}, 0)) | mat("ojo", color=(1, 1, 1), roughness=0.25)
"""
    out = RAIZ / "out/intro"
    out.mkdir(parents=True, exist_ok=True)
    (out / "python-logo.sculta").write_text(guion, encoding="utf-8")
    (RAIZ / "public/intro").mkdir(parents=True, exist_ok=True)
    cmd = [SCULTA, "eval", "--strict", "--critique", "--scene",
           "--out", str(RAIZ / "public/intro/python-logo.glb"),
           "--render", str(out / "sculta-quad.png"), "--view", "quad",
           "--draw", str(out / "sculta-plano.svg"),
           str(out / "python-logo.sculta")]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout[-3000:])
    if r.returncode:
        print(r.stderr[-3000:])
        raise SystemExit(r.returncode)
    print("OK →", RAIZ / "public/intro/python-logo.glb")


if __name__ == "__main__":
    main()
