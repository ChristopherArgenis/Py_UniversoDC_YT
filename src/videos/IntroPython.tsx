import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import datos from "../datos/intro-python.json";
import { C, FONT, HANDLE } from "../kit/theme";

// Intro 3D: dos serpientes llegan nadando y se enroscan hasta formar el logo de Python.
// · Las serpientes en movimiento son tubos de Three.js que avanzan por su propio rastro (cada punto del cuerpo
//   pasa por donde pasó la cabeza: así se mueve una serpiente de verdad). Su ruta final es la «columna
//   vertebral» de cada serpiente del logo oficial (scripts/logo_python.py comprueba que el tubo quepa dentro).
// · Al llegar, el logo hecho con Sculta (public/intro/python-logo.glb) se «infla» alrededor del tubo hasta su
//   grosor final y el tubo queda escondido dentro; luego se abren los ojos.
// Todo sale de useCurrentFrame() (ver .claude/skills/threejs-remotion).

export const INTRO_PY_FRAMES = 210;

const GROSOR = 2 * datos.r;
const PROF = datos.prof;
const AZUL = datos.colores.azul;
const AMARILLO = datos.colores.amarilla;

const LLEGA = 104; // frame en que las dos ya están en su lugar
const CRECE = 18; // frames que tarda el logo en inflarse alrededor del tubo
const CAMBIO = LLEGA + CRECE; // desde aquí solo queda el modelo de Sculta
const OJOS = CAMBIO + 2;
const TEXTO = CAMBIO + 14;
const RETRASO_AMARILLA = 6;

type Ruta = { pts: THREE.Vector3[]; s: number[]; aprox: number; largo: number };

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Ruta completa de una serpiente: una aproximación ondulada (de fuera de cuadro hasta la cola del logo)
 * y luego la línea central del logo. `s` = longitud acumulada.
 */
function construirRuta(centro: number[][], fase: number): Ruta {
  const P = centro.map(([x, y]) => new THREE.Vector3(x, y, 0));
  let largo = 0;
  for (let i = 1; i < P.length; i++) largo += P[i].distanceTo(P[i - 1]);
  const aprox = largo + 4.2;
  const rumbo = P[1].clone().sub(P[0]).normalize();
  const lado = new THREE.Vector3(-rumbo.y, rumbo.x, 0);
  const pts: THREE.Vector3[] = [];
  const paso = 0.02;
  for (let d = aprox; d > 0; d -= paso) {
    // amplitud que se apaga al llegar a la cola: entra ondulando y termina recta
    const amp = 0.28 * suave(0.25, 1.9, d);
    const onda = Math.sin((d / 1.35) * Math.PI * 2 + fase);
    pts.push(
      P[0]
        .clone()
        .addScaledVector(rumbo, -d)
        .addScaledVector(lado, amp * onda)
        .setZ(amp * 0.55 * Math.cos((d / 1.35) * Math.PI * 2 + fase)),
    );
  }
  // línea central del logo, subdividida para que el paso sea parejo
  for (let i = 0; i < P.length - 1; i++) {
    const n = Math.max(1, Math.round(P[i].distanceTo(P[i + 1]) / paso));
    for (let k = 0; k < n; k++) pts.push(P[i].clone().lerp(P[i + 1], k / n));
  }
  pts.push(P[P.length - 1].clone());
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, s, aprox: s[s.length - 1] - largo, largo };
}

/** Punto de la ruta en la longitud `d` (interpolando). */
function puntoEn(r: Ruta, d: number) {
  const { s, pts } = r;
  if (d <= 0) return pts[0].clone();
  if (d >= s[s.length - 1]) return pts[pts.length - 1].clone();
  let lo = 0;
  let hi = s.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (s[m] <= d) lo = m;
    else hi = m;
  }
  const t = (d - s[lo]) / (s[hi] - s[lo]);
  return pts[lo].clone().lerp(pts[hi], t);
}

const Serpiente: React.FC<{ ruta: Ruta; color: string; retraso: number }> = ({ ruta, color, retraso }) => {
  const frame = useCurrentFrame();
  // la cabeza arranca ya dentro del cuadro (cuadro 0 lleno) y frena al llegar
  const total = ruta.aprox + ruta.largo;
  const inicio = ruta.aprox - 1.2;
  const cabeza = interpolate(frame - retraso, [0, LLEGA - retraso], [inicio, total], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.42, 0.05, 0.3, 1),
  });
  const plano = interpolate(frame, [LLEGA, CAMBIO], [1, (PROF * 0.8) / GROSOR], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const { geo, a, b } = useMemo(() => {
    const n = 140;
    const p: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) p.push(puntoEn(ruta, cabeza - ruta.largo + (ruta.largo * i) / n));
    const curva = new THREE.CatmullRomCurve3(p, false, "centripetal");
    return { geo: new THREE.TubeGeometry(curva, 260, GROSOR / 2, 36, false), a: p[0], b: p[n] };
  }, [ruta, cabeza]);
  useEffect(() => () => geo.dispose(), [geo]);

  const mat = <meshStandardMaterial color={color} roughness={0.32} metalness={0.15} />;
  return (
    <group scale={[1, 1, plano]}>
      <mesh geometry={geo}>{mat}</mesh>
      <mesh position={a}>
        <sphereGeometry args={[GROSOR / 2, 36, 24]} />
        {mat}
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[GROSOR / 2, 36, 24]} />
        {mat}
      </mesh>
    </group>
  );
};

