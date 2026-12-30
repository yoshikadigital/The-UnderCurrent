import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Download,
  ExternalLink,
  FolderOpen,
  Link2,
  Move,
  Pin,
  Plus,
  Quote,
  RotateCcw,
  RotateCw,
  Scissors,
  Trash2,
  X,
} from 'lucide-react';
import { Investigation, RoutePage } from '../../types';
import { useDossier } from '../../context/DossierContext';
import { downloadCsv } from '../../utils/stats';
import { CitationModal } from '../CitationModal';
import { FULL_MONOGRAPHS } from '../../data/fullMonographs';
import { FullMonographReader } from '../editorial/FullMonographReader';
import { ForensicLoupe } from '../editorial/ForensicLoupe';
import { EvidenceTapeLabel, StampMark } from '../editorial/InvestigativeMotifs';
import { VERIFIED_COUNTRIES, VERIFIED_SOURCES, VerifiedCountry } from './envData';
import { DataLabRoom } from './DataLabRoom';
import { AverageExperimentRoom } from './AverageExperimentRoom';

export type RoomId = 'casefile' | 'archive' | 'lab' | 'average' | 'wall';

interface PhysicalInvestigationEnvProps {
  investigation: Investigation;
  onNavigate: (page: RoutePage, id?: string) => void;
}

interface StickyNote {
  id: string;
  label: string;
  body: string;
  x: number;
  y: number;
  rot: number;
  bg: string;
  ink: string;
}

interface FolderPlacement {
  id: string;
  x: number;
  y: number;
  rot: number;
}

interface WallNode {
  id: string;
  label: string;
  sublabel: string;
  metric: string;
  x: number;
  y: number;
  tone: 'country' | 'finding' | 'note';
  color: string;
}

interface WallEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  custom?: boolean;
}

const ROOMS: { id: RoomId; num: string; label: string }[] = [
  { id: 'casefile', num: '01', label: 'Case File' },
  { id: 'archive', num: '02', label: 'Country Archive' },
  { id: 'lab', num: '03', label: 'Data Lab' },
  { id: 'average', num: '04', label: 'Average Experiment' },
  { id: 'wall', num: '05', label: 'Evidence Wall' },
];

const INIT_CASE_STICKIES: StickyNote[] = [
  {
    id: 'st-1',
    label: 'AUDIT NOTE · 01',
    body: 'Compare Sweden ($57.5k WB) vs. U.S. ($86.4k WB): +$28.9k higher mean, yet Gini is 12.5 points worse.',
    x: 24,
    y: 26,
    rot: -2.2,
    bg: '#F4E6BE',
    ink: '#1E1912',
  },
  {
    id: 'st-2',
    label: 'BASIS WARNING',
    body: 'India (25.5) & recent South Africa (54.1) measure consumption, not income. Never plot blindly.',
    x: 24,
    y: 205,
    rot: 1.8,
    bg: '#EDE6D6',
    ink: '#1E1912',
  },
];

const DEFAULT_WALL_NODES: WallNode[] = [
  { id: 'c-se', label: 'Sweden', sublabel: 'Income Basis', metric: 'Gini 29.3 · $72.3k PPP', x: 160, y: 120, tone: 'country', color: '#4E5E66' },
  { id: 'c-us', label: 'United States', sublabel: 'Income Basis', metric: 'Gini 41.8 · $86.4k PPP', x: 470, y: 95, tone: 'country', color: '#1C1A17' },
  { id: 'c-cn', label: 'China', sublabel: 'Income Basis', metric: 'Gini 35.7 · $27.2k PPP', x: 790, y: 120, tone: 'country', color: '#6B5524' },
  { id: 'c-br', label: 'Brazil', sublabel: 'Income Basis', metric: 'Gini 51.6 · $22.3k PPP', x: 780, y: 390, tone: 'country', color: '#464A2B' },
  { id: 'c-za', label: 'South Africa', sublabel: 'Consumption (IES)', metric: 'Gini 54.1 · Top10 W 85.7%', x: 475, y: 425, tone: 'country', color: '#7A1C1F' },
  { id: 'c-in', label: 'India', sublabel: 'Consumption (HCES)', metric: 'Gini 25.5 · Top10 I 58%', x: 170, y: 390, tone: 'country', color: '#8C6E2E' },
  { id: 'f-wealth', label: 'Wealth > Income', sublabel: 'WID.world', metric: 'Up to 85.7% Top 10%', x: 630, y: 255, tone: 'finding', color: '#7A1C1F' },
  { id: 'f-basis', label: 'Basis Distortion', sublabel: 'Methodology', metric: 'Spend ≠ Income Saved', x: 315, y: 260, tone: 'finding', color: '#5A4A24' },
];

const DEFAULT_WALL_EDGES: WallEdge[] = [
  { id: 'e-1', from: 'c-se', to: 'c-us', label: '+12.5 pt Gini gap' },
  { id: 'e-2', from: 'c-cn', to: 'c-br', label: 'Close PPP, +15.9 Gini' },
  { id: 'e-3', from: 'c-br', to: 'f-wealth', label: '70–72% top-10% wealth' },
  { id: 'e-4', from: 'c-za', to: 'f-wealth', label: '85.7% top-10% wealth' },
  { id: 'e-5', from: 'c-in', to: 'f-basis', label: 'Consumption Gini caveat' },
];

const STORAGE_NODES_KEY = 'undercurrent_phys_wall_nodes_v2';
const STORAGE_EDGES_KEY = 'undercurrent_phys_wall_edges_v2';
const WALL_W = 960;
const WALL_H = 540;

const INIT_FOLDERS: FolderPlacement[] = VERIFIED_COUNTRIES.map((c) => ({
  id: c.id,
  x: c.initPos.x,
  y: c.initPos.y,
  rot: c.initPos.rot,
}));

