import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { RoutePage } from '../types';
import { INVESTIGATIONS } from '../data/investigations';
import { FRONT_PAGE_DISCOVERIES, RESEARCH_NOTES } from '../data/archiveAndNotes';
import { CASE_STUDIES } from '../data/connections';
import { InteractivePaperTear } from '../components/editorial/InteractivePaperTear';
import { OpenFilingDrawer } from '../components/editorial/OpenFilingDrawer';
import { RedactionDesk } from '../components/editorial/RedactionDesk';
import { MiniEvidenceWall } from '../components/editorial/MiniEvidenceWall';
import { GlobalFlowGlobe } from '../components/charts/GlobalFlowGlobe';

interface HomePageProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const LEAD_SLUG = 'growth-without-equality-international-comparison';

const WIRE_ITEMS: { label: string; value: string; route: RoutePage; id?: string }[] = [
  ...FRONT_PAGE_DISCOVERIES.map((d) => ({
    label: d.headline.toUpperCase(),
    value: d.figure,
    route: d.targetRoute as RoutePage,
    id: d.targetId,
  })),
  ...INVESTIGATIONS.slice(0, 4).map((inv) => ({
    label: inv.keyStat.label.toUpperCase(),
    value: inv.keyStat.value,
    route: 'article' as RoutePage,
    id: inv.slug,
  })),
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const lead = INVESTIGATIONS.find((i) => i.slug === LEAD_SLUG) ?? INVESTIGATIONS[0];
  const shelfFiles = [
    lead,
    INVESTIGATIONS.find((i) => i.slug === 'productivity-compensation-decoupling') ?? INVESTIGATIONS[1],
    INVESTIGATIONS.find((i) => i.slug === 'equity-index-concentration-passive-flows') ?? INVESTIGATIONS[2],
    INVESTIGATIONS.find((i) => i.slug === 'metropolitan-housing-supply-elasticity') ?? INVESTIGATIONS[3],
    INVESTIGATIONS.find((i) => i.slug === 'global-trade-elasticity-slowdown') ?? INVESTIGATIONS[4],
    INVESTIGATIONS.find((i) => i.slug === 'corporate-buybacks-vs-capex-allocation') ?? INVESTIGATIONS[5],
  ];

  const recentCommentary = RESEARCH_NOTES.slice(0, 3);
  const recentCases = CASE_STUDIES.slice(0, 3);

  return (
    <div className="bg-[#E8E0CC] text-[#11100E]">
      {/* 01 // Real Torn-Paper Watching-Dollar Hero */}
      <InteractivePaperTear
        title={lead.title}
        subtitle={lead.subtitle}
        dek={lead.dek}
        byline={`${lead.publishedDate} · ${lead.readTime}`}
        statValue={lead.keyStat.value}
        statLabel={lead.keyStat.label}
        onOpenLead={() => onNavigate('article', lead.slug)}
        onOpenArchive={() => onNavigate('investigations')}
      />

      {/* Archival Wire Ticker (Moodboard Section 04 TICKER) */}
      <div
        className="dispatch-ticker-wrap w-full bg-[#11100E] text-[#E8E0CC] border-b-2 border-[#11100E] overflow-hidden py-2.5"
        aria-label="Published research figures wire"
      >
        <div className="flex w-max items-center dispatch-ticker-track">
          {[...WIRE_ITEMS, ...WIRE_ITEMS].map((item, idx) => (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onClick={() => onNavigate(item.route, item.id)}
              className="inline-flex items-center gap-2.5 px-6 border-r border-[#E8E0CC]/20 font-mono text-[11px] whitespace-nowrap shrink-0 hover:text-[#FAF7F0] transition-colors cursor-pointer"
            >
              <span className="text-[#D9A62E]">●</span>
              <span className="tracking-[0.06em]">{item.label}</span>
              <span className="text-[#D92323] font-bold tabular-nums">{item.value}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 02 // Physical Stacked Case Files */}
      <section
        id="cases-anchor"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-14 pb-12 space-y-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#11100E] pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D92323] font-semibold">
              02 // Ledger Files · Active Archive
            </div>
            <h2 className="font-condensed uppercase text-4xl sm:text-5xl font-bold text-[#11100E] leading-none mt-1">
              Recent Investigations
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('investigations')}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[#11100E] hover:text-[#D92323] transition-colors cursor-pointer"
          >
            <span>Open filing cabinet ({INVESTIGATIONS.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <OpenFilingDrawer
          investigations={shelfFiles}
          variant="spines"
          onOpen={(slug) => onNavigate('article', slug)}
        />
      </section>

      {/* 03 // Interactive Redaction Lift & Stamp-Slam Evidence Desk */}
      <RedactionDesk discoveries={FRONT_PAGE_DISCOVERIES} onNavigate={onNavigate} />

      {/* 04 // Interactive Puppet Strings Evidence Wall Preview */}
      <MiniEvidenceWall onNavigate={onNavigate} />

      {/* 05 // Interactive Cross-Border Money-Flow Globe (Live right on the Front Page!) */}
      <section id="globe-anchor" className="w-full bg-[#E8E0CC] py-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#11100E] pb-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D92323] font-semibold">
                05 // Money-Flow Globe · Drag to Trace Routes
              </div>
              <h2 className="font-condensed uppercase text-4xl sm:text-5xl font-bold text-[#11100E] leading-none mt-1">
                Cross-Border Capital Monitor
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('datalab')}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-[#11100E] hover:text-[#D92323] transition-colors cursor-pointer"
            >
              <span>Enter Data Laboratory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <GlobalFlowGlobe />
        </div>
      </section>

      {/* Quiet Editorial Commentary & Case Archive Index */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 border-t border-[#BEB298]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="border-b-2 border-[#11100E] pb-3 flex items-baseline justify-between gap-4">
              <h2 className="font-condensed uppercase text-2xl font-bold text-[#11100E]">
                Commentary
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="font-mono text-xs text-[#5A5349] hover:text-[#D92323] cursor-pointer"
              >
                Read all →
              </button>
            </div>
            <div className="divide-y divide-[#BEB298]">
              {recentCommentary.map((note, idx) => (
                <motion.button
                  key={note.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ x: 4 }}
                  onClick={() => onNavigate('notes', note.id)}
                  className="w-full text-left py-4 group cursor-pointer block"
                >
                  <div className="font-mono text-[11px] text-[#5A5349]">
                    {note.date} · {note.readTime}
                  </div>
                  <h3 className="font-serif italic text-xl font-semibold text-[#11100E] group-hover:text-[#D92323] transition-colors mt-1 leading-snug">
                    {note.title}
                  </h3>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b-2 border-[#11100E] pb-3 flex items-baseline justify-between gap-4">
              <h2 className="font-condensed uppercase text-2xl font-bold text-[#11100E]">
                Case Archive
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="font-mono text-xs text-[#5A5349] hover:text-[#D92323] cursor-pointer"
              >
                Open archive →
              </button>
            </div>
            <div className="divide-y divide-[#BEB298]">
              {recentCases.map((c, idx) => (
                <motion.button
                  key={c.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ x: 4 }}
                  onClick={() => onNavigate('archive', c.id)}
                  className="w-full text-left py-4 group cursor-pointer flex items-baseline justify-between gap-4"
                >
                  <span className="font-serif text-lg font-semibold text-[#11100E] group-hover:text-[#D92323] transition-colors truncate">
                    {c.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#5A5349] shrink-0">
                    {c.timeframe}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
