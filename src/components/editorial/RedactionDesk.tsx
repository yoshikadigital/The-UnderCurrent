import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye, EyeOff, Stamp } from 'lucide-react';
import { StatDiscovery } from '../../data/archiveAndNotes';
import { RoutePage } from '../../types';

interface RedactionDeskProps {
  discoveries: StatDiscovery[];
  onNavigate: (page: RoutePage, id?: string) => void;
}

const FINGERPRINT_LEDGER = '/src/assets/images/macro_fingerprint_redacted_ledger_1798203918708.jpg';

export const RedactionDesk: React.FC<RedactionDeskProps> = ({ discoveries, onNavigate }) => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [stamps, setStamps] = useState<Record<string, 'VERIFIED' | 'FLAGGED' | null>>({});

  const allRevealed = discoveries.every((d) => revealed[d.id]);

  const toggleReveal = (id: string) => {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allRevealed) {
      setRevealed({});
    } else {
      const next: Record<string, boolean> = {};
      discoveries.forEach((d) => (next[d.id] = true));
      setRevealed(next);
    }
  };

  const cycleStamp = (id: string) => {
    setStamps((prev) => {
      const cur = prev[id];
      const next = cur === 'VERIFIED' ? 'FLAGGED' : cur === 'FLAGGED' ? null : 'VERIFIED';
      return { ...prev, [id]: next };
    });
    setRevealed((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="redaction-anchor"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 py-14 border-t border-[#BEB298]"
    >
      {/* Top Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#11100E] pb-4 mb-8">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D92323] font-semibold">
            03 // Declassified Evidence Ledger
          </div>
          <h2 className="font-condensed uppercase text-4xl sm:text-5xl font-bold text-[#11100E] leading-none mt-1">
            Redacted Findings
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-[#5A5349] hidden sm:inline">
            Hover or click black bars to lift · Stamp to verify
          </span>
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#11100E] bg-[#FAF7F0] text-[#11100E] font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-[#11100E] hover:text-[#FAF7F0] transition-colors cursor-pointer"
          >
            {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{allRevealed ? 'Restore Bars' : 'Declassify All'}</span>
          </button>
        </div>
      </div>

      {/* Aged Ledger Sheet with Real Fingerprint Photo Accent */}
      <div className="relative bg-[#F5EFE1] border-2 border-[#11100E] shadow-[0_24px_56px_-24px_rgba(17,16,14,0.45)] overflow-hidden">
        {/* Mustard tape banner along top edge */}
        <div
          aria-hidden="true"
          className="bg-[#D9A62E] border-b border-[#11100E] px-5 py-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#11100E]"
        >
          <span>EVIDENCE — DO NOT REMOVE</span>
          <span>LOG REF: TU-2026-REDACT</span>
        </div>

        {/* Real macro fingerprint & black ink photo watermark */}
        <img
          src={FINGERPRINT_LEDGER}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none select-none absolute right-0 top-10 w-64 sm:w-80 h-64 sm:h-80 object-cover opacity-[0.11] mix-blend-multiply"
        />

        <div className="relative z-10 divide-y divide-[#C9BEA6]">
          {discoveries.map((disc, idx) => {
            const isOpen = !!revealed[disc.id];
            const stamp = stamps[disc.id];

            return (
              <div
                key={disc.id}
                onMouseEnter={() => setRevealed((p) => ({ ...p, [disc.id]: true }))}
                className="relative grid grid-cols-1 md:grid-cols-12 gap-5 px-5 sm:px-8 py-6 items-start group hover:bg-[#FAF7F0]/75 transition-colors"
              >
                {/* Index & Redacted Figure */}
                <div className="md:col-span-3 space-y-1.5">
                  <div className="font-mono text-[10px] text-[#5A5349] uppercase tracking-[0.1em]">
                    EXHIBIT {String(idx + 1).padStart(2, '0')} // {disc.provenance}
                  </div>

                  {/* Interactive Censor Bar over the Headline Metric */}
                  <button
                    type="button"
                    onClick={() => toggleReveal(disc.id)}
                    className="relative inline-block overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D92323]"
                    aria-label={isOpen ? `Hide ${disc.figure}` : `Reveal redacted figure`}
                  >
                    <span className="font-condensed text-4xl font-bold text-[#D92323] tabular-nums tracking-[0.01em] block pr-2">
                      {disc.figure}
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        y: isOpen ? '-115%' : '0%',
                        opacity: isOpen ? 0.15 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#11100E] flex items-center px-2 font-mono text-[10px] text-[#E8E0CC]/80 tracking-[0.14em] uppercase"
                    >
                      [REDACTED]
                    </motion.span>
                  </button>
                </div>

                {/* Claim + Redacted Explanation Strip */}
                <div className="md:col-span-6 space-y-2">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#11100E] leading-snug">
                    {disc.headline}
                  </h3>

                  <button
                    type="button"
                    onClick={() => toggleReveal(disc.id)}
                    className="relative w-full text-left overflow-hidden cursor-pointer block"
                  >
                    <p className="text-sm text-[#322E29] leading-relaxed">{disc.explanation}</p>
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        scaleX: isOpen ? 0 : 1,
                        opacity: isOpen ? 0 : 1,
                      }}
                      style={{ transformOrigin: 'right center' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className="absolute inset-0 bg-[#11100E]"
                    />
                  </button>

                  <div className="font-mono text-[11px] text-[#5A5349] pt-0.5 flex flex-wrap items-center gap-3">
                    <span>{isOpen ? disc.sourceLabel : 'Source sealed — hover or click to peel'}</span>
                    {isOpen && (
                      <button
                        type="button"
                        onClick={() => onNavigate(disc.targetRoute, disc.targetId)}
                        className="inline-flex items-center gap-1 text-[#11100E] underline hover:text-[#D92323] cursor-pointer"
                      >
                        <span>Inspect file</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Interactive Rubber Stamp Action */}
                <div className="md:col-span-3 flex md:flex-col items-center md:items-end justify-between md:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => cycleStamp(disc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#11100E] bg-[#E8E0CC] text-[#11100E] font-mono text-[10.5px] uppercase tracking-[0.08em] hover:bg-[#11100E] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                  >
                    <Stamp className="w-3.5 h-3.5" />
                    <span>{stamp ? 'Cycle Stamp' : 'Stamp File'}</span>
                  </button>

                  {stamp && (
                    <motion.div
                      key={stamp}
                      initial={{ scale: 2.2, opacity: 0, rotate: stamp === 'VERIFIED' ? -15 : 14 }}
                      animate={{ scale: 1, opacity: 0.92, rotate: stamp === 'VERIFIED' ? -5 : 4 }}
                      transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                      className={`px-2.5 py-1 border-[2.5px] font-condensed uppercase font-bold text-base tracking-[0.18em] ${
                        stamp === 'VERIFIED'
                          ? 'border-[#3E5231] text-[#3E5231] bg-[#E8F0E0]/60'
                          : 'border-[#D92323] text-[#D92323] bg-[#FBEAE8]/70'
                      }`}
                    >
                      {stamp}
                    </motion.div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
