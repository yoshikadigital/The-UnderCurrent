import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const DOSSIER_STORAGE_KEY = 'undercurrent_saved_dossier_v1';

interface DossierContextValue {
  savedSlugs: string[];
  isSaved: (slug: string) => boolean;
  toggleSaved: (slug: string) => void;
  clearSaved: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const DossierContext = createContext<DossierContextValue | null>(null);

export const DossierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedSlugs, setSavedSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DOSSIER_STORAGE_KEY);
      if (!raw) return ['productivity-compensation-decoupling'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return ['productivity-compensation-decoupling'];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(savedSlugs));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedSlugs]);

  const isSaved = useCallback((slug: string) => savedSlugs.includes(slug), [savedSlugs]);

  const toggleSaved = useCallback((slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev]
    );
  }, []);

  const clearSaved = useCallback(() => setSavedSlugs([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <DossierContext.Provider
      value={{
        savedSlugs,
        isSaved,
        toggleSaved,
        clearSaved,
        drawerOpen,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </DossierContext.Provider>
  );
};

export function useDossier(): DossierContextValue {
  const ctx = useContext(DossierContext);
  if (!ctx) {
    throw new Error('useDossier must be used within a DossierProvider');
  }
  return ctx;
}
