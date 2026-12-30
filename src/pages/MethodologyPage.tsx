import React from 'react';
import { ArrowRight } from 'lucide-react';
import { RoutePage } from '../types';
import { INVESTIGATIONS } from '../data/investigations';
import { ARCHIVE_ENTRIES } from '../data/archiveAndNotes';
import { AnimatedNumber } from '../components/editorial/AnimatedNumber';
import { ScrollReveal } from '../components/editorial/ScrollReveal';

interface MethodologyPageProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const AUDIT_STAGES = [
  {
    num: '01',
    title: 'Hypothesis Pre-Specification',
    body: 'Every investigation declares its primary research question and falsifiable hypothesis before charts are styled — separating exploratory anomalies from structured empirical claims.',
    check: 'Published at the top of every monograph',
  },
  {
    num: '02',
    title: 'Price & Population Harmonization',
    body: 'Cross-national comparisons adjust explicitly for currency purchasing power, population denominators, and matched price deflators (CPI vs. GDP Implicit Deflator) to prevent index drift.',
    check: 'Deflator & base-year tags attached to every figure',
  },
  {
    num: '03',
    title: 'Sensitivity & Outlier Auditing',
    body: 'Headline means are always cross-checked against medians, decile ratios, and compositional subgroups to catch Simpson’s Paradox, survivorship bias, and single-outlier skew.',
    check: 'Explicit limitations & bias ledger on every study',
  },
  {
    num: '04',
    title: 'Open Replication & Provenance Labeling',
    body: 'Public agency series carry an olive Public Data designation; pedagogical models carry a burgundy Illustrative Simulation marking. Every series ships with a downloadable CSV extract.',
    check: '100% open replication CSVs & APA/BibTeX citations',
  },
];

const RESEARCH_FELLOWS = [
  {
    name: 'Elena Lindqvist',
    role: 'Founding Editor & Macroeconomics',
    focus: 'Labour share, national accounting, and corporate capital allocation.',
    location: 'London',
  },
  {
    name: 'Marcus Halvorsen',
    role: 'Senior Quantitative Economist',
    focus: 'Price-index architecture, structural breakpoints, and OECD distributional panels.',
    location: 'Oslo',
  },
  {
    name: 'David Okafor',
    role: 'Markets & Concentration Fellow',
    focus: 'Index mechanics, Herfindahl breadth, and institutional equity flows.',
    location: 'New York',
  },
  {
    name: 'Sora Takahashi',
    role: 'Urban & Public Policy Researcher',
    focus: 'Housing supply elasticity, zoning regimes, and credit transmission.',
    location: 'Tokyo',
  },
  {
    name: 'Claire Beaumont',
    role: 'Behavioural & Consumer Economics',
    focus: 'Price salience, left-digit bias, and experimental retail elasticity.',
    location: 'Paris',
  },
  {
    name: 'Henrik Lindholm',
    role: 'International Trade Analyst',
    focus: 'Global value-chain length, services trade, and bilateral elasticity.',
    location: 'Zürich',
  },
  {
    name: 'Tomasz Kowalski',
    role: 'Corporate Finance Fellow',
    focus: 'Buyback timing, R&D expensing vs. tangible capex normalization.',
    location: 'Warsaw',
  },
  {
    name: 'Amara Mensah',
    role: 'Choice Architecture Researcher',
    focus: 'Default effects, retirement enrolment cohorts, and inertia modeling.',
    location: 'Toronto',
  },
];

const SOURCE_INSTITUTIONS = [
  { agency: 'OECD Stat', domain: 'Productivity, Housing P/I, Income Gini, Education', freq: 'Annual / Quarterly' },
  { agency: 'U.S. BLS & St. Louis FRED', domain: 'Major Sector Productivity, Hourly Compensation, CPI-U-RS', freq: 'Annual / Monthly' },
  { agency: 'World Bank WDI & IMF WEO', domain: 'PPP GDP per Capita, Merchandise Trade Shares, Real Growth', freq: 'Annual' },
  { agency: 'BIS Credit Statistics', domain: 'Household Debt (% of GDP), Long-Horizon Credit Cycles', freq: 'Quarterly' },
  { agency: 'WTO & ILO Benchmarks', domain: 'Commercial Services Trade, Aggregate Labour Share', freq: 'Annual' },
  { agency: 'S&P Dow Jones / Compustat', domain: 'Top-10 Equity Weights, Buybacks & R&D Cash Allocation', freq: 'Quarterly / Annual' },
];

