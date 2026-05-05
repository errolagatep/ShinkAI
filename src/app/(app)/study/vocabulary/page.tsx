import { VOCAB_N5 } from "@/constants/curriculum/vocab-n5";
import { Badge } from "@/components/ui/badge";

const POS_COLORS: Record<string, string> = {
  "i-adjective": "text-amber-400",
  "na-adjective": "text-yellow-400",
  "verb (ru)": "text-blue-400",
  "verb (u)": "text-blue-400",
  "verb (irregular)": "text-blue-400",
  "verb (suru)": "text-blue-400",
  noun: "text-green-400",
  pronoun: "text-purple-400",
  adverb: "text-pink-400",
  expression: "text-orange-400",
  interjection: "text-red-400",
};

export default function VocabularyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vocabulary — N5</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {VOCAB_N5.length} words · JLPT N5 level
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {VOCAB_N5.map((vocab) => (
          <div
            key={vocab.id}
            className="bg-card border border-border/50 rounded-xl p-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="ja text-xl font-semibold text-foreground">
                    {vocab.word}
                  </span>
                  {vocab.reading !== vocab.word && (
                    <span className="text-sm text-muted-foreground ja">
                      {vocab.reading}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground/70 mt-0.5">{vocab.romaji}</p>
              </div>
              <Badge variant="secondary" className={`text-xs shrink-0 ${POS_COLORS[vocab.partOfSpeech] ?? "text-muted-foreground"}`}>
                {vocab.partOfSpeech}
              </Badge>
            </div>

            <p className="text-sm text-foreground/90 mt-2">
              {vocab.meanings.join("; ")}
            </p>

            {vocab.exampleSentence && (
              <div className="mt-2.5 pt-2.5 border-t border-border/30 space-y-0.5">
                <p className="ja text-xs text-foreground/80">{vocab.exampleSentence.ja}</p>
                <p className="text-xs text-muted-foreground">{vocab.exampleSentence.en}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
