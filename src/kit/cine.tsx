import * as THREE from "three";

// Look de cine para escenas 3D del canal (skill «threejs-cinematic-scenes», michaelheina, MIT; aprobado por el dueño).
// Uso: los materiales del mundo incluyen ATMOSFERA (cielo(), bruma(), recorta()) y comparten uniformsCine();
// en useFrame(..., 1): renderCine(gl, escena, camara, post, {T, dof, tint, negro}).
// Todo es función de T = frame / fps (seekable, cuadro por cuadro).

/** Sol de hora dorada: 11° de altura, detrás del sujeto; color por transmitancia (tabla de la skill). */
export const SOL_DORADO = new THREE.Vector3(0.36, Math.sin((11 * Math.PI) / 180), -0.93).normalize();
export const SOL_COLOR = new THREE.Color(1.0, 0.74, 0.45);

/** Uniforms compartidos por todos los materiales del mundo (sol, color, densidad de bruma). */
export const uniformsCine = (sol = SOL_DORADO, color = SOL_COLOR, densidad = 0.0011) => ({
  uSun: { value: sol },
  uSunCol: { value: new THREE.Vector3(color.r, color.g, color.b) },
  uDens: { value: densidad },
});

/** GLSL: cielo(dir), bruma(col, wp) y recorta(col) (luminancia ≤ 14 antes del MSAA). */
export const ATMOSFERA = /* glsl */ `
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
uniform float uNegro; uniform float uLimpio;
varying vec2 vUv;
vec3 hable(vec3 x){ float A=0.15,B=0.50,Cc=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+Cc*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
float h(float n, float s){ return fract(sin(n * 12.9898 + s * 78.233) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float a = h(i.x + i.y*57.0, 1.0), b = h(i.x+1.0 + i.y*57.0, 1.0), c = h(i.x + (i.y+1.0)*57.0, 1.0), d = h(i.x+1.0 + (i.y+1.0)*57.0, 1.0);
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y) * 2.0; }
void main(){
  if (uLimpio > 0.5) {                                                  // fondo blanco: sin grade, viñeta, bloom ni grano
    gl_FragColor = vec4(pow(clamp(texture2D(tC, vUv).rgb, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
    return;
  }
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


const pase = (frag: string, uniforms: Record<string, THREE.IUniform>) => {
  const m = new THREE.ShaderMaterial({ vertexShader: VS_Q, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  const s = new THREE.Scene();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  q.frustumCulled = false;
  s.add(q);
  return { s, m };
};

export type PostCine = ReturnType<typeof crearPostCine>;

/** Cadena de post en HDR: escena MSAA ×4 → DOF (bokeh ovalado) → bloom → película (Hable, grade, viñeta, grano 24 fps). */
export const crearPostCine = (w: number, h: number, near = 0.5, far = 4000) => {
  const dt = new THREE.DepthTexture(w, h);
  dt.type = THREE.FloatType;
  const hf = { type: THREE.HalfFloatType };
  const rtEscena = new THREE.WebGLRenderTarget(w, h, { ...hf, samples: 4, depthTexture: dt });
  const rtDof = new THREE.WebGLRenderTarget(w, h, hf);
  const [w4, h4, w8, h8] = [w / 4, h / 4, w / 8, h / 8].map(Math.round);
  const b1 = new THREE.WebGLRenderTarget(w4, h4, hf);
  const b2 = new THREE.WebGLRenderTarget(w4, h4, hf);
  const b3 = new THREE.WebGLRenderTarget(w8, h8, hf);
  const b4 = new THREE.WebGLRenderTarget(w8, h8, hf);
  const brillo = pase(FS_BRILLO, { tC: { value: null }, uPx: { value: new THREE.Vector2(1 / w, 1 / h) } });
  const desenf = pase(FS_DESENF, { tC: { value: null }, uDir: { value: new THREE.Vector2() } });
  const dof = pase(FS_DOF, { tC: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(w, h) }, uDof: { value: new THREE.Vector3(30, 400, 8) }, uNear: { value: near }, uFar: { value: far } });
  const pel = pase(FS_PELICULA, { tC: { value: null }, tB: { value: null }, uRes: { value: new THREE.Vector2(w, h) }, uF24: { value: 0 }, uExp: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uNegro: { value: 0 }, uLimpio: { value: 0 } });
  const liberar = () => [rtEscena, rtDof, b1, b2, b3, b4].forEach((r) => r.dispose());
  return { rtEscena, rtDof, b1, b2, b3, b4, brillo, desenf, dof, pel, liberar };
};

export type OpcionesCine = {
  T: number;
  /** [K, foco en m, máximo en px]; típico [30, foco, 11], plano general [30, 600, 6], cercano [48, 20, 18]. */
  dof: [number, number, number];
  tint?: [number, number, number];
  exposicion?: number;
  /** 0 = imagen, 1 = negro (fundidos). */
  negro?: number;
  /** Fondo blanco (regla del dueño desde Visualización 2): sin grade, viñeta, bloom ni grano. */
  limpio?: boolean;
};

export const renderCine = (gl: THREE.WebGLRenderer, escena: THREE.Scene, cam: THREE.Camera, post: PostCine, o: OpcionesCine) => {
  gl.autoClear = true;
  gl.toneMapping = THREE.NoToneMapping;
  gl.setRenderTarget(post.rtEscena);
  gl.render(escena, cam);
  post.dof.m.uniforms.tC.value = post.rtEscena.texture;
  post.dof.m.uniforms.tD.value = post.rtEscena.depthTexture;
  (post.dof.m.uniforms.uDof.value as THREE.Vector3).set(...o.dof);
  gl.setRenderTarget(post.rtDof);
  gl.render(post.dof.s, cam);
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
  const pm = post.pel.m.uniforms;
  pm.tC.value = post.rtDof.texture;
  pm.tB.value = post.b4.texture;
  pm.uF24.value = Math.floor(o.T * 24);
  pm.uExp.value = o.exposicion ?? 1;
  (pm.uTint.value as THREE.Vector3).set(...(o.tint ?? [1, 1, 1]));
  pm.uNegro.value = o.negro ?? 0;
  pm.uLimpio.value = o.limpio ? 1 : 0;
  gl.setRenderTarget(null);
  gl.render(post.pel.s, cam);
};

// ---------------------------------------------------------------- Cielo y mar (fondo estándar de las escenas de cine)

const VS_MAR = /* glsl */ `
varying vec3 vWp;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

