import React, { useRef, useState } from 'react';
import { ArrowUpRight, Move, RotateCcw, RotateCw } from 'lucide-react';
import { RoutePage } from '../../types';
import { EvidenceTapeLabel } from './InvestigativeMotifs';

interface DeskArtifactsHubProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

interface DeskObject {
  id: string;
  roomName: string;
  code: string;
  title: string;
  metric: string;
  excerpt: string;
  reverseNote: string;
  image: string;
  scrim: string;
  route: RoutePage;
  routeId?: string;
  rotate: number;
  x: number;
  y: number;
}

const INITIAL_OBJECTS: DeskObject[] = [
  {
    id: 'obj-gwe',
    roomName: 'ARCHIVAL CASE ROOM',
    code: 'CASE 015',
    title: 'Growth Without Equality',
    metric: '6 Country Folders · Red-String Wall',
    excerpt: 'Open flippable country dossiers for Sweden, US, China, Brazil, South Africa & India.',
    reverseNote:
      'Key finding: The U.S. leads GDP per capita ($90,027) yet carries a Gini index (41.8) 12.5 points higher than Sweden (29.3). India’s 25.5 Gini is consumption-based.',
    image: '/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg',
    scrim: 'rgba(18, 16, 13, 0.72)',
    route: 'article',
    routeId: 'growth-without-equality-international-comparison',
    rotate: -2.5,
    x: 40,
    y: 34,
  },
  {
    id: 'obj-corp',
    roomName: 'CORPORATE BOARDROOM',
    code: 'CASE 019',
    title: 'Anatomy of a Corporate Failure',
    metric: '10–14 Qtr Warning Lead',
    excerpt: 'Enter the dark briefing room tracing EBITDA illusions vs. collapsing free cash flow.',
    reverseNote:
      'Key finding: Companies rarely collapse overnight. Operating cash flow diverges from reported profit years before refinancing freezes.',
    image: '/src/assets/images/editorial_exchange_architecture_1797645848411.jpg',
    scrim: 'rgba(20, 17, 14, 0.76)',
    route: 'article',
    routeId: 'anatomy-of-a-corporate-failure',
    rotate: 2.0,
    x: 345,
    y: 22,
  },
  {
    id: 'obj-disc',
    roomName: 'FINANCIAL NEWSROOM',
    code: 'CASE 016',
    title: 'The Psychology of a Discount',
    metric: '+38% Simulated Anchor Lift',
    excerpt: 'Copy-desk proof sheets showing why “30% off $100” outsells a plain “$70” price tag.',
    reverseNote:
      'Key finding: Reference-price anchoring and the Rule of 100 exploit proportional perception rather than real cash savings.',
    image: '/src/assets/images/macro_torn_red_banknote_1798203919549.jpg',
    scrim: 'rgba(72, 16, 18, 0.74)',
    route: 'article',
    routeId: 'psychology-of-a-discount',
    rotate: -1.8,
    x: 650,
    y: 44,
  },
  {
    id: 'obj-lab',
    roomName: 'DATA LABORATORY',
    code: 'LAB-01',
    title: 'Global Money-Flow Globe',
    metric: '20 Economies · Live Regression',
    excerpt: 'Rotate our dark orthographic globe and inspect cross-border capital and trade series.',
    reverseNote:
      'Interactive lab: Compare 24 years of OECD, BIS, and World Bank indicators or run live ordinary-least-squares scatter plots.',
    image: '/src/assets/images/macro_physical_evidence_board_1798203921063.jpg',
    scrim: 'rgba(14, 22, 26, 0.74)',
    route: 'datalab',
    rotate: 1.6,
    x: 955,
    y: 26,
  },
];

