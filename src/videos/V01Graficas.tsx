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
import guion from "../guiones/v01-graficas.json";
import { IntroPython } from "./IntroPython";

// Intro 3D del logo de Python, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPython antes="Visualización en" />;

// Visualización en Python · Video 1 · Gráficas básicas con Matplotlib (Plantilla A, ESTILO 2, LEY de apertura).
// Las gráficas son las salidas REALES de Matplotlib 3.11.2 con el mismo código (public/graficas/v01/).
// Datos reales: Palmer Penguins (CC0) y viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data).
// Escena 3D «empezar» con el look de cine: anatomía de una gráfica (Figure → Axes → elementos).

const NB = guion.notebook;
const PINGUINOS = "Datos: Palmer Penguins (Gorman, Williams y Fraser, 2014 · Palmer Station LTER), licencia CC0";
const TAXIS = "Datos: viajes de taxi de NYC, marzo de 2019 · NYC Taxi & Limousine Commission (copia de seaborn-data)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const img = (n: string) => staticFile(`graficas/v01/${n}.png`);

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

// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en pantalla ≈ 0:09)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, g2, g3] = lineas;
  const sol = g2.at + 8;
  const corre = sol + 30;
  return (
    <>
      <div style={{ position: "absolute", left: 100, top: 130 }}>
        <Celda ancho={1000} size={22} desde={-30} lineas={[{ at: -60, py: "plt.plot(df['flipper_length_mm'], df['body_mass_g'])" }]} />
      </div>
      <div style={{ position: "absolute", left: 100, top: 300 }}>
        <Celda
          ancho={1000}
          size={22}
          n={2}
          desde={sol}
          vivo
          foco={{ linea: 0, de: sol + 10, a: g3.at }}
          lineas={[{ at: sol + 2, py: "plt.scatter(df['flipper_length_mm'], df['body_mass_g'])" }]}
        />
      </div>
      <Anotacion de={sol + 12} a={g3.at} texto="solo dibuja los puntos" x={punto(100, 300, 22, 0, 11).x} y={punto(100, 300, 22, 0, 0).y} />
      <Lado left={110} top={480} at={-30}>
        <Grande v="342 pingüinos" k="aleta contra peso: ¿garabato?" color={C.purple} size={64} />
      </Lado>
      <Lado left={110} top={620} at={corre + 6}>
        <Grande v="más aleta → más peso" k="cambiando una sola palabra" color={C.green} size={56} />
      </Lado>
      <Grafica src={img("gancho_plot")} at={-30} left={1160} top={130} ancho={680} />
      {frame >= corre ? <Grafica src={img("gancho_scatter")} at={corre} left={1160} top={130} ancho={680} /> : null}
      <Fase desde={corre} hasta={g3.at}>
        <div style={{ position: "absolute", left: 1160, top: 680 }}>
          <TeclaEjecutar at={corre} />
        </div>
      </Fase>
      <div style={{ position: "absolute", left: 1160, top: 690, width: 700, height: 120 }}>
        <Aparece at={g3.at}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip bg={C.blue} size={24}>empezar</Chip>
            <Chip bg={C.coral} size={24}>dispersión</Chip>
            <Chip bg={C.yellow} size={24}>histograma</Chip>
            <Chip bg={C.green} size={24}>barras</Chip>
            <Chip bg={C.purple} size={24}>pastel</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Empezar con Matplotlib (3D: anatomía de una gráfica)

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

const Anatomia3D: React.FC<{ frame: number; t0: number; tSep: number; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, t0, tSep, etiquetas }) => {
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
    // capa 1: la figura (el lienzo)
    const fig = new THREE.Group();
    fig.add(new THREE.Mesh(caja(16, 9, 0.18), mat(comun, "#26324f", 0.05)));
    const borde = mat(comun, "#4f8cff", 0.9);
    [[0, 4.5, 16.2, 0.12], [0, -4.5, 16.2, 0.12], [-8, 0, 0.12, 9.1], [8, 0, 0.12, 9.1]].forEach(([x, y, w, h]) => {
      const m = new THREE.Mesh(caja(w, h, 0.22), borde);
      m.position.set(x, y, 0);
      fig.add(m);
    });
    escena.add(fig);
    // capa 2: los ejes (área de la gráfica con su rejilla)
    const ax = new THREE.Group();
    ax.add(new THREE.Mesh(caja(12.4, 6.2, 0.1), mat(comun, "#1b2238", 0.08)));
    const rej = mat(comun, "#ffd43b", 0.55);
    const ejeX = new THREE.Mesh(caja(12.4, 0.09, 0.14), mat(comun, "#ffd43b", 1.2));
    ejeX.position.set(0, -3.1, 0.02);
    const ejeY = new THREE.Mesh(caja(0.09, 6.2, 0.14), mat(comun, "#ffd43b", 1.2));
    ejeY.position.set(-6.2, 0, 0.02);
    ax.add(ejeX, ejeY);
    for (let i = 1; i < 6; i++) {
      const l = new THREE.Mesh(caja(12.4, 0.03, 0.12), rej);
      l.position.set(0, -3.1 + i * 1.03, 0.01);
      ax.add(l);
    }
    escena.add(ax);
    // capa 3: los elementos (línea real de viajes por hora, título y etiquetas)
    const el = new THREE.Group();
    const pts = HORAS.map((v, h) => new THREE.Vector3(-5.8 + (h / 23) * 11.6, -2.9 + (v / 417) * 5.6, 0));
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.08, 8, false);
    geos.push(tubo);
    const coral = mat(comun, "#ff6b5b", 1.1);
    el.add(new THREE.Mesh(tubo, coral));
    const esf = new THREE.SphereGeometry(0.16, 16, 12);
    geos.push(esf);
    pts.forEach((p, h) => {
      const m = new THREE.Mesh(esf, h === 18 ? mat(comun, "#3ddc84", 1.6) : coral);
      m.position.copy(p);
      el.add(m);
    });
    const titulo = new THREE.Mesh(caja(7, 0.5, 0.12), mat(comun, "#ff6b5b", 0.9));
    titulo.position.set(0, 3.85, 0);
    const xlab = new THREE.Mesh(caja(3.2, 0.32, 0.12), mat(comun, "#ff6b5b", 0.7));
    xlab.position.set(0, -3.75, 0);
    const ylab = new THREE.Mesh(caja(0.32, 2.4, 0.12), mat(comun, "#ff6b5b", 0.7));
    ylab.position.set(-7.1, 0, 0);
    el.add(titulo, xlab, ylab);
    escena.add(el);
    return { escena, uMar, fig, ax, el, liberar: () => geos.forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(AW, AH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const suave = (x: number) => x * x * (3 - 2 * x);
    const s = interpolate(T, [tSep, tSep + 2.2], [0, 1], { ...clamp, easing: suave });
    const giro = interpolate(T, [t0, tSep, tSep + 3.5], [0, 0.15, 0.62], { ...clamp, easing: suave });
    [mundo.fig, mundo.ax, mundo.el].forEach((g, i) => {
      g.position.set(0, 4.6, i * 0.25 + s * i * 3.2);
      g.rotation.set(0, -giro, 0);
    });
    const cam = camera as THREE.PerspectiveCamera;
    const pos = new THREE.Vector3(3.0 + s * 3.5, 6.2, 21.5 - s * 1.5);
    const mira = new THREE.Vector3(0.6 + s * 1.2, 4.4, 2.5 * s);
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
    // rótulos HTML pegados a cada capa
    const anclas = [
      new THREE.Vector3(8.2, 4.6, 0),
      new THREE.Vector3(6.4, 3.1, 0),
      new THREE.Vector3(3.6, 4.6 + 3.85 + 0.2, 0),
      new THREE.Vector3(-5.8 + (18 / 23) * 11.6, 4.6 + 2.9, 0),
    ];
    const capa = [mundo.fig, mundo.ax, mundo.el, mundo.el];
    anclas.forEach((a, j) => {
      const etq = etiquetas.current[j];
      if (!etq) return;
      const g = capa[j];
      const v = a.clone();
      v.y -= 4.6;
      v.applyEuler(g.rotation).add(g.position);
      const p = v.project(cam);
      etq.style.left = `${((p.x + 1) / 2) * AW}px`;
      etq.style.top = `${((1 - p.y) / 2) * AH + 100}px`;
    });
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 6], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Empezar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [e1, e2, e3] = lineas;
  const L = 100;
  const T = 200;
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  const t = (frame - e1.at) / fps;
  const tSep = 2.0;
  const vis = (x: number) => interpolate(t, [x, x + 0.5], [0, 1], clamp);
  const rotulo = (j: number, texto: string, color: string, aparece: number) => (
    <div key={j} ref={(el) => { etiquetas.current[j] = el; }} style={{ position: "absolute", transform: "translate(-10%, -50%)", opacity: vis(aparece) }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#0b1020", background: color, padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>{texto}</div>
    </div>
  );
  const corre = en(e2, 0.85);
  return (
    <>
      <Fase desde={0} hasta={e2.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: AW, height: AH }}>
          <ThreeCanvas width={AW} height={AH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 40, near: 0.3, far: 4000 }}>
            <Anatomia3D frame={frame} t0={e1.at / fps} tSep={e1.at / fps + tSep} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {rotulo(0, "fig · la figura (el lienzo)", C.blue, tSep + 1.0)}
          {rotulo(1, "ax · los ejes (la gráfica)", C.yellow, tSep + 2.0)}
          {rotulo(2, "ax.set_title(...)", C.coral, tSep + 3.0)}
          {rotulo(3, "ax.plot(...)", C.coral, tSep + 3.4)}
        </div>
        <div style={{ position: "absolute", left: 64, top: 124 }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>anatomía de una gráfica de Matplotlib</Chip>
        </div>
        <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>la línea: viajes de taxi por hora · NYC TLC, marzo de 2019</div>
      </Fase>
      <Fase desde={e2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1020}
            size={20}
            desde={e2.at}
            vivo
            foco={{ linea: 1, de: en(e2, 0.08), a: en(e2, 0.35) }}
            lineas={[
              { at: e2.at + 4, py: "import matplotlib.pyplot as plt" },
              { at: en(e2, 0.12), py: "fig, ax = plt.subplots(figsize=(8, 4))" },
              { at: en(e2, 0.4), py: "ax.plot(horas.index, horas.values, marker='o')" },
              { at: en(e2, 0.55), py: "ax.set_title('Viajes de taxi por hora · NYC, marzo de 2019')" },
              { at: en(e2, 0.7), py: "ax.set_xlabel('Hora del día')" },
              { at: en(e2, 0.74), py: "ax.set_ylabel('Viajes')" },
              { at: en(e2, 0.78), py: "plt.show()" },
            ]}
          />
        </div>
        <Anotacion de={en(e2, 0.14)} a={en(e2, 0.4)} texto="fig y ax" x={punto(L, T, 20, 1, 38).x} y={punto(L, T, 20, 1, 0).y} />
        <Grafica src={img("linea")} at={corre} left={1150} top={200} ancho={700} />
        <Fase desde={corre} hasta={e3.at}>
          <div style={{ position: "absolute", left: 1150, top: 640 }}>
            <TeclaEjecutar at={corre} />
          </div>
        </Fase>
        <Lado left={1150} top={665} at={en(e3, 0.55)}>
          <Grande v="18:00 · 417 viajes" k="la hora pico de los taxis" color={C.green} size={56} />
        </Lado>
        <div style={{ position: "absolute", left: L, top: 590, display: "flex", gap: 14, height: 60 }}>
          <Aparece at={en(e3, 0.05)}>
            <Chip bg={C.blue} size={26}>fig = el lienzo</Chip>
          </Aparece>
          <Aparece at={en(e3, 0.15)}>
            <Chip bg={C.yellow} size={26}>ax = la gráfica</Chip>
          </Aparece>
          <Aparece at={en(e3, 0.3)}>
            <Chip bg={C.coral} size={26}>línea: x con orden</Chip>
          </Aparece>
        </div>
        <Nota>{TAXIS}</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Dispersión

const Dispersion: React.FC<EscenaProps> = ({ lineas }) => {
  const [d1, d2, d3] = lineas;
  const L = 100;
  const T = 200;
  const corre = en(d1, 0.75);
  return (
    <>
      <Titulo texto="Un punto por fila: dispersión" clave="dispersión" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1020}
          size={20}
          desde={0}
          vivo
          foco={{ linea: 3, de: en(d1, 0.55), a: d2.at }}
          lineas={[
            { at: 4, py: "fig, ax = plt.subplots()" },
            { at: en(d1, 0.2), py: "for especie, grupo in df.groupby('species'):" },
            { at: en(d1, 0.3), py: "    ax.scatter(grupo['flipper_length_mm'], grupo['body_mass_g']," },
            { at: en(d1, 0.5), py: "               label=especie, alpha=0.7)" },
            { at: en(d1, 0.6), py: "ax.set_xlabel('Aleta (mm)')" },
            { at: en(d1, 0.64), py: "ax.set_ylabel('Masa (g)')" },
            { at: en(d1, 0.68), py: "ax.legend()" },
          ]}
        />
      </div>
      <Anotacion de={en(d1, 0.55)} a={d2.at} texto="su nombre en la leyenda" x={punto(L, T, 20, 3, 28).x} y={punto(L, T, 20, 3, 0).y} />
      <Grafica src={img("dispersion")} at={corre} left={1150} top={190} ancho={680} />
      <Lado left={L + 10} top={560} at={en(d2, 0.25)}>
        <Grande v="Gentoo: 217.2 mm · 5076 g" k="su propio grupo, arriba a la derecha (promedios)" color={C.green} size={54} />
      </Lado>
      <div style={{ position: "absolute", left: L + 10, top: 720, display: "flex", gap: 14, height: 60 }}>
        <Aparece at={d3.at}>
          <Chip bg={C.blue} size={26}>alpha = transparencia</Chip>
        </Aparece>
        <Aparece at={en(d3, 0.45)}>
          <Chip bg={C.coral} size={26}>dos columnas numéricas</Chip>
        </Aparece>
      </div>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Histogramas

const Histograma: React.FC<EscenaProps> = ({ lineas }) => {
  const [h1, h2, h3] = lineas;
  const L = 100;
  const T = 200;
  const corre = en(h1, 0.6);
  return (
    <>
      <Titulo texto="Histograma: cómo se reparte una columna" clave="reparte" />
      <Fase desde={0} hasta={h2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1020}
            size={20}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(h1, 0.3), a: en(h1, 0.65) }}
            lineas={[
              { at: 4, py: "fig, ax = plt.subplots()" },
              { at: en(h1, 0.15), py: "ax.hist(df['body_mass_g'].dropna(), bins=20, edgecolor='white')" },
              { at: en(h1, 0.45), py: "ax.axvline(df['body_mass_g'].mean(), color='red', linestyle='--')" },
            ]}
          />
        </div>
        <Anotacion de={en(h1, 0.32)} a={h2.at} texto="cuántas cajas" x={punto(L, T, 20, 1, 44).x} y={punto(L, T, 20, 1, 0).y} />
        <Grafica src={img("hist20")} at={corre} left={1150} top={190} ancho={680} />
        <Lado left={L + 10} top={480} at={en(h1, 0.8)}>
          <Grande v="4201.8 g" k="promedio (la línea roja)" color={C.green} size={64} />
        </Lado>
      </Fase>
      <Fase desde={h2.at}>
        <div style={{ position: "absolute", left: 100, top: 200, display: "flex", gap: 30 }}>
          {[
            ["hist5", "bins=5 · muy pocas", C.purple, 0.0],
            ["hist20", "bins=20 · se lee", C.green, 0.4],
            ["hist50", "bins=50 · ruido", C.purple, 0.6],
          ].map(([n, t, col, x]) => (
            <div key={n as string} style={{ width: 545, height: 470, position: "relative" }}>
              <Grafica src={img(n as string)} at={(x as number) === 0 ? h2.at + 2 : en(h2, x as number)} left={0} top={0} ancho={520} />
              <div style={{ position: "absolute", left: 0, top: 420 }}>
                <Aparece at={en(h2, (x as number) + 0.05)}>
                  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: col as string }}>{t}</div>
                </Aparece>
              </div>
            </div>
          ))}
        </div>
        <Lado left={110} top={720} at={h3.at}>
          <Chip bg={C.yellow} size={28}>la mayoría pesa entre 3 y 4 kg · la cola pesada: Gentoo</Chip>
        </Lado>
      </Fase>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Barras

const Barras: React.FC<EscenaProps> = ({ lineas }) => {
  const [b1, b2, b3] = lineas;
  const L = 100;
  const T = 200;
  const corre = en(b1, 0.7);
  return (
    <>
      <Titulo texto="Barras: comparar categorías" clave="categorías" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1020}
          size={20}
          desde={0}
          vivo
          foco={{ linea: 4, de: en(b1, 0.72), a: b2.at }}
          lineas={[
            { at: 4, py: "conteo = df['species'].value_counts()" },
            { at: en(b1, 0.2), py: "fig, ax = plt.subplots()" },
            { at: en(b1, 0.3), py: "barras = ax.bar(conteo.index, conteo.values," },
            { at: en(b1, 0.36), py: "                color=['#4c72b0', '#dd8452', '#55a868'])" },
            { at: en(b1, 0.6), py: "ax.bar_label(barras)" },
          ]}
        />
      </div>
      <Anotacion de={en(b1, 0.72)} a={b2.at} texto="el número sobre cada barra" x={punto(L, T, 20, 4, 20).x} y={punto(L, T, 20, 4, 0).y} />
      <Fase desde={0} hasta={b3.at}>
        <Grafica src={img("barras")} at={corre} left={1150} top={190} ancho={680} />
      </Fase>
      <Fase desde={b3.at}>
        <Grafica src={img("barh")} at={b3.at + 4} left={1150} top={190} ancho={680} pie="ax.barh(conteo.index, conteo.values) · para nombres largos" />
      </Fase>
      <Lado left={L + 10} top={530} at={b2.at}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Chip bg={C.green} size={30}>categorías → barras</Chip>
          <Chip bg={C.yellow} size={30}>números → histograma</Chip>
        </div>
      </Lado>
      <Nota>{PINGUINOS}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Pastel

const Pastel: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2, p3] = lineas;
  const L = 100;
  const T = 200;
  const corre = en(p1, 0.5);
  const aviso = en(p3, 0.45);
  return (
    <>
      <Fase desde={0} hasta={p2.at}>
        <Titulo texto="Pastel: partes de un todo" clave="todo" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1020}
            size={20}
            desde={0}
            vivo
            foco={{ linea: 2, de: en(p1, 0.35), a: p2.at }}
            lineas={[
              { at: 4, py: "islas = df['island'].value_counts()" },
              { at: en(p1, 0.12), py: "fig, ax = plt.subplots()" },
              { at: en(p1, 0.2), py: "ax.pie(islas.values, labels=islas.index, autopct='%1.1f%%', startangle=90)" },
            ]}
          />
        </div>
        <Anotacion de={en(p1, 0.55)} a={p2.at} texto="porcentaje con 1 decimal" x={punto(L, T, 20, 2, 58).x - 60} y={punto(L, T, 20, 2, 0).y} />
        <Grafica src={img("pastel")} at={corre} left={1250} top={190} ancho={540} />
        <Lado left={L + 10} top={480} at={en(p1, 0.75)}>
          <Grande v="48.8 %" k="de los pingüinos vive en Biscoe" color={C.green} size={80} />
        </Lado>
      </Fase>
      <Fase desde={p2.at}>
        <div style={{ position: "absolute", left: 100, top: 120 }}>
          <Cuidado at={0}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.ink }}>Cuidado: el ojo compara largos mejor que ángulos</div>
          </Cuidado>
        </div>
        <Grafica src={img("pastel")} at={p2.at + 6} left={300} top={250} ancho={430} />
        <Grafica src={img("pastel_barras")} at={en(p2, 0.4)} left={1000} top={250} ancho={540} />
        <Lado left={1000} top={705} at={p3.at}>
          <Chip bg={C.green} size={28}>pastel: pocas partes que suman un total</Chip>
        </Lado>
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

