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
import guion from "../guiones/i04-agrupar.json";
import { IntroPandas } from "./IntroPandas";

// Intro 3D del logo, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPandas nivel="intermedio" />;

// Pandas intermedio · Video 4 · Agrupar y tablas resumen (Plantilla A, ESTILO 2, LEY de apertura: trampa → solución < 0:15).
// Datos reales: viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data). Salidas reales de pandas 3.0.5.
// Escena 3D «entender» con el look de cine: 641 cubos (1 = 10 viajes) → dividir por distrito → aplicar (promedio) → combinar.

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


// Distritos en el orden de groupby (alfabético), con cifras reales de pandas 3.0.5.
const DIST = ["Bronx", "Brooklyn", "Manhattan", "Queens"];
const PROP = [0.15, 0.97, 1.94, 3.04];
const COLD = [C.coral, C.yellow, C.blue, C.green];

// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en pantalla ≈ 0:10)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2, g3] = lineas;
  const sol = g2.at + 10;
  const corre = sol + 36;
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Celda
          ancho={1120}
          size={26}
          desde={-30}
          lineas={[{ at: -60, py: "df.groupby('pickup_borough').mean()" }]}
          salida={[{ t: "TypeError: dtype 'str' does not support operation 'mean'", at: -60 }]}
        />
      </div>
      <div style={{ position: "absolute", left: 120, top: 360 }}>
        <Celda
          ancho={1120}
          size={26}
          n={2}
          desde={sol}
          vivo
          foco={{ linea: 0, de: sol + 12, a: g3.at }}
          lineas={[{ at: sol + 2, py: "df.groupby('pickup_borough')['tip'].mean().round(2)" }]}
          salida={sal(["pickup_borough", "Bronx        0.15", "Brooklyn     0.97", "Manhattan    1.94", "Queens       3.04"], corre, 2)}
        />
      </div>
      <Anotacion de={sol + 14} a={g3.at} texto="elige la columna" x={punto(120, 360, 26, 0, 35).x} y={punto(120, 360, 26, 0, 0).y} />
      <Lado top={140} at={0}>
        <Grande v="¿?" k="propina promedio por distrito" color={C.purple} size={96} />
      </Lado>
      <div style={{ position: "absolute", left: 1330, top: 380 }}>
        <Aparece at={corre + 8}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[3, 2, 1, 0].map((i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 150, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink, textAlign: "right" }}>{DIST[i]}</div>
                <div style={{ width: Math.max(10, (PROP[i] / 3.04) * 300), height: 34, borderRadius: 8, background: i === 3 ? C.green : "#5a6b8c" }} />
                <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: i === 3 ? C.green : C.ink }}>{PROP[i].toFixed(2)}</div>
              </div>
            ))}
          </div>
        </Aparece>
      </div>
      <div style={{ position: "absolute", left: 1330, top: 640 }}>
        <TeclaEjecutar at={corre} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 730, height: 60 }}>
        <Aparece at={g3.at}>
          <div style={{ display: "flex", gap: 14 }}>
            <Chip bg={C.blue} size={26}>agrupar</Chip>
            <Chip bg={C.coral} size={26}>agg con nombre</Chip>
            <Chip bg={C.yellow} size={26}>varias columnas</Chip>
            <Chip bg={C.green} size={26}>contar</Chip>
            <Chip bg={C.purple} size={26}>tablas dinámicas</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Entender la agrupación (3D con look de cine)

// 1 cubo = 10 viajes: groupby('pickup_borough').size() = 99 · 383 · 5268 · 657 → 10 · 38 · 527 · 66 cubos.
const CUBOS = [10, 38, 527, 66];
const NCUBOS = CUBOS.reduce((a, b) => a + b, 0);
const AW = 1920;
const AH = 790;
const GX = [-13.5, -4.5, 4.5, 13.5];
const LADO = 8;
const PASO_C = 0.62;
const SOL_AGR = new THREE.Vector3(SOL_DORADO.x * 0.7 + 0.9, SOL_DORADO.y + 0.05, SOL_DORADO.z).normalize();

