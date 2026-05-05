"use client";

import { useState, useEffect, useCallback } from "react";
import type { QuizType } from "@/lib/quiz/generate";

export interface ChallengeState {
  type: QuizType | "srs";
  label: string;
  icon: string;
  target: number;
  current: number;
  completed: boolean;
  xpAwarded: boolean;
  xp: number;
}

interface StoredChallenges {
  date: string;
  srs: Omit<ChallengeState, "type" | "label" | "icon">;
  kanji: Omit<ChallengeState, "type" | "label" | "icon">;
  vocab: Omit<ChallengeState, "type" | "label" | "icon">;
  grammar: Omit<ChallengeState, "type" | "label" | "icon">;
}

const STORAGE_KEY = "jat_daily_challenges";
const TODAY = new Date().toLocaleDateString("en-CA");

const DEFAULTS: StoredChallenges = {
  date: TODAY,
  srs:     { target: 20, current: 0, completed: false, xpAwarded: false, xp: 30 },
  kanji:   { target: 5,  current: 0, completed: false, xpAwarded: false, xp: 40 },
  vocab:   { target: 5,  current: 0, completed: false, xpAwarded: false, xp: 40 },
  grammar: { target: 5,  current: 0, completed: false, xpAwarded: false, xp: 40 },
};

function load(): StoredChallenges {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed: StoredChallenges = JSON.parse(raw);
    if (parsed.date !== TODAY) return { ...DEFAULTS }; // new day — reset
    return parsed;
  } catch {
    return { ...DEFAULTS };
  }
}

function save(data: StoredChallenges) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
}

async function awardXP(amount: number, source: string) {
  try {
    await fetch("/api/xp/award", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, source }),
    });
  } catch { /* ignore — XP award is best-effort */ }
}

function toFullState(stored: StoredChallenges): ChallengeState[] {
  return [
    { type: "srs",     label: "SRS Review",    icon: "🃏", ...stored.srs },
    { type: "kanji",   label: "Kanji Quiz",     icon: "漢", ...stored.kanji },
    { type: "vocab",   label: "Vocab Quiz",     icon: "語", ...stored.vocab },
    { type: "grammar", label: "Grammar Check",  icon: "文", ...stored.grammar },
  ];
}

export function useDailyChallenges() {
  const [stored, setStored] = useState<StoredChallenges>(DEFAULTS);

  useEffect(() => {
    setStored(load());
  }, []);

  const update = useCallback((next: StoredChallenges) => {
    save(next);
    setStored(next);
  }, []);

  /** Call after each SRS card is reviewed. */
  const updateSRS = useCallback((reviewedCount: number) => {
    setStored((prev) => {
      if (prev.srs.completed) return prev;
      const current = Math.max(prev.srs.current, reviewedCount);
      const completed = current >= prev.srs.target;
      const next = { ...prev, srs: { ...prev.srs, current, completed } };
      if (completed && !prev.srs.xpAwarded) {
        next.srs.xpAwarded = true;
        void awardXP(prev.srs.xp, "daily_goal");
      }
      save(next);
      return next;
    });
  }, []);

  /** Call when a quiz finishes. `score` = number of correct answers. */
  const completeQuiz = useCallback((type: QuizType, score: number) => {
    setStored((prev) => {
      const key = type as keyof Pick<StoredChallenges, "kanji" | "vocab" | "grammar">;
      if (prev[key].completed) return prev;
      const completed = score >= 3; // pass threshold: 3/5
      const earnedXP = completed ? (score === prev[key].target ? Math.round(prev[key].xp * 1.25) : prev[key].xp) : 0;
      const next = { ...prev, [key]: { ...prev[key], current: score, completed, xpAwarded: completed } };
      if (completed) void awardXP(earnedXP, "daily_goal");
      save(next);
      return next;
    });
  }, []);

  return {
    challenges: toFullState(stored),
    updateSRS,
    completeQuiz,
    allComplete: Object.values(stored).filter((v) => typeof v === "object" && "completed" in v).every((v) => (v as { completed: boolean }).completed),
  };
}