export const DeskArtifactsHub: React.FC<DeskArtifactsHubProps> = ({ onNavigate }) => {
  const [objects, setObjects] = useState<DeskObject[]>(INITIAL_OBJECTS);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zOrder, setZOrder] = useState<string[]>(INITIAL_OBJECTS.map((o) => o.id));
  const dragOffset = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);

  const bringToFront = (id: string) => {
    setZOrder((prev) => [...prev.filter((k) => k !== id), id]);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, obj: DeskObject) => {
    // Allow button clicks inside cards without starting drag
    if ((e.target as HTMLElement).closest('button')) return;
    if (!surfaceRef.current) return;
    const surfaceRect = surfaceRef.current.getBoundingClientRect();
    bringToFront(obj.id);
    setActiveId(obj.id);
    dragOffset.current = {
      id: obj.id,
      dx: e.clientX - surfaceRect.left - obj.x,
      dy: e.clientY - surfaceRect.top - obj.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current || !surfaceRef.current) return;
    const surfaceRect = surfaceRef.current.getBoundingClientRect();
    const { id, dx, dy } = dragOffset.current;
    const nx = Math.max(8, Math.min(surfaceRect.width - 280, e.clientX - surfaceRect.left - dx));
    const ny = Math.max(8, Math.min(surfaceRect.height - 230, e.clientY - surfaceRect.top - dy));
    setObjects((prev) => prev.map((o) => (o.id === id ? { ...o, x: nx, y: ny } : o)));
  };

  const handlePointerUp = () => {
    dragOffset.current = null;
    setActiveId(null);
  };

  const resetDesk = () => {
    setObjects(INITIAL_OBJECTS);
    setFlipped({});
  };

  return (
    <section className="room-desk border-y-2 border-[#0A0A0A] py-12 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0A0A0A]/25 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#B80F18] font-semibold">
              <Move className="w-3.5 h-3.5" />
              <span>Central Investigation Desk · Drag, Flip &amp; Enter Distinct Rooms</span>
            </div>
            <h2 className="font-condensed uppercase text-3xl sm:text-5xl font-bold text-[#0A0A0A] leading-none mt-1.5">
              Choose Your Environment
            </h2>
          </div>

          <button
            type="button"
            onClick={resetDesk}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0A0A0A]/30 bg-[#F7F2E8]/85 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#EDE6D6] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tidy Desk</span>
          </button>
        </div>

        {/* Desktop interactive draggable desk surface */}
        <div
          ref={surfaceRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="hidden xl:block relative h-[365px] w-full overflow-hidden border border-[#0A0A0A]/15 bg-[#D9CCB2]/35"
        >
          {objects.map((obj) => {
            const zIndex = 10 + zOrder.indexOf(obj.id);
            const isFlipped = Boolean(flipped[obj.id]);
            const isDragging = activeId === obj.id;
            return (
              <div
                key={obj.id}
                onPointerDown={(e) => handlePointerDown(e, obj)}
                style={{
                  left: obj.x,
                  top: obj.y,
                  zIndex,
                  transform: `rotate(${isDragging ? 0 : obj.rotate}deg) scale(${isDragging ? 1.03 : 1})`,
                }}
                className="flip-scene absolute w-[280px] h-[278px] cursor-grab active:cursor-grabbing transition-transform duration-150 select-none touch-none"
              >
                <div className={`flip-inner h-full ${isFlipped ? 'is-flipped' : ''}`}>
                  {/* Front */}
                  <div
                    className={`flip-face h-full relative overflow-hidden flex flex-col justify-between text-[#FAF7F0] ${
                      isDragging ? 'paper-lifted-shadow' : 'paper-stack-shadow'
                    } ring-1 ring-[#0A0A0A]/25`}
                  >
                    <img
                      src={obj.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.06]"
                    />
                    <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: obj.scrim }} />

                    <div className="relative z-10 p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#F3E8C8] font-semibold">
                          {obj.roomName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFlipped((p) => ({ ...p, [obj.id]: !p[obj.id] }))}
                          className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#FAF7F0]/35 font-mono text-[9px] uppercase hover:bg-black/35 cursor-pointer"
                        >
                          <RotateCw className="w-2.5 h-2.5" />
                          <span>Flip</span>
                        </button>
                      </div>
                      <h3 className="font-serif text-[1.35rem] font-semibold leading-tight">
                        {obj.title}
                      </h3>
                      <p className="text-[11.5px] text-[#E6DDD0] leading-snug">{obj.excerpt}</p>
                    </div>

                    <div className="relative z-10 p-4 border-t border-[#FAF7F0]/18 flex items-center justify-between gap-2 bg-black/25">
                      <span className="font-mono text-[9.5px] text-[#C8B99A]">{obj.code}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate(obj.route, obj.routeId)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-[11px] font-bold hover:bg-[#8E0B12] cursor-pointer whitespace-nowrap"
                      >
                        <span>Enter Room</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="flip-back h-full archival-grid-bg bg-[#F7F2E8] text-[#0A0A0A] border-2 border-[#0A0A0A] paper-stack-shadow p-4 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between border-b border-[#C2B49A] pb-2">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#B80F18] font-semibold">
                          REVERSE BRIEF · {obj.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFlipped((p) => ({ ...p, [obj.id]: false }))}
                          className="font-mono text-[9px] uppercase border border-[#0A0A0A]/30 px-2 py-0.5 hover:bg-[#0A0A0A] hover:text-[#FAF7F0] cursor-pointer"
                        >
                          Front
                        </button>
                      </div>
                      <div className="font-mono text-[10px] text-[#5F584D]">{obj.metric}</div>
                      <p className="text-xs text-[#28241F] leading-relaxed">{obj.reverseNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(obj.route, obj.routeId)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 bg-[#0A0A0A] text-[#EDE6D6] font-condensed uppercase tracking-[0.14em] text-xs font-bold hover:bg-[#B80F18] cursor-pointer"
                    >
                      <span>Open {obj.roomName}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="absolute bottom-3 left-4 pointer-events-none">
            <EvidenceTapeLabel text="DRAG FOLDERS TO REARRANGE · FLIP FOR REVERSE NOTES" />
          </div>
        </div>

        {/* Tablet & Mobile responsive grid fallback with flip + enter */}
        <div className="grid xl:hidden grid-cols-1 sm:grid-cols-2 gap-5">
          {objects.map((obj) => {
            const isFlipped = Boolean(flipped[obj.id]);
            return (
              <div key={`m-${obj.id}`} className="flip-scene h-[245px]">
                <div className={`flip-inner h-full ${isFlipped ? 'is-flipped' : ''}`}>
                  <div className="flip-face h-full relative overflow-hidden flex flex-col justify-between text-[#FAF7F0] paper-stack-shadow">
                    <img
                      src={obj.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: obj.scrim }} />
                    <div className="relative z-10 p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#F3E8C8]">
                          {obj.roomName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFlipped((p) => ({ ...p, [obj.id]: !p[obj.id] }))}
                          className="font-mono text-[9px] uppercase border border-[#FAF7F0]/35 px-2 py-0.5 cursor-pointer"
                        >
                          Flip
                        </button>
                      </div>
                      <h3 className="font-serif text-xl font-semibold leading-tight">{obj.title}</h3>
                      <p className="text-xs text-[#E6DDD0] leading-snug">{obj.excerpt}</p>
                    </div>
                    <div className="relative z-10 p-4 bg-black/25 flex items-center justify-between">
                      <span className="font-mono text-[9.5px] text-[#C8B99A]">{obj.code}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate(obj.route, obj.routeId)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase text-xs font-bold cursor-pointer"
                      >
                        <span>Enter Room</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flip-back h-full archival-grid-bg bg-[#F7F2E8] text-[#0A0A0A] border-2 border-[#0A0A0A] p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between border-b border-[#C2B49A] pb-1.5">
                        <span className="font-mono text-[9.5px] text-[#B80F18] font-semibold">REVERSE BRIEF</span>
                        <button
                          type="button"
                          onClick={() => setFlipped((p) => ({ ...p, [obj.id]: false }))}
                          className="font-mono text-[9px] underline cursor-pointer"
                        >
                          Front
                        </button>
                      </div>
                      <p className="text-xs mt-2.5 leading-relaxed">{obj.reverseNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(obj.route, obj.routeId)}
                      className="w-full py-2 bg-[#0A0A0A] text-[#EDE6D6] font-condensed uppercase text-xs font-bold cursor-pointer"
                    >
                      Enter Room →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
