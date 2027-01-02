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
import guion from "../guiones/v04-tiempo.json";
import { IntroPython } from "./IntroPython";

// Visualización en Python · Video 4 (último de la serie) · Gráficas de series de tiempo (Plantilla A, ESTILO 2, LEY de apertura).
// Las gráficas son las salidas REALES de seaborn 0.13.2 con el mismo código (public/graficas/v04/).
// Datos reales: pasajeros aéreos internacionales por mes 1949–1960, en miles (Box y Jenkins, 1976; copia de seaborn-data).
// Escena 3D «heatmap» con FONDO BLANCO: la tabla 12 × 12 como torres.

// Intro 3D del logo de Python, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPython antes="Visualización en" />;

const NB = guion.notebook;
const VUELOS = "Datos: pasajeros aéreos internacionales por mes, 1949–1960, en miles · Box y Jenkins (1976), copia de seaborn-data";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const img = (n: string) => staticFile(`graficas/v04/${n}.png`);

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

/** tabla[mes][año]: filas enero→diciembre, columnas 1949→1960 (salida real de pivot + loc). */
const TABLA: number[][] = [[112, 115, 145, 171, 196, 204, 242, 284, 315, 340, 360, 417], [118, 126, 150, 180, 196, 188, 233, 277, 301, 318, 342, 391], [132, 141, 178, 193, 236, 235, 267, 317, 356, 362, 406, 419], [129, 135, 163, 181, 235, 227, 269, 313, 348, 348, 396, 461], [121, 125, 172, 183, 229, 234, 270, 318, 355, 363, 420, 472], [135, 149, 178, 218, 243, 264, 315, 374, 422, 435, 472, 535], [148, 170, 199, 230, 264, 302, 364, 413, 465, 491, 548, 622], [148, 170, 199, 242, 272, 293, 347, 405, 467, 505, 559, 606], [136, 158, 184, 209, 237, 259, 312, 355, 404, 404, 463, 508], [119, 133, 162, 191, 211, 229, 274, 306, 347, 359, 407, 461], [104, 114, 146, 172, 180, 203, 237, 271, 305, 310, 362, 390], [118, 140, 166, 194, 201, 229, 278, 306, 336, 337, 405, 432]];

