import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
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
import guion from "../guiones/i05-combinar.json";
import { IntroPandas } from "./IntroPandas";

// Intro 3D del logo, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPandas nivel="intermedio" />;

// Pandas intermedio · Video 5 (último) · Combinar tablas (Plantilla A, ESTILO 2, LEY de apertura: trampa → solución < 0:15).
// Datos reales: viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data). Salidas reales de pandas 3.0.5.
// Escena 3D «unir» con el look de cine: cada viaje lanza un hilo de luz hacia su zona y se trae el distrito.

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: viajes de taxi de NYC, marzo de 2019 · NYC Taxi & Limousine Commission (copia de seaborn-data)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const sal = (ts: string[], at: number, paso = 3) => ts.map((t, i) => ({ t, at: at + i * paso }));

/** Punto (x, y) del final del carácter `n` de la línea `i` de una Celda en (L, T) con tamaño `s` (con foco ×1.05). */
const punto = (L: number, T: number, s: number, i: number, n: number, foco = true) => {
  const k = foco ? 1.05 : 1;
  return { x: L + (159 + 0.6 * s * n) * k + 8, y: T + 79 + s * 1.55 * (i + 0.5) };
};

const Titulo: React.FC<{ texto: string; clave: string }> = ({ texto, clave }) => (
  <div style={{ position: "absolute", left: 120, top: 108 }}>
    <TituloCinetico texto={texto} clave={clave} size={56} />
  </div>
);

const Grande: React.FC<{ v: string; k: string; color: string; size?: number }> = ({ v, k, color, size = 110 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap" }}>{v}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink, maxWidth: 520 }}>{k}</div>
  </div>
);

const Lado: React.FC<{ top: number; at: number; left?: number; children: React.ReactNode }> = ({ top, at, left = 1340, children }) => (
  <div style={{ position: "absolute", left, top }}>
    <Aparece at={at}>{children}</Aparece>
  </div>
);

/** Tablita de datos (azul): nombre y número de filas. */
const TablaMini: React.FC<{ nombre: string; filas: string; color?: string }> = ({ nombre, filas, color = C.blue }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#0b1020cc", border: `3px solid ${color}`, borderRadius: 14, padding: "8px 18px" }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 14px)", gap: 3 }}>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ width: 14, height: 10, borderRadius: 2, background: i < 3 ? color : `${color}66` }} />
      ))}
    </div>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.ink }}>{nombre}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color }}>{filas}</div>
  </div>
);

// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en pantalla ≈ 0:13)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2, g3] = lineas;
  const sol = g2.at + 8;
  const corre = sol + 40;
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Celda
          ancho={1160}
          size={24}
          desde={-30}
          lineas={[
            { at: -60, py: "m = viajes.merge(zonas, left_on='dropoff_zone', right_on='zona')" },
            { at: -60, py: "len(m)" },
          ]}
          salida={[{ t: "6388", at: -60 }]}
        />
      </div>
      <div style={{ position: "absolute", left: 120, top: 375 }}>
        <Celda
          ancho={1160}
          size={24}
          n={2}
          desde={sol}
          vivo
          foco={{ linea: 1, de: sol + 14, a: g3.at }}
          lineas={[
            { at: sol + 2, py: "m = viajes.merge(zonas, left_on='dropoff_zone', right_on='zona'," },
            { at: sol + 8, py: "                 how='left', indicator=True)" },
            { at: sol + 14, py: "print(len(m))" },
            { at: sol + 20, py: "m['_merge'].value_counts()" },
          ]}
          salida={sal(["6433", "_merge", "both          6388", "left_only       45", "right_only       0", "Name: count, dtype: int64"], corre, 2)}
        />
      </div>
      <Anotacion de={sol + 16} a={g3.at} texto="todos los viajes" x={punto(120, 375, 24, 1, 44).x} y={punto(120, 375, 24, 1, 0).y} />
      <div style={{ position: "absolute", left: 1390, top: 124, display: "flex", flexDirection: "column", gap: 12 }}>
        <TablaMini nombre="viajes" filas="6,433 filas" />
        <TablaMini nombre="zonas" filas="213 filas" />
      </div>
      <Lado left={1390} top={290} at={-30}>
        <Grande v="−45 viajes" k="y ni un solo error" color={C.purple} size={88} />
      </Lado>
      <Lado left={1390} top={470} at={corre + 8}>
        <Grande v="6,433" k="todos de vuelta · 45 sin pareja" color={C.green} size={88} />
      </Lado>
      <Fase desde={corre} hasta={g3.at}>
        <div style={{ position: "absolute", left: 1390, top: 660 }}>
          <TeclaEjecutar at={corre} />
        </div>
      </Fase>
      <div style={{ position: "absolute", left: 1390, top: 650, width: 500, height: 140 }}>
        <Aparece at={g3.at}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip bg={C.blue} size={24}>apilar</Chip>
            <Chip bg={C.coral} size={24}>merge</Chip>
            <Chip bg={C.yellow} size={24}>cómo unir</Chip>
            <Chip bg={C.green} size={24}>validar</Chip>
            <Chip bg={C.purple} size={24}>filas sin pareja</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Apilar tablas con concat

