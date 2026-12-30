import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export const AverageIllusionSimulator: React.FC = () => {
  const [topIncome, setTopIncome] = useState<number>(110000);

  const stats = useMemo(() => {
    const baseNineTotal = 9 * 10000;
    const mean = Math.round((baseNineTotal + topIncome) / 10);
    const median = 10000;
    const topShare = ((topIncome / (baseNineTotal + topIncome)) * 100).toFixed(1);
    return { mean, median, topShare };
  }, [topIncome]);

  return (
    <div className="my-7 bg-[#141210] text-[#EDE6D6] border-l-4 border-l-[#B80F18] p-5 sm:p-7 paper-stack-shadow space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDE6D6]/18 pb-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C99A2C]">
            Interactive Demonstration · Slide Person 10’s Income
          </div>
          <h4 className="font-condensed uppercase text-2xl font-bold tracking-[0.02em] mt-1">
            Watch the Average Pull Away From Reality
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setTopIncome(110000)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#EDE6D6]/30 font-mono text-[10px] uppercase hover:bg-[#EDE6D6] hover:text-[#0A0A0A] cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset $110k</span>
        </button>
      </div>

      {/* Live Slider */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
          <span className="text-[#C8B99A]">Person 10 Annual Income</span>
          <strong className="text-[#FAF7F0] text-lg">${topIncome.toLocaleString()}</strong>
        </div>
        <input
          type="range"
          min={10000}
          max={500000}
          step={10000}
          value={topIncome}
          onChange={(e) => setTopIncome(Number(e.target.value))}
          className="editorial-range w-full"
          aria-label="Adjust Person 10 annual income"
        />
        <div className="flex justify-between font-mono text-[10px] text-[#9A9082] tabular-nums">
          <span>$10,000 (equal)</span>
          <span>$110,000 (paper example)</span>
          <span>$500,000 (extreme skew)</span>
        </div>
      </div>

      {/* Live Mean vs Median Metrics */}
      <div className="grid grid-cols-3 gap-3 bg-[#1E1B17] p-4 border border-[#EDE6D6]/14 font-mono tabular-nums">
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#9A9082]">Mean (Average)</div>
          <div className="font-condensed text-2xl sm:text-3xl font-bold text-[#B80F18] mt-0.5">
            ${stats.mean.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#9A9082]">Median (Typical)</div>
          <div className="font-condensed text-2xl sm:text-3xl font-bold text-[#FAF7F0] mt-0.5">
            ${stats.median.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#9A9082]">Top Person Share</div>
          <div className="font-condensed text-2xl sm:text-3xl font-bold text-[#C99A2C] mt-0.5">
            {stats.topShare}%
          </div>
        </div>
      </div>

      {/* 10 Individual Bars */}
      <div className="grid grid-cols-10 gap-1.5 items-end h-28 pt-2 border-b border-[#EDE6D6]/20 pb-2">
        {Array.from({ length: 10 }).map((_, idx) => {
          const isTop = idx === 9;
          const val = isTop ? topIncome : 10000;
          const heightPct = Math.max(4, (val / 500000) * 100);
          return (
            <div key={idx} className="h-full flex flex-col justify-end items-center gap-1">
              <div
                className="w-full transition-all duration-150"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: isTop ? '#B80F18' : '#C8B99A',
                }}
              />
              <span className="font-mono text-[8.5px] text-[#9A9082]">P{idx + 1}</span>
            </div>
          );
        })}
      </div>

      <p className="font-serif italic text-xs text-[#C8B99A] leading-relaxed">
        Notice that nine out of ten people still earn exactly $10,000. Only Person 10 changes — yet the headline average rises from $10,000 to ${stats.mean.toLocaleString()}.
      </p>
    </div>
  );
};
