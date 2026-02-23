'use client';

import React, { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import type { PlayerRef } from '@remotion/player';

interface TimelineProps {
  /** All slides' step frames (array of arrays) */
  allStepFrames: number[][];
  /** Currently active slide index */
  currentSlide: number;
  /** Currently active step index within current slide (-1 = none) */
  currentStep: number;
  /** Total slides */
  totalSlides: number;
  /** Slide names for display */
  slideNames: string[];
  /** Duration of each slide in frames */
  slideDuration: number;
  /** Transition duration overlap in frames */
  transitionDuration: number;
  /** Current playback frame (global) */
  currentPlaybackFrame: number;
  /** Total presentation duration in frames */
  totalDuration: number;
  /** Callback when step frames change for a slide */
  onStepFramesChange: (slideIndex: number, newFrames: number[]) => void;
  /** Callback to jump to a slide */
  onJumpToSlide: (slideIndex: number) => void;
  /** Player ref for seeking during drag */
  playerRef: React.RefObject<PlayerRef | null>;
  /** FPS */
  fps: number;
  /** Save callback */
  onSave?: () => void;
  /** Save status for visual feedback */
  saveStatus?: 'idle' | 'saved';
}

export const Timeline: React.FC<TimelineProps> = ({
  allStepFrames,
  currentSlide,
  currentStep,
  totalSlides,
  slideNames,
  slideDuration,
  transitionDuration,
  currentPlaybackFrame,
  totalDuration,
  onStepFramesChange,
  onJumpToSlide,
  playerRef,
  fps,
  onSave,
  saveStatus,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const [draggingInfo, setDraggingInfo] = useState<{
    slideIdx: number;
    stepIdx: number;
    frame: number;
  } | null>(null);
  const [hoverFrame, setHoverFrame] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);

  // Effective slide length (non-overlapping portion)
  const effectiveSlideLength = slideDuration - transitionDuration;

  // Get global frame where a slide starts
  const getSlideStartFrame = useCallback(
    (index: number) => index * effectiveSlideLength,
    [effectiveSlideLength]
  );

  // Convert global frame to percentage position
  const frameToPct = useCallback(
    (frame: number) => (frame / totalDuration) * 100,
    [totalDuration]
  );

  // Convert pixel position on bar to global frame
  const pxToGlobalFrame = useCallback(
    (clientX: number): number => {
      if (!barRef.current) return 0;
      const rect = barRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(ratio * totalDuration);
    },
    [totalDuration]
  );

  // Convert global frame to slide index and local frame
  const globalToLocal = useCallback(
    (globalFrame: number): { slideIdx: number; localFrame: number } => {
      let slideIdx = 0;
      for (let i = totalSlides - 1; i >= 0; i--) {
        if (globalFrame >= getSlideStartFrame(i)) {
          slideIdx = i;
          break;
        }
      }
      return {
        slideIdx,
        localFrame: globalFrame - getSlideStartFrame(slideIdx),
      };
    },
    [totalSlides, getSlideStartFrame]
  );

  // Format time
  const formatTime = useCallback(
    (frame: number) => `${(frame / fps).toFixed(1)}s`,
    [fps]
  );

  // --- Drag logic ---
  const handleMarkerMouseDown = useCallback(
    (e: React.MouseEvent, slideIdx: number, stepIdx: number, currentFrame: number) => {
      e.preventDefault();
      e.stopPropagation();
      const globalFrame = getSlideStartFrame(slideIdx) + currentFrame;
      setDraggingInfo({ slideIdx, stepIdx, frame: globalFrame });
    },
    [getSlideStartFrame]
  );

  useEffect(() => {
    if (!draggingInfo) return;

    const handleMove = (e: MouseEvent) => {
      const globalFrame = pxToGlobalFrame(e.clientX);
      // Constrain to the same slide
      const slideStart = getSlideStartFrame(draggingInfo.slideIdx);
      const slideEnd = slideStart + slideDuration;
      const clamped = Math.max(slideStart, Math.min(slideEnd, globalFrame));

      setDraggingInfo((prev) => prev ? { ...prev, frame: clamped } : null);

      // Seek player in real-time
      if (playerRef.current) {
        playerRef.current.pause();
        playerRef.current.seekTo(clamped);
      }
    };

    const handleUp = () => {
      if (draggingInfo) {
        const slideStart = getSlideStartFrame(draggingInfo.slideIdx);
        const localFrame = draggingInfo.frame - slideStart;
        const currentFrames = [...(allStepFrames[draggingInfo.slideIdx] || [])];
        currentFrames[draggingInfo.stepIdx] = Math.max(0, localFrame);
        onStepFramesChange(draggingInfo.slideIdx, currentFrames.sort((a, b) => a - b));
      }
      setDraggingInfo(null);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingInfo, pxToGlobalFrame, getSlideStartFrame, slideDuration, allStepFrames, onStepFramesChange, playerRef]);

  // --- Double-click to add step ---
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const globalFrame = pxToGlobalFrame(e.clientX);
      const { slideIdx, localFrame } = globalToLocal(globalFrame);
      const currentFrames = [...(allStepFrames[slideIdx] || [])];
      currentFrames.push(localFrame);
      onStepFramesChange(slideIdx, currentFrames.sort((a, b) => a - b));
    },
    [pxToGlobalFrame, globalToLocal, allStepFrames, onStepFramesChange]
  );

  // --- Right-click to remove step ---
  const handleContextMenu = useCallback(
    (e: React.MouseEvent, slideIdx: number, stepIdx: number) => {
      e.preventDefault();
      e.stopPropagation();
      const currentFrames = (allStepFrames[slideIdx] || []).filter((_, i) => i !== stepIdx);
      onStepFramesChange(slideIdx, currentFrames);
    },
    [allStepFrames, onStepFramesChange]
  );

  // --- Hover ---
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (draggingInfo) return;
      const globalFrame = pxToGlobalFrame(e.clientX);
      setHoverFrame(globalFrame);
      if (barRef.current) {
        const rect = barRef.current.getBoundingClientRect();
        setHoverX(e.clientX - rect.left);
      }
    },
    [pxToGlobalFrame, draggingInfo]
  );

  const handleMouseLeave = useCallback(() => {
    if (!draggingInfo) setHoverFrame(null);
  }, [draggingInfo]);

  // Playback position percentage
  const playbackPct = frameToPct(currentPlaybackFrame);

  return (
    <div style={{ width: '100%', padding: '8px 0', userSelect: 'none' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 6,
          padding: '0 2px',
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 600, color: '#888', letterSpacing: '0.05em' }}>
          TIMELINE · {totalSlides} slides · {formatTime(totalDuration)}
        </span>
        <span style={{ fontSize: 10, color: '#555' }}>
          duplo-clique = adicionar · botão direito = remover
        </span>
      </div>

      {/* Main timeline bar */}
      <div
        ref={barRef}
        onDoubleClick={handleDoubleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          position: 'relative',
          height: 56,
          background: '#111',
          borderRadius: 6,
          cursor: draggingInfo ? 'grabbing' : 'crosshair',
          border: '1px solid rgba(255,255,255,0.06)',
          overflow: 'visible',
          display: 'flex',
        }}
      >
        {/* Slide segments */}
        {Array.from({ length: totalSlides }).map((_, slideIdx) => {
          const slideStart = getSlideStartFrame(slideIdx);
          const isActive = slideIdx === currentSlide;
          const leftPct = frameToPct(slideStart);
          const widthPct = frameToPct(
            slideIdx < totalSlides - 1 ? effectiveSlideLength : slideDuration
          );

          return (
            <div
              key={slideIdx}
              onClick={() => onJumpToSlide(slideIdx)}
              style={{
                position: 'absolute',
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                top: 0,
                bottom: 0,
                background: isActive
                  ? 'rgba(122, 205, 124, 0.08)'
                  : 'transparent',
                borderRight:
                  slideIdx < totalSlides - 1
                    ? '1px solid rgba(255,255,255,0.08)'
                    : 'none',
                cursor: 'pointer',
                transition: 'background 0.2s',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '0 6px 3px',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  fontSize: 9,
                  color: isActive ? '#7ACD7C' : '#444',
                  fontWeight: isActive ? 700 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {slideIdx + 1}. {slideNames[slideIdx] || '...'}
              </span>
            </div>
          );
        })}

        {/* Step markers for ALL slides */}
        {allStepFrames.map((steps, slideIdx) => {
          const sorted = [...steps].sort((a, b) => a - b);
          const slideStart = getSlideStartFrame(slideIdx);

          return sorted.map((localFrame, stepIdx) => {
            const isDragging =
              draggingInfo?.slideIdx === slideIdx && draggingInfo?.stepIdx === stepIdx;
            const globalFrame = isDragging
              ? draggingInfo.frame
              : slideStart + localFrame;
            const pct = frameToPct(globalFrame);

            const isCurrentSlide = slideIdx === currentSlide;
            const isActive = isCurrentSlide && stepIdx === currentStep;
            const isPast = isCurrentSlide && currentStep >= 0 && stepIdx < currentStep;

            return (
              <React.Fragment key={`s${slideIdx}-step${stepIdx}`}>
                {/* Marker line */}
                <div
                  onMouseDown={(e) => handleMarkerMouseDown(e, slideIdx, stepIdx, localFrame)}
                  onContextMenu={(e) => handleContextMenu(e, slideIdx, stepIdx)}
                  style={{
                    position: 'absolute',
                    left: `${pct}%`,
                    top: -2,
                    bottom: -2,
                    width: isDragging ? 4 : 3,
                    marginLeft: isDragging ? -2 : -1.5,
                    background: isActive
                      ? '#ff4444'
                      : isPast
                        ? '#7ACD7C'
                        : '#e63946',
                    borderRadius: 2,
                    cursor: isDragging ? 'grabbing' : 'grab',
                    zIndex: isDragging ? 20 : 10,
                    transition: isDragging ? 'none' : 'left 0.15s ease',
                    boxShadow: isDragging
                      ? '0 0 12px rgba(230, 57, 70, 0.6)'
                      : isActive
                        ? '0 0 8px rgba(255, 68, 68, 0.4)'
                        : 'none',
                  }}
                />

                {/* Drag tooltip */}
                {isDragging && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${pct}%`,
                      top: -32,
                      transform: 'translateX(-50%)',
                      background: 'rgba(230, 57, 70, 0.95)',
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 700,
                      fontFamily: 'monospace',
                      padding: '3px 8px',
                      borderRadius: 4,
                      boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
                      pointerEvents: 'none',
                      whiteSpace: 'nowrap',
                      zIndex: 30,
                    }}
                  >
                    f{globalFrame - slideStart} · {formatTime(globalFrame)}
                  </div>
                )}
              </React.Fragment>
            );
          });
        })}

        {/* Playback position indicator */}
        <div
          style={{
            position: 'absolute',
            left: `${playbackPct}%`,
            top: 0,
            bottom: 0,
            width: 2,
            marginLeft: -1,
            background: '#fff',
            borderRadius: 1,
            zIndex: 15,
            pointerEvents: 'none',
            transition: 'left 0.05s linear',
            boxShadow: '0 0 6px rgba(255,255,255,0.3)',
          }}
        />

        {/* Hover cursor */}
        {hoverFrame !== null && !draggingInfo && (
          <>
            <div
              style={{
                position: 'absolute',
                left: `${frameToPct(hoverFrame)}%`,
                top: 0,
                bottom: 0,
                width: 1,
                background: 'rgba(255,255,255,0.15)',
                pointerEvents: 'none',
                zIndex: 5,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: hoverX,
                top: -24,
                transform: 'translateX(-50%)',
                background: '#222',
                color: '#aaa',
                fontSize: 9,
                fontFamily: 'monospace',
                padding: '2px 6px',
                borderRadius: 3,
                border: '1px solid #333',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                zIndex: 10,
              }}
            >
              frame {hoverFrame} · {formatTime(hoverFrame)}
            </div>
          </>
        )}
      </div>

      {/* Step management panel for current slide */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginTop: 8,
          padding: '0 2px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        {/* Steps list for current slide */}
        {(allStepFrames[currentSlide] || []).length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: 4,
              alignItems: 'center',
              flexWrap: 'wrap',
              flex: 1,
            }}
          >
            <span style={{ fontSize: 10, color: '#7ACD7C', fontWeight: 700, marginRight: 4 }}>
              Slide {currentSlide + 1} steps:
            </span>
            {[...(allStepFrames[currentSlide] || [])].sort((a, b) => a - b).map((frame, idx) => {
              const isActive = idx === currentStep;
              const isPast = currentStep >= 0 && idx < currentStep;
              return (
                <div
                  key={`step-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    background: isActive
                      ? 'rgba(230, 57, 70, 0.15)'
                      : isPast
                        ? 'rgba(122, 205, 124, 0.1)'
                        : 'rgba(255,255,255,0.04)',
                    border: isActive
                      ? '1px solid rgba(230, 57, 70, 0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 4,
                    padding: '2px 4px 2px 8px',
                    transition: 'all 0.2s',
                  }}
                >
                  {/* Step info — click to seek */}
                  <button
                    onClick={() => {
                      const globalFrame = getSlideStartFrame(currentSlide) + frame;
                      playerRef.current?.seekTo(globalFrame);
                      playerRef.current?.pause();
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: isActive ? '#e63946' : isPast ? '#7ACD7C' : '#888',
                      fontSize: 10,
                      fontWeight: isActive ? 700 : 500,
                      fontFamily: 'monospace',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    title={`Ir para step ${idx + 1} (frame ${frame})`}
                  >
                    #{idx + 1} f{frame} ({formatTime(frame)})
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => {
                      const updated = (allStepFrames[currentSlide] || []).filter((_, i) => i !== idx);
                      onStepFramesChange(currentSlide, updated);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#e6394688',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: '0 2px',
                      lineHeight: 1,
                      transition: 'color 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.color = '#ff4444';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.color = '#e6394688';
                    }}
                    title={`Remover step ${idx + 1}`}
                  >
                    ×
                  </button>
                </div>
              );
            })}

            {/* Clear all steps for this slide */}
            <button
              onClick={() => onStepFramesChange(currentSlide, [])}
              style={{
                background: 'none',
                border: '1px solid rgba(230, 57, 70, 0.2)',
                color: '#e6394688',
                fontSize: 9,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '3px 8px',
                borderRadius: 4,
                marginLeft: 4,
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                const btn = e.currentTarget as HTMLButtonElement;
                btn.style.background = 'rgba(230, 57, 70, 0.1)';
                btn.style.color = '#ff4444';
                btn.style.borderColor = 'rgba(230, 57, 70, 0.4)';
              }}
              onMouseLeave={(e) => {
                const btn = e.currentTarget as HTMLButtonElement;
                btn.style.background = 'none';
                btn.style.color = '#e6394688';
                btn.style.borderColor = 'rgba(230, 57, 70, 0.2)';
              }}
              title="Remover todos os steps deste slide"
            >
              🗑 limpar
            </button>
          </div>
        )}

        {(allStepFrames[currentSlide] || []).length === 0 && (
          <span style={{ fontSize: 10, color: '#555', fontStyle: 'italic' }}>
            Slide {currentSlide + 1} sem steps — duplo-clique na timeline para adicionar
          </span>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 9, color: '#444', fontFamily: 'monospace' }}>
            frame {currentPlaybackFrame} / {totalDuration}
          </span>
          {onSave && (
            <button
              onClick={onSave}
              style={{
                background: saveStatus === 'saved' ? 'rgba(122, 205, 124, 0.15)' : 'rgba(255,255,255,0.05)',
                border: saveStatus === 'saved'
                  ? '1px solid rgba(122, 205, 124, 0.4)'
                  : '1px solid rgba(255,255,255,0.1)',
                color: saveStatus === 'saved' ? '#7ACD7C' : '#888',
                fontSize: 10,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '3px 10px',
                borderRadius: 4,
                transition: 'all 0.2s',
              }}
              title="Salvar steps no navegador"
            >
              {saveStatus === 'saved' ? '✓ salvo!' : '💾 salvar'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
