import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ACTIVE_PAPER_SLUGS, ALL_ARCHIVE_PAPERS, getPaperBySlug } from '../data/archivePapers';

export type AppStage = 'cover' | 'archive' | 'reader';

export type ConfidenceTag =
  | 'High Confidence'
  | 'Needs Verification'
  | 'Caveat Applies'
  | 'Contested';

export type HighlightColor = 'yellow' | 'pink' | 'blue' | 'green';

export interface WorkspaceAnnotation {
  id: string;
  paperSlug: string;
  claimRef: string;
  body: string;
  anchorId?: string;
  highlightQuote?: string;
  highlightColor?: HighlightColor;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceFinding {
  id: string;
  paperSlug: string;
  claim: string;
  evidenceSource: string;
  confidenceTag: ConfidenceTag;
  note: string;
  createdAt: string;
}

export interface PersistedWorkspace {
  version: number;
  stage: AppStage;
  focusedSlug: string;
  activePaperSlug: string;
  annotations: WorkspaceAnnotation[];
  findings: WorkspaceFinding[];
}

const STORAGE_KEY = 'undercurrent_archive_lab_v3';
const DEFAULT_SLUG = ALL_ARCHIVE_PAPERS[0].slug;

const DEFAULT_STATE: PersistedWorkspace = {
  version: 4,
  stage: 'cover',
  focusedSlug: DEFAULT_SLUG,
  activePaperSlug: DEFAULT_SLUG,
  annotations: [
    {
      id: 'seed-ann-1',
      paperSlug: DEFAULT_SLUG,
      anchorId: 'what-stands-out',
      claimRef: 'What surprised me most',
      body: 'Crazy how Sweden makes less per person than the US, yet money is spread much more evenly there.',
      highlightColor: 'yellow',
      createdAt: '2026-12-25T09:00:00Z',
      updatedAt: '2026-12-25T09:00:00Z',
    },
  ],
  findings: [
    {
      id: 'seed-find-1',
      paperSlug: DEFAULT_SLUG,
      claim: 'India’s score (25.5) looks smaller only because it measured spending instead of income.',
      evidenceSource: 'Growth Without Equality',
      confidenceTag: 'Caveat Applies',
      note: 'Rich families save more, so counting only spending hides part of the gap.',
      createdAt: '2026-12-25T09:15:00Z',
    },
  ],
};

function normalizeColor(c?: string): HighlightColor {
  if (c === 'pink' || c === 'blue' || c === 'green' || c === 'yellow') return c;
  if (c === 'vermilion') return 'pink';
  return 'yellow';
}

function loadInitialState(): PersistedWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;

    const validActive =
      parsed.activePaperSlug && ACTIVE_PAPER_SLUGS.has(parsed.activePaperSlug)
        ? parsed.activePaperSlug
        : DEFAULT_SLUG;
    const validFocused =
      parsed.focusedSlug && ACTIVE_PAPER_SLUGS.has(parsed.focusedSlug)
        ? parsed.focusedSlug
        : DEFAULT_SLUG;

    const anns: WorkspaceAnnotation[] = Array.isArray(parsed.annotations)
      ? parsed.annotations
          .filter((a) => a && typeof a === 'object' && ACTIVE_PAPER_SLUGS.has(a.paperSlug))
          .map((a) => ({ ...a, highlightColor: normalizeColor(a.highlightColor) }))
      : DEFAULT_STATE.annotations;

    const finds: WorkspaceFinding[] = Array.isArray(parsed.findings)
      ? parsed.findings.filter((f) => f && typeof f === 'object' && ACTIVE_PAPER_SLUGS.has(f.paperSlug))
      : DEFAULT_STATE.findings;

    return {
      version: 4,
      // Always open directly on the darkroom light-cord cover
      stage: 'cover',
      focusedSlug: validFocused,
      activePaperSlug: validActive,
      annotations: anns,
      findings: finds,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface WorkspaceContextValue {
  state: PersistedWorkspace;
  toast: string | null;
  dismissToast: () => void;
  setStage: (stage: AppStage) => void;
  setFocusedSlug: (slug: string) => void;
  openPaper: (slug: string) => void;
  addAnnotation: (
    paperSlug: string,
    claimRef: string,
    body: string,
    highlightQuote?: string,
    highlightColor?: HighlightColor,
    anchorId?: string
  ) => string;
  updateAnnotation: (
    id: string,
    claimRef: string,
    body: string,
    highlightColor?: HighlightColor
  ) => void;
  deleteAnnotation: (id: string) => void;
  addFinding: (
    paperSlug: string,
    claim: string,
    evidenceSource: string,
    confidenceTag: ConfidenceTag,
    note: string
  ) => void;
  deleteFinding: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedWorkspace>(() => loadInitialState());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const setStage = useCallback((stage: AppStage) => {
    setState((prev) => ({ ...prev, stage }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setFocusedSlug = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      focusedSlug: ACTIVE_PAPER_SLUGS.has(slug) ? slug : getPaperBySlug(slug).slug,
    }));
  }, []);

  const openPaper = useCallback((slug: string) => {
    const safeSlug = ACTIVE_PAPER_SLUGS.has(slug) ? slug : getPaperBySlug(slug).slug;
    setState((prev) => ({
      ...prev,
      stage: 'reader',
      focusedSlug: safeSlug,
      activePaperSlug: safeSlug,
    }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const addAnnotation = useCallback(
    (
      paperSlug: string,
      claimRef: string,
      body: string,
      highlightQuote?: string,
      highlightColor: HighlightColor = 'yellow',
      anchorId?: string
    ) => {
      const now = new Date().toISOString();
      const id = `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: WorkspaceAnnotation = {
        id,
        paperSlug,
        claimRef: claimRef.trim() || 'Comment',
        body: body.trim(),
        ...(anchorId ? { anchorId } : {}),
        ...(highlightQuote?.trim() ? { highlightQuote: highlightQuote.trim() } : {}),
        highlightColor,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({ ...prev, annotations: [item, ...prev.annotations] }));
      setToast(highlightQuote ? 'Highlight saved' : 'Comment added');
      return id;
    },
    []
  );

  const updateAnnotation = useCallback(
    (id: string, claimRef: string, body: string, highlightColor?: HighlightColor) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        annotations: prev.annotations.map((a) =>
          a.id === id
            ? {
                ...a,
                claimRef: claimRef.trim() || a.claimRef,
                body: body.trim(),
                ...(highlightColor ? { highlightColor } : {}),
                updatedAt: now,
              }
            : a
        ),
      }));
      setToast('Saved');
    },
    []
  );

  const deleteAnnotation = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      annotations: prev.annotations.filter((a) => a.id !== id),
    }));
    setToast('Removed');
  }, []);

  const addFinding = useCallback(
    (
      paperSlug: string,
      claim: string,
      evidenceSource: string,
      confidenceTag: ConfidenceTag,
      note: string
    ) => {
      const item: WorkspaceFinding = {
        id: `find-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        paperSlug,
        claim: claim.trim(),
        evidenceSource: evidenceSource.trim(),
        confidenceTag,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, findings: [item, ...prev.findings] }));
      setToast('Saved to Your Findings');
    },
    []
  );

  const deleteFinding = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      findings: prev.findings.filter((f) => f.id !== id),
    }));
    setToast('Finding removed');
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        toast,
        dismissToast,
        setStage,
        setFocusedSlug,
        openPaper,
        addAnnotation,
        updateAnnotation,
        deleteAnnotation,
        addFinding,
        deleteFinding,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
