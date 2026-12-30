import React, { useMemo, useState } from 'react';
import { ArticleChartConfig } from '../../types';

interface EditorialChartProps {
  config: ArticleChartConfig;
  compact?: boolean;
}

function mapArchivalColor(raw: string): string {
  if (raw === '#A62626' || raw === '#8B2323') return '#8B1E1E';
  if (raw === '#141312') return '#161513';
  if (raw === '#716C65' || raw === '#4A5440') return '#434E39';
  return raw;
}

export const EditorialChart: React.FC<EditorialChartProps> = ({ config, compact = false }) => {
  const controlOptions = config.controls?.options ?? [];
  const defaultControl = controlOptions[0]?.id ?? Object.keys(config.datasetsByControl)[0];
  const [activeControl, setActiveControl] = useState<string>(defaultControl);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeData = config.datasetsByControl[activeControl] ?? Object.values(config.datasetsByControl)[0];
  const { series: rawSeries, points, callout } = activeData;
  const series = useMemo(
    () => rawSeries.map((s) => ({ ...s, color: mapArchivalColor(s.color) })),
    [rawSeries]
  );

  const width = 760;
  const height = compact ? 315 : 380;
  const pad = { top: 34, right: config.chartType === 'line' ? 68 : 26, bottom: 44, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const [yMin, yMax] = useMemo(() => {
    const allVals: number[] = [];
    for (const pt of points) {
      for (const s of series) {
        if (typeof pt.values[s.key] === 'number') {
          allVals.push(pt.values[s.key]);
        }
      }
    }
    if (allVals.length === 0) return [0, 100];
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);

    if (config.chartType === 'bar') {
      const top = Math.ceil(maxVal * 1.14);
      return [0, Math.max(top, 10)];
    }

    if (config.yDomain && minVal >= config.yDomain[0] && maxVal <= config.yDomain[1]) {
      return config.yDomain;
    }

    const span = Math.max(maxVal - minVal, 4);
    const floor = Math.floor(minVal - span * 0.14);
    const ceil = Math.ceil(maxVal + span * 0.14);
    return [floor, ceil];
  }, [points, series, config.chartType, config.yDomain]);

  const yTicks = useMemo(() => {
    const count = 5;
    const step = (yMax - yMin) / (count - 1);
    return Array.from({ length: count }, (_, i) => yMin + i * step);
  }, [yMin, yMax]);

  const yScale = (val: number) => {
    const ratio = (val - yMin) / (yMax - yMin || 1);
    return pad.top + plotH - ratio * plotH;
  };

  const xScale = (idx: number) => {
    if (points.length <= 1) return pad.left + plotW / 2;
    return pad.left + (idx / (points.length - 1)) * plotW;
  };

  const formatY = (v: number) => {
    if (config.yUnit === '%') return `${Math.round(v)}%`;
    return Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v).toString();
  };

  const endpointLabels = useMemo(() => {
    if (config.chartType !== 'line' || points.length === 0) return [];
    const lastPt = points[points.length - 1];
    const items = series
      .map((s) => ({
        key: s.key,
        color: s.color,
        value: lastPt.values[s.key],
        y: yScale(lastPt.values[s.key] ?? yMin),
      }))
      .sort((a, b) => a.y - b.y);

    const minGap = 14;
    for (let i = 1; i < items.length; i++) {
      if (items[i].y - items[i - 1].y < minGap) {
        items[i].y = items[i - 1].y + minGap;
      }
    }
    return items;
  }, [config.chartType, points, series, yMin, yMax]);

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const gradientPrefix = `ec-grad-${config.id}-${activeControl}`.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <figure className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_22px_50px_-28px_rgba(22,21,19,0.28)] ring-1 ring-[#161513]/8 p-5 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-[#D7CFC0]">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono mb-1.5">
            <span className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#8B1E1E]">
              {config.figureNumber}
            </span>
            <span aria-hidden="true" className="text-[#C2B9A5]">·</span>
            <span className={config.provenance === 'Illustrative Simulation' ? 'text-[#8B1E1E]' : 'text-[#434E39]'}>
              {config.provenance.toUpperCase()}
            </span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161513] leading-snug">
            {config.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#3A3630] mt-1">{config.subtitle}</p>
        </div>

        {controlOptions.length > 1 && (
          <div className="shrink-0">
            {config.controls?.label && (
              <div className="font-condensed uppercase tracking-[0.14em] text-[11px] font-semibold text-[#686256] mb-1.5">
                {config.controls.label}
              </div>
            )}
            <div className="inline-flex flex-wrap bg-[#E4DCCB]/85 p-0.5 gap-0.5 ring-1 ring-[#161513]/12">
              {controlOptions.map((opt) => {
                const active = opt.id === activeControl;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setActiveControl(opt.id);
                      setHoveredIdx(null);
                    }}
                    className={`px-3 py-1 font-condensed uppercase tracking-[0.1em] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#161513] text-[#FAF7F0] shadow-xs'
                        : 'text-[#3A3630] hover:text-[#161513] hover:bg-[#FAF7F0]/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Legend & Live Coordinate Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs border-b border-[#E3DBC9]">
        <div className="flex flex-wrap items-center gap-5">
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-2 text-[#161513]">
              {config.chartType === 'bar' ? (
                <span className="inline-block w-3 h-3" style={{ backgroundColor: s.color }} />
              ) : (
                <svg width="22" height="8" className="shrink-0" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="22"
                    y2="4"
                    stroke={s.color}
                    strokeWidth="2.4"
                    strokeDasharray={s.dashed ? '4 3' : undefined}
                  />
                </svg>
              )}
              <span className="font-medium text-xs">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="font-mono text-[11px] tabular-nums text-[#3A3630] min-h-[18px]">
          {hoveredPoint ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-[#161513]">[{hoveredPoint.x}]</span>
              {series.map((s) => (
                <span key={s.key} style={{ color: s.color }} className="font-medium">
                  {s.label.split(' ')[0]} {hoveredPoint.values[s.key]?.toFixed(1)}
                  {config.yUnit === '%' ? '%' : ''}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[#686256]">Hover plate to inspect coordinates</span>
          )}
        </div>
      </div>

      {/* Print-Grade SVG Plot */}
      <div className="w-full overflow-x-auto pt-3">
        <svg
          key={`${config.id}-${activeControl}`}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[520px] select-none"
          role="img"
          aria-label={config.title}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            {series.map((s) => (
              <linearGradient
                key={`grad-${s.key}`}
                id={`${gradientPrefix}-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity={s.color === '#8B1E1E' ? '0.16' : '0.10'} />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
              </linearGradient>
            ))}
            <filter id={`${gradientPrefix}-tip`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#161513" floodOpacity="0.14" />
            </filter>
          </defs>

          {/* Subtle warm paper plot backdrop */}
          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill="#F3EDE0"
            fillOpacity={0.38}
          />

          {/* Fine Swiss Registration Gridlines */}
          {yTicks.map((tick, idx) => {
            const y = yScale(tick);
            const isZero = Math.abs(tick) < 0.001;
            return (
              <g key={idx}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke={isZero ? '#161513' : '#DCD3C2'}
                  strokeWidth={isZero ? 1.2 : 1}
                  strokeDasharray={isZero ? undefined : '2 3'}
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#686256] font-mono text-[10.5px]"
                >
                  {formatY(tick)}
                </text>
              </g>
            );
          })}

          {/* Baseline X-axis */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={width - pad.right}
            y2={pad.top + plotH}
            stroke="#161513"
            strokeWidth="1.2"
          />

          {config.chartType === 'line' ? (
            <>
              {hoveredIdx !== null && (
                <line
                  x1={xScale(hoveredIdx)}
                  y1={pad.top}
                  x2={xScale(hoveredIdx)}
                  y2={pad.top + plotH}
                  stroke="#8B1E1E"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity={0.85}
                />
              )}

              {/* Subtle shaded gradient area beneath solid series for editorial depth */}
              {series
                .filter((s) => !s.dashed)
                .slice(0, 2)
                .map((s) => {
                  const lineD = points
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(pt.values[s.key])}`)
                    .join(' ');
                  const firstX = xScale(0);
                  const lastX = xScale(points.length - 1);
                  const baseY = pad.top + plotH;
                  return (
                    <path
                      key={`area-${s.key}`}
                      d={`${lineD} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`}
                      fill={`url(#${gradientPrefix}-${s.key})`}
                      pointerEvents="none"
                    />
                  );
                })}

              {series.map((s) => {
                const pathD = points
                  .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(pt.values[s.key])}`)
                  .join(' ');
                return (
                  <g key={s.key}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={s.color === '#8B1E1E' || s.color === '#161513' ? 2.6 : 2}
                      strokeDasharray={s.dashed ? '5 4' : undefined}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      className={s.dashed ? undefined : 'chart-line-draw'}
                    />
                    {points.map((pt, i) => {
                      const cx = xScale(i);
                      const cy = yScale(pt.values[s.key]);
                      const isHovered = hoveredIdx === i;
                      const isEndpoint = i === points.length - 1;
                      return (
                        <circle
                          key={i}
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 5.2 : isEndpoint ? 3.8 : 2}
                          fill={isHovered || isEndpoint ? s.color : '#FAF7F0'}
                          stroke={isEndpoint ? '#FAF7F0' : s.color}
                          strokeWidth={isHovered ? 2 : 1.5}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Direct right-margin endpoint value callouts */}
              {endpointLabels.map((lbl) => (
                <text
                  key={`end-${lbl.key}`}
                  x={width - pad.right + 8}
                  y={lbl.y + 3.5}
                  fill={lbl.color}
                  className="font-mono text-[10.5px] font-semibold tabular-nums"
                >
                  {typeof lbl.value === 'number'
                    ? `${lbl.value.toFixed(lbl.value % 1 === 0 ? 0 : 1)}${config.yUnit === '%' ? '%' : ''}`
                    : ''}
                </text>
              ))}

              {/* Editorial burgundy annotations */}
              {points.map((pt, i) => {
                if (!pt.annotation) return null;
                const x = xScale(i);
                const topVal = Math.max(...series.map((s) => pt.values[s.key] ?? yMin));
                const y = Math.max(pad.top + 12, yScale(topVal) - 14);
                return (
                  <g key={`ann-${i}`}>
                    <text
                      x={x}
                      y={y}
                      textAnchor={i === points.length - 1 ? 'end' : 'middle'}
                      className="fill-[#8B1E1E] font-mono text-[10px] font-semibold"
                    >
                      ↑ {pt.annotation}
                    </text>
                  </g>
                );
              })}

              {/* Floating SVG Tooltip Card on Hover */}
              {hoveredIdx !== null && hoveredPoint && (() => {
                const anchorX = xScale(hoveredIdx);
                const boxW = 172;
                const boxH = 26 + series.length * 16;
                const boxX = anchorX > width - pad.right - boxW - 14 ? anchorX - boxW - 12 : anchorX + 12;
                const boxY = pad.top + 10;
                return (
                  <g pointerEvents="none" filter={`url(#${gradientPrefix}-tip)`}>
                    <rect
                      x={boxX}
                      y={boxY}
                      width={boxW}
                      height={boxH}
                      fill="#FAF7F0"
                      stroke="#161513"
                      strokeOpacity="0.18"
                      strokeWidth="1"
                    />
                    <line
                      x1={boxX}
                      y1={boxY}
                      x2={boxX + boxW}
                      y2={boxY}
                      stroke="#8B1E1E"
                      strokeWidth="2"
                    />
                    <text x={boxX + 10} y={boxY + 16} className="fill-[#161513] font-mono text-[10.5px] font-semibold">
                      {hoveredPoint.x}
                    </text>
                    {series.map((s, sIdx) => (
                      <text
                        key={s.key}
                        x={boxX + 10}
                        y={boxY + 32 + sIdx * 16}
                        fill={s.color}
                        className="font-mono text-[10px]"
                      >
                        {s.label.slice(0, 14)}: {hoveredPoint.values[s.key]?.toFixed(1)}
                        {config.yUnit === '%' ? '%' : ''}
                      </text>
                    ))}
                  </g>
                );
              })()}

              {/* X-axis ticks & interactive hover columns */}
              {points.map((pt, i) => {
                const x = xScale(i);
                const stripW = plotW / Math.max(points.length - 1, 1);
                const showLabel = points.length <= 10 || i % 2 === 0 || i === points.length - 1;
                return (
                  <g key={`x-${i}`}>
                    <line
                      x1={x}
                      y1={pad.top + plotH}
                      x2={x}
                      y2={pad.top + plotH + 4}
                      stroke="#161513"
                      strokeWidth="1"
                    />
                    {showLabel && (
                      <text
                        x={x}
                        y={height - 14}
                        textAnchor="middle"
                        className={`font-mono text-[10.5px] ${
                          hoveredIdx === i ? 'fill-[#8B1E1E] font-semibold' : 'fill-[#686256]'
                        }`}
                      >
                        {pt.x}
                      </text>
                    )}
                    <rect
                      x={Math.max(pad.left, x - stripW / 2)}
                      y={pad.top}
                      width={stripW}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(i)}
                    />
                  </g>
                );
              })}
            </>
          ) : (
            /* Grouped Bar Chart with subtle rise animation */
            <>
              {points.map((pt, groupIdx) => {
                const groupW = plotW / points.length;
                const groupLeft = pad.left + groupIdx * groupW;
                const innerPad = groupW * 0.16;
                const usableW = groupW - innerPad * 2;
                const barGap = 6;
                const barW = Math.max(12, (usableW - barGap * (series.length - 1)) / series.length);
                const isGroupHovered = hoveredIdx === groupIdx;

                return (
                  <g
                    key={`bar-group-${groupIdx}`}
                    onMouseEnter={() => setHoveredIdx(groupIdx)}
                    className="cursor-pointer"
                  >
                    {isGroupHovered && (
                      <rect
                        x={groupLeft + 4}
                        y={pad.top}
                        width={groupW - 8}
                        height={plotH}
                        fill="#E4DCCB"
                        opacity={0.7}
                      />
                    )}
                    {series.map((s, sIdx) => {
                      const val = pt.values[s.key] ?? 0;
                      const barH = Math.max(2, pad.top + plotH - yScale(val));
                      const bx = groupLeft + innerPad + sIdx * (barW + barGap);
                      const by = yScale(val);
                      return (
                        <g key={s.key}>
                          <rect
                            x={bx}
                            y={by}
                            width={barW}
                            height={barH}
                            fill={s.color}
                            opacity={isGroupHovered ? 1 : 0.94}
                            className="chart-bar-rise"
                          />
                          <text
                            x={bx + barW / 2}
                            y={by - 6}
                            textAnchor="middle"
                            className="fill-[#161513] font-mono text-[10px] font-medium"
                          >
                            {val.toFixed(val % 1 === 0 ? 0 : 1)}
                            {config.yUnit === '%' ? '%' : ''}
                          </text>
                        </g>
                      );
                    })}
                    <text
                      x={groupLeft + groupW / 2}
                      y={height - 14}
                      textAnchor="middle"
                      className={`font-mono text-[11px] ${
                        isGroupHovered ? 'fill-[#8B1E1E] font-semibold' : 'fill-[#3A3630]'
                      }`}
                    >
                      {pt.x}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>

      {/* Editorial Reading & Archival Source */}
      {callout && (
        <div className="mt-4 pt-3.5 border-t border-[#D7CFC0] text-xs sm:text-sm text-[#161513] leading-relaxed">
          <span className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#8B1E1E] mr-2">
            Annotation:
          </span>
          {callout}
        </div>
      )}
      <figcaption className="mt-2 text-xs text-[#686256] font-serif italic">{config.sourceNote}</figcaption>
    </figure>
  );
};
