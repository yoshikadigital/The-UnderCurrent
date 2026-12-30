import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, Download, Trash2, X } from 'lucide-react';
import { RoutePage } from '../types';
import { INVESTIGATIONS } from '../data/investigations';
import { useDossier } from '../context/DossierContext';
import { CitationFormat, downloadTextFile, exportBibliographyText } from '../utils/citations';

interface DossierDrawerProps {
  onNavigate: (page: RoutePage, id?: string) => void;
}

export const DossierDrawer: React.FC<DossierDrawerProps> = ({ onNavigate }) => {
  const { savedSlugs, toggleSaved, clearSaved, drawerOpen, closeDrawer } = useDossier();
  const [format, setFormat] = useState<CitationFormat>('apa');
  const [copied, setCopied] = useState(false);

  if (!drawerOpen) return null;

  const savedItems = savedSlugs
    .map((slug) => INVESTIGATIONS.find((i) => i.slug === slug))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const bibliography = exportBibliographyText(savedItems, format);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bibliography);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownload = () => {
    const ext = format === 'bibtex' ? 'bib' : 'txt';
    downloadTextFile(`undercurrent_dossier_bibliography.${ext}`, bibliography);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#12100D]/60 backdrop-blur-[1px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Research Dossier"
      onClick={closeDrawer}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F0] h-full shadow-[-18px_0_48px_rgba(0,0,0,0.28)] border-l border-[#161513] flex flex-col page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#161513] bg-[#EFE9DC] flex items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8B1E1E] font-semibold">
              Personal Reading Folder
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#161513] mt-0.5 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#8B1E1E] fill-[#8B1E1E]" />
              <span>Research Dossier ({savedItems.length})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 text-[#3A3630] hover:text-[#161513] cursor-pointer"
            aria-label="Close dossier drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <Bookmark className="w-8 h-8 text-[#C2B9A5]" />
              <div className="space-y-1.5 max-w-xs">
                <p className="font-serif text-lg font-semibold text-[#161513]">Your dossier is empty</p>
                <p className="text-xs text-[#686256] leading-relaxed">
                  Save any investigation while reading to assemble a private bibliography and export citations in APA, Chicago, or BibTeX.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onNavigate('investigations');
                }}
                className="px-4 py-2 font-condensed uppercase tracking-[0.15em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] transition-colors cursor-pointer"
              >
                Browse Investigations
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#D7CFC0]">
              {savedItems.map((inv) => (
                <article key={inv.id} className="py-4 first:pt-0 flex gap-3.5 items-start">
                  {inv.image && (
                    <button
                      type="button"
                      onClick={() => {
                        closeDrawer();
                        onNavigate('article', inv.slug);
                      }}
                      className="w-20 aspect-[4/3] shrink-0 overflow-hidden bg-[#1D1B18] cursor-pointer"
                    >
                      <img
                        src={inv.image}
                        alt={inv.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${inv.imageCropTight ? 'scale-[1.08]' : ''}`}
                      />
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[10px] text-[#8B1E1E] font-semibold">
                      {inv.issueNumber} · {inv.readTime}
                    </div>
                    <h3 className="font-serif text-sm font-semibold text-[#161513] leading-snug mt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          closeDrawer();
                          onNavigate('article', inv.slug);
                        }}
                        className="text-left hover:text-[#8B1E1E] transition-colors cursor-pointer"
                      >
                        {inv.title}
                      </button>
                    </h3>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          closeDrawer();
                          onNavigate('article', inv.slug);
                        }}
                        className="inline-flex items-center gap-1 font-condensed uppercase tracking-[0.12em] text-[11px] font-semibold text-[#434E39] hover:text-[#8B1E1E] cursor-pointer"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaved(inv.slug)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#686256] hover:text-[#8B1E1E] cursor-pointer"
                        aria-label={`Remove ${inv.title}`}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Bibliography Export Footer */}
        {savedItems.length > 0 && (
          <div className="p-5 border-t border-[#161513] bg-[#EFE9DC] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold text-[#161513]">
                Export Bibliography
              </span>
              <button
                type="button"
                onClick={clearSaved}
                className="font-mono text-[10.5px] text-[#686256] hover:text-[#8B1E1E] cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="inline-flex w-full bg-[#E4DCCB] p-0.5 ring-1 ring-[#161513]/12">
              {(['apa', 'chicago', 'bibtex'] as CitationFormat[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`flex-1 py-1.5 font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                    format === f
                      ? 'bg-[#161513] text-[#FAF7F0] font-semibold'
                      : 'text-[#3A3630] hover:text-[#161513]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 font-condensed uppercase tracking-[0.14em] text-xs font-semibold bg-[#161513] text-[#FAF7F0] hover:bg-[#8B1E1E] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy All'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 font-condensed uppercase tracking-[0.14em] text-xs font-semibold border border-[#161513] text-[#161513] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .{format === 'bibtex' ? 'bib' : 'txt'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
