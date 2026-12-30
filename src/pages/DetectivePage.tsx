import React, { useEffect, useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import { DETECTIVE_CASES, DetectiveCase } from '../data/detectiveCases';

interface DetectivePageProps {
  initialCaseId?: string;
}

const STORAGE_KEY = 'undercurrent_detective_solved_v1';

export const DetectivePage: React.FC<DetectivePageProps> = ({ initialCaseId }) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(
    initialCaseId && DETECTIVE_CASES.some((c) => c.id === initialCaseId)
      ? initialCaseId
      : DETECTIVE_CASES[0].id
  );
  const [chartMode, setChartMode] = useState<'initial' | 'clue1' | 'clue2' | 'clue3'>('initial');
  const [unlockedClues, setUnlockedClues] = useState<string[]>([]);
  const [selectedHypothesis, setSelectedHypothesis] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [solvedCases, setSolvedCases] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialCaseId && DETECTIVE_CASES.some((c) => c.id === initialCaseId)) {
      setActiveCaseId(initialCaseId);
    }
  }, [initialCaseId]);

  const currentCase: DetectiveCase =
    DETECTIVE_CASES.find((c) => c.id === activeCaseId) ?? DETECTIVE_CASES[0];

  const selectCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setChartMode('initial');
    setUnlockedClues([]);
    setSelectedHypothesis(null);
    setSubmitted(false);
  };

  const inspectClue = (clueId: string, mode: 'clue1' | 'clue2' | 'clue3') => {
    setChartMode(mode);
    setUnlockedClues((prev) => (prev.includes(clueId) ? prev : [...prev, clueId]));
  };

  const handleSubmit = () => {
    if (!selectedHypothesis) return;
    setSubmitted(true);
    const chosen = currentCase.hypotheses.find((h) => h.id === selectedHypothesis);
    if (chosen?.isCorrect && !solvedCases.includes(currentCase.id)) {
      const updated = [...solvedCases, currentCase.id];
      setSolvedCases(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage restrictions
      }
    }
  };

  const resetCurrentCase = () => {
    setChartMode('initial');
    setUnlockedClues([]);
    setSelectedHypothesis(null);
    setSubmitted(false);
  };

  const activeChart = currentCase.chartStates[chartMode];
  const chosenHypothesis = currentCase.hypotheses.find((h) => h.id === selectedHypothesis) ?? null;

  // Compute dynamic chart scaling for the active bar state
  const maxBarValue = Math.max(
    ...activeChart.bars.flatMap((b) => [b.seriesA, b.seriesB]),
    currentCase.yDomain[1] * 0.4
  );
  const yCeil = Math.ceil(maxBarValue * 1.2);

  return (
    <div>
      {/* Atmospheric Photographic Investigative Dossier Banner */}
      <section className="relative overflow-hidden bg-[#141210] text-[#EFE9DC]">
        <img
          src="/src/assets/images/editorial_detective_dossier_1797645848773.jpg"
          alt="Investigative economist desk with brass dividers, magnifying loupe, linen notebooks, and burgundy wax seal"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-42 contrast-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#12100D]/82 via-[#12100D]/74 to-[#12100D]/92"
        />
        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="font-condensed uppercase tracking-[0.2em] text-xs font-semibold text-[#E6A3A3]">
                Interactive Statistical Forensics · Illustrative Pedagogical Simulations
              </div>
              <h1 className="font-serif text-4xl sm:text-6xl font-semibold leading-none tracking-tight mt-2 text-[#FAF7F0]">
                The Statistical Detective
              </h1>
              <p className="mt-3 text-sm sm:text-[15px] text-[#E4DCCB] max-w-2xl leading-relaxed">
                Each dossier opens with a genuinely puzzling statistical observation. Examine the underlying evidence, unlock interactive clues that transform the chart, and diagnose the hidden statistical mechanism.
              </p>
            </div>
            <div className="font-mono text-xs text-[#E4DCCB] px-5 py-3.5 shrink-0 bg-[#141210]/70 backdrop-blur-[3px] ring-1 ring-[#EFE9DC]/20 border-t-2 border-t-[#E6A3A3]">
              <div className="font-condensed uppercase tracking-[0.14em] text-[11px] text-[#C2B9A5]">
                Casebook Progress
              </div>
              <div className="text-xl font-semibold text-[#FAF7F0] tabular-nums mt-0.5">
                {solvedCases.length} / {DETECTIVE_CASES.length} Solved
              </div>
            </div>
          </div>

          {/* Case Selector Strip */}
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {DETECTIVE_CASES.map((c) => {
              const isActive = c.id === currentCase.id;
              const isSolved = solvedCases.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCase(c.id)}
                  className={`text-left p-4 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FAF7F0] text-[#161513] border-t-2 border-t-[#8B1E1E] shadow-[0_14px_30px_rgba(0,0,0,0.4)]'
                      : 'bg-[#141210]/68 backdrop-blur-[2px] text-[#E4DCCB] ring-1 ring-[#EFE9DC]/18 hover:bg-[#1D1B18]/85'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className={isActive ? 'text-[#8B1E1E] font-semibold' : 'text-[#C2B9A5]'}>
                      {c.caseNumber} · {c.difficulty}
                    </span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#8B1E1E]">
                        <Check className="w-3 h-3" /> Solved
                      </span>
                    )}
                  </div>
                  <div className="font-serif text-base font-semibold mt-1.5 leading-snug">
                    {c.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Case Investigation Bench */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 space-y-10">
        {/* Case Briefing */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[#D6D2C9] items-start">
          <div className="lg:col-span-8">
            <div className="font-mono text-xs text-[#716C65] flex flex-wrap items-center gap-2">
              <span className="text-[#8B2323] font-medium">{currentCase.caseNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{currentCase.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{currentCase.provenance}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141312] mt-2 leading-tight">
              {currentCase.title}
            </h2>
            <p className="mt-4 text-base text-[#141312] leading-relaxed">{currentCase.briefing}</p>
          </div>
          <div className="lg:col-span-4 bg-[#FAF7F0] border-t-2 border-t-[#8B1E1E] shadow-[0_16px_38px_-24px_rgba(22,21,19,0.25)] ring-1 ring-[#161513]/8 p-5 sm:p-6">
            <div className="font-mono text-[11px] text-[#686256] uppercase tracking-wider">Observed Anomaly</div>
            <div className="font-serif text-3xl font-bold tabular-nums text-[#8B1E1E] mt-1.5">
              {currentCase.anomalyFigure}
            </div>
            <p className="text-xs text-[#3A3630] mt-2 leading-relaxed">{currentCase.anomalyHeadline}</p>
          </div>
        </section>

        {/* Interactive Clue Desk + Transforming Evidence Chart */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Evidence Chart + Audited Data Table */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.24)] ring-1 ring-[#161513]/8 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E2DA]">
                <div>
                  <div className="font-mono text-[11px] text-[#8B2323] uppercase tracking-wider">
                    {chartMode === 'initial' ? 'Initial Observation' : `Viewing ${chartMode.toUpperCase()} Transformation`}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#141312] mt-1">
                    {activeChart.chartTitle}
                  </h3>
                  <p className="text-xs text-[#44403C] mt-1">{activeChart.chartSubtitle}</p>
                </div>
                {chartMode !== 'initial' && (
                  <button
                    type="button"
                    onClick={() => setChartMode('initial')}
                    className="text-xs font-mono text-[#716C65] hover:text-[#141312] cursor-pointer whitespace-nowrap"
                  >
                    Return to Initial View
                  </button>
                )}
              </div>

              {/* Clean Dynamic Comparative SVG Bar Chart */}
              <div className="pt-5">
                <svg viewBox="0 0 600 250" className="w-full h-auto">
                  {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                    const val = t * yCeil;
                    const y = 210 - t * 180;
                    return (
                      <g key={i}>
                        <line x1={48} y1={y} x2={576} y2={y} stroke="#ECE9E2" strokeDasharray="2 2" />
                        <text x={40} y={y + 4} textAnchor="end" className="fill-[#716C65] font-mono text-[10px]">
                          {val.toFixed(0)}
                        </text>
                      </g>
                    );
                  })}
                  <line x1={48} y1={210} x2={576} y2={210} stroke="#141312" />

                  {activeChart.bars.map((group, idx) => {
                    const count = activeChart.bars.length;
                    const slotW = (576 - 48) / count;
                    const center = 48 + idx * slotW + slotW / 2;
                    const bw = Math.min(54, slotW * 0.26);
                    const gap = 8;

                    const hA = Math.max(4, (group.seriesA / yCeil) * 180);
                    const hB = Math.max(4, (group.seriesB / yCeil) * 180);

                    return (
                      <g key={group.label}>
                        {/* Bar A */}
                        <rect
                          x={center - bw - gap / 2}
                          y={210 - hA}
                          width={bw}
                          height={hA}
                          fill="#141312"
                        />
                        <text
                          x={center - bw / 2 - gap / 2}
                          y={210 - hA - 6}
                          textAnchor="middle"
                          className="fill-[#141312] font-mono text-[10px] font-medium"
                        >
                          {group.seriesA}
                        </text>

                        {/* Bar B */}
                        <rect
                          x={center + gap / 2}
                          y={210 - hB}
                          width={bw}
                          height={hB}
                          fill="#8B2323"
                        />
                        <text
                          x={center + bw / 2 + gap / 2}
                          y={210 - hB - 6}
                          textAnchor="middle"
                          className="fill-[#8B2323] font-mono text-[10px] font-medium"
                        >
                          {group.seriesB}
                        </text>

                        {/* Group label */}
                        <text x={center} y={228} textAnchor="middle" className="fill-[#141312] font-sans text-[11px] font-medium">
                          {group.label}
                        </text>
                        {group.note && (
                          <text x={center} y={243} textAnchor="middle" className="fill-[#8B2323] font-mono text-[10px]">
                            {group.note}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {activeChart.bars[0] && (
                  <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-xs font-mono text-[#44403C]">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 bg-[#141312] inline-block" />
                      {activeChart.bars[0].seriesALabel}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 bg-[#8B2323] inline-block" />
                      {activeChart.bars[0].seriesBLabel}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Audited Raw Evidence Table */}
            <div className="bg-[#FAF8F2] border border-[#D6D2C9]">
              <div className="px-5 py-3 border-b border-[#E5E2DA] font-mono text-xs text-[#716C65]">
                {currentCase.evidenceTable.caption}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-[#141312] bg-[#F9F8F5] text-[#716C65]">
                      {currentCase.evidenceTable.headers.map((h) => (
                        <th key={h} className="py-2.5 px-4 font-medium whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DA]">
                    {currentCase.evidenceTable.rows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={
                          idx === currentCase.evidenceTable.rows.length - 1
                            ? 'bg-[#EAE4D5] font-semibold text-[#141312]'
                            : 'text-[#141312]'
                        }
                      >
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-2.5 px-4 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Clue Locker + Hypothesis Selection */}
          <div className="lg:col-span-5 space-y-6">
            {/* Step 1: Examine Clues */}
            <div className="bg-[#EAE4D5] border border-[#D6D2C9] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-mono text-xs text-[#141312] font-semibold uppercase tracking-wider">
                  Step 1 · Examine Evidence Clues
                </div>
                <span className="font-mono text-[11px] text-[#716C65]">
                  {unlockedClues.length}/3 inspected
                </span>
              </div>
              <p className="text-xs text-[#44403C]">
                Click each investigative clue to slice or re-weight the chart on the left.
              </p>

              <div className="space-y-2.5 pt-1">
                {currentCase.clues.map((clue) => {
                  const isUnlocked = unlockedClues.includes(clue.id);
                  const isViewing = chartMode === clue.chartMode;
                  return (
                    <button
                      key={clue.id}
                      type="button"
                      onClick={() => inspectClue(clue.id, clue.chartMode as 'clue1' | 'clue2' | 'clue3')}
                      className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                        isViewing
                          ? 'bg-[#FAF8F2] border-[#141312]'
                          : 'bg-[#F9F8F5] border-[#D6D2C9] hover:border-[#141312]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-[#8B2323]">{clue.label}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#716C65]">
                          <Eye className="w-3 h-3" />
                          {isViewing ? 'Active' : isUnlocked ? 'View again' : 'Inspect'}
                        </span>
                      </div>
                      {isUnlocked && (
                        <div className="mt-2">
                          <div className="text-sm font-semibold text-[#141312]">{clue.title}</div>
                          <p className="text-xs text-[#44403C] mt-1 leading-relaxed">{clue.insight}</p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Hypothesis */}
            <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.24)] ring-1 ring-[#161513]/8 p-5 sm:p-6 space-y-4">
              <div className="font-mono text-xs text-[#141312] font-semibold uppercase tracking-wider">
                Step 2 · Submit Your Diagnosis
              </div>
              <div className="space-y-2.5">
                {currentCase.hypotheses.map((hyp) => {
                  const isSelected = selectedHypothesis === hyp.id;
                  let borderClass = 'border-[#D6D2C9] hover:border-[#141312]';
                  if (submitted && hyp.isCorrect) {
                    borderClass = 'border-[#141312] bg-[#EAE4D5]';
                  } else if (submitted && isSelected && !hyp.isCorrect) {
                    borderClass = 'border-[#8B2323] bg-[#F7ECEC]';
                  } else if (isSelected) {
                    borderClass = 'border-[#141312] bg-[#F9F8F5]';
                  }

                  return (
                    <button
                      key={hyp.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelectedHypothesis(hyp.id)}
                      className={`w-full text-left p-3.5 border transition-colors ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${borderClass}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif text-base font-semibold text-[#141312]">
                          {hyp.label}
                        </span>
                        {submitted && hyp.isCorrect && (
                          <span className="font-mono text-[11px] text-[#141312] font-semibold shrink-0">
                            Correct
                          </span>
                        )}
                        {submitted && isSelected && !hyp.isCorrect && (
                          <span className="font-mono text-[11px] text-[#A62626] font-semibold shrink-0">
                            Incorrect
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#44403C] mt-1 leading-relaxed">{hyp.description}</p>
                    </button>
                  );
                })}
              </div>

              {!submitted ? (
                <button
                  type="button"
                  disabled={!selectedHypothesis}
                  onClick={handleSubmit}
                  className={`w-full py-2.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                    selectedHypothesis
                      ? 'bg-[#141312] text-[#F9F8F5] hover:bg-[#A62626] cursor-pointer'
                      : 'bg-[#E5E2DA] text-[#716C65] cursor-not-allowed'
                  }`}
                >
                  Verify Interpretation
                </button>
              ) : (
                <div className="space-y-4 pt-3 border-t border-[#D6D2C9]">
                  {chosenHypothesis && (
                    <div className="text-sm leading-relaxed text-[#141312]">
                      <strong className={chosenHypothesis.isCorrect ? 'text-[#141312]' : 'text-[#A62626]'}>
                        {chosenHypothesis.isCorrect ? 'Case Solved — ' : 'Not Quite — '}
                      </strong>
                      {chosenHypothesis.feedback}
                    </div>
                  )}

                  <div className="bg-[#F9F8F5] border border-[#D6D2C9] p-4 space-y-2.5 text-xs leading-relaxed">
                    <div className="font-mono text-[11px] text-[#A62626] uppercase tracking-wider">
                      Resolution · {currentCase.resolution.conceptName}
                    </div>
                    <p className="text-[#141312]">{currentCase.resolution.summary}</p>
                    <p className="text-[#44403C]">
                      <strong className="text-[#141312]">Mathematical Intuition: </strong>
                      {currentCase.resolution.mathematicalIntuition}
                    </p>
                    <p className="text-[#44403C]">
                      <strong className="text-[#141312]">Real-World Precedent: </strong>
                      {currentCase.resolution.realWorldPrecedent}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={resetCurrentCase}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#716C65] hover:text-[#141312] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Case</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