// ---------------------------------------------------------------- 1 · Gancho (línea en zigzag → heatmap en 1 línea ≈ 0:09)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, g2, g3] = lineas;
  const sol = g2.at + 2;
  const corre = sol + 18;
  return (
    <>
      <Grafica src={img("gancho_linea")} at={-30} left={100} top={130} ancho={760} pie="144 meses · 1949 → 1960" />
      <div style={{ position: "absolute", left: 100, top: 620 }}>
        <Celda ancho={760} size={22} desde={sol} vivo foco={{ linea: 0, de: corre + 10, a: g3.at }} lineas={[{ at: sol + 2, py: "sns.heatmap(tabla, cmap='viridis')" }]} />
      </div>
      <Fase desde={-30} hasta={corre}>
        <div style={{ position: "absolute", left: 980, top: 200 }}>
          <Grande v="¿crece…" k="" color={C.purple} size={110} />
          <Grande v="o es el verano?" k="pasajeros de avión, mes por mes" color={C.purple} size={84} />
        </div>
      </Fase>
      {frame >= corre ? <Grafica src={img("heatmap")} at={corre} left={980} top={130} ancho={760} /> : null}
      <div style={{ position: "absolute", left: 980, top: 700, display: "flex", flexDirection: "column", gap: 12 }}>
        <Aparece at={en(g2, 0.55)}>
          <Chip bg={C.green} size={26}>→ cada año más claro: crece ×3.76</Chip>
        </Aparece>
        <Aparece at={en(g2, 0.8)}>
          <Chip bg={C.yellow} size={26}>julio y agosto, los más claros cada año</Chip>
        </Aparece>
      </div>
      <Fase desde={corre} hasta={g3.at}>
        <div style={{ position: "absolute", left: 100, top: 780 }}>
          <TeclaEjecutar at={corre} />
        </div>
      </Fase>
      <div style={{ position: "absolute", left: 100, top: 790, width: 860 }}>
        <Aparece at={en(g3, 0.5)}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip bg={C.blue} size={22}>tendencia</Chip>
            <Chip bg={C.yellow} size={22}>temporada</Chip>
            <Chip bg={C.purple} size={22}>extremos</Chip>
            <Chip bg={C.green} size={22}>heatmap</Chip>
            <Chip bg={C.coral} size={22}>un panel por año</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Tendencia

const Tendencia: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="Primero, una fecha de verdad" clave="fecha" />
      <Fase desde={0} hasta={t2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1140}
            size={17}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(t1, 0.45), a: t2.at }}
            lineas={[
              { at: 4, py: "df = pd.read_csv('flights.csv')" },
              { at: en(t1, 0.2), py: "df['fecha'] = pd.to_datetime(df['year'].astype(str) + '-' + df['month'], format='%Y-%B')" },
              { at: en(t1, 0.75), py: "df.head(3)" },
            ]}
            salida={[
              { t: "   year     month  passengers      fecha", at: en(t1, 0.85) },
              { t: "0  1949   January         112 1949-01-01", at: en(t1, 0.87) },
              { t: "1  1949  February         118 1949-02-01", at: en(t1, 0.89) },
              { t: "2  1949     March         132 1949-03-01", at: en(t1, 0.91) },
            ]}
          />
        </div>
        <Anotacion de={en(t1, 0.47)} a={t2.at} texto="año + nombre del mes → fecha" x={punto(L, T, 17, 1, 87).x} y={punto(L, T, 17, 1, 0).y} />
      </Fase>
      <Fase desde={t2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda ancho={960} size={20} desde={t2.at} vivo foco={{ linea: 0, de: en(t2, 0.2), a: en(t2, 0.7) }} lineas={[{ at: t2.at + 4, py: "sns.lineplot(data=df, x='fecha', y='passengers')" }]} />
        </div>
        <Grafica src={img("tendencia")} at={en(t2, 0.5)} left={1120} top={190} ancho={700} />
        <div style={{ position: "absolute", left: L + 10, top: 420, display: "flex", flexDirection: "column", gap: 22 }}>
          <Aparece at={en(t3, 0.15)}>
            <Grande v="1949 · 1,520 mil" k="pasajeros en todo el año" color={C.blue} size={60} />
          </Aparece>
          <Aparece at={en(t3, 0.5)}>
            <Grande v="1960 · 5,714 mil" k="casi 4 veces más: ×3.76" color={C.green} size={60} />
          </Aparece>
        </div>
      </Fase>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Temporada

const Temporada: React.FC<EscenaProps> = ({ lineas }) => {
  const [s1, s2, s3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Titulo texto="El mismo patrón cada año" clave="patrón" />
      <Fase desde={0} hasta={s2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda ancho={1040} size={18} desde={0} vivo foco={{ linea: 0, de: en(s1, 0.3), a: s2.at }} lineas={[{ at: 4, py: "sns.lineplot(data=df, x='month', y='passengers', hue='year', palette='viridis')" }]} />
        </div>
        <Anotacion de={en(s1, 0.32)} a={s2.at} texto="una línea por año" x={punto(L, T, 18, 0, 60).x} y={punto(L, T, 18, 0, 0).y} />
        <Grafica src={img("temporada")} at={en(s1, 0.45)} left={1180} top={190} ancho={620} />
        <Lado left={L + 10} top={560} at={en(s1, 0.7)}>
          <Grande v="12 líneas, 1 forma" k="todas suben en verano" color={C.yellow} size={60} />
        </Lado>
      </Fase>
      <Fase desde={s2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda ancho={1000} size={20} desde={s2.at} vivo lineas={[{ at: s2.at + 4, py: "sns.lineplot(data=df, x='month', y='passengers')" }]} />
        </div>
        <Grafica src={img("temporada_media")} at={en(s2, 0.25)} left={1180} top={190} ancho={620} />
        <div style={{ position: "absolute", left: L + 10, top: 420, display: "flex", gap: 60 }}>
          <Aparece at={en(s2, 0.5)}>
            <Grande v="351 mil" k="julio (promedio)" color={C.green} size={70} />
          </Aparece>
          <Aparece at={en(s2, 0.8)}>
            <Grande v="233 mil" k="noviembre (promedio)" color={C.blue} size={70} />
          </Aparece>
        </div>
        <Lado left={L + 10} top={620} at={s3.at}>
          <Chip bg={C.yellow} size={28}>estacionalidad: se repite cada año</Chip>
        </Lado>
      </Fase>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Boxen

const Boxen: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [x1, x2, x3] = lineas;
  const L = 100;
  const T = 200;
  return (
    <>
      <Fase desde={0} hasta={x2.at}>
        <Titulo texto="Boxplot contra boxenplot" clave="boxenplot" />
        <Grafica src={img("box_comparar")} at={4} left={100} top={200} ancho={780} pie="sns.boxplot" />
        <Grafica src={img("boxen")} at={en(x1, 0.45)} left={1020} top={200} ancho={780} pie="sns.boxenplot" />
        <Lado left={100} top={790} at={en(x1, 0.15)}>
          <Chip bg={C.purple} size={26}>muchos «atípicos»: son los años altos</Chip>
        </Lado>
        <Lado left={1020} top={790} at={en(x1, 0.65)}>
          <Chip bg={C.green} size={26}>más cajas = las colas con detalle</Chip>
        </Lado>
      </Fase>
      <Fase desde={x2.at}>
        <Titulo texto="Los extremos a la vista" clave="extremos" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda ancho={960} size={20} desde={x2.at} vivo foco={{ linea: 0, de: en(x2, 0.3), a: x3.at }} lineas={[{ at: x2.at + 4, py: "sns.boxenplot(data=df, x='month', y='passengers')" }]} />
        </div>
        {frame >= x2.at ? <Grafica src={img("boxen")} at={x2.at} left={1120} top={190} ancho={700} /> : null}
        <div style={{ position: "absolute", left: L + 10, top: 420, display: "flex", flexDirection: "column", gap: 24 }}>
          <Aparece at={en(x3, 0.15)}>
            <Grande v="622 mil · máximo" k="julio de 1960" color={C.green} size={60} />
          </Aparece>
          <Aparece at={en(x3, 0.6)}>
            <Grande v="104 mil · mínimo" k="noviembre de 1949" color={C.purple} size={60} />
          </Aparece>
        </div>
      </Fase>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Heatmap (3D con fondo blanco: la tabla 12 × 12 como torres)

const VIRIDIS = ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"];
const viridis = (t: number) => {
  const x = Math.min(0.9999, Math.max(0, t)) * (VIRIDIS.length - 1);
  const i = Math.floor(x);
  return new THREE.Color(VIRIDIS[i]).lerp(new THREE.Color(VIRIDIS[i + 1]), x - i);
};
const PASO = 0.78;
const VMAX = 622;

const Torres3D: React.FC<{ frame: number; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, etiquetas }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_ANAT, undefined, 0), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    estudioBlanco(escena);
    const geo = new THREE.BoxGeometry(PASO * 0.86, 1, PASO * 0.86);
    geo.translate(0, 0.5, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(PASO * 12.6, 0.08, PASO * 12.6), mat(comun, "#1b2238", 0.05));
    base.position.set(0, -0.04, 0);
    escena.add(base);
    const torres = TABLA.flatMap((fila, m) =>
      fila.map((v, a) => {
        const t = new THREE.Mesh(geo, mat(comun, "#" + viridis((v - 104) / (VMAX - 104)).getHexString(), 0.3));
        t.position.set((a - 5.5) * PASO, 0, (m - 5.5) * PASO);
        t.userData = { h: (v / VMAX) * 5.2, a, m };
        escena.add(t);
        return t;
      }),
    );
    return { escena, torres, liberar: () => { geo.dispose(); base.geometry.dispose(); } };
  }, [comun]);
  const post = useMemo(() => crearPostCine(AW, AH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    mundo.torres.forEach((t) => {
      const { h, a } = t.userData as { h: number; a: number };
      const p = interpolate(T, [0.2 + a * 0.18, 1.1 + a * 0.18], [0, 1], { ...clamp, easing: (k) => 1 - (1 - k) ** 3 });
      t.scale.set(1, Math.max(h * p, 0.001), 1);
    });
    const cam = camera as THREE.PerspectiveCamera;
    const ang = interpolate(T, [0, 12], [-0.75, -0.2], clamp);
    const mira = new THREE.Vector3(0.6, 1.2, 1.0);
    const pos = new THREE.Vector3(Math.sin(ang) * 16.5, 9.6, Math.cos(ang) * 16.5);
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
    const anclas: [number, number, number][] = [
      [(-4.5) * PASO, 0, 7.4 * PASO], // 1949 (frente)
      [(5.5) * PASO, 0, 7.4 * PASO], // 1960
      [-7.6 * PASO, 0, -5.5 * PASO], // enero
      [-7.6 * PASO, 0, 4.5 * PASO], // diciembre
      [5.5 * PASO, (622 / VMAX) * 5.2 + 0.3, 0.5 * PASO], // julio 1960
    ];
    anclas.forEach(([x, y, z], j) => {
      const etq = etiquetas.current[j];
      if (!etq) return;
      const p = new THREE.Vector3(x, y, z).project(cam);
      etq.style.left = `${((p.x + 1) / 2) * AW}px`;
      etq.style.top = `${((1 - p.y) / 2) * AH + 100}px`;
    });
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 3], limpio: true });
  }, 1);
  return null;
};

