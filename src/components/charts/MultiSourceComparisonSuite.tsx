import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';

interface MultiSourceCountry {
  code: string;
  country: string;
  wbGdp2024T: number; // World Bank WDI 2024 Nominal USD Trillions
  wbGdpCap2024: number; // World Bank WDI 2024 Current USD
  imfPppCap2024: number; // IMF WEO 2024 Int'l $ PPP
  paperGini: number; // Revised Paper Table
  wbGiniLatest: number; // World Bank PIP midpoint / latest reported
  oecdGiniDisposable: number; // OECD IDD / Partner benchmark (×100)
  giniBasis: 'Income' | 'Consumption';
  giniYearNote: string;
  widTop10Inc: number;
  widBot50Inc: number;
  widTop10Wealth: number;
  paperTop10Wealth: number;
  sourceNote: string;
}

const MULTI_SOURCE_DATA: MultiSourceCountry[] = [
  {
    code: 'SE',
    country: 'Sweden',
    wbGdp2024T: 0.605,
    wbGdpCap2024: 57500,
    imfPppCap2024: 72334,
    paperGini: 29.3,
    wbGiniLatest: 29.3,
    oecdGiniDisposable: 28.5,
    giniBasis: 'Income',
    giniYearNote: '2023 (Income, registry/LIS)',
    widTop10Inc: 28.6,
    widBot50Inc: 25.4,
    widTop10Wealth: 68.2,
    paperTop10Wealth: 68.2,
    sourceNote: 'WB WDI/PIP 2023–24; OECD IDD (~0.28–0.29); IMF WEO 2024 PPP; WID.world.',
  },
  {
    code: 'US',
    country: 'United States',
    wbGdp2024T: 29.38,
    wbGdpCap2024: 86417,
    imfPppCap2024: 86417,
    paperGini: 41.8,
    wbGiniLatest: 41.8,
    oecdGiniDisposable: 39.5,
    giniBasis: 'Income',
    giniYearNote: '2023 (Income, Census/LIS)',
    widTop10Inc: 46.8,
    widBot50Inc: 13.4,
    widTop10Wealth: 70.0,
    paperTop10Wealth: 69.5,
    sourceNote: 'WB WDI/PIP 2023–24; OECD IDD (~0.39–0.40); IMF WEO 2024; WID.world.',
  },
  {
    code: 'CN',
    country: 'China',
    wbGdp2024T: 18.93,
    wbGdpCap2024: 13441,
    imfPppCap2024: 27189,
    paperGini: 36.0,
    wbGiniLatest: 35.7,
    oecdGiniDisposable: 36.0,
    giniBasis: 'Income',
    giniYearNote: 'Recent survey (Income)',
    widTop10Inc: 43.0,
    widBot50Inc: 15.0,
    widTop10Wealth: 68.0,
    paperTop10Wealth: 68.0,
    sourceNote: 'WB WDI 2024; WB PIP (~35.7–36.0); IMF WEO ICP-2021 PPP; WID.world (~43% top 10).',
  },
  {
    code: 'BR',
    country: 'Brazil',
    wbGdp2024T: 2.19,
    wbGdpCap2024: 10282,
    imfPppCap2024: 22343,
    paperGini: 50.3,
    wbGiniLatest: 51.6,
    oecdGiniDisposable: 50.0,
    giniBasis: 'Income',
    giniYearNote: '2023 (51.6) / 2024 (50.3)',
    widTop10Inc: 59.1,
    widBot50Inc: 9.3,
    widTop10Wealth: 70.1,
    paperTop10Wealth: 71.9,
    sourceNote: 'WB WDI 2024; WB PIP (51.6 in 2023, 50.3 in 2024); OECD (~0.48–0.52); WID.world.',
  },
  {
    code: 'ZA',
    country: 'South Africa',
    wbGdp2024T: 0.401,
    wbGdpCap2024: 6600,
    imfPppCap2024: 15750,
    paperGini: 54.1,
    wbGiniLatest: 54.1,
    oecdGiniDisposable: 61.5,
    giniBasis: 'Consumption',
    giniYearNote: 'Recent IES (Consumption); older WB 63.0',
    widTop10Inc: 66.3,
    widBot50Inc: 5.6,
    widTop10Wealth: 85.7,
    paperTop10Wealth: 85.7,
    sourceNote: 'WB WDI 2024; recent IES (54.1 consumption); OECD/historic WB (60–63); WID.world.',
  },
  {
    code: 'IN',
    country: 'India',
    wbGdp2024T: 3.76,
    wbGdpCap2024: 2591,
    imfPppCap2024: 10807,
    paperGini: 25.5,
    wbGiniLatest: 25.5,
    oecdGiniDisposable: 25.5,
    giniBasis: 'Consumption',
    giniYearNote: '2022–23 HCES (Consumption)',
    widTop10Inc: 58.0,
    widBot50Inc: 15.0,
    widTop10Wealth: 65.0,
    paperTop10Wealth: 65.0,
    sourceNote: 'WB WDI 2024; HCES 2022–23 (25.5 consumption); IMF WEO PPP; WID.world (2024 update).',
  },
];

