import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Split, Stage } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps, type LineaPlan } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { TablaDF } from "../kit/tabla";
import { LogoPandas } from "../kit/logos";
import { ATMOSFERA, cieloYMar, crearPostCine, renderCine, uniformsCine } from "../kit/cine";
import { C, FONT, MONO } from "../kit/theme";
import { IntroPandas } from "./IntroPandas";
import guion from "../guiones/i01-limpiar.json";

// Pandas intermedio · Video 1 · Datos faltantes y duplicados (Plantilla A, LEY de apertura: gancho → intro del logo → contenido).
// Datos: Palmer Penguins (CC0). Todas las salidas son las reales de pandas 3.0.5 / scikit-learn 1.10.0 (ver guion y notebook).
// La escena «mapa» usa el look de cine (kit/cine.tsx, skill threejs-cinematic-scenes).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: Palmer Penguins · Gorman, Williams y Fraser (2014) · Palmer Station LTER · CC0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const sal = (ts: string[], at: number, paso = 3) => ts.map((t, i) => ({ t, at: at + i * paso }));

const Grande: React.FC<{ k: string; v: string; color: string; size?: number }> = ({ k, v, color, size = 84 }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
    <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.dim }}>{k}</span>
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1 }}>{v}</span>
  </div>
);

// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en g2 ≈ 0:10)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2] = lineas;
  const sol = g2.at + 15;
  return (
    <>
      <Stage direction="row" gap={50} style={{ alignItems: "flex-start", paddingTop: 170 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
          <Celda
            ancho={860}
            size={23}
            desde={-30}
            lineas={[
              { at: -60, py: "masa = df['body_mass_g']" },
              { at: -60, py: "print(round(masa.mean(), 1))" },
              { at: -60, py: "print(round(masa.sum() / len(masa), 1))" },
            ]}
            salida={[
              { t: "4201.8", at: -60 },
              { t: "4177.3", at: -60 },
            ]}
          />
          <Grande k="mean()         " v="4201.8" color={C.purple} />
          <Grande k="sum() / len()  " v="4177.3" color={C.purple} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
          <Celda
            ancho={720}
            size={23}
            n={2}
            desde={sol}
            resaltar={[0]}
            resaltarDesde={sol + 30}
            lineas={[{ at: sol + 2, py: "print(masa.count(), len(masa))" }]}
            salida={[{ t: "342 344", at: sol + 26 }]}
          />
          <Aparece at={sol + 30}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Grande k="datos  " v="342" color={C.green} size={70} />
              <Grande k="filas  " v="344" color={C.blue} size={70} />
            </div>
          </Aparece>
          <div style={{ height: 50 }}>
            <Aparece at={sol + 44}>
              <Chip bg={C.green} size={26}>
                mean() ignora los 2 vacíos: divide entre 342
              </Chip>
            </Aparece>
          </div>
        </div>
      </Stage>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Intro 3D del logo (después del gancho)

const Intro: React.FC<EscenaProps> = () => <IntroPandas nivel="intermedio" />;

// ---------------------------------------------------------------- 3 · ¿Dónde faltan datos? (3D con look de cine)

const SIN_SEXO = [3, 8, 9, 10, 11, 47, 246, 286, 324, 336, 339];
// 19 huecos reales: las 4 medidas de las filas 3 y 339 + los 11 de sex.
const HUECOS: [number, number][] = [...[3, 339].flatMap((r) => [2, 3, 4, 5].map((c) => [r, c] as [number, number])), ...SIN_SEXO.map((r) => [r, 6] as [number, number])];
const MW = 1920;
const MH = 790; // franja entre la barra de capítulos y los subtítulos (≈ 2.43:1)
const SOL_MURO = new THREE.Vector3(0.75, 0.2, 0.62).normalize();
const filaY = (c: number) => 6 - c + 1.3;

const VS_BLOQUE = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_BLOQUE = /* glsl */ `
${ATMOSFERA}
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){
  vec3 n = normalize(vN);
  vec3 a = abs(vL) * 2.0;
  float borde = smoothstep(0.86, 0.97, max(max(a.x * step(abs(n.x), 0.5), a.y * step(abs(n.y), 0.5)), a.z * step(abs(n.z), 0.5)));
  float h = fract(sin(dot(floor(vWp.xy), vec2(12.9898, 78.233))) * 43758.5453);
  vec3 alb = vec3(0.80, 0.82, 0.86) * (0.92 + 0.08 * h) * (1.0 - 0.45 * borde);
  float wrap = clamp((dot(n, uSun) + 0.2) / 1.2, 0.0, 1.0);
  vec3 amb = vec3(0.30, 0.42, 0.66) * (0.55 + 0.45 * n.y);
  vec3 col = alb * (amb * 0.45 + uSunCol * wrap * 1.5);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const FS_HUECO = /* glsl */ `
${ATMOSFERA}
uniform float uI; uniform float uT;
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){
  float pulso = 0.85 + 0.15 * sin(uT * 3.0 + vWp.x * 0.7);
  vec3 col = vec3(0.78, 0.45, 0.95) * (0.25 + 5.0 * uI * pulso);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const FS_MARCO = /* glsl */ `
uniform float uA;
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){ gl_FragColor = vec4(vec3(1.0, 0.82, 0.40) * 1.6 * uA, 1.0); }`;

type Toma = { hasta: number; pos: [number[], number[]]; mira: [number[], number[]]; fov: [number, number]; dof: [number, number, number]; mano: number };
const lerp3 = (a: number[], b: number[], u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);

const MuroCine: React.FC<{ frame: number; tB: number; fin: number; luz: [number, number]; marco: number }> = ({ frame, tB, fin, luz, marco }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_MURO, undefined, 0.0011), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const caja = new THREE.BoxGeometry(0.94, 0.94, 0.94);
    const vacio = new Set(HUECOS.map(([r, c]) => `${r},${c}`));
    const nB = 344 * 7 - HUECOS.length;
    const bloques = new THREE.InstancedMesh(caja, new THREE.ShaderMaterial({ vertexShader: VS_BLOQUE, fragmentShader: FS_BLOQUE, uniforms: comun }), nB);
    const m = new THREE.Matrix4();
    let k = 0;
    for (let r = 0; r < 344; r++)
      for (let c = 0; c < 7; c++) {
        if (vacio.has(`${r},${c}`)) continue;
        m.makeTranslation(r, filaY(c), 0);
        bloques.setMatrixAt(k++, m);
      }
    bloques.frustumCulled = false;
    escena.add(bloques);
    const uH = { ...comun, uI: { value: 0 }, uT: { value: 0 } };
    const huecos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.ShaderMaterial({ vertexShader: VS_BLOQUE, fragmentShader: FS_HUECO, uniforms: uH }), HUECOS.length);
    HUECOS.forEach(([r, c], i) => {
      m.makeTranslation(r, filaY(c), 0);
      huecos.setMatrixAt(i, m);
    });
    huecos.frustumCulled = false;
    escena.add(huecos);
    // Marcos amarillos para las filas 3 y 339 (casi vacías)
    const uM = { uA: { value: 0 } };
    const matM = new THREE.ShaderMaterial({ vertexShader: VS_BLOQUE, fragmentShader: FS_MARCO, uniforms: uM, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const marcos = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 7.7, 1.3), matM, 2);
    [3, 339].forEach((r, i) => {
      m.makeTranslation(r, 4.3, 0);
      marcos.setMatrixAt(i, m);
    });
    marcos.frustumCulled = false;
    escena.add(marcos);
    return { escena, uMar, uH, uM, liberar: () => [caja].forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(MW, MH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    const tomas: Toma[] = [
      // A · a ras del muro, se ven de cerca los huecos de las filas 3 y 8–11
      { hasta: tB, pos: [[-10, 5.6, 13], [-4, 5.0, 10.5]], mira: [[16, 4.2, 0], [18, 4.2, 0]], fov: [34, 32], dof: [30, 15, 9], mano: 0.8 },
      // B · travelling a lo largo del muro: pasan los huecos de sex hasta la fila 339
      { hasta: fin, pos: [[14, 6.5, 36], [334, 6.5, 36]], mira: [[22, 4.2, 0], [342, 4.2, 0]], fov: [30, 30], dof: [30, 36, 8], mano: 0.5 },
    ];
    const i = T < tB ? 0 : 1;
    const t = tomas[i];
    const t0 = i === 0 ? 0 : tB;
    const u = Math.min(1, Math.max(0, (T - t0) / Math.max(0.01, t.hasta - t0)));
    const e = u * u * (3 - 2 * u);
    const cam = camera as THREE.PerspectiveCamera;
    const pos = lerp3(t.pos[0], t.pos[1], e);
    const mira = lerp3(t.mira[0], t.mira[1], e);
    const d = mira.distanceTo(pos);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05 * t.mano;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.05 * t.mano;
    mira.x += Math.sin(T * 0.37 + 2.1) * 0.003 * d * t.mano;
    mira.y += Math.sin(T * 0.61 + 0.7) * 0.002 * d * t.mano;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003 * t.mano, 1, 0);
    cam.lookAt(mira);
    const foco = t.dof[1];
    cam.fov = (t.fov[0] + (t.fov[1] - t.fov[0]) * e) * (1 - 0.12 / foco);
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = MW / MH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    mundo.uH.uT.value = T;
    mundo.uH.uI.value = interpolate(T, luz, [0, 1], clamp);
    mundo.uM.uA.value = interpolate(T, [marco, marco + 0.8], [0, 1], clamp);
    renderCine(gl, mundo.escena, cam, post, { T, dof: [t.dof[0], foco, t.dof[2]], tint: i === 0 ? [0.99, 1, 1.02] : [1.03, 1, 0.95] });
  }, 1);
  return null;
};

