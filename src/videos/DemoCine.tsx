import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { semilla, texturaTexto } from "../kit/tres";
import { C, FONT, MONO } from "../kit/theme";

// Demo de 30 s con la skill «threejs-cinematic-scenes» (michaelheina, MIT), adaptada a Remotion:
// todo es función del tiempo T = frame / fps (regla 6 de la skill y de threejs-remotion).
// Look: sol de hora dorada (11° de altura) detrás de las islas, bruma azul-gris lejos del sol y cálida hacia él,
// cadena de post en HDR: escena MSAA ×4 → DOF con bokeh ovalado → bloom → película (distorsión, aberración, halación,
// Hable, grade cálido en luces / frío en sombras, viñeta, grano a 24 fps). Formato 21:9 dentro de 16:9.
// Datos: conteos reales de Palmer Penguins (CC0): Biscoe 168 · Dream 124 · Torgersen 52.
// Geografía y posiciones de los pingüinos: ilustrativas (ejemplo simplificado).

export const DEMO_FRAMES = 900; // 30 s a 30 fps
const PW = 1920;
const PH = 823; // 21:9
const SUN = new THREE.Vector3(0.36, Math.sin((11 * Math.PI) / 180), -0.93).normalize();
const SUN_COL = new THREE.Color(1.0, 0.74, 0.45); // color del sol a ~11° (transmitancia, tabla de la skill)

// ---------------------------------------------------------------- GLSL compartido

