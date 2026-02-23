'use client';

import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';

interface SlideInProps {
  children: React.ReactNode;
  delay?: number;
  from?: 'left' | 'right' | 'top' | 'bottom';
  style?: React.CSSProperties;
}

export const SlideIn: React.FC<SlideInProps> = ({
  children,
  delay = 0,
  from = 'left',
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 18,
      stiffness: 60,
      mass: 1,
    },
  });

  const offset = 120;

  const transforms: Record<string, string> = {
    left: `translateX(${interpolate(progress, [0, 1], [-offset, 0])}px)`,
    right: `translateX(${interpolate(progress, [0, 1], [offset, 0])}px)`,
    top: `translateY(${interpolate(progress, [0, 1], [-offset, 0])}px)`,
    bottom: `translateY(${interpolate(progress, [0, 1], [offset, 0])}px)`,
  };

  return (
    <div
      style={{
        opacity: interpolate(progress, [0, 0.3], [0, 1]),
        transform: transforms[from],
        ...style,
      }}
    >
      {children}
    </div>
  );
};
