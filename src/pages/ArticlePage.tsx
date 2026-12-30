import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ChevronDown, ChevronUp, Download, ImageDown, Network, Quote } from 'lucide-react';
import { Investigation, RoutePage } from '../types';
import { INVESTIGATIONS } from '../data/investigations';
import { EditorialChart } from '../components/charts/EditorialChart';
import { AnimatedNumber } from '../components/editorial/AnimatedNumber';
import { ExpandableAnnotation } from '../components/editorial/ExpandableAnnotation';
import { ScrollReveal } from '../components/editorial/ScrollReveal';
import { RedPenCallout, RedPenToggle, RedPenUnderline } from '../components/editorial/RedPenMark';
import { EvidenceTapeLabel, RedactedText, StampMark } from '../components/editorial/InvestigativeMotifs';
import { CitationModal } from '../components/CitationModal';
import { useDossier } from '../context/DossierContext';
import { downloadCsv } from '../utils/stats';
import { downloadSvgElement } from '../utils/citations';
import { GrowthEqualityRoom } from '../components/rooms/GrowthEqualityRoom';
import { FULL_MONOGRAPHS } from '../data/fullMonographs';
import { FullMonographReader } from '../components/editorial/FullMonographReader';
import { ForensicLoupe } from '../components/editorial/ForensicLoupe';
import { getConnectedResearch } from '../data/connections';

interface ArticlePageProps {
  slug: string;
  onNavigate: (page: RoutePage, id?: string) => void;
}

const CHAPTERS = [
  { id: 'sec-intro', num: '01', label: 'Introduction & Context' },
  { id: 'sec-chart', num: '02', label: 'Visual Evidence' },
  { id: 'sec-methodology', num: '03', label: 'Methodology & Variables' },
  { id: 'sec-findings', num: '04', label: 'Findings & Interpretation' },
  { id: 'sec-limitations', num: '05', label: 'Audit & Limitations' },
  { id: 'sec-sources', num: '06', label: 'Replication & Citations' },
];