const COMUN = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunCol; uniform float uDens;
vec3 cielo(vec3 d){
  float e = max(d.y, 0.0);
  float sa = max(dot(d, uSun), 0.0);
  vec3 zen = vec3(0.07, 0.16, 0.40);
  vec3 hor = vec3(0.66, 0.68, 0.72);
  vec3 c = mix(hor, zen, pow(e, 0.45));
  c = mix(c, vec3(1.15, 0.78, 0.48), pow(sa, 6.0) * (1.0 - e) * 0.85);   // resplandor cálido hacia el sol
  c += uSunCol * pow(sa, 60.0) * 1.6;                                  // halo de Mie
  c += uSunCol * smoothstep(0.99975, 0.99988, sa) * 22.0;              // disco del sol (HDR)
  if (d.y < 0.0) c *= mix(1.0, 0.35, clamp(-d.y * 8.0, 0.0, 1.0));
  return c;
}
vec3 bruma(vec3 col, vec3 wp){
  vec3 v = wp - cameraPosition; float dist = length(v); v /= dist;
  float sa = max(dot(v, uSun), 0.0);
  vec3 hc = mix(vec3(0.60, 0.67, 0.75) * 0.92, vec3(1.10, 0.80, 0.55), sa * sa);
  float f = 1.0 - exp(-dist * uDens * (1.0 + 1.2 * exp(-max(wp.y, 0.0) / 18.0)));
  return mix(col, hc, f);
}
vec3 recorta(vec3 c){ float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return l > 14.0 ? c * (14.0 / l) : c; }
`;

const VS_MUNDO = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vCol;
attribute vec3 color;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vCol = color;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FS_TIERRA = /* glsl */ `
${COMUN}
varying vec3 vWp; varying vec3 vN; varying vec3 vCol;
void main(){
  vec3 n = normalize(vN);
  float ndl = dot(n, uSun);
  float wrap = clamp((ndl + 0.15) / 1.15, 0.0, 1.0);
  vec3 amb = vec3(0.30, 0.42, 0.66) * (0.55 + 0.45 * n.y);             // cielo azul en las sombras
  vec3 col = vCol * (amb * 0.42 + uSunCol * wrap * 1.55);
  vec3 v = normalize(cameraPosition - vWp);
  col += uSunCol * pow(1.0 - max(dot(n, v), 0.0), 4.0) * max(dot(-v, uSun), 0.0) * 0.9 * vCol.g; // borde a contraluz
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const VS_MAR = /* glsl */ `
varying vec3 vWp;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

const FS_MAR = /* glsl */ `
${COMUN}
uniform float uT;
varying vec3 vWp;
vec2 ola(vec2 p, vec2 d, float f, float a, float s){ float ph = dot(p, d) * f + uT * s; return d * cos(ph) * a * f; }
void main(){
  vec2 p = vWp.xz;
  vec2 g = ola(p, normalize(vec2(1.0, 0.3)), 0.21, 0.10, 1.3) + ola(p, normalize(vec2(-0.4, 1.0)), 0.37, 0.05, 1.9)
         + ola(p, normalize(vec2(0.8, -0.7)), 0.83, 0.022, 2.6) + ola(p, normalize(vec2(-1.0, -0.2)), 1.71, 0.010, 3.4);
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 v = normalize(vWp - cameraPosition);
  vec3 r = reflect(v, n); r.y = abs(r.y);
  float fr = 0.02 + 0.98 * pow(1.0 - max(dot(-v, n), 0.0), 5.0);
  vec3 col = vec3(0.006, 0.022, 0.035) + cielo(r) * fr;
  col += uSunCol * pow(max(dot(r, uSun), 0.0), 900.0) * 30.0;         // camino de brillos del sol
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const VS_CIELO = /* glsl */ `
varying vec3 vD;
void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
const FS_CIELO = /* glsl */ `
${COMUN}
varying vec3 vD;
void main(){ gl_FragColor = vec4(recorta(cielo(normalize(vD))), 1.0); }`;

const VS_PING = /* glsl */ `
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vL = position;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FS_PING = /* glsl */ `
${COMUN}
varying vec3 vWp; varying vec3 vN; varying vec3 vL;
void main(){
  vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vWp);
  float panza = smoothstep(0.02, 0.10, vL.z) * step(vL.y, 0.62);       // pecho blanco al frente
  vec3 alb = mix(vec3(0.025, 0.027, 0.032), vec3(0.80, 0.80, 0.82), panza);
  if (vL.y > 0.70 && vL.y < 0.78 && vL.z > 0.04) alb = vec3(0.9, 0.55, 0.15);  // pico
  vec3 amb = vec3(0.30, 0.42, 0.66) * 0.5;
  vec3 col = alb * (amb + uSunCol * clamp(dot(n, uSun), 0.0, 1.0) * 2.0);
  col += uSunCol * pow(1.0 - max(dot(n, v), 0.0), 3.0) * max(dot(-v, uSun), 0.0) * 1.4;  // borde dorado a contraluz
  gl_FragColor = vec4(recorta(bruma(col, vWp)), 1.0);
}`;

const FS_COLUMNA = /* glsl */ `
${COMUN}
uniform float uA;
varying vec3 vWp; varying vec3 vN; varying vec3 vCol;
void main(){
  vec3 v = normalize(cameraPosition - vWp);
  float borde = pow(1.0 - abs(dot(normalize(vN), v)), 1.5);
  float alto = vCol.r;                                                  // 0 abajo, 1 arriba
  vec3 col = vec3(1.0, 0.80, 0.42) * (0.6 + 2.4 * borde) * (1.0 - 0.6 * alto) * 2.2;
  gl_FragColor = vec4(col * uA, 1.0);
}`;

// ---------------------------------------------------------------- Post (pantalla completa)

const VS_Q = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FS_BRILLO = /* glsl */ `
uniform sampler2D tC; uniform vec2 uPx; varying vec2 vUv;
void main(){
  vec3 a = vec3(0.0); float w = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec3 c = texture2D(tC, vUv + vec2(float(i), float(j)) * uPx).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float k = 1.0 / (1.0 + l);                                          // promedio de Karis
    a += c * k * max(l - 1.1, 0.0) / max(l, 1e-4); w += k;
  }
  gl_FragColor = vec4(a / w, 1.0);
}`;

const FS_DESENF = /* glsl */ `
uniform sampler2D tC; uniform vec2 uDir; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tC, vUv).rgb * 0.227;
  c += (texture2D(tC, vUv + uDir * 1.385).rgb + texture2D(tC, vUv - uDir * 1.385).rgb) * 0.316;
  c += (texture2D(tC, vUv + uDir * 3.231).rgb + texture2D(tC, vUv - uDir * 3.231).rgb) * 0.070;
  gl_FragColor = vec4(c, 1.0);
}`;

const FS_DOF = /* glsl */ `
uniform sampler2D tC; uniform sampler2D tD; uniform vec2 uRes; uniform vec3 uDof; uniform float uNear; uniform float uFar;
varying vec2 vUv;
float linZ(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
float edgeCoc(vec2 uv){ vec2 p = uv * 2.0 - 1.0; return 6.0 * smoothstep(0.28, 1.22, p.x * p.x + p.y * p.y * 0.26); }
float coc(float z, vec2 uv){ return min(uDof.x * abs(1.0 / z - 1.0 / uDof.y) + edgeCoc(uv), uDof.z); }
void main(){
  float z0 = linZ(texture2D(tD, vUv).r);
  float c0 = coc(z0, vUv);
  vec3 acc = texture2D(tC, vUv).rgb; float ws = 1.0;
  float a = 0.0; float r = 0.5;
  for (int i = 0; i < 40; i++) {
    a += 2.39996; r += 1.0 / r;
    vec2 off = vec2(cos(a) * 0.60, sin(a)) * (r / 6.6) * c0;            // bokeh ovalado (anamórfico)
    vec2 uv = vUv + off / uRes;
    float zs = linZ(texture2D(tD, uv).r);
    float cs = coc(zs, uv);
    if (zs > z0) cs = min(cs, c0 * 2.0);                                // el fondo no se derrama sobre el frente
    float w = smoothstep(0.0, 1.0, cs - length(off) + 1.0);
    acc += texture2D(tC, uv).rgb * w; ws += w;
  }
  gl_FragColor = vec4(acc / ws, 1.0);
}`;

const FS_PELICULA = /* glsl */ `
uniform sampler2D tC; uniform sampler2D tB; uniform vec2 uRes; uniform float uF24; uniform float uExp; uniform vec3 uTint;
uniform float uNegro;
varying vec2 vUv;
vec3 hable(vec3 x){ float A=0.15,B=0.50,Cc=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+Cc*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
float h(float n, float s){ return fract(sin(n * 12.9898 + s * 78.233) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float a = h(i.x + i.y*57.0, 1.0), b = h(i.x+1.0 + i.y*57.0, 1.0), c = h(i.x + (i.y+1.0)*57.0, 1.0), d = h(i.x+1.0 + (i.y+1.0)*57.0, 1.0);
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y) * 2.0; }
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = p.x * p.x + p.y * p.y * 0.26;
  vec2 uv = (p * (1.0 - 0.085 * r2 * 0.25)) * 0.5 + 0.5;               // distorsión de barril suave
  vec2 ca = p * 0.0022 * r2;
  vec3 col = vec3(texture2D(tC, uv + ca).r, texture2D(tC, uv).g, texture2D(tC, uv - ca).b);
  vec3 bl = texture2D(tB, uv).rgb;
  col += bl * 0.55;
  col += vec3(1.0, 0.33, 0.12) * max(dot(bl, vec3(0.333)) - 0.25, 0.0) * 0.35;   // halación
  col *= uExp;
  float lh = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, vec3(lh), smoothstep(4.0, 12.0, lh) * 0.6);           // desatura las altas luces
  col = hable(col * 1.9) / hable(vec3(11.2));
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col *= mix(vec3(0.98, 1.0, 1.03), vec3(1.045, 1.0, 0.91), smoothstep(0.12, 0.70, l));   // cálido solo en medios y luces
  col = mix(col, col * vec3(0.90, 0.985, 1.10), (1.0 - smoothstep(0.0, 0.38, l)) * 0.65);   // sombras frías
  col = max(col - vec3(0.012), 0.0) * (1.0 / (1.0 - 0.012));          // punto negro (sin levantar negros)
  col = pow(max(col, 0.0), vec3(0.97));
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.62);
  col = max(mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.18), 0.0);
  col *= uTint;
  col *= 1.0 - 0.18 * smoothstep(0.35, 1.25, dot(p, p));                // viñeta
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  vec2 gp = gl_FragCoord.xy * (1080.0 / uRes.y) / 1.35 + vec2(h(uF24, 2.3), h(uF24, 7.9)) * 977.0;
  float a = gn(gp) + gn(gp * 1.93 + 17.0) * 0.62 + gn(gp * 3.71 + 51.0) * 0.38;
  float g = (a - 2.0) * 0.6;
  float lg = clamp(dot(col, vec3(0.333)), 0.0, 1.0);
  col += vec3(g) * 0.05 * mix(0.35, 1.0, 4.0 * lg * (1.0 - lg));        // grano de película (24 fps)
  col *= 1.0 - uNegro;
  gl_FragColor = vec4(col, 1.0);
}`;

// ---------------------------------------------------------------- Mundo

type Isla = { nombre: string; n: number; x: number; z: number; R: number; H: number };
const ISLAS: Isla[] = [
  { nombre: "Biscoe", n: 168, x: 0, z: 0, R: 70, H: 13 },
  { nombre: "Dream", n: 124, x: -165, z: -135, R: 55, H: 10 },
  { nombre: "Torgersen", n: 52, x: 150, z: -185, R: 36, H: 7 },
];

const ruido2 = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const valor = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = ruido2(xi, yi), b = ruido2(xi + 1, yi), c = ruido2(xi, yi + 1), d = ruido2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < 5; i++) {
    s += a * valor(x * f, y * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
};
const alturaIsla = (is: Isla, x: number, z: number) => {
  const dx = x - is.x, dz = z - is.z;
  const r = Math.sqrt(dx * dx + dz * dz) / is.R;
  const borde = 1 + 0.35 * (fbm(dx * 0.03 + is.x, dz * 0.03) - 0.5) * 2;
  const k = Math.max(0, 1 - (r / borde) ** 2);
  return is.H * k ** 1.4 + (fbm(dx * 0.08, dz * 0.08 + is.z) - 0.5) * 3.2 * k - 1.5;
};

const geoIsla = (is: Isla) => {
  const g = new THREE.PlaneGeometry(is.R * 3, is.R * 3, 160, 160);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + is.x, z = pos.getZ(i) + is.z;
    pos.setXYZ(i, x, alturaIsla(is, x, z), z);
  }
  g.computeVertexNormals();
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), ny = nor.getY(i);
    const roca = Math.min(1, Math.max(0, (0.86 - ny) * 6 + (fbm(pos.getX(i) * 0.15, pos.getZ(i) * 0.15) - 0.55) * 2.2));
    const orilla = Math.min(1, Math.max(0, (0.9 - y) * 1.2));
    const nieve = [0.86, 0.89, 0.94];
    const piedra = [0.07, 0.065, 0.065];
    const m = Math.max(roca, orilla * 0.8);
    col[i * 3] = nieve[0] + (piedra[0] - nieve[0]) * m;
    col[i * 3 + 1] = nieve[1] + (piedra[1] - nieve[1]) * m;
    col[i * 3 + 2] = nieve[2] + (piedra[2] - nieve[2]) * m;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};

