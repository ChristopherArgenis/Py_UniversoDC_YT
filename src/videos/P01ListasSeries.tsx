import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Cuidado, Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, FilaIdx, Mono, Res, Tarjeta } from "../kit/escena";
import { Escena3D, ModeloGLB } from "../kit/tres";
import { C, FONT, MONO } from "../kit/theme";
import { IntroPandas } from "./IntroPandas";
import guion from "../guiones/p01-listas-series.json";

// Pandas básico · Video 1 · De listas a Series (Plantilla A, LEY de apertura: gancho → intro del logo → contenido).
// Todas las salidas son las reales de pandas 3.0.5 (ver `codigo` del guion y el notebook).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const PY_AZUL = "#3776AB";
const PY_AMARILLO = "#FFD43B";

// ---------------------------------------------------------------- Columnas alineadas por etiqueta

type Fila = { k: string; v: string; c?: string };
type Col = { titulo: string; tc?: string; filas: Fila[]; pie?: string; pc?: string; at?: number; ancho?: number };

/**
 * Varias Series lado a lado (etiqueta amarilla + valor). `enlaces` une las etiquetas iguales de dos columnas
 * vecinas; desde ese frame, las etiquetas sin pareja se pintan de morado. Tamaño fijo desde el inicio.
 */
const Columnas: React.FC<{ cols: Col[]; enlaces?: { de: number; a: number; at: number }[]; fila?: number; size?: number; gap?: number }> = ({
  cols,
  enlaces = [],
  fila = 54,
  size = 30,
  gap = 80,
}) => {
  const frame = useCurrentFrame();
  const ETQ = Math.max(118, ...cols.flatMap((c) => c.filas.map((f) => f.k.length * size * 0.62 + 12)));
  const anchos = cols.map((c) => c.ancho ?? 300);
  const xs = anchos.map((_, i) => anchos.slice(0, i).reduce((a, b) => a + b, 0) + i * gap);
  const CAB = 52;
  const maxFilas = Math.max(...cols.map((c) => c.filas.length));
  const alto = CAB + maxFilas * fila + 46;
  const total = xs[xs.length - 1] + anchos[anchos.length - 1];
  const y = (j: number) => CAB + j * fila + fila / 2;
  const huerfana = (ci: number, k: string) =>
    enlaces.some((e) => {
      if (frame < e.at + 20) return false;
      if (e.de === ci) return !cols[e.a].filas.some((f) => f.k === k);
      if (e.a === ci) return !cols[e.de].filas.some((f) => f.k === k);
      return false;
    });
  return (
    <div style={{ position: "relative", width: total, height: alto }}>
      {cols.map((c, ci) => (
        <div key={ci} style={{ position: "absolute", left: xs[ci], top: 0, width: anchos[ci], opacity: c.at === undefined ? 1 : interpolate(frame, [c.at, c.at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ height: CAB, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: c.tc ?? C.dim, whiteSpace: "nowrap", textAlign: "center" }}>{c.titulo}</div>
          {c.filas.map((f, j) => {
            const h = huerfana(ci, f.k);
            return (
              <div key={j} style={{ display: "flex", height: fila, alignItems: "center", gap: 10 }}>
                <div style={{ width: ETQ, textAlign: "right", fontFamily: MONO, fontWeight: 700, fontSize: size, color: h ? C.purple : C.yellow }}>{f.k}</div>
                <div
                  style={{
                    flex: 1,
                    height: fila - 8,
                    borderRadius: 10,
                    border: `3px solid ${(f.c ?? C.blue) + "99"}`,
                    background: `${f.c ?? C.blue}1f`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingRight: 16,
                    fontFamily: MONO,
                    fontWeight: 700,
                    fontSize: size,
                    color: f.c ?? C.ink,
                  }}
                >
                  {f.v}
                </div>
              </div>
            );
          })}
          {c.pie && <div style={{ marginTop: 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: c.pc ?? C.dim, textAlign: "right" }}>{c.pie}</div>}
        </div>
      ))}
      <svg width={total} height={alto} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {enlaces.flatMap((e, n) =>
          cols[e.de].filas.map((f, j) => {
            const k = cols[e.a].filas.findIndex((g) => g.k === f.k);
            if (k < 0) return null;
            const p = interpolate(frame, [e.at + j * 6, e.at + j * 6 + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const x1 = xs[e.de] + anchos[e.de] + 4;
            const x2 = xs[e.a] + ETQ - f.k.length * size * 0.6 - 8;
            const d = `M ${x1} ${y(j)} C ${(x1 + x2) / 2} ${y(j)}, ${(x1 + x2) / 2} ${y(k)}, ${x2} ${y(k)}`;
            return <path key={`${n}-${j}`} d={d} fill="none" stroke={C.yellow} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
          }),
        )}
      </svg>
    </div>
  );
};

/** Una Series como columna: posición (gris) · etiqueta (amarillo) · valor. `luz(i)` da el color de resalte de la fila. */
type Luz = { k?: string; p?: string; v?: string };

const ColSerie: React.FC<{
  filas: [string, string][];
  pos?: boolean;
  luz?: (i: number) => Luz;
  apagada?: (i: number) => boolean;
  fila?: number;
  size?: number;
  pie?: React.ReactNode;
  cabeza?: React.ReactNode;
}> = ({ filas, pos = false, luz = (): Luz => ({}), apagada = () => false, fila = 78, size = 36, pie, cabeza }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
    {cabeza}
    {filas.map(([k, v], i) => {
      const l: Luz = luz(i);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, height: fila, opacity: apagada(i) ? 0.3 : 1 }}>
          {pos && (
            <div style={{ width: 70, height: fila - 10, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: size * 0.7, color: l.p ?? C.dim, background: l.p ? `${l.p}26` : "transparent", border: `3px solid ${l.p ?? "transparent"}` }}>
              {i}
            </div>
          )}
          <div style={{ width: 140, height: fila - 10, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: size, color: C.yellow, background: l.k ? `${l.k}33` : `${C.yellow}12`, border: `3px solid ${l.k ?? C.yellow + "55"}` }}>
            {k}
          </div>
          <div style={{ width: 170, height: fila - 10, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 20, fontFamily: MONO, fontWeight: 700, fontSize: size, color: C.ink, background: l.v ? `${l.v}33` : `${C.blue}1f`, border: `3px solid ${l.v ?? C.blue + "88"}` }}>
            {v}
          </div>
        </div>
      );
    })}
    {pie}
  </div>
);

const VENTAS: [string, string][] = [
  ["lun", "120"],
  ["mar", "95"],
  ["mié", "140"],
  ["jue", "80"],
];

// ---------------------------------------------------------------- 1 · Gancho (cuadro 0 lleno)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2, g3] = lineas;
  const sol = g3.at + 24;
  return (
    <Stage gap={34}>
      <Celda
        ancho={1640}
        size={29}
        desde={-30}
        resaltar={[3]}
        resaltarDesde={g3.at + 20}
        lineas={[
          { at: -60, py: "tienda_a = pd.Series([10, 20, 30], index=['lun', 'mar', 'mié'])" },
          { at: -60, py: "tienda_b = pd.Series([1, 2, 3], index=['mar', 'mié', 'jue'])" },
          { at: -60, py: "tienda_a + tienda_b" },
          { at: g3.at, py: "tienda_a.add(tienda_b, fill_value=0)" },
        ]}
      />
      <Columnas
        gap={70}
        enlaces={[{ de: 0, a: 1, at: g2.at + 10 }]}
        cols={[
          { titulo: "tienda_a", tc: C.blue, filas: [{ k: "lun", v: "10" }, { k: "mar", v: "20" }, { k: "mié", v: "30" }], ancho: 300 },
          { titulo: "tienda_b", tc: C.blue, filas: [{ k: "mar", v: "1" }, { k: "mié", v: "2" }, { k: "jue", v: "3" }], ancho: 300 },
          {
            titulo: "tienda_a + tienda_b",
            tc: C.ink,
            ancho: 390,
            filas: [
              { k: "jue", v: "NaN", c: C.purple },
              { k: "lun", v: "NaN", c: C.purple },
              { k: "mar", v: "21.0" },
              { k: "mié", v: "32.0" },
            ],
            pie: "dtype: float64",
            pc: C.purple,
          },
          {
            titulo: ".add(tienda_b, fill_value=0)",
            tc: C.green,
            ancho: 390,
            at: sol,
            filas: [
              { k: "jue", v: "3.0", c: C.green },
              { k: "lun", v: "10.0", c: C.green },
              { k: "mar", v: "21.0", c: C.green },
              { k: "mié", v: "32.0", c: C.green },
            ],
            pie: "dtype: float64",
            pc: C.green,
          },
        ]}
      />
      <Sfx src="pop.wav" at={sol} volume={0.35} />
    </Stage>
  );
};