export const MethodologyPage: React.FC<MethodologyPageProps> = ({ onNavigate }) => {
  return (
    <div>
      {/* Full-Bleed Editorial Research Desk Opener */}
      <header className="relative w-full overflow-hidden bg-[#141210] text-[#EFE9DC]">
        <img
          src="/src/assets/images/editorial_editor_chronograph_1797646497590.jpg"
          alt="Investigative journalist desk with vintage newsprint, brass fountain pen, and red-ink editorial annotations"
          referrerPolicy="no-referrer"
          className="hero-ken-burns absolute inset-0 w-full h-full object-cover object-center opacity-55 contrast-[1.06]"
        />
        <div aria-hidden="true" className="editorial-grain absolute inset-0 pointer-events-none opacity-40" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#12100D]/92 via-[#12100D]/76 to-[#12100D]/42"
        />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-[2px] bg-[#A32B2B]" aria-hidden="true" />
              <span className="font-condensed uppercase tracking-[0.26em] text-xs font-semibold text-[#E8CFC8]">
                Research Charter · Standards &amp; Contributors
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#FAF7F0] leading-[1.02]">
              Methodology &amp; the Research Desk
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#E6DFD1] leading-[1.7] max-w-2xl">
              THE UNDERCURRENT operates as an independent quantitative research portfolio. Every visual essay, interactive tool, and downloadable table adheres to strict rules on price deflation, statistical transparency, and honest provenance labeling.
            </p>
          </div>

          {/* Portfolio Scope Counters */}
          <div className="mt-12 pt-8 border-t border-[#EFE9DC]/22 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-serif text-4xl font-bold text-[#FAF7F0]">
                <AnimatedNumber value={`${INVESTIGATIONS.length}`} />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E6A3A3] mt-1">
                Published Monographs
              </div>
            </div>
            <div>
              <div className="font-serif text-4xl font-bold text-[#FAF7F0]">
                <AnimatedNumber value="20" />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D6CFC0] mt-1">
                Economies Tracked
              </div>
            </div>
            <div>
              <div className="font-serif text-4xl font-bold text-[#FAF7F0]">
                <AnimatedNumber value={`${ARCHIVE_ENTRIES.length}`} />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#B8C4AA] mt-1">
                Open Archive Entries
              </div>
            </div>
            <div>
              <div className="font-serif text-4xl font-bold text-[#FAF7F0]">
                <AnimatedNumber value="49 yrs" />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D6CFC0] mt-1">
                Macro Benchmark Span
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-16 lg:py-20 space-y-20">
        {/* 4-Stage Audit Pipeline */}
        <ScrollReveal>
          <section>
            <div className="pb-6 border-b-2 border-[#161513] flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-condensed uppercase tracking-[0.22em] text-xs font-semibold text-[#8B1E1E]">
                  Editorial Verification Protocol
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#161513] mt-1">
                  How Every Investigation Is Audited
                </h2>
              </div>
              <span className="font-mono text-xs text-[#686256]">ISSN 2994-8120 · Standard v4.2</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#D7CFC0] bg-[#FAF7F0] shadow-[0_18px_42px_-28px_rgba(22,21,19,0.22)] ring-1 ring-[#161513]/8">
              {AUDIT_STAGES.map((stage) => (
                <div key={stage.num} className="p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="font-serif text-4xl text-[#8B1E1E] leading-none">{stage.num}</div>
                    <h3 className="font-serif text-xl font-semibold text-[#161513] mt-3 leading-snug">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-[#3A3630] mt-3 leading-relaxed">{stage.body}</p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-[#E3DBC9] font-mono text-[10.5px] text-[#434E39]">
                    ✓ {stage.check}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* Provenance Transparency Matrix */}
        <ScrollReveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div className="font-condensed uppercase tracking-[0.22em] text-xs font-semibold text-[#434E39]">
                Data Provenance Policy
              </div>
              <h2 className="font-serif text-3xl font-semibold text-[#161513] leading-tight">
                Two Labels, Zero Ambiguity
              </h2>
              <p className="text-sm text-[#3A3630] leading-relaxed">
                Statistical literacy requires separating measured institutional records from illustrative teaching models. We never blur the boundary.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-[#FAF7F0] border-t-2 border-t-[#434E39] p-6 shadow-[0_14px_34px_-24px_rgba(22,21,19,0.2)] ring-1 ring-[#161513]/8">
                <div className="font-mono text-xs font-semibold text-[#434E39] uppercase tracking-wider">
                  Public Data
                </div>
                <p className="text-sm text-[#3A3630] mt-2.5 leading-relaxed">
                  Derived from published macroeconomic, financial, and institutional benchmark series (OECD, BLS, FRED, World Bank, BIS, WTO, S&amp;P Dow Jones). All transformations, index rebasing, and smoothing choices are documented verbatim.
                </p>
              </div>
              <div className="bg-[#FAF7F0] border-t-2 border-t-[#8B1E1E] p-6 shadow-[0_14px_34px_-24px_rgba(22,21,19,0.2)] ring-1 ring-[#161513]/8">
                <div className="font-mono text-xs font-semibold text-[#8B1E1E] uppercase tracking-wider">
                  Illustrative Simulation
                </div>
                <p className="text-sm text-[#3A3630] mt-2.5 leading-relaxed">
                  Calibrated pedagogical datasets engineered to isolate behavioural mechanisms, statistical paradoxes (e.g., Simpson’s Paradox), or chart-distortion traps without presenting synthetic points as raw empirical filings.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Originating Statistical Institutions */}
        <ScrollReveal>
          <section>
            <div className="pb-4 border-b-2 border-[#161513]">
              <div className="font-condensed uppercase tracking-[0.22em] text-xs font-semibold text-[#8B1E1E]">
                Primary Reference Architecture
              </div>
              <h2 className="font-serif text-3xl font-semibold text-[#161513] mt-1">
                Originating Institutional Sources
              </h2>
            </div>
            <div className="overflow-x-auto bg-[#FAF7F0] shadow-[0_18px_42px_-28px_rgba(22,21,19,0.22)] ring-1 ring-[#161513]/8">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#C2B9A5] bg-[#E4DCCB]/55 font-condensed uppercase tracking-[0.14em] text-xs text-[#3A3630]">
                    <th className="py-3 px-5 font-semibold">Institution</th>
                    <th className="py-3 px-5 font-semibold">Primary Series Referenced</th>
                    <th className="py-3 px-5 font-semibold text-right">Cadence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DBC9]">
                  {SOURCE_INSTITUTIONS.map((src) => (
                    <tr key={src.agency} className="hover:bg-[#EFE9DC]/60 transition-colors">
                      <td className="py-3.5 px-5 font-serif font-semibold text-[#161513] whitespace-nowrap">
                        {src.agency}
                      </td>
                      <td className="py-3.5 px-5 text-xs sm:text-sm text-[#3A3630]">{src.domain}</td>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#434E39] text-right whitespace-nowrap">
                        {src.freq}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </ScrollReveal>

        {/* Research Fellows & Masthead Directory */}
        <ScrollReveal>
          <section>
            <div className="pb-6 border-b-2 border-[#161513]">
              <div className="font-condensed uppercase tracking-[0.22em] text-xs font-semibold text-[#8B1E1E]">
                Masthead &amp; Contributors
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#161513] mt-1">
                Editorial &amp; Quantitative Desk
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
              {RESEARCH_FELLOWS.map((fellow) => (
                <div
                  key={fellow.name}
                  className="bg-[#FAF7F0] border-t border-t-[#161513] p-5 shadow-[0_14px_32px_-24px_rgba(22,21,19,0.2)] ring-1 ring-[#161513]/6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#686256] uppercase">
                      <span>{fellow.location}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#161513] mt-1.5">
                      {fellow.name}
                    </h3>
                    <div className="font-condensed uppercase tracking-[0.12em] text-xs font-semibold text-[#8B1E1E] mt-0.5">
                      {fellow.role}
                    </div>
                    <p className="text-xs text-[#3A3630] mt-3 leading-relaxed">{fellow.focus}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* Closing Action Strip */}
        <section className="pt-8 border-t border-[#C2B9A5] flex flex-wrap items-center justify-between gap-4">
          <p className="font-serif italic text-lg text-[#3A3630]">
            Ready to inspect the empirical record directly?
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('datalab')}
              className="px-5 py-2.5 font-condensed uppercase tracking-[0.15em] text-xs font-semibold border border-[#161513] text-[#161513] hover:bg-[#E4DCCB] transition-colors cursor-pointer"
            >
              Open Data Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigate('investigations')}
              className="inline-flex items-center gap-2 px-5 py-2.5 font-condensed uppercase tracking-[0.15em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] transition-colors cursor-pointer"
            >
              <span>Explore All Investigations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
