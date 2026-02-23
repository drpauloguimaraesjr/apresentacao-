'use client';

import React from 'react';
import { useCurrentFrame, spring, interpolate } from 'remotion';
import { PRESENTATION_FPS } from '../../remotion/constants';

interface BounceInProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  style?: React.CSSProperties;
}

/**
 * BounceIn — Elemento entra com efeito de quicar (bounce).
 */
export const BounceIn: React.FC<BounceInProps> = ({
  children,
  delay = 0,
  direction = 'up',
  distance = 60,
  style,
}) => {
  const frame = useCurrentFrame();
  const fps = PRESENTATION_FPS;

  // Bounce uses high stiffness + low damping for the bouncy feel
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 8, stiffness: 120, mass: 0.6 },
  });

  const opacity = interpolate(
    spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 80 } }),
    [0, 1],
    [0, 1]
  );

  const translateMap: Record<string, string> = {
    up: `translateY(${interpolate(progress, [0, 1], [distance, 0])}px)`,
    down: `translateY(${interpolate(progress, [0, 1], [-distance, 0])}px)`,
    left: `translateX(${interpolate(progress, [0, 1], [distance, 0])}px)`,
    right: `translateX(${interpolate(progress, [0, 1], [-distance, 0])}px)`,
  };

  return (
    <div
      style={{
        opacity,
        transform: translateMap[direction],
        ...style,
      }}
    >
      {children}
    </div>
  );
};
