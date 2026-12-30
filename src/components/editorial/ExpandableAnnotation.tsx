import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface ExpandableAnnotationProps {
  indexLabel: string;
  anchor: string;
  title: string;
  body: string;
  defaultOpen?: boolean;
}

export const ExpandableAnnotation: React.FC<ExpandableAnnotationProps> = ({
  indexLabel,
  anchor,
  title,
  body,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState<boolean>(defaultOpen);

  return (
    <div className="border-b border-[#CBC4B4] py-3.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full text-left flex items-start justify-between gap-3 cursor-pointer group"
      >
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-[#8B2323] font-semibold">[{indexLabel}]</span>
            <span className="text-[#6E695E] uppercase tracking-wider">{anchor}</span>
          </div>
          <div className="font-serif text-sm font-semibold text-[#161513] mt-1 group-hover:text-[#8B2323] transition-colors">
            {title}
          </div>
        </div>
        <span className="mt-1 text-[#6E695E] group-hover:text-[#161513] shrink-0">
          {open ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="mt-2.5 pt-2.5 border-t border-[#DFD9CA] text-xs text-[#3D3A34] leading-relaxed">
          {body}
        </div>
      )}
    </div>
  );
};
