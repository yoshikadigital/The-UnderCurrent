import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUpRight, Search, X } from 'lucide-react';
import { RoutePage } from '../types';
import { buildResearchIndex, IndexEntry } from '../data/connections';

interface ResearchIndexPageProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const KIND_TABS: ('All' | IndexEntry['kind'])[] = [
  'All',
  'Investigation',
  'Case Study',
  'Dataset',
  'Commentary',
  'Paradox',
];

export const ResearchIndexPage: React.FC<ResearchIndexPageProps> = ({ onNavigate }) => {
  const allEntries = useMemo(() => buildResearchIndex(), []);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'All' | IndexEntry['kind']>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [provFilter, setProvFilter] = useState<'All' | 'Public Data' | 'Illustrative Simulation'>('All');
  const [sortBy, setSortBy] = useState<'title' | 'kind' | 'code'>('kind');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const topics = useMemo(() => {
    const uniq = Array.from(new Set(allEntries.map((e) => e.topic))).sort();
    return ['All', ...uniq];
  }, [allEntries]);

  const countsByKind = useMemo(() => {
    const map: Record<string, number> = { All: allEntries.length };
    allEntries.forEach((e) => {
      map[e.kind] = (map[e.kind] ?? 0) + 1;
    });
    return map;
  }, [allEntries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allEntries.filter((entry) => {
      if (kindFilter !== 'All' && entry.kind !== kindFilter) return false;
      if (topicFilter !== 'All' && entry.topic !== topicFilter) return false;
      if (provFilter !== 'All' && entry.provenance !== provFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.topic.toLowerCase().includes(q) ||
        entry.code.toLowerCase().includes(q) ||
        entry.kind.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const cmp = a[sortBy].localeCompare(b[sortBy]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [allEntries, query, kindFilter, topicFilter, provFilter, sortBy, sortDir]);

  const toggleSort = (col: 'title' | 'kind' | 'code') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const resetAll = () => {
    setQuery('');
    setKindFilter('All');
    setTopicFilter('All');
    setProvFilter('All');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-8">
      {/* Masthead */}
      <header className="pb-6 border-b-2 border-[#0A0A0A] space-y-4">
        <div className="font-mono text-xs text-[#8B1E1E] font-semibold">
          Complete Publication Catalogue · {filtered.length} of {allEntries.length} Records
        </div>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#0A0A0A] leading-none">
          Research Index
        </h1>
        <p className="text-[15px] text-[#3E372E] max-w-3xl leading-relaxed">
          Search, filter, and sort every investigation, chronological case study, dataset record, commentary dispatch, and statistical audit in one cross-referenced index.
        </p>
      </header>

      {/* Search & Filter Control Band */}
      <section className="space-y-4 bg-[#F7F2E8] border border-[#C2B49A] p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="lg:col-span-6 flex items-center gap-2.5 bg-[#FAF8F2] border border-[#0A0A0A]/40 px-3.5 py-2.5 focus-within:border-[#8B1E1E]">
            <Search className="w-4 h-4 text-[#5F584D] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, topics, codes, or summaries..."
              aria-label="Search research index"
              className="w-full bg-transparent text-sm text-[#0A0A0A] placeholder-[#73695B] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[#5F584D] hover:text-[#0A0A0A] cursor-pointer"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Topic Selector */}
          <div className="lg:col-span-3">
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by topic"
              className="w-full bg-[#FAF8F2] border border-[#0A0A0A]/40 px-3 py-2.5 text-sm text-[#0A0A0A] outline-none focus:border-[#8B1E1E] cursor-pointer"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Topics' : t}
                </option>
              ))}
            </select>
          </div>

          {/* Provenance Segmented Filter */}
          <div className="lg:col-span-3 flex border border-[#0A0A0A]/40 bg-[#FAF8F2] p-0.5">
            {(['All', 'Public Data', 'Illustrative Simulation'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProvFilter(p)}
                className={`flex-1 px-2 py-2 font-mono text-[10px] transition-colors cursor-pointer whitespace-nowrap truncate ${
                  provFilter === p ? 'bg-[#8B1E1E] text-[#FAF7F0]' : 'text-[#3E372E] hover:text-[#0A0A0A]'
                }`}
              >
                {p === 'All' ? 'All' : p === 'Public Data' ? 'Public' : 'Simulated'}
              </button>
            ))}
          </div>
        </div>

        {/* Record Type Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#D7CCB6]">
          <div className="flex flex-wrap items-center gap-1.5">
            {KIND_TABS.map((k) => {
              const active = kindFilter === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`px-3 py-1.5 font-condensed uppercase tracking-[0.11em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0A0A0A] text-[#FAF7F0]'
                      : 'text-[#3E372E] hover:bg-[#E7DFCE] hover:text-[#0A0A0A]'
                  }`}
                >
                  {k} ({countsByKind[k] ?? 0})
                </button>
              );
            })}
          </div>

          {(query || kindFilter !== 'All' || topicFilter !== 'All' || provFilter !== 'All') && (
            <button
              type="button"
              onClick={resetAll}
              className="font-mono text-xs text-[#8B1E1E] underline cursor-pointer whitespace-nowrap"
            >
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {/* Sortable Ledger Table */}
      <section className="overflow-x-auto bg-[#FAF8F2] border-t-2 border-t-[#0A0A0A] border-b border-b-[#C2B49A]">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="font-serif text-2xl text-[#0A0A0A]">No entries match your filters.</p>
            <button
              type="button"
              onClick={resetAll}
              className="px-4 py-2 bg-[#0A0A0A] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-xs font-semibold cursor-pointer"
            >
              Show Complete Catalogue
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#0A0A0A] font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5F584D] bg-[#F0E9DA]">
                <th className="py-3 px-4 w-28">
                  <button
                    type="button"
                    onClick={() => toggleSort('code')}
                    className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Code <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 w-32">
                  <button
                    type="button"
                    onClick={() => toggleSort('kind')}
                    className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Type <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('title')}
                    className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Title &amp; Summary <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 w-44">Topic / Source</th>
                <th className="py-3 px-4 w-36 text-right">Key Measure</th>
                <th className="py-3 px-4 w-24 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD3BE]">
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  onClick={() => onNavigate(entry.route, entry.routeId)}
                  className="group hover:bg-[#EFE8D8] transition-colors cursor-pointer"
                >
                  <td className="py-4 px-4 font-mono text-xs text-[#5F584D] whitespace-nowrap align-top">
                    {entry.code}
                  </td>
                  <td className="py-4 px-4 font-mono text-[11px] font-semibold text-[#8B1E1E] whitespace-nowrap align-top">
                    {entry.kind}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <div className="font-serif text-lg font-semibold text-[#0A0A0A] group-hover:text-[#8B1E1E] transition-colors leading-snug">
                      {entry.title}
                    </div>
                    <p className="text-xs text-[#433D35] mt-1 line-clamp-2 max-w-xl leading-relaxed">
                      {entry.summary}
                    </p>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <div className="text-xs font-medium text-[#1A1612]">{entry.topic}</div>
                    <div className="font-mono text-[10.5px] text-[#5F584D] mt-0.5">
                      {entry.provenance}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-xs font-semibold text-[#0A0A0A] tabular-nums whitespace-nowrap align-top">
                    {entry.metric ?? '—'}
                  </td>
                  <td className="py-4 px-4 text-right align-top">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#0A0A0A] group-hover:text-[#8B1E1E] whitespace-nowrap">
                      Open <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};
