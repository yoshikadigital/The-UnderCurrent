import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ALL_ARCHIVE_PAPERS } from '../../data/archivePapers';
import { useWorkspace } from '../../context/WorkspaceContext';
import { ZineFileCover } from './ZineFileCover';

// 3 wide staggered tab lanes across the drawer so all 6 plain titles read cleanly and stay clickable in any order
const TAB_LANE_PCT = [2, 34, 66] as const;

export const FilingDrawer3D: React.FC = () => {
  const { state, openPaper, setFocusedSlug, setStage } = useWorkspace();
  const papers = ALL_ARCHIVE_PAPERS;

  const initialIdx = Math.max(
    0,
    papers.findIndex((p) => p.slug === state.focusedSlug)
  );
  const [activeIndex, setActiveIndex] = useState<number>(initialIdx);

  // Sync active folder immediately when arriving from a clicked hero window file
  useEffect(() => {
    const idx = papers.findIndex((p) => p.slug === state.focusedSlug);
    if (idx >= 0) setActiveIndex(idx);
  }, [state.focusedSlug, papers]);

  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsPortrait(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = Math.min(activeIndex, papers.length - 1);
  const activePaper = papers[safeIdx] ?? papers[0];

  const selectFolder = (idx: number) => {
    const clamped = (idx + papers.length) % papers.length;
    setActiveIndex(clamped);
    setFocusedSlug(papers[clamped].slug);
  };

  // Subtle zoomed-in 3D tilt parallax (GPU transform only, >=24fps, pauses off-screen)
  useEffect(() => {
    const stage = stageRef.current;
    const tiltEl = tiltRef.current;
    if (!stage || !tiltEl) return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    if (reducedMotion) return;

    let targetRX = 0;
    let targetRY = 0;
    let curRX = 0;
    let curRY = 0;
    let rafId = 0;
    let isVisible = true;
    let alive = true;
    let lastTime = performance.now();

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      targetRY = Math.max(-3.5, Math.min(3.5, nx * 3.0));
      targetRX = Math.max(-2.5, Math.min(2.5, -ny * 2.2));
    };

    const onLeave = () => {
      targetRX = 0;
      targetRY = 0;
    };

    const tick = (now: number) => {
      if (!alive || !isVisible) return;
      const dt = Math.min(0.0416, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const damp = 1 - Math.exp(-dt * 10);
      curRX += (targetRX - curRX) * damp;
      curRY += (targetRY - curRY) * damp;
      const baseScale = window.innerWidth < 768 ? 1 : 1.03;
      tiltEl.style.transform = `scale(${baseScale}) rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        if (vis === isVisible) return;
        isVisible = vis;
        if (isVisible) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        } else {
          window.cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(stage);

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const handleOpenActive = (slug = activePaper.slug) => {
    openPaper(slug);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectFolder(activeIndex - 1);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectFolder(activeIndex + 1);
    } else if (e.key === 'Enter') {
      handleOpenActive();
    }
  };

  return (
    <section
      id="filing-drawer"
      aria-label="Filing Cabinet"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative w-full min-h-[100dvh] flex items-center justify-center px-2.5 sm:px-8 pt-14 pb-6 md:py-12 overflow-x-clip outline-none select-none bg-[#F7F5F0] text-[#141310]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(20,18,16,0.08) 0.75px, transparent 0.75px), radial-gradient(ellipse 75% 65% at 50% 42%, #FFFFFF 0%, #F4F1EA 72%, #E9E4DA 100%)',
        backgroundSize: '28px 28px, 100% 100%',
      }}
    >
      {/* Subtle return link back to the cover */}
      <button
        type="button"
        onClick={() => setStage('cover')}
        className="absolute top-5 left-4 sm:top-7 sm:left-8 z-20 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#4E483F] hover:text-[#F23026] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>The Undercurrent</span>
      </button>

      {/* Zoomed-in 3D Architectural Open Filing Drawer (portrait on mobile, landscape on desktop) */}
      <div
        ref={stageRef}
        className="flex relative w-full max-w-[440px] md:max-w-[1060px] h-[min(86dvh,680px)] md:h-[670px] items-center justify-center"
        style={{ perspective: isPortrait ? '1300px' : '1750px' }}
      >
        <div
          ref={tiltRef}
          className="relative w-full md:max-w-[960px] h-full md:h-[610px] will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transform: isPortrait ? 'scale(1)' : 'scale(1.03)',
          }}
        >
          {/* Steel Drawer Back Wall & Tall Angled Side Rails enclosing all 6 folders */}
          <svg
            viewBox="0 0 920 610"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-[1] drop-shadow-[0_26px_44px_rgba(20,18,16,0.18)]"
            preserveAspectRatio="none"
          >
            <polygon
              points="86,26 834,26 894,478 26,478"
              fill="#DFDAD0"
              stroke="#141310"
              strokeWidth="1.8"
            />
            <polygon
              points="86,26 110,44 74,478 26,478"
              fill="#CFCAC0"
              stroke="#141310"
              strokeWidth="1.6"
            />
            <polygon
              points="834,26 810,44 846,478 894,478"
              fill="#CFCAC0"
              stroke="#141310"
              strokeWidth="1.6"
            />
            <line x1="74" y1="478" x2="846" y2="478" stroke="#141310" strokeWidth="1.6" />
          </svg>

          {/* Contained Interior Folder Stack — every folder stays strictly inside the drawer rails */}
          <div
            className="absolute left-[6%] right-[6%] md:left-[11%] md:right-[11%] top-[36px] md:top-[44px] bottom-[106px] md:bottom-[132px] z-[5] overflow-hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {papers.map((paper, idx) => {
              const diff = idx - safeIdx;
              const isActive = diff === 0;
              const laneLeft = TAB_LANE_PCT[idx % TAB_LANE_PCT.length];

              let translateY = 0;
              let translateZ = 0;
              let rotateX = 0;
              let zIndex = 10;

              if (isActive) {
                translateY = isPortrait ? 88 : 104;
                translateZ = 16;
                rotateX = 0;
                zIndex = 60;
              } else if (diff < 0) {
                const dist = Math.abs(diff);
                const step = Math.min(28, Math.floor((isPortrait ? 70 : 86) / Math.max(1, safeIdx)));
                translateY = Math.max(24, (isPortrait ? 84 : 98) - dist * step);
                translateZ = -Math.min(18, dist * 4);
                rotateX = 2.2;
                zIndex = Math.max(2, 40 - dist);
              } else {
                const frontCount = papers.length - 1 - safeIdx;
                const step = Math.min(22, Math.floor((isPortrait ? 52 : 104) / Math.max(1, frontCount)));
                translateY = Math.min(isPortrait ? 452 : 390, (isPortrait ? 404 : 326) + (diff - 1) * step);
                translateZ = Math.min(18, diff * 3);
                rotateX = -5.5;
                zIndex = 70 + diff;
              }

              return (
                <div
                  key={paper.slug}
                  style={{
                    position: 'absolute',
                    left: '2%',
                    right: '2%',
                    top: 0,
                    height: isActive ? (isPortrait ? '302px' : '284px') : isPortrait ? '260px' : '250px',
                    zIndex,
                    transformOrigin: '50% 100%',
                    transform: `translate3d(0, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg)`,
                    transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Plain Title-Only Clickable Tab */}
                  <button
                    type="button"
                    onClick={() => selectFolder(idx)}
                    aria-pressed={isActive}
                    className={`absolute -top-[24px] h-[25px] px-1.5 sm:px-2.5 border border-b-0 border-[#141310] rounded-t-[8px] font-mono text-[8px] sm:text-[9.5px] tracking-[0.02em] cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center ${
                      isActive
                        ? 'bg-[#141310] text-[#FFFFFF] font-semibold'
                        : 'bg-[#F4F1EA] text-[#141310] hover:bg-[#F23026] hover:text-[#FFFFFF]'
                    }`}
                    style={{
                      left: `${laneLeft}%`,
                      width: '32%',
                    }}
                  >
                    <span className="truncate">{paper.title}</span>
                  </button>

                  {/* Folder Sheet Body */}
                  <div
                    onClick={() => {
                      if (isActive) {
                        handleOpenActive(paper.slug);
                      } else {
                        selectFolder(idx);
                      }
                    }}
                    className={`w-full h-full border border-[#141310] rounded-tr-[6px] cursor-pointer overflow-hidden ${
                      isActive ? 'bg-[#FFFFFF]' : 'bg-[#F0ECE2] hover:bg-[#FAF7F0]'
                    }`}
                    style={{
                      boxShadow: isActive
                        ? '0 12px 28px -12px rgba(0,0,0,0.5)'
                        : '0 2px 6px rgba(0,0,0,0.16)',
                    }}
                  >
                    {isActive ? (
                      <ZineFileCover paper={paper}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenActive(paper.slug);
                          }}
                          className="px-4 py-1.5 bg-[#141310] text-[#FFFFFF] font-mono text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-[#F23026] hover:text-[#FFFFFF] border border-[#141310] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Open Report
                        </button>
                      </ZineFileCover>
                    ) : (
                      <div className="px-3 pt-2 font-mono text-[10px] text-[#4E493F] truncate">
                        {paper.title}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Crisp Steel Drawer Front Face + Recessed Handle */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[112px] md:h-[138px] z-[95]">
            <svg
              viewBox="0 0 920 140"
              className="w-full h-full block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <rect
                x="0"
                y="0"
                width="920"
                height="9"
                fill="#F0ECE3"
                stroke="#141310"
                strokeWidth="1.6"
              />
              <polygon
                points="0,9 920,9 866,138 54,138"
                fill="#E6E1D6"
                stroke="#141310"
                strokeWidth="1.8"
              />
              <rect
                x="374"
                y="44"
                width="172"
                height="50"
                rx="24"
                fill="#D4CFC4"
                stroke="#141310"
                strokeWidth="1.6"
              />
              <path
                d="M392 61 Q460 55 528 61 L524 70 Q460 65 396 70 Z"
                fill="#EFECE3"
                stroke="#141310"
                strokeWidth="1.3"
              />
              <path
                d="M390 75 Q460 69 530 75 L526 84 Q460 79 394 84 Z"
                fill="#EFECE3"
                stroke="#141310"
                strokeWidth="1.3"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
