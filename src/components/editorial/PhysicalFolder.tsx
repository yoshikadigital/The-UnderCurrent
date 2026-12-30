import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Investigation } from '../../types';

export type FolderTone = 'manila' | 'slate' | 'olive' | 'burgundy' | 'charcoal' | 'sand';

interface PhysicalFolderProps {
  investigation: Investigation;
  index: number;
  tone?: FolderTone;
  tiltDeg?: number;
  onOpen: (slug: string) => void;
  tabPosition?: 'left' | 'center' | 'right';
}

const TONE_MAP: Record<
  FolderTone,
  {
    cover: string;
    coverDark: string;
    back: string;
    tab: string;
    ink: string;
    muted: string;
    accent: string;
    border: string;
  }
> = {
  manila: {
    cover: '#E8E0CC',
    coverDark: '#D7CDB4',
    back: '#C9BEA2',
    tab: '#DDD3BC',
    ink: '#11100E',
    muted: '#524B40',
    accent: '#D92323',
    border: 'rgba(17, 16, 14, 0.28)',
  },
  slate: {
    cover: '#5B6B73',
    coverDark: '#4D5C63',
    back: '#424F55',
    tab: '#53626A',
    ink: '#F7F3EA',
    muted: '#D7E0E4',
    accent: '#D9A62E',
    border: 'rgba(247, 243, 234, 0.24)',
  },
  olive: {
    cover: '#5A6148',
    coverDark: '#4B523B',
    back: '#3E4431',
    tab: '#515840',
    ink: '#F7F3EA',
    muted: '#DCE0CF',
    accent: '#D9A62E',
    border: 'rgba(247, 243, 234, 0.24)',
  },
  burgundy: {
    cover: '#752020',
    coverDark: '#601818',
    back: '#4F1212',
    tab: '#691C1C',
    ink: '#F7F3EA',
    muted: '#E8CDCD',
    accent: '#D9A62E',
    border: 'rgba(247, 243, 234, 0.24)',
  },
  charcoal: {
    cover: '#1D1B18',
    coverDark: '#11100E',
    back: '#0B0A09',
    tab: '#181613',
    ink: '#F4EFE4',
    muted: '#C2B7A3',
    accent: '#D92323',
    border: 'rgba(244, 239, 228, 0.22)',
  },
  sand: {
    cover: '#D9A62E',
    coverDark: '#C49422',
    back: '#AF821B',
    tab: '#CF9E2A',
    ink: '#11100E',
    muted: '#3D3010',
    accent: '#11100E',
    border: 'rgba(17, 16, 14, 0.26)',
  },
};

export function folderToneForCategory(category: Investigation['category']): FolderTone {
  switch (category) {
    case 'International Economics':
    case 'Economic Inequality':
      return 'manila';
    case 'Financial Markets':
      return 'charcoal';
    case 'Corporate Behaviour':
      return 'burgundy';
    case 'Public Policy':
      return 'slate';
    case 'Behavioural Economics':
      return 'olive';
    case 'Consumer Psychology':
      return 'sand';
    default:
      return 'manila';
  }
}

/**
 * Pure layered physical folder built with DOM + CSS 3D transforms (no flat folder images).
 * Hover produces independent perspective tilt, lift, and shadow spread.
 * Activation swings the front cover open along its left spine, elevates the inner
 * research sheet, and transitions directly into the investigation view.
 */
