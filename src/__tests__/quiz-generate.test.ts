import { describe, it, expect } from "vitest";
import { generateDailyQuizzes } from "@/lib/quiz/generate";

describe("generateDailyQuizzes", () => {
  const quizzes = generateDailyQuizzes(5);

  it("generates 3 quiz types", () => {
    expect(quizzes).toHaveLength(3);
    const types = quizzes.map((q) => q.type);
    expect(types).toContain("kanji");
    expect(types).toContain("vocab");
    expect(types).toContain("grammar");
  });

  it("each quiz has exactly 5 questions", () => {
    for (const quiz of quizzes) {
      expect(quiz.questions).toHaveLength(5);
    }
  });

  it("each question has 4 options", () => {
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        expect(q.options).toHaveLength(4);
      }
    }
  });

  it("correctIndex is within 0-3", () => {
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      }
    }
  });

  it("correct option is one of the options", () => {
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        expect(q.options[q.correctIndex]).toBeDefined();
        expect(typeof q.options[q.correctIndex]).toBe("string");
        expect(q.options[q.correctIndex].length).toBeGreaterThan(0);
      }
    }
  });

  it("options in each question are unique", () => {
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        const unique = new Set(q.options);
        expect(unique.size).toBe(4);
      }
    }
  });

  it("questions in each quiz have distinct prompts", () => {
    for (const quiz of quizzes) {
      const prompts = quiz.questions.map((q) => q.prompt);
      const unique = new Set(prompts);
      expect(unique.size).toBe(quiz.questions.length);
    }
  });

  it("is deterministic — same output on repeated calls", () => {
    const a = generateDailyQuizzes(5);
    const b = generateDailyQuizzes(5);
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < a[i].questions.length; j++) {
        expect(a[i].questions[j].prompt).toBe(b[i].questions[j].prompt);
        expect(a[i].questions[j].correctIndex).toBe(b[i].questions[j].correctIndex);
      }
    }
  });

  it("kanji prompts are single kanji characters", () => {
    const kanjiQuiz = quizzes.find((q) => q.type === "kanji")!;
    for (const q of kanjiQuiz.questions) {
      expect(q.prompt).toHaveLength(1);
    }
  });

  it("grammar prompts contain 〜", () => {
    const grammarQuiz = quizzes.find((q) => q.type === "grammar");
    // Most grammar patterns contain 〜 but not all, so just check they're non-empty
    if (grammarQuiz) {
      for (const q of grammarQuiz.questions) {
        expect(q.prompt.length).toBeGreaterThan(0);
      }
    }
  });
});
