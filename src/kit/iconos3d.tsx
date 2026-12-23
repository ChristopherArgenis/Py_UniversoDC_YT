import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Iconos 3D para miniaturas, al estilo «3D icon» (plástico suave y brillante, bordes redondeados, luz de estudio),
// inspirado en el look de samyost1/3dicon (MIT) pero modelado aquí con Three.js: gratis, local, sin APIs de pago.

const Estudio: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
  }, [gl, scene]);
  return null;
};

/** Lienzo transparente con luz de estudio para un icono 3D. */
export const Icono3D: React.FC<{ ancho: number; alto: number; pos?: [number, number, number]; mira?: [number, number, number]; fov?: number; children: React.ReactNode }> = ({
  ancho,
  alto,
  pos = [0, 0.6, 8],
  mira = [0, 0, 0],
  fov = 30,
  children,
}) => (
  <ThreeCanvas width={ancho} height={alto} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} dpr={1} camera={{ fov, near: 0.1, far: 100, position: pos }} onCreated={({ camera }) => camera.lookAt(...mira)}>
    <Estudio />
    <ambientLight intensity={0.25} />
    <directionalLight position={[4, 6, 5]} intensity={2.2} />
    <directionalLight position={[-5, 2, -3]} intensity={1.2} color="#ff7ac6" />
    {children}
  </ThreeCanvas>
);

/** Material de plástico brillante (clearcoat), el acabado típico de los iconos 3D. */
export const plastico = (color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15, ...opts });

const caja = (w: number, h: number, d: number, r = 0.12) => new RoundedBoxGeometry(w, h, d, 4, r);

/** Muro de bloques (filas × columnas) con huecos que brillan en morado: la tabla con NaN. */
export const MuroIcono: React.FC<{ filas: number; cols: number; huecos: Set<string>; lado?: number; color?: string; brillo?: string }> = ({
  filas,
  cols,
  huecos,
  lado = 0.62,
  color = "#3e57c9",
  brillo = "#c792ea",
}) => {
  const geo = useMemo(() => caja(lado * 0.9, lado * 0.9, lado * 0.9, lado * 0.16), [lado]);
  const mat = useMemo(() => plastico(color), [color]);
  const matH = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a3fd1", emissive: brillo, emissiveIntensity: 0.7, roughness: 0.35 }), [brillo]);
  const geoH = useMemo(() => caja(lado * 0.5, lado * 0.5, lado * 0.5, lado * 0.1), [lado]);
  const out: React.ReactNode[] = [];
  for (let r = 0; r < filas; r++)
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * lado;
      const y = ((filas - 1) / 2 - r) * lado;
      const h = huecos.has(`${r},${c}`);
      out.push(<mesh key={`${r},${c}`} geometry={h ? geoH : geo} material={h ? matH : mat} position={[x, y, h ? -0.1 : 0]} />);
    }
  return <group>{out}</group>;
};

/** Lupa: aro amarillo, cristal translúcido y mango coral. */
export const LupaIcono: React.FC<{ pos?: [number, number, number]; esc?: number; rot?: number }> = ({ pos = [0, 0, 0], esc = 1, rot = -0.6 }) => {
  const aro = useMemo(() => plastico("#ffd166"), []);
  const vidrio = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#cfe3ff", roughness: 0.05, transmission: 0.85, thickness: 0.4, transparent: true, opacity: 0.55, clearcoat: 1 }), []);
  const mango = useMemo(() => plastico("#ff6b6b"), []);
  return (
    <group position={pos} scale={esc} rotation={[0.25, -0.35, rot]}>
      <mesh material={aro}>
        <torusGeometry args={[1, 0.2, 32, 96]} />
      </mesh>
      <mesh material={vidrio} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.08, 64]} />
      </mesh>
      <mesh material={aro} position={[0, -1.32, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.3, 32]} />
      </mesh>
      <mesh material={mango} position={[0, -2.05, 0]}>
        <capsuleGeometry args={[0.22, 1.1, 8, 24]} />
      </mesh>
    </group>
  );
};

