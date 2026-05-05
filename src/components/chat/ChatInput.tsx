"use client";

import { useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading?: boolean;
  placeholder?: string;
}

export function ChatInput({ value, onChange, onSubmit, isLoading, placeholder }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) onSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 p-3 border-t border-border/50 bg-background/80 backdrop-blur-sm">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? "Ask your sensei anything about Japanese…"}
        disabled={isLoading}
        rows={1}
        className={cn(
          "flex-1 resize-none bg-secondary/50 border border-border/50 rounded-xl px-3.5 py-2.5 text-sm",
          "placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/30",
          "transition-all duration-150 max-h-40 overflow-y-auto",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      />
      <button
        onClick={onSubmit}
        disabled={isLoading || !value.trim()}
        className={cn(
          "size-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-150",
          "bg-primary text-primary-foreground",
          "hover:bg-primary/90 active:scale-95",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
        )}
      >
        {isLoading
          ? <Loader2 className="size-4 animate-spin" />
          : <Send className="size-4" />
        }
      </button>
    </div>
  );
}
