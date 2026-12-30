import React, { useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import * as d3 from 'd3';
import { ArchivePaper, SIX_ECONOMY_BENCHMARKS } from '../../data/archivePapers';

const FONT_MONO = '"IBM Plex Mono", monospace';
const INK = '#F0EBE1';
const MUTED = '#B8AFA0';
const SEAL = '#E2582B';
const SLATE = '#A69D8F';
const OLIVE = '#CFC6B6';

export interface GrowthChartSharedProps {
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}

/** Module 01 (Chart.js): 6-Economy Comparison + Interactive Gini Threshold Highlighter */
export const GrowthSixEconomyChart: React.FC<GrowthChartSharedProps> = ({
  selectedCountry,
  onSelectCountry,
}) => {
  const [metric, setMetric] = useState<'gdpPerCapita' | 'gini' | 'shares' | 'gdpTrillions'>('gini');
  const [giniThreshold, setGiniThreshold] = useState<number>(40);

  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  const activeRow = useMemo(
    () =>
      SIX_ECONOMY_BENCHMARKS.find((r) => r.country === selectedCountry) ??
      SIX_ECONOMY_BENCHMARKS[0],
    [selectedCountry]
  );

  useEffect(() => {
    const canvas = barCanvasRef.current;
    if (!canvas) return;
    if (barChartRef.current) barChartRef.current.destroy();

    const labels = SIX_ECONOMY_BENCHMARKS.map((d) =>
      d.country === 'India' && metric === 'gini' ? 'India*' : d.country
    );

    const datasets =
      metric === 'shares'
        ? [
            {
              label: 'Top 10% Income Share (%)',
              data: SIX_ECONOMY_BENCHMARKS.map((d) => d.top10IncomeShare),
              backgroundColor: SEAL,
              borderRadius: 0,
            },
            {
              label: 'Bottom 50% Income Share (%)',
              data: SIX_ECONOMY_BENCHMARKS.map((d) => d.bottom50IncomeShare ?? 0),
              backgroundColor: SLATE,
              borderRadius: 0,
            },
          ]
        : [
            {
              label:
                metric === 'gini'
                  ? 'Gini Index (0–100)'
                  : metric === 'gdpPerCapita'
                  ? 'GDP per Capita (approx. USD)'
                  : 'Total GDP (approx. USD trillions)',
              data: SIX_ECONOMY_BENCHMARKS.map((d) => d[metric]),
              backgroundColor: SIX_ECONOMY_BENCHMARKS.map((d) =>
                metric === 'gini' && d.gini >= giniThreshold ? SEAL : INK
              ),
              borderRadius: 0,
            },
          ];

    barChartRef.current = new Chart(canvas, {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        onClick: (_evt, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            onSelectCountry(SIX_ECONOMY_BENCHMARKS[idx].country);
          }
        },
        plugins: {
          legend: {
            display: metric === 'shares',
            labels: { color: INK, font: { family: FONT_MONO, size: 11 } },
          },
          tooltip: {
            backgroundColor: '#11100E',
            titleFont: { family: FONT_MONO, size: 11 },
            bodyFont: { family: FONT_MONO, size: 11 },
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const row = SIX_ECONOMY_BENCHMARKS[idx];
                if (metric === 'gini' && row.giniBasis === 'Consumption') {
                  return 'Caveat: Consumption-based Gini';
                }
                if (metric === 'shares' && row.bottom50IncomeShare === null) {
                  return 'Note: Bottom 50% not reported (shown as 0)';
                }
                return '';
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: INK, font: { family: FONT_MONO, size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(240,235,225,0.10)' },
            ticks: { color: MUTED, font: { family: FONT_MONO, size: 11 } },
          },
        },
      },
    });

    return () => {
      barChartRef.current?.destroy();
    };
  }, [metric, giniThreshold, onSelectCountry]);

  const flaggedCount = SIX_ECONOMY_BENCHMARKS.filter((d) => d.gini >= giniThreshold).length;

  return (
    <figure className="my-6 border border-[#4A433B] bg-[#181613] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3A342E] pb-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E2582B]">
            Figure 4.1 · Interactive Chart
          </div>
          <h4 className="font-condensed text-2xl sm:text-3xl font-bold uppercase text-[#F0EBE1] mt-1 tracking-[0.01em]">
            Six-Economy Comparison &amp; Inequality Threshold
          </h4>
          <p className="text-xs text-[#B8AFA0] mt-1">
            Click any bar to inspect country caveats. *India’s Gini (25.5) is consumption-based.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['gini', 'Gini Index'],
              ['gdpPerCapita', 'GDP / Capita'],
              ['gdpTrillions', 'Total GDP'],
              ['shares', 'Income Shares'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              className={`px-3 py-1.5 rounded-full font-mono text-[10.5px] uppercase cursor-pointer transition-colors border ${
                metric === key
                  ? 'bg-[#E2582B] text-[#11100E] border-[#E2582B] font-semibold'
                  : 'bg-transparent text-[#D6CEC0] border-[#595147] hover:border-[#F0EBE1]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {metric === 'gini' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#12100E] px-4 py-3 border border-[#3E3831]">
          <label className="font-mono text-xs text-[#EAE4D7] whitespace-nowrap">
            Highlight Gini ≥ <strong className="text-[#E2582B] tabular-nums">{giniThreshold}</strong>
          </label>
          <input
            type="range"
            min={25}
            max={60}
            step={1}
            value={giniThreshold}
            onChange={(e) => setGiniThreshold(Number(e.target.value))}
            className="archival-slider max-w-sm"
          />
          <span className="font-mono text-xs tabular-nums text-[#B8AFA0]">
            {flaggedCount} of 6 economies flagged
          </span>
        </div>
      )}

      <div className="h-[280px] w-full">
        <canvas ref={barCanvasRef} />
      </div>

      <figcaption className="pt-3 border-t border-[#3A342E] flex flex-wrap items-baseline justify-between gap-3 text-xs">
        <span className="font-mono font-semibold text-[#F0EBE1]">
          Selected: {activeRow.country} ({activeRow.giniBasis}-based Gini:{' '}
          <span className="tabular-nums text-[#E2582B]">{activeRow.gini}</span> · GDP/capita:{' '}
          <span className="tabular-nums">${activeRow.gdpPerCapita.toLocaleString()}</span>)
        </span>
        <span className="text-[#B8AFA0]">{activeRow.caveat}</span>
      </figcaption>
    </figure>
  );
};

/** Module 02 (D3.js): Income Share Split & Wealth Concentration Dumbbell */
export const GrowthWealthDumbbellChart: React.FC<GrowthChartSharedProps> = ({
  selectedCountry,
  onSelectCountry,
}) => {
  const d3ContainerRef = useRef<HTMLDivElement | null>(null);

  const activeRow = useMemo(
    () =>
      SIX_ECONOMY_BENCHMARKS.find((r) => r.country === selectedCountry) ??
      SIX_ECONOMY_BENCHMARKS[0],
    [selectedCountry]
  );

  useEffect(() => {
    const container = d3ContainerRef.current;
    if (!container) return;
    container.innerHTML = '';

    const width = Math.max(300, container.clientWidth || 640);
    const height = 264;
    const isNarrow = width < 480;
    const margin = { top: 24, right: isNarrow ? 30 : 36, bottom: 38, left: isNarrow ? 84 : 108 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3
      .select(container)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('class', 'w-full h-auto block font-mono')
      .attr('role', 'img')
      .attr(
        'aria-label',
        'D3 dumbbell chart comparing top 10% income share vs top 10% wealth share across six economies'
      );

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 100]).range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(SIX_ECONOMY_BENCHMARKS.map((d) => d.country))
      .range([0, innerH])
      .padding(0.4);

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat((d) => `${d}%`))
      .call((sel) => sel.selectAll('path, line').attr('stroke', '#4A433B'))
      .call((sel) => sel.selectAll('text').attr('fill', MUTED).style('font-size', '11px'));

    g.selectAll('.grid-line')
      .data([20, 40, 60, 80, 100])
      .enter()
      .append('line')
      .attr('x1', (d) => x(d))
      .attr('x2', (d) => x(d))
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', 'rgba(240,235,225,0.09)');

    const row = g
      .selectAll('.country-row')
      .data(SIX_ECONOMY_BENCHMARKS)
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(0,${(y(d.country) ?? 0) + y.bandwidth() / 2})`)
      .style('cursor', 'pointer')
      .on('click', (_e, d) => onSelectCountry(d.country));

    row
      .append('line')
      .attr('x1', (d) => x(d.top10IncomeShare))
      .attr('x2', (d) => x(d.top10WealthShareTable))
      .attr('y1', 0)
      .attr('y2', 0)
      .attr('stroke', (d) => (d.country === selectedCountry ? SEAL : '#858585'))
      .attr('stroke-width', (d) => (d.country === selectedCountry ? 3 : 2));

    row
      .append('text')
      .attr('x', -12)
      .attr('y', 4)
      .attr('text-anchor', 'end')
      .attr('fill', (d) => (d.country === selectedCountry ? SEAL : INK))
      .style('font-size', '11.5px')
      .style('font-weight', (d) => (d.country === selectedCountry ? '700' : '500'))
      .text((d) => d.country);

    row
      .append('circle')
      .attr('cx', (d) => x(d.top10IncomeShare))
      .attr('cy', 0)
      .attr('r', (d) => (d.country === selectedCountry ? 6.5 : 5))
      .attr('fill', SLATE)
      .append('title')
      .text((d) => `${d.country} Top-10% Income Share: ${d.top10IncomeShare}%`);

    row
      .append('circle')
      .attr('cx', (d) => x(d.top10WealthShareTable))
      .attr('cy', 0)
      .attr('r', (d) => (d.country === selectedCountry ? 7 : 5.5))
      .attr('fill', SEAL)
      .append('title')
      .text((d) => `${d.country} Top-10% Wealth Share (table): ${d.top10WealthShareTable}%`);

    row
      .append('text')
      .attr('x', (d) => x(d.top10WealthShareTable) + 10)
      .attr('y', 4)
      .attr('fill', INK)
      .style('font-size', '10px')
      .text((d) => `${d.top10WealthShareTable}%`);
  }, [selectedCountry, onSelectCountry]);

  return (
    <figure className="my-6 border border-[#4A433B] bg-[#181613] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#3A342E] pb-3">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E2582B]">
            Figure 5.1 · Distribution Split
          </div>
          <h4 className="font-condensed text-2xl sm:text-3xl font-bold uppercase text-[#F0EBE1] mt-1">
            Top-10% Income Share vs. Top-10% Wealth Share
          </h4>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] text-[#B8AFA0]">
          <span>● Bone: Income share</span>
          <span className="text-[#E2582B]">● Vermilion: Wealth share</span>
        </div>
      </div>
      <div ref={d3ContainerRef} className="w-full overflow-x-auto" />
      <figcaption className="font-mono text-[11px] text-[#B8AFA0]">
        Wealth concentration exceeds income concentration in all six economies. Click any row to focus: {activeRow.country} spans {activeRow.top10IncomeShare}% (income) to {activeRow.top10WealthShareTable}% (table wealth estimate).
      </figcaption>
    </figure>
  );
};

