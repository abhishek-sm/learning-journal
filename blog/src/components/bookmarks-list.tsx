"use client";

import { useBookmarks } from "@/hooks/use-bookmarks";
import { ArticleCard } from "./article-card";

export function BookmarksList() {
  const { bookmarks } = useBookmarks();

  if (bookmarks.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No saved articles yet. Bookmark articles you want to read later and
        they&apos;ll show up here.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {bookmarks.map((b) => (
        <ArticleCard key={b.slug} article={b} />
      ))}
    </div>
  );
}
