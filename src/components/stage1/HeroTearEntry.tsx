import React, { useEffect, useRef, useState } from 'react';
import { getPaperBySlug } from '../../data/archivePapers';

interface HeroTearEntryProps {
  onOpenPaper: (slug: string) => void;
  onEnterDrawer: () => void;
  onSelectFileForDrawer: (slug: string) => void;
}

interface WindowHotspot {
  id: string;
  slug: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

const HERO_DESKTOP_URL = '/assets/aistudio/image_d9f9fb43.png';
const HERO_MOBILE_URL = '/assets/aistudio/image_d97c727a.png';

/**
 * 6 central hanging browser windows mapped 1-to-1 to the 6 core papers
 * on the widescreen desktop artwork (2048x1152, 16:9).
 */
const DESKTOP_HOTSPOTS: WindowHotspot[] = [
  {
    id: 'd-lead',
    slug: 'growth-without-equality-international-comparison',
    left: 28.6,
    top: 24.4,
    width: 7.4,
    height: 9.6,
  },
  {
    id: 'd-audit',
    slug: 'when-numbers-lie-accounting-reporting',
    left: 51.5,
    top: 27.0,
    width: 11.0,
    height: 14.0,
  },
  {
    id: 'd-failure',
    slug: 'anatomy-of-a-corporate-failure',
    left: 39.4,
    top: 38.6,
    width: 5.9,
    height: 11.4,
  },
  {
    id: 'd-prod-gap',
    slug: 'who-benefits-from-productivity-quantitative',
    left: 47.6,
    top: 37.6,
    width: 6.4,
    height: 9.6,
  },
  {
    id: 'd-discount',
    slug: 'psychology-of-a-discount',
    left: 30.4,
    top: 36.8,
    width: 9.1,
    height: 13.6,
  },
  {
    id: 'd-poor',
    slug: 'price-of-being-poor-household-economics',
    left: 54.9,
    top: 46.8,
    width: 6.6,
    height: 7.4,
  },
];

/**
 * 6 glowing hanging browser windows mapped 1-to-1 to the 6 core papers
 * on the vertical mobile portrait artwork (1344x1792, 3:4).
 */
const MOBILE_HOTSPOTS: WindowHotspot[] = [
  {
    id: 'm-lead',
    slug: 'growth-without-equality-international-comparison',
    left: 29.0,
    top: 24.8,
    width: 9.0,
    height: 5.0,
  },
  {
    id: 'm-audit',
    slug: 'when-numbers-lie-accounting-reporting',
    left: 52.4,
    top: 27.4,
    width: 12.6,
    height: 7.8,
  },
  {
    id: 'm-discount',
    slug: 'psychology-of-a-discount',
    left: 28.4,
    top: 34.3,
    width: 10.6,
    height: 6.0,
  },
  {
    id: 'm-failure',
    slug: 'anatomy-of-a-corporate-failure',
    left: 38.4,
    top: 35.8,
    width: 9.2,
    height: 6.5,
  },
  {
    id: 'm-prod-gap',
    slug: 'who-benefits-from-productivity-quantitative',
    left: 48.0,
    top: 33.4,
    width: 7.2,
    height: 5.2,
  },
  {
    id: 'm-poor',
    slug: 'price-of-being-poor-household-economics',
    left: 31.2,
    top: 52.0,
    width: 11.4,
    height: 6.0,
  },
];

export const HeroTearEntry: React.FC<HeroTearEntryProps> = ({
  onOpenPaper: _onOpenPaper,
  onEnterDrawer: _onEnterDrawer,
  onSelectFileForDrawer,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cordPivotRef = useRef<HTMLDivElement | null>(null);
  const cordSlideRef = useRef<HTMLButtonElement | null>(null);
  const warmGlowRef = useRef<HTMLDivElement | null>(null);

  const [lampOn, setLampOn] = useState(false);
  const [igniteKey, setIgniteKey] = useState(0);
  const [hoveredSpot, setHoveredSpot] = useState<WindowHotspot | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const lampOnRef = useRef(false);
  const pullStateRef = useRef({
    dragging: false,
    startY: 0,
    startX: 0,
    pullY: 0,
    velY: 0,
    swayAngle: 0,
    swayVel: 0,
    toggledDuringDrag: false,
    movedEnough: false,
  });

  const activeHotspots = isMobileViewport ? MOBILE_HOTSPOTS : DESKTOP_HOTSPOTS;
  const heroImageSrc = isMobileViewport ? HERO_MOBILE_URL : HERO_DESKTOP_URL;
  const hoveredPaper = hoveredSpot ? getPaperBySlug(hoveredSpot.slug) : null;

  const toggleLamp = () => {
    setLampOn((prev) => {
      const next = !prev;
      lampOnRef.current = next;
      if (next) setIgniteKey((k) => k + 1);
      if (!next) setHoveredSpot(null);
      return next;
    });
    pullStateRef.current.swayVel += lampOnRef.current ? -2.6 : 2.6;
  };

  // GPU-only spring & pendulum loop for the solitary light cord
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let rafId = 0;
    let alive = true;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      if (!alive || !isVisible) return;
      const dt = Math.min(0.0416, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const s = pullStateRef.current;

      if (!s.dragging) {
        const accelY = -230 * s.pullY - 17 * s.velY;
        s.velY += accelY * dt;
        s.pullY += s.velY * dt;
        if (Math.abs(s.pullY) < 0.05 && Math.abs(s.velY) < 0.05) {
          s.pullY = 0;
          s.velY = 0;
        }
      }

      const targetAngle = reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.65;
      const swayAccel = -14 * (s.swayAngle - targetAngle) - 3.0 * s.swayVel;
      s.swayVel += swayAccel * dt;
      s.swayAngle += s.swayVel * dt;

      if (cordPivotRef.current) {
        cordPivotRef.current.style.transform = `rotate(${(reducedMotion ? 0 : s.swayAngle).toFixed(
          3
        )}deg)`;
      }
      if (cordSlideRef.current) {
        cordSlideRef.current.style.transform = `translate3d(0, ${s.pullY.toFixed(2)}px, 0)`;
      }

      if (warmGlowRef.current && lampOnRef.current && !reducedMotion) {
        const breath =
          0.955 +
          Math.sin(elapsed * 2.8) * 0.025 +
          Math.sin(elapsed * 6.9) * 0.014;
        warmGlowRef.current.style.opacity = breath.toFixed(3);
      }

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
    io.observe(section);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, []);

  const handleCordPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = pullStateRef.current;
    s.dragging = true;
    s.startY = e.clientY;
    s.startX = e.clientX;
    s.toggledDuringDrag = false;
    s.movedEnough = false;
  };

  const handleCordPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = pullStateRef.current;
    if (!s.dragging) return;
    const dy = e.clientY - s.startY;
    const dx = e.clientX - s.startX;
    if (Math.abs(dy) > 10 || Math.abs(dx) > 10) s.movedEnough = true;
    s.pullY = Math.max(0, Math.min(48, dy * 0.9));
    s.swayVel += dx * 0.01;

    if (s.pullY >= 14 && !s.toggledDuringDrag) {
      s.toggledDuringDrag = true;
      toggleLamp();
    }
  };

