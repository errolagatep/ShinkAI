import { KANJI_N5 } from "@/constants/curriculum/kanji-n5";
import { VOCAB_N5 } from "@/constants/curriculum/vocab-n5";
import { GRAMMAR_N5 } from "@/constants/curriculum/grammar-n5";

export type QuizType = "kanji" | "vocab" | "grammar";

export interface QuizQuestion {
  prompt: string;
  promptSub?: string;
  options: string[];   // always 4 choices
  correctIndex: number;
}

export interface DailyQuiz {
  type: QuizType;
  label: string;
  questions: QuizQuestion[];
}

/** LCG seeded RNG — deterministic per seed. */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s ^= s >>> 16;
    return (s >>> 0) / 0x100000000;
  };
}

/** Picks `n` distinct indices from [0, len) using rng. */
function pickIndices(rng: () => number, len: number, n: number): number[] {
  const indices = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, n);
}

/** Date string → integer seed (YYYYMMDD). */
function dateSeed(): number {
  const d = new Date().toLocaleDateString("en-CA");   // YYYY-MM-DD
  return parseInt(d.replace(/-/g, ""), 10);
}

function buildKanjiQuestions(rng: () => number, count: number): QuizQuestion[] {
  const pool = KANJI_N5;
  const qIndices = pickIndices(rng, pool.length, count);
  return qIndices.map((qi) => {
    const correct = pool[qi];
    const distractorIndices = pickIndices(rng, pool.length, 7)
      .filter((di) => di !== qi && pool[di].meanings[0] !== correct.meanings[0])
      .slice(0, 3);
    const options = [correct.meanings[0], ...distractorIndices.map((di) => pool[di].meanings[0])];
    const insertAt = Math.floor(rng() * 4);
    const shuffled = [...options];
    const first = shuffled.splice(0, 1)[0];
    shuffled.splice(insertAt, 0, first);
    return {
      prompt: correct.char,
      promptSub: `N5 kanji · ${correct.strokeCount} strokes`,
      options: shuffled,
      correctIndex: shuffled.indexOf(correct.meanings[0]),
    };
  });
}

function buildVocabQuestions(rng: () => number, count: number): QuizQuestion[] {
  const pool = VOCAB_N5;
  const qIndices = pickIndices(rng, pool.length, count);
  return qIndices.map((qi) => {
    const correct = pool[qi];
    const distractorIndices = pickIndices(rng, pool.length, 7)
      .filter((di) => di !== qi && pool[di].meanings[0] !== correct.meanings[0])
      .slice(0, 3);
    const options = [correct.meanings[0], ...distractorIndices.map((di) => pool[di].meanings[0])];
    const insertAt = Math.floor(rng() * 4);
    const shuffled = [...options];
    const first = shuffled.splice(0, 1)[0];
    shuffled.splice(insertAt, 0, first);
    return {
      prompt: correct.word,
      promptSub: `${correct.partOfSpeech} · ${correct.romaji}`,
      options: shuffled,
      correctIndex: shuffled.indexOf(correct.meanings[0]),
    };
  });
}

function buildGrammarQuestions(rng: () => number, count: number): QuizQuestion[] {
  const pool = GRAMMAR_N5;
  const qIndices = pickIndices(rng, pool.length, count);
  return qIndices.map((qi) => {
    const correct = pool[qi];
    const distractorIndices = pickIndices(rng, pool.length, pool.length)
      .filter((di) => di !== qi)
      .slice(0, 3);
    const options = [correct.meaning, ...distractorIndices.map((di) => pool[di].meaning)];
    const insertAt = Math.floor(rng() * 4);
    const shuffled = [...options];
    const first = shuffled.splice(0, 1)[0];
    shuffled.splice(insertAt, 0, first);
    return {
      prompt: correct.pattern,
      promptSub: correct.name,
      options: shuffled,
      correctIndex: shuffled.indexOf(correct.meaning),
    };
  });
}

export function generateDailyQuizzes(questionsPerQuiz = 5): DailyQuiz[] {
  const seed = dateSeed();
  const rng = makeRng(seed);
  return [
    { type: "kanji",   label: "Kanji Quiz",    questions: buildKanjiQuestions(rng, questionsPerQuiz) },
    { type: "vocab",   label: "Vocab Quiz",    questions: buildVocabQuestions(rng, questionsPerQuiz) },
    { type: "grammar", label: "Grammar Check", questions: buildGrammarQuestions(rng, questionsPerQuiz) },
  ];
}
