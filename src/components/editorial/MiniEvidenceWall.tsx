import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { RoutePage } from '../../types';

interface MiniEvidenceWallProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

interface WallNode {
  id: string;
  label: string;
  figure: string;
  subtitle: string;
  xPct: number;
  yPct: number;
  route: RoutePage;
  routeId?: string;
  tilt: number;
}

const BOARD_BG = '/src/assets/images/macro_physical_evidence_board_1798203921063.jpg';

const INITIAL_NODES: WallNode[] = [
  {
    id: 'n-growth',
    label: 'FILE 01 // LEAD',
    figure: '6 Nations',
    subtitle: 'Growth Without Equality',
    xPct: 16,
    yPct: 30,
    route: 'article',
    routeId: 'growth-without-equality-international-comparison',
    tilt: -2.2,
  },
  {
    id: 'n-wages',
    label: 'FILE 02 // LABOUR',
    figure: '+41.2 pts',
    subtitle: 'Productivity vs. Median Pay',
    xPct: 50,
    yPct: 22,
    route: 'article',
    routeId: 'productivity-compensation-decoupling',
    tilt: 1.8,
  },
  {
    id: 'n-index',
    label: 'FILE 03 // EQUITY',
    figure: '54 / 500',
    subtitle: 'Effective S&P 500 Breadth',
    xPct: 81,
    yPct: 34,
    route: 'article',
    routeId: 'equity-index-concentration-passive-flows',
    tilt: -1.4,
  },
  {
    id: 'n-housing',
    label: 'FILE 04 // CREDIT',
    figure: '135,000',
    subtitle: 'Tokyo Permits vs. England',
    xPct: 31,
    yPct: 72,
    route: 'article',
    routeId: 'metropolitan-housing-supply-elasticity',
    tilt: 1.5,
  },
  {
    id: 'n-simpson',
    label: 'AUDIT // PARADOX',
    figure: '+4.7%',
    subtitle: '2020 Composition Spike',
    xPct: 68,
    yPct: 74,
    route: 'detective',
    routeId: 'case-simpson',
    tilt: -2,
  },
];

const EDGES: [string, string][] = [
  ['n-growth', 'n-wages'],
  ['n-wages', 'n-index'],
  ['n-growth', 'n-housing'],
  ['n-wages', 'n-simpson'],
  ['n-housing', 'n-simpson'],
  ['n-index', 'n-simpson'],
];

export const MiniEvidenceWall: React.FC<MiniEvidenceWallProps> = ({ onNavigate }) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [nodes, setNodes] = useState<WallNode[]>(INITIAL_NODES);
  const [activeId, setActiveId] = useState<string>('n-growth');
  const [dragId, setDragId] = useState<string | null>(null);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    setDragId(id);
    setActiveId(id);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragId || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const xPct = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(16, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    setNodes((prev) => prev.map((n) => (n.id === dragId ? { ...n, xPct, yPct } : n)));
  };

  const handlePointerUp = () => setDragId(null);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const activeNode = nodeMap.get(activeId) ?? nodes[0];

  return (
    <section
      id="strings-anchor"
      className="relative w-full bg-[#0E0D0B] text-[#EDE6D6] border-y-2 border-[#11100E] py-14 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EDE6D6]/20 pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D9A62E]">
              04 // Puppet Strings · Connected Evidence
            </div>
            <h2 className="font-condensed uppercase text-4xl sm:text-5xl font-bold text-[#FAF7F0] leading-none mt-1">
              Interactive Evidence Wall
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('board')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#D92323] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-sm font-bold hover:bg-[#B81D24] transition-colors cursor-pointer"
          >
            <span>Open Full Wall</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Slate Evidence Board with Real Red SVG Strings */}
        <div
          ref={boardRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full h-[460px] sm:h-[500px] border border-[#EDE6D6]/22 overflow-hidden bg-[#141311] shadow-[0_28px_72px_rgba(0,0,0,0.6)] select-none touch-none"
        >
          <img
            src={BOARD_BG}
            alt="Archival slate evidence wall"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.42] contrast-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_15%,rgba(10,10,10,0.78)_100%)]"
          />

          {/* Elastic SVG Red Strings connecting pinned index cards */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {EDGES.map(([aId, bId]) => {
              const a = nodeMap.get(aId);
              const b = nodeMap.get(bId);
              if (!a || !b) return null;
              const linked = aId === activeId || bId === activeId;
              const midX = (a.xPct + b.xPct) / 2;
              const midY = (a.yPct + b.yPct) / 2 + 3.2; // subtle gravity sag
              return (
                <path
                  key={`${aId}-${bId}`}
                  d={`M ${a.xPct} ${a.yPct} Q ${midX} ${midY} ${b.xPct} ${b.yPct}`}
                  fill="none"
                  stroke={linked ? '#E52E2E' : '#8F1E1E'}
                  strokeWidth={linked ? 0.55 : 0.3}
                  strokeOpacity={linked ? 0.96 : 0.6}
                />
              );
            })}
          </svg>

          {/* Draggable Pinned Evidence Cards */}
          {nodes.map((node) => {
            const isActive = node.id === activeId;
            return (
              <div
                key={node.id}
                style={{
                  left: `${node.xPct}%`,
                  top: `${node.yPct}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  isActive || dragId === node.id ? 'z-20' : 'z-10'
                }`}
              >
                <motion.div
                  onPointerDown={(e) => handlePointerDown(e, node.id)}
                  animate={{
                    scale: dragId === node.id ? 1.07 : isActive ? 1.03 : 1,
                    rotate: dragId === node.id ? 0 : node.tilt,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className={`relative w-[150px] sm:w-[196px] bg-[#F5EFE1] text-[#11100E] border p-3 sm:p-3.5 cursor-grab active:cursor-grabbing shadow-[0_14px_30px_rgba(0,0,0,0.65)] ${
                    isActive ? 'border-[#D92323] border-2' : 'border-[#11100E]'
                  }`}
                >
                  {/* Brass/Red Thumbtack Pin */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#D92323] border border-[#5A0E0E] shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
                  />
                  <div className="font-mono text-[9.5px] tracking-[0.08em] text-[#5A5349] truncate">
                    {node.label}
                  </div>
                  <div className="font-condensed text-2xl sm:text-3xl font-bold text-[#D92323] tabular-nums leading-tight mt-0.5">
                    {node.figure}
                  </div>
                  <div className="font-serif text-xs sm:text-sm font-semibold text-[#11100E] leading-snug mt-0.5">
                    {node.subtitle}
                  </div>
                </motion.div>
              </div>
            );
          })}

          {/* Corner Inspector Strip */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#E8E0CC]/85 bg-[#11100E]/82 px-2.5 py-1 border border-[#EDE6D6]/20">
              Drag pinned cards to pull strings
            </span>
            <button
              type="button"
              onClick={() => onNavigate(activeNode.route, activeNode.routeId)}
              className="pointer-events-auto font-mono text-[10.5px] uppercase tracking-[0.08em] bg-[#E8E0CC] text-[#11100E] px-3 py-1 font-semibold hover:bg-[#FAF7F0] cursor-pointer"
            >
              Open “{activeNode.subtitle}” →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
