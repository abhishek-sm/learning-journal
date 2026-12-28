import type { Metadata } from "next";
import { BookmarksList } from "@/components/bookmarks-list";

export const metadata: Metadata = { title: "Saved articles" };

export default function BookmarksPage() {
  return (
    <div className="container py-16">
      <h1 className="mb-10 text-3xl font-semibold tracking-tight md:text-4xl">
        Saved articles
      </h1>
      <BookmarksList />
    </div>
  );
}
