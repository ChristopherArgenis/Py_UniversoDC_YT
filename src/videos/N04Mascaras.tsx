import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Sfx, Split, Stage, Words } from "../kit/kit";
import { leerGuion, VideoLargo, type EscenaProps } from "../kit/largo";
import { Aparece, Chip } from "../kit/piezas";
import { CierreCurso, Cuidado, Nota, PlusDatos, RetoResumen, Seccion, SelloSerie } from "../kit/curso";
import { AvisoNotebook, Celda, Consola } from "../kit/codigo";
import { Casilla, Fase, Fijo, FilaIdx, Mono, Res, Tarjeta, tramo } from "../kit/escena";
import { colorValor, Escena3D } from "../kit/tres";
import { C, FONT, MONO } from "../kit/theme";
import guion from "../guiones/n04-mascaras.json";
import datos from "../datos/n04-anio.json";

// Numpy 1D · Video 4 · Máscaras booleanas (Plantilla A con 4 bloques + respuesta del reto del video 3).
// Salidas reales (ver `codigo` del guion y el notebook). El año del gancho es simulado (src/datos/n04-anio.json).

const NB = guion.notebook;
const ANIO = datos.anio as number[];
const TEMPS = ["21", "33", "19", "35", "28", "31", "24"];
const T = TEMPS.map(Number);
const DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const CALOR = T.map((t) => t > 30);

/** Fila de casillas True/False (verde = True, apagada = False). */
const FilaMascara: React.FC<{ m: boolean[]; ancho?: number; tf?: boolean; on?: boolean }> = ({ m, ancho = 100, tf = true, on = true }) => (
  <div style={{ display: "flex", gap: 8 }}>
    {m.map((b, i) => (
      <Casilla
        key={i}
        v={tf ? (b ? "T" : "F") : b ? "1" : "0"}
        on={on && b}
        resalte={C.green}
        ancho={ancho}
        alto={ancho * 0.8}
        size={ancho * 0.36}
        apagada={on && !b}
      />
    ))}
  </div>
);

// ---------------------------------------------------------------- 1 · Gancho

/** Las 365 barras del año; las que pasan de 30 °C se encienden desde `enciende`. */
const BarrasAnio: React.FC<{ enciende: number; w?: number; h?: number }> = ({ enciende, w = 1600, h = 300 }) => {
  const frame = useCurrentFrame();
  const bw = w / ANIO.length;
  const Y = (t: number) => h - (t / 40) * h;
  return (
    <svg width={w} height={h + 10}>
      {ANIO.map((t, i) => {
        const caliente = t > 30;
        const on = caliente && frame >= enciende + (i / ANIO.length) * 30;
        return <rect key={i} x={i * bw} y={Y(Math.max(0, t))} width={Math.max(1, bw - 0.6)} height={h - Y(Math.max(0, t))} fill={on ? C.coral : `${C.blue}99`} />;
      })}
      <line x1={0} x2={w} y1={Y(30)} y2={Y(30)} stroke={C.yellow} strokeWidth={3} strokeDasharray="12 10" />
      <text x={w - 6} y={Y(30) - 10} textAnchor="end" fontFamily={MONO} fontSize={26} fill={C.yellow}>
        30 °C
      </text>
    </svg>
  );
};

const Pregunta: React.FC<{ at: number; q: string; codigo: string; r: string }> = ({ at, q, codigo, r }) => (
  <Aparece at={at}>
    <div style={{ width: 500, background: `${C.bg2}dd`, border: `3px solid ${C.coral}66`, borderRadius: 20, padding: "16px 22px", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink }}>{q}</div>
      <Fijo texto={codigo} size={24} />
      <Mono size={36} color={C.green}>
        {r}
      </Mono>
    </div>
  </Aparece>
);