/** Las dos tablas apiladas, con sus índices (alturas proporcionales: 5,451 y 982 filas). */
const Pila: React.FC<{ llega: number; renumera: boolean; marca: number }> = ({ llega, renumera, marca }) => {
  const frame = useCurrentFrame();
  const HA = 330;
  const HV = Math.round((982 / 5451) * HA);
  const y = interpolate(frame, [llega, llega + 18], [140, 0], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const op = interpolate(frame, [llega, llega + 10], [0, 1], clamp);
  const rojo = frame >= marca && !renumera;
  const idx = (t: string, top: number, color: string) => (
    <div style={{ position: "absolute", left: -110, top, width: 96, textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: 26, color }}>{t}</div>
  );
  return (
    <div style={{ position: "relative", width: 300, height: HA + HV + 10 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 300, height: HA, borderRadius: 12, background: `${C.yellow}33`, border: `3px solid ${C.yellow}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink, textAlign: "center" }}>
          amarillos
          <br />
          <span style={{ color: C.yellow }}>5,451</span>
        </div>
      </div>
      {idx("0", -4, renumera ? C.green : rojo ? C.purple : C.yellow)}
      <div style={{ position: "absolute", left: 0, top: HA + 10, transform: `translateY(${y}px)`, opacity: op }}>
        <div style={{ width: 300, height: HV, borderRadius: 12, background: `${C.green}33`, border: `3px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>
          verdes <span style={{ color: C.green, marginLeft: 10 }}>982</span>
        </div>
        {idx(renumera ? "5451" : "0", -4, renumera ? C.green : rojo ? C.purple : C.yellow)}
        {idx(renumera ? "6432" : "981", HV - 26, renumera ? C.green : C.yellow)}
      </div>
    </div>
  );
};

const Apilar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [c1, c2, c3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Fase desde={0} hasta={c3.at}>
        <Titulo texto="Apilar: una tabla debajo de la otra" clave="debajo" />
        <Fase desde={0} hasta={c2.at}>
          <div style={{ position: "absolute", left: L, top: T }}>
            <Celda
              ancho={1100}
              size={24}
              desde={0}
              vivo
              foco={{ linea: 1, de: en(c1, 0.45), a: en(c1, 0.9) }}
              lineas={[
                { at: 6, py: "print(amarillos.shape, verdes.shape)" },
                { at: en(c1, 0.35), py: "todos = pd.concat([amarillos, verdes])" },
                { at: en(c1, 0.6), py: "print(len(todos), len(todos.loc[0]))" },
              ]}
              salida={sal(["(5451, 12) (982, 12)", "6433 2"], en(c1, 0.75), 3)}
            />
          </div>
          <Anotacion de={en(c1, 0.85)} a={c2.at} texto="todos.loc[0] → 2 filas" x={punto(L, T, 24, 2, 36).x} y={punto(L, T, 24, 2, 0).y} />
        </Fase>
        <Fase desde={c2.at}>
          <div style={{ position: "absolute", left: L, top: T }}>
            <Celda
              ancho={1100}
              size={24}
              n={2}
              desde={c2.at}
              vivo
              foco={{ linea: 0, de: en(c2, 0.45), a: en(c2, 0.95) }}
              lineas={[
                { at: c2.at + 6, py: "todos = pd.concat([amarillos, verdes], ignore_index=True)" },
                { at: en(c2, 0.5), py: "todos.index[-1]" },
              ]}
              salida={[{ t: "6432", at: en(c2, 0.72) }]}
            />
          </div>
          <Anotacion de={en(c2, 0.5)} a={c3.at} texto="numera de nuevo" x={punto(L, T, 24, 0, 56).x - 30} y={punto(L, T, 24, 0, 0).y} />
        </Fase>
        <div style={{ position: "absolute", left: 1460, top: 250 }}>
          <Pila llega={en(c1, 0.4)} renumera={frame >= en(c2, 0.72)} marca={en(c1, 0.8)} />
        </div>
        <Fase desde={en(c1, 0.82)} hasta={en(c2, 0.72)}>
          <div style={{ position: "absolute", left: 1330, top: 680, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.purple }}>el 0 aparece dos veces</div>
        </Fase>
      </Fase>
      <Fase desde={c3.at}>
        <Titulo texto="Ojo: concat junta por nombre" clave="nombre" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={24}
            n={3}
            desde={c3.at}
            vivo
            foco={{ linea: 0, de: en(c3, 0.3), a: en(c3, 0.6) }}
            lineas={[
              { at: c3.at + 6, py: "verdes2 = verdes.rename(columns={'fare': 'tarifa'})" },
              { at: c3.at + 14, py: "mal = pd.concat([amarillos, verdes2], ignore_index=True)" },
              { at: c3.at + 22, py: "print(mal['fare'].isna().sum(), mal['tarifa'].isna().sum())" },
            ]}
            salida={[{ t: "982 5451", at: en(c3, 0.6) }]}
          />
        </div>
        <Lado top={T + 30} at={en(c3, 0.65)}>
          <Grande v="982 + 5,451" k="vacíos: dos columnas a medias, sin error" color={C.purple} size={72} />
        </Lado>
        <Lado left={L} top={T + 330} at={en(c3, 0.3)}>
          <Chip bg={C.purple} size={28}>concat junta por nombre de columna</Chip>
        </Lado>
      </Fase>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Unir tablas con merge (3D con look de cine)

// Muestra real: 15 viajes por distrito + 4 sin zona de origen (taxis.csv, semilla fija). ZONAS = distrito de cada zona
// (0 Bronx · 1 Brooklyn · 2 Manhattan · 3 Queens); VIAJES = índice de su zona en ZONAS (−1 = sin zona).
const ZONAS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3];
const VIAJES = [5, 34, 37, -1, 35, 19, 23, 30, 15, 3, 20, 7, 39, 32, 10, 29, 8, 13, -1, 38, 34, 36, 24, 13, 17, 28, 12, 25, 1, 16, -1, 36, 34, 27, 8, 22, 3, 33, 6, 16, -1, 19, 13, 4, 26, 16, 30, 18, 24, 31, 33, 35, 21, 28, 11, 18, 14, 9, 2, 33, 0, 34, 19, 26];
const DIST = ["Bronx", "Brooklyn", "Manhattan", "Queens"];
const COLD = [C.coral, C.yellow, C.blue, C.green];
const UW = 1920;
const UH = 790;
const ROW_Z = [-4.2, -1.4, 1.4, 4.2];
const SOL_UNIR = new THREE.Vector3(SOL_DORADO.x * 0.7 + 0.9, SOL_DORADO.y + 0.05, SOL_DORADO.z).normalize();

const posViaje = (i: number) => new THREE.Vector3(-12.6 + (i % 8) * 1.05, 0.45, -3.7 + Math.floor(i / 8) * 1.05);
const posZona = (z: number) => {
  const g = ZONAS[z];
  const k = ZONAS.slice(0, z).filter((x) => x === g).length;
  return new THREE.Vector3(2.0 + k * 1.0, 0.2, ROW_Z[g]);
};

const GLSL_COL = /* glsl */ `
vec3 grupo(float g){
  if (g < 0.5) return vec3(1.0, 0.36, 0.30);
  if (g < 1.5) return vec3(1.0, 0.78, 0.20);
  if (g < 2.5) return vec3(0.25, 0.55, 1.0);
  if (g < 3.5) return vec3(0.20, 0.85, 0.42);
  return vec3(0.72, 0.38, 1.0);
}`;
const VS_U = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG; varying float vT;
attribute float aG; attribute float aT;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position; vG = aG; vT = aT;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_U = /* glsl */ `
${ATMOSFERA}
${GLSL_COL}
uniform float uT; uniform float uFijo;
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vG; varying float vT;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.25) / 1.25, 0.0, 1.0);
  vec3 amb = vec3(0.22, 0.30, 0.50) * (0.5 + 0.5 * n.y);
  float llego = uFijo > 0.5 ? 1.0 : smoothstep(vT + 0.75, vT + 0.95, uT);
  vec3 azul = vec3(0.30, 0.48, 0.95);
  vec3 alb = mix(uFijo > 0.5 ? grupo(vG) : azul, grupo(vG), llego);
  vec3 col = alb * (amb * 0.8 + uSunCol * wrap * 1.1);
  float top = step(0.5, n.y);
  float pulso = vG > 3.5 ? 0.6 + 0.4 * sin(uT * 6.0) : 1.0;
  col += grupo(vG) * top * llego * 0.9 * pulso;
  col += uSunCol * pow(1.0 - abs(dot(n, normalize(cameraPosition - vWp))), 3.0) * 0.25;
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const VS_HILO = /* glsl */ `
attribute float aT; attribute float aG;
varying float vS; varying float vT; varying float vG; varying vec3 vWp;
void main(){
  vS = uv.x; vT = aT; vG = aG;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_HILO = /* glsl */ `
${GLSL_COL}
uniform float uT;
varying float vS; varying float vT; varying float vG; varying vec3 vWp;
void main(){
  float p = clamp((uT - vT) / 0.9, 0.0, 1.0);
  if (vS > p) discard;
  float cabeza = smoothstep(p - 0.12, p, vS) * (1.0 - step(1.0, p));
  vec3 oro = vec3(1.0, 0.82, 0.45);
  float queda = mix(1.0, 0.45, smoothstep(vT + 0.9, vT + 1.8, uT));
  vec3 col = grupo(vG) * 0.95 * queda + oro * cabeza * 2.2;
  gl_FragColor = vec4(col, 1.0);
}`;
const VS_BASE = /* glsl */ `
varying vec3 vWp; varying vec3 vN;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_BASE = /* glsl */ `
${ATMOSFERA}
varying vec3 vWp; varying vec3 vN;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.2) / 1.2, 0.0, 1.0);
  vec3 col = vec3(0.15, 0.16, 0.2) * (vec3(0.25, 0.32, 0.5) * 0.5 + uSunCol * wrap * 1.2);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const Unir3D: React.FC<{ frame: number; t0: number; paso: number; etiquetas: React.MutableRefObject<(HTMLDivElement | null)[]> }> = ({ frame, t0, paso, etiquetas }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_UNIR, undefined, 0.0016), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const uT = { value: 0 };
    // viajes (cubos): llegan azules y toman el color de su distrito al recibir el hilo
    const gV = new THREE.BoxGeometry(0.66, 0.66, 0.66);
    gV.setAttribute("aG", new THREE.InstancedBufferAttribute(new Float32Array(VIAJES.map((z) => (z < 0 ? 4 : ZONAS[z]))), 1));
    gV.setAttribute("aT", new THREE.InstancedBufferAttribute(new Float32Array(VIAJES.map((_, i) => t0 + i * paso)), 1));
    const viajes = new THREE.InstancedMesh(gV, new THREE.ShaderMaterial({ vertexShader: VS_U, fragmentShader: FS_U, uniforms: { ...comun, uT, uFijo: { value: 0 } } }), VIAJES.length);
    const m = new THREE.Matrix4();
    VIAJES.forEach((_, i) => viajes.setMatrixAt(i, m.makeTranslation(posViaje(i))));
    escena.add(viajes);
    // zonas (fichas planas con el color de su distrito)
    const gZ = new THREE.BoxGeometry(0.86, 0.3, 0.86);
    gZ.setAttribute("aG", new THREE.InstancedBufferAttribute(new Float32Array(ZONAS), 1));
    gZ.setAttribute("aT", new THREE.InstancedBufferAttribute(new Float32Array(ZONAS.map(() => 0)), 1));
    const zonas = new THREE.InstancedMesh(gZ, new THREE.ShaderMaterial({ vertexShader: VS_U, fragmentShader: FS_U, uniforms: { ...comun, uT, uFijo: { value: 1 } } }), ZONAS.length);
    ZONAS.forEach((_, z) => zonas.setMatrixAt(z, m.makeTranslation(posZona(z))));
    escena.add(zonas);
    // hilos de luz: un tubo por viaje con pareja
    const tubos: THREE.BufferGeometry[] = [];
    VIAJES.forEach((z, i) => {
      if (z < 0) return;
      const a = posViaje(i).add(new THREE.Vector3(0, 0.35, 0));
      const b = posZona(z).add(new THREE.Vector3(0, 0.18, 0));
      const c = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 4.2 + (i % 5) * 0.35, 0));
      const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 40, 0.05, 5, false);
      const nv = g.attributes.position.count;
      g.setAttribute("aT", new THREE.BufferAttribute(new Float32Array(nv).fill(t0 + i * paso), 1));
      g.setAttribute("aG", new THREE.BufferAttribute(new Float32Array(nv).fill(ZONAS[z]), 1));
      tubos.push(g);
    });
    const gH = mergeGeometries(tubos);
    tubos.forEach((g) => g.dispose());
    const hilos = new THREE.Mesh(gH, new THREE.ShaderMaterial({ vertexShader: VS_HILO, fragmentShader: FS_HILO, uniforms: { uT } }));
    hilos.frustumCulled = false;
    escena.add(hilos);
    const gBase = new THREE.BoxGeometry(36, 0.5, 12);
    const base = new THREE.Mesh(gBase, new THREE.ShaderMaterial({ vertexShader: VS_BASE, fragmentShader: FS_BASE, uniforms: comun }));
    base.position.set(0.5, -0.2, 0);
    escena.add(base);
    return { escena, uMar, uT, liberar: () => [gV, gZ, gH, gBase].forEach((g) => g.dispose()) };
  }, [comun, t0, paso]);
  const post = useMemo(() => crearPostCine(UW, UH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    mundo.uT.value = T;
    const cam = camera as THREE.PerspectiveCamera;
    const k = interpolate(T, [t0 - 1, t0 + 64 * paso + 1.5], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
    const pos = new THREE.Vector3(1.4, 11.5 - k * 1.3, 19.5 - k * 1.6);
    const mira = new THREE.Vector3(1.4, 0.8, 0.2);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.04;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 40;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = UW / UH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    // etiquetas HTML: distrito al final de cada fila de zonas, y los rótulos de las dos tablas
    const anclas = [
      ...ROW_Z.map((z, g) => new THREE.Vector3(2.0 + ZONAS.filter((x) => x === g).length * 1.0 + 0.1, 0.3, z)),
      new THREE.Vector3(-8.9, 0.4, 5.0),
      new THREE.Vector3(8.0, 0.4, 6.2),
    ];
    anclas.forEach((a, j) => {
      const el = etiquetas.current[j];
      if (!el) return;
      const v3 = a.project(cam);
      el.style.left = `${((v3.x + 1) / 2) * UW}px`;
      el.style.top = `${((1 - v3.y) / 2) * UH + 100}px`;
    });
    renderCine(gl, mundo.escena, cam, post, { T, dof: [22, pos.distanceTo(mira), 6], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Unir: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [u1, u2, u3] = lineas;
  const L = 120;
  const T = 220;
  const t0 = u1.at / fps + 1.4;
  const paso = Math.max(0.04, (u1.frames / fps - 3.2) / 64);
  const etiquetas = useRef<(HTMLDivElement | null)[]>([]);
  const etq = (j: number, texto: string, color: string, centrado = false) => (
    <div key={j} ref={(el) => { etiquetas.current[j] = el; }} style={{ position: "absolute", transform: centrado ? "translate(-50%, 0)" : "translate(0, -50%)" }}>
      <div style={{ fontFamily: centrado ? FONT : MONO, fontWeight: 800, fontSize: centrado ? 26 : 24, color: centrado ? C.ink : "#0b1020", background: centrado ? "#0b1020cc" : color, padding: "4px 12px", borderRadius: 8, whiteSpace: "nowrap", border: centrado ? `2px solid ${color}` : "none" }}>{texto}</div>
    </div>
  );
  return (
    <>
      <Fase desde={0} hasta={u2.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <div style={{ position: "absolute", left: 0, top: 100, width: UW, height: UH }}>
          <ThreeCanvas width={UW} height={UH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 40, near: 0.3, far: 4000 }}>
            <Unir3D frame={frame} t0={t0} paso={paso} etiquetas={etiquetas} />
          </ThreeCanvas>
        </div>
        <div style={{ position: "absolute", inset: 0 }}>
          {DIST.map((d, g) => etq(g, d, COLD[g]))}
          {etq(4, "viajes (muestra real)", C.blue, true)}
          {etq(5, "zonas → distrito", C.coral, true)}
        </div>
        <div style={{ position: "absolute", left: 64, top: 124, display: "flex", gap: 12 }}>
          <Chip bg={C.bg2} color={C.ink} size={26}>cada viaje busca su zona y se trae el distrito</Chip>
        </div>
        <div style={{ position: "absolute", left: 64, top: 186, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 22, height: 22, borderRadius: 5, background: C.purple }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.ink, background: "#0b1020cc", padding: "2px 10px", borderRadius: 8 }}>sin zona: sin pareja</div>
        </div>
        <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>Datos: NYC TLC · marzo de 2019 · 15 viajes por distrito + 4 sin zona</div>
      </Fase>
      <Fase desde={u2.at} hasta={u3.at}>
        <Titulo texto="merge une de lado por una llave" clave="llave" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1140}
            size={24}
            desde={u2.at}
            vivo
            foco={{ linea: 0, de: en(u2, 0.3), a: en(u2, 0.8) }}
            lineas={[
              { at: u2.at + 6, py: "con_distrito = viajes.merge(zonas, left_on='pickup_zone'," },
              { at: u2.at + 14, py: "                            right_on='zona', how='left')" },
              { at: en(u2, 0.5), py: "con_distrito[['pickup_zone', 'distrito']].head(3)" },
            ]}
            salida={sal(["             pickup_zone   distrito", "0        Lenox Hill West  Manhattan", "1  Upper West Side South  Manhattan", "2          Alphabet City  Manhattan"], en(u2, 0.72), 2)}
          />
        </div>
        <Anotacion de={en(u2, 0.32)} a={u3.at} texto="la llave: misma zona, otro nombre" x={punto(L, T, 24, 0, 56).x} y={punto(L, T, 24, 0, 0).y} />
        <Lado top={T + 260} at={en(u2, 0.2)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.blue }}>zonas.head(2)</div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.ink, background: "#0b1020cc", border: `2px solid ${C.blue}`, borderRadius: 10, padding: "10px 14px", whiteSpace: "pre" }}>
              {"                     zona distrito\n0  Allerton/Pelham Gardens    Bronx\n1             Bedford Park    Bronx"}
            </div>
          </div>
        </Lado>
      </Fase>
      <Fase desde={u3.at}>
        <Titulo texto="Una columna nueva: distrito" clave="nueva" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={24}
            n={2}
            desde={u3.at}
            vivo
            lineas={[{ at: u3.at + 6, py: "con_distrito['distrito'].value_counts(dropna=False)" }]}
            salida={sal(["distrito", "Manhattan    5268", "Queens        657", "Brooklyn      383", "Bronx          99", "NaN            26", "Name: count, dtype: int64"], en(u3, 0.25), 2)}
          />
        </div>
        <Lado top={T + 20} at={en(u3, 0.3)}>
          <Grande v="5,268" k="viajes desde Manhattan" color={C.green} size={96} />
        </Lado>
        <Lado top={T + 240} at={en(u3, 0.6)}>
          <Grande v="26 · NaN" k="sin zona de origen: vacíos, pero siguen ahí" color={C.purple} size={72} />
        </Lado>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Unir con criterio

const HOW = [
  { h: "inner", n: 6407, k: "solo con pareja", col: C.blue },
  { h: "left", n: 6433, k: "todos los viajes", col: C.green },
  { h: "right", n: 6426, k: "todas las zonas", col: C.yellow },
  { h: "outer", n: 6452, k: "todo", col: C.coral },
];

const Elegir: React.FC<EscenaProps> = ({ lineas }) => {
  const [e1, e2, e3] = lineas;
  const L = 120;
  const T = 220;
  const corre = en(e1, 0.3);
  return (
    <>
      <Fase desde={0} hasta={e3.at}>
        <Titulo texto="¿Cuántas filas quedan?" clave="filas" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1160}
            size={22}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(e1, 0.1), a: en(e1, 0.35) }}
            lineas={[
              { at: 6, py: "for h in ['inner', 'left', 'right', 'outer']:" },
              { at: 12, py: "    m = viajes.merge(zonas, left_on='pickup_zone', right_on='zona', how=h)" },
              { at: 18, py: "    print(h, len(m))" },
            ]}
            salida={sal(["inner 6407", "left 6433", "right 6426", "outer 6452"], corre, 3)}
          />
        </div>
        <div style={{ position: "absolute", left: L, top: 600, display: "flex", flexDirection: "column", gap: 10 }}>
          {HOW.map((x, i) => {
            const at = en(e1, 0.35 + i * 0.16);
            return (
              <div key={x.h} style={{ height: 44 }}>
                <Aparece at={at}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 100, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: x.col, textAlign: "right" }}>{x.h}</div>
                    <div style={{ width: 120 + ((x.n - 6380) / 72) * 520, height: 38, borderRadius: 8, background: x.col }} />
                    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.ink, width: 90 }}>{x.n.toLocaleString("en-US")}</div>
                    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.dim, width: 230 }}>{x.k}</div>
                  </div>
                </Aparece>
              </div>
            );
          })}
        </div>
        <Lado left={1380} top={640} at={en(e2, 0.15)}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.yellow, height: 66, display: "flex", alignItems: "center" }}>right: +19 zonas sin viajes</div>
        </Lado>
        <Lado left={1380} top={694} at={en(e2, 0.65)}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.coral, height: 66, display: "flex", alignItems: "center" }}>outer: +26 viajes sin zona +19 zonas</div>
        </Lado>
      </Fase>
      <Fase desde={e3.at}>
        <Titulo texto="Dos veces la misma tabla: suffixes" clave="suffixes" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={22}
            n={2}
            desde={e3.at}
            vivo
            foco={{ linea: 3, de: en(e3, 0.55), a: en(e3, 0.98) }}
            lineas={[
              { at: e3.at + 4, py: "r = (viajes" },
              { at: e3.at + 10, py: "     .merge(zonas, left_on='pickup_zone', right_on='zona', how='left')" },
              { at: e3.at + 16, py: "     .merge(zonas, left_on='dropoff_zone', right_on='zona', how='left'," },
              { at: en(e3, 0.45), py: "            suffixes=('_sube', '_baja')))" },
              { at: en(e3, 0.55), py: "r.columns[-4:].tolist()" },
            ]}
            salida={[{ t: "['zona_sube', 'distrito_sube', 'zona_baja', 'distrito_baja']", at: en(e3, 0.7) }]}
          />
        </div>
        <Anotacion de={en(e3, 0.6)} a={en(e3, 1)} texto="apellidos para columnas que chocan" x={punto(L, T, 22, 3, 39).x} y={punto(L, T, 22, 3, 0).y} />
        <Lado left={L} top={640} at={en(e3, 0.75)}>
          <div style={{ display: "flex", gap: 14 }}>
            <Chip bg={C.blue} size={28}>distrito_sube</Chip>
            <Chip bg={C.green} size={28}>distrito_baja</Chip>
          </div>
        </Lado>
      </Fase>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Validar la unión

