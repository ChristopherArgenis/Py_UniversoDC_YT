import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Cuidado, Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { Escena3D, texturaTexto } from "../kit/tres";
import { TablaDF } from "../kit/tabla";
import { C, MONO } from "../kit/theme";
import guion from "../guiones/p03-seleccionar.json";

// Pandas básico · Video 3 · loc e iloc: selecciona datos (Plantilla A, LEY de apertura: el gancho es lo primero).
// Datos: Palmer Penguins (CC0). Todas las salidas son las reales de pandas 3.0.5 (ver `codigo` del guion y el notebook).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: Palmer Penguins · Gorman, Williams y Fraser (2014) · Palmer Station LTER · CC0";
const ETQ = C.yellow; // etiquetas
const POS = C.coral; // posiciones

const DF_COLS = ["species", "island", "bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g", "sex"];
const FILA = {
  0: ["Adelie", "Torgersen", "39.1", "18.7", "181.0", "3750.0", "MALE"],
  1: ["Adelie", "Torgersen", "39.5", "17.4", "186.0", "3800.0", "FEMALE"],
  2: ["Adelie", "Torgersen", "40.3", "18.0", "195.0", "3250.0", "FEMALE"],
  3: ["Adelie", "Torgersen", "NaN", "NaN", "NaN", "NaN", "NaN"],
  4: ["Adelie", "Torgersen", "36.7", "19.3", "193.0", "3450.0", "FEMALE"],
  100: ["Adelie", "Biscoe", "35.0", "17.9", "192.0", "3725.0", "FEMALE"],
  200: ["Chinstrap", "Dream", "51.5", "18.7", "187.0", "3250.0", "MALE"],
} as Record<number, string[]>;

/** Salida de una fila como Series (lo que imprime el notebook). */
const serieFila = (k: number, v: string[], at: number, paso = 3) =>
  [...DF_COLS.map((c, i) => `${c.padEnd(19)}${v[i].padStart(9)}`), `Name: ${k}, dtype: object`].map((t, i) => ({ t, at: at + i * paso }));

const ROW_0 = FILA[0];
const ROW_343 = ["Gentoo", "Biscoe", "49.9", "16.1", "213.0", "5400.0", "MALE"];
const ROW_190 = ["Chinstrap", "Dream", "46.9", "16.6", "192.0", "2700.0", "FEMALE"];

