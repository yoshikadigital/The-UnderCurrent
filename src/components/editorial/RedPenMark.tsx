import React from 'react';
import { PenTool } from 'lucide-react';

interface RedPenToggleProps {
  active: boolean;
  onToggle: () => void;
  tone?: 'dark' | 'light';
  label?: string;
}

export const RedPenToggle: React.FC<RedPenToggleProps> = ({
  active,
  onToggle,
  tone = 'light',
  label = "Editor's Red Pen",
}) => {
  const isDark = tone === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`group inline-flex items-center gap-2.5 px-4 py-2 font-condensed uppercase tracking-[0.16em] text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
        active
          ? 'bg-[#8B1E1E] text-[#FAF7F0] shadow-[0_6px_18px_rgba(139,30,30,0.35)]'
          : isDark
          ? 'bg-[#141210]/55 text-[#EFE9DC] border border-[#EFE9DC]/35 hover:border-[#E6A3A3] hover:text-[#FAF7F0]'
          : 'bg-[#FAF7F0] text-[#161513] border border-[#C2B9A5] hover:border-[#8B1E1E] hover:text-[#8B1E1E]'
      }`}
    >
      <PenTool className={`w-3.5 h-3.5 transition-transform duration-200 ${active ? 'rotate-12' : 'group-hover:-rotate-12'}`} />
      <span>{active ? `${label}: On` : label}</span>
    </button>
  );
};

interface RedPenUnderlineProps {
  active: boolean;
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export const RedPenUnderline: React.FC<RedPenUnderlineProps> = ({
  active,
  children,
  color = '#C0392B',
  className = '',
}) => {
  return (
    <span className={`relative inline-block ${className}`}>
      {children}
      {active && (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 18"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-1.5 left-0 w-full h-[14px] overflow-visible"
        >
          <path
            d="M 2 11 Q 68 4, 134 10 T 258 7"
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            className="red-pen-stroke"
          />
          <path
            d="M 14 15 Q 92 9, 178 13 T 244 12"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.72"
            className="red-pen-stroke"
          />
        </svg>
      )}
    </span>
  );
};

interface RedPenCalloutProps {
  active: boolean;
  code?: string;
  note: string;
  tone?: 'dark' | 'light';
  className?: string;
}

export const RedPenCallout: React.FC<RedPenCalloutProps> = ({
  active,
  code = 'ED. NOTE',
  note,
  tone = 'light',
  className = '',
}) => {
  if (!active) return null;
  const isDark = tone === 'dark';

  return (
    <div
      className={`page-enter flex items-start gap-2.5 px-3.5 py-2.5 text-xs leading-relaxed ${
        isDark
          ? 'bg-[#2A1414]/88 text-[#F5DCD6] border-l-2 border-[#D9534F] backdrop-blur-[2px]'
          : 'bg-[#F5E7E4] text-[#5F1616] border-l-2 border-[#8B1E1E]'
      } ${className}`}
    >
      <span className="font-mono text-[10px] font-bold tracking-[0.14em] shrink-0 mt-0.5 uppercase">
        [{code}]
      </span>
      <span className="font-serif italic text-[13px]">{note}</span>
    </div>
  );
};