// ---------------------------------------------------------------- 2 · Intro 3D del logo (después del gancho)

const Intro: React.FC<EscenaProps> = () => <IntroPandas />;

// ---------------------------------------------------------------- 3 · Teoría (Three.js: logos de Sculta)

const Logo: React.FC<{ src: string; color: (n: string) => string; at?: number }> = ({ src, color, at = -100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 12 } });
  return (
    <group rotation={[0, Math.sin(frame / 45) * 0.45, 0]} scale={Math.max(0.001, s)}>
      <ModeloGLB src={src} color={color} />
    </group>
  );
};

const colorPython = (n: string) => (n.startsWith("ojo") ? "#ffffff" : n.includes("azul") ? PY_AZUL : PY_AMARILLO);
const blanco = () => "#ffffff";

const Teoria: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [t1, t2, t3] = lineas;
  const vuela = t2.at + 18;
  const salida = interpolate(frame, [t3.at, t3.at + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // fila de la lista (izquierda) y columna de la Series (derecha), en px de pantalla
  const FX = 268;
  const FY = 574;
  const SX = 1440;
  const SY = 470;
  const ROW = 84;
  const OTRA = ["jue", "lun", "mié", "mar"];
  return (
    <AbsoluteFill>
      {/* Izquierda: lista de Python */}
      <div style={{ position: "absolute", inset: 0, opacity: salida }}>
        <div style={{ position: "absolute", left: FX - 18, top: 160, width: 500, height: 300 }}>
          <Escena3D width={500} height={300} orbita={0} dist={4.4} altura={0} anguloInicial={0} fov={30}>
            <Logo src="intro/python-logo.glb" color={colorPython} />
          </Escena3D>
        </div>
        <div style={{ position: "absolute", left: FX, top: FY - 34 }}>
          <FilaIdx vals={VENTAS.map((v) => v[1])} ancho={110} size={38} />
        </div>
        <div style={{ position: "absolute", left: FX, width: 464, top: FY + 130, display: "flex", justifyContent: "center" }}>
          <Aparece at={t1.at + 40}>
            <Chip bg={C.yellow} size={28}>
              lista: solo posiciones
            </Chip>
          </Aparece>
        </div>
      </div>
      {/* Derecha: Series de pandas (logo en su versión blanca, la de fondos oscuros) */}
      <div style={{ position: "absolute", left: SX - 110, top: 150, width: 500, height: 300 }}>
        {frame >= t2.at - 5 && (
          <Escena3D width={500} height={300} orbita={0} dist={4.6} altura={0} anguloInicial={0} fov={30}>
            <Logo src="intro/pandas-logo.glb" color={blanco} at={t2.at} />
          </Escena3D>
        )}
      </div>
      {VENTAS.map(([k, v], i) => {
        const p = interpolate(frame, [vuela + i * 5, vuela + i * 5 + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (p <= 0) return null;
        const e = p * p * (3 - 2 * p);
        const x = interpolate(e, [0, 1], [FX + i * 118, SX]);
        const y = interpolate(e, [0, 1], [FY, SY + i * ROW]);
        const w = interpolate(e, [0, 1], [110, 160]);
        const h = interpolate(e, [0, 1], [99, 70]);
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, border: `4px solid ${C.green}`, background: `${C.green}1a`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: C.ink, rotate: `${Math.sin(e * Math.PI) * 14}deg` }}>
              {v}
            </div>
            <div style={{ position: "absolute", left: SX - 136, top: SY + i * ROW, width: 120, height: 70, borderRadius: 12, border: `3px solid ${C.yellow}`, background: `${C.yellow}22`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.yellow, opacity: interpolate(frame, [vuela + 40 + i * 6, vuela + 48 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), translate: `${interpolate(frame, [vuela + 40 + i * 6, vuela + 52 + i * 6], [-30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px 0px` }}>
              {k}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: SX - 260, width: 560, top: SY + 4 * ROW + 6, display: "flex", justifyContent: "center" }}>
        <Aparece at={vuela + 80}>
          <Chip bg={C.green} size={28}>
            Series = valores + índice
          </Chip>
        </Aparece>
      </div>
      {/* t3: otra Series con las etiquetas en otro orden; se emparejan por nombre */}
      {frame >= t3.at + 10 && (
        <>
          {OTRA.map((k, i) => (
            <Aparece key={k} at={t3.at + 12 + i * 4} style={{ position: "absolute", left: 560, top: SY + i * ROW }}>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ width: 120, height: 70, borderRadius: 12, border: `3px solid ${C.yellow}`, background: `${C.yellow}22`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.yellow }}>{k}</div>
                <div style={{ width: 160, height: 70, borderRadius: 14, border: `4px solid ${C.blue}`, background: `${C.blue}1f`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.dim }}>
                  ···
                </div>
              </div>
            </Aparece>
          ))}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            {OTRA.map((k, i) => {
              const j = VENTAS.findIndex((v) => v[0] === k);
              const p = interpolate(frame, [t3.at + 40 + i * 8, t3.at + 58 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const x1 = 560 + 290 + 6;
              const x2 = SX - 136 - 6;
              const y1 = SY + i * ROW + 35;
              const y2 = SY + j * ROW + 35;
              return <path key={k} d={`M ${x1} ${y1} C ${x1 + 160} ${y1}, ${x2 - 160} ${y2}, ${x2} ${y2}`} fill="none" stroke={C.yellow} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 560, width: 290, top: SY - 56, textAlign: "center" }}>
            <Aparece at={t3.at + 12}>
              <Mono size={26} color={C.dim}>
                otra Series
              </Mono>
            </Aparece>
          </div>
        </>
      )}
      <Sfx src="whoosh.wav" at={vuela} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4 · Tu primera Series

const Crear: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [c1, c2, c3, c4, c5] = lineas;
  const sal1 = c2.at + 50;
  return (
    <>
      <Fase desde={0} hasta={c4.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={800}
              size={28}
              desde={0}
              resaltar={[1]}
              resaltarDesde={c2.at + 10}
              lineas={[
                { at: c1.at + 5, py: "import pandas as pd" },
                { at: c2.at, py: "ventas = pd.Series([120, 95, 140, 80])" },
                { at: c2.at + 28, py: "ventas" },
              ]}
              salida={[
                { t: "0    120", at: sal1 },
                { t: "1     95", at: sal1 + 4 },
                { t: "2    140", at: sal1 + 8 },
                { t: "3     80", at: sal1 + 12 },
                { t: "dtype: int64", at: sal1 + 16 },
              ]}
            />
          }
          right={
            <div style={{ position: "relative", width: 720, height: 560 }}>
              <Fase desde={0} hasta={c3.at}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16 }}>
                  <div style={{ display: "flex", gap: 12, height: 50 }}>
                    <div style={{ width: 70 }} />
                    <div style={{ width: 140, textAlign: "center" }}>
                      <Aparece at={sal1 + 40}>
                        <Chip bg={C.yellow} size={24}>
                          índice
                        </Chip>
                      </Aparece>
                    </div>
                    <div style={{ width: 170, textAlign: "center" }}>
                      <Aparece at={sal1 + 75}>
                        <Chip bg={C.blue} color={C.ink} size={24}>
                          valores
                        </Chip>
                      </Aparece>
                    </div>
                  </div>
                  <div style={{ opacity: frame >= sal1 ? 1 : 0.25 }}>
                    <ColSerie filas={VENTAS.map(([, v], i) => [String(i), v])} />
                  </div>
                  <Aparece at={sal1 + 110}>
                    <Chip bg={C.green} size={26}>
                      dtype: int64 · el tipo
                    </Chip>
                  </Aparece>
                </div>
              </Fase>
              <Fase desde={c3.at}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 22 }}>
                  <Celda
                    ancho={720}
                    size={24}
                    n={2}
                    desde={c3.at}
                    lineas={[
                      { at: c3.at + 4, py: "print(type(ventas))" },
                      { at: c3.at + 20, py: "print(ventas.values)" },
                      { at: c3.at + 120, py: "print(ventas.index)" },
                    ]}
                    salida={[
                      { t: "<class 'pandas.Series'>", at: c3.at + 50 },
                      { t: "[120  95 140  80]", at: c3.at + 54 },
                      { t: "RangeIndex(start=0, stop=4, step=1)", at: c3.at + 145 },
                    ]}
                  />
                  <Aparece at={c3.at + 60}>
                    <Chip bg={C.blue} color={C.ink} size={26}>
                      .values = arreglo de NumPy
                    </Chip>
                  </Aparece>
                </div>
              </Fase>
            </div>
          }
        />
      </Fase>
      <Fase desde={c4.at} hasta={c5.at}>
        <Split
          ratio={0.56}
          left={
            <Celda
              ancho={900}
              size={23}
              n={3}
              desde={c4.at}
              resaltar={[1, 2]}
              resaltarDesde={c4.at + 40}
              lineas={[
                { at: c4.at + 2, py: "ventas = pd.Series([120, 95, 140, 80]," },
                { at: c4.at + 16, py: "                   index=['lun', 'mar', 'mié', 'jue']," },
                { at: c4.at + 70, py: "                   name='ventas')" },
                { at: c4.at + 86, py: "ventas" },
              ]}
              salida={[
                { t: "lun    120", at: c4.at + 104 },
                { t: "mar     95", at: c4.at + 108 },
                { t: "mié    140", at: c4.at + 112 },
                { t: "jue     80", at: c4.at + 116 },
                { t: "Name: ventas, dtype: int64", at: c4.at + 120 },
              ]}
            />
          }
          right={
            <ColSerie
              filas={VENTAS}
              luz={() => ({ k: frame >= c4.at + 40 ? C.yellow : undefined })}
              cabeza={
                <div style={{ height: 50, paddingLeft: 30 }}>
                  <Aparece at={c4.at + 86}>
                    <Chip bg={C.coral} size={26}>
                      name = &apos;ventas&apos;
                    </Chip>
                  </Aparece>
                </div>
              }
            />
          }
        />
      </Fase>
      <Fase desde={c5.at}>
        <Split
          ratio={0.56}
          left={
            <Celda
              ancho={900}
              size={22}
              n={4}
              desde={c5.at}
              lineas={[
                { at: c5.at + 2, py: "precios = pd.Series({'café': 35, 'té': 28, 'pan': 18})" },
                { at: c5.at + 34, py: "precios" },
              ]}
              salida={[
                { t: "café    35", at: c5.at + 54 },
                { t: "té      28", at: c5.at + 58 },
                { t: "pan     18", at: c5.at + 62 },
                { t: "dtype: int64", at: c5.at + 66 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <Mono size={30}>
                {"{"}
                <span style={{ color: C.yellow }}>&apos;café&apos;</span>: 35, <span style={{ color: C.yellow }}>&apos;té&apos;</span>: 28, <span style={{ color: C.yellow }}>&apos;pan&apos;</span>: 18{"}"}
              </Mono>
              <Aparece at={c5.at + 40}>
                <Mono size={30} color={C.dim}>
                  claves → índice · valores → datos
                </Mono>
              </Aparece>
              <Aparece at={c5.at + 54}>
                <ColSerie
                  filas={[
                    ["café", "35"],
                    ["té", "28"],
                    ["pan", "18"],
                  ]}
                />
              </Aparece>
            </div>
          }
        />
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · El índice

const Indices: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [i1, i2, i3, i4, i5, i6] = lineas;
  const ETQ = C.yellow;
  const POS = C.blue;
  const luz = (i: number): { k?: string; p?: string; v?: string } => {
    if (frame >= i4.at) return i === 0 && frame >= i4.at + 50 ? { k: ETQ } : {};
    if (frame >= i3.at + 40) return i === 1 || i === 2 ? { k: ETQ, v: C.green } : {};
    if (frame >= i2.at + 70) return i === 3 ? { p: POS, v: C.green } : {};
    if (frame >= i2.at + 30) return i === 0 ? { p: POS, v: C.green } : {};
    if (frame >= i1.at + 60) return i === 1 ? { k: ETQ, v: C.green } : {};
    return {};
  };
  return (
    <>
      <Fase desde={0} hasta={i5.at}>
        <Split
          ratio={0.55}
          left={
            <Celda
              ancho={880}
              size={25}
              desde={0}
              lineas={[
                { at: i1.at + 40, py: "print(ventas['mar'])", res: "95" },
                { at: i1.at + 130, py: "print(ventas.loc['mar'])", res: "95" },
                { at: i2.at + 10, py: "print(ventas.iloc[0])", res: "120" },
                { at: i2.at + 60, py: "print(ventas.iloc[-1])", res: "80" },
                { at: i3.at + 20, py: "ventas.loc['mar':'mié']", res: "mar 95 · mié 140" },
                { at: i4.at + 20, py: "print('lun' in ventas)", res: "True" },
                { at: i4.at + 60, py: "print(120 in ventas)", res: "False" },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <ColSerie
                pos
                filas={VENTAS}
                luz={luz}
                cabeza={
                  <div style={{ display: "flex", gap: 12, height: 40, fontFamily: MONO, fontWeight: 700, fontSize: 22 }}>
                    <div style={{ width: 70, textAlign: "center", color: POS }}>iloc</div>
                    <div style={{ width: 140, textAlign: "center", color: ETQ }}>loc</div>
                    <div style={{ width: 170, textAlign: "center", color: C.dim }}>ventas</div>
                  </div>
                }
              />
              <div style={{ height: 50 }}>
                {frame >= i3.at + 40 && frame < i4.at && (
                  <Chip bg={C.yellow} size={26}>
                    con etiquetas, el final SÍ entra
                  </Chip>
                )}
                {frame >= i4.at + 70 && (
                  <Chip bg={C.yellow} size={26}>
                    in busca en el índice
                  </Chip>
                )}
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={i5.at}>
        <Split
          ratio={0.52}
          left={
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <Celda
                ancho={840}
                size={25}
                n={5}
                desde={i5.at}
                lineas={[{ at: i5.at + 6, py: "ventas[0]" }]}
                salida={[{ t: "KeyError: 0", at: i5.at + 60 }]}
              />
              <Celda
                ancho={840}
                size={25}
                n={6}
                desde={i6.at}
                lineas={[
                  { at: i6.at + 4, py: "s = pd.Series([50, 60, 70], index=[3, 2, 1])" },
                  { at: i6.at + 40, py: "print(s[1], s.iloc[1])" },
                ]}
                salida={[{ t: "70 60", at: i6.at + 90 }]}
              />
            </div>
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, height: 560, justifyContent: "center" }}>
              <Cuidado at={i5.at + 60}>
                <Mono size={30} color={C.purple}>
                  ¡CUIDADO! [ ] busca etiquetas
                </Mono>
                <Mono size={30}>ventas[0] → KeyError: 0</Mono>
                <div style={{ height: 250, display: "flex", alignItems: "center" }}>
                  {frame >= i6.at + 90 && (
                    <ColSerie
                      pos
                      size={30}
                      fila={62}
                      filas={[
                        ["3", "50"],
                        ["2", "60"],
                        ["1", "70"],
                      ]}
                      luz={(i) => (i === 2 ? { k: ETQ, v: ETQ } : i === 1 ? { p: POS, v: POS } : {})}
                    />
                  )}
                </div>
                <div style={{ height: 40 }}>
                  {frame >= i6.at + 110 && (
                    <Mono size={26}>
                      <span style={{ color: ETQ }}>s[1] → 70</span> · <span style={{ color: POS }}>s.iloc[1] → 60</span>
                    </Mono>
                  )}
                </div>
              </Cuidado>
            </div>
          }
        />
        <Nota>En pandas 2, ventas[0] da un aviso (y usa la posición) en vez de error</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Sumar por etiquetas

const Sumar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [s1, s2, s3, s4, s5, s6] = lineas;
  const lleno = frame >= s6.at + 30;
  const tarjeta = (at: number, quien: string, color: string, res: string, que: string) => (
    <Aparece at={at}>
      <div style={{ width: 500, height: 230, background: `${C.bg2}dd`, border: `3px solid ${color}88`, borderRadius: 24, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <Chip bg={color} color={C.bg} size={26}>
            {quien}
          </Chip>
        </div>
        <Mono size={30} color={C.green}>
          {res}
        </Mono>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink }}>{que}</div>
      </div>
    </Aparece>
  );
  return (
    <>
      <Fase desde={0} hasta={s3.at}>
        <Stage gap={40}>
          <Celda
            ancho={1500}
            size={28}
            desde={0}
            lineas={[
              { at: s1.at + 10, py: "print([10, 20, 30] + [1, 2, 3])", res: "[10, 20, 30, 1, 2, 3]" },
              { at: s1.at + 80, py: "print(np.array([10, 20, 30]) + np.array([1, 2, 3]))", res: "[11 22 33]" },
            ]}
          />
          <div style={{ display: "flex", gap: 30 }}>
            {tarjeta(s1.at + 50, "lista", C.coral, "las pega", "6 elementos")}
            {tarjeta(s1.at + 130, "NumPy", C.blue, "posición con posición", "0+0, 1+1, 2+2")}
            {tarjeta(s2.at, "pandas", MAGENTA, "etiqueta con etiqueta", "alinear")}
          </div>
        </Stage>
      </Fase>
      <Fase desde={s3.at}>
        <Stage gap={30}>
          <Celda
            ancho={1640}
            size={27}
            n={2}
            desde={s3.at}
            lineas={[
              { at: s3.at + 4, py: "enero   = pd.Series({'renta': 5000, 'comida': 3200, 'luz': 450})" },
              { at: s3.at + 24, py: "febrero = pd.Series({'comida': 2900, 'renta': 5000, 'internet': 399})" },
              { at: s3.at + 50, py: "enero + febrero" },
            ]}
          />
          <Columnas
            gap={90}
            enlaces={[{ de: 0, a: 1, at: s3.at + 70 }]}
            cols={[
              { titulo: "enero", tc: C.blue, filas: [{ k: "renta", v: "5000" }, { k: "comida", v: "3200" }, { k: "luz", v: "450" }], ancho: 360 },
              { titulo: "febrero", tc: C.blue, filas: [{ k: "comida", v: "2900" }, { k: "renta", v: "5000" }, { k: "internet", v: "399" }], ancho: 360 },
              {
                titulo: lleno ? "enero.add(febrero, fill_value=0)" : "enero + febrero",
                tc: lleno ? C.green : C.ink,
                ancho: 470,
                at: s4.at + 40,
                filas: lleno
                  ? [
                      { k: "comida", v: "6100.0", c: C.green },
                      { k: "internet", v: "399.0", c: C.green },
                      { k: "luz", v: "450.0", c: C.green },
                      { k: "renta", v: "10000.0", c: C.green },
                    ]
                  : [
                      { k: "comida", v: "6100.0" },
                      { k: "internet", v: "NaN", c: C.purple },
                      { k: "luz", v: "NaN", c: C.purple },
                      { k: "renta", v: "10000.0" },
                    ],
                pie: "dtype: float64",
                pc: frame >= s5.at + 40 ? C.purple : C.dim,
              },
            ]}
          />
        </Stage>
        <Sfx src="pop.wav" at={s6.at + 30} volume={0.3} />
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Tipos de datos

const Tipos: React.FC<EscenaProps> = ({ lineas }) => {
  const [d1, d2, d3, d4, d5, d6] = lineas;
  const fila = (at: number, que: string, ej: string, dt: string) => (
    <Aparece at={at}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, width: 640, fontFamily: MONO, fontWeight: 700, fontSize: 30 }}>
        <span style={{ width: 300, color: C.dim, fontFamily: FONT, fontWeight: 800 }}>{que}</span>
        <span style={{ width: 150, color: C.ink }}>{ej}</span>
        <span style={{ color: C.green }}>{dt}</span>
      </div>
    </Aparece>
  );
  return (
    <>
      <Fase desde={0} hasta={d3.at}>
        <Split
          ratio={0.55}
          left={
            <Celda
              ancho={880}
              size={25}
              desde={0}
              lineas={[
                { at: d1.at + 10, py: "print(pd.Series([1, 2, 3]).dtype)" },
                { at: d1.at + 28, py: "print(pd.Series([1.5, 2.0]).dtype)" },
                { at: d1.at + 46, py: "print(pd.Series([True, False]).dtype)" },
                { at: d1.at + 64, py: "print(pd.Series(['a', 'b']).dtype)" },
              ]}
              salida={[
                { t: "int64", at: d1.at + 90 },
                { t: "float64", at: d1.at + 94 },
                { t: "bool", at: d1.at + 98 },
                { t: "str", at: d1.at + 102 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              {fila(d1.at + 30, "enteros", "1, 2, 3", "int64")}
              {fila(d1.at + 60, "decimales", "1.5", "float64")}
              {fila(d1.at + 90, "verdadero/falso", "True", "bool")}
              {fila(d1.at + 120, "texto", "'a'", "str")}
              <div style={{ height: 50, marginTop: 10 }}>
                <Aparece at={d2.at + 20}>
                  <Chip bg={C.yellow} size={26}>
                    pandas 2 o anterior: object
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={d3.at} hasta={d5.at}>
        <Stage direction="row" gap={60}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
            <Celda ancho={760} size={26} n={2} desde={d3.at} lineas={[{ at: d3.at + 4, py: "pd.Series([1, 2, None])" }]} salida={[{ t: "0    1.0", at: d3.at + 50 }, { t: "1    2.0", at: d3.at + 54 }, { t: "2    NaN", at: d3.at + 58 }, { t: "dtype: float64", at: d3.at + 62 }]} />
            <Aparece at={d3.at + 80}>
              <Mono size={28} color={C.purple}>
                None → NaN · int → float
              </Mono>
            </Aparece>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
            <Celda ancho={820} size={26} n={3} desde={d4.at} resaltar={[0]} resaltarDesde={d4.at + 40} lineas={[{ at: d4.at + 4, py: "pd.Series([1, 2, None], dtype='Int64')" }]} salida={[{ t: "0       1", at: d4.at + 60 }, { t: "1       2", at: d4.at + 64 }, { t: "2    <NA>", at: d4.at + 68 }, { t: "dtype: Int64", at: d4.at + 72 }]} />
            <Aparece at={d4.at + 90}>
              <Mono size={28} color={C.green}>
                &apos;Int64&apos; conserva los enteros
              </Mono>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={d5.at}>
        <Split
          ratio={0.52}
          left={
            <Celda
              ancho={840}
              size={26}
              n={4}
              desde={d5.at}
              lineas={[
                { at: d5.at + 4, py: "textos = pd.Series(['10', '20', '30'])" },
                { at: d5.at + 36, py: "print(textos.sum())" },
                { at: d6.at + 4, py: "print(textos.astype(int).sum())" },
              ]}
              salida={[
                { t: "102030", at: d5.at + 120 },
                { t: "60", at: d6.at + 50 },
              ]}
            />
          }
          right={
            <Cuidado at={d5.at + 120}>
              <Mono size={30} color={C.purple}>
                ¡CUIDADO! números como texto
              </Mono>
              <Mono size={32}>&apos;10&apos; + &apos;20&apos; + &apos;30&apos; → &apos;102030&apos;</Mono>
              <div style={{ height: 50 }}>
                <Aparece at={d6.at + 50}>
                  <Mono size={32} color={C.green}>
                    .astype(int).sum() → 60
                  </Mono>
                </Aparece>
              </div>
            </Cuidado>
          }
        />
        <AvisoNotebook at={d6.at + 110} ruta={NB} />
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Ejemplos

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, e2, e3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Inventario" dato="Existencias + lo que llegó">
          <Fijo texto="stock.add(llegada, fill_value=0)" size={21} />
          <Res>A-101 40.0 · B-220 45.0</Res>
          <Res>C-310 25.0 · D-400 10.0</Res>
        </Tarjeta>
        <Tarjeta at={e2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Temperaturas" dato="°C → °F por estación">
          <Fijo texto="(temp * 9/5 + 32).round(1)" size={21} />
          <Res>Ensenada 65.3</Res>
          <Res>Mexicali 88.2</Res>
          <Res>Tijuana  69.8</Res>
        </Tarjeta>
        <Tarjeta at={e3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus pasos" dato="Lunes a viernes">
          <Fijo texto="pasos.idxmax()" size={21} />
          <Res>&apos;jue&apos; (9,800 pasos)</Res>
          <Fijo texto="pasos.mean()" size={21} />
          <Res>7180.0</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados (datos inventados)</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Plus (Three.js: un DataFrame son Series lado a lado)

const TABLA = [
  ["producto", "café", "té", "pan"],
  ["precio", "35", "28", "18"],
  ["stock", "12", "0", "40"],
];

const textura = (texto: string, color: string, fondo: string) => {
  const cv = document.createElement("canvas");
  cv.width = 320;
  cv.height = 120;
  const g = cv.getContext("2d")!;
  g.fillStyle = fondo;
  g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = color;
  g.font = `700 54px "${MONO}", monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(texto, cv.width / 2, cv.height / 2 + 4);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const Tabla3D: React.FC<{ separa: number; saca: number }> = ({ separa, saca }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const geo = useMemo(() => new THREE.BoxGeometry(1.3, 0.5, 0.14), []);
  const mats = useMemo(
    () =>
      TABLA.map((col) =>
        col.map((t, r) => {
          const tex = textura(t, r === 0 ? C.yellow : C.ink, r === 0 ? "#18204a" : "#1d3a7a");
          const lado = new THREE.MeshStandardMaterial({ color: r === 0 ? "#18204a" : "#1d3a7a", roughness: 0.5, transparent: true });
          const cara = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, transparent: true });
          return [lado, lado, lado, lado, cara, lado];
        }),
      ),
    [],
  );
  const sep = spring({ frame: frame - separa, fps, config: { damping: 16 } });
  const sal = spring({ frame: frame - saca, fps, config: { damping: 14 } });
  return (
    <group>
      {TABLA.map((col, c) => {
        const esPrecio = c === 1;
        const x = (c - 1) * (1.42 + 0.35 * sep);
        const z = esPrecio ? 1.3 * sal : 0;
        const y = esPrecio ? 0.25 * sal : 0;
        col.forEach((_, r) => mats[c][r].forEach((m) => (m.opacity = esPrecio ? 1 : 1 - 0.6 * sal)));
        return (
          <group key={c} position={[x, y, z]} rotation={[0, esPrecio ? -0.25 * sal : 0, 0]}>
            {col.map((_, r) => {
              const a = spring({ frame: frame + 20 - (c * 4 + r * 2), fps, config: { damping: 14 } });
              return <mesh key={r} geometry={geo} material={mats[c][r]} position={[0, (1.5 - r) * 0.6, 0]} scale={Math.max(0.001, a)} />;
            })}
          </group>
        );
      })}
    </group>
  );
};

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [q1, q2] = lineas;
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.45}
        left={
          <div style={{ position: "relative", width: 700, height: 560 }}>
            <Escena3D width={700} height={480} orbita={0} dist={8.2} altura={1.4} anguloInicial={-16} fov={32}>
              <Tabla3D separa={q1.at + 50} saca={q2.at + 10} />
            </Escena3D>
            <div style={{ position: "absolute", top: 490, left: 0, right: 0, display: "flex", justifyContent: "center", height: 56 }}>
              <Fase desde={0} hasta={q2.at + 20}>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", height: "100%" }}>
                  <Aparece at={q1.at + 70}>
                    <Chip bg={C.blue} color={C.ink} size={26}>
                      DataFrame = Series lado a lado
                    </Chip>
                  </Aparece>
                </div>
              </Fase>
              <Fase desde={q2.at + 20}>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", height: "100%" }}>
                  <Chip bg={C.green} size={26}>
                    df[&apos;precio&apos;] → una Series
                  </Chip>
                </div>
              </Fase>
            </div>
          </div>
        }
        right={
          <Celda
            ancho={860}
            size={22}
            desde={0}
            resaltar={[3]}
            resaltarDesde={q2.at + 10}
            lineas={[
              { at: q1.at + 10, py: "df = pd.DataFrame({'producto': ['café', 'té', 'pan']," },
              { at: q1.at + 30, py: "                   'precio': [35, 28, 18]," },
              { at: q1.at + 46, py: "                   'stock': [12, 0, 40]})" },
              { at: q2.at + 4, py: "print(type(df['precio']))" },
              { at: q2.at + 30, py: "df.dtypes" },
            ]}
            salida={[
              { t: "<class 'pandas.Series'>", at: q2.at + 60 },
              { t: "producto      str", at: q2.at + 64 },
              { t: "precio      int64", at: q2.at + 68 },
              { t: "stock       int64", at: q2.at + 72 },
              { t: "dtype: object", at: q2.at + 76 },
            ]}
          />
        }
      />
    </>
  );
};

// ---------------------------------------------------------------- 10 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Resuélvelo en el notebook de Colab · escribe tu respuesta en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Fijo texto="a = pd.Series([1, 2, 3])" size={38} />
            <Fijo texto="b = pd.Series([10, 20], index=[1, 2])" size={38} />
            <div style={{ height: 16 }} />
            <Mono size={36}>1) ¿Qué imprime a + b?</Mono>
            <Mono size={36}>2) ¿Cómo lo dejas en enteros sin perder datos?</Mono>
            <div style={{ height: 50 }} />
          </div>
        }
        ideas={["Series = valores + índice", ".loc → etiqueta · .iloc → posición", "pandas suma por etiqueta (fill_value=0)"]}
      />
    </>
  );
};

const CierreP01: React.FC<EscenaProps> = (props) => {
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
          <Words text="Pandas básico · video 2" size={50} weight={700} color={C.dim} align="left" delay={20} />
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const P01 = leerGuion(guion);

export const P01ListasSeries: React.FC = () => (
  <VideoLargo
    guion={P01}
    escenas={{
      gancho: Gancho,
      intro: Intro,
      teoria: Teoria,
      crear: Crear,
      indices: Indices,
      sumar: Sumar,
      tipos: Tipos,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreP01,
    }}
  />
);
