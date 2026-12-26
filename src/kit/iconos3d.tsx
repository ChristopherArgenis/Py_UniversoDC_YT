import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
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

/** Calendario de escritorio: hoja blanca con banda coral y aros; el texto de la fecha va encima en HTML. */
export const CalendarioIcono: React.FC<{ pos?: [number, number, number]; esc?: number; rot?: number }> = ({ pos = [0, 0, 0], esc = 1, rot = -0.12 }) => {
  const hoja = useMemo(() => plastico("#f4f6ff", { roughness: 0.45 }), []);
  const banda = useMemo(() => plastico("#ff6b6b"), []);
  const aro = useMemo(() => plastico("#c9cfe8", { metalness: 0.6, roughness: 0.25 }), []);
  return (
    <group position={pos} scale={esc} rotation={[0.05, rot, 0]}>
      <mesh geometry={caja(3.4, 3.4, 0.45, 0.28)} material={hoja} />
      <mesh geometry={caja(3.4, 0.95, 0.5, 0.26)} material={banda} position={[0, 1.24, 0.02]} />
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} material={aro} position={[x, 1.75, 0.05]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.28, 0.07, 16, 40]} />
        </mesh>
      ))}
    </group>
  );
};

/** Reloj de pared marcando una hora (`hora` 0–23, minutos 0). */
export const RelojIcono: React.FC<{ pos?: [number, number, number]; esc?: number; hora?: number }> = ({ pos = [0, 0, 0], esc = 1, hora = 18 }) => {
  const aro = useMemo(() => plastico("#e70488"), []);
  const cara = useMemo(() => plastico("#f4f6ff", { roughness: 0.5 }), []);
  const aguja = useMemo(() => plastico("#150458"), []);
  const marca = useMemo(() => plastico("#3e57c9"), []);
  const aH = -((hora % 12) / 12) * Math.PI * 2;
  return (
    <group position={pos} scale={esc} rotation={[0.12, -0.3, 0]}>
      <mesh material={aro} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2, 2, 0.5, 64]} />
      </mesh>
      <mesh material={cara} position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.75, 1.75, 0.2, 64]} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const grande = i % 3 === 0;
        return <mesh key={i} geometry={caja(grande ? 0.16 : 0.1, grande ? 0.36 : 0.22, 0.08, 0.03)} material={marca} position={[Math.sin(a) * 1.45, Math.cos(a) * 1.45, 0.34]} rotation={[0, 0, -a]} />;
      })}
      <group rotation={[0, 0, aH]} position={[0, 0, 0.38]}>
        <mesh geometry={caja(0.34, 0.95, 0.1, 0.08)} material={aro} position={[0, 0.4, 0]} />
      </group>
      <group position={[0, 0, 0.44]}>
        <mesh geometry={caja(0.13, 1.45, 0.08, 0.05)} material={aguja} position={[0, 0.65, 0]} />
      </group>
      <mesh material={aro} position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 24]} />
      </mesh>
    </group>
  );
};

