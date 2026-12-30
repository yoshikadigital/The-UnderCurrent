import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RoutePage } from '../../types';

interface ScrollyChapter {
  id: string;
  stepNum: string;
  yearRange: string;
  maxYearIndex: number;
  eyebrow: string;
  headline: string;
  body: string;
  metricValue: string;
  metricLabel: string;
  annotationText: string;
  annotationYearIdx: number;
  highlightGap: boolean;
  suggestHarmonized?: boolean;
}

const YEARS = ['1975', '1980', '1985', '1990', '1995', '2000', '2005', '2010', '2015', '2020', '2024'];

const SERIES_CPI = {
  productivity: [100, 106.2, 114.5, 121.8, 130.4, 144.9, 161.2, 171.5, 175.8, 183.6, 188.4],
  meanComp: [100, 104.8, 110.2, 115.6, 121.0, 135.4, 145.1, 150.3, 156.9, 165.4, 171.2],
  medianComp: [100, 101.4, 103.8, 105.1, 107.6, 114.2, 116.8, 118.4, 121.0, 126.8, 129.1],
};

const SERIES_HARMONIZED = {
  productivity: [100, 106.2, 114.5, 121.8, 130.4, 144.9, 161.2, 171.5, 175.8, 183.6, 188.4],
  meanComp: [100, 105.5, 112.1, 118.2, 124.9, 139.6, 149.4, 155.8, 161.4, 170.8, 176.0],
  medianComp: [100, 103.2, 107.4, 110.9, 114.6, 124.0, 129.1, 132.5, 136.2, 143.9, 147.2],
};

const CHAPTERS: ScrollyChapter[] = [
  {
    id: 'ch-lockstep',
    stepNum: 'I',
    yearRange: '1975 – 1985',
    maxYearIndex: 2,
    eyebrow: 'The Baseline Era',
    headline: 'Before the lines parted, output and pay climbed together.',
    body:
      'For decades after the war, every gain in what an hour of work produced flowed directly into typical paychecks. By 1980, productivity sat at 106.2 while median pay trailed by barely five points — an era economists remember as the great lockstep.',
    metricValue: '4.8 pts',
    metricLabel: 'U.S. Gap in 1980 (1975 = 100)',
    annotationText: 'Near-lockstep era',
    annotationYearIdx: 1,
    highlightGap: false,
  },
  {
    id: 'ch-divergence',
    stepNum: 'II',
    yearRange: '1985 – 2000',
    maxYearIndex: 5,
    eyebrow: 'The Scissors Open',
    headline: 'Then came a thirty-point fracture — and a hidden price trick.',
    body:
      'Through the dot-com expansion, net output per hour sprinted to 144.9 while CPI-deflated median pay crept to just 114.2. That thirty-point chart became famous overnight. Yet almost nobody noticed the two lines were using different inflation rulers.',
    metricValue: '+30.7 pts',
    metricLabel: 'Headline Gap by 2000',
    annotationText: 'Dot-com surge',
    annotationYearIdx: 5,
    highlightGap: true,
  },
  {
    id: 'ch-deflator',
    stepNum: 'III',
    yearRange: '2000 – 2015',
    maxYearIndex: 8,
    eyebrow: 'The Deflator Audit',
    headline: 'Put both series on the same ruler, and a third of the gap vanishes.',
    body:
      'The GDP deflator tracks software and machinery whose prices fell; CPI tracks housing and groceries whose prices climbed. Switch to identical deflation below and watch the red wedge shrink by roughly 18 index points — without changing a single worker’s paycheck.',
    metricValue: '−18.1 pts',
    metricLabel: 'Shrinkage from Deflator Choice',
    annotationText: 'Deflator gap widens',
    annotationYearIdx: 7,
    highlightGap: true,
    suggestHarmonized: true,
  },
  {
    id: 'ch-structural',
    stepNum: 'IV',
    yearRange: '2015 – 2024',
    maxYearIndex: 10,
    eyebrow: 'What Remains True',
    headline: 'Strip away the illusion, and 41.2 real points still stare back.',
    body:
      'Even after harmonizing inflation and adding employer benefits, the typical worker sits 41.2 index points behind output per hour — while mean pay (pulled upward by top-decile salaries) surged ahead. The real story isn’t a disappearing payroll; it’s a splitting ladder.',
    metricValue: '+41.2 pts',
    metricLabel: 'True Structural Wedge (2024)',
    annotationText: '41.2-pt real wedge',
    annotationYearIdx: 10,
    highlightGap: true,
    suggestHarmonized: true,
  },
];

