"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Lock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JLPT_META } from "@/types/gamification";
import type { JLPTLevel } from "@/types/database";
import type { JLPTProgress } from "@/types/database";
import { cn } from "@/lib/utils";

interface JLPTProgressBarProps {
  level: JLPTLevel;
  progress?: JLPTProgress;
  isActive?: boolean;
}

const SKILL_BARS = [
  { key: "kanji_pct" as const, label: "Kanji", color: "bg-yellow-500" },
  { key: "vocab_pct" as const, label: "Vocab", color: "bg-blue-500" },
  { key: "grammar_pct" as const, label: "Grammar", color: "bg-green-500" },
  { key: "reading_pct" as const, label: "Reading", color: "bg-purple-500" },
];

export function JLPTProgressBar({ level, progress, isActive }: JLPTProgressBarProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const meta = JLPT_META[level];

  const isLocked = !progress?.unlocked;
  const isCompleted = progress?.completed ?? false;
  const overall = progress?.overall_pct ?? 0;

  return (
    <div
      ref={ref}
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-300",
        isLocked && "opacity-40",
        isActive && "ring-1 ring-primary/40 shadow-lg shadow-primary/5",
        isCompleted
          ? "border-green-500/30 bg-green-500/5"
          : `${meta.borderColor} ${isActive ? meta.bgColor : "bg-card/50"}`
      )}
    >
      {/* Lock overlay */}
      {isLocked && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl">
          <Lock className="size-5 text-muted-foreground" />
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge
            className={cn(
              "font-bold px-2.5 py-0.5 text-xs",
              meta.bgColor,
              meta.color,
              meta.borderColor,
              "border"
            )}
          >
            {meta.label}
          </Badge>
          {isActive && (
            <span className="text-[10px] text-primary font-medium bg-primary/10 px-1.5 py-0.5 rounded-full">
              Current
            </span>
          )}
          {isCompleted && (
            <CheckCircle2 className="size-4 text-green-500" />
          )}
        </div>
        <span className="text-lg font-bold text-foreground">
          {Math.round(overall * 100)}%
        </span>
      </div>

      <div className="space-y-1.5">
        {SKILL_BARS.map((skill) => {
          const pct = (progress?.[skill.key] ?? 0) * 100;
          return (
            <div key={skill.key} className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-12 shrink-0">
                {skill.label}
              </span>
              <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className={cn("h-full rounded-full", skill.color)}
                  initial={{ width: 0 }}
                  animate={isInView ? { width: `${pct}%` } : { width: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground w-8 text-right">
                {Math.round(pct)}%
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-muted-foreground mt-2">{meta.description}</p>
    </div>
  );
}
