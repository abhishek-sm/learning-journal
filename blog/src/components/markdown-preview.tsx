"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

export function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-md border border-border bg-surface text-sm text-muted-foreground">
        Start writing to see the preview
      </div>
    );
  }

  return (
    <div className="prose-article min-h-[400px] overflow-auto rounded-md border border-border bg-surface px-4 py-3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