const SOURCE_REGISTRY = [
  {
    id: 'wb',
    name: 'World Bank — WDI & Poverty and Inequality Platform (PIP)',
    scope: 'Nominal GDP, GDP per capita (Current USD, 2024), Gini Index & Basis',
    url: 'https://data.worldbank.org/indicator/SI.POV.GINI',
    basisNote: 'Clearly flags whether each Gini uses household income or consumption expenditure.',
  },
  {
    id: 'imf',
    name: 'International Monetary Fund — World Economic Outlook (WEO)',
    scope: 'GDP per capita (PPP, 2024 international dollars, ICP 2021 benchmark)',
    url: 'https://www.imf.org/en/Publications/WEO',
    basisNote: 'Adjusts for local price levels to reflect real domestic purchasing power.',
  },
  {
    id: 'wid',
    name: 'World Inequality Database (WID.world — Paris School of Economics)',
    scope: 'Top 10% income share, Bottom 50% income share, Top 10% net personal wealth share',
    url: 'https://wid.world/data/',
    basisNote: 'Combines household surveys, tax records, and national accounts to capture top-tail concentration.',
  },
  {
    id: 'oecd',
    name: 'OECD — Income Distribution Database (IDD)',
    scope: 'Disposable-income Gini coefficient (after taxes & cash transfers, 0–1 scaled ×100)',
    url: 'https://www.oecd.org/en/data/datasets/income-and-wealth-distribution-database.html',
    basisNote: 'Measures post-redistribution inequality; partner-country figures drawn from harmonized national sources.',
  },
  {
    id: 'fred',
    name: 'U.S. Bureau of Labor Statistics (BLS) via St. Louis FRED',
    scope: 'Productivity (OPHNFB), Real Compensation (COMPRNFB), Labour Share (PRS85006173)',
    url: 'https://fred.stlouisfed.org/',
    basisNote: 'Primary benchmark series supporting companion productivity and factor-share investigations.',
  },
];

