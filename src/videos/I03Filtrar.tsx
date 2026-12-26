import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cierre, leerGuion, VideoLargo, type EscenaProps, type LineaPlan } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { Stage } from "../kit/kit";
import { LogoPandas } from "../kit/logos";
import { Anotacion, TeclaEjecutar, TituloCinetico } from "../kit/estilo2";
import { ATMOSFERA, cieloYMar, crearPostCine, renderCine, SOL_DORADO, uniformsCine } from "../kit/cine";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/i03-filtrar.json";
import { IntroPandas } from "./IntroPandas";

// Intro 3D del logo, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPandas nivel="intermedio" />;

// Pandas intermedio · Video 3 · Filtrar, ordenar y crear columnas (Plantilla A, ESTILO 2, LEY de apertura: trampa → solución < 0:15).
// Datos reales: viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data). Salidas reales de pandas 3.0.5.
// Escena 3D «ordenar» con el look de cine: 16 torres (propinas reales) que se acomodan de mayor a menor.

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: viajes de taxi de NYC, marzo de 2019 · NYC Taxi & Limousine Commission (copia de seaborn-data)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const sal = (ts: string[], at: number, paso = 3) => ts.map((t, i) => ({ t, at: at + i * paso }));

/** Punto (x, y) del final del carácter `n` de la línea `i` de una Celda en (L, T) con tamaño `s` (con foco ×1.05). */
const punto = (L: number, T: number, s: number, i: number, n: number, foco = true) => {
  const k = foco ? 1.05 : 1;
  return { x: L + (159 + 0.6 * s * n) * k + 8, y: T + 79 + s * 1.55 * (i + 0.5) * (foco ? 1.0 : 1) };
};

const Titulo: React.FC<{ texto: string; clave: string }> = ({ texto, clave }) => (
  <div style={{ position: "absolute", left: 120, top: 108 }}>
    <TituloCinetico texto={texto} clave={clave} size={56} />
  </div>
);

const Grande: React.FC<{ v: string; k: string; color: string; size?: number }> = ({ v, k, color, size = 110 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1 }}>{v}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink }}>{k}</div>
  </div>
);

const Lado: React.FC<{ top: number; at: number; left?: number; children: React.ReactNode }> = ({ top, at, left = 1330, children }) => (
  <div style={{ position: "absolute", left, top }}>
    <Aparece at={at}>{children}</Aparece>
  </div>
);


// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en pantalla ≈ 0:11)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2, g3] = lineas;
  const sol = g2.at + 12;
  const corre = sol + 40;
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Celda
          ancho={1120}
          size={26}
          desde={-30}
          lineas={[{ at: -60, py: "df[df['fare'] > 50 & df['tip'] > 10]" }]}
          salida={[
            { t: "TypeError: Cannot perform 'rand_' with a dtyped", at: -60 },
            { t: "[float64] array and scalar of type [bool]", at: -60 },
          ]}
        />
      </div>
      <div style={{ position: "absolute", left: 120, top: 420 }}>
        <Celda
          ancho={1120}
          size={26}
          n={2}
          desde={sol}
          vivo
          foco={{ linea: 0, de: sol + 14, a: g3.at }}
          lineas={[{ at: sol + 2, py: "len(df[(df['fare'] > 50) & (df['tip'] > 10)])" }]}
          salida={[{ t: "81", at: corre }]}
        />
      </div>
      <Anotacion de={sol + 16} a={g3.at} texto="( ) en cada condición" x={punto(120, 420, 26, 0, 46).x} y={punto(120, 420, 26, 0, 0).y} />
      <Lado top={150} at={0}>
        <Grande v="¿?" k="tarifa > 50 y propina > 10" color={C.purple} size={96} />
      </Lado>
      <Lado top={420} at={corre + 6}>
        <Grande v="81" k="viajes" color={C.green} />
      </Lado>
      <div style={{ position: "absolute", left: 1330, top: 700 }}>
        <TeclaEjecutar at={corre} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 700, height: 60 }}>
        <Aparece at={g3.at}>
          <div style={{ display: "flex", gap: 14 }}>
            <Chip bg={C.blue} size={26}>combinar</Chip>
            <Chip bg={C.coral} size={26}>listas y rangos</Chip>
            <Chip bg={C.yellow} size={26}>ordenar</Chip>
            <Chip bg={C.green} size={26}>columnas</Chip>
            <Chip bg={C.purple} size={26}>recodificar</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Combinar filtros

