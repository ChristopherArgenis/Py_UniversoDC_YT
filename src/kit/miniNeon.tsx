import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { LucideIcon } from "lucide-react";
import { FONT, MONO } from "./theme";

// Miniaturas «neón» (estilo aprobado por el dueño a partir de una referencia): fondo de ciudad nocturna con bruma
// azul verdosa, partículas y red de datos; texto gigante en degradado con resplandor; nodos circulares oscuros con
// aro de neón e icono de línea (Lucide, licencia ISC); píldoras mono; órbita con conectores punteados.
// Todo generado aquí (Three.js + SVG): nada de imágenes de internet.

export const NEON = {
  cian: "#38c8f8",
  amarillo: "#ffd166",
  morado: "#c4a1ff",
  rojo: "#ff6b6b",
  verde: "#4ade80",
  fondo: "#071018",
};

/** Generador pseudoaleatorio con semilla (mismo fondo en cada render). */
const rnd = (semilla: number) => {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

const VS = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
attribute float aId;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position; vId = aId;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS = /* glsl */ `
uniform vec3 uNiebla; uniform float uDens;
varying vec3 vWp; varying vec3 vN; varying vec3 vL; varying float vId;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 n = normalize(vN);
  vec3 col = vec3(0.025, 0.05, 0.07) + vec3(0.02, 0.06, 0.08) * max(n.x, 0.0);
  if (abs(n.y) < 0.5) {
    vec2 uv = vec2((abs(n.x) > 0.5 ? vWp.z : vWp.x) * 1.1, vWp.y * 1.4);
    vec2 c = fract(uv); vec2 id = floor(uv);
    float ventana = step(0.25, c.x) * step(c.x, 0.75) * step(0.3, c.y) * step(c.y, 0.7);
    float r = h(id + vId * 13.1);
    float on = step(0.62, r);
    vec3 tono = r > 0.97 ? vec3(1.0, 0.55, 0.45) : mix(vec3(0.35, 0.85, 1.0), vec3(0.85, 0.95, 1.0), h(id * 3.1));
    col += ventana * on * tono * (0.55 + 0.6 * h(id * 7.7));
  }
  // canto superior encendido en algunas torres
  col += step(0.5, n.y) * vec3(0.1, 0.35, 0.45) * step(0.8, fract(vId * 0.618));
  float d = length(vWp - cameraPosition);
  float f = 1.0 - exp(-d * uDens);
  // la bruma sube con la altura: abajo más densa
  f = clamp(f + 0.25 * (1.0 - smoothstep(0.0, 40.0, vWp.y)), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, uNiebla, f), 1.0);
}`;

const Ciudad: React.FC<{ ancho: number; alto: number }> = ({ ancho, alto }) => {
  const { gl, scene, camera } = useThree();
  useMemo(() => {
    const r = rnd(7);
    scene.background = new THREE.Color("#16404d");
    const niebla = new THREE.Color("#1a4756");
    const N = 520;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const ids = new Float32Array(N).map((_, i) => i);
    geo.setAttribute("aId", new THREE.InstancedBufferAttribute(ids, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uNiebla: { value: niebla }, uDens: { value: 0.0085 } } });
    const torres = new THREE.InstancedMesh(geo, mat, N);
    const m = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const z = -45 - r() * 260;
      const x = (r() - 0.5) * (60 + (-z) * 1.4);
      const lado = 3 + r() * 6;
      const alto = 6 + Math.pow(r(), 2.2) * 70 * (1 - Math.min(1, Math.abs(x) / 160));
      m.makeScale(lado, alto, lado * (0.7 + r() * 0.6)).setPosition(x, 0, z);
      torres.setMatrixAt(i, m);
    }
    // una torre esbelta al centro con su antena (como eje visual)
    m.makeScale(5, 120, 5).setPosition(-6, 0, -70);
    torres.setMatrixAt(0, m);
    torres.frustumCulled = false;
    scene.add(torres);
    // antena luminosa
    const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 60, 8), new THREE.MeshBasicMaterial({ color: "#7fe3ff" }));
    antena.position.set(-6, 150, -70);
    scene.add(antena);
    // partículas de datos: nube que sube sobre la torre central
    const P = 2600;
    const pos = new Float32Array(P * 3);
    for (let i = 0; i < P; i++) {
      const a = r() * Math.PI * 2;
      const rad = Math.pow(r(), 0.6) * 55;
      pos[i * 3] = -6 + Math.cos(a) * rad + (r() - 0.5) * 20;
      pos[i * 3 + 1] = 70 + r() * 110;
      pos[i * 3 + 2] = -90 + Math.sin(a) * rad * 0.5;
    }
    const gP = new THREE.BufferGeometry();
    gP.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const puntos = new THREE.Points(gP, new THREE.PointsMaterial({ color: "#9fdcf0", size: 0.55, transparent: true, opacity: 0.55, depthWrite: false }));
    scene.add(puntos);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 55;
    cam.aspect = ancho / alto;
    cam.position.set(0, 4, 40);
    cam.lookAt(0, 30, -60);
    cam.updateProjectionMatrix();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
  }, [gl, scene, camera, ancho, alto]);
  return null;
};

