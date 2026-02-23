'use client';

import React from 'react';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn, SlideIn } from '../animations';

interface TwoColumnSlideProps {
  title: string;
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
  leftTitle?: string;
  rightTitle?: string;
}

export const TwoColumnSlide: React.FC<TwoColumnSlideProps> = ({
  title,
  leftContent,
  rightContent,
  variant = 'default',
  accentColor = COLORS.accent,
  leftTitle,
  rightTitle,
}) => {
  return (
    <SlideLayout variant={variant}>
      {/* Title */}
      <FadeIn delay={0} direction="up" distance={30}>
        <h2
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: COLORS.text,
            margin: '0 0 12px 0',
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
        <div
          style={{
            width: 60,
            height: 3,
            borderRadius: 2,
            background: accentColor,
            marginBottom: 48,
          }}
        />
      </FadeIn>

      {/* Two columns */}
      <div
        style={{
          display: 'flex',
          gap: 60,
          flex: 1,
        }}
      >
        {/* Left column */}
        <SlideIn delay={10} from="left" style={{ flex: 1 }}>
          <div
            style={{
              background: COLORS.bgGlass,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 16,
              padding: 40,
              height: '100%',
              backdropFilter: 'blur(10px)',
            }}
          >
            {leftTitle && (
              <h3
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  color: accentColor,
                  margin: '0 0 20px 0',
                }}
              >
                {leftTitle}
              </h3>
            )}
            <div style={{ fontSize: 22, color: COLORS.textMuted, lineHeight: 1.7 }}>
              {leftContent}
            </div>
          </div>
        </SlideIn>

        {/* Right column */}
        <SlideIn delay={18} from="right" style={{ flex: 1 }}>
          <div
            style={{
              background: COLORS.bgGlass,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 16,
              padding: 40,
              height: '100%',
              backdropFilter: 'blur(10px)',
            }}
          >
            {rightTitle && (
              <h3
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  color: accentColor,
                  margin: '0 0 20px 0',
                }}
              >
                {rightTitle}
              </h3>
            )}
            <div style={{ fontSize: 22, color: COLORS.textMuted, lineHeight: 1.7 }}>
              {rightContent}
            </div>
          </div>
        </SlideIn>
      </div>
    </SlideLayout>
  );
};
