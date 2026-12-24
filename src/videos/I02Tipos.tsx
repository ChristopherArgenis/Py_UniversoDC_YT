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
import guion from "../guiones/i02-tipos.json";
import { IntroPandas } from "./IntroPandas";

// Intro 3D del logo, justo después del gancho (regla del dueño: en todos los videos).
const Intro: React.FC<EscenaProps> = () => <IntroPandas nivel="intermedio" />;

// Pandas intermedio · Video 2 · Tipos, texto y fechas (Plantilla A, ESTILO 2, LEY de apertura: trampa → solución < 0:15).
// Datos reales: viajes de taxi de NYC, marzo de 2019 (NYC TLC, copia de seaborn-data). Salidas reales de pandas 3.0.5.
// Escena 3D «partes» con el look de cine: 24 torres = viajes por hora.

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

const Lado: React.FC<{ top: number; at: number; children: React.ReactNode }> = ({ top, at, children }) => (
  <div style={{ position: "absolute", left: 1330, top }}>
    <Aparece at={at}>{children}</Aparece>
  </div>
);

// ---------------------------------------------------------------- 1 · Gancho (trampa; solución en pantalla ≈ 0:11.5)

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
          lineas={[
            { at: -60, py: "df = pd.read_csv('taxis.csv')" },
            { at: -60, py: "df['pickup'].dt.hour" },
          ]}
          salida={[{ t: "AttributeError: Can only use .dt accessor with datetimelike values", at: -60 }]}
        />
      </div>
      <div style={{ position: "absolute", left: 120, top: 420 }}>
        <Celda
          ancho={1120}
          size={26}
          n={2}
          desde={sol}
          vivo
          resaltar={[0]}
          resaltarDesde={sol + 20}
          lineas={[
            { at: sol + 2, py: "df['pickup'] = pd.to_datetime(df['pickup'])" },
            { at: sol + 16, py: "df['pickup'].dt.hour.value_counts().idxmax()" },
          ]}
          salida={[{ t: "18", at: corre }]}
        />
      </div>
      <Lado top={150} at={0}>
        <Grande v="¿?" k="la hora con más taxis" color={C.purple} size={96} />
      </Lado>
      <Lado top={420} at={corre + 6}>
        <Grande v="18:00" k="417 viajes" color={C.green} />
      </Lado>
      <div style={{ position: "absolute", left: 1330, top: 700 }}>
        <TeclaEjecutar at={corre} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 700, height: 60 }}>
        <Aparece at={g3.at}>
          <div style={{ display: "flex", gap: 16 }}>
            <Chip bg={C.blue} size={28}>tipos</Chip>
            <Chip bg={C.coral} size={28}>texto</Chip>
            <Chip bg={C.yellow} size={28}>fechas</Chip>
          </div>
        </Aparece>
      </div>
      <Nota>{FUENTE}</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Tipos de datos