/** Module 03 (Chart.js): Live 10-Person Mean vs. Median Income Simulator */
export const GrowthAverageExperimentChart: React.FC = () => {
  const [incomes, setIncomes] = useState<number[]>([22, 28, 34, 38, 42, 46, 52, 60, 74, 180]);
  const avgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const avgChartRef = useRef<Chart | null>(null);

  const meanIncome = useMemo(
    () => incomes.reduce((a, b) => a + b, 0) / incomes.length,
    [incomes]
  );
  const medianIncome = useMemo(() => {
    const sorted = [...incomes].sort((a, b) => a - b);
    return (sorted[4] + sorted[5]) / 2;
  }, [incomes]);

  useEffect(() => {
    const canvas = avgCanvasRef.current;
    if (!canvas) return;
    if (avgChartRef.current) avgChartRef.current.destroy();

    avgChartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: incomes.map((_, i) => `P${i + 1}`),
        datasets: [
          {
            label: 'Individual Annual Income ($k)',
            data: incomes,
            backgroundColor: incomes.map((v) => (v > meanIncome * 1.35 ? SEAL : INK)),
            borderRadius: 0,
          },
          {
            label: `Mean ($${meanIncome.toFixed(1)}k)`,
            type: 'line',
            data: incomes.map(() => meanIncome),
            borderColor: SEAL,
            borderWidth: 2,
            borderDash: [6, 4],
            pointRadius: 0,
          },
          {
            label: `Median ($${medianIncome.toFixed(1)}k)`,
            type: 'line',
            data: incomes.map(() => medianIncome),
            borderColor: OLIVE,
            borderWidth: 2,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 150 },
        plugins: {
          legend: { labels: { color: INK, font: { family: FONT_MONO, size: 11 } } },
          tooltip: {
            backgroundColor: '#11100E',
            titleFont: { family: FONT_MONO, size: 11 },
            bodyFont: { family: FONT_MONO, size: 11 },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: INK, font: { family: FONT_MONO, size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(240,235,225,0.09)' },
            ticks: {
              color: MUTED,
              font: { family: FONT_MONO, size: 11 },
              callback: (v) => `$${v}k`,
            },
          },
        },
      },
    });

    return () => {
      avgChartRef.current?.destroy();
    };
  }, [incomes, meanIncome, medianIncome]);

  return (
    <figure className="my-6 border border-[#4A433B] bg-[#181613] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3A342E] pb-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E2582B]">
            Figure 6.1 · Interactive Simulation
          </div>
          <h4 className="font-condensed text-2xl sm:text-3xl font-bold uppercase text-[#F0EBE1] mt-1">
            The Average Experiment: Mean vs. Median
          </h4>
          <p className="text-xs text-[#B8AFA0] mt-1">
            Illustrative 10-person model showing why a single high earner pulls average GDP per capita away from the typical person.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setIncomes([22, 28, 34, 38, 42, 46, 52, 60, 74, 180])}
            className="px-3 py-1 rounded-full border border-[#595147] text-[#EAE4D7] font-mono text-[10.5px] hover:border-[#F0EBE1] cursor-pointer"
          >
            Default Skew
          </button>
          <button
            type="button"
            onClick={() => setIncomes([22, 28, 34, 38, 42, 46, 52, 60, 74, 480])}
            className="px-3 py-1 rounded-full border border-[#E2582B]/70 text-[#E2582B] font-mono text-[10.5px] hover:bg-[#E2582B] hover:text-[#11100E] cursor-pointer"
          >
            Top-Earner Surge
          </button>
          <button
            type="button"
            onClick={() => setIncomes([45, 48, 50, 52, 54, 56, 58, 60, 62, 65])}
            className="px-3 py-1 rounded-full border border-[#595147] text-[#EAE4D7] font-mono text-[10.5px] hover:border-[#F0EBE1] cursor-pointer"
          >
            Equalized
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#12100E] p-4 border border-[#3E3831] font-mono tabular-nums">
        <div>
          <div className="text-[10.5px] uppercase text-[#B8AFA0]">Mean (Average)</div>
          <div className="text-2xl font-bold text-[#E2582B]">${meanIncome.toFixed(1)}k</div>
        </div>
        <div>
          <div className="text-[10.5px] uppercase text-[#B8AFA0]">Median (Middle)</div>
          <div className="text-2xl font-bold text-[#CFC6B6]">${medianIncome.toFixed(1)}k</div>
        </div>
        <div>
          <div className="text-[10.5px] uppercase text-[#B8AFA0]">Mean − Median Gap</div>
          <div className="text-2xl font-bold text-[#F0EBE1]">
            +${(meanIncome - medianIncome).toFixed(1)}k
          </div>
        </div>
      </div>

      <div className="h-[250px] w-full">
        <canvas ref={avgCanvasRef} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
        {incomes.map((val, i) => (
          <label key={i} className="space-y-1">
            <div className="flex justify-between font-mono text-[10.5px] tabular-nums">
              <span className="text-[#B8AFA0]">Person {i + 1}</span>
              <span className="font-semibold text-[#F0EBE1]">${val}k</span>
            </div>
            <input
              type="range"
              min={10}
              max={i === 9 ? 500 : 180}
              step={2}
              value={val}
              onChange={(e) => {
                const next = Number(e.target.value);
                setIncomes((prev) => prev.map((v, idx) => (idx === i ? next : v)));
              }}
              className="archival-slider"
            />
          </label>
        ))}
      </div>
    </figure>
  );
};

