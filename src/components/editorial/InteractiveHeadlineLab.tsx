import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RoutePage } from '../../types';

interface InteractiveHeadlineLabProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const BASE_WORKERS = [52, 58, 63, 68, 74, 78, 84, 89, 96];

export const InteractiveHeadlineLab: React.FC<InteractiveHeadlineLabProps> = ({ onNavigate }) => {
  const [tab, setTab] = useState<'axis' | 'outlier'>('axis');
  const [yFloor, setYFloor] = useState<number>(92);
  const [tenthEarner, setTenthEarner] = useState<number>(950);

  const sampleBars = [
    { label: 'Q1', val: 96.4 },
    { label: 'Q2', val: 96.1 },
    { label: 'Q3', val: 95.3 },
    { label: 'Q4', val: 94.6 },
  ];
  const visualDrop =
    ((96.4 - yFloor - (94.6 - yFloor)) / Math.max(96.4 - yFloor, 0.2)) * 100;

  const { meanVal, medianVal, skewGap, maxBar } = useMemo(() => {
    const all = [...BASE_WORKERS, tenthEarner].sort((a, b) => a - b);
    const sum = all.reduce((acc, v) => acc + v, 0);
    const mean = sum / all.length;
    const median = (all[4] + all[5]) / 2;
    return {
      meanVal: mean,
      medianVal: median,
      skewGap: mean - median,
      maxBar: Math.max(250, tenthEarner),
    };
  }, [tenthEarner]);

  return (
    <div className="bg-[#FAF7F0] text-[#161513] border-t-2 border-t-[#8B1E1E] shadow-[0_28px_64px_-22px_rgba(0,0,0,0.68)] p-6 sm:p-8 flex flex-col justify-between h-full">
      <div>
        {/* Header + Tactile Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D7CFC0]">
          <div className="font-mono text-[10.5px] tracking-[0.14em] text-[#8B1E1E] font-semibold uppercase">
            Live Experiment · Illustrative Simulation
          </div>
          <div className="inline-flex bg-[#E4DCCB] p-0.5 ring-1 ring-[#161513]/12">
            <button
              type="button"
              onClick={() => setTab('axis')}
              className={`px-3 py-1 font-condensed uppercase tracking-[0.12em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'axis'
                  ? 'bg-[#161513] text-[#FAF7F0]'
                  : 'text-[#3A3630] hover:text-[#161513]'
              }`}
            >
              The Axis Trick
            </button>
            <button
              type="button"
              onClick={() => setTab('outlier')}
              className={`px-3 py-1 font-condensed uppercase tracking-[0.12em] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'outlier'
                  ? 'bg-[#8B1E1E] text-[#FAF7F0]'
                  : 'text-[#3A3630] hover:text-[#161513]'
              }`}
            >
              Mean vs. Median
            </button>
          </div>
        </div>

        {tab === 'axis' ? (
          <div className="mt-5 page-enter">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513] leading-snug">
              One Cropped Axis Turns a 1.9% Dip Into a Panic Headline
            </h3>
            <p className="text-sm text-[#3A3630] mt-2 leading-relaxed">
              Slide the vertical baseline upward to see how editors accidentally — or intentionally — turn flat lines into dramatic cliffs.
            </p>

            <div className="mt-6 pt-4 border-t border-[#E3DBC9]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <label htmlFor="lab-y-slider" className="font-mono text-xs text-[#161513]">
                  Y-Axis Floor: <strong className="tabular-nums">{yFloor}%</strong>
                </label>
                <input
                  id="lab-y-slider"
                  type="range"
                  min={0}
                  max={94}
                  step={2}
                  value={yFloor}
                  onChange={(e) => setYFloor(Number(e.target.value))}
                  className="editorial-range flex-1 max-w-xs"
                />
                <span className="font-mono text-xs tabular-nums text-[#8B1E1E] font-semibold">
                  Visual Drop: −{visualDrop.toFixed(0)}% (Actual: −1.9%)
                </span>
              </div>

              <div className="grid grid-cols-4 gap-5 items-end h-44 pt-5 border-b border-[#161513] px-4 bg-[#F2ECE0]/75">
                {sampleBars.map((b, i) => {
                  const ratio = Math.max(0.05, (b.val - yFloor) / (98 - yFloor));
                  return (
                    <div key={b.label} className="flex flex-col items-center justify-end h-full">
                      <span className="font-mono text-[11px] tabular-nums text-[#161513] mb-1">
                        {b.val}%
                      </span>
                      <div
                        style={{ height: `${Math.round(ratio * 100)}%` }}
                        className={`w-full max-w-[68px] transition-all duration-150 ${
                          i === 3 ? 'bg-[#8B1E1E]' : 'bg-[#161513]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-4 gap-5 text-center font-mono text-[11px] text-[#686256] mt-2 px-4">
                {sampleBars.map((b) => (
                  <span key={b.label}>{b.label}</span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 page-enter">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161513] leading-snug">
              Walk One Executive Into a Room of Nine Workers
            </h3>
            <p className="text-sm text-[#3A3630] mt-2 leading-relaxed">
              Adjust the tenth person’s income below. Notice how the headline <strong>average</strong> skyrockets while the typical (<strong>median</strong>) earner never moves.
            </p>

            <div className="mt-6 pt-4 border-t border-[#E3DBC9]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <label htmlFor="outlier-slider" className="font-mono text-xs text-[#161513]">
                  10th Person: <strong className="tabular-nums text-[#8B1E1E]">${tenthEarner}k</strong>
                </label>
                <input
                  id="outlier-slider"
                  type="range"
                  min={80}
                  max={2500}
                  step={50}
                  value={tenthEarner}
                  onChange={(e) => setTenthEarner(Number(e.target.value))}
                  className="editorial-range flex-1 max-w-xs"
                />
                <span className="font-mono text-xs tabular-nums text-[#434E39] font-semibold">
                  Distortion: +${skewGap.toFixed(0)}k
                </span>
              </div>

              {/* Dynamic Room Histogram */}
              <div className="relative h-44 pt-4 border-b border-[#161513] px-3 bg-[#F2ECE0]/75 flex items-end gap-1.5 sm:gap-2">
                {/* Median reference line */}
                <div
                  style={{ bottom: `${Math.min(92, (medianVal / maxBar) * 100)}%` }}
                  className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#434E39] transition-all duration-200 z-10"
                >
                  <span className="absolute right-2 -top-4 bg-[#FAF7F0]/90 px-1.5 font-mono text-[9.5px] text-[#434E39] font-semibold">
                    Median ${medianVal.toFixed(0)}k
                  </span>
                </div>

                {/* Mean reference line */}
                <div
                  style={{ bottom: `${Math.min(92, (meanVal / maxBar) * 100)}%` }}
                  className="pointer-events-none absolute left-0 right-0 border-t-2 border-[#8B1E1E] transition-all duration-200 z-10"
                >
                  <span className="absolute left-2 -top-4 bg-[#8B1E1E] text-[#FAF7F0] px-1.5 font-mono text-[9.5px] font-semibold">
                    Mean ${meanVal.toFixed(0)}k
                  </span>
                </div>

                {BASE_WORKERS.map((inc, i) => (
                  <div
                    key={i}
                    style={{ height: `${Math.max(4, (inc / maxBar) * 100)}%` }}
                    className="flex-1 bg-[#161513] transition-all duration-200"
                    title={`Worker ${i + 1}: $${inc}k`}
                  />
                ))}
                <div
                  style={{ height: `${Math.max(5, (tenthEarner / maxBar) * 100)}%` }}
                  className="flex-1 bg-[#8B1E1E] transition-all duration-200"
                  title={`10th Earner: $${tenthEarner}k`}
                />
              </div>

              <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#686256]">
                <span>9 workers ($52k – $96k)</span>
                <span className="text-[#8B1E1E] font-medium">1 outlier (${tenthEarner}k)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#D7CFC0] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#686256]">6 Interactive Distortion Exhibits inside</span>
        <button
          type="button"
          onClick={() => onNavigate('discrepancy')}
          className="font-condensed uppercase tracking-[0.15em] text-xs font-semibold text-[#161513] hover:text-[#8B1E1E] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>Enter The Discrepancy</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
