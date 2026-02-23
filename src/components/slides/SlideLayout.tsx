'use client';

import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COLORS } from '../../remotion/constants';

interface SlideLayoutProps {
  children: React.ReactNode;
  background?: string;
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  showGrid?: boolean;
}

export const SlideLayout: React.FC<SlideLayoutProps> = ({
  children,
  background,
  variant = 'default',
  showGrid = false,
}) => {
  const backgrounds: Record<string, string> = {
    default: 'rgba(5, 5, 8, 0.75)',
    gradient: 'linear-gradient(135deg, rgba(5, 5, 8, 0.8) 0%, rgba(10, 26, 14, 0.7) 50%, rgba(5, 5, 8, 0.8) 100%)',
    dark: 'rgba(3, 3, 5, 0.85)',
    accent: `linear-gradient(135deg, ${COLORS.accent}15 0%, rgba(5, 5, 8, 0.75) 50%, ${COLORS.gradient3}10 100%)`,
    video: 'transparent',
  };

  const bgStyle = background || backgrounds[variant];

  return (
    <AbsoluteFill
      style={{
        background: bgStyle,
        fontFamily: "'Inter', 'Helvetica Neue', 'Arial', system-ui, sans-serif",
        overflow: 'hidden',
      }}
    >
      {showGrid && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
              linear-gradient(${COLORS.border} 1px, transparent 1px),
              linear-gradient(90deg, ${COLORS.border} 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
            opacity: 0.3,
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '80px 100px',
          zIndex: 1,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
