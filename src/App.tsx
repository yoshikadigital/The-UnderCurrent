import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { getPaperBySlug } from './data/archivePapers';
import { HeroTearEntry } from './components/stage1/HeroTearEntry';
import { FilingDrawer3D } from './components/stage2/FilingDrawer3D';
import { PaperReaderView } from './components/stage2/PaperReaderView';

const StageShell: React.FC = () => {
  const { state, toast, dismissToast, openPaper, setFocusedSlug, setStage } = useWorkspace();
  const activePaper = getPaperBySlug(state.activePaperSlug);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#100F0D] text-[#F0EBE1]">
      <AnimatePresence mode="wait" initial={false}>
        {state.stage === 'cover' && (
          <motion.div
            key="cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <HeroTearEntry
              onOpenPaper={(slug) => {
                openPaper(slug);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onEnterDrawer={() => setStage('archive')}
              onSelectFileForDrawer={(slug) => {
                setFocusedSlug(slug);
                setStage('archive');
              }}
            />
          </motion.div>
        )}

        {state.stage === 'archive' && (
          <motion.div
            key="archive"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <FilingDrawer3D />
          </motion.div>
        )}

        {state.stage === 'reader' && (
          <motion.div
            key={`reader-${state.activePaperSlug}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <PaperReaderView paper={activePaper} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Non-Blocking Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="fixed bottom-5 right-5 z-50 bg-[#12110F] text-[#F0EBE1] border border-[#F2C94C]/80 px-4 py-2 shadow-lg flex items-center gap-3 font-mono text-xs"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="text-[#B8AFA0] hover:text-[#F0EBE1] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceProvider>
        <StageShell />
      </WorkspaceProvider>
    </MotionConfig>
  );
}
