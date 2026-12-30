import React, { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  plateCode?: string;
  aspectClass?: string;
  cropTight?: boolean;
  monochrome?: boolean;
  className?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  caption,
  plateCode,
  aspectClass = 'aspect-[4/3]',
  cropTight = false,
  monochrome = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden bg-[#221F1B] ring-1 ring-[#161513]/12 shadow-[0_20px_44px_-22px_rgba(22,21,19,0.4)] ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
              monochrome ? 'grayscale contrast-[1.06] sepia-[0.06]' : 'contrast-[1.04] saturate-[0.94]'
            } ${cropTight ? 'scale-[1.08] group-hover:scale-[1.11]' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E4DCCB]">
            <div className="font-mono text-xs text-[#686256] uppercase tracking-wider">Archival Plate</div>
            <div className="font-serif text-sm text-[#3A3630] mt-1 max-w-xs">{alt}</div>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141210]/30 via-transparent to-transparent"
        />
        {plateCode && (
          <div className="absolute bottom-3 left-3 bg-[#141210]/78 backdrop-blur-[2px] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#EFE9DC]/95">
            {plateCode}
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-[#686256] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
