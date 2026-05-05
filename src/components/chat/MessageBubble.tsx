"use client";

import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

function renderContent(text: string) {
  // Split on code blocks
  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, i) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const code = part.slice(3, -3).replace(/^[a-z]*\n/, "");
      return (
        <pre key={i} className="bg-background/60 rounded-lg p-3 text-xs font-mono overflow-x-auto my-2 border border-border/30 whitespace-pre-wrap">
          {code}
        </pre>
      );
    }

    // Render inline formatting
    const lines = part.split("\n");
    return (
      <div key={i}>
        {lines.map((line, j) => {
          // Bold: **text**
          const withBold = line.split(/(\*\*[^*]+\*\*)/g).map((chunk, k) => {
            if (chunk.startsWith("**") && chunk.endsWith("**")) {
              return <strong key={k}>{chunk.slice(2, -2)}</strong>;
            }
            // Inline code: `text`
            const withCode = chunk.split(/(`[^`]+`)/g).map((c, m) => {
              if (c.startsWith("`") && c.endsWith("`")) {
                return <code key={m} className="bg-background/60 px-1 py-0.5 rounded text-xs font-mono border border-border/20">{c.slice(1, -1)}</code>;
              }
              return c;
            });
            return withCode;
          });

          // Headers: ## text
          if (line.startsWith("## ")) {
            return <p key={j} className="font-semibold mt-3 mb-1 text-foreground">{line.slice(3)}</p>;
          }
          if (line.startsWith("### ")) {
            return <p key={j} className="font-medium mt-2 mb-0.5 text-foreground/90">{line.slice(4)}</p>;
          }
          // List items: - text or * text
          if (line.match(/^[-*] /)) {
            return <div key={j} className="flex gap-2 my-0.5"><span className="text-muted-foreground shrink-0 mt-0.5">•</span><span>{withBold}</span></div>;
          }
          // Numbered list: 1. text
          if (line.match(/^\d+\. /)) {
            const num = line.match(/^(\d+)\. /)?.[1];
            const rest = line.replace(/^\d+\. /, "");
            return <div key={j} className="flex gap-2 my-0.5"><span className="text-muted-foreground shrink-0 tabular-nums">{num}.</span><span>{rest}</span></div>;
          }

          return (
            <p key={j} className={j < lines.length - 1 ? "mb-1" : ""}>
              {withBold}
            </p>
          );
        })}
      </div>
    );
  });
}

export function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex gap-3 max-w-full", isUser && "flex-row-reverse")}>
      {/* Avatar */}
      <div className={cn(
        "size-7 rounded-full shrink-0 flex items-center justify-center mt-0.5",
        isUser ? "bg-primary/20" : "bg-secondary"
      )}>
        {isUser
          ? <User className="size-3.5 text-primary" />
          : <Bot className="size-3.5 text-muted-foreground" />
        }
      </div>

      {/* Bubble */}
      <div className={cn(
        "rounded-2xl px-4 py-3 text-sm max-w-[85%] leading-relaxed",
        isUser
          ? "bg-primary text-primary-foreground rounded-tr-sm"
          : "bg-card border border-border/50 rounded-tl-sm"
      )}>
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="space-y-0.5 ja-body">
            {content ? renderContent(content) : null}
            {isStreaming && !content && (
              <span className="inline-flex gap-1 mt-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-1.5 rounded-full bg-muted-foreground/50 animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
            )}
            {isStreaming && content && (
              <span className="inline-block size-2 rounded-sm bg-primary/60 animate-pulse ml-0.5" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
