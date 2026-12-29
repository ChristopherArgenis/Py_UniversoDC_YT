import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cierre, leerGuion, VideoLargo, type EscenaProps, type LineaPlan } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Cuidado, Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Tarjeta } from "../kit/escena";
import { Stage } from "../kit/kit";
import { Anotacion, TeclaEjecutar, TituloCinetico } from "../kit/estilo2";
import { ATMOSFERA, cieloYMar, crearPostCine, renderCine, SOL_DORADO, uniformsCine } from "../kit/cine";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/v02-estilo.json";
import { IntroPython } from "./IntroPython";

// Intro 3D del logo de Python, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPython antes="Visualización en" />;

// Visualización en Python · Video 1 · Gráficas básicas con Matplotlib (Plantilla A, ESTILO 2, LEY de apertura).
// Las gráficas son las salidas REALES de Matplotlib 3.11.2 con el mismo código (public/graficas/v02/).
// Datos reales: Palmer Penguins (CC0) y viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data).
// Escena 3D «layouts» con el look de cine: cuatro ejes se acomodan en una figura de 2×2.

const NB = guion.notebook;
const PINGUINOS = "Datos: Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia CC0";
const TAXIS = "Datos: viajes de taxi de NYC, marzo de 2019 · NYC Taxi & Limousine Commission (copia de seaborn-data)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const img = (n: string) => staticFile(`graficas/v02/${n}.png`);

/** Punto (x, y) del final del carácter `n` de la línea `i` de una Celda en (L, T) con tamaño `s` (con foco ×1.05). */
const punto = (L: number, T: number, s: number, i: number, n: number, foco = true) => {
  const k = foco ? 1.05 : 1;
  return { x: L + (159 + 0.6 * s * n) * k + 8, y: T + 79 + s * 1.55 * (i + 0.5) };
};

const Titulo: React.FC<{ texto: string; clave: string }> = ({ texto, clave }) => (
  <div style={{ position: "absolute", left: 100, top: 108 }}>
    <TituloCinetico texto={texto} clave={clave} size={52} />
  </div>
);

const Grande: React.FC<{ v: string; k: string; color: string; size?: number }> = ({ v, k, color, size = 80 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap" }}>{v}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink }}>{k}</div>
  </div>
);

/** Salida gráfica real de Matplotlib: tarjeta blanca (como en Colab) que se descubre de izquierda a derecha. */
const Grafica: React.FC<{ src: string; at: number; left: number; top: number; ancho: number; alto?: number; pie?: string }> = ({ src, at, left, top, ancho, alto, pie }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 20], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const op = interpolate(frame, [at, at + 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left, top, opacity: op }}>
      <div style={{ background: "#fff", borderRadius: 14, padding: 12, boxShadow: "0 12px 40px rgba(0,0,0,0.45)", border: `3px solid ${C.green}`, clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 14px)` }}>
        <Img src={src} style={{ width: ancho, height: alto, objectFit: "contain", display: "block" }} />
      </div>
      {pie ? <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 20, color: C.dim }}>{pie}</div> : null}
    </div>
  );
};

const Lado: React.FC<{ top: number; at: number; left?: number; children: React.ReactNode }> = ({ top, at, left = 1180, children }) => (
  <div style={{ position: "absolute", left, top }}>
    <Aparece at={at}>{children}</Aparece>
  </div>
);

const HORAS = [205, 110, 101, 67, 57, 51, 142, 221, 313, 319, 325, 295, 334, 316, 360, 330, 336, 388, 417, 406, 368, 355, 321, 296];
const AW = 1920;
const AH = 790;
const SOL_ANAT = new THREE.Vector3(SOL_DORADO.x * 0.6 + 0.8, SOL_DORADO.y + 0.1, SOL_DORADO.z + 0.4).normalize();

const VS = /* glsl */ `
varying vec3 vWp; varying vec3 vN;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS = /* glsl */ `
${ATMOSFERA}
uniform vec3 uCol; uniform float uBrillo; uniform float uOp;
varying vec3 vWp; varying vec3 vN;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.25) / 1.25, 0.0, 1.0);
  vec3 amb = vec3(0.22, 0.30, 0.50) * (0.55 + 0.45 * abs(n.z));
  vec3 col = uCol * (amb * 0.9 + uSunCol * wrap * 0.9) + uCol * uBrillo;
  col += uSunCol * pow(1.0 - abs(dot(n, normalize(cameraPosition - vWp))), 3.0) * 0.2;
  gl_FragColor = vec4(recorta(bruma(col, vWp)), uOp);
}`;

const mat = (comun: Record<string, THREE.IUniform>, col: string, brillo: number) =>
  new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...comun, uCol: { value: new THREE.Color(col) }, uBrillo: { value: brillo }, uOp: { value: 1 } }, transparent: true });