const Validar: React.FC<EscenaProps> = ({ lineas }) => {
  const [v1, v2, v3] = lineas;
  const L = 100;
  const T = 220;
  return (
    <>
      <Fase desde={0} hasta={v2.at}>
        <Titulo texto="El error que no truena" clave="no" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1240}
            size={22}
            desde={0}
            vivo
            foco={{ linea: 3, de: en(v1, 0.55), a: en(v1, 0.98) }}
            lineas={[
              { at: 6, py: "aeropuertos = zonas[zonas['zona'].isin(['JFK Airport', 'LaGuardia Airport'])]" },
              { at: 12, py: "zonas_mal = pd.concat([zonas, aeropuertos], ignore_index=True)" },
              { at: 18, py: "print(zonas_mal.shape)" },
              { at: en(v1, 0.45), py: "m = viajes.merge(zonas_mal, left_on='pickup_zone', right_on='zona', how='left')" },
              { at: en(v1, 0.52), py: "len(m)" },
            ]}
            salida={[
              { t: "(215, 2)", at: en(v1, 0.2) },
              { t: "6730", at: en(v1, 0.68) },
            ]}
          />
        </div>
        <Lado left={1380} top={T + 360} at={en(v1, 0.7)}>
          <Grande v="+297" k="viajes fantasma (6,433 → 6,730)" color={C.purple} size={110} />
        </Lado>
        <Lado left={L} top={T + 380} at={0}>
          <Chip bg={C.bg2} color={C.ink} size={26}>Ejemplo simplificado: JFK y LaGuardia repetidas</Chip>
        </Lado>
      </Fase>
      <Fase desde={v2.at} hasta={v3.at}>
        <Titulo texto="validate falla en voz alta" clave="voz" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1300}
            size={22}
            n={2}
            desde={v2.at}
            vivo
            foco={{ linea: 1, de: en(v2, 0.15), a: en(v2, 0.6) }}
            lineas={[
              { at: v2.at + 4, py: "viajes.merge(zonas_mal, left_on='pickup_zone', right_on='zona', how='left'," },
              { at: v2.at + 12, py: "             validate='many_to_one')" },
            ]}
            salida={[{ t: "MergeError: Merge keys are not unique in right dataset; not a many-to-one merge", at: en(v2, 0.35) }]}
          />
        </div>
        <Anotacion de={en(v2, 0.18)} a={v3.at} texto="muchos viajes → una zona" x={punto(L, T, 22, 1, 35).x} y={punto(L, T, 22, 1, 0).y} />
        <Lado left={L} top={T + 300} at={en(v2, 0.7)}>
          <Grande v="falla y dice cuáles" k="llaves repetidas en la tabla de la derecha" color={C.purple} size={64} />
        </Lado>
      </Fase>
      <Fase desde={v3.at}>
        <Titulo texto="Con la tabla buena, pasa" clave="pasa" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1240}
            size={22}
            n={3}
            desde={v3.at}
            vivo
            foco={{ linea: 2, de: en(v3, 0.45), a: en(v3, 0.98) }}
            lineas={[
              { at: v3.at + 4, py: "ok = viajes.merge(zonas, left_on='pickup_zone', right_on='zona', how='left'," },
              { at: v3.at + 10, py: "                  validate='many_to_one')" },
              { at: v3.at + 16, py: "len(ok) == len(viajes)" },
            ]}
            salida={[{ t: "True", at: en(v3, 0.3) }]}
          />
        </div>
        <Lado left={L} top={T + 300} at={en(v3, 0.4)}>
          <Grande v="6,433 = 6,433" k="compara las filas antes y después de cada merge" color={C.green} size={80} />
        </Lado>
      </Fase>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Filas sin pareja