const VS_A = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG;
attribute float aG;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position; vG = aG;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_A = /* glsl */ `
${ATMOSFERA}
uniform float uMix; uniform float uTorre;
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG;
vec3 grupo(float g){
  if (g < 0.5) return vec3(1.0, 0.36, 0.30);
  if (g < 1.5) return vec3(1.0, 0.78, 0.20);
  if (g < 2.5) return vec3(0.25, 0.55, 1.0);
  return vec3(0.20, 0.85, 0.42);
}
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.25) / 1.25, 0.0, 1.0);
  vec3 amb = vec3(0.22, 0.30, 0.50) * (0.5 + 0.5 * n.y);
  vec3 alb = mix(vec3(0.62, 0.66, 0.74), grupo(vG), uMix);
  vec3 col = alb * (amb * 0.8 + uSunCol * wrap * 1.15);
  float top = step(0.5, n.y);
  float canto = uTorre * (smoothstep(0.93, 1.0, vL.y) * 1.3 + top * 0.9);
  col += grupo(vG) * canto;
  col += uSunCol * pow(1.0 - abs(dot(n, normalize(cameraPosition - vWp))), 3.0) * 0.3;
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const VS_BASE = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position; vG = 0.0;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_BASE = /* glsl */ `
${ATMOSFERA}
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.2) / 1.2, 0.0, 1.0);
  vec3 col = vec3(0.15, 0.16, 0.2) * (vec3(0.25, 0.32, 0.5) * 0.5 + uSunCol * wrap * 1.2);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

/** Pseudoaleatorio con semilla (las posiciones revueltas son siempre las mismas). */
const azar = (s: number) => {
  let x = s >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
};