const Mapa: React.FC<EscenaProps> = ({ lineas, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [m1, m2] = lineas;
  return (
    <>
      <AbsoluteFill style={{ background: "#000" }} />
      <div style={{ position: "absolute", left: 0, top: 100, width: MW, height: MH }}>
        <ThreeCanvas width={MW} height={MH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 34, near: 0.3, far: 4000 }}>
          <MuroCine frame={frame} tB={m2.at / fps} fin={frames / fps} luz={[en(m1, 0.55) / fps, en(m1, 0.85) / fps]} marco={en(m2, 0.4) / fps} />
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", left: 64, top: 124, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <Chip bg={C.bg2} color={C.ink} size={28}>
          344 filas × 7 columnas
        </Chip>
        <div style={{ height: 48 }}>
          <Aparece at={en(m1, 0.6)}>
            <Chip bg={C.purple} size={28}>
              faltan 19 → NaN
            </Chip>
          </Aparece>
        </div>
        <div style={{ height: 48 }}>
          <Aparece at={en(m2, 0.15)}>
            <Chip bg={C.purple} size={26}>
              sex: 11 huecos
            </Chip>
          </Aparece>
        </div>
        <div style={{ height: 48 }}>
          <Aparece at={en(m2, 0.4)}>
            <Chip bg={C.yellow} size={26}>
              filas 3 y 339: 5 huecos cada una
            </Chip>
          </Aparece>
        </div>
      </div>
      <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>Datos: Palmer Penguins (CC0)</div>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Inspeccionar los vacíos

const Inspeccionar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [i1, i2, i3] = lineas;
  const aSum = en(i1, 0.45);
  return (
    <>
      <Fase desde={0} hasta={i3.at}>
        <Split
          ratio={0.42}
          left={
            <Celda
              ancho={640}
              size={23}
              desde={0}
              resaltar={[0]}
              resaltarDesde={aSum}
              lineas={[{ at: i1.at + 10, py: "df.isna().sum()" }]}
              salida={sal(["species               0", "island                0", "bill_length_mm        2", "bill_depth_mm         2", "flipper_length_mm     2", "body_mass_g           2", "sex                  11", "dtype: int64"], aSum)}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
              <Celda
                ancho={940}
                size={22}
                n={2}
                desde={i2.at}
                lineas={[
                  { at: i2.at + 6, py: "print(df.isna().sum().sum())" },
                  { at: en(i2, 0.22), py: "print(df.isna().any(axis=1).sum())" },
                  { at: en(i2, 0.6), py: "(df.isna().mean() * 100).round(1)" },
                ]}
                salida={[
                  { t: "19", at: en(i2, 0.18) },
                  { t: "11", at: en(i2, 0.5) },
                  ...sal(["species              0.0", "island               0.0", "bill_length_mm       0.6", "  ...", "body_mass_g          0.6", "sex                  3.2", "dtype: float64"], en(i2, 0.82), 2),
                ]}
              />
              <div style={{ display: "flex", gap: 16, height: 50 }}>
                <Aparece at={en(i2, 0.18)}>
                  <Chip bg={C.purple} size={26}>
                    19 huecos
                  </Chip>
                </Aparece>
                <Aparece at={en(i2, 0.5)}>
                  <Chip bg={C.yellow} size={26}>
                    11 filas con alguno
                  </Chip>
                </Aparece>
                <Aparece at={en(i2, 0.85)}>
                  <Chip bg={C.green} size={26}>
                    sex: 3.2 %
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={i3.at}>
        <Stage gap={28}>
          <Mono size={26} color={C.dim}>
            df.loc[[3, 8, 339], [&apos;species&apos;, &apos;bill_length_mm&apos;, &apos;body_mass_g&apos;, &apos;sex&apos;]]
          </Mono>
          <TablaDF
            cols={["species", "bill_length_mm", "body_mass_g", "sex"]}
            idx={["3", "8", "339"]}
            filas={[
              ["Adelie", "NaN", "NaN", "NaN"],
              ["Adelie", "34.1", "3475.0", "NaN"],
              ["Gentoo", "NaN", "NaN", "NaN"],
            ]}
            size={40}
            idxLuz={C.yellow}
            celda={(c, r) => {
              const nan = c > 0 && (r !== 1 || c === 3);
              return nan && frame >= i3.at + 15 ? C.purple : undefined;
            }}
          />
          <div style={{ display: "flex", gap: 20, height: 56 }}>
            <Aparece at={en(i3, 0.35)}>
              <Chip bg={C.purple} size={28}>
                fila 8: solo le falta sex
              </Chip>
            </Aparece>
            <Aparece at={en(i3, 0.6)}>
              <Chip bg={C.yellow} size={28}>
                filas 3 y 339: sin medidas
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Elegir filas con dropna

const BarraN: React.FC<{ k: string; v: number; at: number; color: string }> = ({ k, v, at, color }) => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [at, at + 20], [0, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, height: 54 }}>
      <div style={{ width: 190, textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.dim }}>{k}</div>
      <div style={{ width: ((v - 300) / 44) * 360 * g, height: 44, borderRadius: 10, background: color }} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color, opacity: g }}>{v}</div>
    </div>
  );
};