// ---------------------------------------------------------------- 1 · Gancho (antes/después; la versión con estilo ≈ 0:08)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, g2, g3] = lineas;
  const sol = g2.at + 4;
  const corre = sol + 40;
  const L = 100;
  const T = 540;
  return (
    <>
      <Grafica src={img("gancho_antes")} at={-30} left={L} top={130} ancho={640} pie="por defecto" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={860}
          size={17}
          desde={sol}
          vivo
          foco={{ linea: 3, de: sol + 30, a: g3.at }}
          lineas={[
            { at: sol + 2, py: "with plt.style.context('seaborn-v0_8-whitegrid'):" },
            { at: sol + 7, py: "    fig, ax = plt.subplots(figsize=(8, 4))" },
            { at: sol + 12, py: "    ax.plot(horas.index, horas.values, linewidth=2.5, marker='o')" },
            { at: sol + 17, py: "    ax.plot(18, horas[18], marker='o', markersize=14, color='crimson')" },
            { at: sol + 22, py: "    ax.set_title('Viajes de taxi por hora · NYC, marzo de 2019')" },
          ]}
        />
      </div>
      <Fase desde={-30} hasta={corre}>
        <div style={{ position: "absolute", left: 1060, top: 250 }}>
          <Grande v="¿Qué dice?" k="6,433 viajes de taxi · la gráfica por defecto" color={C.purple} size={96} />
        </div>
      </Fase>
      {frame >= corre ? <Grafica src={img("gancho_despues")} at={corre} left={1010} top={130} ancho={820} /> : null}
      <Fase desde={corre} hasta={g3.at}>
        <div style={{ position: "absolute", left: 1010, top: 640 }}>
          <TeclaEjecutar at={corre} />
        </div>
      </Fase>
      <Lado left={1010} top={640} at={g3.at}>
        <Grande v="mismos datos · 5 líneas" k="la hora pico se ve sola: 18:00" color={C.green} size={52} />
      </Lado>
      <div style={{ position: "absolute", left: 1010, top: 770, width: 860, height: 60 }}>
        <Aparece at={en(g3, 0.3)}>
          <div style={{ display: "flex", gap: 10 }}>
            <Chip bg={C.coral} size={22}>colores</Chip>
            <Chip bg={C.blue} size={22}>rejillas</Chip>
            <Chip bg={C.yellow} size={22}>temas</Chip>
            <Chip bg={C.green} size={22}>marcadores</Chip>
            <Chip bg={C.purple} size={22}>varias gráficas</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{TAXIS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Colores

const Colores: React.FC<EscenaProps> = ({ lineas }) => {
  const [c1, c2, c3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="El color dirige la mirada" clave="mirada" />
      <Fase desde={0} hasta={c2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={20}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(c1, 0.35), a: c2.at }}
            lineas={[
              { at: 4, py: "conteo = df['species'].value_counts()" },
              { at: en(c1, 0.25), py: "colores = ['lightgray', 'darkorange', 'lightgray']" },
              { at: en(c1, 0.4), py: "fig, ax = plt.subplots()" },
              { at: en(c1, 0.45), py: "ax.bar(conteo.index, conteo.values, color=colores)" },
              { at: en(c1, 0.55), py: "ax.set_title('Gentoo: 124 pingüinos')" },
            ]}
          />
        </div>
        <Anotacion de={en(c1, 0.38)} a={c2.at} texto="gris + 1 color = el foco" x={punto(L, T, 20, 1, 50).x} y={punto(L, T, 20, 1, 0).y} />
        <Grafica src={img("color_resaltar")} at={en(c1, 0.65)} left={1180} top={190} ancho={600} />
        <Lado left={L + 10} top={560} at={en(c1, 0.8)}>
          <Grande v="resalta solo lo importante" k="todo lo demás, en gris" color={C.green} size={56} />
        </Lado>
      </Fase>
      <Fase desde={c2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={20}
            desde={c2.at}
            vivo
            foco={{ linea: 2, de: en(c2, 0.3), a: en(c2, 0.75) }}
            lineas={[
              { at: c2.at + 4, py: "fig, ax = plt.subplots()" },
              { at: en(c2, 0.1), py: "puntos = ax.scatter(df['flipper_length_mm'], df['body_mass_g']," },
              { at: en(c2, 0.25), py: "                    c=df['bill_depth_mm'], cmap='viridis')" },
              { at: en(c2, 0.6), py: "fig.colorbar(puntos, label='Profundidad del pico (mm)')" },
            ]}
          />
        </div>
        <Anotacion de={en(c2, 0.32)} a={en(c2, 0.75)} texto="un número → un color" x={punto(L, T, 20, 2, 56).x} y={punto(L, T, 20, 2, 0).y} />
        <Grafica src={img("color_cmap")} at={en(c2, 0.7)} left={1180} top={190} ancho={620} />
        <div style={{ position: "absolute", left: L + 10, top: 520, display: "flex", flexDirection: "column", gap: 14 }}>
          <Aparece at={en(c2, 0.4)}>
            <Chip bg={C.blue} size={28}>cmap: un número → un color</Chip>
          </Aparece>
          <Aparece at={c3.at}>
            <Chip bg={C.coral} size={28}>nombre: 'darkorange'</Chip>
          </Aparece>
          <Aparece at={en(c3, 0.45)}>
            <Chip bg={C.coral} size={28}>hex: '#ff8c00'</Chip>
          </Aparece>
        </div>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Rejillas

const Rejillas: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, r2, r3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="La rejilla: una regla para leer" clave="regla" />
      <Fase desde={0} hasta={r2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={20}
            desde={0}
            vivo
            foco={{ linea: 2, de: en(r1, 0.3), a: r2.at }}
            lineas={[
              { at: 4, py: "fig, ax = plt.subplots()" },
              { at: en(r1, 0.12), py: "ax.bar(conteo.index, conteo.values, color='steelblue')" },
              { at: en(r1, 0.25), py: "ax.grid(axis='y', linestyle='--', alpha=0.6)" },
              { at: en(r1, 0.7), py: "ax.set_axisbelow(True)" },
            ]}
          />
        </div>
        <Anotacion de={en(r1, 0.32)} a={r2.at} texto="solo líneas horizontales" x={punto(L, T, 20, 2, 18).x} y={punto(L, T, 20, 2, 0).y} />
        <Grafica src={img("rejilla")} at={en(r1, 0.8)} left={1180} top={190} ancho={600} />
      </Fase>
      <Fase desde={r2.at}>
        {[
          ["rejilla_encima", "ax.grid(True) · encima: estorba", C.purple, r2.at + 4, 200],
          ["rejilla", "set_axisbelow(True) · detrás: ayuda", C.green, en(r2, 0.55), 1010],
        ].map(([n, t, col, at, x]) => (
          <React.Fragment key={n as string}>
            <Grafica src={img(n as string)} at={at as number} left={x as number} top={200} ancho={620} />
            <div style={{ position: "absolute", left: x as number, top: 720 }}>
              <Aparece at={(at as number) + 6}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: col as string }}>{t}</div>
              </Aparece>
            </div>
          </React.Fragment>
        ))}
        <Lado left={200} top={780} at={r3.at}>
          <Chip bg={C.yellow} size={28}>la rejilla ayuda a leer, nunca compite con los datos</Chip>
        </Lado>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Temas

const TEMAS = ["ggplot", "fivethirtyeight", "dark_background", "seaborn-v0_8-whitegrid"];

const Temas: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="Un tema cambia todo de un golpe" clave="tema" />
      <Fase desde={0} hasta={t2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda ancho={900} size={24} desde={0} vivo lineas={[{ at: 4, py: "print(len(plt.style.available))" }]} salida={[{ t: "28", at: en(t1, 0.8) }]} />
        </div>
        <Lado left={1150} top={220} at={en(t1, 0.82)}>
          <Grande v="28 temas" k="con Matplotlib 3.11.2 · varía según la versión" color={C.green} size={96} />
        </Lado>
        <Lado left={L + 10} top={520} at={en(t1, 0.1)}>
          <div style={{ display: "flex", gap: 14 }}>
            <Chip bg={C.coral} size={26}>fondo</Chip>
            <Chip bg={C.coral} size={26}>colores</Chip>
            <Chip bg={C.coral} size={26}>rejilla</Chip>
            <Chip bg={C.coral} size={26}>letras</Chip>
          </div>
        </Lado>
      </Fase>
      <Fase desde={t2.at} hasta={t3.at}>
        <div style={{ position: "absolute", left: 90, top: 260, display: "flex", gap: 24 }}>
          {TEMAS.map((n, i) => (
            <div key={n} style={{ width: 414, height: 380, position: "relative" }}>
              <Grafica src={img(`tema_${n}`)} at={i === 0 ? t2.at + 2 : en(t2, 0.12 + i * 0.16)} left={0} top={0} ancho={390} alto={280} />
            </div>
          ))}
        </div>
        <Lado left={100} top={680} at={en(t2, 0.75)}>
          <Grande v="mismos datos, cuatro personalidades" k="with plt.style.context('ggplot'): …" color={C.yellow} size={52} />
        </Lado>
      </Fase>
      <Fase desde={t3.at}>
        <div style={{ position: "absolute", left: 100, top: 200 }}>
          <Cuidado at={0}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.ink }}>Cuidado: plt.style.use cambia TODAS las que siguen</div>
          </Cuidado>
        </div>
        <div style={{ position: "absolute", left: L, top: 340 }}>
          <Celda
            ancho={1000}
            size={22}
            desde={t3.at}
            vivo
            foco={{ linea: 0, de: en(t3, 0.6), a: en(t3, 1) }}
            lineas={[
              { at: t3.at + 4, py: "with plt.style.context('ggplot'):" },
              { at: t3.at + 10, py: "    fig, ax = plt.subplots()" },
              { at: t3.at + 16, py: "    ax.plot(horas.index, horas.values, marker='o')" },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 1180, top: 360, display: "flex", flexDirection: "column", gap: 30 }}>
          <Aparece at={t3.at + 6}>
            <Grande v="style.use" k="global: todas las gráficas que siguen" color={C.purple} size={56} />
          </Aparece>
          <Aparece at={en(t3, 0.6)}>
            <Grande v="style.context" k="solo dentro de este bloque" color={C.green} size={56} />
          </Aparece>
        </div>
      </Fase>
      <Sequence durationInFrames={t3.at} layout="none">
        <Nota>{TAXIS}</Nota>
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Marcadores

const Marcadores: React.FC<EscenaProps> = ({ lineas }) => {
  const [m1, m2, m3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="Marcadores: la forma de cada punto" clave="forma" />
      <Fase desde={0} hasta={m3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={19}
            desde={0}
            vivo
            foco={{ linea: 3, de: en(m1, 0.45), a: m2.at }}
            lineas={[
              { at: 4, py: "fig, ax = plt.subplots()" },
              { at: en(m1, 0.12), py: "for (especie, grupo), m in zip(df.groupby('species'), ['o', 's', '^']):" },
              { at: en(m1, 0.3), py: "    ax.scatter(grupo['flipper_length_mm'], grupo['body_mass_g']," },
              { at: en(m1, 0.4), py: "               marker=m, s=40, edgecolor='black', label=especie)" },
              { at: en(m1, 0.7), py: "ax.legend()" },
            ]}
          />
        </div>
        <Anotacion de={en(m1, 0.45)} a={m2.at} texto="círculo · cuadro · triángulo" x={punto(L, T, 19, 3, 23).x} y={punto(L, T, 19, 3, 0).y} />
        <Grafica src={img("marcadores")} at={en(m1, 0.8)} left={1200} top={190} ancho={600} />
        <Lado left={L + 10} top={540} at={m2.at}>
          <Grande v="se distinguen sin color" k="aunque se imprima en blanco y negro" color={C.green} size={56} />
        </Lado>
      </Fase>
      <Fase desde={m3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={20}
            desde={m3.at}
            vivo
            lineas={[
              { at: m3.at + 4, py: "ax.plot(horas.index, horas.values, marker='D', markersize=8," },
              { at: m3.at + 12, py: "        markerfacecolor='white', markeredgecolor='crimson')" },
            ]}
          />
        </div>
        <Grafica src={img("marcador_linea")} at={en(m3, 0.35)} left={L} top={380} ancho={820} />
        <div style={{ position: "absolute", left: 1180, top: 400, display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            ["'o' · círculo", 0.4],
            ["'s' · cuadro", 0.5],
            ["'^' · triángulo", 0.6],
            ["'D' · rombo", 0.7],
          ].map(([t, x]) => (
            <Aparece key={t as string} at={en(m3, x as number)}>
              <Chip bg={C.yellow} size={30}>{t}</Chip>
            </Aparece>
          ))}
        </div>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Varias gráficas (3D: los ejes se acomodan en la figura)

const PANEL = { w: 7.3, h: 4.3 };
const DESTINO: [number, number][] = [
  [-3.85, 2.35],
  [3.85, 2.35],
  [-3.85, -2.35],
  [3.85, -2.35],
];
const ORIGEN: [number, number, number, number][] = [
  [-13, 7, -6, 0.9],
  [14, 8, -9, -1.1],
  [-15, -6, -4, -0.8],
  [13, -7, -7, 1.2],
];

const Layout3D: React.FC<{ frame: number; t0: number; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, t0, etiquetas }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_ANAT, undefined, 0.0016), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const geos: THREE.BufferGeometry[] = [];
    const caja = (w: number, h: number, d: number) => {
      const g = new THREE.BoxGeometry(w, h, d);
      geos.push(g);
      return g;
    };
    const malla = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y, z);
      return o;
    };
    // la figura: lienzo con borde azul
    const fig = new THREE.Group();
    fig.add(new THREE.Mesh(caja(16.6, 10.3, 0.16), mat(comun, "#26324f", 0.05)));
    const azul = mat(comun, "#4f8cff", 0.9);
    [[0, 5.15, 16.8, 0.12], [0, -5.15, 16.8, 0.12], [-8.3, 0, 0.12, 10.4], [8.3, 0, 0.12, 10.4]].forEach(([x, y, w, h]) => fig.add(malla(caja(w, h, 0.22), azul, x, y)));
    fig.position.set(0, 4.6, -0.3);
    escena.add(fig);
    // cuatro ejes, cada uno con su gráfica (coral)
    const coral = mat(comun, "#ff6b5b", 1.1);
    const amarillo = mat(comun, "#ffd43b", 1.2);
    const paneles = DESTINO.map((_, i) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(caja(PANEL.w, PANEL.h, 0.1), mat(comun, "#1b2238", 0.08)));
      g.add(malla(caja(PANEL.w - 0.8, 0.07, 0.14), amarillo, 0.1, -PANEL.h / 2 + 0.45, 0.03));
      g.add(malla(caja(0.07, PANEL.h - 0.8, 0.14), amarillo, -PANEL.w / 2 + 0.5, 0.1, 0.03));
      const x0 = -PANEL.w / 2 + 0.6;
      const y0 = -PANEL.h / 2 + 0.5;
      const W = PANEL.w - 1.1;
      const H = PANEL.h - 1.1;
      if (i === 0) {
        const pts = HORAS.map((v, h) => new THREE.Vector3(x0 + (h / 23) * W, y0 + (v / 417) * H, 0.08));
        const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.06, 6, false);
        geos.push(tubo);
        g.add(new THREE.Mesh(tubo, coral));
      } else if (i === 1) {
        const esf = new THREE.SphereGeometry(0.08, 10, 8);
        geos.push(esf);
        let s = 7;
        const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let k = 0; k < 70; k++) {
          const u = r();
          const v = Math.min(1, Math.max(0, u * 0.85 + (r() - 0.5) * 0.3 + 0.05));
          g.add(malla(esf, coral, x0 + u * W, y0 + v * H, 0.1));
        }
      } else if (i === 2) {
        const alt = [0.1, 0.25, 0.55, 0.9, 1, 0.75, 0.6, 0.5, 0.42, 0.3, 0.2, 0.08];
        alt.forEach((a, k) => g.add(malla(caja(W / 12 - 0.05, a * H, 0.12), coral, x0 + (k + 0.5) * (W / 12), y0 + (a * H) / 2, 0.08)));
      } else {
        [152, 124, 68].forEach((v, k) => g.add(malla(caja(W / 4, (v / 152) * H, 0.14), coral, x0 + (k + 0.6) * (W / 3.2), y0 + ((v / 152) * H) / 2, 0.08)));
      }
      escena.add(g);
      return g;
    });
    return { escena, uMar, paneles, liberar: () => geos.forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(AW, AH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const suave = (x: number) => x * x * (3 - 2 * x);
    mundo.paneles.forEach((g, i) => {
      const p = interpolate(T, [t0 + 0.4 + i * 0.55, t0 + 2.4 + i * 0.55], [0, 1], { ...clamp, easing: suave });
      const [ox, oy, oz, rot] = ORIGEN[i];
      const [dx, dy] = DESTINO[i];
      g.position.set(ox + (dx - ox) * p, 4.6 + oy + (dy - oy) * p, oz * (1 - p) + 0.05);
      g.rotation.set(rot * 0.4 * (1 - p), rot * (1 - p), rot * 0.3 * (1 - p));
    });
    const cam = camera as THREE.PerspectiveCamera;
    const k = interpolate(T, [t0, t0 + 6], [0, 1], { ...clamp, easing: suave });
    const pos = new THREE.Vector3(4.5 - k * 3.2, 6.0 - k * 0.6, 26 - k * 4.5);
    const mira = new THREE.Vector3(0.6 - k * 0.5, 4.5, 0);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.04;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 40;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = AW / AH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    mundo.paneles.forEach((g, j) => {
      const etq = etiquetas.current[j];
      if (!etq) return;
      const v = new THREE.Vector3(-PANEL.w / 2 + 0.2, PANEL.h / 2 - 0.15, 0.2).applyEuler(g.rotation).add(g.position);
      const p = v.project(cam);
      etq.style.left = `${((p.x + 1) / 2) * AW}px`;
      etq.style.top = `${((1 - p.y) / 2) * AH + 100}px`;
    });
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 6], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Layouts: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [l1, l2, l3] = lineas;
  const L = 100;
  const T = 200;
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  const t = (frame - l1.at) / fps;
  const aviso = en(l3, 0.55);
  return (
    <>
      <Fase desde={0} hasta={l2.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: AW, height: AH }}>
          <ThreeCanvas width={AW} height={AH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 40, near: 0.3, far: 4000 }}>
            <Layout3D frame={frame} t0={l1.at / fps} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {["axs[0, 0]", "axs[0, 1]", "axs[1, 0]", "axs[1, 1]"].map((n, j) => (
            <div key={n} ref={(el) => { etiquetas.current[j] = el; }} style={{ position: "absolute", opacity: interpolate(t, [2.4 + j * 0.55, 2.9 + j * 0.55], [0, 1], clamp) }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#0b1020", background: C.yellow, padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>{n}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 64, top: 124 }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>plt.subplots(2, 2) · una figura, cuatro ejes</Chip>
        </div>
      </Fase>
      <Fase desde={l2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={18}
            desde={l2.at}
            vivo
            foco={{ linea: 0, de: en(l2, 0.62), a: l3.at }}
            lineas={[
              { at: l2.at + 4, py: "fig, axs = plt.subplots(2, 2, figsize=(10, 7), layout='constrained')" },
              { at: en(l2, 0.08), py: "axs[0, 0].plot(horas.index, horas.values)" },
              { at: en(l2, 0.18), py: "axs[0, 1].scatter(df['flipper_length_mm'], df['body_mass_g'], s=10)" },
              { at: en(l2, 0.3), py: "axs[1, 0].hist(df['body_mass_g'].dropna(), bins=20)" },
              { at: en(l2, 0.38), py: "axs[1, 1].bar(conteo.index, conteo.values)" },
              { at: en(l2, 0.8), py: "fig.suptitle('Cuatro gráficas, una figura')" },
            ]}
          />
        </div>
        <Anotacion de={en(l2, 0.64)} a={l3.at} texto="nada se encima" x={punto(L, T, 18, 0, 67).x - 40} y={punto(L, T, 18, 0, 0).y} />
        <Grafica src={img("multi")} at={en(l2, 0.45)} left={1180} top={190} ancho={640} />
        <div style={{ position: "absolute", left: L + 10, top: 560, display: "flex", flexDirection: "column", gap: 14 }}>
          <Aparece at={en(l2, 0.05)}>
            <Chip bg={C.yellow} size={30}>axs[fila, columna]</Chip>
          </Aparece>
          <Aparece at={l3.at}>
            <Chip bg={C.blue} size={30}>sharex=True · el mismo eje x</Chip>
          </Aparece>
        </div>
      </Fase>
      <Sequence from={aviso} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
      <Sequence durationInFrames={aviso} layout="none">
        <Nota>{PINGUINOS} · {TAXIS.replace("Datos: ", "")}</Nota>
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 260 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Reporte mensual" dato="El mismo tema en todo">
          <Fijo texto="plt.style.use('seaborn-v0_8-whitegrid')" size={18} />
          <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
            <Img src={img("tema_seaborn-v0_8-whitegrid")} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
          </div>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Artículo impreso" dato="Marcadores, no colores">
          <Fijo texto="ax.plot(x, y, marker='s', color='black')" size={18} />
          <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
            <Img src={img("marcadores")} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
          </div>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="Un solo color fuerte">
          <Fijo texto="ax.bar(rubros, gastos, color=colores)" size={18} />
          <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
            <Img src={img("color_resaltar")} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
          </div>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados · gráficas de muestra con los datos del video</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  const L = 100;
  const T = 220;
  return (
    <>
      <PlusDatos />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1000}
          size={19}
          desde={0}
          vivo
          foco={{ linea: 0, de: en(p2, 0.1), a: en(p2, 0.6) }}
          lineas={[
            { at: 4, py: "fig, axs = plt.subplot_mosaic([['linea', 'linea']," },
            { at: 10, py: "                               ['hist', 'barras']]," },
            { at: 16, py: "                              figsize=(10, 7), layout='constrained')" },
            { at: en(p1, 0.4), py: "axs['linea'].plot(horas.index, horas.values)" },
            { at: en(p1, 0.55), py: "axs['hist'].hist(df['body_mass_g'].dropna(), bins=20)" },
            { at: en(p1, 0.7), py: "axs['barras'].bar(conteo.index, conteo.values)" },
          ]}
        />
      </div>
      <Anotacion de={en(p2, 0.12)} a={en(p2, 0.9)} texto="dibujas la forma con nombres" x={punto(L, T, 19, 0, 50).x} y={punto(L, T, 19, 0, 0).y} />
      <Grafica src={img("mosaico")} at={en(p1, 0.85)} left={1180} top={210} ancho={640} />
      <Lado left={L + 10} top={600} at={en(p1, 0.15)}>
        <Grande v="un tablero en una imagen" k="varias gráficas que cuentan una sola historia" color={C.yellow} size={52} />
      </Lado>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Pista: zip(axs, df.groupby('species')) · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={28}>Figura 1×3 con sharex=True: histograma de la aleta por especie</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Qué especie tiene las aletas más largas?</Mono>
            <Mono size={34}>2) ¿Cuál es su mediana?</Mono>
            <Mono size={34}>3) ¿Qué dos especies se traslapan?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["color: resalta lo importante", "tema: style.context para un bloque", "subplots(f, c) → axs[f, c]"]}
      />
    </>
  );
};

const CierreV02: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.5);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 260px)", gap: 14 }}>
            {["color_resaltar", "marcadores", "tema_ggplot", "multi"].map((n) => (
              <div key={n} style={{ background: "#fff", borderRadius: 10, padding: 6 }}>
                <Img src={img(n)} style={{ width: "100%", height: 170, objectFit: "contain", display: "block" }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ alignSelf: "flex-start" }}>
              <Chip bg={C.yellow} color="#0b1020">
                SIGUIENTE
              </Chip>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink, lineHeight: 1.1 }}>
              Visualización en Python
              <br />
              <span style={{ color: C.green, fontSize: 40 }}>más gráficas con datos reales</span>
            </div>
          </div>
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const V02 = leerGuion(guion);

export const V02Estilo: React.FC = () => (
  <VideoLargo
    guion={V02}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      colores: Colores,
      rejillas: Rejillas,
      temas: Temas,
      marcadores: Marcadores,
      layouts: Layouts,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreV02,
    }}
  />
);
