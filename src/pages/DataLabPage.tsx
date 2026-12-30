import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Download, ImageDown, Pause, Play, RotateCcw } from 'lucide-react';
import {
  ALL_LAB_COUNTRIES,
  DATA_LAB_PANEL,
  LAB_VARIABLES,
  LAB_YEARS,
  LabRegion,
  LabSector,
  LabVariableKey,
} from '../data/dataLab';
import { LabScatterChart } from '../components/charts/LabScatterChart';
import { LabTimeSeriesChart } from '../components/charts/LabTimeSeriesChart';
import { GlobalFlowGlobe } from '../components/charts/GlobalFlowGlobe';
import { MultiSourceComparisonSuite } from '../components/charts/MultiSourceComparisonSuite';
import { computeRegression, downloadCsv, mean, median } from '../utils/stats';
import { downloadSvgElement } from '../utils/citations';

type LabChartMode = 'globe' | 'scatter' | 'timeseries' | 'ranking' | 'table';

interface LabPreset {
  id: string;
  label: string;
  x: LabVariableKey;
  y: LabVariableKey;
  mode: LabChartMode;
  pins: string[];
}

const LAB_PRESETS: LabPreset[] = [
  {
    id: 'wealth-inequality',
    label: 'Wealth vs. Inequality',
    x: 'gdpPerCapita',
    y: 'gini',
    mode: 'scatter',
    pins: ['United States', 'Germany', 'Japan', 'Brazil'],
  },
  {
    id: 'rnd-wages',
    label: 'R&D vs. Real Wages',
    x: 'rndShare',
    y: 'realWageIndex',
    mode: 'scatter',
    pins: ['South Korea', 'United States', 'Germany', 'Italy'],
  },
  {
    id: 'debt-housing',
    label: 'Household Debt vs. Housing',
    x: 'householdDebt',
    y: 'housingIndex',
    mode: 'scatter',
    pins: ['Canada', 'Australia', 'Japan', 'Netherlands'],
  },
];

const REGIONS: LabRegion[] = ['All Regions', 'Europe', 'North America', 'Asia-Pacific', 'Latin America'];
const SECTORS: LabSector[] = [
  'All Profiles',
  'Services & Finance',
  'Advanced Manufacturing',
  'Technology & Export',
  'Resources & Mixed',
];

