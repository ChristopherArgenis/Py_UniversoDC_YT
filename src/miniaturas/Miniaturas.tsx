import React from "react";
import { AbsoluteFill } from "remotion";
import { ArrowDownWideNarrow, Rows3, Merge, Combine, ShieldCheck, SearchX, Binary, Boxes, Calculator, CalendarDays, Clock, Columns3, Copy, Funnel, Hash, Layers3, ListFilter, PaintBucket, Replace, Search, Table2, Tags, Trash2, Type } from "lucide-react";
import { ArbolTemas, ChipSerie, FondoTabla, FraseMarcador, PI, PieDato, TextoCalco } from "../kit/miniPandas";
import { FondoNeon, FraseNeon, NEON, NodoCentral, NodoNeon, Orbita, Pildora, TextoGigante } from "../kit/miniNeon";
import * as THREE from "three";
import { C, FONT, MONO as MONO_MINI } from "../kit/theme";
import { LogoPandas, LogoPandasSvg } from "../kit/logos";
import { CONTORNO_VZ, FondoLienzo, LogoPy, TarjetaGrafica, VZ } from "../kit/miniViz";
import { ChipMini, FondoMini, Grande, MiniSplit } from "../kit/miniatura";
import { Arreglo3D, Escena3D, semilla } from "../kit/tres";
import { BalanzaIcono, CalendarioIcono, Icono3D, LupaIcono, MuroIcono, PapeleraIcono, RelojIcono, TaxiIcono, CalendarioPro, CeldaPro, FlechaPro, EmbudoPro } from "../kit/iconos3d";
import anioN04 from "../datos/n04-anio.json";
import ventasN05 from "../datos/n05-ventas.json";

// Miniaturas 1280×720, una por video. Máximo 3–4 palabras, distintas al título, un solo foco visual.
// Exportar: npx remotion still <id> out/miniaturas/<id>.png
// Misma plantilla en toda una serie: mismo chip (nombre de la serie) y mismo color de acento.

export const MiniPlantilla: React.FC = () => (
  <FondoMini accent={C.blue}>
    <MiniSplit
      texto={
        <>
          <ChipMini bg={C.blue} color={C.ink}>
            NUMPY 1D
          </ChipMini>
          <Grande size={150}>15×</Grande>
          <Grande size={120} color={C.yellow}>
            MÁS RÁPIDO
          </Grande>
        </>
      }
      visual={
        <div style={{ position: "relative", width: 520, height: 520 }}>
          <Escena3D width={520} height={520} orbita={0} dist={10} altura={5} anguloInicial={40}>
            <Arreglo3D forma={[3, 3, 3]} at={-200} lado={1} />
          </Escena3D>
        </div>
      }
    />
  </FondoMini>
);

// ---------- Numpy 1D ----------
// Identidad de la serie (igual en todos los episodios): fondo azul noche, cubos 3D azules desenfocados al fondo,
// chip "NUMPY 1D" arriba a la izquierda, texto Poppins 900 blanco + amarillo con contorno, un acento coral.
// Un solo foco: el dato sorprendente del gancho (lo que el video resuelve en sus primeros segundos).

const CONTORNO: React.CSSProperties = {
  WebkitTextStroke: `10px ${C.bg}`,
  paintOrder: "stroke fill",
  textShadow: `0 8px 0 ${C.bg}, 0 0 40px #000c`,
};

/** Fondo común de la serie Numpy 1D: cubos azules desenfocados + resplandor detrás del foco. */
const FondoNumpy1D: React.FC<{ children: React.ReactNode; sinCubo?: boolean }> = ({ children, sinCubo = false }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
    {!sinCubo && (
    <AbsoluteFill style={{ filter: "blur(6px)", opacity: 0.4 }}>
      <Escena3D width={1280} height={720} orbita={0} dist={12} altura={4} anguloInicial={-32} objetivo={[0, 0, 0]}>
        <group position={[3.2, -1.6, 0]}>
          <Arreglo3D forma={[3, 3, 3]} at={-200} lado={1.3} hueco={0.12} valores={() => 0} />
        </group>
      </Escena3D>
    </AbsoluteFill>
    )}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 760px 420px at 40% 58%, ${C.blue}55, transparent 72%)` }} />
    {children}
    <div style={{ position: "absolute", top: 44, left: 56 }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 44,
          color: C.ink,
          background: C.blue,
          borderRadius: 14,
          padding: "6px 24px",
          letterSpacing: 1,
        }}
      >
        NUMPY 1D
      </div>
    </div>
  </AbsoluteFill>
);

/** Una columna de la comparación: chip, cómo se ve el dato y su memoria en grande. */
const ColumnaMemoria: React.FC<{ chip: string; codigo: string; mb: string; color: string }> = ({ chip, codigo, mb, color }) => (
  <div style={{ width: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.bg, background: color, borderRadius: 14, padding: "4px 26px" }}>{chip}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 86, color: C.ink, lineHeight: 1.1, whiteSpace: "pre", ...CONTORNO, WebkitTextStroke: `8px ${C.bg}` }}>{codigo}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color, lineHeight: 1, whiteSpace: "nowrap", ...CONTORNO }}>{mb}</div>
  </div>
);

// Foco: la memoria de una lista vs un arreglo (lo que dice el título, sin repetirlo). Datos del video (01:24).
export const MiniN01: React.FC = () => (
  <FondoNumpy1D>
    <div style={{ position: "absolute", top: 50, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.ink, letterSpacing: 2, ...CONTORNO, WebkitTextStroke: `6px ${C.bg}`, marginLeft: 260 }}>
        1 MILLÓN DE NÚMEROS
      </div>
    </div>
    <AbsoluteFill style={{ padding: "120px 40px 40px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <ColumnaMemoria chip="LISTA" codigo="[1, 2, 3]" mb="36 MB" color={C.coral} />
      <svg width={140} height={115} viewBox="0 0 170 140" style={{ filter: "drop-shadow(0 8px 0 #0008)" }}>
        <path d="M10 50 H100 V15 L160 70 L100 125 V90 H10 Z" fill={C.ink} stroke={C.bg} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <ColumnaMemoria chip="NUMPY" codigo="[1  2  3]" mb="8 MB" color={C.green} />
    </AbsoluteFill>
  </FondoNumpy1D>
);

/** Casilla grande de miniatura. */
const CasMini: React.FC<{ v: string; color?: string; fondo?: string }> = ({ v, color = C.ink, fondo = C.bg2 }) => (
  <div
    style={{
      width: 168,
      height: 150,
      borderRadius: 22,
      border: `6px solid ${C.bg}`,
      background: fondo,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 84,
      color,
      boxShadow: "0 10px 0 #0008",
    }}
  >
    {v}
  </div>
);

// Foco: la trampa del título (índices y cortes): cambias un corte y el ORIGINAL cambia. Se ve en el gancho y se explica en «Modificar con cortes».
export const MiniN02: React.FC = () => (
  <FondoNumpy1D>
    <AbsoluteFill style={{ padding: "190px 0 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44 }}>
      <div style={{ position: "relative", display: "flex", gap: 14 }}>
        <CasMini v="10" />
        <CasMini v="0" color={C.bg} fondo={C.coral} />
        <CasMini v="30" />
        <CasMini v="40" />
        <CasMini v="50" />
        <div style={{ position: "absolute", top: -26, left: 182 - 8, width: 182 * 3 - 14 + 16, height: 190, border: `10px solid ${C.yellow}`, borderRadius: 30 }} />
        <div style={{ position: "absolute", top: -112, left: 182 - 8, width: 182 * 3 - 14 + 16, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.yellow, ...CONTORNO, WebkitTextStroke: `8px ${C.bg}` }}>
          [1:4]
        </div>
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 100, color: C.ink, ...CONTORNO }}>
        ¡CAMBIÓ EL <span style={{ color: C.coral }}>ORIGINAL</span>!
      </div>
    </AbsoluteFill>
  </FondoNumpy1D>
);

/** Columna de una comparación de tiempos: chip y cifra grande. */
const ColumnaTiempo: React.FC<{ chip: string; cifra: string; color: string }> = ({ chip, cifra, color }) => (
  <div style={{ width: 500, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.bg, background: color, borderRadius: 16, padding: "6px 30px" }}>{chip}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 136, color, lineHeight: 1, whiteSpace: "nowrap", ...CONTORNO }}>{cifra}</div>
  </div>
);

// Foco: el cambio que promete el título (vectorizar = adiós al for), medido en el gancho: for 74 ms → NumPy 1.5 ms.
export const MiniN03: React.FC = () => (
  <FondoNumpy1D>
    <div style={{ position: "absolute", top: 50, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.yellow, letterSpacing: 2, ...CONTORNO, WebkitTextStroke: `7px ${C.bg}`, marginLeft: 260 }}>×1,000,000</div>
    </div>
    <AbsoluteFill style={{ padding: "120px 40px 40px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <ColumnaTiempo chip="CICLO FOR" cifra="74 ms" color={C.coral} />
      <svg width={140} height={115} viewBox="0 0 170 140" style={{ filter: "drop-shadow(0 8px 0 #0008)" }}>
        <path d="M10 50 H100 V15 L160 70 L100 125 V90 H10 Z" fill={C.ink} stroke={C.bg} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <ColumnaTiempo chip="NUMPY" cifra="1.5 ms" color={C.green} />
    </AbsoluteFill>
  </FondoNumpy1D>
);

// Foco: el filtro hecho visible (el gancho del video 4): 365 barras y solo las de más de 30 °C encendidas.
export const MiniN04: React.FC = () => {
  const anio = anioN04.anio as number[];
  const w = 1140;
  const h = 330;
  const bw = w / anio.length;
  const Y = (t: number) => h - (t / 40) * h;
  return (
    <FondoNumpy1D>
      <AbsoluteFill style={{ padding: "150px 70px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.ink, lineHeight: 1, ...CONTORNO }}>
          <span style={{ color: C.coral }}>24 DÍAS</span> &gt; 30 °C
        </div>
        <svg width={w} height={h + 10} style={{ filter: "drop-shadow(0 10px 0 #0008)" }}>
          {anio.map((t, i) => (t > 30 ? null : <rect key={i} x={i * bw} y={Y(Math.max(0, t))} width={Math.max(1, bw - 0.5)} height={h - Y(Math.max(0, t))} fill={`${C.blue}55`} />))}
          {anio.map((t, i) => (t > 30 ? <rect key={`c${i}`} x={i * bw - 3} y={Y(t)} width={9} height={h - Y(t)} rx={2} fill={C.coral} /> : null))}
          <line x1={0} x2={w} y1={Y(30)} y2={Y(30)} stroke={C.yellow} strokeWidth={5} strokeDasharray="16 12" />
        </svg>
      </AbsoluteFill>
    </FondoNumpy1D>
  );
};

// ---------- Video 4: dos propuestas que muestran el mecanismo (datos → máscara → solo pasan algunos) ----------

const VALS_N04 = [21, 33, 19, 35, 28, 31, 24];
const PASA_N04 = VALS_N04.map((v) => v > 30);

const CasGrande: React.FC<{ v: string; fondo: string; color: string; borde?: string; w?: number }> = ({ v, fondo, color, borde = C.bg, w = 120 }) => (
  <div
    style={{
      width: w,
      height: 96,
      borderRadius: 18,
      background: fondo,
      border: `6px solid ${borde}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 56,
      color,
      boxShadow: "0 8px 0 #0008",
    }}
  >
    {v}
  </div>
);

