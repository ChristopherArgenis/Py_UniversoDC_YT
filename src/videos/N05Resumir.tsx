import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { Cierre, leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { Cuidado, Nota, PlusDatos, RetoResumen, Seccion, SelloSerie } from "../kit/curso";
import { AvisoNotebook, Celda, Consola } from "../kit/codigo";
import { Barra, Casilla, Fase, Fijo, FilaIdx, Mono, Res, Tarjeta, tramo } from "../kit/escena";
import { colorValor, Escena3D } from "../kit/tres";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/n05-resumir.json";
import datos from "../datos/n05-ventas.json";

// Numpy 1D · Video 5 (último) · Resumir datos (Plantilla A con 5 bloques + respuesta del reto del video 4).
// Salidas reales (ver `codigo` del guion y el notebook). El mes de ventas es simulado (src/datos/n05-ventas.json).

const NB = guion.notebook;
const VENTAS = datos.ventas as number[];
const META = 1800;
const MEJOR = VENTAS.indexOf(Math.max(...VENTAS)); // posición 10 → día 11
const TEMPS = ["21", "33", "19", "35", "28", "31", "24"];
const T = TEMPS.map(Number);
const DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const TEMAS = ["De listas a arreglos", "Índices y cortes", "Operaciones vectorizadas", "Máscaras booleanas", "Resumir datos"];

/** Las 30 barras del mes, con la meta punteada. `mejorDesde` ilumina el mejor día; `metaDesde` pinta de coral los días > meta. */
const BarrasMes: React.FC<{ w?: number; h?: number; mejorDesde?: number; metaDesde?: number; promedio?: boolean }> = ({
  w = 1500,
  h = 260,
  mejorDesde = 1e9,
  metaDesde = 1e9,
  promedio = false,
}) => {
  const frame = useCurrentFrame();
  const bw = w / VENTAS.length;
  const Y = (v: number) => h - (v / 2400) * h;
  const media = VENTAS.reduce((a, b) => a + b, 0) / VENTAS.length;
  return (
    <svg width={w} height={h + 34} style={{ overflow: "visible" }}>
      {VENTAS.map((v, i) => {
        const mejor = i === MEJOR && frame >= mejorDesde;
        const sobre = v > META && frame >= metaDesde;
        const color = mejor ? C.yellow : sobre ? C.coral : `${C.blue}aa`;
        return (
          <g key={i}>
            <rect x={i * bw + 3} y={Y(v)} width={bw - 6} height={h - Y(v)} rx={4} fill={color} />
            {(i % 5 === 4 || i === 0 || mejor) && (
              <text x={i * bw + bw / 2} y={h + 28} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={mejor ? C.yellow : C.dim}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      <line x1={0} x2={w} y1={Y(META)} y2={Y(META)} stroke={C.coral} strokeWidth={3} strokeDasharray="12 10" />
      <text x={w - 4} y={Y(META) - 10} textAnchor="end" fontFamily={MONO} fontSize={22} fill={C.coral}>
        meta $1,800
      </text>
      {promedio && (
        <>
          <line x1={0} x2={w} y1={Y(media)} y2={Y(media)} stroke={C.green} strokeWidth={3} strokeDasharray="4 8" />
          <text x={4} y={-12} fontFamily={MONO} fontSize={22} fill={C.green}>
            ··· promedio $1,439.2
          </text>
        </>
      )}
    </svg>
  );
};

const Kpi: React.FC<{ at: number; t: string; v: string; color?: string; ancho?: number }> = ({ at, t, v, color = C.green, ancho = 280 }) => (
  <Aparece at={at}>
    <div style={{ width: ancho, background: `${C.bg2}dd`, border: `3px solid ${color}66`, borderRadius: 18, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 2 }}>
      <div style={{ fontFamily: MONO, fontSize: 20, color: C.dim, whiteSpace: "nowrap" }}>{t}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color, whiteSpace: "nowrap" }}>{v}</div>
    </div>
  </Aparece>
);

// ---------------------------------------------------------------- 1 · Gancho

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [, g2, g3] = lineas;
  const k = (n: number) => g2.at + 10 + n * 35;
  return (
    <Stage gap={26}>
      <BarrasMes mejorDesde={k(2)} metaDesde={k(3)} />
      <div style={{ display: "flex", gap: 16 }}>
        <Kpi at={k(0)} t="TOTAL" v="$43,176" />
        <Kpi at={k(1)} t="PROMEDIO DIARIO" v="$1,439.2" />
        <Kpi at={k(2)} t="MEJOR DÍA" v="11 · $2,127" color={C.yellow} />
        <Kpi at={k(3)} t="DÍAS > META" v="4" color={C.coral} />
        <Kpi at={k(4)} t="PROMEDIO ESOS DÍAS" v="$1,997.8" color={C.coral} />
      </div>
      <div style={{ height: 96 }}>
        <Aparece at={g3.at}>
          <Words text="Resumir *datos*" size={84} delay={g3.at} accent={C.blue} />
        </Aparece>
      </div>
      <Nota>Ejemplo simplificado: mes de ventas simulado</Nota>
      <Sfx src="pop.wav" at={k(0)} volume={0.3} />
    </Stage>
  );
};

const Sello: React.FC<EscenaProps> = () => <SelloSerie nombre="NUMPY *1D*" temas={TEMAS} n={5} lema="NumPy desde cero · último video de la serie" />;

// ---------------------------------------------------------------- 2 · Respuesta del reto

const Recuerda: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [m1] = lineas;
  const on = frame >= m1.at + 40;
  return (
    <Stage gap={22}>
      <Chip bg={C.yellow} size={30}>
        RESPUESTA DEL RETO
      </Chip>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 84px)", gap: 8 }}>
        {Array.from({ length: 50 }, (_, i) => {
          const n = i + 1;
          const t3 = n % 3 === 0;
          const t5 = n % 5 === 0;
          const col = t3 && t5 ? C.green : t3 ? C.blue : t5 ? C.yellow : C.dim;
          return <Casilla key={n} v={String(n)} on={on && (t3 || t5)} resalte={col} ancho={84} alto={54} size={26} apagada={on && !(t3 || t5)} />;
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, width: 1200 }}>
        <Consola at={m1.at + 20} texto="((n % 3 == 0) | (n % 5 == 0)).sum()" size={40} />
        <Aparece at={m1.at + 100}>
          <Mono size={60} color={C.green}>
            23
          </Mono>
        </Aparece>
      </div>
    </Stage>
  );
};

// ---------------------------------------------------------------- 3 · Teoría (Three.js)

/** Siete cubos que se deslizan al centro y se funden en uno solo (la suma). */
const Fundir: React.FC<{ at: number; junta: number }> = ({ at, junta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const p = spring({ frame: frame - junta, fps, config: { damping: 18 } });
  const listo = p > 0.95;
  if (listo) {
    const s = spring({ frame: frame - junta - 18, fps, config: { damping: 10 } });
    return (
      <mesh geometry={geo} scale={1 + 1.1 * s}>
        <meshStandardMaterial color={C.green} roughness={0.4} emissive={C.green} emissiveIntensity={0.1} />
      </mesh>
    );
  }
  return (
    <group>
      {T.map((v, i) => {
        const a = spring({ frame: frame - at - i * 3, fps, config: { damping: 14 } });
        const x = (i - 3) * 1.3 * (1 - p);
        return (
          <mesh key={i} geometry={geo} position={[x, 0, 0]} scale={Math.max(0.001, a) * (0.6 + v / 70)}>
            <meshStandardMaterial color={colorValor(0).getStyle()} roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

const Teoria: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [t1, t2, t3] = lineas;
  const junta = t2.at + 20;
  const H = 520;
  const ppu = H / 2 / (12 * Math.tan((15 * Math.PI) / 180));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 230, left: 0, width: 1920, height: H }}>
        <Escena3D width={1920} height={H} orbita={0} dist={12} altura={0} anguloInicial={0} fov={30}>
          <Fundir at={t1.at + 10} junta={junta} />
        </Escena3D>
        {frame < junta + 25 &&
          T.map((v, i) => (
            <div key={i} style={{ position: "absolute", left: 960 + (i - 3) * 1.3 * ppu - 50, top: H / 2 - 24, width: 100, textAlign: "center", opacity: frame >= t1.at + 30 ? 1 : 0 }}>
              <Mono size={40} color={C.bg}>
                {v}
              </Mono>
            </div>
          ))}
        <div style={{ position: "absolute", left: 960 - 100, top: H / 2 - 40, width: 200, textAlign: "center", opacity: frame >= junta + 40 ? 1 : 0 }}>
          <Mono size={70} color={C.bg}>
            191
          </Mono>
        </div>
      </div>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Aparece at={junta + 40}>
          <Chip bg={C.green} size={32}>
            sum → un solo número
          </Chip>
        </Aparece>
      </div>
      <div style={{ position: "absolute", top: 780, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {["sum", "mean", "min", "max", "std"].map((f, i) => (
          <Aparece key={f} at={t3.at + i * 8}>
            <Chip bg={C.coral} size={32}>
              {f}()
            </Chip>
          </Aparece>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4 · Agregados

const Dispersion: React.FC = () => {
  const w = 700;
  const X = (v: number) => 20 + ((v - 15) / 25) * (w - 40);
  const m = 27.2857;
  const s = 5.67;
  return (
    <svg width={w} height={110}>
      <rect x={X(m - s)} y={20} width={X(m + s) - X(m - s)} height={50} rx={10} fill={`${C.purple}33`} stroke={C.purple} strokeWidth={3} />
      <line x1={20} x2={w - 20} y1={45} y2={45} stroke={C.dim} strokeWidth={3} />
      {T.map((v, i) => (
        <circle key={i} cx={X(v)} cy={45} r={11} fill={C.ink} />
      ))}
      <line x1={X(m)} x2={X(m)} y1={10} y2={80} stroke={C.green} strokeWidth={5} />
      <text x={X(m)} y={104} textAnchor="middle" fontFamily={MONO} fontSize={22} fill={C.purple}>
        promedio ± 5.67
      </text>
    </svg>
  );
};

const Agregados: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [a1, a2, a3, a4] = lineas;
  const ordenado = frame >= a3.at;
  const vals = ordenado ? [...T].sort((x, y) => x - y).map(String) : TEMPS;
  const on = (i: number) => (frame >= a2.at && frame < a3.at ? T[i] === 19 || T[i] === 35 : ordenado && frame < a4.at ? i === 3 : false);
  return (
    <Split
      ratio={0.48}
      left={
        <Celda
          ancho={860}
          size={26}
          desde={0}
          lineas={[
            { at: a1.at + 5, py: "temps = np.array([21, 33, 19, 35, 28, 31, 24])" },
            { at: a1.at + 50, py: "print(temps.sum())" },
            { at: a1.at + 110, py: "print(temps.mean())" },
            { at: a2.at + 10, py: "print(temps.min(), temps.max())" },
            { at: a3.at + 30, py: "print(np.median(temps))" },
            { at: a4.at + 40, py: "print(temps.std().round(2))" },
          ]}
          salida={[
            { t: "191", at: a1.at + 75 },
            { t: "27.285714285714285", at: a1.at + 135 },
            { t: "19 35", at: a2.at + 35 },
            { t: "28.0", at: a3.at + 55 },
            { t: "5.67", at: a4.at + 65 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <Chip bg={C.blue} color={C.ink} size={26}>
            {ordenado ? "temps ordenado (np.sort)" : "temps"}
          </Chip>
          <FilaIdx vals={vals} idx={false} ancho={100} size={40} on={on} resalte={(i) => (ordenado ? C.yellow : T[i] === 19 ? C.blue : C.coral)} />
          <div style={{ position: "relative", width: 820, height: 200 }}>
            <Fase desde={0} hasta={a2.at}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 10 }}>
                <Aparece at={a1.at + 75}>
                  <Mono size={50} color={C.green}>
                    sum → 191
                  </Mono>
                </Aparece>
                <Aparece at={a1.at + 135}>
                  <Mono size={50} color={C.green}>
                    mean → 27.29
                  </Mono>
                </Aparece>
              </div>
            </Fase>
            <Fase desde={a2.at} hasta={a3.at}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                <Aparece at={a2.at + 60}>
                  <Mono size={46} color={C.ink}>
                    rango = <span style={{ color: C.coral }}>35</span> − <span style={{ color: C.blue }}>19</span> = 16
                  </Mono>
                </Aparece>
              </div>
            </Fase>
            <Fase desde={a3.at} hasta={a4.at}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                <Aparece at={a3.at + 55}>
                  <Mono size={46} color={C.yellow}>
                    mediana = el del centro = 28
                  </Mono>
                </Aparece>
              </div>
            </Fase>
            <Fase desde={a4.at}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                <Dispersion />
              </div>
            </Fase>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 5 · Contar

const Contar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [c1, c2, c3] = lineas;
  const est = tramo<{ e: string; m: boolean[]; r: string } | null>(
    frame,
    [
      { desde: c1.at + 70, v: { e: "temps > 30", m: T.map((t) => t > 30), r: "3 de 7 · 43 %" } },
      { desde: c3.at + 50, v: { e: "(temps >= 20) & (temps <= 30)", m: T.map((t) => t >= 20 && t <= 30), r: "3 de 7" } },
    ],
    null,
  );
  return (
    <Split
      ratio={0.52}
      left={
        <Celda
          ancho={940}
          size={25}
          desde={0}
          lineas={[
            { at: c1.at + 50, py: "print((temps > 30).sum())" },
            { at: c2.at + 10, py: "print(np.count_nonzero(temps > 30))" },
            { at: c2.at + 110, py: "print((temps > 30).mean().round(2))" },
            { at: c3.at + 30, py: "print(((temps >= 20) & (temps <= 30)).sum())" },
          ]}
          salida={[
            { t: "3", at: c1.at + 70 },
            { t: "3", at: c2.at + 35 },
            { t: "0.43", at: c2.at + 135 },
            { t: "3", at: c3.at + 50 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <FilaIdx vals={TEMPS} idx={false} ancho={96} size={38} on={(i) => !!est?.m[i]} resalte={() => C.yellow} />
          <div style={{ height: 46 }}>
            {est && (
              <Mono size={32} color={C.yellow}>
                {est.e}
              </Mono>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {T.map((_, i) => (
              <Casilla key={i} v={est ? (est.m[i] ? "1" : "0") : ""} on={!!est?.m[i]} resalte={C.green} ancho={96} alto={74} size={34} apagada={!!est && !est.m[i]} />
            ))}
          </div>
          <div style={{ height: 60 }}>
            {est && (
              <Mono size={44} color={C.green}>
                suma = {est.r}
              </Mono>
            )}
          </div>
          <Aparece at={c1.at + 90}>
            <Chip bg={C.blue} color={C.ink} size={28}>
              contar = sumar una máscara
            </Chip>
          </Aparece>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 6 · Extremos

const Extremos: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [x1, x2, x3, x4] = lineas;
  const max = frame >= x1.at + 90;
  const min = frame >= x2.at + 20;
  const enDias = frame >= x3.at + 40;
  return (
    <Split
      ratio={0.5}
      left={
        <Celda
          ancho={900}
          size={25}
          desde={0}
          lineas={[
            { at: x1.at + 70, py: "print(temps.argmax(), temps.argmin())" },
            { at: x3.at + 5, py: 'dias = np.array(["lun", "mar", "mié", "jue",' },
            { at: x3.at + 25, py: '                 "vie", "sáb", "dom"])' },
            { at: x3.at + 50, py: "print(dias[temps.argmax()])" },
            { at: x3.at + 90, py: "print(dias[temps.argmin()])" },
            { at: x4.at + 40, py: "print(np.array([5, 9, 2, 9, 1]).argmax())" },
          ]}
          salida={[
            { t: "3 2", at: x2.at + 20 },
            { t: "jue", at: x3.at + 75 },
            { t: "mié", at: x3.at + 115 },
            { t: "1", at: x4.at + 75 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <FilaIdx vals={TEMPS} ancho={100} size={40} on={(i) => (max && i === 3) || (min && i === 2)} resalte={(i) => (i === 3 ? C.coral : C.blue)} />
          <div style={{ height: 84 }}>
            <Aparece at={x3.at + 40}>
              <FilaIdx vals={DIAS} idx={false} ancho={100} size={32} on={(i) => enDias && (i === 3 || i === 2)} resalte={(i) => (i === 3 ? C.coral : C.blue)} />
            </Aparece>
          </div>
          <div style={{ display: "flex", gap: 20, height: 50 }}>
            <Aparece at={x1.at + 90}>
              <Chip bg={C.coral} size={28}>
                argmax → 3
              </Chip>
            </Aparece>
            <Aparece at={x2.at + 20}>
              <Chip bg={C.blue} color={C.ink} size={28}>
                argmin → 2
              </Chip>
            </Aparece>
          </div>
          <div style={{ height: 190 }}>
            <Aparece at={x4.at + 10}>
              <Cuidado at={x4.at + 10}>
                <Mono size={26} color={C.purple}>
                  EMPATE: ¿cuál de los dos 9?
                </Mono>
                <div style={{ display: "flex", gap: 8 }}>
                  {[5, 9, 2, 9, 1].map((v, i) => (
                    <Casilla key={i} v={String(v)} on={frame >= x4.at + 75 && i === 1} resalte={C.coral} ancho={70} alto={60} size={30} apagada={frame >= x4.at + 75 && i === 3} />
                  ))}
                </div>
                <Mono size={28}>argmax() → 1 (la primera)</Mono>
              </Cuidado>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 7 · Filtrados

const Filtrados: React.FC<EscenaProps> = ({ lineas }) => {
  const [f1, f2, f3] = lineas;
  return (
    <Split
      ratio={0.5}
      left={
        <Celda
          ancho={900}
          size={26}
          desde={0}
          lineas={[
            { at: f1.at + 40, py: "print(temps[temps > 30].mean())" },
            { at: f2.at + 10, py: "print(temps[temps <= 30].mean())" },
            { at: f3.at + 60, py: "vacio = temps[temps > 40]" },
            { at: f3.at + 110, py: "print(vacio.size)" },
            { at: f3.at + 160, py: "print(vacio.mean())" },
          ]}
          salida={[
            { t: "33.0", at: f1.at + 65 },
            { t: "23.0", at: f2.at + 35 },
            { t: "0", at: f3.at + 135 },
            { t: "nan", at: f3.at + 185 },
            { t: "RuntimeWarning: Mean of empty slice", at: f3.at + 185 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <Aparece at={f1.at + 30}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
              <FilaIdx vals={["33", "35", "31"]} idx={false} ancho={96} size={38} on={() => true} resalte={() => C.coral} />
              <Barra label="días > 30" valor={33} max={40} unidad="°C" dec={1} color={C.coral} at={f1.at + 60} ancho={680} />
            </div>
          </Aparece>
          <Aparece at={f2.at}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
              <FilaIdx vals={["21", "19", "28", "24"]} idx={false} ancho={96} size={38} on={() => true} resalte={() => C.blue} />
              <Barra label="los demás" valor={23} max={40} unidad="°C" dec={1} color={C.blue} at={f2.at + 30} ancho={680} />
            </div>
          </Aparece>
          <div style={{ height: 150 }}>
            <Cuidado at={f3.at + 10}>
              <Mono size={30}>temps[temps &gt; 40] → [ ] vacío</Mono>
              <Mono size={30} color={C.purple}>
                .mean() → nan
              </Mono>
              <Mono size={24} color={C.dim}>
                revisa .size antes de resumir
              </Mono>
            </Cuidado>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 8 · Práctica

const Practica: React.FC<EscenaProps> = ({ lineas }) => {
  const [p1, p2, p3, p4] = lineas;
  return (
    <AbsoluteFill style={{ padding: "140px 120px 190px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <BarrasMes w={1400} h={170} mejorDesde={p2.at + 150} metaDesde={p3.at + 90} />
      <div style={{ display: "flex", gap: 30, alignItems: "flex-start" }}>
        <Celda
          ancho={1060}
          size={20}
          desde={0}
          lineas={[
            { at: p1.at + 5, py: "ventas = np.random.default_rng(11).normal(1500, 400, 30).round().astype(int)" },
            { at: p1.at + 60, py: "print(ventas.sum(), ventas.mean().round(1))" },
            { at: p2.at + 50, py: "dia = ventas.argmax() + 1      # los días empiezan en 1" },
            { at: p2.at + 120, py: "print(dia, ventas.max())" },
            { at: p3.at + 20, py: "meta = ventas > 1800" },
            { at: p3.at + 60, py: "print(meta.sum(), ventas[meta].mean().round(1))" },
          ]}
          salida={[
            { t: "43176 1439.2", at: p1.at + 90 },
            { t: "11 2127", at: p2.at + 150 },
            { t: "4 1997.8", at: p3.at + 90 },
          ]}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Kpi at={p1.at + 90} t="TOTAL · PROMEDIO" v="$43,176 · $1,439.2" ancho={410} />
          <Kpi at={p2.at + 150} t="MEJOR DÍA" v="11 · $2,127" color={C.yellow} ancho={410} />
          <Kpi at={p3.at + 90} t="DÍAS > META · SU PROMEDIO" v="4 · $1,997.8" color={C.coral} ancho={410} />
        </div>
      </div>
      <div style={{ height: 44 }}>
        <Aparece at={p4.at + 20}>
          <Chip bg={C.green} size={26}>
            arreglos · índices · vectorizar · máscaras · agregados
          </Chip>
        </Aparece>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9 · Ejemplos

const DosSensores: React.FC = () => {
  const a = [10.0, 10.1, 9.9, 10.0, 10.0];
  const b = [8.0, 12.0, 9.0, 11.0, 10.0];
  const X = (v: number) => 20 + ((v - 7.5) / 5) * 380;
  return (
    <svg width={420} height={70}>
      {[a, b].map((s, k) => (
        <g key={k}>
          <line x1={20} x2={400} y1={20 + k * 34} y2={20 + k * 34} stroke={`${C.dim}66`} strokeWidth={2} />
          {s.map((v, i) => (
            <circle key={i} cx={X(v)} cy={20 + k * 34} r={7} fill={k ? C.coral : C.green} />
          ))}
        </g>
      ))}
    </svg>
  );
};

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, e2, e3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Un horno" dato="Temperatura cada hora">
          <Fijo texto="horno.max() - horno.min()" size={22} />
          <Res>50 °C de rango</Res>
          <Fijo texto="horno.argmax()" size={22} />
          <Res>3 → la hora del máximo</Res>
        </Tarjeta>
        <Tarjeta at={e2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Dos sensores" dato="Mismo promedio: 10.0">
          <Fijo texto="a.std(), b.std()" size={22} />
          <Res>0.06 vs 1.41</Res>
          <DosSensores />
        </Tarjeta>
        <Tarjeta at={e3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Tus calificaciones" dato="Promedio: 8.0">
          <Fijo texto="materias[cal.argmax()]" size={22} />
          <Res>'Mate'</Res>
          <Fijo texto="materias[cal.argmin()]" size={22} />
          <Res color={C.coral}>'Inglés'</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados (datos inventados)</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 10 · Plus

const DESCRIBE: [string, string, string][] = [
  ["count", "7", "temps.size"],
  ["mean", "27.29", "temps.mean()"],
  ["std", "6.13", "temps.std(ddof=1)"],
  ["min", "19.00", "temps.min()"],
  ["25%", "22.50", "np.percentile(temps, 25)"],
  ["50%", "28.00", "np.median(temps)"],
  ["75%", "32.00", "np.percentile(temps, 75)"],
  ["max", "35.00", "temps.max()"],
];

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const [q1, q2] = lineas;
  return (
    <>
      <PlusDatos />
      <Split
        ratio={0.55}
        left={
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Consola at={q1.at + 20} texto="pd.Series(temps).describe()" size={34} />
            <div style={{ display: "flex", flexDirection: "column", border: `3px solid ${C.dim}44`, borderRadius: 14, overflow: "hidden" }}>
              {DESCRIBE.map(([k, v, np_], i) => (
                <Aparece key={k} at={q1.at + 60 + i * 8}>
                  <div style={{ display: "flex", fontFamily: MONO, fontSize: 28, borderTop: i ? `1px solid ${C.dim}22` : "none", background: k === "std" ? `${C.purple}22` : "transparent" }}>
                    <span style={{ width: 110, padding: "5px 14px", color: C.dim }}>{k}</span>
                    <span style={{ width: 130, padding: "5px 14px", color: C.ink, fontWeight: 700 }}>{v}</span>
                    <span style={{ padding: "5px 14px", color: C.green }}>← {np_}</span>
                  </div>
                </Aparece>
              ))}
            </div>
          </div>
        }
        right={
          <div style={{ height: 420, display: "flex", alignItems: "center" }}>
            <Fase desde={q2.at}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", height: "100%", paddingRight: 140 }}>
                <Cuidado at={q2.at + 5}>
                  <Mono size={30} color={C.purple}>
                    ¡CUIDADO! std distinta
                  </Mono>
                  <Mono size={32}>NumPy: 5.67 (÷ n)</Mono>
                  <Mono size={32}>pandas: 6.13 (÷ n − 1)</Mono>
                  <Mono size={28} color={C.green}>
                    temps.std(ddof=1) → 6.13
                  </Mono>
                </Cuidado>
              </div>
            </Fase>
          </div>
        }
      />
    </>
  );
};

// ---------------------------------------------------------------- 11 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, , r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO FINAL · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        pista="Resuélvelo en el notebook de Colab · solución en el comentario fijado"
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <BarrasMes w={1100} h={170} promedio />
            <Mono size={34}>1) ¿Cuántos días se vendió más que el promedio?</Mono>
            <Mono size={34}>2) ¿Qué día fue el peor, y cuánto se vendió?</Mono>
          </div>
        }
        ideas={["Agregados: muchos datos → un número", "argmax / argmin: dónde están los extremos", "Filtrar y luego resumir: comparar grupos"]}
      />
    </>
  );
};

const CierreN05: React.FC<EscenaProps> = (props) => {
  const z2 = props.lineas[1];
  return (
    <>
      <Fase desde={0} hasta={z2.at}>
        <Stage gap={26}>
          <Aparece at={0}>
            <Chip bg={C.green} size={32}>
              NUMPY 1D · SERIE COMPLETADA
            </Chip>
          </Aparece>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {TEMAS.map((t, i) => (
              <Aparece key={t} at={8 + i * 8}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink }}>
                  <span style={{ color: C.green }}>✓</span> {i + 1}. {t}
                </div>
              </Aparece>
            ))}
          </div>
        </Stage>
        <AvisoNotebook at={30} ruta={NB} />
      </Fase>
      <Fase desde={z2.at}>
        <Cierre {...props} />
      </Fase>
    </>
  );
};

export const N05 = leerGuion(guion);

export const N05Resumir: React.FC = () => (
  <VideoLargo
    guion={N05}
    escenas={{
      gancho: Gancho,
      sello: Sello,
      recuerda: Recuerda,
      teoria: Teoria,
      agregados: Agregados,
      contar: Contar,
      extremos: Extremos,
      filtrados: Filtrados,
      practica: Practica,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreN05,
    }}
  />
);

