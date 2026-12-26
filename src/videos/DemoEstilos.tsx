import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT } from "../kit/theme";
import { Celda } from "../kit/codigo";
import { Anotacion, FondoRejilla, SubtituloKaraoke, TeclaEjecutar, TituloCinetico } from "../kit/estilo2";

// Referencia del ESTILO 2 (aprobado por el dueño): rejilla + subtítulos karaoke + título cinético + celda con foco,
// anotación con flecha y Shift+Enter. Sin pausas con cuenta regresiva ni números que cuentan (regla del dueño).
// Cifras reales: penguins.csv tiene 344 filas y dropna() deja 333 (pandas 3.0.5).

const MAG = "#e70488";
const CORRE = 300;

const FRASES = [
  { de: 0, a: 130, texto: "Leemos los pingüinos y llamamos a dropna." },
  { de: 130, a: 268, texto: "df.dropna() borra cada fila que tenga al menos un hueco." },
  { de: 268, a: 330, texto: "Ejecutamos la celda." },
  { de: 330, a: 480, texto: "Quedan 333: se fueron 11 filas." },
];

export const DemoEstilos: React.FC = () => {
  const f = useCurrentFrame();
  const fr = FRASES.find((x) => f >= x.de && f < x.a);
  return (
    <AbsoluteFill>
      <FondoRejilla acento={MAG} />
      <div style={{ position: "absolute", left: 140, top: 110 }}>
        <TituloCinetico texto="Quitar filas con huecos" clave="huecos" />
      </div>
      <div style={{ position: "absolute", left: 140, top: 240 }}>
        <Celda
          desde={0}
          ancho={1060}
          size={36}
          lineas={[
            { at: 24, py: "import pandas as pd" },
            { at: 48, py: "df = pd.read_csv('penguins.csv')" },
            { at: 76, py: "limpio = df.dropna()" },
            { at: 104, py: "print(len(df), len(limpio))" },
          ]}
          salida={[{ t: "344 333", at: CORRE }]}
          foco={{ linea: 2, de: 140, a: 280 }}
          vivo
        />
      </div>
      <Anotacion de={150} a={262} texto="borra filas con algún NaN" x={745} y={462} />
      <div style={{ position: "absolute", left: 1320, top: 640 }}>
        <TeclaEjecutar at={CORRE} />
      </div>
      {f >= CORRE + 20 && (
        <div style={{ position: "absolute", left: 1320, top: 300, opacity: interpolate(f, [CORRE + 20, CORRE + 32], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.purple, lineHeight: 1 }}>−11</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.ink }}>filas con algún hueco</div>
        </div>
      )}
      {fr && <SubtituloKaraoke texto={fr.texto} progreso={(f - fr.de) / (fr.a - fr.de)} />}
    </AbsoluteFill>
  );
};