const Etiqueta: React.FC<{ t: string; color: string }> = ({ t, color }) => (
  <div style={{ width: 300, textAlign: "right", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 900, fontSize: 38, color, ...CONTORNO, WebkitTextStroke: `6px ${C.bg}` }}>{t}</div>
);

/** A · Plantilla con huecos: datos arriba, máscara > 30 en medio (True = hueco), y abajo solo caen los que pasan. */
export const MiniN04A: React.FC = () => {
  const w = 112;
  const gap = 10;
  return (
    <FondoNumpy1D>
      <AbsoluteFill style={{ padding: "140px 40px 30px 0px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Etiqueta t="DATOS" color={C.ink} />
          <div style={{ display: "flex", gap }}>
            {VALS_N04.map((v, i) => (
              <CasGrande key={i} v={String(v)} fondo={C.bg2} color={PASA_N04[i] ? C.coral : C.ink} w={w} />
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Etiqueta t="MÁSCARA > 30" color={C.yellow} />
          <div style={{ display: "flex", gap, padding: "14px 0", background: "#5a6390", borderRadius: 18, boxShadow: "0 8px 0 #0008", border: `5px solid ${C.bg}` }}>
            {PASA_N04.map((p, i) => (
              <div
                key={i}
                style={{
                  width: w - 4,
                  height: 62,
                  margin: "0 2px",
                  borderRadius: 12,
                  background: p ? C.bg : "#5a6390",
                  border: p ? `5px dashed ${C.green}` : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 40,
                  color: p ? C.green : "#2b3157",
                }}
              >
                {p ? "▼" : "✕"}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Etiqueta t="SOLO PASAN" color={C.coral} />
          <div style={{ display: "flex", gap }}>
            {VALS_N04.map((v, i) =>
              PASA_N04[i] ? (
                <CasGrande key={i} v={String(v)} fondo={C.coral} color={C.bg} w={w} />
              ) : (
                <div key={i} style={{ width: w, height: 96 }} />
              ),
            )}
          </div>
        </div>
      </AbsoluteFill>
    </FondoNumpy1D>
  );
};

/** B · Colador 3D: placa perforada; los cubos > 30 la atraviesan (coral, abajo) y los demás se quedan arriba (azul). */
const Colador3D: React.FC = () => {
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const losa = new THREE.BoxGeometry(1.25, 0.16, 1.4);
  const marco = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.25, 0.16, 1.4));
  return (
    <group>
      {VALS_N04.map((_, i) => {
        const x = (i - 3) * 1.3;
        const pasa = PASA_N04[i];
        return (
          <group key={i}>
            {pasa ? (
              <lineSegments geometry={marco} position={[x, 0, 0]}>
                <lineBasicMaterial color={C.green} />
              </lineSegments>
            ) : (
              <mesh geometry={losa} position={[x, 0, 0]}>
                <meshStandardMaterial color="#5a6390" roughness={0.6} />
              </mesh>
            )}
            <mesh geometry={cubo} position={[x, pasa ? -1.9 : 0.6, 0]}>
              <meshStandardMaterial color={pasa ? C.coral : C.blue} roughness={0.4} emissive={pasa ? C.coral : "#000"} emissiveIntensity={pasa ? 0.15 : 0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Proyecta un punto 3D a píxeles con la misma cámara que usa Escena3D (para poner los números sobre los cubos). */
const proyectar = (p: [number, number, number], cam: { w: number; h: number; dist: number; altura: number; ang: number; obj: [number, number, number]; fov: number }) => {
  const c = new THREE.PerspectiveCamera(cam.fov, cam.w / cam.h, 0.1, 200);
  const a = (cam.ang * Math.PI) / 180;
  c.position.set(cam.obj[0] + Math.sin(a) * cam.dist, cam.obj[1] + cam.altura, cam.obj[2] + Math.cos(a) * cam.dist);
  c.lookAt(...cam.obj);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return { x: ((v.x + 1) / 2) * cam.w, y: ((1 - v.y) / 2) * cam.h };
};

export const MiniN04B: React.FC = () => {
  const cam = { w: 1280, h: 620, dist: 9.6, altura: 3.4, ang: -12, obj: [0, -0.7, 0] as [number, number, number], fov: 40 };
  return (
    <FondoNumpy1D sinCubo>
      <div style={{ position: "absolute", top: 100, left: 0, width: 1280, height: 620 }}>
        <Escena3D width={1280} height={620} orbita={0} dist={cam.dist} altura={cam.altura} anguloInicial={cam.ang} objetivo={cam.obj}>
          <Colador3D />
        </Escena3D>
        {VALS_N04.map((v, i) => {
          const pasa = PASA_N04[i];
          const q = proyectar([(i - 3) * 1.3, pasa ? -1.9 : 0.6, 0.5], cam);
          const f = proyectar([(i - 3) * 1.3, -0.75, 0], cam);
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: q.x - 60, top: q.y - 34, width: 120, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.ink, ...CONTORNO, WebkitTextStroke: `6px ${C.bg}` }}>
                {v}
              </div>
              {pasa && (
                <div style={{ position: "absolute", left: f.x - 30, top: f.y - 34, width: 60, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.green, ...CONTORNO, WebkitTextStroke: `5px ${C.bg}` }}>
                  ↓
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 40, right: 60, textAlign: "right" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.yellow, lineHeight: 1, ...CONTORNO }}>MÁSCARA &gt; 30</div>
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 60 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.coral, lineHeight: 1, ...CONTORNO }}>SOLO PASAN</div>
      </div>
    </FondoNumpy1D>
  );
};

// ---------- Video 5: muchos datos → pocos números (resumir) ----------

const KpiMini: React.FC<{ t: string; v: string; color: string }> = ({ t, v, color }) => (
  <div style={{ width: 400, background: `${C.bg2}f0`, border: `5px solid ${color}`, borderRadius: 22, padding: "10px 22px", boxShadow: "0 8px 0 #0008" }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: C.ink }}>{t}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color, whiteSpace: "nowrap" }}>{v}</div>
  </div>
);

export const MiniN05: React.FC = () => {
  const v = ventasN05.ventas as number[];
  const w = 520;
  const h = 380;
  const bw = w / v.length;
  const Y = (x: number) => h - (x / 2400) * h;
  const mejor = v.indexOf(Math.max(...v));
  return (
    <FondoNumpy1D sinCubo>
      <AbsoluteFill style={{ padding: "130px 40px 40px 60px", display: "flex", flexDirection: "row", alignItems: "center", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <svg width={w} height={h} style={{ filter: "drop-shadow(0 8px 0 #0008)" }}>
            {v.map((x, i) => (
              <rect key={i} x={i * bw + 2} y={Y(x)} width={bw - 4} height={h - Y(x)} rx={3} fill={i === mejor ? C.yellow : x > 1800 ? C.coral : `${C.blue}cc`} />
            ))}
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.dim, ...CONTORNO, WebkitTextStroke: `5px ${C.bg}` }}>30 DÍAS</div>
        </div>
        <svg width={110} height={100} viewBox="0 0 170 140" style={{ filter: "drop-shadow(0 8px 0 #0008)", flexShrink: 0 }}>
          <path d="M10 50 H100 V15 L160 70 L100 125 V90 H10 Z" fill={C.ink} stroke={C.bg} strokeWidth={8} strokeLinejoin="round" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <KpiMini t="TOTAL" v="$43,176" color={C.green} />
          <KpiMini t="MEJOR DÍA" v="11" color={C.yellow} />
          <KpiMini t="DÍAS > META" v="4" color={C.coral} />
        </div>
      </AbsoluteFill>
    </FondoNumpy1D>
  );
};


// ---------- Video 5: tres propuestas que llamen la atención ----------

const VEN5 = ventasN05.ventas as number[];
const MEJOR5 = VEN5.indexOf(Math.max(...VEN5));

/** V1 · 3D: 30 torres (los días) a la izquierda y UN cubo gigante brillante con el resumen. */
const Torres3D: React.FC<{ x0: number; fila?: boolean; soloMejor?: boolean }> = ({ x0, fila = false, soloMejor = false }) => {
  const geo = new THREE.BoxGeometry(0.42, 1, 0.42);
  return (
    <group>
      {VEN5.map((v, i) => {
        const h = (v / 2127) * 3.2;
        const col = fila ? i : i % 6;
        const row = fila ? 0 : Math.floor(i / 6);
        const x = x0 + col * (fila ? 0.62 : 0.6);
        const z = fila ? 0 : -row * 0.6;
        const mejor = i === MEJOR5;
        const sobre = v > 1800 && !soloMejor;
        return (
          <mesh key={i} geometry={geo} position={[x, h / 2, z]} scale={[1, h, 1]}>
            <meshStandardMaterial color={mejor ? C.yellow : sobre ? C.coral : C.blue} roughness={0.4} emissive={mejor ? C.yellow : "#000"} emissiveIntensity={mejor ? 0.45 : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

export const MiniN05V1: React.FC = () => {
  const cam = { w: 1280, h: 720, dist: 12, altura: 4.2, ang: 18, obj: [0.6, 1.2, -1] as [number, number, number], fov: 38 };
  const q = proyectar([3.6, 1.6, -1], cam);
  return (
    <FondoNumpy1D sinCubo>
      <AbsoluteFill>
        <Escena3D width={1280} height={720} orbita={0} dist={cam.dist} altura={cam.altura} anguloInicial={cam.ang} objetivo={cam.obj}>
          <Torres3D x0={-4.6} />
          <mesh position={[3.6, 1.6, -1]} rotation={[0.25, -0.55, 0]}>
            <boxGeometry args={[2.9, 2.9, 2.9]} />
            <meshStandardMaterial color={C.green} roughness={0.3} emissive={C.green} emissiveIntensity={0.35} />
          </mesh>
        </Escena3D>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: q.x - 190, top: q.y - 60, width: 380, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 78, color: C.ink, ...CONTORNO }}>
        $43,176
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.ink, ...CONTORNO }}>
        30 DÍAS → <span style={{ color: C.yellow }}>1 NÚMERO</span>
      </div>
    </FondoNumpy1D>
  );
};

/** V2 · 3D: las 30 torres en perspectiva y una que sobresale dorada: ¿cuál fue el mejor día? (argmax). */
export const MiniN05V2: React.FC = () => {
  const cam = { w: 1280, h: 720, dist: 15.5, altura: 2.4, ang: -6, obj: [-1.6, 1.3, 0] as [number, number, number], fov: 36 };
  const x0 = -9;
  const tope = proyectar([x0 + MEJOR5 * 0.62, 3.2 + 0.15, 0], cam);
  return (
    <FondoNumpy1D sinCubo>
      <AbsoluteFill>
        <Escena3D width={1280} height={720} orbita={0} dist={cam.dist} altura={cam.altura} anguloInicial={cam.ang} objetivo={cam.obj}>
          <Torres3D x0={x0} fila soloMejor />
        </Escena3D>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: tope.x - 130, top: tope.y - 150, width: 260, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.bg, background: C.yellow, borderRadius: 18, padding: "4px 22px", boxShadow: "0 8px 0 #0008", whiteSpace: "nowrap" }}>DÍA 11</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.yellow, lineHeight: 1, ...CONTORNO }}>▼</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 150, textAlign: "right" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1, color: C.ink, ...CONTORNO }}>¿EL MEJOR</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.05, color: C.yellow, ...CONTORNO }}>DÍA?</div>
        <div style={{ marginTop: 14, display: "inline-block", fontFamily: MONO_MINI, fontWeight: 700, fontSize: 44, color: C.bg, background: C.coral, borderRadius: 14, padding: "4px 18px" }}>argmax()</div>
      </div>
    </FondoNumpy1D>
  );
};

/** V3 · caos → orden: 30 números revueltos a la izquierda; a la derecha una sola tarjeta limpia con la respuesta. */
export const MiniN05V3: React.FC = () => {
  const r = semilla(5);
  const pos = VEN5.map((_, i) => ({ x: 50 + (i % 5) * 100 + r() * 40, y: 150 + Math.floor(i / 5) * 72 + r() * 30, rot: (r() - 0.5) * 50, s: 26 + r() * 22 }));
  return (
    <FondoNumpy1D sinCubo>
      {VEN5.map((v, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pos[i].x,
            top: pos[i].y,
            rotate: `${pos[i].rot}deg`,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: pos[i].s,
            color: i === MEJOR5 ? C.yellow : `${C.dim}`,
            opacity: i === MEJOR5 ? 1 : 0.55,
          }}
        >
          {v}
        </div>
      ))}
      <svg width={130} height={110} viewBox="0 0 170 140" style={{ position: "absolute", left: 560, top: 330, filter: "drop-shadow(0 8px 0 #0008)" }}>
        <path d="M10 50 H100 V15 L160 70 L100 125 V90 H10 Z" fill={C.ink} stroke={C.bg} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 720, top: 130, width: 480, background: `${C.bg2}f5`, border: `8px solid ${C.green}`, borderRadius: 34, padding: "26px 30px", boxShadow: `0 0 80px ${C.green}55, 0 14px 0 #0009`, rotate: "-3deg" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink }}>PROMEDIO</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 1, color: C.green }}>$1,439</div>
        <div style={{ height: 8, background: `${C.dim}33`, borderRadius: 4, margin: "18px 0" }} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink }}>MEJOR DÍA</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 1, color: C.yellow }}>11</div>
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 30, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.coral, ...CONTORNO }}>CAOS → ORDEN</div>
    </FondoNumpy1D>
  );
};

