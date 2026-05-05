import { HIRAGANA } from "@/constants/curriculum/hiragana";
import type { KanaChar } from "@/types/curriculum";

const GROUP_LABELS: Record<string, string> = {
  vowels: "Vowels (あ行)", k: "K-row (か行)", s: "S-row (さ行)", t: "T-row (た行)",
  n: "N-row (な行)", h: "H-row (は行)", m: "M-row (ま行)", y: "Y-row (や行)",
  r: "R-row (ら行)", w: "W-row (わ行)", special: "Special (ん)",
  g: "G-row voiced (が行)", z: "Z-row voiced (ざ行)", d: "D-row voiced (だ行)",
  b: "B-row voiced (ば行)", p: "P-row semi-voiced (ぱ行)", combination: "Combinations (拗音)",
};

const GROUP_ORDER = [
  "vowels", "k", "s", "t", "n", "h", "m", "y", "r", "w", "special",
  "g", "z", "d", "b", "p", "combination",
];

function groupChars(chars: KanaChar[]) {
  return chars.reduce<Record<string, KanaChar[]>>((acc, c) => {
    (acc[c.group] ??= []).push(c);
    return acc;
  }, {});
}

export default function HiraganaPage() {
  const grouped = groupChars(HIRAGANA);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Hiragana</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Complete reference chart — {HIRAGANA.length} characters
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
