import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Download,
  LineChart,
  Pin,
  Plus,
  RotateCcw,
  ScatterChart,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { ArchivePaper } from '../../data/archivePapers';

export type MakerChartMode = 'bar' | 'line' | 'scatter' | 'table';

export interface MakerRow {
  id: string;
  label: string;
  value: number;
  xValue: number;
}

export interface MakerPin {
  id: string;
  text: string;
  xPct: number;
  yPct: number;
}

interface MakerState {
  title: string;
  yLabel: string;
  xLabel: string;
  mode: MakerChartMode;
  rows: MakerRow[];
  pins: MakerPin[];
}

const STORAGE_KEY = 'undercurrent_visual_maker_v1';

const SVG_W = 760;
const SVG_H = 360;
const PAD = { top: 34, right: 32, bottom: 54, left: 60 };
const PLOT_W = SVG_W - PAD.left - PAD.right;
const PLOT_H = SVG_H - PAD.top - PAD.bottom;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function seedFromPaper(paper: ArchivePaper): MakerState {
  const firstDatasetKey = Object.keys(paper.chart.datasetsByControl)[0];
  const dataset = firstDatasetKey ? paper.chart.datasetsByControl[firstDatasetKey] : null;
  const firstSeries = dataset?.series?.[0];

  if (dataset && firstSeries && dataset.points.length > 0) {
    const rows: MakerRow[] = dataset.points.slice(0, 10).map((pt, idx) => {
      const rawVal = pt.values[firstSeries.key];
      const numVal = typeof rawVal === 'number' && Number.isFinite(rawVal) ? rawVal : 0;
      const numericX =
        typeof pt.x === 'number' && Number.isFinite(pt.x) ? pt.x : idx + 1;
      return {
        id: `seed-${idx}`,
        label: String(pt.x),
        value: Number(numVal.toFixed(2)),
        xValue: numericX,
      };
    });
    return {
      title: paper.chart.title || `${paper.fileNumber} Custom Figure`,
      yLabel: paper.chart.yUnit || firstSeries.label || 'Value',
      xLabel: 'Category / Period',
      mode: paper.chart.chartType === 'bar' ? 'bar' : 'line',
      rows,
      pins: [
        {
          id: 'seed-pin-1',
          text: 'Drag bars, nodes, or this note',
          xPct: 68,
          yPct: 16,
        },
      ],
    };
  }

  return {
    title: `${paper.fileNumber} Custom Visual`,
    yLabel: 'Value',
    xLabel: 'Item',
    mode: 'bar',
    rows: [
      { id: 'r-1', label: 'A', value: 28, xValue: 1 },
      { id: 'r-2', label: 'B', value: 52, xValue: 2 },
      { id: 'r-3', label: 'C', value: 39, xValue: 3 },
      { id: 'r-4', label: 'D', value: 74, xValue: 4 },
      { id: 'r-5', label: 'E', value: 61, xValue: 5 },
    ],
    pins: [
      {
        id: 'seed-pin-1',
        text: 'Drag bars, nodes, or this note',
        xPct: 68,
        yPct: 16,
      },
    ],
  };
}