// ---------- Pandas básico ----------
// Reglas del Asistente de IA del canal (ver CLAUDE.md): máximo 3 elementos (texto de 2–4 palabras, logo grande,
// un apoyo visual), fondo oscuro limpio, esquinas libres. Identidad de serie: este fondo, la paleta y el encuadre
// (texto arriba a la izquierda, apoyo abajo a la izquierda, logo de pandas a todo color en tarjeta blanca a la derecha).

const MAGENTA_PD = "#e70488";

/**
 * Marca oficial de pandas a todo color (viewBox 210.21 × 280.43): barras azules, cuadro amarillo y cuadro magenta.
 * La guía de marca pide la versión a color solo sobre blanco, así que va en su propia tarjeta blanca.
 */
/** Fondo de la serie: azul marino degradado, limpio, con un brillo magenta suave detrás del logo. */
const FondoPandas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, #0f1638 0%, ${C.bg} 60%, #070a16 100%)`, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle 330px at 1010px 330px, ${MAGENTA_PD}40, transparent 75%)` }} />
    {children}
  </AbsoluteFill>
);

const FilaMini: React.FC<{ k: string; v: string }> = ({ k, v }) => (
  <div style={{ display: "flex", gap: 14 }}>
    <div style={{ width: 190, height: 96, borderRadius: 20, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, color: C.bg, boxShadow: "0 10px 0 #0008" }}>
      {k}
    </div>
    <div style={{ width: 210, height: 96, borderRadius: 20, background: C.bg2, border: `4px solid ${C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 66, color: C.ink, boxShadow: "0 10px 0 #0008" }}>
      {v}
    </div>
  </div>
);

// 3 elementos: texto «BUSCA POR NOMBRE» · logo de pandas · una Series limpia (etiqueta → valor), el cambio que
// promete el título: de llegar por posición (lista) a llegar por nombre (Series).
export const MiniP01: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 80, top: 64, fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color: C.ink, ...CONTORNO }}>
      BUSCA POR
      <br />
      <span style={{ color: C.yellow }}>NOMBRE</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 318, display: "flex", flexDirection: "column", gap: 16 }}>
      <FilaMini k="lun" v="120" />
      <FilaMini k="mar" v="95" />
      <FilaMini k="mié" v="140" />
    </div>
    <div style={{ position: "absolute", left: 800, top: 70 }}>
      <LogoPandas alto={440} />
    </div>
  </FondoPandas>
);

// Pandas básico · 02 · Conoce el DataFrame: texto + una tabla limpia (columnas, índice) + logo.
const TablaMini: React.FC = () => {
  const cols = ["especie", "isla", "masa_g"];
  const filas = [
    ["Adelie", "Torgersen", "3750"],
    ["Gentoo", "Biscoe", "5000"],
    ["Chinstrap", "Dream", "3500"],
  ];
  const ws = [210, 220, 150];
  const celda = (w: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
    width: w,
    height: 68,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingRight: 16,
    boxSizing: "border-box",
    ...extra,
  });
  return (
    <div style={{ fontFamily: MONO_MINI, fontWeight: 700, fontSize: 34, background: "#0f1530", border: `4px solid ${C.blue}`, borderRadius: 24, padding: "10px 18px", boxShadow: `0 0 60px ${C.blue}44` }}>
      <div style={{ display: "flex", borderBottom: `3px solid ${C.dim}88` }}>
        <div style={celda(56)} />
        {cols.map((k, c) => (
          <div key={k} style={celda(ws[c], { color: C.coral })}>
            {k}
          </div>
        ))}
      </div>
      {filas.map((f, r) => (
        <div key={r} style={{ display: "flex", background: r % 2 ? "#ffffff0d" : "transparent" }}>
          <div style={celda(56, { color: C.yellow })}>{r}</div>
          {f.map((v, c) => (
            <div key={c} style={celda(ws[c], { color: C.ink })}>
              {v}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export const MiniP02: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 80, top: 64, fontFamily: FONT, fontWeight: 900, fontSize: 88, lineHeight: 1.04, color: C.ink, ...CONTORNO }}>
      TU PRIMER
      <br />
      <span style={{ color: C.yellow }}>DATAFRAME</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 330 }}>
      <TablaMini />
    </div>
    <div style={{ position: "absolute", left: 880, top: 90 }}>
      <LogoPandas alto={380} />
    </div>
  </FondoPandas>
);

// Pandas básico · 03 · loc e iloc: la misma «fila 0» da dos pingüinos distintos (se resuelve en 0:13).
const CajaMini: React.FC<{ k: string; v: string; color: string }> = ({ k, v, color }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ fontFamily: MONO_MINI, fontWeight: 700, fontSize: 46, color, ...CONTORNO }}>{k}</div>
    <div style={{ width: 300, height: 140, borderRadius: 22, border: `5px solid ${color}`, background: `${color}26`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_MINI, fontWeight: 700, fontSize: 70, color: C.ink }}>{v}</div>
  </div>
);

export const MiniP03: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 80, top: 64, fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      loc <span style={{ color: C.yellow }}>≠</span> iloc
    </div>
    <div style={{ position: "absolute", left: 80, top: 300, display: "flex", alignItems: "flex-end", gap: 50 }}>
      <CajaMini k=".loc[0]" v="3750 g" color={C.yellow} />
      <CajaMini k=".iloc[0]" v="2700 g" color={C.coral} />
    </div>
    <div style={{ position: "absolute", left: 880, top: 90 }}>
      <LogoPandas alto={380} />
    </div>
  </FondoPandas>
);

/** Pandas básico · 4: un resumen de una línea (value_counts) como barras limpias. */
const BARRAS_P04 = [
  { k: "Adelie", n: 152, c: "#e70488" },
  { k: "Gentoo", n: 124, c: C.blue },
  { k: "Chinstrap", n: 68, c: C.blue },
];

export const MiniP04: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 80, top: 64, fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      TODO EN
      <br />
      <span style={{ color: C.yellow }}>1 LÍNEA</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 340, display: "flex", flexDirection: "column", gap: 18 }}>
      {BARRAS_P04.map((b) => (
        <div key={b.k} style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 240, textAlign: "right", fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink, ...CONTORNO }}>{b.k}</div>
          <div style={{ width: (360 * b.n) / 152, height: 66, borderRadius: 12, background: b.c }} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.ink, ...CONTORNO }}>{b.n}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 880, top: 90 }}>
      <LogoPandas alto={380} />
    </div>
  </FondoPandas>
);

// ---- Pandas básico · 04 · tres propuestas de miniatura (todas: texto + 1 visual + logo, sin palabras del título).

const LOGO_P04 = (
  <div style={{ position: "absolute", left: 900, top: 80 }}>
    <LogoPandas alto={340} />
  </div>
);

// A · Antes → después: un montón de filas se vuelve 8 números (describe de body_mass_g, valores reales).
const DESC_P04: [string, string][] = [
  ["count", "342"],
  ["mean", "4201.8"],
  ["std", "802"],
  ["min", "2700"],
  ["25%", "3550"],
  ["50%", "4050"],
  ["75%", "4750"],
  ["max", "6300"],
];
export const MiniP04A: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 70, top: 54, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      344 FILAS
      <br />
      <span style={{ color: C.yellow }}>8 NÚMEROS</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 300, display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, opacity: 0.55, filter: "blur(1px)" }}>
        {Array.from({ length: 26 }, (_, i) => (
          <div key={i} style={{ display: "flex", gap: 6 }}>
            {[56, 48, 38, 38, 42, 45].map((w, j) => (
              <div key={j} style={{ width: w * (0.75 + 0.25 * (((i * 7 + j * 3) % 5) / 4)), height: 9, borderRadius: 3, background: j === 0 ? C.blue : "#5a6390" }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.yellow, ...CONTORNO }}>→</div>
      <div style={{ background: "#0f1530", border: `5px solid ${C.green}`, borderRadius: 22, padding: "12px 26px", boxShadow: "0 14px 40px #000a" }}>
        {DESC_P04.map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", width: 270, fontFamily: MONO_MINI, fontWeight: 700, fontSize: 31, lineHeight: 1.28 }}>
            <span style={{ color: C.yellow }}>{k}</span>
            <span style={{ color: C.ink }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
    {LOGO_P04}
  </FondoPandas>
);

// B · Brecha de curiosidad: el peso más alto se ve, el pingüino no (se resuelve en 1:46 con idxmax).
const BARRAS_B: number[] = [2700, 3550, 4050, 4750, 6300];
export const MiniP04B: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 70, top: 54, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      ¿QUIÉN
      <br />
      <span style={{ color: C.yellow }}>PESA MÁS?</span>
    </div>
    <div style={{ position: "absolute", left: 90, top: 290, width: 720, height: 380, display: "flex", alignItems: "flex-end", gap: 26 }}>
      {BARRAS_B.map((v, i) => {
        const top = i === BARRAS_B.length - 1;
        return (
          <div key={v} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {top && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.ink, ...CONTORNO }}>6300 g</div>}
            <div
              style={{
                width: top ? 190 : 100,
                height: ((v - 1800) / 4500) * 300,
                borderRadius: 16,
                background: top ? C.yellow : "#3d4a85",
                boxShadow: top ? `0 0 50px ${C.yellow}88` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 120,
                color: C.bg,
              }}
            >
              {top ? "?" : ""}
            </div>
          </div>
        );
      })}
    </div>
    {LOGO_P04}
  </FondoPandas>
);

// C · El gancho: df.mean() falla (TypeError), la solución está en los primeros 10 s del video.
export const MiniP04C: React.FC = () => (
  <FondoPandas>
    <div style={{ position: "absolute", left: 70, top: 54, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      ¿POR QUÉ
      <br />
      <span style={{ color: C.yellow }}>FALLA?</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 330, width: 740, borderRadius: 26, background: "#0f1530", border: `6px solid ${C.purple}`, boxShadow: `0 0 60px ${C.purple}55, 0 16px 40px #000a`, overflow: "hidden" }}>
      <div style={{ padding: "26px 36px", fontFamily: MONO_MINI, fontWeight: 700, fontSize: 84, color: C.ink }}>
        df.<span style={{ color: C.coral }}>mean</span>()
      </div>
      <div style={{ background: `${C.purple}30`, padding: "18px 36px", display: "flex", alignItems: "center", gap: 22, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.purple }}>
        <span style={{ fontSize: 70 }}>✗</span> TypeError
      </div>
    </div>
    {LOGO_P04}
  </FondoPandas>
);

// ---- Pandas básico · 05 · Máscaras booleanas: tres propuestas (texto + 1 visual + logo, sin palabras del título).

const LOGO_P05 = (
  <div style={{ position: "absolute", left: 900, top: 80 }}>
    <LogoPandas alto={340} />
  </div>
);

const TITULO_P05: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <div style={{ position: "absolute", left: 70, top: 54, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
    {a}
    <br />
    <span style={{ color: C.yellow }}>{b}</span>
  </div>
);

// A · La máscara en acción: filas reales consecutivas 220–224 (masa > 5000), las False se apagan y las True quedan en verde.
const FILAS_P05: [string, string, boolean][] = [
  ["220", "4500.0", false],
  ["221", "5700.0", true],
  ["222", "4450.0", false],
  ["223", "5700.0", true],
  ["224", "5400.0", true],
];
export const MiniP05A: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="SOLO LOS" b="TRUE" />
    <div style={{ position: "absolute", left: 80, top: 300, display: "flex", flexDirection: "column", gap: 12 }}>
      {FILAS_P05.map(([i, v, t]) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: t ? 1 : 0.35 }}>
          <div style={{ width: 90, textAlign: "right", fontFamily: MONO_MINI, fontWeight: 700, fontSize: 40, color: C.yellow }}>{i}</div>
          <div style={{ width: 250, height: 64, borderRadius: 14, background: "#1b2350", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 20, boxSizing: "border-box", fontFamily: MONO_MINI, fontWeight: 700, fontSize: 40, color: C.ink }}>{v}</div>
          <div style={{ width: 190, height: 64, borderRadius: 14, background: t ? C.green : "#3d4a85", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: t ? C.bg : C.ink, boxShadow: t ? `0 0 30px ${C.green}88` : "none" }}>{t ? "True" : "False"}</div>
        </div>
      ))}
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// B · La trampa del gancho: asignas y los 11 vacíos siguen ahí (se resuelve en 0:10).
const Vacios: React.FC<{ k: string; v: string }> = ({ k, v }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink, ...CONTORNO }}>{k}</div>
    <div style={{ width: 280, height: 210, borderRadius: 26, border: `6px solid ${C.purple}`, background: `${C.purple}26`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.purple }}>{v}</div>
  </div>
);
export const MiniP05B: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="NO CAMBIÓ" b="NADA" />
    <div style={{ position: "absolute", left: 80, top: 320, display: "flex", alignItems: "center", gap: 26 }}>
      <Vacios k="antes" v="11" />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.yellow, marginTop: 50, ...CONTORNO }}>→</div>
      <Vacios k="después" v="11" />
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// C · El filtro: 344 filas entran, 61 pasan (masa > 5000, datos reales).
export const MiniP05C: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿CUÁLES" b="PASAN?" />
    <div style={{ position: "absolute", left: 80, top: 330, display: "flex", alignItems: "center", gap: 24 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.ink, ...CONTORNO }}>344</div>
      <svg width={180} height={200} viewBox="0 0 180 200">
        <path d="M10 20 H170 L105 100 V170 L75 190 V100 Z" fill={C.yellow} />
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.green, textShadow: `0 0 40px ${C.green}66`, ...CONTORNO }}>61</div>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// ================================================================ Pandas intermedio · 1 · Datos faltantes y duplicados
// Reglas del Asistente: texto 2–4 palabras, logo a color en tarjeta blanca, 1 elemento de apoyo (aquí, un icono 3D
// modelado con Three.js en kit/iconos3d.tsx). Cifras reales (pandas 3.0.5).