/** Balanza desequilibrada con dos platos (dos resultados distintos). */
export const BalanzaIcono: React.FC<{ pos?: [number, number, number]; esc?: number; incl?: number; colorA?: string; colorB?: string }> = ({
  pos = [0, 0, 0],
  esc = 1,
  incl = 0.16,
  colorA = "#c792ea",
  colorB = "#5b8cff",
}) => {
  const oro = useMemo(() => plastico("#ffd166"), []);
  const a = useMemo(() => plastico(colorA), [colorA]);
  const b = useMemo(() => plastico(colorB), [colorB]);
  const brazo = 1.9;
  const extremo = (lado: number) => new THREE.Vector3(lado * brazo * Math.cos(incl), -lado * brazo * Math.sin(incl) + 1.55, 0);
  const plato = (lado: number, mat: THREE.Material) => {
    const p = extremo(lado);
    return (
      <group key={lado}>
        <mesh material={oro} position={[p.x, p.y - 0.55, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 1.1, 12]} />
        </mesh>
        <mesh material={mat} position={[p.x, p.y - 1.15, 0]}>
          <cylinderGeometry args={[0.85, 0.6, 0.22, 48]} />
        </mesh>
        <mesh material={oro} position={[p.x, p.y, 0]}>
          <sphereGeometry args={[0.12, 24, 16]} />
        </mesh>
      </group>
    );
  };
  return (
    <group position={pos} scale={esc} rotation={[0.18, -0.3, 0]}>
      <mesh material={oro} position={[0, -1.25, 0]}>
        <cylinderGeometry args={[0.95, 1.15, 0.32, 48]} />
      </mesh>
      <mesh material={oro} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.13, 0.17, 2.9, 24]} />
      </mesh>
      <mesh material={oro} position={[0, 1.55, 0]} rotation={[0, 0, -incl]}>
        <boxGeometry args={[brazo * 2.1, 0.16, 0.2]} />
      </mesh>
      <mesh material={oro} position={[0, 1.75, 0]}>
        <sphereGeometry args={[0.22, 24, 16]} />
      </mesh>
      {plato(-1, a)}
      {plato(1, b)}
    </group>
  );
};

/** Bote de basura con tapa abierta y bloques que caen dentro (filas que se borran). */
export const PapeleraIcono: React.FC<{ pos?: [number, number, number]; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => {
  const cuerpo = useMemo(() => plastico("#ff6b6b"), []);
  const tapa = useMemo(() => plastico("#ff8e8e"), []);
  const bloque = useMemo(() => plastico("#c792ea"), []);
  const geoB = useMemo(() => caja(0.62, 0.62, 0.62, 0.12), []);
  return (
    <group position={pos} scale={esc} rotation={[0.2, -0.45, 0]}>
      <mesh material={cuerpo}>
        <cylinderGeometry args={[1.05, 0.82, 2.2, 48, 1, true]} />
      </mesh>
      <mesh material={cuerpo} position={[0, -1.1, 0]}>
        <cylinderGeometry args={[0.82, 0.82, 0.06, 48]} />
      </mesh>
      <mesh material={tapa} position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.09, 16, 64]} />
      </mesh>
      {[-0.45, 0, 0.45].map((x) => (
        <mesh key={x} material={tapa} position={[x * 1.6, -0.05, 0.98 - Math.abs(x) * 0.35]} rotation={[0.12, x * 0.9, 0]}>
          <boxGeometry args={[0.12, 1.6, 0.08]} />
        </mesh>
      ))}
      <group position={[-1.05, 1.55, -0.2]} rotation={[0, 0, 0.9]}>
        <mesh material={tapa}>
          <cylinderGeometry args={[1.12, 1.12, 0.2, 48]} />
        </mesh>
        <mesh material={cuerpo} position={[0, 0.2, 0]}>
          <capsuleGeometry args={[0.12, 0.5, 6, 16]} />
        </mesh>
      </group>
      <mesh geometry={geoB} material={bloque} position={[0.25, 1.65, 0.1]} rotation={[0.5, 0.4, 0.3]} />
      <mesh geometry={geoB} material={bloque} position={[0.75, 2.55, -0.1]} rotation={[0.2, 0.9, 0.6]} />
      <mesh geometry={geoB} material={bloque} position={[0.05, 3.3, 0.2]} rotation={[0.8, 0.2, 0.1]} />
    </group>
  );
};
