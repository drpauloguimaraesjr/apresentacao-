'use client';

import React from 'react';
import { useCurrentFrame, spring, interpolate } from 'remotion';
import { PRESENTATION_FPS } from '../../remotion/constants';

interface GlowPulseProps {
  children: React.ReactNode;
  delay?: number;
  color?: string;
  intensity?: number;
  style?: React.CSSProperties;
}

/**
 * GlowPulse — Elemento entra com um pulso de brilho que expande e recua.
 */
export const GlowPulse: React.FC<GlowPulseProps> = ({
  children,
  delay = 0,
  color = '#7ACD7C',
  intensity = 30,
  style,
}) => {
  const frame = useCurrentFrame();
  const fps = PRESENTATION_FPS;

  const entryProgress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 15, stiffness: 60, mass: 1 },
  });

  const opacity = interpolate(entryProgress, [0, 1], [0, 1]);
  const scale = interpolate(entryProgress, [0, 1], [0.8, 1]);

  // Glow pulse effect — ramps up then settles
  const glowProgress = spring({
    frame: frame - delay - 5,
    fps,
    config: { damping: 12, stiffness: 40, mass: 1.2 },
  });
  const glowSize = interpolate(glowProgress, [0, 0.5, 1], [0, intensity, intensity * 0.4]);

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        filter: `drop-shadow(0 0 ${glowSize}px ${color})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