const ICONO_I01: React.CSSProperties = { position: "absolute", left: 20, top: 230, width: 860, height: 490 };
const NUM_I01: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, color: C.ink, ...CONTORNO };

// A · El gancho: misma columna, dos promedios (mean 4201.8 vs sum/len 4177.3) → balanza desequilibrada.
export const MiniI01A: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿DOS" b="PROMEDIOS?" />
    <div style={ICONO_I01}>
      <Icono3D ancho={860} alto={490} pos={[0, 0.9, 11]} mira={[0, 0.3, 0]}>
        <BalanzaIcono esc={1.05} pos={[0, -0.3, 0]} incl={-0.16} />
      </Icono3D>
    </div>
    <div style={{ ...NUM_I01, position: "absolute", left: 60, top: 470, fontSize: 64 }}>4201.8</div>
    <div style={{ ...NUM_I01, position: "absolute", left: 600, top: 262, fontSize: 64 }}>4177.3</div>
    {LOGO_P05}
  </FondoPandas>
);

// B · Los huecos: filas reales 0–11 de la tabla (7 columnas) con sus NaN en morado (fila 3 casi vacía, sex en 8–11) + lupa.
const HUECOS_I01 = new Set(["2,3", "3,3", "4,3", "5,3", "6,3", "6,8", "6,9", "6,10", "6,11"]);
export const MiniI01B: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿LOS" b="VES?" />
    <div style={ICONO_I01}>
      <Icono3D ancho={860} alto={490} pos={[1.2, 0.4, 11]} mira={[0.6, -0.2, 0]}>
        <group rotation={[0.08, -0.38, 0]}>
          <MuroIcono filas={7} cols={12} huecos={HUECOS_I01} lado={0.62} />
        </group>
        <LupaIcono pos={[2.3, -0.2, 1.8]} esc={0.8} rot={0.5} />
      </Icono3D>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// C · dropna sin opciones: 344 filas → 333 → bote de basura con bloques que caen.
