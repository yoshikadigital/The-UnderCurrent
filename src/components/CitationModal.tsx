import React, { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { Investigation } from '../types';
import { CitationFormat, downloadTextFile, generateCitation } from '../utils/citations';

interface CitationModalProps {
  investigation: Investigation;
  onClose: () => void;
}

export const CitationModal: React.FC<CitationModalProps> = ({ investigation, onClose }) => {
  const [format, setFormat] = useState<CitationFormat>('apa');
  const [copied, setCopied] = useState(false);

  const citation = generateCitation(investigation, format);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownload = () => {
    const ext = format === 'bibtex' ? 'bib' : 'txt';
    downloadTextFile(`${investigation.slug}.${ext}`, citation);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#12100D]/68 backdrop-blur-[2px] flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cite this investigation"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF7F0] border-t-2 border-t-[#8B1E1E] shadow-[0_28px_72px_rgba(0,0,0,0.45)] ring-1 ring-[#161513]/15 p-6 sm:p-8 page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#D7CFC0]">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#8B1E1E] font-semibold">
              Archival Citation Record · ISSN 2994-8120
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#161513] mt-1">
              Cite This Investigation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#686256] hover:text-[#161513] cursor-pointer"
            aria-label="Close citation dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="inline-flex bg-[#E4DCCB] p-0.5 ring-1 ring-[#161513]/12 mb-4">
            {(
              [
                { id: 'apa', label: 'APA 7th' },
                { id: 'chicago', label: 'Chicago' },
                { id: 'bibtex', label: 'BibTeX' },
              ] as { id: CitationFormat; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFormat(tab.id);
                  setCopied(false);
                }}
                className={`px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                  format === tab.id
                    ? 'bg-[#161513] text-[#FAF7F0] font-semibold'
                    : 'text-[#3A3630] hover:text-[#161513]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <pre className="w-full overflow-x-auto bg-[#EFE9DC] border border-[#C2B9A5] p-4 font-mono text-xs text-[#161513] leading-relaxed whitespace-pre-wrap">
            {citation}
          </pre>

          <p className="mt-3 text-xs text-[#686256] font-serif italic">
            Provenance classification: <span className="font-sans not-italic font-medium text-[#161513]">{investigation.provenance}</span>. Please retain the provenance label when citing illustrative simulations.
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#D7CFC0] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border border-[#161513] text-[#161513] hover:bg-[#E4DCCB] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .{format === 'bibtex' ? 'bib' : 'txt'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-5 py-2 font-condensed uppercase tracking-[0.14em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Citation Copied' : 'Copy Citation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
