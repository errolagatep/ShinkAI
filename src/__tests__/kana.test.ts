import { describe, it, expect } from "vitest";
import { kanaToRomaji, kanjiPrimaryRomaji } from "@/lib/kana";

describe("kanaToRomaji — hiragana", () => {
  it("converts basic vowels", () => {
    expect(kanaToRomaji("あいうえお")).toBe("aiueo");
  });

  it("converts common words", () => {
    expect(kanaToRomaji("わたし")).toBe("watashi");
    expect(kanaToRomaji("ともだち")).toBe("tomodachi");
    expect(kanaToRomaji("おはよう")).toBe("ohayou");
    expect(kanaToRomaji("せんせい")).toBe("sensei");
  });

  it("converts digraphs (combinations)", () => {
    expect(kanaToRomaji("きゃく")).toBe("kyaku");
    expect(kanaToRomaji("しゃしん")).toBe("shashin");
    expect(kanaToRomaji("ちゃ")).toBe("cha");
    expect(kanaToRomaji("りょこう")).toBe("ryokou");
  });

  it("handles っ (geminate)", () => {
    expect(kanaToRomaji("きって")).toBe("kitte");
    expect(kanaToRomaji("ざっし")).toBe("zasshi");
  });

  it("strips okurigana dot", () => {
    expect(kanaToRomaji("ひと.つ")).toBe("hito");
    expect(kanaToRomaji("た.べる")).toBe("ta");
  });

  it("converts voiced consonants", () => {
    expect(kanaToRomaji("がくせい")).toBe("gakusei");
    expect(kanaToRomaji("じゅぎょう")).toBe("jugyou");
  });
});

describe("kanaToRomaji — katakana", () => {
  it("converts basic katakana", () => {
    expect(kanaToRomaji("アイウエオ")).toBe("aiueo");
    expect(kanaToRomaji("カタカナ")).toBe("katakana");
  });

  it("converts katakana digraphs", () => {
    expect(kanaToRomaji("キャ")).toBe("kya");
    expect(kanaToRomaji("ショ")).toBe("sho");
    expect(kanaToRomaji("チャ")).toBe("cha");
  });

  it("converts N5 onyomi readings", () => {
    expect(kanaToRomaji("イチ")).toBe("ichi");
    expect(kanaToRomaji("ニ")).toBe("ni");
    expect(kanaToRomaji("サン")).toBe("san");
    expect(kanaToRomaji("ヒャク")).toBe("hyaku");
    expect(kanaToRomaji("センセイ")).toBe("sensei");
  });
});

describe("kanjiPrimaryRomaji", () => {
  it("prefers first kunyomi", () => {
    // 一: kunyomi = ['ひと', 'ひと.つ'], onyomi = ['イチ', 'イツ']
    expect(kanjiPrimaryRomaji(["イチ", "イツ"], ["ひと", "ひと.つ"])).toBe("hito");
  });

  it("falls back to onyomi when no kunyomi", () => {
    // 百: kunyomi = [], onyomi = ['ヒャク']
    expect(kanjiPrimaryRomaji(["ヒャク"], [])).toBe("hyaku");
  });

  it("returns empty string when both empty", () => {
    expect(kanjiPrimaryRomaji([], [])).toBe("");
  });
});

describe("kanaToRomaji — quiz vocab spot checks", () => {
  it("converts greeting vocab", () => {
    expect(kanaToRomaji("おはようございます")).toBe("ohayougozaimasu");
    expect(kanaToRomaji("こんにちは")).toBe("konnichiha"); // は read as ha in isolation
    expect(kanaToRomaji("ありがとう")).toBe("arigatou");
  });

  it("converts time words", () => {
    expect(kanaToRomaji("きょう")).toBe("kyou");
    expect(kanaToRomaji("あした")).toBe("ashita");
    expect(kanaToRomaji("まいにち")).toBe("mainichi");
  });
});
