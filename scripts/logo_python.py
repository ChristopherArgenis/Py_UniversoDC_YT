#!/usr/bin/env python3
"""Logo 3D de Python (dos serpientes) para la intro, modelado con Sculta.

Sculta (https://github.com/wrong-nebula/sculta, GPL-3.0, gratis) es un motor de modelado 3D
sin GPU: lo usamos como herramienta para generar la pieza final (no se copia su código al repo).

Qué hace:
  1. Define la línea central de cada serpiente (azul y amarilla, la amarilla es la azul girada 180°).
  2. Escribe src/datos/intro-python.json → Remotion anima a las serpientes por esas mismas líneas.
  3. Construye cada serpiente con `loft` de Sculta: 13 contornos del trazo apilados con perfil elíptico
     (bordes redondos, igual que el tubo aplanado de la animación) y exporta public/intro/python-logo.glb (+ vista previa PNG y plano SVG en out/intro/).

Requisitos: Sculta compilado (git clone + cargo build --release -p sculta-cli) y `pip install shapely`.
Uso:  python3 scripts/logo_python.py            (SCULTA=/ruta/al/binario si no está en el lugar por defecto)
"""
from __future__ import annotations

import json
import math
import os
import subprocess
from pathlib import Path

from shapely.geometry import Polygon

RAIZ = Path(__file__).resolve().parent.parent
SCULTA = os.environ.get("SCULTA", "/home/user/wrong-nebula/sculta/target/release/sculta")

W = 0.42          # grosor del cuerpo
PROF = 0.16       # profundidad de la extrusión (la intro aplana el tubo hasta esto)
ARRIBA, MEDIO, IZQ, R = 0.70, 0.24, -0.70, 0.23
COLA_X, CABEZA_X = 0.70, 0.28
OJO = (-0.40, 0.70)
AZUL = (0.216, 0.463, 0.671)      # #3776AB
AMARILLO = (1.0, 0.831, 0.231)    # #FFD43B


def arco(cx, cy, r, a0, a1, n=14):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def linea_azul():
    """De la cola (centro-derecha) a la cabeza (arriba): ese es el orden en que avanza la serpiente."""
    p = [(COLA_X, MEDIO)]
    p += arco(IZQ + R, MEDIO + R, R, -90, -180)       # esquina inferior izquierda
    p += arco(IZQ + R, ARRIBA - R, R, 180, 90)        # esquina superior izquierda
    p.append((CABEZA_X, ARRIBA))
    # quita puntos repetidos
    lim = [p[0]]
    for q in p[1:]:
        if math.dist(q, lim[-1]) > 1e-6:
            lim.append(q)
    return lim


def girar180(pts):
    return [(-x, -y) for x, y in pts]


def contorno(pts, h, ncap=16):
    """Contorno del trazo a distancia h de la línea central, con puntas redondas.
    Siempre devuelve la MISMA cantidad de vértices (para que loft una las secciones 1 a 1)."""
    n = len(pts)
    normales = []
    for i in range(n):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy)
        normales.append((-dy / L, dx / L))
    izq = [(x + h * nx, y + h * ny) for (x, y), (nx, ny) in zip(pts, normales)]
    der = [(x - h * nx, y - h * ny) for (x, y), (nx, ny) in zip(pts, normales)]

    def tapa(c, nrm, signo):
        ang = math.atan2(nrm[1], nrm[0])
        return [(c[0] + h * math.cos(ang + signo * math.pi * k / ncap),
                 c[1] + h * math.sin(ang + signo * math.pi * k / ncap)) for k in range(1, ncap)]

    anillo = izq + tapa(pts[-1], normales[-1], -1) + der[::-1] + tapa(pts[0], (-normales[0][0], -normales[0][1]), -1)
    if Polygon(anillo).exterior.is_ccw is False:
        anillo = anillo[::-1]
    return [(round(x, 5), round(y, 5)) for x, y in anillo]


def secciones(pts, n=13, tope=80):
    """Perfil elíptico (el mismo que el tubo aplanado de la intro): z = P/2·sen t, h = W/2·cos t."""
    out = []
    for i in range(n):
        t = math.radians(-tope + 2 * tope * i / (n - 1))
        out.append((round(PROF / 2 * math.sin(t), 5), contorno(pts, W / 2 * math.cos(t))))
    return out


def loft(secs):
    return "loft([" + ", ".join(f"({z}, {lista(c)})" for z, c in secs) + "])"


def lista(pts):
    return "[" + ", ".join(f"({x}, {y})" for x, y in pts) + "]"


def main():
    azul = linea_azul()
    amarilla = girar180(azul)
    ojo_a, ojo_b = OJO, (-OJO[0], -OJO[1])

    datos = {
        "fuente": "Generado por scripts/logo_python.py (modelo propio, estilizado).",
        "w": W, "prof": PROF,
        "azul": [[round(x, 4), round(y, 4)] for x, y in azul],
        "amarilla": [[round(x, 4), round(y, 4)] for x, y in amarilla],
        "ojos": [list(ojo_a), list(ojo_b)],
        "colores": {"azul": "#3776AB", "amarilla": "#FFD43B"},
    }
    (RAIZ / "src/datos").mkdir(exist_ok=True)
    (RAIZ / "src/datos/intro-python.json").write_text(json.dumps(datos, indent=1), encoding="utf-8")

    z0, z1 = -PROF / 2, PROF / 2
    guion = f"""
serpiente_azul = {loft(secciones(azul))} | smooth(angle=60)
  | mat("python_azul", color={AZUL}, metallic=0.15, roughness=0.32)
serpiente_amarilla = {loft(secciones(amarilla))} | smooth(angle=60)
  | mat("python_amarillo", color={AMARILLO}, metallic=0.15, roughness=0.32)
ojo_azul = cyl(0.075, 0.02, segs=48, at=({ojo_a[0]}, {ojo_a[1]}, {round(PROF / 2 * math.sin(math.radians(80)) + 0.011, 4)}))
  | mat("ojo", color=(1, 1, 1), roughness=0.25)
ojo_amarillo = cyl(0.075, 0.02, segs=48, at=({ojo_b[0]}, {ojo_b[1]}, {round(PROF / 2 * math.sin(math.radians(80)) + 0.011, 4)}))
  | mat("ojo", color=(1, 1, 1), roughness=0.25)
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
