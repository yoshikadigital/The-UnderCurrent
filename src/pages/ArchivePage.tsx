import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Download, Search } from 'lucide-react';
import { ArchiveEntry, RoutePage } from '../types';
import { ARCHIVE_ENTRIES } from '../data/archiveAndNotes';
import { CASE_STUDIES, CaseStudyRecord } from '../data/connections';
import { DETECTIVE_CASES } from '../data/detectiveCases';
import { downloadCsv } from '../utils/stats';

interface ArchivePageProps {
  initialEntryId?: string;
  onNavigate?: (page: RoutePage, id?: string) => void;
}

type CabinetTab = 'cases' | 'datasets' | 'audits';

export const ArchivePage: React.FC<ArchivePageProps> = ({ initialEntryId, onNavigate }) => {
  const resolveInitialTab = (): CabinetTab => {
    if (initialEntryId?.startsWith('case-study-')) return 'cases';
    if (ARCHIVE_ENTRIES.some((e) => e.id === initialEntryId)) return 'datasets';
    if (DETECTIVE_CASES.some((d) => d.id === initialEntryId)) return 'audits';
    return 'cases';
  };

  const [tab, setTab] = useState<CabinetTab>(resolveInitialTab);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialEntryId && CASE_STUDIES.some((c) => c.id === initialEntryId)
      ? initialEntryId
      : CASE_STUDIES[0].id
  );
  const [selectedTimelineIdx, setSelectedTimelineIdx] = useState<number>(0);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    initialEntryId && ARCHIVE_ENTRIES.some((e) => e.id === initialEntryId)
      ? initialEntryId
      : ARCHIVE_ENTRIES[0].id
  );
  const [datasetQuery, setDatasetQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!initialEntryId) return;
    if (CASE_STUDIES.some((c) => c.id === initialEntryId)) {
      setTab('cases');
      setSelectedCaseId(initialEntryId);
      setSelectedTimelineIdx(0);
    } else if (ARCHIVE_ENTRIES.some((e) => e.id === initialEntryId)) {
      setTab('datasets');
      setSelectedDatasetId(initialEntryId);
    } else if (DETECTIVE_CASES.some((d) => d.id === initialEntryId)) {
      setTab('audits');
    }
  }, [initialEntryId]);

  const activeCase: CaseStudyRecord =
    CASE_STUDIES.find((c) => c.id === selectedCaseId) ?? CASE_STUDIES[0];

  const filteredDatasets = useMemo(() => {
    const q = datasetQuery.trim().toLowerCase();
    if (!q) return ARCHIVE_ENTRIES;
    return ARCHIVE_ENTRIES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [datasetQuery]);

  const activeDataset: ArchiveEntry =
    filteredDatasets.find((e) => e.id === selectedDatasetId) ?? filteredDatasets[0] ?? ARCHIVE_ENTRIES[0];

  const copyCitation = async (entry: ArchiveEntry) => {
    try {
      await navigator.clipboard.writeText(entry.citationText);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#DDE0DF] text-[#111517]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-8">
        {/* Distinct Cool Archival Filing Cabinet Header */}
        <header className="pb-6 border-b-2 border-[#1D262A] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs text-[#7A1C1F] font-semibold">
                Physical Record Cabinet · {CASE_STUDIES.length} Case Studies · {ARCHIVE_ENTRIES.length} Datasets · {DETECTIVE_CASES.length} Audits
              </div>
              <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#111517] leading-none mt-2">
                Case Archive
              </h1>
            </div>

            {/* Cabinet Drawer Switcher */}
            <div className="inline-flex flex-wrap border border-[#1D262A] bg-[#EEF0EF] p-0.5 self-start">
              {(
                [
                  { id: 'cases', label: 'Chronological Cases' },
                  { id: 'datasets', label: 'Dataset Records' },
                  { id: 'audits', label: 'Paradox Audits' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2 font-condensed uppercase tracking-[0.12em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    tab === item.id ? 'bg-[#1D262A] text-[#F6F5F1]' : 'text-[#39454B] hover:text-[#111517]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[15px] text-[#2F3A40] max-w-3xl leading-relaxed">
            Examine corporate and macroeconomic developments step by step across chronological folders, inspect source datasets with CSV extracts, and move seamlessly to connected investigations.
          </p>
        </header>

        {/* DRAWER 1: CHRONOLOGICAL CORPORATE & ECONOMIC CASE STUDIES */}
        {tab === 'cases' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Filing Drawer Index Rail (4 cols) */}
            <div className="lg:col-span-4 space-y-2">
              {CASE_STUDIES.map((cs) => {
                const selected = cs.id === activeCase.id;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => {
                      setSelectedCaseId(cs.id);
                      setSelectedTimelineIdx(0);
                    }}
                    className={`w-full text-left p-4 transition-all cursor-pointer border ${
                      selected
                        ? 'bg-[#F8F6F0] border-[#1D262A] shadow-[0_10px_24px_-14px_rgba(17,21,23,0.45)] translate-x-1'
                        : 'bg-[#E9ECEB] border-[#BFC6C4] hover:bg-[#F3F4F3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                      <span className="text-[#7A1C1F] font-semibold">
                        {cs.fileCode} · {cs.kind}
                      </span>
                      <span className="text-[#4F5B61]">{cs.timeframe}</span>
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[#111517] mt-1 leading-snug">
                      {cs.title}
                    </h2>
                    <div className="mt-2 font-mono text-xs text-[#2F3A40] tabular-nums">
                      {cs.keyFigure} <span className="opacity-65">· {cs.domain}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Opened Physical Record Sheet (8 cols) */}
            <article className="lg:col-span-8 bg-[#FAF8F3] border border-[#1D262A] shadow-[0_18px_40px_-24px_rgba(17,21,23,0.42)] p-6 sm:p-9 space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C6CBC9] pb-5">
                <div className="space-y-1.5">
                  <div className="font-mono text-xs text-[#516066]">
                    <span className="text-[#7A1C1F] font-semibold">{activeCase.fileCode}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeCase.kind}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeCase.timeframe}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeCase.provenance}</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#111517] leading-tight">
                    {activeCase.title}
                  </h2>
                </div>
                <div className="text-right font-mono">
                  <div className="text-2xl font-bold text-[#7A1C1F] tabular-nums">
                    {activeCase.keyFigure}
                  </div>
                  <div className="text-[10.5px] text-[#516066]">{activeCase.keyFigureLabel}</div>
                </div>
              </div>

              <p className="text-base text-[#232A2E] leading-relaxed max-w-[68ch]">
                {activeCase.summary}
              </p>

              {/* Interactive Chronological Timeline */}
              <div className="space-y-4">
                <div className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#4F5B61]">
                  Chronological Development — Select a Stage
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeCase.timeline.map((step, i) => {
                    const active = selectedTimelineIdx === i;
                    return (
                      <button
                        key={step.period}
                        type="button"
                        onClick={() => setSelectedTimelineIdx(i)}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D262A] text-[#F8F6F0] border-[#1D262A]'
                            : 'bg-[#EFF1EF] text-[#1D262A] border-[#C6CBC9] hover:border-[#1D262A]'
                        }`}
                      >
                        <div className="font-mono text-[10.5px] opacity-75">{step.period}</div>
                        <div className="font-serif text-sm font-semibold mt-1 leading-snug">
                          {step.headline}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeCase.timeline[selectedTimelineIdx] && (
                  <div className="bg-[#EFECE4] border border-[#C6CBC9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-mono text-xs text-[#7A1C1F] font-semibold">
                        {activeCase.timeline[selectedTimelineIdx].period} · {activeCase.timeline[selectedTimelineIdx].headline}
                      </div>
                      <p className="text-sm text-[#232A2E] leading-relaxed">
                        {activeCase.timeline[selectedTimelineIdx].detail}
                      </p>
                    </div>
                    {activeCase.timeline[selectedTimelineIdx].metric && (
                      <div className="font-mono text-xl font-bold text-[#111517] shrink-0 tabular-nums">
                        {activeCase.timeline[selectedTimelineIdx].metric}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Document Exhibits */}
              <div className="space-y-3">
                <div className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#4F5B61]">
                  Recorded Exhibits
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {activeCase.exhibits.map((ex) => (
                    <div key={ex.label} className="bg-[#F2F4F3] border border-[#C6CBC9] p-4 space-y-1">
                      <div className="font-mono text-[10.5px] text-[#516066]">{ex.label}</div>
                      <div className="font-serif text-2xl font-bold text-[#111517] tabular-nums">
                        {ex.value}
                      </div>
                      <p className="text-xs text-[#39454B] leading-snug">{ex.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Investigation / Audit Link */}
              <div className="pt-5 border-t border-[#C6CBC9] flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-[11px] text-[#516066] max-w-md">
                  {activeCase.sourceNote}
                </span>
                {onNavigate && activeCase.relatedInvestigationSlug && (
                  <button
                    type="button"
                    onClick={() => onNavigate('article', activeCase.relatedInvestigationSlug)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7A1C1F] text-[#FAF8F3] font-condensed uppercase tracking-[0.14em] text-xs font-semibold hover:bg-[#5E1417] cursor-pointer whitespace-nowrap"
                  >
                    <span>Open Full Investigation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {onNavigate && activeCase.relatedDetectiveId && !activeCase.relatedInvestigationSlug && (
                  <button
                    type="button"
                    onClick={() => onNavigate('detective', activeCase.relatedDetectiveId)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1D262A] text-[#FAF8F3] font-condensed uppercase tracking-[0.14em] text-xs font-semibold hover:bg-[#7A1C1F] cursor-pointer whitespace-nowrap"
                  >
                    <span>Inspect Paradox Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </article>
          </div>
        )}

        {/* DRAWER 2: VERIFIED DATASET RECORDS */}
        {tab === 'datasets' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 max-w-lg bg-[#FAF8F3] border border-[#1D262A]/40 px-3.5 py-2.5">
              <Search className="w-4 h-4 text-[#516066] shrink-0" />
              <input
                type="text"
                value={datasetQuery}
                onChange={(e) => setDatasetQuery(e.target.value)}
                placeholder="Filter dataset records by agency, topic, or accession code..."
                className="w-full bg-transparent text-sm text-[#111517] placeholder-[#6A767B] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
                {filteredDatasets.map((entry) => {
                  const active = entry.id === activeDataset.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedDatasetId(entry.id)}
                      className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FAF8F3] border-[#1D262A]'
                          : 'bg-[#E9ECEB] border-[#BFC6C4] hover:bg-[#F3F4F3]'
                      }`}
                    >
                      <div className="font-mono text-[10.5px] text-[#7A1C1F] font-semibold">
                        {entry.accessionCode} · {entry.type}
                      </div>
                      <div className="font-serif text-base font-semibold text-[#111517] mt-1 leading-snug">
                        {entry.title}
                      </div>
                      <div className="font-mono text-[10.5px] text-[#516066] mt-1">
                        {entry.source} · {entry.coverage}
                      </div>
                    </button>
                  );
                })}
              </div>

              <article className="lg:col-span-8 bg-[#FAF8F3] border border-[#1D262A] p-6 sm:p-9 space-y-6">
                <div className="border-b border-[#C6CBC9] pb-4 space-y-1.5">
                  <div className="font-mono text-xs text-[#516066]">
                    <span className="text-[#7A1C1F] font-semibold">{activeDataset.accessionCode}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeDataset.type}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeDataset.provenance}</span>
                  </div>
                  <h2 className="font-serif text-3xl font-semibold text-[#111517]">
                    {activeDataset.title}
                  </h2>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#C6CBC9] font-mono text-xs">
                  <div>
                    <dt className="text-[#516066] text-[10.5px]">Source</dt>
                    <dd className="text-[#111517] font-semibold mt-0.5">{activeDataset.source}</dd>
                  </div>
                  <div>
                    <dt className="text-[#516066] text-[10.5px]">Published</dt>
                    <dd className="text-[#111517] font-semibold mt-0.5">{activeDataset.publicationDate}</dd>
                  </div>
                  <div>
                    <dt className="text-[#516066] text-[10.5px]">Coverage</dt>
                    <dd className="text-[#111517] font-semibold mt-0.5">{activeDataset.coverage}</dd>
                  </div>
                  <div>
                    <dt className="text-[#516066] text-[10.5px]">Frequency</dt>
                    <dd className="text-[#111517] font-semibold mt-0.5">{activeDataset.frequency}</dd>
                  </div>
                </dl>

                <p className="text-sm text-[#232A2E] leading-relaxed">{activeDataset.description}</p>
                <div className="bg-[#EFECE4] p-4 border border-[#C6CBC9] text-xs text-[#2F3A40] leading-relaxed">
                  <strong className="font-mono text-[10.5px] uppercase text-[#7A1C1F] block mb-1">
                    Methodology Note
                  </strong>
                  {activeDataset.methodologyNote}
                </div>

                {activeDataset.samplePreview && (
                  <div className="space-y-3 overflow-x-auto">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-condensed uppercase tracking-[0.12em] text-xs font-semibold text-[#4F5B61]">
                        Extract Preview
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(
                            activeDataset.samplePreview!.filename,
                            activeDataset.samplePreview!.headers,
                            activeDataset.samplePreview!.rows,
                            `${activeDataset.title} — ${activeDataset.source}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1D262A] text-[#FAF8F3] font-mono text-[11px] cursor-pointer hover:bg-[#7A1C1F]"
                      >
                        <Download className="w-3 h-3" />
                        Download CSV
                      </button>
                    </div>
                    <table className="w-full text-left font-mono text-xs tabular-nums min-w-[420px]">
                      <thead>
                        <tr className="border-b-2 border-[#1D262A] text-[#516066]">
                          {activeDataset.samplePreview.headers.map((h) => (
                            <th key={h} className="py-2 pr-4 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D6DAD8]">
                        {activeDataset.samplePreview.rows.map((row, idx) => (
                          <tr key={idx}>
                            {row.map((cell, ci) => (
                              <td key={ci} className="py-2 pr-4 text-[#111517]">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="pt-4 border-t border-[#C6CBC9] flex flex-wrap items-center justify-between gap-4">
                  <p className="font-mono text-[11px] text-[#516066] max-w-xl">
                    {activeDataset.citationText}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyCitation(activeDataset)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#1D262A] text-[#1D262A] font-mono text-[11px] hover:bg-[#1D262A] hover:text-[#FAF8F3] cursor-pointer whitespace-nowrap"
                  >
                    {copiedId === activeDataset.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === activeDataset.id ? 'Copied' : 'Copy Citation'}</span>
                  </button>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* DRAWER 3: STATISTICAL PARADOX AUDITS */}
        {tab === 'audits' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DETECTIVE_CASES.map((dc) => (
              <div
                key={dc.id}
                className="bg-[#FAF8F3] border border-[#1D262A] p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[#7A1C1F] font-semibold">
                      {dc.caseNumber} · {dc.difficulty}
                    </span>
                    <span className="text-[#516066]">{dc.provenance}</span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#111517] leading-snug">
                    {dc.title}
                  </h2>
                  <p className="text-sm text-[#2F3A40] leading-relaxed">{dc.anomalyHeadline}</p>
                </div>
                <div className="pt-4 border-t border-[#C6CBC9] flex items-center justify-between gap-4">
                  <span className="font-mono text-xl font-bold text-[#7A1C1F] tabular-nums">
                    {dc.anomalyFigure}
                  </span>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('detective', dc.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1D262A] text-[#FAF8F3] font-condensed uppercase tracking-[0.14em] text-xs font-semibold hover:bg-[#7A1C1F] cursor-pointer whitespace-nowrap"
                    >
                      <span>Open Audit</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
