import { KANJI_N5 } from "@/constants/curriculum/kanji-n5";
import { Badge } from "@/components/ui/badge";

export default function KanjiPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kanji — N5</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {KANJI_N5.length} kanji · JLPT N5 level
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {KANJI_N5.map((kanji) => (
          <div
            key={kanji.id}
            className="bg-card border border-border/50 rounded-xl p-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start gap-4">
              {/* Character */}
              <div className="size-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <span className="ja text-3xl font-bold text-primary">{kanji.char}</span>
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm leading-snug">
                  {kanji.meanings.join(", ")}
                </p>

                {kanji.onyomi.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    <span className="text-orange-400 font-medium">音</span>{" "}
                    {kanji.onyomi.join("、")}
                  </p>
                )}
                {kanji.kunyomi.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    <span className="text-blue-400 font-medium">訓</span>{" "}
                    {kanji.kunyomi.join("、")}
                  </p>
                )}

                <div className="flex items-center gap-1.5 mt-2">
                  <Badge variant="secondary" className="text-xs px-1.5 py-0">
                    {kanji.strokeCount} strokes
                  </Badge>
                  <Badge variant="secondary" className="text-xs px-1.5 py-0">
                    {kanji.jlptLevel}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Example words */}
            {kanji.exampleWords.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border/30 space-y-1">
                {kanji.exampleWords.slice(0, 2).map((ex) => (
                  <div key={ex.word} className="flex items-center gap-2 text-xs">
                    <span className="ja font-medium text-foreground/90">{ex.word}</span>
                    <span className="text-muted-foreground/60">·</span>
                    <span className="text-muted-foreground">{ex.reading}</span>
                    <span className="text-muted-foreground/60">·</span>
                    <span className="text-muted-foreground/80">{ex.meaning}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
