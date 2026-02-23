import React from 'react';
import { Composition } from 'remotion';
import { PresentationComposition, PresentationCompositionProps } from '../presentations/example/ExamplePresentation';
import { examplePresentation } from '../presentations/example/data';
import {
  PRESENTATION_FPS,
  SLIDE_WIDTH,
  SLIDE_HEIGHT,
  SLIDE_DURATION_FRAMES,
  TRANSITION_DURATION_FRAMES,
} from './constants';

const totalSlides = examplePresentation.slides.length;
const slideDuration = examplePresentation.slideDuration || SLIDE_DURATION_FRAMES;
const transitionDuration = examplePresentation.transitionDuration || TRANSITION_DURATION_FRAMES;
const totalDuration = totalSlides * slideDuration - (totalSlides - 1) * transitionDuration;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Apresentacao"
        component={PresentationComposition as any}
        durationInFrames={totalDuration}
        fps={PRESENTATION_FPS}
        width={SLIDE_WIDTH}
        height={SLIDE_HEIGHT}
        defaultProps={{
          data: examplePresentation,
        }}
      />
    </>
  );
};
