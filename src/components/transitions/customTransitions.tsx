'use client';

/**
 * ====================================================
 * TRANSIÇÕES CUSTOMIZADAS — VERSÃO OTIMIZADA
 * ====================================================
 *
 * API do Remotion TransitionPresentation:
 *   component recebe: { children, presentationProgress, presentationDirection }
 *   retorno precisa de: { component, props }
 * ====================================================
 */

import React from 'react';
import type { TransitionPresentation } from '@remotion/transitions';

// ── ZOOM IN ─────────────────────────────────────────
// Slide atual aproxima suavemente e some, próximo aparece por baixo.
export function zoomIn(): TransitionPresentation<Record<string, unknown>> {
  return {
    component: ({ children, presentationProgress, presentationDirection }) => {
      const isExiting = presentationDirection === 'exiting';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            willChange: 'transform, opacity',
            transform: isExiting
              ? `scale(${1 + presentationProgress * 0.8})`
              : 'scale(1)',
            opacity: isExiting ? 1 - presentationProgress : 1,
            zIndex: isExiting ? 1 : 0,
          }}
        >
          {children}
        </div>
      );
    },
    props: {},
  };
}

// ── ZOOM OUT ────────────────────────────────────────
// Slide atual encolhe, próximo cresce por cima.
export function zoomOut(): TransitionPresentation<Record<string, unknown>> {
  return {
    component: ({ children, presentationProgress, presentationDirection }) => {
      const isExiting = presentationDirection === 'exiting';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            willChange: 'transform, opacity',
            transform: isExiting
              ? `scale(${1 - presentationProgress * 0.3})`
              : `scale(${0.7 + presentationProgress * 0.3})`,
            opacity: isExiting ? 1 - presentationProgress : presentationProgress,
            zIndex: isExiting ? 0 : 1,
          }}
        >
          {children}
        </div>
      );
    },
    props: {},
  };
}

// ── CROSS ZOOM ──────────────────────────────────────
// Zoom out + next zoom in, crossfade.
export function crossZoom(): TransitionPresentation<Record<string, unknown>> {
  return {
    component: ({ children, presentationProgress, presentationDirection }) => {
      const isExiting = presentationDirection === 'exiting';
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            willChange: 'transform, opacity',
            transform: isExiting
              ? `scale(${1 + presentationProgress * 2})`
              : `scale(${2.5 - presentationProgress * 1.5})`,
            opacity: isExiting
              ? Math.max(0, 1 - presentationProgress * 1.8)
              : Math.min(1, presentationProgress * 1.8),
            zIndex: isExiting ? 0 : 1,
          }}
        >
          {children}
        </div>
      );
    },
    props: {},
  };
}

// ── FLIP 3D ─────────────────────────────────────────
// Giro 3D no eixo Y.
export function flip3D(): TransitionPresentation<Record<string, unknown>> {
  return {
    component: ({ children, presentationProgress, presentationDirection }) => {
      const isExiting = presentationDirection === 'exiting';
      const rotation = isExiting
        ? presentationProgress * 90
        : -90 + presentationProgress * 90;
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            willChange: 'transform, opacity',
            transform: `perspective(1500px) rotateY(${rotation}deg)`,
            opacity: isExiting
              ? (presentationProgress > 0.5 ? 0 : 1)
              : (presentationProgress >= 0.5 ? 1 : 0),
            backfaceVisibility: 'hidden',
            zIndex: isExiting ? 0 : 1,
          }}
        >
          {children}
        </div>
      );
    },
    props: {},
  };
}
