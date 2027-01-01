import React, { useMemo, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import {
  ECONOMIC_REVIEW_2026,
  MonthlyEdition,
  REVIEW_PILLARS,
  ReviewPillar,
} from '../../data/economicReview2026';

interface EconomicReviewDigestProps {
  onAskAboutMonth: (edition: MonthlyEdition) => void;
}

export const EconomicReviewDigest: React.FC<EconomicReviewDigestProps> = ({
  onAskAboutMonth,
}) => {
  const [selectedPillar, setSelectedPillar] = useState<ReviewPillar>('All');

  const visibleMonths = useMemo(() => {
    if (selectedPillar === 'All') return ECONOMIC_REVIEW_2026.months;
    return ECONOMIC_REVIEW_2026.months.filter((m) => m.pillar === selectedPillar);
  }, [selectedPillar]);

  return (
    <article
      id="economic-review-2026"
      aria-label="The Economic Review 2026 Annual Magazine"
      className="w-full bg-[#F7F5F0] text-[#141310]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(20,18,16,0.055) 0.75px, transparent 0.75px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Broadsheet Masthead */}
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 pb-10 sm:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-b border-[#141310] py-2.5 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em]">
          <span className="font-bold text-[#141310]">
            {ECONOMIC_REVIEW_2026.eyebrow}
          </span>
          <span className="text-[#5B5449] hidden sm:inline">
            {ECONOMIC_REVIEW_2026.deck}
          </span>
          <span className="text-[#F23026] font-bold">Annual Edition</span>
        </div>

        {/* Cover Headline & Two-Column Editorial Lead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8 sm:pt-10 pb-10 border-b border-[#141310]/25 items-end">
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F23026] sm:hidden">
              {ECONOMIC_REVIEW_2026.deck}
            </div>
            <h2 className="font-condensed font-black uppercase text-[clamp(2.6rem,6vw,5.15rem)] leading-[0.9] tracking-[-0.02em] text-[#141310]">
              {ECONOMIC_REVIEW_2026.headline}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#141310]/25 lg:pl-8 space-y-3.5">
            {ECONOMIC_REVIEW_2026.leadParagraphs.map((para, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? 'font-reading text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[#1E1B17] font-medium'
                    : 'font-reading text-[14.5px] leading-[1.62] text-[#3F3A32]'
                }
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* Three Defining Forces — Compact Broadsheet Strip */}
        <section
          aria-label={ECONOMIC_REVIEW_2026.perspective.heading}
          className="py-8 sm:py-10 border-b border-[#141310]/25"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#141310]">
              {ECONOMIC_REVIEW_2026.perspective.heading}
            </h3>
            <span className="font-reading italic text-[14px] text-[#5B5449]">
              {ECONOMIC_REVIEW_2026.perspective.intro}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-[#141310]/20">
            {ECONOMIC_REVIEW_2026.perspective.forces.map((force, idx) => (
              <div
                key={force.numeral}
                className={`space-y-2 ${
                  idx === 0
                    ? 'md:pr-7'
                    : idx === 1
                    ? 'md:px-7'
                    : 'md:pl-7'
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display italic font-bold text-2xl text-[#F23026] leading-none">
                    {force.numeral}.
                  </span>
                  <h4 className="font-condensed font-bold uppercase text-xl tracking-[0.01em] text-[#141310]">
                    {force.title}
                  </h4>
                </div>
                <p className="font-reading text-[14px] leading-[1.58] text-[#3A352E]">
                  {force.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Catchy Twelve Chapters Header + Underline Filter Tabs */}
        <section
          aria-label={ECONOMIC_REVIEW_2026.chaptersHeading}
          className="pt-10 sm:pt-14 pb-12 sm:pb-16 border-b border-[#141310]/25"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#141310]">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F23026]">
                {ECONOMIC_REVIEW_2026.chaptersSubheading}
              </div>
              <h3 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.04] tracking-[-0.025em] text-[#141310]">
                {ECONOMIC_REVIEW_2026.chaptersHeading}
              </h3>
            </div>

            {/* Clean Drafting Underline Tabs (zero pills) */}
            <div
              role="tablist"
              aria-label="Filter monthly editions"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {REVIEW_PILLARS.map((pillar) => {
                const active = selectedPillar === pillar;
                return (
                  <button
                    key={pillar}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedPillar(pillar)}
                    className={`pb-1 font-mono text-[10.5px] uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#F23026] text-[#141310] font-bold'
                        : 'border-transparent text-[#5B5449] hover:text-[#141310] hover:border-[#141310]/40'
                    }`}
                  >
                    {pillar}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Magazine Digest Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-[#141310]/18">
            {visibleMonths.map((edition) => (
              <div
                key={edition.number}
                className="group border-r border-b border-[#141310]/18 p-5 sm:p-6 flex flex-col justify-between gap-4 bg-[#F7F5F0] hover:bg-[#EFECE3] transition-colors duration-200"
              >
                <div className="space-y-3">
                  {/* Top Folio Strip */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141310]/15 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#F23026] tabular-nums">
                        {edition.number}
                      </span>
                      <span className="font-bold text-[#141310]">
                        {edition.month}
                      </span>
                    </div>
                    {edition.statTag && (
                      <span className="text-[#5B5449] tabular-nums">
                        {edition.statTag}
                      </span>
                    )}
                  </div>

                  {/* Column Title */}
                  <h4 className="font-condensed font-bold uppercase text-[22px] sm:text-[24px] leading-[1.02] tracking-[-0.005em] text-[#141310]">
                    {edition.title}
                  </h4>

                  {/* Compact Body Copy */}
                  <p className="font-reading text-[13.75px] leading-[1.58] text-[#2F2A24]">
                    {edition.body}
                  </p>
                </div>

                {/* Why It Mattered Editorial Rule + Ask Researcher */}
                <div className="space-y-3 pt-1">
                  <div className="border-l-2 border-[#F23026] pl-3">
                    <span className="block font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#F23026] mb-0.5">
                      Why it mattered
                    </span>
                    <p className="font-reading italic text-[13px] leading-[1.5] text-[#221F1B]">
                      {edition.whyItMattered}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#6B6357]">
                    <span>{edition.pillar}</span>
                    <button
                      type="button"
                      onClick={() => onAskAboutMonth(edition)}
                      className="inline-flex items-center gap-1 text-[#141310] hover:text-[#F23026] font-semibold transition-colors cursor-pointer"
                    >
                      <MessageSquareText className="w-3 h-3" />
                      <span>Analyze</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Special Focus: India's Economic Story */}
        <section
          aria-label={ECONOMIC_REVIEW_2026.indiaFocus.heading}
          className="py-12 sm:py-14 border-b border-[#141310]/25"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F23026]">
                {ECONOMIC_REVIEW_2026.indiaFocus.kicker}
              </div>
              <h3 className="font-condensed font-black uppercase text-4xl sm:text-5xl leading-[0.94] tracking-[-0.015em] text-[#141310]">
                {ECONOMIC_REVIEW_2026.indiaFocus.heading}
              </h3>
              <p className="font-reading text-[15.5px] leading-[1.6] text-[#353028]">
                {ECONOMIC_REVIEW_2026.indiaFocus.intro}
              </p>

              {/* Key Tabular Figures */}
              <div className="grid grid-cols-3 border-t border-b border-[#141310] divide-x divide-[#141310]/25 pt-3 pb-3">
                {ECONOMIC_REVIEW_2026.indiaFocus.stats.map((stat) => (
                  <div key={stat.label} className="px-2 first:pl-0 last:pr-0">
                    <div className="font-condensed font-black text-3xl sm:text-4xl leading-none text-[#141310] tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#5B5449] leading-tight">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-[#141310]/25 pt-6 lg:pt-0 lg:pl-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {ECONOMIC_REVIEW_2026.indiaFocus.points.map((point, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 border-t border-[#141310]/20 pt-3"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#F23026] tabular-nums">
                      0{idx + 1}
                    </span>
                    <p className="font-reading text-[14.5px] leading-[1.6] text-[#221F1B]">
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* The Final Editorial */}
        <section
          aria-label={ECONOMIC_REVIEW_2026.editorial.heading}
          className="pt-12 sm:pt-16 pb-6"
        >
          <div className="mx-auto max-w-[780px] text-center space-y-3 pb-8">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#F23026]">
              {ECONOMIC_REVIEW_2026.editorial.kicker}
            </div>
            <h3 className="font-display font-bold text-3xl sm:text-5xl leading-[1.04] tracking-[-0.025em] text-[#141310]">
              {ECONOMIC_REVIEW_2026.editorial.heading}
            </h3>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5B5449]">
              {ECONOMIC_REVIEW_2026.editorial.byline}
            </p>
          </div>

          <div className="mx-auto max-w-[760px] md:columns-2 md:gap-10 space-y-4 md:space-y-0">
            {ECONOMIC_REVIEW_2026.editorial.paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={`font-reading text-[15px] leading-[1.68] text-[#221F1B] md:mb-4 break-inside-avoid ${
                  idx === 0 ? 'paper-dropcap' : ''
                }`}
              >
                {para}
              </p>
            ))}
          </div>

          {/* Closing Issue Colophon */}
          <div className="mt-12 pt-5 border-t border-b border-[#141310] py-3 text-center font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#141310]">
            {ECONOMIC_REVIEW_2026.colophon}
          </div>
        </section>
      </div>
    </article>
  );
};
