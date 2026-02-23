'use client';

import React from 'react';
import { useCurrentFrame, spring, interpolate } from 'remotion';
import { PRESENTATION_FPS } from '../../remotion/constants';

interface BlurInProps {
  children: React.ReactNode;
  delay?: number;
  blurAmount?: number;
  style?: React.CSSProperties;
}

/**
 * BlurIn — Elemento entra desfocado e vai focando.
 */
export const BlurIn: React.FC<BlurInProps> = ({
  children,
  delay = 0,
  blurAmount = 15,
  style,
}) => {
  const frame = useCurrentFrame();
  const fps = PRESENTATION_FPS;

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 25, stiffness: 60, mass: 0.8 },
  });

  const blur = interpolate(progress, [0, 1], [blurAmount, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const scale = interpolate(progress, [0, 1], [1.05, 1]);

  return (
    <div
      style={{
        filter: `blur(${blur}px)`,
        opacity,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
