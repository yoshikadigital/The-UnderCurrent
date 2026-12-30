import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { FullMonograph, MonographTable } from '../../data/fullMonographs';
import { AverageIllusionSimulator } from './AverageIllusionSimulator';

interface FullMonographReaderProps {
  monograph: FullMonograph;
  interactiveAnchorId?: string;
  interactiveLabel?: string;
}

const DataTable: React.FC<{ table: MonographTable }> = ({ table }) => (
  <div className="my-8 bg-[#FBF8F1] border-t-2 border-t-[#0A0A0A] border-b border-b-[#C2B49A] paper-stack-shadow p-5 sm:p-6 overflow-x-auto">
    {table.title && (
      <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#B80F18] font-bold mb-3">
        {table.title}
      </div>
    )}
    <table className="w-full text-left font-mono text-xs tabular-nums min-w-[460px]">
      <thead>
        <tr className="border-b-2 border-[#0A0A0A] text-[#5F584D]">
          {table.headers.map((h, i) => (
            <th
              key={h}
              className={`py-2.5 pr-4 font-bold uppercase text-[10px] tracking-[0.06em] ${
                table.alignRight?.includes(i) ? 'text-right pr-0 pl-4' : ''
              }`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[#DDD3BE]">
        {table.rows.map((row, rIdx) => {
          const isSummaryRow =
            typeof row[0] === 'string' &&
            (row[0].toLowerCase().includes('average') || row[0].toLowerCase().includes('total'));
          return (
            <tr
              key={rIdx}
              className={
                isSummaryRow
                  ? 'bg-[#EDE6D6] font-bold text-[#B80F18] border-t-2 border-t-[#0A0A0A]'
                  : 'hover:bg-[#F2ECDF]'
              }
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`py-2.5 pr-4 ${
                    cIdx === 0 ? 'font-sans font-semibold text-[#0A0A0A] text-[13.5px]' : ''
                  } ${table.alignRight?.includes(cIdx) ? 'text-right pr-0 pl-4' : ''} ${
                    isSummaryRow ? 'text-[#B80F18]' : ''
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
    {table.note && (
      <p className="mt-3.5 font-serif italic text-[12.5px] text-[#5F584D] leading-relaxed">
        {table.note}
      </p>
    )}
  </div>
);

export const FullMonographReader: React.FC<FullMonographReaderProps> = ({
  monograph,
  interactiveAnchorId = 'interactive-lab-zone',
  interactiveLabel = 'Explore Interactive Evidence Room Below',
}) => {
  const [activeId, setActiveId] = useState<string>(monograph.sections[0]?.id ?? 'sec-1');

  useEffect(() => {
    const ids = [...monograph.sections.map((s) => s.id), 'sec-references'];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0.01 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [monograph.slug, monograph.sections]);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
        {/* Sticky Editorial Index Rail (3 cols) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-6">
          <div className="border-t-2 border-[#0A0A0A] pt-4 space-y-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B80F18] font-bold">
              Contents · {monograph.format}
            </div>
            <nav className="space-y-1">
              {monograph.sections.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() =>
                      document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className={`w-full text-left py-1.5 pl-3 border-l-2 transition-colors cursor-pointer text-[12.5px] leading-snug ${
                      isActive
                        ? 'border-[#B80F18] text-[#0A0A0A] font-semibold'
                        : 'border-[#C2B49A] text-[#5F584D] hover:text-[#0A0A0A] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <span className="font-mono text-[10px] mr-1.5">{sec.number}.</span>
                    {sec.title}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  document.getElementById('sec-references')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className={`w-full text-left py-1.5 pl-3 border-l-2 transition-colors cursor-pointer text-[12.5px] leading-snug ${
                  activeId === 'sec-references'
                    ? 'border-[#B80F18] text-[#0A0A0A] font-semibold'
                    : 'border-[#C2B49A] text-[#5F584D] hover:text-[#0A0A0A] hover:border-[#0A0A0A]'
                }`}
              >
                References &amp; Data Sources
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById(interactiveAnchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="w-full inline-flex items-center justify-between gap-2 px-4 py-3 bg-[#0A0A0A] text-[#EDE6D6] font-condensed uppercase tracking-[0.14em] text-xs font-bold hover:bg-[#B80F18] transition-colors cursor-pointer"
          >
            <span>Jump to Interactive Exhibits</span>
            <ArrowDown className="w-4 h-4 shrink-0" />
          </button>

          <p className="font-mono text-[10px] text-[#5F584D] leading-relaxed border-t border-[#C2B49A] pt-3">
            {monograph.leadNote}
          </p>
        </aside>

        {/* Full Unabridged Research Paper Column (9 cols) */}
        <article className="lg:col-span-9 archival-grid-bg bg-[#FBF7EE] text-[#0A0A0A] border-t-4 border-t-[#0A0A0A] paper-stack-shadow ring-1 ring-[#0A0A0A]/12 px-6 sm:px-10 lg:px-14 py-10 sm:py-14 space-y-10">
          {/* Paper Title Block */}
          <header className="border-b-2 border-[#0A0A0A] pb-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#B80F18] font-bold">
              <span>{monograph.eyebrow}</span>
              <span className="text-[#5F584D]">{monograph.format}</span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.03] tracking-[-0.015em] text-[#0A0A0A]">
              {monograph.title}
            </h2>
            <div className="bg-[#EDE6D6] border-l-4 border-l-[#B80F18] p-4 sm:p-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B80F18] font-bold block mb-1">
                Research Question
              </span>
              <p className="font-serif text-lg sm:text-xl italic text-[#161513] leading-snug">
                {monograph.researchQuestion}
              </p>
            </div>
          </header>

          {/* Complete Numbered Sections */}
          <div className="max-w-[72ch] space-y-12">
            {monograph.sections.map((section, sIdx) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                <div className="border-b border-[#C2B49A] pb-2 flex items-baseline gap-3">
                  <span className="font-condensed text-2xl font-bold text-[#B80F18] tabular-nums">
                    {section.number}.
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[2rem] font-semibold text-[#0A0A0A] leading-tight">
                    {section.title}
                  </h3>
                </div>

                {section.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className={`font-sans text-[17px] sm:text-[17.5px] leading-[1.86] text-[#1E1B18] ${
                      sIdx === 0 && pIdx === 0 ? 'editorial-dropcap' : ''
                    }`}
                  >
                    {p}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="space-y-3 pl-5 border-l-2 border-[#B80F18]/50 my-4">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="font-sans text-[16.5px] leading-[1.78] text-[#1E1B18]">
                        {b.term && <strong className="text-[#0A0A0A]">{b.term}: </strong>}
                        {b.text}
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && <DataTable table={section.table} />}

                {section.afterParagraphs?.map((p, idx) => (
                  <p
                    key={`after-${idx}`}
                    className="font-sans text-[17px] sm:text-[17.5px] leading-[1.86] text-[#1E1B18]"
                  >
                    {p}
                  </p>
                ))}

                {/* Subsections */}
                {section.subsections?.map((sub) => (
                  <div key={sub.number} className="pt-5 space-y-4">
                    <h4 className="font-condensed uppercase tracking-[0.04em] text-xl font-bold text-[#0A0A0A]">
                      <span className="text-[#B80F18] mr-2 font-mono text-base">{sub.number}</span>
                      {sub.title}
                    </h4>

                    {sub.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="font-sans text-[17px] sm:text-[17.5px] leading-[1.86] text-[#1E1B18]"
                      >
                        {p}
                      </p>
                    ))}

                    {sub.bullets && (
                      <ul className="space-y-2.5 pl-5 border-l-2 border-[#C2B49A] my-3">
                        {sub.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="font-sans text-[16.5px] leading-[1.76] text-[#1E1B18]">
                            {b.term && <strong className="text-[#0A0A0A]">{b.term}: </strong>}
                            {b.text}
                          </li>
                        ))}
                      </ul>
                    )}

                    {sub.table && <DataTable table={sub.table} />}

                    {sub.interactiveWidget === 'average-simulator' && <AverageIllusionSimulator />}

                    {sub.afterParagraphs?.map((p, idx) => (
                      <p
                        key={`sub-after-${idx}`}
                        className="font-sans text-[17px] sm:text-[17.5px] leading-[1.86] text-[#1E1B18]"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                ))}
              </section>
            ))}

            {/* References & Data Sources Section */}
            <section
              id="sec-references"
              className="scroll-mt-24 pt-6 border-t-2 border-[#0A0A0A] space-y-4"
            >
              <h3 className="font-serif text-2xl sm:text-[2rem] font-semibold text-[#0A0A0A]">
                References and Data Sources
              </h3>
              <p className="font-sans text-[16.5px] leading-[1.78] text-[#1E1B18]">
                {monograph.references.intro}
              </p>
              <ul className="space-y-2.5 pl-5 border-l-2 border-[#0A0A0A]">
                {monograph.references.institutions.map((inst) => (
                  <li key={inst.name} className="font-sans text-[16px] leading-[1.7] text-[#1E1B18]">
                    <strong>{inst.name}</strong> — {inst.detail}
                  </li>
                ))}
              </ul>
              <div className="bg-[#EDE6D6] border border-[#C2B49A] p-5 space-y-2.5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                  {monograph.references.checklistHeading}
                </div>
                <ul className="space-y-1.5 font-mono text-xs text-[#28241F]">
                  {monograph.references.checklist.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
              <p className="font-serif italic text-sm text-[#5F584D] leading-relaxed">
                {monograph.references.disclaimer}
              </p>
            </section>
          </div>

          {/* Transition Banner Leading Into Interactive Exhibits Below */}
          <div className="pt-8 border-t-2 border-[#0A0A0A] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B80F18] font-bold">
                End of Full Research Paper
              </div>
              <p className="font-serif text-xl font-semibold text-[#0A0A0A] mt-0.5">
                {interactiveLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                document.getElementById(interactiveAnchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.16em] text-xs font-bold hover:bg-[#8E0B12] transition-colors cursor-pointer"
            >
              <span>Enter Interactive Exhibits</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
