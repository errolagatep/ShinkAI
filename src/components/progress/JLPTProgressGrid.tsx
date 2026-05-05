"use client";

import { JLPTProgressBar } from "./JLPTProgressBar";
import type { JLPTLevel, JLPTProgress } from "@/types/database";

const JLPT_ORDER: JLPTLevel[] = ["N5", "N4", "N3", "N2", "N1"];

interface JLPTProgressGridProps {
  progressRows: JLPTProgress[];
  activeLevel?: JLPTLevel;
}

export function JLPTProgressGrid({ progressRows, activeLevel }: JLPTProgressGridProps) {
  const progressMap = Object.fromEntries(
    progressRows.map((r) => [r.jlpt_level, r])
  );

  const currentActive = activeLevel ?? (
    JLPT_ORDER.findLast((l) => progressMap[l]?.unlocked) ?? "N5"
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {JLPT_ORDER.map((level) => (
        <JLPTProgressBar
          key={level}
          level={level}
          progress={progressMap[level]}
          isActive={level === currentActive}
        />
      ))}
    </div>
  );
}
