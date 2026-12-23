import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, FONT, MONO } from "../kit/theme";
import { tokens } from "../kit/codigo";
import { Sfx } from "../kit/kit";

// Demo de PROPUESTAS de estilo (no es un video del curso): fondos nuevos, títulos cinéticos, subtítulos karaoke,
// celda con foco + anotación, pausa «predice la salida» y ejecución con Shift+Enter.
// Cifras reales: penguins.csv tiene 344 filas y dropna() deja 333 (pandas 3.0.5).

export type Fondo = "actual" | "aurora" | "rejilla";
const MAG = "#e70488";

// ---------------------------------------------------------------- Fondos
const Grano: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 50} />
        </filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

const Vineta: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 55%, #000a 100%)" }} />;

export const FondoActual: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 1300px 800px at 50% 45%, ${MAG}33, transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${C.dim}30 2.5px, transparent 2.5px)`, backgroundSize: "54px 54px", backgroundPosition: `${(f * 0.4) % 54}px ${(f * 0.25) % 54}px`, opacity: 0.6 }} />
    </AbsoluteFill>
  );
};

/** Aurora: 3 manchas de luz que se mueven despacio (azul, magenta de la serie, verde agua) + grano + viñeta. */
export const FondoAurora: React.FC<{ acento?: string }> = ({ acento = MAG }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const mancha = (x: number, y: number, r: number, c: string, o: number) => (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: c, opacity: o, filter: "blur(140px)" }} />
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #0d1330 0%, #0a0e1f 55%, #070a16 100%)", overflow: "hidden" }}>
      {mancha(420 + 160 * Math.sin(t * 0.21), 300 + 90 * Math.cos(t * 0.17), 420, "#3557ff", 0.42)}
      {mancha(1480 + 140 * Math.cos(t * 0.19), 760 + 110 * Math.sin(t * 0.23), 460, acento, 0.34)}
      {mancha(1150 + 200 * Math.sin(t * 0.13 + 1), 200 + 80 * Math.sin(t * 0.29), 320, "#16c2b0", 0.22)}
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.dim}0d 1px, transparent 1px), linear-gradient(90deg, ${C.dim}0d 1px, transparent 1px)`, backgroundSize: "80px 80px" }} />
      <Grano />
      <Vineta />
    </AbsoluteFill>
  );
};