export const MiniI01C: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿QUÉ SE" b="BORRÓ?" />
    <div style={{ ...ICONO_I01, left: 330 }}>
      <Icono3D ancho={560} alto={490} pos={[0, 1.2, 12]} mira={[0, 0.6, 0]}>
        <PapeleraIcono esc={1.05} pos={[0, -0.5, 0]} />
      </Icono3D>
    </div>
    <div style={{ position: "absolute", left: 80, top: 330, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0 }}>
      <div style={{ ...NUM_I01, fontSize: 120, lineHeight: 1 }}>344</div>
      <div style={{ ...NUM_I01, fontSize: 70, lineHeight: 1, color: C.yellow, marginLeft: 70 }}>↓</div>
      <div style={{ ...NUM_I01, fontSize: 120, lineHeight: 1, color: C.purple }}>333</div>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// ================================================================ Pandas intermedio · 2 · Tipos, texto y fechas
// Reglas del Asistente: 2–4 palabras, logo a color en tarjeta blanca, 1 icono 3D. Cifras reales (pandas 3.0.5, taxis de NYC).

// A · La trampa del día y el mes: '03/04/2019' → 4 de marzo o, con dayfirst=True, 3 de abril.
export const MiniI02A: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿MARZO" b="O ABRIL?" />
    <div style={ICONO_I01}>
      <Icono3D ancho={860} alto={490} pos={[0, 0.3, 11]} mira={[0, 0, 0]}>
        <CalendarioIcono esc={1.25} />
      </Icono3D>
    </div>
    <div style={{ position: "absolute", left: 20, top: 230, width: 860, height: 490, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 70, boxSizing: "border-box" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#150458", letterSpacing: -2 }}>03/04</div>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// B · La hora pico: 18:00, 417 viajes (el máximo de las 24 horas).
export const MiniI02B: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿HORA" b="PICO?" />
    <div style={ICONO_I01}>
      <Icono3D ancho={860} alto={490} pos={[0, 0.2, 11]} mira={[0, 0, 0]}>
        <RelojIcono esc={1.25} hora={18} />
      </Icono3D>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// C · Los datos: un taxi de NYC; la fecha llega como texto.
export const MiniI02C: React.FC = () => (
  <FondoPandas>
    <TITULO_P05 a="¿TEXTO" b="O FECHA?" />
    <div style={ICONO_I01}>
      <Icono3D ancho={860} alto={490} pos={[0, 1.4, 12]} mira={[0, 0.4, 0]}>
        <TaxiIcono esc={1.3} />
      </Icono3D>
    </div>
    {LOGO_P05}
  </FondoPandas>
);

// D · Un solo ejemplo para los 3 temas: el primer viaje del archivo (fila 0, real) llega como texto (str) y
// pd.to_datetime lo vuelve fecha: sábado 23 de marzo de 2019, 20:21 (.dt.day_name() = 'Saturday', .dt.hour = 20).
export const MiniI02D: React.FC = () => (
  <FondoPandas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 520px 220px at 880px 520px, #e7048833, transparent 70%)" }} />
    <div style={{ position: "absolute", left: 66, top: 48, fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.0, color: C.ink, ...CONTORNO }}>
      1 COLUMNA,
      <br />
      <span style={{ color: C.yellow }}>3 LÍOS</span>
    </div>
    <div style={{ position: "absolute", left: 960, top: 46 }}>
      <LogoPandas alto={230} />
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 330px 34px at 820px 668px, #000c, transparent 75%), radial-gradient(ellipse 230px 26px at 365px 640px, #000b, transparent 75%)" }} />
    <div style={{ position: "absolute", left: 0, top: 236, width: 1280, height: 470 }}>
      <Icono3D ancho={1280} alto={470} pos={[0, 0.4, 11.5]} mira={[0, 0, 0]} fov={30}>
        <CeldaPro pos={[-3.55, -0.45, 0]} esc={1.05} valor="2019-03-23 20:21:09" tipo="str" />
        <FlechaPro pos={[-0.55, -0.45, 0.6]} esc={0.9} />
        <CalendarioPro pos={[2.35, 0, 0]} esc={0.98} dia="SÁB" num="23" mes="MARZO 2019" hora="20:21" />
      </Icono3D>
    </div>
  </FondoPandas>
);

// ================================================================ Pandas intermedio · 3 · Filtrar, ordenar y crear columnas
// Un solo ejemplo real (el gancho): de 6,433 viajes, el filtro tarifa > 50 y propina > 10 deja 81. Embudo 3D «pro».
export const MiniI03: React.FC = () => (
  <FondoPandas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 260px 300px at 820px 470px, #3ddc8422, transparent 70%)" }} />
    <div style={{ position: "absolute", left: 66, top: 70, fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: C.ink, ...CONTORNO }}>
      6,433
      <br />
      <span style={{ fontSize: 76 }}>VIAJES…</span>
      <br />
      <span style={{ color: C.green }}>SOLO 81</span>
    </div>
    <div style={{ position: "absolute", left: 960, top: 46 }}>
      <LogoPandas alto={230} />
    </div>
    <div style={{ position: "absolute", left: 400, top: 150, width: 640, height: 570 }}>
      <Icono3D ancho={640} alto={570} pos={[0, 0.6, 13]} mira={[0, -0.4, 0]} fov={32}>
        <EmbudoPro pos={[0.2, 0.3, 0]} esc={0.95} entran={30} salen={3} />
      </Icono3D>
    </div>
  </FondoPandas>
);

// B · Estilo «neón» (referencia del dueño): los 5 temas del video como nodos en órbita alrededor del logo de pandas;
// texto gigante «(&)» = la trampa del gancho; frase «¿por qué truena?»; dato real abajo.
const CX3 = 905;
const CY3 = 380;
const R3 = 225;
const NODOS_I03 = [
  { ang: -90, color: NEON.cian, Icono: Funnel, etiqueta: "COMBINAR" },
  { ang: -18, color: NEON.amarillo, Icono: ListFilter, etiqueta: "LISTAS Y RANGOS" },
  { ang: 54, color: NEON.morado, Icono: ArrowDownWideNarrow, etiqueta: "ORDENAR", abajo: true },
  { ang: 126, color: NEON.rojo, Icono: Replace, etiqueta: "RECODIFICAR", abajo: true },
  { ang: 198, color: NEON.verde, Icono: Columns3, etiqueta: "COLUMNAS" },
].map((n) => ({ ...n, x: CX3 + R3 * Math.cos((n.ang * Math.PI) / 180), y: CY3 + R3 * Math.sin((n.ang * Math.PI) / 180) }));

export const MiniI03B: React.FC = () => (
  <FondoNeon>
    <div style={{ position: "absolute", left: 56, top: 40 }}>
      <Pildora color={NEON.cian} size={30} brillo>PANDAS INTERMEDIO</Pildora>
    </div>
    <TextoGigante size={270} style={{ left: 50, top: 140 }}>(&amp;)</TextoGigante>
    <FraseNeon size={84} style={{ left: 54, top: 448 }}>
      ¿por qué
      <br />
      truena?
    </FraseNeon>
    <div style={{ position: "absolute", left: 60, top: 672, fontFamily: MONO_MINI, fontSize: 20, color: "#cfe9f5", opacity: 0.85 }}>6,433 viajes reales de taxi · NYC 2019</div>
    <Orbita cx={CX3} cy={CY3} r={R3} nodos={NODOS_I03} />
    {NODOS_I03.map((n) => (
      <NodoNeon key={n.etiqueta} x={n.x} y={n.y} color={n.color} Icono={n.Icono} etiqueta={n.etiqueta} abajo={n.abajo} />
    ))}
    <NodoCentral x={CX3} y={CY3} d={168}>
      <LogoPandasSvg alto={108} />
    </NodoCentral>
  </FondoNeon>
);

// ================================================================ Pandas intermedio · 4 · Agrupar y tablas resumen (estilo neón)
// Dato real del gancho: propina promedio por distrito, Queens 3.04 vs Bronx 0.15 (≈ 20 veces). Los 5 temas como nodos.
const NODOS_I04 = [
  { ang: -90, color: NEON.cian, Icono: Boxes, etiqueta: "AGRUPAR" },
  { ang: -18, color: NEON.amarillo, Icono: Tags, etiqueta: "AGG CON NOMBRE" },
  { ang: 54, color: NEON.morado, Icono: Layers3, etiqueta: "VARIAS COLUMNAS", abajo: true },
  { ang: 126, color: NEON.rojo, Icono: Hash, etiqueta: "CONTAR", abajo: true },
  { ang: 198, color: NEON.verde, Icono: Table2, etiqueta: "PIVOT TABLE" },
].map((n) => ({ ...n, x: CX3 + R3 * Math.cos((n.ang * Math.PI) / 180), y: CY3 + R3 * Math.sin((n.ang * Math.PI) / 180) }));

export const MiniI04: React.FC = () => (
  <FondoNeon>
    <div style={{ position: "absolute", left: 56, top: 40 }}>
      <Pildora color={NEON.cian} size={30} brillo>PANDAS INTERMEDIO</Pildora>
    </div>
    <TextoGigante size={290} style={{ left: 44, top: 130 }}>×20</TextoGigante>
    <FraseNeon size={78} style={{ left: 54, top: 452 }}>
      ¿misma
      <br />
      ciudad?
    </FraseNeon>
    <div style={{ position: "absolute", left: 60, top: 672, fontFamily: MONO_MINI, fontSize: 20, color: "#cfe9f5", opacity: 0.85 }}>propina: Queens 3.04 vs Bronx 0.15 · NYC 2019</div>
    <Orbita cx={CX3} cy={CY3} r={R3} nodos={NODOS_I04} />
    {NODOS_I04.map((n) => (
      <NodoNeon key={n.etiqueta} x={n.x} y={n.y} color={n.color} Icono={n.Icono} etiqueta={n.etiqueta} abajo={n.abajo} />
    ))}
    <NodoCentral x={CX3} y={CY3} d={168}>
      <LogoPandasSvg alto={108} />
    </NodoCentral>
  </FondoNeon>
);

// ================================================================ PANDAS INTERMEDIO · identidad propia (no la de Big Data)
// Fondo de hoja de cálculo índigo con horizonte magenta, texto «calcomanía» amarillo→magenta, frase sobre marcador,
// fichas cuadradas en árbol colgando del logo. Un dato real del gancho de cada video.

export const MiniPI01: React.FC = () => (
  <FondoTabla semilla={1}>
    <ChipSerie />
    <TextoCalco size={250} style={{ left: 46, top: 132 }}>NaN</TextoCalco>
    <FraseMarcador lineas={["¿dos", "promedios?"]} size={66} style={{ left: 60, top: 430 }} />
    <PieDato>masa de 344 pingüinos: 4201.8 vs 4177.3 · Palmer Penguins</PieDato>
    <ArbolTemas
      fichas={[
        { color: PI.amarillo, Icono: Search, etiqueta: "BUSCAR" },
        { color: PI.magenta, Icono: Trash2, etiqueta: "DROPNA" },
        { color: PI.blanco, Icono: PaintBucket, etiqueta: "FILLNA" },
        { color: PI.lila, Icono: Copy, etiqueta: "DUPLICADOS" },
        { color: PI.rosa, Icono: Calculator, etiqueta: "CÁLCULOS" },
      ]}
    />
  </FondoTabla>
);

export const MiniPI02: React.FC = () => (
  <FondoTabla semilla={2}>
    <ChipSerie />
    <TextoCalco size={210} style={{ left: 46, top: 150 }}>18:00</TextoCalco>
    <FraseMarcador lineas={["¿texto", "o fecha?"]} size={66} style={{ left: 60, top: 430 }} />
    <PieDato>la hora con más viajes de taxi: 417 de 6,433 · NYC 2019</PieDato>
    <ArbolTemas
      x0={690}
      x1={1140}
      fichas={[
        { color: PI.amarillo, Icono: Binary, etiqueta: "TIPOS" },
        { color: PI.magenta, Icono: Type, etiqueta: "TEXTO" },
        { color: PI.blanco, Icono: CalendarDays, etiqueta: "FECHAS" },
        { color: PI.lila, Icono: Clock, etiqueta: "HORA Y DÍA" },
      ]}
    />
  </FondoTabla>
);

export const MiniPI03: React.FC = () => (
  <FondoTabla semilla={3}>
    <ChipSerie />
    <TextoCalco size={250} style={{ left: 40, top: 136 }}>(&amp;)</TextoCalco>
    <FraseMarcador lineas={["¿por qué", "truena?"]} size={66} style={{ left: 60, top: 430 }} />
    <PieDato>tarifa &gt; 50 y propina &gt; 10 · 6,433 viajes de taxi · NYC 2019</PieDato>
    <ArbolTemas
      fichas={[
        { color: PI.amarillo, Icono: Funnel, etiqueta: "COMBINAR" },
        { color: PI.magenta, Icono: ListFilter, etiqueta: "LISTAS" },
        { color: PI.blanco, Icono: ArrowDownWideNarrow, etiqueta: "ORDENAR" },
        { color: PI.lila, Icono: Columns3, etiqueta: "COLUMNAS" },
        { color: PI.rosa, Icono: Replace, etiqueta: "RECODIFICAR" },
      ]}
    />
  </FondoTabla>
);

export const MiniPI04: React.FC = () => (
  <FondoTabla semilla={5}>
    <ChipSerie />
    <TextoCalco size={260} style={{ left: 40, top: 130 }}>×20</TextoCalco>
    <FraseMarcador lineas={["¿misma", "ciudad?"]} size={66} style={{ left: 60, top: 430 }} />
    <PieDato>propina promedio: Queens 3.04 vs Bronx 0.15 · NYC 2019</PieDato>
    <ArbolTemas
      fichas={[
        { color: PI.amarillo, Icono: Boxes, etiqueta: "AGRUPAR" },
        { color: PI.magenta, Icono: Tags, etiqueta: "AGG" },
        { color: PI.blanco, Icono: Layers3, etiqueta: "VARIAS" },
        { color: PI.lila, Icono: Hash, etiqueta: "CONTAR" },
        { color: PI.rosa, Icono: Table2, etiqueta: "PIVOT" },
      ]}
    />
  </FondoTabla>
);

export const MiniPI05: React.FC = () => (
  <FondoTabla semilla={6}>
    <ChipSerie />
    <TextoCalco size={260} style={{ left: 40, top: 130 }}>−45</TextoCalco>
    <FraseMarcador lineas={["¿y sin", "error?"]} size={66} style={{ left: 60, top: 430 }} />
    <PieDato>un merge de 6,433 viajes devolvió 6,388 · NYC 2019</PieDato>
    <ArbolTemas
      fichas={[
        { color: PI.amarillo, Icono: Rows3, etiqueta: "CONCAT" },
        { color: PI.magenta, Icono: Merge, etiqueta: "MERGE" },
        { color: PI.blanco, Icono: Combine, etiqueta: "HOW" },
        { color: PI.lila, Icono: ShieldCheck, etiqueta: "VALIDAR" },
        { color: PI.rosa, Icono: SearchX, etiqueta: "SIN PAREJA" },
      ]}
    />
  </FondoTabla>
);

// ---------- Visualización en Python ----------
// Identidad: lienzo de gráfica (src/kit/miniViz.tsx). 3 elementos: texto, logo de Python, gráficas reales.

export const MiniV01: React.FC = () => (
  <FondoLienzo foco={[860, 320]}>
    <TarjetaGrafica src="graficas/v01/gancho_plot.png" ancho={430} marca="mal" giro={-5} style={{ left: 560, top: 70 }} />
    <TarjetaGrafica src="graficas/v01/gancho_scatter.png" ancho={470} marca="bien" giro={3} style={{ left: 715, top: 225 }} />
    <div style={{ position: "absolute", left: 100, top: 90, display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>1 PALABRA</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 1, color: VZ.amarillo, ...CONTORNO_VZ }}>LO</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 1, color: VZ.amarillo, ...CONTORNO_VZ }}>ARREGLA</div>
    </div>
    <div style={{ position: "absolute", left: 110, top: 470 }}>
      <LogoPy alto={170} />
    </div>
  </FondoLienzo>
);

