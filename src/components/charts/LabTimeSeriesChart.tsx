import React, { useMemo, useState } from 'react';
import { CountryYearRecord, LAB_YEARS, LabVariableMeta } from '../../data/dataLab';

interface LabTimeSeriesChartProps {
  panel: CountryYearRecord[];
  variable: LabVariableMeta;
  pinnedCountries: string[];
  yearMin: number;
  yearMax: number;
}

const LINE_STYLES = [
  { color: '#8B2323', dash: undefined },
  { color: '#161513', dash: undefined },
  { color: '#4A5440', dash: '6 3' },
  { color: '#8A7356', dash: '3 3' },
];

export const LabTimeSeriesChart: React.FC<LabTimeSeriesChartProps> = ({
  panel,
  variable,
  pinnedCountries,
  yearMin,
  yearMax,
}) => {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const years = useMemo(
    () => LAB_YEARS.filter((y) => y >= yearMin && y <= yearMax),
    [yearMin, yearMax]
  );

  const selectedCountries = pinnedCountries.length > 0 ? pinnedCountries : ['United States', 'Germany', 'Japan'];

  const seriesData = useMemo(() => {
    return selectedCountries.map((country, idx) => {
      const rows = years.map((yr) => {
        const found = panel.find((r) => r.country === country && r.year === yr);
        return { year: yr, value: found ? found[variable.key] : null };
      });
      return {
        country,
        style: LINE_STYLES[idx % LINE_STYLES.length],
        rows,
      };
    });
  }, [selectedCountries, years, panel, variable.key]);

  const width = 760;
  const height = 380;
  const pad = { top: 26, right: 32, bottom: 44, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { yMin, yMax } = useMemo(() => {
    const vals: number[] = [];
    for (const s of seriesData) {
      for (const pt of s.rows) {
        if (pt.value !== null) vals.push(pt.value);
      }
    }
    if (vals.length === 0) return { yMin: 0, yMax: 100 };
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const span = Math.max(hi - lo, 2);
    return { yMin: lo - span * 0.14, yMax: hi + span * 0.14 };
  }, [seriesData]);

  const xScale = (idx: number) =>
    years.length <= 1 ? pad.left + plotW / 2 : pad.left + (idx / (years.length - 1)) * plotW;
  const yScale = (v: number) => pad.top + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);

  return (
    <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.26)] ring-1 ring-[#161513]/8 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-[#D7CFC0] text-xs">
        <div className="flex flex-wrap items-center gap-5">
          {seriesData.map((s) => (
            <div key={s.country} className="flex items-center gap-2 font-medium text-[#161513]">
              <svg width="20" height="8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="20"
                  y2="4"
                  stroke={s.style.color}
                  strokeWidth="2.4"
                  strokeDasharray={s.style.dash}
                />
              </svg>
              <span>{s.country}</span>
            </div>
          ))}
        </div>
        <div className="font-mono tabular-nums text-[#3A3630]">
          {hoveredYear !== null ? (
            <div className="flex flex-wrap items-center gap-3">
              <strong className="text-[#161513]">{hoveredYear}:</strong>
              {seriesData.map((s) => {
                const pt = s.rows.find((r) => r.year === hoveredYear);
                return (
                  <span key={s.country} style={{ color: s.style.color }}>
                    {s.country.slice(0, 3).toUpperCase()} {pt?.value !== null && pt?.value !== undefined ? variable.format(pt.value) : '—'}
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="text-[#686256]">Hover any year column to compare trajectories</span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[520px] select-none"
          onMouseLeave={() => setHoveredYear(null)}
        >
          <defs>
            {seriesData[0] && (
              <linearGradient id="lab-ts-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={seriesData[0].style.color} stopOpacity="0.14" />
                <stop offset="100%" stopColor={seriesData[0].style.color} stopOpacity="0.01" />
              </linearGradient>
            )}
          </defs>
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={pad.left}
                y1={yScale(t)}
                x2={width - pad.right}
                y2={yScale(t)}
                stroke="#DFD7C8"
                strokeDasharray="2 3"
              />
              <text x={pad.left - 10} y={yScale(t) + 4} textAnchor="end" className="fill-[#686256] font-mono text-[11px]">
                {t.toFixed(t < 10 ? 1 : 0)}
              </text>
            </g>
          ))}

          <line x1={pad.left} y1={pad.top + plotH} x2={width - pad.right} y2={pad.top + plotH} stroke="#161513" strokeWidth="1.2" />

          {hoveredYear !== null && (
            <line
              x1={xScale(years.indexOf(hoveredYear as typeof LAB_YEARS[number]))}
              y1={pad.top}
              x2={xScale(years.indexOf(hoveredYear as typeof LAB_YEARS[number]))}
              y2={pad.top + plotH}
              stroke="#8B1E1E"
              strokeDasharray="3 3"
              opacity={0.7}
            />
          )}

          {seriesData.map((s, sIdx) => {
            const validPts = s.rows
              .map((r, i) => (r.value !== null ? { x: xScale(i), y: yScale(r.value), year: r.year } : null))
              .filter(Boolean) as { x: number; y: number; year: number }[];
            const d = validPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
            const areaD =
              validPts.length > 1
                ? `${d} L ${validPts[validPts.length - 1].x} ${pad.top + plotH} L ${validPts[0].x} ${pad.top + plotH} Z`
                : '';
            return (
              <g key={s.country}>
                {sIdx === 0 && areaD && <path d={areaD} fill="url(#lab-ts-area)" />}
                <path
                  d={d}
                  fill="none"
                  stroke={s.style.color}
                  strokeWidth="2.4"
                  strokeDasharray={s.style.dash}
                  strokeLinejoin="round"
                />
                {validPts.map((p) => (
                  <circle
                    key={p.year}
                    cx={p.x}
                    cy={p.y}
                    r={hoveredYear === p.year ? 5 : 3}
                    fill={hoveredYear === p.year ? s.style.color : '#FAF7F0'}
                    stroke={s.style.color}
                    strokeWidth="1.8"
                  />
                ))}
              </g>
            );
          })}

          {years.map((yr, i) => {
            const x = xScale(i);
            const stripW = plotW / Math.max(years.length - 1, 1);
            return (
              <g key={yr}>
                <text
                  x={x}
                  y={height - 14}
                  textAnchor="middle"
                  className={`font-mono text-[11px] ${hoveredYear === yr ? 'fill-[#141312] font-semibold' : 'fill-[#716C65]'}`}
                >
                  {yr}
                </text>
                <rect
                  x={Math.max(pad.left, x - stripW / 2)}
                  y={pad.top}
                  width={stripW}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredYear(yr)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
