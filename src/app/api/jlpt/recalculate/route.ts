import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { XP_GAINS } from "@/lib/gamification/xp";
import type { JLPTLevel, JLPTProgress, SRSCard } from "@/types/database";

const MASTERED_THRESHOLD_DAYS = 21;

const JLPT_TOTALS: Record<JLPTLevel, { kanji: number; vocab: number; grammar: number }> = {
  N5: { kanji: 80, vocab: 200, grammar: 15 },
  N4: { kanji: 167, vocab: 300, grammar: 25 },
  N3: { kanji: 370, vocab: 650, grammar: 40 },
  N2: { kanji: 1000, vocab: 1500, grammar: 50 },
  N1: { kanji: 2000, vocab: 2000, grammar: 50 },
};

// N5 >= 80% overall unlocks N4, and so on
const UNLOCK_CHAIN: JLPTLevel[] = ["N5", "N4", "N3", "N2", "N1"];

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Fetch all mastered cards for this user
  const { data: masteredCards, error: cardsError } = await supabase
    .from("srs_cards")
    .select("card_type, jlpt_level, interval_days")
    .eq("user_id", user.id)
    .gte("interval_days", MASTERED_THRESHOLD_DAYS);

  if (cardsError) {
    return NextResponse.json({ error: cardsError.message }, { status: 500 });
  }

  const cards = (masteredCards ?? []) as Pick<SRSCard, "card_type" | "jlpt_level" | "interval_days">[];

  // Count mastered by type + jlpt_level
  const counts: Record<string, { kanji: number; vocab: number; grammar: number }> = {};
  for (const card of cards) {
    const lvl = card.jlpt_level;
    if (!counts[lvl]) counts[lvl] = { kanji: 0, vocab: 0, grammar: 0 };
    if (card.card_type === "kanji") counts[lvl].kanji++;
    else if (card.card_type === "vocab") counts[lvl].vocab++;
    else if (card.card_type === "grammar") counts[lvl].grammar++;
  }

  // Fetch current jlpt_progress rows
  const { data: progressRows, error: progressError } = await supabase
    .from("jlpt_progress")
    .select("*")
    .eq("user_id", user.id);

  if (progressError) {
    return NextResponse.json({ error: progressError.message }, { status: 500 });
  }

  const progressMap = new Map<string, JLPTProgress>(
    ((progressRows ?? []) as JLPTProgress[]).map((p) => [p.jlpt_level, p])
  );

  const newlyUnlocked: JLPTLevel[] = [];

  for (const level of UNLOCK_CHAIN) {
    const row = progressMap.get(level);
    if (!row) continue;

    const totals = JLPT_TOTALS[level];
    const mastered = counts[level] ?? { kanji: 0, vocab: 0, grammar: 0 };

    const kanjiPct = totals.kanji > 0 ? mastered.kanji / totals.kanji : 0;
    const vocabPct = totals.vocab > 0 ? mastered.vocab / totals.vocab : 0;
    const grammarPct = totals.grammar > 0 ? mastered.grammar / totals.grammar : 0;
    const overallPct = (kanjiPct + vocabPct + grammarPct) / 3;

    const isCompleted = overallPct >= 1;

    await supabase
      .from("jlpt_progress")
      .update({
        kanji_pct: kanjiPct,
        vocab_pct: vocabPct,
        grammar_pct: grammarPct,
        kanji_mastered: mastered.kanji,
        vocab_mastered: mastered.vocab,
        grammar_mastered: mastered.grammar,
        completed: isCompleted,
        completed_at: isCompleted && !row.completed ? new Date().toISOString() : row.completed_at,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);

    // Update local map with new pct for unlock chain check
    progressMap.set(level, { ...row, overall_pct: overallPct });

    // Check if next level should be unlocked
    const nextLevelIndex = UNLOCK_CHAIN.indexOf(level) + 1;
    if (nextLevelIndex < UNLOCK_CHAIN.length && overallPct >= 0.8) {
      const nextLevel = UNLOCK_CHAIN[nextLevelIndex];
      const nextRow = progressMap.get(nextLevel);
      if (nextRow && !nextRow.unlocked) {
        await supabase
          .from("jlpt_progress")
          .update({
            unlocked: true,
            unlocked_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", nextRow.id);
        progressMap.set(nextLevel, { ...nextRow, unlocked: true });
        newlyUnlocked.push(nextLevel);

        // Award XP for unlocking
        const { data: profileData } = await supabase
          .from("profiles")
          .select("total_xp, current_level")
          .eq("id", user.id)
          .single();

        if (profileData) {
          await supabase.from("xp_events").insert({
            user_id: user.id,
            source: "level_up",
            amount: XP_GAINS.jlpt_unlock,
            metadata: { jlpt_level: nextLevel },
          });
          await supabase
            .from("profiles")
            .update({ total_xp: (profileData as { total_xp: number }).total_xp + XP_GAINS.jlpt_unlock })
            .eq("id", user.id);
        }
      }
    }

  }

  return NextResponse.json({ success: true, newlyUnlocked });
}
