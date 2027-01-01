import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageSquarePlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { ArchivePaper } from '../../data/archivePapers';
import { MonographTable } from '../../data/fullMonographs';
import {
  HighlightColor,
  WorkspaceAnnotation,
  useWorkspace,
} from '../../context/WorkspaceContext';
import {
  GrowthAverageExperimentChart,
  GrowthSixEconomyChart,
  GrowthWealthDumbbellChart,
  InteractiveDataModules,
  PaperDeltaChart,
  PaperPrimaryChart,
} from './InteractiveDataModules';
import { VisualDataMaker } from './VisualDataMaker';
import { TypewriterFindings } from './TypewriterFindings';
import { AiResearcherDesk } from './AiResearcherDesk';

interface PaperReaderViewProps {
  paper: ArchivePaper;
}

const HIGHLIGHT_OPTIONS: {
  id: HighlightColor;
  label: string;
  swatch: string;
  bg: string;
  border: string;
  text: string;
  bubbleBg: string;
}[] = [
  {
    id: 'yellow',
    label: 'Yellow',
    swatch: '#F2C94C',
    bg: 'rgba(242, 201, 76, 0.28)',
    border: '#F2C94C',
    text: '#FAF6EC',
    bubbleBg: '#232014',
  },
  {
    id: 'pink',
    label: 'Pink',
    swatch: '#F472B6',
    bg: 'rgba(244, 114, 182, 0.28)',
    border: '#F472B6',
    text: '#FAF6EC',
    bubbleBg: '#25171F',
  },
  {
    id: 'blue',
    label: 'Blue',
    swatch: '#60A5FA',
    bg: 'rgba(96, 165, 250, 0.28)',
    border: '#60A5FA',
    text: '#FAF6EC',
    bubbleBg: '#161F2A',
  },
  {
    id: 'green',
    label: 'Green',
    swatch: '#4ADE80',
    bg: 'rgba(74, 222, 128, 0.26)',
    border: '#4ADE80',
    text: '#FAF6EC',
    bubbleBg: '#15221A',
  },
];

function getColorMeta(color?: HighlightColor) {
  return HIGHLIGHT_OPTIONS.find((o) => o.id === color) ?? HIGHLIGHT_OPTIONS[0];
}