export const PhysicalInvestigationEnv: React.FC<PhysicalInvestigationEnvProps> = ({
  investigation,
  onNavigate,
}) => {
  const { isSaved, toggleSaved } = useDossier();
  const saved = isSaved(investigation.slug);

  const [room, setRoom] = useState<RoomId>('casefile');
  const [manuscriptOpen, setManuscriptOpen] = useState(false);
  const [citationOpen, setCitationOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Room 01: Case File state
  const [sealBroken, setSealBroken] = useState(false);
  const [folderOpened, setFolderOpened] = useState(false);
  const [thesisPeeled, setThesisPeeled] = useState(false);
  const [stickies, setStickies] = useState<StickyNote[]>(INIT_CASE_STICKIES);
  const [stickyZ, setStickyZ] = useState<string[]>(['st-1', 'st-2']);
  const [draggingSticky, setDraggingSticky] = useState<string | null>(null);
  const stickyOffset = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const stickyBoardRef = useRef<HTMLDivElement | null>(null);

  // Room 02: Country Archive state
  const [folderPos, setFolderPos] = useState<FolderPlacement[]>(INIT_FOLDERS);
  const [folderZ, setFolderZ] = useState<string[]>(VERIFIED_COUNTRIES.map((c) => c.id));
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [openCountry, setOpenCountry] = useState<VerifiedCountry | null>(null);
  const [draggingFolder, setDraggingFolder] = useState<string | null>(null);
  const folderOffset = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const archiveTableRef = useRef<HTMLDivElement | null>(null);

  // Room 05: Evidence Wall state (persisted)
  const [wallNodes, setWallNodes] = useState<WallNode[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NODES_KEY);
      if (raw) return JSON.parse(raw) as WallNode[];
    } catch {}
    return DEFAULT_WALL_NODES;
  });
  const [wallEdges, setWallEdges] = useState<WallEdge[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_EDGES_KEY);
      if (raw) return JSON.parse(raw) as WallEdge[];
    } catch {}
    return DEFAULT_WALL_EDGES;
  });
  const [stringMode, setStringMode] = useState(false);
  const [stringStartId, setStringStartId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [conclusionOpen, setConclusionOpen] = useState(false);
  const wallSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NODES_KEY, JSON.stringify(wallNodes));
    } catch {}
  }, [wallNodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EDGES_KEY, JSON.stringify(wallEdges));
    } catch {}
  }, [wallEdges]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleDownloadCsv = () => {
    downloadCsv(
      investigation.csvFilename,
      investigation.csvHeaders,
      investigation.csvRows,
      `${investigation.title} — ${investigation.provenanceDetail}`
    );
  };

  const nodeMap = useMemo(() => {
    const m = new Map<string, WallNode>();
    wallNodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [wallNodes]);

  // --- Room 01 sticky dragging ---
  const onStickyDown = (e: React.PointerEvent<HTMLDivElement>, st: StickyNote) => {
    const rect = stickyBoardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setStickyZ((prev) => [...prev.filter((k) => k !== st.id), st.id]);
    setDraggingSticky(st.id);
    stickyOffset.current = {
      id: st.id,
      dx: e.clientX - rect.left - st.x,
      dy: e.clientY - rect.top - st.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onStickyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stickyOffset.current || !stickyBoardRef.current) return;
    const rect = stickyBoardRef.current.getBoundingClientRect();
    const { id, dx, dy } = stickyOffset.current;
    const nx = Math.max(8, Math.min(rect.width - 230, e.clientX - rect.left - dx));
    const ny = Math.max(8, Math.min(rect.height - 135, e.clientY - rect.top - dy));
    setStickies((prev) => prev.map((s) => (s.id === id ? { ...s, x: nx, y: ny } : s)));
  };

  const onStickyUp = () => {
    stickyOffset.current = null;
    setDraggingSticky(null);
  };

  // --- Room 02 folder dragging & rotating ---
  const bringFolderFront = (id: string) => {
    setFolderZ((prev) => [...prev.filter((k) => k !== id), id]);
  };

  const onFolderDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const rect = archiveTableRef.current?.getBoundingClientRect();
    const pos = folderPos.find((f) => f.id === id);
    if (!rect || !pos) return;
    bringFolderFront(id);
    setDraggingFolder(id);
    folderOffset.current = {
      id,
      dx: e.clientX - rect.left - pos.x,
      dy: e.clientY - rect.top - pos.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onFolderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!folderOffset.current || !archiveTableRef.current) return;
    const rect = archiveTableRef.current.getBoundingClientRect();
    const { id, dx, dy } = folderOffset.current;
    const nx = Math.max(8, Math.min(rect.width - 310, e.clientX - rect.left - dx));
    const ny = Math.max(8, Math.min(rect.height - 220, e.clientY - rect.top - dy));
    setFolderPos((prev) => prev.map((f) => (f.id === id ? { ...f, x: nx, y: ny } : f)));
  };

  const onFolderUp = () => {
    folderOffset.current = null;
    setDraggingFolder(null);
  };

  const rotateFolder = (id: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    bringFolderFront(id);
    setFolderPos((prev) =>
      prev.map((f) => (f.id === id ? { ...f, rot: Math.max(-18, Math.min(18, f.rot + delta)) } : f))
    );
  };

  const toggleFlip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    bringFolderFront(id);
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const pinCountryToWall = (c: VerifiedCountry, e: React.MouseEvent) => {
    e.stopPropagation();
    const nid = `c-${c.id}`;
    if (!wallNodes.some((n) => n.id === nid)) {
      setWallNodes((prev) => [
        ...prev,
        {
          id: nid,
          label: c.country,
          sublabel: `${c.giniBasis}`,
          metric: `Gini ${c.wbGini.toFixed(1)} · $${(c.imfPppCap2024 / 1000).toFixed(1)}k PPP`,
          x: 180 + (prev.length % 4) * 185,
          y: 120 + (prev.length % 3) * 140,
          tone: 'country',
          color: c.folderBg,
        },
      ]);
      flash(`Pinned ${c.country} to Evidence Wall.`);
    } else {
      flash(`${c.country} is already pinned — opening Evidence Wall.`);
      setRoom('wall');
    }
  };

  // --- Room 05 wall interactions ---
  const onWallNodeDown = (e: React.PointerEvent, nodeId: string) => {
    e.stopPropagation();
    if (stringMode) {
      if (!stringStartId) {
        setStringStartId(nodeId);
        flash('Click a second card to tie the red string.');
        return;
      }
      if (stringStartId !== nodeId) {
        const exists = wallEdges.some(
          (ed) =>
            (ed.from === stringStartId && ed.to === nodeId) ||
            (ed.from === nodeId && ed.to === stringStartId)
        );
        if (!exists) {
          setWallEdges((prev) => [
            ...prev,
            {
              id: `e-c-${Date.now()}`,
              from: stringStartId,
              to: nodeId,
              label: 'User link',
              custom: true,
            },
          ]);
          flash('Red string tied between findings.');
        }
      }
      setStringStartId(null);
      return;
    }
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDraggingNodeId(nodeId);
  };

  const onWallSvgMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingNodeId || !wallSvgRef.current) return;
    const rect = wallSvgRef.current.getBoundingClientRect();
    const x = Math.max(94, Math.min(WALL_W - 94, ((e.clientX - rect.left) / rect.width) * WALL_W));
    const y = Math.max(48, Math.min(WALL_H - 48, ((e.clientY - rect.top) / rect.height) * WALL_H));
    setWallNodes((prev) => prev.map((n) => (n.id === draggingNodeId ? { ...n, x, y } : n)));
  };

  const addWallNote = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newNoteText.trim();
    if (!text) return;
    setWallNodes((prev) => [
      ...prev,
      {
        id: `n-${Date.now()}`,
        label: text.slice(0, 24),
        sublabel: 'Field Note',
        metric: text.length > 24 ? `${text.slice(24, 52)}…` : 'Investigator memo',
        x: 240 + (prev.length % 4) * 145,
        y: 230 + (prev.length % 3) * 70,
        tone: 'note',
        color: '#8C6E2E',
      },
    ]);
    setNewNoteText('');
    flash('Pinned note to Evidence Wall.');
  };

  const removeEdge = (id: string) => {
    setWallEdges((prev) => prev.filter((ed) => ed.id !== id));
    flash('Red string snipped.');
  };

  const removeNode = (id: string) => {
    setWallNodes((prev) => prev.filter((n) => n.id !== id));
    setWallEdges((prev) => prev.filter((ed) => ed.from !== id && ed.to !== id));
    flash('Removed card from wall.');
  };

  const resetWall = () => {
    setWallNodes(DEFAULT_WALL_NODES);
    setWallEdges(DEFAULT_WALL_EDGES);
    setStringMode(false);
    setStringStartId(null);
    flash('Evidence wall restored.');
  };

  const renderFolderCard = (c: VerifiedCountry, rot: number, desktopDraggable: boolean) => {
    const isFlipped = Boolean(flippedIds[c.id]);
    return (
      <div className="flip-scene h-[218px] w-full">
        <div className={`flip-inner h-full ${isFlipped ? 'is-flipped' : ''}`}>
          {/* FRONT */}
          <div
            className="flip-face relative h-full flex flex-col justify-between paper-stack-shadow overflow-hidden ring-1 ring-[#EDE6D6]/20"
            style={{ backgroundColor: c.folderBg, color: c.folderInk }}
          >
            <img
              src={c.image}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.06] pointer-events-none"
            />
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ backgroundColor: c.scrim }} />

            {/* Folder Top Tab Bar */}
            <div className="relative z-10 px-3.5 pt-3 pb-2 flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: c.folderMuted }}>
                  {c.code} · {c.giniBasis}
                </div>
                <h3 className="font-condensed uppercase text-2xl font-bold leading-none mt-0.5">{c.country}</h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {desktopDraggable && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => rotateFolder(c.id, -4, e)}
                      aria-label={`Rotate ${c.country} left`}
                      className="w-6 h-6 inline-flex items-center justify-center border border-current/35 hover:bg-black/30 cursor-pointer text-[10px]"
                    >
                      ↺
                    </button>
                    <button
                      type="button"
                      onClick={(e) => rotateFolder(c.id, 4, e)}
                      aria-label={`Rotate ${c.country} right`}
                      className="w-6 h-6 inline-flex items-center justify-center border border-current/35 hover:bg-black/30 cursor-pointer text-[10px]"
                    >
                      ↻
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={(e) => toggleFlip(c.id, e)}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-current/35 font-mono text-[9px] uppercase hover:bg-black/30 cursor-pointer"
                >
                  <RotateCw className="w-2.5 h-2.5" /> Flip
                </button>
              </div>
            </div>

            {/* Key Verified Metrics */}
            <div className="relative z-10 px-3.5 py-2 grid grid-cols-3 gap-1.5 font-mono tabular-nums border-y border-current/20">
              <div>
                <div className="text-[8.5px] uppercase opacity-75">WB GDP</div>
                <div className="text-xs font-bold">${c.wbGdp2024T}T</div>
              </div>
              <div>
                <div className="text-[8.5px] uppercase opacity-75">IMF PPP</div>
                <div className="text-xs font-bold">${(c.imfPppCap2024 / 1000).toFixed(1)}k</div>
              </div>
              <div>
                <div className="text-[8.5px] uppercase opacity-75">Gini</div>
                <div className="text-xs font-bold">{c.wbGini.toFixed(1)}</div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="relative z-10 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenCountry(c);
                }}
                className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.06em] underline underline-offset-4 hover:opacity-80 cursor-pointer"
              >
                <FolderOpen className="w-3 h-3" /> Open Dossier
              </button>
              <button
                type="button"
                onClick={(e) => pinCountryToWall(c, e)}
                className="inline-flex items-center gap-1 px-2 py-1 bg-[#B80F18] text-[#FAF7F0] font-mono text-[9px] uppercase hover:bg-[#8E0B12] cursor-pointer"
              >
                <Pin className="w-2.5 h-2.5" /> Pin
              </button>
            </div>
            {desktopDraggable && (
              <div className="sr-only">Tilt {rot.toFixed(0)} degrees</div>
            )}
          </div>

          {/* REVERSE SIDE (SOURCE AUDIT) */}
          <div className="flip-back h-full archival-grid-bg bg-[#F7F2E8] text-[#0A0A0A] border-2 border-[#0A0A0A] paper-stack-shadow p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[#C2B49A] pb-1.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#B80F18] font-bold">
                  SOURCE AUDIT · {c.code}
                </span>
                <button
                  type="button"
                  onClick={(e) => toggleFlip(c.id, e)}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#0A0A0A]/30 font-mono text-[9px] uppercase hover:bg-[#0A0A0A] hover:text-[#FAF7F0] cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" /> Front
                </button>
              </div>
              <p className="text-[11px] text-[#28241F] leading-relaxed mt-2 line-clamp-4">{c.auditNote}</p>
            </div>

            <div className="pt-2 border-t border-[#C2B49A] flex items-center justify-between gap-2 font-mono text-[9.5px]">
              <span className="text-[#5F584D]">Top 10% W: <strong>{c.top10WealthPaper}%</strong></span>
              <a
                href={c.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[#B80F18] font-bold underline"
              >
                World Bank <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-[#12100E] text-[#EDE6D6] overflow-x-clip">
      {/* Subtle Ambient Grain Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.07] bg-[radial-gradient(#C8B99A_0.8px,transparent_0.8px)] [background-size:20px_20px]"
      />

      {/* PERSISTENT 5-ROOM NAVIGATION RAIL */}
      <div className="sticky top-14 z-40 bg-[#0B0A09]/95 backdrop-blur-md border-b border-[#EDE6D6]/20 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1480px] mx-auto px-3 sm:px-6 h-12 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1 px-2 py-1 text-[#C8B99A] hover:text-[#FAF7F0] font-mono text-[10px] uppercase cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3 h-3" />
              <span className="hidden sm:inline">Desk Hub</span>
            </button>
            <span className="h-4 w-px bg-[#EDE6D6]/20" />
          </div>

          <nav aria-label="Investigation environments" className="flex items-center gap-1 shrink-0">
            {ROOMS.map((r) => {
              const active = room === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoom(r.id)}
                  className={`px-2.5 sm:px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#B80F18] border-[#B80F18] text-[#FAF7F0] font-bold'
                      : 'border-transparent text-[#DED5C4] hover:border-[#EDE6D6]/30 hover:text-[#FAF7F0]'
                  }`}
                >
                  <span className="opacity-70 mr-1">{r.num}</span>
                  <span>{r.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setManuscriptOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#EDE6D6] text-[#0A0A0A] hover:bg-[#FAF7F0] font-mono text-[10px] uppercase font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3 h-3" />
              <span>Full Manuscript</span>
            </button>
            <button
              type="button"
              onClick={() => setCitationOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-1.5 border border-[#EDE6D6]/25 text-[#EDE6D6] hover:border-[#FAF7F0] font-mono text-[10px] uppercase cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Cite paper"
            >
              <Quote className="w-3 h-3" />
              <span className="hidden md:inline">Cite</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSaved(investigation.slug)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 border font-mono text-[10px] uppercase cursor-pointer whitespace-nowrap shrink-0 ${
                saved ? 'bg-[#C99A2C] border-[#C99A2C] text-[#0A0A0A] font-bold' : 'border-[#EDE6D6]/25 text-[#EDE6D6]'
              }`}
              aria-label="Save dossier"
            >
              <Bookmark className={`w-3 h-3 ${saved ? 'fill-[#0A0A0A]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1 px-2 py-1.5 border border-[#EDE6D6]/25 text-[#EDE6D6] hover:border-[#FAF7F0] font-mono text-[10px] uppercase cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Download CSV dataset"
            >
              <Download className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-[#0A0A0A] text-[#FAF7F0] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] border border-[#C99A2C] shadow-2xl">
          {toast}
        </div>
      )}

      {/* ====================================================================
          ROOM 01: CASE FILE — BREAK SEAL, UNFOLD COVER, PEEL TAPE, DRAG NOTES
         ==================================================================== */}
      {room === 'casefile' && (
        <main className="room-enter relative">
          {/* Atmospheric desk photograph */}
          <div className="relative overflow-hidden border-b border-[#EDE6D6]/15">
            <img
              src="/src/assets/images/macro_manila_ledger_folders_1798203920972.jpg"
              alt="Physical manila archival folders on investigative table"
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.22] contrast-[1.1]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#0E0D0B]/88 via-[#12100E]/92 to-[#12100E]" />

            <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 py-10 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#C99A2C] font-bold">
                    Room 01 · Case File · {investigation.issueNumber.toUpperCase()}
                  </div>
                  <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#FAF7F0] leading-[1.03] mt-2 max-w-3xl">
                    {investigation.title}
                  </h1>
                  <p className="font-sans text-sm sm:text-base text-[#DED5C4] mt-3 max-w-2xl">
                    Break the crimson archive seal, unfold the dossier cover, peel back the redacted thesis, and drag field notes across the table — or open the complete unabridged paper anytime from the top rail.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoom('archive')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.16em] text-xs font-bold hover:bg-[#8E0B12] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Enter Country Archive</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Interactive Physical Folder + Draggable Notes Bench */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                {/* Main Interactive Sealed Folder (8 cols) */}
                <div className="xl:col-span-8">
                  <div className="relative bg-[#B89D72] text-[#0A0A0A] border-2 border-[#0A0A0A] paper-stack-shadow overflow-hidden min-h-[370px] transition-all duration-500">
                    {/* Folder Tab Edge */}
                    <div className="bg-[#9E8257] border-b-2 border-[#0A0A0A] px-5 py-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] font-bold">
                      <span>FILE REF: GWE-06-INTL · {folderOpened ? 'UNFOLDED' : sealBroken ? 'UNSEALED' : 'SEALED RECORD'}</span>
                      <span>6 ECONOMIES · 4 SOURCES</span>
                    </div>

                    {/* Inside Content (visible once unfolded) */}
                    {!folderOpened ? (
                      <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center min-h-[320px] space-y-6 archival-grid-bg bg-[#C8B28A]">
                        <StampMark label={sealBroken ? 'SEAL BROKEN' : 'CONFIDENTIAL'} tone="red" />
                        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0A0A0A] max-w-xl">
                          Growth Without Equality: An International Data Comparison
                        </h2>

                        {!sealBroken ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSealBroken(true);
                              flash('Crimson archive seal torn. Click Open Folder to unfold.');
                            }}
                            className="group relative inline-flex items-center justify-center w-36 h-36 rounded-full bg-[#8E0B12] border-4 border-[#5C050A] text-[#FAF7F0] shadow-[0_12px_28px_rgba(0,0,0,0.45)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                          >
                            <div className="text-center font-mono text-[10px] uppercase tracking-[0.14em] leading-tight px-2">
                              <strong className="block text-xs mb-1">BREAK</strong>
                              <span>Archive Seal</span>
                            </div>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFolderOpened(true);
                              flash('Folder unfolded. Research question declassified.');
                            }}
                            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#0A0A0A] text-[#FAF7F0] font-condensed uppercase tracking-[0.18em] text-sm font-bold hover:bg-[#B80F18] transition-colors cursor-pointer paper-lifted-shadow"
                          >
                            <FolderOpen className="w-4 h-4" />
                            <span>Unfold Dossier Cover →</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 sm:p-8 archival-grid-bg bg-[#F7F2E8] space-y-6 min-h-[320px]">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#0A0A0A] pb-4">
                          <div>
                            <EvidenceTapeLabel text="CORE RESEARCH QUESTION" />
                            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0A0A0A] leading-snug mt-3">
                              “{investigation.researchQuestion}”
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFolderOpened(false);
                              setSealBroken(false);
                            }}
                            className="font-mono text-[10px] uppercase underline text-[#5F584D] hover:text-[#B80F18] cursor-pointer whitespace-nowrap"
                          >
                            Reseal Folder
                          </button>
                        </div>

                        <p className="text-sm sm:text-[15px] text-[#231F1B] leading-relaxed">
                          When a country reports higher Gross Domestic Product (GDP), headlines often assume citizens share equally in that prosperity. This study audits <strong>Sweden, the United States, China, Brazil, South Africa, and India</strong> across four independent institutions — exposing where average output diverges sharply from income and wealth inequality.
                        </p>

                        {/* Peelable Redaction Strip */}
                        <button
                          type="button"
                          onClick={() => setThesisPeeled((v) => !v)}
                          className="peel-container w-full text-left p-4 bg-[#E6DCC6] border border-[#C2B49A] cursor-pointer block min-h-[92px]"
                        >
                          <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#B80F18] font-bold mb-1">
                            Central Empirical Finding
                          </div>
                          <p className="text-xs sm:text-sm text-[#0A0A0A] leading-relaxed">
                            <strong>No.</strong> National output size and mean GDP per capita do not guarantee equality. The United States leads on average output yet has a Gini 12.5 points worse than Sweden; South Africa has the smallest GDP yet the richest 10% hold ~85.7% of wealth.
                          </p>
                          <div className={`peel-cover flex items-center justify-center p-3 ${thesisPeeled ? 'is-peeled' : ''}`}>
                            <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#EDE6D6] bg-[#0A0A0A] border border-[#B80F18] px-3 py-1.5">
                              Peel Redaction Tape to Reveal Finding →
                            </span>
                          </div>
                        </button>

                        <div className="flex flex-wrap gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setRoom('archive')}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-xs font-bold cursor-pointer"
                          >
                            <span>02 · Open 6 Country Folders</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setManuscriptOpen(true)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 border-2 border-[#0A0A0A] text-[#0A0A0A] font-condensed uppercase tracking-[0.14em] text-xs font-bold hover:bg-[#0A0A0A] hover:text-[#FAF7F0] cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Read Full Paper</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Draggable Sticky Annotations Table (4 cols) */}
                <div className="xl:col-span-4 space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#C8B99A]">
                    <span className="inline-flex items-center gap-1.5"><Move className="w-3 h-3" /> Drag Field Memos</span>
                    <button
                      type="button"
                      onClick={() => setStickies(INIT_CASE_STICKIES)}
                      className="underline hover:text-[#FAF7F0] cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                  <div
                    ref={stickyBoardRef}
                    onPointerMove={onStickyMove}
                    onPointerUp={onStickyUp}
                    onPointerLeave={onStickyUp}
                    className="relative h-[370px] bg-[#181613] border border-[#EDE6D6]/20 overflow-hidden"
                  >
                    {stickies.map((st) => (
                      <div
                        key={st.id}
                        onPointerDown={(e) => onStickyDown(e, st)}
                        style={{
                          left: st.x,
                          top: st.y,
                          zIndex: 10 + stickyZ.indexOf(st.id),
                          backgroundColor: st.bg,
                          color: st.ink,
                          transform: `rotate(${draggingSticky === st.id ? 0 : st.rot}deg) scale(${draggingSticky === st.id ? 1.04 : 1})`,
                        }}
                        className="absolute w-[225px] p-4 clipping-edge paper-stack-shadow cursor-grab active:cursor-grabbing select-none touch-none transition-transform duration-150"
                      >
                        <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#B80F18] font-bold mb-1">
                          {st.label}
                        </div>
                        <p className="font-sans text-xs leading-relaxed">{st.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Optical Loupe Inspection Exhibit */}
              <ForensicLoupe
                image="/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg"
                alt="Archival currency bundles with brass magnifying glass and wax seal"
                caption="Exhibit 01 — Move cursor or drag finger to inspect engraved currency details and seals at 2.4× optical zoom."
              />
            </div>
          </div>
        </main>
      )}

      {/* ====================================================================
          ROOM 02: COUNTRY ARCHIVE — 6 DRAGGABLE, ROTATABLE, FLIPPABLE FOLDERS
         ==================================================================== */}
      {room === 'archive' && (
        <main className="room-enter max-w-[1460px] mx-auto px-4 sm:px-8 py-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EDE6D6]/20 pb-5">
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C99A2C] font-bold">
                Room 02 · Country Archive (Physical Folder Table)
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF7F0] mt-1">
                Six Economies on the Desk
              </h2>
              <p className="font-sans text-sm text-[#DED5C4] mt-1.5 max-w-2xl">
                Drag folders across the desk, rotate with ↺ / ↻, flip for the source audit card, pin to your Evidence Wall, or open any dossier to compare Paper vs. World Bank, IMF PPP, OECD, and WID.world data.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFolderPos(INIT_FOLDERS)}
                className="inline-flex items-center gap-1 px-3 py-2 border border-[#EDE6D6]/30 text-[#EDE6D6] font-mono text-[10px] uppercase cursor-pointer hover:bg-[#EDE6D6] hover:text-[#0A0A0A]"
              >
                <RotateCcw className="w-3 h-3" /> Tidy Desk
              </button>
              <button
                type="button"
                onClick={() => setRoom('lab')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B80F18] text-[#FAF7F0] font-condensed uppercase tracking-[0.14em] text-xs font-bold cursor-pointer"
              >
                <span>Open Data Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Desktop Free-Drag Table */}
          <div
            ref={archiveTableRef}
            onPointerMove={onFolderMove}
            onPointerUp={onFolderUp}
            onPointerLeave={onFolderUp}
            className="hidden xl:block relative h-[530px] w-full bg-[#0D0C0A] border border-[#EDE6D6]/20 overflow-hidden"
          >
            {VERIFIED_COUNTRIES.map((c) => {
              const p = folderPos.find((fp) => fp.id === c.id) ?? { id: c.id, ...c.initPos };
              const z = 10 + folderZ.indexOf(c.id);
              const isDrag = draggingFolder === c.id;
              return (
                <div
                  key={c.id}
                  onPointerDown={(e) => onFolderDown(e, c.id)}
                  style={{
                    left: p.x,
                    top: p.y,
                    zIndex: z,
                    transform: `rotate(${isDrag ? 0 : p.rot}deg) scale(${isDrag ? 1.03 : 1})`,
                  }}
                  className="absolute w-[308px] cursor-grab active:cursor-grabbing select-none touch-none transition-transform duration-150"
                >
                  {renderFolderCard(c, p.rot, true)}
                </div>
              );
            })}
          </div>

          {/* Tablet / Mobile Responsive Grid */}
          <div className="grid xl:hidden grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {VERIFIED_COUNTRIES.map((c) => (
              <div key={`m-${c.id}`}>{renderFolderCard(c, 0, false)}</div>
            ))}
          </div>

          {/* Unfolded Selected Country Drawer (Inline Below Desk) */}
          {openCountry && (
            <div className="room-enter relative archival-grid-bg bg-[#F7F2E8] text-[#0A0A0A] border-t-4 border-t-[#B80F18] paper-stack-shadow p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C2B49A] pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B80F18] font-bold">
                    {openCountry.code} · {openCountry.giniYearNote}
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">{openCountry.country}</h3>
                  <p className="font-serif italic text-lg text-[#322E29] mt-1">“{openCountry.headline}”</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenCountry(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#0A0A0A]/30 font-mono text-[10px] uppercase hover:bg-[#0A0A0A] hover:text-[#FAF7F0] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Close Sheet
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-sm text-[#1E1B18] leading-relaxed">{openCountry.summary}</p>
                  <div className="bg-[#EDE6D6] border border-[#C2B49A] p-4 font-mono text-[11px] text-[#322E29] leading-relaxed">
                    <strong className="text-[#B80F18] block uppercase text-[9.5px] tracking-[0.12em] mb-1">
                      Cross-Source Verification Audit
                    </strong>
                    {openCountry.auditNote}
                  </div>
                  <a
                    href={openCountry.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#B80F18] font-bold underline"
                  >
                    Open Official World Bank Indicator <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="lg:col-span-7 overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs tabular-nums min-w-[440px]">
                    <thead>
                      <tr className="border-b-2 border-[#0A0A0A] text-[#5F584D] text-[10px] uppercase">
                        <th className="py-2 pr-3">Indicator</th>
                        <th className="py-2 px-3 text-right">Paper Ref</th>
                        <th className="py-2 pl-3 text-right">Verified External</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D7CCB6]">
                      <tr>
                        <td className="py-2.5 pr-3 font-sans font-semibold">Total GDP (Nominal)</td>
                        <td className="py-2.5 px-3 text-right">{openCountry.gdpPaperT}</td>
                        <td className="py-2.5 pl-3 text-right font-bold">WB 2024: ${openCountry.wbGdp2024T}T</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-sans font-semibold">GDP per Capita</td>
                        <td className="py-2.5 px-3 text-right">{openCountry.gdpCapPaper}</td>
                        <td className="py-2.5 pl-3 text-right font-bold">
                          WB ${openCountry.wbGdpCap2024.toLocaleString()} · IMF PPP ${openCountry.imfPppCap2024.toLocaleString()}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-sans font-semibold">Gini Index ({openCountry.giniBasis})</td>
                        <td className="py-2.5 px-3 text-right">{openCountry.giniPaper.toFixed(1)}</td>
                        <td className="py-2.5 pl-3 text-right font-bold">
                          WB {openCountry.wbGini.toFixed(1)} · OECD {openCountry.oecdGini.toFixed(1)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-sans font-semibold">Top 10% Income Share</td>
                        <td className="py-2.5 px-3 text-right">~{openCountry.top10Income}%</td>
                        <td className="py-2.5 pl-3 text-right font-bold">
                          WID: {openCountry.top10Income}% (Bot 50%: {openCountry.bottom50Income !== null ? `${openCountry.bottom50Income}%` : 'n/a'})
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-sans font-semibold">Top 10% Net Wealth</td>
                        <td className="py-2.5 px-3 text-right">~{openCountry.top10WealthPaper}%</td>
                        <td className="py-2.5 pl-3 text-right font-bold">WID: {openCountry.top10WealthWid}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ====================================================================
          ROOM 03: DATA LABORATORY (DRAGGABLE CHART BENCH)
         ==================================================================== */}
      {room === 'lab' && <DataLabRoom onNextRoom={() => setRoom('average')} />}

      {/* ====================================================================
          ROOM 04: THE AVERAGE EXPERIMENT (DIRECT MANIPULATION 10-PERSON SVG)
         ==================================================================== */}
      {room === 'average' && <AverageExperimentRoom onNextRoom={() => setRoom('wall')} />}

      {/* ====================================================================
          ROOM 05: EVIDENCE WALL (RED STRINGS + PINNED FINDINGS + CONCLUSION)
         ==================================================================== */}
      {room === 'wall' && (
        <main className="room-enter relative min-h-[calc(100vh-7rem)] bg-[#0A0A0A] text-[#EDE6D6] overflow-hidden">
          <img
            src="/src/assets/images/macro_physical_evidence_board_1798203921063.jpg"
            alt="Charcoal slate wall with pinned archival papers and crimson twine"
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.30] contrast-[1.1]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0A0A0A]/65" />

          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EDE6D6]/20 pb-5">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C99A2C] font-bold">
                  Room 05 · Evidence Wall (Interactive Red-String Network)
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF7F0] mt-1">
                  Connect Findings &amp; Unseal Conclusions
                </h2>
                <p className="font-sans text-sm text-[#DED5C4] mt-1.5 max-w-2xl">
                  Drag cards across the slate wall, switch on <strong>Tie Red String</strong> to draw crimson links between any two cards, click a string label to snip it, or pin your own field notes.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStringMode((v) => !v);
                    setStringStartId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] uppercase cursor-pointer border ${
                    stringMode
                      ? 'bg-[#B80F18] border-[#B80F18] text-[#FAF7F0] font-bold'
                      : 'border-[#EDE6D6]/35 text-[#EDE6D6] hover:border-[#FAF7F0]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{stringMode ? (stringStartId ? 'Select 2nd Card…' : 'Tie Mode ON') : 'Tie Red String'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetWall}
                  className="inline-flex items-center gap-1 px-3 py-2 border border-[#EDE6D6]/30 text-[#EDE6D6] font-mono text-[10px] uppercase cursor-pointer hover:bg-[#EDE6D6] hover:text-[#0A0A0A]"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Wall
                </button>
              </div>
            </div>

            {/* Add Field Note Form */}
            <form onSubmit={addWallNote} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Write a field observation to pin onto the wall…"
                className="flex-1 min-w-[240px] bg-[#161411] border border-[#EDE6D6]/25 px-3.5 py-2 font-mono text-xs text-[#FAF7F0] placeholder:text-[#8A8070] focus:outline-none focus:border-[#C99A2C]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C99A2C] text-[#0A0A0A] font-mono text-[10.5px] uppercase font-bold cursor-pointer hover:bg-[#DFB247]"
              >
                <Plus className="w-3.5 h-3.5" /> Pin Note
              </button>
            </form>

            {/* Interactive SVG Corkboard */}
            <div className="bg-[#12100E]/92 border-2 border-[#EDE6D6]/22 paper-stack-shadow overflow-x-auto">
              <svg
                ref={wallSvgRef}
                viewBox={`0 0 ${WALL_W} ${WALL_H}`}
                className="w-full h-auto min-w-[740px] select-none touch-none"
                onPointerMove={onWallSvgMove}
                onPointerUp={() => setDraggingNodeId(null)}
                onPointerLeave={() => setDraggingNodeId(null)}
              >
                {/* Sagging Red Strings */}
                {wallEdges.map((ed) => {
                  const a = nodeMap.get(ed.from);
                  const b = nodeMap.get(ed.to);
                  if (!a || !b) return null;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 + 26;
                  return (
                    <g key={ed.id}>
                      <path
                        d={`M ${a.x} ${a.y - 18} Q ${mx} ${my} ${b.x} ${b.y - 18}`}
                        fill="none"
                        stroke="#B80F18"
                        strokeWidth={ed.custom ? 2.4 : 1.9}
                        strokeOpacity={0.92}
                      />
                      <g
                        onClick={() => removeEdge(ed.id)}
                        className="cursor-pointer group"
                      >
                        <rect
                          x={mx - 58}
                          y={my - 19}
                          width={116}
                          height={19}
                          fill="#0A0A0A"
                          stroke="#B80F18"
                          strokeWidth={1}
                        />
                        <text
                          x={mx}
                          y={my - 6.5}
                          textAnchor="middle"
                          fill="#EDE6D6"
                          className="font-mono text-[8.5px]"
                        >
                          {ed.label} ✕
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Pinned Cards */}
                {wallNodes.map((n) => {
                  const isStart = stringStartId === n.id;
                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y})`}
                      onPointerDown={(e) => onWallNodeDown(e, n.id)}
                      className={stringMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}
                    >
                      <rect
                        x={-84}
                        y={-32}
                        width={168}
                        height={68}
                        fill="#F7F2E8"
                        stroke={isStart ? '#C99A2C' : '#0A0A0A'}
                        strokeWidth={isStart ? 3 : 1.5}
                      />
                      <rect x={-84} y={-32} width={168} height={8} fill={n.color} />
                      {/* Push Pin */}
                      <circle cx={0} cy={-24} r={5.5} fill="#B80F18" stroke="#FAF7F0" strokeWidth={1.2} />
                      <text x={-74} y={-5} fill="#0A0A0A" className="font-serif text-[13px] font-bold">
                        {n.label}
                      </text>
                      <text x={-74} y={10} fill="#B80F18" className="font-mono text-[8px] uppercase font-bold">
                        {n.sublabel}
                      </text>
                      <text x={-74} y={24} fill="#3E362A" className="font-mono text-[8.5px]">
                        {n.metric}
                      </text>
                      {/* Remove Pin Button */}
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNode(n.id);
                        }}
                        className="cursor-pointer"
                      >
                        <circle cx={72} cy={-12} r={7.5} fill="#0A0A0A" />
                        <text x={72} y={-8.5} textAnchor="middle" fill="#FAF7F0" className="font-mono text-[8px]">
                          ×
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-[#9A9082]">
              <Scissors className="w-3.5 h-3.5 text-[#B80F18]" />
              <span>Tip: Click any string midpoint badge to snip it. Changes save automatically to this browser.</span>
              <Trash2 className="w-3.5 h-3.5 ml-3 text-[#C8B99A]" />
              <span>Click × on any card to unpin.</span>
            </div>

            {/* Pinned Final Conclusion Envelope (Peel to Reveal) */}
            <section className="pt-2">
              <button
                type="button"
                onClick={() => setConclusionOpen((v) => !v)}
                className="peel-container w-full text-left p-6 sm:p-8 archival-grid-bg bg-[#EDE6D6] text-[#0A0A0A] border-t-4 border-t-[#B80F18] paper-stack-shadow cursor-pointer block min-h-[160px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#B80F18] font-bold">
                    Final Investigation Conclusion
                  </span>
                  <StampMark label="DECLASSIFIED" tone="olive" />
                </div>
                <p className="font-serif text-xl sm:text-2xl text-[#0A0A0A] leading-snug">
                  Economic growth and higher average income do not automatically produce greater equality.
                </p>
                <p className="font-sans text-sm text-[#2E2923] leading-relaxed mt-3 max-w-4xl">
                  Comparing Sweden, the United States, China, Brazil, South Africa, and India demonstrates that total GDP says nothing about distribution, averages can be skewed upward by top earners, wealth is concentrated even more tightly than income, and measurement methodology (income vs. consumption) can invert headline rankings unless checked against independent sources.
                </p>
                <div className={`peel-cover flex items-center justify-center p-6 ${conclusionOpen ? 'is-peeled' : ''}`}>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#EDE6D6] bg-[#0A0A0A] border-2 border-[#B80F18] px-5 py-2.5">
                    Tear Seal to Reveal Final Conclusion →
                  </span>
                </div>
              </button>
            </section>

            {/* Verified External Source Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {VERIFIED_SOURCES.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#181613] border border-[#EDE6D6]/20 p-3.5 hover:border-[#C99A2C] transition-colors flex flex-col justify-between gap-1.5"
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
        </main>
      )}

      {/* SLIDE-OVER FULL MANUSCRIPT DRAWER (UNABRIDGED PAPER + 4 EXACT TABLES) */}
      {manuscriptOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl h-full overflow-y-auto bg-[#EDE6D6] text-[#0A0A0A] shadow-2xl border-l-4 border-l-[#B80F18]">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 py-3 bg-[#0A0A0A] text-[#FAF7F0] border-b border-[#EDE6D6]/20">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.16em]">
                Unabridged Research Paper · All 4 Tables &amp; Citations
              </div>
              <button
                type="button"
                onClick={() => setManuscriptOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#B80F18] text-[#FAF7F0] font-mono text-[10px] uppercase font-bold cursor-pointer hover:bg-[#8E0B12]"
              >
                <X className="w-3.5 h-3.5" /> Close Paper
              </button>
            </div>
            <FullMonographReader
              monograph={FULL_MONOGRAPHS['growth-without-equality-international-comparison']}
            />
          </div>
        </div>
      )}

      {citationOpen && (
        <CitationModal
          onClose={() => setCitationOpen(false)}
          investigation={investigation}
        />
      )}
    </div>
  );
};
