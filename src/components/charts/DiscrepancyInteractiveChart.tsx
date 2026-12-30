import React, { useMemo, useState } from 'react';
import { DiscrepancyType } from '../../data/discrepancies';
import { computeRegression, mean, median } from '../../utils/stats';

interface DiscrepancyInteractiveChartProps {
  type: DiscrepancyType;
}

export const DiscrepancyInteractiveChart: React.FC<DiscrepancyInteractiveChartProps> = ({ type }) => {
  // 1. Truncated Axis state
  const [yFloor, setYFloor] = useState<number>(94);

  // 2. Dual Axis state
  const [rightScaleZoom, setRightScaleZoom] = useState<number>(1.0);
  const [rightOffset, setRightOffset] = useState<number>(0);

  // 3. Mean vs Median state
  const [includeOutlier, setIncludeOutlier] = useState<boolean>(true);

  // 4. Selection bias state
  const [sampleMode, setSampleMode] = useState<'optin' | 'stratified'>('optin');

  // 5. Confounder state
  const [normalizePerCapita, setNormalizePerCapita] = useState<boolean>(false);

  // 6. Base rate state
  const [riskView, setRiskView] = useState<'relative' | 'absolute'>('relative');

  if (type === 'truncated-axis') {
    const quarters = [
      { q: 'Q1', val: 96.4 },
      { q: 'Q2', val: 96.1 },
      { q: 'Q3', val: 95.3 },
      { q: 'Q4', val: 94.6 },
    ];
    const yMax = 98;
    const h = 230;
    const w = 540;
    const pad = { top: 24, right: 24, bottom: 34, left: 48 };
    const plotH = h - pad.top - pad.bottom;
    const plotW = w - pad.left - pad.right;

    const visualDropPct = (((96.4 - yFloor) - (94.6 - yFloor)) / Math.max(96.4 - yFloor, 0.2)) * 100;
    const trueDropPct = ((96.4 - 94.6) / 96.4) * 100;
    const lieFactor = visualDropPct / trueDropPct;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <label htmlFor="y-floor-slider" className="font-mono text-xs text-[#141312] whitespace-nowrap">
              Y-Axis Baseline: <strong className="tabular-nums">{yFloor}%</strong>
            </label>
            <input
              id="y-floor-slider"
              type="range"
              min={0}
              max={94}
              step={2}
              value={yFloor}
              onChange={(e) => setYFloor(Number(e.target.value))}
              className="editorial-range flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setYFloor(94)}
              className={`px-3 py-1 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap ${
                yFloor === 94 ? 'bg-[#8B2323] text-white' : 'border border-[#D6D2C9] text-[#141312] hover:bg-[#EDEAE2]'
              }`}
            >
              Misleading (94%)
            </button>
            <button
              type="button"
              onClick={() => setYFloor(0)}
              className={`px-3 py-1 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap ${
                yFloor === 0 ? 'bg-[#141312] text-white' : 'border border-[#D6D2C9] text-[#141312] hover:bg-[#EDEAE2]'
              }`}
            >
              Honest Zero (0%)
            </button>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
          {[0, 0.5, 1].map((t, i) => {
            const val = yFloor + t * (yMax - yFloor);
            const y = pad.top + plotH - t * plotH;
            return (
              <g key={i}>
                <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke="#E5E2DA" strokeDasharray="2 2" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-[#716C65] font-mono text-[11px]">
                  {val.toFixed(0)}%
                </text>
              </g>
            );
          })}
          <line x1={pad.left} y1={pad.top + plotH} x2={w - pad.right} y2={pad.top + plotH} stroke="#141312" />
          {quarters.map((item, i) => {
            const bw = 64;
            const slot = plotW / quarters.length;
            const x = pad.left + i * slot + (slot - bw) / 2;
            const ratio = Math.max(0.02, (item.val - yFloor) / (yMax - yFloor));
            const bh = ratio * plotH;
            const y = pad.top + plotH - bh;
            return (
              <g key={item.q}>
                <rect x={x} y={y} width={bw} height={bh} fill={i === 3 ? '#8B2323' : '#141312'} />
                <text x={x + bw / 2} y={y - 6} textAnchor="middle" className="fill-[#141312] font-mono text-[11px] font-medium">
                  {item.val.toFixed(1)}%
                </text>
                <text x={x + bw / 2} y={h - 10} textAnchor="middle" className="fill-[#44403C] font-mono text-[11px]">
                  {item.q}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-3 gap-4 border-t border-[#E5E2DA] pt-3 font-mono text-xs tabular-nums">
          <div>
            <div className="text-[#716C65]">Actual Change</div>
            <div className="text-base font-semibold text-[#141312]">-1.8 pp (-1.9%)</div>
          </div>
          <div>
            <div className="text-[#716C65]">Visual Bar Height Drop</div>
            <div className={`text-base font-semibold ${lieFactor > 2 ? 'text-[#8B2323]' : 'text-[#141312]'}`}>
              -{visualDropPct.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-[#716C65]">Visual Distortion Factor</div>
            <div className={`text-base font-semibold ${lieFactor > 2 ? 'text-[#8B2323]' : 'text-[#141312]'}`}>
              {lieFactor.toFixed(1)}× {lieFactor <= 1.1 ? '(Accurate)' : '(Exaggerated)'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'dual-axis') {
    const years = ['2018', '2019', '2020', '2021', '2022', '2023', '2024'];
    const debt = [45, 48, 52, 54, 57, 60, 62]; // Left axis (40..70)
    const mood = [72, 74, 65, 69, 63, 66, 68]; // Independent right axis
    const w = 540;
    const h = 230;
    const pad = { top: 24, right: 48, bottom: 34, left: 48 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const xS = (i: number) => pad.left + (i / (years.length - 1)) * plotW;
    const yLeft = (v: number) => pad.top + plotH - ((v - 38) / (68 - 38)) * plotH;

    const rMin = 56 + rightOffset - (1 - rightScaleZoom) * 14;
    const rMax = 80 + rightOffset + (1 - rightScaleZoom) * 14;
    const yRight = (v: number) => {
      const clamped = pad.top + plotH - ((v - rMin) / (rMax - rMin || 1)) * plotH;
      return Math.max(pad.top, Math.min(pad.top + plotH, clamped));
    };

    const debtPath = debt.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xS(i)} ${yLeft(v)}`).join(' ');
    const moodPath = mood.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xS(i)} ${yRight(v)}`).join(' ');
    const stats = computeRegression(debt.map((x, i) => ({ x, y: mood[i] })));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
          <div className="flex items-center gap-3">
            <label htmlFor="dual-zoom" className="font-mono text-xs text-[#141312] whitespace-nowrap">
              Right-Axis Stretch: <strong className="tabular-nums">{rightScaleZoom.toFixed(2)}×</strong>
            </label>
            <input
              id="dual-zoom"
              type="range"
              min={0.4}
              max={1.8}
              step={0.1}
              value={rightScaleZoom}
              onChange={(e) => setRightScaleZoom(Number(e.target.value))}
              className="editorial-range flex-1"
            />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="dual-offset" className="font-mono text-xs text-[#141312] whitespace-nowrap">
              Right-Axis Shift: <strong className="tabular-nums">{rightOffset > 0 ? `+${rightOffset}` : rightOffset}</strong>
            </label>
            <input
              id="dual-offset"
              type="range"
              min={-15}
              max={15}
              step={1}
              value={rightOffset}
              onChange={(e) => setRightOffset(Number(e.target.value))}
              className="editorial-range flex-1"
            />
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
          <line x1={pad.left} y1={pad.top + plotH} x2={w - pad.right} y2={pad.top + plotH} stroke="#141312" />
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#141312" />
          <line x1={w - pad.right} y1={pad.top} x2={w - pad.right} y2={pad.top + plotH} stroke="#8B2323" />

          <text x={pad.left - 8} y={pad.top + 8} textAnchor="end" className="fill-[#141312] font-mono text-[10px]">68%</text>
          <text x={pad.left - 8} y={pad.top + plotH} textAnchor="end" className="fill-[#141312] font-mono text-[10px]">38%</text>

          <text x={w - pad.right + 8} y={pad.top + 8} textAnchor="start" className="fill-[#8B2323] font-mono text-[10px]">
            {rMax.toFixed(0)}
          </text>
          <text x={w - pad.right + 8} y={pad.top + plotH} textAnchor="start" className="fill-[#8B2323] font-mono text-[10px]">
            {rMin.toFixed(0)}
          </text>

          <path d={debtPath} fill="none" stroke="#141312" strokeWidth="2.4" />
          <path d={moodPath} fill="none" stroke="#8B2323" strokeWidth="2.4" strokeDasharray="5 3" />

          {years.map((yr, i) => (
            <text key={yr} x={xS(i)} y={h - 10} textAnchor="middle" className="fill-[#716C65] font-mono text-[11px]">
              {yr}
            </text>
          ))}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-3 text-xs font-mono">
          <div className="flex items-center gap-4">
            <span className="text-[#141312]">— Left: Corp Debt (% GDP)</span>
            <span className="text-[#8B2323]">--- Right: Consumer Mood Idx</span>
          </div>
          <span className="text-[#716C65] tabular-nums">
            Actual Pearson r = <strong className="text-[#141312]">{stats.r.toFixed(2)}</strong> (unchanged as you move the visual crossing point!)
          </span>
        </div>
      </div>
    );
  }

  if (type === 'mean-median') {
    const baseHouseholds = [52, 68, 74, 81, 89, 98, 106, 114, 126, 142]; // $k
    const dataset = includeOutlier ? [...baseHouseholds, 2850] : baseHouseholds;
    const avgVal = mean(dataset);
    const medVal = median(dataset);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
          <span className="text-xs text-[#44403C]">
            Sample: 10 typical households ($52k–$142k){includeOutlier ? ' + 1 ultra-wealthy arrival ($2,850k)' : ''}
          </span>
          <button
            type="button"
            onClick={() => setIncludeOutlier((v) => !v)}
            className={`px-3.5 py-1.5 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap ${
              includeOutlier ? 'bg-[#8B2323] text-white' : 'bg-[#141312] text-white'
            }`}
          >
            {includeOutlier ? 'Remove Single $2.85M Outlier' : 'Add Single $2.85M Outlier'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="border border-[#D6D2C9] p-4 bg-white">
            <div className="font-mono text-xs text-[#716C65]">Arithmetic Mean ("Average")</div>
            <div className={`font-serif text-3xl font-semibold tabular-nums mt-1 ${includeOutlier ? 'text-[#8B2323]' : 'text-[#141312]'}`}>
              ${avgVal.toFixed(1)}k
            </div>
            <div className="text-xs text-[#44403C] mt-1">
              {includeOutlier ? '+263% jump from a single entrant' : 'Baseline mean across 10 households'}
            </div>
          </div>
          <div className="border border-[#D6D2C9] p-4 bg-white">
            <div className="font-mono text-xs text-[#716C65]">Median (50th Percentile)</div>
            <div className="font-serif text-3xl font-semibold tabular-nums text-[#141312] mt-1">
              ${medVal.toFixed(1)}k
            </div>
            <div className="text-xs text-[#44403C] mt-1">
              {includeOutlier ? 'Shifted only +$4.5k — reflects typical resident' : 'Middle household net worth'}
            </div>
          </div>
        </div>

        {/* Dot distribution strip */}
        <div className="pt-2">
          <div className="text-xs font-mono text-[#716C65] mb-2">Household Wealth Distribution ($k, linear scale)</div>
          <div className="relative h-14 bg-[#F9F8F5] border border-[#E5E2DA] px-3 flex items-center">
            <div className="relative w-full h-px bg-[#D6D2C9]">
              {dataset.map((val, idx) => {
                const maxScale = includeOutlier ? 2950 : 180;
                const pct = Math.min(98, (val / maxScale) * 100);
                const isOutlierDot = val > 1000;
                return (
                  <span
                    key={idx}
                    title={`$${val}k`}
                    style={{ left: `${pct}%` }}
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full ${
                      isOutlierDot ? 'bg-[#8B2323] ring-4 ring-[#F7ECEC]' : 'bg-[#141312]'
                    }`}
                  />
                );
              })}
              {/* Mean marker */}
              <div
                style={{ left: `${Math.min(96, (avgVal / (includeOutlier ? 2950 : 180)) * 100)}%` }}
                className="absolute -top-5 -translate-x-1/2 text-[10px] font-mono text-[#8B2323] whitespace-nowrap"
              >
                Mean ↓
              </div>
              {/* Median marker */}
              <div
                style={{ left: `${Math.min(96, (medVal / (includeOutlier ? 2950 : 180)) * 100)}%` }}
                className="absolute top-3 -translate-x-1/2 text-[10px] font-mono text-[#141312] whitespace-nowrap"
              >
                ↑ Median
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'selection-bias') {
    const isOptIn = sampleMode === 'optin';
    const oppose = isOptIn ? 74 : 43;
    const support = isOptIn ? 26 : 57;
    const driverShare = isOptIn ? 82 : 34;
    const transitShare = isOptIn ? 18 : 66;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
          <span className="font-mono text-xs text-[#44403C]">Sampling Frame</span>
          <div className="inline-flex border border-[#D6D2C9] bg-white p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setSampleMode('optin')}
              className={`px-3 py-1.5 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap ${
                isOptIn ? 'bg-[#8B2323] text-white' : 'text-[#44403C] hover:text-[#141312]'
              }`}
            >
              Open Online Poll (n = 4,200)
            </button>
            <button
              type="button"
              onClick={() => setSampleMode('stratified')}
              className={`px-3 py-1.5 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap ${
                !isOptIn ? 'bg-[#141312] text-white' : 'text-[#44403C] hover:text-[#141312]'
              }`}
            >
              Random Stratified Sample (n = 800)
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1 tabular-nums">
              <span className="text-[#141312] font-semibold">Headline Result: Congestion Pricing</span>
              <span>Oppose {oppose}% · Support {support}%</span>
            </div>
            <div className="h-8 w-full flex border border-[#141312]">
              <div
                style={{ width: `${oppose}%` }}
                className="bg-[#8B2323] text-white text-xs font-mono flex items-center justify-center transition-all duration-200"
              >
                Oppose {oppose}%
              </div>
              <div
                style={{ width: `${support}%` }}
                className="bg-[#F1EFE9] text-[#141312] text-xs font-mono flex items-center justify-center transition-all duration-200"
              >
                Support {support}%
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1 tabular-nums text-[#716C65]">
              <span>Who Actually Answered? (Commuter Composition)</span>
              <span>Daily Drivers {driverShare}% · Transit/Walk {transitShare}%</span>
            </div>
            <div className="h-5 w-full flex border border-[#D6D2C9]">
              <div style={{ width: `${driverShare}%` }} className="bg-[#141312] transition-all duration-200" />
              <div style={{ width: `${transitShare}%` }} className="bg-[#D6D2C9] transition-all duration-200" />
            </div>
          </div>
        </div>

        <p className="text-xs text-[#44403C] font-mono">
          {isOptIn
            ? 'Notice: Even with 5× more respondents, the open poll over-samples daily drivers (82% vs. 34% city reality), flipping a 57% majority into 74% opposition.'
            : 'Notice: A smaller random probability sample (n = 800) matches true city commuter weights (34% drivers / 66% transit & walking) within ±3.5%.'}
        </p>
      </div>
    );
  }

  if (type === 'confounder') {
    const cities = [
      { name: 'Alder', pop: 1.2, libs: 4, thefts: 180 },
      { name: 'Bram', pop: 2.1, libs: 7, thefts: 340 },
      { name: 'Corin', pop: 3.4, libs: 10, thefts: 470 },
      { name: 'Dover', pop: 4.8, libs: 16, thefts: 610 },
      { name: 'Elden', pop: 6.5, libs: 19, thefts: 910 },
      { name: 'Firth', pop: 8.2, libs: 26, thefts: 1020 },
      { name: 'Gale', pop: 10.5, libs: 31, thefts: 1380 },
      { name: 'Halden', pop: 13.0, libs: 38, thefts: 1610 },
    ]; // pop in 100k

    const pts = useMemo(
      () =>
        cities.map((c) => ({
          name: c.name,
          x: normalizePerCapita ? c.libs / c.pop : c.libs,
          y: normalizePerCapita ? c.thefts / c.pop : c.thefts,
        })),
      [normalizePerCapita]
    );

    const reg = useMemo(() => computeRegression(pts), [pts]);
    const w = 540;
    const h = 230;
    const pad = { top: 20, right: 24, bottom: 38, left: 54 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const xMin = Math.min(...pts.map((p) => p.x)) * 0.85;
    const xMax = Math.max(...pts.map((p) => p.x)) * 1.1;
    const yMin = Math.min(...pts.map((p) => p.y)) * 0.82;
    const yMax = Math.max(...pts.map((p) => p.y)) * 1.12;

    const xS = (v: number) => pad.left + ((v - xMin) / (xMax - xMin || 1)) * plotW;
    const yS = (v: number) => pad.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
          <div className="font-mono text-xs tabular-nums">
            Pearson r ={' '}
            <strong className={Math.abs(reg.r) > 0.5 ? 'text-[#A62626]' : 'text-[#141312]'}>
              {reg.r.toFixed(2)}
            </strong>{' '}
            (R² = {reg.rSquared.toFixed(2)})
          </div>
          <div className="inline-flex border border-[#D6D2C9] bg-white p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setNormalizePerCapita(false)}
              className={`px-3 py-1.5 text-xs font-mono cursor-pointer whitespace-nowrap ${
                !normalizePerCapita ? 'bg-[#A62626] text-white' : 'text-[#44403C]'
              }`}
            >
              Raw City Totals (Confounded)
            </button>
            <button
              type="button"
              onClick={() => setNormalizePerCapita(true)}
              className={`px-3 py-1.5 text-xs font-mono cursor-pointer whitespace-nowrap ${
                normalizePerCapita ? 'bg-[#141312] text-white' : 'text-[#44403C]'
              }`}
            >
              Control for Population (Per 100k)
            </button>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
          <line x1={pad.left} y1={pad.top + plotH} x2={w - pad.right} y2={pad.top + plotH} stroke="#141312" />
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#141312" />
          <line
            x1={xS(xMin)}
            y1={Math.max(pad.top, Math.min(pad.top + plotH, yS(reg.intercept + reg.slope * xMin)))}
            x2={xS(xMax)}
            y2={Math.max(pad.top, Math.min(pad.top + plotH, yS(reg.intercept + reg.slope * xMax)))}
            stroke="#A62626"
            strokeWidth="1.8"
            strokeDasharray="5 3"
          />
          {pts.map((p) => (
            <g key={p.name}>
              <circle cx={xS(p.x)} cy={yS(p.y)} r="5" fill="#141312" />
              <text x={xS(p.x) + 8} y={yS(p.y) + 3} className="fill-[#716C65] font-mono text-[10px]">
                {p.name}
              </text>
            </g>
          ))}
          <text x={pad.left + plotW / 2} y={h - 8} textAnchor="middle" className="fill-[#44403C] font-mono text-[11px]">
            {normalizePerCapita ? 'Public Libraries per 100k Residents' : 'Total Public Libraries in City'}
          </text>
          <text
            x={16}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
            className="fill-[#44403C] font-mono text-[11px]"
          >
            {normalizePerCapita ? 'Thefts / 100k' : 'Total Thefts'}
          </text>
        </svg>
      </div>
    );
  }

  // 6. Base Rate Neglect
  const isRelative = riskView === 'relative';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F9F8F5] border border-[#E5E2DA] px-4 py-3">
        <span className="font-mono text-xs text-[#44403C]">Framing Mode</span>
        <div className="inline-flex border border-[#D6D2C9] bg-white p-0.5 gap-0.5">
          <button
            type="button"
            onClick={() => setRiskView('relative')}
            className={`px-3 py-1.5 text-xs font-mono cursor-pointer whitespace-nowrap ${
              isRelative ? 'bg-[#A62626] text-white' : 'text-[#44403C]'
            }`}
          >
            Relative Risk Headline (+100%)
          </button>
          <button
            type="button"
            onClick={() => setRiskView('absolute')}
            className={`px-3 py-1.5 text-xs font-mono cursor-pointer whitespace-nowrap ${
              !isRelative ? 'bg-[#141312] text-white' : 'text-[#44403C]'
            }`}
          >
            Absolute Population Grid (1,000 People)
          </button>
        </div>
      </div>

      {isRelative ? (
        <div className="border border-[#D6D2C9] bg-white p-6 flex flex-col sm:flex-row items-center justify-around gap-6">
          <div className="text-center">
            <div className="text-xs font-mono text-[#716C65] mb-2">Baseline Group</div>
            <div className="h-24 w-20 mx-auto bg-[#141312] flex items-end justify-center pb-2 text-white font-mono text-xs">
              1.0×
            </div>
          </div>
          <div className="text-center">
            <div className="font-serif text-4xl font-bold text-[#A62626] tabular-nums">+100%</div>
            <div className="text-xs font-mono text-[#716C65] mt-1">Relative Risk Increase</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-mono text-[#716C65] mb-2">Exposed Group</div>
            <div className="h-48 w-20 mx-auto bg-[#A62626] flex items-end justify-center pb-2 text-white font-mono text-xs">
              2.0×
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-[#D6D2C9] bg-white p-5 space-y-3">
          <div className="flex flex-wrap justify-between gap-2 text-xs font-mono">
            <span className="text-[#141312]">■ 4 Baseline Cases (0.4%)</span>
            <span className="text-[#A62626]">■ +4 Added Exposed Cases (+0.4 pp)</span>
            <span className="text-[#716C65]">□ 992 Unaffected (99.2%)</span>
          </div>
          <div className="grid grid-cols-25 sm:grid-cols-40 gap-[3px]">
            {Array.from({ length: 1000 }, (_, i) => {
              const color = i < 4 ? 'bg-[#141312]' : i < 8 ? 'bg-[#A62626]' : 'bg-[#E5E2DA]';
              return <span key={i} className={`block w-full aspect-square ${color}`} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
};
