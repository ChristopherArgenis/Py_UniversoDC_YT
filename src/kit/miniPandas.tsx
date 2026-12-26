import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import type { LucideIcon } from "lucide-react";
import { FONT, MONO } from "./theme";
import { LogoPandasSvg } from "./logos";

// Miniaturas de PANDAS INTERMEDIO (identidad propia, distinta del estilo neón de la serie Big Data del dueño):
// paleta de la marca pandas (índigo, amarillo, magenta), fondo de hoja de cálculo en perspectiva con horizonte
// magenta (el mismo de los videos con ESTILO 2), texto «calcomanía» (degradado amarillo→magenta, contorno y sombra
// sólida, sin brillo), frase sobre barras de marcador, fichas cuadradas sólidas en un árbol que cuelga del logo.

export const PI = {
  indigo: "#150458",
  noche: "#0b0526",
  amarillo: "#FFCA00",
  magenta: "#E70488",
  blanco: "#FFFFFF",
  lila: "#9d8cff",
  rosa: "#ff9fd2",
};

const rnd = (semilla: number) => {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/** Fondo: degradado índigo, hoja de cálculo en perspectiva con celdas encendidas, horizonte magenta, barras desenfocadas. */
export const FondoTabla: React.FC<{ children: React.ReactNode; semilla?: number }> = ({ children, semilla = 4 }) => {
  const celdas = useMemo(() => {
    const r = rnd(semilla);
    return Array.from({ length: 34 }, () => ({ c: Math.floor(r() * 16), f: Math.floor(r() * 14), col: r() < 0.55 ? PI.magenta : PI.amarillo, o: 0.25 + r() * 0.5 }));
  }, [semilla]);
  const barras = useMemo(() => {
    const r = rnd(semilla + 9);
    return Array.from({ length: 9 }, (_, i) => ({ x: 560 + i * 82, h: 120 + r() * 320 }));
  }, [semilla]);
  const CW = 110;
  const CH = 60;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PI.noche} 0%, #1a0a4a 52%, #2a0b52 62%, ${PI.noche} 100%)`, overflow: "hidden" }}>
      {/* barras de una gráfica, gigantes y desenfocadas, detrás de todo */}
      <div style={{ position: "absolute", inset: 0, filter: "blur(10px)", opacity: 0.55 }}>
        {barras.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x, bottom: 300, width: 56, height: b.h, borderRadius: 10, background: i % 3 === 0 ? "#3b1680" : "#24106a" }} />
        ))}
      </div>
      {/* horizonte magenta */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, height: 120, background: `radial-gradient(ellipse 60% 100% at 62% 50%, ${PI.magenta}88, transparent 70%)`, filter: "blur(8px)" }} />
      {/* hoja de cálculo en perspectiva */}
      <div style={{ position: "absolute", left: -400, top: 420, width: 2080, height: 900, perspective: 700, perspectiveOrigin: "62% 0%" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "rotateX(68deg)",
            transformOrigin: "50% 0%",
            backgroundImage: `linear-gradient(${PI.magenta}66 2px, transparent 2px), linear-gradient(90deg, ${PI.magenta}55 2px, transparent 2px)`,
            backgroundSize: `${CW}px ${CH}px`,
          }}
        >
          {celdas.map((c, i) => (
            <div key={i} style={{ position: "absolute", left: c.c * CW * 1.2 + 2, top: c.f * CH + 2, width: CW - 2, height: CH - 2, background: c.col, opacity: c.o * 0.42 }} />
          ))}
          {/* fila de encabezado */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: CH, background: `${PI.amarillo}30` }} />
        </div>
      </div>
      {/* lado izquierdo más oscuro para el texto + viñeta */}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(11,5,38,0.92) 0%, rgba(11,5,38,0.6) 36%, rgba(11,5,38,0) 58%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 60% 45%, transparent 60%, rgba(0,0,0,0.55) 100%)" }} />
      {children}
    </AbsoluteFill>
  );
};

/** Chip de la serie: amarillo con cuadro magenta, sin brillo. */
export const ChipSerie: React.FC<{ texto?: string }> = ({ texto = "PANDAS INTERMEDIO" }) => (
  <div style={{ position: "absolute", left: 56, top: 42, display: "flex", alignItems: "center", background: PI.amarillo, borderRadius: 10, padding: "8px 18px 8px 10px", gap: 12, boxShadow: "0 6px 0 rgba(0,0,0,0.45)" }}>
    <div style={{ width: 22, height: 22, borderRadius: 4, background: PI.magenta }} />
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: PI.indigo, letterSpacing: 1 }}>{texto}</div>
  </div>
);

