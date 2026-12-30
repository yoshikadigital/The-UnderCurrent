import React, { useMemo, useState } from 'react';
import { DataProvenance, ResearchCategory, RoutePage } from '../types';
import { INVESTIGATIONS } from '../data/investigations';
import { OpenFilingDrawer } from '../components/editorial/OpenFilingDrawer';

interface InvestigationsPageProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const CATEGORIES: ('All' | ResearchCategory)[] = [
  'All',
  'International Economics',
  'Economic Inequality',
  'Financial Markets',
  'Corporate Behaviour',
  'Public Policy',
  'Behavioural Economics',
  'Consumer Psychology',
];

export const InvestigationsPage: React.FC<InvestigationsPageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ResearchCategory>('All');
  const [provenanceFilter, setProvenanceFilter] = useState<'All' | DataProvenance>('All');
  const [viewMode, setViewMode] = useState<'drawer' | 'spines'>('drawer');

  const filtered = useMemo(() => {
    return INVESTIGATIONS.filter((inv) => {
      if (selectedCategory !== 'All' && inv.category !== selectedCategory) return false;
      if (provenanceFilter !== 'All' && inv.provenance !== provenanceFilter) return false;
      return true;
    });
  }, [selectedCategory, provenanceFilter]);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#E8E0CC] text-[#11100E]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-8">
        {/* Clean, quiet publication header */}
        <header className="pb-5 border-b border-[#11100E] space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#11100E] leading-none">
              Research Room
            </h1>
            <div className="inline-flex border border-[#11100E] bg-[#F7F2E8] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('drawer')}
                className={`px-3.5 py-1.5 font-mono text-[11px] cursor-pointer transition-colors ${
                  viewMode === 'drawer' ? 'bg-[#11100E] text-[#F7F2E8]' : 'text-[#433D35] hover:text-[#11100E]'
                }`}
              >
                Drawer
              </button>
              <button
                type="button"
                onClick={() => setViewMode('spines')}
                className={`px-3.5 py-1.5 font-mono text-[11px] cursor-pointer transition-colors ${
                  viewMode === 'spines' ? 'bg-[#11100E] text-[#F7F2E8]' : 'text-[#433D35] hover:text-[#11100E]'
                }`}
              >
                Ledger Spines
              </button>
            </div>
          </div>

          {/* Quiet Filter Controls */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#11100E] text-[#F7F2E8]'
                      : 'text-[#433D35] hover:text-[#11100E] hover:bg-[#DDD3BE]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center border border-[#11100E]/35 bg-[#F7F2E8] p-0.5 self-start shrink-0">
              {(['All', 'Public Data', 'Illustrative Simulation'] as const).map((prov) => (
                <button
                  key={prov}
                  type="button"
                  onClick={() => setProvenanceFilter(prov)}
                  className={`px-3 py-1 font-mono text-[10.5px] transition-colors cursor-pointer whitespace-nowrap ${
                    provenanceFilter === prov
                      ? 'bg-[#D92323] text-[#FAF7F0]'
                      : 'text-[#433D35] hover:text-[#11100E]'
                  }`}
                >
                  {prov === 'All' ? 'All' : prov}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Real Photographic Open Filing Drawer */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="font-serif text-2xl text-[#11100E]">No matching files.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setProvenanceFilter('All');
              }}
              className="px-4 py-2 bg-[#11100E] text-[#F7F2E8] font-mono text-xs cursor-pointer"
            >
              Show all
            </button>
          </div>
        ) : (
          <OpenFilingDrawer
            investigations={filtered}
            variant={viewMode}
            onOpen={(slug) => onNavigate('article', slug)}
          />
        )}
      </div>
    </div>
  );
};
