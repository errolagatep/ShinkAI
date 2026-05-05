import type { Profile } from "@/types/database";

export interface AchievementStats {
  totalCardsReviewed: number;
  kanjiMastered: number;
  vocabMastered: number;
  sessionsCompleted: number;
}

interface AchievementCheck {
  key: string;
  test: (profile: Profile, stats: AchievementStats) => boolean;
}

export const ACHIEVEMENT_CHECKS: AchievementCheck[] = [
  { key: "first_review", test: (_, s) => s.totalCardsReviewed >= 1 },
  { key: "ten_reviews", test: (_, s) => s.totalCardsReviewed >= 10 },
  { key: "hundred_reviews", test: (_, s) => s.totalCardsReviewed >= 100 },
  { key: "five_hundred_reviews", test: (_, s) => s.totalCardsReviewed >= 500 },
  { key: "streak_3", test: (p) => p.streak_days >= 3 },
  { key: "streak_7", test: (p) => p.streak_days >= 7 },
  { key: "streak_30", test: (p) => p.streak_days >= 30 },
  { key: "level_5", test: (p) => p.current_level >= 5 },
  { key: "level_10", test: (p) => p.current_level >= 10 },
  { key: "level_25", test: (p) => p.current_level >= 25 },
  { key: "kanji_5", test: (_, s) => s.kanjiMastered >= 5 },
  { key: "kanji_20", test: (_, s) => s.kanjiMastered >= 20 },
  { key: "vocab_10", test: (_, s) => s.vocabMastered >= 10 },
  { key: "vocab_50", test: (_, s) => s.vocabMastered >= 50 },
  { key: "first_session", test: (_, s) => s.sessionsCompleted >= 1 },
  { key: "ten_sessions", test: (_, s) => s.sessionsCompleted >= 10 },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function checkAndAwardAchievements(
  userId: string,
  profile: Profile,
  stats: AchievementStats,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
): Promise<string[]> {
  const { data: allAchievements } = await supabase
    .from("achievements")
    .select("id, key");

  if (!allAchievements?.length) return [];

  const { data: earned } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);

  const earnedIds = new Set<string>(
    (earned ?? []).map((e: { achievement_id: string }) => e.achievement_id)
  );

  const newlyEarned: string[] = [];
  for (const check of ACHIEVEMENT_CHECKS) {
    const achievement = (allAchievements as Array<{ id: string; key: string }>)
      .find((a) => a.key === check.key);
    if (!achievement || earnedIds.has(achievement.id)) continue;
    if (check.test(profile, stats)) {
      newlyEarned.push(achievement.id);
    }
  }

  if (newlyEarned.length > 0) {
    await supabase.from("user_achievements").insert(
      newlyEarned.map((id) => ({ user_id: userId, achievement_id: id }))
    );
  }

  return newlyEarned;
}