/** Taxi amarillo de juguete (carrocería redondeada, cabina, ruedas y letrero en el techo). */
export const TaxiIcono: React.FC<{ pos?: [number, number, number]; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => {
  const amarillo = useMemo(() => plastico("#e89a00", { roughness: 0.4, clearcoatRoughness: 0.3 }), []);
  const vidrio = useMemo(() => plastico("#1d2a5e", { roughness: 0.1 }), []);
  const llanta = useMemo(() => plastico("#1b1b24", { roughness: 0.6, clearcoat: 0.3 }), []);
  const rin = useMemo(() => plastico("#c9cfe8", { metalness: 0.5 }), []);
  const letrero = useMemo(() => plastico("#ffffff"), []);
  const faro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff4c2", emissive: "#fff4c2", emissiveIntensity: 1.2 }), []);
  return (
    <group position={pos} scale={esc} rotation={[0.18, -0.6, 0]}>
      <mesh geometry={caja(4, 1, 1.9, 0.35)} material={amarillo} position={[0, 0.2, 0]} />
      <mesh geometry={caja(2.3, 0.95, 1.75, 0.32)} material={amarillo} position={[-0.15, 1.05, 0]} />
      <mesh geometry={caja(2.05, 0.68, 1.8, 0.22)} material={vidrio} position={[-0.15, 1.06, 0]} />
      <mesh geometry={caja(0.9, 0.32, 0.55, 0.1)} material={letrero} position={[-0.15, 1.7, 0]} />
      {[-1.25, 1.25].flatMap((x) =>
        [-0.95, 0.95].map((z) => (
          <group key={`${x},${z}`} position={[x, -0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={llanta}>
              <cylinderGeometry args={[0.45, 0.45, 0.35, 32]} />
            </mesh>
            <mesh material={rin} position={[0, z > 0 ? 0.18 : -0.18, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.04, 24]} />
            </mesh>
          </group>
        ))
      )}
      {[-0.6, 0.6].map((z) => (
        <mesh key={z} geometry={caja(0.08, 0.22, 0.38, 0.06)} material={faro} position={[2.0, 0.35, z]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- Línea «pro» (cerámica, vidrio oscuro y metal)
// Más sobria que el plástico de juguete: blanco cerámico satinado, vidrio oscuro con canto biselado, metal cepillado
// dorado y texto nítido impreso en la superficie (textura de canvas, con perspectiva real).

const ceramica = (color = "#f6f7fb") => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.3 });
const metal = (color = "#e3c27a") => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 1, clearcoat: 0.4 });
const esmalte = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });

/** Textura con texto dibujado en canvas 2D (espera a que carguen las fuentes del video). */
const useTexturaTexto = (w: number, h: number, dibujar: (c: CanvasRenderingContext2D) => void, clave: string) => {
  const { advance } = useThree();
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  const [handle] = React.useState(() => delayRender(`textura ${clave}`));
  React.useEffect(() => {
    document.fonts.ready.then(() => {
      const c = (tex.image as HTMLCanvasElement).getContext("2d")!;
      c.clearRect(0, 0, w, h);
      dibujar(c);
      tex.needsUpdate = true;
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex]);
  return tex;
};

/** Calendario de escritorio refinado: hoja cerámica con la fecha impresa, cabecera de esmalte y aros de metal. */
export const CalendarioPro: React.FC<{
  pos?: [number, number, number];
  esc?: number;
  rot?: [number, number, number];
  dia: string;
  num: string;
  mes: string;
  hora?: string;
  color?: string;
}> = ({ pos = [0, 0, 0], esc = 1, rot = [0.04, -0.32, 0], dia, num, mes, hora, color = "#e70488" }) => {
  const hoja = useMemo(() => ceramica(), []);
  const lomo = useMemo(() => esmalte("#150458"), []);
  const cab = useMemo(() => { const m = esmalte(color); m.color.set(color).convertSRGBToLinear().lerp(new THREE.Color(color), 0.45); return m; }, [color]);
  const aro = useMemo(() => metal(), []);
  const W = 3.2;
  const H = 3.7;
  const tex = useTexturaTexto(
    640,
    560,
    (c) => {
      c.clearRect(0, 0, 640, 560);
      c.textAlign = "center";
      c.fillStyle = "#8a90b0";
      c.font = "800 56px Poppins";
      c.fillText(mes, 320, 88);
      c.fillStyle = "#150458";
      c.font = "900 270px Poppins";
      c.fillText(num, 320, 340);
      if (hora) {
        c.fillStyle = color;
        c.font = "700 74px 'JetBrains Mono'";
        c.fillText(hora, 320, 470);
      }
    },
    `cal-${dia}-${num}-${mes}-${hora}`
  );
  const texCab = useTexturaTexto(
    640,
    180,
    (c) => {
      c.clearRect(0, 0, 640, 180);
      c.textAlign = "center";
      c.fillStyle = "#ffffff";
      c.font = "900 104px Poppins";
      c.fillText(dia, 320, 128);
    },
    `cab-${dia}`
  );
  return (
    <group position={pos} scale={esc} rotation={rot}>
      {/* base trasera (lomo) un poco más grande, para que se vea el canto */}
      <mesh geometry={caja(W + 0.12, H + 0.12, 0.3, 0.16)} material={lomo} position={[0, 0, -0.22]} />
      <mesh geometry={caja(W, H, 0.22, 0.12)} material={hoja} />
      <mesh geometry={caja(W, 0.95, 0.3, 0.12)} material={cab} position={[0, H / 2 - 0.47, 0.04]} />
      {texCab && (
        <mesh position={[0, H / 2 - 0.47, 0.2]}>
          <planeGeometry args={[W * 0.9, (W * 0.9 * 180) / 640]} />
          <meshBasicMaterial map={texCab} transparent toneMapped={false} />
        </mesh>
      )}
      {tex && (
        <mesh position={[0, -0.45, 0.115]}>
          <planeGeometry args={[W * 0.92, (W * 0.92 * 560) / 640]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      )}
      {[-0.95, 0, 0.95].map((x) => (
        <group key={x} position={[x, H / 2 + 0.02, 0.06]}>
          <mesh material={aro} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.24, 0.055, 24, 64]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Celda de datos de vidrio oscuro con un valor de texto impreso y su etiqueta de tipo. */
export const CeldaPro: React.FC<{ pos?: [number, number, number]; esc?: number; rot?: [number, number, number]; valor: string; tipo: string; colorTipo?: string }> = ({
  pos = [0, 0, 0],
  esc = 1,
  rot = [0.04, 0.32, 0],
  valor,
  tipo,
  colorTipo = "#c792ea",
}) => {
  const vidrio = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1b2350", roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.25 }), []);
  const canto = useMemo(() => metal("#c9cfe8"), []);
  const pill = useMemo(() => esmalte(colorTipo), [colorTipo]);
  pill.color.convertSRGBToLinear();
  const W = 3.9;
  const H = 1.9;
  const tex = useTexturaTexto(
    1024,
    300,
    (c) => {
      c.clearRect(0, 0, 1024, 300);
      c.textAlign = "center";
      c.fillStyle = "#b9d0ff";
      c.font = "700 96px 'JetBrains Mono'";
      const [a, b] = valor.split(" ");
      c.fillText(`'${a}`, 512, 128);
      c.fillText(`${b}'`, 512, 250);
    },
    `celda-${valor}`
  );
  const texT = useTexturaTexto(
    300,
    120,
    (c) => {
      c.clearRect(0, 0, 300, 120);
      c.textAlign = "center";
      c.fillStyle = "#1b0b2e";
      c.font = "700 76px 'JetBrains Mono'";
      c.fillText(tipo, 150, 88);
    },
    `tipo-${tipo}`
  );
  return (
    <group position={pos} scale={esc} rotation={rot}>
      <mesh geometry={caja(W + 0.1, H + 0.1, 0.24, 0.16)} material={canto} position={[0, 0, -0.06]} />
      <mesh geometry={caja(W, H, 0.3, 0.14)} material={vidrio} />
      {tex && (
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[W * 0.95, (W * 0.95 * 300) / 1024]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      )}
      <group position={[W / 2 - 0.55, H / 2 + 0.05, 0.22]}>
        <mesh geometry={caja(1.05, 0.48, 0.18, 0.2)} material={pill} />
        {texT && (
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[0.95, 0.38]} />
            <meshBasicMaterial map={texT} transparent toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Flecha gruesa de metal dorado (antes → después). */
export const FlechaPro: React.FC<{ pos?: [number, number, number]; esc?: number }> = ({ pos = [0, 0, 0], esc = 1 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.9, 0.22);
    s.lineTo(0.2, 0.22);
    s.lineTo(0.2, 0.55);
    s.lineTo(0.95, 0);
    s.lineTo(0.2, -0.55);
    s.lineTo(0.2, -0.22);
    s.lineTo(-0.9, -0.22);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 6 });
    g.center();
    return g;
  }, []);
  const mat = useMemo(() => metal("#ffd166"), []);
  return <mesh geometry={geo} material={mat} position={pos} scale={esc} rotation={[0.1, -0.15, 0]} />;
};

/** Embudo de vidrio oscuro con aro de metal: muchos cubos entran arriba y pocos salen (filtrar). */
export const EmbudoPro: React.FC<{ pos?: [number, number, number]; esc?: number; entran?: number; salen?: number }> = ({ pos = [0, 0, 0], esc = 1, entran = 26, salen = 3 }) => {
  const vidrio = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1b2350", roughness: 0.1, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.3, side: THREE.DoubleSide }), []);
  const aro = useMemo(() => metal(), []);
  const cubo = useMemo(() => ceramica("#e9ecf8"), []);
  const verde = useMemo(() => { const m = esmalte("#3ddc84"); m.color.convertSRGBToLinear(); m.emissive = new THREE.Color("#0b6b38"); m.emissiveIntensity = 0.8; return m; }, []);
  const geo = useMemo(() => {
    const p = [new THREE.Vector2(0.32, -2.2), new THREE.Vector2(0.32, -0.9), new THREE.Vector2(0.5, -0.6), new THREE.Vector2(2.3, 1.2), new THREE.Vector2(2.35, 1.3)];
    return new THREE.LatheGeometry(p, 96);
  }, []);
  const gc = useMemo(() => caja(0.42, 0.42, 0.42, 0.08), []);
  // cubos apilados en la boca (posiciones fijas, pseudoaleatorias)
  const arriba = useMemo(() => Array.from({ length: entran }, (_, i) => {
    const a = i * 2.399;
    const r = 0.35 + 1.55 * Math.sqrt((i + 0.5) / entran);
    return { p: [Math.cos(a) * r, 1.05 + (i % 3) * 0.32 + (r < 1 ? -0.25 : 0), Math.sin(a) * r * 0.75] as [number, number, number], rot: [i * 0.7, i * 1.3, i * 0.4] as [number, number, number] };
  }), [entran]);
  return (
    <group position={pos} scale={esc} rotation={[0.28, 0.4, 0]}>
      <mesh geometry={geo} material={vidrio} />
      <mesh material={aro} position={[0, 1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.35, 0.09, 24, 128]} />
      </mesh>
      {arriba.map((c, i) => <mesh key={i} geometry={gc} material={cubo} position={c.p} rotation={c.rot} />)}
      {Array.from({ length: salen }, (_, i) => (
        <mesh key={`s${i}`} geometry={gc} material={verde} position={[0.05 * (i % 2 ? 1 : -1), -2.65 - i * 0.62, 0]} rotation={[i * 0.5, i * 0.9, 0.2]} />
      ))}
    </group>
  );
};