export const ArticlePage: React.FC<ArticlePageProps> = ({ slug, onNavigate }) => {
  const investigation: Investigation =
    INVESTIGATIONS.find((i) => i.slug === slug) ?? INVESTIGATIONS[0];

  const { isSaved, toggleSaved } = useDossier();
  const saved = isSaved(investigation.slug);
  const chartWrapRef = useRef<HTMLDivElement | null>(null);

  const [readProgress, setReadProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState<string>('sec-intro');
  const [showRawData, setShowRawData] = useState(false);
  const [redPenOn, setRedPenOn] = useState(false);
  const [citationOpen, setCitationOpen] = useState(false);
  const [largeType, setLargeType] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  // Scroll-based chapter indicator
  useEffect(() => {
    const elements = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [slug]);

  const connected = getConnectedResearch(investigation);
  const related = connected.investigations;
  const archivalCode = `UC-2026-${investigation.issueNumber.replace(/\D/g, '').padStart(3, '0')}`;

  const handleDownload = () => {
    downloadCsv(
      investigation.csvFilename,
      investigation.csvHeaders,
      investigation.csvRows,
      `${investigation.title} — ${investigation.provenance}: ${investigation.provenanceDetail}`
    );
  };

  const handleExportSvg = () => {
    const svgEl = chartWrapRef.current?.querySelector('svg') ?? null;
    if (svgEl) {
      downloadSvgElement(svgEl, `${investigation.slug}_figure.svg`);
    }
  };

  const proseSizeClass = largeType ? 'text-[17.5px] sm:text-[18.5px] leading-[1.85]' : 'text-base leading-[1.82]';

  // Dedicated interactive archival case room for Growth Without Equality
  if (investigation.slug === 'growth-without-equality-international-comparison') {
    return <GrowthEqualityRoom investigation={investigation} onNavigate={onNavigate} />;
  }

  const fullMonograph = FULL_MONOGRAPHS[investigation.slug];

  // Distinct spatial room environment per investigation discipline
  const roomEnv =
    investigation.category === 'Corporate Behaviour' || investigation.category === 'Financial Markets'
      ? {
          id: 'boardroom',
          label: 'THE CORPORATE BOARDROOM',
          detail: 'Executive Briefing Table · Filings, Balance Sheets & Audits',
          wrapperClass: 'room-boardroom text-[#EDE6D6]',
          bannerClass: 'bg-[#0C0B09] border-b border-[#C99A2C]/40 text-[#C99A2C]',
          cardClass: 'bg-[#F7F2E8] text-[#0A0A0A]',
        }
      : investigation.category === 'Consumer Psychology' || investigation.category === 'Behavioural Economics'
      ? {
          id: 'newsroom',
          label: 'THE FINANCIAL NEWSROOM',
          detail: 'Copy Desk · Live Proof Sheets & Behavioural Experiments',
          wrapperClass: 'room-newsroom',
          bannerClass: 'bg-[#161513] border-b border-[#B80F18] text-[#E6A3A3]',
          cardClass: 'bg-[#F7F2E8]',
        }
      : {
          id: 'archive',
          label: 'THE ARCHIVAL EVIDENCE ROOM',
          detail: 'Primary Vault · Cross-Country Ledgers & Public Records',
          wrapperClass: 'room-archive',
          bannerClass: 'bg-[#2C2F1B] border-b border-[#C2B49A] text-[#E8E9D5]',
          cardClass: 'bg-[#F7F2E8]',
        };

  return (
    <article className={`room-enter ${roomEnv.wrapperClass}`}>

      {/* Hairline Reading Depth Progress Bar */}
      <div className="fixed top-14 left-0 right-0 z-30 h-[2px] bg-[#D7CFC0]">
        <div
          className="h-full bg-[#8B1E1E] transition-[width] duration-100"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Full-Bleed Cinematic Photographic Story Opener */}
      {investigation.image ? (
        <header className="relative w-full overflow-hidden bg-[#141210] text-[#EFE9DC]">
          <img
            src={investigation.image}
            alt={investigation.title}
            referrerPolicy="no-referrer"
            className={`hero-ken-burns absolute inset-0 w-full h-full object-cover object-center contrast-[1.05] saturate-[0.95] ${
              investigation.imageCropTight ? 'scale-[1.08]' : ''
            }`}
          />
          <div aria-hidden="true" className="editorial-grain absolute inset-0 pointer-events-none opacity-40" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#12100D]/94 via-[#12100D]/68 to-[#12100D]/44"
          />

          <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 flex flex-col justify-between min-h-[480px] lg:min-h-[560px]">
            {/* Top Navigation + Editorial Reader Controls */}
            <div className="pt-5 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9DC]/20 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => onNavigate('investigations')}
                className="inline-flex items-center gap-1.5 text-[#EFE9DC]/85 hover:text-[#FAF7F0] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>ALL INVESTIGATIONS</span>
              </button>
              <div className="flex flex-wrap items-center gap-3">
                <span className="hidden xl:inline text-[#E6A3A3] font-semibold">REF. {archivalCode}</span>
                <button
                  type="button"
                  onClick={() => setLargeType((v) => !v)}
                  className={`px-2 py-1 border text-[10.5px] tracking-[0.08em] transition-colors cursor-pointer ${
                    largeType
                      ? 'border-[#FAF7F0] bg-[#FAF7F0] text-[#161513]'
                      : 'border-[#EFE9DC]/30 text-[#EFE9DC]/85 hover:border-[#FAF7F0]'
                  }`}
                  title="Toggle larger reading typography"
                  aria-label="Toggle larger reading typography"
                >
                  {largeType ? 'AA+' : 'Aa'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(investigation.slug)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10.5px] tracking-[0.08em] transition-colors cursor-pointer ${
                    saved
                      ? 'border-[#E6A3A3] bg-[#8B1E1E] text-[#FAF7F0]'
                      : 'border-[#EFE9DC]/30 text-[#EFE9DC]/90 hover:border-[#FAF7F0]'
                  }`}
                >
                  <Bookmark className={`w-3 h-3 ${saved ? 'fill-[#FAF7F0]' : ''}`} />
                  <span>{saved ? 'SAVED' : 'SAVE'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCitationOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#EFE9DC]/30 text-[#EFE9DC]/90 hover:border-[#FAF7F0] hover:text-[#FAF7F0] text-[10.5px] tracking-[0.08em] transition-colors cursor-pointer"
                >
                  <Quote className="w-3 h-3" />
                  <span>CITE</span>
                </button>
                <RedPenToggle active={redPenOn} onToggle={() => setRedPenOn((v) => !v)} tone="dark" />
              </div>
            </div>

            {/* Hero Headline Block */}
            <div className="py-12 lg:py-14 max-w-4xl">
              <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[11px]">
                <span className="font-condensed uppercase tracking-[0.2em] text-xs font-semibold text-[#E6A3A3]">
                  {investigation.category}
                </span>
                <span aria-hidden="true" className="text-[#EFE9DC]/35">·</span>
                <span className="text-[#E4DCCB]">{investigation.issueNumber}</span>
                <span aria-hidden="true" className="text-[#EFE9DC]/35">·</span>
                <span className={investigation.provenance === 'Illustrative Simulation' ? 'text-[#E6A3A3]' : 'text-[#B8C4AA]'}>
                  {investigation.provenance.toUpperCase()}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.85rem] font-semibold text-[#FAF7F0] leading-[1.04] drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
                {investigation.title}
              </h1>

              <p className="mt-5 font-serif text-lg sm:text-xl text-[#E6DFD1] leading-relaxed max-w-3xl">
                {investigation.subtitle}
              </p>

              <div className="mt-6 pt-5 border-t border-[#EFE9DC]/22 flex flex-wrap items-center justify-between gap-4 text-xs">
                <span className="text-[#FAF7F0] font-medium">
                  By {investigation.authors.join(' & ')} · {investigation.publishedDate} · {investigation.readTime}
                </span>
                <span className="font-serif italic text-[#D6CFC0] max-w-md text-right hidden md:inline">
                  {investigation.imageCaption}
                </span>
              </div>
            </div>
          </div>
        </header>
      ) : null}

      {/* If this investigation has a full unabridged monograph, display the WHOLE PAPER FIRST! */}
      {fullMonograph && (
        <div className="bg-[#EDE6D6]/96 text-[#0A0A0A] border-b-4 border-[#0A0A0A]">
          <FullMonographReader
            monograph={fullMonograph}
            interactiveAnchorId="interactive-lab-zone"
            interactiveLabel="Continue below to interactive charts, forensic loupe exhibit, methodology audit & downloadable CSV"
          />
        </div>
      )}

      <div id="interactive-lab-zone" className="scroll-mt-16 max-w-[1360px] mx-auto px-4 sm:px-8 pt-10 pb-12 bg-[#EDE6D6]/95 text-[#0A0A0A] shadow-[0_0_80px_rgba(0,0,0,0.22)]">
        {fullMonograph && investigation.image && (
          <div className="mb-10 space-y-4">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#B80F18] font-bold">
              Part II · Interactive Visual Evidence &amp; Data Studio
            </div>
            <ForensicLoupe
              image={investigation.image}
              alt={investigation.title}
              caption={investigation.imageCaption ?? 'Move cursor across the archival plate to inspect details at 2.4× optical magnification.'}
            />
          </div>
        )}
        {/* Interactive Case-File Timeline Strip */}
        <div className="mb-8 bg-[#EDE6D6] border-t border-b border-[#0A0A0A]/25 py-3 px-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-5 font-mono text-[10.5px]">
            {CHAPTERS.map((ch) => {
              const isAct = activeChapter === ch.id;
              return (
                <button
                  key={`strip-${ch.id}`}
                  type="button"
                  onClick={() =>
                    document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className={`cursor-pointer whitespace-nowrap transition-colors ${
                    isAct ? 'text-[#B80F18] font-semibold' : 'text-[#5F584D] hover:text-[#0A0A0A]'
                  }`}
                >
                  {ch.num} {ch.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('board')}
            className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-[#0A0A0A] hover:text-[#B80F18] cursor-pointer whitespace-nowrap"
          >
            <Network className="w-3.5 h-3.5 text-[#B80F18]" />
            <span>Trace on Evidence Board →</span>
          </button>
        </div>

        {/* Research Question & Hypothesis Archival Ledger */}
        <ScrollReveal>
          <section className="mb-12 relative archival-grid-bg bg-[#F7F2E8] border-t-2 border-t-[#0A0A0A] shadow-[0_18px_42px_-26px_rgba(10,10,10,0.24)] ring-1 ring-[#0A0A0A]/10 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#D7CCB6]">
            <div className="absolute -top-3 left-6">
              <EvidenceTapeLabel text={`CASE DOSSIER · ${archivalCode}`} />
            </div>
            <div className="md:col-span-6 p-6 sm:p-8 pt-8">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#B80F18]">
                  I. Research Question
                </span>
                <StampMark
                  label={investigation.provenance === 'Public Data' ? 'VERIFIED SOURCE' : 'SIMULATED'}
                  tone={investigation.provenance === 'Public Data' ? 'olive' : 'red'}
                />
              </div>
              <p className="font-serif text-lg text-[#0A0A0A] leading-relaxed">
                {investigation.researchQuestion}
              </p>
            </div>
            <div className="md:col-span-6 p-6 sm:p-8 pt-8 bg-[#DDD3BE]/45 space-y-3">
              <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#4A4E2E]">
                II. Working Hypothesis
              </div>
              <p className="text-sm sm:text-[15px] text-[#322E29] leading-relaxed">
                {investigation.hypothesis}
              </p>
              <div className="pt-2 border-t border-[#C2B49A] text-xs text-[#0A0A0A]">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#B80F18] font-semibold mr-2">
                  Audit Note (Click to Declassify):
                </span>
                <RedactedText>{investigation.provenanceDetail}</RedactedText>
              </div>
              <RedPenCallout
                active={redPenOn}
                code="AUDIT"
                note={investigation.provenanceDetail}
                className="mt-2"
              />
            </div>
          </section>
        </ScrollReveal>

        {/* Asymmetric Reading & Scroll-Storytelling Canvas (8 / 4 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Main Column (8 cols) */}
          <div className="lg:col-span-8 space-y-14">

            {/* 01. Narrow Introductory Column */}
            <section id="sec-intro" className="scroll-mt-24 space-y-5">
              <div className="flex items-baseline gap-4 border-b border-[#CBC4B4] pb-3">
                <span className="font-serif text-4xl text-[#8B2323] leading-none">01</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513]">
                  Introduction &amp; Institutional Context
                </h2>
              </div>
              <div className="max-w-[62ch] space-y-5">
                {investigation.introduction.map((para, i) => (
                  <p
                    key={i}
                    className={`text-[#161513] ${proseSizeClass} ${
                      i === 0 ? 'editorial-dropcap' : ''
                    }`}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </section>

            {/* 02. Large Integrated Data Visualisation */}
            <section id="sec-chart" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#C2B9A5] pb-3">
                <div className="flex items-baseline gap-4">
                  <span className="font-serif text-4xl text-[#161513] leading-none">02</span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513]">
                    Interactive Visual Evidence
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[10.5px] text-[#3A3630] border border-[#C2B9A5] bg-[#FAF7F0] hover:border-[#161513] hover:text-[#161513] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ImageDown className="w-3.5 h-3.5 text-[#8B1E1E]" />
                  <span>Export Figure SVG</span>
                </button>
              </div>
              <div ref={chartWrapRef}>
                <EditorialChart config={investigation.chart} />
              </div>
            </section>

            {/* 03. Dataset & Methodology */}
            <section id="sec-methodology" className="scroll-mt-24 space-y-6">
              <div className="flex items-baseline gap-4 border-b border-[#161513] pb-3">
                <span className="font-serif text-4xl text-[#161513] leading-none">03</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513]">
                  Dataset Architecture &amp; Statistical Methods
                </h2>
              </div>

              <div className="max-w-[64ch] space-y-4 text-[15px] text-[#3D3A34] leading-relaxed">
                <p>{investigation.methodology.summary}</p>
                <p>
                  <strong className="text-[#161513] font-semibold">Provenance note: </strong>
                  {investigation.methodology.datasetDescription}
                </p>
              </div>

              <div className="bg-[#E4DCCB]/55 border-t border-b border-[#C2B9A5] p-5 sm:p-6">
                <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#686256] mb-3">
                  Analytical Specification
                </div>
                <ul className="space-y-2.5 text-sm text-[#161513]">
                  {investigation.methodology.statisticalMethods.map((m, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-[#8B1E1E] font-semibold mt-0.5">0{idx + 1}.</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="overflow-x-auto bg-[#FAF7F0] shadow-[0_14px_34px_-24px_rgba(22,21,19,0.2)] ring-1 ring-[#161513]/8">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#161513] bg-[#EAE4D5]/75 font-condensed uppercase tracking-[0.14em] text-xs text-[#3D3A34]">
                      <th className="py-2.5 px-4 font-semibold">Variable</th>
                      <th className="py-2.5 px-4 font-semibold">Symbol</th>
                      <th className="py-2.5 px-4 font-semibold">Definition</th>
                      <th className="py-2.5 px-4 font-semibold">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD9CA]">
                    {investigation.methodology.variables.map((v) => (
                      <tr key={v.name}>
                        <td className="py-3 px-4 font-medium text-[#161513] whitespace-nowrap">{v.name}</td>
                        <td className="py-3 px-4 font-mono text-xs text-[#8B2323] whitespace-nowrap">{v.symbol}</td>
                        <td className="py-3 px-4 text-xs text-[#3D3A34] leading-relaxed">{v.definition}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#4A5440] whitespace-nowrap">{v.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 04. Findings & Interpretation */}
            <section id="sec-findings" className="scroll-mt-24 space-y-6">
              <div className="flex items-baseline gap-4 border-b border-[#161513] pb-3">
                <span className="font-serif text-4xl text-[#8B2323] leading-none">04</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513]">
                  {investigation.findings.headline}
                </h2>
              </div>

              {/* Key Quantitative Numbers Ledger */}
              <div className="grid grid-cols-1 sm:grid-cols-3 border-t-2 border-b border-[#161513] bg-[#FAF7F0] shadow-[0_14px_34px_-24px_rgba(22,21,19,0.2)] divide-y sm:divide-y-0 sm:divide-x divide-[#D7CFC0]">
                {investigation.findings.keyNumbers.map((k) => (
                  <div key={k.metric} className="p-5 sm:p-6">
                    <div className="font-mono text-[10.5px] text-[#686256] uppercase">{k.metric}</div>
                    <div className="font-serif text-3xl font-bold text-[#161513] mt-1">
                      <AnimatedNumber value={k.value} />
                    </div>
                    <div className="text-xs text-[#3A3630] mt-1.5 leading-snug">{k.note}</div>
                  </div>
                ))}
              </div>

              {/* Editorial Broadsheet Pull Quote with optional Red Pen markup */}
              <blockquote className="py-8 my-6 border-t-2 border-b border-[#161513] text-center px-4 bg-[#FAF7F0]/75">
                <p className="font-serif italic text-2xl sm:text-[1.75rem] text-[#161513] leading-snug max-w-2xl mx-auto">
                  “<RedPenUnderline active={redPenOn} color="#8B1E1E">{investigation.findings.pullQuote}</RedPenUnderline>”
                </p>
              </blockquote>

              <div className="max-w-[64ch] space-y-5">
                {investigation.findings.paragraphs.map((para, i) => (
                  <p key={i} className={`text-[#161513] ${proseSizeClass}`}>
                    {para}
                  </p>
                ))}
              </div>
            </section>

            {/* 05. Limitations & Potential Biases */}
            <section id="sec-limitations" className="scroll-mt-24 border-t-2 border-t-[#8B1E1E] bg-[#E4DCCB]/55 p-6 sm:p-7 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#8B2323] font-semibold">05 · AUDIT</span>
                <span className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#6E695E]">
                  Methodological Caution
                </span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#161513]">
                Limitations &amp; Potential Biases
              </h2>
              <ul className="space-y-3 text-sm text-[#3D3A34] leading-relaxed">
                {investigation.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#8B2323] mt-0.5">—</span>
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 06. Downloadable Replication Dataset & Citations */}
            <section id="sec-sources" className="scroll-mt-24 space-y-6 pt-4 border-t-2 border-[#161513]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF7F0] shadow-[0_14px_34px_-24px_rgba(22,21,19,0.2)] ring-1 ring-[#161513]/8 p-5 sm:p-6">
                <div>
                  <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#4A5440]">
                    06 · Open Replication Package
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#161513] mt-0.5">
                    {investigation.csvFilename}
                  </h3>
                  <p className="font-mono text-[11px] text-[#6E695E] mt-1">
                    {investigation.provenance} · {investigation.csvRows.length} rows × {investigation.csvHeaders.length} columns
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCitationOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 font-condensed uppercase tracking-[0.12em] text-xs font-semibold border border-[#C2B9A5] text-[#161513] hover:border-[#161513] hover:bg-[#EFE9DC] cursor-pointer whitespace-nowrap"
                  >
                    <Quote className="w-3.5 h-3.5 text-[#8B1E1E]" />
                    <span>Cite Study</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRawData((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-condensed uppercase tracking-[0.12em] text-xs font-semibold border border-[#161513] text-[#161513] hover:bg-[#E4DCCB] cursor-pointer whitespace-nowrap"
                  >
                    <span>{showRawData ? 'Hide Ledger' : 'Inspect Data'}</span>
                    {showRawData ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-4 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>
                </div>
              </div>

              {showRawData && (
                <div className="overflow-x-auto border border-[#161513] bg-[#FAF8F2]">
                  <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-[#161513] bg-[#EAE4D5] text-[#3D3A34]">
                        {investigation.csvHeaders.map((h) => (
                          <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CA]">
                      {investigation.csvRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#EAE4D5]/50">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 whitespace-nowrap text-[#161513]">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="font-serif text-xl font-semibold text-[#161513]">
                    Sources, Footnotes &amp; References
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('methodology')}
                    className="font-mono text-[11px] text-[#434E39] hover:text-[#8B1E1E] cursor-pointer"
                  >
                    Audit Protocol &amp; Desk →
                  </button>
                </div>
                <ol className="space-y-2.5 text-sm text-[#3A3630]">
                  {investigation.citations.map((c) => (
                    <li key={c.id} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-[#8B1E1E] font-semibold mt-0.5">[{c.id}]</span>
                      <span>
                        {c.author} ({c.year}). <em className="font-serif text-[#161513]">{c.title}</em>. {c.publication}.
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>

          {/* Right Archival Margin Rail (4 cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-8">
            {/* Scroll-Synchronized Chapter Index */}
            <div className="border-t-2 border-[#161513] pt-4">
              <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#6E695E] mb-3">
                Monograph Contents · {Math.round(readProgress)}% Read
              </div>
              <nav className="flex flex-col space-y-2 font-mono text-xs">
                {CHAPTERS.map((ch) => {
                  const isActive = activeChapter === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      className={`text-left py-1 transition-colors cursor-pointer flex items-center gap-2.5 ${
                        isActive
                          ? 'text-[#8B2323] font-semibold'
                          : 'text-[#6E695E] hover:text-[#161513]'
                      }`}
                    >
                      <span className="tabular-nums">{ch.num}</span>
                      <span className="w-3 h-px bg-current" />
                      <span>{ch.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Headline Quantitative Plate */}
            <div className="bg-[#FAF7F0] border-t-2 border-t-[#8B1E1E] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.24)] ring-1 ring-[#161513]/8 p-6">
              <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#686256]">
                Primary Metric · {archivalCode}
              </div>
              <div className="font-serif text-4xl font-bold text-[#161513] mt-2">
                <AnimatedNumber value={investigation.keyStat.value} />
              </div>
              <div className="font-mono text-xs text-[#8B1E1E] mt-1">{investigation.keyStat.label}</div>
              <p className="text-xs text-[#3A3630] mt-2 leading-relaxed">{investigation.keyStat.context}</p>
            </div>

            {/* Expandable Research Annotations / Marginalia */}
            <div>
              <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#6E695E] border-b border-[#161513] pb-2">
                Expandable Research Annotations ({investigation.marginNotes.length})
              </div>
              <div>
                {investigation.marginNotes.map((note, idx) => (
                  <ExpandableAnnotation
                    key={note.id}
                    indexLabel={`A${idx + 1}`}
                    anchor={note.anchor}
                    title={note.title}
                    body={note.body}
                    defaultOpen={idx === 0}
                  />
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Connected Research Shelf: Datasets, Case Studies, Commentary & Related Investigations */}
        <section className="mt-20 pt-10 border-t-2 border-[#161513] space-y-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B1E1E] font-semibold">
                Cross-Referenced Archive
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513] mt-1">
                Connected Research
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-condensed uppercase tracking-[0.14em] text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('investigations')}
                className="text-[#161513] hover:text-[#8B1E1E] cursor-pointer"
              >
                Back to Research Room →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('index')}
                className="text-[#5F584D] hover:text-[#8B1E1E] cursor-pointer"
              >
                Search Index →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((rel) => (
              <article key={rel.id} className="group flex flex-col justify-between bg-[#FAF7F0] shadow-[0_18px_42px_-28px_rgba(22,21,19,0.26)] ring-1 ring-[#161513]/10 overflow-hidden">
                <div className="p-5 space-y-2">
                  <div className="font-mono text-[10.5px] text-[#686256]">
                    <span className="text-[#8B1E1E] font-semibold">{rel.issueNumber}</span> · {rel.category}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#161513] leading-snug">
                    <button
                      type="button"
                      onClick={() => onNavigate('article', rel.slug)}
                      className="text-left hover:text-[#8B1E1E] transition-colors cursor-pointer"
                    >
                      {rel.title}
                    </button>
                  </h3>
                  <p className="text-xs text-[#433D35] line-clamp-2 leading-relaxed">{rel.dek}</p>
                </div>
                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('article', rel.slug)}
                    className="inline-flex items-center gap-1 font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#161513] hover:text-[#8B1E1E] cursor-pointer"
                  >
                    <span>Open Folder</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {/* Related Datasets */}
            <div className="space-y-3 border-t border-[#C2B49A] pt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5F584D] font-semibold">
                Related Datasets
              </div>
              {connected.datasets.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => onNavigate('archive', ds.id)}
                  className="block w-full text-left py-2 border-b border-[#D7CCB6] hover:text-[#8B1E1E] cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#8B1E1E]">{ds.accessionCode} · {ds.source}</div>
                  <div className="font-serif text-sm font-semibold text-[#161513] mt-0.5">{ds.title}</div>
                </button>
              ))}
            </div>

            {/* Related Commentary */}
            <div className="space-y-3 border-t border-[#C2B49A] pt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5F584D] font-semibold">
                Related Commentary
              </div>
              {connected.notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onNavigate('notes', n.id)}
                  className="block w-full text-left py-2 border-b border-[#D7CCB6] hover:text-[#8B1E1E] cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#8B1E1E]">{n.number} · {n.readTime}</div>
                  <div className="font-serif text-sm font-semibold text-[#161513] mt-0.5">{n.title}</div>
                </button>
              ))}
            </div>

            {/* Related Case Studies */}
            <div className="space-y-3 border-t border-[#C2B49A] pt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5F584D] font-semibold">
                Case Archive &amp; Lab
              </div>
              {connected.cases.length > 0 ? (
                connected.cases.map((cs) => (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => onNavigate('archive', cs.id)}
                    className="block w-full text-left py-2 border-b border-[#D7CCB6] hover:text-[#8B1E1E] cursor-pointer"
                  >
                    <div className="font-mono text-[10px] text-[#8B1E1E]">{cs.fileCode} · {cs.timeframe}</div>
                    <div className="font-serif text-sm font-semibold text-[#161513] mt-0.5">{cs.title}</div>
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('datalab')}
                  className="block w-full text-left py-2 border-b border-[#D7CCB6] hover:text-[#8B1E1E] cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#8B1E1E]">Interactive Workspace</div>
                  <div className="font-serif text-sm font-semibold text-[#161513] mt-0.5">
                    Explore underlying variables in the Data Laboratory →
                  </div>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      {citationOpen && (
        <CitationModal investigation={investigation} onClose={() => setCitationOpen(false)} />
      )}
    </article>
  );
};
