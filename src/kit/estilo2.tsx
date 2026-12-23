import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "./kit";
import { C, FONT, MONO } from "./theme";

// ESTILO 2 (aprobado por el dueño, desde Pandas intermedio 2): fondo de rejilla en perspectiva, subtítulos karaoke,
// títulos cinéticos, anotaciones con flecha y tecla Shift+Enter. Un guion lo activa con "estilo": 2.
// Regla del dueño: NADA de contadores (ni cuenta regresiva ni números que cuentan hacia arriba): incomodan.

// ---------------------------------------------------------------- Fondo
const Grano: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="grano2">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 50} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grano2)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Rejilla en perspectiva: un piso de datos que avanza hacia la cámara, con brillo del acento en el horizonte. */
export const FondoRejilla: React.FC<{ acento?: string }> = ({ acento = C.blue }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #070a18 0%, #0d1236 52%, #0a0e22 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, height: 260, background: `radial-gradient(ellipse 60% 100% at 50% 50%, ${acento}55, transparent 70%)`, filter: "blur(30px)" }} />
      <div style={{ position: "absolute", left: -1200, right: -1200, top: 560, height: 1400, transform: "perspective(500px) rotateX(72deg)", transformOrigin: "50% 0%" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(${C.blue}55 2px, transparent 2px), linear-gradient(90deg, ${C.blue}55 2px, transparent 2px)`,
            backgroundSize: "120px 120px",
            backgroundPosition: `0px ${(f * 2) % 120}px`,
            maskImage: "linear-gradient(180deg, transparent 0%, #000 40%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 40%)",
          }}
        />
      </div>
      <Grano />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 55%, #000a 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Subtítulos karaoke
/** ¿La palabra es código? (`df.dropna()`, `subset=`, `'sex'`, `isna().sum()`…) */
export const esCodigo = (p: string) => {
  const x = p.replace(/[,;:?!¿¡…]+$/, "").replace(/\.$/, "");
  return /[()[\]_='"]|\w\.\w/.test(x);
};

/**
 * Un trozo de subtítulo con karaoke: `progreso` (0–1) dice cuánto del trozo ya dijo Alex.
 * La palabra que suena va en amarillo; lo dicho en blanco; lo que falta, atenuado. El código va en verde, en mono.
 */
export const SubtituloKaraoke: React.FC<{ texto: string; progreso: number }> = ({ texto, progreso }) => {
  const pal = texto.split(/\s+/).filter(Boolean);
  const total = pal.reduce((s, p) => s + p.length + 1, 0);
  let acc = 0;
  let activa = pal.length - 1;
  for (let i = 0; i < pal.length; i++) {
    acc += pal[i].length + 1;
    if (progreso * 1.08 < acc / total) {
      activa = i;
      break;
    }
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 1500, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 14px", fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.25 }}>
        {pal.map((p, i) => {
          const cod = esCodigo(p);
          const on = i === activa;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: cod ? C.green : on ? C.yellow : "#fff",
                opacity: i <= activa ? 1 : 0.55,
                fontFamily: cod ? MONO : FONT,
                fontSize: cod ? 42 : 46,
                background: cod ? "#0b1026dd" : "transparent",
                padding: cod ? "0 12px" : 0,
                borderRadius: 10,
                transform: `scale(${on ? 1.08 : 1})`,
                WebkitTextStroke: cod ? "0" : "8px #000",
                paintOrder: "stroke fill",
              }}
            >
              {p}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Título cinético
/** Título que entra palabra por palabra desde abajo (con máscara); `clave` va en amarillo. */
export const TituloCinetico: React.FC<{ texto: string; clave?: string; at?: number; size?: number }> = ({ texto, clave, at = 0, size = 64 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: size * 0.28, fontFamily: FONT, fontWeight: 900, fontSize: size }}>
      {texto.split(" ").map((p, i) => {
        const s = spring({ frame: f - at - i * 4, fps, config: { damping: 14, stiffness: 140 } });
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
            <div style={{ transform: `translateY(${(1 - s) * 90}%)`, color: clave && p.replace(/[¿?¡!.,]/g, "") === clave ? C.yellow : C.ink }}>{p}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- Señalamiento
/**
 * Anotación: flecha que se dibuja hacia la izquierda (hacia la parte del código en x, y) y globo a su derecha.
 * Visible de `de` a `a`. Reserva su lugar: colócala donde no tape otra cosa.
 */
export const Anotacion: React.FC<{ de: number; a: number; texto: string; x: number; y: number; color?: string }> = ({ de, a, texto, x, y, color = C.coral }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < de || f > a + 12) return null;
  const s = spring({ frame: f - de - 8, fps, config: { damping: 12 } });
  const sal = interpolate(f, [a, a + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const d = interpolate(f, [de, de + 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y - 30, opacity: sal, display: "flex", alignItems: "center" }}>
      <svg width={110} height={60}>
        <path d="M100 30 H14" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - d)} />
        <path d="M30 14 L10 30 L30 46" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={d} />
      </svg>
      <div style={{ transform: `scale(${Math.max(0, s)})`, transformOrigin: "0% 50%", background: color, color: "#1a0d10", fontFamily: FONT, fontWeight: 800, fontSize: 32, padding: "12px 22px", borderRadius: 18, whiteSpace: "nowrap", boxShadow: "0 14px 40px #0008" }}>
        {texto}
      </div>
      <Sfx src="pop.wav" at={de} volume={0.3} />
    </div>
  );
};

/** Teclas Shift + Enter que se presionan en `at` (cuando la celda se ejecuta). */
export const TeclaEjecutar: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at - 18) return <div style={{ height: 78 }} />;
  const ap = spring({ frame: f - (at - 18), fps, config: { damping: 14 } });
  const presion = interpolate(f, [at - 3, at, at + 5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = (t: string, w: number) => (
    <div style={{ width: w, height: 70, borderRadius: 14, background: "#232c5e", borderBottom: `${8 - presion * 6}px solid #10163a`, transform: `translateY(${presion * 6}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.ink }}>
      {t}
    </div>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, height: 78, opacity: ap, transform: `translateY(${(1 - ap) * 20}px)` }}>
      {k("Shift", 130)}
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.dim }}>+</span>
      {k("Enter ⏎", 170)}
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.green, marginLeft: 8 }}>ejecutar</span>
    </div>
  );
};
