import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cierre, leerGuion, VideoLargo, type EscenaProps, type LineaPlan } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Tarjeta } from "../kit/escena";
import { Stage } from "../kit/kit";
import { Anotacion, TeclaEjecutar, TituloCinetico } from "../kit/estilo2";
import { ATMOSFERA, crearPostCine, estudioBlanco, renderCine, SOL_DORADO, uniformsCine } from "../kit/cine";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/v03-seaborn.json";
import { IntroPython } from "./IntroPython";

// Visualización en Python · Video 3 · Gráficas rápidas con Seaborn (Plantilla A, ESTILO 2, LEY de apertura).
// Las gráficas son las salidas REALES de seaborn 0.13.2 con el mismo código (public/graficas/v03/).
// Datos reales: Palmer Penguins (CC0). Escena 3D «boxplot» con FONDO BLANCO: los 123 pesos reales de los Gentoo.

// Intro 3D del logo de Python, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPython antes="Visualización en" />;

const NB = guion.notebook;
const PINGUINOS = "Datos: Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia CC0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const img = (n: string) => staticFile(`graficas/v03/${n}.png`);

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


const AW = 1920;
const AH = 735;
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

const GENTOO = [3950,4100,4150,4200,4200,4200,4300,4300,4350,4375,4400,4400,4400,4400,4450,4450,4500,4550,4575,4600,4600,4600,4625,4625,4650,4650,4650,4650,4700,4700,4700,4700,4700,4725,4725,4750,4750,4750,4750,4750,4800,4800,4850,4850,4850,4850,4875,4875,4875,4900,4900,4925,4925,4950,4950,4975,5000,5000,5000,5000,5000,5000,5050,5050,5050,5100,5100,5100,5150,5150,5200,5200,5200,5200,5250,5250,5250,5300,5300,5300,5300,5350,5350,5350,5400,5400,5400,5400,5400,5450,5500,5500,5500,5500,5500,5550,5550,5550,5550,5550,5550,5600,5600,5650,5650,5650,5700,5700,5700,5700,5700,5750,5800,5800,5850,5850,5850,5950,5950,6000,6000,6050,6300];
const Q = { min: 3950, q1: 4700, med: 5000, q3: 5500, max: 6300 };

