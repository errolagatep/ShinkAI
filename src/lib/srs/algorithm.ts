import type { SRSCard, CardState } from "@/types/database";

export type Rating = 0 | 1 | 2 | 3; // Again | Hard | Good | Easy

const MIN_EASE = 1.3;
const STARTING_EASE = 2.5;
const EASY_BONUS = 1.3;
const HARD_MULTIPLIER = 1.2;
const MATURITY_DAYS = 21; // interval >= this = "mastered"

export interface ReviewResult {
  newState: CardState;
  newInterval: number;
  newEase: number;
  newRepetitions: number;
  newLapses: number;
  newDueDate: Date;
  prevInterval: number;
  prevEase: number;
}

export function applyReview(card: SRSCard, rating: Rating): ReviewResult {
  const now = new Date();
  let newInterval = card.interval_days;
  let newEase = card.ease_factor;
  let newState = card.state;
  let newRepetitions = card.repetitions;
  let newLapses = card.lapses;

  if (card.state === "new" || card.state === "learning") {
    if (rating <= 1) {
      // Again or Hard in learning — restart
      newInterval = minutesToDays(1);
      newState = "learning";
    } else {
      // Good or Easy — graduate to review
      newInterval = rating === 3 ? 4 : 1;
      newState = "review";
      newRepetitions = 1;
      newEase = STARTING_EASE;
    }
  } else if (card.state === "relearning") {
    if (rating <= 1) {
      newInterval = minutesToDays(10);
      newState = "relearning";
    } else {
      newInterval = Math.max(1, Math.floor(card.interval_days * 0.5));
      newState = "review";
      newRepetitions = card.repetitions + 1;
    }
  } else {
    // review state — full SM-2
    switch (rating) {
      case 0: // Again
        newInterval = Math.max(1, Math.floor(card.interval_days * 0.2));
        newState = "relearning";
        newLapses = card.lapses + 1;
        break;
      case 1: // Hard
        newInterval = Math.max(1, Math.floor(card.interval_days * HARD_MULTIPLIER));
        newEase = Math.max(MIN_EASE, card.ease_factor - 0.15);
        newRepetitions = card.repetitions + 1;
        break;
      case 2: // Good
        newInterval = Math.max(1, Math.floor(card.interval_days * card.ease_factor));
        newRepetitions = card.repetitions + 1;
        break;
      case 3: // Easy
        newInterval = Math.max(1, Math.floor(card.interval_days * card.ease_factor * EASY_BONUS));
        newEase = Math.min(4.0, card.ease_factor + 0.15);
        newRepetitions = card.repetitions + 1;
        break;
    }
    // Ease hell protection
    newEase = Math.max(MIN_EASE, newEase);
  }

  const newDueDate = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

  return {
    newState,
    newInterval,
    newEase,
    newRepetitions,
    newLapses,
    newDueDate,
    prevInterval: card.interval_days,
    prevEase: card.ease_factor,
  };
}

function minutesToDays(minutes: number): number {
  return minutes / (24 * 60);
}

export function isMature(intervalDays: number): boolean {
  return intervalDays >= MATURITY_DAYS;
}

export function getNextIntervalPreview(card: SRSCard): Record<Rating, string> {
  if (card.state === "new" || card.state === "learning") {
    return {
      0: formatInterval(minutesToDays(1)),
      1: formatInterval(minutesToDays(1)),
      2: formatInterval(1),
      3: formatInterval(4),
    };
  }
  if (card.state === "relearning") {
    const relearned = Math.max(1, Math.floor(card.interval_days * 0.5));
    return {
      0: formatInterval(minutesToDays(10)),
      1: formatInterval(minutesToDays(10)),
      2: formatInterval(relearned),
      3: formatInterval(relearned),
    };
  }
  // review state — match applyReview exactly
  return {
    0: formatInterval(Math.max(1, Math.floor(card.interval_days * 0.2))),
    1: formatInterval(Math.max(1, Math.floor(card.interval_days * HARD_MULTIPLIER))),
    2: formatInterval(Math.max(1, Math.floor(card.interval_days * card.ease_factor))),
    3: formatInterval(Math.max(1, Math.floor(card.interval_days * card.ease_factor * EASY_BONUS))),
  };
}

export function formatInterval(days: number): string {
  if (days < 1 / 24) {
    const mins = Math.round(days * 24 * 60);
    return `${mins}m`;
  }
  if (days < 1) {
    const hours = Math.round(days * 24);
    return `${hours}h`;
  }
  if (days < 30) {
    return `${Math.round(days)}d`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return `${months}mo`;
  }
  const years = (days / 365).toFixed(1);
  return `${years}y`;
}