export interface PaperSeriesSharedProps {
  paper: ArchivePaper;
  selectedControl: string;
  onSelectControl: (controlId: string) => void;
}

/** Primary Chart.js interactive graph for companion monographs (placed inline in Section 4) */
export const PaperPrimaryChart: React.FC<PaperSeriesSharedProps> = ({
  paper,
  selectedControl,
  onSelectControl,
}) => {
  const controlOptions = paper.chart.controls?.options ?? [];
  const [mode, setMode] = useState<'line' | 'bar'>(
    paper.chart.chartType === 'bar' ? 'bar' : 'line'
  );
  const [scaleMultiplier, setScaleMultiplier] = useState<number>(100);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const dataset =
    paper.chart.datasetsByControl[selectedControl] ??
    paper.chart.datasetsByControl[Object.keys(paper.chart.datasetsByControl)[0]];

  useEffect(() => {
    setMode(paper.chart.chartType === 'bar' ? 'bar' : 'line');
    setScaleMultiplier(100);
  }, [paper.slug, paper.chart.chartType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !dataset) return;
    if (chartRef.current) chartRef.current.destroy();

    const labels = dataset.points.map((pt) => String(pt.x));
    const factor = scaleMultiplier / 100;

    chartRef.current = new Chart(canvas, {
      type: mode,
      data: {
        labels,
        datasets: dataset.series.map((s, idx) => ({
          label: s.label,
          data: dataset.points.map((pt) =>
            Number(((pt.values[s.key] ?? 0) * factor).toFixed(2))
          ),
          borderColor: idx === 0 ? SEAL : OLIVE,
          backgroundColor: mode === 'bar' ? (idx === 0 ? SEAL : SLATE) : 'transparent',
          borderDash: s.dashed ? [5, 4] : [],
          borderWidth: 2,
          tension: 0.22,
          pointRadius: mode === 'line' ? 3 : 0,
          pointHoverRadius: 5,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        plugins: {
          legend: { labels: { color: INK, font: { family: FONT_MONO, size: 11 } } },
          tooltip: {
            backgroundColor: '#11100E',
            titleFont: { family: FONT_MONO, size: 11 },
            bodyFont: { family: FONT_MONO, size: 11 },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: INK, font: { family: FONT_MONO, size: 11 } },
          },
          y: {
            grid: { color: 'rgba(240,235,225,0.09)' },
            ticks: { color: MUTED, font: { family: FONT_MONO, size: 11 } },
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [dataset, mode, scaleMultiplier]);

  return (
    <figure className="my-6 border border-[#4A433B] bg-[#181613] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3A342E] pb-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E2582B]">
            {paper.chart.figureNumber} · {paper.chart.provenance}
          </div>
          <h4 className="font-condensed text-2xl sm:text-3xl font-bold uppercase text-[#F0EBE1] mt-1">
            {paper.chart.title}
          </h4>
          <p className="text-xs text-[#B8AFA0] mt-1">{paper.chart.subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {(['line', 'bar'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMode(t)}
              className={`px-3 py-1 rounded-full font-mono text-[10.5px] uppercase cursor-pointer border ${
                mode === t
                  ? 'bg-[#E2582B] text-[#11100E] border-[#E2582B] font-semibold'
                  : 'bg-transparent text-[#EAE4D7] border-[#595147]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {controlOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {controlOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectControl(opt.id)}
              className={`px-3 py-1.5 rounded-full font-mono text-[10.5px] cursor-pointer transition-colors border ${
                selectedControl === opt.id
                  ? 'bg-[#F0EBE1] text-[#11100E] border-[#F0EBE1] font-semibold'
                  : 'bg-transparent text-[#D6CEC0] border-[#595147] hover:border-[#F0EBE1]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#12100E] px-4 py-2.5 border border-[#3E3831]">
        <label className="font-mono text-xs text-[#EAE4D7] whitespace-nowrap">
          Sensitivity Index Scale:{' '}
          <strong className="tabular-nums text-[#E2582B]">{scaleMultiplier}%</strong>
        </label>
        <input
          type="range"
          min={50}
          max={150}
          step={5}
          value={scaleMultiplier}
          onChange={(e) => setScaleMultiplier(Number(e.target.value))}
          className="archival-slider max-w-xs"
        />
        <button
          type="button"
          onClick={() => setScaleMultiplier(100)}
          className="font-mono text-[11px] text-[#B8AFA0] underline hover:text-[#F0EBE1] cursor-pointer"
        >
          Reset 100%
        </button>
      </div>

      <div className="h-[280px] w-full">
        <canvas ref={canvasRef} />
      </div>

      <figcaption className="font-mono text-[11px] text-[#B8AFA0] pt-2 border-t border-[#3A342E]">
        {paper.chart.sourceNote}
      </figcaption>
    </figure>
  );
};

/** D3.js Net Change / Period Shift chart for companion monographs (placed inline in Section 5) */
export const PaperDeltaChart: React.FC<{
  paper: ArchivePaper;
  selectedControl: string;
}> = ({ paper, selectedControl }) => {
  const d3Ref = useRef<HTMLDivElement | null>(null);

  const dataset =
    paper.chart.datasetsByControl[selectedControl] ??
    paper.chart.datasetsByControl[Object.keys(paper.chart.datasetsByControl)[0]];

  useEffect(() => {
    const container = d3Ref.current;
    if (!container || !dataset || dataset.points.length < 2) return;
    container.innerHTML = '';

    const first = dataset.points[0];
    const last = dataset.points[dataset.points.length - 1];
    const deltas = dataset.series.map((s, idx) => ({
      label: s.label,
      delta: Number(((last.values[s.key] ?? 0) - (first.values[s.key] ?? 0)).toFixed(2)),
      color: idx === 0 ? SEAL : OLIVE,
    }));

    const width = Math.max(300, container.clientWidth || 640);
    const isNarrow = width < 480;
    const height = Math.max(150, deltas.length * 46 + 60);
    const margin = { top: 18, right: isNarrow ? 44 : 56, bottom: 32, left: isNarrow ? 114 : 210 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3
      .select(container)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('class', 'w-full h-auto block font-mono')
      .attr('role', 'img')
      .attr('aria-label', 'D3 series endpoint change comparison');

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    const minV = Math.min(0, d3.min(deltas, (d) => d.delta) ?? 0);
    const maxV = Math.max(1, d3.max(deltas, (d) => d.delta) ?? 1);

    const x = d3.scaleLinear().domain([minV * 1.1, maxV * 1.15]).range([0, innerW]);
    const y = d3.scaleBand().domain(deltas.map((d) => d.label)).range([0, innerH]).padding(0.32);

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(5))
      .call((sel) => sel.selectAll('path, line').attr('stroke', '#4A433B'))
      .call((sel) => sel.selectAll('text').attr('fill', MUTED).style('font-size', '10.5px'));

    g.append('line')
      .attr('x1', x(0))
      .attr('x2', x(0))
      .attr('y1', 0)
      .attr('y2', innerH)
      .attr('stroke', INK)
      .attr('stroke-width', 1);

    g.selectAll('.delta-bar')
      .data(deltas)
      .enter()
      .append('rect')
      .attr('x', (d) => (d.delta >= 0 ? x(0) : x(d.delta)))
      .attr('y', (d) => y(d.label) ?? 0)
      .attr('width', (d) => Math.max(2, Math.abs(x(d.delta) - x(0))))
      .attr('height', y.bandwidth())
      .attr('fill', (d) => (d.delta >= 0 ? d.color : SEAL));

    g.selectAll('.delta-label')
      .data(deltas)
      .enter()
      .append('text')
      .attr('x', -10)
      .attr('y', (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('fill', INK)
      .style('font-size', '10.5px')
      .text((d) => {
        const maxChars = isNarrow ? 14 : 26;
        return d.label.length > maxChars ? `${d.label.slice(0, maxChars)}…` : d.label;
      });

    g.selectAll('.delta-val')
      .data(deltas)
      .enter()
      .append('text')
      .attr('x', (d) => (d.delta >= 0 ? x(d.delta) + 6 : x(0) + 6))
      .attr('y', (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('fill', INK)
      .style('font-size', '10.5px')
      .text((d) => `${d.delta >= 0 ? '+' : ''}${d.delta}`);
  }, [dataset]);

  return (
    <figure className="my-6 border border-[#4A433B] bg-[#181613] p-5 sm:p-6 space-y-3">
      <div>
        <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E2582B]">
          Figure 5.1 · Period Change
        </div>
        <h4 className="font-condensed text-2xl font-bold uppercase text-[#F0EBE1] mt-1">
          Net Shift Across Series ({dataset?.points[0]?.x} →{' '}
          {dataset?.points[dataset.points.length - 1]?.x})
        </h4>
      </div>
      <div ref={d3Ref} className="w-full overflow-x-auto" />
    </figure>
  );
};

/** Fallback bundled wrapper for any paper rendered without monograph sections */
export const InteractiveDataModules: React.FC<{ paper: ArchivePaper }> = ({ paper }) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('South Africa');
  const [selectedControl, setSelectedControl] = useState<string>(
    paper.chart.controls?.options[0]?.id ?? Object.keys(paper.chart.datasetsByControl)[0]
  );

  if (paper.slug === 'growth-without-equality-international-comparison') {
    return (
      <div className="space-y-6">
        <GrowthSixEconomyChart
          selectedCountry={selectedCountry}
          onSelectCountry={setSelectedCountry}
        />
        <GrowthWealthDumbbellChart
          selectedCountry={selectedCountry}
          onSelectCountry={setSelectedCountry}
        />
        <GrowthAverageExperimentChart />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PaperPrimaryChart
        paper={paper}
        selectedControl={selectedControl}
        onSelectControl={setSelectedControl}
      />
      <PaperDeltaChart paper={paper} selectedControl={selectedControl} />
    </div>
  );
};
