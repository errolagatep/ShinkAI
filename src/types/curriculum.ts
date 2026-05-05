import type { JLPTLevel } from "./database";

export interface KanaChar {
  id: string;
  char: string;
  romaji: string;
  type: "hiragana" | "katakana";
  group: string;
  mnemonic?: string;
}

export interface KanjiEntry {
  id: string;
  char: string;
  jlptLevel: JLPTLevel;
  onyomi: string[];
  kunyomi: string[];
  meanings: string[];
  strokeCount: number;
  radicals: string[];
  exampleWords: Array<{
    word: string;
    reading: string;
    meaning: string;
  }>;
  mnemonic?: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  reading: string;
  romaji: string;
  meanings: string[];
  jlptLevel: JLPTLevel;
  partOfSpeech: string;
  exampleSentence?: {
    ja: string;
    reading: string;
    en: string;
  };
}

export interface GrammarPoint {
  id: string;
  jlptLevel: JLPTLevel;
  pattern: string;
  name: string;
  meaning: string;
  explanation: string;
  formulas: string[];
  examples: Array<{
    ja: string;
    reading: string;
    en: string;
  }>;
  notes?: string;
  relatedGrammar: string[];
  orderIndex: number;
}