// ---------------------------------------------------------------- 1 · Gancho (cuadro 0 lleno; la solución en g2, ≈0:13)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [g1, g2] = lineas;
  const sol = g2.at + 20;
  return (
    <>
      <Stage gap={30}>
        <div style={{ display: "flex", gap: 50, alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
            <Celda
              ancho={790}
              size={21}
              desde={-30}
              resaltar={[1]}
              resaltarDesde={g1.at + 150}
              lineas={[
                { at: -60, py: "por_masa = df.sort_values('body_mass_g')" },
                { at: -60, py: "por_masa.loc[0]" },
              ]}
              salida={serieFila(0, ROW_0, -60, 0)}
            />
          </div>
          <div style={{ position: "relative", width: 790, height: 470 }}>
            {frame < sol && (
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, border: `4px dashed ${C.purple}`, borderRadius: 24, opacity: interpolate(frame, [sol - 10, sol], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
                <Mono size={30} color={C.dim}>
                  esperabas el más ligero:
                </Mono>
                <Mono size={110} color={C.purple}>
                  2700.0 ?
                </Mono>
                <Mono size={30} color={C.dim}>
                  y salió uno de 3750.0
                </Mono>
              </div>
            )}
            <Celda
              ancho={790}
              size={21}
              n={2}
              desde={sol}
              resaltar={[0]}
              resaltarDesde={sol + 30}
              lineas={[{ at: sol + 4, py: "por_masa.iloc[0]" }]}
              salida={serieFila(190, ROW_190, sol + 26, 2)}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 40, height: 50 }}>
          <Aparece at={g2.at + 10}>
            <Chip bg={ETQ} size={32}>
              .loc → etiqueta
            </Chip>
          </Aparece>
          <Aparece at={sol + 30}>
            <Chip bg={POS} size={32}>
              .iloc → posición
            </Chip>
          </Aparece>
        </div>
      </Stage>
      <Nota>{FUENTE}</Nota>
      <Sfx src="whoosh.wav" at={sol} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 2 · Teoría (Three.js: las filas se mueven con su etiqueta)

// Ejemplo simplificado: 6 pingüinos Adelie con etiquetas 0–5 (masas reales de las filas 0, 1, 2, 4, 5 y 6).
const MASAS = [3750, 3800, 3250, 3450, 3650, 3625];
const ORDEN = [...MASAS.keys()].sort((a, b) => MASAS[a] - MASAS[b]); // etiquetas en orden de masa
const NUEVA_POS = MASAS.map((_, k) => ORDEN.indexOf(k));
const Y0 = 1.25;
const DY = 0.56;
const yDe = (p: number) => Y0 - p * DY;

const Teoria3D: React.FC<{ luzPos: number; luzEtq: number; ordena: number }> = ({ luzPos, luzEtq, ordena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const geoPos = useMemo(() => new THREE.BoxGeometry(0.62, 0.46, 0.1), []);
  const geoEtq = useMemo(() => new THREE.BoxGeometry(0.62, 0.46, 0.14), []);
  const geoVal = useMemo(() => new THREE.BoxGeometry(3.2, 0.46, 0.14), []);
  const geoCab = useMemo(() => new THREE.BoxGeometry(1.5, 0.4, 0.08), []);
  const mat = (texto: string, color: string, fondo: string, ancho = 160, size = 64) => {
    const lado = new THREE.MeshStandardMaterial({ color: fondo, roughness: 0.5 });
    const cara = new THREE.MeshStandardMaterial({ map: texturaTexto(texto, color, fondo, ancho, 120, size), roughness: 0.5 });
    return [lado, lado, lado, lado, cara, lado];
  };
  const m = useMemo(
    () => ({
      pos: MASAS.map((_, p) => mat(String(p), POS, "#3a1c1c")),
      etq: MASAS.map((_, k) => mat(String(k), ETQ, "#3d3416")),
      val: MASAS.map((v) => mat(`Adelie · ${v} g`, C.ink, "#1d3a7a", 700, 60)),
      cabPos: mat("posición", POS, "#0f1530", 360, 60),
      cabEtq: mat("etiqueta", ETQ, "#0f1530", 360, 60),
    }),
    [],
  );
  const lp = spring({ frame: frame - luzPos, fps, config: { damping: 14 } });
  const le = spring({ frame: frame - luzEtq, fps, config: { damping: 14 } });
  return (
    <group rotation={[0.06, Math.sin(frame / 80) * 0.1 - 0.08, 0]}>
      <mesh geometry={geoCab} material={m.cabPos} position={[-3.1, Y0 + 0.62, 0]} scale={0.6 + 0.4 * lp} />
      <mesh geometry={geoCab} material={m.cabEtq} position={[-1.6, Y0 + 0.62, 0]} scale={0.6 + 0.4 * le} />
      {MASAS.map((_, p) => (
        <mesh key={`p${p}`} geometry={geoPos} material={m.pos[p]} position={[-3.1, yDe(p), 0]} />
      ))}
      {MASAS.map((_, k) => {
        const s = spring({ frame: frame - ordena - k * 5, fps, config: { damping: 18 } });
        const y = interpolate(s, [0, 1], [yDe(k), yDe(NUEVA_POS[k])]);
        const z = Math.sin(Math.min(1, Math.max(0, s)) * Math.PI) * 0.9 * (NUEVA_POS[k] > k ? 1 : -1);
        return (
          <group key={`f${k}`} position={[0, y, z]}>
            <mesh geometry={geoEtq} material={m.etq[k]} position={[-1.6, 0, 0]} />
            <mesh geometry={geoVal} material={m.val[k]} position={[0.5, 0, 0]} />
          </group>
        );
      })}
    </group>
  );
};

const Teoria: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  const ordena = t2.at + 150;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 160, width: 1920, height: 600 }}>
        <Escena3D width={1920} height={600} orbita={0} dist={10.5} altura={0.5} anguloInicial={0} fov={30}>
          <Teoria3D luzPos={t1.at + 60} luzEtq={t1.at + 160} ordena={ordena} />
        </Escena3D>
      </div>
      <div style={{ position: "absolute", right: 150, top: 330, width: 360, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
        <Fase desde={0} hasta={ordena}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
            <Aparece at={t2.at + 20}>
              <Chip bg={C.green} size={26}>
                etiqueta = posición
              </Chip>
            </Aparece>
          </div>
        </Fase>
        <Fase desde={ordena}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
            <Chip bg={C.blue} color={C.ink} size={26}>
              ordenada por masa
            </Chip>
            <Aparece at={ordena + 50}>
              <Mono size={26} color={C.dim}>
                {"las etiquetas viajan,\nlas posiciones no"}
              </Mono>
            </Aparece>
          </div>
        </Fase>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", gap: 40, height: 56 }}>
        <Aparece at={t3.at + 40}>
          <Chip bg={ETQ} size={32}>
            .loc[ ] → etiqueta
          </Chip>
        </Aparece>
        <Aparece at={t3.at + 90}>
          <Chip bg={POS} size={32}>
            .iloc[ ] → posición
          </Chip>
        </Aparece>
      </div>
      <Nota>Ejemplo simplificado: 6 pingüinos (masas reales de Palmer Penguins)</Nota>
      <Sfx src="whoosh.wav" at={ordena} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 · Seleccionar columnas

const Columnas: React.FC<EscenaProps> = ({ lineas }) => {
  const [k1, k2, k3] = lineas;
  return (
    <>
      <Split
        ratio={0.5}
        left={
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
            <Fijo texto="df = pd.read_csv(url)   # los 344 pingüinos" size={24} />
            <Celda
              ancho={760}
              size={26}
              desde={0}
              lineas={[{ at: k1.at + 70, py: "df['species'].head(3)" }]}
              salida={["0    Adelie", "1    Adelie", "2    Adelie", "Name: species, dtype: str"].map((t, i) => ({ t, at: k1.at + 100 + i * 4 }))}
            />
            <div style={{ height: 50 }}>
              <Aparece at={k1.at + 120}>
                <Chip bg={C.green} size={26}>
                  un nombre → Series
                </Chip>
              </Aparece>
            </div>
          </div>
        }
        right={
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
            <div style={{ height: 44 }} />
            <Celda
              ancho={760}
              size={26}
              n={2}
              desde={k2.at}
              resaltar={[0]}
              resaltarDesde={k2.at + 60}
              lineas={[{ at: k2.at + 6, py: "df[['body_mass_g', 'species']].head(3)" }]}
              salida={["   body_mass_g species", "0       3750.0  Adelie", "1       3800.0  Adelie", "2       3250.0  Adelie"].map((t, i) => ({ t, at: k2.at + 50 + i * 4 }))}
            />
            <div style={{ height: 50, display: "flex", gap: 20 }}>
              <Aparece at={k2.at + 60}>
                <Chip bg={C.blue} color={C.ink} size={26}>
                  lista → DataFrame
                </Chip>
              </Aparece>
              <Aparece at={k2.at + 110}>
                <Chip bg={C.coral} size={26}>
                  tú eliges el orden
                </Chip>
              </Aparece>
            </div>
          </div>
        }
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
        <Aparece at={k3.at + 10}>
          <Chip bg={C.yellow} size={30}>
            [ ] solos → columnas · filas → .loc / .iloc
          </Chip>
        </Aparece>
      </div>
      <Nota>En pandas 2 verás object en lugar de str</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 4 · Filas por posición

const Posicion: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [i1, i2, i3] = lineas;
  const ultima = i1.at + 150;
  return (
    <>
      <Fase desde={0} hasta={i2.at}>
        <Stage direction="row" gap={60}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            <Celda ancho={760} size={22} desde={0} resaltar={[0]} resaltarDesde={i1.at + 70} lineas={[{ at: i1.at + 40, py: "df.iloc[0]" }]} salida={serieFila(0, ROW_0, i1.at + 66)} />
            <div style={{ height: 50 }}>
              <Aparece at={i1.at + 80}>
                <Chip bg={POS} size={26}>
                  posición 0 → la primera
                </Chip>
              </Aparece>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            <Celda ancho={760} size={22} n={2} desde={ultima - 8} lineas={[{ at: ultima, py: "df.iloc[-1]" }]} salida={serieFila(343, ROW_343, ultima + 26)} />
            <div style={{ height: 50 }}>
              <Aparece at={ultima + 40}>
                <Chip bg={POS} size={26}>
                  posición -1 → la última
                </Chip>
              </Aparece>
            </div>
          </div>
        </Stage>
      </Fase>
      <Fase desde={i2.at} hasta={i3.at}>
        <Stage gap={24}>
          <Celda ancho={1100} size={26} n={3} desde={i2.at} lineas={[{ at: i2.at + 6, py: "df.iloc[0:3]" }]} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: frame >= i2.at + 36 ? 1 : 0.15 }}>
            <TablaDF cols={DF_COLS} idx={["0", "1", "2"]} filas={[FILA[0], FILA[1], FILA[2]]} size={24} idxLuz={frame >= i2.at + 60 ? POS : undefined} />
            <div style={{ opacity: 0.35, position: "relative" }}>
              <TablaDF cols={DF_COLS} idx={["3"]} filas={[FILA[3]]} size={24} />
              <div style={{ position: "absolute", left: 10, right: 10, top: "62%", height: 5, background: C.purple, opacity: interpolate(frame, [i2.at + 110, i2.at + 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
            </div>
          </div>
          <div style={{ height: 50 }}>
            <Aparece at={i2.at + 110}>
              <Chip bg={C.purple} size={28}>
                3 filas: el final (3) no se incluye
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={i3.at}>
        <Stage gap={24}>
          <Celda ancho={1100} size={26} n={4} desde={i3.at} lineas={[{ at: i3.at + 6, py: "df.iloc[[0, 100, 200]]" }]} />
          <div style={{ opacity: frame >= i3.at + 40 ? 1 : 0.15 }}>
            <TablaDF cols={DF_COLS} idx={["0", "100", "200"]} filas={[FILA[0], FILA[100], FILA[200]]} size={24} idxLuz={frame >= i3.at + 60 ? POS : undefined} />
          </div>
          <div style={{ height: 50 }}>
            <Aparece at={i3.at + 60}>
              <Chip bg={POS} size={28}>
                lista de posiciones → filas salteadas
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Filas por etiqueta

const Etiquetas: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [e1, e2, e3] = lineas;
  return (
    <>
      <Fase desde={0} hasta={e2.at}>
        <Stage gap={36}>
          <Celda ancho={1000} size={30} desde={0} lineas={[{ at: e1.at + 110, py: "print(df.loc[0].equals(df.iloc[0]))" }]} salida={[{ t: "True", at: e1.at + 160 }]} />
          <div style={{ display: "flex", gap: 30, height: 56 }}>
            <Aparece at={e1.at + 20}>
              <Chip bg={ETQ} size={30}>
                .loc[0] → etiqueta 0
              </Chip>
            </Aparece>
            <Aparece at={e1.at + 60}>
              <Chip bg={POS} size={30}>
                .iloc[0] → posición 0
              </Chip>
            </Aparece>
          </div>
          <div style={{ height: 56 }}>
            <Aparece at={e1.at + 170}>
              <Chip bg={C.green} size={30}>
                misma fila: en la tabla original coinciden
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={e2.at} hasta={e3.at}>
        <Stage gap={22}>
          <Celda ancho={1100} size={26} n={2} desde={e2.at} lineas={[{ at: e2.at + 6, py: "df.loc[0:3]" }]} />
          <div style={{ opacity: frame >= e2.at + 36 ? 1 : 0.15 }}>
            <TablaDF cols={DF_COLS} idx={["0", "1", "2", "3"]} filas={[FILA[0], FILA[1], FILA[2], FILA[3]]} size={24} idxLuz={frame >= e2.at + 50 ? ETQ : undefined} celda={(_, r) => (r === 3 && frame >= e2.at + 70 ? ETQ : undefined)} />
          </div>
          <div style={{ height: 50, display: "flex", gap: 30 }}>
            <Aparece at={e2.at + 70}>
              <Chip bg={ETQ} size={28}>
                4 filas: el final (3) sí se incluye
              </Chip>
            </Aparece>
            <Aparece at={e2.at + 110}>
              <Chip bg={POS} size={28}>
                iloc[0:3] → 3 filas
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={e3.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={780}
              size={22}
              n={3}
              desde={e3.at}
              resaltar={[1]}
              resaltarDesde={e3.at + 80}
              lineas={[
                { at: e3.at + 6, py: "por_masa = df.sort_values('body_mass_g')" },
                { at: e3.at + 40, py: "por_masa.loc[190]" },
              ]}
              salida={serieFila(190, ROW_190, e3.at + 70)}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
              <Mono size={26} color={C.dim}>
                por_masa: la primera fila
              </Mono>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                {[
                  { t: "posición 0", c: POS },
                  { t: "etiqueta 190", c: ETQ },
                ].map((x) => (
                  <div key={x.t} style={{ border: `4px solid ${x.c}`, background: `${x.c}22`, borderRadius: 16, padding: "14px 20px", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: x.c }}>
                    {x.t}
                  </div>
                ))}
              </div>
              <Mono size={34}>Chinstrap · Dream · 2700.0 g</Mono>
              <Aparece at={e3.at + 120}>
                <Chip bg={C.green} size={28}>
                  el más ligero: etiqueta 190
                </Chip>
              </Aparece>
            </div>
          }
        />
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 6 · Filas y columnas

const Plantilla: React.FC<{ metodo: string }> = ({ metodo }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.ink, whiteSpace: "pre" }}>
    df<span style={{ color: C.coral }}>{metodo}</span>[ <span style={{ color: ETQ }}>filas</span> , <span style={{ color: C.blue }}>columnas</span> ]
  </div>
);

const FilasCols: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [, f2, f3, f4] = lineas;
  const salLoc = f2.at + 60;
  const filas5 = [0, 1, 2, 3, 4].map((k) => [FILA[k][0], FILA[k][5]]);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, display: "flex", justifyContent: "center", gap: 80 }}>
        <Plantilla metodo=".loc" />
        <div style={{ opacity: frame >= f3.at ? 1 : 0.2 }}>
          <Plantilla metodo=".iloc" />
        </div>
      </div>
      <Fase desde={0} hasta={f4.at}>
        <div style={{ position: "absolute", left: 140, right: 140, top: 250, bottom: 210, display: "flex", alignItems: "center", justifyContent: "center", gap: 70 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <Celda ancho={880} size={25} desde={0} resaltar={[0]} resaltarDesde={salLoc} lineas={[{ at: f2.at + 6, py: "df.loc[0:4, ['species', 'body_mass_g']]" }]} />
            <Celda ancho={880} size={25} n={2} desde={f3.at} lineas={[{ at: f3.at + 6, py: "df.iloc[0:5, [0, 5]]" }]} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <div style={{ opacity: frame >= salLoc ? 1 : 0.15 }}>
              <TablaDF cols={["species", "body_mass_g"]} idx={["0", "1", "2", "3", "4"]} filas={filas5} size={28} idxLuz={frame >= salLoc + 10 ? ETQ : undefined} cab={() => (frame >= salLoc + 30 ? C.blue : undefined)} />
            </div>
            <div style={{ height: 50 }}>
              <Aparece at={f3.at + 70}>
                <Chip bg={C.green} size={28}>
                  la misma tabla
                </Chip>
              </Aparece>
            </div>
          </div>
        </div>
      </Fase>
      <Fase desde={f4.at}>
        <div style={{ position: "absolute", left: 140, right: 140, top: 250, bottom: 210, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
          <Celda
            ancho={900}
            size={26}
            n={3}
            desde={f4.at}
            lineas={[
              { at: f4.at + 6, py: "print(df.loc[0, 'species'])" },
              { at: f4.at + 30, py: "print(df.iloc[0, 4])" },
            ]}
            salida={[
              { t: "Adelie", at: f4.at + 60 },
              { t: "181.0", at: f4.at + 64 },
            ]}
          />
          <TablaDF
            cols={DF_COLS}
            idx={["0"]}
            filas={[FILA[0]]}
            size={24}
            celda={(c) => (c === 0 && frame >= f4.at + 100 ? C.green : c === 4 && frame >= f4.at + 180 ? C.green : undefined)}
          />
          <div style={{ height: 50 }}>
            <Aparece at={f4.at + 100}>
              <Chip bg={C.green} size={28}>
                una fila + una columna → un solo valor
              </Chip>
            </Aparece>
          </div>
        </div>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Series: etiquetas y posiciones

const Tarjetita: React.FC<{ arriba: React.ReactNode; valor: string; color: string; at: number }> = ({ arriba, valor, color, at }) => (
  <Aparece at={at}>
    <div style={{ width: 600, border: `4px solid ${color}`, background: `${color}1a`, borderRadius: 22, padding: "18px 26px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color }}>{arriba}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.ink }}>{valor}</div>
    </div>
  </Aparece>
);

const SeriesEsc: React.FC<EscenaProps> = ({ lineas }) => {
  const [s1, s2, s3, s4] = lineas;
  const avisoAt = s4.at + Math.round(s4.frames * 0.4);
  return (
    <>
      <Split
        ratio={0.42}
        left={
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <Mono size={26} color={C.dim}>
              masa: pesos de por_masa
            </Mono>
            <Tarjetita at={s2.at + 10} arriba="etiqueta 0" valor="3750.0" color={ETQ} />
            <Tarjetita at={s2.at + 140} arriba="posición 0 (etq. 190)" valor="2700.0" color={POS} />
          </div>
        }
        right={
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
            <Celda
              ancho={860}
              size={25}
              desde={0}
              lineas={[
                { at: s1.at + 40, py: "masa = por_masa['body_mass_g']" },
                { at: s2.at + 10, py: "print(masa.loc[0])" },
                { at: s2.at + 140, py: "print(masa.iloc[0])" },
              ]}
              salida={[
                { t: "3750.0", at: s2.at + 40 },
                { t: "2700.0", at: s2.at + 170 },
              ]}
            />
            <div style={{ height: 220 }}>
              <Cuidado at={s3.at + 20}>
                <Fijo texto="print(masa[0])   # 3750.0" size={28} />
                <Mono size={24} color={C.purple}>
                  índice de números: [ ] busca la etiqueta
                </Mono>
              </Cuidado>
            </div>
          </div>
        }
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
        <Aparece at={s4.at + 10}>
          <Chip bg={C.green} size={28}>
            di lo que quieres: .loc o .iloc
          </Chip>
        </Aparece>
      </div>
      <Sequence from={avisoAt} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Inventario" dato="El código es el índice">
          <Fijo texto="inventario.loc['B-220', 'stock']" size={20} />
          <Res color={C.purple}>0 · no queda ninguno</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="El más pesado" dato="Etiqueta 237">
          <Fijo texto="df.loc[237, ['species', 'island'," size={19} />
          <Fijo texto="              'body_mass_g']]" size={19} />
          <Res>species         Gentoo</Res>
          <Res>island          Biscoe</Res>
          <Res>body_mass_g     6300.0</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="De lunes a miércoles">
          <Fijo texto="gastos.loc['lun':'mié'].sum()" size={20} />
          <Res>355 (incluye el miércoles)</Res>
        </Tarjeta>
      </Stage>
      <Nota>Inventario y gastos: ejemplos simplificados · Pingüinos: Palmer Penguins, datos reales (CC0)</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [p1, p2] = lineas;
  const xAt = p1.at + 120;
  const yAt = p1.at + 200;
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.5}
        left={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", gap: 30, height: 50 }}>
              <Aparece at={xAt}>
                <Chip bg={C.blue} color={C.ink} size={30}>
                  X: lo que explica
                </Chip>
              </Aparece>
              <Aparece at={yAt}>
                <Chip bg={C.green} size={30}>
                  y: lo que predices
                </Chip>
              </Aparece>
            </div>
            <TablaDF
              cols={["species", "bill_length_mm", "flipper_length_mm", "body_mass_g"]}
              idx={["0", "1", "2"]}
              filas={[0, 1, 2].map((k) => [FILA[k][0], FILA[k][2], FILA[k][4], FILA[k][5]])}
              size={22}
              celda={(c) => ((c === 1 || c === 2) && frame >= xAt ? C.blue : c === 3 && frame >= yAt ? C.green : undefined)}
              cab={(c) => ((c === 1 || c === 2) && frame >= xAt ? C.blue : c === 3 && frame >= yAt ? C.green : undefined)}
            />
          </div>
        }
        right={
          <Celda
            ancho={800}
            size={21}
            desde={p2.at - 10}
            resaltar={[0]}
            resaltarDesde={p2.at + 40}
            lineas={[
              { at: p2.at, py: "X = df.loc[:, ['bill_length_mm', 'flipper_length_mm']]" },
              { at: p2.at + 30, py: "y = df['body_mass_g']" },
              { at: p2.at + 50, py: "print(X.shape, y.shape)" },
            ]}
            salida={[{ t: "(344, 2) (344,)", at: p2.at + 80 }]}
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
        pista="Resuélvelo en el notebook de Colab · escribe los dos pesos en los comentarios"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Fijo texto="por_masa = df.sort_values('body_mass_g')" size={36} />
            <div style={{ height: 16 }} />
            <Mono size={36}>1) ¿Cuánto pesa el pingüino con etiqueta 100?</Mono>
            <Mono size={36}>2) ¿Y el que está en la posición 100 de por_masa?</Mono>
            <div style={{ height: 50 }} />
          </div>
        }
        ideas={[".loc: etiquetas, incluye el final", ".iloc: posiciones, no incluye el final", "[filas, columnas] separadas por coma"]}
      />
    </>
  );
};

const CierreP03: React.FC<EscenaProps> = (props) => {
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
          <Words text="Pandas básico · video 4" size={50} weight={700} color={C.dim} align="left" delay={20} />
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const P03 = leerGuion(guion);

export const P03Seleccionar: React.FC = () => (
  <VideoLargo
    guion={P03}
    escenas={{
      gancho: Gancho,
      teoria: Teoria,
      columnas: Columnas,
      posicion: Posicion,
      etiquetas: Etiquetas,
      filascols: FilasCols,
      series: SeriesEsc,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreP03,
    }}
  />
);
