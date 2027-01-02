import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT } from "./theme";

// Identidad de miniaturas de «Visualización en Python»: lienzo de gráfica (papel milimetrado oscuro con ejes),
// colores del logo de Python (azul #3776AB + amarillo #FFD43B), gráficas reales en tarjetas blancas.
// Distinta del neón (Big Data) y de la hoja índigo (Pandas intermedio).

export const VZ = { fondo: "#0c1220", tinta: "#f4f6fb", azul: "#3776AB", amarillo: "#FFD43B", verde: "#3ddc84", rojo: "#ff5a5a", rejilla: "#4a6fa5" };

export const CONTORNO_VZ: React.CSSProperties = {
  WebkitTextStroke: `12px ${VZ.fondo}`,
  paintOrder: "stroke fill",
  textShadow: `0 8px 0 ${VZ.fondo}, 0 0 36px #000d`,
};

/** Fondo: papel milimetrado oscuro con dos ejes y un resplandor azul detrás del foco. */
export const FondoLienzo: React.FC<{ children: React.ReactNode; foco?: [number, number]; ejes?: boolean }> = ({ children, foco = [900, 330], ejes = true }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${foco[0]}px ${foco[1]}px, #1d3a66 0%, ${VZ.fondo} 60%)`, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${VZ.rejilla}22 1px, transparent 1px), linear-gradient(90deg, ${VZ.rejilla}22 1px, transparent 1px), linear-gradient(${VZ.rejilla}44 2px, transparent 2px), linear-gradient(90deg, ${VZ.rejilla}44 2px, transparent 2px)`,
        backgroundSize: "24px 24px, 24px 24px, 120px 120px, 120px 120px",
      }}
    />
    {ejes ? <div style={{ position: "absolute", left: 60, top: 0, bottom: 60, width: 5, background: `${VZ.amarillo}aa` }} /> : null}
    {ejes ? <div style={{ position: "absolute", left: 60, right: 0, bottom: 60, height: 5, background: `${VZ.amarillo}aa` }} /> : null}
    {children}
  </AbsoluteFill>
);

/** Logo oficial de Python (2 serpientes) con sus colores originales. */
export const LogoPy: React.FC<{ alto: number }> = ({ alto }) => (
  <svg width={alto} height={alto} viewBox="0 0 110 110">
    <path fill={VZ.azul} d="M54.919 0.001c-4.584.022-8.961.413-12.813 1.095C30.76 3.099 28.7 7.295 28.7 15.032v10.219h26.813v3.406H18.638c-7.793 0-14.616 4.684-16.75 13.594-2.462 10.213-2.571 16.586 0 27.25 1.906 7.938 6.458 13.594 14.25 13.594h9.219v-12.25c0-8.85 7.657-16.656 16.75-16.656h26.781c7.454 0 13.406-6.138 13.406-13.625V15.032c0-7.266-6.13-12.725-13.406-13.937C64.282.328 59.502-.02 54.918.002zm-14.5 8.219c2.77 0 5.031 2.299 5.031 5.125 0 2.816-2.262 5.094-5.031 5.094-2.78 0-5.031-2.278-5.031-5.094 0-2.826 2.251-5.125 5.031-5.125z" />
    <path fill={VZ.amarillo} d="M85.638 28.657v11.906c0 9.231-7.826 17-16.75 17H42.106c-7.336 0-13.406 6.279-13.406 13.625v25.531c0 7.266 6.319 11.54 13.406 13.625 8.487 2.496 16.626 2.947 26.781 0 6.75-1.954 13.406-5.888 13.406-13.625V86.501H55.513v-3.405H95.7c7.793 0 10.696-5.436 13.406-13.594 2.8-8.399 2.68-16.476 0-27.25-1.926-7.757-5.604-13.594-13.406-13.594zm-15.063 64.656c2.78 0 5.031 2.278 5.031 5.094 0 2.826-2.251 5.125-5.031 5.125-2.77 0-5.031-2.299-5.031-5.125 0-2.816 2.261-5.094 5.031-5.094z" />
  </svg>
);

/** Gráfica real en tarjeta blanca, con marca de color (✗ rojo / ✓ verde). */
export const TarjetaGrafica: React.FC<{ src: string; ancho: number; marca?: "mal" | "bien"; giro?: number; style?: React.CSSProperties }> = ({ src, ancho, marca, giro = 0, style }) => {
  const col = marca === "mal" ? VZ.rojo : VZ.verde;
  return (
    <div style={{ position: "absolute", transform: `rotate(${giro}deg)`, ...style }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 10, border: marca ? `8px solid ${col}` : undefined, boxShadow: "0 24px 60px #000c" }}>
        <Img src={staticFile(src)} style={{ width: ancho, display: "block" }} />
      </div>
      {marca ? (
        <div style={{ position: "absolute", right: -30, top: -34, width: 92, height: 92, borderRadius: 46, background: col, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${VZ.fondo}` }}>
          {marca === "mal" ? "✗" : "✓"}
        </div>
      ) : null}
    </div>
  );
};