/** Modelo final de Sculta (public/intro/python-logo.glb). Sculta exporta Y-arriba: se gira 90° en X. */
const LogoSculta: React.FC<{ ojos: number }> = ({ ojos }) => {
  const [escena, setEscena] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender("Cargando python-logo.glb"));
  useEffect(() => {
    new GLTFLoader().load(
      staticFile("intro/python-logo.glb"),
      (g) => {
        g.scene.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          const color = o.name.startsWith("ojo") ? "#ffffff" : o.name.includes("azul") ? AZUL : AMARILLO;
          o.material = new THREE.MeshStandardMaterial({ color, roughness: o.name.startsWith("ojo") ? 0.2 : 0.32, metalness: 0.15 });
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
    // y soltar el render cuando el modelo ya está en pantalla.
    advance(performance.now());
    const id = requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
    return () => cancelAnimationFrame(id);
  }, [escena, handle, advance]);
  useLayoutEffect(() => {
    escena?.traverse((o) => {
      if (o.name.startsWith("ojo")) o.scale.setScalar(Math.max(0.001, ojos));
    });
  }, [escena, ojos]);
  if (!escena) return null;
  return <primitive object={escena} rotation={[Math.PI / 2, 0, 0]} />;
};

const Camara: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((st) => st.camera);
  const invalidate = useThree((st) => st.invalidate);
  // se acerca y gira de lado a casi de frente; al final, un vaivén muy lento para que se note el 3D
  const k = interpolate(frame, [0, CAMBIO], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ang = interpolate(k, [0, 1], [-28, -6]) + interpolate(frame, [CAMBIO, INTRO_PY_FRAMES], [0, 12], { extrapolateLeft: "clamp" });
  const dist = interpolate(k, [0, 1], [7.8, 6.4]);
  const alto = interpolate(k, [0, 1], [-0.5, -0.9]);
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

/** `antes`: texto antes de «Python» (por defecto «Cursos de», p. ej. «Visualización en» para esa serie). */
export const IntroPython: React.FC<{ antes?: string }> = ({ antes = "Cursos de" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rutaAzul = useMemo(() => construirRuta(datos.azul, 0), []);
  const rutaAmarilla = useMemo(() => construirRuta(datos.amarilla, Math.PI), []);
  const ojos = spring({ frame: frame - OJOS, fps, config: { damping: 9, mass: 0.5 } });
  const texto = spring({ frame: frame - TEXTO, fps, config: { damping: 200 } });
  const infla = interpolate(frame, [LLEGA, CAMBIO], [0.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });
  const halo = interpolate(frame, [LLEGA - 10, CAMBIO + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // brillo que barre el logo justo después del cambio
  const barrido = interpolate(frame, [CAMBIO, CAMBIO + 40], [-6, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.bg2} 0%, ${C.bg} 62%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 40%, rgba(55,118,171,${0.35 * halo}) 0%, rgba(255,212,59,${0.12 * halo}) 22%, transparent 45%)`,
        }}
      />
      <AbsoluteFill style={{ top: -150 }}>
        <ThreeCanvas width={1920} height={1230} style={{ position: "absolute", top: 0, left: 0 }} gl={{ antialias: true, alpha: true }} dpr={1} camera={{ fov: 38, near: 0.1, far: 100 }}>
          <Camara />
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 7]} intensity={2.2} />
          <directionalLight position={[-5, -2, 4]} intensity={0.6} color="#9fc4ff" />
          <pointLight position={[barrido, 1.2, 2.2]} intensity={frame >= CAMBIO ? 6 : 0} distance={6} color="#ffffff" />
          {frame < CAMBIO ? (
            <>
              <Serpiente ruta={rutaAzul} color={AZUL} retraso={0} />
              <Serpiente ruta={rutaAmarilla} color={AMARILLO} retraso={RETRASO_AMARILLA} />
            </>
          ) : null}
          {/* el modelo de Sculta se monta desde el inicio (oculto) para que ya esté cargado al cambiar */}
          <group visible={frame >= LLEGA} scale={[1, 1, infla]}>
            <LogoSculta ojos={ojos} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 96,
            color: C.ink,
            letterSpacing: -1,
            opacity: texto,
            transform: `translateY(${(1 - texto) * 30}px)`,
          }}
        >
          {antes} <span style={{ color: AMARILLO }}>Python</span>
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 40,
            color: C.dim,
            marginTop: 6,
            opacity: interpolate(frame, [TEXTO + 10, TEXTO + 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {HANDLE}
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      <Sequence from={OJOS} layout="none">
        <Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={TEXTO} layout="none">
        <Audio src={staticFile("sfx/ding.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
