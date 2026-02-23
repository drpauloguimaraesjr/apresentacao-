'use client';

import React from 'react';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn, ScaleIn, TypeWriter } from '../animations';

interface TitleSlideProps {
  title: string;
  subtitle?: string;
  author?: string;
  date?: string;
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
}

export const TitleSlide: React.FC<TitleSlideProps> = ({
  title,
  subtitle,
  author,
  date,
  variant = 'accent',
  accentColor = COLORS.accent,
}) => {
  return (
    <SlideLayout variant={variant}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          gap: 24,
        }}
      >
        {/* Decorative line */}
        <ScaleIn delay={0}>
          <div
            style={{
              width: 80,
              height: 4,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${accentColor}, ${COLORS.gradient2})`,
            }}
          />
        </ScaleIn>

        {/* Title */}
        <FadeIn delay={8} direction="up" distance={30}>
          <h1
            style={{
              fontSize: 72,
              fontWeight: 800,
              color: COLORS.text,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              margin: 0,
              maxWidth: 1200,
            }}
          >
            {title}
          </h1>
        </FadeIn>

        {/* Subtitle */}
        {subtitle && (
          <FadeIn delay={18} direction="up" distance={20}>
            <p
              style={{
                fontSize: 28,
                color: COLORS.textMuted,
                fontWeight: 400,
                margin: 0,
                maxWidth: 800,
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </p>
          </FadeIn>
        )}

        {/* Author + Date */}
        {(author || date) && (
          <FadeIn delay={28} direction="up" distance={15}>
            <div
              style={{
                display: 'flex',
                gap: 20,
                alignItems: 'center',
                marginTop: 20,
              }}
            >
              {author && (
                <span
                  style={{
                    fontSize: 18,
                    color: accentColor,
                    fontWeight: 600,
                  }}
                >
                  {author}
                </span>
              )}
              {author && date && (
                <span style={{ color: COLORS.textSubtle }}>•</span>
              )}
              {date && (
                <span
                  style={{
                    fontSize: 18,
                    color: COLORS.textSubtle,
                    fontWeight: 400,
                  }}
                >
                  {date}
                </span>
              )}
            </div>
          </FadeIn>
        )}
      </div>
    </SlideLayout>
  );
};
