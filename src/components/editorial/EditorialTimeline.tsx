import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RoutePage } from '../../types';

interface TimelineNode {
  year: string;
  code: string;
  label: string;
  headline: string;
  metric: string;
  metricLabel: string;
  summary: string;
  source: string;
  targetRoute: RoutePage;
  targetId?: string;
}

const MACRO_TIMELINE: TimelineNode[] = [
  {
    year: '1979',
    code: 'CHRON-01',
    label: 'The Deflator Split',
    headline: 'Productivity and median hourly compensation part ways in U.S. national accounts',
    metric: '+41.2 pts',
    metricLabel: 'Harmonized U.S. wedge (1975–2024)',
    summary:
      'Following the 1979 monetary regime shift, aggregate output per hour continued compounding while median real pay lagged — roughly one-third due to price-index architecture and two-thirds to wage dispersion and labour-share drift.',
    source: 'Investigation 014 · OECD / BLS',
    targetRoute: 'article',
    targetId: 'productivity-compensation-decoupling',
  },
  {
    year: '1982',
    code: 'CHRON-02',
    label: 'Rule 10b-18',
    headline: 'Corporate safe harbour transforms share repurchases into the dominant cash outflow',
    metric: '58.1%',
    metricLabel: 'Shareholder payout slice of cash flow (2024)',
    summary:
      'SEC Rule 10b-18 legalized routine open-market buybacks. Over the next four decades, shareholder payouts overtook tangible Capex while intangible R&D doubled as a share of adjusted corporate cash flow.',
    source: 'Investigation 010 · S&P Dow Jones / Fed Z.1',
    targetRoute: 'article',
    targetId: 'corporate-buybacks-vs-capex-allocation',
  },
  {
    year: '2000',
    code: 'CHRON-03',
    label: 'Dot-Com Concentration',
    headline: 'Top-10 S&P 500 capitalization reaches 25.4% against 16.8% earnings share',
    metric: '+8.6 pp',
    metricLabel: 'Cap-to-earnings valuation spread (2000)',
    summary:
      'The turn-of-the-century concentration spike set a modern benchmark for valuation-to-earnings divergence — later surpassed in nominal weight during 2024, albeit backed by stronger mega-cap cash flows.',
    source: 'Investigation 013 · S&P / Compustat',
    targetRoute: 'article',
    targetId: 'equity-index-concentration-passive-flows',
  },
  {
    year: '2008',
    code: 'CHRON-04',
    label: 'Peak Physical Trade',
    headline: 'Global merchandise trade hits 51.1% of world GDP and enters structural plateau',
    metric: '2.08 → 0.96',
    metricLabel: 'Trade-to-GDP volume elasticity shift',
    summary:
      'Long before recent tariffs, global supply-chain fragmentation matured as Asian industrial hubs localized intermediate inputs — while cross-border digital services kept climbing quietly to 14.9% of world output.',
    source: 'Investigation 011 · World Bank / WTO',
    targetRoute: 'article',
    targetId: 'global-trade-elasticity-slowdown',
  },
  {
    year: '2020',
    code: 'CHRON-05',
    label: 'Compositional Spike',
    headline: 'U.S. average hourly wages jump +4.7% in one month without widespread raises',
    metric: '+4.7% MoM',
    metricLabel: 'Pandemic Simpson’s Paradox artifact',
    summary:
      'Pandemic shutdowns abruptly removed lower-wage hospitality and retail roles from the employment denominator, pushing the arithmetic mean sharply upward in a textbook compositional reversal.',
    source: 'Case 01 · The Statistical Detective',
    targetRoute: 'detective',
    targetId: 'case-simpson',
  },
  {
    year: '2024',
    code: 'CHRON-06',
    label: 'The Credit–Density Test',
    headline: 'Supply-constrained housing markets end 24 years up +84% vs. Japan at -9%',
    metric: '184 vs. 91',
    metricLabel: 'Canada vs. Japan Price-to-Income (2000=100)',
    summary:
      'Two decades of global low interest rates followed by rapid tightening proved that credit sets the temperature, but national vs. municipal land-use rules determine where affordability breaks.',
    source: 'Investigation 012 · OECD Housing Indicators',
    targetRoute: 'article',
    targetId: 'metropolitan-housing-supply-elasticity',
  },
];

interface EditorialTimelineProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

export const EditorialTimeline: React.FC<EditorialTimelineProps> = ({ onNavigate }) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const current = MACRO_TIMELINE[activeIdx];

  return (
    <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] border-b border-b-[#161513] shadow-[0_20px_48px_-28px_rgba(22,21,19,0.24)] ring-1 ring-[#161513]/8">
      {/* Top Archival Strip */}
      <div className="px-5 sm:px-7 py-3 border-b border-[#D7CFC0] flex flex-wrap items-center justify-between gap-2 bg-[#E4DCCB]/55">
        <div className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#161513]">
          Archival Chronology · Structural Breakpoints (1979–2024)
        </div>
        <div className="font-mono text-[11px] text-[#686256]">
          Select any inflection point · {current.code}
        </div>
      </div>

      {/* Horizontal Interactive Timeline Track */}
      <div className="px-5 sm:px-6 pt-6 pb-4 border-b border-[#CBC4B4] overflow-x-auto">
        <div className="relative min-w-[560px]">
          {/* Horizontal rule */}
          <div className="absolute left-4 right-4 top-[22px] h-px bg-[#161513]" />

          <div className="grid grid-cols-6 gap-2 relative">
            {MACRO_TIMELINE.map((node, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={node.code}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className="group text-left flex flex-col items-start cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B2323]"
                >
                  <span
                    className={`font-mono text-xs tabular-nums transition-colors ${
                      isActive ? 'text-[#8B2323] font-semibold' : 'text-[#6E695E] group-hover:text-[#161513]'
                    }`}
                  >
                    {node.year}
                  </span>
                  <span className="my-2 flex items-center">
                    <span
                      className={`block w-3 h-3 border transition-all duration-150 ${
                        isActive
                          ? 'bg-[#8B2323] border-[#8B2323] scale-125'
                          : 'bg-[#FAF8F2] border-[#161513] group-hover:bg-[#161513]'
                      }`}
                    />
                  </span>
                  <span
                    className={`font-condensed uppercase tracking-[0.08em] text-xs leading-tight transition-colors ${
                      isActive ? 'text-[#161513] font-semibold' : 'text-[#6E695E] group-hover:text-[#161513]'
                    }`}
                  >
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Inflection Dossier */}
      <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-4 md:border-r border-[#CBC4B4] md:pr-6">
          <div className="font-mono text-[11px] text-[#8B2323]">{current.code} · YEAR {current.year}</div>
          <div className="font-serif text-4xl font-semibold tabular-nums text-[#161513] mt-2">
            {current.metric}
          </div>
          <div className="font-mono text-[11px] text-[#6E695E] mt-1">{current.metricLabel}</div>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161513] leading-snug">
              {current.headline}
            </h3>
            <p className="text-sm text-[#3D3A34] mt-2.5 leading-relaxed">{current.summary}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DFD9CA]">
            <span className="font-mono text-[11px] text-[#6E695E]">{current.source}</span>
            <button
              type="button"
              onClick={() => onNavigate(current.targetRoute, current.targetId)}
              className="inline-flex items-center gap-1 font-condensed uppercase tracking-[0.12em] text-xs font-semibold text-[#8B2323] hover:text-[#161513] transition-colors cursor-pointer"
            >
              <span>Inspect Dossier</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
