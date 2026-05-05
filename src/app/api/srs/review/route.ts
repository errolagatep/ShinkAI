import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { applyReview } from "@/lib/srs/algorithm";
import { getLevelFromTotalXP } from "@/lib/gamification/xp";
import { calculateStreak, getStreakBonusXP } from "@/lib/gamification/streak";
import { XP_GAINS } from "@/lib/gamification/xp";
import { checkAndAwardAchievements } from "@/lib/gamification/achievements";
import type { SRSCard, Profile, Achievement } from "@/types/database";
import type { Rating } from "@/lib/srs/algorithm";

function xpForRating(rating: Rating): number {
  if (rating === 0) return 0;
  if (rating === 1) return XP_GAINS.srs_hard;
  return XP_GAINS.srs_correct;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { card_id: string; rating: number; time_taken_ms?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { card_id, rating, time_taken_ms } = body;
  if (!card_id || rating === undefined) {
    return NextResponse.json({ error: "Missing card_id or rating" }, { status: 400 });
  }
  if (![0, 1, 2, 3].includes(rating)) {
    return NextResponse.json({ error: "Invalid rating" }, { status: 400 });
  }

  // Fetch the card
  const { data: cardData, error: cardError } = await supabase
    .from("srs_cards")
    .select("*")
    .eq("id", card_id)
    .eq("user_id", user.id)
    .single();

  if (cardError || !cardData) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const card = cardData as SRSCard;
  const result = applyReview(card, rating as Rating);

  // Update card
  const { error: updateError } = await supabase
    .from("srs_cards")
    .update({
      state: result.newState,
      interval_days: result.newInterval,
      ease_factor: result.newEase,
      repetitions: result.newRepetitions,
      lapses: result.newLapses,
      due_date: result.newDueDate.toISOString(),
      last_reviewed: new Date().toISOString(),
      last_rating: rating,
    })
    .eq("id", card_id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // Create review record
  await supabase.from("srs_reviews").insert({
    user_id: user.id,
    card_id,
    rating,
    time_taken_ms: time_taken_ms ?? null,
    prev_interval: result.prevInterval,
    new_interval: result.newInterval,
    prev_ease: result.prevEase,
    new_ease: result.newEase,
  });

  // Calculate XP
  const xpEarned = xpForRating(rating as Rating);

  // Fetch profile and update XP + streak
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profileData) {
    return NextResponse.json({ result, xpEarned, leveledUp: false });
  }

  const profile = profileData as Profile;
  const prevLevelInfo = getLevelFromTotalXP(profile.total_xp);

  const streakInfo = calculateStreak(profile, profile.timezone ?? "UTC");
  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: profile.timezone ?? "UTC" });
  const streakBonus = streakInfo.shouldAward ? getStreakBonusXP(streakInfo.streakDays) : 0;
  const totalXpGain = xpEarned + streakBonus;

  const newTotalXP = profile.total_xp + totalXpGain;
  const newLevelInfo = getLevelFromTotalXP(newTotalXP);
  const leveledUp = newLevelInfo.level > prevLevelInfo.level;

  await supabase
    .from("profiles")
    .update({
      total_xp: newTotalXP,
      current_level: newLevelInfo.level,
      streak_days: streakInfo.streakDays,
      last_study_date: todayStr,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (totalXpGain > 0) {
    await supabase.from("xp_events").insert({
      user_id: user.id,
      source: "srs_correct",
      amount: totalXpGain,
      metadata: { rating, card_id, streak_bonus: streakBonus },
    });
  }

  // Check achievements
  const { data: reviewCountData } = await supabase
    .from("srs_reviews")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { data: masteredData } = await supabase
    .from("srs_cards")
    .select("card_type")
    .eq("user_id", user.id)
    .gte("interval_days", 21);

  const totalReviews = (reviewCountData as unknown as { count: number } | null)?.count ?? 0;
  const masteredCards = (masteredData ?? []) as { card_type: string }[];

  const updatedProfile = {
    ...profile,
    total_xp: newTotalXP,
    current_level: newLevelInfo.level,
    streak_days: streakInfo.streakDays,
  };

  const { data: sessionData } = await supabase
    .from("study_sessions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const achievementStats = {
    totalCardsReviewed: totalReviews,
    kanjiMastered: masteredCards.filter((c) => c.card_type === "kanji").length,
    vocabMastered: masteredCards.filter((c) => c.card_type === "vocab").length,
    sessionsCompleted: (sessionData as unknown as { count: number } | null)?.count ?? 0,
  };

  const newAchievementIds = await checkAndAwardAchievements(
    user.id,
    updatedProfile as Profile,
    achievementStats,
    supabase,
  );

  let newAchievements: Pick<Achievement, "key" | "name" | "description" | "xp_reward" | "icon">[] = [];
  if (newAchievementIds.length > 0) {
    const { data: achievementDetails } = await supabase
      .from("achievements")
      .select("key, name, description, xp_reward, icon")
      .in("id", newAchievementIds);

    newAchievements = (achievementDetails ?? []) as Pick<Achievement, "key" | "name" | "description" | "xp_reward" | "icon">[];
  }

  return NextResponse.json({
    result,
    xpEarned: totalXpGain,
    streakBonus,
    leveledUp,
    newLevel: newLevelInfo.level,
    prevLevel: prevLevelInfo.level,
    newAchievements,
  });
}
