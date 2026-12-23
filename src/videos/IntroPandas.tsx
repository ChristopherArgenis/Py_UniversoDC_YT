import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import datos from "../datos/intro-pandas.json";
import { FONT, HANDLE } from "../kit/theme";
import { semilla } from "../kit/tres";

// Intro 3D de pandas: una tabla de datos (6 × 4 celdas, como un DataFrame) se desarma y sus celdas vuelan,
// girando, a su lugar en la marca de pandas. Al llegar, el modelo hecho con Sculta (public/intro/pandas-logo.glb,
// scripts/logo_pandas.py) se «infla» alrededor de las celdas y las une en barras sólidas; luego se encienden
// el amarillo y el magenta. Marca oficial a todo color; su guía la pide sobre fondo blanco, por eso esta intro
// es clara (a diferencia del resto del canal). Sin cambiar proporciones ni poner nada encima. Todo sale de useCurrentFrame().

export const INTRO_PD_FRAMES = 210;

const PROF = datos.prof;
const COL = datos.colores as Record<string, string>;
const MAGENTA = COL.magenta;
const AZUL = COL.azul;
const FONDO = "#ffffff";
const FONDO2 = "#eef0f8";

const SALIDA = 14; // primera celda que despega
const RITMO = 1.6; // frames entre celdas
const VUELO = 34; // frames de vuelo de cada celda
const LLEGA = 92;
const CRECE = 18;
const CAMBIO = LLEGA + CRECE;
const ACENTO = CAMBIO + 2;
const TEXTO = CAMBIO + 14;

const LADO = 0.21; // celda de la tabla inicial
const HUECO = 0.05;
const COLS = 6;
const FILAS = 4;

type Celda = {
  desde: [number, number];
  hasta: [number, number];
  w: number;
  h: number;
  color: string;
  orden: number;
  giro: number;
};

function armarCeldas(): Celda[] {
  // destinos: cada barra partida en celdas casi cuadradas (de abajo hacia arriba)
  const destinos: Omit<Celda, "desde" | "orden" | "giro">[] = [];
  for (const b of datos.barras) {
    const ch = b.h / b.celdas;
    for (let j = 0; j < b.celdas; j++) {
      destinos.push({ hasta: [b.cx, b.cy - b.h / 2 + ch * (j + 0.5)], w: b.w * 0.96, h: ch - 0.03, color: COL[b.color] });
    }
  }
  // posiciones en la tabla, revueltas con semilla (siempre las mismas)
  const azar = semilla(2125);
  const lugares = Array.from({ length: COLS * FILAS }, (_, i) => i);
  for (let i = lugares.length - 1; i > 0; i--) {
    const k = Math.floor(azar() * (i + 1));
    [lugares[i], lugares[k]] = [lugares[k], lugares[i]];
  }
  const paso = LADO + HUECO;
  // el orden de salida: columna por columna del logo, de abajo hacia arriba (las barras se «construyen»)
  const porOrden = destinos
    .map((d, i) => ({ d, i }))
    .sort((a, b) => a.d.hasta[0] - b.d.hasta[0] || a.d.hasta[1] - b.d.hasta[1]);
  return porOrden.map(({ d, i }, orden) => {
    const lugar = lugares[i];
    const c = lugar % COLS;
    const f = Math.floor(lugar / COLS);
    return {
      ...d,
      desde: [(c - (COLS - 1) / 2) * paso, ((FILAS - 1) / 2 - f) * paso + 0.05],
      orden,
      giro: azar() < 0.5 ? -1 : 1,
    };
  });
}