const Agrupar3D: React.FC<{ frame: number; dur: number; tDiv: number; tApl: number; tCom: number; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, dur, tDiv, tApl, tCom, etiquetas }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_AGR, undefined, 0.0016), []);
  const datos = useMemo(() => {
    const r = azar(5);
    const grupo: number[] = [];
    CUBOS.forEach((n, g) => {
      for (let i = 0; i < n; i++) grupo.push(g);
    });
    // revueltos: el orden de los grupos se mezcla
    for (let i = grupo.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [grupo[i], grupo[j]] = [grupo[j], grupo[i]];
    }
    const cuenta = [0, 0, 0, 0];
    const ini: THREE.Vector3[] = [];
    const pila: THREE.Vector3[] = [];
    grupo.forEach((g, i) => {
      // montón revuelto: un rectángulo bajo, irregular
      ini.push(new THREE.Vector3((r() - 0.5) * 34, 0.5 + Math.floor(r() * 3) * PASO_C + r() * 0.2, (r() - 0.5) * 6));
      const k = cuenta[g]++;
      const capa = Math.floor(k / (LADO * LADO));
      const resto = k % (LADO * LADO);
      pila.push(new THREE.Vector3(GX[g] + ((resto % LADO) - (LADO - 1) / 2) * PASO_C, 0.5 + capa * PASO_C, (Math.floor(resto / LADO) - (LADO - 1) / 2) * PASO_C));
      void i;
    });
    return { grupo, ini, pila, rot: grupo.map(() => [r() * 6, r() * 6, r() * 6]) };
  }, []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const uC = { ...comun, uMix: { value: 0 }, uTorre: { value: 0 } };
    const geo = new THREE.BoxGeometry(0.52, 0.52, 0.52);
    geo.setAttribute("aG", new THREE.InstancedBufferAttribute(new Float32Array(datos.grupo), 1));
    const cubos = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ vertexShader: VS_A, fragmentShader: FS_A, uniforms: uC }), NCUBOS);
    cubos.frustumCulled = false;
    escena.add(cubos);
    const uT = { ...comun, uMix: { value: 1 }, uTorre: { value: 1 } };
    const gT = new THREE.BoxGeometry(3.2, 1, 3.2);
    gT.translate(0, 0.5, 0);
    gT.setAttribute("aG", new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2, 3]), 1));
    const torres = new THREE.InstancedMesh(gT, new THREE.ShaderMaterial({ vertexShader: VS_A, fragmentShader: FS_A, uniforms: uT }), 4);
    torres.frustumCulled = false;
    escena.add(torres);
    const gBase = new THREE.BoxGeometry(38, 0.6, 9);
    const base = new THREE.Mesh(gBase, new THREE.ShaderMaterial({ vertexShader: VS_BASE, fragmentShader: FS_BASE, uniforms: comun }));
    base.position.set(0, -0.05, 0);
    escena.add(base);
    return { escena, uMar, uC, cubos, torres, liberar: () => [geo, gT, gBase].forEach((g) => g.dispose()) };
  }, [comun, datos]);
  const post = useMemo(() => crearPostCine(AW, AH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const suave = (x: number) => x * x * (3 - 2 * x);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i < NCUBOS; i++) {
      const g = datos.grupo[i];
      const dl = (i % 37) * 0.012;
      const u = interpolate(T, [tDiv + dl, tDiv + 1.6 + dl], [0, 1], { ...clamp, easing: suave });
      // aplicar: cada cubo cae dentro de la torre de su grupo y se encoge
      const v = interpolate(T, [tApl + dl * 0.5, tApl + 1.1 + dl * 0.5], [0, 1], { ...clamp, easing: suave });
      p.copy(datos.ini[i]).lerp(datos.pila[i], u);
      p.y += Math.sin(u * Math.PI) * 2.2;
      p.lerp(new THREE.Vector3(GX[g], 0.6, 0), v);
      const r = datos.rot[i];
      e.set(r[0] * (1 - u), r[1] * (1 - u), r[2] * (1 - u));
      q.setFromEuler(e);
      s.setScalar(1 - v);
      m.compose(p, q, s);
      mundo.cubos.setMatrixAt(i, m);
    }
    mundo.cubos.instanceMatrix.needsUpdate = true;
    mundo.uC.uMix.value = interpolate(T, [tDiv, tDiv + 1.2], [0, 1], clamp);
    for (let g = 0; g < 4; g++) {
      const h = interpolate(T, [tApl + 0.5, tApl + 1.6], [0, (PROP[g] / 3.04) * 8.5], { ...clamp, easing: suave });
      m.makeScale(1, Math.max(h, 0.0001), 1).setPosition(GX[g], 0.25, 0);
      mundo.torres.setMatrixAt(g, m);
    }
    mundo.torres.instanceMatrix.needsUpdate = true;
    const cam = camera as THREE.PerspectiveCamera;
    const k = interpolate(T, [0, tCom], [0, 1], { ...clamp, easing: suave });
    const pos = new THREE.Vector3(-1 + k * 1, 9.5 - k * 2.5, 28 - k * 1);
    const mira = new THREE.Vector3(0, 1.6 + k * 2.0, 0);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.04;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 38;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = AW / AH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    void dur;
    // etiquetas HTML pegadas al pie de cada torre (proyección de la cámara de este cuadro)
    for (let g = 0; g < 4; g++) {
      const el = etiquetas.current[g];
      if (!el) continue;
      const v3 = new THREE.Vector3(GX[g], -0.2, 2.2).project(cam);
      el.style.left = `${((v3.x + 1) / 2) * AW - 110}px`;
      el.style.top = `${((1 - v3.y) / 2) * AH + 100}px`;
    }
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 6], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Paso: React.FC<{ texto: string; on: number; color: string }> = ({ texto, on, color }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: on > 0.5 ? "#0b1020" : C.dim, background: on > 0.5 ? color : "#0b1020cc", padding: "6px 18px", borderRadius: 12, opacity: 0.55 + on * 0.45 }}>{texto}</div>
);

