"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createArticle, updateArticle } from "@/actions/articles";
import { MarkdownPreview } from "@/components/markdown-preview";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string };

type DraftState = {
  title: string;
  excerpt: string;
  coverImage: string;
  content: string;
  categoryId: string;
  tags: string;
  featured: boolean;
  savedAt: number;
};

export function ArticleForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: {
    id: string;
    title: string;
    excerpt: string | null;
    coverImage: string | null;
    content: string;
    categoryId: string;
    tags: string[];
    published: boolean;
    featured: boolean;
  };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [tags, setTags] = useState(initial?.tags.join(", ") ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [showPreview, setShowPreview] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState("");

  const draftKey = initial ? `draft-${initial.id}` : "draft-new";
  const hasRestoredRef = useRef(false);

  // Restore draft on mount
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const draft: DraftState = JSON.parse(raw);
      if (!draft.content && !draft.title) return;

      const isNewer = !initial || draft.savedAt > Date.now() - 86400000;
      const isDifferent = !initial || draft.content !== initial.content || draft.title !== initial.title;

      if (isNewer && isDifferent) {
        toast("You have an auto-saved draft", {
          description: `From ${new Date(draft.savedAt).toLocaleString()}`,
          action: {
            label: "Restore",
            onClick: () => {
              setTitle(draft.title);
              setExcerpt(draft.excerpt);
              setCoverImage(draft.coverImage);
              setContent(draft.content);
              setCategoryId(draft.categoryId || categories[0]?.id || "");
              setTags(draft.tags);
              setFeatured(draft.featured);
              toast.success("Draft restored");
            },
          },
          duration: 10000,
        });
      }
    } catch {}
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!title && !content) return;
      const draft: DraftState = {
        title, excerpt, coverImage, content, categoryId, tags, featured,
        savedAt: Date.now(),
      };
      localStorage.setItem(draftKey, JSON.stringify(draft));
      setAutoSaveStatus("Draft auto-saved");
      const fade = setTimeout(() => setAutoSaveStatus(""), 2000);
      return () => clearTimeout(fade);
    }, 3000);
    return () => clearTimeout(timer);
  }, [title, excerpt, coverImage, content, categoryId, tags, featured, draftKey]);

  const submit = (published: boolean) => {
    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a category.");
      return;
    }
    const input = {
      title,
      excerpt: excerpt || undefined,
      coverImage: coverImage || undefined,
      content,
      categoryId,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      published,
      featured,
    };

    startTransition(async () => {
      try {
        if (initial) {
          await updateArticle(initial.id, input);
          toast.success("Saved");
          localStorage.removeItem(draftKey);
          router.refresh();
        } else {
          await createArticle(input);
          localStorage.removeItem(draftKey);
        }
      } catch (e) {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title"
          className="w-full border-b border-border bg-transparent pb-3 text-3xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/50"
        />
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Short excerpt (optional, shown on cards)"
          rows={2}
          className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-foreground/30"
        />

        {/* Write / Preview tabs */}
        <div className="flex items-center gap-1 border-b border-border">
          <button
            type="button"
            onClick={() => setShowPreview(false)}
            className={cn(
              "px-3 py-2 text-sm transition-colors",
              !showPreview
                ? "border-b-2 border-foreground font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className={cn(
              "px-3 py-2 text-sm transition-colors",
              showPreview
                ? "border-b-2 border-foreground font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Preview
          </button>
          {autoSaveStatus && (
            <span className="ml-auto text-xs text-muted-foreground">{autoSaveStatus}</span>
          )}
        </div>

        {showPreview ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write in Markdown…"
              rows={24}
              className="hidden w-full resize-y rounded-md border border-border bg-surface px-4 py-3 font-mono text-sm outline-none focus:border-foreground/30 md:block"
            />
            <MarkdownPreview content={content} />
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write in Markdown…"
            rows={24}
            className="w-full resize-y rounded-md border border-border bg-surface px-4 py-3 font-mono text-sm outline-none focus:border-foreground/30"
          />
        )}
      </div>

      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-4">
          <label className="mb-1.5 block text-sm font-medium">Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <label className="mb-1.5 block text-sm font-medium">Cover image URL</label>
          <input
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="https://…"
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none"
          />
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <label className="mb-1.5 block text-sm font-medium">Tags</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="comma, separated, tags"
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none"
          />
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-border bg-card p-4 text-sm">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Feature this article on the homepage
        </label>

        <div className="flex flex-col gap-2">
          <button
            disabled={isPending}
            onClick={() => submit(true)}
            className="rounded-md bg-foreground py-2.5 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {initial?.published ? "Save & keep published" : "Publish"}
          </button>
          <button
            disabled={isPending}
            onClick={() => submit(false)}
            className="rounded-md border border-border py-2.5 text-sm hover:bg-muted disabled:opacity-50"
          >
            Save as draft
          </button>
        </div>
      </div>
    </div>
  );
}