function loadAll(): Record<string, MakerState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function savePaperState(slug: string, next: MakerState) {
  try {
    const all = loadAll();
    all[slug] = next;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

function downloadCsv(state: MakerState, fileNumber: string) {
  const esc = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
  const lines = [
    [esc(state.xLabel), esc(state.yLabel), esc('X Value')].join(','),
    ...state.rows.map((r) => [esc(r.label), esc(r.value), esc(r.xValue)].join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileNumber.toLowerCase().replace(/\s+/g, '-')}-visual-maker.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface VisualDataMakerProps {
  paper: ArchivePaper;
}

export const VisualDataMaker: React.FC<VisualDataMakerProps> = ({ paper }) => {
  const [maker, setMaker] = useState<MakerState>(() => {
    const stored = loadAll()[paper.slug];
    return stored && Array.isArray(stored.rows) ? stored : seedFromPaper(paper);
  });

  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [newPinText, setNewPinText] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stored = loadAll()[paper.slug];
    setMaker(stored && Array.isArray(stored.rows) ? stored : seedFromPaper(paper));
    setDraggingPointId(null);
    setDraggingPinId(null);
    setEditingPinId(null);
  }, [paper]);

  useEffect(() => {
    savePaperState(paper.slug, maker);
  }, [paper.slug, maker]);

  const { yMin, yMax, xMin, xMax } = useMemo(() => {
    if (maker.rows.length === 0) {
      return { yMin: 0, yMax: 100, xMin: 0, xMax: 10 };
    }
    const vals = maker.rows.map((r) => r.value);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const paddedMin = minV >= 0 ? 0 : Math.floor(minV * 1.15);
    const paddedMax = maxV <= paddedMin ? paddedMin + 100 : Math.ceil(maxV * 1.18);

    const xs = maker.rows.map((r) => r.xValue);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const spanX = maxX - minX || 4;
    return {
      yMin: paddedMin,
      yMax: paddedMax,
      xMin: Math.floor(minX - spanX * 0.12),
      xMax: Math.ceil(maxX + spanX * 0.12),
    };
  }, [maker.rows]);

  const valueToY = useCallback(
    (v: number) => PAD.top + PLOT_H - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * PLOT_H,
    [yMin, yMax]
  );

  const yToValue = useCallback(
    (py: number) => {
      const clamped = Math.max(PAD.top, Math.min(PAD.top + PLOT_H, py));
      const ratio = 1 - (clamped - PAD.top) / PLOT_H;
      return Number((yMin + ratio * (yMax - yMin)).toFixed(1));
    },
    [yMin, yMax]
  );

  const xValToPx = useCallback(
    (xv: number) => PAD.left + ((xv - xMin) / Math.max(1e-6, xMax - xMin)) * PLOT_W,
    [xMin, xMax]
  );

  const pxToXVal = useCallback(
    (px: number) => {
      const clamped = Math.max(PAD.left, Math.min(PAD.left + PLOT_W, px));
      const ratio = (clamped - PAD.left) / PLOT_W;
      return Number((xMin + ratio * (xMax - xMin)).toFixed(1));
    },
    [xMin, xMax]
  );

  const indexToPx = useCallback(
    (idx: number, total: number) => {
      if (total <= 1) return PAD.left + PLOT_W / 2;
      return PAD.left + (idx + 0.5) * (PLOT_W / total);
    },
    []
  );

  const getSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * SVG_W,
      y: ((clientY - rect.top) / rect.height) * SVG_H,
    };
  };

  const handlePointPointerDown = (
    e: React.PointerEvent<SVGGElement | SVGRectElement | SVGCircleElement>,
    rowId: string
  ) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDraggingPointId(rowId);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingPointId) return;
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    const nextVal = yToValue(coords.y);
    const nextX = maker.mode === 'scatter' ? pxToXVal(coords.x) : undefined;
    setMaker((prev) => ({
      ...prev,
      rows: prev.rows.map((r) =>
        r.id === draggingPointId
          ? {
              ...r,
              value: nextVal,
              ...(nextX !== undefined ? { xValue: nextX } : {}),
            }
          : r
      ),
    }));
  };

  const handleSvgPointerUp = () => {
    setDraggingPointId(null);
  };

  const handlePinPointerDown = (e: React.PointerEvent<HTMLDivElement>, pinId: string) => {
    if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'BUTTON') {
      return;
    }
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDraggingPinId(pinId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingPinId) return;
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const xPct = Math.max(4, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(6, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    setMaker((prev) => ({
      ...prev,
      pins: prev.pins.map((p) => (p.id === draggingPinId ? { ...p, xPct, yPct } : p)),
    }));
  };

  const handleCanvasPointerUp = () => {
    setDraggingPinId(null);
  };

  const updateRow = (id: string, patch: Partial<MakerRow>) => {
    setMaker((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const addRow = () => {
    const nextIdx = maker.rows.length + 1;
    const avg =
      maker.rows.length > 0
        ? Math.round(maker.rows.reduce((acc, r) => acc + r.value, 0) / maker.rows.length)
        : 50;
    setMaker((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: makeId('row'),
          label: `Item ${nextIdx}`,
          value: avg,
          xValue: prev.rows.length > 0 ? Math.max(...prev.rows.map((r) => r.xValue)) + 1 : 1,
        },
      ],
    }));
  };

  const deleteRow = (id: string) => {
    setMaker((prev) => ({
      ...prev,
      rows: prev.rows.filter((r) => r.id !== id),
    }));
  };

  const addPin = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newPinText.trim() || 'Key inflection';
    setMaker((prev) => ({
      ...prev,
      pins: [
        ...prev.pins,
        {
          id: makeId('pin'),
          text,
          xPct: 24 + ((prev.pins.length * 14) % 52),
          yPct: 18 + ((prev.pins.length * 12) % 44),
        },
      ],
    }));
    setNewPinText('');
    setShowPinInput(false);
  };

  const yTicks = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => {
      const val = yMin + ((yMax - yMin) / count) * i;
      return { val: Number(val.toFixed(1)), y: valueToY(val) };
    });
  }, [yMin, yMax, valueToY]);

  const xTicks = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => {
      const val = xMin + ((xMax - xMin) / count) * i;
      return { val: Number(val.toFixed(1)), x: xValToPx(val) };
    });
  }, [xMin, xMax, xValToPx]);

  const linePath = useMemo(() => {
    if (maker.rows.length === 0) return '';
    return maker.rows
      .map((r, idx) => {
        const px = indexToPx(idx, maker.rows.length);
        const py = valueToY(r.value);
        return `${idx === 0 ? 'M' : 'L'} ${px} ${py}`;
      })
      .join(' ');
  }, [maker.rows, indexToPx, valueToY]);

  const areaPath = useMemo(() => {
    if (maker.rows.length === 0) return '';
    const baseY = valueToY(Math.max(yMin, 0));
    const firstX = indexToPx(0, maker.rows.length);
    const lastX = indexToPx(maker.rows.length - 1, maker.rows.length);
    return `${linePath} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  }, [linePath, maker.rows, indexToPx, valueToY, yMin]);

  const modes: { id: MakerChartMode; label: string; icon: React.ReactNode }[] = [
    { id: 'bar', label: 'Bar', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'line', label: 'Line', icon: <LineChart className="w-3.5 h-3.5" /> },
    { id: 'scatter', label: 'Scatter', icon: <ScatterChart className="w-3.5 h-3.5" /> },
    { id: 'table', label: 'Table', icon: <TableIcon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      id="visual-data-maker"
      className="border border-[#4A433B] bg-[#141210] p-5 sm:p-6 space-y-5 scroll-mt-28"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#342F29] pb-4">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E2582B] font-semibold">
            Visualizer · Additional Data &amp; Support
          </div>
          <input
            type="text"
            value={maker.title}
            onChange={(e) => setMaker((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Chart title"
            className="w-full bg-transparent font-condensed text-2xl sm:text-3xl font-bold uppercase text-[#F0EBE1] outline-none border-b border-transparent focus:border-[#E2582B]/70"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMaker((prev) => ({ ...prev, mode: m.id }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                maker.mode === m.id
                  ? 'bg-[#E2582B] text-[#11100E] border-[#E2582B] font-semibold'
                  : 'bg-[#181613] text-[#D6CEC0] border-[#4A433B] hover:border-[#F0EBE1]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinInput((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#F0C64C]/70 text-[#F0C64C] hover:bg-[#F0C64C] hover:text-[#11100E] transition-colors cursor-pointer uppercase tracking-[0.06em]"
          >
            <Pin className="w-3 h-3" />
            <span>Pin Note on Graph</span>
          </button>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#595147] text-[#E2DACB] hover:border-[#F0EBE1] transition-colors cursor-pointer uppercase tracking-[0.06em]"
          >
            <Plus className="w-3 h-3" />
            <span>Add Data Point</span>
          </button>
          <button
            type="button"
            onClick={() => setMaker(seedFromPaper(paper))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#3E3831] text-[#B8AFA0] hover:text-[#F0EBE1] hover:border-[#7E766A] transition-colors cursor-pointer uppercase tracking-[0.06em]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Load Paper Data</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => downloadCsv(maker, paper.fileNumber)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#3E3831] text-[#B8AFA0] hover:text-[#F0EBE1] hover:border-[#F0EBE1] transition-colors cursor-pointer uppercase tracking-[0.06em]"
        >
          <Download className="w-3 h-3" />
          <span>CSV</span>
        </button>
      </div>

      {/* Inline Pin Note Creator */}
      {showPinInput && (
        <form onSubmit={addPin} className="flex flex-wrap gap-2 bg-[#1A1714] border border-[#F0C64C]/50 p-3">
          <input
            type="text"
            autoFocus
            value={newPinText}
            onChange={(e) => setNewPinText(e.target.value)}
            placeholder="Type a callout note to drag onto the graph..."
            className="flex-1 min-w-[200px] bg-[#100E0C] border border-[#4A433B] px-3 py-2 font-mono text-xs text-[#F0EBE1] placeholder:text-[#7E766A] outline-none focus:border-[#F0C64C]"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#F0C64C] text-[#11100E] font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] cursor-pointer"
          >
            Drop Pin
          </button>
          <button
            type="button"
            onClick={() => setShowPinInput(false)}
            className="px-3 py-2 border border-[#4A433B] text-[#B8AFA0] font-mono text-[10.5px] uppercase cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Interactive Graph Canvas with Draggable Data Points & Draggable Callout Pins */}
      {maker.mode !== 'table' && (
        <div
          ref={canvasWrapRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
          className="relative w-full border border-[#3E3831] bg-[#100E0C] select-none touch-none overflow-hidden"
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-auto block"
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerLeave={handleSvgPointerUp}
            role="img"
            aria-label={maker.title}
          >
            {/* Gridlines & Y Ticks */}
            {yTicks.map((t, i) => (
              <g key={`y-${i}`}>
                <line
                  x1={PAD.left}
                  y1={t.y}
                  x2={SVG_W - PAD.right}
                  y2={t.y}
                  stroke="#2B2620"
                  strokeDasharray={i === 0 ? undefined : '4 4'}
                />
                <text
                  x={PAD.left - 10}
                  y={t.y + 4}
                  textAnchor="end"
                  fill="#9E9587"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {t.val}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={PAD.left}
              y1={PAD.top}
              x2={PAD.left}
              y2={PAD.top + PLOT_H}
              stroke="#6E655A"
            />
            <line
              x1={PAD.left}
              y1={PAD.top + PLOT_H}
              x2={SVG_W - PAD.right}
              y2={PAD.top + PLOT_H}
              stroke="#6E655A"
            />

            {/* Y Label */}
            <text
              x={16}
              y={PAD.top + PLOT_H / 2}
              fill="#B8AFA0"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
              transform={`rotate(-90 16 ${PAD.top + PLOT_H / 2})`}
            >
              {maker.yLabel}
            </text>

            {/* BAR MODE */}
            {maker.mode === 'bar' &&
              maker.rows.map((r, idx) => {
                const slotW = PLOT_W / Math.max(1, maker.rows.length);
                const barW = Math.min(54, Math.max(16, slotW * 0.58));
                const cx = indexToPx(idx, maker.rows.length);
                const zeroY = valueToY(Math.max(yMin, 0));
                const valY = valueToY(r.value);
                const topY = Math.min(valY, zeroY);
                const barH = Math.max(3, Math.abs(zeroY - valY));
                const active = draggingPointId === r.id;

                return (
                  <g key={r.id}>
                    <rect
                      x={cx - barW / 2}
                      y={topY}
                      width={barW}
                      height={barH}
                      fill={active ? '#F0C64C' : '#E2582B'}
                      fillOpacity={active ? 0.96 : 0.85}
                      rx={2}
                      className="cursor-ns-resize transition-colors"
                      onPointerDown={(e) => handlePointPointerDown(e, r.id)}
                    />
                    {/* Drag Handle Cap */}
                    <rect
                      x={cx - barW / 2}
                      y={valY - 5}
                      width={barW}
                      height={10}
                      fill="#F0EBE1"
                      fillOpacity={active ? 1 : 0.25}
                      className="cursor-ns-resize hover:fill-opacity-100"
                      onPointerDown={(e) => handlePointPointerDown(e, r.id)}
                    />
                    <text
                      x={cx}
                      y={valY - 11}
                      textAnchor="middle"
                      fill={active ? '#F0C64C' : '#F0EBE1'}
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {r.value}
                    </text>
                    <text
                      x={cx}
                      y={PAD.top + PLOT_H + 22}
                      textAnchor="middle"
                      fill="#C8BFAF"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {r.label.length > 10 ? `${r.label.slice(0, 9)}…` : r.label}
                    </text>
                  </g>
                );
              })}

            {/* LINE MODE */}
            {maker.mode === 'line' && maker.rows.length > 0 && (
              <g>
                <path d={areaPath} fill="#E2582B" fillOpacity={0.14} />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#E2582B"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
                {maker.rows.map((r, idx) => {
                  const cx = indexToPx(idx, maker.rows.length);
                  const cy = valueToY(r.value);
                  const active = draggingPointId === r.id;
                  return (
                    <g key={r.id}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={active ? 10 : 7}
                        fill={active ? '#F0C64C' : '#E2582B'}
                        stroke="#F0EBE1"
                        strokeWidth={2}
                        className="cursor-ns-resize"
                        onPointerDown={(e) => handlePointPointerDown(e, r.id)}
                      />
                      <text
                        x={cx}
                        y={cy - 14}
                        textAnchor="middle"
                        fill={active ? '#F0C64C' : '#F0EBE1'}
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {r.value}
                      </text>
                      <text
                        x={cx}
                        y={PAD.top + PLOT_H + 22}
                        textAnchor="middle"
                        fill="#C8BFAF"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {r.label.length > 10 ? `${r.label.slice(0, 9)}…` : r.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* SCATTER MODE */}
            {maker.mode === 'scatter' && (
              <g>
                {xTicks.map((t, i) => (
                  <g key={`x-${i}`}>
                    <line
                      x1={t.x}
                      y1={PAD.top}
                      x2={t.x}
                      y2={PAD.top + PLOT_H}
                      stroke="#2B2620"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={t.x}
                      y={PAD.top + PLOT_H + 22}
                      textAnchor="middle"
                      fill="#9E9587"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {t.val}
                    </text>
                  </g>
                ))}
                {maker.rows.map((r) => {
                  const cx = xValToPx(r.xValue);
                  const cy = valueToY(r.value);
                  const active = draggingPointId === r.id;
                  return (
                    <g key={r.id}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={active ? 11 : 8}
                        fill={active ? '#F0C64C' : '#E2582B'}
                        fillOpacity={0.92}
                        stroke="#F0EBE1"
                        strokeWidth={2}
                        className="cursor-move"
                        onPointerDown={(e) => handlePointPointerDown(e, r.id)}
                      />
                      <text
                        x={cx}
                        y={cy - 14}
                        textAnchor="middle"
                        fill={active ? '#F0C64C' : '#F0EBE1'}
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {r.label} ({r.xValue}, {r.value})
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* X Axis Caption */}
            <text
              x={PAD.left + PLOT_W / 2}
              y={SVG_H - 12}
              textAnchor="middle"
              fill="#9E9587"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              {maker.xLabel}
            </text>
          </svg>

          {/* Draggable Pinned Callout Notes Layer */}
          {maker.pins.map((pin) => {
            const isEditing = editingPinId === pin.id;
            return (
              <div
                key={pin.id}
                onPointerDown={(e) => handlePinPointerDown(e, pin.id)}
                style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 max-w-[200px] border px-2.5 py-1.5 font-mono text-[10.5px] shadow-md transition-shadow ${
                  draggingPinId === pin.id
                    ? 'bg-[#F0C64C] text-[#11100E] border-[#FAF6EC] cursor-grabbing shadow-xl'
                    : 'bg-[#1D1A15]/95 text-[#F0C64C] border-[#F0C64C]/75 cursor-grab hover:border-[#FAF6EC]'
                }`}
              >
                <div className="flex items-start gap-1.5">
                  <Pin className="w-3 h-3 shrink-0 mt-0.5" />
                  {isEditing ? (
                    <input
                      type="text"
                      autoFocus
                      value={pin.text}
                      onChange={(e) =>
                        setMaker((prev) => ({
                          ...prev,
                          pins: prev.pins.map((p) =>
                            p.id === pin.id ? { ...p, text: e.target.value } : p
                          ),
                        }))
                      }
                      onBlur={() => setEditingPinId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setEditingPinId(null);
                      }}
                      className="w-28 bg-transparent border-b border-current outline-none text-[10.5px]"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => setEditingPinId(pin.id)}
                      title="Drag to move · Double-click to edit"
                      className="leading-snug"
                    >
                      {pin.text}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Remove pin"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMaker((prev) => ({
                        ...prev,
                        pins: prev.pins.filter((p) => p.id !== pin.id),
                      }));
                    }}
                    className="ml-0.5 opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Axis Labels Quick Edit + Live Synced Editable Table */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[10.5px]">
          <label className="flex items-center gap-2 border border-[#342F29] bg-[#100E0C] px-3 py-1.5">
            <span className="text-[#9E9587] uppercase shrink-0">X Label:</span>
            <input
              type="text"
              value={maker.xLabel}
              onChange={(e) => setMaker((prev) => ({ ...prev, xLabel: e.target.value }))}
              className="w-full bg-transparent text-[#F0EBE1] outline-none"
            />
          </label>
          <label className="flex items-center gap-2 border border-[#342F29] bg-[#100E0C] px-3 py-1.5">
            <span className="text-[#9E9587] uppercase shrink-0">Y Label:</span>
            <input
              type="text"
              value={maker.yLabel}
              onChange={(e) => setMaker((prev) => ({ ...prev, yLabel: e.target.value }))}
              className="w-full bg-transparent text-[#F0EBE1] outline-none"
            />
          </label>
        </div>

        <div className="overflow-x-auto border border-[#3E3831] bg-[#181613]">
          <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#4A433B] bg-[#100E0C] text-[#B8AFA0] text-[10.5px] uppercase tracking-[0.06em]">
                <th className="px-3 py-2">Label</th>
                <th className="px-3 py-2 text-right">Y Value ({maker.yLabel})</th>
                {maker.mode === 'scatter' && <th className="px-3 py-2 text-right">X Value</th>}
                <th className="px-3 py-2 text-right w-12">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2620]">
              {maker.rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#1E1B17]">
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => updateRow(row.id, { label: e.target.value })}
                      className="w-full bg-transparent px-1.5 py-1 text-[#F0EBE1] outline-none focus:bg-[#100E0C]"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right">
                    <input
                      type="number"
                      step="any"
                      value={row.value}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        updateRow(row.id, { value: Number.isFinite(n) ? n : 0 });
                      }}
                      className="w-28 bg-transparent px-1.5 py-1 text-right text-[#E2582B] font-semibold outline-none focus:bg-[#100E0C]"
                    />
                  </td>
                  {maker.mode === 'scatter' && (
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        step="any"
                        value={row.xValue}
                        onChange={(e) => {
                          const n = parseFloat(e.target.value);
                          updateRow(row.id, { xValue: Number.isFinite(n) ? n : 0 });
                        }}
                        className="w-24 bg-transparent px-1.5 py-1 text-right text-[#F0EBE1] outline-none focus:bg-[#100E0C]"
                      />
                    </td>
                  )}
                  <td className="px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteRow(row.id)}
                      aria-label={`Delete ${row.label}`}
                      className="p-1 text-[#7E766A] hover:text-[#E2582B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
