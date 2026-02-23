'use client';

import React from 'react';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { fade } from '@remotion/transitions/fade';
import { wipe } from '@remotion/transitions/wipe';

import { TitleSlide } from '../../components/slides/TitleSlide';
import { ContentSlide } from '../../components/slides/ContentSlide';
import { TwoColumnSlide } from '../../components/slides/TwoColumnSlide';
import { QuoteSlide } from '../../components/slides/QuoteSlide';
import { ImageSlide } from '../../components/slides/ImageSlide';
import { ChartSlide } from '../../components/slides/ChartSlide';
import { zoomIn, crossZoom, flip3D } from '../../components/transitions/customTransitions';
import { PresentationData, SlideData } from './data';
import { COLORS, SLIDE_DURATION_FRAMES, TRANSITION_DURATION_FRAMES } from '../../remotion/constants';

// ====================================================
// REPERTÓRIO DE TRANSIÇÕES
// Cada transição é usada ciclicamente entre os slides.
// Edite esta lista para mudar a sequência de efeitos!
// ====================================================
const transitions = [
  () => fade(),                                    // 0→1: fade suave
  () => zoomIn(),                                  // 1→2: zoom in (aproxima e abre)
  () => slide({ direction: 'from-right' }),        // 2→3: desliza da direita
  () => crossZoom(),                               // 3→4: zoom cruzado com blur
  () => wipe({ direction: 'from-left' }),          // 4→5: wipe da esquerda
  () => fade(),                                    // volta ao começo do ciclo
];

function getTransition(index: number) {
  return transitions[index % transitions.length]();
}

function renderSlide(slideData: SlideData) {
  switch (slideData.type) {
    case 'title':
      return (
        <TitleSlide
          title={slideData.title || ''}
          subtitle={slideData.subtitle}
          author={slideData.author}
          date={slideData.date}
          variant={slideData.variant}
          accentColor={slideData.accentColor}
        />
      );
    case 'content':
      return (
        <ContentSlide
          title={slideData.title || ''}
          bullets={slideData.bullets || []}
          variant={slideData.variant}
          accentColor={slideData.accentColor}
          icon={slideData.icon}
        />
      );
    case 'quote':
      return (
        <QuoteSlide
          quote={slideData.quote || ''}
          author={slideData.quoteAuthor || ''}
          role={slideData.quoteRole}
          variant={slideData.variant}
          accentColor={slideData.accentColor}
        />
      );
    case 'image':
      return (
        <ImageSlide
          title={slideData.title}
          subtitle={slideData.subtitle}
          imageSrc={slideData.imageSrc}
          imagePosition={slideData.imagePosition}
          variant={slideData.variant}
          accentColor={slideData.accentColor}
        />
      );
    case 'two-column':
      return (
        <TwoColumnSlide
          title={slideData.title || ''}
          leftTitle={slideData.leftTitle}
          rightTitle={slideData.rightTitle}
          leftContent={
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(slideData.leftBullets || []).map((b, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ color: COLORS.accent, fontSize: 14, marginTop: 4 }}>●</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          }
          rightContent={
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(slideData.rightBullets || []).map((b, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ color: COLORS.accentLight, fontSize: 14, marginTop: 4 }}>●</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          }
          variant={slideData.variant}
          accentColor={slideData.accentColor}
        />
      );
    case 'chart':
      return (
        <ChartSlide
          title={slideData.title || ''}
          chartType={slideData.chartType || 'bar'}
          chartData={slideData.chartData || []}
          variant={slideData.variant}
          accentColor={slideData.accentColor}
        />
      );
    default:
      return null;
  }
}

export interface PresentationCompositionProps {
  data: PresentationData;
}

export const PresentationComposition: React.FC<PresentationCompositionProps> = ({
  data,
}) => {
  const slideDuration = data.slideDuration || SLIDE_DURATION_FRAMES;
  const transitionDuration = data.transitionDuration || TRANSITION_DURATION_FRAMES;

  return (
    <TransitionSeries>
      {data.slides.map((slideData, index) => (
        <React.Fragment key={index}>
          <TransitionSeries.Sequence durationInFrames={slideDuration}>
            {renderSlide(slideData)}
          </TransitionSeries.Sequence>

          {index < data.slides.length - 1 && (
            <TransitionSeries.Transition
              presentation={getTransition(index)}
              timing={linearTiming({ durationInFrames: transitionDuration })}
            />
          )}
        </React.Fragment>
      ))}
    </TransitionSeries>
  );
};