  const handleCordPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = pullStateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!s.toggledDuringDrag) {
      s.velY = 270;
      s.pullY = Math.max(s.pullY, 18);
      toggleLamp();
    }
  };

  const handleCordPointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = pullStateRef.current;
    s.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero-top"
      aria-label="The Undercurrent"
      className="relative w-full h-[100dvh] bg-[#000000] text-[#F2EDE2] flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* Static SVG ink-bleed displacement filter (painted once — zero animation cost) */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="xerox-bleed" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.52"
              numOctaves="2"
              seed="7"
              result="grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="grain"
              scale="2.4"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feMorphology in="displaced" operator="dilate" radius="0.4" result="bleed" />
          </filter>
        </defs>
      </svg>

      {/* Responsive Artwork Stage: portrait 3:4 fills/covers mobile viewport, widescreen 16:9 on desktop */}
      <div
        className={`relative shrink-0 bg-[#000000] overflow-hidden ${
          isMobileViewport
            ? 'w-[max(100%,75dvh)] h-[max(100dvh,133.333vw)]'
            : 'w-full max-w-[177.78vh] aspect-[16/9]'
        }`}
      >
        {/* Base Artwork */}
        <img
          src={heroImageSrc}
          alt="Puppet hand with glowing strings suspending hanging browser windows across a dark room"
          draggable={false}
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Complete Pitch-Black Darkness Before the Cord Is Pulled */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[5] bg-[#000000] pointer-events-none transition-opacity duration-200 ease-out"
          style={{ opacity: lampOn ? 0 : 1 }}
        />

        {/* Warm Overhead Light Pool (ON state) */}
        <div
          key={`lit-pool-${igniteKey}`}
          aria-hidden="true"
          className={`absolute inset-0 z-[6] pointer-events-none transition-opacity duration-300 ease-out ${
            lampOn ? 'opacity-100 bulb-ignite' : 'opacity-0'
          }`}
          style={{
            background: isMobileViewport
              ? 'radial-gradient(ellipse 68% 58% at 52% 38%, rgba(255, 224, 174, 0.02) 0%, rgba(16, 11, 6, 0.14) 52%, rgba(4, 3, 3, 0.72) 84%, rgba(0, 0, 0, 0.94) 100%)'
              : 'radial-gradient(ellipse 52% 62% at 54% 34%, rgba(255, 224, 174, 0.03) 0%, rgba(16, 11, 6, 0.14) 44%, rgba(4, 3, 3, 0.72) 78%, rgba(0, 0, 0, 0.94) 100%)',
          }}
        />

        {/* Soft Warm Tungsten Spill concentrated near the hand & upper strings */}
        <div
          ref={warmGlowRef}
          aria-hidden="true"
          className={`absolute inset-0 z-[7] pointer-events-none mix-blend-screen transition-opacity duration-300 ease-out ${
            lampOn ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: isMobileViewport
              ? 'radial-gradient(ellipse 46% 36% at 55% 18%, rgba(255, 198, 118, 0.30) 0%, rgba(255, 166, 78, 0.11) 48%, rgba(0, 0, 0, 0) 78%)'
              : 'radial-gradient(ellipse 38% 50% at 62% 24%, rgba(255, 198, 118, 0.30) 0%, rgba(255, 166, 78, 0.12) 44%, rgba(0, 0, 0, 0) 76%)',
          }}
        />

        {/* Solitary Minimal White Light Cord (desktop anchored inside 16:9 stage) */}
        {!isMobileViewport && (
          <div
            ref={cordPivotRef}
            className="absolute top-0 left-[64.5%] z-[30] -translate-x-1/2 origin-top will-change-transform pointer-events-none"
          >
            <button
              ref={cordSlideRef}
              type="button"
              onPointerDown={handleCordPointerDown}
              onPointerMove={handleCordPointerMove}
              onPointerUp={handleCordPointerUp}
              onPointerCancel={handleCordPointerCancel}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pullStateRef.current.velY = 270;
                  pullStateRef.current.pullY = 18;
                  toggleLamp();
                }
              }}
              onClick={(e) => e.stopPropagation()}
              aria-pressed={lampOn}
              aria-label={lampOn ? 'Turn off light' : 'Turn on light'}
              className="pointer-events-auto flex flex-col items-center -mt-[56px] px-7 pb-7 cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5E4C8] touch-none will-change-transform group"
            >
              <span
                className={`w-[2px] h-[clamp(140px,22vh,255px)] transition-colors duration-300 ${
                  lampOn
                    ? 'bg-[#FFF5E2] shadow-[0_0_8px_rgba(255,214,142,0.55)]'
                    : 'bg-[#F2F2F2] group-hover:bg-[#FFFFFF]'
                }`}
              />
              <svg
                width="20"
                height="22"
                viewBox="0 0 20 22"
                aria-hidden="true"
                className="block -mt-[1px] overflow-visible"
              >
                <path
                  d="M7.8 0 H12.2 C12.4 6.5 13.4 11.2 17.4 16.4 C18.1 17.3 17.5 18.6 16.3 18.6 H3.7 C2.5 18.6 1.9 17.3 2.6 16.4 C6.6 11.2 7.6 6.5 7.8 0 Z"
                  className="transition-all duration-300"
                  fill={lampOn ? '#FFF4DE' : '#F4F4F4'}
                  style={{
                    filter: lampOn
                      ? 'drop-shadow(0 0 10px rgba(255, 206, 126, 0.72))'
                      : 'none',
                  }}
                />
              </svg>
            </button>
          </div>
        )}

        {/* Desktop Typography */}
        <div className="hidden md:block absolute left-[4.2%] top-[7.5%] z-[18] pointer-events-none">
          <h1 className="font-textile text-[clamp(2rem,3.8vw,4.35rem)] text-left">
            <span className="block">The</span>
            <span className="block mt-[-0.04em]">Undercurrent</span>
          </h1>
        </div>

        <div className="hidden md:block absolute right-[3.8%] top-[7%] w-[24.5%] z-[18] pointer-events-none">
          <p
            className="font-distressed text-[clamp(1.2rem,1.95vw,2.15rem)] text-left"
            style={{ filter: 'url(#xerox-bleed)' }}
          >
            <span className="block">An exploration</span>
            <span className="block">of ideas,</span>
            <span className="block">patterns, and</span>
            <span className="block">forces shaping</span>
            <span className="block">our economies</span>
            <span className="block">and societies,</span>
            <span className="block">one question</span>
            <span className="block">at a time.</span>
          </p>
        </div>

        {/* Subtle Overall Atmospheric Yellow Hue (desktop inside stage) */}
        {!isMobileViewport && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[22] pointer-events-none mix-blend-color transition-opacity duration-300"
              style={{
                background: '#D9B63A',
                opacity: lampOn ? 0.24 : 0.16,
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[21] pointer-events-none transition-opacity duration-300"
              style={{
                background: 'rgba(218, 178, 48, 0.085)',
                opacity: lampOn ? 0.85 : 0.55,
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[23] pointer-events-none transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(ellipse 18% 28% at 64.5% 15%, rgba(242, 202, 68, 0.34) 0%, rgba(218, 172, 38, 0.12) 48%, rgba(0, 0, 0, 0) 80%)',
                opacity: lampOn ? 0.9 : 0.82,
              }}
            />
          </>
        )}

        {/* 6 Interactive Case Window Hotspots */}
        <div
          className={`absolute inset-0 z-[15] ${
            lampOn ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {activeHotspots.map((spot) => {
            const paper = getPaperBySlug(spot.slug);
            const isHovered = hoveredSpot?.id === spot.id;

            return (
              <button
                key={spot.id}
                type="button"
                tabIndex={lampOn ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectFileForDrawer(spot.slug);
                }}
                onPointerEnter={() => setHoveredSpot(spot)}
                onPointerLeave={() =>
                  setHoveredSpot((prev) => (prev?.id === spot.id ? null : prev))
                }
                onFocus={() => setHoveredSpot(spot)}
                onBlur={() =>
                  setHoveredSpot((prev) => (prev?.id === spot.id ? null : prev))
                }
                aria-label={paper.title}
                className={`absolute bg-transparent cursor-pointer transition-all duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5E4C8] ${
                  isHovered
                    ? 'border border-[#F5E0BE]/90 bg-[#FFDCA0]/[0.09] shadow-[0_0_24px_rgba(255,208,136,0.28)]'
                    : 'border border-transparent'
                }`}
                style={{
                  left: `${spot.left}%`,
                  top: `${spot.top}%`,
                  width: `${spot.width}%`,
                  height: `${spot.height}%`,
                }}
              />
            );
          })}
        </div>

        {/* Desktop Plain Title-Only Hover Readout */}
        <div
          aria-live="polite"
          className={`hidden md:block pointer-events-none absolute left-1/2 bottom-10 -translate-x-1/2 z-[28] max-w-[90vw] transition-opacity duration-150 ${
            hoveredPaper && lampOn ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {hoveredPaper && (
            <div className="bg-[#090807]/90 border border-[#F5E0BE]/35 px-4 py-2 text-center">
              <div className="font-display text-[17px] leading-[1.15] text-[#FAF3E6] tracking-[-0.02em]">
                {hoveredPaper.title}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Viewport-Anchored Typography, Cord & Yellow Atmospheric Overlays */}
      {isMobileViewport && (
        <>
          {/* Mobile Title tucked cleanly into upper-left viewport space */}
          <div className="md:hidden absolute top-[4.8%] left-[4.5%] right-[36%] z-[18] pointer-events-none">
            <h1 className="font-textile text-[clamp(1.35rem,5.8vw,2.15rem)] text-left leading-[0.98]">
              <span className="block">The</span>
              <span className="block mt-[-0.04em]">Undercurrent</span>
            </h1>
          </div>

          {/* Mobile Distressed Statement stacked in upper-right viewport space */}
          <div className="md:hidden absolute right-[4%] top-[4.6%] w-[26%] z-[18] pointer-events-none">
            <p
              className="font-distressed text-[clamp(0.66rem,2.6vw,0.95rem)] text-left leading-[1.06]"
              style={{ filter: 'url(#xerox-bleed)' }}
            >
              <span className="block">An exploration</span>
              <span className="block">of ideas,</span>
              <span className="block">patterns, and</span>
              <span className="block">forces shaping</span>
              <span className="block">our economies</span>
              <span className="block">and societies,</span>
              <span className="block">one question</span>
              <span className="block">at a time.</span>
            </p>
          </div>

          {/* Subtle Overall Atmospheric Yellow Hue covering full mobile viewport */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[22] pointer-events-none mix-blend-color transition-opacity duration-300"
            style={{
              background: '#D9B63A',
              opacity: lampOn ? 0.24 : 0.16,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[21] pointer-events-none transition-opacity duration-300"
            style={{
              background: 'rgba(218, 178, 48, 0.085)',
              opacity: lampOn ? 0.85 : 0.55,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[23] pointer-events-none transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(ellipse 24% 24% at 66% 12%, rgba(242, 202, 68, 0.36) 0%, rgba(218, 172, 38, 0.12) 48%, rgba(0, 0, 0, 0) 80%)',
              opacity: lampOn ? 0.9 : 0.82,
            }}
          />

          {/* Solitary Minimal White Light Cord anchored to mobile viewport */}
          <div
            ref={cordPivotRef}
            className="absolute top-0 left-[66%] z-[30] -translate-x-1/2 origin-top will-change-transform pointer-events-none"
          >
            <button
              ref={cordSlideRef}
              type="button"
              onPointerDown={handleCordPointerDown}
              onPointerMove={handleCordPointerMove}
              onPointerUp={handleCordPointerUp}
              onPointerCancel={handleCordPointerCancel}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pullStateRef.current.velY = 270;
                  pullStateRef.current.pullY = 18;
                  toggleLamp();
                }
              }}
              onClick={(e) => e.stopPropagation()}
              aria-pressed={lampOn}
              aria-label={lampOn ? 'Turn off light' : 'Turn on light'}
              className="pointer-events-auto flex flex-col items-center -mt-[56px] px-7 pb-7 cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5E4C8] touch-none will-change-transform group"
            >
              <span
                className={`w-[2px] h-[clamp(112px,18dvh,175px)] transition-colors duration-300 ${
                  lampOn
                    ? 'bg-[#FFF5E2] shadow-[0_0_8px_rgba(255,214,142,0.55)]'
                    : 'bg-[#F2F2F2] group-hover:bg-[#FFFFFF]'
                }`}
              />
              <svg
                width="20"
                height="22"
                viewBox="0 0 20 22"
                aria-hidden="true"
                className="block -mt-[1px] overflow-visible"
              >
                <path
                  d="M7.8 0 H12.2 C12.4 6.5 13.4 11.2 17.4 16.4 C18.1 17.3 17.5 18.6 16.3 18.6 H3.7 C2.5 18.6 1.9 17.3 2.6 16.4 C6.6 11.2 7.6 6.5 7.8 0 Z"
                  className="transition-all duration-300"
                  fill={lampOn ? '#FFF4DE' : '#F4F4F4'}
                  style={{
                    filter: lampOn
                      ? 'drop-shadow(0 0 10px rgba(255, 206, 126, 0.72))'
                      : 'none',
                  }}
                />
              </svg>
            </button>
          </div>
        </>
      )}
    </section>
  );
};
