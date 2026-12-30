import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Link2, Network, RotateCcw } from 'lucide-react';
import { RoutePage } from '../types';
import {
  BOARD_EDGES,
  BOARD_NODE_STYLES,
  BoardNodeType,
  EvidenceNode,
  INITIAL_BOARD_NODES,
} from '../data/evidenceBoard';
import { CrosshairMark, EvidenceTapeLabel, RedactedText, StampMark } from '../components/editorial/InvestigativeMotifs';

interface EvidenceBoardPageProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

const CANVAS_W = 1200;
const CANVAS_H = 720;

const EVIDENCE_WALL_BG = '/src/assets/images/macro_physical_evidence_board_1798203921063.jpg';

export const EvidenceBoardPage: React.FC<EvidenceBoardPageProps> = ({ onNavigate }) => {
  const [nodes, setNodes] = useState<EvidenceNode[]>(INITIAL_BOARD_NODES);
  const [selectedId, setSelectedId] = useState<string>('inv-index');
  const [filterType, setFilterType] = useState<'all' | BoardNodeType>('all');
  const [followMoney, setFollowMoney] = useState<boolean>(true);
  const [revealAll, setRevealAll] = useState<boolean>(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [stringMode, setStringMode] = useState<boolean>(false);
  const [stringStartId, setStringStartId] = useState<string | null>(null);
  const [customEdges, setCustomEdges] = useState<{ id: string; from: string; to: string; label: string }[]>(() => {
    try {
      const raw = localStorage.getItem('undercurrent_board_custom_strings_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const svgRef = useRef<SVGSVGElement | null>(null);

  const persistCustomEdges = (next: { id: string; from: string; to: string; label: string }[]) => {
    setCustomEdges(next);
    try {
      localStorage.setItem('undercurrent_board_custom_strings_v1', JSON.stringify(next));
    } catch {}
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? nodes[0],
    [nodes, selectedId]
  );

  const connectedEdges = useMemo(() => {
    return BOARD_EDGES.filter((e) => e.from === selectedId || e.to === selectedId);
  }, [selectedId]);

  const connectedIds = useMemo(() => {
    const s = new Set<string>([selectedId]);
    for (const e of connectedEdges) {
      s.add(e.from);
      s.add(e.to);
    }
    return s;
  }, [selectedId, connectedEdges]);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (stringMode) {
      if (!stringStartId) {
        setStringStartId(id);
        setSelectedId(id);
        return;
      }
      if (stringStartId !== id) {
        const already = customEdges.some(
          (ce) => (ce.from === stringStartId && ce.to === id) || (ce.from === id && ce.to === stringStartId)
        );
        if (!already) {
          persistCustomEdges([
            ...customEdges,
            { id: `ce-${Date.now()}`, from: stringStartId, to: id, label: 'Custom link' },
          ]);
        }
      }
      setStringStartId(null);
      setSelectedId(id);
      return;
    }
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDraggingId(id);
    setSelectedId(id);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(85, Math.min(CANVAS_W - 85, ((e.clientX - rect.left) / rect.width) * CANVAS_W));
    const y = Math.max(55, Math.min(CANVAS_H - 55, ((e.clientY - rect.top) / rect.height) * CANVAS_H));
    setNodes((prev) => prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n)));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const resetBoard = () => {
    setNodes(INITIAL_BOARD_NODES);
    setFilterType('all');
    setSelectedId('inv-index');
    setStringMode(false);
    setStringStartId(null);
    persistCustomEdges([]);
  };

  const nodeMap = useMemo(() => {
    const m = new Map<string, EvidenceNode>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  const visibleIds = useMemo(() => {
    if (filterType === 'all') return new Set(nodes.map((n) => n.id));
    return new Set(nodes.filter((n) => n.type === filterType).map((n) => n.id));
  }, [nodes, filterType]);

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-[#0A0A0A] text-[#EDE6D6] overflow-hidden">
      {/* Photorealistic Physical Evidence Wall Backdrop */}
      <img
        src={EVIDENCE_WALL_BG}
        alt="Physical charcoal slate evidence wall with pinned archival sheets, brass pushpins, and crimson twine"
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.38] contrast-[1.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 forensic-grid-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/76 via-[#0A0A0A]/58 to-[#0A0A0A]/90"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Header Bar */}
        <header className="pb-5 border-b border-[#EDE6D6]/20 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E6A3A3]">
              <CrosshairMark size={14} className="text-[#B80F18]" />
              <span>Evidence Network · {nodes.length} Linked Entities · {BOARD_EDGES.length} Connections</span>
            </div>
            <h1 className="font-condensed uppercase text-4xl sm:text-6xl font-bold tracking-[0.01em] text-[#EDE6D6] leading-none mt-2">
              The Evidence Board
            </h1>
            <p className="mt-2.5 text-sm text-[#C8B99A] max-w-2xl leading-relaxed">
              Trace how index concentration, monetary shifts, corporate payouts, and statistical lag reinforce one another. Click any dossier node to isolate its strings, or drag cards to reorganize your wall.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStringMode((v) => !v);
                setStringStartId(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                stringMode
                  ? 'bg-[#B80F18] border-[#B80F18] text-[#FAF7F0] ring-2 ring-[#E6A3A3]'
                  : 'border-[#EDE6D6]/30 text-[#EDE6D6] hover:border-[#B80F18]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{stringMode ? 'String Mode ON' : 'Tie Red String'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFollowMoney((v) => !v)}
              className={`px-3.5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                followMoney
                  ? 'bg-[#C99A2C] border-[#C99A2C] text-[#0A0A0A]'
                  : 'border-[#EDE6D6]/30 text-[#EDE6D6] hover:border-[#C99A2C]'
              }`}
            >
              {followMoney ? 'Money Flow: Active' : 'Highlight Money Flow'}
            </button>
            <button
              type="button"
              onClick={() => setRevealAll((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border border-[#EDE6D6]/30 text-[#EDE6D6] hover:border-[#EDE6D6] transition-colors cursor-pointer whitespace-nowrap"
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealAll ? 'Redact Notes' : 'Declassify Notes'}</span>
            </button>
            <button
              type="button"
              onClick={resetBoard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border border-[#EDE6D6]/30 text-[#EDE6D6] hover:bg-[#EDE6D6] hover:text-[#0A0A0A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Board</span>
            </button>
          </div>
        </header>

        {/* Node Category Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Nodes' },
                { id: 'investigation', label: 'Investigations' },
                { id: 'institution', label: 'Institutions & Capital' },
                { id: 'event', label: 'Structural Events' },
                { id: 'finding', label: 'Empirical Findings' },
              ] as { id: 'all' | BoardNodeType; label: string }[]
            ).map((tab) => {
              const active = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#B80F18] text-[#EDE6D6] font-semibold'
                      : 'bg-[#181614]/85 border border-[#EDE6D6]/18 text-[#C8B99A] hover:text-[#EDE6D6] hover:border-[#EDE6D6]/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-[#9A9082] hidden sm:inline">
            Drag any card to rearrange · Click to highlight strings
          </span>
        </div>

        {/* Main Interactive Network Canvas (8 cols) + Active Case File Inspector (4 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Corkboard / Puppet Network */}
          <div className="xl:col-span-8 bg-[#0A0A0A]/62 backdrop-blur-[1px] border border-[#EDE6D6]/20 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-x-auto relative">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="w-full h-auto min-w-[760px] select-none touch-none"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <defs>
                <filter id="nodeShadow" x="-15%" y="-15%" width="130%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity="0.6" />
                </filter>
              </defs>

              {/* Connecting Relationship Strings */}
              {BOARD_EDGES.map((edge, idx) => {
                const a = nodeMap.get(edge.from);
                const b = nodeMap.get(edge.to);
                if (!a || !b) return null;
                const touchesSelected = edge.from === selectedId || edge.to === selectedId;
                const passesFilter = visibleIds.has(edge.from) && visibleIds.has(edge.to);
                const isMoney = Boolean(edge.moneyFlow && followMoney);

                const strokeColor = touchesSelected
                  ? isMoney
                    ? '#C99A2C'
                    : '#B80F18'
                  : isMoney
                  ? '#C99A2C'
                  : '#EDE6D6';
                const strokeOpacity = touchesSelected ? 0.95 : passesFilter ? (isMoney ? 0.34 : 0.14) : 0.05;
                const strokeWidth = touchesSelected ? 2.2 : isMoney ? 1.3 : 0.9;

                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2;

                return (
                  <g key={`edge-${idx}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={strokeColor}
                      strokeOpacity={strokeOpacity}
                      strokeWidth={strokeWidth}
                      strokeDasharray={isMoney && touchesSelected ? '8 6' : undefined}
                      className={isMoney && touchesSelected ? 'string-flow' : undefined}
                    />
                    {touchesSelected && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x={-48}
                          y={-9}
                          width={96}
                          height={18}
                          fill="#0A0A0A"
                          fillOpacity={0.92}
                          stroke={strokeColor}
                          strokeWidth={0.7}
                        />
                        <text
                          textAnchor="middle"
                          y={3.5}
                          className="font-mono text-[8.5px] uppercase tracking-[0.08em]"
                          fill={strokeColor}
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* User-tied Custom Red Strings */}
              {customEdges.map((edge) => {
                const a = nodeMap.get(edge.from);
                const b = nodeMap.get(edge.to);
                if (!a || !b) return null;
                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2 + 16;
                return (
                  <g key={edge.id}>
                    <path
                      d={`M ${a.x} ${a.y - 26} Q ${midX} ${midY} ${b.x} ${b.y - 26}`}
                      fill="none"
                      stroke="#E0323B"
                      strokeWidth={2.4}
                      strokeOpacity={0.95}
                    />
                    <g
                      transform={`translate(${midX}, ${midY - 8})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        persistCustomEdges(customEdges.filter((ce) => ce.id !== edge.id));
                      }}
                      className="cursor-pointer"
                    >
                      <rect x={-46} y={-9} width={92} height={18} fill="#0A0A0A" stroke="#E0323B" strokeWidth={0.9} />
                      <text textAnchor="middle" y={3.5} className="font-mono text-[8.5px]" fill="#FAF7F0">
                        {edge.label} ✕
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Draggable Evidence Cards */}
              {nodes.map((node) => {
                const style = BOARD_NODE_STYLES[node.type];
                const isSelected = node.id === selectedId;
                const isConnected = connectedIds.has(node.id);
                const passesFilter = visibleIds.has(node.id);
                const dimmed = (!isConnected && !isSelected) || !passesFilter;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onPointerDown={(e) => handlePointerDown(e, node.id)}
                    style={{ opacity: dimmed ? 0.32 : 1, transition: draggingId === node.id ? 'none' : 'opacity 200ms ease' }}
                    className={stringMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}
                    filter="url(#nodeShadow)"
                  >
                    {/* Hanging Puppet Pin */}
                    <circle cx={0} cy={-27} r={3.5} fill={isSelected ? '#B80F18' : style.border} />
                    <line x1={0} y1={-55} x2={0} y2={-27} stroke={style.border} strokeOpacity={0.35} strokeWidth={0.8} />

                    {/* Card Body */}
                    <rect
                      x={-76}
                      y={-26}
                      width={152}
                      height={54}
                      fill={isSelected ? '#231715' : style.bg}
                      stroke={isSelected ? '#B80F18' : style.border}
                      strokeWidth={isSelected ? 2.2 : 1.1}
                    />
                    {/* Top micro label */}
                    <text
                      x={-67}
                      y={-11}
                      fill={isSelected ? '#E6A3A3' : style.border}
                      className="font-mono text-[8.5px] font-semibold tracking-[0.12em]"
                    >
                      {node.code}
                    </text>
                    {node.metric && (
                      <text
                        x={67}
                        y={-11}
                        textAnchor="end"
                        fill="#C8B99A"
                        className="font-mono text-[8px] tabular-nums"
                      >
                        {node.metric}
                      </text>
                    )}
                    {/* Node title */}
                    <text
                      x={-67}
                      y={10}
                      fill={style.color}
                      className="font-sans text-[11.5px] font-semibold"
                    >
                      {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Dossier Inspector Panel (Bone Paper Contrast!) */}
          <aside className="xl:col-span-4 archival-grid-bg bg-[#EDE6D6] text-[#0A0A0A] shadow-[0_24px_56px_rgba(0,0,0,0.65)] ring-1 ring-[#0A0A0A]/20 p-6 sm:p-7 space-y-5 relative">
            <div className="absolute -top-3 left-6">
              <EvidenceTapeLabel text={`DOSSIER · ${selectedNode.code}`} />
            </div>

            <div className="pt-3 flex items-start justify-between gap-3 border-b border-[#C2B49A] pb-4">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5F584D]">
                  {BOARD_NODE_STYLES[selectedNode.type].label}
                </div>
                <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#0A0A0A] leading-tight mt-1">
                  {selectedNode.label}
                </h2>
              </div>
              <StampMark
                label={selectedNode.provenance === 'Public Data' ? 'VERIFIED' : 'SIMULATED'}
                tone={selectedNode.provenance === 'Public Data' ? 'olive' : 'red'}
              />
            </div>

            {selectedNode.metric && (
              <div className="bg-[#F7F2E8] p-4 ring-1 ring-[#0A0A0A]/10 flex items-baseline justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5F584D]">
                  Key Metric
                </span>
                <span className="font-condensed text-2xl font-bold text-[#B80F18] tabular-nums">
                  {selectedNode.metric}
                </span>
              </div>
            )}

            <p className="text-sm text-[#322E29] leading-relaxed">{selectedNode.summary}</p>

            {/* Redacted Classified Annotation */}
            <div className="bg-[#DDD3BE]/70 p-4 space-y-2 border border-[#C2B49A]">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B80F18] font-semibold flex items-center justify-between">
                <span>Hidden Context (Click to Declassify)</span>
                <Network className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs leading-relaxed text-[#0A0A0A]">
                <RedactedText revealed={revealAll}>{selectedNode.redactedNote}</RedactedText>
              </p>
            </div>

            {/* Connected Strings List */}
            <div className="space-y-2">
              <div className="font-condensed uppercase tracking-[0.16em] text-xs font-semibold text-[#5F584D]">
                Connected Strings ({connectedEdges.length})
              </div>
              <div className="divide-y divide-[#C2B49A] border-t border-b border-[#0A0A0A]/25 max-h-[210px] overflow-y-auto">
                {connectedEdges.map((e, i) => {
                  const otherId = e.from === selectedId ? e.to : e.from;
                  const other = nodeMap.get(otherId);
                  if (!other) return null;
                  return (
                    <button
                      key={`conn-${i}`}
                      type="button"
                      onClick={() => setSelectedId(otherId)}
                      className="w-full py-2.5 px-1 text-left flex items-center justify-between gap-2 hover:bg-[#F7F2E8] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0A0A0A] truncate">{other.label}</div>
                        <div className="font-mono text-[10px] text-[#5F584D]">
                          {e.from === selectedId ? '→' : '←'} {e.label}
                        </div>
                      </div>
                      <span
                        className="font-mono text-[9.5px] shrink-0 uppercase font-semibold"
                        style={{ color: e.moneyFlow ? '#9A7114' : '#5B6B73' }}
                      >
                        {e.moneyFlow ? 'Capital' : 'Link'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct Case File Action */}
            {selectedNode.route && (
              <button
                type="button"
                onClick={() => onNavigate(selectedNode.route!, selectedNode.routeId)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0A0A0A] text-[#EDE6D6] font-condensed uppercase tracking-[0.16em] text-xs font-semibold hover:bg-[#B80F18] transition-colors cursor-pointer"
              >
                <span>
                  {selectedNode.route === 'article' ? 'Open Full Case File' : 'Inspect in Data Lab'}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};
