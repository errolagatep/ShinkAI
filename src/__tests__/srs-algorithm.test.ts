import { describe, it, expect } from "vitest";
import {
  applyReview,
  getNextIntervalPreview,
  formatInterval,
  isMature,
  type Rating,
} from "@/lib/srs/algorithm";
import type { SRSCard } from "@/types/database";

function makeCard(overrides: Partial<SRSCard> = {}): SRSCard {
  return {
    id: "test-id",
    user_id: "user-id",
    card_type: "kanji",
    item_id: "一",
    jlpt_level: "N5",
    state: "new",
    due_date: new Date().toISOString(),
    interval_days: 0,
    ease_factor: 2.5,
    repetitions: 0,
    lapses: 0,
    last_reviewed: null,
    last_rating: null,
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

// ─── formatInterval ───────────────────────────────────────────────────────────

describe("formatInterval", () => {
  it("formats minutes correctly", () => {
    expect(formatInterval(1 / (24 * 60))).toBe("1m");
    expect(formatInterval(10 / (24 * 60))).toBe("10m");
  });

  it("formats hours correctly", () => {
    expect(formatInterval(0.5)).toBe("12h");
  });

  it("formats days correctly", () => {
    expect(formatInterval(1)).toBe("1d");
    expect(formatInterval(7)).toBe("7d");
    expect(formatInterval(21)).toBe("21d");
  });

  it("formats months correctly", () => {
    expect(formatInterval(30)).toBe("1mo");
    expect(formatInterval(60)).toBe("2mo");
  });

  it("formats years correctly", () => {
    expect(formatInterval(365)).toBe("1.0y");
  });
});

// ─── isMature ─────────────────────────────────────────────────────────────────

describe("isMature", () => {
  it("returns false below threshold", () => {
    expect(isMature(0)).toBe(false);
    expect(isMature(20)).toBe(false);
  });

  it("returns true at and above 21 days", () => {
    expect(isMature(21)).toBe(true);
    expect(isMature(60)).toBe(true);
  });
});

// ─── applyReview — new/learning state ────────────────────────────────────────

describe("applyReview — new card", () => {
  const card = makeCard({ state: "new", interval_days: 0 });

  it("Again keeps card in learning at 1 minute", () => {
    const r = applyReview(card, 0);
    expect(r.newState).toBe("learning");
    expect(r.newInterval).toBeCloseTo(1 / (24 * 60), 5);
  });

  it("Hard keeps card in learning at 1 minute", () => {
    const r = applyReview(card, 1);
    expect(r.newState).toBe("learning");
    expect(r.newInterval).toBeCloseTo(1 / (24 * 60), 5);
  });

  it("Good graduates to review at 1 day", () => {
    const r = applyReview(card, 2);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(1);
    expect(r.newRepetitions).toBe(1);
  });

  it("Easy graduates to review at 4 days", () => {
    const r = applyReview(card, 3);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(4);
    expect(r.newRepetitions).toBe(1);
  });
});

// ─── applyReview — review state ──────────────────────────────────────────────

describe("applyReview — review card (10 day interval, ease 2.5)", () => {
  const card = makeCard({
    state: "review",
    interval_days: 10,
    ease_factor: 2.5,
    repetitions: 3,
  });

  it("Again sends card to relearning at 20% of interval", () => {
    const r = applyReview(card, 0);
    expect(r.newState).toBe("relearning");
    expect(r.newInterval).toBe(Math.max(1, Math.floor(10 * 0.2)));
    expect(r.newLapses).toBe(1);
  });

  it("Hard increases interval by 1.2× and reduces ease", () => {
    const r = applyReview(card, 1);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(Math.max(1, Math.floor(10 * 1.2)));
    expect(r.newEase).toBeCloseTo(2.5 - 0.15, 5);
  });

  it("Good multiplies by ease factor", () => {
    const r = applyReview(card, 2);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(Math.max(1, Math.floor(10 * 2.5)));
  });

  it("Easy multiplies by ease × easy bonus and increases ease", () => {
    const r = applyReview(card, 3);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(Math.max(1, Math.floor(10 * 2.5 * 1.3)));
    expect(r.newEase).toBeCloseTo(2.5 + 0.15, 5);
  });
});

// ─── applyReview — ease floor ────────────────────────────────────────────────

describe("applyReview — ease floor protection", () => {
  it("ease never falls below 1.3 after many Hard ratings", () => {
    let card = makeCard({
      state: "review",
      interval_days: 5,
      ease_factor: 1.35,
    });
    for (let i = 0; i < 10; i++) {
      const r = applyReview(card, 1);
      card = { ...card, ease_factor: r.newEase, interval_days: r.newInterval };
    }
    expect(card.ease_factor).toBeGreaterThanOrEqual(1.3);
  });
});

// ─── applyReview — relearning state ──────────────────────────────────────────

describe("applyReview — relearning card (interval 10)", () => {
  const card = makeCard({
    state: "relearning",
    interval_days: 10,
    ease_factor: 2.5,
  });

  it("Again stays relearning at 10 minutes", () => {
    const r = applyReview(card, 0);
    expect(r.newState).toBe("relearning");
    expect(r.newInterval).toBeCloseTo(10 / (24 * 60), 5);
  });

  it("Good graduates back to review at 50% of old interval", () => {
    const r = applyReview(card, 2);
    expect(r.newState).toBe("review");
    expect(r.newInterval).toBe(Math.max(1, Math.floor(10 * 0.5)));
  });
});

// ─── getNextIntervalPreview — state-aware ────────────────────────────────────

describe("getNextIntervalPreview", () => {
  it("new card: Again/Hard = 1m, Good = 1d, Easy = 4d", () => {
    const card = makeCard({ state: "new", interval_days: 0 });
    const p = getNextIntervalPreview(card);
    expect(p[0]).toBe("1m");
    expect(p[1]).toBe("1m");
    expect(p[2]).toBe("1d");
    expect(p[3]).toBe("4d");
  });

  it("review card: preview matches applyReview output", () => {
    const card = makeCard({
      state: "review",
      interval_days: 10,
      ease_factor: 2.5,
    });
    const p = getNextIntervalPreview(card);
    // Again: max(1, floor(10 * 0.2)) = 2 days
    expect(p[0]).toBe("2d");
    // Hard: max(1, floor(10 * 1.2)) = 12 days
    expect(p[1]).toBe("12d");
    // Good: max(1, floor(10 * 2.5)) = 25 days
    expect(p[2]).toBe("25d");
    // Easy: max(1, floor(10 * 2.5 * 1.3)) = 32 days → rounds to 1mo
    expect(p[3]).toBe("1mo");
  });

  it("relearning card: Again/Hard = 10m, Good/Easy = 50% of interval", () => {
    const card = makeCard({
      state: "relearning",
      interval_days: 10,
      ease_factor: 2.5,
    });
    const p = getNextIntervalPreview(card);
    expect(p[0]).toBe("10m");
    expect(p[1]).toBe("10m");
    expect(p[2]).toBe("5d");
    expect(p[3]).toBe("5d");
  });

  it("preview and applyReview are consistent for all ratings on review card", () => {
    const card = makeCard({
      state: "review",
      interval_days: 20,
      ease_factor: 2.2,
    });
    const preview = getNextIntervalPreview(card);
    for (const rating of [0, 1, 2, 3] as Rating[]) {
      const actual = applyReview(card, rating);
      expect(preview[rating]).toBe(formatInterval(actual.newInterval));
    }
  });
});