const Dropna: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [d1, d2, d3] = lineas;
  const a = [d1.at + 30, en(d1, 0.6), en(d2, 0.3), en(d2, 0.55), en(d2, 0.85)];
  return (
    <>
      <Fase desde={0} hasta={d3.at}>
        <Split
          ratio={0.6}
          left={
            <Celda
              ancho={1000}
              size={22}
              desde={0}
              lineas={[
                { at: d1.at + 4, py: "print(len(df))" },
                { at: d1.at + 34, py: "print(len(df.dropna()))" },
                { at: d2.at + 4, py: "print(len(df.dropna(subset=['body_mass_g'])))" },
                { at: en(d2, 0.4), py: "print(len(df.dropna(thresh=5)))" },
                { at: en(d2, 0.68), py: "print(len(df.dropna(how='all')))" },
              ]}
              salida={[
                { t: "344", at: a[0] },
                { t: "333", at: a[1] },
                { t: "342", at: a[2] },
                { t: "342", at: a[3] },
                { t: "344", at: a[4] },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Mono size={24} color={C.dim}>
                filas que quedan
              </Mono>
              <BarraN k="df" v={344} at={a[0]} color={C.blue} />
              <BarraN k="dropna()" v={333} at={a[1]} color={C.green} />
              <BarraN k="subset" v={342} at={a[2]} color={C.green} />
              <BarraN k="thresh=5" v={342} at={a[3]} color={C.green} />
              <BarraN k="how='all'" v={344} at={a[4]} color={C.green} />
            </div>
          }
        />
      </Fase>
      <Fase desde={d3.at}>
        <Stage gap={34}>
          <Celda
            ancho={1100}
            size={28}
            n={2}
            desde={d3.at}
            resaltar={[0]}
            resaltarDesde={en(d3, 0.3)}
            lineas={[
              { at: d3.at + 6, py: "limpio = df.dropna()" },
              { at: en(d3, 0.5), py: "limpio.index[:5]" },
            ]}
            salida={[{ t: "Index([0, 1, 2, 4, 5], dtype='int64')", at: en(d3, 0.68) }]}
          />
          <div style={{ display: "flex", gap: 14, height: 80 }}>
            {["0", "1", "2", "3", "4", "5"].map((s) => {
              const falta = s === "3";
              const vis = frame >= en(d3, 0.7);
              return (
                <div key={s} style={{ width: 80, height: 80, borderRadius: 14, border: `4px ${falta ? "dashed" : "solid"} ${C.yellow}`, opacity: vis ? (falta ? 0.45 : 1) : 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.yellow }}>
                  {falta ? "" : s}
                </div>
              );
            })}
          </div>
          <div style={{ height: 56 }}>
            <Aparece at={en(d3, 0.2)}>
              <Chip bg={C.coral} size={30}>
                dropna devuelve una tabla nueva · df no cambia
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Rellenar datos faltantes

const Rellenar: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, r2, r3] = lineas;
  return (
    <>
      <Fase desde={0} hasta={r3.at}>
        <Split
          ratio={0.46}
          left={
            <Celda
              ancho={780}
              size={22}
              desde={0}
              lineas={[{ at: r1.at + 20, py: "df['sex'].fillna('unknown').value_counts()" }]}
              salida={sal(["sex", "MALE       168", "FEMALE     165", "unknown     11", "Name: count, dtype: int64"], en(r1, 0.75))}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
              <Celda
                ancho={860}
                size={21}
                n={2}
                desde={r2.at}
                lineas={[
                  { at: r2.at + 6, py: "mediana = df['body_mass_g'].median()" },
                  { at: en(r2, 0.2), py: "print(mediana)" },
                  { at: en(r2, 0.36), py: "df['body_mass_g'].fillna(mediana).loc[[3, 339]]" },
                ]}
                salida={[
                  { t: "4050.0", at: en(r2, 0.3) },
                  ...sal(["3      4050.0", "339    4050.0", "Name: body_mass_g, dtype: float64"], en(r2, 0.5)),
                ]}
              />
              <div style={{ display: "flex", gap: 16, height: 50 }}>
                <Aparece at={en(r2, 0.1)}>
                  <Chip bg={C.purple} size={26}>
                    nunca 0 gramos
                  </Chip>
                </Aparece>
                <Aparece at={en(r2, 0.7)}>
                  <Chip bg={C.yellow} size={26}>
                    fila 339 = Gentoo · su mediana: 5000
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={r3.at}>
        <Stage gap={32}>
          <Celda
            ancho={1300}
            size={26}
            n={3}
            desde={r3.at}
            resaltar={[0]}
            resaltarDesde={en(r3, 0.35)}
            lineas={[
              { at: r3.at + 6, py: "limpio = df.fillna({'sex': 'unknown', 'body_mass_g': mediana})" },
              { at: en(r3, 0.5), py: "limpio.isna().sum().sum()" },
            ]}
            salida={[{ t: "6", at: en(r3, 0.62) }]}
          />
          <div style={{ display: "flex", gap: 20, height: 56 }}>
            <Aparece at={en(r3, 0.25)}>
              <Chip bg={C.coral} size={30}>
                {"{columna: valor}"} → cada una con lo suyo
              </Chip>
            </Aparece>
            <Aparece at={en(r3, 0.7)}>
              <Chip bg={C.purple} size={30}>
                quedan 6: pico y aleta
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Limpiar duplicados

const Duplicados: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [u1, u2, u3] = lineas;
  const a347 = en(u2, 0.55);
  const a344 = en(u2, 0.85);
  const n = frame >= a344 ? 344 : frame >= a347 ? 347 : 344;
  return (
    <>
      <Fase desde={0} hasta={u3.at}>
        <Split
          ratio={0.62}
          left={
            <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
              <Celda ancho={1040} size={22} desde={0} lineas={[{ at: u1.at + 20, py: "print(df.duplicated().sum())" }]} salida={[{ t: "0", at: en(u1, 0.85) }]} />
              <Celda
                ancho={1040}
                size={22}
                n={2}
                desde={u2.at}
                resaltar={[2]}
                resaltarDesde={a344}
                lineas={[
                  { at: u2.at + 6, py: "doble = pd.concat([df, df.tail(3)])   # Ejemplo simplificado" },
                  { at: en(u2, 0.3), py: "print(len(doble), doble.duplicated().sum())" },
                  { at: en(u2, 0.65), py: "print(len(doble.drop_duplicates()))" },
                ]}
                salida={[
                  { t: "347 3", at: a347 },
                  { t: "344", at: a344 },
                ]}
              />
            </div>
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <Mono size={26} color={C.dim}>
                filas
              </Mono>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1, color: frame >= a344 ? C.green : frame >= a347 ? C.purple : C.ink }}>{n}</div>
              <div style={{ height: 50 }}>
                <Aparece at={a347}>
                  <Chip bg={frame >= a344 ? C.green : C.purple} size={26}>
                    {frame >= a344 ? "3 repetidas fuera" : "3 repetidas"}
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
        <Nota>La carga repetida es un ejemplo simplificado · los datos reales no tienen duplicados</Nota>
      </Fase>
      <Fase desde={u3.at}>
        <Stage direction="row" gap={40}>
          <Celda
            ancho={1220}
            size={21}
            n={3}
            desde={u3.at}
            resaltar={[0]}
            resaltarDesde={en(u3, 0.3)}
            lineas={[{ at: u3.at + 6, py: "df.drop_duplicates(subset=['species', 'island'])[['species', 'island']]" }]}
            salida={sal(["       species     island", "0       Adelie  Torgersen", "20      Adelie     Biscoe", "30      Adelie      Dream", "152  Chinstrap      Dream", "220     Gentoo     Biscoe"], en(u3, 0.45))}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
            <Aparece at={en(u3, 0.5)}>
              <Grande k="combinaciones" v="5" color={C.green} size={110} />
            </Aparece>
            <div style={{ height: 50 }}>
              <Aparece at={en(u3, 0.8)}>
                <Chip bg={C.yellow} size={26}>
                  keep=&apos;first&apos;: se queda la primera
                </Chip>
              </Aparece>
            </div>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Cálculos con vacíos

const Caja: React.FC<{ v: string; color: string }> = ({ v, color }) => (
  <div style={{ width: 150, height: 86, borderRadius: 16, border: `4px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color }}>{v}</div>
);

const Calculos: React.FC<EscenaProps> = ({ lineas }) => {
  const [c1, c2, c3] = lineas;
  const avisoAt = en(c3, 0.66);
  return (
    <>
      <Fase desde={0} hasta={c3.at}>
        <Split
          ratio={0.55}
          left={
            <Celda
              ancho={900}
              size={22}
              desde={0}
              lineas={[
                { at: c1.at + 6, py: "x = pd.Series([4000, None, 3000])" },
                { at: en(c1, 0.3), py: "print(x.sum(), x.mean(), x.count())" },
                { at: c2.at + 6, py: "print(x.mean(skipna=False))" },
                { at: en(c2, 0.55), py: "x + 100" },
              ]}
              salida={[
                { t: "7000.0 3500.0 2", at: en(c1, 0.55) },
                { t: "nan", at: en(c2, 0.35) },
                ...sal(["0    4100.0", "1       NaN", "2    3100.0", "dtype: float64"], en(c2, 0.75)),
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
              <div style={{ display: "flex", gap: 14 }}>
                <Caja v="4000" color={C.blue} />
                <Caja v="NaN" color={C.purple} />
                <Caja v="3000" color={C.blue} />
              </div>
              <Aparece at={en(c1, 0.55)}>
                <Mono size={32} color={C.green}>
                  7000 / 2 = 3500
                </Mono>
              </Aparece>
              <div style={{ height: 50 }}>
                <Aparece at={en(c1, 0.75)}>
                  <Chip bg={C.green} size={26}>
                    sum · mean · count saltan el NaN
                  </Chip>
                </Aparece>
              </div>
              <div style={{ height: 50 }}>
                <Aparece at={en(c2, 0.35)}>
                  <Chip bg={C.purple} size={26}>
                    skipna=False → nan
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={c3.at}>
        <Stage direction="row" gap={60} style={{ paddingBottom: 300 }}>
          <Celda
            ancho={880}
            size={23}
            n={2}
            desde={c3.at}
            lineas={[
              { at: c3.at + 6, py: "print(np.nan == np.nan)" },
              { at: en(c3, 0.3), py: "df['sex'].value_counts(dropna=False)" },
            ]}
            salida={[{ t: "False", at: en(c3, 0.15) }, ...sal(["sex", "MALE      168", "FEMALE    165", "NaN        11", "Name: count, dtype: int64"], en(c3, 0.45))]}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
            <Aparece at={en(c3, 0.15)}>
              <Grande k="NaN == NaN" v="False" color={C.purple} size={80} />
            </Aparece>
            <div style={{ height: 50 }}>
              <Aparece at={en(c3, 0.25)}>
                <Chip bg={C.green} size={26}>
                  para buscar vacíos: isna()
                </Chip>
              </Aparece>
            </div>
          </div>
        </Stage>
        <Sequence from={avisoAt} layout="none">
          <AvisoNotebook at={0} ruta={NB} />
        </Sequence>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 330 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Día sin ventas = 0">
          <Fijo texto="ventas.fillna(0).sum()" size={21} />
          <Res>215.0</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Estación del clima" dato="Cero inventa frío">
          <Fijo texto="temp.mean()" size={21} />
          <Res>14.6</Res>
          <Fijo texto="temp.fillna(0).mean()" size={21} />
          <Res color={C.purple}>9.7</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Contactos" dato="Repetidos al importar">
          <Fijo texto="contactos.drop_duplicates(" size={21} />
          <Fijo texto="    subset=['telefono'])" size={21} />
          <Res>Ana · Luis</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 10 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  return (
    <>
      <PlusDatos />
      <Fase desde={0} hasta={p2.at}>
        <Stage gap={30}>
          <Celda
            ancho={1500}
            size={23}
            desde={0}
            lineas={[
              { at: p1.at + 6, py: "from sklearn.linear_model import LinearRegression" },
              { at: en(p1, 0.3), py: "LinearRegression().fit(df[['flipper_length_mm']], df['body_mass_g'])" },
            ]}
            salida={[{ t: "ValueError: Input X contains NaN.", at: en(p1, 0.75) }]}
          />
          <div style={{ height: 56 }}>
            <Aparece at={en(p1, 0.75)}>
              <Chip bg={C.purple} size={30}>
                un NaN y el modelo ni arranca
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={p2.at}>
        <Stage gap={30}>
          <Celda
            ancho={1560}
            size={21}
            n={2}
            desde={p2.at}
            resaltar={[0]}
            resaltarDesde={en(p2, 0.25)}
            lineas={[
              { at: p2.at + 6, py: "datos = df.dropna(subset=['flipper_length_mm', 'body_mass_g'])" },
              { at: en(p2, 0.2), py: "print(len(datos))" },
              { at: en(p2, 0.4), py: "modelo = LinearRegression().fit(datos[['flipper_length_mm']], datos['body_mass_g'])" },
              { at: en(p2, 0.62), py: "round(modelo.coef_[0], 1)" },
            ]}
            salida={[
              { t: "342", at: en(p2, 0.3) },
              { t: "49.7", at: en(p2, 0.8) },
            ]}
          />
          <div style={{ height: 56 }}>
            <Aparece at={en(p2, 0.8)}>
              <Chip bg={C.green} size={30}>
                cada mm de aleta ≈ +49.7 g
              </Chip>
            </Aparece>
          </div>
        </Stage>
        <Nota>scikit-learn 1.10.0 · {FUENTE}</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 11 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Pista: fillna con diccionario, luego dropna() · escribe tus respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={32}>Rellena sex con &apos;unknown&apos; y luego quita las filas con huecos:</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Cuántas filas quedan?</Mono>
            <Mono size={34}>2) ¿Promedio de flipper_length_mm? (1 decimal)</Mono>
            <Mono size={34}>3) ¿Cuántos &apos;unknown&apos; sobreviven?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["isna().sum() antes de todo", "dropna borra · fillna rellena", "mean() salta los NaN · NaN ≠ NaN"]}
      />
    </>
  );
};

const CierreI01: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.55); // «¿Te sirvió?…»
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
              <span style={{ color: C.green, fontSize: 40 }}>más datos reales, más limpieza</span>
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

export const I01 = leerGuion(guion);

export const I01Limpiar: React.FC = () => (
  <VideoLargo
    guion={I01}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      mapa: Mapa,
      inspeccionar: Inspeccionar,
      dropna: Dropna,
      rellenar: Rellenar,
      duplicados: Duplicados,
      calculos: Calculos,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreI01,
    }}
  />
);
