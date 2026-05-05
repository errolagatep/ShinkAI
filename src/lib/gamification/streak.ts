import type { Profile } from "@/types/database";

export function calculateStreak(
  profile: Profile,
  timezone: string = "UTC"
): { streakDays: number; isActiveToday: boolean; shouldAward: boolean } {
  const now = new Date();
  const todayStr = now.toLocaleDateString("en-CA", { timeZone: timezone });

  if (!profile.last_study_date) {
    return { streakDays: 1, isActiveToday: false, shouldAward: true };
  }

  if (profile.last_study_date === todayStr) {
    return {
      streakDays: profile.streak_days,
      isActiveToday: true,
      shouldAward: false,
    };
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toLocaleDateString("en-CA", { timeZone: timezone });

  if (profile.last_study_date === yesterdayStr) {
    return {
      streakDays: profile.streak_days + 1,
      isActiveToday: false,
      shouldAward: true,
    };
  }

  return { streakDays: 1, isActiveToday: false, shouldAward: true };
}

export function getStreakBonusXP(streakDays: number): number {
  if (streakDays === 100) return 200;
  if (streakDays === 30) return 200;
  if (streakDays === 7) return 50;
  if (streakDays === 3) return 20;
  return 0;
}
