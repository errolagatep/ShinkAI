import { KATAKANA } from "@/constants/curriculum/katakana";
import type { KanaChar } from "@/types/curriculum";

const GROUP_LABELS: Record<string, string> = {
  vowels: "Vowels (ア行)", k: "K-row (カ行)", s: "S-row (サ行)", t: "T-row (タ行)",
  n: "N-row (ナ行)", h: "H-row (ハ行)", m: "M-row (マ行)", y: "Y-row (ヤ行)",
  r: "R-row (ラ行)", w: "W-row (ワ行)", special: "Special (ン)",
  g: "G-row voiced (ガ行)", z: "Z-row voiced (ザ行)", d: "D-row voiced (ダ行)",
  b: "B-row voiced (バ行)", p: "P-row semi-voiced (パ行)",
  combination: "Combinations (拗音)", extended: "Extended (外来語)",
};

const GROUP_ORDER = [
  "vowels", "k", "s", "t", "n", "h", "m", "y", "r", "w", "special",
  "g", "z", "d", "b", "p", "combination", "extended",
];

function groupChars(chars: KanaChar[]) {
  return chars.reduce<Record<string, KanaChar[]>>((acc, c) => {
    (acc[c.group] ??= []).push(c);
    return acc;
  }, {});
}

export default function KatakanaPage() {
  const grouped = groupChars(KATAKANA);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Katakana</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Complete reference chart — {KATAKANA.length} characters
        </p>
      </div>

      {GROUP_ORDER.filter((g) => grouped[g]?.length).map((group) => (
        <section key={group}>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {GROUP_LABELS[group] ?? group}
          </h2>
          <div className="flex flex-wrap gap-2">
            {grouped[group].map((char) => (
              <div
                key={char.id}
                className="flex flex-col items-center gap-1 w-14 bg-card border border-border/50 rounded-xl py-3 hover:border-primary/30 transition-colors"
              >
                <span className="ja text-2xl font-medium text-foreground leading-none">
                  {char.char}
                </span>
                <span className="text-xs text-muted-foreground">{char.romaji}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