const SinPareja: React.FC<EscenaProps> = ({ lineas }) => {
  const [s1, s2, s3] = lineas;
  const L = 120;
  const T = 220;
  const aviso = en(s3, 0.62);
  return (
    <>
      <Fase desde={0} hasta={s2.at}>
        <Titulo texto="indicator: ¿de dónde vino cada fila?" clave="indicator:" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1160}
            size={24}
            desde={0}
            vivo
            foco={{ linea: 1, de: en(s1, 0.05), a: en(s1, 0.5) }}
            lineas={[
              { at: 6, py: "m = viajes.merge(zonas, left_on='dropoff_zone', right_on='zona'," },
              { at: 12, py: "                 how='left', indicator=True)" },
              { at: 18, py: "m['_merge'].value_counts()" },
            ]}
            salida={sal(["_merge", "both          6388", "left_only       45", "right_only       0", "Name: count, dtype: int64"], en(s1, 0.45), 2)}
          />
        </div>
        <div style={{ position: "absolute", left: 1340, top: T + 20, display: "flex", flexDirection: "column", gap: 18 }}>
          {[
            ["both", "en las dos tablas", C.green, 0.5],
            ["left_only", "solo en la izquierda", C.purple, 0.65],
            ["right_only", "solo en la derecha", C.yellow, 0.8],
          ].map(([a, b, col, x]) => (
            <div key={a as string} style={{ height: 80 }}>
              <Aparece at={en(s1, x as number)}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: col as string }}>{a}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.ink }}>{b}</div>
                </div>
              </Aparece>
            </div>
          ))}
        </div>
      </Fase>
      <Fase desde={s2.at} hasta={s3.at}>
        <Titulo texto="Ahí están los 45" clave="45" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={24}
            n={2}
            desde={s2.at}
            vivo
            foco={{ linea: 0, de: en(s2, 0.03), a: en(s2, 0.25) }}
            lineas={[
              { at: s2.at + 4, py: "sin = m[m['_merge'] == 'left_only']" },
              { at: s2.at + 10, py: "sin[['dropoff_zone', 'fare']].head(3)" },
            ]}
            salida={sal(["    dropoff_zone   fare", "42           NaN   80.0", "622          NaN  120.0", "711          NaN   17.0"], en(s2, 0.15), 2)}
          />
        </div>
        <Lado top={T + 20} at={en(s2, 0.4)}>
          <Grande v="43.84" k="dólares: tarifa promedio sin zona de destino" color={C.purple} size={100} />
        </Lado>
        <Lado top={T + 250} at={en(s2, 0.55)}>
          <Grande v="13.09" k="tarifa promedio de todos los viajes" color={C.blue} size={80} />
        </Lado>
      </Fase>
      <Fase desde={s3.at}>
        <Titulo texto="Al revés: zonas sin viajes" clave="revés:" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1300}
            size={22}
            n={3}
            desde={s3.at}
            vivo
            lineas={[
              { at: s3.at + 4, py: "z = zonas.merge(viajes[['pickup_zone']].drop_duplicates()," },
              { at: s3.at + 10, py: "                left_on='zona', right_on='pickup_zone', how='left', indicator=True)" },
              { at: s3.at + 16, py: "(z['_merge'] == 'left_only').sum()" },
            ]}
            salida={[{ t: "19", at: en(s3, 0.3) }]}
          />
        </div>
        <Lado left={L} top={T + 300} at={en(s3, 0.35)}>
          <Grande v="19 zonas" k="sin ni un viaje de recogida" color={C.yellow} size={96} />
        </Lado>
      </Fase>
      <Sequence from={aviso} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
      <Sequence durationInFrames={aviso} layout="none">
        <Nota>{FUENTE}</Nota>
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
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Ventas + catálogo de precios">
          <Fijo texto="ventas.merge(productos," size={20} />
          <Fijo texto="  on='producto')" size={20} />
          <Res>ingreso total: 95</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Estación del clima" dato="Un archivo por mes">
          <Fijo texto="pd.concat([enero, febrero]," size={20} />
          <Fijo texto="  ignore_index=True)" size={20} />
          <Res>31 + 28 = 59 días</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tu fiesta" dato="Invitados vs confirmados">
          <Fijo texto="invitados.merge(confirmados," size={20} />
          <Fijo texto="  how='left', indicator=True)" size={20} />
          <Res color={C.purple}>left_only: Beto, Dani</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados</Nota>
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
      <div style={{ position: "absolute", left: 1360, top: 250, width: 480 }}>
        <Aparece at={en(p1, 0.15)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Chip bg={C.blue} size={24}>clientes</Chip>
              <Chip bg={C.blue} size={24}>compras</Chip>
              <Chip bg={C.blue} size={24}>productos</Chip>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.coral, lineHeight: 1.1 }}>merge = JOIN</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>el primer paso antes de cualquier modelo</div>
          </div>
        </Aparece>
      </div>
      <Fase desde={0} hasta={p2.at}>
        <div style={{ position: "absolute", left: 140, top: 300, display: "flex", alignItems: "center", gap: 18 }}>
          {["clientes", "compras", "productos"].map((t, i) => (
            <React.Fragment key={t}>
              {i > 0 && (
                <Aparece at={en(p1, 0.2 + i * 0.12)}>
                  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.coral }}>merge →</div>
                </Aparece>
              )}
              <Aparece at={en(p1, 0.12 + i * 0.12)}>
                <TablaMini nombre={t} filas="" />
              </Aparece>
            </React.Fragment>
          ))}
        </div>
        <div style={{ position: "absolute", left: 140, top: 450 }}>
          <Aparece at={en(p1, 0.6)}>
            <TablaMini nombre="una tabla para el modelo" filas="" color={C.green} />
          </Aparece>
        </div>
      </Fase>
      <Fase desde={p2.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1220}
            size={20}
            desde={p2.at}
            vivo
            foco={{ linea: 1, de: en(p2, 0.3), a: en(p2, 0.95) }}
            lineas={[
              { at: p2.at + 4, py: "prom = viajes.groupby('pickup_zone')['tip'].mean().round(2).rename('propina_zona')" },
              { at: en(p2, 0.2), py: "v = viajes.merge(prom, left_on='pickup_zone', right_index=True," },
              { at: en(p2, 0.26), py: "                 how='left', validate='many_to_one')" },
              { at: en(p2, 0.32), py: "v[['pickup_zone', 'tip', 'propina_zona']].head(3)" },
            ]}
            salida={sal(["             pickup_zone   tip  propina_zona", "0        Lenox Hill West  2.15          1.79", "1  Upper West Side South  0.00          2.02", "2          Alphabet City  2.36          2.16"], en(p2, 0.5), 2)}
          />
        </div>
        <Anotacion de={en(p2, 0.55)} a={en(p2, 1)} texto="el resumen regresa a cada fila" x={punto(L, T, 20, 1, 62).x - 60} y={punto(L, T, 20, 1, 0).y} />
        <div style={{ position: "absolute", left: L, top: 640, display: "flex", gap: 16, height: 60 }}>
          <Aparece at={en(p2, 0.2)}>
            <Chip bg={C.blue} size={28}>groupby resume</Chip>
          </Aparece>
          <Aparece at={en(p2, 0.6)}>
            <Chip bg={C.coral} size={28}>merge lo devuelve a cada viaje</Chip>
          </Aparece>
        </div>
      </Fase>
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
        pista="Pista: dos merges con suffixes, dropna y compara los distritos · respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={30}>Une viajes con zonas dos veces (subida y bajada):</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Cuántos viajes cambian de distrito?</Mono>
            <Mono size={34}>2) ¿Cuál es la ruta más común?</Mono>
            <Mono size={34}>3) ¿Cuántos viajes tiene?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["concat apila · ignore_index", "merge une por llave · how decide", "validate + indicator: sin sorpresas"]}
      />
    </>
  );
};

const TEMAS = ["datos faltantes", "tipos y fechas", "filtrar y ordenar", "agrupar", "combinar tablas"];

const CierreI05: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.55);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
          <LogoPandas alto={260} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ alignSelf: "flex-start" }}>
              <Chip bg={MAGENTA} color={C.ink}>
                COMPLETASTE
              </Chip>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.ink, lineHeight: 1.1 }}>Pandas intermedio</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {TEMAS.map((t) => (
                <div key={t} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink, display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ color: C.green }}>✓</span> {t}
                </div>
              ))}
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

export const I05 = leerGuion(guion);

export const I05Combinar: React.FC = () => (
  <VideoLargo
    guion={I05}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      apilar: Apilar,
      unir: Unir,
      elegir: Elegir,
      validar: Validar,
      sinpareja: SinPareja,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreI05,
    }}
  />
);
