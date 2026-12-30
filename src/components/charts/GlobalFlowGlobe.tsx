import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  BILATERAL_FLOWS,
  BilateralFlow,
  FINANCIAL_HUBS,
  FinancialHub,
  FlowCategory,
  WORLD_POLYGONS,
} from '../../data/globalFlows';
import { CrosshairMark, StampMark } from '../editorial/InvestigativeMotifs';

const DEG = Math.PI / 180;

function pointInPolygon(lon: number, lat: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function latLonToVec3(lat: number, lon: number): [number, number, number] {
  const phi = lat * DEG;
  const lambda = lon * DEG;
  return [Math.cos(phi) * Math.sin(lambda), Math.sin(phi), Math.cos(phi) * Math.cos(lambda)];
}

function projectOrtho(
  lat: number,
  lon: number,
  rotLon: number,
  rotLat: number,
  cx: number,
  cy: number,
  r: number
): { x: number; y: number; z: number } {
  const phi = lat * DEG;
  const lambda = (lon - rotLon) * DEG;
  const phi0 = rotLat * DEG;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosLam = Math.cos(lambda);

  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;
  const x = cx + r * cosPhi * Math.sin(lambda);
  const y = cy - r * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam);
  return { x, y, z };
}

function interpolateGreatCircle(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  steps: number
): { lat: number; lon: number; t: number }[] {
  const a = latLonToVec3(lat1, lon1);
  const b = latLonToVec3(lat2, lon2);
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega) || 1e-6;
  const pts: { lat: number; lon: number; t: number }[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const f1 = Math.sin((1 - t) * omega) / sinOmega;
    const f2 = Math.sin(t * omega) / sinOmega;
    const vx = f1 * a[0] + f2 * b[0];
    const vy = f1 * a[1] + f2 * b[1];
    const vz = f1 * a[2] + f2 * b[2];
    pts.push({ lat: Math.asin(Math.max(-1, Math.min(1, vy))) / DEG, lon: Math.atan2(vx, vz) / DEG, t });
  }
  return pts;
}

const FLOW_CATEGORIES: FlowCategory[] = ['All', 'Capital & FDI', 'Trade & Exports', 'Offshore & Tax', 'Policy Rates'];