export const PhysicalFolder: React.FC<PhysicalFolderProps> = ({
  investigation,
  index,
  tone,
  tiltDeg = 0,
  onOpen,
  tabPosition,
}) => {
  const [hovered, setHovered] = useState(false);
  const [opening, setOpening] = useState(false);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });

  const resolvedTone = tone ?? folderToneForCategory(investigation.category);
  const palette = TONE_MAP[resolvedTone];
  const resolvedTab = tabPosition ?? (index % 3 === 0 ? 'left' : index % 3 === 1 ? 'center' : 'right');
  const tabOffsetClass =
    resolvedTab === 'left' ? 'left-3' : resolvedTab === 'center' ? 'left-1/2 -translate-x-1/2' : 'right-3';

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (opening) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen(investigation.slug);
    }, 360);
  };

  const baseTransform = opening
    ? 'translateY(-14px) rotateZ(0deg) scale(1.03)'
    : hovered
    ? `translateY(-10px) rotateZ(0deg) rotateX(${pointerTilt.rx}deg) rotateY(${pointerTilt.ry}deg)`
    : `translateY(0px) rotateZ(${tiltDeg}deg)`;

  return (
    <div
      className="relative pt-6 select-none"
      style={{ perspective: '1200px' }}
    >
      <button
        type="button"
        onClick={handleOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setHovered(false);
          setPointerTilt({ rx: 0, ry: 0 });
        }}
        aria-label={`Open investigation folder: ${investigation.title}`}
        style={{
          transform: baseTransform,
          transformStyle: 'preserve-3d',
          transition: opening
            ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
            : hovered
            ? 'transform 140ms ease-out'
            : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="group relative w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B1E1E]"
      >
        {/* Die-cut rear index tab ear */}
        <div
          className={`absolute -top-6 ${tabOffsetClass} h-7 w-32 sm:w-36 px-3 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] font-semibold`}
          style={{
            backgroundColor: palette.tab,
            color: palette.ink,
            clipPath: 'polygon(6% 0, 94% 0, 100% 100%, 0 100%)',
            boxShadow: '0 -2px 6px rgba(10, 10, 10, 0.14)',
          }}
        >
          <span className="truncate">{investigation.issueNumber.replace('Investigation ', 'File ')}</span>
          <span className="opacity-70">{String(index + 1).padStart(2, '0')}</span>
        </div>

        {/* Back folder board */}
        <div
          className="relative w-full min-h-[268px] border"
          style={{
            backgroundColor: palette.back,
            borderColor: palette.border,
            boxShadow: hovered || opening
              ? '0 26px 48px -18px rgba(10, 10, 10, 0.42), 0 8px 18px -6px rgba(10, 10, 10, 0.25)'
              : '0 14px 26px -14px rgba(10, 10, 10, 0.34), 0 4px 10px -4px rgba(10, 10, 10, 0.2)',
            transition: 'box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Inner document sheet stack peeking out from top edge */}
          <div
            aria-hidden="true"
            className="absolute inset-x-3 top-0 bottom-3 bg-[#EFE8DA] border border-[#C9BEA8]"
            style={{
              transform: opening
                ? 'translateY(-36px) rotate(-1.5deg)'
                : hovered
                ? 'translateY(-13px) rotate(-1deg)'
                : 'translateY(-6px) rotate(-0.6deg)',
              transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-2.5 top-1 bottom-2 bg-[#FAF7F0] border border-[#CFC5B0] px-4 py-3 flex flex-col justify-between text-[#1A1612]"
            style={{
              transform: opening
                ? 'translateY(-54px) rotate(0.4deg) scale(1.01)'
                : hovered
                ? 'translateY(-20px) rotate(0.6deg)'
                : 'translateY(-10px) rotate(0.5deg)',
              transition: 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#7D7262]">
                <span>Research Sheet · {investigation.provenance}</span>
                <span>{investigation.publishedDate}</span>
              </div>
              <div className="h-px bg-[#D7CCB6]" />
              <div className="font-serif text-xs italic text-[#2F2A24] line-clamp-2 pt-0.5">
                “{investigation.researchQuestion}”
              </div>
            </div>
            <div className="text-[10px] font-mono text-[#8B1E1E] font-semibold">
              {investigation.keyStat.value} — {investigation.keyStat.label}
            </div>
          </div>

          {/* Front hinged folder cover (swings open along left edge) */}
          <div
            className="relative z-10 min-h-[268px] p-5 sm:p-6 flex flex-col justify-between border-t overflow-hidden"
            style={{
              background: `linear-gradient(155deg, ${palette.cover} 0%, ${palette.coverDark} 100%)`,
              color: palette.ink,
              borderTopColor: 'rgba(255,255,255,0.22)',
              transformOrigin: 'left center',
              transform: opening ? 'rotateY(-118deg)' : hovered ? 'rotateY(-11deg)' : 'rotateY(0deg)',
              transition: opening
                ? 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              backfaceVisibility: 'hidden',
            }}
          >
            {/* Subtle paper fiber grain overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(0,0,0,0.28) 0.5px, transparent 0.5px), radial-gradient(rgba(255,255,255,0.22) 0.5px, transparent 0.5px)',
                backgroundSize: '8px 8px',
                backgroundPosition: '0 0, 4px 4px',
              }}
            />
            {/* Spine crease line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 w-px opacity-25"
              style={{ backgroundColor: palette.ink }}
            />

            <div className="relative z-10 pl-2 flex flex-col h-full justify-between gap-5">
              {opening && (
                <div className="stamp-slam absolute top-0 right-0 border-2 border-[#D92323] bg-[#F7F2E8]/95 text-[#D92323] font-mono text-[9px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 pointer-events-none z-20">
                  OPENED
                </div>
              )}
              {/* Quiet unboxed kicker */}
              <div className="flex items-start justify-between gap-3">
                <div className="font-mono text-[10px] leading-snug" style={{ color: palette.muted }}>
                  <span>{investigation.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{investigation.provenance}</span>
                </div>
                <span
                  aria-hidden="true"
                  className="shrink-0 w-2.5 h-2.5 rounded-full border opacity-65 mt-0.5"
                  style={{ borderColor: palette.accent, backgroundColor: 'rgba(0,0,0,0.18)' }}
                />
              </div>

              {/* Main handwritten/typeset dossier title */}
              <div className="space-y-2">
                <h3 className="font-serif text-[1.45rem] sm:text-[1.6rem] font-semibold leading-[1.12] tracking-[-0.01em] line-clamp-3">
                  {investigation.title}
                </h3>
                <p
                  className="text-xs leading-relaxed line-clamp-2"
                  style={{ color: palette.muted }}
                >
                  {investigation.dek}
                </p>
              </div>

              {/* Bottom ledger strip */}
              <div
                className="pt-3 border-t flex items-end justify-between gap-3"
                style={{ borderColor: palette.border }}
              >
                <div>
                  <div
                    className="font-mono text-lg font-bold tabular-nums leading-none"
                    style={{ color: palette.accent }}
                  >
                    {investigation.keyStat.value}
                  </div>
                  <div
                    className="font-mono text-[9.5px] mt-1 truncate max-w-[175px]"
                    style={{ color: palette.muted }}
                  >
                    {investigation.readTime} · {investigation.publishedDate}
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform"
                  style={{ color: palette.ink }}
                >
                  <span>Open</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};