export const MultiSourceComparisonSuite: React.FC = () => {
  const [hoveredCode, setHoveredCode] = useState<string | null>('US');
  const [activeGraph, setActiveGraph] = useState<'all' | 'gdp' | 'scatter' | 'shares' | 'gini'>('all');

  const activeCountry = useMemo(
    () => MULTI_SOURCE_DATA.find((c) => c.code === hoveredCode) ?? MULTI_SOURCE_DATA[1],
    [hoveredCode]
  );

  // Compute simple OLS trendline for Scatterplot (IMF PPP GDP/cap vs World Bank Gini)
  const scatterReg = useMemo(() => {
    const xs = MULTI_SOURCE_DATA.map((d) => d.imfPppCap2024);
    const ys = MULTI_SOURCE_DATA.map((d) => d.wbGiniLatest);
    const n = xs.length;
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;
    const num = xs.reduce((acc, x, i) => acc + (x - meanX) * (ys[i] - meanY), 0);
    const den = xs.reduce((acc, x) => acc + (x - meanX) ** 2, 0);
    const slope = den === 0 ? 0 : num / den;
    const intercept = meanY - slope * meanX;
    const ssTot = ys.reduce((acc, y) => acc + (y - meanY) ** 2, 0);
    const ssRes = ys.reduce((acc, y, i) => acc + (y - (slope * xs[i] + intercept)) ** 2, 0);
    const r2 = ssTot === 0 ? 0 : Math.max(0, 1 - ssRes / ssTot);
    return { slope, intercept, r2 };
  }, []);

  // Scatter SVG geometry
  const scW = 620;
  const scH = 310;
  const padL = 56;
  const padR = 28;
  const padT = 26;
  const padB = 46;
  const xMap = (v: number) => padL + (v / 95000) * (scW - padL - padR);
  const yMap = (v: number) => scH - padB - ((v - 20) / 48) * (scH - padT - padB);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      {/* Header & Graph Filter Tabs */}
      <div className="border-b-2 border-[#0A0A0A] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#B80F18] font-bold">
            Multi-Source Cross-Verification · 4 Institutional Databases
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-tight mt-1">
            Visual Data Cross-Check: World Bank, IMF, OECD &amp; WID
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#322E29] max-w-3xl mt-2">
            No single statistic tells the whole story. Compare nominal output against cost-of-living-adjusted PPP, inspect income versus consumption Gini scores, and trace top-10% wealth across four independent agencies.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              { id: 'all', label: 'All 4 Graphs' },
              { id: 'gdp', label: 'Nominal vs PPP' },
              { id: 'scatter', label: 'GDP × Gini Scatter' },
              { id: 'shares', label: 'WID Shares' },
              { id: 'gini', label: 'Gini by Source' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveGraph(t.id)}
              className={`px-3 py-1.5 font-mono text-[10.5px] uppercase cursor-pointer transition-colors whitespace-nowrap ${
                activeGraph === t.id
                  ? 'bg-[#0A0A0A] text-[#FAF7F0] font-bold'
                  : 'bg-[#EDE6D6] border border-[#C2B49A] text-[#322E29] hover:border-[#0A0A0A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Selected Country Cross-Source Telemetry Strip */}
      <div className="bg-[#141210] text-[#EDE6D6] p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 border-l-4 border-l-[#B80F18] font-mono tabular-nums">
        <div className="col-span-2 sm:col-span-1">
          <div className="text-[9px] uppercase text-[#C99A2C]">Inspecting</div>
          <div className="font-condensed text-2xl font-bold text-[#FAF7F0]">{activeCountry.country}</div>
          <div className="text-[9px] text-[#C8B99A]">{activeCountry.giniBasis} Gini</div>
        </div>
        <div>
          <div className="text-[9px] uppercase text-[#9A9082]">WB Nominal / Cap</div>
          <div className="text-lg font-bold">${activeCountry.wbGdpCap2024.toLocaleString()}</div>
          <div className="text-[9px] text-[#9A9082]">2024 Current USD</div>
        </div>
        <div>
          <div className="text-[9px] uppercase text-[#9A9082]">IMF PPP / Cap</div>
          <div className="text-lg font-bold text-[#C99A2C]">${activeCountry.imfPppCap2024.toLocaleString()}</div>
          <div className="text-[9px] text-[#9A9082]">2024 Int’l $</div>
        </div>
        <div>
          <div className="text-[9px] uppercase text-[#9A9082]">WB / Paper Gini</div>
          <div className="text-lg font-bold text-[#E6A3A3]">{activeCountry.wbGiniLatest.toFixed(1)}</div>
          <div className="text-[9px] text-[#9A9082]">OECD: {activeCountry.oecdGiniDisposable.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-[9px] uppercase text-[#9A9082]">WID Top 10% Inc.</div>
          <div className="text-lg font-bold">{activeCountry.widTop10Inc}%</div>
          <div className="text-[9px] text-[#9A9082]">Bot 50%: {activeCountry.widBot50Inc}%</div>
        </div>
        <div>
          <div className="text-[9px] uppercase text-[#9A9082]">WID Top 10% Wealth</div>
          <div className="text-lg font-bold text-[#FAF7F0]">{activeCountry.widTop10Wealth}%</div>
          <div className="text-[9px] text-[#9A9082]">Paper: {activeCountry.paperTop10Wealth}%</div>
        </div>
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* GRAPH 1: Nominal (World Bank) vs PPP (IMF) GDP per Capita */}
        {(activeGraph === 'all' || activeGraph === 'gdp') && (
          <div className="archival-grid-bg bg-[#FBF7EE] border-t-2 border-t-[#0A0A0A] paper-stack-shadow p-6 space-y-5">
            <div className="border-b border-[#C2B49A] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                Figure A · World Bank WDI (2024) vs. IMF WEO (2024)
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#0A0A0A] mt-0.5">
                Nominal USD vs. Purchasing Power Parity (PPP)
              </h3>
              <p className="text-xs text-[#5F584D] mt-1">
                Cost-of-living adjustments lift China, Brazil, South Africa, and India sharply relative to market exchange rates.
              </p>
            </div>

            <div className="flex items-center gap-5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#141210] inline-block" /> World Bank Nominal USD
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#B80F18] inline-block" /> IMF PPP (Int’l $)
              </span>
            </div>

            <div className="space-y-4">
              {MULTI_SOURCE_DATA.map((d) => {
                const nomPct = (d.wbGdpCap2024 / 92000) * 100;
                const pppPct = (d.imfPppCap2024 / 92000) * 100;
                const active = hoveredCode === d.code;
                return (
                  <div
                    key={`ppp-${d.code}`}
                    onMouseEnter={() => setHoveredCode(d.code)}
                    onClick={() => setHoveredCode(d.code)}
                    className={`cursor-pointer p-2 -mx-2 transition-colors ${
                      active ? 'bg-[#EDE6D6]/90' : 'hover:bg-[#EDE6D6]/45'
                    }`}
                  >
                    <div className="flex justify-between font-mono text-[11px] tabular-nums mb-1">
                      <strong className="font-sans text-sm text-[#0A0A0A]">{d.country}</strong>
                      <span className="text-[#5F584D]">
                        ${d.wbGdpCap2024.toLocaleString()} → <strong className="text-[#B80F18]">${d.imfPppCap2024.toLocaleString()} PPP</strong>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2.5 bg-[#E2D8C3] overflow-hidden">
                        <div className="h-full bg-[#141210]" style={{ width: `${nomPct}%` }} />
                      </div>
                      <div className="h-2.5 bg-[#E2D8C3] overflow-hidden">
                        <div className="h-full bg-[#B80F18]" style={{ width: `${pppPct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="font-mono text-[9.5px] text-[#5F584D] border-t border-[#D7CCB6] pt-2.5">
              Sources: World Bank WDI (2024 current USD); IMF World Economic Outlook (2024 PPP int’l $, ICP-2021).
            </p>
          </div>
        )}

        {/* GRAPH 2: Interactive Cross-Source Scatterplot (PPP GDP/cap vs Gini + Basis Shapes) */}
        {(activeGraph === 'all' || activeGraph === 'scatter') && (
          <div className="archival-grid-bg bg-[#FBF7EE] border-t-2 border-t-[#0A0A0A] paper-stack-shadow p-6 space-y-4">
            <div className="border-b border-[#C2B49A] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                Figure B · Correlation Check (OLS R² = {scatterReg.r2.toFixed(2)})
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#0A0A0A] mt-0.5">
                IMF PPP Income per Capita vs. World Bank Gini
              </h3>
              <p className="text-xs text-[#5F584D] mt-1">
                Notice the near-flat regression slope: higher average income alone explains very little of measured inequality across these six economies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#141210] inline-block" /> Income-based Gini
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rotate-45 bg-[#B80F18] inline-block" /> Consumption-based Gini
              </span>
            </div>

            <svg viewBox={`0 0 ${scW} ${scH}`} className="w-full h-auto select-none">
              {/* Grid lines */}
              {[25, 35, 45, 55, 65].map((y) => (
                <g key={`yg-${y}`}>
                  <line
                    x1={padL}
                    x2={scW - padR}
                    y1={yMap(y)}
                    y2={yMap(y)}
                    stroke="#D7CCB6"
                    strokeDasharray="3 4"
                  />
                  <text x={padL - 8} y={yMap(y) + 4} textAnchor="end" className="font-mono text-[10px]" fill="#5F584D">
                    {y}
                  </text>
                </g>
              ))}
              {[0, 20000, 40000, 60000, 80000].map((x) => (
                <g key={`xg-${x}`}>
                  <line
                    x1={xMap(x)}
                    x2={xMap(x)}
                    y1={padT}
                    y2={scH - padB}
                    stroke="#E5DCCB"
                  />
                  <text x={xMap(x)} y={scH - padB + 18} textAnchor="middle" className="font-mono text-[10px]" fill="#5F584D">
                    ${x / 1000}k
                  </text>
                </g>
              ))}
              <text x={(scW + padL) / 2} y={scH - 8} textAnchor="middle" className="font-mono text-[9.5px]" fill="#322E29">
                IMF GDP per Capita, PPP (2024 Int’l $)
              </text>

              {/* OLS Trendline */}
              <line
                x1={xMap(5000)}
                y1={yMap(scatterReg.slope * 5000 + scatterReg.intercept)}
                x2={xMap(90000)}
                y2={yMap(scatterReg.slope * 90000 + scatterReg.intercept)}
                stroke="#8C6E2E"
                strokeWidth={1.6}
                strokeDasharray="6 5"
              />

              {/* Points */}
              {MULTI_SOURCE_DATA.map((d) => {
                const cx = xMap(d.imfPppCap2024);
                const cy = yMap(d.wbGiniLatest);
                const isActive = hoveredCode === d.code;
                return (
                  <g
                    key={`pt-${d.code}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredCode(d.code)}
                    onClick={() => setHoveredCode(d.code)}
                  >
                    {isActive && <circle cx={cx} cy={cy} r={14} fill="#B80F18" fillOpacity={0.16} />}
                    {d.giniBasis === 'Consumption' ? (
                      <polygon
                        points={`${cx},${cy - 8} ${cx + 8},${cy} ${cx},${cy + 8} ${cx - 8},${cy}`}
                        fill="#B80F18"
                        stroke="#FBF7EE"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <circle cx={cx} cy={cy} r={7} fill="#141210" stroke="#FBF7EE" strokeWidth={1.5} />
                    )}
                    <text
                      x={cx}
                      y={cy - 13}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-bold"
                      fill={isActive ? '#B80F18' : '#141210'}
                    >
                      {d.country}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="font-mono text-[9.5px] text-[#5F584D] border-t border-[#D7CCB6] pt-2.5">
              Caution: Small sample (n = 6). India (2022–23 HCES) and South Africa (recent IES) reflect consumption-based Gini scores, which compress relative to income Gini.
            </p>
          </div>
        )}

        {/* GRAPH 3: WID Income Split (Top 10 / Middle 40 / Bottom 50) + Wealth Dot Overlay */}
        {(activeGraph === 'all' || activeGraph === 'shares') && (
          <div className="archival-grid-bg bg-[#FBF7EE] border-t-2 border-t-[#0A0A0A] paper-stack-shadow p-6 space-y-5">
            <div className="border-b border-[#C2B49A] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                Figure C · World Inequality Database (WID.world)
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#0A0A0A] mt-0.5">
                Income Split (100% Bar) + Top-10% Wealth Marker
              </h3>
              <p className="text-xs text-[#5F584D] mt-1">
                In every country, the gold diamond (top-10% wealth share) sits far to the right of the crimson bar (top-10% income share).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#B80F18] inline-block" /> Top 10% Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#C8B99A] inline-block" /> Middle 40%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#4E5E66] inline-block" /> Bottom 50%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rotate-45 bg-[#C99A2C] border border-[#0A0A0A] inline-block" /> Top 10% Wealth
              </span>
            </div>

            <div className="space-y-4">
              {MULTI_SOURCE_DATA.map((d) => {
                const mid40 = Math.max(0, 100 - d.widTop10Inc - d.widBot50Inc);
                return (
                  <div
                    key={`wid-${d.code}`}
                    onMouseEnter={() => setHoveredCode(d.code)}
                    onClick={() => setHoveredCode(d.code)}
                    className="cursor-pointer space-y-1"
                  >
                    <div className="flex justify-between font-mono text-[11px] tabular-nums">
                      <strong className="font-sans text-sm text-[#0A0A0A]">{d.country}</strong>
                      <span className="text-[#5F584D]">
                        Top 10% Inc: <strong>{d.widTop10Inc}%</strong> · Wealth: <strong className="text-[#8C6E2E]">{d.widTop10Wealth}%</strong>
                      </span>
                    </div>
                    <div className="relative h-6 w-full flex border border-[#0A0A0A]/25">
                      <div className="h-full bg-[#B80F18]" style={{ width: `${d.widTop10Inc}%` }} />
                      <div className="h-full bg-[#C8B99A]" style={{ width: `${mid40}%` }} />
                      <div className="h-full bg-[#4E5E66]" style={{ width: `${d.widBot50Inc}%` }} />
                      {/* Wealth marker diamond */}
                      <div
                        title={`Top 10% Wealth: ${d.widTop10Wealth}%`}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#C99A2C] border-2 border-[#0A0A0A] shadow"
                        style={{ left: `${d.widTop10Wealth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="font-mono text-[9.5px] text-[#5F584D] border-t border-[#D7CCB6] pt-2.5">
              Source: World Inequality Database (WID.world), Paris School of Economics (pre-tax national income &amp; net personal wealth benchmarks). Note: China’s bottom-50% share (~15%) is approximate.
            </p>
          </div>
        )}

        {/* GRAPH 4: Cross-Agency Gini Reconciliation Dumbbell Chart */}
        {(activeGraph === 'all' || activeGraph === 'gini') && (
          <div className="archival-grid-bg bg-[#FBF7EE] border-t-2 border-t-[#0A0A0A] paper-stack-shadow p-6 space-y-5">
            <div className="border-b border-[#C2B49A] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                Figure D · Source Sensitivity Check
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#0A0A0A] mt-0.5">
                Gini Index Across Agencies (20 → 70 Scale)
              </h3>
              <p className="text-xs text-[#5F584D] mt-1">
                Horizontal spread shows how different survey definitions (disposable income vs. market vs. consumption) shift the same country’s Gini score.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#B80F18] inline-block" /> World Bank PIP / Paper
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#141210] inline-block" /> OECD IDD / Partner
              </span>
            </div>

            <div className="space-y-4">
              {MULTI_SOURCE_DATA.map((d) => {
                const wbPos = ((d.wbGiniLatest - 20) / 50) * 100;
                const oecdPos = ((d.oecdGiniDisposable - 20) / 50) * 100;
                const minP = Math.min(wbPos, oecdPos);
                const span = Math.abs(wbPos - oecdPos);
                return (
                  <div
                    key={`gb-${d.code}`}
                    onMouseEnter={() => setHoveredCode(d.code)}
                    onClick={() => setHoveredCode(d.code)}
                    className="cursor-pointer space-y-1.5"
                  >
                    <div className="flex justify-between font-mono text-[11px] tabular-nums">
                      <span className="font-sans text-sm font-semibold text-[#0A0A0A]">
                        {d.country}
                        <span className="ml-2 font-mono text-[9.5px] font-normal text-[#5F584D]">
                          ({d.giniBasis})
                        </span>
                      </span>
                      <span className="text-[#5F584D]">
                        WB {d.wbGiniLatest.toFixed(1)} · OECD {d.oecdGiniDisposable.toFixed(1)}
                      </span>
                    </div>
                    <div className="relative h-5 bg-[#EDE6D6] border border-[#D7CCB6]">
                      {/* connecting range bar */}
                      <div
                        className="absolute top-1/2 -translate-y-1/2 h-1 bg-[#8C6E2E]"
                        style={{ left: `${minP}%`, width: `${Math.max(0.8, span)}%` }}
                      />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#141210] border border-[#FBF7EE]"
                        style={{ left: `${oecdPos}%` }}
                      />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#B80F18] border border-[#FBF7EE]"
                        style={{ left: `${wbPos}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="flex justify-between font-mono text-[9.5px] text-[#5F584D] pt-1">
                <span>20 (Lower inequality)</span>
                <span>45</span>
                <span>70 (Extreme inequality)</span>
              </div>
            </div>
            <p className="font-mono text-[9.5px] text-[#5F584D] border-t border-[#D7CCB6] pt-2.5">
              Note: South Africa’s newer IES consumption release sits around 54.1, whereas older World Bank/OECD benchmarks sit between 60–63 — proving why release year &amp; survey basis must always be cited together.
            </p>
          </div>
        )}
      </div>

      {/* Verified Source Citations & Direct Institutional Links Table */}
      <div className="bg-[#FBF7EE] border-2 border-[#0A0A0A] paper-stack-shadow p-6 sm:p-8 space-y-5">
        <div className="border-b border-[#C2B49A] pb-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4A4E2E] font-bold">
            Primary Institutional Citations · Direct Source Registry
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0A0A0A] mt-0.5">
            Where Every Verified Benchmark Comes From
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SOURCE_REGISTRY.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#EDE6D6] border border-[#C2B49A] p-4 space-y-2 hover:border-[#B80F18] transition-colors flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <strong className="font-serif text-base font-semibold text-[#0A0A0A] leading-snug group-hover:text-[#B80F18]">
                    {src.name}
                  </strong>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#5F584D] group-hover:text-[#B80F18] mt-1" />
                </div>
                <p className="font-mono text-[10px] text-[#322E29] leading-relaxed">{src.scope}</p>
              </div>
              <p className="font-serif italic text-[12px] text-[#5F584D] border-t border-[#C2B49A] pt-2">
                {src.basisNote}
              </p>
            </a>
          ))}
        </div>

        <p className="font-serif italic text-xs text-[#5F584D] leading-relaxed">
          Data Verification Note: World Bank WDI (2024 current USD) and IMF WEO (2024 PPP int’l $) values are reported alongside approximate figures from your revised manuscript table so readers can compare nominal, PPP, and year-over-year revisions directly. All WID income/wealth shares reflect benchmark mid-2020s updates published by the World Inequality Lab.
        </p>
      </div>
    </section>
  );
};
