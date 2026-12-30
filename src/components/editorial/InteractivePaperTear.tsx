import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface InteractivePaperTearProps {
  title: string;
  subtitle: string;
  dek: string;
  byline: string;
  statValue: string;
  statLabel: string;
  onOpenLead: () => void;
  onOpenArchive: () => void;
}

const TORN_RED_PHOTO = '/src/assets/images/macro_torn_red_banknote_1798203919549.jpg';
const VAULT_NOTE_PHOTO = '/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg';

const SECTION_TICKS = [
  { num: '01', label: 'FILE' },
  { num: '02', label: 'CASES' },
  { num: '03', label: 'REDACT' },
  { num: '04', label: 'STRINGS' },
  { num: '05', label: 'GLOBE' },
];

export const InteractivePaperTear: React.FC<InteractivePaperTearProps> = ({
  title,
  subtitle,
  dek,
  byline,
  statValue,
  statLabel,
  onOpenLead,
  onOpenArchive,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullyOpen, setIsFullyOpen] = useState(false);
  const [stampPressed, setStampPressed] = useState(false);
  const [coords, setCoords] = useState({ x: 412, y: 188 });
  const dragStartRef = useRef<{ x: number; val: number; lastX: number; lastT: number; vel: number } | null>(null);

  // Zero-re-render GPU tear progress: 0 = nearly closed seam, 1 = torn wide open
  const rawTear = useMotionValue(0.32);
  const tearSpring = useSpring(rawTear, {
    stiffness: 200,
    damping: 26,
    mass: 0.9,
  });

  // Cursor-tracking engraved banknote parallax inside the torn window
  const rawMx = useMotionValue(0);
  const rawMy = useMotionValue(0);
  const smoothMx = useSpring(rawMx, { stiffness: 110, damping: 22, mass: 0.8 });
  const smoothMy = useSpring(rawMy, { stiffness: 110, damping: 22, mass: 0.8 });

  // Reticle dot position inside the aperture
  const reticleX = useMotionValue(0);
  const reticleY = useMotionValue(0);
  const smoothRetX = useSpring(reticleX, { stiffness: 260, damping: 30 });
  const smoothRetY = useSpring(reticleY, { stiffness: 260, damping: 30 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (p) => {
      if (isDragging || isFullyOpen) return;
      const target = Math.min(1, 0.32 + p * 0.95);
      rawTear.set(Math.max(rawTear.get(), target));
    });
    return () => unsub();
  }, [scrollYProgress, isDragging, isFullyOpen, rawTear]);

  // Derived GPU transforms: tear widens organically outward from the center seam
  const leftTearX = useTransform(tearSpring, (v) => `${-18 - v * 34}%`);
  const rightTearX = useTransform(tearSpring, (v) => `${18 + v * 34}%`);
  const leftRot = useTransform(tearSpring, (v) => -v * 2.4);
  const rightRot = useTransform(tearSpring, (v) => v * 2.4);

  const noteScale = useTransform(tearSpring, (v) => 1.18 - v * 0.1);
  const noteX = useTransform(smoothMx, [-1, 1], ['-3.2%', '3.2%']);
  const noteY = useTransform(smoothMy, [-1, 1], ['-2.4%', '2.4%']);
  const handleHintOpacity = useTransform(tearSpring, [0.25, 0.72], [1, 0]);
  const dossierOpacity = useTransform(tearSpring, [0.15, 0.7], [0.76, 1]);
  const dossierY = useTransform(tearSpring, [0.1, 0.8], [16, 0]);

  const filterId = useMemo(() => 'fibrous-tear-edge', []);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      val: rawTear.get(),
      lastX: e.clientX,
      lastT: performance.now(),
      vel: 0,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const rx = e.clientX - rect.left;
    const ry = e.clientY - rect.top;
    const nx = (rx / rect.width) * 2 - 1;
    const ny = (ry / rect.height) * 2 - 1;
    rawMx.set(nx);
    rawMy.set(ny);
    reticleX.set(rx);
    reticleY.set(ry);
    setCoords({
      x: Math.round(rx),
      y: Math.round(ry),
    });

    if (!isDragging || !dragStartRef.current) return;
    const now = performance.now();
    const dt = Math.max(1, now - dragStartRef.current.lastT);
    dragStartRef.current.vel = Math.abs(e.clientX - dragStartRef.current.lastX) / dt;
    dragStartRef.current.lastX = e.clientX;
    dragStartRef.current.lastT = now;

    const dist = Math.abs(e.clientX - dragStartRef.current.x) / (rect.width * 0.34);
    rawTear.set(Math.min(1, Math.max(0.08, dragStartRef.current.val + dist)));
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const fast = (dragStartRef.current?.vel ?? 0) > 0.6;
    setIsDragging(false);
    dragStartRef.current = null;
    if (fast || rawTear.get() > 0.56) {
      rawTear.set(1);
      setIsFullyOpen(true);
    } else if (rawTear.get() < 0.24) {
      rawTear.set(0.32);
      setIsFullyOpen(false);
    }
  };

  const toggleTear = () => {
    if (isFullyOpen || rawTear.get() > 0.85) {
      rawTear.set(0.32);
      setIsFullyOpen(false);
    } else {
      rawTear.set(1);
      setIsFullyOpen(true);
    }
  };

  const handleStampOpen = () => {
    setStampPressed(true);
    window.setTimeout(() => {
      onOpenLead();
    }, 260);
  };

  const scrollToAnchor = (idx: number) => {
    const targets = ['hero-anchor', 'cases-anchor', 'redaction-anchor', 'strings-anchor', 'globe-anchor'];
    const el = document.getElementById(targets[idx]);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero-anchor"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative w-full min-h-[84vh] max-h-[880px] overflow-hidden bg-[#11100E] border-b-2 border-[#11100E] select-none touch-pan-y ${
        isDragging ? 'cursor-grabbing' : !isFullyOpen ? 'cursor-ew-resize' : 'cursor-crosshair'
      }`}
    >
      {/* Inline SVG turbulence filter giving BOTH torn paper flaps genuine hairy ripped-cotton fibers */}
      <svg aria-hidden="true" className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter id={filterId} x="-15%" y="-5%" width="130%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032 0.14"
              numOctaves="4"
              seed="14"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="28"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* LAYER 1: Real Engraved Banknote & Archival Vault macro tracking cursor inside the aperture */}
      <motion.div
        style={{ scale: noteScale, x: noteX, y: noteY }}
        className="absolute inset-0 will-change-transform pointer-events-none"
      >
        <img
          src={TORN_RED_PHOTO}
          alt="Macro torn red paper over engraved banknote"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center contrast-[1.12] brightness-[0.98]"
        />
        {/* Secondary engraved wax-seal layer blending subtly into bottom right corner */}
        <img
          src={VAULT_NOTE_PHOTO}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.28] mix-blend-screen"
        />
      </motion.div>

      {/* Subtle vignette ONLY at edges so real torn crimson paper texture gleams at full richness */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(12,10,9,0.68)_100%)]"
      />

      {/* Minimal live hairline reticle tracking cursor across the aperture (hidden on touch) */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothRetX, y: smoothRetY }}
        className="pointer-events-none hidden md:block absolute top-0 left-0 z-10 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="relative w-12 h-12 rounded-full border border-[#FAF7F0]/35">
          <div className="absolute left-1/2 -top-4 -bottom-4 w-px bg-[#D92323]/65" />
          <div className="absolute top-1/2 -left-4 -right-4 h-px bg-[#D92323]/65" />
        </div>
      </motion.div>

      {/* LAYER 2: LEFT REAL PHOTOGRAPHIC TORN RED-PAPER FLAP (textured with macro photo + fibrous SVG edge) */}
      <motion.div
        aria-hidden="true"
        style={{
          x: leftTearX,
          rotate: leftRot,
          transformOrigin: 'left center',
        }}
        className="pointer-events-none absolute inset-y-[-6%] left-[-12%] w-[64%] z-20 will-change-transform"
      >
        <div
          className="relative w-full h-full"
          style={{ filter: 'drop-shadow(18px 0 28px rgba(0,0,0,0.72))' }}
        >
          {/* Raw white cotton pulp torn fiber rim peeking past crimson */}
          <div
            className="absolute inset-0 bg-[#EFE8D8]"
            style={{
              filter: `url(#${filterId})`,
              clipPath: 'polygon(0 0, 96% 0, 91% 22%, 95% 44%, 89% 68%, 94% 86%, 91% 100%, 0 100%)',
            }}
          />
          {/* Deep crimson archival paper using the REAL macro crimson photo */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              filter: `url(#${filterId})`,
              clipPath: 'polygon(0 0, 94.5% 0, 89.2% 22%, 93.2% 44%, 87.4% 68%, 92.2% 86%, 89.2% 100%, 0 100%)',
              backgroundColor: '#7A1115',
            }}
          >
            <img
              src={TORN_RED_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-left scale-125 brightness-[0.82] saturate-[1.35] contrast-[1.15]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2D0507]/72 via-[#8B1418]/45 to-[#B81D24]/30 mix-blend-multiply" />
          </div>
        </div>
      </motion.div>

      {/* LAYER 3: RIGHT REAL PHOTOGRAPHIC TORN RED-PAPER FLAP */}
      <motion.div
        aria-hidden="true"
        style={{
          x: rightTearX,
          rotate: rightRot,
          transformOrigin: 'right center',
        }}
        className="pointer-events-none absolute inset-y-[-6%] right-[-12%] w-[64%] z-20 will-change-transform"
      >
        <div
          className="relative w-full h-full"
          style={{ filter: 'drop-shadow(-18px 0 28px rgba(0,0,0,0.72))' }}
        >
          <div
            className="absolute inset-0 bg-[#EFE8D8]"
            style={{
              filter: `url(#${filterId})`,
              clipPath: 'polygon(4% 0, 100% 0, 100% 100%, 9% 100%, 6% 86%, 11% 68%, 5% 44%, 9% 22%)',
            }}
          />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              filter: `url(#${filterId})`,
              clipPath: 'polygon(5.5% 0, 100% 0, 100% 100%, 10.8% 100%, 7.8% 86%, 12.6% 68%, 6.8% 44%, 10.8% 22%)',
              backgroundColor: '#690D11',
            }}
          >
            <img
              src={TORN_RED_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-left scale-125 -scale-x-125 brightness-[0.76] saturate-[1.35] contrast-[1.18]"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#2D0507]/75 via-[#7A1115]/48 to-[#A81A20]/25 mix-blend-multiply" />
          </div>
        </div>
      </motion.div>

      {/* LAYER 4: Stark Moodboard-v2 Minimal Editorial HUD & Typed Lead Dossier Plate */}
      <div className="relative z-30 max-w-[1440px] mx-auto w-full min-h-[84vh] max-h-[880px] px-5 sm:px-9 py-8 flex flex-col justify-between pointer-events-none">
        {/* Top Sparse Archival Bar */}
        <div className="flex items-start justify-between gap-4 font-mono text-[11px] tracking-[0.12em] uppercase text-[#F4EFE4]/90">
          <div className="flex items-center gap-3 pointer-events-auto">
            <span className="px-2 py-0.5 bg-[#11100E]/80 border border-[#E8E0CC]/35 text-[#D9A62E]">
              FILE NO. 042
            </span>
            <span className="hidden sm:inline text-[#E8E0CC]/80">
              {String(coords.x).padStart(4, '0')} / {String(coords.y).padStart(4, '0')}
            </span>
          </div>

          {/* 01–05 Index Jump Rail */}
          <nav aria-label="Page sections" className="hidden md:flex items-center gap-1 pointer-events-auto">
            {SECTION_TICKS.map((t, i) => (
              <button
                key={t.num}
                type="button"
                onClick={() => scrollToAnchor(i)}
                className="px-2 py-1 text-[10px] bg-[#11100E]/70 border border-[#E8E0CC]/20 text-[#E8E0CC]/85 hover:text-[#FAF7F0] hover:border-[#D92323] transition-colors cursor-pointer"
              >
                {t.num} {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Vertical Rotated Side Rail (Moodboard signature) */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-5 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-[0.22em] uppercase text-[#E8E0CC]/70"
          style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
        >
          THE UNDERCURRENT — VOL. 04
        </div>

        {/* Center-Bottom Bone-Paper Typed Investigation Dossier Plate (no generic dark gradient wall!) */}
        <motion.div
          style={{ opacity: dossierOpacity, y: dossierY }}
          className="max-w-xl lg:ml-10 bg-[#EDE6D6]/96 text-[#11100E] border-2 border-[#11100E] shadow-[0_26px_64px_rgba(0,0,0,0.68)] p-6 sm:p-8 relative pointer-events-auto will-change-transform"
        >
          {/* Mustard archival tape holding corner */}
          <div
            aria-hidden="true"
            className="absolute -top-3.5 left-8 w-28 h-6 bg-[#D9A62E]/88 border border-[#9E7617]/40 -rotate-[1.5deg] shadow-sm flex items-center justify-center font-mono text-[9px] font-bold tracking-[0.12em] text-[#11100E]"
          >
            DOSSIER · 001
          </div>

          <div className="flex items-baseline justify-between gap-4 border-b border-[#11100E]/20 pb-2.5 mb-3">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#5A5349]">
              {byline}
            </span>
            <span className="font-mono text-xs font-bold text-[#D92323] tabular-nums shrink-0">
              {statValue}
            </span>
          </div>

          <h1 className="font-condensed uppercase text-4xl sm:text-6xl font-bold text-[#11100E] leading-[0.94] tracking-[0.01em]">
            {title}
          </h1>
          <p className="font-serif italic text-lg sm:text-xl text-[#3E372D] leading-snug mt-2.5">
            {subtitle}
          </p>
          <p className="text-xs sm:text-sm text-[#322E29] leading-relaxed mt-3 max-w-lg">
            {dek}
          </p>

          <div className="mt-5 pt-4 border-t border-[#11100E]/20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleStampOpen}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#11100E] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-sm font-bold hover:bg-[#D92323] transition-colors cursor-pointer"
              >
                <span>Open Case File</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <button
                type="button"
                onClick={onOpenArchive}
                className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#11100E] border-b border-[#11100E]/50 hover:text-[#D92323] hover:border-[#D92323] pb-0.5 cursor-pointer"
              >
                All Files
              </button>
            </div>
            <span className="font-mono text-[10px] text-[#5A5349] hidden sm:inline">
              {statLabel}
            </span>
          </div>

          {/* Real Stamp-Slam feedback on click */}
          {stampPressed && (
            <motion.div
              initial={{ scale: 2.3, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 0.94, rotate: -7 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              className="pointer-events-none absolute top-6 right-6 border-[3px] border-[#D92323] px-3 py-1 font-condensed uppercase font-bold text-xl tracking-[0.18em] text-[#D92323] bg-[#EDE6D6]/75"
            >
              OPENED
            </motion.div>
          )}
        </motion.div>

        {/* Bottom Controls: Subtle tear cue + toggle */}
        <div className="flex items-end justify-between gap-4">
          <motion.div
            style={{ opacity: handleHintOpacity }}
            className="font-mono text-[10.5px] tracking-[0.1em] uppercase text-[#E8E0CC]/90 bg-[#11100E]/75 border border-[#E8E0CC]/25 px-3 py-1.5"
          >
            ← Drag across sheet or scroll to tear wider →
          </motion.div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTear}
            className="pointer-events-auto px-3.5 py-2 bg-[#11100E]/92 text-[#E8E0CC] border border-[#E8E0CC]/40 font-mono text-[10.5px] uppercase tracking-[0.1em] hover:border-[#D92323] hover:text-[#FAF7F0] transition-colors cursor-pointer"
          >
            {isFullyOpen ? 'Fold sheet back' : 'Tear wide open'}
          </motion.button>
        </div>
      </div>
    </section>
  );
};
