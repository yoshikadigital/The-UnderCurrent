import React, { useEffect, useState } from 'react';
import { DISCREPANCY_EXHIBITS, DiscrepancyType } from '../data/discrepancies';
import { DiscrepancyInteractiveChart } from '../components/charts/DiscrepancyInteractiveChart';

interface DiscrepancyPageProps {
  initialExhibitId?: string;
}

export const DiscrepancyPage: React.FC<DiscrepancyPageProps> = ({ initialExhibitId }) => {
  const [activeId, setActiveId] = useState<DiscrepancyType>(
    initialExhibitId && DISCREPANCY_EXHIBITS.some((e) => e.id === initialExhibitId)
      ? (initialExhibitId as DiscrepancyType)
      : DISCREPANCY_EXHIBITS[0].id
  );

  // Track user's selected answer per exhibit
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialExhibitId && DISCREPANCY_EXHIBITS.some((e) => e.id === initialExhibitId)) {
      setActiveId(initialExhibitId as DiscrepancyType);
    }
  }, [initialExhibitId]);

  const activeExhibit =
    DISCREPANCY_EXHIBITS.find((e) => e.id === activeId) ?? DISCREPANCY_EXHIBITS[0];

  const selectedOptionId = answers[activeExhibit.id] ?? null;
  const selectedOption = activeExhibit.options.find((o) => o.id === selectedOptionId) ?? null;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10">
      {/* Masthead */}
      <header className="pb-8 border-b-2 border-[#161513]">
        <div className="font-condensed uppercase tracking-[0.18em] text-xs font-semibold text-[#8B2323]">
          Visual &amp; Statistical Literacy · Illustrative Pedagogical Exhibits
        </div>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#161513] leading-none mt-2">
          The Discrepancy
        </h1>
        <p className="mt-3 text-[15px] text-[#3D3A34] max-w-3xl leading-relaxed">
          What a chart appears to say at a glance and what the underlying arithmetic demonstrates are often opposites. Manipulate each exhibit below to watch misleading graphs, skewed averages, selection bias, and base-rate traps unravel in real time.
        </p>

        {/* Horizontal Exhibition Rail */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {DISCREPANCY_EXHIBITS.map((ex) => {
            const isActive = ex.id === activeExhibit.id;
            const answered = Boolean(answers[ex.id]);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveId(ex.id)}
                className={`text-left p-3 border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#141312] text-[#F9F8F5] border-[#141312]'
                    : 'bg-[#FAF8F2] text-[#141312] border-[#D6D2C9] hover:border-[#141312]'
                }`}
              >
                <div className={`font-mono text-[10px] ${isActive ? 'text-[#D6D2C9]' : 'text-[#716C65]'}`}>
                  {ex.exhibitNumber} {answered ? '· Checked' : ''}
                </div>
                <div className="text-xs font-medium mt-1 leading-snug">{ex.categoryLabel}</div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Active Exhibit Showcase: Paired "Claim vs. Interactive Manipulation" */}
      <section className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 7 cols: Interactive Visualization Workbench */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="font-mono text-xs text-[#716C65] flex items-center gap-2">
              <span className="text-[#8B2323] font-medium">{activeExhibit.exhibitNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{activeExhibit.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeExhibit.provenance}</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-[#141312] mt-2 leading-tight">
              {activeExhibit.title}
            </h2>
          </div>

          {/* Quoted Misleading Claim */}
          <div className="bg-[#EAE4D5] border border-[#D6D2C9] p-5">
            <div className="font-mono text-[11px] text-[#716C65] uppercase tracking-wider">
              What the Headline Claimed
            </div>
            <p className="font-serif italic text-xl text-[#141312] mt-1.5 leading-snug">
              {activeExhibit.claimQuote}
            </p>
            <div className="text-xs text-[#716C65] mt-2">{activeExhibit.claimSourceContext}</div>
          </div>

          {/* Live Manipulable Chart */}
          <div className="bg-[#FAF8F2] border border-[#141312] p-5 sm:p-6">
            <DiscrepancyInteractiveChart type={activeExhibit.id} />
          </div>
        </div>

        {/* Right 5 cols: Self-Check Diagnosis & Editorial Breakdown */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF8F2] border border-[#D6D2C9] p-6 space-y-4">
            <div className="font-mono text-xs text-[#141312] font-semibold uppercase tracking-wider">
              Spot the Statistical Issue
            </div>
            <p className="text-sm text-[#44403C] leading-relaxed">{activeExhibit.promptQuestion}</p>

            <div className="space-y-2.5">
              {activeExhibit.options.map((opt) => {
                const isChosen = selectedOptionId === opt.id;
                let style = 'border-[#D6D2C9] hover:border-[#141312] bg-[#F9F8F5]';
                if (selectedOptionId) {
                  if (opt.isCorrect) {
                    style = 'border-[#141312] bg-[#EAE4D5]';
                  } else if (isChosen && !opt.isCorrect) {
                    style = 'border-[#8B2323] bg-[#F7ECEC]';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [activeExhibit.id]: opt.id,
                      }))
                    }
                    className={`w-full text-left p-3.5 border text-xs sm:text-sm leading-relaxed transition-colors cursor-pointer ${style}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[#141312]">{opt.label}</span>
                      {selectedOptionId && opt.isCorrect && (
                        <span className="font-mono text-[11px] font-semibold text-[#141312] shrink-0">
                          Correct
                        </span>
                      )}
                      {selectedOptionId && isChosen && !opt.isCorrect && (
                        <span className="font-mono text-[11px] font-semibold text-[#8B2323] shrink-0">
                          Try again
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div className="pt-4 border-t border-[#D6D2C9] space-y-3">
                <div className="font-mono text-xs text-[#8B2323] font-semibold">
                  Diagnosis: {activeExhibit.correctDiagnosis}
                </div>
                <p className="text-sm text-[#141312] leading-relaxed">{activeExhibit.explanation}</p>
                <div className="bg-[#141312] text-[#F9F8F5] p-4">
                  <div className="font-mono text-[10px] text-[#A8A29E] uppercase tracking-wider">
                    Editorial Rule of Thumb
                  </div>
                  <p className="font-serif italic text-sm mt-1 leading-relaxed">
                    {activeExhibit.ruleOfThumb}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Jump Index of All 6 Exhibits */}
          <div className="border-t border-[#141312] pt-4">
            <div className="font-mono text-[11px] text-[#716C65] uppercase tracking-wider mb-3">
              Complete Discrepancy Catalogue
            </div>
            <ul className="divide-y divide-[#E5E2DA] text-xs">
              {DISCREPANCY_EXHIBITS.map((ex) => (
                <li key={ex.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(ex.id)}
                    className={`w-full py-2.5 text-left flex items-baseline justify-between gap-2 cursor-pointer ${
                      ex.id === activeExhibit.id
                        ? 'text-[#8B2323] font-semibold'
                        : 'text-[#44403C] hover:text-[#141312]'
                    }`}
                  >
                    <span>
                      <span className="font-mono mr-2">{ex.exhibitNumber}</span>
                      {ex.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
};
