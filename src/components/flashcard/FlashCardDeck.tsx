"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, BookOpen, Zap } from "lucide-react";
import { FlashCard } from "./FlashCard";
import { RatingButtons } from "./RatingButtons";
import { SessionSummary } from "./SessionSummary";
import { LevelUpModal } from "@/components/gamification/LevelUpModal";
import { AchievementToast } from "@/components/gamification/AchievementToast";
import { Button } from "@/components/ui/button";
import type { DueCard } from "@/app/api/srs/due/route";
import type { Rating } from "@/lib/srs/algorithm";

interface XPGain {
  id: number;
  amount: number;
}

interface EarnedAchievement {
  key: string;
  name: string;
  description: string;
  xp_reward: number;
  icon: string;
}

interface FlashCardDeckProps {
  onProgress?: (reviewed: number) => void;
}

export function FlashCardDeck({ onProgress }: FlashCardDeckProps = {}) {
  const [cards, setCards] = useState<DueCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionDone, setSessionDone] = useState(false);
  const [xpGains, setXpGains] = useState<XPGain[]>([]);
  const xpGainId = useRef(0);

  const [total, setTotal] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const startTime = useRef(Date.now());

  // Gamification overlays
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [levelUpLevel, setLevelUpLevel] = useState(1);
  const [achievementQueue, setAchievementQueue] = useState<EarnedAchievement[]>([]);
  const [currentAchievement, setCurrentAchievement] = useState<EarnedAchievement | null>(null);

  const loadCards = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/srs/due");
      if (!res.ok) throw new Error("Failed to load cards");
      const data = await res.json();
      setCards(data.cards ?? []);
      setCurrentIndex(0);
      setIsFlipped(false);
      setSessionDone(false);
      setTotal(0);
      setCorrect(0);
      setXpEarned(0);
      startTime.current = Date.now();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadCards(); }, [loadCards]);

  const handleFlip = () => {
    if (!isFlipped) setIsFlipped(true);
  };

  const advance = () => {
    if (currentIndex + 1 >= cards.length) {
      setSessionDone(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  };

  // Drain achievement queue one at a time
  const drainAchievement = useCallback((queue: EarnedAchievement[]) => {
    if (queue.length === 0) { setCurrentAchievement(null); return; }
    const [next, ...rest] = queue;
    setCurrentAchievement(next);
    setAchievementQueue(rest);
    setTimeout(() => {
      setCurrentAchievement(null);
      if (rest.length > 0) drainAchievement(rest);
    }, 4000);
  }, []);

  const handleRate = async (rating: Rating) => {
    if (isSubmitting || !cards[currentIndex]) return;
    setIsSubmitting(true);

    const card = cards[currentIndex];
    try {
      const res = await fetch("/api/srs/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card_id: card.card.id, rating }),
      });
      if (!res.ok) throw new Error(`Review failed: ${res.status}`);
      const data = await res.json();
      const gained: number = data.xpEarned ?? 0;

      if (gained > 0) {
        const id = ++xpGainId.current;
        setXpGains((prev) => [...prev, { id, amount: gained }]);
        setTimeout(() => setXpGains((prev) => prev.filter((g) => g.id !== id)), 1200);
      }

      setTotal((t) => {
        const next = t + 1;
        onProgress?.(next);
        return next;
      });
      if (rating >= 2) setCorrect((c) => c + 1);
      setXpEarned((x) => x + gained);

      if (data.leveledUp && data.newLevel) {
        setLevelUpLevel(data.newLevel);
        setLevelUpOpen(true);
      }

      if (data.newAchievements?.length > 0) {
        const incoming = data.newAchievements as EarnedAchievement[];
        if (!currentAchievement) {
          drainAchievement(incoming);
        } else {
          setAchievementQueue((q) => [...q, ...incoming]);
        }
      }
    } catch {
      setTotal((t) => {
        const next = t + 1;
        onProgress?.(next);
        return next;
      });
      if (rating >= 2) setCorrect((c) => c + 1);
    } finally {
      setIsSubmitting(false);
      advance();
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Loader2 className="size-7 text-muted-foreground animate-spin" />
        <p className="text-muted-foreground text-sm">Loading your cards...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-destructive text-sm">{error}</p>
        <Button onClick={loadCards} size="sm">Try Again</Button>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 py-16 text-center max-w-xs mx-auto">
        <div className="size-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
          <BookOpen className="size-7 text-primary" />
        </div>
        <div>
          <h3 className="font-bold text-lg">All caught up!</h3>
          <p className="text-muted-foreground text-sm mt-1">
            No cards due right now. Browse the curriculum to add more to your deck.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.location.href = "/study"}>
          Browse Curriculum
        </Button>
      </div>
    );
  }

  if (sessionDone) {
    return (
      <SessionSummary
        stats={{ total, correct, xpEarned, timeMs: Date.now() - startTime.current }}
        onStudyAgain={loadCards}
      />
    );
  }

  const current = cards[currentIndex];
  const progress = cards.length > 0 ? total / cards.length : 0;

  return (
    <div className="flex flex-col gap-5 max-w-lg mx-auto relative">
      <LevelUpModal
        open={levelUpOpen}
        level={levelUpLevel}
        onClose={() => setLevelUpOpen(false)}
      />
      <AchievementToast
        achievement={currentAchievement}
        onDismiss={() => {
          setCurrentAchievement(null);
          if (achievementQueue.length > 0) drainAchievement(achievementQueue);
        }}
      />

      {/* Floating XP gains */}
      <AnimatePresence>
        {xpGains.map((gain) => (
          <motion.div
            key={gain.id}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -50, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="fixed top-20 right-6 pointer-events-none z-50 flex items-center gap-1 text-primary font-bold text-base"
          >
            <Zap className="size-3.5 fill-primary/30" />
            +{gain.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
          {total}/{cards.length}
        </span>
      </div>

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${current.card.id}-${currentIndex}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.18 }}
        >
          <FlashCard
            content={current.content}
            isFlipped={isFlipped}
            onFlip={handleFlip}
          />
        </motion.div>
      </AnimatePresence>

      {/* Rating buttons or hint */}
      <div className="min-h-[72px] flex items-center justify-center">
        {isFlipped ? (
          <RatingButtons
            intervalPreview={current.intervalPreview}
            onRate={handleRate}
            isLoading={isSubmitting}
          />
        ) : (
          <p className="text-sm text-muted-foreground/60 text-center">
            Tap the card to reveal the answer
          </p>
        )}
      </div>

      {/* Session mini-stats */}
      {total > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center gap-4 text-xs text-muted-foreground"
        >
          <span>{total} reviewed</span>
          <span className="text-muted-foreground/40">·</span>
          <span className="text-green-400">{correct} correct</span>
          <span className="text-muted-foreground/40">·</span>
          <span className="text-primary">+{xpEarned} XP</span>
        </motion.div>
      )}
    </div>
  );
}
