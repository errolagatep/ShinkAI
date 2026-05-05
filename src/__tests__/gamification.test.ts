import { describe, it, expect } from "vitest";
import {
  xpRequiredForLevel,
  getLevelFromTotalXP,
  getLevelTitle,
} from "@/lib/gamification/xp";
import { calculateStreak, getStreakBonusXP } from "@/lib/gamification/streak";
import { ACHIEVEMENT_CHECKS } from "@/lib/gamification/achievements";
import type { Profile } from "@/types/database";

// ─── xpRequiredForLevel ───────────────────────────────────────────────────────

describe("xpRequiredForLevel", () => {
  it("level 1 requires 200 XP", () => {
    expect(xpRequiredForLevel(1)).toBe(200);
  });

  it("increases with each level", () => {
    expect(xpRequiredForLevel(2)).toBeGreaterThan(xpRequiredForLevel(1));
    expect(xpRequiredForLevel(10)).toBeGreaterThan(xpRequiredForLevel(5));
  });

  it("matches formula: floor(200 * level^1.4)", () => {
    expect(xpRequiredForLevel(5)).toBe(Math.floor(200 * Math.pow(5, 1.4)));
    expect(xpRequiredForLevel(20)).toBe(Math.floor(200 * Math.pow(20, 1.4)));
  });
});

// ─── getLevelFromTotalXP ──────────────────────────────────────────────────────

describe("getLevelFromTotalXP", () => {
  it("returns level 1 at 0 XP", () => {
    const info = getLevelFromTotalXP(0);
    expect(info.level).toBe(1);
    expect(info.currentLevelXP).toBe(0);
    expect(info.progress).toBe(0);
  });

  it("advances to level 2 after crossing level 1 threshold", () => {
    const threshold = xpRequiredForLevel(1); // 200
    const info = getLevelFromTotalXP(threshold);
    expect(info.level).toBe(2);
    expect(info.currentLevelXP).toBe(0);
  });

  it("progress is a fraction between 0 and 1", () => {
    const info = getLevelFromTotalXP(100);
    expect(info.progress).toBeGreaterThan(0);
    expect(info.progress).toBeLessThan(1);
  });

  it("totalXP is preserved in the returned object", () => {
    const info = getLevelFromTotalXP(1234);
    expect(info.totalXP).toBe(1234);
  });

  it("caps at level 100 with nextLevelXP = Infinity", () => {
    const info = getLevelFromTotalXP(999_999_999);
    expect(info.level).toBe(100);
    expect(info.nextLevelXP).toBe(Infinity);
    expect(info.progress).toBe(1);
  });

  it("currentLevelXP + required sums to totalXP at level boundary", () => {
    const xp = xpRequiredForLevel(1) + xpRequiredForLevel(2); // exactly at level 3
    const info = getLevelFromTotalXP(xp);
    expect(info.level).toBe(3);
    expect(info.currentLevelXP).toBe(0);
  });
});

// ─── getLevelTitle ────────────────────────────────────────────────────────────

describe("getLevelTitle", () => {
  it("returns Newcomer at level 1", () => {
    expect(getLevelTitle(1)).toBe("Newcomer");
  });

  it("returns Grand Master at level 90+", () => {
    expect(getLevelTitle(90)).toBe("Grand Master");
    expect(getLevelTitle(100)).toBe("Grand Master");
  });

  it("returns Sensei at level 60-74", () => {
    expect(getLevelTitle(60)).toBe("Sensei");
    expect(getLevelTitle(74)).toBe("Sensei");
  });
});

// ─── calculateStreak ─────────────────────────────────────────────────────────

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: "user-1",
    username: null,
    display_name: null,
    avatar_url: null,
    current_jlpt: "N5",
    total_xp: 0,
    current_level: 1,
    streak_days: 0,
    last_study_date: null,
    timezone: "UTC",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

function todayStr(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "UTC" });
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("en-CA", { timeZone: "UTC" });
}

function daysAgoStr(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString("en-CA", { timeZone: "UTC" });
}

