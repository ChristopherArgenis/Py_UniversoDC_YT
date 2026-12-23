import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps, type LineaPlan } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Nota, PlusDatos, RetoResumen, Seccion } from "../kit/curso";
import { AvisoNotebook, Celda } from "../kit/codigo";
import { Fase, Fijo, Mono, Res, Tarjeta } from "../kit/escena";
import { TablaDF } from "../kit/tabla";
import { LogoPandas } from "../kit/logos";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/p05-filtrar.json";

// Pandas básico · Video 5 (final de la serie) · Máscaras booleanas (Plantilla A, LEY de apertura: el gancho es lo primero).
// Datos: Palmer Penguins (CC0). Todas las salidas son las reales de pandas 3.0.5 (ver `codigo` del guion y el notebook).

const NB = guion.notebook;
const MAGENTA = "#e70488";
const FUENTE = "Datos: Palmer Penguins · Gorman, Williams y Fraser (2014) · Palmer Station LTER · CC0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Frame dentro de una frase (0 = inicio, 1 = final). */
const en = (l: LineaPlan, x: number) => l.at + Math.round(l.frames * x);
const sal = (ts: string[], at: number, paso = 3) => ts.map((t, i) => ({ t, at: at + i * paso }));

const Grande: React.FC<{ k: string; v: string; color: string }> = ({ k, v, color }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
    <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.dim }}>{k}</span>
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color, lineHeight: 1 }}>{v}</span>
  </div>
);