const CeldaVoladora: React.FC<{ c: Celda; geo: THREE.BoxGeometry; plano: number }> = ({ c, geo, plano }) => {
  const frame = useCurrentFrame();
  const t0 = SALIDA + c.orden * RITMO;
  const p = interpolate(frame, [t0, t0 + VUELO], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const x = c.desde[0] + (c.hasta[0] - c.desde[0]) * p;
  const y = c.desde[1] + (c.hasta[1] - c.desde[1]) * p;
  const z = 0.9 * Math.sin(Math.PI * p);
  const w = LADO + (c.w - LADO) * p;
  const h = LADO + (c.h - LADO) * p;
  return (
    <mesh geometry={geo} position={[x, y, z]} rotation={[0.35 * Math.sin(Math.PI * p), c.giro * Math.PI * 2 * p, 0]} scale={[w, h, PROF * 0.85 * plano]}>
      <meshStandardMaterial color={c.color} roughness={0.35} metalness={0.1} />
    </mesh>
  );
};

/** Modelo final de Sculta. Sculta exporta Y-arriba: se gira 90° en X. */
const LogoSculta: React.FC<{ acento: number }> = ({ acento }) => {
  const [escena, setEscena] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender("Cargando pandas-logo.glb"));
  useEffect(() => {
    new GLTFLoader().load(
      staticFile("intro/pandas-logo.glb"),
      (g) => {
        g.scene.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          const b = datos.barras.find((x) => x.id === o.name);
          o.material = new THREE.MeshStandardMaterial({ color: COL[b?.color ?? "azul"], roughness: 0.35, metalness: 0.1 });
        });
        setEscena(g.scene);
      },
      undefined,
      (e) => {
        console.error(e);
        continueRender(handle);
      },
    );
  }, [handle]);
  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (!escena) return;
    // @remotion/three solo dibuja al cambiar de frame: tras la carga asíncrona hay que dibujar a mano
    advance(performance.now());
    const id = requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
    return () => cancelAnimationFrame(id);
  }, [escena, handle, advance]);
  useLayoutEffect(() => {
    escena?.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const b = datos.barras.find((x) => x.id === o.name);
      if (!b || b.color === "azul") return;
      const m = o.material as THREE.MeshStandardMaterial;
      m.emissive.set(COL[b.color]);
      m.emissiveIntensity = 0.6 * acento;
    });
  }, [escena, acento]);
  if (!escena) return null;
  return <primitive object={escena} rotation={[Math.PI / 2, 0, 0]} />;
};

const Camara: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((st) => st.camera);
  const invalidate = useThree((st) => st.invalidate);
  const k = interpolate(frame, [0, CAMBIO], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ang = interpolate(k, [0, 1], [-28, -6]) + interpolate(frame, [CAMBIO, INTRO_PD_FRAMES], [0, 12], { extrapolateLeft: "clamp" });
  const dist = interpolate(k, [0, 1], [6.6, 6.4]);
  const alto = interpolate(k, [0, 1], [-0.2, -0.9]);
  useLayoutEffect(() => {
    const r = (ang * Math.PI) / 180;
    camera.position.set(Math.sin(r) * dist, alto, Math.cos(r) * dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, ang, dist, alto]);
  return null;
};

export const IntroPandas: React.FC<{ nivel?: string }> = ({ nivel = "básico" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const celdas = useMemo(armarCeldas, []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const infla = interpolate(frame, [LLEGA, CAMBIO], [0.02, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const plano = interpolate(frame, [LLEGA, CAMBIO], [1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // el amarillo y el magenta se encienden un momento y se quedan con un brillo suave
  const acento = spring({ frame: frame - ACENTO, fps, config: { damping: 8, mass: 0.5 } }) * interpolate(frame, [ACENTO, ACENTO + 30], [1, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const texto = spring({ frame: frame - TEXTO, fps, config: { damping: 200 } });
  const halo = interpolate(frame, [LLEGA - 10, CAMBIO + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barrido = interpolate(frame, [CAMBIO, CAMBIO + 40], [-6, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${FONDO} 0%, ${FONDO2} 70%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 40%, rgba(255,202,0,${0.14 * halo}) 0%, rgba(231,4,136,${0.06 * halo}) 24%, transparent 46%)`,
        }}
      />
      <AbsoluteFill style={{ top: -150 }}>
        <ThreeCanvas width={1920} height={1230} style={{ position: "absolute", top: 0, left: 0 }} gl={{ antialias: true, alpha: true }} dpr={1} camera={{ fov: 38, near: 0.1, far: 100 }}>
          <Camara />
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 4, 7]} intensity={2.0} />
          <directionalLight position={[-5, -2, 4]} intensity={0.6} color="#ffffff" />
          <pointLight position={[barrido, 1.2, 2.2]} intensity={frame >= CAMBIO ? 5 : 0} distance={6} color="#ffffff" />
          {frame < CAMBIO ? celdas.map((c, i) => <CeldaVoladora key={i} c={c} geo={geo} plano={plano} />) : null}
          {/* el modelo de Sculta se monta desde el inicio (oculto) para que ya esté cargado al cambiar */}
          <group visible={frame >= LLEGA} scale={[1, 1, infla]}>
            <LogoSculta acento={acento} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 96,
            color: AZUL,
            letterSpacing: -1,
            opacity: texto,
            transform: `translateY(${(1 - texto) * 30}px)`,
          }}
        >
          Curso de <span style={{ color: AZUL }}>pandas</span> <span style={{ color: MAGENTA }}>{nivel}</span>
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 40,
            color: "#5b5f7a",
            marginTop: 6,
            opacity: interpolate(frame, [TEXTO + 10, TEXTO + 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {HANDLE}
        </div>
      </AbsoluteFill>
      <Sequence from={SALIDA} layout="none">
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={ACENTO} layout="none">
        <Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={TEXTO} layout="none">
        <Audio src={staticFile("sfx/ding.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
