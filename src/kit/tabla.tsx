import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, MONO } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------- Tabla como la muestra Colab

export type Luz = string | undefined;

/**
 * Un DataFrame como tabla de notebook: encabezados en negritas, índice amarillo, NaN en morado.
 * `celda(c, r)` da el color de resalte de una celda; `cab(c)` el de un encabezado; `pie` añade una fila de tipos.
 */
export const TablaDF: React.FC<{
  cols: string[];
  idx: string[];
  filas: string[][];
  size?: number;
  celda?: (c: number, r: number) => Luz;
  cab?: (c: number) => Luz;
  idxLuz?: Luz;
  pie?: { t: string[]; color: string; at: number };
  apagada?: boolean;
}> = ({ cols, idx, filas, size = 26, celda = () => undefined, cab = () => undefined, idxLuz, pie, apagada = false }) => {
  const frame = useCurrentFrame();
  const alto = Math.round(size * 1.75);
  const ch = size * 0.61;
  const wIdx = Math.max(...idx.map((s) => s.length), 1) * ch + 30;
  const ws = cols.map((k, c) => Math.max(k.length, ...filas.map((f) => f[c].length), ...(pie ? [pie.t[c].length] : [])) * ch + 34);
  const caja = (w: number, luz: Luz, extra: React.CSSProperties = {}): React.CSSProperties => ({
    width: w,
    height: alto,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingRight: 14,
    boxSizing: "border-box",
    background: luz ? `${luz}30` : "transparent",
    outline: luz ? `3px solid ${luz}` : "none",
    outlineOffset: -3,
    borderRadius: 6,
    whiteSpace: "pre",
    ...extra,
  });
  return (
    <div style={{ fontFamily: MONO, fontSize: size, fontVariantLigatures: "none", opacity: apagada ? 0.25 : 1, background: "#0f1530", borderRadius: 16, padding: "10px 14px", border: `2px solid ${C.dim}22` }}>
      <div style={{ display: "flex", borderBottom: `2px solid ${C.dim}55` }}>
        <div style={caja(wIdx, undefined)} />
        {cols.map((k, c) => (
          <div key={k} style={caja(ws[c], cab(c), { fontWeight: 700, color: cab(c) ?? C.ink })}>
            {k}
          </div>
        ))}
      </div>
      {filas.map((f, r) => (
        <div key={r} style={{ display: "flex", background: r % 2 ? "#ffffff08" : "transparent" }}>
          <div style={caja(wIdx, idxLuz, { fontWeight: 700, color: C.yellow })}>{idx[r]}</div>
          {f.map((v, c) => (
            <div key={c} style={caja(ws[c], celda(c, r), { color: v === "NaN" ? C.purple : C.ink, fontWeight: v === "NaN" ? 700 : 400 })}>
              {v}
            </div>
          ))}
        </div>
      ))}
      {pie && (
        <div style={{ display: "flex", borderTop: `2px solid ${C.dim}55`, opacity: interpolate(frame, [pie.at, pie.at + 8], [0, 1], clamp) }}>
          <div style={caja(wIdx, undefined, { color: C.dim, fontSize: size * 0.8 })}>tipo</div>
          {pie.t.map((t, c) => (
            <div key={c} style={caja(ws[c], undefined, { color: pie.color, fontWeight: 700 })}>
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

