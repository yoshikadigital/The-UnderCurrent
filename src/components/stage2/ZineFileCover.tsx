import React from 'react';
import { ArchivePaper } from '../../data/archivePapers';

interface ZineFileCoverProps {
  paper: ArchivePaper;
  children?: React.ReactNode;
}

/**
 * Cohesive pure-typographic archival drafting folder cover inside the Filing Cabinet.
 * Zero external or embedded raster images — uses a vermilion-red CSS halftone plate,
 * bold file numeral, title, Introduction excerpt, and Open Report button.
 */
export const ZineFileCover: React.FC<ZineFileCoverProps> = ({ paper, children }) => {
  const introText =
    paper.monograph?.sections?.[0]?.paragraphs?.[0] ?? paper.subtitle;

  return (
    <div
      className="relative w-full h-full overflow-hidden border border-[#141310] bg-[#EFECE3] text-[#141310] px-3.5 py-3 sm:px-6 sm:py-5 flex flex-col justify-between gap-2 md:gap-2.5"
      style={{
        backgroundImage:
          'radial-gradient(rgba(20,18,16,0.06) 0.7px, transparent 0.7px), linear-gradient(155deg, #F4F0E6 0%, #E5DFD2 100%)',
        backgroundSize: '14px 14px, 100% 100%',
      }}
    >
      {/* Subtle architectural drafting frame line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-[#141310]/15"
      />

      {/* Plain Title */}
      <div className="relative z-10 min-w-0 border-b border-[#141310]/30 pb-1.5 sm:pb-2">
        <div className="font-condensed font-black uppercase leading-[0.94] text-[19px] sm:text-[28px] tracking-[-0.01em] text-[#12110F] truncate">
          {paper.title}
        </div>
      </div>

      {/* Pure-CSS Vermilion Typographic Cover Plate + Introduction Excerpt + Open Action */}
      <div className="relative z-10 flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 flex-1 min-h-0 items-stretch pt-0.5">
        <div
          className="relative w-full h-[82px] md:h-auto md:col-span-5 border border-[#141310] bg-[#F23026] text-[#141310] overflow-hidden shrink-0 flex flex-col justify-between p-2.5 sm:p-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(20,18,16,0.22) 1px, transparent 1px)',
            backgroundSize: '7px 7px',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 sm:inset-2 border border-[#141310]/35"
          />

          <div className="relative z-10 flex items-center justify-between font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.16em] text-[#FAF6EC]/90">
            <span>Dossier</span>
            <span className="tabular-nums">{paper.fileNumber} / 06</span>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <span className="font-condensed font-black leading-[0.82] text-[44px] sm:text-[68px] text-[#141310] tracking-[-0.04em]">
              {paper.fileNumber}
            </span>
            <span className="font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.14em] text-[#FAF6EC] bg-[#141310] px-1.5 sm:px-2 py-0.5 sm:py-1 leading-none">
              {paper.readTime ?? 'Research'}
            </span>
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col justify-between gap-2 min-w-0 flex-1">
          <div className="space-y-1 min-h-0 overflow-hidden">
            <div className="font-mono text-[9px] sm:text-[9.5px] uppercase tracking-[0.14em] text-[#5B5449]">
              Introduction
            </div>
            <p className="font-reading text-[12px] md:text-[12.5px] leading-[1.44] md:leading-[1.48] text-[#221F1B] line-clamp-4 md:line-clamp-5">
              {introText}
            </p>
          </div>
          <div className="flex justify-end shrink-0">{children}</div>
        </div>
      </div>
    </div>
  );
};