// ---------------------------------------------------------------- 1 · Gancho (trampa: cuadro 0 lleno; solución en g2, ≈0:10)

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2] = lineas;
  const sol = g2.at + 15;
  return (
    <>
      <Stage direction="row" gap={40} style={{ alignItems: "flex-start", paddingTop: 190 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
          <Grande k="vacíos en sex:" v="11" color={C.purple} />
          <Celda
            ancho={790}
            size={21}
            desde={-30}
            lineas={[
              { at: -60, py: "df[df['sex'].isna()]['sex'] = 'unknown'" },
              { at: -60, py: "print(df['sex'].isna().sum())" },
            ]}
            salida={[
              { t: "ChainedAssignmentError: A value is being set", at: -60 },
              { t: "on a copy of a DataFrame or Series", at: -60 },
              { t: "through chained assignment.", at: -60 },
              { t: "11", at: -60 },
            ]}
          />
          <Mono size={24} color={C.purple}>
            ✗ siguen los 11: no cambió nada
          </Mono>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
          <Aparece at={sol}>
            <Grande k="vacíos en sex:" v="0" color={C.green} />
          </Aparece>
          <Celda
            ancho={790}
            size={21}
            n={2}
            desde={sol}
            resaltar={[0]}
            resaltarDesde={sol + 30}
            lineas={[
              { at: sol + 2, py: "df.loc[df['sex'].isna(), 'sex'] = 'unknown'" },
              { at: sol + 10, py: "print(df['sex'].isna().sum())" },
            ]}
            salida={[{ t: "0", at: sol + 34 }]}
          />
          <div style={{ height: 46 }}>
            <Aparece at={sol + 40}>
              <Chip bg={C.green} size={26}>
                filas y columna en un solo .loc
              </Chip>
            </Aparece>
          </div>
        </div>
      </Stage>
      <Nota>{FUENTE} · En pandas 2 el aviso es SettingWithCopyWarning</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 2 · Filtrar con True y False

const MASA = [
  ["0", "3750.0", "False"],
  ["1", "3800.0", "False"],
  ["2", "3250.0", "False"],
  ["221", "5700.0", "True"],
  ["223", "5700.0", "True"],
  ["224", "5400.0", "True"],
];

const Basicos: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [b1, b2, b3] = lineas;
  const aHead = en(b1, 0.55);
  const filtra = en(b2, 0.3);
  return (
    <>
      <Fase desde={0} hasta={b3.at}>
        <Split
          ratio={0.52}
          left={
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <Celda
                ancho={820}
                size={22}
                desde={0}
                lineas={[
                  { at: b1.at + 10, py: "pesados = df['body_mass_g'] > 5000" },
                  { at: aHead - 20, py: "pesados.head()" },
                ]}
                salida={sal(["0    False", "1    False", "2    False", "3    False", "4    False", "Name: body_mass_g, dtype: bool"], aHead)}
              />
              <Celda
                ancho={820}
                size={22}
                n={2}
                desde={b2.at}
                lineas={[{ at: b2.at + 6, py: "df[pesados].shape" }]}
                salida={[{ t: "(61, 7)", at: en(b2, 0.75) }]}
              />
            </div>
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <Mono size={24} color={C.dim}>
                df: masa y su máscara
              </Mono>
              <TablaDF
                cols={["body_mass_g", "pesados"]}
                idx={MASA.map((r) => r[0])}
                filas={MASA.map((r) => [r[1], frame >= aHead ? r[2] : ""])}
                size={30}
                celda={(c, r) => {
                  const t = MASA[r][2] === "True";
                  if (frame >= filtra) return t ? C.green : undefined;
                  if (c === 1 && frame >= aHead) return t ? C.green : C.dim;
                  return undefined;
                }}
              />
              <div style={{ height: 50, opacity: frame >= filtra ? 1 : 0 }}>
                <Chip bg={C.green} size={28}>
                  df[pesados] → solo las filas True
                </Chip>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={b3.at}>
        <Stage gap={34}>
          <Celda
            ancho={1420}
            size={25}
            n={3}
            desde={b3.at}
            resaltar={[0]}
            resaltarDesde={en(b3, 0.5)}
            lineas={[
              { at: b3.at + 6, py: "adelie_dream = (df['species'] == 'Adelie') & (df['island'] == 'Dream')" },
              { at: b3.at + 40, py: "print(adelie_dream.sum())" },
            ]}
            salida={[{ t: "56", at: en(b3, 0.85) }]}
          />
          <div style={{ display: "flex", gap: 30, height: 56 }}>
            <Aparece at={en(b3, 0.2)}>
              <Chip bg={C.coral} size={30}>
                &amp; = y
              </Chip>
            </Aparece>
            <Aparece at={en(b3, 0.38)}>
              <Chip bg={C.coral} size={30}>
                | = o
              </Chip>
            </Aparece>
            <Aparece at={en(b3, 0.55)}>
              <Chip bg={C.yellow} size={30}>
                ( ) en cada condición
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 3 · Resumir una máscara

const N_TRUE = 61;
const N_NAN = 2;
const Rejilla: React.FC<{ at: number; nan: number }> = ({ at, nan }) => {
  const frame = useCurrentFrame();
  const cols = 24;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 22px)`, gap: 5 }}>
      {Array.from({ length: 344 }, (_, i) => {
        const on = i < N_TRUE && frame >= at + Math.floor(i / 4);
        const vacio = i >= 344 - N_NAN && frame >= nan;
        return <div key={i} style={{ width: 22, height: 22, borderRadius: 5, background: on ? C.green : vacio ? C.purple : "#2b3466", outline: vacio ? `2px solid ${C.purple}` : "none" }} />;
      })}
    </div>
  );
};

const Mascaras: React.FC<EscenaProps> = ({ lineas }) => {
  const [m1, m2] = lineas;
  const aSum = en(m1, 0.8);
  const aMean = en(m2, 0.25);
  return (
    <Split
      ratio={0.5}
      left={
        <Celda
          ancho={780}
          size={24}
          desde={0}
          lineas={[
            { at: m1.at + 10, py: "print(pesados.sum())" },
            { at: m2.at + 4, py: "print(pesados.mean())" },
            { at: m2.at + 30, py: "print(round(pesados.mean() * 100, 1))" },
          ]}
          salida={[
            { t: "61", at: aSum },
            { t: "0.17732558139534885", at: aMean },
            { t: "17.7", at: aMean + 20 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <Rejilla at={en(m1, 0.5)} nan={en(m2, 0.65)} />
          <div style={{ display: "flex", gap: 18, height: 50 }}>
            <Aparece at={en(m1, 0.3)}>
              <Chip bg={C.green} size={26}>
                True = 1 · False = 0
              </Chip>
            </Aparece>
            <Aparece at={en(m2, 0.65)}>
              <Chip bg={C.purple} size={26}>
                2 sin masa → False
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 4 · Resumir lo filtrado

const BarraH: React.FC<{ k: string; v: number; at: number; color: string }> = ({ k, v, at, color }) => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [at, at + 24], [0, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 140, textAlign: "right", fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.ink }}>{k}</div>
      <div style={{ width: ((v - 150) / 80) * 320 * g, height: 56, borderRadius: 10, background: color }} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.green, opacity: g, whiteSpace: "nowrap" }}>{v.toFixed(1)} mm</div>
    </div>
  );
};

const Filtrados: React.FC<EscenaProps> = ({ lineas }) => {
  const [f1, f2] = lineas;
  const a1 = en(f1, 0.62);
  const a2 = en(f1, 0.9);
  return (
    <Stage gap={30}>
      <Celda
        ancho={1480}
        size={22}
        desde={0}
        lineas={[
          { at: f1.at + 20, py: "print(round(df.loc[pesados, 'flipper_length_mm'].mean(), 1))" },
          { at: en(f1, 0.7), py: "print(round(df.loc[df['body_mass_g'] <= 5000, 'flipper_length_mm'].mean(), 1))" },
        ]}
        salida={[
          { t: "221.1", at: a1 },
          { t: "196.5", at: a2 },
        ]}
      />
      <div style={{ display: "flex", gap: 60, width: 1480, alignItems: "flex-start" }}>
        <Celda
          ancho={760}
          size={22}
          n={2}
          desde={f2.at}
          lineas={[{ at: f2.at + 4, py: "df.loc[pesados, 'species'].value_counts()" }]}
          salida={sal(["species", "Gentoo    61", "Name: count, dtype: int64"], en(f2, 0.55))}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
          <Mono size={24} color={C.dim}>
            aleta promedio
          </Mono>
          <BarraH k="pesados" v={221.1} at={a1} color={C.green} />
          <BarraH k="el resto" v={196.5} at={a2} color={C.blue} />
          <div style={{ height: 56 }}>
            <Aparece at={en(f2, 0.6)}>
              <Chip bg={C.yellow} size={30}>
                los 61 pesados son Gentoo
              </Chip>
            </Aparece>
          </div>
        </div>
      </div>
    </Stage>
  );
};

// ---------------------------------------------------------------- 5 · Cambiar datos con loc

const Actualizar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [a1, a2, a3] = lineas;
  const t1 = en(a1, 0.45);
  const t2 = a2.at + 50;
  const talla = (r: number) => (r === 2 && frame >= t1 ? "grande" : r === 0 && frame >= t2 ? "normal" : "NaN");
  return (
    <Split
      ratio={0.55}
      left={
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Celda
            ancho={860}
            size={21}
            desde={0}
            resaltar={[0]}
            resaltarDesde={t1}
            lineas={[
              { at: a1.at + 10, py: "df.loc[pesados, 'talla'] = 'grande'" },
              { at: en(a1, 0.6), py: "df['talla'].value_counts(dropna=False)" },
            ]}
            salida={sal(["talla", "NaN       283", "grande     61", "Name: count, dtype: int64"], en(a1, 0.75))}
          />
          <Celda
            ancho={860}
            size={21}
            n={2}
            desde={a2.at}
            lineas={[
              { at: a2.at + 4, py: "df.loc[df['body_mass_g'] <= 5000, 'talla'] = 'normal'" },
              { at: a2.at + 30, py: "df['talla'].value_counts(dropna=False)" },
            ]}
            salida={sal(["talla", "normal    281", "grande     61", "NaN         2", "Name: count, dtype: int64"], a2.at + 60)}
          />
        </div>
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Mono size={20} color={C.dim}>
            df.loc[[0, 3, 237], [&apos;species&apos;, &apos;body_mass_g&apos;, &apos;talla&apos;]]
          </Mono>
          <TablaDF
            cols={["species", "body_mass_g", "talla"]}
            idx={["0", "3", "237"]}
            filas={[
              ["Adelie", "3750.0", talla(0)],
              ["Adelie", "NaN", talla(1)],
              ["Gentoo", "6300.0", talla(2)],
            ]}
            size={30}
            celda={(c, r) => (c === 2 && r === 2 && frame >= t1 ? C.green : c === 2 && r === 0 && frame >= t2 ? C.blue : r === 1 && frame >= a3.at ? C.purple : undefined)}
          />
          <div style={{ height: 50 }}>
            <Aparece at={a3.at + 10}>
              <Chip bg={C.purple} size={26}>
                sin masa → sigue vacío
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 6 · Cambios que sí se guardan

const Paso: React.FC<{ n: string; t: string; color: string }> = ({ n, t, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ width: 44, height: 44, borderRadius: 22, background: color, color: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 26 }}>{n}</div>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: C.ink }}>{t}</div>
  </div>
);

const Panel: React.FC<{ titulo: string; color: string; codigo: string; children: React.ReactNode }> = ({ titulo, color, codigo, children }) => (
  <div style={{ width: 790, height: 420, boxSizing: "border-box", border: `4px solid ${color}`, background: `${color}14`, borderRadius: 24, padding: "26px 32px", display: "flex", flexDirection: "column", gap: 22 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color }}>{titulo}</div>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 23, color: C.ink, background: "#0f1530", borderRadius: 12, padding: "14px 18px" }}>{codigo}</div>
    {children}
  </div>
);

const Confiable: React.FC<EscenaProps> = ({ lineas }) => {
  const [c1, c2, c3] = lineas;
  return (
    <>
      <Fase desde={0} hasta={c3.at}>
        <Stage gap={30}>
          <div style={{ display: "flex", gap: 40 }}>
            <Panel titulo="✗ dos pasos" color={C.purple} codigo="df[df['sex'].isna()]['sex'] = 'unknown'">
              <Aparece at={en(c1, 0.3)}>
                <Paso n="1" t="df[máscara] → tabla temporal (copia)" color={C.purple} />
              </Aparece>
              <Aparece at={en(c1, 0.6)}>
                <Paso n="2" t="['sex'] = … cambia la copia" color={C.purple} />
              </Aparece>
              <Aparece at={en(c1, 0.85)}>
                <Mono size={26} color={C.purple}>
                  → la copia se tira · df sigue igual
                </Mono>
              </Aparece>
            </Panel>
            <Aparece at={c2.at}>
              <Panel titulo="✓ un solo paso" color={C.green} codigo="df.loc[df['sex'].isna(), 'sex'] = 'unknown'">
                <Paso n="1" t=".loc[filas, columna] = … en df" color={C.green} />
                <Aparece at={en(c2, 0.4)}>
                  <Mono size={26} color={C.green}>
                    → el cambio se guarda en df
                  </Mono>
                </Aparece>
              </Panel>
            </Aparece>
          </div>
          <div style={{ height: 56 }}>
            <Aparece at={en(c2, 0.6)}>
              <Chip bg={C.yellow} size={32}>
                si vas a asignar, un solo .loc
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
      <Fase desde={c3.at}>
        <Stage gap={30}>
          <Celda
            ancho={1100}
            size={28}
            n={3}
            desde={c3.at}
            resaltar={[0]}
            resaltarDesde={en(c3, 0.6)}
            lineas={[
              { at: c3.at + 6, py: "gentoo = df[df['species'] == 'Gentoo'].copy()" },
              { at: en(c3, 0.5), py: "gentoo['masa_kg'] = gentoo['body_mass_g'] / 1000" },
              { at: en(c3, 0.65), py: "print(gentoo['masa_kg'].max())" },
            ]}
            salida={[{ t: "6.3", at: en(c3, 0.85) }]}
          />
          <div style={{ height: 56 }}>
            <Aparece at={en(c3, 0.6)}>
              <Chip bg={C.green} size={30}>
                .copy() = otra tabla · df no se toca
              </Chip>
            </Aparece>
          </div>
        </Stage>
        <Nota>En pandas 2, sin .copy() sale el aviso SettingWithCopyWarning</Nota>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 7 · Dónde se usa

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, x2, x3] = lineas;
  const avisoAt = en(x3, 0.5);
  return (
    <>
      <Stage direction="row" gap={36} style={{ paddingBottom: 330 }}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Pedidos" dato="¿Cuáles van atrasados?">
          <Fijo texto="pedidos.loc[pedidos['dias'] > 3," size={20} />
          <Fijo texto="  'estado'] = 'atrasado'" size={20} />
          <Res>a tiempo    3</Res>
          <Res>atrasado    2</Res>
        </Tarjeta>
        <Tarjeta at={x2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Isla Dream" dato="¿Quién vive ahí?">
          <Fijo texto="df.loc[df['island'] == 'Dream'," size={20} />
          <Fijo texto="  'species'].value_counts()" size={20} />
          <Res>Chinstrap    68</Res>
          <Res>Adelie       56</Res>
        </Tarjeta>
        <Tarjeta at={x3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus gastos" dato="Días de más de 100">
          <Fijo texto="gastos[gastos > 100].sum()" size={20} />
          <Res>260</Res>
        </Tarjeta>
      </Stage>
      <Sequence durationInFrames={avisoAt} layout="none">
        <Nota>Pedidos y gastos: ejemplos simplificados · Pingüinos: Palmer Penguins, datos reales (CC0)</Nota>
      </Sequence>
      <Sequence from={avisoAt} layout="none">
        <AvisoNotebook at={0} ruta={NB} />
      </Sequence>
    </>
  );
};

// ---------------------------------------------------------------- 8 · Plus

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [p1, p2] = lineas;
  const baja = en(p2, 0.45);
  const n = Math.round(interpolate(frame, [baja, baja + 20], [344, 333], clamp));
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.48}
        left={
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1, color: frame >= baja ? C.green : C.ink }}>{n}</div>
            <Mono size={32} color={C.dim}>
              filas para entrenar
            </Mono>
            <div style={{ height: 50 }}>
              <Aparece at={baja + 10}>
                <Chip bg={C.purple} size={26}>
                  11 sin sex → fuera
                </Chip>
              </Aparece>
            </div>
          </div>
        }
        right={
          <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
            <Celda
              ancho={820}
              size={26}
              desde={p1.at + 20}
              lineas={[
                { at: p1.at + 30, py: "limpio = df[df['sex'].notna()]" },
                { at: p2.at + 10, py: "print(limpio.shape)" },
              ]}
              salida={[{ t: "(333, 8)", at: baja }]}
            />
            <div style={{ height: 50 }}>
              <Aparece at={en(p2, 0.7)}>
                <Chip bg={C.green} size={26}>
                  filtrar = elegir con qué datos aprende tu modelo
                </Chip>
              </Aparece>
            </div>
          </div>
        }
      />
    </>
  );
};

// ---------------------------------------------------------------- 9 · Reto y cierre de la serie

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
            <Mono size={34}>1) ¿Cuántos tienen la aleta de más de 210 mm? ¿Qué %?</Mono>
            <Mono size={34}>2) ¿Cuál es su masa promedio? (1 decimal)</Mono>
            <div style={{ height: 50 }} />
          </div>
        }
        ideas={["comparación → máscara de True y False", ".sum() cuenta · .mean() da el %", "para cambiar datos: un solo .loc"]}
      />
    </>
  );
};

const TEMAS = ["Series", "DataFrame", "loc e iloc", "Resumir", "Máscaras"];

const CierreP05: React.FC<EscenaProps> = (props) => {
  const z1 = props.lineas[0];
  const cambio = en(z1, 0.6); // «…ya está disponible en el canal.» → «¿Te sirvió?…»
  const ya = en(z1, 0.27);
  return (
    <>
      <Sequence durationInFrames={cambio} layout="none">
        <AbsoluteFill style={{ padding: "150px 120px 230px 120px", display: "flex", flexDirection: "row", alignItems: "center", gap: 70 }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
            <Aparece at={0}>
              <Chip bg={MAGENTA} color={C.ink}>
                FIN DE LA SERIE
              </Chip>
            </Aparece>
            <Words text="Terminaste *Pandas básico*" size={82} align="left" accent={MAGENTA} delay={6} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
              {TEMAS.map((t, i) => (
                <Aparece key={t} at={14 + i * 5}>
                  <Chip bg={C.bg2} color={C.ink} size={26}>
                    {`${i + 1} · ${t}`}
                  </Chip>
                </Aparece>
              ))}
            </div>
          </div>
          <Aparece at={ya}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
              <LogoPandas alto={250} />
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.ink, textAlign: "center", lineHeight: 1.1 }}>
                Pandas intermedio
                <br />
                <span style={{ color: C.green, fontSize: 36 }}>ya disponible en el canal</span>
              </div>
            </div>
          </Aparece>
        </AbsoluteFill>
        <AvisoNotebook at={10} ruta={NB} />
      </Sequence>
      <Sequence from={cambio} layout="none">
        <Cierre {...props} />
      </Sequence>
    </>
  );
};

export const P05 = leerGuion(guion);

export const P05Mascaras: React.FC = () => (
  <VideoLargo
    guion={P05}
    escenas={{
      gancho: Gancho,
      basicos: Basicos,
      mascaras: Mascaras,
      filtrados: Filtrados,
      actualizar: Actualizar,
      confiable: Confiable,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreP05,
    }}
  />
);