/** Red de puntos y líneas (constelación de datos) en SVG. */
const Red: React.FC<{ ancho: number; alto: number; semilla?: number }> = ({ ancho, alto, semilla = 3 }) => {
  const { pts, lin } = useMemo(() => {
    const r = rnd(semilla);
    const pts = Array.from({ length: 70 }, () => [ancho * (0.42 + r() * 0.58), alto * r() * 0.75] as [number, number]);
    const lin: [number, number, number, number][] = [];
    pts.forEach(([x, y], i) =>
      pts.forEach(([x2, y2], j) => {
        if (j > i && Math.hypot(x - x2, y - y2) < 120) lin.push([x, y, x2, y2]);
      })
    );
    return { pts, lin };
  }, [ancho, alto, semilla]);
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0 }}>
      {lin.map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#5fb8d6" strokeOpacity={0.16} strokeWidth={1} />
      ))}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.8} fill="#8fd6ee" fillOpacity={0.5} />
      ))}
    </svg>
  );
};

/** Fondo completo: ciudad 3D desenfocada + red + lluvia digital tenue + líneas de barrido + viñeta. */
export const FondoNeon: React.FC<{ ancho?: number; alto?: number; children: React.ReactNode }> = ({ ancho = 1280, alto = 720, children }) => {
  const lluvia = useMemo(() => {
    const r = rnd(11);
    return Array.from({ length: 46 }, () => ({ x: ancho * (0.45 + r() * 0.55), y: r() * alto * 0.6, h: 40 + r() * 140, o: 0.05 + r() * 0.12 }));
  }, [ancho, alto]);
  return (
    <AbsoluteFill style={{ background: NEON.fondo, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, filter: "blur(1.6px) saturate(1.1)" }}>
        <ThreeCanvas width={ancho} height={alto} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1} camera={{ fov: 55, near: 0.5, far: 1200, position: [0, 4, 40] }}>
          <Ciudad ancho={ancho} alto={alto} />
        </ThreeCanvas>
      </div>
      <Red ancho={ancho} alto={alto} />
      {lluvia.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l.x, top: l.y, width: 2, height: l.h, background: `linear-gradient(transparent, rgba(140,230,255,${l.o}))` }} />
      ))}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.13) 0px, rgba(0,0,0,0.13) 1px, transparent 1px, transparent 3px)" }} />
      {/* oscurece la izquierda para el texto y los bordes (viñeta) */}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,9,14,0.88) 0%, rgba(4,9,14,0.55) 36%, rgba(4,9,14,0.05) 60%, rgba(4,9,14,0.25) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 60% 45%, transparent 60%, rgba(0,0,0,0.55) 100%)" }} />
      {children}
    </AbsoluteFill>
  );
};