const FS_MAR = /* glsl */ `
${ATMOSFERA}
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
${ATMOSFERA}
varying vec3 vD;
void main(){ gl_FragColor = vec4(recorta(cielo(normalize(vD))), 1.0); }`;


/** Agrega a la escena la cúpula del cielo y el mar con oleaje; devuelve uMar (uMar.uT.value = T en cada cuadro). */
export const cieloYMar = (escena: THREE.Scene, comun: ReturnType<typeof uniformsCine>) => {
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({ vertexShader: VS_CIELO, fragmentShader: FS_CIELO, uniforms: comun, side: THREE.BackSide, depthWrite: false }));
  cielo.frustumCulled = false;
  escena.add(cielo);
  const uMar = { ...comun, uT: { value: 0 } };
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: VS_MAR, fragmentShader: FS_MAR, uniforms: uMar }));
  escena.add(mar);
  return { cielo, mar, uMar };
};

// ---------------------------------------------------------------- Estudio blanco (fondo estándar desde Visualización en Python 2)

/** Fondo completamente blanco para que resalte el contenido (regla del dueño). Usar con uniformsCine(sol, color, 0)
 *  (sin bruma) y renderCine(..., { limpio: true }). Sustituye a cieloYMar en las escenas nuevas. */
export const estudioBlanco = (escena: THREE.Scene) => {
  escena.background = new THREE.Color(1, 1, 1);
};