const Gancho: React.FC<EscenaProps> = ({ lineas }) => {
  const [g1, g2, g3] = lineas;
  return (
    <Stage gap={26}>
      <BarrasAnio enciende={g1.at + 70} />
      <div style={{ display: "flex", gap: 30 }}>
        <Pregunta at={g1.at + 120} q="¿Cuántos días?" codigo="(anio > 30).sum()" r="24" />
        <Pregunta at={g2.at + 30} q="¿Su promedio?" codigo="anio[anio > 30].mean()" r="31.9 °C" />
        <Pregunta at={g2.at + 75} q="¿Cuáles?" codigo="np.nonzero(anio > 30)[0]" r="[44 49 58 79 …]" />
      </div>
      <div style={{ height: 100 }}>
        <Aparece at={g3.at}>
          <Words text="Máscaras *booleanas*" size={86} delay={g3.at} accent={C.blue} />
        </Aparece>
      </div>
      <Nota>Ejemplo simplificado: año simulado (365 temperaturas)</Nota>
      <Sfx src="pop.wav" at={g1.at + 120} volume={0.3} />
    </Stage>
  );
};

const Sello: React.FC<EscenaProps> = () => (
  <SelloSerie
    nombre="NUMPY *1D*"
    temas={["De listas a arreglos", "Índices y cortes", "Operaciones vectorizadas", "Máscaras booleanas"]}
    n={4}
    lema="NumPy desde cero · curso de Python para Ciencia de Datos"
  />
);

// ---------------------------------------------------------------- 2 · Respuesta del reto