const geoPinguino = () => {
  const cuerpo = new THREE.CapsuleGeometry(0.19, 0.38, 6, 12);
  cuerpo.translate(0, 0.38, 0);
  const cabeza = new THREE.SphereGeometry(0.13, 12, 8);
  cabeza.translate(0, 0.74, 0.02);
  const pos = [cuerpo, cabeza].map((g) => g.toNonIndexed());
  const n = pos.reduce((s, g) => s + g.attributes.position.count, 0);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3);
  let o = 0;
  for (const g of pos) {
    P.set(g.attributes.position.array as Float32Array, o * 3);
    N.set(g.attributes.normal.array as Float32Array, o * 3);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(P, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  return out;
};

// ---------------------------------------------------------------- Cámara (plano a plano)

type Plano = { desde: number; hasta: number; fov: [number, number]; pos: [number[], number[]]; mira: [number[], number[]]; dof: [number, [number, number], number]; mano: number };
const PLANOS: Plano[] = [
  // 1 · Establecimiento: el mar a contraluz y las islas al fondo, empuje lento.
  { desde: 0, hasta: 8, fov: [30, 28], pos: [[30, 16, 330], [24, 13, 250]], mira: [[-10, 6, -60], [-10, 6, -70]], dof: [30, [520, 470], 7], mano: 0.6 },
  // 2 · Tele a ras de la orilla de Biscoe: pingüinos recortados contra el brillo del mar, enfoque que llega a ellos.
  { desde: 8, hasta: 15, fov: [15, 13], pos: [[-26, 2.2, 102], [-12, 2.2, 98]], mira: [[-4, 2.4, 50], [2, 2.6, 48]], dof: [48, [140, 50], 16], mano: 1 },
  // 3 · Grúa que sube: las tres columnas crecen con los conteos reales.
  { desde: 15, hasta: 23, fov: [34, 36], pos: [[70, 14, 150], [60, 62, 190]], mira: [[-30, 10, -70], [-30, 18, -90]], dof: [30, [220, 260], 6], mano: 0.5 },
  // 4 · Final: se aleja mientras el lente se cierra (dolly-zoom) hasta negro.
  { desde: 23, hasta: 30, fov: [36, 20], pos: [[60, 62, 190], [80, 110, 420]], mira: [[-30, 16, -90], [-30, 16, -95]], dof: [30, [260, 470], 6], mano: 0.2 },
];

const lerp3 = (a: number[], b: number[], u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
const planoEn = (T: number) => PLANOS.find((p) => T < p.hasta) ?? PLANOS[PLANOS.length - 1];

// ---------------------------------------------------------------- Escena + cadena de post

const pase = (frag: string, uniforms: Record<string, THREE.IUniform>) => {
  const m = new THREE.ShaderMaterial({ vertexShader: VS_Q, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  const s = new THREE.Scene();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  s.add(q);
  return { s, m };
};

const Cine: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const { gl, camera } = useThree();
  const tRef = useRef(0);
  tRef.current = frame / fps;

  const comun = useMemo(
    () => ({ uSun: { value: SUN }, uSunCol: { value: new THREE.Vector3(SUN_COL.r, SUN_COL.g, SUN_COL.b) }, uDens: { value: 0.0011 } }),
    [],
  );

  const mundo = useMemo(() => {
    const escena = new THREE.Scene();
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({ vertexShader: VS_CIELO, fragmentShader: FS_CIELO, uniforms: comun, side: THREE.BackSide, depthWrite: false }));
    cielo.frustumCulled = false;
    escena.add(cielo);
    const uMar = { ...comun, uT: { value: 0 } };
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: VS_MAR, fragmentShader: FS_MAR, uniforms: uMar }));
    escena.add(mar);
    const matTierra = new THREE.ShaderMaterial({ vertexShader: VS_MUNDO, fragmentShader: FS_TIERRA, uniforms: comun });
    ISLAS.forEach((is) => escena.add(new THREE.Mesh(geoIsla(is), matTierra)));

    // 344 pingüinos: conteos reales por isla, posiciones ilustrativas (más densas en la orilla que mira a la cámara).
    const rnd = semilla(2014);
    const total = ISLAS.reduce((s, i) => s + i.n, 0);
    const ping = new THREE.InstancedMesh(geoPinguino(), new THREE.ShaderMaterial({ vertexShader: VS_PING, fragmentShader: FS_PING, uniforms: comun }), total);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let k = 0;
    for (const is of ISLAS) {
      let puestos = 0;
      while (puestos < is.n) {
        const ang = is.nombre === "Biscoe" ? Math.PI * 0.55 + (rnd() - 0.5) * 1.6 : rnd() * Math.PI * 2;
        const rr = is.R * (0.35 + rnd() * 0.5);
        const x = is.x + Math.cos(ang) * rr, z = is.z + Math.sin(ang) * rr;
        const y = alturaIsla(is, x, z);
        if (y < 0.6) continue;
        const esc = 0.85 + rnd() * 0.3;
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * Math.PI * 2);
        m.compose(new THREE.Vector3(x, y - 0.05, z), q, new THREE.Vector3(esc, esc, esc));
        ping.setMatrixAt(k++, m);
        puestos++;
      }
    }
    ping.frustumCulled = false;
    escena.add(ping);

    // Columnas de luz: altura proporcional al conteo (0.25 m por pingüino).
    const uCol = { ...comun, uA: { value: 0 } };
    const matCol = new THREE.ShaderMaterial({ vertexShader: VS_MUNDO, fragmentShader: FS_COLUMNA, uniforms: uCol, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const columnas = ISLAS.map((is) => {
      const g = new THREE.CylinderGeometry(2.6, 2.6, 1, 32, 8, true).translate(0, 0.5, 0);
      const pos = g.attributes.position as THREE.BufferAttribute;
      const c = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) c[i * 3] = pos.getY(i);
      g.setAttribute("color", new THREE.BufferAttribute(c, 3));
      const mesh = new THREE.Mesh(g, matCol);
      mesh.position.set(is.x, alturaIsla(is, is.x, is.z) - 0.5, is.z);
      mesh.frustumCulled = false;
      escena.add(mesh);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaTexto(`${is.nombre} · ${is.n}`, "#ffe3a8", "rgba(0,0,0,0)", 900, 140, 96), color: new THREE.Color(2.2, 2.2, 2.2), transparent: true, depthWrite: false, fog: false }));
      sp.scale.set(54, 8.4, 1);
      escena.add(sp);
      return { is, mesh, sp, base: mesh.position.y };
    });
    return { escena, uMar, uCol, columnas };
  }, [comun]);

  const post = useMemo(() => {
    const dt = new THREE.DepthTexture(PW, PH);
    dt.type = THREE.FloatType;
    const rtEscena = new THREE.WebGLRenderTarget(PW, PH, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt });
    const rtDof = new THREE.WebGLRenderTarget(PW, PH, { type: THREE.HalfFloatType });
    const q4 = [PW / 4, PH / 4].map(Math.round) as [number, number];
    const q8 = [PW / 8, PH / 8].map(Math.round) as [number, number];
    const b1 = new THREE.WebGLRenderTarget(q4[0], q4[1], { type: THREE.HalfFloatType });
    const b2 = new THREE.WebGLRenderTarget(q4[0], q4[1], { type: THREE.HalfFloatType });
    const b3 = new THREE.WebGLRenderTarget(q8[0], q8[1], { type: THREE.HalfFloatType });
    const b4 = new THREE.WebGLRenderTarget(q8[0], q8[1], { type: THREE.HalfFloatType });
    const brillo = pase(FS_BRILLO, { tC: { value: null }, uPx: { value: new THREE.Vector2(1 / PW, 1 / PH) } });
    const desenf = pase(FS_DESENF, { tC: { value: null }, uDir: { value: new THREE.Vector2() } });
    const dof = pase(FS_DOF, { tC: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(PW, PH) }, uDof: { value: new THREE.Vector3(30, 400, 8) }, uNear: { value: 0.5 }, uFar: { value: 4000 } });
    const pel = pase(FS_PELICULA, { tC: { value: null }, tB: { value: null }, uRes: { value: new THREE.Vector2(PW, PH) }, uF24: { value: 0 }, uExp: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uNegro: { value: 0 } });
    return { rtEscena, rtDof, b1, b2, b3, b4, brillo, desenf, dof, pel, q4, q8 };
  }, []);

  useEffect(
    () => () => {
      [post.rtEscena, post.rtDof, post.b1, post.b2, post.b3, post.b4].forEach((r) => r.dispose());
    },
    [post],
  );

  useFrame(() => {
    const T = tRef.current;
    const p = planoEn(T);
    const u = Math.min(1, Math.max(0, (T - p.desde) / (p.hasta - p.desde)));
    const cam = camera as THREE.PerspectiveCamera;
    const pos = lerp3(p.pos[0], p.pos[1], u);
    const mira = lerp3(p.mira[0], p.mira[1], u);
    // Mano del operador: senos lentos sin relación, ±5 cm y un leve giro.
    const hm = p.mano;
    pos.x += Math.sin(T * 0.71 + 1.3) * 0.05 * hm + Math.sin(T * 1.93) * 0.02 * hm;
    pos.y += Math.sin(T * 0.53 + 0.4) * 0.05 * hm;
    mira.x += Math.sin(T * 0.37 + 2.1) * 0.0042 * mira.distanceTo(pos) * hm;
    mira.y += Math.sin(T * 0.61 + 0.7) * 0.003 * mira.distanceTo(pos) * hm;
    cam.position.copy(pos);
    cam.up.set(Math.sin(T * 0.29) * 0.0035 * hm, 1, 0);
    cam.lookAt(mira);
    const foco = p.dof[1][0] + (p.dof[1][1] - p.dof[1][0]) * u;
    cam.fov = (p.fov[0] + (p.fov[1] - p.fov[0]) * u) * (1 - 0.12 / foco); // respiración del enfoque
    cam.near = 0.5;
    cam.far = 4000;
    cam.aspect = PW / PH;
    cam.updateProjectionMatrix();

    mundo.uMar.uT.value = T;
    // Columnas: crecen de 16 s a 20 s, una tras otra; las etiquetas aparecen al terminar.
    mundo.columnas.forEach((c, i) => {
      const s = interpolate(T, [16 + i * 0.6, 19.5 + i * 0.6], [0.001, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
      const h = c.is.n * 0.25;
      c.mesh.scale.set(1, h * s, 1);
      c.sp.position.set(c.is.x, c.base + h * s + 7, c.is.z);
      (c.sp.material as THREE.SpriteMaterial).opacity = interpolate(T, [18.8 + i * 0.6, 19.8 + i * 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    });
    mundo.uCol.uA.value = interpolate(T, [15.5, 16.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    gl.autoClear = true;
    gl.toneMapping = THREE.NoToneMapping;
    // 1 · escena HDR con MSAA ×4
    gl.setRenderTarget(post.rtEscena);
    gl.render(mundo.escena, cam);
    // 2 · DOF con bokeh ovalado
    post.dof.m.uniforms.tC.value = post.rtEscena.texture;
    post.dof.m.uniforms.tD.value = post.rtEscena.depthTexture;
    (post.dof.m.uniforms.uDof.value as THREE.Vector3).set(p.dof[0], foco, p.dof[2]);
    gl.setRenderTarget(post.rtDof);
    gl.render(post.dof.s, cam);
    // 3 · bloom: umbral (Karis) a ¼ y desenfoque a ¼ y ⅛
    post.brillo.m.uniforms.tC.value = post.rtDof.texture;
    gl.setRenderTarget(post.b1);
    gl.render(post.brillo.s, cam);
    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, dx: number, dy: number) => {
      post.desenf.m.uniforms.tC.value = src.texture;
      (post.desenf.m.uniforms.uDir.value as THREE.Vector2).set(dx / src.width, dy / src.height);
      gl.setRenderTarget(dst);
      gl.render(post.desenf.s, cam);
    };
    blur(post.b1, post.b2, 1, 0);
    blur(post.b2, post.b1, 0, 1);
    blur(post.b1, post.b3, 1, 0);
    blur(post.b3, post.b4, 0, 1);
    blur(post.b4, post.b3, 2, 0);
    blur(post.b3, post.b4, 0, 2);
    // 4 · película a pantalla
    const pm = post.pel.m.uniforms;
    pm.tC.value = post.rtDof.texture;
    pm.tB.value = post.b4.texture;
    pm.uF24.value = Math.floor(T * 24);
    pm.uExp.value = 1.0;
    (pm.uTint.value as THREE.Vector3).set(...((T < 8 ? [0.98, 0.99, 1.03] : T > 23 ? [1.04, 1.0, 0.93] : [1, 1, 1]) as [number, number, number]));
    pm.uNegro.value = interpolate(T, [0, 0.6, 26.4, 27.4], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    gl.setRenderTarget(null);
    gl.render(post.pel.s, cam);
  }, 1);

  return null;
};

// ---------------------------------------------------------------- Composición (21:9 dentro de 16:9; las barras llevan el texto)

const Rotulo: React.FC<{ t: string; desde: number; hasta: number; size?: number; color?: string; mono?: boolean }> = ({ t, desde, hasta, size = 30, color = C.ink, mono = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const o = interpolate(T, [desde, desde + 0.6, hasta - 0.6, hasta], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: o, fontFamily: mono ? MONO : FONT, fontWeight: mono ? 500 : 600, fontSize: size, letterSpacing: mono ? 1 : 6, color, textTransform: mono ? "none" : "uppercase" }}>{t}</div>;
};

export const DemoCine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const fin = interpolate(T, [27.4, 28.2, 29.4, 30], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barra = (PH_TOTAL - PH) / 2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("musica/tension.wav")} volume={(f) => interpolate(f / fps, [0, 2, 26, 30], [0, 0.55, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <div style={{ position: "absolute", left: 0, top: barra, width: PW, height: PH }}>
        <ThreeCanvas width={PW} height={PH} gl={{ antialias: false, alpha: false }} dpr={1} camera={{ fov: 30, near: 0.5, far: 4000 }}>
          <Cine frame={frame} />
        </ThreeCanvas>
      </div>
      {/* Barra superior */}
      <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: barra }}>
        <Rotulo t="Antártida · archipiélago Palmer" desde={0.8} hasta={7.6} />
        <Rotulo t="Biscoe · al atardecer" desde={8.4} hasta={14.6} />
        <Rotulo t="344 pingüinos · 3 islas" desde={15.4} hasta={22.8} />
        <Rotulo t="Universo Ciencia de Datos" desde={23.4} hasta={26.8} color={C.yellow} />
      </div>
      {/* Barra inferior: fuente y aviso de ejemplo simplificado */}
      <div style={{ position: "absolute", left: 0, top: barra + PH, width: PW, height: barra }}>
        <Rotulo t="Datos: Palmer Penguins (CC0) · Gorman, Williams y Fraser (2014) · conteos reales, geografía ilustrativa" desde={15.4} hasta={26.8} size={20} color={C.dim} mono />
      </div>
      {/* Tarjeta final desde negro */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fin, flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 74, color: C.ink, letterSpacing: 2 }}>@UniversoCienciaDatos</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.dim, letterSpacing: 5, textTransform: "uppercase" }}>Python · pandas · Ciencia de Datos</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PH_TOTAL = 1080;