/** Rejilla en perspectiva: un piso de datos que avanza hacia la cámara, con brillo en el horizonte. */
export const FondoRejilla: React.FC<{ acento?: string }> = ({ acento = MAG }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #070a18 0%, #0d1236 52%, #0a0e22 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, height: 260, background: `radial-gradient(ellipse 60% 100% at 50% 50%, ${acento}55, transparent 70%)`, filter: "blur(30px)" }} />
      <div style={{ position: "absolute", left: -1200, right: -1200, top: 560, height: 1400, transform: "perspective(500px) rotateX(72deg)", transformOrigin: "50% 0%" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${C.blue}55 2px, transparent 2px), linear-gradient(90deg, ${C.blue}55 2px, transparent 2px)`, backgroundSize: "120px 120px", backgroundPosition: `0px ${(f * 2) % 120}px`, maskImage: "linear-gradient(180deg, transparent 0%, #000 40%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 40%)" }} />
      </div>
      <Grano />
      <Vineta />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Título cinético
const TituloCinetico: React.FC<{ texto: string; clave: string; at?: number }> = ({ texto, clave, at = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = texto.split(" ");
  return (
    <div style={{ display: "flex", gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 64 }}>
      {palabras.map((p, i) => {
        const s = spring({ frame: f - at - i * 4, fps, config: { damping: 14, stiffness: 140 } });
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
            <div style={{ transform: `translateY(${(1 - s) * 90}%)`, color: p === clave ? C.yellow : C.ink }}>{p}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- Celda con foco, anotación y ejecución
type Lin = { at: number; py: string };
const SIZE = 36;
const ALTO = SIZE * 1.6;

const CeldaFoco: React.FC<{ lineas: Lin[]; foco: number; focoDe: number; focoA: number; corre: number; salida: string }> = ({ lineas, foco, focoDe, focoA, corre, salida }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enFoco = interpolate(f, [focoDe, focoDe + 12, focoA, focoA + 12], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const corrio = f >= corre;
  const barrido = interpolate(f, [corre, corre + 18], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulso = corrio ? spring({ frame: f - corre, fps, config: { damping: 9 } }) : 0;
  const [a, b] = salida.split(" ").map(Number);
  const cuenta = (n: number) => Math.round(interpolate(f, [corre + 6, corre + 30], [0, n], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  return (
    <div style={{ transform: `scale(${1 + 0.06 * enFoco})`, transformOrigin: `0px ${70 + foco * ALTO}px` }}>
      <div style={{ width: 1060, borderRadius: 26, overflow: "hidden", background: "#0f1530ee", border: `3px solid ${corrio ? C.green : C.dim + "33"}`, boxShadow: corrio ? `0 0 ${60 * (1 - pulso) + 30}px ${C.green}55, 0 30px 80px #000a` : "0 30px 80px #000a", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 22px", background: C.bg2 }}>
          {[C.coral, C.yellow, C.green].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
          ))}
          <span style={{ fontFamily: MONO, fontSize: 22, color: C.dim, marginLeft: 12 }}>notebook.ipynb</span>
        </div>
        <div style={{ position: "absolute", left: 0, top: 54, height: 4, width: `${barrido}%`, background: C.green, opacity: barrido < 100 ? 1 : 0 }} />
        <div style={{ padding: "22px 30px" }}>
          {lineas.map((l, i) => {
            const vis = Math.floor(interpolate(f, [l.at, l.at + 20], [0, l.py.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
            const atenua = i === foco ? 1 : 1 - 0.7 * enFoco;
            let resta = vis;
            return (
              <div key={i} style={{ fontFamily: MONO, fontSize: SIZE, height: ALTO, lineHeight: `${ALTO}px`, whiteSpace: "pre", opacity: atenua, background: i === foco ? `rgba(255,209,102,${0.14 * enFoco})` : "transparent", borderRadius: 10, paddingLeft: 10 }}>
                <span style={{ color: `${C.dim}88`, marginRight: 22 }}>{i + 1}</span>
                {f >= l.at &&
                  tokens(l.py).map((k, j) => {
                    if (resta <= 0) return null;
                    const s = k.t.slice(0, resta);
                    resta -= k.t.length;
                    return <span key={j} style={{ color: k.c }}>{s}</span>;
                  })}
                {f >= l.at && vis < l.py.length && <span style={{ color: C.green }}>▍</span>}
              </div>
            );
          })}
        </div>
        <div style={{ borderTop: `2px solid ${C.dim}22`, background: "#0b1026", padding: "12px 30px 12px 78px", height: 76, fontFamily: MONO, fontSize: SIZE, color: C.ink }}>
          {corrio && (
            <span>
              {cuenta(a)} <span style={{ color: C.green }}>{cuenta(b)}</span>
            </span>
          )}
        </div>
      </div>
      {corrio && <Sfx src="ding.wav" at={corre} volume={0.3} />}
    </div>
  );
};

/** Globo de anotación: flecha que se dibuja hacia la parte del código y globo a su derecha. */
const Anotacion: React.FC<{ de: number; a: number; texto: string; x: number; y: number }> = ({ de, a, texto, x, y }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < de || f > a + 12) return null;
  const s = spring({ frame: f - de - 8, fps, config: { damping: 12 } });
  const sal = interpolate(f, [a, a + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const d = interpolate(f, [de, de + 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y - 30, opacity: sal, display: "flex", alignItems: "center" }}>
      <svg width={110} height={60}>
        <path d="M100 30 H14" stroke={C.coral} strokeWidth={6} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - d)} />
        <path d="M30 14 L10 30 L30 46" stroke={C.coral} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={d} />
      </svg>
      <div style={{ transform: `scale(${Math.max(0, s)})`, transformOrigin: "0% 50%", background: C.coral, color: "#1a0d10", fontFamily: FONT, fontWeight: 800, fontSize: 32, padding: "12px 22px", borderRadius: 18, whiteSpace: "nowrap", boxShadow: "0 14px 40px #0008" }}>
        {texto}
      </div>
      <Sfx src="pop.wav" at={de} volume={0.3} />
    </div>
  );
};

/** Pausa activa: «¿Qué imprime?» con cuenta regresiva de 3 s antes de ejecutar. */
const Predice: React.FC<{ de: number; a: number }> = ({ de, a }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - de, fps, config: { damping: 13 } });
  const p = interpolate(f, [de, a], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const n = Math.max(1, 3 - Math.floor(p * 3));
  const fuera = interpolate(f, [a, a + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f < de) return null;
  return (
    <div style={{ transform: `translateX(${(1 - s) * 60}px)`, opacity: s * fuera, width: 440, background: `${C.bg2}f2`, border: `3px solid ${C.purple}`, borderRadius: 26, padding: "26px 30px", boxShadow: `0 0 50px ${C.purple}33` }}>
      <div style={{ fontFamily: MONO, fontSize: 24, color: C.purple, letterSpacing: 2 }}>PAUSA · PREDICE</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.ink, lineHeight: 1.1, marginTop: 8 }}>¿Qué imprime?</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 18 }}>
        <svg width={90} height={90}>
          <circle cx={45} cy={45} r={38} stroke={`${C.dim}33`} strokeWidth={8} fill="none" />
          <circle cx={45} cy={45} r={38} stroke={C.purple} strokeWidth={8} fill="none" strokeDasharray={239} strokeDashoffset={239 * p} transform="rotate(-90 45 45)" strokeLinecap="round" />
          <text x={45} y={58} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={38} fill={C.ink}>{n}</text>
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: C.dim, lineHeight: 1.3 }}>Pausa el video<br />y escribe tu respuesta</div>
      </div>
    </div>
  );
};