const Recuerda: React.FC<EscenaProps> = ({ lineas }) => {
  const [m1, m2] = lineas;
  return (
    <Stage gap={26}>
      <Chip bg={C.yellow} size={30}>
        RESPUESTA DEL RETO
      </Chip>
      <div style={{ width: 1100, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
        <Consola at={m1.at + 10} texto="(a ** 2 * (a % 2)).sum()" size={46} />
        <Aparece at={m1.at + 50}>
          <Mono size={52} color={C.green}>
            165
          </Mono>
        </Aparece>
      </div>
      <div style={{ width: 1100, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start", minHeight: 230 }}>
        <Aparece at={m2.at}>
          <Chip bg={C.blue} color={C.ink} size={26}>
            con lo que aprendes hoy
          </Chip>
        </Aparece>
        <Consola at={m2.at + 30} texto="a[a % 2 == 1]" size={46} />
        <Aparece at={m2.at + 70}>
          <Mono size={44} color={C.green}>
            [1 3 5 7 9]
          </Mono>
        </Aparece>
        <Consola at={m2.at + 100} texto="(a[a % 2 == 1] ** 2).sum()   # 165" size={46} />
      </div>
    </Stage>
  );
};

// ---------------------------------------------------------------- 3 · Teoría (Three.js)

/** Plantilla con huecos (máscara) sobre una fila de cubos; los cubos bajo un True suben y la atraviesan. */
const Plantilla3D: React.FC<{ at: number; sube: number }> = ({ at, sube }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cubo = useMemo(() => new THREE.BoxGeometry(0.9, 0.9, 0.9), []);
  const placa = useMemo(() => new THREE.BoxGeometry(1.1, 0.12, 1.1), []);
  const borde = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.1, 0.12, 1.1)), []);
  const p = spring({ frame: frame - sube, fps, config: { damping: 14 } });
  const ap = spring({ frame: frame - at, fps, config: { damping: 14 } });
  return (
    <group>
      {CALOR.map((b, i) => {
        const x = (i - 3) * 1.3;
        return (
          <group key={i}>
            <mesh geometry={cubo} position={[x, b ? 2.6 * p : 0, 0]}>
              <meshStandardMaterial color={b && p > 0.5 ? C.coral : colorValor(0).getStyle()} roughness={0.45} />
            </mesh>
            {b ? (
              <lineSegments geometry={borde} position={[x, 1.3, 0]} scale={Math.max(0.001, ap)}>
                <lineBasicMaterial color={C.green} />
              </lineSegments>
            ) : (
              <mesh geometry={placa} position={[x, 1.3, 0]} scale={Math.max(0.001, ap)}>
                <meshStandardMaterial color="#5a6390" roughness={0.6} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

const Teoria: React.FC<EscenaProps> = ({ lineas }) => {
  const [t1, t2, t3] = lineas;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
        <Aparece at={t1.at + 20}>
          <Chip bg={C.green} size={30}>
            máscara = True / False del mismo tamaño
          </Chip>
        </Aparece>
        <Aparece at={t2.at + 40}>
          <Chip bg={C.coral} size={30}>
            solo pasan los True
          </Chip>
        </Aparece>
      </div>
      <div style={{ position: "absolute", top: 240, left: 0, width: 1920, height: 560 }}>
        <Escena3D width={1920} height={560} orbita={0} dist={12} altura={4.5} anguloInicial={-12} fov={32} objetivo={[0, 1.2, 0]}>
          <Plantilla3D at={t1.at + 40} sube={t2.at + 60} />
        </Escena3D>
      </div>
      <div style={{ position: "absolute", top: 790, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Aparece at={t3.at + 10}>
          <Chip bg={C.blue} color={C.ink} size={30}>
            contar · filtrar · cambiar — sin for
          </Chip>
        </Aparece>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4 · Crear máscaras

const Crear: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [k1, k2, k3, k4] = lineas;
  const tramos = [
    { desde: k1.at + 95, v: { e: "temps > 30", m: CALOR } },
    { desde: k2.at + 55, v: { e: "temps == 24", m: T.map((t) => t === 24) } },
    { desde: k3.at + 80, v: { e: "(temps > 20) & (temps < 30)", m: T.map((t) => t > 20 && t < 30) } },
    { desde: k3.at + 150, v: { e: "(temps < 20) | (temps > 33)", m: T.map((t) => t < 20 || t > 33) } },
    { desde: k3.at + 210, v: { e: "~(temps > 30)", m: T.map((t) => !(t > 30)) } },
  ];
  const act = tramo<{ e: string; m: boolean[] } | null>(frame, tramos, null);
  return (
    <>
      <Fase desde={0} hasta={k4.at}>
        <Split
          ratio={0.5}
          left={
            <Celda
              ancho={900}
              size={25}
              desde={0}
              lineas={[
                { at: k1.at + 10, py: "temps = np.array([21, 33, 19, 35, 28, 31, 24])" },
                { at: k1.at + 75, py: "print(temps > 30)" },
                { at: k2.at + 35, py: "print(temps == 24)" },
                { at: k3.at + 60, py: "print((temps > 20) & (temps < 30))" },
                { at: k3.at + 130, py: "print((temps < 20) | (temps > 33))" },
                { at: k3.at + 190, py: "print(~(temps > 30))" },
              ]}
              salida={[
                { t: "[False  True False  True False  True False]", at: k1.at + 95 },
                { t: "[False False False False False False  True]", at: k2.at + 55 },
                { t: "[ True False False False  True False  True]", at: k3.at + 80 },
                { t: "[False False  True  True False False False]", at: k3.at + 150 },
                { t: "[ True False  True False  True False  True]", at: k3.at + 210 },
              ]}
            />
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
              <Chip bg={C.blue} color={C.ink} size={26}>
                temps
              </Chip>
              <FilaIdx vals={TEMPS} idx={false} ancho={100} size={40} on={(i) => !!act?.m[i]} resalte={() => C.green} />
              <div style={{ height: 50 }}>
                {act && (
                  <Mono size={36} color={C.yellow}>
                    {act.e}
                  </Mono>
                )}
              </div>
              <FilaMascara m={act ? act.m : T.map(() => false)} on={!!act} />
              <div style={{ height: 50 }}>
                <Aparece at={k3.at + 20}>
                  <div style={{ display: "flex", gap: 14 }}>
                    <Chip bg={C.coral} size={26}>
                      &amp; = y
                    </Chip>
                    <Chip bg={C.coral} size={26}>
                      | = o
                    </Chip>
                    <Chip bg={C.coral} size={26}>
                      ~ = no
                    </Chip>
                  </div>
                </Aparece>
              </div>
            </div>
          }
        />
      </Fase>
      <Fase desde={k4.at}>
        <Stage gap={30}>
          <Chip bg={C.purple} size={30}>
            ¡CUIDADO! · and / or NO
          </Chip>
          <Cuidado at={k4.at + 5}>
            <div style={{ width: 860 }}>
              <Consola at={k4.at + 15} texto="(temps > 20) and (temps < 30)" size={44} />
            </div>
            <Aparece at={k4.at + 70}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Mono size={30} color={C.purple}>
                  ValueError:
                </Mono>
                <Mono size={26}>The truth value of an array with more</Mono>
                <Mono size={26}>than one element is ambiguous</Mono>
              </div>
            </Aparece>
          </Cuidado>
          <Aparece at={k4.at + 130}>
            <div style={{ background: `${C.green}22`, border: `4px solid ${C.green}`, borderRadius: 24, padding: "16px 30px" }}>
              <Mono size={40}>(temps &gt; 20) &amp; (temps &lt; 30) ✓</Mono>
            </div>
          </Aparece>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 5 · Filtrar

const Filtrar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [f1, f2, f3, f4] = lineas;
  const entre = T.map((t) => t > 20 && t < 30);
  const estado = tramo<{ m: boolean[]; res: string[]; dias: boolean } | null>(
    frame,
    [
      { desde: f1.at + 80, v: { m: CALOR, res: ["33", "35", "31"], dias: false } },
      { desde: f2.at + 110, v: { m: entre, res: ["21", "28", "24"], dias: false } },
      { desde: f3.at + 120, v: { m: CALOR, res: ["mar", "jue", "sáb"], dias: true } },
    ],
    null,
  );
  return (
    <Split
      ratio={0.5}
      left={
        <Celda
          ancho={900}
          size={25}
          desde={0}
          lineas={[
            { at: f1.at + 55, py: "print(temps[temps > 30])" },
            { at: f2.at + 15, py: "calor = temps > 30" },
            { at: f2.at + 85, py: "print(temps[(temps > 20) & (temps < 30)])" },
            { at: f3.at + 25, py: 'dias = np.array(["lun", "mar", "mié", "jue",' },
            { at: f3.at + 50, py: '                 "vie", "sáb", "dom"])' },
            { at: f3.at + 100, py: "print(dias[calor])" },
          ]}
          salida={[
            { t: "[33 35 31]", at: f1.at + 80 },
            { t: "[21 28 24]", at: f2.at + 110 },
            { t: "['mar' 'jue' 'sáb']", at: f3.at + 120 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <FilaIdx vals={TEMPS} idx={false} ancho={100} size={40} on={(i) => !!estado && !estado.dias && estado.m[i]} resalte={() => C.yellow} />
          <div style={{ height: 90 }}>
            <Aparece at={f3.at + 30}>
              <FilaIdx vals={DIAS} idx={false} ancho={100} size={32} on={(i) => !!estado?.dias && estado.m[i]} resalte={() => C.yellow} />
            </Aparece>
          </div>
          <Mono size={44} color={C.dim}>
            ↓
          </Mono>
          <div style={{ display: "flex", gap: 8, minHeight: 90 }}>
            {(estado?.res ?? ["", "", ""]).map((v, i) => (
              <Casilla key={`${v}-${i}`} v={v} on={!!estado} resalte={C.coral} ancho={110} alto={86} size={36} apagada={!estado} />
            ))}
          </div>
          <div style={{ height: 50 }}>
            <Aparece at={f4.at + 10}>
              <Chip bg={C.blue} color={C.ink} size={28}>
                el resultado es una COPIA · temps no cambia
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 6 · Reducir

const Reducir: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [d1, d2, d3, d4] = lineas;
  const barra = interpolate(frame, [d2.at + 40, d2.at + 80], [0, 3 / 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Split
      ratio={0.48}
      left={
        <Celda
          ancho={860}
          size={28}
          desde={0}
          lineas={[
            { at: d1.at + 70, py: "print(calor.sum())" },
            { at: d2.at + 20, py: "print(calor.mean().round(2))" },
            { at: d3.at + 10, py: "print(calor.any())" },
            { at: d3.at + 60, py: "print(calor.all())" },
            { at: d4.at + 25, py: "print(np.nonzero(calor)[0])" },
          ]}
          salida={[
            { t: "3", at: d1.at + 95 },
            { t: "0.43", at: d2.at + 45 },
            { t: "True", at: d3.at + 35 },
            { t: "False", at: d3.at + 85 },
            { t: "[1 3 5]", at: d4.at + 50 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {CALOR.map((b, i) => (
              <Mono key={i} size={26} color={frame >= d4.at + 50 && b ? C.yellow : `${C.dim}66`} style={{ width: 100, textAlign: "center" }}>
                {i}
              </Mono>
            ))}
          </div>
          <FilaMascara m={CALOR} tf={frame < d1.at + 30} />
          <div style={{ height: 60 }}>
            <Aparece at={d1.at + 60}>
              <Mono size={40} color={C.green}>
                0 + 1 + 0 + 1 + 0 + 1 + 0 = 3
              </Mono>
            </Aparece>
          </div>
          <div style={{ height: 70, display: "flex", alignItems: "center", gap: 18 }}>
            <Aparece at={d2.at + 30}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ width: 520, height: 40, borderRadius: 20, background: C.bg2, overflow: "hidden" }}>
                  <div style={{ width: `${barra * 100}%`, height: "100%", background: C.yellow }} />
                </div>
                <Mono size={40} color={C.yellow}>
                  {Math.round(barra * 100)} %
                </Mono>
              </div>
            </Aparece>
          </div>
          <div style={{ height: 70, display: "flex", gap: 24 }}>
            <Aparece at={d3.at + 30}>
              <Chip bg={C.green} size={32}>
                any() ✓ alguno
              </Chip>
            </Aparece>
            <Aparece at={d3.at + 80}>
              <Chip bg={C.coral} size={32}>
                all() ✗ todos
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 7 · Actualizar

const Actualizar: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [u1, u2, u3] = lineas;
  const tope = frame >= u1.at + 110;
  const vals = TEMPS.map((v, i) => (tope && CALOR[i] ? "30" : v));
  return (
    <Split
      ratio={0.52}
      left={
        <Celda
          ancho={940}
          size={24}
          desde={0}
          lineas={[
            { at: u1.at + 20, py: "t = temps.copy()" },
            { at: u1.at + 60, py: "t[t > 30] = 30" },
            { at: u1.at + 90, py: "print(t)" },
            { at: u2.at + 30, py: 'print(np.where(temps > 30, "calor", "ok"))' },
            { at: u2.at + 120, py: "print(np.where(temps > 30, 30, temps))" },
            { at: u3.at + 20, py: "print(temps)" },
          ]}
          salida={[
            { t: "[21 30 19 30 28 30 24]", at: u1.at + 110 },
            { t: "['ok' 'calor' 'ok' 'calor' 'ok' 'calor' 'ok']", at: u2.at + 60 },
            { t: "[21 30 19 30 28 30 24]", at: u2.at + 145 },
            { t: "[21 33 19 35 28 31 24]", at: u3.at + 45 },
          ]}
        />
      }
      right={
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <Chip bg={C.blue} color={C.ink} size={26}>
            t (copia de temps)
          </Chip>
          <FilaIdx vals={vals} idx={false} ancho={100} size={40} on={(i) => tope && CALOR[i]} resalte={() => C.coral} />
          <div style={{ height: 50 }}>
            <Aparece at={u1.at + 110}>
              <Chip bg={C.coral} size={26}>
                t[t &gt; 30] = 30 · tope de 30
              </Chip>
            </Aparece>
          </div>
          <div style={{ minHeight: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Aparece at={u2.at + 60}>
              <div style={{ display: "flex", gap: 8 }}>
                {CALOR.map((b, i) => (
                  <Casilla key={i} v={b ? "calor" : "ok"} on resalte={b ? C.coral : C.green} ancho={100} alto={70} size={24} />
                ))}
              </div>
            </Aparece>
            <Aparece at={u3.at + 10}>
              <Chip bg={C.green} size={26}>
                np.where crea un arreglo nuevo · temps intacto
              </Chip>
            </Aparece>
          </div>
        </div>
      }
    />
  );
};

// ---------------------------------------------------------------- 8 · Ejemplos

const Ejemplos: React.FC<EscenaProps> = ({ lineas }) => {
  const [, e2, e3] = lineas;
  return (
    <>
      <Stage direction="row" gap={36}>
        <Tarjeta at={0} n={1} tipo="INDUSTRIA" color={C.coral} titulo="Piezas defectuosas" dato="Meta: 50 g ± 0.5 g">
          <Fijo texto="(pesos < 49.5) | (pesos > 50.5)" size={21} />
          <Res color={C.coral}>[49.2 50.7 48.9]</Res>
          <Fijo texto="malas.mean() * 100" size={22} />
          <Res>37.5 %</Res>
        </Tarjeta>
        <Tarjeta at={e2.at} n={2} tipo="CIENCIA" color={C.blue} titulo="Lecturas válidas" dato="Sensor de 0 a 100">
          <Fijo texto="(medidas >= 0) & (medidas <= 100)" size={20} />
          <Res>5 válidas de 8</Res>
          <Fijo texto="medidas[ok].mean().round(2)" size={22} />
          <Res>53.58</Res>
        </Tarjeta>
        <Tarjeta at={e3.at} n={3} tipo="DÍA A DÍA" color={C.yellow} titulo="Gastos grandes" dato="Más de $500 en el mes">
          <Fijo texto="(gastos > 500).sum()" size={22} />
          <Res>3</Res>
          <Fijo texto="gastos[gastos > 500].sum()" size={22} />
          <Res>2650</Res>
        </Tarjeta>
      </Stage>
      <Nota>Ejemplos simplificados (datos inventados)</Nota>
    </>
  );
};

// ---------------------------------------------------------------- 9 · Plus

const PERSONAS = [
  ["Ana", "17"],
  ["Luis", "22"],
  ["Eva", "15"],
  ["Iván", "30"],
];
const Y_REAL = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1];
const Y_PRED = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1];

const Plus: React.FC<EscenaProps> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const [q1, q2, q3] = lineas;
  const filtra = frame >= q1.at + 100;
  return (
    <>
      <PlusDatos />
      <Fase desde={0} hasta={q2.at}>
        <Split
          ratio={0.45}
          left={
            <div style={{ display: "flex", flexDirection: "column", fontFamily: MONO, fontSize: 38, border: `3px solid ${C.dim}44`, borderRadius: 14, overflow: "hidden", alignSelf: "center" }}>
              <div style={{ display: "flex", background: C.bg2, color: C.dim, fontWeight: 700 }}>
                <span style={{ width: 200, padding: "8px 18px" }}>nombre</span>
                <span style={{ width: 140, padding: "8px 18px" }}>edad</span>
              </div>
              {PERSONAS.map(([n, e]) => {
                const pasa = Number(e) >= 18;
                return (
                  <div key={n} style={{ display: "flex", color: C.ink, background: filtra && pasa ? `${C.green}33` : "transparent", opacity: filtra && !pasa ? 0.35 : 1, borderTop: `1px solid ${C.dim}22` }}>
                    <span style={{ width: 200, padding: "8px 18px" }}>{n}</span>
                    <span style={{ width: 140, padding: "8px 18px", fontWeight: 700 }}>{e}</span>
                  </div>
                );
              })}
            </div>
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Consola at={q1.at + 60} texto={'df[df["edad"] >= 18]'} size={42} />
              <Aparece at={q1.at + 100}>
                <Mono size={34} color={C.dim}>
                  máscara:
                </Mono>
                <Mono size={38} color={C.green}>
                  [False  True False  True]
                </Mono>
              </Aparece>
            </div>
          }
        />
      </Fase>
      <Fase desde={q2.at}>
        <Stage gap={20}>
          {[
            { l: "y_real", v: Y_REAL, c: C.blue, at: q2.at + 10 },
            { l: "y_pred", v: Y_PRED, c: C.yellow, at: q2.at + 40 },
          ].map((f) => (
            <Aparece key={f.l} at={f.at}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Mono size={30} color={f.c} style={{ width: 150, textAlign: "right" }}>
                  {f.l}
                </Mono>
                <FilaIdx vals={f.v.map(String)} idx={false} ancho={84} size={34} />
              </div>
            </Aparece>
          ))}
          <Aparece at={q2.at + 100}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Mono size={30} color={C.green} style={{ width: 150, textAlign: "right" }}>
                ==
              </Mono>
              <div style={{ display: "flex", gap: 8 }}>
                {Y_REAL.map((r, i) => (
                  <Casilla key={i} v={r === Y_PRED[i] ? "✓" : "✗"} on resalte={r === Y_PRED[i] ? C.green : C.coral} ancho={84} alto={76} size={34} />
                ))}
              </div>
            </div>
          </Aparece>
          <div style={{ height: 120, display: "flex", alignItems: "center", gap: 30 }}>
            <Consola at={q3.at + 10} texto="(y_pred == y_real).mean()" size={40} />
            <Aparece at={q3.at + 60}>
              <Chip bg={C.green} size={40}>
                0.8 → accuracy 80 %
              </Chip>
            </Aparece>
          </div>
        </Stage>
      </Fase>
    </>
  );
};

// ---------------------------------------------------------------- 10 · Reto y cierre

const Reto: React.FC<EscenaProps> = ({ lineas }) => {
  const [r1, r2, r3] = lineas;
  return (
    <>
      <Seccion bg={C.yellow}>RETO · NOTEBOOK</Seccion>
      <RetoResumen
        atReto={r1.at}
        atResumen={r3.at}
        durResumen={r3.frames}
        reto={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Consola at={r1.at + 15} texto="n = np.arange(1, 51)" size={38} prompt="" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 64px)", gap: 6 }}>
              {Array.from({ length: 50 }, (_, i) => (
                <Casilla key={i} v={String(i + 1)} on={false} ancho={64} alto={46} size={22} />
              ))}
            </div>
            <Mono size={30} color={C.dim}>
              # ¿cuántos son múltiplos de 3 o de 5? · una línea
            </Mono>
            <div style={{ height: 40 }}>
              <Aparece at={r2.at + 20}>
                <Chip bg={C.yellow} size={26}>
                  pista: múltiplo de 3 → n % 3 == 0
                </Chip>
              </Aparece>
            </div>
          </div>
        }
        ideas={["Una comparación crea una máscara", "La máscara entre corchetes filtra", ".sum() cuenta y .mean() da la proporción"]}
      />
    </>
  );
};

const CierreN04: React.FC<EscenaProps> = (props) => (
  <>
    <CierreCurso {...props} titulo="Seguimos con los *arreglos*" sub="Próximo video | Numpy 1D" />
    <Fase desde={0} hasta={props.lineas[1].at}>
      <AvisoNotebook at={20} ruta={NB} />
    </Fase>
  </>
);

export const N04 = leerGuion(guion);

export const N04Mascaras: React.FC = () => (
  <VideoLargo
    guion={N04}
    escenas={{
      gancho: Gancho,
      sello: Sello,
      recuerda: Recuerda,
      teoria: Teoria,
      crear: Crear,
      filtrar: Filtrar,
      reducir: Reducir,
      actualizar: Actualizar,
      ejemplos: Ejemplos,
      plus: Plus,
      reto: Reto,
      cierre: CierreN04,
    }}
  />
);