// ---------------------------------------------------------------- 1 · Gancho (cuadrícula vacía → pairplot en 1 línea ≈ 0:10)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, g2, g3] = lineas;
  const sol = g2.at + 2;
  const corre = sol + 26;
  const W = 740;
  const H = Math.round(W / 1.123);
  return (
    <>
      {/* la cuadrícula vacía de 16 gráficas, en el mismo lugar donde sale el pairplot */}
      <div style={{ position: "absolute", left: 100, top: 130, background: "#fff", borderRadius: 14, padding: 12, border: `3px solid ${frame >= corre ? C.green : C.purple}`, boxShadow: "0 12px 40px rgba(0,0,0,0.45)" }}>
        <div style={{ width: W, height: H, position: "relative" }}>
          <div style={{ position: "absolute", left: W * 0.05, top: 0, width: W * 0.78, height: H * 0.94, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} style={{ border: "2px dashed #b9c0cf", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#c6ccd8" }}>{i + 1}</div>
            ))}
          </div>
        </div>
      </div>
      {frame >= corre ? <Grafica src={img("gancho_pairplot")} at={corre} left={100} top={130} ancho={W} alto={H} /> : null}
      <Fase desde={-30} hasta={corre}>
        <div style={{ position: "absolute", left: 960, top: 190 }}>
          <Grande v="¿Cuántas líneas?" k="4 medidas · 344 pingüinos · todas contra todas" color={C.purple} size={88} />
        </div>
      </Fase>
      <Lado left={960} top={190} at={corre}>
        <Grande v="1 línea · 16 gráficas" k="y cada especie de su color" color={C.green} size={80} />
      </Lado>
      <div style={{ position: "absolute", left: 960, top: 440 }}>
        <Celda
          ancho={860}
          size={22}
          desde={sol}
          vivo
          foco={{ linea: 1, de: corre + 10, a: g3.at }}
          lineas={[
            { at: sol + 2, py: "import seaborn as sns" },
            { at: sol + 8, py: "sns.pairplot(df, hue='species')" },
          ]}
        />
      </div>
      <Fase desde={corre} hasta={g3.at}>
        <div style={{ position: "absolute", left: 960, top: 680 }}>
          <TeclaEjecutar at={corre} />
        </div>
      </Fase>
      <div style={{ position: "absolute", left: 960, top: 690, width: 880, height: 130 }}>
        <Aparece at={en(g3, 0.55)}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip bg={C.coral} size={24}>countplot</Chip>
            <Chip bg={C.blue} size={24}>histplot</Chip>
            <Chip bg={C.yellow} size={24}>pairplot</Chip>
            <Chip bg={C.green} size={24}>boxplot</Chip>
            <Chip bg={C.purple} size={24}>FacetGrid</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Countplot

const Countplot: React.FC<EscenaProps> = ({ lineas }) => {
  const [c1, c2, c3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="countplot cuenta por ti" clave="cuenta" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1000}
          size={20}
          desde={0}
          vivo
          foco={{ linea: 1, de: en(c1, 0.3), a: c2.at }}
          lineas={[
            { at: 4, py: "import seaborn as sns" },
            { at: en(c1, 0.15), py: "sns.countplot(data=df, x='island', hue='species')" },
          ]}
        />
      </div>
      <Anotacion de={en(c1, 0.32)} a={c2.at} texto="la tabla y los nombres de las columnas" x={punto(L, T, 20, 1, 22).x} y={punto(L, T, 20, 1, 0).y} />
      <Grafica src={img("countplot")} at={en(c1, 0.55)} left={1180} top={190} ancho={620} />
      <Lado left={L + 10} top={470} at={en(c1, 0.75)}>
        <Chip bg={C.bg2} color={C.ink} size={28}>sin .value_counts() · sin bucles</Chip>
      </Lado>
      <div style={{ position: "absolute", left: L + 10, top: 560, display: "flex", flexDirection: "column", gap: 16 }}>
        {[
          ["Biscoe", "124 Gentoo (y 44 Adelie)", 0.05],
          ["Dream", "68 Chinstrap (y 56 Adelie)", 0.35],
          ["Torgersen", "solo Adelie: 52", 0.62],
        ].map(([isla, t, x]) => (
          <Aparece key={isla as string} at={en(c2, x as number)}>
            <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.yellow, width: 210 }}>{isla}</span>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.green }}>{t}</span>
            </div>
          </Aparece>
        ))}
      </div>
      <Lado left={1180} top={720} at={c3.at}>
        <Chip bg={C.coral} size={26}>las barras del video 1, en una línea</Chip>
      </Lado>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Histplot

