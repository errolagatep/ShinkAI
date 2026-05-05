import type { JLPTLevel } from "./database";

export interface LevelInfo {
  level: number;
  totalXP: number;
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
}

export interface JLPTLevelMeta {
  level: JLPTLevel;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  kanjiCount: number;
  vocabCount: number;
  grammarCount: number;
  unlockThreshold: number;
}

export const JLPT_META: Record<JLPTLevel, JLPTLevelMeta> = {
  N5: {
    level: "N5",
    label: "N5",
    color: "text-[oklch(0.65_0.15_150)]",
    bgColor: "bg-[oklch(0.65_0.15_150/15%)]",
    borderColor: "border-[oklch(0.65_0.15_150/40%)]",
    description: "Beginner — foundational vocabulary and kanji",
    kanjiCount: 80,
    vocabCount: 800,
    grammarCount: 15,
    unlockThreshold: 0,
  },
  N4: {
    level: "N4",
    label: "N4",
    color: "text-[oklch(0.65_0.15_210)]",
    bgColor: "bg-[oklch(0.65_0.15_210/15%)]",
    borderColor: "border-[oklch(0.65_0.15_210/40%)]",
    description: "Elementary — everyday conversation",
    kanjiCount: 170,
    vocabCount: 1500,
    grammarCount: 25,
    unlockThreshold: 0.8,
  },
  N3: {
    level: "N3",
    label: "N3",
    color: "text-[oklch(0.76_0.148_78)]",
    bgColor: "bg-[oklch(0.76_0.148_78/15%)]",
    borderColor: "border-[oklch(0.76_0.148_78/40%)]",
    description: "Intermediate — natural Japanese topics",
    kanjiCount: 370,
    vocabCount: 3750,
    grammarCount: 40,
    unlockThreshold: 0.8,
  },
  N2: {
    level: "N2",
    label: "N2",
    color: "text-[oklch(0.60_0.18_25)]",
    bgColor: "bg-[oklch(0.60_0.18_25/15%)]",
    borderColor: "border-[oklch(0.60_0.18_25/40%)]",
    description: "Upper-intermediate — complex topics",
    kanjiCount: 367,
    vocabCount: 6000,
    grammarCount: 55,
    unlockThreshold: 0.8,
  },
  N1: {
    level: "N1",
    label: "N1",
    color: "text-[oklch(0.70_0.15_300)]",
    bgColor: "bg-[oklch(0.70_0.15_300/15%)]",
    borderColor: "border-[oklch(0.70_0.15_300/40%)]",
    description: "Advanced — near-native fluency",
    kanjiCount: 1232,
    vocabCount: 10000,
    grammarCount: 50,
    unlockThreshold: 0.8,
  },
};