const Tipos: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const L = 120;
  const T = 220;
  const dt = en(t1, 0.2);
  return (
    <>
      <Titulo texto="¿Qué tipo es cada columna?" clave="tipo" />
      <Fase desde={0} hasta={t3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1100}
            size={26}
            desde={0}
            foco={{ linea: 0, de: en(t1, 0.75), a: t2.at - 10 }}
            lineas={[{ at: t1.at + 8, py: "df[['pickup', 'passengers', 'fare', 'color']].dtypes" }]}
            salida={sal(["pickup           str", "passengers     int64", "fare         float64", "color            str", "dtype: object"], dt)}
          />
        </div>
        <Anotacion de={en(t1, 0.72)} a={t2.at - 12} texto="pickup es texto, no fecha" x={575} y={T + 182} />
        <div style={{ position: "absolute", left: L, top: 640 }}>
          <Celda
            ancho={1100}
            size={24}
            n={2}
            desde={t2.at}
            vivo
            lineas={[
              { at: t2.at + 6, py: "df['color'].memory_usage(deep=True)" },
              { at: en(t2, 0.3), py: "df['color'].astype('category').memory_usage(deep=True)" },
            ]}
            salida={[
              { t: "352965", at: en(t2, 0.55) },
              { t: "6674", at: en(t2, 0.6) },
            ]}
          />
        </div>
        <Lado top={660} at={en(t2, 0.7)}>
          <Grande v="53×" k="menos memoria" color={C.green} />
          <div style={{ fontFamily: MONO, fontSize: 20, color: C.dim, marginTop: 10 }}>medido con pandas 3.0.5</div>
        </Lado>
      </Fase>
      <Fase desde={t3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={24}
            n={3}
            desde={t3.at}
            vivo
            foco={{ linea: 1, de: en(t3, 0.4), a: en(t3, 0.78) }}
            lineas={[
              { at: t3.at + 6, py: "s = pd.Series(['12.5', '8', 'N/A', '1,200'])" },
              { at: en(t3, 0.33), py: "pd.to_numeric(s, errors='coerce').tolist()" },
              { at: en(t3, 0.72), py: "pd.to_numeric(s.str.replace(',', ''), errors='coerce').tolist()" },
            ]}
            salida={[
              { t: "[12.5, 8.0, nan, nan]", at: en(t3, 0.62) },
              { t: "[12.5, 8.0, nan, 1200.0]", at: en(t3, 0.92) },
            ]}
          />
        </div>
        <Anotacion de={en(t3, 0.45)} a={en(t3, 0.72)} texto="lo que no es número → NaN" x={punto(L, T, 24, 1, 42).x} y={punto(L, T, 24, 1, 0).y} />
        <div style={{ position: "absolute", left: L, top: 640, display: "flex", gap: 16, height: 60 }}>
          <Aparece at={en(t3, 0.15)}>
            <Chip bg={C.purple} size={28}>.astype(float) → ValueError con &apos;N/A&apos;</Chip>
          </Aparece>
        </div>
        <Nota>Ejemplo simplificado</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Limpiar texto

const Texto: React.FC<EscenaProps> = ({ lineas }) => {
  const [s1, s2, s3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="Limpiar texto con .str" clave=".str" />
      <Fase desde={0} hasta={s3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1120}
            size={24}
            desde={0}
            vivo
            foco={{ linea: 0, de: en(s1, 0.2), a: en(s1, 0.6) }}
            lineas={[{ at: s1.at + 6, py: "df['pickup_zone'].str.contains('Airport', na=False).sum()" }]}
            salida={[{ t: "297", at: en(s1, 0.8) }]}
          />
        </div>
        <Anotacion de={en(s1, 0.22)} a={en(s1, 0.6)} texto="toda la columna, sin ciclos" x={punto(L, T, 24, 0, 57).x} y={punto(L, T, 24, 0, 0).y} />
        <Lado top={T + 10} at={en(s1, 0.82)}>
          <Grande v="297" k="viajes desde un aeropuerto" color={C.green} />
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <Chip bg={C.bg2} color={C.ink} size={24}>JFK 151</Chip>
            <Chip bg={C.bg2} color={C.ink} size={24}>LaGuardia 146</Chip>
          </div>
        </Lado>
        <div style={{ position: "absolute", left: L, top: 560 }}>
          <Celda
            ancho={1120}
            size={22}
            n={2}
            desde={s2.at}
            vivo
            lineas={[
              { at: en(s2, 0.3), py: "df['pickup_zone'].str.contains('airport', na=False).sum()" },
              { at: en(s2, 0.68), py: "df['pickup_zone'].str.contains('airport', case=False, na=False).sum()" },
            ]}
            salida={[
              { t: "0", at: en(s2, 0.62) },
              { t: "297", at: en(s2, 0.92) },
            ]}
          />
        </div>
        <Lado top={580} at={s2.at}>
          <Chip bg={C.purple} size={26}>26 zonas vacías → na=False</Chip>
        </Lado>
        <Lado top={650} at={en(s2, 0.62)}>
          <Chip bg={C.yellow} size={26}>distingue mayúsculas → case=False</Chip>
        </Lado>
      </Fase>
      <Fase desde={s3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={24}
            n={3}
            desde={s3.at}
            vivo
            foco={{ linea: 2, de: en(s3, 0.5), a: s3.at + s3.frames + 20 }}
            lineas={[
              { at: s3.at + 6, py: "m = pd.Series([' Manhattan', 'manhattan ', 'MANHATTAN', 'Queens'])" },
              { at: en(s3, 0.18), py: "m.value_counts()" },
              { at: en(s3, 0.5), py: "m.str.strip().str.title().value_counts()" },
            ]}
            salida={[
              ...sal(["' Manhattan'  1 · 'manhattan '  1 · 'MANHATTAN'  1 · 'Queens'  1"], en(s3, 0.3)),
              ...sal(["Manhattan    3", "Queens       1"], en(s3, 0.85)),
            ]}
          />
        </div>
        <Anotacion de={en(s3, 0.55)} a={s3.at + s3.frames + 20} texto="strip: espacios · title: mayúsculas" x={punto(L, T, 24, 2, 41).x} y={punto(L, T, 24, 2, 0).y} />
        <Lado top={640} at={en(s3, 0.3)}>
          <Grande v="4" k="valores «distintos»" color={C.purple} size={90} />
        </Lado>
        <Nota>Ejemplo simplificado</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Convertir fechas

const Fechas: React.FC<EscenaProps> = ({ lineas }) => {
  const [f1, f2, f3] = lineas;
  const L = 120;
  const T = 220;
  return (
    <>
      <Titulo texto="De texto a fecha" clave="fecha" />
      <Fase desde={0} hasta={f3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1120}
            size={24}
            desde={0}
            vivo
            foco={{ linea: 2, de: en(f1, 0.55), a: f1.at + f1.frames }}
            lineas={[
              { at: f1.at + 6, py: "df['pickup'] = pd.to_datetime(df['pickup'])" },
              { at: en(f1, 0.18), py: "df['dropoff'] = pd.to_datetime(df['dropoff'])" },
              { at: en(f1, 0.55), py: "duracion = df['dropoff'] - df['pickup']" },
              { at: en(f1, 0.75), py: "duracion.iloc[0]" },
            ]}
            salida={[{ t: "Timedelta('0 days 00:06:15')", at: en(f1, 0.88) }]}
          />
        </div>
        <Anotacion de={en(f1, 0.58)} a={f1.at + f1.frames - 6} texto="fecha − fecha = duración" x={punto(L, T, 24, 2, 38).x} y={punto(L, T, 24, 2, 0).y} />
        <Lado top={T + 10} at={en(f1, 0.3)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Mono size={30} color={C.dim}>str</Mono>
            <Mono size={30} color={C.yellow}>↓</Mono>
            <Mono size={34} color={C.green}>datetime64</Mono>
          </div>
        </Lado>
        <div style={{ position: "absolute", left: L, top: 640 }}>
          <Celda
            ancho={1120}
            size={24}
            n={2}
            desde={f2.at}
            vivo
            lineas={[
              { at: f2.at + 6, py: "minutos = duracion.dt.total_seconds() / 60" },
              { at: en(f2, 0.45), py: "round(minutos.mean(), 1)" },
            ]}
            salida={[{ t: "14.3", at: en(f2, 0.78) }]}
          />
        </div>
        <Lado top={640} at={en(f2, 0.8)}>
          <Grande v="14.3 min" k="dura un viaje, en promedio" color={C.green} size={90} />
        </Lado>
      </Fase>
      <Fase desde={f3.at}>
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1180}
            size={24}
            n={3}
            desde={f3.at}
            vivo
            lineas={[
              { at: f3.at + 6, py: "pd.to_datetime('03/04/2019')" },
              { at: en(f3, 0.38), py: "pd.to_datetime('03/04/2019', dayfirst=True)" },
              { at: en(f3, 0.7), py: "pd.to_datetime(pd.Series(['2019-03-01', 'mañana']), errors='coerce')" },
            ]}
            salida={[
              { t: "Timestamp('2019-03-04 00:00:00')", at: en(f3, 0.2) },
              { t: "Timestamp('2019-04-03 00:00:00')", at: en(f3, 0.6) },
              ...sal(["0   2019-03-01", "1          NaT"], en(f3, 0.9)),
            ]}
          />
        </div>
        <Lado top={T + 20} at={en(f3, 0.2)}>
          <Grande v="4 de marzo" k="primero el mes" color={C.blue} size={70} />
        </Lado>
        <Lado top={T + 200} at={en(f3, 0.6)}>
          <Grande v="3 de abril" k="dayfirst=True" color={C.yellow} size={70} />
        </Lado>
        <Lado top={T + 380} at={en(f3, 0.9)}>
          <Grande v="NaT" k="no es fecha" color={C.purple} size={70} />
        </Lado>
        <Nota>Ejemplo simplificado</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Partes de la fecha (3D con look de cine)

// Viajes por hora (0–23 h), contados en taxis.csv con pandas 3.0.5.
const POR_HORA = [205, 110, 101, 67, 57, 51, 142, 221, 313, 319, 325, 295, 334, 316, 360, 330, 336, 388, 417, 406, 368, 355, 321, 296];
const MW = 1920;
const MH = 790;
const PASO = 2.3;
const altura = (n: number) => (n / 417) * 13;
const SOL_SKY = new THREE.Vector3(SOL_DORADO.x * 0.6, SOL_DORADO.y, SOL_DORADO.z).normalize();

const VS_T = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
attribute float aId;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position; vId = aId;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_T = /* glsl */ `
${ATMOSFERA}
uniform float uT; uniform float uLuz; uniform float uPico; uniform float uMin;
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.25) / 1.25, 0.0, 1.0);
  vec3 amb = vec3(0.22, 0.30, 0.50) * (0.5 + 0.5 * n.y);
  vec3 alb = vec3(0.20, 0.23, 0.32);
  vec3 col = alb * (amb * 0.6 + uSunCol * wrap * 1.3);
  // ventanas encendidas en las caras laterales
  if (abs(n.y) < 0.5) {
    vec2 uv = vec2((abs(n.x) > 0.5 ? vWp.z : vWp.x) * 1.5, vWp.y * 1.15);
    vec2 c = fract(uv); vec2 id = floor(uv);
    float ventana = step(0.22, c.x) * step(c.x, 0.78) * step(0.25, c.y) * step(c.y, 0.75);
    float on = step(0.42, h(id + vId * 7.0));
    vec3 tono = mix(vec3(1.0, 0.78, 0.45), vec3(0.9, 0.95, 1.0), h(id * 1.7));
    float pico = step(17.5, vId) * step(vId, 18.5);
    vec3 luzPico = vec3(0.91, 0.02, 0.53) * 2.2;
    float minimo = step(4.5, vId) * step(vId, 5.5);
    vec3 base = mix(tono * 1.6 * uLuz, vec3(0.36, 0.55, 1.0) * 2.4, minimo * uMin);
    col += ventana * on * mix(base, luzPico * (0.6 + 0.4 * sin(uT * 3.0)), pico * uPico);
  }
  // techo del pico encendido
  float picoTecho = step(17.5, vId) * step(vId, 18.5) * step(0.5, n.y);
  col += picoTecho * vec3(0.91, 0.02, 0.53) * 3.0 * uPico;
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;
const VS_ISLA = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position; vId = 0.0;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_ISLA = /* glsl */ `
${ATMOSFERA}
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
void main(){
  vec3 n = normalize(vN);
  float wrap = clamp((dot(n, uSun) + 0.2) / 1.2, 0.0, 1.0);
  vec3 col = vec3(0.16, 0.17, 0.2) * (vec3(0.25, 0.32, 0.5) * 0.5 + uSunCol * wrap * 1.2);
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const Skyline: React.FC<{ frame: number; fin: number; pico: number; minimo: number }> = ({ frame, fin, pico, minimo }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;
  const comun = useMemo(() => uniformsCine(SOL_SKY, undefined, 0.0016), []);
  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const { uMar } = cieloYMar(escena, comun);
    const uT = { ...comun, uT: { value: 0 }, uLuz: { value: 1 }, uPico: { value: 0 }, uMin: { value: 0 } };
    const geo = new THREE.BoxGeometry(1.6, 1, 1.6);
    geo.translate(0, 0.5, 0);
    const ids = new Float32Array(24).map((_, i) => i);
    geo.setAttribute("aId", new THREE.InstancedBufferAttribute(ids, 1));
    const torres = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ vertexShader: VS_T, fragmentShader: FS_T, uniforms: uT }), 24);
    const m = new THREE.Matrix4();
    POR_HORA.forEach((n, i) => {
      m.makeScale(1, altura(n), 1).setPosition(i * PASO, 0.6, 0);
      torres.setMatrixAt(i, m);
    });
    torres.frustumCulled = false;
    escena.add(torres);
    const gIsla = new THREE.BoxGeometry(24 * PASO + 4, 1.2, 6);
    const isla = new THREE.Mesh(gIsla, new THREE.ShaderMaterial({ vertexShader: VS_ISLA, fragmentShader: FS_ISLA, uniforms: comun }));
    isla.position.set(11.5 * PASO, 0, 0);
    escena.add(isla);
    return { escena, uMar, uT, liberar: () => [geo, gIsla].forEach((g) => g.dispose()) };
  }, [comun]);
  const post = useMemo(() => crearPostCine(MW, MH), []);
  useEffect(() => () => {
    post.liberar();
    mundo.liberar();
  }, [post, mundo]);

  useFrame(() => {
    const T = tRef.current;
    // Un solo plano: travelling lateral de la madrugada (0 h) a la torre de las 18 h, que se enciende.
    const u = Math.min(1, Math.max(0, T / Math.max(0.01, fin)));
    const e = u * u * (3 - 2 * u);
    const cam = camera as THREE.PerspectiveCamera;
    // De todo el skyline (0–23 h) a la torre de las 18 h.
    const pos = new THREE.Vector3(26.5 + e * (18 * PASO - 26.5), 6 + e * 1.5, 62 - e * 30);
    const mira = new THREE.Vector3(26.5 + e * (18 * PASO - 26.5), 5.5 + e * 1.5, 0);
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.04;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.04;
    mira.y += Math.sin(T * 0.61 + 0.7) * 0.03;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.003, 1, 0);
    cam.lookAt(mira);
    cam.fov = 38;
    cam.near = 0.3;
    cam.far = 4000;
    cam.aspect = MW / MH;
    cam.updateProjectionMatrix();
    mundo.uMar.uT.value = T;
    mundo.uT.uT.value = T;
    mundo.uT.uPico.value = interpolate(T, [pico, pico + 0.8], [0, 1], clamp);
    mundo.uT.uMin.value = interpolate(T, [minimo, minimo + 0.6, pico, pico + 0.6], [0, 1, 1, 0], clamp);
    renderCine(gl, mundo.escena, cam, post, { T, dof: [26, pos.distanceTo(mira), 7], tint: [1.03, 1, 0.96] });
  }, 1);
  return null;
};

const Partes: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [q1, q2, q3] = lineas;
  const L = 120;
  const T = 220;
  const aviso = en(q3, 0.62);
  return (
    <>
      <Fase desde={0} hasta={q2.at}>
        <Titulo texto="Las partes de una fecha" clave="partes" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1120}
            size={26}
            desde={0}
            vivo
            lineas={[
              { at: q1.at + 6, py: "df['pickup'].dt.hour.head(3).tolist()" },
              { at: en(q1, 0.4), py: "df['pickup'].dt.day_name().head(3).tolist()" },
            ]}
            salida={[
              { t: "[20, 16, 17]", at: en(q1, 0.35) },
              { t: "['Saturday', 'Monday', 'Wednesday']", at: en(q1, 0.62) },
            ]}
          />
        </div>
        <Anotacion de={en(q1, 0.08)} a={en(q1, 0.38)} texto=".dt abre la fecha" x={punto(L, T, 26, 0, 13, false).x} y={punto(L, T, 26, 0, 0, false).y} />
        <div style={{ position: "absolute", left: L, top: 560, display: "flex", gap: 16, height: 60 }}>
          {[
            [".hour", 0.12, C.blue],
            [".day_name()", 0.42, C.coral],
            [".month", 0.66, C.yellow],
          ].map(([t, x, c]) => (
            <Aparece key={t as string} at={en(q1, x as number)}>
              <Chip bg={c as string} size={30}>{t as string}</Chip>
            </Aparece>
          ))}
        </div>
        <Lado top={T + 10} at={en(q1, 0.8)}>
          <Grande v="sábado" k="20:00 · el primer viaje" color={C.green} size={90} />
        </Lado>
      </Fase>
      <Fase desde={q2.at} hasta={q3.at}>
        <AbsoluteFill style={{ background: "#000" }} />
        <Sequence from={q2.at} layout="none">
          <div style={{ position: "absolute", left: 0, top: 100, width: MW, height: MH }}>
            <ThreeCanvas width={MW} height={MH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 38, near: 0.3, far: 4000 }}>
              <Skyline frame={frame - q2.at} fin={q2.frames / fps} pico={(q2.frames * 0.6) / fps} minimo={(q2.frames * 0.25) / fps} />
            </ThreeCanvas>
          </div>
        </Sequence>
        <div style={{ position: "absolute", left: 64, top: 124, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
          <Chip bg={C.bg2} color={C.ink} size={28}>viajes por hora · 1 torre = 1 hora</Chip>
          <div style={{ height: 48 }}>
            <Aparece at={en(q2, 0.25)}>
              <Chip bg={C.blue} size={28}>5:00 → 51 (mínimo)</Chip>
            </Aparece>
          </div>
          <div style={{ height: 48 }}>
            <Aparece at={en(q2, 0.62)}>
              <Chip bg={MAGENTA} color={C.ink} size={28}>18:00 → 417 (máximo)</Chip>
            </Aparece>
          </div>
        </div>
        <div style={{ position: "absolute", right: 64, top: 124, fontFamily: MONO, fontSize: 20, color: C.ink, background: "#0b1020cc", padding: "6px 12px", borderRadius: 8 }}>Datos: NYC TLC · marzo de 2019</div>
      </Fase>
      <Fase desde={q3.at}>
        <Titulo texto="¿Qué día se pide más taxi?" clave="día" />
        <div style={{ position: "absolute", left: L, top: T }}>
          <Celda
            ancho={1120}
            size={24}
            n={2}
            desde={q3.at}
            vivo
            lineas={[
              { at: q3.at + 6, py: "df['pickup'].dt.day_name().value_counts().head(3)" },
              { at: en(q3, 0.3), py: "round((df['pickup'].dt.dayofweek >= 5).mean() * 100, 1)" },
            ]}
            salida={[...sal(["Friday       1115", "Saturday     1046", "Wednesday     966"], en(q3, 0.12)), { t: "29.8", at: en(q3, 0.52) }]}
          />
        </div>
        <Lado top={T + 10} at={en(q3, 0.14)}>
          <Grande v="viernes" k="1,115 viajes" color={C.green} size={90} />
        </Lado>
        <Lado top={T + 230} at={en(q3, 0.5)}>
          <Grande v="29.8 %" k="en fin de semana (dayofweek ≥ 5)" color={C.yellow} size={80} />
        </Lado>
        <Sequence from={aviso} layout="none">
          <AvisoNotebook at={0} ruta={NB} />
        </Sequence>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 330 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tienda" dato="Mes con más ventas">
          <Fijo texto="pd.to_datetime(ventas['fecha'])" size={20} />
          <Fijo texto="  .dt.month.value_counts()" size={20} />
          <Res>2 (febrero): 2 · 1: 1</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Laboratorio" dato="'21.5 °C' → número">
          <Fijo texto="lecturas.str.replace(' °C', '')" size={20} />
          <Fijo texto="  .astype(float).mean()" size={20} />
          <Res>21.5</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Agenda" dato="Teléfonos con guiones">
          <Fijo texto="telefonos.str.replace('-', '')" size={20} />
          <Res>5550102030</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  return (
    <>
      <PlusDatos />
      <Fase desde={0} hasta={p2.at}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200, gap: 40, flexDirection: "row" }}>
          <Mono size={44} color={C.purple}>&apos;2019-03-23 20:21:09&apos;</Mono>
          <Aparece at={en(p1, 0.55)}>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <Mono size={60} color={C.yellow}>→</Mono>
              <div style={{ display: "flex", gap: 14 }}>
                {["20", "5", "True"].map((v) => (
                  <div key={v} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 48, color: C.green, background: C.bg2, padding: "10px 24px", borderRadius: 14 }}>{v}</div>
                ))}
              </div>
            </div>
          </Aparece>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", height: 60 }}>
          <Aparece at={en(p1, 0.3)}>
            <Chip bg={C.purple} size={30}>texto → el modelo no lo entiende</Chip>
          </Aparece>
        </div>
      </Fase>
      <Fase desde={p2.at}>
        <div style={{ position: "absolute", left: 200, top: 220 }}>
          <Celda
            ancho={1100}
            size={24}
            desde={p2.at}
            vivo
            lineas={[
              { at: p2.at + 6, py: "df['hora'] = df['pickup'].dt.hour" },
              { at: en(p2, 0.18), py: "df['dia'] = df['pickup'].dt.dayofweek" },
              { at: en(p2, 0.34), py: "df['finde'] = df['dia'] >= 5" },
              { at: en(p2, 0.5), py: "df[['pickup', 'hora', 'dia', 'finde']].head(3)" },
            ]}
            salida={sal(["               pickup  hora  dia  finde", "0 2019-03-23 20:21:09    20    5   True", "1 2019-03-04 16:11:55    16    0  False", "2 2019-03-27 17:53:01    17    2  False"], en(p2, 0.66))}
          />
        </div>
        <div style={{ position: "absolute", left: 1360, top: 260 }}>
          <Aparece at={en(p2, 0.75)}>
            <Grande v="3" k="columnas nuevas para el modelo" color={C.green} size={110} />
          </Aparece>
        </div>
        <Nota>{FUENTE}</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Pista: resta las fechas y usa .dt.total_seconds() / 60 · escribe tus respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Mono size={32}>Duración de cada viaje en minutos (dropoff − pickup):</Mono>
            <div style={{ height: 10 }} />
            <Mono size={34}>1) ¿Cuántos viajes duraron más de 60 min?</Mono>
            <Mono size={34}>2) ¿Cuánto duró el más largo? (1 decimal)</Mono>
            <Mono size={34}>3) ¿Qué día de la semana fue?</Mono>
            <div style={{ height: 40 }} />
          </div>
        }
        ideas={["astype · to_numeric corrigen tipos", ".str limpia toda la columna", "to_datetime + .dt: hora, día, mes"]}
      />
    </>
  );
};

const CierreI02: React.FC<EscenaProps> = (props) => {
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

export const I02 = leerGuion(guion);

export const I02Tipos: React.FC = () => (
  <VideoLargo
    guion={I02}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      tipos: Tipos,
      texto: Texto,
      fechas: Fechas,
      partes: Partes,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreI02,
    }}
  />
);