const Entender: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [a1, a2, a3] = lineas;
  const L = 120;
  const T = 220;
  const dur = a1.frames / fps + 0.4;
  const tDiv = 1.0;
  const tApl = dur * 0.5;
  const tCom = dur * 0.8;
  const t = (frame - a1.at) / fps;
  const on = (x: number) => (t >= x ? 1 : 0);
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  return (
    <>
      <Fase desde={0} hasta={a2.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: AW, height: AH }}>
          <ThreeCanvas width={AW} height={AH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 38, near: 0.3, far: 4000 }}>
            <Agrupar3D frame={frame} dur={dur} tDiv={a1.at / fps + tDiv} tApl={a1.at / fps + tApl} tCom={a1.at / fps + tCom} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", left: 64, top: 124, display: "flex", gap: 12, alignItems: "center" }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>6,407 viajes · 1 cubo = 10 viajes</Chip>
        </div>
        <div style={{ position: "absolute", left: 64, top: 186, display: "flex", gap: 10, alignItems: "center" }}>
          <Paso texto="dividir" on={on(tDiv)} color={C.blue} />
          <div style={{ color: C.dim, fontFamily: FONT, fontSize: 30 }}>→</div>
          <Paso texto="aplicar" on={on(tApl)} color={C.coral} />
          <div style={{ color: C.dim, fontFamily: FONT, fontSize: 30 }}>→</div>
          <Paso texto="combinar" on={on(tCom)} color={C.green} />
        </div>
        <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>Datos: NYC TLC · marzo de 2019</div>
        <div style={{ position: "absolute", inset: 0, opacity: interpolate(t, [tCom, tCom + 0.4], [0, 1], clamp) }}>
          {DIST.map((d, g) => (
            <div key={d} ref={(el) => { etiquetas.current[g] = el; }} style={{ position: "absolute", width: 220, textAlign: "center" }}>
              <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#0b1020", background: COLD[g], padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap" }}>
                {d} {PROP[g].toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </Fase>
      <Fase desde={a2.at} hasta={a3.at}>
        <Titulo texto="groupby solo no calcula nada" clave="nada" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={24}
            desde={a2.at}
            vivo
            foco={{ linea: 2, de: en(a2, 0.5), a: en(a2, 0.85) }}
            lineas={[
              { at: a2.at + 6, py: "g = df.groupby('payment')" },
              { at: en(a2, 0.15), py: "print(type(g).__name__)" },
              { at: en(a2, 0.45), py: "g['fare'].mean().round(2)" },
            ]}
            salida={[
              { t: "DataFrameGroupBy", at: en(a2, 0.25) },
              ...sal(["payment", "cash           11.59", "credit card    13.69", "Name: fare, dtype: float64"], en(a2, 0.68), 2),
            ]}
          />
        </div>
        <Lado top={T + 20} at={en(a2, 0.27)}>
          <Grande v="los grupos" k="listos, sin calcular" color={C.yellow} size={64} />
        </Lado>
        <Lado top={T + 200} at={en(a2, 0.72)}>
          <Grande v="11.59 · 13.69" k="efectivo · tarjeta" color={C.green} size={64} />
        </Lado>
      </Fase>
      <Fase desde={a3.at}>
        <Titulo texto="Ojo: groupby descarta los vacíos" clave="vacíos" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={24}
            n={2}
            desde={a3.at}
            vivo
            foco={{ linea: 0, de: en(a3, 0.5), a: en(a3, 0.95) }}
            lineas={[{ at: a3.at + 6, py: "df.groupby('pickup_borough', dropna=False).size()" }]}
            salida={sal(["pickup_borough", "Bronx          99", "Brooklyn      383", "Manhattan    5268", "Queens        657", "NaN            26", "dtype: int64"], en(a3, 0.55), 2)}
          />
        </div>
        <Anotacion de={en(a3, 0.55)} a={en(a3, 1)} texto="dropna=False" x={punto(L, T, 24, 0, 47).x} y={punto(L, T, 24, 0, 0).y} />
        <Lado top={T + 220} at={en(a3, 0.3)}>
          <Grande v="26 viajes" k="sin distrito: groupby los quita" color={C.purple} size={80} />
        </Lado>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Resúmenes con nombre

const Nombrar: React.FC<EscenaProps> = ({ lineas }) => {
  const [n1, n2, n3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Ponle nombre a cada resumen" clave="nombre" />
      <Fase desde={0} hasta={n3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={22}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(n1, 0.45), a: en(n1, 0.98) }}
            lineas={[
              { at: n1.at + 6, py: "df.groupby('pickup_borough').agg(" },
              { at: en(n1, 0.2), py: "    viajes=('fare', 'size')," },
              { at: en(n1, 0.35), py: "    tarifa=('fare', 'mean')," },
              { at: en(n1, 0.5), py: "    propina=('tip', 'mean')," },
              { at: en(n1, 0.65), py: "    millas=('distance', 'median')," },
              { at: en(n1, 0.8), py: ").round(2)" },
            ]}
            salida={sal(
              ["                viajes  tarifa  propina  millas", "pickup_borough", "Bronx               99   21.00     0.15     4.0", "Brooklyn           383   16.52     0.97     2.6", "Manhattan         5268   11.15     1.94     1.5", "Queens             657   24.93     3.04     6.1"],
              n2.at + 2,
              2
            )}
          />
        </div>
        <Anotacion de={en(n1, 0.5)} a={n2.at} texto="nombre = (columna, función)" x={punto(L, T, 22, 1, 29).x} y={punto(L, T, 22, 1, 0).y} />
        <Lado left={1260} top={T + 40} at={en(n2, 0.2)}>
          <Grande v="Queens" k="6.1 millas · 24.93 dólares" color={C.green} size={84} />
        </Lado>
        <div style={{ position: "absolute", left: 1260, top: T + 250 }}>
          <Aparece at={en(n2, 0.65)}>
            <div style={{ background: C.bg2, border: `3px solid ${C.green}`, borderRadius: 18, padding: "18px 24px", width: 520 }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.ink }}>45 %</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink }}>de sus viajes salen de JFK o LaGuardia</div>
              <div style={{ fontFamily: MONO, fontSize: 20, color: C.dim, marginTop: 6 }}>297 de 657</div>
            </div>
          </Aparece>
        </div>
      </Fase>
      <Fase desde={n3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1240}
            size={22}
            n={2}
            desde={n3.at}
            vivo
            lineas={[{ at: n3.at + 6, py: "df.groupby('color')['fare'].agg(['mean', 'median', 'max']).round(2)" }]}
            salida={sal(["         mean  median    max", "color", "green   14.04     9.5  150.0", "yellow  12.92     9.5  150.0"], en(n3, 0.3), 2)}
          />
        </div>
        <div style={{ position: "absolute", left: L, top: 560, display: "flex", gap: 16, height: 60 }}>
          <Aparece at={en(n3, 0.4)}>
            <Chip bg={C.purple} size={26}>nombres genéricos: mean, median, max</Chip>
          </Aparece>
          <Aparece at={en(n3, 0.7)}>
            <Chip bg={C.green} size={26}>con nombre: tabla lista para un reporte</Chip>
          </Aparece>
        </div>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Varias columnas

const Varias: React.FC<EscenaProps> = ({ lineas }) => {
  const [v1, v2, v3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Agrupa por varias columnas" clave="varias" />
      <Fase desde={0} hasta={v2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={21}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(v1, 0.15), a: en(v1, 0.6) }}
            lineas={[
              { at: v1.at + 6, py: "m = df.groupby(['pickup_borough', 'payment'])['tip'].mean().round(2)" },
              { at: en(v1, 0.4), py: "m" },
            ]}
            salida={sal(
              ["pickup_borough  payment", "Bronx           cash           0.00", "                credit card    0.20", "Brooklyn        cash           0.00", "                credit card    1.42", "Manhattan       cash           0.00", "                credit card    2.66", "Queens          cash           0.00", "                credit card    5.21"],
              en(v1, 0.55),
              2
            )}
          />
        </div>
        <Anotacion de={en(v1, 0.2)} a={v2.at} texto="una lista de columnas" x={punto(L, T, 21, 0, 68).x} y={punto(L, T, 21, 0, 0).y} />
        <Lado left={1320} top={T + 160} at={en(v1, 0.7)}>
          <Grande v="2 niveles" k="una fila por combinación" color={C.yellow} size={72} />
        </Lado>
      </Fase>
      <Fase desde={v2.at} hasta={v3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={24}
            n={3}
            desde={v2.at}
            vivo
            lineas={[{ at: v2.at + 6, py: "m.unstack()" }]}
            salida={sal(["payment         cash  credit card", "pickup_borough", "Bronx            0.0         0.20", "Brooklyn         0.0         1.42", "Manhattan        0.0         2.66", "Queens           0.0         5.21"], en(v2, 0.2), 2)}
          />
        </div>
        <Lado left={1320} top={T + 20} at={en(v2, 0.75)}>
          <Grande v="5.21" k="Queens con tarjeta" color={C.green} size={96} />
        </Lado>
        <div style={{ position: "absolute", left: L, top: 640, height: 60 }}>
          <Aparece at={en(v2, 0.4)}>
            <Chip bg={C.purple} size={26}>cash = 0: la TLC solo registra propinas con tarjeta</Chip>
          </Aparece>
        </div>
      </Fase>
      <Fase desde={v3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1240}
            size={22}
            n={4}
            desde={v3.at}
            vivo
            foco={{ linea: 0, de: en(v3, 0.3), a: en(v3, 0.7) }}
            lineas={[{ at: v3.at + 6, py: "df.groupby(['color', 'payment'], as_index=False)['fare'].mean().round(2)" }]}
            salida={sal(["    color      payment   fare", "0   green         cash   9.99", "1   green  credit card  16.94", "2  yellow         cash  12.05", "3  yellow  credit card  13.23"], en(v3, 0.45), 2)}
          />
        </div>
        <div style={{ position: "absolute", left: L, top: 600, height: 60 }}>
          <Aparece at={en(v3, 0.6)}>
            <Chip bg={C.blue} size={26}>columnas normales, no índice</Chip>
          </Aparece>
        </div>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Contar por grupo

const Contar: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="¿size o count?" clave="count?" />
      <Fase desde={0} hasta={t2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={20}
            desde={0}
            vivo
            lineas={[
              { at: t1.at + 6, py: "print(df.groupby('pickup_borough').size())" },
              { at: en(t1, 0.45), py: "print(df.groupby('pickup_borough')['payment'].count())" },
            ]}
            salida={[
              ...sal(["pickup_borough", "Bronx          99", "Brooklyn      383", "Manhattan    5268", "Queens        657", "dtype: int64"], en(t1, 0.3), 2),
              ...sal(["pickup_borough", "Bronx          99", "Brooklyn      380", "Manhattan    5236", "Queens        649", "Name: payment, dtype: int64"], en(t1, 0.7), 2),
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 1260, top: T + 30, display: "flex", gap: 60 }}>
          <Aparece at={en(t1, 0.32)}>
            <Grande v="383" k=".size(): filas" color={C.blue} size={96} />
          </Aparece>
          <Aparece at={en(t1, 0.72)}>
            <Grande v="380" k=".count(): sin vacíos" color={C.green} size={96} />
          </Aparece>
        </div>
        <Lado left={1260} top={T + 220} at={en(t1, 0.8)}>
          <Chip bg={C.purple} size={28}>Brooklyn: 3 sin forma de pago</Chip>
        </Lado>
      </Fase>
      <Fase desde={t2.at} hasta={t3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={22}
            n={2}
            desde={t2.at}
            vivo
            lineas={[{ at: t2.at + 6, py: "df.groupby('pickup_borough')['dropoff_zone'].nunique()" }]}
            salida={sal(["pickup_borough", "Bronx         53", "Brooklyn     107", "Manhattan    153", "Queens       144", "Name: dropoff_zone, dtype: int64"], en(t2, 0.4), 2)}
          />
        </div>
        <Lado left={1260} top={T + 30} at={en(t2, 0.6)}>
          <Grande v="153" k="zonas de destino desde Manhattan" color={C.green} size={96} />
        </Lado>
      </Fase>
      <Fase desde={t3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={22}
            n={3}
            desde={t3.at}
            vivo
            foco={{ linea: 0, de: en(t3, 0.3), a: en(t3, 0.6) }}
            lineas={[{ at: t3.at + 6, py: "df.groupby('color')['payment'].value_counts(normalize=True).round(3)" }]}
            salida={sal(["color   payment", "green   credit card    0.591", "        cash           0.409", "yellow  credit card    0.739", "        cash           0.261", "Name: proportion, dtype: float64"], en(t3, 0.4), 2)}
          />
        </div>
        <div style={{ position: "absolute", left: 1260, top: T + 30 }}>
          <Aparece at={en(t3, 0.6)}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 520 }}>
              {[
                ["verdes", 59.1, C.green],
                ["amarillos", 73.9, C.yellow],
              ].map(([n, v, col]) => (
                <div key={n as string}>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink, marginBottom: 6 }}>
                    {n} · <span style={{ color: col as string }}>{(v as number).toFixed(1)} % tarjeta</span>
                  </div>
                  <div style={{ display: "flex", height: 40, borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ width: `${v}%`, background: col as string }} />
                    <div style={{ flex: 1, background: "#3a4560" }} />
                  </div>
                </div>
              ))}
              <div style={{ fontFamily: MONO, fontSize: 20, color: C.dim }}>gris = efectivo</div>
            </div>
          </Aparece>
        </div>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Tablas dinámicas

const Pivote: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2, p3] = lineas;
  const L = 120;
  const T = 220;
  const aviso = en(p3, 0.62);
  const filas: [string, number, number, number][] = [
    ["Bronx", 83, 16, 99],
    ["Brooklyn", 313, 70, 383],
    ["Manhattan", 294, 4974, 5268],
    ["Queens", 288, 369, 657],
  ];
  const calor = (v: number) => `rgba(231, 4, 136, ${0.15 + 0.75 * Math.sqrt(v / 4974)})`;
  return (
    <>
      <Titulo texto="Tablas dinámicas con pivot_table" clave="pivot_table" />
      <Fase desde={0} hasta={p3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={22}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(p1, 0.15), a: en(p1, 0.75) }}
            lineas={[
              { at: p1.at + 6, py: "df.pivot_table(index='pickup_borough', columns='color'," },
              { at: en(p1, 0.35), py: "               values='fare', aggfunc='count', margins=True)" },
            ]}
            salida={sal(["color           green  yellow   All", "pickup_borough", "Bronx              83      16    99", "Brooklyn          313      70   383", "Manhattan         294    4974  5268", "Queens            288     369   657", "All               978    5429  6407"], en(p1, 0.85), 2)}
          />
        </div>
        <Anotacion de={en(p1, 0.8)} a={p2.at} texto="margins=True → totales" x={punto(L, T, 22, 1, 61).x - 40} y={punto(L, T, 22, 1, 0).y} />
        <div style={{ position: "absolute", left: 1240, top: T + 10 }}>
          <Aparece at={p2.at}>
            <div style={{ display: "grid", gridTemplateColumns: "180px 130px 130px", gap: 6, fontFamily: MONO, fontSize: 24 }}>
              <div />
              <div style={{ color: C.green, fontWeight: 700, textAlign: "center" }}>verde</div>
              <div style={{ color: C.yellow, fontWeight: 700, textAlign: "center" }}>amarillo</div>
              {filas.map(([d, v, a]) => (
                <React.Fragment key={d}>
                  <div style={{ color: C.ink, fontFamily: FONT, fontWeight: 800, padding: "10px 0" }}>{d}</div>
                  <div style={{ background: calor(v), color: C.ink, textAlign: "center", padding: "10px 0", borderRadius: 8, outline: v > a ? `3px solid ${C.green}` : "none" }}>{v.toLocaleString("en-US")}</div>
                  <div style={{ background: calor(a), color: C.ink, textAlign: "center", padding: "10px 0", borderRadius: 8, outline: a > v ? `3px solid ${C.yellow}` : "none" }}>{a.toLocaleString("en-US")}</div>
                </React.Fragment>
              ))}
            </div>
          </Aparece>
        </div>
        <div style={{ position: "absolute", left: 1240, top: T + 340, width: 520, height: 120 }}>
          <Aparece at={en(p2, 0.55)}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink, lineHeight: 1.3 }}>
              Los <span style={{ color: C.green }}>verdes</span> ganan fuera del centro: Bronx y Brooklyn
            </div>
          </Aparece>
        </div>
      </Fase>
      <Fase desde={p3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1040}
            size={22}
            n={2}
            desde={p3.at}
            vivo
            foco={{ linea: 1, de: en(p3, 0.08), a: en(p3, 0.35) }}
            lineas={[
              { at: p3.at + 4, py: "df.pivot_table(index='pickup_borough', columns='color'," },
              { at: p3.at + 12, py: "               values='fare', aggfunc='median')" },
            ]}
            salida={sal(["color           green  yellow", "pickup_borough", "Bronx           15.33   27.25", "Brooklyn        11.50   14.75", "Manhattan        8.00    8.50", "Queens           9.00   32.00"], en(p3, 0.2), 2)}
          />
        </div>
        <Lado left={1240} top={T + 30} at={en(p3, 0.3)}>
          <Grande v="32.00" k="mediana: amarillo desde Queens" color={C.green} size={96} />
        </Lado>
      </Fase>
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
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Ventas por sucursal">
          <Fijo texto="ventas.groupby('sucursal')" size={20} />
          <Fijo texto="  ['monto'].sum()" size={20} />
          <Res>Centro 350 · Norte 170</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Laboratorio" dato="Mínimo y máximo por sensor">
          <Fijo texto="lecturas.groupby('sensor')" size={20} />
          <Fijo texto="  ['temp'].agg(['min', 'max'])" size={20} />
          <Res>A 21.5–23.1 · B 18.4–19.0</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Gastos" dato="Mes × categoría">
          <Fijo texto="gastos.pivot_table(" size={20} />
          <Fijo texto="  index='mes'," size={20} />
          <Fijo texto="  columns='categoria'," size={20} />
          <Fijo texto="  values='monto'," size={20} />
          <Fijo texto="  aggfunc='sum')" size={20} />
          <Res>feb: comida 370</Res>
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
      <div style={{ position: "absolute", left: 160, top: 220 }}>
        <Celda
          ancho={1140}
          size={22}
          desde={0}
          vivo
          foco={{ linea: 0, de: en(p1, 0.4), a: en(p1, 0.95) }}
          lineas={[
            { at: en(p1, 0.25), py: "df['prom_distrito'] = df.groupby('pickup_borough')['tip'].transform('mean')" },
            { at: en(p1, 0.6), py: "df[['pickup_borough', 'tip', 'prom_distrito']].head(3).round(2)" },
          ]}
          salida={sal(["  pickup_borough   tip  prom_distrito", "0      Manhattan  2.15           1.94", "1      Manhattan  0.00           1.94", "2      Manhattan  2.36           1.94"], en(p1, 0.85), 2)}
        />
      </div>
      <Anotacion de={en(p1, 0.5)} a={p2.at} texto="un valor por fila" x={punto(160, 220, 22, 0, 75).x - 60} y={punto(160, 220, 22, 0, 0).y} />
      <div style={{ position: "absolute", left: 160, top: 600, display: "flex", gap: 16, height: 60 }}>
        <Aparece at={en(p1, 0.3)}>
          <Chip bg={C.blue} size={28}>groupby resume</Chip>
        </Aparece>
        <Aparece at={en(p1, 0.7)}>
          <Chip bg={C.coral} size={28}>transform devuelve una columna</Chip>
        </Aparece>
      </div>
      <div style={{ position: "absolute", left: 1400, top: 270 }}>
        <Aparece at={en(p2, 0.35)}>
          <Grande v="2,918" k="viajes arriba del promedio de su distrito" color={C.green} size={110} />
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
        pista="Pista: agrupa por dos columnas con agg y ordena · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={30}>Solo tarjeta · agrupa por color y distrito (viajes y propina):</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Qué combinación deja más propina?</Mono>
            <Mono size={34}>2) ¿De cuánto es? (2 decimales)</Mono>
            <Mono size={34}>3) ¿Cuántos viajes tiene?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["dividir → aplicar → combinar", "agg con nombre · size vs count", "pivot_table = filas × columnas"]}
      />
    </>
  );
};

const CierreI04: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.5);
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

export const I04 = leerGuion(guion);

export const I04Agrupar: React.FC = () => (
  <VideoLargo
    guion={I04}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      entender: Entender,
      nombrar: Nombrar,
      varias: Varias,
      contar: Contar,
      pivote: Pivote,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreI04,
    }}
  />
);
