'use client';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { COLORS } from '../../remotion/constants';

interface TypeWriterProps {
  text: string;
  delay?: number;
  speed?: number;
  style?: React.CSSProperties;
  cursorColor?: string;
}

export const TypeWriter: React.FC<TypeWriterProps> = ({
  text,
  delay = 0,
  speed = 2,
  style = {},
  cursorColor = COLORS.accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const adjustedFrame = Math.max(0, frame - delay);
  const charsToShow = Math.min(
    Math.floor(adjustedFrame / speed),
    text.length
  );

  const showCursor = adjustedFrame < text.length * speed + fps;
  const cursorBlink = Math.floor(frame / (fps / 2)) % 2 === 0;

  const displayText = text.substring(0, charsToShow);

  const cursorOpacity = interpolate(
    showCursor && cursorBlink ? 1 : 0,
    [0, 1],
    [0, 1]
  );

  return (
    <span style={{ ...style, position: 'relative', display: 'inline' }}>
      {displayText}
      <span
        style={{
          display: 'inline-block',
          width: 3,
          height: '1em',
          backgroundColor: cursorColor,
          marginLeft: 2,
          opacity: cursorOpacity,
          verticalAlign: 'text-bottom',
        }}
      />
    </span>
  );
};