export const GlobalFlowGlobe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [category, setCategory] = useState<FlowCategory>('All');
  const [selectedHubCode, setSelectedHubCode] = useState<string>('LDN');
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>('f-nyc-ldn');
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const rotRef = useRef<{ lon: number; lat: number }>({ lon: -20, lat: 24 });
  const targetRotRef = useRef<{ lon: number; lat: number } | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; lon: number; lat: number }>({
    active: false,
    x: 0,
    y: 0,
    lon: -20,
    lat: 24,
  });

  // Precompute halftone land dot matrix once for silky 60fps rendering
  const landDots = useMemo(() => {
    const dots: [number, number][] = [];
    for (let lat = -58; lat <= 80; lat += 3.2) {
      const lonStep = Math.max(3.2, 3.2 / Math.max(0.28, Math.cos(lat * DEG)));
      for (let lon = -180; lon < 180; lon += lonStep) {
        for (const poly of WORLD_POLYGONS) {
          if (pointInPolygon(lon, lat, poly)) {
            dots.push([lat, lon]);
            break;
          }
        }
      }
    }
    return dots;
  }, []);

  const filteredFlows = useMemo(() => {
    if (category === 'All') return BILATERAL_FLOWS;
    return BILATERAL_FLOWS.filter((f) => f.category === category);
  }, [category]);

  const hubMap = useMemo(() => {
    const m = new Map<string, FinancialHub>();
    FINANCIAL_HUBS.forEach((h) => m.set(h.code, h));
    return m;
  }, []);

  const selectedHub = hubMap.get(selectedHubCode) ?? FINANCIAL_HUBS[0];
  const selectedFlow: BilateralFlow | null =
    filteredFlows.find((f) => f.id === selectedFlowId) ?? null;

  const totalVolume = useMemo(
    () => filteredFlows.reduce((acc, f) => acc + f.volumeBn, 0),
    [filteredFlows]
  );
  const elevatedCount = useMemo(
    () => filteredFlows.filter((f) => f.riskLevel === 'Elevated').length,
    [filteredFlows]
  );

  const focusHub = (code: string) => {
    const hub = hubMap.get(code);
    if (!hub) return;
    setSelectedHubCode(code);
    setAutoSpin(false);
    targetRotRef.current = { lon: hub.lon, lat: Math.max(-45, Math.min(55, hub.lat)) };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 540;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 216;

    const render = (time: number) => {
      // Smoothly ease toward clicked hub or gently auto-rotate
      if (targetRotRef.current) {
        const dLon = ((targetRotRef.current.lon - rotRef.current.lon + 540) % 360) - 180;
        const dLat = targetRotRef.current.lat - rotRef.current.lat;
        rotRef.current.lon += dLon * 0.08;
        rotRef.current.lat += dLat * 0.08;
        if (Math.abs(dLon) < 0.25 && Math.abs(dLat) < 0.25) {
          targetRotRef.current = null;
        }
      } else if (autoSpin && !dragRef.current.active) {
        rotRef.current.lon += 0.14;
      }

      const { lon: rotLon, lat: rotLat } = rotRef.current;
      ctx.clearRect(0, 0, size, size);

      // Subtle atmospheric dark sphere glow
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.15);
      halo.addColorStop(0, 'rgba(201, 154, 44, 0.09)');
      halo.addColorStop(0.55, 'rgba(184, 15, 24, 0.05)');
      halo.addColorStop(1, 'rgba(10, 10, 10, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Core dark globe body
      const bodyGrad = ctx.createRadialGradient(cx - 60, cy - 60, 20, cx, cy, radius);
      bodyGrad.addColorStop(0, '#1C1B18');
      bodyGrad.addColorStop(1, '#080807');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Outer crosshair precision rim
      ctx.strokeStyle = 'rgba(237, 230, 214, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Fine graticule meridians & parallels
      ctx.strokeStyle = 'rgba(237, 230, 214, 0.075)';
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = projectOrtho(lat, lon, rotLon, rotLat, cx, cy, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -80; lat <= 80; lat += 4) {
          const p = projectOrtho(lat, lon, rotLon, rotLat, cx, cy, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Halftone dot-matrix continents
      for (const [lat, lon] of landDots) {
        const p = projectOrtho(lat, lon, rotLon, rotLat, cx, cy, radius);
        if (p.z <= 0) continue;
        const alpha = 0.22 + p.z * 0.62;
        ctx.fillStyle = `rgba(237, 230, 214, ${alpha.toFixed(2)})`;
        const dotR = p.z > 0.65 ? 1.55 : 1.15;
        ctx.fillRect(p.x - dotR / 2, p.y - dotR / 2, dotR, dotR);
      }

      // Animated great-circle bilateral flow arcs
      const pulsePhase = (time * 0.00045) % 1;
      for (const flow of filteredFlows) {
        const fromHub = hubMap.get(flow.from);
        const toHub = hubMap.get(flow.to);
        if (!fromHub || !toHub) continue;

        const isFocused =
          flow.id === selectedFlowId || flow.from === selectedHubCode || flow.to === selectedHubCode;
        const isHighRisk = flow.riskLevel === 'Elevated' || flow.category === 'Offshore & Tax';

        const arcPts = interpolateGreatCircle(fromHub.lat, fromHub.lon, toHub.lat, toHub.lon, 36);
        const baseColor = isHighRisk ? '184, 15, 24' : '201, 154, 44';

        ctx.beginPath();
        let started = false;
        let pulsePos: { x: number; y: number } | null = null;
        for (const pt of arcPts) {
          const lift = 1 + Math.sin(pt.t * Math.PI) * 0.16;
          const p = projectOrtho(pt.lat, pt.lon, rotLon, rotLat, cx, cy, radius * lift);
          if (p.z > -0.1) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
            if (Math.abs(pt.t - pulsePhase) < 0.03) {
              pulsePos = { x: p.x, y: p.y };
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = `rgba(${baseColor}, ${isFocused ? 0.92 : 0.28})`;
        ctx.lineWidth = isFocused ? 2 : 1;
        ctx.stroke();

        if (pulsePos && isFocused) {
          ctx.fillStyle = isHighRisk ? '#F5A5A8' : '#F3E8C8';
          ctx.beginPath();
          ctx.arc(pulsePos.x, pulsePos.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Financial Hub Nodes + Labels
      for (const hub of FINANCIAL_HUBS) {
        const p = projectOrtho(hub.lat, hub.lon, rotLon, rotLat, cx, cy, radius);
        if (p.z <= 0) continue;
        const isSel = hub.code === selectedHubCode;
        const isOffshore = hub.role === 'Offshore Node';
        const pinColor = isSel ? '#B80F18' : isOffshore ? '#E05A60' : '#C99A2C';

        if (isSel) {
          ctx.strokeStyle = 'rgba(184, 15, 24, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = pinColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSel ? 4.8 : 3.4, 0, Math.PI * 2);
        ctx.fill();

        if (isSel || p.z > 0.42) {
          ctx.font = `${isSel ? '600 ' : '500 '}10px "IBM Plex Mono", monospace`;
          ctx.fillStyle = isSel ? '#EDE6D6' : 'rgba(237, 230, 214, 0.78)';
          ctx.fillText(hub.code, p.x + 8, p.y + 3.5);
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [landDots, filteredFlows, hubMap, selectedHubCode, selectedFlowId, autoSpin]);

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setAutoSpin(false);
    targetRotRef.current = null;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      lon: rotRef.current.lon,
      lat: rotRef.current.lat,
    };
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    rotRef.current.lon = dragRef.current.lon - dx * 0.4;
    rotRef.current.lat = Math.max(-55, Math.min(60, dragRef.current.lat + dy * 0.35));
  };

  const handleCanvasUp = () => {
    dragRef.current.active = false;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = 540 / rect.width;
    const mx = (e.clientX - rect.left) * scale;
    const my = (e.clientY - rect.top) * scale;

    let closest: { code: string; dist: number } | null = null;
    for (const hub of FINANCIAL_HUBS) {
      const p = projectOrtho(hub.lat, hub.lon, rotRef.current.lon, rotRef.current.lat, 270, 270, 216);
      if (p.z <= 0) continue;
      const dist = Math.hypot(p.x - mx, p.y - my);
      if (dist < 22 && (!closest || dist < closest.dist)) {
        closest = { code: hub.code, dist };
      }
    }
    if (closest) {
      focusHub(closest.code);
    }
  };

  return (
    <div className="relative bg-[#0A0A0A] text-[#EDE6D6] border border-[#EDE6D6]/20 shadow-[0_28px_72px_rgba(0,0,0,0.5)] forensic-grid-bg overflow-hidden">
      <img
        src="/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.09] contrast-[1.1]"
      />
      {/* Dark Telemetry Top Strip */}
      <div className="relative z-10 px-5 sm:px-7 py-4 border-b border-[#EDE6D6]/18 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CrosshairMark size={16} className="text-[#B80F18]" />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C99A2C]">
              Global Capital &amp; Trade Monitor · Interactive Orthographic Projection
            </div>
            <h2 className="font-condensed uppercase text-2xl font-bold tracking-[0.03em] text-[#EDE6D6]">
              Cross-Border Flow Globe
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FLOW_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-[#B80F18] text-[#EDE6D6] font-semibold'
                  : 'border border-[#EDE6D6]/18 text-[#C8B99A] hover:text-[#EDE6D6] hover:border-[#EDE6D6]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Dark Globe Console */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#EDE6D6]/14">
        {/* Left Column: Corridor Summary & Table */}
        <div className="lg:col-span-4 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#EDE6D6]/14 font-mono tabular-nums">
            <div>
              <div className="text-[10px] uppercase tracking-[0.12em] text-[#9A9082]">
                Filtered Corridor Volume
              </div>
              <div className="font-condensed text-4xl font-bold text-[#EDE6D6] mt-0.5">
                ${totalVolume.toLocaleString()}B
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.12em] text-[#9A9082]">
                Elevated-Risk Arcs
              </div>
              <div className="font-condensed text-4xl font-bold text-[#B80F18] mt-0.5">
                {elevatedCount}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A9082]">
              <span>Bilateral Corridors ({filteredFlows.length})</span>
              <span>Click to Trace</span>
            </div>
            <div className="divide-y divide-[#EDE6D6]/12 max-h-[340px] overflow-y-auto pr-1">
              {filteredFlows.map((flow) => {
                const isSel = selectedFlowId === flow.id;
                return (
                  <button
                    key={flow.id}
                    type="button"
                    onClick={() => {
                      setSelectedFlowId(flow.id);
                      focusHub(flow.from);
                    }}
                    className={`w-full py-2.5 px-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSel ? 'bg-[#B80F18]/20' : 'hover:bg-[#EDE6D6]/6'
                    }`}
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#EDE6D6] flex items-center gap-1.5">
                        <span>{flow.from}</span>
                        <span className={flow.riskLevel === 'Elevated' ? 'text-[#B80F18]' : 'text-[#C99A2C]'}>→</span>
                        <span>{flow.to}</span>
                      </div>
                      <div className="text-[10.5px] text-[#9A9082] mt-0.5">
                        {flow.category} · {flow.provenance === 'Public Data' ? 'Public' : 'Simulated'}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-xs font-semibold text-[#EDE6D6]">${flow.volumeBn}B</div>
                      <div
                        className={`text-[10px] ${
                          flow.changePct >= 0 ? 'text-[#C99A2C]' : 'text-[#E6A3A3]'
                        }`}
                      >
                        {flow.changePct >= 0 ? '+' : ''}
                        {flow.changePct.toFixed(1)}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Column: Interactive Dot-Matrix Wireframe Globe */}
        <div className="lg:col-span-5 p-4 flex flex-col items-center justify-center relative">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasDown}
            onPointerMove={handleCanvasMove}
            onPointerUp={handleCanvasUp}
            onPointerLeave={handleCanvasUp}
            onClick={handleCanvasClick}
            className="w-full max-w-[490px] aspect-square cursor-grab active:cursor-grabbing touch-none"
            aria-label="Interactive dot-matrix global capital flow globe"
          />

          <div className="w-full pt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#9A9082]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#C99A2C] inline-block" /> Capital / Trade
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#B80F18] inline-block" /> Elevated / Offshore
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoSpin((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#EDE6D6]/20 text-[#EDE6D6] hover:border-[#C99A2C] cursor-pointer"
              >
                {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{autoSpin ? 'Pause Drift' : 'Auto Drift'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  targetRotRef.current = { lon: -20, lat: 24 };
                  setAutoSpin(false);
                }}
                className="p-1 border border-[#EDE6D6]/20 text-[#EDE6D6] hover:border-[#EDE6D6] cursor-pointer"
                aria-label="Reset globe view"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Active Hub & Corridor Inspector */}
        <div className="lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C99A2C]">
                Active Hub · {selectedHub.code}
              </span>
              <StampMark
                label={selectedHub.role}
                tone={selectedHub.role === 'Offshore Node' ? 'red' : 'mustard'}
                className="text-[9px] px-1.5"
              />
            </div>

            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#EDE6D6]">
                {selectedHub.city}
              </h3>
              <div className="font-mono text-[11px] text-[#9A9082] mt-0.5">
                {selectedHub.country} · {selectedHub.region}
              </div>
            </div>

            <p className="text-xs text-[#C8B99A] leading-relaxed">{selectedHub.note}</p>

            {/* Quick Hub Jump Row */}
            <div className="pt-2 border-t border-[#EDE6D6]/14">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A9082] mb-2">
                Jump to Hub
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FINANCIAL_HUBS.map((h) => (
                  <button
                    key={h.code}
                    type="button"
                    onClick={() => focusHub(h.code)}
                    className={`px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
                      h.code === selectedHubCode
                        ? 'bg-[#C99A2C] text-[#0A0A0A] font-semibold'
                        : 'bg-[#161513] border border-[#EDE6D6]/18 text-[#C8B99A] hover:border-[#EDE6D6]/50'
                    }`}
                  >
                    {h.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Corridor Box */}
            {selectedFlow && (
              <div className="pt-4 border-t border-[#EDE6D6]/14 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6A3A3]">
                  Selected Corridor · {selectedFlow.from} → {selectedFlow.to}
                </div>
                <p className="text-xs text-[#EDE6D6] leading-relaxed">{selectedFlow.summary}</p>
                <div className="flex items-center justify-between pt-1 font-mono text-[10.5px] text-[#9A9082]">
                  <span>{selectedFlow.provenance}</span>
                  <span className="inline-flex items-center gap-1 text-[#C99A2C]">
                    ${selectedFlow.volumeBn}B <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            )}
          </div>

          <p className="font-serif italic text-[11px] text-[#9A9082] pt-3 border-t border-[#EDE6D6]/14">
            Note: Corridor volumes blend public BIS/IMF benchmarks with illustrative proxy estimates clearly marked above for visual exploration.
          </p>
        </div>
      </div>
    </div>
  );
};
