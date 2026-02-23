'use client';

import React from 'react';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn, ScaleIn } from '../animations';

interface QuoteSlideProps {
  quote: string;
  author: string;
  role?: string;
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
}

export const QuoteSlide: React.FC<QuoteSlideProps> = ({
  quote,
  author,
  role,
  variant = 'gradient',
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
          padding: '0 80px',
        }}
      >
        {/* Quote mark */}
        <ScaleIn delay={0} initialScale={0.3}>
          <div
            style={{
              fontSize: 120,
              lineHeight: 1,
              color: accentColor,
              opacity: 0.3,
              fontFamily: 'Georgia, serif',
              marginBottom: -20,
            }}
          >
            &ldquo;
          </div>
        </ScaleIn>

        {/* Quote text */}
        <FadeIn delay={10} direction="none">
          <p
            style={{
              fontSize: 36,
              color: COLORS.text,
              fontWeight: 400,
              fontStyle: 'italic',
              lineHeight: 1.6,
              margin: '0 0 40px 0',
              maxWidth: 1000,
            }}
          >
            {quote}
          </p>
        </FadeIn>

        {/* Author */}
        <FadeIn delay={22} direction="up" distance={15}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <div
              style={{
                width: 40,
                height: 2,
                background: accentColor,
                marginBottom: 16,
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: accentColor,
              }}
            >
              {author}
            </span>
            {role && (
              <span
                style={{
                  fontSize: 16,
                  color: COLORS.textSubtle,
                  fontWeight: 400,
                }}
              >
                {role}
              </span>
            )}
          </div>
        </FadeIn>
      </div>
    </SlideLayout>
  );
};
