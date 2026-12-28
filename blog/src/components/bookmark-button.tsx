"use client";

import { Bookmark } from "lucide-react";
import { useBookmarks, type BookmarkData } from "@/hooks/use-bookmarks";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  article,
  compact,
}: {
  article: BookmarkData;
  compact?: boolean;
}) {
  const { isBookmarked, toggle } = useBookmarks();
  const saved = isBookmarked(article.slug);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(article);
  };

  if (compact) {
    return (
      <button
        onClick={handleClick}
        className={cn(
          "ml-auto flex items-center justify-center rounded-md p-1 transition-colors",
          saved
            ? "text-accent"
            : "text-muted-foreground/50 hover:text-foreground",
        )}
        title={saved ? "Remove bookmark" : "Save for later"}
      >
        <Bookmark size={14} className={saved ? "fill-current" : ""} />
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors",
        saved
          ? "border-accent/30 bg-accent/10 text-accent"
          : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
      title={saved ? "Remove bookmark" : "Save for later"}
    >
      <Bookmark size={14} className={saved ? "fill-current" : ""} />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
