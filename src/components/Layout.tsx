import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Bookmark, Menu, Search, X } from 'lucide-react';
import { RoutePage } from '../types';
import { buildResearchIndex } from '../data/connections';
import { useDossier } from '../context/DossierContext';
import { DossierDrawer } from './DossierDrawer';

interface LayoutProps {
  currentPage: RoutePage;
  onNavigate: (page: RoutePage, id?: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: RoutePage; label: string }[] = [
  { id: 'investigations', label: 'Research Room' },
  { id: 'datalab', label: 'Data Lab' },
  { id: 'archive', label: 'Case Archive' },
  { id: 'notes', label: 'Commentary' },
  { id: 'index', label: 'Index' },
];

export const Layout: React.FC<LayoutProps> = ({ currentPage, onNavigate, children }) => {
  const { savedSlugs, openDrawer } = useDossier();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const allIndexEntries = useMemo(() => buildResearchIndex(), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }
      if (
        e.key === '/' &&
        !searchOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  const paletteMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allIndexEntries.slice(0, 8);
    return allIndexEntries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, allIndexEntries]);

  const go = (page: RoutePage, id?: string) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setQuery('');
    onNavigate(page, id);
  };

  const isDarkHeader = currentPage === 'board';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDarkHeader ? 'bg-[#0F0E0C] text-[#EDE6D6]' : 'bg-transparent text-[#0A0A0A]'
      }`}
    >
      {/* Clean 3-Zone Top Bar Contract */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-sm border-b transition-colors ${
          isDarkHeader
            ? 'bg-[#0F0E0C]/95 border-[#EDE6D6]/18 text-[#EDE6D6]'
            : 'bg-[#EDE6D6]/96 border-[#0A0A0A] text-[#0A0A0A]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => go('home')}
            className={`font-condensed uppercase text-xl sm:text-[1.35rem] font-bold tracking-[0.09em] whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B80F18] ${
              isDarkHeader ? 'text-[#FAF7F0] hover:text-[#E6A3A3]' : 'text-[#0A0A0A] hover:text-[#B80F18]'
            }`}
          >
            The Undercurrent
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentPage === item.id ||
                (item.id === 'investigations' && currentPage === 'article') ||
                (item.id === 'archive' && currentPage === 'detective');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`relative font-condensed uppercase tracking-[0.14em] text-[13px] font-semibold whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92323] ${
                    isActive
                      ? isDarkHeader
                        ? 'text-[#FAF7F0]'
                        : 'text-[#0A0A0A]'
                      : isDarkHeader
                      ? 'text-[#BEB4A2] hover:text-[#FAF7F0]'
                      : 'text-[#524B41] hover:text-[#0A0A0A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#D92323]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Saved Dossier) + mobile toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              className={`inline-flex items-center gap-2 px-4 py-1.5 font-condensed uppercase tracking-[0.14em] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B80F18] ${
                isDarkHeader
                  ? 'bg-[#EDE6D6] text-[#0A0A0A] hover:bg-[#FAF7F0]'
                  : 'bg-[#0A0A0A] text-[#FAF7F0] hover:bg-[#8B1E1E]'
              }`}
              aria-label={`Open saved research dossier (${savedSlugs.length} saved)`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${savedSlugs.length > 0 ? 'fill-current' : ''}`}
              />
              <span>Dossier{savedSlugs.length > 0 ? ` (${savedSlugs.length})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`lg:hidden p-2 cursor-pointer ${
                isDarkHeader ? 'text-[#EDE6D6]' : 'text-[#0A0A0A]'
              }`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden border-t border-[#C2B49A] bg-[#F7F2E8] text-[#0A0A0A]"
            >
              <nav className="px-4 py-3 flex flex-col divide-y divide-[#D7CCB6]">
                {[
                  { id: 'home' as RoutePage, label: 'Front Page' },
                  ...NAV_ITEMS,
                  { id: 'board' as RoutePage, label: 'Evidence Board' },
                  { id: 'methodology' as RoutePage, label: 'Methodology' },
                ].map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.025, duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => go(item.id)}
                    className={`py-3 text-left font-condensed uppercase tracking-[0.14em] text-base font-semibold cursor-pointer flex items-center justify-between ${
                      currentPage === item.id ? 'text-[#D92323]' : 'text-[#0A0A0A]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#686256]" />
                  </motion.button>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Quiet Archival Colophon Footer */}
      <footer
        className={`mt-16 border-t ${
          isDarkHeader
            ? 'bg-[#0B0A09] border-[#EDE6D6]/18 text-[#EDE6D6]'
            : 'bg-[#E3DAC6] border-[#0A0A0A] text-[#0A0A0A]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-current/15">
            <div className="md:col-span-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8B1E1E] font-semibold">
                Independent Economics Archive
              </div>
              <div className="font-serif text-3xl font-semibold mt-1">The Undercurrent</div>
              <p className="mt-3 text-sm opacity-80 leading-relaxed max-w-md">
                A digital investigative research archive examining inequality, financial markets, corporate behaviour, public policy, and statistical literacy with transparent methodology and verified sources.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold opacity-70 mb-3">
                Publication Sections
              </h3>
              <ul className="space-y-2 text-sm">
                {(
                  [
                    ['home', 'Front Page'],
                    ['investigations', 'Research Room'],
                    ['datalab', 'Data Laboratory'],
                    ['archive', 'Case Archive'],
                    ['notes', 'Commentary'],
                    ['index', 'Research Index'],
                  ] as [RoutePage, string][]
                ).map(([route, label]) => (
                  <li key={route}>
                    <button
                      type="button"
                      onClick={() => go(route)}
                      className="hover:text-[#B80F18] transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-condensed uppercase tracking-[0.14em] text-xs font-semibold opacity-70">
                Additional Tools &amp; Standards
              </h3>
              <div className="flex flex-col items-start gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => go('board')}
                  className="inline-flex items-center gap-1 hover:text-[#B80F18] cursor-pointer"
                >
                  <span>Evidence Board Network</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => go('detective')}
                  className="inline-flex items-center gap-1 hover:text-[#B80F18] cursor-pointer"
                >
                  <span>Statistical Paradox Audits</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => go('methodology')}
                  className="inline-flex items-center gap-1 hover:text-[#B80F18] cursor-pointer"
                >
                  <span>Methodology &amp; Source Protocol</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="inline-flex items-center gap-1.5 mt-1 font-mono text-xs opacity-75 hover:opacity-100 hover:text-[#B80F18] cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Quick Search (⌘K or /)</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono opacity-65">
            <span>© 2026 The Undercurrent · Independent Economics Research</span>
            <span>Public Data &amp; Illustrative Simulations labelled per entry</span>
          </div>
        </div>
      </footer>

      {/* Keyboard Search Palette (Cmd+K / Ctrl+K / /) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#12100D]/72 backdrop-blur-[2px] flex items-start justify-center pt-16 px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Search the research archive"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
              className="w-full max-w-2xl bg-[#FAF7F0] text-[#0A0A0A] border-t-2 border-t-[#D92323] shadow-[0_30px_80px_rgba(0,0,0,0.48)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#0A0A0A] bg-[#EFE9DC]">
              <Search className="w-4 h-4 text-[#8B1E1E] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search investigations, datasets, case studies, or commentary..."
                className="w-full text-sm text-[#0A0A0A] placeholder-[#686256] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#686256] hover:text-[#0A0A0A] cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#D7CCB6]">
              {paletteMatches.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#5F584D]">
                  No records match “{query}”.
                </div>
              ) : (
                paletteMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.route, item.routeId)}
                    className="w-full px-5 py-3.5 text-left hover:bg-[#EFE9DC] transition-colors cursor-pointer flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[10.5px] text-[#5F584D]">
                        <span className="text-[#8B1E1E] font-semibold">{item.kind}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.topic}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.code}</span>
                      </div>
                      <div className="font-serif text-base font-semibold text-[#0A0A0A] truncate mt-0.5">
                        {item.title}
                      </div>
                    </div>
                    {item.metric && (
                      <span className="font-mono text-xs text-[#8B1E1E] shrink-0 tabular-nums hidden sm:inline">
                        {item.metric}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="px-5 py-2.5 border-t border-[#C2B49A] bg-[#E8E0CE] flex items-center justify-between text-[11px] font-mono text-[#5F584D]">
              <button
                type="button"
                onClick={() => go('index')}
                className="text-[#0A0A0A] underline hover:text-[#8B1E1E] cursor-pointer"
              >
                Open full Research Index →
              </button>
              <span>ESC to close</span>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Saved Dossier */}
      <DossierDrawer onNavigate={onNavigate} />
    </div>
  );
};
