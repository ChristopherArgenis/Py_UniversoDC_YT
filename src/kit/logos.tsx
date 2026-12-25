import React from "react";

/** Logo oficial de pandas a todo color (barras #150458, cuadros #FFCA00 y #E70488) sobre su tarjeta blanca. */
export const LogoPandas: React.FC<{ alto: number }> = ({ alto }) => {
  const AZUL = "#150458";
  const R: [number, number, number, number, string][] = [
    [35.81, 84.15, 24.09, 166.27, AZUL],
    [74.51, 43.03, 24.09, 50.02, AZUL],
    [74.51, 107.65, 24.09, 23.6, "#FFCA00"],
    [74.51, 145.78, 24.09, 50.02, AZUL],
    [112.41, 84.21, 24.09, 50.02, AZUL],
    [112.41, 148.84, 24.09, 23.6, "#E70488"],
    [112.41, 187.05, 24.09, 50.02, AZUL],
    [150.3, 30.0, 24.09, 166.27, AZUL],
  ];
  return (
    <div style={{ background: "#ffffff", borderRadius: 40, padding: "28px 34px", boxShadow: "0 18px 50px #000b" }}>
      <svg height={alto} width={(alto * 210.21) / 280.43} viewBox="0 0 210.21 280.43" style={{ display: "block" }}>
        {R.map(([x, y, w, h, c], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
        ))}
      </svg>
    </div>
  );
};

/** Solo el dibujo del logo de pandas (a todo color), sin tarjeta: para ponerlo dentro de un disco blanco. */
export const LogoPandasSvg: React.FC<{ alto: number }> = ({ alto }) => {
  const AZUL = "#150458";
  const R: [number, number, number, number, string][] = [
    [35.81, 84.15, 24.09, 166.27, AZUL],
    [74.51, 43.03, 24.09, 50.02, AZUL],
    [74.51, 107.65, 24.09, 23.6, "#FFCA00"],
    [74.51, 145.78, 24.09, 50.02, AZUL],
    [112.41, 84.21, 24.09, 50.02, AZUL],
    [112.41, 148.84, 24.09, 23.6, "#E70488"],
    [112.41, 187.05, 24.09, 50.02, AZUL],
    [150.3, 30.0, 24.09, 166.27, AZUL],
  ];
  return (
    <svg height={alto} width={(alto * 210.21) / 280.43} viewBox="0 0 210.21 280.43" style={{ display: "block" }}>
      {R.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
      ))}
    </svg>
  );
};
