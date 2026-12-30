import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Investigation } from '../../types';

interface OpenFilingDrawerProps {
  investigations: Investigation[];
  onOpen: (slug: string) => void;
  variant?: 'drawer' | 'spines';
  compact?: boolean;
}

const PAPER_GRAIN = '/src/assets/images/macro_bone_paper_desk_1798203922427.jpg';
const SHELF_BG = '/src/assets/images/macro_manila_ledger_folders_1798203920972.jpg';

const FOLDER_PHOTOS = [
  '/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg',
  '/src/assets/images/macro_fingerprint_redacted_ledger_1798203918708.jpg',
  '/src/assets/images/editorial_central_bank_colonnade_1797595648430.jpg',
  '/src/assets/images/editorial_exchange_architecture_1797645848411.jpg',
  '/src/assets/images/editorial_maritime_port_grid_1797595651033.jpg',
  '/src/assets/images/editorial_industrial_capital_1797645848001.jpg',
];

// Authentic matte buckram & archival manila cloth tones (zero glossy/neon)
const BINDER_STOCKS: {
  cloth: string;
  edge: string;
  tab: string;
  ink: string;
  sub: string;
  eyelet: string;
  hasTwine: boolean;
}[] = [
  { cloth: '#CBBFA4', edge: '#A89B7E', tab: '#DDD2B9', ink: '#161411', sub: '#4E4638', eyelet: '#7E653A', hasTwine: true },
  { cloth: '#5B6A72', edge: '#445158', tab: '#6A7A83', ink: '#F5F1E6', sub: '#D1DCE2', eyelet: '#8E7B52', hasTwine: false },
  { cloth: '#9F8866', edge: '#7F6A4B', tab: '#B29B77', ink: '#161411', sub: '#3B3123', eyelet: '#6E5A38', hasTwine: true },
  { cloth: '#1F2224', edge: '#111315', tab: '#2D3134', ink: '#F3EDE0', sub: '#B9B1A0', eyelet: '#9B8254', hasTwine: false },
  { cloth: '#D7CEBA', edge: '#B6AB94', tab: '#E5DEC9', ink: '#161411', sub: '#4D4539', eyelet: '#7C643C', hasTwine: false },
  { cloth: '#4F5740', edge: '#3B412F', tab: '#5E684E', ink: '#F3F0E6', sub: '#D1D8C4', eyelet: '#9C8150', hasTwine: true },
];

const PAPER_SPRING = {
  type: 'spring' as const,
  stiffness: 310,
  damping: 29,
  mass: 0.92,
};