/** Texto gigante «calcomanía»: degradado amarillo → magenta, contorno índigo grueso y sombra sólida. */
export const TextoCalco: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ position: "absolute", filter: `drop-shadow(${size * 0.03}px ${size * 0.04}px 0 #05021a)`, ...style }}>
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: -size * 0.02,
        background: `linear-gradient(180deg, ${PI.amarillo} 15%, #ff7a3d 55%, ${PI.magenta} 90%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextStroke: `${Math.max(4, size * 0.022)}px ${PI.indigo}`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </div>
);

/** Frase blanca recta, cada línea sobre una barra de marcador magenta. */
export const FraseMarcador: React.FC<{ lineas: string[]; size?: number; style?: React.CSSProperties }> = ({ lineas, size = 70, style }) => (
  <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: size * 0.14, ...style }}>
    {lineas.map((l) => (
      <div key={l} style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: PI.blanco, background: PI.magenta, padding: `0 ${size * 0.18}px`, transform: "skewX(-6deg)", boxShadow: `${size * 0.06}px ${size * 0.08}px 0 #05021a` }}>
        {l}
      </div>
    ))}
  </div>
);

/** Pie de foto con el dato real. */
export const PieDato: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 60, top: 668, display: "flex", alignItems: "center", gap: 10, fontFamily: FONT, fontWeight: 600, fontSize: 21, color: "#e9e4ff" }}>
    <div style={{ width: 10, height: 10, borderRadius: 2, background: PI.amarillo }} />
    {children}
  </div>
);

export type Ficha = { color: string; Icono: LucideIcon; etiqueta: string };

/**
 * El logo de pandas en su tarjeta blanca arriba y las fichas de los temas colgando como un árbol
 * (líneas en ángulo recto, como un groupby): logo → tronco → rama → una ficha por tema.
 */
export const ArbolTemas: React.FC<{ fichas: Ficha[]; cx?: number; x0?: number; x1?: number; yLogo?: number; yFicha?: number }> = ({ fichas, cx = 915, x0 = 640, x1 = 1190, yLogo = 70, yFicha = 470 }) => {
  const n = fichas.length;
  const xs = fichas.map((_, i) => (n === 1 ? cx : x0 + ((x1 - x0) * i) / (n - 1)));
  const T = 112; // lado de la ficha
  const ramaY = yFicha - 48;
  const logoAlto = 230;
  return (
    <>
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <line x1={cx} y1={yLogo + logoAlto} x2={cx} y2={ramaY} stroke={PI.amarillo} strokeWidth={5} />
        <line x1={xs[0]} y1={ramaY} x2={xs[n - 1]} y2={ramaY} stroke={PI.amarillo} strokeWidth={5} strokeLinecap="round" />
        {xs.map((x, i) => (
          <g key={i}>
            <line x1={x} y1={ramaY} x2={x} y2={yFicha} stroke={PI.amarillo} strokeWidth={5} />
            <circle cx={x} cy={ramaY} r={8} fill={PI.magenta} stroke={PI.amarillo} strokeWidth={3} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: cx - 115, top: yLogo, width: 230, height: logoAlto, background: "#fff", borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "8px 10px 0 #05021a" }}>
        <LogoPandasSvg alto={168} />
      </div>
      {fichas.map((f, i) => (
        <div key={f.etiqueta} style={{ position: "absolute", left: xs[i] - T / 2, top: yFicha, width: T }}>
          <div style={{ width: T, height: T, borderRadius: 22, background: f.color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "6px 8px 0 #05021a", border: `4px solid ${PI.indigo}`, boxSizing: "border-box" }}>
            <f.Icono size={T * 0.5} color={PI.indigo} strokeWidth={2.4} />
          </div>
          <div style={{ position: "absolute", left: "50%", top: T + 12, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 800, fontSize: 17, color: PI.blanco, textShadow: "0 3px 0 #05021a", letterSpacing: 0.5 }}>{f.etiqueta}</div>
        </div>
      ))}
    </>
  );
};

/** Nota de mono pequeña (por si se necesita una cifra junto al texto). */
export const MonoPI: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", fontFamily: MONO, fontSize: 20, color: "#e9e4ff", ...style }}>{children}</div>
);
