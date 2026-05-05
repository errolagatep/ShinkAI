import type { LevelInfo } from "@/types/gamification";

export const XP_GAINS = {
  srs_correct: 10,
  srs_hard: 5,
  srs_again: 0,
  srs_session_bonus: 25,
  srs_perfect_session: 50,
  lesson_complete: 50,
  lesson_perfect: 80,
  daily_goal: 30,
  chat_session: 15,
  first_study_today: 10,
  streak_3: 20,
  streak_7: 50,
  streak_30: 200,
  jlpt_unlock: 500,
} as const;

export function xpRequiredForLevel(level: number): number {
  return Math.floor(200 * Math.pow(level, 1.4));
}

export function getLevelFromTotalXP(totalXP: number): LevelInfo {
  let level = 1;
  let accum = 0;

  while (true) {
    const needed = xpRequiredForLevel(level);
    if (accum + needed > totalXP) {
      return {
        level,
        totalXP,
        currentLevelXP: totalXP - accum,
        nextLevelXP: needed,
        progress: (totalXP - accum) / needed,
      };
    }
    accum += needed;
    level++;
    if (level > 100) {
      return {
        level: 100,
        totalXP,
        currentLevelXP: totalXP - accum,
        nextLevelXP: Infinity,
        progress: 1,
      };
    }
  }
}

export function getLevelTitle(level: number): string {
  if (level < 5) return "Newcomer";
  if (level < 10) return "Student";
  if (level < 20) return "Apprentice";
  if (level < 30) return "Scholar";
  if (level < 40) return "Practitioner";
  if (level < 50) return "Adept";
  if (level < 60) return "Expert";
  if (level < 75) return "Sensei";
  if (level < 90) return "Master";
  return "Grand Master";
}
