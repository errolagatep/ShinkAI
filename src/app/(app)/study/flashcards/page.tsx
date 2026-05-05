"use client";

import { useState } from "react";
import { FlashCardDeck } from "@/components/flashcard/FlashCardDeck";
import { DailyChallenges } from "@/components/challenges/DailyChallenges";

export default function FlashcardsPage() {
  const [srsReviewed, setSrsReviewed] = useState(0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Flashcards</h1>
        <p className="text-muted-foreground text-sm mt-1">
          SRS review session — kanji, vocabulary, grammar
        </p>
      </div>
      <DailyChallenges srsReviewed={srsReviewed} />
      <FlashCardDeck onProgress={setSrsReviewed} />
    </div>
  );
}