const Histplot: React.FC<EscenaProps> = ({ lineas }) => {
  const [h1, h2, h3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="Histogramas con una curva suave" clave="suave" />
      <Fase desde={0} hasta={h2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={18}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(h1, 0.55), a: h2.at }}
            lineas={[{ at: 4, py: "sns.histplot(data=df, x='body_mass_g', hue='species', kde=True)" }]}
          />
        </div>
        <Anotacion de={en(h1, 0.6)} a={h2.at} texto="la curva suave de la forma" x={punto(L, T, 18, 0, 60).x} y={punto(L, T, 18, 0, 0).y} />
        <Grafica src={img("histplot")} at={en(h1, 0.45)} left={1180} top={190} ancho={620} />
        <Lado left={L + 10} top={470} at={en(h1, 0.2)}>
          <Grande v="hue separa" k="un color por especie" color={C.blue} size={60} />
        </Lado>
        <Lado left={L + 10} top={620} at={en(h1, 0.6)}>
          <Grande v="kde suaviza" k="la forma de cada grupo" color={C.coral} size={60} />
        </Lado>
      </Fase>
      <Fase desde={h2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={18}
            desde={h2.at}
            vivo
            foco={{ linea: 1, de: en(h2, 0.35), a: h3.at }}
            lineas={[
              { at: h2.at + 4, py: "sns.histplot(data=df, x='body_mass_g', hue='species'," },
              { at: en(h2, 0.12), py: "             element='step', stat='density', common_norm=False)" },
            ]}
          />
        </div>
        <Grafica src={img("histplot_step")} at={en(h2, 0.6)} left={1180} top={190} ancho={620} />
        <div style={{ position: "absolute", left: L + 10, top: 470, display: "flex", flexDirection: "column", gap: 14 }}>
          <Aparece at={en(h2, 0.15)}>
            <Chip bg={C.blue} size={28}>step = solo el contorno</Chip>
          </Aparece>
          <Aparece at={en(h2, 0.5)}>
            <Chip bg={C.blue} size={28}>density + common_norm=False = comparables</Chip>
          </Aparece>
        </div>
        <Lado left={L + 10} top={640} at={h3.at}>
          <Grande v="Gentoo, a la derecha" k="su propio grupo: los más pesados" color={C.green} size={60} />
        </Lado>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Pairplot

const Pairplot: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2, p3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Fase desde={0} hasta={p2.at}>
        <Grafica src={img("gancho_pairplot")} at={-30} left={100} top={130} ancho={740} />
        <div style={{ position: "absolute", left: 960, top: 190 }}>
          <TituloCinetico texto="Cómo se lee un pairplot" clave="pairplot" size={52} />
        </div>
        <div style={{ position: "absolute", left: 960, top: 330, display: "flex", flexDirection: "column", gap: 40 }}>
          <Aparece at={en(p1, 0.15)}>
            <Grande v="la diagonal" k="la distribución de cada medida" color={C.yellow} size={64} />
          </Aparece>
          <Aparece at={en(p1, 0.55)}>
            <Grande v="fuera de ella" k="una dispersión por cada par de medidas" color={C.coral} size={64} />
          </Aparece>
        </div>
      </Fase>
      <Fase desde={p2.at}>
        <Titulo texto="Solo las columnas que quieres" clave="columnas" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={18}
            desde={p2.at}
            vivo
            foco={{ linea: 2, de: en(p2, 0.5), a: p3.at }}
            lineas={[
              { at: p2.at + 4, py: "sns.pairplot(df, hue='species'," },
              { at: en(p2, 0.1), py: "             vars=['bill_length_mm', 'flipper_length_mm', 'body_mass_g']," },
              { at: en(p2, 0.45), py: "             corner=True)" },
            ]}
          />
        </div>
        <Anotacion de={en(p2, 0.52)} a={p3.at} texto="solo la mitad: sin repetir" x={punto(L, T, 18, 2, 24).x} y={punto(L, T, 18, 2, 0).y} />
        <Grafica src={img("pairplot_corner")} at={en(p2, 0.7)} left={1180} top={190} ancho={580} />
        <Lado left={L + 10} top={600} at={p3.at}>
          <Grande v="pico + aleta" k="las 3 especies casi no se mezclan" color={C.green} size={64} />
        </Lado>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Boxplot (3D con fondo blanco: los 123 pesos de los Gentoo)

const yv = (v: number) => ((v - 3800) / 2600) * 7.6;
const BOX = { w: 3.0, d: 1.3 };

const Box3D: React.FC<{ frame: number; t: { med: number; caja: number; big: number }; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, t, etiquetas }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_ANAT, undefined, 0), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    estudioBlanco(escena);
    const geos: THREE.BufferGeometry[] = [];
    const caja = (w: number, h: number, d: number) => {
      const g = new THREE.BoxGeometry(w, h, d);
      geos.push(g);
      return g;
    };
    const azul = mat(comun, "#2f6fe0", 0.35);
    const gris = mat(comun, "#1b2a4a", 0.05);
    const noche = mat(comun, "#14203a", 0.05);
    const ambar = mat(comun, "#f2a900", 0.6);
    const relleno = mat(comun, "#4f8cff", 0.5);
    relleno.uniforms.uOp.value = 0.2;
    relleno.depthWrite = false;
    const esf = new THREE.SphereGeometry(0.1, 14, 10);
    geos.push(esf);
    let s = 11;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const puntos = GENTOO.map((v, i) => {
      const m = new THREE.Mesh(esf, gris);
      const x = (r() - 0.5) * 2.4;
      const z = (r() - 0.5) * 1.0;
      m.userData = { x, z, y: yv(v), v, d: 2.2 + r() * 3, i };
      escena.add(m);
      return m;
    });
    const grupo = new THREE.Group();
    const cuerpo = new THREE.Mesh(caja(BOX.w, 1, BOX.d), relleno);
    const aristas = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => {
      const a = new THREE.Mesh(caja(0.05, 1, 0.05), noche);
      a.userData = { sx, sz };
      return a;
    }));
    const tapas = [0, 1].flatMap(() => [new THREE.Mesh(caja(BOX.w, 0.05, 0.05), noche), new THREE.Mesh(caja(BOX.w, 0.05, 0.05), noche), new THREE.Mesh(caja(0.05, 0.05, BOX.d), noche), new THREE.Mesh(caja(0.05, 0.05, BOX.d), noche)]);
    const mediana = new THREE.Mesh(caja(BOX.w + 0.3, 0.09, BOX.d + 0.1), ambar);
    const bigAbajo = new THREE.Mesh(caja(0.06, 1, 0.06), noche);
    const bigArriba = new THREE.Mesh(caja(0.06, 1, 0.06), noche);
    const capAbajo = new THREE.Mesh(caja(1.3, 0.06, 0.06), noche);
    const capArriba = new THREE.Mesh(caja(1.3, 0.06, 0.06), noche);
    [cuerpo, ...aristas, ...tapas, mediana, bigAbajo, bigArriba, capAbajo, capArriba].forEach((o) => grupo.add(o));
    escena.add(grupo);
    return { escena, puntos, cuerpo, aristas, tapas, mediana, bigAbajo, bigArriba, capAbajo, capArriba, azul, gris, liberar: () => geos.forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(AW, AH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const suave = (x: number) => x * x * (3 - 2 * x);
    const n = GENTOO.length;
    // los puntos caen en orden de peso y se quedan a su altura
    mundo.puntos.forEach((m) => {
      const { x, z, y, d, i } = m.userData as { x: number; z: number; y: number; d: number; i: number };
      const p = interpolate(T, [0.1 + (i / n) * 1.6, 0.9 + (i / n) * 1.6], [0, 1], { ...clamp, easing: (k) => 1 - (1 - k) ** 3 });
      m.position.set(x, y + d * (1 - p), z);
      m.visible = p > 0.001;
      const dentro = y >= yv(Q.q1) && y <= yv(Q.q3);
      m.material = T > t.caja + 0.6 && dentro ? mundo.azul : mundo.gris;
    });
    // mediana, caja (crece desde la mediana), bigotes
    const pm = interpolate(T, [t.med, t.med + 0.6], [0, 1], { ...clamp, easing: suave });
    mundo.mediana.position.set(0, yv(Q.med), 0);
    mundo.mediana.scale.set(Math.max(pm, 0.001), 1, 1);
    const pc = interpolate(T, [t.caja, t.caja + 1.0], [0, 1], { ...clamp, easing: suave });
    const ya = yv(Q.med) + (yv(Q.q1) - yv(Q.med)) * pc;
    const yb = yv(Q.med) + (yv(Q.q3) - yv(Q.med)) * pc;
    const h = Math.max(yb - ya, 0.001);
    mundo.cuerpo.visible = pc > 0.001;
    mundo.cuerpo.scale.set(1, h, 1);
    mundo.cuerpo.position.set(0, (ya + yb) / 2, 0);
    mundo.aristas.forEach((a) => {
      const { sx, sz } = a.userData as { sx: number; sz: number };
      a.visible = pc > 0.001;
      a.scale.set(1, h, 1);
      a.position.set((sx * BOX.w) / 2, (ya + yb) / 2, (sz * BOX.d) / 2);
    });
    mundo.tapas.forEach((o, k) => {
      const y = k < 4 ? ya : yb;
      const j = k % 4;
      o.visible = pc > 0.001;
      o.position.set(j === 2 ? -BOX.w / 2 : j === 3 ? BOX.w / 2 : 0, y, j === 0 ? -BOX.d / 2 : j === 1 ? BOX.d / 2 : 0);
    });
    const pb = interpolate(T, [t.big, t.big + 0.8], [0, 1], { ...clamp, easing: suave });
    const lAb = (yv(Q.q1) - yv(Q.min)) * pb;
    const lAr = (yv(Q.max) - yv(Q.q3)) * pb;
    [mundo.bigAbajo, mundo.bigArriba, mundo.capAbajo, mundo.capArriba].forEach((o) => (o.visible = pb > 0.001));
    mundo.bigAbajo.scale.set(1, Math.max(lAb, 0.001), 1);
    mundo.bigAbajo.position.set(0, yv(Q.q1) - lAb / 2, 0);
    mundo.bigArriba.scale.set(1, Math.max(lAr, 0.001), 1);
    mundo.bigArriba.position.set(0, yv(Q.q3) + lAr / 2, 0);
    mundo.capAbajo.position.set(0, yv(Q.q1) - lAb, 0);
    mundo.capArriba.position.set(0, yv(Q.q3) + lAr, 0);
    // cámara: un giro lento alrededor de la caja, con la mano del operador
    const cam = camera as THREE.PerspectiveCamera;
    const a = interpolate(T, [0, 14], [-0.55, 0.3], clamp);
    const mira = new THREE.Vector3(0.9, 3.8, 0);
    const pos = new THREE.Vector3(Math.sin(a) * 12.5, 5.0, Math.cos(a) * 12.5);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.04;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.03;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 40;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = AW / AH;
    cam.updateProjectionMatrix();
    const anclas: [number, number][] = [
      [0.8, Q.max],
      [BOX.w / 2 + 0.25, Q.q3],
      [BOX.w / 2 + 0.45, Q.med],
      [BOX.w / 2 + 0.25, Q.q1],
      [0.8, Q.min],
    ];
    anclas.forEach(([x, v], j) => {
      const etq = etiquetas.current[j];
      if (!etq) return;
      const p = new THREE.Vector3(x, yv(v), BOX.d / 2).project(cam);
      etq.style.left = `${((p.x + 1) / 2) * AW}px`;
      etq.style.top = `${((1 - p.y) / 2) * AH + 100}px`;
    });
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 3], limpio: true });
  }, 1);
  return null;
};

