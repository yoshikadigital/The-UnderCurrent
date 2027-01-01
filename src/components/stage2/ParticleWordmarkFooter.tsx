import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mail, MapPin, MessageSquareText } from 'lucide-react';

interface ParticleWordmarkFooterProps {
  onOpenResearcher: () => void;
  onReturnToCover: () => void;
}

interface InkParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  activeColor: '#F23026' | '#EAB308';
}

const WORDMARK_SRC = '/assets/aistudio/image_773eab7a.png';
const REST_COLOR = '#11100E';

export const ParticleWordmarkFooter: React.FC<ParticleWordmarkFooterProps> = ({
  onOpenResearcher,
  onReturnToCover,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallbackMode(true);
      return;
    }

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let alive = true;
    let isVisible = true;
    let rafId = 0;
    let particles: InkParticle[] = [];
    let cssWidth = 0;
    let cssHeight = 0;
    let imageObj: HTMLImageElement | null = null;
    let cropBounds: { sx: number; sy: number; sw: number; sh: number } | null = null;

    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
      radius: 76,
    };

    const computeCropBounds = (img: HTMLImageElement) => {
      const scanW = 512;
      const scanH = Math.max(
        1,
        Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * scanW)
      );
      const scanCanvas = document.createElement('canvas');
      scanCanvas.width = scanW;
      scanCanvas.height = scanH;
      const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
      if (!scanCtx) {
        return { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
      }

      scanCtx.drawImage(img, 0, 0, scanW, scanH);
      const data = scanCtx.getImageData(0, 0, scanW, scanH).data;

      let minX = scanW;
      let maxX = 0;
      let minY = scanH;
      let maxY = 0;

      for (let y = 0; y < scanH; y++) {
        for (let x = 0; x < scanW; x++) {
          const i = (y * scanW + x) * 4;
          const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (data[i + 3] > 110 && brightness < 150) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        return { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
      }

      const scaleX = img.naturalWidth / scanW;
      const scaleY = img.naturalHeight / scanH;
      const pad = 18;
      const sx = Math.max(0, Math.floor(minX * scaleX) - pad);
      const sy = Math.max(0, Math.floor(minY * scaleY) - pad);
      const sw = Math.min(img.naturalWidth - sx, Math.ceil((maxX - minX) * scaleX) + pad * 2);
      const sh = Math.min(img.naturalHeight - sy, Math.ceil((maxY - minY) * scaleY) + pad * 2);
      return { sx, sy, sw, sh };
    };

    const sampleParticlesFromImage = (img: HTMLImageElement) => {
      const rect = wrap.getBoundingClientRect();
      cssWidth = Math.max(260, Math.round(rect.width));
      cssHeight = Math.max(130, Math.round(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!cropBounds) {
        cropBounds = computeCropBounds(img);
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = cssWidth;
      offscreen.height = cssHeight;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) {
        setFallbackMode(true);
        return;
      }

      const cropAspect = cropBounds.sw / Math.max(1, cropBounds.sh);
      const padX = 10;
      const padY = 10;
      const maxW = Math.max(120, cssWidth - padX * 2);
      const maxH = Math.max(70, cssHeight - padY * 2);

      let drawW = maxW;
      let drawH = drawW / cropAspect;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * cropAspect;
      }

      const drawX = (cssWidth - drawW) / 2;
      const drawY = (cssHeight - drawH) / 2;

      offCtx.clearRect(0, 0, cssWidth, cssHeight);
      offCtx.drawImage(
        img,
        cropBounds.sx,
        cropBounds.sy,
        cropBounds.sw,
        cropBounds.sh,
        drawX,
        drawY,
        drawW,
        drawH
      );

      let data: Uint8ClampedArray;
      try {
        data = offCtx.getImageData(0, 0, cssWidth, cssHeight).data;
      } catch {
        setFallbackMode(true);
        return;
      }

      const nextParticles: InkParticle[] = [];
      const step = 2;

      for (let y = 0; y < cssHeight; y += step) {
        for (let x = 0; x < cssWidth; x += step) {
          const idx = (y * cssWidth + x) * 4;
          const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          const alpha = data[idx + 3];

          if (alpha <= 105 || brightness >= 162) continue;

          const size = brightness < 70 ? 2.1 : 1.7;
          const activeColor = (x * 7 + y * 13) % 2 === 0 ? '#F23026' : '#EAB308';

          nextParticles.push({
            homeX: x,
            homeY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            size,
            activeColor,
          });
        }
      }

      const maxParticles = 8500;
      if (nextParticles.length > maxParticles) {
        const ratio = nextParticles.length / maxParticles;
        const sampled: InkParticle[] = [];
        for (let i = 0; i < maxParticles; i++) {
          sampled.push(nextParticles[Math.floor(i * ratio)]);
        }
        particles = sampled;
      } else {
        particles = nextParticles;
      }

      if (particles.length === 0) {
        setFallbackMode(true);
        return;
      }
      renderFrame();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const rad = pointer.radius;
            if (distSq < rad * rad && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / rad) * 5.2;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          const hx = p.homeX - p.x;
          const hy = p.homeY - p.y;
          p.vx = (p.vx + hx * 0.11) * 0.79;
          p.vy = (p.vy + hy * 0.11) * 0.79;

          p.x += p.vx;
          p.y += p.vy;
        }

        const displacementSq =
          (p.x - p.homeX) * (p.x - p.homeX) + (p.y - p.homeY) * (p.y - p.homeY);
        const speedSq = p.vx * p.vx + p.vy * p.vy;
        const isMoving = displacementSq > 4.5 || speedSq > 0.35;

        ctx.fillStyle = isMoving ? p.activeColor : REST_COLOR;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    };

    const loop = () => {
      if (!alive || !isVisible || reducedMotion) return;
      renderFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reducedMotion || rafId) return;
      rafId = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const img = new Image();
    img.decoding = 'async';
    img.src = WORDMARK_SRC;
    img.onload = () => {
      if (!alive) return;
      imageObj = img;
      sampleParticlesFromImage(img);
      if (isVisible) startLoop();
    };
    img.onerror = () => {
      if (alive) setFallbackMode(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.active = true;
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      pointer.active = true;
      pointer.x = cx;
      pointer.y = cy;

      if (reducedMotion) return;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 135 && dist > 0.1) {
          const blast = (1 - dist / 135) * 15;
          p.vx += (dx / dist) * blast;
          p.vy += (dy / dist) * blast;
        }
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerup', onPointerLeave, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!alive || !imageObj) return;
      sampleParticlesFromImage(imageObj);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((entry) => entry.isIntersecting);
        isVisible = vis;
        if (vis) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    if (footerRef.current) io.observe(footerRef.current);

    return () => {
      alive = false;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerLeave);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      id="undercurrent-footer"
      className="relative w-full border-t-2 border-[#141310] bg-[#EFECE3] text-[#141310] overflow-x-clip"
      style={{
        backgroundImage:
          'radial-gradient(rgba(20,18,16,0.05) 0.75px, transparent 0.75px)',
        backgroundSize: '20px 20px',
      }}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Column: Editorial Desk */}
          <div className="lg:col-span-3 space-y-3.5 text-left">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F23026]">
              Editorial Desk
            </div>
            <p className="font-reading text-[13.5px] leading-[1.6] text-[#221F1B]">
              An independent publication for quantitative research, empirical
              reporting, and primary-source economic dossiers across macro,
              trade, corporate reporting, and household behaviour.
            </p>
            <div className="space-y-1 font-mono text-[10.5px] text-[#4E483F] border-t border-[#141310]/15 pt-2.5">
              <div>Published Monthly &amp; Annual Review</div>
              <div>Open Methodology · Auditable Datasets</div>
              <div>Corrections logged within 24 hours</div>
            </div>
            <div className="pt-1 flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E483F]">
              <button
                type="button"
                onClick={onReturnToCover}
                className="hover:text-[#F23026] underline decoration-[#141310]/30 underline-offset-4 transition-colors cursor-pointer"
              >
                Cover Stage
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 hover:text-[#F23026] underline decoration-[#141310]/30 underline-offset-4 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" />
                Top Drawer
              </button>
            </div>
          </div>

          {/* Center Column: Black Wordmark -> Red & Yellow when particles move */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <div
              ref={canvasWrapRef}
              className="relative w-full max-w-[560px] h-[170px] sm:h-[210px] md:h-[225px] flex items-center justify-center touch-none cursor-crosshair"
              aria-label="The Undercurrent interactive particle wordmark"
            >
              {fallbackMode ? (
                <img
                  src={WORDMARK_SRC}
                  alt="The Undercurrent"
                  className="max-w-full max-h-full object-contain mix-blend-multiply select-none"
                  draggable={false}
                />
              ) : (
                <canvas
                  ref={canvasRef}
                  className="block w-full h-full"
                  aria-hidden="true"
                />
              )}
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#4E483F]">
              Move ink particles
            </p>
          </div>

          {/* Right Column: Contact */}
          <div className="lg:col-span-3 space-y-3.5 text-left lg:text-right">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F23026]">
              Contact
            </div>
            <div className="space-y-2 font-mono text-[11px] text-[#1E1B17]">
              <a
                href="mailto:editorial@the-undercurrent.org"
                className="flex lg:justify-end items-center gap-2 hover:text-[#F23026] transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#141310] shrink-0 lg:order-2" />
                <span>editorial@the-undercurrent.org</span>
              </a>
              <a
                href="mailto:data@the-undercurrent.org"
                className="flex lg:justify-end items-center gap-2 hover:text-[#F23026] transition-colors break-all"
              >
                <span className="text-[#5B5449]">Data &amp; Tips:</span>
                <span>data@the-undercurrent.org</span>
              </a>
              <a
                href="mailto:submissions@the-undercurrent.org"
                className="flex lg:justify-end items-center gap-2 hover:text-[#F23026] transition-colors break-all"
              >
                <span className="text-[#5B5449]">Pitches:</span>
                <span>submissions@the-undercurrent.org</span>
              </a>
              <div className="flex lg:justify-end items-center gap-2 text-[#141310] font-semibold pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#F23026] shrink-0 lg:order-2" />
                <span>Bangalore</span>
              </div>
            </div>
            <p className="font-reading text-[12.5px] leading-[1.55] text-[#4E483F] border-t border-[#141310]/15 pt-2.5">
              For research collaborations, dataset verification, press
              inquiries, or reader submissions, write to the Bangalore desk.
            </p>
            <div className="pt-0.5 flex lg:justify-end">
              <button
                type="button"
                onClick={onOpenResearcher}
                className="inline-flex items-center gap-1.5 border border-[#141310] bg-[#141310] text-[#FAF8F3] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.1em] hover:bg-[#F23026] hover:border-[#F23026] transition-colors cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Ask AI Researcher</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Colophon */}
        <div className="mt-10 pt-5 border-t border-[#141310]/20 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B5449]">
          <span>The Undercurrent · Bangalore · Independent Research Archive</span>
          <span>Annual Edition · 31 December 2026</span>
        </div>
      </div>
    </footer>
  );
};
