"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface BookmarksContextValue {
  savedSlugs: string[];
  isSaved: (slug: string) => boolean;
  toggleSave: (slug: string) => void;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);
const STORAGE_KEY = "midar-bookmarks";

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedSlugs(parsed.filter((item) => typeof item === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSave = (slug: string) => {
    setSavedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((item) => item !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const isSaved = (slug: string) => savedSlugs.includes(slug);

  return (
    <BookmarksContext.Provider value={{ savedSlugs, isSaved, toggleSave }}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks must be used inside BookmarksProvider");
  }
  return ctx;
}
