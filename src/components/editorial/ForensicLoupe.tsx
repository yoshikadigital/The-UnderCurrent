import React, { useRef, useState } from 'react';
import { Search } from 'lucide-react';

interface ForensicLoupeProps {
  image: string;
  alt: string;
  caption: string;
  tag?: string;
}

export const ForensicLoupe: React.FC<ForensicLoupeProps> = ({
  image,
  alt,
  caption,
  tag = 'OPTICAL LOUPE · MOVE TO INSPECT',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lens, setLens] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setLens({ x, y, active: true });
  };

  return (
    <figure className="space-y-2.5">
      <div
        ref={containerRef}
        onPointerMove={(e) => handleMove(e.clientX, e.clientY)}
        onPointerEnter={(e) => handleMove(e.clientX, e.clientY)}
        onPointerLeave={() => setLens((prev) => ({ ...prev, active: false }))}
        className="relative w-full aspect-[16/9] sm:aspect-[21/9] overflow-hidden border-2 border-[#0A0A0A] paper-stack-shadow cursor-crosshair select-none touch-none bg-[#12100E]"
      >
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center contrast-[1.06] saturate-[0.94] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25 pointer-events-none"
        />

        {/* Optical Loupe Glass */}
        {lens.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-40 h-40 sm:w-52 sm:h-52 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C99A2C] shadow-[0_0_0_4px_rgba(10,10,10,0.75),0_22px_50px_rgba(0,0,0,0.7)]"
            style={{
              left: `${lens.x}%`,
              top: `${lens.y}%`,
              backgroundImage: `url('${image}')`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: '240%',
              backgroundPosition: `${lens.x}% ${lens.y}%`,
              filter: 'contrast(1.16) saturate(1.06)',
            }}
          >
            <div className="w-full h-full rounded-full shadow-[inset_0_0_24px_rgba(0,0,0,0.45)] flex items-center justify-center">
              <div className="w-3 h-[1px] bg-[#B80F18]/75" />
              <div className="h-3 w-[1px] bg-[#B80F18]/75 -ml-[6.5px]" />
            </div>
          </div>
        )}

        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#0A0A0A]/86 text-[#EDE6D6] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] border border-[#C99A2C]/60">
          <Search className="w-3 h-3 text-[#C99A2C]" />
          <span>{tag}</span>
        </div>

        <div className="absolute bottom-3 right-3 bg-[#0A0A0A]/78 text-[#EDE6D6] px-2.5 py-1 font-mono text-[9.5px] tabular-nums">
          {lens.active ? `2.4× MAG · ${Math.round(lens.x)}%, ${Math.round(lens.y)}%` : 'HOVER TO MAGNIFY'}
        </div>
      </div>
      <figcaption className="font-mono text-[10.5px] text-[#5F584D] italic">
        {caption}
      </figcaption>
    </figure>
  );
};
