import React, { useMemo, useState } from 'react';
import { CountryYearRecord, LabVariableMeta } from '../../data/dataLab';
import { RegressionStats } from '../../utils/stats';

interface LabScatterChartProps {
  records: CountryYearRecord[];
  xVar: LabVariableMeta;
  yVar: LabVariableMeta;
  regression: RegressionStats;
  pinnedCountries: string[];
  onTogglePin: (country: string) => void;
  showTrendline: boolean;
}

const REGION_SHAPE: Record<CountryYearRecord['region'], 'circle' | 'square' | 'diamond' | 'triangle'> = {
  Europe: 'circle',
  'North America': 'square',
  'Asia-Pacific': 'diamond',
  'Latin America': 'triangle',
};

export const LabScatterChart: React.FC<LabScatterChartProps> = ({
  records,
  xVar,
  yVar,
  regression,
  pinnedCountries,
  onTogglePin,
  showTrendline,
}) => {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  const width = 760;
  const height = 410;
  const pad = { top: 24, right: 32, bottom: 52, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    if (records.length === 0) return { xMin: 0, xMax: 100, yMin: 0, yMax: 100 };
    const xs = records.map((r) => r[xVar.key]);
    const ys = records.map((r) => r[yVar.key]);
    const xSpan = Math.max(Math.max(...xs) - Math.min(...xs), 1);
    const ySpan = Math.max(Math.max(...ys) - Math.min(...ys), 1);
    return {
      xMin: Math.min(...xs) - xSpan * 0.1,
      xMax: Math.max(...xs) + xSpan * 0.1,
      yMin: Math.min(...ys) - ySpan * 0.12,
      yMax: Math.max(...ys) + ySpan * 0.12,
    };
  }, [records, xVar.key, yVar.key]);

  const xScale = (v: number) => pad.left + ((v - xMin) / (xMax - xMin || 1)) * plotW;
  const yScale = (v: number) => pad.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;

  const xTicks = Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) * i) / 4);
  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);

  const hoveredRecord = records.find((r) => r.code === hoveredCode) ?? null;

  const trendLine = useMemo(() => {
    if (!showTrendline || regression.n < 2) return null;
    const x1 = xMin;
    const x2 = xMax;
    const y1 = regression.intercept + regression.slope * x1;
    const y2 = regression.intercept + regression.slope * x2;
    return { x1, y1, x2, y2 };
  }, [showTrendline, regression, xMin, xMax]);

  const renderMarker = (
    shape: 'circle' | 'square' | 'diamond' | 'triangle',
    cx: number,
    cy: number,
    r: number,
    fill: string,
    stroke: string
  ) => {
    if (shape === 'square') {
      return <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={fill} stroke={stroke} strokeWidth={1.6} />;
    }
    if (shape === 'diamond') {
      return (
        <polygon
          points={`${cx},${cy - r * 1.25} ${cx + r * 1.25},${cy} ${cx},${cy + r * 1.25} ${cx - r * 1.25},${cy}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={1.6}
        />
      );
    }
    if (shape === 'triangle') {
      return (
        <polygon
          points={`${cx},${cy - r * 1.25} ${cx + r * 1.2},${cy + r} ${cx - r * 1.2},${cy + r}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={1.6}
        />
      );
    }
    return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={1.6} />;
  };

  return (
    <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.26)] ring-1 ring-[#161513]/8 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-[#D7CFC0] text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[#3D3A34]">
          <span className="font-condensed uppercase tracking-[0.14em] text-[11px] font-semibold text-[#6E695E]">
            Region Markers:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" fill="#161513" /></svg>
            Europe
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="10" height="10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7" fill="#161513" /></svg>
            North America
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="10" height="10" aria-hidden="true"><polygon points="5,1 9,5 5,9 1,5" fill="#161513" /></svg>
            Asia-Pacific
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="10" height="10" aria-hidden="true"><polygon points="5,1 9,9 1,9" fill="#161513" /></svg>
            Latin America
          </span>
        </div>
        <div className="font-mono text-[11px] tabular-nums text-[#161513] min-h-[18px]">
          {hoveredRecord ? (
            <span>
              <strong>{hoveredRecord.country}</strong> ({hoveredRecord.year}) · {xVar.shortLabel}:{' '}
              {xVar.format(hoveredRecord[xVar.key])} · {yVar.shortLabel}: {yVar.format(hoveredRecord[yVar.key])}
            </span>
          ) : (
            <span className="text-[#6E695E]">Click any economy point to pin for comparison</span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[540px] select-none">
          <defs>
            <clipPath id="scatter-plot-clip">
              <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {yTicks.map((t, i) => (
            <g key={`yg-${i}`}>
              <line
                x1={pad.left}
                y1={yScale(t)}
                x2={width - pad.right}
                y2={yScale(t)}
                stroke="#DFD9CA"
                strokeDasharray="2 3"
              />
              <text x={pad.left - 10} y={yScale(t) + 4} textAnchor="end" className="fill-[#6E695E] font-mono text-[10.5px]">
                {xVar.key === yVar.key ? yVar.format(t) : t.toFixed(t < 10 ? 1 : 0)}
              </text>
            </g>
          ))}

          {xTicks.map((t, i) => (
            <g key={`xg-${i}`}>
              <line
                x1={xScale(t)}
                y1={pad.top}
                x2={xScale(t)}
                y2={pad.top + plotH}
                stroke="#DFD9CA"
                strokeDasharray="2 3"
              />
              <text x={xScale(t)} y={pad.top + plotH + 18} textAnchor="middle" className="fill-[#6E695E] font-mono text-[10.5px]">
                {t.toFixed(t < 10 ? 1 : 0)}
              </text>
            </g>
          ))}

          <line x1={pad.left} y1={pad.top + plotH} x2={width - pad.right} y2={pad.top + plotH} stroke="#161513" strokeWidth="1.2" />
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#161513" strokeWidth="1.2" />

          <text
            x={pad.left + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            className="fill-[#161513] font-sans text-xs font-medium"
          >
            {xVar.label}
          </text>
          <text
            x={18}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90, 18, ${pad.top + plotH / 2})`}
            className="fill-[#161513] font-sans text-xs font-medium"
          >
            {yVar.label}
          </text>

          {trendLine && (
            <line
              clipPath="url(#scatter-plot-clip)"
              x1={xScale(trendLine.x1)}
              y1={yScale(trendLine.y1)}
              x2={xScale(trendLine.x2)}
              y2={yScale(trendLine.y2)}
              stroke="#8B1E1E"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
          )}

          {/* Soft OLS residual drop-lines for pinned economies */}
          {showTrendline &&
            regression.n >= 2 &&
            records
              .filter((r) => pinnedCountries.includes(r.country))
              .map((rec) => {
                const cx = xScale(rec[xVar.key]);
                const cy = yScale(rec[yVar.key]);
                const predictedY = regression.intercept + regression.slope * rec[xVar.key];
                const py = yScale(predictedY);
                return (
                  <line
                    key={`res-${rec.code}`}
                    clipPath="url(#scatter-plot-clip)"
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={py}
                    stroke="#8B1E1E"
                    strokeWidth="1.1"
                    strokeOpacity="0.45"
                    strokeDasharray="2 2"
                  />
                );
              })}

          {records.map((rec) => {
            const cx = xScale(rec[xVar.key]);
            const cy = yScale(rec[yVar.key]);
            const isPinned = pinnedCountries.includes(rec.country);
            const isHovered = hoveredCode === rec.code;
            const shape = REGION_SHAPE[rec.region];
            const fill = isPinned ? '#8B1E1E' : isHovered ? '#161513' : '#FAF7F0';
            const stroke = isPinned ? '#8B1E1E' : '#161513';
            const radius = isPinned || isHovered ? 6.5 : 5;

            return (
              <g
                key={rec.code}
                className="cursor-pointer transition-transform duration-500 ease-out"
                style={{ transform: `translate(${cx}px, ${cy}px)` }}
                onMouseEnter={() => setHoveredCode(rec.code)}
                onMouseLeave={() => setHoveredCode(null)}
                onClick={() => onTogglePin(rec.country)}
              >
                {renderMarker(shape, 0, 0, radius, fill, stroke)}
                {(isPinned || isHovered || records.length <= 12) && (
                  <text
                    x={9}
                    y={3.5}
                    className={`font-mono text-[10px] ${
                      isPinned ? 'fill-[#8B1E1E] font-semibold' : 'fill-[#3A3630]'
                    }`}
                  >
                    {rec.code}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
