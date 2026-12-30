import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Printer, RotateCcw, SkipForward } from 'lucide-react';
import { ArchivePaper } from '../../data/archivePapers';

const MAX_COLS = 42;

function wrapForSheet(text: string, maxCols = MAX_COLS): string[] {
  const rawLines = text.split('\n');
  const wrapped: string[] = [];
  for (const rawLine of rawLines) {
    if (!rawLine.trim()) {
      wrapped.push('');
      continue;
    }
    let remaining = rawLine;
    while (remaining.length > maxCols) {
      let breakIdx = remaining.lastIndexOf(' ', maxCols);
      if (breakIdx < 12) breakIdx = maxCols;
      wrapped.push(remaining.slice(0, breakIdx));
      remaining = remaining.slice(breakIdx).replace(/^\s+/, '');
    }
    wrapped.push(remaining);
  }
  return wrapped;
}

/** Reliable print via isolated hidden iframe (falls back cleanly to window.print()) */
function printFindingsDocument(title: string, bodyText: string) {
  const escapedTitle = title
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const escapedBody = bodyText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }

    doc.open();
    doc.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapedTitle} — Your Findings</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Special+Elite&display=swap" rel="stylesheet" />
    <style>
      @page { margin: 0.75in; }
      body {
        font-family: "Special Elite", "Courier New", monospace;
        color: #111111;
        background: #FFFFFF;
        margin: 0;
        padding: 0;
      }
      .header {
        border-bottom: 2px solid #111111;
        padding-bottom: 12px;
        margin-bottom: 22px;
      }
      .kicker {
        font-size: 11px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #555555;
        margin-bottom: 4px;
      }
      h1 {
        font-size: 24px;
        margin: 0;
        font-weight: normal;
      }
      pre {
        font-family: "Special Elite", "Courier New", monospace;
        font-size: 14px;
        line-height: 1.75;
        white-space: pre-wrap;
        word-wrap: break-word;
        margin: 0;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <div class="kicker">Your Findings</div>
      <h1>${escapedTitle}</h1>
    </div>
    <pre>${escapedBody}</pre>
  </body>
</html>`);
    doc.close();

    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      } finally {
        window.setTimeout(() => {
          if (document.body.contains(iframe)) document.body.removeChild(iframe);
        }, 1500);
      }
    }, 350);
  } catch {
    window.print();
  }
}

type TypewriterPhase = 'writing' | 'typing' | 'ejecting' | 'printing' | 'ready';

interface TypewriterFindingsProps {
  paper: ArchivePaper;
}

export const TypewriterFindings: React.FC<TypewriterFindingsProps> = ({ paper }) => {
  const storageKey = `undercurrent_findings_draft_${paper.slug}`;
  const [typedText, setTypedText] = useState<string>(() => {
    try {
      return window.localStorage.getItem(storageKey) ?? '';
    } catch {
      return '';
    }
  });
  const [phase, setPhase] = useState<TypewriterPhase>('writing');
  const [animatedDisplay, setAnimatedDisplay] = useState<string>('');
  const [strikeActive, setStrikeActive] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const carriageRef = useRef<HTMLImageElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const animTimerRef = useRef<number | null>(null);

  const physRef = useRef({
    targetCarriageX: 0,
    curCarriageX: 0,
    bumpY: 0,
    targetPaperY: 0,
    curPaperY: 0,
    inView: true,
    reducedMotion: false,
  });

  // Load paper-specific draft when switching papers
  useEffect(() => {
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    setPhase('writing');
    setAnimatedDisplay('');
    try {
      setTypedText(window.localStorage.getItem(`undercurrent_findings_draft_${paper.slug}`) ?? '');
    } catch {
      setTypedText('');
    }
  }, [paper.slug]);

  // Persist draft per paper
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, typedText);
    } catch {
      // ignore storage errors
    }
  }, [storageKey, typedText]);

  const activeSheetText = phase === 'typing' || phase === 'ejecting' ? animatedDisplay : typedText;
  const documentToPrint = useMemo(() => {
    const clean = typedText.trim();
    return clean || paper.findings.headline;
  }, [typedText, paper.findings.headline]);

  // Drive physical carriage left-right motion & upward paper feed
  useEffect(() => {
    const wrapped = wrapForSheet(activeSheetText, MAX_COLS);
    const lineCount = Math.max(0, wrapped.length - 1);
    const lastLineLen = wrapped[wrapped.length - 1]?.length ?? 0;
    const progress = Math.min(1, lastLineLen / MAX_COLS);

    physRef.current.targetCarriageX = (0.5 - progress) * 18;
    physRef.current.targetPaperY = Math.min(160, lineCount * 17);
  }, [activeSheetText]);

  // Smooth GPU-only rAF loop for mechanical carriage & paper feed
  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;

    physRef.current.reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!physRef.current.inView) return;

      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const p = physRef.current;

      const k = p.reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
      p.curCarriageX += (p.targetCarriageX - p.curCarriageX) * k;
      p.curPaperY += (p.targetPaperY - p.curPaperY) * k;
      p.bumpY *= p.reducedMotion ? 0 : Math.exp(-26 * dt);

      if (carriageRef.current) {
        carriageRef.current.style.transform = `translate3d(${p.curCarriageX.toFixed(2)}%, ${p.bumpY.toFixed(2)}px, 0)`;
      }
      if (paperRef.current && phase !== 'ejecting') {
        paperRef.current.style.transform = `translate3d(${p.curCarriageX.toFixed(2)}%, ${(-p.curPaperY + p.bumpY).toFixed(2)}px, 0)`;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        physRef.current.inView = entry.isIntersecting;
      },
      { threshold: 0.04 }
    );
    observer.observe(el);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [phase]);

  const flashStrike = useCallback((isReturn = false) => {
    physRef.current.bumpY = isReturn ? 3.5 : 1.8;
    setStrikeActive(true);
    window.setTimeout(() => setStrikeActive(false), 65);
  }, []);

  const clearTimer = useCallback(() => {
    if (animTimerRef.current) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  // Sequence: eject paper upward -> print-feed animation -> ready-to-print sheet
  const triggerPrintSequence = useCallback(() => {
    clearTimer();
    setPhase('ejecting');
    animTimerRef.current = window.setTimeout(() => {
      setPhase('printing');
      animTimerRef.current = window.setTimeout(() => {
        setPhase('ready');
      }, 1350);
    }, 950);
  }, [clearTimer]);

  // When user is done writing -> animate typing their exact doc -> auto-transition to print animation!
  const handleDoneAnimateAndPrint = useCallback(() => {
    clearTimer();
    const target = documentToPrint;
    setPhase('typing');
    setAnimatedDisplay('');
    let cursor = 0;

    // Speed scales gently so short notes feel snappy and long essays finish comfortably
    const baseDelay = target.length > 260 ? 14 : target.length > 120 ? 22 : 30;

    const step = () => {
      cursor += 1;
      const ch = target[cursor - 1];
      setAnimatedDisplay(target.slice(0, cursor));
      flashStrike(ch === '\n');

      if (cursor >= target.length) {
        animTimerRef.current = window.setTimeout(() => {
          triggerPrintSequence();
        }, 420);
        return;
      }

      const delay =
        ch === '\n' ? 190 : ch === '.' || ch === ',' ? 80 : baseDelay + Math.random() * 18;
      animTimerRef.current = window.setTimeout(step, delay);
    };

    animTimerRef.current = window.setTimeout(step, 90);
  }, [clearTimer, documentToPrint, flashStrike, triggerPrintSequence]);

  const handleDownloadTxt = () => {
    const content = `YOUR FINDINGS\n${paper.title.toUpperCase()}\n${'='.repeat(40)}\n\n${documentToPrint}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper.slug}-your-findings.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const visibleSheetLines = useMemo(
    () => wrapForSheet(activeSheetText, MAX_COLS).slice(-9),
    [activeSheetText]
  );

  return (
    <section
      id="findings-typewriter"
      className="scroll-mt-20 border-t border-[#3E3831] pt-10 pb-6"
    >
      {/* Compact Header fitting nicely inside viewport */}
      <div className="print:hidden max-w-[920px] mx-auto flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-condensed text-3xl sm:text-4xl font-bold uppercase text-[#F0EBE1] leading-none">
          Your Findings
        </h2>

        {phase === 'writing' && (
          <div className="flex items-center gap-2">
            {typedText.trim() && (
              <button
                type="button"
                onClick={() => setTypedText('')}
                className="px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#9E9587] hover:text-[#F0EBE1] cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={handleDoneAnimateAndPrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F2C94C] text-[#11100E] font-mono text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#FAF6EC] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Done · Print Doc</span>
            </button>
          </div>
        )}

        {phase === 'typing' && (
          <button
            type="button"
            onClick={() => {
              setAnimatedDisplay(documentToPrint);
              triggerPrintSequence();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#595147] text-[#E6DFD3] font-mono text-[10.5px] uppercase tracking-[0.08em] hover:border-[#F0EBE1] cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Skip to Print</span>
          </button>
        )}

        {(phase === 'ready' || phase === 'printing') && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => printFindingsDocument(paper.title, documentToPrint)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F2C94C] text-[#11100E] font-mono text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#FAF6EC] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#595147] text-[#EAE4D7] font-mono text-[10.5px] uppercase tracking-[0.08em] hover:border-[#F0EBE1] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.TXT</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimer();
                setPhase('writing');
                setAnimatedDisplay('');
                window.setTimeout(() => textareaRef.current?.focus(), 60);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#3E3831] text-[#B8AFA0] font-mono text-[10.5px] uppercase tracking-[0.08em] hover:text-[#F0EBE1] hover:border-[#595147] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Write Again</span>
            </button>
          </div>
        )}
      </div>

      {/* VIEW A: Cut-Out Vintage Typewriter cleanly contained below Notes & Highlights */}
      {(phase === 'writing' || phase === 'typing' || phase === 'ejecting') && (
        <div
          ref={stageWrapRef}
          className="print:hidden relative mx-auto w-full max-w-[920px] px-1 sm:px-6 pb-4 pt-44 sm:pt-72 overflow-hidden flex flex-col items-center justify-end"
        >
          {/* Ambient Desk Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 bottom-6 h-28 rounded-full opacity-25 blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at center, #F2C94C 0%, rgba(122,24,24,0.35) 55%, transparent 80%)',
            }}
          />

          {/* Larger Three-Layer Typewriter Rig */}
          <div
            className="relative w-full aspect-[1000/812] select-none mt-auto"
            style={{ maxWidth: 'min(640px, 72vh)' }}
          >
            {/* LAYER 1: Cream Paper Sheet rising from behind the carriage */}
            <div className="absolute inset-x-[12%] sm:inset-x-[20%] -top-[42%] bottom-[79%] overflow-visible z-10 flex items-end justify-center">
              <div
                ref={paperRef}
                onClick={() => {
                  if (phase === 'writing') textareaRef.current?.focus();
                }}
                className={`w-full min-h-[240px] sm:min-h-[280px] max-h-[380px] px-4 sm:px-7 pt-4 sm:pt-5 pb-14 sm:pb-16 shadow-[0_12px_34px_rgba(0,0,0,0.58)] border border-[#CFC5AF] cursor-text will-change-transform ${
                  phase === 'ejecting' ? 'paper-eject-anim' : ''
                }`}
                style={{
                  background:
                    'linear-gradient(180deg, #F8F2E6 0%, #EFE6D4 86%, #DFD4BE 100%)',
                }}
              >
                <div className="flex items-center justify-between font-typewriter text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.1em] text-[#5B5246] border-b border-[#B7AC96] pb-1.5 mb-2.5">
                  <span className="truncate max-w-[72%]">{paper.title}</span>
                  <span>FINDINGS</span>
                </div>

                {phase === 'typing' || phase === 'ejecting' ? (
                  <div className="font-typewriter text-[12px] sm:text-[14px] leading-[1.65] text-[#141210] whitespace-pre-wrap break-words min-h-[160px]">
                    {visibleSheetLines.join('\n')}
                    {phase === 'typing' && (
                      <span className="tw-cursor inline-block w-[7px] h-[14px] bg-[#7A1818] align-middle ml-0.5" />
                    )}
                  </div>
                ) : (
                  <textarea
                    ref={textareaRef}
                    value={typedText}
                    onChange={(e) => setTypedText(e.target.value)}
                    onKeyDown={(e) => flashStrike(e.key === 'Enter')}
                    rows={8}
                    placeholder="Write your findings here..."
                    aria-label="Write your findings on the typewriter paper"
                    className="w-full bg-transparent resize-none outline-none font-typewriter text-[12px] sm:text-[14px] leading-[1.65] text-[#141210] placeholder:text-[#847A6C]"
                  />
                )}
              </div>
            </div>

            {/* LAYER 2: Moving Carriage & Platen Roller */}
            <img
              ref={carriageRef}
              src="/assets/typewriter-carriage.png"
              alt="Moving typewriter carriage and platen roller"
              draggable={false}
              className="pointer-events-none absolute inset-0 w-full h-full object-contain z-20 will-change-transform drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
            />

            {/* Type-bar strike flash */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 top-[24%] -translate-x-1/2 w-5 h-7 z-[25] transition-opacity duration-75 ${
                strikeActive ? 'opacity-90' : 'opacity-0'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(242,201,76,0.95) 0%, rgba(122,24,24,0.6) 55%, transparent 80%)',
              }}
            />

            {/* LAYER 3: Stationary Black Typewriter Body */}
            <img
              src="/assets/typewriter-body.png"
              alt="Vintage black typewriter chassis and keys"
              draggable={false}
              className="pointer-events-none absolute inset-0 w-full h-full object-contain z-30 drop-shadow-[0_20px_30px_rgba(0,0,0,0.72)]"
            />
          </div>
        </div>
      )}

      {/* VIEW B: Print-Feed Animation Slot -> Finished Ready-to-Print Sheet */}
      {(phase === 'printing' || phase === 'ready') && (
        <div className="mx-auto max-w-[840px] space-y-0">
          {/* Mechanical dark print slot */}
          <div
            aria-hidden="true"
            className="print:hidden h-4 w-full bg-[#0A0908] border border-[#4A433B] rounded-t-sm shadow-inner flex items-center justify-center px-6"
          >
            <span className="h-[2px] w-full bg-[#2E2924]" />
          </div>

          <div className="relative overflow-hidden px-0 sm:px-2 pb-8 pt-2 print:p-0">
            {/* Animated ink-scan bar sweeping down during print feed */}
            {phase === 'printing' && (
              <div
                aria-hidden="true"
                className="ink-scan-bar print:hidden pointer-events-none absolute inset-x-4 sm:inset-x-8 h-[3px] z-20"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, #F2C94C 22%, #7A1818 50%, #F2C94C 78%, transparent 100%)',
                  boxShadow: '0 0 14px rgba(242,201,76,0.8)',
                }}
              />
            )}

            <article
              id="printable-your-findings"
              className={`bg-[#FAF6EC] text-[#141210] border border-[#C9BEA8] shadow-[0_14px_34px_rgba(0,0,0,0.45)] p-7 sm:p-12 space-y-6 ${
                phase === 'printing' ? 'print-sheet-feed' : ''
              }`}
            >
              <header className="border-b-2 border-[#141210] pb-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5B5246]">
                  Your Findings
                </div>
                <h3 className="font-typewriter text-2xl sm:text-3xl text-[#11100D] mt-1">
                  {paper.title}
                </h3>
              </header>

              <p className="font-typewriter text-[15px] leading-[1.82] text-[#141210] whitespace-pre-wrap break-words min-h-[160px]">
                {documentToPrint}
              </p>
            </article>
          </div>
        </div>
      )}
    </section>
  );
};