const Combinar: React.FC<EscenaProps> = ({ lineas }) => {
  const [c1, c2, c3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Combina filtros con & | ~" clave="&" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={980}
          size={24}
          desde={0}
          vivo
          foco={{ linea: 4, de: c3.at, a: en(c3, 0.6) }}
          lineas={[
            { at: c1.at + 6, py: "caro = df['fare'] > 50" },
            { at: en(c1, 0.25), py: "propina = df['tip'] > 10" },
            { at: en(c1, 0.6), py: "len(df[caro & propina])" },
            { at: c2.at + 4, py: "len(df[caro | propina])" },
            { at: en(c2, 0.5), py: "len(df[~(df['payment'] == 'credit card')])" },
          ]}
          salida={[
            { t: "81", at: en(c1, 0.85) },
            { t: "231", at: en(c2, 0.4) },
            { t: "1856", at: en(c2, 0.9) },
          ]}
        />
      </div>
      <Anotacion de={c3.at + 4} a={en(c3, 0.6)} texto="¡incluye 44 sin dato!" x={punto(L, T, 24, 4, 43).x} y={punto(L, T, 24, 4, 0).y} />
      <Lado left={1500} top={T} at={en(c1, 0.86)}>
        <Grande v="& → 81" k="y: las dos" color={C.green} size={70} />
      </Lado>
      <Lado left={1500} top={T + 150} at={en(c2, 0.42)}>
        <Grande v="| → 231" k="o: basta una" color={C.blue} size={70} />
      </Lado>
      <Lado left={1500} top={T + 300} at={en(c2, 0.92)}>
        <Grande v="~ → 1,856" k="no: lo que no es tarjeta" color={C.yellow} size={70} />
      </Lado>
      <div style={{ position: "absolute", left: L, top: 690, display: "flex", gap: 16, height: 60 }}>
        <Aparece at={en(c3, 0.08)}>
          <Chip bg={C.bg2} color={C.ink} size={26}>efectivo 1,812 + sin dato 44 = 1,856</Chip>
        </Aparece>
        <Aparece at={en(c3, 0.62)}>
          <Chip bg={C.purple} size={26}>and / or → ValueError</Chip>
        </Aparece>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Listas y rangos

const Listas: React.FC<EscenaProps> = ({ lineas }) => {
  const [l1, l2, l3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Listas con isin, rangos con between" clave="isin" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1120}
          size={22}
          desde={0}
          vivo
          foco={{ linea: 0, de: en(l1, 0.3), a: en(l1, 0.7) }}
          lineas={[
            { at: l1.at + 6, py: "len(df[df['pickup_borough'].isin(['Brooklyn', 'Bronx'])])" },
            { at: l2.at + 4, py: "len(df[df['fare'].between(10, 20)])" },
            { at: l3.at + 4, py: "len(df[~df['pickup_borough'].isin(['Manhattan'])])" },
          ]}
          salida={[
            { t: "482", at: en(l1, 0.8) },
            { t: "2062", at: en(l2, 0.75) },
            { t: "1165", at: en(l3, 0.6) },
          ]}
        />
      </div>
      <Anotacion de={en(l1, 0.32)} a={en(l1, 0.72)} texto="una lista en vez de muchas |" x={punto(L, T, 22, 0, 60).x} y={punto(L, T, 22, 0, 0).y} />
      <Lado top={T} at={en(l1, 0.82)}>
        <Grande v="482" k="Brooklyn o Bronx" color={C.green} size={80} />
      </Lado>
      <Lado top={T + 160} at={en(l2, 0.77)}>
        <Grande v="2,062" k="tarifa entre 10 y 20" color={C.green} size={80} />
      </Lado>
      <Lado top={T + 320} at={en(l3, 0.62)}>
        <Grande v="1,165" k="no salen de Manhattan" color={C.yellow} size={80} />
      </Lado>
      <div style={{ position: "absolute", left: L, top: 600, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <div style={{ height: 50 }}>
          <Aparece at={en(l2, 0.35)}>
            <Chip bg={C.blue} size={26}>10 ≤ fare ≤ 20 · incluye los extremos</Chip>
          </Aparece>
        </div>
        <div style={{ height: 50 }}>
          <Aparece at={en(l3, 0.7)}>
            <Chip bg={C.purple} size={26}>incluye 26 sin distrito</Chip>
          </Aparece>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Ordenar (3D con look de cine)

// Propinas de los primeros 16 viajes pagados con tarjeta (índice y tip, taxis.csv) y su orden con
// sort_values('tip', ascending=False), calculado con pandas 3.0.5.
const IDX = [0, 2, 3, 4, 5, 6, 8, 9, 11, 12, 17, 18, 19, 20, 21, 22];
const TIPS = [2.15, 2.36, 6.15, 1.1, 2.16, 2.0, 1.0, 1.0, 2.16, 1.0, 2.0, 1.92, 1.08, 1.54, 2.3, 8.31];
const ORDEN = [22, 3, 2, 21, 5, 11, 0, 6, 17, 18, 20, 4, 19, 8, 9, 12];
const RANGO = IDX.map((ix) => ORDEN.indexOf(ix));
const OW = 1920;
const OH = 790;
const OPASO = 2.2;
const SOL_ORD = new THREE.Vector3(SOL_DORADO.x * 0.6, SOL_DORADO.y, SOL_DORADO.z).normalize();

const VS_O = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
attribute float aId;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position; vId = aId;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_O = /* glsl */ `
${ATMOSFERA}
uniform float uMax;
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.25) / 1.25, 0.0, 1.0);
  vec3 amb = vec3(0.22, 0.30, 0.50) * (0.5 + 0.5 * n.y);
  // cristal oscuro con canto luminoso: la torre más alta (índice 22) en magenta
  float top = step(0.5, n.y);
  float esMax = step(14.5, vId);
  vec3 alb = mix(vec3(0.16, 0.22, 0.40), vec3(0.55, 0.05, 0.32), esMax * uMax);
  vec3 col = alb * (amb * 0.7 + uSunCol * wrap * 1.2);
  float franja = smoothstep(0.92, 1.0, vL.y);
  vec3 luz = mix(vec3(0.45, 0.75, 1.0), vec3(1.0, 0.1, 0.6), esMax * uMax);
  col += luz * (franja * 1.4 + top * 1.1);
  col += uSunCol * pow(1.0 - abs(dot(n, normalize(cameraPosition - vWp))), 3.0) * 0.35;
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const VS_ISLA = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position; vId = 0.0;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_BASE = /* glsl */ `
${ATMOSFERA}
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.2) / 1.2, 0.0, 1.0);
  vec3 col = vec3(0.15, 0.16, 0.2) * (vec3(0.25, 0.32, 0.5) * 0.5 + uSunCol * wrap * 1.2);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const Orden3D: React.FC<{ frame: number; dur: number; t0: number; t1: number }> = ({ frame, dur, t0, t1 }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_ORD, undefined, 0.0016), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const uO = { ...comun, uMax: { value: 0 } };
    const geo = new THREE.BoxGeometry(1.5, 1, 1.5);
    geo.translate(0, 0.5, 0);
    // aId = rango final (15 = la más alta) para encender solo la mayor
    const ids = new Float32Array(16).map((_, i) => 15 - RANGO[i]);
    geo.setAttribute("aId", new THREE.InstancedBufferAttribute(ids, 1));
    const torres = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ vertexShader: VS_O, fragmentShader: FS_O, uniforms: uO }), 16);
    torres.frustumCulled = false;
    escena.add(torres);
    const gBase = new THREE.BoxGeometry(16 * OPASO + 3, 1.0, 5);
    const base = new THREE.Mesh(gBase, new THREE.ShaderMaterial({ vertexShader: VS_ISLA, fragmentShader: FS_BASE, uniforms: comun }));
    base.position.set(7.5 * OPASO, 0, 0);
    escena.add(base);
    return { escena, uMar, uO, torres, liberar: () => [geo, gBase].forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(OW, OH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const m = new THREE.Matrix4();
    // Cada torre se desliza de su lugar original a su lugar en el orden; arco hacia el frente para no chocar.
    for (let i = 0; i < 16; i++) {
      const ini = t0 + i * 0.06;
      const u = interpolate(T, [ini, ini + (t1 - t0) * 0.7], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
      const x = (i + (RANGO[i] - i) * u) * OPASO;
      const z = Math.sin(u * Math.PI) * (1.2 + (i % 3) * 0.9);
      m.makeScale(1, (TIPS[i] / 8.31) * 10, 1).setPosition(x, 0.5, z);
      mundo.torres.setMatrixAt(i, m);
    }
    mundo.torres.instanceMatrix.needsUpdate = true;
    const cam = camera as THREE.PerspectiveCamera;
    const e = interpolate(T, [0, dur], [0, 1], clamp);
    const pos = new THREE.Vector3(7.5 * OPASO + 1 + e * 2, 6.5 - e * 1.0, 38 - e * 3);
    const mira = new THREE.Vector3(7.5 * OPASO + 1.5, 4.6, 0);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.04;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 38;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = OW / OH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    mundo.uO.uMax.value = interpolate(T, [t1, t1 + 0.6], [0, 1], clamp);
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 6], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Ordenar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [o1, o2, o3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Fase desde={0} hasta={o2.at}>
        <Titulo texto="Ordenar con sort_values" clave="sort_values" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={22}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(o1, 0.15), a: en(o1, 0.5) }}
            lineas={[{ at: o1.at + 6, py: "df.sort_values('tip', ascending=False)[['fare', 'tip', 'distance']].head(3)" }]}
            salida={sal(["        fare    tip  distance", "622   120.00  33.20      0.00", "4218   75.50  23.19     26.92", "2387   69.06  20.80      1.80"], en(o1, 0.45))}
          />
        </div>
        <Lado top={T + 260} at={en(o1, 0.55)}>
          <Grande v="33.20" k="dólares: la propina más alta" color={C.green} size={90} />
        </Lado>
        <div style={{ position: "absolute", left: L, top: 560, display: "flex", gap: 16, height: 60 }}>
          <Aparece at={en(o1, 0.5)}>
            <Chip bg={C.yellow} size={26}>el índice viaja con su fila</Chip>
          </Aparece>
          <Aparece at={en(o1, 0.78)}>
            <Chip bg={C.purple} size={26}>fila 622: distance 0.00 → dato raro</Chip>
          </Aparece>
        </div>
        <Nota>{FUENTE}</Nota>
      </Fase>
      <Fase desde={o2.at} hasta={o3.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <Sequence from={o2.at} layout="none">
          <div style={{ position: "absolute", left: 0, top: 100, width: OW, height: OH }}>
            <ThreeCanvas width={OW} height={OH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 38, near: 0.3, far: 4000 }}>
              <Orden3D frame={frame - o2.at} dur={o2.frames / fps} t0={0.8} t1={o2.frames / fps - 1.4} />
            </ThreeCanvas>
          </div>
        </Sequence>
        <div style={{ position: "absolute", left: 64, top: 124, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
          <Chip bg={C.bg2} color={C.ink} size={28}>propina de 16 viajes con tarjeta · 1 torre = 1 fila</Chip>
          <div style={{ height: 48 }}>
            <Aparece at={en(o2, 0.45)}>
              <Chip bg={C.yellow} size={28}>mismas filas, otro orden</Chip>
            </Aparece>
          </div>
        </div>
        <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>Datos: NYC TLC · marzo de 2019</div>
      </Fase>
      <Fase desde={o3.at}>
        <Titulo texto="Ordenar por dos columnas" clave="dos" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={22}
            n={2}
            desde={o3.at}
            vivo
            foco={{ linea: 0, de: en(o3, 0.12), a: en(o3, 0.6) }}
            lineas={[
              { at: o3.at + 6, py: "df.sort_values(['pickup_borough', 'fare'], ascending=[True, False])" },
              { at: o3.at + 14, py: "  [['pickup_borough', 'fare']].head(3)" },
              { at: en(o3, 0.7), py: "df.nlargest(3, 'tip')[['fare', 'tip', 'distance']]" },
            ]}
            salida={[
              ...sal(["     pickup_borough   fare", "6053          Bronx  81.86", "6393          Bronx  71.20", "5840          Bronx  60.52"], en(o3, 0.42)),
            ]}
          />
        </div>
        <Lado top={T + 10} at={en(o3, 0.3)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
            <Chip bg={C.blue} size={26}>1.º distrito: A → Z</Chip>
            <Chip bg={C.coral} size={26}>2.º tarifa: mayor → menor</Chip>
          </div>
        </Lado>
        <Lado top={T + 300} at={en(o3, 0.75)}>
          <Grande v="top 3" k=".nlargest(): igual, en una línea" color={C.green} size={80} />
        </Lado>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Columnas calculadas

const Calculadas: React.FC<EscenaProps> = ({ lineas }) => {
  const [k1, k2, k3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Columnas nuevas con una cuenta" clave="nuevas" />
      <Fase desde={0} hasta={k3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={21}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(k1, 0.35), a: en(k1, 0.85) }}
            lineas={[
              { at: k1.at + 6, py: "df['propina_pct'] = df['tip'] / df['fare'] * 100" },
              { at: en(k1, 0.6), py: "df['propina_pct'].round(1).head(3).tolist()" },
              { at: k2.at + 4, py: "print(round(df[df['payment'] == 'credit card']['propina_pct'].mean(), 1))" },
              { at: en(k2, 0.3), py: "print(round(df[df['payment'] == 'cash']['propina_pct'].mean(), 1))" },
            ]}
            salida={[
              { t: "[30.7, 0.0, 31.5]", at: en(k1, 0.9) },
              { t: "23.8", at: en(k2, 0.25) },
              { t: "0.0", at: en(k2, 0.45) },
            ]}
          />
        </div>
        <Anotacion de={en(k1, 0.4)} a={en(k1, 0.88)} texto="toda la columna a la vez" x={punto(L, T, 21, 0, 48).x} y={punto(L, T, 21, 0, 0).y} />
        <div style={{ position: "absolute", left: L, top: 580, display: "flex", gap: 90, alignItems: "flex-start" }}>
          <Aparece at={en(k2, 0.27)}>
            <Grande v="23.8 %" k="con tarjeta" color={C.green} size={90} />
          </Aparece>
          <Aparece at={en(k2, 0.47)}>
            <Grande v="0.0 %" k="en efectivo: no se registra" color={C.purple} size={90} />
          </Aparece>
        </div>
      </Fase>
      <Fase desde={k3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={21}
            n={2}
            desde={k3.at}
            vivo
            foco={{ linea: 3, de: en(k3, 0.25), a: en(k3, 0.55) }}
            lineas={[
              { at: k3.at + 4, py: "df['pickup'] = pd.to_datetime(df['pickup'])" },
              { at: k3.at + 10, py: "df['dropoff'] = pd.to_datetime(df['dropoff'])" },
              { at: en(k3, 0.08), py: "df['minutos'] = (df['dropoff'] - df['pickup']).dt.total_seconds() / 60" },
              { at: en(k3, 0.22), py: "df['mph'] = df['distance'] / (df['minutos'] / 60)" },
              { at: en(k3, 0.36), py: "print(round(df['mph'].median(), 1), round(df['mph'].max(), 1))" },
            ]}
            salida={[{ t: "10.0 4834.3", at: en(k3, 0.45) }]}
          />
        </div>
        <Lado top={T + 30} at={en(k3, 0.47)}>
          <Grande v="10 mph" k="la mediana: normal" color={C.green} size={80} />
        </Lado>
        <Lado top={T + 220} at={en(k3, 0.6)}>
          <Grande v="4,834 mph" k="el máximo: imposible" color={C.purple} size={80} />
        </Lado>
        <div style={{ position: "absolute", left: L, top: 600, height: 60 }}>
          <Aparece at={en(k3, 0.75)}>
            <Chip bg={C.purple} size={28}>dividir entre casi 0 minutos inventa valores</Chip>
          </Aparece>
        </div>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Recodificar valores

const Recodificar: React.FC<EscenaProps> = ({ lineas }) => {
  const [e1, e2, e3] = lineas;
  const L = 120;
  const T = 220;
  const aviso = en(e3, 0.8);
  const tramos: [string, string, number][] = [
    ["corto", "1,696", 1],
    ["medio", "3,726", 4],
    ["largo", "960", 3],
  ];
  return (
    <>
      <Titulo texto="Recodificar: cambiar unos valores por otros" clave="Recodificar:" />
      <div style={{ position: "absolute", left: L, top: T }}>
        <Celda
          ancho={1180}
          size={21}
          desde={0}
          vivo
          foco={{ linea: 1, de: en(e1, 0.2), a: en(e1, 0.75) }}
          lineas={[
            { at: e1.at + 4, py: "import numpy as np" },
            { at: e1.at + 12, py: "df['pago'] = df['payment'].map({'credit card': 'tarjeta', 'cash': 'efectivo'})" },
            { at: e2.at + 4, py: "df['con_propina'] = np.where(df['tip'] > 0, 'sí', 'no')" },
            { at: e3.at + 4, py: "df['tramo'] = pd.cut(df['distance'], bins=[0, 1, 5, 40]," },
            { at: e3.at + 14, py: "                     labels=['corto', 'medio', 'largo'])" },
            { at: en(e3, 0.25), py: "df['tramo'].value_counts()" },
          ]}
          salida={sal(["medio    3726", "corto    1696", "largo     960"], en(e3, 0.4))}
        />
      </div>
      <Anotacion de={en(e1, 0.75)} a={e2.at} texto="fuera del dict → NaN" x={punto(L, T, 21, 1, 80).x} y={punto(L, T, 21, 1, 0).y} />
      <Lado top={T} at={e2.at + 4}>
        <Grande v="tarjeta 4,577" k="efectivo 1,812 · sin dato 44" color={C.green} size={52} />
      </Lado>
      <Lado top={T + 140} at={en(e2, 0.6)}>
        <Grande v="sí 4,122" k="no 2,311" color={C.blue} size={52} />
      </Lado>
      <div style={{ position: "absolute", left: 1330, top: T + 290 }}>
        <Aparece at={en(e3, 0.3)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 520 }}>
            <div style={{ display: "flex", gap: 8 }}>
              {tramos.map(([n, v, w]) => (
                <div key={n} style={{ flex: w, background: C.bg2, border: `3px solid ${C.yellow}`, borderRadius: 12, padding: "8px 10px", textAlign: "center" }}>
                  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: C.ink }}>{n}</div>
                  <div style={{ fontFamily: MONO, fontSize: 22, color: C.green }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.dim }}>0 | 1 | 5 | 40 millas</div>
          </div>
        </Aparece>
      </div>
      <div style={{ position: "absolute", left: L, top: 700, height: 60 }}>
        <Aparece at={en(e3, 0.6)}>
          <Chip bg={C.purple} size={26}>51 con distancia 0 quedan fuera: (0, 1] no incluye el 0</Chip>
        </Aparece>
      </div>
      <Sequence from={aviso} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 330 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Varias categorías a la vez">
          <Fijo texto="ventas[ventas['categoria']" size={20} />
          <Fijo texto="  .isin(['bebida', 'lácteo'])]" size={20} />
          <Res>4 productos</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Laboratorio" dato="Lecturas de 20 a 30 °C">
          <Fijo texto="print(temp.between(20, 30).sum())" size={20} />
          <Res>2</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Gastos" dato="Del más grande al más chico">
          <Fijo texto="gastos.sort_values('monto'," size={20} />
          <Fijo texto="  ascending=False)" size={20} />
          <Res>renta primero</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  return (
    <>
      <PlusDatos />
      <div style={{ position: "absolute", left: 200, top: 220 }}>
        <Celda
          ancho={1100}
          size={24}
          desde={0}
          vivo
          lineas={[
            { at: en(p1, 0.5), py: "t = df[df['payment'] == 'credit card'].copy()" },
            { at: p2.at + 6, py: "t['propina_alta'] = (t['propina_pct'] >= 25).astype(int)" },
            { at: en(p2, 0.45), py: "print(t['propina_alta'].mean().round(3))" },
          ]}
          salida={[{ t: "0.543", at: en(p2, 0.7) }]}
        />
      </div>
      <div style={{ position: "absolute", left: 200, top: 540, display: "flex", gap: 16, height: 60 }}>
        <Aparece at={en(p1, 0.6)}>
          <Chip bg={C.blue} size={28}>1 · filtrar: solo tarjeta</Chip>
        </Aparece>
        <Aparece at={en(p2, 0.2)}>
          <Chip bg={C.coral} size={28}>2 · crear lo que el modelo predice</Chip>
        </Aparece>
      </div>
      <div style={{ position: "absolute", left: 1360, top: 260 }}>
        <Aparece at={en(p2, 0.75)}>
          <Grande v="54 %" k="de los viajes son 1" color={C.green} size={110} />
          <div style={{ fontFamily: MONO, fontSize: 22, color: C.dim, marginTop: 12 }}>2,485 de 4,577</div>
        </Aparece>
      </div>
      <Nota>{FUENTE}</Nota>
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
        pista="Pista: combina ==, .isin() y .between() con & · escribe tus respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={30}>Tarjeta · Manhattan o Brooklyn · tarifa entre 10 y 20:</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Cuántos viajes son?</Mono>
            <Mono size={34}>2) ¿Su propina_pct promedio? (1 decimal)</Mono>
            <Mono size={34}>3) ¿De qué zona salió el de mayor porcentaje?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["& | ~ siempre con paréntesis", ".isin() listas · .between() rangos", "sort_values · map · where · cut"]}
      />
    </>
  );
};

const CierreI03: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.55);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <LogoPandas alto={260} />
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Chip bg={MAGENTA} color={C.ink}>
              SIGUIENTE
            </Chip>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink, lineHeight: 1.1 }}>
              Pandas intermedio
              <br />
              <span style={{ color: C.green, fontSize: 40 }}>seguimos con datos reales</span>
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

export const I03 = leerGuion(guion);

export const I03Filtrar: React.FC = () => (
  <VideoLargo
    guion={I03}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      combinar: Combinar,
      listas: Listas,
      ordenar: Ordenar,
      calculadas: Calculadas,
      recodificar: Recodificar,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreI03,
    }}
  />
);
