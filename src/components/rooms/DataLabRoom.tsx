import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Move, RotateCcw } from 'lucide-react';
import { VERIFIED_COUNTRIES, VERIFIED_SOURCES } from './envData';

interface DataLabRoomProps {
  onNextRoom: () => void;
}

interface PlatePos {
  id: 'gdp' | 'scatter' | 'shares';
  x: number;
  y: number;
  rot: number;
}

const INIT_PLATES: PlatePos[] = [
  { id: 'gdp', x: 18, y: 20, rot: -1.1 },
  { id: 'scatter', x: 520, y: 26, rot: 1.0 },
  { id: 'shares', x: 240, y: 390, rot: -0.6 },
];

export const DataLabRoom: React.FC<DataLabRoomProps> = ({ onNextRoom }) => {
  const [plates, setPlates] = useState<PlatePos[]>(INIT_PLATES);
  const [zOrder, setZOrder] = useState<string[]>(['gdp', 'scatter', 'shares']);
  const [excludeConsumption, setExcludeConsumption] = useState(false);
  const [usePpp, setUsePpp] = useState(true);
  const [highlightId, setHighlightId] = useState<string>('us');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const visibleCountries = useMemo(
    () => (excludeConsumption ? VERIFIED_COUNTRIES.filter((c) => c.giniBasis === 'Income') : VERIFIED_COUNTRIES),
    [excludeConsumption]
  );

  // Live OLS regression on visible sample (recalculates instantly when excluding consumption Gini!)
  const reg = useMemo(() => {
    const xs = visibleCountries.map((d) => (usePpp ? d.imfPppCap2024 : d.wbGdpCap2024));
    const ys = visibleCountries.map((d) => d.wbGini);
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
  }, [visibleCountries, usePpp]);

  const bringFront = (id: string) => {
    setZOrder((prev) => [...prev.filter((k) => k !== id), id]);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>, p: PlatePos) => {
    if ((e.target as HTMLElement).closest('button, a, input, svg g.data-pt')) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    bringFront(p.id);
    setDraggingId(p.id);
    dragOffset.current = {
      id: p.id,
      dx: e.clientX - rect.left - p.x,
      dy: e.clientY - rect.top - p.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const { id, dx, dy } = dragOffset.current;
    const nx = Math.max(0, Math.min(rect.width - 420, e.clientX - rect.left - dx));
    const ny = Math.max(0, Math.min(rect.height - 260, e.clientY - rect.top - dy));
    setPlates((prev) => prev.map((p) => (p.id === id ? { ...p, x: nx, y: ny } : p)));
  };

  const handleUp = () => {
    dragOffset.current = null;
    setDraggingId(null);
  };

  const renderPlateContent = (id: PlatePos['id']) => {
    if (id === 'gdp') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B80F18] font-bold">
                WB WDI vs. IMF WEO (2024)
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#0A0A0A]">
                Nominal USD vs. PPP Output / Person
              </h3>
            </div>
            <Move className="w-3.5 h-3.5 text-[#5F584D] shrink-0" />
          </div>
          <div className="space-y-2.5">
            {VERIFIED_COUNTRIES.map((c) => {
              const nomPct = (c.wbGdpCap2024 / 92000) * 100;
              const pppPct = (c.imfPppCap2024 / 92000) * 100;
              return (
                <div
                  key={c.id}
                  onClick={() => setHighlightId(c.id)}
                  className={`cursor-pointer p-1 -mx-1 ${highlightId === c.id ? 'bg-[#EDE6D6]' : ''}`}
                >
                  <div className="flex justify-between font-mono text-[10px] tabular-nums">
                    <strong className="font-sans text-xs text-[#0A0A0A]">{c.country}</strong>
                    <span className="text-[#5F584D]">
                      ${c.wbGdpCap2024.toLocaleString()} → <strong className="text-[#B80F18]">${c.imfPppCap2024.toLocaleString()}</strong>
                    </span>
                  </div>
                  <div className="space-y-1 mt-0.5">
                    <div className="h-2 bg-[#E2D8C3]"><div className="h-full bg-[#141210]" style={{ width: `${nomPct}%` }} /></div>
                    <div className="h-2 bg-[#E2D8C3]"><div className="h-full bg-[#B80F18]" style={{ width: `${pppPct}%` }} /></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (id === 'scatter') {
      const w = 430;
      const h = 235;
      const pL = 40;
      const pR = 20;
      const pT = 20;
      const pB = 34;
      const xm = (v: number) => pL + (v / 95000) * (w - pL - pR);
      const ym = (v: number) => h - pB - ((v - 20) / 48) * (h - pT - pB);
      return (
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B80F18] font-bold">
                Live Regression · R² = {reg.r2.toFixed(2)} (n = {visibleCountries.length})
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#0A0A0A]">
                {usePpp ? 'IMF PPP' : 'WB Nominal'} vs. Gini Index
              </h3>
            </div>
            <Move className="w-3.5 h-3.5 text-[#5F584D] shrink-0" />
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto select-none">
            {[25, 35, 45, 55, 65].map((y) => (
              <g key={y}>
                <line x1={pL} x2={w - pR} y1={ym(y)} y2={ym(y)} stroke="#D7CCB6" strokeDasharray="3 4" />
                <text x={pL - 6} y={ym(y) + 3} textAnchor="end" fill="#5F584D" className="font-mono text-[8.5px]">{y}</text>
              </g>
            ))}
            {[0, 25000, 50000, 75000].map((x) => (
              <text key={x} x={xm(x)} y={h - 10} textAnchor="middle" fill="#5F584D" className="font-mono text-[8.5px]">${x / 1000}k</text>
            ))}
            <line
              x1={xm(2000)}
              y1={ym(reg.slope * 2000 + reg.intercept)}
              x2={xm(90000)}
              y2={ym(reg.slope * 90000 + reg.intercept)}
              stroke="#8C6E2E"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
            {visibleCountries.map((c) => {
              const cx = xm(usePpp ? c.imfPppCap2024 : c.wbGdpCap2024);
              const cy = ym(c.wbGini);
              return (
                <g key={c.id} className="data-pt cursor-pointer" onClick={() => setHighlightId(c.id)}>
                  {c.giniBasis === 'Consumption' ? (
                    <polygon points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`} fill="#B80F18" />
                  ) : (
                    <circle cx={cx} cy={cy} r={5.5} fill="#141210" />
                  )}
                  <text x={cx} y={cy - 9} textAnchor="middle" fill={highlightId === c.id ? '#B80F18' : '#141210'} className="font-mono text-[8.5px] font-bold">
                    {c.country}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#B80F18] font-bold">
              WID.world Distributional Spectrum
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#0A0A0A]">
              Income Split + Top-10% Wealth Diamond
            </h3>
          </div>
          <Move className="w-3.5 h-3.5 text-[#5F584D] shrink-0" />
        </div>
        <div className="space-y-2.5">
          {VERIFIED_COUNTRIES.map((c) => {
            const bot = c.bottom50Income ?? 15;
            const mid = Math.max(0, 100 - c.top10Income - bot);
            return (
              <div key={c.id} onClick={() => setHighlightId(c.id)} className="cursor-pointer">
                <div className="flex justify-between font-mono text-[10px] tabular-nums">
                  <strong className="font-sans text-xs text-[#0A0A0A]">{c.country}</strong>
                  <span className="text-[#5F584D]">Inc {c.top10Income}% · Wealth <strong className="text-[#8C6E2E]">{c.top10WealthPaper}%</strong></span>
                </div>
                <div className="relative h-4 flex border border-[#0A0A0A]/25 mt-0.5">
                  <div className="h-full bg-[#B80F18]" style={{ width: `${c.top10Income}%` }} />
                  <div className="h-full bg-[#C8B99A]" style={{ width: `${mid}%` }} />
                  <div className="h-full bg-[#4E5E66]" style={{ width: `${bot}%` }} />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-[#C99A2C] border border-[#0A0A0A]"
                    style={{ left: `${c.top10WealthPaper}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="room-enter max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EDE6D6]/20 pb-5">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C99A2C] font-bold">
            Room 03 · Data Laboratory (Draggable Chart Bench)
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF7F0] mt-1">
            Rearrange &amp; Stress-Test the Data
          </h2>
          <p className="font-sans text-sm text-[#DED5C4] mt-1.5 max-w-2xl">
            Drag any chart plate across the dark bench. Toggle PPP versus nominal USD, or exclude consumption-based Gini countries (India &amp; South Africa) to watch the OLS trendline recompute live.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setUsePpp((v) => !v)}
            className={`px-3 py-2 font-mono text-[10px] uppercase cursor-pointer border ${
              usePpp ? 'bg-[#C99A2C] border-[#C99A2C] text-[#0A0A0A] font-bold' : 'border-[#EDE6D6]/30 text-[#EDE6D6]'
            }`}
          >
            {usePpp ? 'Scale: IMF PPP' : 'Scale: WB Nominal'}
          </button>
          <button
            type="button"
            onClick={() => setExcludeConsumption((v) => !v)}
            className={`px-3 py-2 font-mono text-[10px] uppercase cursor-pointer border ${
              excludeConsumption ? 'bg-[#B80F18] border-[#B80F18] text-[#FAF7F0] font-bold' : 'border-[#EDE6D6]/30 text-[#EDE6D6]'
            }`}
          >
            {excludeConsumption ? 'Income-Only (n=4)' : 'Include Consumption (n=6)'}
          </button>
          <button
            type="button"
            onClick={() => setPlates(INIT_PLATES)}
            className="inline-flex items-center gap-1 px-3 py-2 border border-[#EDE6D6]/30 text-[#EDE6D6] font-mono text-[10px] uppercase cursor-pointer hover:bg-[#EDE6D6] hover:text-[#0A0A0A]"
          >
            <RotateCcw className="w-3 h-3" /> Reset Plates
          </button>
          <button
            type="button"
            onClick={onNextRoom}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-xs font-bold cursor-pointer"
          >
            <span>Average Experiment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop Draggable Surface */}
      <div
        ref={canvasRef}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
        className="hidden xl:block relative h-[760px] w-full bg-[#0C0B0A]/80 border border-[#EDE6D6]/18 overflow-hidden"
      >
        {plates.map((p) => {
          const z = 10 + zOrder.indexOf(p.id);
          const isDrag = draggingId === p.id;
          return (
            <div
              key={p.id}
              onPointerDown={(e) => handleDown(e, p)}
              style={{
                left: p.x,
                top: p.y,
                zIndex: z,
                transform: `rotate(${isDrag ? 0 : p.rot}deg) scale(${isDrag ? 1.02 : 1})`,
              }}
              className={`absolute w-[490px] archival-grid-bg bg-[#FBF7EE] text-[#0A0A0A] border-t-4 border-t-[#0A0A0A] p-5 cursor-grab active:cursor-grabbing select-none touch-none transition-transform duration-150 ${
                isDrag ? 'paper-lifted-shadow' : 'paper-stack-shadow'
              }`}
            >
              {renderPlateContent(p.id)}
            </div>
          );
        })}
      </div>

      {/* Mobile / Tablet Responsive Grid */}
      <div className="grid xl:hidden grid-cols-1 lg:grid-cols-2 gap-5">
        {(['gdp', 'scatter', 'shares'] as const).map((id) => (
          <div key={`m-${id}`} className="archival-grid-bg bg-[#FBF7EE] text-[#0A0A0A] border-t-4 border-t-[#0A0A0A] p-5 paper-stack-shadow">
            {renderPlateContent(id)}
          </div>
        ))}
      </div>

      {/* Direct Source Links Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {VERIFIED_SOURCES.map((s) => (
          <a
            key={s.name}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#181613] border border-[#EDE6D6]/18 p-3.5 hover:border-[#C99A2C] transition-colors flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-[#FAF7F0] font-serif text-sm font-semibold">
              <span>{s.name}</span>
              <ExternalLink className="w-3 h-3 text-[#C99A2C] shrink-0" />
            </div>
            <span className="font-mono text-[9.5px] text-[#C8B99A] leading-snug">{s.note}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