const Mini: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ background: "#fff", borderRadius: 10, padding: 6, marginTop: 10 }}>
    <Img src={img(n)} style={{ width: "100%", height: 200, objectFit: "contain", display: "block" }} />
  </div>
);

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 260 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Ventas por mes">
          <Fijo texto="ax.plot(meses, ventas)" size={20} />
          <Mini n="ej_ventas" />
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Laboratorio" dato="¿Se relacionan?">
          <Fijo texto="ax.scatter(temp, presion)" size={20} />
          <Mini n="ej_lab" />
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="¿A dónde se va?">
          <Fijo texto="ax.pie(gastos, labels=rubros)" size={20} />
          <Mini n="ej_gastos" />
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados con datos inventados</Nota>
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
          size={20}
          desde={0}
          vivo
          foco={{ linea: 3, de: en(p2, 0.45), a: en(p2, 1) }}
          lineas={[
            { at: 4, py: "fig, axs = plt.subplots(1, 2, figsize=(10, 4))" },
            { at: en(p1, 0.35), py: "axs[0].hist(df['body_mass_g'].dropna(), bins=20)" },
            { at: en(p1, 0.55), py: "axs[1].scatter(df['flipper_length_mm'], df['body_mass_g'])" },
            { at: en(p2, 0.4), py: "fig.savefig('grafica.png', dpi=200)" },
          ]}
        />
      </div>
      <Anotacion de={en(p2, 0.45)} a={en(p2, 1)} texto="la imagen para tu reporte" x={punto(L, T, 20, 3, 35).x} y={punto(L, T, 20, 3, 0).y} />
      <Grafica src={img("plus")} at={en(p1, 0.7)} left={L} top={470} ancho={780} />
      <Lado left={1240} top={260} at={en(p1, 0.1)}>
        <Grande v="mirar antes de modelar" k="análisis exploratorio: grupos, colas, datos raros" color={C.yellow} size={50} />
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
        pista="Pista: ax.hist devuelve los conteos y los bordes · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={30}>Histograma de flipper_length_mm con 10 bins:</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Cuántos picos (jorobas) tiene?</Mono>
            <Mono size={34}>2) ¿En qué rango está la barra más alta?</Mono>
            <Mono size={34}>3) ¿Cuántos pingüinos tiene?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["fig = lienzo · ax = gráfica", "dispersión: 2 números · histograma: 1", "barras: categorías · pastel: pocas partes"]}
      />
    </>
  );
};

const CierreV01: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = props.final ?? en(z1, 0.5);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 260px)", gap: 14 }}>
            {["dispersion", "hist20", "barras", "pastel"].map((n) => (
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

export const V01 = leerGuion(guion);

export const V01Graficas: React.FC = () => (
  <VideoLargo
    guion={V01}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      empezar: Empezar,
      dispersion: Dispersion,
      histograma: Histograma,
      barras: Barras,
      pastel: Pastel,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreV01,
    }}
  />
);