const Boxplot: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [b1, b2, b3] = lineas;
  const L = 100;
  const T = 200;
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  const seg = (f: number) => f / fps;
  const t = { med: seg(en(b1, 0.2)), caja: seg(en(b1, 0.42)), big: seg(en(b1, 0.78)) };
  const s = seg(frame);
  const textos: [string, number, string][] = [
    [`máx ${Q.max} g`, t.big + 0.6, C.bg2],
    [`Q3 ${Q.q3} g`, t.caja + 0.8, C.blue],
    [`mediana ${Q.med} g`, t.med + 0.5, "#f2a900"],
    [`Q1 ${Q.q1} g`, t.caja + 0.8, C.blue],
    [`mín ${Q.min} g`, t.big + 0.6, C.bg2],
  ];
  return (
    <>
      <Fase desde={0} hasta={b2.at}>
        <AbsoluteFill style={{ background: C.bg }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: AW, height: AH }}>
          <ThreeCanvas width={AW} height={AH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 40, near: 0.3, far: 4000 }}>
            <Box3D frame={frame} t={t} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {textos.map(([txt, at, bg], j) => (
            <div key={txt} ref={(el) => { etiquetas.current[j] = el; }} style={{ position: "absolute", transform: "translateY(-50%)", opacity: interpolate(s, [at, at + 0.4], [0, 1], clamp) }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: bg === C.bg2 ? C.ink : "#0b1020", background: bg, padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>{txt}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 64, top: 124, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>123 pingüinos Gentoo · su peso en gramos</Chip>
          <div style={{ opacity: interpolate(s, [t.caja + 0.8, t.caja + 1.2], [0, 1], clamp) }}>
            <Chip bg={C.blue} size={26}>en la caja: la mitad de los pingüinos</Chip>
          </div>
        </div>
      </Fase>
      <Fase desde={b2.at}>
        <Titulo texto="La caja en una línea" clave="caja" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={20}
            desde={b2.at}
            vivo
            foco={{ linea: 0, de: en(b2, 0.2), a: en(b2, 0.5) }}
            lineas={[{ at: b2.at + 4, py: "sns.boxplot(data=df, x='species', y='body_mass_g', hue='species')" }]}
          />
        </div>
        <Grafica src={img("boxplot")} at={en(b2, 0.3)} left={1180} top={190} ancho={600} />
        {frame >= b3.at ? <Grafica src={img("boxplot_atipicos")} at={b3.at} left={1180} top={190} ancho={600} /> : null}
        <div style={{ position: "absolute", left: L + 10, top: 420, display: "flex", gap: 48 }}>
          {[
            ["Adelie", "3700 g", C.blue, 0.5],
            ["Chinstrap", "3700 g", C.blue, 0.62],
            ["Gentoo", "5000 g", C.green, 0.82],
          ].map(([sp, v, col, x]) => (
            <Aparece key={sp as string} at={en(b2, x as number)}>
              <Grande v={v as string} k={`mediana ${sp}`} color={col as string} size={64} />
            </Aparece>
          ))}
        </div>
        <Lado left={L + 10} top={620} at={en(b3, 0.2)}>
          <Grande v="2 atípicos" k="Chinstrap: 2700 g y 4800 g" color={C.purple} size={64} />
        </Lado>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 6 · FacetGrid

const Facet: React.FC<EscenaProps> = ({ lineas }) => {
  const [f1, f2, f3] = lineas;
  const L = 100;
  const T = 190;
  const aviso = en(f3, 0.55);
  return (
    <>
      <Fase desde={0} hasta={f2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={18}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(f1, 0.25), a: en(f1, 0.6) }}
            lineas={[
              { at: 4, py: "g = sns.FacetGrid(df, col='island', hue='species')" },
              { at: en(f1, 0.55), py: "g.map_dataframe(sns.scatterplot, x='flipper_length_mm', y='body_mass_g')" },
              { at: en(f1, 0.75), py: "g.add_legend()" },
            ]}
          />
        </div>
        <Anotacion de={en(f1, 0.27)} a={en(f1, 0.62)} texto="una columna por isla" x={punto(L, T, 18, 0, 35).x} y={punto(L, T, 18, 0, 0).y} />
        <div style={{ position: "absolute", left: 1200, top: 200 }}>
          <TituloCinetico texto="Una gráfica por grupo" clave="grupo" size={48} />
        </div>
        <Grafica src={img("facetgrid")} at={en(f1, 0.8)} left={L} top={470} ancho={1250} />
      </Fase>
      <Fase desde={f2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={18}
            desde={f2.at}
            vivo
            foco={{ linea: 0, de: en(f2, 0.05), a: en(f2, 0.4) }}
            lineas={[
              { at: f2.at + 4, py: "g = sns.FacetGrid(df, row='sex', col='species')" },
              { at: en(f2, 0.2), py: "g.map_dataframe(sns.histplot, x='flipper_length_mm')" },
            ]}
          />
        </div>
        <Grafica src={img("facetgrid_2d")} at={en(f2, 0.4)} left={1180} top={190} ancho={620} />
        <Lado left={L + 10} top={400} at={en(f2, 0.5)}>
          <Grande v="6 histogramas" k="los mismos ejes, listos para comparar" color={C.green} size={60} />
        </Lado>
        <div style={{ position: "absolute", left: L + 10, top: 560, display: "flex", flexDirection: "column", gap: 14 }}>
          <Aparece at={f3.at}>
            <Chip bg={C.yellow} size={26}>col = columnas · row = filas</Chip>
          </Aparece>
          <Aparece at={en(f3, 0.15)}>
            <Chip bg={C.coral} size={26}>map_dataframe = qué gráfica va en cada una</Chip>
          </Aparece>
        </div>
      </Fase>
      <Sequence from={aviso} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
      <Sequence durationInFrames={aviso} layout="none">
        <Nota>{PINGUINOS}</Nota>
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  const mini = (n: string) => (
    <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
      <Img src={img(n)} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
    </div>
  );
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 260 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Quejas por sucursal">
          <Fijo texto="sns.countplot(data=quejas, x='sucursal')" size={17} />
          {mini("countplot_simple")}
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Ensayo médico" dato="Días de recuperación">
          <Fijo texto="sns.boxplot(data=ensayo, x='tratamiento', y='dias')" size={13} />
          {mini("boxplot")}
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="Una gráfica por categoría">
          <Fijo texto="sns.FacetGrid(gastos, col='categoria')" size={17} />
          {mini("facetgrid")}
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados · gráficas de muestra con los datos del video</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [pl1, pl2] = lineas;
  const L = 100;
  const T = 220;
  const W = 560;
  const H = Math.round(W / 1.162);
  return (
    <>
      <PlusDatos />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1000}
          size={19}
          desde={0}
          vivo
          foco={{ linea: 0, de: en(pl1, 0.2), a: en(pl1, 0.9) }}
          lineas={[{ at: 4, py: "sns.pairplot(df, hue='species', corner=True)   # primer vistazo" }]}
        />
      </div>
      <Grafica src={img("pairplot_corner")} at={en(pl1, 0.3)} left={1180} top={200} ancho={W} alto={H} />
      <Aparece at={pl2.at}>
        <div style={{ position: "absolute", left: 1180 + 12 + W * 0.02, top: 200 + 12 + H * 0.35, width: W * 0.27, height: H * 0.3, border: `5px solid ${C.green}`, borderRadius: "50%", boxShadow: `0 0 0 3px rgba(0,0,0,0.25)` }} />
      </Aparece>
      <Lado left={L + 10} top={420} at={en(pl1, 0.15)}>
        <Grande v="lo primero con datos nuevos" k="qué columnas separan los grupos" color={C.yellow} size={56} />
      </Lado>
      <Lado left={L + 10} top={580} at={en(pl2, 0.35)}>
        <Chip bg={C.green} size={28}>siguiente paso: un modelo de clasificación (scikit-learn)</Chip>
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
        pista="Pista: groupby(['species', 'sex']).median() lo confirma · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={28}>boxplot de flipper_length_mm por especie, con hue='sex'</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Qué grupo tiene la mediana más alta?</Mono>
            <Mono size={34}>2) ¿En qué especie es mayor la diferencia</Mono>
            <Mono size={34}>entre machos y hembras?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["data=df + nombres de columnas", "hue = un color por grupo", "count · hist · pair · box · Facet"]}
      />
    </>
  );
};

const CierreV03: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = props.final ?? en(z1, 0.5);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 260px)", gap: 14 }}>
            {["countplot", "histplot", "boxplot", "pairplot_corner"].map((n) => (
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

export const V03 = leerGuion(guion);

export const V03Seaborn: React.FC = () => (
  <VideoLargo
    guion={V03}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      countplot: Countplot,
      histplot: Histplot,
      pairplot: Pairplot,
      boxplot: Boxplot,
      facetgrid: Facet,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreV03,
    }}
  />
);