const Heatmap: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [, h2, h3] = lineas;
  const L = 100;
  const T = 200;
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  const s = frame / fps;
  const rotulos: [string, number, string][] = [
    ["1949", 1.2, C.yellow],
    ["1960 →", 3.2, C.yellow],
    ["enero", 1.2, C.yellow],
    ["diciembre ↓", 1.2, C.yellow],
    ["622 mil · julio 1960", 4.0, C.green],
  ];
  return (
    <>
      <Fase desde={0} hasta={h2.at}>
        <AbsoluteFill style={{ background: C.bg }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: AW, height: AH }}>
          <ThreeCanvas width={AW} height={AH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 40, near: 0.3, far: 4000 }}>
            <Torres3D frame={frame} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {rotulos.map(([txt, at, bg], j) => (
            <div key={txt} ref={(el) => { etiquetas.current[j] = el; }} style={{ position: "absolute", transform: "translate(-50%, -50%)", opacity: interpolate(s, [at, at + 0.4], [0, 1], clamp) }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#0b1020", background: bg, padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>{txt}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 64, top: 124 }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>12 meses × 12 años · altura y color = pasajeros</Chip>
        </div>
      </Fase>
      <Fase desde={h2.at}>
        <Titulo texto="Cuidado con el orden de pivot" clave="orden" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1000}
            size={18}
            desde={h2.at}
            vivo
            foco={{ linea: frame >= h3.at ? 1 : 0, de: en(h2, 0.2), a: en(h3, 0.9) }}
            lineas={[
              { at: h2.at + 4, py: "tabla = df.pivot(index='month', columns='year', values='passengers')" },
              { at: h3.at + 2, py: "tabla = tabla.loc[df['month'].unique()]   # enero a diciembre" },
              { at: en(h3, 0.55), py: "sns.heatmap(tabla, cmap='viridis', annot=True, fmt='d')" },
            ]}
          />
        </div>
        <Fase desde={h2.at} hasta={h3.at}>
          <Grafica src={img("heatmap_mal")} at={en(h2, 0.35)} left={1150} top={190} ancho={660} />
          <Lado left={L + 10} top={480} at={en(h2, 0.6)}>
            <Grande v="¡orden alfabético!" k="April, August, December…" color={C.purple} size={64} />
          </Lado>
        </Fase>
        <Fase desde={h3.at}>
          <Grafica src={img("heatmap_annot")} at={en(h3, 0.6)} left={1150} top={190} ancho={660} />
          <Lado left={L + 10} top={480} at={en(h3, 0.2)}>
            <Grande v="enero → diciembre" k=".loc[] con el orden original" color={C.green} size={64} />
          </Lado>
          <Lado left={L + 10} top={640} at={en(h3, 0.7)}>
            <Chip bg={C.yellow} size={28}>annot=True · un número en cada celda</Chip>
          </Lado>
        </Fase>
      </Fase>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Un panel por año

const Facet: React.FC<EscenaProps> = ({ lineas }) => {
  const [f1, f2, f3] = lineas;
  const L = 100;
  const T = 200;
  const aviso = f3.at + 6;
  return (
    <>
      <Titulo texto="Un panel por año" clave="panel" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={860}
          size={18}
          desde={0}
          vivo
          foco={{ linea: 1, de: en(f1, 0.3), a: f2.at }}
          lineas={[
            { at: 4, py: "sns.relplot(data=df, x='month', y='passengers'," },
            { at: en(f1, 0.2), py: "            col='year', col_wrap=4, kind='line')" },
          ]}
        />
      </div>
      <Anotacion de={en(f1, 0.55)} a={f2.at} texto="4 por fila" x={punto(L, T, 18, 1, 34).x} y={punto(L, T, 18, 1, 0).y} />
      <Grafica src={img("facet")} at={en(f1, 0.6)} left={1000} top={190} ancho={820} />
      <div style={{ position: "absolute", left: L + 10, top: 440, display: "flex", flexDirection: "column", gap: 22 }}>
        <Aparece at={en(f2, 0.35)}>
          <Grande v="1949: casi plana" k="el primer panel" color={C.blue} size={56} />
        </Aparece>
        <Aparece at={en(f2, 0.7)}>
          <Grande v="1960: el pico más alto" k="el último panel" color={C.green} size={56} />
        </Aparece>
      </div>
      <Lado left={1000} top={690} at={en(f2, 0.1)}>
        <Chip bg={C.yellow} size={26}>mismo eje y: se comparan sin trampa</Chip>
      </Lado>
      <Sequence from={aviso} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
      <Sequence durationInFrames={aviso} layout="none">
        <Nota>{VUELOS}</Nota>
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x5, x6] = lineas;
  const mini = (n: string) => (
    <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
      <Img src={img(n)} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
    </div>
  );
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 260 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Ventas por mes y año">
          <Fijo texto="sns.heatmap(ventas, cmap='viridis')" size={17} />
          {mini("heatmap")}
        </Tarjeta>
        <Tarjeta at={x5.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Clima" dato="La temporada de calor">
          <Fijo texto="sns.lineplot(data=clima, x='mes', y='temp', hue='anio')" size={13} />
          {mini("temporada")}
        </Tarjeta>
        <Tarjeta at={x6.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tu recibo de luz" dato="Los meses que se disparan">
          <Fijo texto="sns.boxenplot(data=luz, x='mes', y='kwh')" size={16} />
          {mini("boxen")}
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
  return (
    <>
      <PlusDatos />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={960}
          size={19}
          desde={0}
          vivo
          foco={{ linea: 0, de: en(pl1, 0.5), a: pl2.at }}
          lineas={[
            { at: 4, py: "df['media_12'] = df['passengers'].rolling(12).mean()" },
            { at: en(pl1, 0.6), py: "sns.lineplot(data=df, x='fecha', y='passengers')" },
            { at: en(pl1, 0.7), py: "sns.lineplot(data=df, x='fecha', y='media_12')" },
          ]}
        />
      </div>
      <Anotacion de={en(pl1, 0.52)} a={pl2.at} texto="promedia un año completo" x={punto(L, T, 19, 0, 52).x} y={punto(L, T, 19, 0, 0).y} />
      <Grafica src={img("media_movil")} at={en(pl1, 0.8)} left={1110} top={210} ancho={710} />
      <div style={{ position: "absolute", left: L + 10, top: 500, display: "flex", flexDirection: "column", gap: 16 }}>
        <Aparece at={pl2.at}>
          <Chip bg={C.coral} size={28}>tendencia = la media de 12 meses</Chip>
        </Aparece>
        <Aparece at={en(pl2, 0.35)}>
          <Chip bg={C.yellow} size={28}>temporada = lo que sobra</Chip>
        </Aparece>
        <Aparece at={en(pl2, 0.7)}>
          <Chip bg={C.green} size={28}>siguiente paso: un modelo de pronóstico</Chip>
        </Aparece>
      </div>
      <Nota>{VUELOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Reto y cierre (fin de la serie)

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Pista: tabla[1960].idxmin() · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={28}>df.groupby('year')['passengers'].sum().pct_change()</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Qué año creció más respecto al anterior?</Mono>
            <Mono size={34}>¿En qué porcentaje?</Mono>
            <Mono size={34}>2) ¿Qué mes fue el más bajo de 1960?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["tendencia: lineplot con fechas", "temporada: hue='year' · extremos: boxen", "heatmap: cuidado con el orden de pivot"]}
      />
    </>
  );
};

const CierreV04: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = props.final ?? en(z1, 0.5);
  const serie: [string, string][] = [
    ["graficas/v01/dispersion.png", "1 · Gráficas básicas"],
    ["graficas/v02/multi.png", "2 · Personaliza"],
    ["graficas/v03/boxplot.png", "3 · Seaborn"],
    ["graficas/v04/heatmap.png", "4 · Series de tiempo"],
  ];
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 270px)", gap: 14 }}>
            {serie.map(([src, t], i) => (
              <Aparece key={src} at={6 + i * 8}>
                <div style={{ background: "#fff", borderRadius: 10, padding: 6 }}>
                  <Img src={staticFile(src)} style={{ width: "100%", height: 150, objectFit: "contain", display: "block" }} />
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 18, color: "#0b1020", textAlign: "center", marginTop: 4 }}>{t}</div>
                </div>
              </Aparece>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ alignSelf: "flex-start" }}>
              <Chip bg={C.green} color="#0b1020">
                FIN DE LA SERIE
              </Chip>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink, lineHeight: 1.1 }}>
              Visualización en Python
              <br />
              <span style={{ color: C.yellow, fontSize: 40 }}>4 videos · 4 notebooks</span>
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

export const V04 = leerGuion(guion);

export const V04Tiempo: React.FC = () => (
  <VideoLargo
    guion={V04}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      tendencia: Tendencia,
      temporada: Temporada,
      boxen: Boxen,
      heatmap: Heatmap,
      facet: Facet,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreV04,
    }}
  />
);