describe("calculateStreak", () => {
  it("first study ever starts streak at 1", () => {
    const r = calculateStreak(makeProfile({ last_study_date: null }), "UTC");
    expect(r.streakDays).toBe(1);
    expect(r.isActiveToday).toBe(false);
    expect(r.shouldAward).toBe(true);
  });

  it("already studied today: streak unchanged, no award", () => {
    const r = calculateStreak(
      makeProfile({ last_study_date: todayStr(), streak_days: 5 }),
      "UTC"
    );
    expect(r.streakDays).toBe(5);
    expect(r.isActiveToday).toBe(true);
    expect(r.shouldAward).toBe(false);
  });

  it("studied yesterday: increments streak by 1", () => {
    const r = calculateStreak(
      makeProfile({ last_study_date: yesterdayStr(), streak_days: 4 }),
      "UTC"
    );
    expect(r.streakDays).toBe(5);
    expect(r.isActiveToday).toBe(false);
    expect(r.shouldAward).toBe(true);
  });

  it("broke streak (2+ days ago): resets to 1", () => {
    const r = calculateStreak(
      makeProfile({ last_study_date: daysAgoStr(3), streak_days: 10 }),
      "UTC"
    );
    expect(r.streakDays).toBe(1);
    expect(r.shouldAward).toBe(true);
  });
});

// ─── getStreakBonusXP ─────────────────────────────────────────────────────────

describe("getStreakBonusXP", () => {
  it("returns 0 for non-milestone days", () => {
    expect(getStreakBonusXP(1)).toBe(0);
    expect(getStreakBonusXP(5)).toBe(0);
    expect(getStreakBonusXP(15)).toBe(0);
  });

  it("returns bonuses at milestones", () => {
    expect(getStreakBonusXP(3)).toBe(20);
    expect(getStreakBonusXP(7)).toBe(50);
    expect(getStreakBonusXP(30)).toBe(200);
    expect(getStreakBonusXP(100)).toBe(200);
  });
});

// ─── ACHIEVEMENT_CHECKS ───────────────────────────────────────────────────────

describe("ACHIEVEMENT_CHECKS", () => {
  const baseProfile = makeProfile({ streak_days: 0, current_level: 1 });
  const baseStats = {
    totalCardsReviewed: 0,
    kanjiMastered: 0,
    vocabMastered: 0,
    sessionsCompleted: 0,
  };

  it("first_review triggers at 1 card reviewed", () => {
    const check = ACHIEVEMENT_CHECKS.find((c) => c.key === "first_review")!;
    expect(check.test(baseProfile, { ...baseStats, totalCardsReviewed: 0 })).toBe(false);
    expect(check.test(baseProfile, { ...baseStats, totalCardsReviewed: 1 })).toBe(true);
  });

  it("streak_7 triggers only at 7+ days", () => {
    const check = ACHIEVEMENT_CHECKS.find((c) => c.key === "streak_7")!;
    expect(check.test(makeProfile({ streak_days: 6 }), baseStats)).toBe(false);
    expect(check.test(makeProfile({ streak_days: 7 }), baseStats)).toBe(true);
    expect(check.test(makeProfile({ streak_days: 10 }), baseStats)).toBe(true);
  });

  it("level_10 triggers only at level 10+", () => {
    const check = ACHIEVEMENT_CHECKS.find((c) => c.key === "level_10")!;
    expect(check.test(makeProfile({ current_level: 9 }), baseStats)).toBe(false);
    expect(check.test(makeProfile({ current_level: 10 }), baseStats)).toBe(true);
  });

  it("kanji_20 triggers at 20+ mastered kanji", () => {
    const check = ACHIEVEMENT_CHECKS.find((c) => c.key === "kanji_20")!;
    expect(check.test(baseProfile, { ...baseStats, kanjiMastered: 19 })).toBe(false);
    expect(check.test(baseProfile, { ...baseStats, kanjiMastered: 20 })).toBe(true);
  });

  it("all achievement keys are unique", () => {
    const keys = ACHIEVEMENT_CHECKS.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
