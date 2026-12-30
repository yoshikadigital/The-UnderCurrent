import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RoutePage } from '../../types';

/** Typographic hairline registration mark (no decorative SVG graphic) */
export const CrosshairMark: React.FC<{ className?: string; size?: number }> = ({
  className = 'text-current opacity-70',
  size = 14,
}) => (
  <span
    aria-hidden="true"
    style={{ width: size, height: size }}
    className={`inline-flex items-center justify-center shrink-0 font-mono text-[11px] leading-none border border-current/45 ${className}`}
  >
    +
  </span>
);

/** Click-to-declassify redaction bar that turns opaque ink into highlighted text */
export const RedactedText: React.FC<{
  children: React.ReactNode;
  revealed?: boolean;
  onToggle?: () => void;
  title?: string;
}> = ({ children, revealed: controlledRevealed, onToggle, title = 'Click to declassify' }) => {
  const [internalRevealed, setInternalRevealed] = useState(false);
  const isRevealed = controlledRevealed ?? internalRevealed;

  const handleClick = () => {
    if (onToggle) onToggle();
    else setInternalRevealed((v) => !v);
  };

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      title={isRevealed ? 'Declassified (click to redact)' : title}
      className={`redaction-bar ${isRevealed ? 'is-revealed' : 'is-redacted'}`}
    >
      {children}
    </span>
  );
};

/** Archival masking-tape evidence micro-label textured with macro cotton paper */
export const EvidenceTapeLabel: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => (
  <span
    className={`evidence-tape inline-block px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#0A0A0A] -rotate-1 select-none ${className}`}
  >
    {text}
  </span>
);

/** Crisp rubber-stamp impression for provenance or declassification state */
export const StampMark: React.FC<{
  label: string;
  tone?: 'red' | 'olive' | 'ink' | 'mustard';
  className?: string;
}> = ({ label, tone = 'red', className = '' }) => {
  const toneClass =
    tone === 'olive'
      ? 'text-[#4A4E2E]'
      : tone === 'ink'
      ? 'text-[#0A0A0A]'
      : tone === 'mustard'
      ? 'text-[#9A7114]'
      : 'text-[#B80F18]';
  return (
    <span
      className={`rubber-stamp inline-block px-2.5 py-0.5 font-mono text-[10px] font-semibold select-none ${toneClass} ${className}`}
    >
      {label}
    </span>
  );
};

export interface LedgerFolderItem {
  id: string;
  code: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  metric: string;
  detail: string;
  bg: string;
  scrim: string;
  ink: string;
  muted: string;
  accent: string;
  route: RoutePage;
  routeId?: string;
  image: string;
}

/** Interactive photorealistic ledger folder stack — every tab shows real macro photography */
export const LedgerFolderRack: React.FC<{
  items: LedgerFolderItem[];
  onNavigate: (page: RoutePage, id?: string) => void;
}> = ({ items, onNavigate }) => {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const active = items.find((i) => i.id === activeId) ?? items[0];

  return (
    <div className="space-y-6">
      {/* Photorealistic Folder Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-2.5 items-end">
        {items.map((item, idx) => {
          const isActive = item.id === active?.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              onMouseEnter={() => setActiveId(item.id)}
              className={`group relative text-left flex flex-col justify-between transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B80F18] ${
                isActive
                  ? '-translate-y-2.5 shadow-[0_24px_46px_-18px_rgba(10,10,10,0.52)] z-10 ring-1 ring-[#B80F18]'
                  : 'hover:-translate-y-1 shadow-[0_12px_28px_-16px_rgba(10,10,10,0.34)]'
              }`}
              style={{ backgroundColor: item.bg, color: item.ink }}
            >
              {/* Folder Top Tab Ear */}
              <div
                className="folder-ear inline-flex items-center px-3 py-1.5 w-[72%] -mt-6 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{ backgroundColor: item.bg, color: item.muted }}
              >
                <span className="truncate">{item.code}</span>
              </div>

              {/* Full-bleed Photographic Folder Face */}
              <div className="relative overflow-hidden p-5 min-h-[212px] flex flex-col justify-between">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ${
                    isActive ? 'scale-[1.07]' : 'group-hover:scale-[1.05]'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{ background: item.scrim }}
                />

                <div className="relative z-10 space-y-2">
                  <div
                    className="flex items-center justify-between gap-2 font-mono text-[10px]"
                    style={{ color: item.muted }}
                  >
                    <span>0{idx + 1}</span>
                    <span>{item.tabLabel}</span>
                  </div>
                  <h3 className="font-condensed uppercase text-2xl font-bold tracking-[0.02em] leading-[1.02]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed opacity-92 line-clamp-3">
                    {item.subtitle}
                  </p>
                </div>

                <div className="relative z-10 pt-4 mt-4 border-t border-current/20 flex items-end justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: item.accent }}>
                    {item.metric}
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 transition-transform ${
                      isActive ? 'translate-x-0.5 -translate-y-0.5' : 'opacity-75'
                    }`}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Pulled-Out Active Photorealistic Dossier Sheet */}
      {active && (
        <div
          key={active.id}
          className="page-enter archival-grid-bg shadow-[0_22px_52px_-24px_rgba(10,10,10,0.34)] ring-1 ring-[#0A0A0A]/14 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-5 relative min-h-[240px] bg-[#0A0A0A] overflow-hidden">
            <img
              src={active.image}
              alt={active.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/20 to-transparent" />
            <div className="absolute top-4 left-4">
              <EvidenceTapeLabel text={`${active.code} · OPEN`} />
            </div>
            <div className="absolute bottom-4 left-4 font-mono text-xs text-[#EDE6D6] tabular-nums">
              {active.metric}
            </div>
          </div>

          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5F584D]">
                  Active Folder · {active.code} · {active.tabLabel}
                </span>
                <StampMark label="OPEN DOSSIER" tone="olive" />
              </div>
              <h4 className="font-serif text-3xl sm:text-[2.1rem] font-semibold text-[#0A0A0A] leading-tight">
                {active.title}
              </h4>
              <p className="text-sm sm:text-[15px] text-[#322E29] leading-relaxed max-w-2xl">
                {active.detail}
              </p>
            </div>

            <div className="pt-5 border-t border-[#C2B49A] flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[11px] text-[#5F584D]">
                Click to step inside this dossier
              </span>
              <button
                type="button"
                onClick={() => onNavigate(active.route, active.routeId)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A0A0A] text-[#EDE6D6] font-condensed uppercase tracking-[0.16em] text-xs font-semibold hover:bg-[#B80F18] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open {active.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
