import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNextIntervalPreview } from "@/lib/srs/algorithm";
import { HIRAGANA_BY_ID } from "@/constants/curriculum/hiragana";
import { KATAKANA_BY_ID } from "@/constants/curriculum/katakana";
import { KANJI_N5_BY_ID, KANJI_N5 } from "@/constants/curriculum/kanji-n5";
import { VOCAB_N5_BY_ID, VOCAB_N5 } from "@/constants/curriculum/vocab-n5";
import { GRAMMAR_N5_BY_ID } from "@/constants/curriculum/grammar-n5";
import { kanjiPrimaryRomaji } from "@/lib/kana";
import type { SRSCard, CardType } from "@/types/database";

export interface CardContent {
  front: string;
  frontRomaji?: string;
  frontSub?: string;
  back: string;
  backSub?: string;
}

export interface DueCard {
  card: SRSCard;
  content: CardContent;
  intervalPreview: Record<number, string>;
}

function buildContent(card: SRSCard): CardContent | null {
  if (card.card_type === "hiragana") {
    const item = HIRAGANA_BY_ID.get(card.item_id);
    if (!item) return null;
    return { front: item.char, frontSub: "hiragana", back: item.romaji };
  }
  if (card.card_type === "katakana") {
    const item = KATAKANA_BY_ID.get(card.item_id);
    if (!item) return null;
    return { front: item.char, frontSub: "katakana", back: item.romaji };
  }
  if (card.card_type === "kanji") {
    const item = KANJI_N5_BY_ID.get(card.item_id);
    if (!item) return null;
    const readings = [...item.onyomi, ...item.kunyomi].join("  /  ");
    return {
      front: item.char,
      frontRomaji: kanjiPrimaryRomaji(item.onyomi, item.kunyomi) || undefined,
      frontSub: `${item.strokeCount} strokes · ${item.jlptLevel}`,
      back: item.meanings.join(", "),
      backSub: readings || undefined,
    };
  }
  if (card.card_type === "vocab") {
    const item = VOCAB_N5_BY_ID.get(card.item_id);
    if (!item) return null;
    return {
      front: item.word,
      frontRomaji: item.romaji,
      frontSub: item.partOfSpeech,
      back: item.meanings.join(", "),
      backSub: item.reading !== item.word ? item.reading : item.romaji,
    };
  }
  if (card.card_type === "grammar") {
    const item = GRAMMAR_N5_BY_ID.get(card.item_id);
    if (!item) return null;
    return {
      front: item.pattern,
      frontSub: item.name,
      back: item.meaning,
      backSub: item.examples[0] ? `e.g. ${item.examples[0].en}` : undefined,
    };
  }
  return null;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "30"), 50);
  const cardType = searchParams.get("type") as CardType | null;

  // Seed initial cards if user has none
  const { count } = await supabase
    .from("srs_cards")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (count === 0) {
    const now = new Date().toISOString();
    const seedCards = [
      ...KANJI_N5.slice(0, 20).map((k) => ({
        user_id: user.id,
        card_type: "kanji" as CardType,
        item_id: k.id,
        jlpt_level: "N5" as const,
        state: "new" as const,
        due_date: now,
        interval_days: 0,
        ease_factor: 2.5,
        repetitions: 0,
        lapses: 0,
      })),
      ...VOCAB_N5.slice(0, 20).map((v) => ({
        user_id: user.id,
        card_type: "vocab" as CardType,
        item_id: v.id,
        jlpt_level: "N5" as const,
        state: "new" as const,
        due_date: now,
        interval_days: 0,
        ease_factor: 2.5,
        repetitions: 0,
        lapses: 0,
      })),
    ];
    await supabase.from("srs_cards").insert(seedCards);
  }

  const now = new Date().toISOString();

  // Due review/relearning cards
  let reviewQuery = supabase
    .from("srs_cards")
    .select("*")
    .eq("user_id", user.id)
    .in("state", ["review", "relearning", "learning"])
    .lte("due_date", now)
    .order("due_date", { ascending: true })
    .limit(20);
  if (cardType) reviewQuery = reviewQuery.eq("card_type", cardType);
  const { data: reviewCards } = await reviewQuery;

  // New cards (up to 10 per session)
  let newQuery = supabase
    .from("srs_cards")
    .select("*")
    .eq("user_id", user.id)
    .eq("state", "new")
    .order("created_at", { ascending: true })
    .limit(10);
  if (cardType) newQuery = newQuery.eq("card_type", cardType);
  const { data: newCards } = await newQuery;

  const allCards = [...(reviewCards ?? []), ...(newCards ?? [])].slice(0, limit) as SRSCard[];

  const dueCards: DueCard[] = allCards
    .map((card) => {
      const content = buildContent(card);
      if (!content) return null;
      return { card, content, intervalPreview: getNextIntervalPreview(card) };
    })
    .filter((c): c is DueCard => c !== null);

  const reviewCount = (reviewCards ?? []).length;
  const newCount = (newCards ?? []).length;

  return NextResponse.json({ cards: dueCards, reviewCount, newCount });
}
