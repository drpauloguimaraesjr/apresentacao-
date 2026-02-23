'use client';

import React, { createContext, useContext, useRef, useCallback, useEffect, useState } from 'react';
import { useCurrentFrame } from 'remotion';

/**
 * Step-based AnimationTracker
 *
 * Flow:
 * 1. Each animation registers on mount → gets sequential index
 * 2. Based on `steps` config, each animation is assigned to a step group
 * 3. Only animations whose step is active will animate
 * 4. When ALL animations in the current step signal done → fire "slide-step-complete"
 * 5. page.tsx pauses the player
 * 6. User presses Next → "advance-step" event → next step activates → player resumes
 * 7. When all steps are done and user presses Next → go to next slide
 */

interface AnimationTrackerContextValue {
  /** Register an animation, returns its sequential index */
  register: () => number;
  /** Get the base frame for this animation (step activation frame + intra-step stagger) */
  getBaseFrame: (animIndex: number) => number;
  /** Check if this animation's step is currently active or already completed */
  isVisible: (animIndex: number) => boolean;
  /** Signal that an animation has finished (call from useEffect, NOT render!) */
  markDone: (animIndex: number) => void;
  /** Total number of steps for this slide */
  totalSteps: number;
}

const AnimationTrackerContext = createContext<AnimationTrackerContextValue | null>(null);

export function useAnimationTracker() {
  return useContext(AnimationTrackerContext);
}

interface AnimationTrackerProviderProps {
  children: React.ReactNode;
  /** How many animations per step. e.g. [3, 2, 2] */
  steps?: number[];
}

const INTRA_STEP_STAGGER = 8; // frames between animations within the same step

export const AnimationTrackerProvider: React.FC<AnimationTrackerProviderProps> = ({
  children,
  steps,
}) => {
  const frame = useCurrentFrame();
  const frameRef = useRef(frame);
  frameRef.current = frame;

  const counterRef = useRef(0);
  const [currentStep, setCurrentStep] = useState(0);
  const stepActivationFrames = useRef<number[]>([0]); // step 0 starts at frame 0
  const doneAnimsPerStep = useRef<Map<number, Set<number>>>(new Map());
  const firedSteps = useRef<Set<number>>(new Set());

  // If no steps defined, treat as single step with all animations
  const effectiveSteps = steps && steps.length > 0 ? steps : null;

  // Determine which step an animation belongs to
  const getStepForAnim = useCallback((animIndex: number): number => {
    if (!effectiveSteps) return 0;
    let cumulative = 0;
    for (let i = 0; i < effectiveSteps.length; i++) {
      cumulative += effectiveSteps[i];
      if (animIndex < cumulative) return i;
    }
    return effectiveSteps.length - 1;
  }, [effectiveSteps]);

  // How many animations are in a specific step
  const getAnimCountForStep = useCallback((step: number): number => {
    if (!effectiveSteps) return counterRef.current; // all animations in step 0
    return effectiveSteps[step] || 0;
  }, [effectiveSteps]);

  const register = useCallback(() => {
    return counterRef.current++;
  }, []);

  const getBaseFrame = useCallback((animIndex: number): number => {
    const step = getStepForAnim(animIndex);
    const activationFrame = stepActivationFrames.current[step];
    if (activationFrame === undefined) return 999999; // step not activated yet

    // Calculate position within step for stagger
    let startOfStep = 0;
    if (effectiveSteps) {
      for (let i = 0; i < step; i++) startOfStep += effectiveSteps[i];
    }
    const posInStep = animIndex - startOfStep;
    return activationFrame + posInStep * INTRA_STEP_STAGGER;
  }, [getStepForAnim, effectiveSteps]);

  const isVisible = useCallback((animIndex: number): boolean => {
    const step = getStepForAnim(animIndex);
    return step <= currentStep;
  }, [getStepForAnim, currentStep]);

  const markDone = useCallback((animIndex: number) => {
    const step = getStepForAnim(animIndex);
    if (firedSteps.current.has(step)) return;

    if (!doneAnimsPerStep.current.has(step)) {
      doneAnimsPerStep.current.set(step, new Set());
    }
    doneAnimsPerStep.current.get(step)!.add(animIndex);

    const doneCount = doneAnimsPerStep.current.get(step)!.size;
    const totalInStep = getAnimCountForStep(step);

    if (doneCount >= totalInStep) {
      firedSteps.current.add(step);
      // Dispatch step complete event — page.tsx will pause
      window.dispatchEvent(new CustomEvent('slide-step-complete', {
        detail: { step, totalSteps: effectiveSteps ? effectiveSteps.length : 1 },
      }));
    }
  }, [getStepForAnim, getAnimCountForStep, effectiveSteps]);

  const totalSteps = effectiveSteps ? effectiveSteps.length : 1;

  // Listen for "advance-step" from page.tsx
  useEffect(() => {
    const handler = () => {
      setCurrentStep(prev => {
        const next = prev + 1;
        stepActivationFrames.current[next] = frameRef.current;
        return next;
      });
    };
    window.addEventListener('advance-step', handler);
    return () => window.removeEventListener('advance-step', handler);
  }, []);

  return (
    <AnimationTrackerContext.Provider value={{ register, getBaseFrame, isVisible, markDone, totalSteps }}>
      {children}
    </AnimationTrackerContext.Provider>
  );
};