const Tecla: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ap = spring({ frame: f - (at - 18), fps, config: { damping: 14 } });
  const presion = interpolate(f, [at - 3, at, at + 5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = (t: string, w: number) => (
    <div style={{ width: w, height: 70, borderRadius: 14, background: "#232c5e", borderBottom: `${8 - presion * 6}px solid #10163a`, transform: `translateY(${presion * 6}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.ink }}>{t}</div>
  );
  if (f < at - 18) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: ap, transform: `translateY(${(1 - ap) * 20}px)` }}>
      {k("Shift", 130)}
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.dim }}>+</span>
      {k("Enter ⏎", 170)}
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.green, marginLeft: 8 }}>ejecutar</span>
    </div>
  );
};

// ---------------------------------------------------------------- Subtítulos karaoke
type Frase = { de: number; a: number; texto: string };
const Karaoke: React.FC<{ frases: Frase[] }> = ({ frases }) => {
  const f = useCurrentFrame();
  const fr = frases.find((x) => f >= x.de && f < x.a);
  if (!fr) return null;
  const pal = fr.texto.split(" ");
  const dur = (fr.a - fr.de) * 0.85;
  const activa = Math.min(pal.length - 1, Math.floor(((f - fr.de) / dur) * pal.length));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 1500, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 14px", fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.25 }}>
        {pal.map((p, i) => {
          const codigo = p.startsWith("`");
          const limpio = p.replace(/`/g, "");
          const on = i === activa;
          const dicha = i <= activa;
          return (
            <span
              key={i}
              style={{
                color: codigo ? C.green : on ? C.yellow : "#fff",
                opacity: dicha ? 1 : 0.55,
                fontFamily: codigo ? MONO : FONT,
                fontSize: codigo ? 42 : 46,
                background: codigo ? "#0b1026dd" : "transparent",
                padding: codigo ? "0 12px" : 0,
                borderRadius: 10,
                transform: `scale(${on ? 1.08 : 1})`,
                display: "inline-block",
                WebkitTextStroke: codigo ? "0" : "8px #000",
                paintOrder: "stroke fill",
              }}
            >
              {limpio}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Composición
const LINEAS: Lin[] = [
  { at: 24, py: "import pandas as pd" },
  { at: 48, py: "df = pd.read_csv('penguins.csv')" },
  { at: 76, py: "limpio = df.dropna()" },
  { at: 104, py: "print(len(df), len(limpio))" },
];

const FRASES: Frase[] = [
  { de: 0, a: 130, texto: "Leemos los pingüinos y llamamos a `dropna`." },
  { de: 130, a: 268, texto: "`dropna` borra cada fila que tenga al menos un hueco." },
  { de: 268, a: 372, texto: "Antes de ejecutar: ¿cuántas filas quedan?" },
  { de: 372, a: 600, texto: "Quedan 333: se fueron 11 filas." },
];

export const DemoEstilos: React.FC<{ fondo: Fondo }> = ({ fondo }) => {
  const f = useCurrentFrame();
  const CORRE = 372;
  return (
    <AbsoluteFill>
      {fondo === "actual" ? <FondoActual /> : fondo === "aurora" ? <FondoAurora /> : <FondoRejilla />}
      <div style={{ position: "absolute", left: 140, top: 110 }}>
        <TituloCinetico texto="Quitar filas con huecos" clave="huecos" />
      </div>
      <div style={{ position: "absolute", left: 140, top: 240 }}>
        <CeldaFoco lineas={LINEAS} foco={2} focoDe={140} focoA={360} corre={CORRE} salida="344 333" />
      </div>
      <Anotacion de={150} a={262} texto="borra filas con algún NaN" x={700} y={462} />
      <div style={{ position: "absolute", left: 1320, top: 300 }}>
        <Predice de={272} a={CORRE} />
      </div>
      <div style={{ position: "absolute", left: 1320, top: 640 }}>
        <Tecla at={CORRE} />
      </div>
      {f >= CORRE + 30 && (
        <div style={{ position: "absolute", left: 1320, top: 300, opacity: interpolate(f, [CORRE + 30, CORRE + 42], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.purple, lineHeight: 1 }}>−11</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.ink }}>filas con algún hueco</div>
        </div>
      )}
      <Karaoke frases={FRASES} />
    </AbsoluteFill>
  );
};
