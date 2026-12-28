"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type BookmarkData = {
  slug: string;
  title: string;
  excerpt?: string | null;
  coverImage?: string | null;
  readingTime: number;
  publishedAt?: string | null;
  category: { name: string; slug: string };
};

type BookmarkContextType = {
  bookmarks: BookmarkData[];
  isBookmarked: (slug: string) => boolean;
  toggle: (article: BookmarkData) => void;
};

const BookmarkContext = createContext<BookmarkContextType | null>(null);

const STORAGE_KEY = "learning-journal-bookmarks";

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<BookmarkData[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setBookmarks(JSON.parse(raw));
    } catch {}
  }, []);

  const isBookmarked = useCallback(
    (slug: string) => bookmarks.some((b) => b.slug === slug),
    [bookmarks],
  );

  const toggle = useCallback((article: BookmarkData) => {
    setBookmarks((prev) => {
      const idx = prev.findIndex((b) => b.slug === article.slug);
      const next =
        idx >= 0 ? prev.filter((_, i) => i !== idx) : [article, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <BookmarkContext.Provider value={{ bookmarks, isBookmarked, toggle }}>
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarkContext);
  if (!ctx)
    throw new Error("useBookmarks must be used within BookmarkProvider");
  return ctx;
}
