'use client';

import React, { useMemo } from 'react';
// @ts-expect-error
import './DotMatrix.css';
import { DottedShader } from './shaders';

type DotMatrixProps = {
  color?: string;
  delay?: number;
  speed?: number;
  dotSize?: number;
  spacing?: number;
  opacity?: number;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const res = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return res
    ? [
      parseInt(res[1], 16),
      parseInt(res[2], 16),
      parseInt(res[3], 16),
    ]
    : [97, 218, 251];
};

const DotMatrix: React.FC<DotMatrixProps> = ({
  color = "#61dafb",
  delay = 0,
  speed = 0.01,
  dotSize = 3,
  spacing = 5,
  opacity = 0.85,
}) => {
  const rgb = useMemo(() => hexToRgb(color), [color]);

  const shaderEffect = useMemo(
    () => `
      float intro = distance(u_resolution / 2.0 / u_total_size, grid)
        * ${speed.toFixed(2)} + random(grid) * 0.15;
      opacity *= step(intro, u_time - ${delay.toFixed(2)});
    `,
    [delay, speed]
  );

  const opacities = useMemo(
    () => [
      opacity * 0.25,
      opacity * 0.45,
      opacity * 0.65,
      opacity * 0.75,
      opacity * 0.9,
      opacity,
    ],
    [opacity]
  );

  return (
    <div className="dot-matrix-wrapper">
      <DottedShader
        colors={[rgb]}
        opacities={opacities}
        totalSize={spacing}
        dotSize={dotSize}
        center={['x']}
        shader={shaderEffect}
      />
    </div>
  );
};

export default React.memo(DotMatrix);