/** Texto gigante en degradado blanco → cian con resplandor. */
export const TextoGigante: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties; de?: string; a?: string }> = ({ children, size, style, de = "#f2fbff", a = NEON.cian }) => (
  <div style={{ position: "absolute", filter: `drop-shadow(0 0 18px ${a}99) drop-shadow(0 0 46px ${a}55)`, ...style }}>
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: -size * 0.02,
        background: `linear-gradient(180deg, ${de} 8%, ${a} 92%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  </div>
);

/** Frase amarilla gruesa e inclinada (el gancho). */
export const FraseNeon: React.FC<{ children: React.ReactNode; size?: number; color?: string; rot?: number; style?: React.CSSProperties }> = ({ children, size = 76, color = NEON.amarillo, rot = -5, style }) => (
  <div
    style={{
      position: "absolute",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.0,
      color,
      transform: `rotate(${rot}deg)`,
      transformOrigin: "left center",
      textShadow: `0 6px 0 rgba(0,0,0,0.55), 0 0 28px ${color}55`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Píldora con letra mono (chip de serie o etiqueta de nodo). */
export const Pildora: React.FC<{ children: React.ReactNode; color: string; size?: number; brillo?: boolean; style?: React.CSSProperties }> = ({ children, color, size = 18, brillo = false, style }) => (
  <div
    style={{
      display: "inline-block",
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: size * 0.06,
      color: "#06121a",
      background: color,
      padding: `${size * 0.28}px ${size * 0.9}px`,
      borderRadius: size * 0.45,
      whiteSpace: "nowrap",
      boxShadow: brillo ? `0 0 22px ${color}aa, 0 0 6px ${color}` : "0 4px 10px rgba(0,0,0,0.4)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Nodo: disco oscuro con aro de neón e icono de línea; etiqueta arriba o abajo. */
export const NodoNeon: React.FC<{ x: number; y: number; d?: number; color: string; Icono: LucideIcon; etiqueta: string; abajo?: boolean }> = ({ x, y, d = 118, color, Icono, etiqueta, abajo = false }) => (
  <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d }}>
    <div
      style={{
        width: d,
        height: d,
        borderRadius: "50%",
        background: "radial-gradient(circle at 50% 35%, #182532 0%, #0b131c 70%)",
        border: `${d * 0.045}px solid ${color}`,
        boxShadow: `0 0 26px ${color}88, inset 0 0 22px ${color}33`,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icono size={d * 0.46} color={color} strokeWidth={1.7} />
    </div>
    <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", [abajo ? "top" : "bottom"]: d + 10 }}>
      <Pildora color={color}>{etiqueta}</Pildora>
    </div>
  </div>
);

/** Órbita circular tenue con conectores punteados del centro a cada nodo. */
export const Orbita: React.FC<{ cx: number; cy: number; r: number; nodos: { x: number; y: number; color: string }[] }> = ({ cx, cy, r, nodos }) => (
  <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={NEON.cian} strokeOpacity={0.35} strokeWidth={2} />
    <circle cx={cx} cy={cy} r={r * 1.18} fill="none" stroke={NEON.cian} strokeOpacity={0.1} strokeWidth={1} />
    {nodos.map((n, i) => (
      <line key={i} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke={n.color} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="5 7" />
    ))}
  </svg>
);

/** Nodo central: disco blanco con el logo (pandas va a color solo sobre blanco) y aro de neón. */
export const NodoCentral: React.FC<{ x: number; y: number; d?: number; color?: string; children: React.ReactNode }> = ({ x, y, d = 170, color = NEON.cian, children }) => (
  <div
    style={{
      position: "absolute",
      left: x - d / 2,
      top: y - d / 2,
      width: d,
      height: d,
      borderRadius: "50%",
      background: "#ffffff",
      border: `${d * 0.04}px solid ${color}`,
      boxShadow: `0 0 34px ${color}aa, 0 0 80px ${color}44`,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);
