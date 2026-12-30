import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

interface AverageExperimentRoomProps {
  onNextRoom: () => void;
}

const BASELINE = [10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 110000];
const MAX_VAL = 500000;
const SVG_W = 920;
const SVG_H = 380;
const PAD_L = 70;
const PAD_R = 30;
const PAD_T = 36;
const PAD_B = 56;

function computeGini(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  if (sum === 0) return 0;
  let num = 0;
  for (let i = 0; i < n; i++) {
    num += (2 * (i + 1) - n - 1) * sorted[i];
  }
  return (num / (n * sum)) * 100;
}

export const AverageExperimentRoom: React.FC<AverageExperimentRoomProps> = ({ onNextRoom }) => {
  const [incomes, setIncomes] = useState<number[]>(BASELINE);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [peeledReveal, setPeeledReveal] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const metrics = useMemo(() => {
    const total = incomes.reduce((a, b) => a + b, 0);
    const mean = total / incomes.length;
    const sorted = [...incomes].sort((a, b) => a - b);
    const median = (sorted[4] + sorted[5]) / 2;
    const top1Share = (sorted[9] / total) * 100;
    const gini = computeGini(incomes);
    return { total, mean, median, top1Share, gini };
  }, [incomes]);

  const innerW = SVG_W - PAD_L - PAD_R;
  const innerH = SVG_H - PAD_T - PAD_B;
  const yFromVal = (v: number) => PAD_T + innerH - (v / MAX_VAL) * innerH;

  const updateBarFromClientY = (idx: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_H;
    const ratio = Math.max(0.01, Math.min(1, 1 - (svgY - PAD_T) / innerH));
    const rounded = Math.round((ratio * MAX_VAL) / 5000) * 5000;
    setIncomes((prev) => prev.map((v, i) => (i === idx ? Math.max(5000, rounded) : v)));
  };

  return (
    <div className="room-enter max-w-[1380px] mx-auto px-4 sm:px-8 py-8 space-y-7">
      {/* Header + Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EDE6D6]/20 pb-5">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C99A2C] font-bold">
            Room 04 · The Average Experiment (Direct Manipulation)
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF7F0] mt-1 leading-tight">
            Grab Any Bar to Reshape the Economy
          </h2>
          <p className="font-sans text-sm text-[#DED5C4] mt-2 max-w-2xl">
            Drag any of the ten individuals vertically — or use the sliders below — and watch the <strong className="text-[#E6A3A3]">Mean (Average)</strong>, <strong className="text-[#FAF7F0]">Median</strong>, and <strong className="text-[#C99A2C]">Sample Gini</strong> update live.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIncomes(BASELINE)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#EDE6D6]/30 text-[#EDE6D6] font-mono text-[10px] uppercase hover:bg-[#EDE6D6] hover:text-[#0A0A0A] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Paper Baseline ($20k Mean)
          </button>
          <button
            type="button"
            onClick={() => setIncomes(Array(10).fill(20000))}
            className="px-3 py-2 border border-[#EDE6D6]/30 text-[#EDE6D6] font-mono text-[10px] uppercase hover:border-[#4A4E2E] hover:bg-[#4A4E2E] cursor-pointer"
          >
            Equal Society ($20k All)
          </button>
          <button
            type="button"
            onClick={() => setIncomes([10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 500000])}
            className="px-3 py-2 bg-[#B80F18] text-[#FAF7F0] font-mono text-[10px] uppercase hover:bg-[#8E0B12] cursor-pointer"
          >
            Extreme Skew ($500k)
          </button>
        </div>
      </div>

      {/* Live Calculated Readout Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-[#181613] border border-[#EDE6D6]/18 p-5 font-mono tabular-nums">
        <div>
          <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#E6A3A3]">Mean (Average)</span>
          <div className="font-condensed text-3xl sm:text-4xl font-bold text-[#B80F18]">
            ${Math.round(metrics.mean).toLocaleString()}
          </div>
          <span className="text-[9.5px] text-[#9A9082]">Total ÷ 10 people</span>
        </div>
        <div>
          <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#C8B99A]">Median (Typical)</span>
          <div className="font-condensed text-3xl sm:text-4xl font-bold text-[#FAF7F0]">
            ${Math.round(metrics.median).toLocaleString()}
          </div>
          <span className="text-[9.5px] text-[#9A9082]">Middle household</span>
        </div>
        <div>
          <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#C99A2C]">Top Person Share</span>
          <div className="font-condensed text-3xl sm:text-4xl font-bold text-[#C99A2C]">
            {metrics.top1Share.toFixed(1)}%
          </div>
          <span className="text-[9.5px] text-[#9A9082]">Of total income pool</span>
        </div>
        <div>
          <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#D6E0E5]">10-Person Gini</span>
          <div className="font-condensed text-3xl sm:text-4xl font-bold text-[#D6E0E5]">
            {metrics.gini.toFixed(1)}
          </div>
          <span className="text-[9.5px] text-[#9A9082]">0 = Equal · 100 = Max</span>
        </div>
      </div>

      {/* Direct-Manipulation SVG Bench */}
      <div className="bg-[#0F0E0C] border-2 border-[#EDE6D6]/20 paper-stack-shadow p-4 sm:p-6 overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto min-w-[660px] select-none touch-none"
          onPointerMove={(e) => {
            if (draggingIdx !== null) updateBarFromClientY(draggingIdx, e.clientY);
          }}
          onPointerUp={() => setDraggingIdx(null)}
          onPointerLeave={() => setDraggingIdx(null)}
        >
          {/* Y-axis grid */}
          {[0, 100000, 200000, 300000, 400000, 500000].map((val) => (
            <g key={`gy-${val}`}>
              <line
                x1={PAD_L}
                x2={SVG_W - PAD_R}
                y1={yFromVal(val)}
                y2={yFromVal(val)}
                stroke="#2C2823"
                strokeDasharray={val === 0 ? undefined : '4 5'}
              />
              <text
                x={PAD_L - 10}
                y={yFromVal(val) + 4}
                textAnchor="end"
                fill="#9A9082"
                className="font-mono text-[10px]"
              >
                ${val / 1000}k
              </text>
            </g>
          ))}

          {/* Draggable Individual Bars */}
          {incomes.map((val, idx) => {
            const slotW = innerW / 10;
            const barW = slotW * 0.64;
            const bx = PAD_L + idx * slotW + (slotW - barW) / 2;
            const by = yFromVal(val);
            const bh = Math.max(4, PAD_T + innerH - by);
            const isTop = val === Math.max(...incomes) && metrics.gini > 5;
            return (
              <g
                key={`b-${idx}`}
                className="cursor-ns-resize"
                onPointerDown={(e) => {
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDraggingIdx(idx);
                  updateBarFromClientY(idx, e.clientY);
                }}
              >
                {/* Hit area for easy touch dragging */}
                <rect x={bx - 6} y={PAD_T} width={barW + 12} height={innerH} fill="transparent" />
                <rect
                  x={bx}
                  y={by}
                  width={barW}
                  height={bh}
                  fill={isTop ? '#B80F18' : draggingIdx === idx ? '#C99A2C' : '#C8B99A'}
                />
                {/* Grab handle cap */}
                <rect
                  x={bx}
                  y={by - 4}
                  width={barW}
                  height={7}
                  fill={isTop ? '#E6A3A3' : '#FAF7F0'}
                />
                <text
                  x={bx + barW / 2}
                  y={by - 10}
                  textAnchor="middle"
                  fill={isTop ? '#E6A3A3' : '#DED5C4'}
                  className="font-mono text-[9px] font-bold"
                >
                  ${Math.round(val / 1000)}k
                </text>
                <text
                  x={bx + barW / 2}
                  y={PAD_T + innerH + 22}
                  textAnchor="middle"
                  fill="#9A9082"
                  className="font-mono text-[10px]"
                >
                  P{idx + 1}
                </text>
              </g>
            );
          })}

          {/* Live Mean Line */}
          <line
            x1={PAD_L}
            x2={SVG_W - PAD_R}
            y1={yFromVal(metrics.mean)}
            y2={yFromVal(metrics.mean)}
            stroke="#B80F18"
            strokeWidth={2.2}
            strokeDasharray="8 5"
          />
          <rect
            x={PAD_L + 4}
            y={yFromVal(metrics.mean) - 18}
            width={118}
            height={16}
            fill="#B80F18"
          />
          <text
            x={PAD_L + 63}
            y={yFromVal(metrics.mean) - 6.5}
            textAnchor="middle"
            fill="#FAF7F0"
            className="font-mono text-[9px] font-bold"
          >
            MEAN: ${Math.round(metrics.mean / 1000)}k
          </text>

          {/* Live Median Line */}
          <line
            x1={PAD_L}
            x2={SVG_W - PAD_R}
            y1={yFromVal(metrics.median)}
            y2={yFromVal(metrics.median)}
            stroke="#FAF7F0"
            strokeWidth={1.8}
          />
          <rect
            x={SVG_W - PAD_R - 122}
            y={Math.min(PAD_T + innerH - 18, yFromVal(metrics.median) + 4)}
            width={122}
            height={16}
            fill="#FAF7F0"
          />
          <text
            x={SVG_W - PAD_R - 61}
            y={Math.min(PAD_T + innerH - 6.5, yFromVal(metrics.median) + 15.5)}
            textAnchor="middle"
            fill="#0A0A0A"
            className="font-mono text-[9px] font-bold"
          >
            MEDIAN: ${Math.round(metrics.median / 1000)}k
          </text>
        </svg>
      </div>

      {/* Peelable Key Insight Tape + Next Room CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <button
          type="button"
          onClick={() => setPeeledReveal((v) => !v)}
          className="lg:col-span-8 peel-container text-left p-5 archival-grid-bg bg-[#EDE6D6] text-[#0A0A0A] border border-[#C2B49A] cursor-pointer block min-h-[90px]"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-bold mb-1">
            Connection to the Six-Country Study
          </div>
          <p className="text-sm text-[#1E1B18] leading-relaxed">
            This exact mechanism explains the U.S. vs. Sweden gap: the United States achieves higher average GDP per capita ($86,417 WB 2024 vs ~$57.5k), yet its Gini index (41.8) is 12.5 points more unequal than Sweden’s (29.3). Raising one tail lifts the average without lifting the median.
          </p>
          <div
            className={`peel-cover flex items-center justify-center p-4 ${peeledReveal ? 'is-peeled' : ''}`}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#EDE6D6] border border-[#B80F18] bg-[#0A0A0A] px-3 py-1.5">
              Peel Tape to Reveal Country Connection →
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onNextRoom}
          className="lg:col-span-4 w-full h-full min-h-[90px] inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.16em] text-sm font-bold hover:bg-[#8E0B12] transition-colors cursor-pointer"
        >
          <span>Proceed to Evidence Wall</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