interface ScrollytellingFeatureProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

export const ScrollytellingFeature: React.FC<ScrollytellingFeatureProps> = ({ onNavigate }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [deflator, setDeflator] = useState<'cpi' | 'harmonized'>('cpi');
  const [userLockedDeflator, setUserLockedDeflator] = useState(false);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const idx = Number(visible[0].target.getAttribute('data-step-idx'));
          if (!Number.isNaN(idx)) {
            setActiveIdx(idx);
            if (!userLockedDeflator) {
              setDeflator(CHAPTERS[idx]?.suggestHarmonized ? 'harmonized' : 'cpi');
            }
          }
        }
      },
      { rootMargin: '-32% 0px -36% 0px', threshold: [0.15, 0.4, 0.65] }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [userLockedDeflator]);

  const chapter = CHAPTERS[activeIdx];
  const dataset = deflator === 'cpi' ? SERIES_CPI : SERIES_HARMONIZED;

  const jumpToChapter = (idx: number) => {
    setActiveIdx(idx);
    if (!userLockedDeflator) {
      setDeflator(CHAPTERS[idx]?.suggestHarmonized ? 'harmonized' : 'cpi');
    }
    chapterRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Chart geometry
  const W = 680;
  const H = 390;
  const pad = { top: 38, right: 64, bottom: 44, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const yMin = 95;
  const yMax = 200;

  const xScale = (i: number) => pad.left + (i / (YEARS.length - 1)) * plotW;
  const yScale = (v: number) => pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const maxIdx = chapter.maxYearIndex;

  const { prodPath, meanPath, medPath, wedgePath, endProd, endMed, endGap } = useMemo(() => {
    const sliceProd = dataset.productivity.slice(0, maxIdx + 1);
    const sliceMean = dataset.meanComp.slice(0, maxIdx + 1);
    const sliceMed = dataset.medianComp.slice(0, maxIdx + 1);

    const buildLine = (vals: number[]) =>
      vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(v)}`).join(' ');

    const forward = sliceProd.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(v)}`).join(' ');
    const backward = [...sliceMed]
      .reverse()
      .map((v, ri) => {
        const origIdx = maxIdx - ri;
        return `L ${xScale(origIdx)} ${yScale(v)}`;
      })
      .join(' ');

    const lastProd = sliceProd[sliceProd.length - 1];
    const lastMed = sliceMed[sliceMed.length - 1];

    return {
      prodPath: buildLine(sliceProd),
      meanPath: buildLine(sliceMean),
      medPath: buildLine(sliceMed),
      wedgePath: `${forward} ${backward} Z`,
      endProd: lastProd,
      endMed: lastMed,
      endGap: lastProd - lastMed,
    };
  }, [dataset, maxIdx]);

  return (
    <section
      id="scrolly-feature"
      className="relative bg-[#EAE2D2]/80 border-b border-[#C2B9A5]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-16 lg:py-24">
        {/* Visual Feature Header */}
        <div className="max-w-3xl mb-12 lg:mb-16">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-[2px] bg-[#8B1E1E]" aria-hidden="true" />
            <span className="font-condensed uppercase tracking-[0.24em] text-xs font-semibold text-[#8B1E1E]">
              Visual Investigation · Interactive Scroll Essay
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#161513] leading-[1.06]">
            The Disappearing Middle: Anatomy of a 49-Year Chart
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#3A3630] leading-relaxed">
            Scroll through four chapters below — or jump between eras — to watch the famous productivity–pay chart unfold, split, and transform under forensic inflation accounting.
          </p>
        </div>

        {/* Sticky Visual Journalism Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left 5 cols: Narrative Chapters */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-24 lg:py-10">
            {CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={ch.id}
                  data-step-idx={idx}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  onClick={() => jumpToChapter(idx)}
                  className={`cursor-pointer transition-all duration-500 p-6 sm:p-8 ${
                    isActive
                      ? 'bg-[#FAF7F0] shadow-[0_24px_54px_-28px_rgba(22,21,19,0.3)] border-t-2 border-t-[#8B1E1E] opacity-100 translate-y-0'
                      : 'bg-[#FAF7F0]/55 border-t border-t-[#C2B9A5] opacity-65 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] mb-3">
                    <span className="text-[#8B1E1E] font-semibold tracking-[0.12em]">
                      CHAPTER {ch.stepNum} · {ch.yearRange}
                    </span>
                    <span className="text-[#686256] uppercase">{ch.eyebrow}</span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-[1.7rem] font-semibold text-[#161513] leading-[1.18]">
                    {ch.headline}
                  </h3>

                  <p className="mt-3 text-sm sm:text-[15px] text-[#3A3630] leading-[1.72]">
                    {ch.body}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#D7CFC0] flex items-baseline justify-between gap-4">
                    <span className="font-serif text-3xl font-bold text-[#161513] tabular-nums">
                      {ch.metricValue}
                    </span>
                    <span className="font-mono text-[11px] text-[#686256] text-right">
                      {ch.metricLabel}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('article', 'productivity-compensation-decoupling')}
                className="inline-flex items-center gap-2 font-condensed uppercase tracking-[0.16em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] px-6 py-3.5 transition-colors cursor-pointer"
              >
                <span>Read the Complete Investigation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right 7 cols: Sticky Animated Story Stage */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_28px_64px_-30px_rgba(22,21,19,0.34)] ring-1 ring-[#161513]/8 p-5 sm:p-8">
              {/* Top Stage Controls */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D7CFC0]">
                <div>
                  <div className="font-mono text-[10.5px] tracking-[0.14em] text-[#8B1E1E] font-semibold uppercase">
                    Live Plate · U.S. Output vs. Compensation ({YEARS[maxIdx]})
                  </div>
                  <div className="font-serif text-lg sm:text-xl font-semibold text-[#161513] mt-0.5">
                    {deflator === 'cpi'
                      ? 'Standard View: Output (GDP Defl.) vs. Pay (CPI)'
                      : 'Harmonized View: Identical Price Deflator'}
                  </div>
                </div>

                {/* Tactile Deflator Switcher */}
                <div className="inline-flex bg-[#E4DCCB] p-0.5 ring-1 ring-[#161513]/12 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setUserLockedDeflator(true);
                      setDeflator('cpi');
                    }}
                    className={`px-3 py-1.5 font-condensed uppercase tracking-[0.1em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      deflator === 'cpi'
                        ? 'bg-[#161513] text-[#FAF7F0]'
                        : 'text-[#3A3630] hover:text-[#161513]'
                    }`}
                  >
                    CPI Ruler
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserLockedDeflator(true);
                      setDeflator('harmonized');
                    }}
                    className={`px-3 py-1.5 font-condensed uppercase tracking-[0.1em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      deflator === 'harmonized'
                        ? 'bg-[#8B1E1E] text-[#FAF7F0]'
                        : 'text-[#3A3630] hover:text-[#161513]'
                    }`}
                  >
                    Same Ruler
                  </button>
                </div>
              </div>

              {/* Dynamic SVG Narrative Stage */}
              <div className="pt-4">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
                  <defs>
                    <linearGradient id="scrolly-wedge-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8B1E1E" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#8B1E1E" stopOpacity="0.04" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal reference grid */}
                  {[100, 120, 140, 160, 180, 200].map((tick) => {
                    const y = yScale(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={pad.left}
                          y1={y}
                          x2={W - pad.right}
                          y2={y}
                          stroke={tick === 100 ? '#161513' : '#DCD3C2'}
                          strokeWidth={tick === 100 ? 1.1 : 1}
                          strokeDasharray={tick === 100 ? undefined : '2 3'}
                        />
                        <text
                          x={pad.left - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#686256] font-mono text-[10.5px]"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical chapter cursor highlight */}
                  <line
                    x1={xScale(maxIdx)}
                    y1={pad.top}
                    x2={xScale(maxIdx)}
                    y2={pad.top + plotH}
                    stroke="#8B1E1E"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity={0.45}
                    className="transition-all duration-500"
                  />

                  {/* Shaded Divergence Wedge */}
                  {chapter.highlightGap && maxIdx >= 1 && (
                    <path
                      d={wedgePath}
                      fill="url(#scrolly-wedge-fill)"
                      className="transition-all duration-500"
                    />
                  )}

                  {/* Mean Compensation (olive dashed) */}
                  <path
                    d={meanPath}
                    fill="none"
                    stroke="#434E39"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    strokeLinejoin="round"
                    className="transition-all duration-500"
                  />

                  {/* Net Productivity (near-black solid) */}
                  <path
                    d={prodPath}
                    fill="none"
                    stroke="#161513"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />

                  {/* Median Compensation (burgundy solid) */}
                  <path
                    d={medPath}
                    fill="none"
                    stroke="#8B1E1E"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />

                  {/* Live Endpoints */}
                  <circle cx={xScale(maxIdx)} cy={yScale(endProd)} r={5.5} fill="#161513" stroke="#FAF7F0" strokeWidth={2} />
                  <circle cx={xScale(maxIdx)} cy={yScale(endMed)} r={5.5} fill="#8B1E1E" stroke="#FAF7F0" strokeWidth={2} />

                  {/* Live Endpoint Readouts */}
                  <text
                    x={xScale(maxIdx) + 10}
                    y={yScale(endProd) + 4}
                    className="fill-[#161513] font-mono text-[11px] font-bold tabular-nums"
                  >
                    {endProd.toFixed(1)}
                  </text>
                  <text
                    x={xScale(maxIdx) + 10}
                    y={yScale(endMed) + 4}
                    className="fill-[#8B1E1E] font-mono text-[11px] font-bold tabular-nums"
                  >
                    {endMed.toFixed(1)}
                  </text>

                  {/* Dynamic Gap Bracket */}
                  {chapter.highlightGap && maxIdx >= 3 && (
                    <g pointerEvents="none">
                      <text
                        x={Math.min(xScale(maxIdx) - 10, xScale(maxIdx) - 6)}
                        y={(yScale(endProd) + yScale(endMed)) / 2 + 4}
                        textAnchor="end"
                        className="fill-[#8B1E1E] font-serif italic text-[13px] font-semibold"
                      >
                        {endGap.toFixed(1)} pt gap
                      </text>
                    </g>
                  )}

                  {/* Editorial Callout Note */}
                  <text
                    x={xScale(Math.min(chapter.annotationYearIdx, maxIdx))}
                    y={Math.max(
                      pad.top + 14,
                      yScale(dataset.productivity[Math.min(chapter.annotationYearIdx, maxIdx)]) - 16
                    )}
                    textAnchor={chapter.annotationYearIdx >= 9 ? 'end' : 'middle'}
                    className="fill-[#8B1E1E] font-mono text-[10.5px] font-semibold"
                  >
                    ↓ {chapter.annotationText}
                  </text>

                  {/* X-axis Year labels */}
                  {YEARS.map((yr, i) => {
                    if (i % 2 !== 0 && i !== YEARS.length - 1) return null;
                    return (
                      <text
                        key={yr}
                        x={xScale(i)}
                        y={H - 14}
                        textAnchor="middle"
                        className={`font-mono text-[10.5px] transition-colors ${
                          i <= maxIdx ? 'fill-[#161513] font-medium' : 'fill-[#A8A090]'
                        }`}
                      >
                        {yr}
                      </text>
                    );
                  })}
                </svg>
              </div>

              {/* Legend & Quick Scrubber */}
              <div className="mt-3 pt-4 border-t border-[#D7CFC0] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#161513]">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-[3px] bg-[#161513] inline-block" />
                    Output / Hr
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 border-t-2 border-dashed border-[#434E39] inline-block" />
                    Mean Pay
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-[3px] bg-[#8B1E1E] inline-block" />
                    Median Pay
                  </span>
                </div>

                {/* Chapter Stepper Dots */}
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Scroll Essay Chapters">
                  {CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIdx}
                      onClick={() => jumpToChapter(idx)}
                      className={`px-2.5 py-1 font-mono text-[10.5px] transition-colors cursor-pointer ${
                        idx === activeIdx
                          ? 'bg-[#8B1E1E] text-[#FAF7F0] font-semibold'
                          : 'bg-[#E4DCCB] text-[#3A3630] hover:bg-[#161513] hover:text-[#FAF7F0]'
                      }`}
                    >
                      {ch.stepNum}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
