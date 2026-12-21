import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { Escena3D, texturaTexto } from "../kit/tres";
import { TablaDF } from "../kit/tabla";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/p04-resumir.json";
import masasJson from "../datos/pinguinos-masas.json";

// Pandas básico · Video 4 · Resume tus datos con pandas (Plantilla A, LEY de apertura: el gancho es lo primero).
// Datos: Palmer Penguins (CC0). Todas las salidas son las reales de pandas 3.0.5 (ver `codigo` del guion y el notebook).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: Palmer Penguins · Gorman, Williams y Fraser (2014) · Palmer Station LTER · CC0";
const MASAS: number[] = masasJson.masas;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const DF_COLS = ["species", "island", "bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g", "sex"];
const HEAD3 = [
  ["Adelie", "Torgersen", "39.1", "18.7", "181.0", "3750.0", "MALE"],
  ["Adelie", "Torgersen", "39.5", "17.4", "186.0", "3800.0", "FEMALE"],
  ["Adelie", "Torgersen", "40.3", "18.0", "195.0", "3250.0", "FEMALE"],
];
const TEXTO = [0, 1, 6];

// ---------------------------------------------------------------- 1 · Gancho (cuadro 0 lleno; la solución en g2, ≈0:09)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, g2] = lineas;
  const sol = g2.at + 20;
  const luz = (c: number) => (TEXTO.includes(c) ? C.purple : frame >= sol + 20 ? C.green : undefined);
  return (
    <>
      <Stage gap={30}>
        <TablaDF cols={DF_COLS} idx={["0", "1", "2"]} filas={HEAD3} size={24} cab={luz} />
        <div style={{ display: "flex", gap: 40, alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
            <Celda ancho={790} size={22} desde={-30} lineas={[{ at: -60, py: "df.mean()" }]} salida={[{ t: "TypeError: Cannot perform reduction", at: -60 }, { t: "'mean' with string dtype", at: -60 }]} />
            <Mono size={22} color={C.purple}>
              columnas de texto: species · island · sex
            </Mono>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
            <Celda
              ancho={790}
              size={22}
              n={2}
              desde={sol}
              resaltar={[0]}
              resaltarDesde={sol + 30}
              lineas={[{ at: sol + 4, py: "df.mean(numeric_only=True)" }]}
              salida={["bill_length_mm         43.921930", "bill_depth_mm          17.151170", "flipper_length_mm     200.915205", "body_mass_g          4201.754386", "dtype: float64"].map((t, i) => ({ t, at: sol + 26 + i * 3 }))}
            />
            <div style={{ height: 46 }}>
              <Aparece at={sol + 40}>
                <Chip bg={C.green} size={26}>
                  solo las columnas de números
                </Chip>
              </Aparece>
            </div>
          </div>
        </div>
      </Stage>
      <Nota>{FUENTE} · En pandas 2 el mensaje del error cambia</Nota>
      <Sfx src="whoosh.wav" at={sol} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 2 · Columnas numéricas

const RANGO: [number, number] = [2700, 6300];
const ANCHO_REGLA = 760;
const xDe = (v: number) => ((v - RANGO[0]) / (RANGO[1] - RANGO[0])) * (ANCHO_REGLA - 60) + 30;

const Regla: React.FC<{ marcas: { v: number; t: string; c: string; at: number; arriba?: boolean }[]; extremos: number }> = ({ marcas, extremos }) => {
  const frame = useCurrentFrame();
  const ext = interpolate(frame, [extremos, extremos + 10], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: ANCHO_REGLA, height: 200 }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 98, height: 6, borderRadius: 3, background: `${C.dim}66` }} />
      {[RANGO[0], RANGO[1]].map((v) => (
        <div key={v} style={{ position: "absolute", left: xDe(v) - 60, width: 120, top: 116, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: ext > 0 ? C.green : C.dim, opacity: 0.4 + 0.6 * ext }}>
          {v.toFixed(1)}
        </div>
      ))}
      {[RANGO[0], RANGO[1]].map((v) => (
        <div key={`p${v}`} style={{ position: "absolute", left: xDe(v) - 9, top: 92, width: 18, height: 18, borderRadius: 9, background: ext > 0 ? C.green : C.dim }} />
      ))}
      {marcas.map((m) => {
        const o = interpolate(frame, [m.at, m.at + 8], [0, 1], clamp);
        return (
          <div key={m.t} style={{ opacity: o }}>
            <div style={{ position: "absolute", left: xDe(m.v) - 3, top: m.arriba ? 54 : 98, width: 6, height: 50, background: m.c }} />
            <div style={{ position: "absolute", left: xDe(m.v) - 150, width: 300, top: m.arriba ? 6 : 150, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 24, color: m.c }}>
              {m.t}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Numericas: React.FC<EscenaProps> = ({ lineas }) => {
  const [n1, n2, n3] = lineas;
  const aMean = n1.at + 180;
  const aMed = n1.at + 300;
  const aMinMax = n2.at + 5;
  const aCount = n2.at + 250;
  return (
    <Split
      ratio={0.5}
      left={
        <Celda
          ancho={780}
          size={24}
          desde={0}
          lineas={[
            { at: n1.at + 10, py: "masa = df['body_mass_g']" },
            { at: aMean - 50, py: "print(round(masa.mean(), 1))" },
            { at: aMed - 20, py: "print(masa.median())" },
            { at: aMinMax, py: "print(masa.min(), masa.max())" },
            { at: aCount - 20, py: "print(masa.count())" },
          ]}
          salida={[
            { t: "4201.8", at: aMean },
            { t: "4050.0", at: aMed },
            { t: "2700.0 6300.0", at: aMinMax + 100 },
            { t: "342", at: aCount },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <Regla
            extremos={aMinMax + 100}
            marcas={[
              { v: 4201.8, t: "mean 4201.8", c: C.blue, at: aMean, arriba: true },
              { v: 4050, t: "median 4050.0", c: C.yellow, at: aMed },
            ]}
          />
          <div style={{ height: 46 }}>
            <Aparece at={aCount}>
              <Chip bg={C.green} size={26}>
                count = 342 (sin los 2 vacíos)
              </Chip>
            </Aparece>
          </div>
          <Celda
            ancho={760}
            size={21}
            n={2}
            desde={n3.at}
            lineas={[{ at: n3.at + 4, py: "masa.agg(['mean', 'median', 'min', 'max'])" }]}
            salida={["mean      4201.754386", "median    4050.000000", "min       2700.000000", "max       6300.000000", "Name: body_mass_g, dtype: float64"].map((t, i) => ({ t, at: n3.at + 40 + i * 3 }))}
          />
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 3 · Entender describe() (Three.js: cuartiles)

const DESC = [
  ["count", "342.000000"],
  ["mean", "4201.754386"],
  ["std", "801.954536"],
  ["min", "2700.000000"],
  ["25%", "3550.000000"],
  ["50%", "4050.000000"],
  ["75%", "4750.000000"],
  ["max", "6300.000000"],
];

const GLOSARIO = [
  { k: "count", t: "cuántos datos (sin vacíos)", c: C.green },
  { k: "mean", t: "el promedio", c: C.blue },
  { k: "std", t: "cuánto se alejan del promedio", c: C.coral },
];

const DX = 0.04;
const xRank = (i: number) => (i - (MASAS.length - 1) / 2) * DX;
const yMasa = (v: number) => ((v - 4200) / 1000) * 1.25 - 0.2;
const CUARTILES = [
  { r: 85.25, v: 3550, t: "25% · 3550" },
  { r: 170.5, v: 4050, t: "50% · 4050" },
  { r: 255.75, v: 4750, t: "75% · 4750" },
];

const Cuartiles3D: React.FC<{ llega: number; corta: number }> = ({ llega, corta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(0.05, 10, 8), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: C.blue, roughness: 0.4 }), []);
  const geoPlano = useMemo(() => new THREE.BoxGeometry(0.03, 4.6, 1.4), []);
  const matPlano = useMemo(() => new THREE.MeshStandardMaterial({ color: C.yellow, transparent: true, opacity: 0.35, emissive: C.yellow, emissiveIntensity: 0.3 }), []);
  const geoTxt = useMemo(() => new THREE.PlaneGeometry(1.5, 0.42), []);
  const mats = useMemo(() => CUARTILES.map((q) => new THREE.MeshBasicMaterial({ map: texturaTexto(q.t, C.yellow, "#0f1530", 360, 100, 50), transparent: true })), []);
  const ext = useMemo(
    () => [
      { r: 0, t: "min · 2700", c: C.green },
      { r: MASAS.length - 1, t: "max · 6300", c: C.green },
    ].map((e) => ({ ...e, m: new THREE.MeshBasicMaterial({ map: texturaTexto(e.t, e.c, "#0f1530", 360, 100, 50), transparent: true }) })),
    [],
  );
  const p = interpolate(frame, [llega, llega + 50], [0, 1], clamp);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const n = MASAS.length;
    MASAS.forEach((v, i) => {
      const s = interpolate(p * n * 1.3 - i * 0.3, [0, 8], [0.001, 1], clamp);
      m.makeScale(s, s, s);
      m.setPosition(xRank(i), yMasa(v), 0);
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [p]);
  return (
    <group rotation={[0.05, Math.sin(frame / 90) * 0.12, 0]}>
      <instancedMesh ref={ref} args={[geo, mat, MASAS.length]} />
      {CUARTILES.map((q, i) => {
        const s = spring({ frame: frame - corta - i * 50, fps, config: { damping: 15 } });
        return (
          <group key={q.t} position={[xRank(q.r), 0.1, 0]} scale={[1, Math.max(0.001, s), 1]}>
            <mesh geometry={geoPlano} material={matPlano} />
            <mesh geometry={geoTxt} material={mats[i]} position={[0, 2.55, 0]} />
          </group>
        );
      })}
      {ext.map((e, i) => (
        <mesh key={e.t} geometry={geoTxt} material={e.m} position={[xRank(e.r) + (i === 0 ? 0.3 : -0.3), yMasa(MASAS[e.r]) + (i === 0 ? -0.45 : 0.45), 0]} scale={interpolate(frame, [llega + 40, llega + 50], [0.001, 1], clamp)} />
      ))}
    </group>
  );
};

const Describe: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [d1, d2, d3] = lineas;
  const at = [d1.at + 110, d1.at + 190, d1.at + 230];
  return (
    <>
      <Fase desde={0} hasta={d2.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={780}
              size={24}
              desde={0}
              lineas={[{ at: d1.at + 8, py: "masa.describe()" }]}
              salida={[...DESC.map(([k, v]) => `${k.padEnd(6)}${v.padStart(13)}`), "Name: body_mass_g, dtype: float64"].map((t, i) => ({ t, at: d1.at + 36 + i * 3 }))}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {GLOSARIO.map((g, i) => (
                <div key={g.k} style={{ display: "flex", alignItems: "center", gap: 20, opacity: frame >= at[i] ? 1 : 0.25 }}>
                  <div style={{ width: 130, textAlign: "center", border: `4px solid ${g.c}`, background: `${g.c}22`, borderRadius: 14, padding: "8px 0", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: g.c }}>{g.k}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.ink }}>{g.t}</div>
                </div>
              ))}
            </div>
          }
        />
      </Fase>
      <Fase desde={d2.at} hasta={d3.at}>
        <div style={{ position: "absolute", left: 0, top: 160, width: 1920, height: 640 }}>
          <Escena3D width={1920} height={640} orbita={0} dist={11.5} altura={0.6} anguloInicial={0} fov={34}>
            <Cuartiles3D llega={d2.at} corta={d2.at + 200} />
          </Escena3D>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", height: 56 }}>
          <Aparece at={d2.at + 140}>
            <Chip bg={C.yellow} size={28}>
              342 pesos ordenados · cada parte tiene la cuarta parte de los pingüinos
            </Chip>
          </Aparece>
        </div>
        <Sfx src="whoosh.wav" at={d2.at + 200} volume={0.25} />
      </Fase>
      <Fase desde={d3.at}>
        <Stage gap={26}>
          <Celda ancho={900} size={26} n={2} desde={d3.at} lineas={[{ at: d3.at + 6, py: "df.describe(include='str')" }]} />
          <div style={{ opacity: frame >= d3.at + 40 ? 1 : 0.15 }}>
            <TablaDF
              cols={["species", "island", "sex"]}
              idx={["count", "unique", "top", "freq"]}
              filas={[
                ["344", "344", "333"],
                ["3", "3", "2"],
                ["Adelie", "Biscoe", "MALE"],
                ["152", "168", "168"],
              ]}
              size={30}
              idxLuz={frame >= d3.at + 70 ? C.yellow : undefined}
            />
          </div>
        </Stage>
        <Nota>En pandas 2: include=&apos;object&apos;</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Contar con value_counts

const ESPECIES = [
  { k: "Adelie", n: 152, p: "0.442" },
  { k: "Gentoo", n: 124, p: "0.360" },
  { k: "Chinstrap", n: 68, p: "0.198" },
];

const Barras: React.FC<{ at: number; prop: number }> = ({ at, prop }) => {
  const frame = useCurrentFrame();
  const W = 460;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {ESPECIES.map((e, i) => {
        const g = interpolate(frame, [at + i * 6, at + i * 6 + 24], [0, 1], clamp);
        const enProp = frame >= prop;
        return (
          <div key={e.k} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 170, textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.ink }}>{e.k}</div>
            <div style={{ width: (W * e.n) / 152 * g, height: 52, borderRadius: 10, background: i === 0 ? MAGENTA : C.blue }} />
            <div style={{ width: 110, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: enProp ? C.green : C.ink, opacity: g }}>{enProp ? e.p : e.n}</div>
          </div>
        );
      })}
    </div>
  );
};

const Conteos: React.FC<EscenaProps> = ({ lineas }) => {
  const [v1, v2, v3] = lineas;
  const sal = v1.at + 90;
  return (
    <Split
      ratio={0.5}
      left={
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Celda
            ancho={780}
            size={24}
            desde={0}
            lineas={[{ at: v1.at + 20, py: "df['species'].value_counts()" }]}
            salida={["species", "Adelie       152", "Gentoo       124", "Chinstrap     68", "Name: count, dtype: int64"].map((t, i) => ({ t, at: sal + i * 3 }))}
          />
          <Celda ancho={780} size={24} n={3} desde={v3.at} lineas={[{ at: v3.at + 4, py: "print(df['island'].nunique())" }]} salida={[{ t: "3", at: v3.at + 40 }]} />
        </div>
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "flex-start" }}>
          <Barras at={sal + 10} prop={v2.at + 50} />
          <Celda
            ancho={780}
            size={21}
            n={2}
            desde={v2.at}
            lineas={[{ at: v2.at + 4, py: "df['species'].value_counts(normalize=True).round(3)" }]}
            salida={["species", "Adelie       0.442", "Gentoo       0.360", "Chinstrap    0.198", "Name: proportion, dtype: float64"].map((t, i) => ({ t, at: v2.at + 40 + i * 3 }))}
          />
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 5 · Filas extremas

const ROW_237 = ["Gentoo", "Biscoe", "49.2", "15.2", "221.0", "6300.0", "MALE"];

const Extremos: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [y1, y2, y3] = lineas;
  const aMax = y1.at + 20;
  const aIdx = y1.at + 110;
  return (
    <>
      <Fase desde={0} hasta={y3.at}>
        <Split
          ratio={0.52}
          left={
            <Celda
              ancho={800}
              size={22}
              desde={0}
              resaltar={[1]}
              resaltarDesde={aIdx + 70}
              lineas={[
                { at: aMax, py: "print(masa.max())" },
                { at: aIdx, py: "print(masa.idxmax())" },
                { at: y2.at + 4, py: "df.loc[237]" },
              ]}
              salida={[
                { t: "6300.0", at: aMax + 30 },
                { t: "237", at: aIdx + 70 },
                ...[...DF_COLS.map((c, i) => `${c.padEnd(19)}${ROW_237[i].padStart(8)}`), "Name: 237, dtype: object"].map((t, i) => ({ t, at: y2.at + 30 + i * 2 })),
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
              <Aparece at={aMax + 30}>
                <Mono size={34}>
                  .max() → <span style={{ color: C.green }}>6300.0</span> <span style={{ color: C.dim }}>¿quién?</span>
                </Mono>
              </Aparece>
              <Aparece at={aIdx + 70}>
                <Mono size={34}>
                  .idxmax() → <span style={{ color: C.yellow }}>237</span> <span style={{ color: C.dim }}>(etiqueta)</span>
                </Mono>
              </Aparece>
              <Aparece at={y2.at + 40}>
                <div style={{ border: `4px solid ${C.green}`, background: `${C.green}1a`, borderRadius: 20, padding: "16px 26px", fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.ink }}>
                  Gentoo · Biscoe · macho · 6300 g
                </div>
              </Aparece>
            </div>
          }
        />
      </Fase>
      <Fase desde={y3.at}>
        <Stage gap={16}>
          <Celda
            ancho={1000}
            size={24}
            n={2}
            desde={y3.at}
            lineas={[
              { at: y3.at + 6, py: "df.nlargest(2, 'body_mass_g')" },
              { at: y3.at + 120, py: "df.nsmallest(3, 'body_mass_g')" },
            ]}
          />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: frame >= y3.at + 60 ? 1 : 0.15 }}>
            <Mono size={22} color={C.green}>
              las 2 más pesadas
            </Mono>
            <TablaDF
              cols={DF_COLS}
              idx={["237", "253"]}
              filas={[ROW_237, ["Gentoo", "Biscoe", "59.6", "17.0", "230.0", "6050.0", "MALE"]]}
              size={21}
              celda={(c) => (c === 5 ? C.green : undefined)}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: frame >= y3.at + 150 ? 1 : 0.15 }}>
            <Mono size={22} color={C.coral}>
              las 3 más ligeras
            </Mono>
            <TablaDF
              cols={DF_COLS}
              idx={["190", "58", "64"]}
              filas={[
                ["Chinstrap", "Dream", "46.9", "16.6", "192.0", "2700.0", "FEMALE"],
                ["Adelie", "Biscoe", "36.5", "16.6", "181.0", "2850.0", "FEMALE"],
                ["Adelie", "Biscoe", "36.4", "17.1", "184.0", "2850.0", "FEMALE"],
              ]}
              size={21}
              celda={(c) => (c === 5 ? C.coral : undefined)}
            />
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  const avisoAt = x3.at + Math.round(x3.frames * 0.5);
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 330 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Tickets" dato="¿Qué prioridad domina?">
          <Fijo texto="tickets['prioridad']" size={20} />
          <Fijo texto="  .value_counts(normalize=True)" size={20} />
          <Res>baja     0.50</Res>
          <Res>alta     0.25</Res>
          <Res>media    0.25</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Especie e isla" dato="Contadas juntas">
          <Fijo texto="df[['species', 'island']]" size={20} />
          <Fijo texto="  .value_counts()" size={20} />
          <Res>Gentoo    Biscoe     124</Res>
          <Res>Chinstrap Dream       68</Res>
          <Res>Adelie    Dream       56</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="Los 2 días más caros">
          <Fijo texto="gastos.nlargest(2)" size={20} />
          <Res>mié    140</Res>
          <Res>lun    120</Res>
        </Tarjeta>
      </Stage>
      <Sequence durationInFrames={avisoAt} layout="none">
        <Nota>Tickets y gastos: ejemplos simplificados · Pingüinos: Palmer Penguins, datos reales (CC0)</Nota>
      </Sequence>
      <Sequence from={avisoAt} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.5}
        left={
          <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "flex-start" }}>
            <Barras at={p1.at + 10} prop={p1.at + 10} />
            <div style={{ height: 50 }}>
              <Aparece at={p2.at + 110}>
                <Chip bg={C.yellow} size={26}>
                  «siempre Adelie» acierta el 44 %
                </Chip>
              </Aparece>
            </div>
          </div>
        }
        right={
          <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
            <Celda
              ancho={820}
              size={22}
              desde={p1.at + 40}
              lineas={[
                { at: p1.at + 50, py: "base = df['species'].value_counts(normalize=True).max()" },
                { at: p1.at + 90, py: "print(round(base, 3))" },
              ]}
              salida={[{ t: "0.442", at: p2.at + 20 }]}
            />
            <div style={{ height: 50 }}>
              <Aparece at={p2.at + 180}>
                <Chip bg={C.green} size={26}>
                  tu modelo tiene que superar 0.442
                </Chip>
              </Aparece>
            </div>
          </div>
        }
      />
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
        pista="Resuélvelo en el notebook de Colab · escribe tus respuestas en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Fijo texto="df = pd.read_csv(url)   # los 344 pingüinos" size={36} />
            <div style={{ height: 16 }} />
            <Mono size={34}>1) ¿Qué isla tiene más pingüinos? ¿Qué % son? (1 decimal)</Mono>
            <Mono size={34}>2) ¿Etiqueta del pingüino con la aleta más larga?</Mono>
            <div style={{ height: 50 }} />
          </div>
        }
        ideas={["mean · median · min · max · agg", "describe(): todo junto, con cuartiles", "value_counts · idxmax · nlargest"]}
      />
    </>
  );
};

const CierreP04: React.FC<EscenaProps> = (props) => {
  const cambio = props.lineas[0].at + 84; // «En el próximo video seguimos con pandas básico.» → «¿Te sirvió?…»
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
          <Aparece at={0}>
            <Chip bg={MAGENTA} color={C.ink}>
              PRÓXIMO VIDEO
            </Chip>
          </Aparece>
          <Words text="Seguimos con *pandas*" size={100} align="left" accent={MAGENTA} delay={6} />
          <Words text="Pandas básico · video 5" size={50} weight={700} color={C.dim} align="left" delay={20} />
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const P04 = leerGuion(guion);

export const P04Resumir: React.FC = () => (
  <VideoLargo
    guion={P04}
    escenas={{
      gancho: Gancho,
      numericas: Numericas,
      describe: Describe,
      conteos: Conteos,
      extremos: Extremos,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreP04,
    }}
  />
);