/** Safe React inline <mark> renderer — zero dangerouslySetInnerHTML */
function renderWithHighlights(
  text: string,
  highlights: WorkspaceAnnotation[],
  activeHighlightId: string | null,
  onClickHighlight: (ann: WorkspaceAnnotation) => void
): React.ReactNode {
  const valid = highlights.filter(
    (h) => h.highlightQuote && h.highlightQuote.trim().length > 0
  );
  if (valid.length === 0) return text;

  const ranges: { start: number; end: number; ann: WorkspaceAnnotation }[] = [];
  const lowerText = text.toLowerCase();

  for (const ann of valid) {
    const q = ann.highlightQuote!.trim();
    const idx = lowerText.indexOf(q.toLowerCase());
    if (idx !== -1) {
      ranges.push({ start: idx, end: idx + q.length, ann });
    }
  }

  if (ranges.length === 0) return text;

  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: typeof ranges = [];
  for (const r of ranges) {
    if (merged.length === 0 || r.start >= merged[merged.length - 1].end) {
      merged.push(r);
    }
  }

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  merged.forEach((r, idx) => {
    if (r.start > cursor) {
      nodes.push(<React.Fragment key={`t-${idx}`}>{text.slice(cursor, r.start)}</React.Fragment>);
    }
    const meta = getColorMeta(r.ann.highlightColor);
    const isActive = activeHighlightId === r.ann.id;
    nodes.push(
      <mark
        key={`m-${r.ann.id}`}
        onClick={(e) => {
          e.stopPropagation();
          onClickHighlight(r.ann);
        }}
        title={r.ann.body ? r.ann.body : 'Click to view note'}
        className="cursor-pointer rounded-[2px] px-[2px] transition-shadow"
        style={{
          backgroundColor: meta.bg,
          color: meta.text,
          borderBottom: `2px solid ${meta.border}`,
          boxShadow: isActive ? `0 0 0 2px ${meta.border}` : 'none',
        }}
      >
        {text.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  });

  if (cursor < text.length) {
    nodes.push(<React.Fragment key="t-end">{text.slice(cursor)}</React.Fragment>);
  }

  return nodes;
}

interface SelectionBarState {
  quote: string;
  anchorId: string;
  sectionLabel: string;
  commentMode: boolean;
  color: HighlightColor;
  commentText: string;
}

interface MarginDotPopupProps {
  items: WorkspaceAnnotation[];
  activeHighlightId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, claimRef: string, body: string, color: HighlightColor) => void;
  onDelete: (id: string) => void;
}

/** Tiny discreet margin dot; clicking opens a compact little pop-up note right on the margin */
const TinyMarginComment: React.FC<MarginDotPopupProps> = ({
  items,
  activeHighlightId,
  onSelect,
  onUpdate,
  onDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState('');
  const [editColor, setEditColor] = useState<HighlightColor>('yellow');

  const commentItems = items.filter(
    (item) => item.body.trim().length > 0 || activeHighlightId === item.id
  );

  if (commentItems.length === 0) return null;

  const activeItem = commentItems.find((item) => item.id === activeHighlightId) ?? null;
  const firstColor = getColorMeta(commentItems[0].highlightColor);

  return (
    <div
      className="print:hidden inline-flex lg:block lg:absolute lg:left-[calc(100%+1rem)] lg:top-1 z-30 ml-1.5 lg:ml-0 align-middle"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Tiny colored margin dot(s) */}
      <button
        type="button"
        onClick={() =>
          onSelect(activeItem ? null : commentItems[0].id)
        }
        aria-label={`Open ${commentItems.length} margin note${commentItems.length > 1 ? 's' : ''}`}
        title={commentItems[0].body || 'View note'}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border transition-transform hover:scale-110 cursor-pointer"
        style={{
          backgroundColor: `${firstColor.swatch}22`,
          borderColor: firstColor.border,
        }}
      >
        <span
          className="w-2 h-2 rounded-full inline-block"
          style={{ backgroundColor: firstColor.swatch }}
        />
        {commentItems.length > 1 && (
          <span
            className="font-mono text-[9px] font-bold leading-none tabular-nums"
            style={{ color: firstColor.swatch }}
          >
            {commentItems.length}
          </span>
        )}
      </button>

      {/* Tiny compact pop-up note right on the margin when clicked */}
      {activeItem && (() => {
        const meta = getColorMeta(activeItem.highlightColor);
        const isEditing = editingId === activeItem.id;

        return (
          <div
            role="dialog"
            aria-label="Margin comment"
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(90vw,280px)] lg:translate-x-0 lg:left-7 lg:bottom-auto lg:-top-2 lg:absolute lg:w-[215px] rounded-xl border px-3 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.68)] space-y-2"
            style={{
              backgroundColor: meta.bubbleBg,
              borderColor: meta.border,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {commentItems.map((it) => {
                  const m = getColorMeta(it.highlightColor);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => onSelect(it.id)}
                      aria-label="Switch note"
                      className="w-2 h-2 rounded-full cursor-pointer"
                      style={{
                        backgroundColor: m.swatch,
                        opacity: it.id === activeItem.id ? 1 : 0.35,
                      }}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  onSelect(null);
                }}
                aria-label="Close note"
                className="text-[#9E9587] hover:text-[#F0EBE1] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-1.5">
                <textarea
                  autoFocus
                  rows={2}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  placeholder="Note..."
                  className="w-full bg-[#12100E] border border-[#595147] rounded-lg px-2 py-1 font-sans text-[11.5px] text-[#F0EBE1] outline-none resize-none"
                />
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    {HIGHLIGHT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEditColor(opt.id)}
                        aria-label={opt.label}
                        className="w-3 h-3 rounded-full cursor-pointer"
                        style={{
                          backgroundColor: opt.swatch,
                          boxShadow:
                            editColor === opt.id ? '0 0 0 1.5px #12100E, 0 0 0 2.5px #F0EBE1' : 'none',
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate(activeItem.id, activeItem.claimRef, editBody, editColor);
                      setEditingId(null);
                    }}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F0EBE1] text-[#11100E] font-mono text-[9px] font-bold uppercase cursor-pointer"
                  >
                    <Check className="w-2.5 h-2.5" />
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="font-sans text-[12px] leading-[1.45] text-[#F2EDE2] whitespace-pre-wrap">
                  {activeItem.body || (
                    <span className="italic text-[#B8AFA0]">Highlight only</span>
                  )}
                </p>
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex items-center gap-1">
                    {HIGHLIGHT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdate(activeItem.id, activeItem.claimRef, activeItem.body, opt.id)
                        }
                        aria-label={`Set ${opt.label}`}
                        className="w-2.5 h-2.5 rounded-full cursor-pointer"
                        style={{
                          backgroundColor: opt.swatch,
                          opacity: activeItem.highlightColor === opt.id ? 1 : 0.35,
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(activeItem.id);
                        setEditBody(activeItem.body);
                        setEditColor(activeItem.highlightColor ?? 'yellow');
                      }}
                      aria-label="Edit note"
                      className="text-[#9E9587] hover:text-[#F0EBE1] cursor-pointer"
                    >
                      <Pencil className="w-2.5 h-2.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(activeItem.id);
                        onSelect(null);
                      }}
                      aria-label="Delete note"
                      className="text-[#9E9587] hover:text-[#F472B6] cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })()}
    </div>
  );
};

const MonographDataTable: React.FC<{ table: MonographTable }> = ({ table }) => (
  <div className="pt-4 pb-2 space-y-2.5">
    {table.title && (
      <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#CFC6B6]">
        {table.title}
      </div>
    )}
    <div className="overflow-x-auto border border-[#342F29]">
      <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
        <thead>
          <tr className="border-b border-[#342F29] bg-[#181613] text-[#F0EBE1]">
            {table.headers.map((h, i) => (
              <th
                key={i}
                className={`px-3.5 py-2.5 font-semibold whitespace-nowrap ${
                  table.alignRight?.includes(i) ? 'text-right' : 'text-left'
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="border-b border-[#25221E] last:border-b-0 hover:bg-[#171512]"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-3.5 py-2.5 whitespace-nowrap ${
                    cIdx === 0 ? 'text-[#F0EBE1] font-medium' : 'text-[#C8BFAF]'
                  } ${table.alignRight?.includes(cIdx) ? 'text-right' : 'text-left'}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {table.note && (
      <p className="font-sans text-xs text-[#9E9587] leading-relaxed">{table.note}</p>
    )}
  </div>
);

export const PaperReaderView: React.FC<PaperReaderViewProps> = ({ paper }) => {
  const {
    state,
    setStage,
    addAnnotation,
    updateAnnotation,
    deleteAnnotation,
  } = useWorkspace();

  const [activeTab, setActiveTab] = useState<'report' | 'visualizer'>('report');
  const [activeColor, setActiveColor] = useState<HighlightColor>('yellow');
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [selectionBar, setSelectionBar] = useState<SelectionBarState | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>('South Africa');
  const [selectedControl, setSelectedControl] = useState<string>(
    paper.chart.controls?.options[0]?.id ?? Object.keys(paper.chart.datasetsByControl)[0]
  );

  const reportRootRef = useRef<HTMLDivElement | null>(null);
  const selectionBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveTab('report');
    setActiveHighlightId(null);
    setSelectionBar(null);
    setSelectedControl(
      paper.chart.controls?.options[0]?.id ?? Object.keys(paper.chart.datasetsByControl)[0]
    );
  }, [paper.slug, paper.chart.controls, paper.chart.datasetsByControl]);

  const paperAnnotations = useMemo(
    () => state.annotations.filter((a) => a.paperSlug === paper.slug),
    [state.annotations, paper.slug]
  );

  // Map legacy section-level anchors cleanly
  const annotationsByAnchor = useMemo(() => {
    const map = new Map<string, WorkspaceAnnotation[]>();
    for (const ann of paperAnnotations) {
      const key = ann.anchorId || 'general';
      const list = map.get(key) ?? [];
      list.push(ann);
      map.set(key, list);
    }
    return map;
  }, [paperAnnotations]);

  const allHighlightsForPaper = useMemo(
    () => paperAnnotations.filter((a) => Boolean(a.highlightQuote?.trim())),
    [paperAnnotations]
  );

  // Close bottom bar on Escape or clicking outside it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectionBar(null);
        setActiveHighlightId(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (selectionBarRef.current && target && selectionBarRef.current.contains(target)) {
        return;
      }
      if (selectionBar) {
        setSelectionBar(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [selectionBar]);

  // Open the fixed bottom highlight & comment bar whenever user selects text
  const openMenuFromSelection = useCallback(() => {
    if (activeTab !== 'report') return;
    window.requestAnimationFrame(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 2 || text.length > 460) return;

      const root = reportRootRef.current;
      if (!root) return;

      const range = sel.getRangeAt(0);
      const startNode = range.commonAncestorContainer;
      if (!root.contains(startNode)) return;

      let el: HTMLElement | null =
        sel.anchorNode instanceof HTMLElement
          ? sel.anchorNode
          : sel.anchorNode?.parentElement ??
            (startNode instanceof HTMLElement ? startNode : startNode.parentElement);
      while (el && el !== root && !el.dataset.anchorId) {
        el = el.parentElement;
      }
      const anchorId = el?.dataset.anchorId ?? 'general';
      const sectionLabel = el?.dataset.anchorLabel ?? paper.title;

      setSelectionBar({
        quote: text,
        anchorId,
        sectionLabel,
        commentMode: false,
        color: activeColor,
        commentText: '',
      });
    });
  }, [activeTab, activeColor, paper.title]);

  const handleSaveSelectionHighlight = (
    color: HighlightColor,
    commentBody = ''
  ) => {
    if (!selectionBar) return;
    setActiveColor(color);
    const newId = addAnnotation(
      paper.slug,
      selectionBar.sectionLabel,
      commentBody,
      selectionBar.quote,
      color,
      selectionBar.anchorId
    );
    window.getSelection()?.removeAllRanges();
    setSelectionBar(null);
    if (commentBody.trim()) {
      setActiveHighlightId(newId);
    }
  };

  const handleClickHighlight = useCallback((ann: WorkspaceAnnotation) => {
    setActiveHighlightId((prev) => (prev === ann.id ? null : ann.id));
  }, []);

  const renderAnnotatedParagraph = (
    text: string,
    anchorId: string,
    sectionLabel: string,
    className = 'font-serif text-[16.5px] sm:text-[18px] leading-[1.78] sm:leading-[1.8] text-[#EAE4D7] max-w-[68ch]'
  ) => {
    const items = annotationsByAnchor.get(anchorId) ?? [];
    return (
      <div
        key={anchorId}
        data-anchor-id={anchorId}
        data-anchor-label={sectionLabel}
        className="relative"
      >
        <p className={className}>
          {renderWithHighlights(
            text,
            allHighlightsForPaper,
            activeHighlightId,
            handleClickHighlight
          )}
        </p>
        <TinyMarginComment
          items={items}
          activeHighlightId={activeHighlightId}
          onSelect={setActiveHighlightId}
          onUpdate={updateAnnotation}
          onDelete={deleteAnnotation}
        />
      </div>
    );
  };

  const monograph = paper.monograph;
  const isGrowthEquality =
    paper.slug === 'growth-without-equality-international-comparison';

  return (
    <div
      className="min-h-screen bg-[#12110F] text-[#F0EBE1] print:bg-white print:text-black"
      onClick={() => setActiveHighlightId(null)}
    >
      {/* Minimal Sticky Top Bar — Back button, plain title, Report | Visualizer toggle */}
      <header className="print:hidden sticky top-0 z-40 border-b border-[#2C2823] bg-[#12110F]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1160px] px-3 sm:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setStage('archive')}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.08em] text-[#EAE4D7] hover:text-[#F2C94C] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden xs:inline">Back</span>
            </button>
            <span className="h-4 w-px bg-[#342F29] shrink-0" aria-hidden="true" />
            <span className="font-condensed text-[16px] sm:text-xl font-semibold tracking-[0.01em] text-[#F0EBE1] truncate">
              {paper.title}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Report sections"
            className="inline-flex items-center border border-[#3E3831] bg-[#0D0C0A] p-0.5 shrink-0"
          >
            {(
              [
                ['report', 'Report'],
                ['visualizer', 'Visualizer'],
              ] as const
            ).map(([tab, label]) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab);
                    setSelectionBar(null);
                    setActiveHighlightId(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-2.5 sm:px-4 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.08em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F0EBE1] text-[#11100E] font-bold'
                      : 'text-[#B8AFA0] hover:text-[#F0EBE1]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1160px] px-4 sm:px-8 py-9 sm:py-16">
        {/* Text-Only Editorial Masthead */}
        <div className="max-w-[760px] space-y-4 sm:space-y-5 pb-8 sm:pb-10 border-b border-[#342F29] print:hidden">
          <h1 className="font-condensed text-4xl sm:text-6xl md:text-7xl font-bold uppercase leading-[0.95] tracking-[-0.01em] text-[#F0EBE1]">
            {paper.title}
          </h1>
          <p className="font-serif text-lg sm:text-[23px] leading-[1.45] text-[#D7CFC1]">
            {paper.subtitle}
          </p>
          <p className="font-serif italic text-[15px] sm:text-[16px] leading-[1.6] text-[#B8AFA0] pt-1">
            {monograph?.researchQuestion ?? paper.researchQuestion}
          </p>
        </div>

        {activeTab === 'report' ? (
          <div
            ref={reportRootRef}
            onPointerUp={openMenuFromSelection}
            onDoubleClick={openMenuFromSelection}
            className="pt-10 space-y-16"
          >
            {/* Full Original Monograph Paper with inline interactive graphs placed inside their matching sections */}
            <article className="print:hidden space-y-14 max-w-[840px]">
              {monograph ? (
                <>
                  {monograph.sections.map((section) => (
                    <section key={section.id} className="space-y-5">
                      <h2 className="font-condensed text-3xl sm:text-[38px] font-bold uppercase tracking-[0.01em] text-[#F0EBE1] leading-tight border-b border-[#25221E] pb-2">
                        {section.number}. {section.title}
                      </h2>

                      {section.paragraphs.map((p, idx) =>
                        renderAnnotatedParagraph(
                          p,
                          `${section.id}-p-${idx}`,
                          `${section.number}. ${section.title}`
                        )
                      )}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="space-y-3.5 pt-1">
                          {section.bullets.map((b, idx) => {
                            const anchorId = `${section.id}-b-${idx}`;
                            const items = annotationsByAnchor.get(anchorId) ?? [];
                            return (
                              <li
                                key={anchorId}
                                data-anchor-id={anchorId}
                                data-anchor-label={`${section.number}. ${section.title}`}
                                className="relative flex items-start gap-3"
                              >
                                <span
                                  className="mt-[0.72em] w-1.5 h-1.5 rounded-full bg-[#F2C94C] shrink-0"
                                  aria-hidden="true"
                                />
                                <p className="flex-1 font-serif text-[17.5px] leading-[1.74] text-[#E3DCD0] max-w-[66ch]">
                                  {b.term && (
                                    <strong className="text-[#FAF6EC] font-semibold">
                                      {b.term}:{' '}
                                    </strong>
                                  )}
                                  {renderWithHighlights(
                                    b.text,
                                    allHighlightsForPaper,
                                    activeHighlightId,
                                    handleClickHighlight
                                  )}
                                </p>
                                <TinyMarginComment
                                  items={items}
                                  activeHighlightId={activeHighlightId}
                                  onSelect={setActiveHighlightId}
                                  onUpdate={updateAnnotation}
                                  onDelete={deleteAnnotation}
                                />
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {section.table && <MonographDataTable table={section.table} />}

                      {section.afterParagraphs?.map((p, idx) =>
                        renderAnnotatedParagraph(
                          p,
                          `${section.id}-ap-${idx}`,
                          `${section.number}. ${section.title}`
                        )
                      )}

                      {/* Inline Section 4 Graph: Six-Economy Comparison (Growth & Equality) or Primary Chart */}
                      {section.id === 'sec-4' &&
                        (isGrowthEquality ? (
                          <GrowthSixEconomyChart
                            selectedCountry={selectedCountry}
                            onSelectCountry={setSelectedCountry}
                          />
                        ) : (
                          <PaperPrimaryChart
                            paper={paper}
                            selectedControl={selectedControl}
                            onSelectControl={setSelectedControl}
                          />
                        ))}

                      {section.subsections?.map((sub) => (
                        <div key={sub.number} className="space-y-4 pt-4">
                          <h3 className="font-condensed text-2xl sm:text-[26px] font-bold text-[#F0EBE1] tracking-[0.01em]">
                            {sub.number} {sub.title}
                          </h3>

                          {sub.paragraphs.map((p, idx) =>
                            renderAnnotatedParagraph(
                              p,
                              `${section.id}-${sub.number}-p-${idx}`,
                              `${sub.number} ${sub.title}`
                            )
                          )}

                          {sub.bullets && sub.bullets.length > 0 && (
                            <ul className="space-y-3 pt-1">
                              {sub.bullets.map((b, idx) => {
                                const anchorId = `${section.id}-${sub.number}-b-${idx}`;
                                const items = annotationsByAnchor.get(anchorId) ?? [];
                                return (
                                  <li
                                    key={anchorId}
                                    data-anchor-id={anchorId}
                                    data-anchor-label={`${sub.number} ${sub.title}`}
                                    className="relative flex items-start gap-3"
                                  >
                                    <span
                                      className="mt-[0.72em] w-1.5 h-1.5 rounded-full bg-[#F2C94C] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <p className="flex-1 font-serif text-[17.5px] leading-[1.72] text-[#E3DCD0] max-w-[66ch]">
                                      {b.term && (
                                        <strong className="text-[#FAF6EC] font-semibold">
                                          {b.term}:{' '}
                                        </strong>
                                      )}
                                      {renderWithHighlights(
                                        b.text,
                                        allHighlightsForPaper,
                                        activeHighlightId,
                                        handleClickHighlight
                                      )}
                                    </p>
                                    <TinyMarginComment
                                      items={items}
                                      activeHighlightId={activeHighlightId}
                                      onSelect={setActiveHighlightId}
                                      onUpdate={updateAnnotation}
                                      onDelete={deleteAnnotation}
                                    />
                                  </li>
                                );
                              })}
                            </ul>
                          )}

                          {sub.table && <MonographDataTable table={sub.table} />}

                          {sub.afterParagraphs?.map((p, idx) =>
                            renderAnnotatedParagraph(
                              p,
                              `${section.id}-${sub.number}-ap-${idx}`,
                              `${sub.number} ${sub.title}`
                            )
                          )}

                          {/* Inline Growth & Equality Subsection Charts */}
                          {isGrowthEquality && section.id === 'sec-5' && sub.number === '5.3' && (
                            <GrowthWealthDumbbellChart
                              selectedCountry={selectedCountry}
                              onSelectCountry={setSelectedCountry}
                            />
                          )}
                          {isGrowthEquality && section.id === 'sec-6' && sub.number === '6.1' && (
                            <GrowthAverageExperimentChart />
                          )}
                        </div>
                      ))}

                      {/* Inline Section 5 D3 Period Shift Chart for companion monographs */}
                      {!isGrowthEquality && section.id === 'sec-5' && (
                        <PaperDeltaChart
                          paper={paper}
                          selectedControl={selectedControl}
                        />
                      )}
                    </section>
                  ))}

                  {/* References & Data Sources */}
                  <section className="pt-8 border-t border-[#342F29] space-y-4">
                    <h2 className="font-condensed text-3xl font-bold uppercase text-[#F0EBE1]">
                      References &amp; Data Sources
                    </h2>
                    <p className="font-sans text-sm text-[#C8BFAF] leading-relaxed">
                      {monograph.references.intro}
                    </p>
                    <ul className="space-y-2.5 font-sans text-sm text-[#D7CFC1]">
                      {monograph.references.institutions.map((inst, i) => (
                        <li key={i} className="leading-relaxed">
                          <strong className="text-[#F0EBE1]">{inst.name}:</strong> {inst.detail}
                        </li>
                      ))}
                    </ul>
                    <p className="font-sans text-xs text-[#9E9587] leading-relaxed pt-2">
                      {monograph.references.disclaimer}
                    </p>
                  </section>
                </>
              ) : (
                <>
                  {paper.studentSections.map((section) => (
                    <section key={section.id} className="space-y-5">
                      <h2 className="font-condensed text-3xl font-bold uppercase text-[#F0EBE1]">
                        {section.heading}
                      </h2>
                      {section.paragraphs.map((para, pIdx) =>
                        renderAnnotatedParagraph(para, `${section.id}-p-${pIdx}`, section.heading)
                      )}
                    </section>
                  ))}
                  <div className="pt-8 border-t border-[#2A2621]">
                    <InteractiveDataModules paper={paper} />
                  </div>
                </>
              )}
            </article>
          </div>
        ) : (
          /* Separate Visualizer Tab — user-added data, collective notes & highlights, and Your Findings typewriter */
          <div className="pt-10 space-y-16">
            <div className="max-w-[680px] space-y-2 print:hidden">
              <h2 className="font-condensed text-4xl font-bold uppercase text-[#F0EBE1] leading-none">
                Visualizer
              </h2>
              <p className="font-sans text-sm text-[#B8AFA0] leading-relaxed">
                Add your own data and charts, review all your highlights and notes in one place, and write up your findings.
              </p>
            </div>

            {/* User's own data & chart maker */}
            <div className="print:hidden">
              <VisualDataMaker paper={paper} />
            </div>

            {/* AI Researcher Desk inside Visualizer */}
            <AiResearcherDesk
              variant="dark"
              defaultFocus={paper.title}
              description={`Challenge assumptions in "${paper.title}", brainstorm chart angles for your Visualizer dataset, or connect findings to the 2026 Economic Review.`}
              suggestedPrompts={[
                `Summarize the key tension and caveats in "${paper.title}".`,
                `What follow-up data series would best test "${paper.title}" in the Visualizer?`,
                `How do the 2026 Economic Review events connect to "${paper.title}"?`,
              ]}
            />

            {/* Collective Notes & Highlights — clear bottom margin separating from Your Findings */}
            <section className="print:hidden border-t border-[#2E2A25] pt-10 pb-8 space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-condensed text-3xl font-bold uppercase text-[#F0EBE1] leading-none">
                  Notes &amp; Highlights
                </h3>
                <span className="font-mono text-xs text-[#9E9587] tabular-nums">
                  {paperAnnotations.length} saved
                </span>
              </div>

              {paperAnnotations.length === 0 ? (
                <p className="font-sans text-sm text-[#8F8679]">
                  Highlight any text in the Report tab to save quotes and margin notes here.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paperAnnotations.map((ann) => {
                    const meta = getColorMeta(ann.highlightColor);
                    return (
                      <article
                        key={ann.id}
                        className="rounded-xl border p-4 space-y-2 flex flex-col justify-between"
                        style={{
                          backgroundColor: meta.bubbleBg,
                          borderColor: `${meta.border}66`,
                        }}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: meta.swatch }}
                              />
                              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#B8AFA0] truncate">
                                {ann.claimRef}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteAnnotation(ann.id)}
                              aria-label="Delete note"
                              className="text-[#8F8679] hover:text-[#F472B6] cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {ann.highlightQuote && (
                            <blockquote
                              className="font-serif italic text-[14px] leading-snug text-[#F5F1E8] px-2.5 py-1.5 rounded-[4px]"
                              style={{
                                backgroundColor: meta.bg,
                                borderBottom: `2px solid ${meta.border}`,
                              }}
                            >
                              “{ann.highlightQuote}”
                            </blockquote>
                          )}

                          {ann.body && (
                            <p className="font-sans text-[13.5px] leading-relaxed text-[#EAE4D7] whitespace-pre-wrap">
                              {ann.body}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Your Findings animated typewriter & printable doc (strictly below Notes & Highlights) */}
            <TypewriterFindings paper={paper} />
          </div>
        )}
      </main>

      {/* Fixed Bottom-Center Highlight & Comment Bar — stays at bottom so selected text stays visible */}
      {selectionBar && (
        <div
          ref={selectionBarRef}
          role="dialog"
          aria-label="Highlight or comment on selected text"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="print:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,440px)] border border-[#6E6458] bg-[#181613]/98 backdrop-blur-md rounded-2xl shadow-[0_18px_50px_rgba(0,0,0,0.82)] px-4 py-3 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-serif italic text-xs text-[#CFC6B6] line-clamp-1">
              “{selectionBar.quote}”
            </p>
            <button
              type="button"
              onClick={() => {
                window.getSelection()?.removeAllRanges();
                setSelectionBar(null);
              }}
              aria-label="Close bar"
              className="text-[#8F8679] hover:text-[#F0EBE1] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!selectionBar.commentMode ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {HIGHLIGHT_OPTIONS.map((opt) => {
                  const selected = selectionBar.color === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSaveSelectionHighlight(opt.id)}
                      title={`Highlight ${opt.label}`}
                      aria-label={`Highlight ${opt.label}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#3A342E] hover:border-[#F0EBE1] bg-[#12100E] transition-colors cursor-pointer"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: opt.swatch,
                          boxShadow: selected
                            ? '0 0 0 1.5px #12100E, 0 0 0 3px #F0EBE1'
                            : 'none',
                        }}
                      />
                      <span className="font-mono text-[10px] text-[#E6DFD3] hidden sm:inline">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectionBar((s) => (s ? { ...s, commentMode: true } : null))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F0EBE1] text-[#11100E] font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] hover:bg-[#F2C94C] transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Comment</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSelectionHighlight(selectionBar.color, selectionBar.commentText);
              }}
              className="space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#9E9587]">
                  Color:
                </span>
                {HIGHLIGHT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setSelectionBar((s) => (s ? { ...s, color: opt.id } : null))
                    }
                    aria-label={opt.label}
                    className="w-4 h-4 rounded-full cursor-pointer transition-transform"
                    style={{
                      backgroundColor: opt.swatch,
                      transform: selectionBar.color === opt.id ? 'scale(1.25)' : 'scale(1)',
                      boxShadow:
                        selectionBar.color === opt.id
                          ? '0 0 0 2px #181613, 0 0 0 3px #F0EBE1'
                          : 'none',
                    }}
                  />
                ))}
              </div>
              <textarea
                autoFocus
                rows={2}
                value={selectionBar.commentText}
                onChange={(e) =>
                  setSelectionBar((s) =>
                    s ? { ...s, commentText: e.target.value } : null
                  )
                }
                placeholder="Write a margin note..."
                className="w-full bg-[#12100E] border border-[#4A433B] rounded-xl px-3 py-2 font-sans text-xs text-[#F0EBE1] placeholder:text-[#7D7467] outline-none focus:border-[#F0EBE1] resize-none"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setSelectionBar((s) => (s ? { ...s, commentMode: false } : null))
                  }
                  className="font-mono text-[10px] text-[#9E9587] hover:text-[#F0EBE1] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-[#F0EBE1] text-[#11100E] font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] hover:bg-[#F2C94C] cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