export const MiniV02: React.FC = () => (
  <FondoLienzo foco={[900, 330]}>
    <TarjetaGrafica src="graficas/v02/tema_ggplot.png" ancho={360} giro={-12} style={{ left: 620, top: 90 }} />
    <TarjetaGrafica src="graficas/v02/tema_dark_background.png" ancho={360} giro={-4} style={{ left: 760, top: 60 }} />
    <TarjetaGrafica src="graficas/v02/tema_fivethirtyeight.png" ancho={360} giro={6} style={{ left: 860, top: 95 }} />
    <TarjetaGrafica src="graficas/v02/gancho_despues.png" ancho={560} marca="bien" giro={-2} style={{ left: 640, top: 290 }} />
    <div style={{ position: "absolute", left: 100, top: 90, display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>MISMOS</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>DATOS,</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1, color: VZ.amarillo, ...CONTORNO_VZ }}>OTRO NIVEL</div>
    </div>
    <div style={{ position: "absolute", left: 110, top: 470 }}>
      <LogoPy alto={170} />
    </div>
  </FondoLienzo>
);

// Visualización en Python 3 · seaborn: una línea llena una cuadrícula de 16 gráficas (el gancho del video).
export const MiniV03: React.FC = () => (
  <FondoLienzo foco={[930, 360]} ejes={false}>
    {/* bloque de texto: misma altura que la tarjeta (arriba 112 · abajo 608), alineado a la izquierda */}
    <div style={{ position: "absolute", left: 96, top: 112, height: 496, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 210, lineHeight: 0.86, color: VZ.amarillo, ...CONTORNO_VZ }}>16</div>
        <div style={{ background: "#0b1a33", borderRadius: 28, padding: 16, border: `4px solid ${VZ.rejilla}66`, boxShadow: "0 16px 40px #000a", display: "flex" }}>
          <LogoPy alto={118} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>EN 1</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>LÍNEA</div>
        <div style={{ marginTop: 14, width: 250, height: 12, borderRadius: 6, background: VZ.verde }} />
      </div>
    </div>
    <TarjetaGrafica src="graficas/v03/gancho_pairplot.png" ancho={520} marca="bien" style={{ left: 668, top: 112 }} />
  </FondoLienzo>
);

// Visualización en Python 4 · series de tiempo: el heatmap real muestra que julio es la cresta cada año.
// Mismo acomodo aprobado en Mini-V03: bloque de texto y tarjeta con el mismo alto, logo junto a la palabra clave.
export const MiniV04: React.FC = () => (
  <FondoLienzo foco={[930, 360]} ejes={false}>
    <div style={{ position: "absolute", left: 96, top: 150, height: 424, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 0.9, color: VZ.amarillo, ...CONTORNO_VZ }}>JULIO</div>
        <div style={{ background: "#0b1a33", borderRadius: 26, padding: 12, border: `4px solid ${VZ.rejilla}66`, boxShadow: "0 16px 40px #000a", display: "flex" }}>
          <LogoPy alto={86} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>SIEMPRE</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1, color: VZ.tinta, ...CONTORNO_VZ }}>GANA</div>
        <div style={{ marginTop: 14, width: 250, height: 12, borderRadius: 6, background: VZ.verde }} />
      </div>
    </div>
    <TarjetaGrafica src="graficas/v04/heatmap.png" ancho={560} marca="bien" style={{ left: 636, top: 150 }} />
  </FondoLienzo>
);