export const DataLabPage: React.FC = () => {
  const chartWrapRef = useRef<HTMLDivElement | null>(null);
  const [chartMode, setChartMode] = useState<LabChartMode>('globe');
  const [xKey, setXKey] = useState<LabVariableKey>('gdpPerCapita');
  const [yKey, setYKey] = useState<LabVariableKey>('gini');
  const [region, setRegion] = useState<LabRegion>('All Regions');
  const [sector, setSector] = useState<LabSector>('All Profiles');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [yearMin, setYearMin] = useState<number>(2000);
  const [yearMax, setYearMax] = useState<number>(2024);
  const [showTrendline, setShowTrendline] = useState<boolean>(true);
  const [pinnedCountries, setPinnedCountries] = useState<string[]>(['United States', 'Germany', 'Japan', 'Canada']);
  const [tableSearch, setTableSearch] = useState<string>('');
  const [sortCol, setSortCol] = useState<LabVariableKey | 'country'>('gdpPerCapita');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Animated timeline playback stepping through LAB_YEARS
  useEffect(() => {
    if (!isPlaying) return;
    if (chartMode === 'timeseries') {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setSelectedYear((prev) => {
        const idx = (LAB_YEARS as readonly number[]).indexOf(prev);
        const nextIdx = (idx + 1) % LAB_YEARS.length;
        return LAB_YEARS[nextIdx];
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlaying, chartMode]);

  const xVar = LAB_VARIABLES.find((v) => v.key === xKey) ?? LAB_VARIABLES[0];
  const yVar = LAB_VARIABLES.find((v) => v.key === yKey) ?? LAB_VARIABLES[1];

  const crossSectionRecords = useMemo(() => {
    return DATA_LAB_PANEL.filter((r) => {
      if (r.year !== selectedYear) return false;
      if (region !== 'All Regions' && r.region !== region) return false;
      if (sector !== 'All Profiles' && r.sectorProfile !== sector) return false;
      return true;
    });
  }, [selectedYear, region, sector]);

  const regression = useMemo(() => {
    return computeRegression(
      crossSectionRecords.map((r) => ({ x: r[xKey], y: r[yKey] }))
    );
  }, [crossSectionRecords, xKey, yKey]);

  const residualOutliers = useMemo(() => {
    if (regression.n < 4 || xKey === yKey) return { above: [], below: [] };
    const scored = crossSectionRecords.map((rec) => {
      const predicted = regression.intercept + regression.slope * rec[xKey];
      const residual = rec[yKey] - predicted;
      return { rec, residual };
    });
    const above = [...scored].sort((a, b) => b.residual - a.residual).slice(0, 2);
    const below = [...scored].sort((a, b) => a.residual - b.residual).slice(0, 2);
    return { above, below };
  }, [crossSectionRecords, regression, xKey, yKey]);

  const rankedRecords = useMemo(() => {
    return [...crossSectionRecords].sort((a, b) => b[yKey] - a[yKey]);
  }, [crossSectionRecords, yKey]);

  const sortedTableRecords = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    const base = q
      ? crossSectionRecords.filter(
          (r) =>
            r.country.toLowerCase().includes(q) ||
            r.region.toLowerCase().includes(q) ||
            r.sectorProfile.toLowerCase().includes(q)
        )
      : crossSectionRecords;

    return [...base].sort((a, b) => {
      if (sortCol === 'country') {
        return sortDir === 'asc'
          ? a.country.localeCompare(b.country)
          : b.country.localeCompare(a.country);
      }
      return sortDir === 'asc' ? a[sortCol] - b[sortCol] : b[sortCol] - a[sortCol];
    });
  }, [crossSectionRecords, tableSearch, sortCol, sortDir]);

  const togglePin = (country: string) => {
    setPinnedCountries((prev) => {
      if (prev.includes(country)) return prev.filter((c) => c !== country);
      if (prev.length >= 4) return [...prev.slice(1), country];
      return [...prev, country];
    });
  };

  const toggleSort = (col: LabVariableKey | 'country') => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'country' ? 'asc' : 'desc');
    }
  };

  const resetLab = () => {
    setIsPlaying(false);
    setXKey('gdpPerCapita');
    setYKey('gini');
    setRegion('All Regions');
    setSector('All Profiles');
    setSelectedYear(2024);
    setYearMin(2000);
    setYearMax(2024);
    setPinnedCountries(['United States', 'Germany', 'Japan', 'Canada']);
    setTableSearch('');
  };

  const applyPreset = (preset: LabPreset) => {
    setIsPlaying(false);
    setXKey(preset.x);
    setYKey(preset.y);
    setChartMode(preset.mode);
    setRegion('All Regions');
    setSector('All Profiles');
    setPinnedCountries(preset.pins);
    setShowTrendline(true);
  };

  const handleExportSvg = () => {
    const svgEl = chartWrapRef.current?.querySelector('svg') ?? null;
    if (svgEl) {
      downloadSvgElement(svgEl, `undercurrent_datalab_${xKey}_${yKey}_${selectedYear}.svg`);
    }
  };

  const exportCurrentCsv = () => {
    const headers = [
      'Country',
      'Code',
      'Region',
      'Sector_Profile',
      'Year',
      ...LAB_VARIABLES.map((v) => v.shortLabel),
    ];
    const rows = crossSectionRecords.map((r) => [
      r.country,
      r.code,
      r.region,
      r.sectorProfile,
      r.year,
      ...LAB_VARIABLES.map((v) => r[v.key]),
    ]);
    downloadCsv(
      `undercurrent_datalab_${selectedYear}.csv`,
      headers,
      rows,
      'THE UNDERCURRENT Data Lab — Harmonized Public Benchmark Panel (OECD / World Bank / BIS / ILO)'
    );
  };

  // Dynamic editorial explanation based on live correlation & view
  const interpretation = useMemo(() => {
    if (crossSectionRecords.length < 3) {
      return 'Fewer than three economies match the current region and industry filter. Widen your filters to compute a meaningful cross-sectional relationship.';
    }
    const r = regression.r;
    const absR = Math.abs(r);
    const strength =
      absR >= 0.7 ? 'strong' : absR >= 0.4 ? 'moderate' : absR >= 0.2 ? 'weak' : 'negligible';
    const dir = r >= 0 ? 'positive' : 'negative';

    if (chartMode === 'scatter') {
      return `Across ${regression.n} filtered economies in ${selectedYear}, ${xVar.shortLabel} and ${yVar.shortLabel} exhibit a ${strength} ${dir} linear association (r = ${r.toFixed(
        2
      )}, R² = ${(regression.rSquared * 100).toFixed(
        1
      )}%). Cross-sectional correlation captures institutional co-movement rather than direct causation — inspect individual outliers by clicking points to pin their 24-year trajectories.`;
    }
    if (chartMode === 'timeseries') {
      return `Comparing longitudinal trajectories of ${yVar.label} from ${yearMin} to ${yearMax} across ${pinnedCountries.join(
        ', '
      )}. Watching divergence over time reveals structural regime shifts hidden inside single-year snapshots.`;
    }
    const vals = crossSectionRecords.map((rec) => rec[yKey]);
    return `In ${selectedYear}, ${yVar.label} spans from ${yVar.format(
      Math.min(...vals)
    )} to ${yVar.format(Math.max(...vals))} across ${vals.length} economies, with a mean of ${yVar.format(
      mean(vals)
    )} and a median of ${yVar.format(median(vals))}.`;
  }, [
    crossSectionRecords,
    regression,
    chartMode,
    selectedYear,
    xVar,
    yVar,
    yearMin,
    yearMax,
    pinnedCountries,
    yKey,
  ]);

  const maxRankVal = Math.max(...rankedRecords.map((r) => r[yKey]), 1);

  return (
    <div
      className="min-h-[calc(100vh-3.5rem)]"
      style={{
        backgroundColor: '#E9ECE9',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(22,21,19,0.035) 0px, rgba(22,21,19,0.035) 1px, transparent 1px, transparent 28px), repeating-linear-gradient(90deg, rgba(22,21,19,0.035) 0px, rgba(22,21,19,0.035) 1px, transparent 1px, transparent 28px)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
      {/* Lab Masthead */}
      <header className="pb-6 border-b-2 border-[#161513] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="font-condensed uppercase tracking-[0.18em] text-xs font-semibold text-[#4A5440]">
            Quantitative Research Bench · Harmonized Public Benchmarks (2000–2024)
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#161513] leading-none mt-2">
            The Data Lab
          </h1>
          <p className="mt-3 text-[15px] text-[#3D3A34] max-w-2xl leading-relaxed">
            Interrogate twenty advanced and emerging economies directly. Pair variables, isolate regions or industrial structures, compute live regressions, and compare national trajectories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetLab}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border border-[#161513] text-[#161513] hover:bg-[#EAE4D5] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Workbench</span>
          </button>
          <button
            type="button"
            onClick={exportCurrentCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold bg-[#161513] text-[#F4F0E6] hover:bg-[#8B2323] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({crossSectionRecords.length})</span>
          </button>
        </div>
      </header>

      {/* Analytical View Switcher + Guided Research Presets + Control Bench */}
      <section className="py-6 border-b border-[#C2B9A5] space-y-5">
        {/* Guided Presets */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#686256] mr-1">
            Guided Inquiries:
          </span>
          {LAB_PRESETS.map((preset) => {
            const isActive = xKey === preset.x && yKey === preset.y && chartMode === preset.mode;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-3 py-1 font-condensed uppercase tracking-[0.12em] text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#8B1E1E] border-[#8B1E1E] text-[#FAF7F0]'
                    : 'bg-[#FAF7F0] border-[#C2B9A5] text-[#3A3630] hover:border-[#161513] hover:text-[#161513]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap border border-[#0A0A0A] bg-[#F7F2E8] p-0.5 gap-0.5">
            {(
              [
                { id: 'globe', label: 'Global Flow Globe' },
                { id: 'scatter', label: 'Scatter & Correlation' },
                { id: 'timeseries', label: 'Time-Series Trends' },
                { id: 'ranking', label: 'Ranked Comparison' },
                { id: 'table', label: 'Data Table' },
              ] as { id: LabChartMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setChartMode(tab.id);
                  if (tab.id === 'timeseries' || tab.id === 'globe') setIsPlaying(false);
                }}
                className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  chartMode === tab.id
                    ? tab.id === 'globe'
                      ? 'bg-[#B80F18] text-[#EDE6D6]'
                      : 'bg-[#0A0A0A] text-[#EDE6D6]'
                    : 'text-[#322E29] hover:text-[#0A0A0A] hover:bg-[#DDD3BE]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {chartMode === 'scatter' && (
              <label className="inline-flex items-center gap-2 text-xs font-mono text-[#161513] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTrendline}
                  onChange={(e) => setShowTrendline(e.target.checked)}
                  className="accent-[#8B1E1E] w-3.5 h-3.5"
                />
                <span>OLS Trendline &amp; Residuals</span>
              </label>
            )}
            {(chartMode === 'scatter' || chartMode === 'timeseries') && (
              <button
                type="button"
                onClick={handleExportSvg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10.5px] border border-[#C2B9A5] bg-[#FAF7F0] text-[#3A3630] hover:border-[#161513] hover:text-[#161513] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImageDown className="w-3.5 h-3.5 text-[#8B1E1E]" />
                <span>Export SVG</span>
              </button>
            )}
          </div>
        </div>

        {/* Variable & Filter Selector Grid (hidden in Global Flow Globe mode) */}
        {chartMode !== 'globe' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 bg-[#DDD3BE]/75 border border-[#C2B49A] p-4">
          {chartMode === 'scatter' && (
            <div>
              <label htmlFor="lab-x-var" className="block font-mono text-[11px] text-[#716C65] mb-1">
                Horizontal Axis (X)
              </label>
              <select
                id="lab-x-var"
                value={xKey}
                onChange={(e) => setXKey(e.target.value as LabVariableKey)}
                className="w-full bg-[#FAF8F2] border border-[#D6D2C9] px-2.5 py-2 text-xs text-[#141312] outline-none focus:border-[#141312]"
              >
                {LAB_VARIABLES.map((v) => (
                  <option key={v.key} value={v.key}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="lab-y-var" className="block font-mono text-[11px] text-[#716C65] mb-1">
              {chartMode === 'scatter' ? 'Vertical Axis (Y)' : 'Primary Indicator'}
            </label>
            <select
              id="lab-y-var"
              value={yKey}
              onChange={(e) => setYKey(e.target.value as LabVariableKey)}
              className="w-full bg-[#FAF8F2] border border-[#D6D2C9] px-2.5 py-2 text-xs text-[#141312] outline-none focus:border-[#141312]"
            >
              {LAB_VARIABLES.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lab-region" className="block font-mono text-[11px] text-[#716C65] mb-1">
              Region Filter
            </label>
            <select
              id="lab-region"
              value={region}
              onChange={(e) => setRegion(e.target.value as LabRegion)}
              className="w-full bg-[#FAF8F2] border border-[#D6D2C9] px-2.5 py-2 text-xs text-[#141312] outline-none focus:border-[#141312]"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lab-sector" className="block font-mono text-[11px] text-[#716C65] mb-1">
              Industrial Profile
            </label>
            <select
              id="lab-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value as LabSector)}
              className="w-full bg-[#FAF8F2] border border-[#D6D2C9] px-2.5 py-2 text-xs text-[#141312] outline-none focus:border-[#141312]"
            >
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {chartMode !== 'timeseries' ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="lab-year" className="font-mono text-[11px] text-[#686256]">
                  Year: <strong className="text-[#161513]">{selectedYear}</strong>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && selectedYear === 2024) setSelectedYear(2000);
                    setIsPlaying((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    isPlaying
                      ? 'bg-[#8B1E1E] text-[#FAF7F0]'
                      : 'bg-[#FAF7F0] border border-[#C2B9A5] text-[#161513] hover:border-[#161513]'
                  }`}
                  aria-label={isPlaying ? 'Pause year playback' : 'Play 2000 to 2024 timeline'}
                >
                  {isPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
              <div className="flex items-center gap-1 pt-1">
                {LAB_YEARS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setSelectedYear(yr);
                    }}
                    className={`flex-1 py-1.5 text-[11px] font-mono cursor-pointer transition-colors ${
                      selectedYear === yr
                        ? 'bg-[#161513] text-[#FAF7F0]'
                        : 'bg-[#FAF7F0] border border-[#C2B9A5] text-[#3A3630] hover:border-[#161513]'
                    }`}
                  >
                    {String(yr).slice(2)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="sm:col-span-2">
              <div className="font-mono text-[11px] text-[#716C65] mb-1">
                Time Window: <strong className="text-[#141312]">{yearMin} – {yearMax}</strong>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <select
                  aria-label="Start year"
                  value={yearMin}
                  onChange={(e) => setYearMin(Math.min(Number(e.target.value), yearMax - 5))}
                  className="bg-[#FAF8F2] border border-[#D6D2C9] px-2 py-1.5 text-xs font-mono"
                >
                  {LAB_YEARS.slice(0, -1).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <span className="text-xs font-mono text-[#716C65]">to</span>
                <select
                  aria-label="End year"
                  value={yearMax}
                  onChange={(e) => setYearMax(Math.max(Number(e.target.value), yearMin + 5))}
                  className="bg-[#FAF8F2] border border-[#D6D2C9] px-2 py-1.5 text-xs font-mono"
                >
                  {LAB_YEARS.slice(1).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
        )}
      </section>

      {/* Full-Width Interactive Global Capital Globe when active */}
      {chartMode === 'globe' && (
        <section className="py-8 space-y-12">
          <GlobalFlowGlobe />
          <div className="border-t-2 border-[#0A0A0A] pt-4 -mx-4 sm:-mx-8">
            <MultiSourceComparisonSuite />
          </div>
        </section>
      )}

      {/* Main Workbench Canvas + Side Statistical Notebook */}
      {chartMode !== 'globe' && (
      <section className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div ref={chartWrapRef}>
            {chartMode === 'scatter' && (
              <LabScatterChart
                records={crossSectionRecords}
                xVar={xVar}
                yVar={yVar}
                regression={regression}
                pinnedCountries={pinnedCountries}
                onTogglePin={togglePin}
                showTrendline={showTrendline}
              />
            )}

            {chartMode === 'timeseries' && (
              <LabTimeSeriesChart
                panel={DATA_LAB_PANEL}
                variable={yVar}
                pinnedCountries={pinnedCountries}
                yearMin={yearMin}
                yearMax={yearMax}
              />
            )}
          </div>

          {chartMode === 'ranking' && (
            <div className="bg-[#FAF8F2] border border-[#D6D2C9] p-6">
              <div className="flex items-baseline justify-between pb-3 mb-4 border-b border-[#E5E2DA]">
                <h2 className="font-serif text-xl font-semibold text-[#141312]">
                  {yVar.label} — Cross-Country Ranking ({selectedYear})
                </h2>
                <span className="font-mono text-xs text-[#716C65]">n = {rankedRecords.length}</span>
              </div>
              <div className="space-y-2.5">
                {rankedRecords.map((rec, idx) => {
                  const pct = Math.max(2, (rec[yKey] / maxRankVal) * 100);
                  const isPinned = pinnedCountries.includes(rec.country);
                  return (
                    <button
                      key={rec.code}
                      type="button"
                      onClick={() => togglePin(rec.country)}
                      className="w-full text-left grid grid-cols-12 items-center gap-3 py-1 hover:bg-[#F9F8F5] cursor-pointer"
                    >
                      <span className="col-span-4 sm:col-span-3 text-xs font-medium text-[#141312] truncate">
                        <span className="font-mono text-[#716C65] mr-2 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {rec.country}
                      </span>
                      <div className="col-span-6 sm:col-span-7 h-4 bg-[#EAE4D5] relative">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full transition-all duration-200 ${
                            isPinned ? 'bg-[#8B2323]' : 'bg-[#141312]'
                          }`}
                        />
                      </div>
                      <span className="col-span-2 text-right font-mono text-xs tabular-nums text-[#141312]">
                        {yVar.format(rec[yKey])}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {chartMode === 'table' && (
            <div className="bg-[#FAF8F2] border border-[#D6D2C9]">
              <div className="p-4 border-b border-[#E5E2DA] flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Filter countries, regions, or industrial profiles..."
                  className="border border-[#D6D2C9] px-3 py-1.5 text-xs w-full sm:w-72 outline-none focus:border-[#141312]"
                />
                <span className="font-mono text-xs text-[#716C65]">
                  Click column headers to sort · Showing {sortedTableRecords.length} economies ({selectedYear})
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#141312] bg-[#F9F8F5] font-mono text-[#716C65]">
                      <th className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => toggleSort('country')}
                          className="inline-flex items-center gap-1 hover:text-[#141312] cursor-pointer"
                        >
                          <span>Economy</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      {LAB_VARIABLES.slice(0, 6).map((v) => (
                        <th key={v.key} className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleSort(v.key)}
                            className="inline-flex items-center gap-1 hover:text-[#141312] cursor-pointer"
                          >
                            <span>{v.shortLabel}</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DA] font-mono tabular-nums">
                    {sortedTableRecords.map((rec) => {
                      const isPinned = pinnedCountries.includes(rec.country);
                      return (
                        <tr
                          key={rec.code}
                          onClick={() => togglePin(rec.country)}
                          className={`cursor-pointer transition-colors ${
                            isPinned ? 'bg-[#F7ECEC]/60' : 'hover:bg-[#F9F8F5]'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-sans font-medium text-[#141312] whitespace-nowrap">
                            {rec.country}
                            <span className="ml-2 font-mono text-[10px] text-[#716C65]">{rec.region}</span>
                          </td>
                          {LAB_VARIABLES.slice(0, 6).map((v) => (
                            <td key={v.key} className="py-2.5 px-3 text-right text-[#141312]">
                              {v.format(rec[v.key])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Dynamic Analytical Interpretation Strip */}
          <div className="bg-[#E4DCCB]/65 border-l-2 border-l-[#8B1E1E] p-5">
            <div className="font-mono text-[11px] text-[#8B1E1E] uppercase tracking-wider mb-1.5 font-semibold">
              What This View Reveals
            </div>
            <p className="text-sm text-[#161513] leading-relaxed">{interpretation}</p>
            <p className="text-xs text-[#686256] font-serif italic mt-2">
              Data note: Harmonized public macroeconomic benchmarks compiled from OECD, World Bank WDI, BIS, and ILO reference series (2000–2024). Intermediate 5-year intervals incorporate deterministic smoothing where national series use biennial surveys.
            </p>
          </div>
        </div>

        {/* Right Sidebench: Live Regression Output, Residual Outliers & Country Comparison Tray */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Statistical Readout */}
          <div className="bg-[#FAF7F0] border-t-2 border-t-[#161513] shadow-[0_18px_42px_-26px_rgba(22,21,19,0.24)] ring-1 ring-[#161513]/8 p-5">
            <div className="font-mono text-[11px] text-[#686256] uppercase tracking-wider pb-2 border-b border-[#D7CFC0]">
              Cross-Sectional Statistics ({selectedYear})
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 font-mono tabular-nums">
              <div>
                <div className="text-[11px] text-[#686256]">Pearson r</div>
                <div className="text-2xl font-semibold text-[#161513] mt-0.5">
                  {regression.n >= 2 ? regression.r.toFixed(2) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#686256]">R² Explained</div>
                <div className="text-2xl font-semibold text-[#8B1E1E] mt-0.5">
                  {regression.n >= 2 ? `${(regression.rSquared * 100).toFixed(1)}%` : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#686256]">OLS Slope (β)</div>
                <div className="text-base font-medium text-[#161513] mt-0.5">
                  {regression.n >= 2 ? regression.slope.toFixed(3) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#686256]">Sample Size</div>
                <div className="text-base font-medium text-[#161513] mt-0.5">n = {regression.n}</div>
              </div>
            </div>
          </div>

          {/* OLS Residual Outliers (Notable Deviations from Trend) */}
          {chartMode === 'scatter' && residualOutliers.above.length > 0 && (
            <div className="bg-[#FAF7F0] border-t-2 border-t-[#8B1E1E] shadow-[0_14px_34px_-24px_rgba(22,21,19,0.22)] ring-1 ring-[#161513]/8 p-5 space-y-3">
              <div className="font-mono text-[10.5px] text-[#8B1E1E] uppercase tracking-wider font-semibold">
                Notable OLS Outliers ({selectedYear})
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div>
                  <div className="font-condensed uppercase tracking-[0.12em] text-[10.5px] font-semibold text-[#686256] mb-1">
                    Above Trend Line
                  </div>
                  <div className="space-y-1">
                    {residualOutliers.above.map(({ rec, residual }) => (
                      <button
                        key={`ab-${rec.code}`}
                        type="button"
                        onClick={() => togglePin(rec.country)}
                        className="group w-full flex items-center justify-between px-2.5 py-1.5 bg-[#EFE9DC]/80 hover:bg-[#161513] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                      >
                        <span className="font-medium">{rec.country}</span>
                        <span className="font-mono text-[11px] tabular-nums text-[#8B1E1E] group-hover:text-[#E6A3A3]">
                          +{residual.toFixed(1)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-1">
                  <div className="font-condensed uppercase tracking-[0.12em] text-[10.5px] font-semibold text-[#686256] mb-1">
                    Below Trend Line
                  </div>
                  <div className="space-y-1">
                    {residualOutliers.below.map(({ rec, residual }) => (
                      <button
                        key={`bl-${rec.code}`}
                        type="button"
                        onClick={() => togglePin(rec.country)}
                        className="group w-full flex items-center justify-between px-2.5 py-1.5 bg-[#EFE9DC]/80 hover:bg-[#161513] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                      >
                        <span className="font-medium">{rec.country}</span>
                        <span className="font-mono text-[11px] tabular-nums text-[#434E39] group-hover:text-[#B8C4AA]">
                          {residual.toFixed(1)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Country Comparison Selector (up to 4) */}
          <div className="bg-[#FAF7F0] shadow-[0_14px_34px_-24px_rgba(22,21,19,0.22)] ring-1 ring-[#161513]/8 p-5 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#D7CFC0] pb-2">
              <div className="font-mono text-[11px] text-[#686256] uppercase tracking-wider">
                Pinned Comparison ({pinnedCountries.length}/4)
              </div>
              {pinnedCountries.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPinnedCountries([])}
                  className="text-[11px] font-mono text-[#8B1E1E] hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ALL_LAB_COUNTRIES.map((country) => {
                const pinned = pinnedCountries.includes(country);
                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => togglePin(country)}
                    className={`px-2 py-1 text-[11px] font-mono transition-colors cursor-pointer ${
                      pinned
                        ? 'bg-[#8B1E1E] text-[#FAF7F0]'
                        : 'bg-[#EFE9DC]/70 border border-[#D7CFC0] text-[#3A3630] hover:border-[#161513]'
                    }`}
                  >
                    {country}
                  </button>
                );
              })}
            </div>

            {pinnedCountries.length > 0 && (
              <div className="pt-3 border-t border-[#D7CFC0] space-y-2">
                <div className="font-mono text-[11px] text-[#686256]">
                  {selectedYear} Comparison ({xVar.shortLabel} / {yVar.shortLabel})
                </div>
                <div className="divide-y divide-[#D7CFC0] text-xs font-mono tabular-nums">
                  {pinnedCountries.map((c) => {
                    const row = DATA_LAB_PANEL.find((r) => r.country === c && r.year === selectedYear);
                    if (!row) return null;
                    return (
                      <div key={c} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-sans font-medium text-[#161513]">{c}</span>
                        <span className="text-[#3A3630]">
                          {xVar.format(row[xKey])} · <strong className="text-[#8B1E1E]">{yVar.format(row[yKey])}</strong>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Indicator Definitions */}
          <div className="border-t border-[#141312] pt-4 space-y-3 text-xs">
            <div className="font-mono text-[11px] text-[#716C65] uppercase tracking-wider">
              Active Variable Definitions
            </div>
            <div>
              <div className="font-medium text-[#141312]">{xVar.label}</div>
              <p className="text-[#44403C] mt-0.5 leading-relaxed">{xVar.description}</p>
              <div className="font-mono text-[10px] text-[#716C65] mt-0.5">Source: {xVar.source}</div>
            </div>
            {yVar.key !== xVar.key && (
              <div className="pt-2 border-t border-[#E5E2DA]">
                <div className="font-medium text-[#141312]">{yVar.label}</div>
                <p className="text-[#44403C] mt-0.5 leading-relaxed">{yVar.description}</p>
                <div className="font-mono text-[10px] text-[#716C65] mt-0.5">Source: {yVar.source}</div>
              </div>
            )}
          </div>
        </aside>
      </section>
      )}
      </div>
    </div>
  );
};