/** Small realistic brass grommet eyelet matching archival binders */
const BrassEyelet: React.FC<{ color: string; className?: string }> = ({ color, className = '' }) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border-2 shadow-[inset_0_1px_2px_rgba(0,0,0,0.65),0_1px_1px_rgba(255,255,255,0.22)] ${className}`}
    style={{ borderColor: color, backgroundColor: '#15120F' }}
  />
);

/** Crisp metal paperclip SVG holding attached thumbnail photographs */
const Paperclip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 44"
    fill="none"
    className={`w-4 h-7 drop-shadow-[1px_2px_2px_rgba(0,0,0,0.5)] ${className}`}
  >
    <path
      d="M7 10V33C7 37.4183 10.5817 41 15 41C19.4183 41 23 37.4183 23 33V9C23 5.13401 19.866 2 16 2C12.134 2 9 5.13401 9 9V31C9 33.2091 10.7909 35 13 35C15.2091 35 17 33.2091 17 31V12"
      stroke="#CFCBC2"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const OpenFilingDrawer: React.FC<OpenFilingDrawerProps> = ({
  investigations,
  onOpen,
  variant = 'drawer',
  compact = false,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pulledSlug, setPulledSlug] = useState<string | null>(null);

  const handleActivate = (inv: Investigation, idx: number) => {
    if (hoveredIdx !== idx && window.matchMedia('(hover: none)').matches) {
      setHoveredIdx(idx);
      return;
    }
    setPulledSlug(inv.slug);
    window.setTimeout(() => {
      onOpen(inv.slug);
    }, 340);
  };

  // CASE FILES VARIANT (HomePage: thick stacked buckram case files with spine frames, grommets, twine, & peeking paper stacks)
  if (variant === 'spines') {
    return (
      <div
        className="relative w-full bg-[#1C1814] border-2 border-[#11100E] shadow-[0_28px_64px_-22px_rgba(17,16,14,0.7)] overflow-hidden"
        aria-label="Stacked archival case files"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Subtle real photograph of stacked linen archival binders for ambient room depth */}
        <img
          src={SHELF_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.22] blur-[1px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#171411]/70 via-[#171411]/55 to-[#0D0B09]/92"
        />

        <div className="relative z-10 p-4 sm:p-7 space-y-2.5">
          {investigations.map((inv, idx) => {
            const stock = BINDER_STOCKS[idx % BINDER_STOCKS.length];
            const photo = inv.image ?? FOLDER_PHOTOS[idx % FOLDER_PHOTOS.length];
            const isHovered = hoveredIdx === idx;
            const isPulled = pulledSlug === inv.slug;
            const fileCode = `CODE_${String(idx + 1).padStart(3, '0')}`;

            return (
              <motion.button
                key={inv.id}
                type="button"
                initial={{ opacity: 0, x: -18 }}
                animate={{
                  opacity: pulledSlug && !isPulled ? 0.42 : 1,
                  x: isPulled ? 28 : isHovered ? 16 : 0,
                  y: isPulled ? -6 : isHovered ? -2 : 0,
                }}
                transition={{
                  ...PAPER_SPRING,
                  opacity: { duration: 0.25, delay: pulledSlug ? 0 : idx * 0.04 },
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onClick={() => handleActivate(inv, idx)}
                style={{
                  backgroundColor: stock.cloth,
                  color: stock.ink,
                  borderColor: stock.edge,
                }}
                className="group relative w-full text-left border-t border-l border-b-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D92323] shadow-[0_14px_26px_rgba(0,0,0,0.58)] will-change-transform"
              >
                {/* Cloth/linen paper-stock macro grain multiplied over cover */}
                <img
                  src={PAPER_GRAIN}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.26] mix-blend-multiply"
                />

                {/* Right-side exposed thick stack of cream archival pages (REAL book/dossier thickness!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:flex flex-col justify-between absolute inset-y-[3px] right-0 w-8 sm:w-11 bg-[#EFE7D5] border-l border-[#9A8F79] shadow-[inset_3px_0_8px_rgba(0,0,0,0.28)]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(180deg, #E8DFCB 0px, #E8DFCB 2px, #B9AD95 2px, #B9AD95 3px, #F6F0E3 3px, #F6F0E3 5px)',
                  }}
                />

                {/* Main binder spine face */}
                <div className="relative z-10 pr-4 sm:pr-14 pl-4 sm:pl-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Brass grommet + optional archival twine tie + metal label holder */}
                  <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
                    <div className="hidden md:flex flex-col items-center gap-2 shrink-0 relative">
                      <BrassEyelet color={stock.eyelet} />
                      {stock.hasTwine && (
                        <span
                          aria-hidden="true"
                          className="w-[3px] h-5 bg-[#CFC2A5] border-x border-[#7E725C] rotate-[10deg] shadow-sm rounded-full"
                        />
                      )}
                    </div>

                    {/* Glued bone-paper brass-framed index label card (straight out of the stacked binders photo!) */}
                    <div className="bg-[#F6F1E4] text-[#11100E] border-2 border-[#6D5B39] px-3 py-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.3)] shrink-0 min-w-[106px]">
                      <div className="font-mono text-[9.5px] font-bold tracking-[0.1em] text-[#5A5349]">
                        {fileCode} //
                      </div>
                      <div className="font-condensed uppercase text-xs font-bold tracking-[0.06em] text-[#11100E] leading-tight">
                        {inv.category}
                      </div>
                    </div>

                    {/* Case File Title & Provenance */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-lg sm:text-2xl font-semibold leading-snug truncate">
                        {inv.title}
                      </h3>
                      <div
                        className="font-mono text-[10.5px] tracking-[0.04em] mt-0.5 truncate"
                        style={{ color: stock.sub }}
                      >
                        {inv.publishedDate} · {inv.readTime} · {inv.provenance}
                      </div>
                    </div>
                  </div>

                  {/* Right: Key Metric + Open Cue + second brass grommet */}
                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="font-condensed text-2xl sm:text-[1.7rem] font-bold tabular-nums leading-none">
                        {inv.keyStat.value}
                      </div>
                      <div
                        className="font-mono text-[9.5px] tracking-[0.04em] mt-0.5 max-w-[165px] truncate"
                        style={{ color: stock.sub }}
                      >
                        {inv.keyStat.label}
                      </div>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                      <BrassEyelet color={stock.eyelet} />
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>

                {/* Expandable sliding-out typed dossier sheet with paperclipped photo print on hover! */}
                <AnimatePresence initial={false}>
                  {(isHovered || isPulled) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-black/25 bg-[#F5EFE1] text-[#11100E] mr-0 sm:mr-11"
                    >
                      <div className="px-5 sm:px-7 py-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center relative">
                        {/* Paperclipped archival photo print */}
                        <div className="hidden md:block md:col-span-3 relative">
                          <Paperclip className="absolute -top-3 left-3 z-20 -rotate-12" />
                          <div className="bg-white p-1.5 pb-3 border border-[#C2B69E] shadow-[0_6px_14px_rgba(0,0,0,0.22)] -rotate-1">
                            <img
                              src={photo}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="w-full h-24 object-cover grayscale contrast-[1.15]"
                            />
                            <div className="font-mono text-[9px] text-[#5A5349] mt-1 tracking-[0.06em] truncate">
                              FIG {String(idx + 1).padStart(2, '0')} // ARCHIVE
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-7 space-y-1.5">
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D92323] font-semibold">
                            Case Summary // Typed Extract
                          </div>
                          <p className="font-serif italic text-base text-[#1E1B16] leading-snug">
                            {inv.subtitle}
                          </p>
                          <p className="text-xs text-[#3C362D] leading-relaxed line-clamp-2">
                            {inv.dek}
                          </p>
                        </div>

                        <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between gap-2">
                          <span className="border-2 border-[#D92323] px-2 py-0.5 font-condensed uppercase text-xs font-bold tracking-[0.16em] text-[#D92323] -rotate-3">
                            {isPulled ? 'OPENED' : 'OPEN FILE'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // DRAWER VARIANT (Research Room: top-down open metal filing cabinet with stepped tabs, peeking sheets, brass grommets & paperclipped thumbnails)
  const overlapPx = compact ? 76 : 74;
  const baseCardH = compact ? 176 : 210;
  const totalHeight = Math.max(
    compact ? 380 : 580,
    (investigations.length - 1) * overlapPx + baseCardH + 108
  );

  return (
    <div
      className="relative w-full bg-[#181512] border-[6px] border-[#2B251F] shadow-[0_26px_64px_-22px_rgba(17,16,14,0.75),inset_0_28px_68px_rgba(0,0,0,0.72)] px-3 sm:px-6 pt-20 pb-12 overflow-hidden"
      aria-label="Open archival filing drawer"
    >
      {/* Metal drawer rail shadow grooves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#090807] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-[#090807] to-transparent"
      />

      <div
        className="relative w-full"
        style={{ height: `${totalHeight}px` }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {investigations.map((inv, idx) => {
          const stock = BINDER_STOCKS[idx % BINDER_STOCKS.length];
          const photo = inv.image ?? FOLDER_PHOTOS[idx % FOLDER_PHOTOS.length];
          const isHovered = hoveredIdx === idx;
          const isPulled = pulledSlug === inv.slug;
          const tabPos = idx % 3 === 0 ? 'left-3 sm:left-6' : idx % 3 === 1 ? 'left-[30%]' : 'right-3 sm:right-6';

          let shiftY = 0;
          if (isPulled) shiftY = -80;
          else if (isHovered) shiftY = -54;
          else if (hoveredIdx !== null) {
            const dist = idx - hoveredIdx;
            if (dist === 1) shiftY = 40;
            else if (dist === 2) shiftY = 24;
            else if (dist > 2) shiftY = 12;
            else if (dist === -1) shiftY = -8;
          }

          return (
            <motion.button
              key={inv.id}
              type="button"
              initial={{ opacity: 0, y: 26 }}
              animate={{
                opacity: pulledSlug && !isPulled ? 0.44 : 1,
                y: shiftY,
                scale: isPulled ? 1.028 : isHovered ? 1.008 : 1,
              }}
              transition={{
                ...PAPER_SPRING,
                opacity: { duration: 0.25, delay: pulledSlug ? 0 : idx * 0.035 },
              }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onClick={() => handleActivate(inv, idx)}
              style={{
                top: `${idx * overlapPx}px`,
                zIndex: isPulled ? 90 : idx + 1,
                height: `${baseCardH}px`,
                backgroundColor: stock.cloth,
                color: stock.ink,
                boxShadow:
                  isHovered || isPulled
                    ? '0 -18px 36px rgba(0,0,0,0.6), 0 22px 42px rgba(0,0,0,0.7)'
                    : '0 -8px 18px rgba(0,0,0,0.45), 0 4px 12px rgba(0,0,0,0.38)',
              }}
              className="group absolute inset-x-0 w-full text-left border-t-2 border-black/30 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D92323] will-change-transform"
            >
              {/* Layered peeking cream typed dossier sheets sticking up inside the folder */}
              <motion.div
                aria-hidden="true"
                animate={{ y: isPulled ? -30 : isHovered ? -16 : -4, rotate: isHovered ? -0.4 : 0 }}
                transition={PAPER_SPRING}
                className="pointer-events-none absolute inset-x-4 sm:inset-x-9 top-0 h-12 bg-[#FAF5E8] border border-[#C7BCA5] shadow-sm -z-10"
              />
              <motion.div
                aria-hidden="true"
                animate={{ y: isPulled ? -20 : isHovered ? -10 : -2, rotate: isHovered ? 0.5 : 0 }}
                transition={PAPER_SPRING}
                className="pointer-events-none absolute inset-x-8 sm:inset-x-14 top-0 h-10 bg-[#ECE3CE] border border-[#B8AC94] -z-10"
              />

              {/* Stepped die-cut top tab with glued typed label */}
              <div
                style={{
                  backgroundColor: stock.tab,
                  color: stock.ink,
                  clipPath: 'polygon(4% 0, 96% 0, 100% 100%, 0 100%)',
                }}
                className={`absolute -top-7 ${tabPos} h-7 px-3.5 sm:px-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.07em] shadow-[0_-4px_10px_rgba(0,0,0,0.4)] border-t border-white/20`}
              >
                <span className="font-bold opacity-80">FILE {String(idx + 1).padStart(2, '0')}</span>
                <span className="uppercase truncate max-w-[140px] sm:max-w-[230px]">{inv.category}</span>
              </div>

              {/* Linen paper grain cover */}
              <div className="relative w-full h-full overflow-hidden">
                <img
                  src={PAPER_GRAIN}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.26] mix-blend-multiply"
                />

                <div className="relative z-10 h-full px-5 sm:px-8 pt-4 pb-5 flex flex-col justify-between">
                  {/* Top edge row: Brass grommets + glued typed label + title + metric */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <BrassEyelet color={stock.eyelet} className="hidden sm:inline-flex shrink-0" />
                      <div className="min-w-0">
                        <div className="inline-block bg-[#F6F1E4] text-[#11100E] border border-[#6D5B39] px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.08em] mb-1">
                          CODE_{String(idx + 1).padStart(3, '0')} // {inv.provenance.toUpperCase()}
                        </div>
                        <h3 className="font-serif text-xl sm:text-[1.65rem] font-semibold leading-tight truncate">
                          {inv.title}
                        </h3>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-3">
                      <span className="font-condensed text-2xl sm:text-3xl font-bold tabular-nums hidden sm:inline">
                        {inv.keyStat.value}
                      </span>
                      <BrassEyelet color={stock.eyelet} className="hidden md:inline-flex shrink-0" />
                    </div>
                  </div>

                  {/* Inside folder reveal: typed abstract + paperclipped thumbnail */}
                  <motion.div
                    animate={{
                      opacity: isHovered || isPulled ? 1 : 0.35,
                      y: isHovered || isPulled ? 0 : 8,
                    }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end border-t border-current/20 pt-3"
                  >
                    <div className="hidden md:flex md:col-span-2 relative items-end">
                      <Paperclip className="absolute -top-3 left-1 z-20 -rotate-12" />
                      <img
                        src={photo}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-24 h-16 object-cover bg-white p-1 border border-black/25 grayscale contrast-[1.12] -rotate-2 shadow-md"
                      />
                    </div>
                    <p className="md:col-span-8 text-xs sm:text-sm leading-relaxed line-clamp-2">
                      {inv.dek}
                    </p>
                    <div className="md:col-span-2 md:text-right flex md:flex-col items-center md:items-end justify-between gap-1">
                      <span className="border border-current/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                        {isPulled ? 'OPENED' : 'OPEN →'}
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
