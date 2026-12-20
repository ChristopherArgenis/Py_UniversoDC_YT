import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Cuidado, Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { Escena3D, texturaTexto } from "../kit/tres";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/p02-dataframe.json";

// Pandas básico · Video 2 · Conoce el DataFrame (Plantilla A, LEY de apertura: el gancho es lo primero).
// Datos: Palmer Penguins (CC0). Todas las salidas son las reales de pandas 3.0.5 (ver `codigo` del guion y el notebook).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: Palmer Penguins · Gorman, Williams y Fraser (2014) · Palmer Station LTER · CC0";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------- Tabla como la muestra Colab

type Luz = string | undefined;

/**
 * Un DataFrame como tabla de notebook: encabezados en negritas, índice amarillo, NaN en morado.
 * `celda(c, r)` da el color de resalte de una celda; `cab(c)` el de un encabezado; `pie` añade una fila de tipos.
 */
const TablaDF: React.FC<{
  cols: string[];
  idx: string[];
  filas: string[][];
  size?: number;
  celda?: (c: number, r: number) => Luz;
  cab?: (c: number) => Luz;
  idxLuz?: Luz;
  pie?: { t: string[]; color: string; at: number };
  apagada?: boolean;
}> = ({ cols, idx, filas, size = 26, celda = () => undefined, cab = () => undefined, idxLuz, pie, apagada = false }) => {
  const frame = useCurrentFrame();
  const alto = Math.round(size * 1.75);
  const ch = size * 0.61;
  const wIdx = Math.max(...idx.map((s) => s.length), 1) * ch + 30;
  const ws = cols.map((k, c) => Math.max(k.length, ...filas.map((f) => f[c].length), ...(pie ? [pie.t[c].length] : [])) * ch + 34);
  const caja = (w: number, luz: Luz, extra: React.CSSProperties = {}): React.CSSProperties => ({
    width: w,
    height: alto,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingRight: 14,
    boxSizing: "border-box",
    background: luz ? `${luz}30` : "transparent",
    outline: luz ? `3px solid ${luz}` : "none",
    outlineOffset: -3,
    borderRadius: 6,
    whiteSpace: "pre",
    ...extra,
  });
  return (
    <div style={{ fontFamily: MONO, fontSize: size, fontVariantLigatures: "none", opacity: apagada ? 0.25 : 1, background: "#0f1530", borderRadius: 16, padding: "10px 14px", border: `2px solid ${C.dim}22` }}>
      <div style={{ display: "flex", borderBottom: `2px solid ${C.dim}55` }}>
        <div style={caja(wIdx, undefined)} />
        {cols.map((k, c) => (
          <div key={k} style={caja(ws[c], cab(c), { fontWeight: 700, color: cab(c) ?? C.ink })}>
            {k}
          </div>
        ))}
      </div>
      {filas.map((f, r) => (
        <div key={r} style={{ display: "flex", background: r % 2 ? "#ffffff08" : "transparent" }}>
          <div style={caja(wIdx, idxLuz, { fontWeight: 700, color: C.yellow })}>{idx[r]}</div>
          {f.map((v, c) => (
            <div key={c} style={caja(ws[c], celda(c, r), { color: v === "NaN" ? C.purple : C.ink, fontWeight: v === "NaN" ? 700 : 400 })}>
              {v}
            </div>
          ))}
        </div>
      ))}
      {pie && (
        <div style={{ display: "flex", borderTop: `2px solid ${C.dim}55`, opacity: interpolate(frame, [pie.at, pie.at + 8], [0, 1], clamp) }}>
          <div style={caja(wIdx, undefined, { color: C.dim, fontSize: size * 0.8 })}>tipo</div>
          {pie.t.map((t, c) => (
            <div key={c} style={caja(ws[c], undefined, { color: pie.color, fontWeight: 700 })}>
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const PING_COLS = ["especie", "isla", "masa_g"];
const PING = [
  ["Adelie", "Torgersen", "3750"],
  ["Gentoo", "Biscoe", "5000"],
  ["Chinstrap", "Dream", "3500"],
];

const DF_COLS = ["species", "island", "bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g", "sex"];
const HEAD = [
  ["Adelie", "Torgersen", "39.1", "18.7", "181.0", "3750.0", "MALE"],
  ["Adelie", "Torgersen", "39.5", "17.4", "186.0", "3800.0", "FEMALE"],
  ["Adelie", "Torgersen", "40.3", "18.0", "195.0", "3250.0", "FEMALE"],
  ["Adelie", "Torgersen", "NaN", "NaN", "NaN", "NaN", "NaN"],
  ["Adelie", "Torgersen", "36.7", "19.3", "193.0", "3450.0", "FEMALE"],
];
const TAIL = [
  ["Gentoo", "Biscoe", "50.4", "15.7", "222.0", "5750.0", "MALE"],
  ["Gentoo", "Biscoe", "45.2", "14.8", "212.0", "5200.0", "FEMALE"],
  ["Gentoo", "Biscoe", "49.9", "16.1", "213.0", "5400.0", "MALE"],
];

// ---------------------------------------------------------------- 1 · Gancho (cuadro 0 lleno; la respuesta en g2, ≈0:08)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [g1, g2] = lineas;
  const sol = g2.at + 6;
  return (
    <>
      <Stage gap={30}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Mono size={26} color={C.dim}>
            penguins.csv, fila 1:
          </Mono>
          <div style={{ background: "#0f1530", border: `3px solid ${C.blue}88`, borderRadius: 14, padding: "10px 22px" }}>
            <Mono size={36}>
              Adelie,Torgersen,39.1,18.7,<span style={{ color: C.blue, background: `${C.blue}33`, borderRadius: 6, padding: "0 6px" }}>181</span>,3750,MALE
            </Mono>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Mono size={24} color={C.dim}>
            df = pd.read_csv(url) · df.head(3)
          </Mono>
          <TablaDF cols={DF_COLS} idx={["0", "1", "2"]} filas={HEAD.slice(0, 3)} size={24} celda={(c) => (c === 4 ? C.purple : undefined)} cab={(c) => (c === 4 ? C.purple : undefined)} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 36, height: 230 }}>
          <Celda
            ancho={900}
            size={26}
            desde={sol - 8}
            lineas={[{ at: sol, py: "print(df['flipper_length_mm'].isna().sum())" }]}
            salida={[{ t: "2", at: sol + 30 }]}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Aparece at={sol + 40}>
              <Chip bg={C.purple} size={30}>
                2 vacíos (NaN)
              </Chip>
            </Aparece>
            <Aparece at={sol + 60}>
              <Chip bg={C.green} size={30}>
                NaN → float64
              </Chip>
            </Aparece>
          </div>
        </div>
      </Stage>
      <Nota>{FUENTE}</Nota>
      <Sfx src="whoosh.wav" at={g1.at + 60} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- 2 · Teoría (Three.js 1/2: Series que se juntan en un DataFrame)

const CELDA_W = 1.45;
const CELDA_H = 0.5;
const IDX_W = 0.5;
const FILAS_Y = [1.05, 0.45, -0.15, -0.75];
const TIPO_Y = -1.4;
const TIPOS = ["str", "str", "int64"];

const Teoria3D: React.FC<{ llegan: number; junta: number; tipos: number }> = ({ llegan, junta, tipos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const geo = useMemo(() => new THREE.BoxGeometry(CELDA_W, CELDA_H, 0.12), []);
  const geoIdx = useMemo(() => new THREE.BoxGeometry(IDX_W, CELDA_H, 0.12), []);
  const mat = (texto: string, color: string, fondo: string, ancho = 320) => {
    const lado = new THREE.MeshStandardMaterial({ color: fondo, roughness: 0.5, transparent: true });
    const cara = new THREE.MeshStandardMaterial({ map: texturaTexto(texto, color, fondo, ancho, 120, 54), roughness: 0.5, transparent: true });
    return [lado, lado, lado, lado, cara, lado];
  };
  const mats = useMemo(
    () => ({
      cab: PING_COLS.map((k) => mat(k, C.ink, "#3a2a6a")),
      val: PING_COLS.map((_, c) => PING.map((f) => mat(f[c], C.ink, "#1d3a7a"))),
      idx: ["0", "1", "2"].map((k) => mat(k, C.yellow, "#3d3416", 120)),
      tipo: TIPOS.map((t) => mat(t, C.green, "#123826")),
    }),
    [],
  );
  const m = spring({ frame: frame - junta, fps, config: { damping: 18 } });
  const tp = spring({ frame: frame - tipos, fps, config: { damping: 14 } });
  const xAntes = (i: number) => (i - 1) * 3.7 + 0.35;
  const xDespues = (i: number) => -1.2 + i * 1.55;
  const idxAntes = (i: number) => xAntes(i) - CELDA_W / 2 - IDX_W / 2 - 0.08;
  const idxDespues = xDespues(0) - CELDA_W / 2 - IDX_W / 2 - 0.08;
  const balanceo = Math.sin(frame / 70) * 0.12;
  return (
    <group rotation={[0.08, balanceo - 0.1, 0]}>
      {PING_COLS.map((_, i) => {
        const a = i === 0 ? 1 : spring({ frame: frame - llegan - (i - 1) * 8, fps, config: { damping: 14 } });
        const x = interpolate(m, [0, 1], [xAntes(i), xDespues(i)]);
        const ix = interpolate(m, [0, 1], [idxAntes(i), i === 0 ? idxDespues : xDespues(i) - CELDA_W / 2]);
        const sIdx = i === 0 ? 1 : 1 - m;
        return (
          <group key={i} scale={Math.max(0.001, a)} position={[0, 0, 0]}>
            <mesh geometry={geo} material={mats.cab[i]} position={[x, FILAS_Y[0], 0]} />
            {PING.map((_, r) => (
              <React.Fragment key={r}>
                <mesh geometry={geo} material={mats.val[i][r]} position={[x, FILAS_Y[r + 1], 0]} />
                <mesh geometry={geoIdx} material={mats.idx[r]} position={[ix, FILAS_Y[r + 1], 0]} scale={Math.max(0.001, sIdx)} />
              </React.Fragment>
            ))}
            <mesh geometry={geo} material={mats.tipo[i]} position={[x, TIPO_Y, 0]} scale={Math.max(0.001, tp)} />
          </group>
        );
      })}
    </group>
  );
};

const Teoria: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const llegan = t2.at + 4;
  const junta = t2.at + 70;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 170, width: 1920, height: 620 }}>
        <Escena3D width={1920} height={620} orbita={0} dist={11} altura={0.6} anguloInicial={0} fov={30}>
          <Teoria3D llegan={llegan} junta={junta} tipos={t3.at + 20} />
        </Escena3D>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", height: 60 }}>
        <Fase desde={0} hasta={junta + 30}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", height: "100%" }}>
            <Aparece at={t1.at + 30}>
              <Chip bg={C.blue} color={C.ink} size={30}>
                Series = una columna + su índice
              </Chip>
            </Aparece>
          </div>
        </Fase>
        <Fase desde={junta + 30}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", height: "100%" }}>
            <Chip bg={MAGENTA} color={C.ink} size={30}>
              DataFrame = Series que comparten índice
            </Chip>
          </div>
        </Fase>
      </div>
      <Sfx src="whoosh.wav" at={junta} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 · Tu primer DataFrame

const CREAR = [
  "pinguinos = pd.DataFrame({",
  "    'especie': ['Adelie', 'Gentoo', 'Chinstrap'],",
  "    'isla': ['Torgersen', 'Biscoe', 'Dream'],",
  "    'masa_g': [3750, 5000, 3500],",
  "})",
  "pinguinos",
];

const Crear: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [c1, c2, c3, c4, c5] = lineas;
  const sal1 = c2.at + 10;
  return (
    <>
      <Fase desde={0} hasta={c3.at}>
        <Split
          ratio={0.6}
          left={
            <Celda
              ancho={940}
              size={25}
              desde={0}
              resaltar={[0]}
              resaltarDesde={c1.at + 20}
              lineas={CREAR.map((py, i) => ({ at: c1.at + 8 + i * 26, py }))}
              salida={[
                { t: "     especie       isla  masa_g", at: sal1 },
                { t: "0     Adelie  Torgersen    3750", at: sal1 + 4 },
                { t: "1     Gentoo     Biscoe    5000", at: sal1 + 8 },
                { t: "2  Chinstrap      Dream    3500", at: sal1 + 12 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
              <div style={{ height: 50 }}>
                <Aparece at={c1.at + 60}>
                  <Chip bg={C.coral} size={26}>
                    clave → nombre de columna
                  </Chip>
                </Aparece>
              </div>
              <div style={{ opacity: frame >= sal1 ? 1 : 0.2 }}>
                <TablaDF cols={PING_COLS} idx={["0", "1", "2"]} filas={PING} size={30} idxLuz={frame >= sal1 + 60 ? C.yellow : undefined} />
              </div>
              <div style={{ height: 50 }}>
                <Aparece at={sal1 + 60}>
                  <Chip bg={C.yellow} size={26}>
                    índice 0 a 2
                  </Chip>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={c3.at} hasta={c4.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={780}
              size={28}
              n={2}
              desde={c3.at}
              lineas={[{ at: c3.at + 6, py: "pinguinos['masa_g']" }]}
              salida={[
                { t: "0    3750", at: c3.at + 40 },
                { t: "1    5000", at: c3.at + 44 },
                { t: "2    3500", at: c3.at + 48 },
                { t: "Name: masa_g, dtype: int64", at: c3.at + 52 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
              <TablaDF cols={PING_COLS} idx={["0", "1", "2"]} filas={PING} size={30} celda={(c) => (c === 2 && frame >= c3.at + 30 ? C.green : undefined)} cab={(c) => (c === 2 && frame >= c3.at + 30 ? C.green : undefined)} />
              <Aparece at={c3.at + 70}>
                <Chip bg={C.green} size={28}>
                  una columna → Series
                </Chip>
              </Aparece>
            </div>
          }
        />
      </Fase>
      <Fase desde={c4.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={780}
              size={26}
              n={3}
              desde={c4.at}
              resaltar={[0]}
              resaltarDesde={c4.at + 50}
              lineas={[{ at: c4.at + 6, py: "pinguinos[['especie', 'masa_g']]" }]}
              salida={[
                { t: "     especie  masa_g", at: c4.at + 40 },
                { t: "0     Adelie    3750", at: c4.at + 44 },
                { t: "1     Gentoo    5000", at: c4.at + 48 },
                { t: "2  Chinstrap    3500", at: c4.at + 52 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
              <Aparece at={c4.at + 50}>
                <Chip bg={C.blue} color={C.ink} size={28}>
                  [[ ]] = una lista de columnas
                </Chip>
              </Aparece>
              <div style={{ height: 210 }}>
                <Cuidado at={c5.at + 10}>
                  <Fijo texto="pinguinos['especie', 'masa_g']" size={28} />
                  <Mono size={28} color={C.purple}>
                    KeyError: (&apos;especie&apos;, &apos;masa_g&apos;)
                  </Mono>
                  <Mono size={22} color={C.dim}>
                    un solo corchete: busca una columna con ese nombre
                  </Mono>
                </Cuidado>
              </div>
            </div>
          }
        />
      </Fase>
      <Nota>Masas reales de Palmer Penguins (filas 0, 291 y 152) · CC0</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Su estructura

const Estructura: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [e1, e2, e3, e4] = lineas;
  const colAt = e3.at + 4;
  const idxAt = e3.at + 60;
  return (
    <Split
      ratio={0.52}
      left={
        <Celda
          ancho={810}
          size={22}
          desde={0}
          resaltar={[0]}
          resaltarDesde={e2.at}
          lineas={[
            { at: e1.at + 30, py: "print(pinguinos.shape)" },
            { at: colAt, py: "print(pinguinos.columns)" },
            { at: idxAt, py: "print(pinguinos.index)" },
            { at: e4.at + 4, py: "pinguinos.dtypes" },
          ]}
          salida={[
            { t: "(3, 3)", at: e1.at + 60 },
            { t: "Index(['especie', 'isla', 'masa_g'], dtype='str')", at: colAt + 30 },
            { t: "RangeIndex(start=0, stop=3, step=1)", at: idxAt + 30 },
            { t: "especie      str", at: e4.at + 30 },
            { t: "isla         str", at: e4.at + 34 },
            { t: "masa_g     int64", at: e4.at + 38 },
            { t: "dtype: object", at: e4.at + 42 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <div style={{ height: 50 }}>
            <Aparece at={e1.at + 60}>
              <Chip bg={C.blue} color={C.ink} size={28}>
                (3, 3) = 3 filas × 3 columnas
              </Chip>
            </Aparece>
          </div>
          <TablaDF
            cols={PING_COLS}
            idx={["0", "1", "2"]}
            filas={PING}
            size={28}
            cab={() => (frame >= colAt + 30 ? C.coral : undefined)}
            idxLuz={frame >= idxAt + 30 ? C.yellow : undefined}
            pie={{ t: TIPOS, color: C.green, at: e4.at + 30 }}
          />
          <div style={{ height: 50 }}>
            <Aparece at={e2.at + 10}>
              <Chip bg={C.purple} size={26}>
                .shape sin paréntesis: es un atributo
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 5 · Cargar un CSV

const INFO = [
  "<class 'pandas.DataFrame'>",
  "RangeIndex: 344 entries, 0 to 343",
  "Data columns (total 7 columns):",
  " #   Column             Non-Null Count  Dtype",
  "---  ------             --------------  -----",
  " 0   species            344 non-null    str",
  " 1   island             344 non-null    str",
  " 2   bill_length_mm     342 non-null    float64",
  " 3   bill_depth_mm      342 non-null    float64",
  " 4   flipper_length_mm  342 non-null    float64",
  " 5   body_mass_g        342 non-null    float64",
  " 6   sex                333 non-null    str",
  "dtypes: float64(4), str(3)",
  "memory usage: 18.9 KB",
];

const Cargar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [l1, l2, l3, l4, l5] = lineas;
  const salHead = l1.at + 150;
  return (
    <>
      <Fase desde={0} hasta={l3.at}>
        <AbsoluteFill style={{ padding: "150px 140px 210px 140px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <Celda
            ancho={1640}
            size={24}
            desde={0}
            resaltar={[1]}
            resaltarDesde={l1.at + 60}
            lineas={[
              { at: l1.at + 6, py: "url = 'https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv'" },
              { at: l1.at + 50, py: "df = pd.read_csv(url)" },
              { at: l1.at + 110, py: "df.head()" },
            ]}
          />
          <div style={{ opacity: frame >= salHead ? 1 : 0.15 }}>
            <TablaDF cols={DF_COLS} idx={["0", "1", "2", "3", "4"]} filas={HEAD} size={24} celda={(_, r) => (r === 3 && frame >= salHead + 20 ? C.purple : undefined)} />
          </div>
          <div style={{ height: 44 }}>
            <Aparece at={l2.at + 6}>
              <Mono size={24} color={C.dim}>
                {FUENTE}
              </Mono>
            </Aparece>
          </div>
        </AbsoluteFill>
      </Fase>
      <Fase desde={l3.at} hasta={l4.at}>
        <AbsoluteFill style={{ padding: "150px 140px 210px 140px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <Celda
              ancho={760}
              size={26}
              n={2}
              desde={l3.at}
              lineas={[
                { at: l3.at + 4, py: "print(df.shape)" },
                { at: l3.at + 30, py: "df.tail(3)" },
              ]}
              salida={[{ t: "(344, 7)", at: l3.at + 26 }]}
            />
            <Aparece at={l3.at + 30}>
              <Chip bg={C.blue} color={C.ink} size={32}>
                344 filas × 7 columnas
              </Chip>
            </Aparece>
          </div>
          <Aparece at={l3.at + 60}>
            <TablaDF cols={DF_COLS} idx={["341", "342", "343"]} filas={TAIL} size={24} />
          </Aparece>
          <div style={{ height: 50, display: "flex", gap: 30 }}>
            <Aparece at={l3.at + 20}>
              <Chip bg={C.coral} size={26}>
                .head() → primeras 5
              </Chip>
            </Aparece>
            <Aparece at={l3.at + 120}>
              <Chip bg={C.coral} size={26}>
                .tail(3) → últimas 3
              </Chip>
            </Aparece>
          </div>
        </AbsoluteFill>
      </Fase>
      <Fase desde={l4.at}>
        <Split
          ratio={0.6}
          left={
            <Celda
              ancho={940}
              size={21}
              n={3}
              desde={l4.at}
              lineas={[{ at: l4.at + 4, py: "df.info()" }]}
              salida={INFO.map((t, i) => ({ t, at: l4.at + 26 + i * 3 }))}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
              <Aparece at={l4.at + 80}>
                <Chip bg={C.green} size={26}>
                  tipo + no vacíos por columna
                </Chip>
              </Aparece>
              <Aparece at={l5.at + 6}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <Mono size={84} color={C.purple}>
                    342 / 344
                  </Mono>
                  <Mono size={26} color={C.dim}>
                    4 columnas de medidas
                  </Mono>
                </div>
              </Aparece>
              <Aparece at={l5.at + 30}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <Mono size={84} color={C.purple}>
                    333 / 344
                  </Mono>
                  <Mono size={26} color={C.dim}>
                    sex
                  </Mono>
                </div>
              </Aparece>
            </div>
          }
        />
        <Nota>En pandas 2 verás object en lugar de str</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Chequeo de salud (Three.js 2/2: el mapa de vacíos)

const N_FILAS = 344;
const N_COLS = 7;
const VACIOS: [number, number][] = [
  ...[2, 3, 4, 5].flatMap((c) => [3, 339].map((r) => [r, c] as [number, number])),
  ...[3, 8, 9, 10, 11, 47, 246, 286, 324, 336, 339].map((r) => [r, 6] as [number, number]),
];
const DX = 0.024;
const DZ = 0.46;
const pos = (r: number, c: number): [number, number] => [(r - (N_FILAS - 1) / 2) * DX, (c - (N_COLS - 1) / 2) * DZ];

const MapaVacios: React.FC<{ sube: number }> = ({ sube }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<THREE.InstancedMesh>(null);
  const llenas = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < N_FILAS; r++) for (let c = 0; c < N_COLS; c++) if (!VACIOS.some(([a, b]) => a === r && b === c)) out.push([r, c]);
    return out;
  }, []);
  const geo = useMemo(() => new THREE.BoxGeometry(DX * 0.8, 0.06, DZ * 0.82), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b4aa0", roughness: 0.6 }), []);
  const geoV = useMemo(() => new THREE.BoxGeometry(DX * 2.2, 1, DZ * 0.82), []);
  const matV = useMemo(() => new THREE.MeshStandardMaterial({ color: C.purple, emissive: C.purple, emissiveIntensity: 0.35, roughness: 0.4 }), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    llenas.forEach(([r, c], i) => {
      const [x, z] = pos(r, c);
      m.makeTranslation(x, 0, z);
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [llenas]);
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, llenas.length]} />
      {VACIOS.map(([r, c], i) => {
        const [x, z] = pos(r, c);
        const h = 0.05 + 1.3 * spring({ frame: frame - sube - i * 3, fps, config: { damping: 12 } });
        return <mesh key={i} geometry={geoV} material={matV} position={[x, h / 2, z]} scale={[1, h, 1]} />;
      })}
    </group>
  );
};

const PREGUNTAS = ["¿faltan datos?", "¿filas repetidas?", "¿valores con sentido?"];

const Checklist: React.FC<{ activa: number[]; hecha: number[] }> = ({ activa, hecha }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
      {PREGUNTAS.map((p, i) => {
        const ok = frame >= hecha[i];
        const on = frame >= activa[i] && !ok;
        const col = ok ? C.green : on ? C.yellow : C.dim;
        return (
          <div key={p} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: ok || on ? C.ink : C.dim, border: `3px solid ${col}`, background: on ? `${C.yellow}22` : ok ? `${C.green}1a` : "transparent", borderRadius: 16, padding: "8px 22px", display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontFamily: MONO, color: col, width: 26 }}>{ok ? "✓" : `${i + 1}`}</span>
            {p}
          </div>
        );
      })}
    </div>
  );
};

const DESC_COLS = ["bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g"];
const DESC_IDX = ["count", "mean", "std", "min", "25%", "50%", "75%", "max"];
const DESC = [
  ["342.000000", "342.000000", "342.000000", "342.000000"],
  ["43.921930", "17.151170", "200.915205", "4201.754386"],
  ["5.459584", "1.974793", "14.061714", "801.954536"],
  ["32.100000", "13.100000", "172.000000", "2700.000000"],
  ["39.225000", "15.600000", "190.000000", "3550.000000"],
  ["44.450000", "17.300000", "197.000000", "4050.000000"],
  ["48.500000", "18.700000", "213.000000", "4750.000000"],
  ["59.600000", "21.500000", "231.000000", "6300.000000"],
];

const CAJA: React.CSSProperties = { position: "absolute", left: 140, right: 140, top: 230, bottom: 210, display: "flex", alignItems: "center", justifyContent: "center" };

const Salud: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [h1, h2, h3, h4, h5, h6] = lineas;
  const avisoAt = h6.at + Math.round(h6.frames * 0.42);
  return (
    <>
      <Checklist activa={[0, h3.at, h4.at]} hecha={[h3.at, h4.at, h6.at]} />
      <Fase desde={0} hasta={h3.at}>
        <div style={{ ...CAJA, gap: 60 }}>
          <div style={{ position: "relative", width: 820, height: 600 }}>
            <Escena3D width={820} height={560} orbita={2.5} dist={8.4} altura={4.6} anguloInicial={-10} fov={38}>
              <MapaVacios sube={h1.at + 50} />
            </Escena3D>
            <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Mono size={22} color={C.dim}>
                344 filas × 7 columnas · <span style={{ color: C.purple }}>cada barra = un vacío</span>
              </Mono>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Celda
              ancho={700}
              size={21}
              desde={0}
              lineas={[{ at: h1.at + 70, py: "df.isna().sum()" }]}
              salida={[
                "species               0",
                "island                0",
                "bill_length_mm        2",
                "bill_depth_mm         2",
                "flipper_length_mm     2",
                "body_mass_g           2",
                "sex                  11",
                "dtype: int64",
              ].map((t, i) => ({ t, at: h1.at + 100 + i * 4 }))}
            />
            <Celda ancho={700} size={21} n={2} lineas={[{ at: h2.at + 70, py: "print(df.isna().sum().sum())" }]} salida={[{ t: "19", at: h2.at + 100 }]} desde={h2.at + 60} />
          </div>
        </div>
      </Fase>
      <Fase desde={h3.at} hasta={h4.at}>
        <div style={{ ...CAJA, gap: 60 }}>
          <Celda ancho={760} size={30} n={3} desde={h3.at} lineas={[{ at: h3.at + 30, py: "print(df.duplicated().sum())" }]} salida={[{ t: "0", at: h3.at + 60 }]} />
          <Aparece at={h3.at + 64}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Mono size={150} color={C.green}>
                0
              </Mono>
              <Mono size={30} color={C.green}>
                filas repetidas
              </Mono>
            </div>
          </Aparece>
        </div>
      </Fase>
      <Fase desde={h4.at} hasta={h6.at}>
        <div style={{ ...CAJA, flexDirection: "column", gap: 22 }}>
          <Celda ancho={1100} size={24} n={4} desde={h4.at} lineas={[{ at: h4.at + 10, py: "df.describe()" }]} />
          <div style={{ opacity: frame >= h4.at + 40 ? 1 : 0.15 }}>
            <TablaDF cols={DESC_COLS} idx={DESC_IDX} filas={DESC} size={23} celda={(c, r) => (c === 3 && (r === 3 || r === 7) && frame >= h5.at + 10 ? C.green : undefined)} />
          </div>
        </div>
      </Fase>
      <Fase desde={h6.at}>
        <div style={{ position: "absolute", left: 140, right: 140, top: 230, height: 420, display: "flex", alignItems: "center", justifyContent: "center", gap: 50 }}>
          <Celda
            ancho={820}
            size={24}
            n={5}
            desde={h6.at}
            lineas={[{ at: h6.at + 8, py: "df['sex'].value_counts(dropna=False)" }]}
            salida={["sex", "MALE      168", "FEMALE    165", "NaN        11", "Name: count, dtype: int64"].map((t, i) => ({ t, at: h6.at + 50 + i * 4 }))}
          />
          <Aparece at={h6.at + 80}>
            <Chip bg={C.purple} size={30}>
              NaN 11 · los vacíos también cuentan
            </Chip>
          </Aparece>
        </div>
        <AvisoNotebook at={avisoAt} ruta={NB} />
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Pedidos" dato="El precio llegó como texto">
          <Fijo texto="pedidos.dtypes" size={21} />
          <Res>producto str · precio str</Res>
          <Fijo texto="pedidos['precio'].sum()" size={21} />
          <Res color={C.purple}>&apos;$1,200$850$430&apos;</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Pingüinos" dato="Cuántos de cada especie">
          <Fijo texto="df['species'].value_counts()" size={21} />
          <Res>Adelie     152</Res>
          <Res>Gentoo     124</Res>
          <Res>Chinstrap   68</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="Lunes a viernes">
          <Fijo texto="gastos.isna().sum()" size={21} />
          <Res>dia 0 · <span style={{ color: C.purple }}>monto 1</span></Res>
          <Fijo texto="gastos['monto'].sum()" size={21} />
          <Res>565.0 (sin el martes)</Res>
        </Tarjeta>
      </Stage>
      <Nota>Pedidos y gastos: ejemplos simplificados · Pingüinos: Palmer Penguins, datos reales (CC0)</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Plus

const PASOS = ["cargar", "revisar", "limpiar", "analizar / modelar"];

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2] = lineas;
  const frame = useCurrentFrame();
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.38}
        left={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
            {PASOS.map((p, i) => {
              const on = i === 1 && frame >= p1.at + 40;
              return (
                <Aparece key={p} at={p1.at + 4 + i * 8}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
                    <div style={{ width: 520, height: 92, borderRadius: 20, border: `4px solid ${on ? MAGENTA : C.dim + "55"}`, background: on ? `${MAGENTA}33` : `${C.bg2}cc`, display: "flex", alignItems: "center", gap: 18, paddingLeft: 26, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: on ? C.ink : C.dim, boxShadow: on ? `0 0 40px ${MAGENTA}55` : "none" }}>
                      <span style={{ fontFamily: MONO, color: on ? MAGENTA : C.dim }}>{i + 1}</span>
                      {p}
                      {on && <span style={{ fontFamily: MONO, fontSize: 24, color: C.ink, marginLeft: "auto", marginRight: 22 }}>← hoy</span>}
                    </div>
                    {i < PASOS.length - 1 && <div style={{ marginLeft: 50, fontFamily: MONO, fontSize: 26, color: C.dim, lineHeight: "20px" }}>↓</div>}
                  </div>
                </Aparece>
              );
            })}
          </div>
        }
        right={
          <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
            <Celda
              ancho={960}
              size={22}
              desde={p2.at - 10}
              resaltar={[2]}
              resaltarDesde={p2.at + 70}
              lineas={[
                { at: p2.at, py: "from sklearn.linear_model import LinearRegression" },
                { at: p2.at + 22, py: "modelo = LinearRegression()" },
                { at: p2.at + 40, py: "modelo.fit(df[['flipper_length_mm']], df['body_mass_g'])" },
              ]}
              salida={[{ t: "ValueError: Input X contains NaN.", at: p2.at + 80 }]}
            />
            <Aparece at={p2.at + 90}>
              <Chip bg={C.purple} size={28}>
                con NaN, el modelo no arranca
              </Chip>
            </Aparece>
          </div>
        }
      />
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
        pista="Resuélvelo en el notebook de Colab · comparte tu porcentaje en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Fijo texto="df = pd.read_csv(url)   # los 344 pingüinos" size={36} />
            <div style={{ height: 16 }} />
            <Mono size={36}>1) ¿Qué columna tiene más datos faltantes?</Mono>
            <Mono size={36}>2) ¿Qué porcentaje de las 344 filas son? (1 decimal)</Mono>
            <div style={{ height: 50 }} />
          </div>
        }
        ideas={["DataFrame = Series que comparten índice", ".shape · .dtypes · .info(): su estructura", "Revisa vacíos, repetidos y rangos"]}
      />
    </>
  );
};

const CierreP02: React.FC<EscenaProps> = (props) => {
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
          <Words text="Pandas básico · video 3" size={50} weight={700} color={C.dim} align="left" delay={20} />
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const P02 = leerGuion(guion);

export const P02DataFrame: React.FC = () => (
  <VideoLargo
    guion={P02}
    escenas={{
      gancho: Gancho,
      teoria: Teoria,
      crear: Crear,
      estructura: Estructura,
      cargar: Cargar,
      salud: Salud,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreP02,
    }}
  />
);
