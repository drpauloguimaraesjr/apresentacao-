'use client';

import React from 'react';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn, SlideIn } from '../animations';

interface ContentSlideProps {
  title: string;
  bullets: string[];
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
  icon?: string;
}

export const ContentSlide: React.FC<ContentSlideProps> = ({
  title,
  bullets,
  variant = 'default',
  accentColor = COLORS.accent,
  icon,
}) => {
  return (
    <SlideLayout variant={variant}>
      {/* Section header */}
      <FadeIn delay={0} direction="left" distance={40}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
          {icon && (
            <span style={{ fontSize: 36 }}>{icon}</span>
          )}
          <h2
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: COLORS.text,
              margin: 0,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </h2>
        </div>
      </FadeIn>

      {/* Accent line */}
      <FadeIn delay={5}>
        <div
          style={{
            width: 60,
            height: 3,
            borderRadius: 2,
            background: accentColor,
            marginBottom: 40,
          }}
        />
      </FadeIn>

      {/* Bullet points */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {bullets.map((bullet, index) => (
          <FadeIn
            key={index}
            delay={10 + index * 12}
            direction="up"
            distance={25}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 20,
              }}
            >
              {/* Bullet marker */}
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${accentColor}, ${COLORS.gradient2})`,
                  marginTop: 12,
                  flexShrink: 0,
                  boxShadow: `0 0 12px ${accentColor}40`,
                }}
              />
              <p
                style={{
                  fontSize: 28,
                  color: COLORS.textMuted,
                  fontWeight: 400,
                  margin: 0,
                  lineHeight: 1.6,
                }}
              >
                {bullet}
              </p>
            </div>
          </FadeIn>
        ))}
      </div>
    </SlideLayout>
  );
};
