import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { ResearchCategory, RoutePage } from '../types';
import { RESEARCH_NOTES } from '../data/archiveAndNotes';
import { INVESTIGATIONS } from '../data/investigations';

interface NotesPageProps {
  initialNoteId?: string;
  onNavigate?: (page: RoutePage, id?: string) => void;
}

export const NotesPage: React.FC<NotesPageProps> = ({ initialNoteId, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ResearchCategory>('All');
  const [activeNoteId, setActiveNoteId] = useState<string>(
    initialNoteId && RESEARCH_NOTES.some((n) => n.id === initialNoteId)
      ? initialNoteId
      : RESEARCH_NOTES[0].id
  );
  const [sourceExpanded, setSourceExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (initialNoteId && RESEARCH_NOTES.some((n) => n.id === initialNoteId)) {
      setActiveNoteId(initialNoteId);
      setSourceExpanded(false);
    }
  }, [initialNoteId]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(RESEARCH_NOTES.map((n) => n.category)));
    return ['All', ...unique] as ('All' | ResearchCategory)[];
  }, []);

  const filteredNotes = useMemo(
    () =>
      selectedCategory === 'All'
        ? RESEARCH_NOTES
        : RESEARCH_NOTES.filter((n) => n.category === selectedCategory),
    [selectedCategory]
  );

  const activeNote =
    filteredNotes.find((n) => n.id === activeNoteId) ?? filteredNotes[0] ?? RESEARCH_NOTES[0];

  const maxSeriesVal = Math.max(...activeNote.miniSeries.map((s) => s.value), 1);

  const connectedInvestigations = useMemo(() => {
    const sameCat = INVESTIGATIONS.filter((i) => i.category === activeNote.category);
    return (sameCat.length > 0 ? sameCat : INVESTIGATIONS).slice(0, 2);
  }, [activeNote]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-8">
      {/* Editorial Commentary Masthead */}
      <header className="pb-6 border-b-2 border-[#0A0A0A] space-y-4">
        <div className="font-mono text-xs text-[#8B1E1E] font-semibold">
          Short-Form Economic Arguments · {filteredNotes.length} Dispatches
        </div>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#0A0A0A] leading-none">
          Commentary
        </h1>
        <p className="text-[15px] text-[#3E372E] max-w-2xl leading-relaxed">
          Concise analytical arguments, measurement observations, and open empirical questions — set in a quiet editorial reading layout alongside compact data exhibits.
        </p>

        <div className="pt-4 border-t border-[#C2B49A] flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 font-condensed uppercase tracking-[0.11em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0A0A0A] text-[#FAF7F0]'
                  : 'text-[#433D35] hover:text-[#0A0A0A] hover:bg-[#E7DFCE]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Reading Ledger + Long-Measure Essay Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Dispatch Ledger (4 cols) */}
        <aside className="lg:col-span-4 divide-y divide-[#C9BEA8] border-t border-b border-[#0A0A0A]">
          {filteredNotes.map((note) => {
            const isSelected = note.id === activeNote.id;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setActiveNoteId(note.id);
                  setSourceExpanded(false);
                }}
                className={`w-full text-left py-5 px-3 transition-colors cursor-pointer block ${
                  isSelected ? 'bg-[#F7F2E8]' : 'hover:bg-[#F7F2E8]/60'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 font-mono text-[11px]">
                  <span className={isSelected ? 'text-[#8B1E1E] font-semibold' : 'text-[#5F584D]'}>
                    {note.number} · {note.category}
                  </span>
                  <span className="text-[#0A0A0A] tabular-nums font-semibold">
                    {note.metricHighlight.value}
                  </span>
                </div>
                <h2 className="font-serif text-lg font-semibold text-[#0A0A0A] mt-1.5 leading-snug">
                  {note.title}
                </h2>
                <p className="text-xs text-[#433D35] mt-1.5 leading-relaxed line-clamp-2">
                  {note.summary}
                </p>
                <div className="mt-2 font-mono text-[10.5px] text-[#5F584D]">
                  {note.date} · {note.readTime}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Editorial Reading Sheet (8 cols) */}
        <article className="lg:col-span-8 bg-[#FAF8F2] border border-[#C2B49A] p-6 sm:p-10 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D7CCB6] font-mono text-xs text-[#5F584D]">
            <span>
              {activeNote.number} · {activeNote.category} · {activeNote.date} · {activeNote.readTime}
            </span>
            <span className={activeNote.provenance === 'Illustrative Simulation' ? 'text-[#8B1E1E] font-semibold' : 'text-[#434E39] font-semibold'}>
              {activeNote.provenance}
            </span>
          </div>

          <header className="space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-[1.08] max-w-3xl">
              {activeNote.title}
            </h2>
            <p className="font-serif italic text-xl text-[#3E372E] leading-relaxed max-w-[62ch]">
              {activeNote.summary}
            </p>
          </header>

          {/* Compact Inline Figure Exhibit */}
          <figure className="bg-[#F2ECDF] border border-[#C9BEA8] p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="font-mono text-xs text-[#5F584D]">
                {activeNote.metricHighlight.label}
              </div>
              <div className="font-serif text-3xl font-bold text-[#8B1E1E] tabular-nums">
                {activeNote.metricHighlight.value}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-2 items-end">
              {activeNote.miniSeries.map((pt) => {
                const heightPct = Math.max(8, (pt.value / maxSeriesVal) * 100);
                return (
                  <div key={pt.label} className="space-y-1.5">
                    <div className="h-20 flex items-end bg-[#E7DFCE]/70 p-1">
                      <div
                        className="w-full transition-all duration-300"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: pt.highlight ? '#8B1E1E' : '#26231F',
                        }}
                      />
                    </div>
                    <div className="font-mono text-[10.5px] leading-tight">
                      <div className="font-semibold text-[#0A0A0A] tabular-nums">
                        {pt.value}
                        {activeNote.miniSeriesUnit}
                      </div>
                      <div className="text-[#5F584D] truncate">{pt.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </figure>

          {/* Main Reading Column (optimal 65ch measure + drop cap) */}
          <div className="space-y-5 max-w-[65ch] text-[16.5px] text-[#1A1612] leading-[1.82]">
            {activeNote.body.map((para, idx) => (
              <p key={idx} className={idx === 0 ? 'editorial-dropcap' : ''}>
                {para}
              </p>
            ))}
          </div>

          {/* Open Research Question */}
          <div className="border-t border-b border-[#0A0A0A]/25 py-5 max-w-[65ch]">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8B1E1E] font-semibold mb-1.5">
              Open Research Question
            </div>
            <p className="font-serif italic text-xl text-[#0A0A0A] leading-snug">
              “{activeNote.openQuestion}”
            </p>
          </div>

          {/* Expandable Source & Notes Disclosure */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setSourceExpanded((v) => !v)}
              className="inline-flex items-center gap-2 font-mono text-xs text-[#0A0A0A] hover:text-[#8B1E1E] cursor-pointer"
            >
              <span>Source &amp; Reference Note</span>
              {sourceExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {sourceExpanded && (
              <div className="bg-[#EFE8D8] border border-[#C9BEA8] p-4 text-xs text-[#322E29] font-mono leading-relaxed">
                {activeNote.sourceNote}
              </div>
            )}
          </div>

          {/* Connected Full Investigations */}
          {onNavigate && (
            <div className="pt-6 border-t border-[#C9BEA8] space-y-3">
              <div className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#5F584D]">
                Connected Full Investigations
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {connectedInvestigations.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => onNavigate('article', inv.slug)}
                    className="text-left p-4 bg-[#F2ECDF] border border-[#C9BEA8] hover:border-[#0A0A0A] transition-colors cursor-pointer flex flex-col justify-between gap-2"
                  >
                    <div className="font-mono text-[10.5px] text-[#8B1E1E] font-semibold">
                      {inv.issueNumber} · {inv.category}
                    </div>
                    <div className="font-serif text-base font-semibold text-[#0A0A0A] leading-snug">
                      {inv.title}
                    </div>
                    <div className="inline-flex items-center gap-1 font-mono text-[11px] text-[#3E372E]">
                      Open Folder <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
