'use client';

import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { PresentationComposition } from '../presentations/example/ExamplePresentation';
import { examplePresentation, SlideData } from '../presentations/example/data';
import { Timeline } from '../components/ui/Timeline';
import { SlideEditor } from '../components/ui/SlideEditor';
import {
  PRESENTATION_FPS,
  SLIDE_WIDTH,
  SLIDE_HEIGHT,
  SLIDE_DURATION_FRAMES,
  TRANSITION_DURATION_FRAMES,
} from '../remotion/constants';

export default function HomePage() {
  const playerRef = useRef<PlayerRef>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentStep, setCurrentStep] = useState(-1); // -1 = no step reached yet
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPresentMode, setIsPresentMode] = useState(false);
   const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Initialize from static data (SSR-safe), then hydrate from localStorage
  const [slidesData, setSlidesData] = useState<SlideData[]>(
    () => examplePresentation.slides.map((s) => ({ ...s }))
  );
  const [slideStepFrames, setSlideStepFrames] = useState<number[][]>(
    () => examplePresentation.slides.map((s) => [...(s.stepFrames || [])])
  );
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  // Only loads cache if it matches the current presentation (by title)
  useEffect(() => {
    try {
      const savedVersion = localStorage.getItem('presentation-version');
      // If the presentation source changed, discard old cache
      if (savedVersion !== examplePresentation.title) {
        localStorage.removeItem('presentation-slides-data');
        localStorage.removeItem('presentation-step-frames');
        localStorage.setItem('presentation-version', examplePresentation.title);
        return;
      }

      const savedSlides = localStorage.getItem('presentation-slides-data');
      if (savedSlides) {
        const parsed = JSON.parse(savedSlides);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSlidesData(parsed);

          const savedSteps = localStorage.getItem('presentation-step-frames');
          if (savedSteps) {
            const parsedSteps = JSON.parse(savedSteps);
            if (Array.isArray(parsedSteps) && parsedSteps.length === parsed.length) {
              setSlideStepFrames(parsedSteps);
              return;
            }
          }
          setSlideStepFrames(parsed.map((s: SlideData) => [...(s.stepFrames || [])]));
        }
      }
    } catch { /* ignore */ }
  }, []);

  const data = useMemo(() => ({
    ...examplePresentation,
    slides: slidesData,
  }), [slidesData]);

  const slideDuration = data.slideDuration || SLIDE_DURATION_FRAMES;
  const transitionDuration = data.transitionDuration || TRANSITION_DURATION_FRAMES;
  const totalSlides = data.slides.length;

  // Calculate total duration
  const totalDuration = useMemo(() => {
    return totalSlides * slideDuration - (totalSlides - 1) * transitionDuration;
  }, [totalSlides, slideDuration, transitionDuration]);

  // Effective slide length (excluding overlapping transition)
  const effectiveSlideLength = useMemo(
    () => slideDuration - transitionDuration,
    [slideDuration, transitionDuration]
  );

  // Get the frame where a slide STARTS
  const getSlideStartFrame = useCallback(
    (index: number) => index * effectiveSlideLength,
    [effectiveSlideLength]
  );

  // Get sorted step frames for a slide
  const getStepFramesForSlide = useCallback(
    (slideIndex: number): number[] => {
      return [...(slideStepFrames[slideIndex] || [])].sort((a, b) => a - b);
    },
    [slideStepFrames]
  );

  // Track frames that have already been paused at to avoid re-pausing
  const pausedAtFramesRef = useRef<Set<number>>(new Set());
  // Track current playback frame for the timeline
  const [currentPlaybackFrame, setCurrentPlaybackFrame] = useState(0);
  // Track current slide in a ref to avoid setting state every frame
  const currentSlideRef = useRef(0);
  // Flag to track if initial playback has been started (avoids autoPlay race)
  const initialPlayDoneRef = useRef(false);

  // Persistent frameupdate listener — always active, pauses at step frames
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onFrame = (e: any) => {
      const frame: number = e.detail.frame;
      setCurrentPlaybackFrame(frame);

      // Determine which slide we're on
      let slideIdx = 0;
      for (let i = totalSlides - 1; i >= 0; i--) {
        if (frame >= getSlideStartFrame(i)) {
          slideIdx = i;
          break;
        }
      }

      // Update currentSlide only when it actually changes
      if (currentSlideRef.current !== slideIdx) {
        currentSlideRef.current = slideIdx;
        setCurrentSlide(slideIdx);
        setCurrentStep(-1);
      }

      // Check if this frame matches a step frame for the current slide
      const steps = getStepFramesForSlide(slideIdx);
      const slideStart = getSlideStartFrame(slideIdx);

      for (let stepIdx = 0; stepIdx < steps.length; stepIdx++) {
        const stepGlobalFrame = slideStart + steps[stepIdx];

        // If we've reached (or passed) a step frame and haven't paused at it yet
        if (frame >= stepGlobalFrame && !pausedAtFramesRef.current.has(stepGlobalFrame)) {
          pausedAtFramesRef.current.add(stepGlobalFrame);
          player.pause();
          setIsPlaying(false);
          setCurrentStep(stepIdx);
          return;
        }
      }
    };

    player.addEventListener('frameupdate', onFrame);

    // Start playback AFTER listener is attached (avoids autoPlay race condition)
    if (!initialPlayDoneRef.current) {
      initialPlayDoneRef.current = true;
      player.seekTo(0);
      player.play();
      setIsPlaying(true);
    }

    return () => {
      player.removeEventListener('frameupdate', onFrame);
    };
  }, [totalSlides, getSlideStartFrame, getStepFramesForSlide]);

  // When seeking to a new slide, reset paused frames
  const seekToSlide = useCallback(
    (slideIndex: number) => {
      const player = playerRef.current;
      if (!player) return;
      const clampedIndex = Math.max(0, Math.min(slideIndex, totalSlides - 1));
      const startFrame = getSlideStartFrame(clampedIndex);

      // Clear paused-at frames for a fresh start
      pausedAtFramesRef.current.clear();
      player.seekTo(startFrame);
      player.play();
      setCurrentSlide(clampedIndex);
      setCurrentStep(-1);
      setIsPlaying(true);
    },
    [totalSlides, getSlideStartFrame]
  );

  // Advance: resume playing (next step will auto-pause, or continue to next slide)
  const goToNextSlide = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    const steps = getStepFramesForSlide(currentSlide);
    const slideStart = getSlideStartFrame(currentSlide);

    // Check if there are more steps ahead in this slide
    if (currentStep >= 0 && currentStep < steps.length - 1) {
      // Resume → frameupdate will catch the next step
      player.play();
      setIsPlaying(true);
    } else if (currentStep === steps.length - 1) {
      // Last step done → go to next slide
      const nextIndex = currentSlide + 1;
      if (nextIndex < totalSlides) {
        seekToSlide(nextIndex);
      }
    } else {
      // No steps or haven't hit any → just go next slide
      const nextIndex = Math.min(currentSlide + 1, totalSlides - 1);
      seekToSlide(nextIndex);
    }
  }, [currentSlide, currentStep, totalSlides, getStepFramesForSlide, getSlideStartFrame, seekToSlide]);

  // Navigate to previous slide
  const goToPrevSlide = useCallback(() => {
    const prevIndex = Math.max(currentSlide - 1, 0);
    seekToSlide(prevIndex);
  }, [currentSlide, seekToSlide]);

  // Jump to specific slide
  const jumpToSlide = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(index, totalSlides - 1));
      seekToSlide(clampedIndex);
    },
    [totalSlides, seekToSlide]
  );

  // Start presentation mode
  const startPresentation = useCallback(() => {
    setIsPresentMode(true);
    setIsFullscreen(true);
    containerRef.current?.requestFullscreen().catch(() => {});
    setTimeout(() => seekToSlide(0), 300);
  }, [seekToSlide]);

  // Stop presentation mode
  const stopPresentation = useCallback(() => {
    setIsPresentMode(false);
    playerRef.current?.pause();
    setIsPlaying(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Play/Pause toggle
  const togglePlay = useCallback(() => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pause();
    } else {
      playerRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  // Listen for fullscreen changes
  useEffect(() => {
    const handler = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
      if (!fs && isPresentMode) {
        setIsPresentMode(false);
        playerRef.current?.pause();
        setIsPlaying(false);
      }
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, [isPresentMode]);

  // Auto-focus
  useEffect(() => { containerRef.current?.focus(); }, []);

  // Steal focus back from player
  useEffect(() => {
    const handleClick = () => {
      setTimeout(() => containerRef.current?.focus(), 50);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  // Keyboard navigation (capture phase)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          e.stopPropagation();
          goToNextSlide();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          e.stopPropagation();
          goToPrevSlide();
          break;
        case ' ':
          e.preventDefault();
          e.stopPropagation();
          if (isPresentMode) {
            goToNextSlide();
          } else {
            togglePlay();
          }
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          e.stopPropagation();
          toggleFullscreen();
          break;
        case 'Home':
          e.preventDefault();
          jumpToSlide(0);
          break;
        case 'End':
          e.preventDefault();
          jumpToSlide(totalSlides - 1);
          break;
        case 'Escape':
          if (isPresentMode) {
            stopPresentation();
          } else if (isFullscreen) {
            document.exitFullscreen();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [goToNextSlide, goToPrevSlide, togglePlay, toggleFullscreen, jumpToSlide, totalSlides, isFullscreen, isPresentMode, stopPresentation]);



  // Callback to update step frames for a specific slide
  const handleStepFramesChange = useCallback(
    (slideIndex: number, newFrames: number[]) => {
      setSlideStepFrames((prev) => {
        const updated = [...prev];
        updated[slideIndex] = newFrames;
        return updated;
      });
      setSaveStatus('idle'); // Mark as unsaved
    },
    []
  );

  // Save step frames AND slide data to localStorage
  const handleSaveSteps = useCallback(() => {
    try {
      localStorage.setItem('presentation-step-frames', JSON.stringify(slideStepFrames));
      localStorage.setItem('presentation-slides-data', JSON.stringify(slidesData));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (e) {
      console.error('Failed to save:', e);
    }
  }, [slideStepFrames, slidesData]);

  // ── Slide manipulation callbacks ──

  const updateSlide = useCallback(
    (updated: SlideData) => {
      setSlidesData((prev) => {
        const copy = [...prev];
        copy[currentSlide] = updated;
        return copy;
      });
      setSaveStatus('idle');
    },
    [currentSlide]
  );

  const addSlide = useCallback(
    (afterIndex: number) => {
      const newSlide: SlideData = {
        type: 'content',
        title: 'Novo Slide',
        bullets: ['Ponto 1', 'Ponto 2'],
        variant: 'video',
      };
      setSlidesData((prev) => {
        const copy = [...prev];
        copy.splice(afterIndex + 1, 0, newSlide);
        return copy;
      });
      setSlideStepFrames((prev) => {
        const copy = [...prev];
        copy.splice(afterIndex + 1, 0, []);
        return copy;
      });
      setSaveStatus('idle');
    },
    []
  );

  const duplicateSlide = useCallback(
    (index: number) => {
      setSlidesData((prev) => {
        const copy = [...prev];
        copy.splice(index + 1, 0, { ...prev[index] });
        return copy;
      });
      setSlideStepFrames((prev) => {
        const copy = [...prev];
        copy.splice(index + 1, 0, [...(prev[index] || [])]);
        return copy;
      });
      setSaveStatus('idle');
    },
    []
  );

  const deleteSlide = useCallback(
    (index: number) => {
      setSlidesData((prev) => prev.filter((_, i) => i !== index));
      setSlideStepFrames((prev) => prev.filter((_, i) => i !== index));
      if (currentSlide >= slidesData.length - 1) {
        setCurrentSlide(Math.max(0, slidesData.length - 2));
      }
      setIsEditorOpen(false);
      setSaveStatus('idle');
    },
    [currentSlide, slidesData.length]
  );

  const moveSlide = useCallback(
    (from: number, to: number) => {
      setSlidesData((prev) => {
        const copy = [...prev];
        const [item] = copy.splice(from, 1);
        copy.splice(to, 0, item);
        return copy;
      });
      setSlideStepFrames((prev) => {
        const copy = [...prev];
        const [item] = copy.splice(from, 1);
        copy.splice(to, 0, item);
        return copy;
      });
      setCurrentSlide(to);
      setSaveStatus('idle');
    },
    []
  );

  // Slide names for timeline display
  const slideNames = useMemo(
    () => data.slides.map((s) => s.title || ''),
    [data.slides]
  );

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className="app-container"
      style={isFullscreen ? {
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        outline: 'none',
      } : { outline: 'none' }}
    >
      {/* Header — hidden in fullscreen */}
      {!isFullscreen && (
        <header className="header">
          <div className="header-logo">
            <div className="header-logo-icon">▶</div>
            <div>
              <div className="header-title">Presentation Studio</div>
              <div className="header-subtitle">Next.js + Remotion</div>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={toggleFullscreen}>
              ⛶ Tela Cheia
            </button>
            <button className="btn btn-primary" onClick={startPresentation}>
              ▶ Apresentar
            </button>
          </div>
        </header>
      )}

      {/* Main */}
      <main
        className={isFullscreen ? '' : 'main-content'}
        style={isFullscreen ? {
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
          position: 'relative',
        } : undefined}
      >
        {/* Slide info — hidden in fullscreen */}
        {!isFullscreen && (
          <div className="slide-info">
            <div className="slide-counter">
              Slide <span>{currentSlide + 1}</span> de{' '}
              <span>{totalSlides}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                className="btn btn-secondary"
                onClick={goToPrevSlide}
                style={{ padding: '8px 14px' }}
              >
                ← Anterior
              </button>
              <button
                className="btn btn-secondary"
                onClick={goToNextSlide}
                style={{ padding: '8px 14px' }}
              >
                Próximo →
              </button>
              <button
                className="btn btn-secondary"
                onClick={toggleFullscreen}
                style={{ padding: '8px 14px' }}
                title="Tela cheia (F)"
              >
                ⛶
              </button>
              <button
                className={`btn ${isEditorOpen ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setIsEditorOpen(!isEditorOpen)}
                style={{ padding: '8px 14px' }}
                title="Editar slide"
              >
                ✏️ Editar
              </button>
            </div>
          </div>
        )}

        {/* Player with independent video background */}
        <div
          className={isFullscreen ? '' : 'player-wrapper'}
          style={isFullscreen ? {
            width: '100vw',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#000',
            position: 'relative',
          } : { position: 'relative' }}
        >
          {/* Background video — OUTSIDE Remotion so it NEVER pauses */}
          <video
            src="/bg-video.mp4"
            autoPlay
            loop
            muted
            playsInline
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.3,
              pointerEvents: 'none',
              zIndex: 0,
              transform: 'translateZ(0)',
            }}
          />
          <Player
            ref={playerRef}
            component={PresentationComposition}
            inputProps={{ data }}
            durationInFrames={totalDuration}
            fps={PRESENTATION_FPS}
            compositionWidth={SLIDE_WIDTH}
            compositionHeight={SLIDE_HEIGHT}
            style={isFullscreen ? {
              width: '100%',
              height: '100%',
              position: 'relative',
              zIndex: 1,
            } : {
              width: '100%',
              aspectRatio: '16/9',
              position: 'relative',
              zIndex: 1,
            }}
            controls={false}
            autoPlay={false}
            loop={!isPresentMode}
            clickToPlay={false}
          />
        </div>

        {/* Timeline — below player in non-fullscreen */}
        {!isFullscreen && (
          <div style={{ marginTop: 16, width: '100%', maxWidth: 1200 }}>
            <Timeline
              allStepFrames={slideStepFrames}
              currentSlide={currentSlide}
              currentStep={currentStep}
              totalSlides={totalSlides}
              slideNames={slideNames}
              slideDuration={slideDuration}
              transitionDuration={TRANSITION_DURATION_FRAMES}
              currentPlaybackFrame={currentPlaybackFrame}
              totalDuration={totalDuration}
              onStepFramesChange={handleStepFramesChange}
              onJumpToSlide={jumpToSlide}
              playerRef={playerRef}
              fps={PRESENTATION_FPS}
              onSave={handleSaveSteps}
              saveStatus={saveStatus}
            />
          </div>
        )}

        {/* Fullscreen controls overlay — show on hover */}
        {isFullscreen && (
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '16px 40px 24px',
              background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 70%, transparent 100%)',
              display: 'flex',
              flexDirection: 'column' as const,
              gap: 4,
              opacity: 0.0,
              transition: 'opacity 0.3s ease',
              zIndex: 1000,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.opacity = '0';
            }}
          >
            {/* Mini timeline in fullscreen */}
            <div style={{ width: '100%', marginBottom: 12 }}>
              <Timeline
                allStepFrames={slideStepFrames}
                currentSlide={currentSlide}
                currentStep={currentStep}
                totalSlides={totalSlides}
                slideNames={slideNames}
                slideDuration={slideDuration}
                transitionDuration={TRANSITION_DURATION_FRAMES}
                currentPlaybackFrame={currentPlaybackFrame}
                totalDuration={totalDuration}
                onStepFramesChange={handleStepFramesChange}
                onJumpToSlide={jumpToSlide}
                playerRef={playerRef}
                fps={PRESENTATION_FPS}
                onSave={handleSaveSteps}
                saveStatus={saveStatus}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div style={{ color: '#888', fontSize: 14, fontWeight: 500 }}>
                Slide {currentSlide + 1} / {totalSlides}
                {isPresentMode && (
                  <span style={{ color: '#7ACD7C', marginLeft: 12, fontSize: 12 }}>
                    MODO APRESENTAÇÃO
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary" onClick={goToPrevSlide}>←</button>
                {!isPresentMode && (
                  <button className="btn btn-primary" onClick={togglePlay}>
                    {isPlaying ? '⏸' : '▶'}
                  </button>
                )}
                <button className="btn btn-secondary" onClick={goToNextSlide}>→</button>
                <button className="btn btn-secondary" onClick={stopPresentation}>
                  ✕ Sair
                </button>
              </div>
              <div style={{ color: '#555', fontSize: 12 }}>
                {isPresentMode
                  ? '← → ou Espaço = próximo · Esc = sair'
                  : '← → navegar · Espaço play · Esc sair'}
              </div>
            </div>
          </div>
        )}

        {/* Thumbnails — hidden in fullscreen */}
        {!isFullscreen && (
          <div className="thumbnails-section">
            <div className="thumbnails-title">Slides</div>
            <div className="thumbnails-grid">
              {data.slides.map((slideData, index) => (
                <button
                  key={index}
                  className={`thumbnail ${currentSlide === index ? 'active' : ''}`}
                  onClick={() => jumpToSlide(index)}
                >
                  <div className="thumbnail-number">{index + 1}</div>
                  <div className="thumbnail-label">
                    {slideData.title || slideData.quote?.substring(0, 30) + '...' || `Slide ${index + 1}`}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Slide Editor Panel */}
      {isEditorOpen && !isFullscreen && slidesData[currentSlide] && (
        <SlideEditor
          slide={slidesData[currentSlide]}
          slideIndex={currentSlide}
          totalSlides={totalSlides}
          onChange={updateSlide}
          onClose={() => setIsEditorOpen(false)}
          onAddSlide={addSlide}
          onDuplicateSlide={duplicateSlide}
          onDeleteSlide={deleteSlide}
          onMoveSlide={moveSlide}
        />
      )}
    </div>
  );
}
