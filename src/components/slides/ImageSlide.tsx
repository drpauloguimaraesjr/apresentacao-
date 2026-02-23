'use client';

import React from 'react';
import { Img } from 'remotion';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn, ScaleIn } from '../animations';

interface ImageSlideProps {
  title?: string;
  subtitle?: string;
  imageSrc?: string;
  imagePosition?: 'left' | 'right' | 'background' | 'center';
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
  overlay?: boolean;
}

export const ImageSlide: React.FC<ImageSlideProps> = ({
  title,
  subtitle,
  imageSrc,
  imagePosition = 'right',
  variant = 'default',
  accentColor = COLORS.accent,
  overlay = true,
}) => {
  if (imagePosition === 'background') {
    return (
      <SlideLayout variant="dark">
        {/* Background image */}
        {imageSrc && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
            }}
          >
            <Img
              src={imageSrc}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            {overlay && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(to top, ${COLORS.bgDark}ee 0%, ${COLORS.bgDark}80 40%, transparent 100%)`,
                }}
              />
            )}
          </div>
        )}

        {/* Text content */}
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            left: 100,
            right: 100,
            zIndex: 1,
          }}
        >
          {title && (
            <FadeIn delay={5} direction="up">
              <h2
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  color: COLORS.text,
                  margin: '0 0 16px 0',
                  textShadow: '0 2px 20px rgba(0,0,0,0.5)',
                }}
              >
                {title}
              </h2>
            </FadeIn>
          )}
          {subtitle && (
            <FadeIn delay={15} direction="up">
              <p
                style={{
                  fontSize: 24,
                  color: COLORS.textMuted,
                  margin: 0,
                  maxWidth: 700,
                }}
              >
                {subtitle}
              </p>
            </FadeIn>
          )}
        </div>
      </SlideLayout>
    );
  }

  // Side-by-side layout
  const isLeft = imagePosition === 'left';
  return (
    <SlideLayout variant={variant}>
      <div
        style={{
          display: 'flex',
          flexDirection: isLeft ? 'row-reverse' : 'row',
          gap: 60,
          flex: 1,
          alignItems: 'center',
        }}
      >
        {/* Text side */}
        <div style={{ flex: 1 }}>
          {title && (
            <FadeIn delay={5} direction="up">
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
                  marginBottom: 24,
                }}
              />
            </FadeIn>
          )}
          {subtitle && (
            <FadeIn delay={15} direction="up">
              <p
                style={{
                  fontSize: 24,
                  color: COLORS.textMuted,
                  margin: 0,
                  lineHeight: 1.7,
                }}
              >
                {subtitle}
              </p>
            </FadeIn>
          )}
        </div>

        {/* Image side */}
        <ScaleIn delay={10} style={{ flex: 1 }}>
          <div
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              border: `1px solid ${COLORS.border}`,
              boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${accentColor}15`,
              aspectRatio: '4/3',
              background: COLORS.bgCard,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {imageSrc ? (
              <Img
                src={imageSrc}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  fontSize: 64,
                  color: COLORS.textSubtle,
                }}
              >
                🖼️
              </div>
            )}
          </div>
        </ScaleIn>
      </div>
    </SlideLayout>
  );
};
