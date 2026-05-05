import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { FlipHorizontal, BookOpen, Layers, Pencil, MessageSquare } from "lucide-react";

const STUDY_MODES = [
  { href: "/study/flashcards", icon: FlipHorizontal, label: "Flashcards", description: "SRS review session — kanji, vocab, grammar", color: "text-blue-400", bg: "bg-blue-400/10" },
  { href: "/study/kanji", icon: Layers, label: "Kanji", description: "Browse and study kanji by JLPT level", color: "text-yellow-400", bg: "bg-yellow-400/10" },
  { href: "/study/vocabulary", icon: BookOpen, label: "Vocabulary", description: "Word lists with readings and example sentences", color: "text-green-400", bg: "bg-green-400/10" },
  { href: "/study/grammar", icon: Pencil, label: "Grammar", description: "Grammar patterns with formulas and examples", color: "text-purple-400", bg: "bg-purple-400/10" },
  { href: "/study/hiragana", icon: MessageSquare, label: "Hiragana", description: "Reference chart for all 46 hiragana", color: "text-pink-400", bg: "bg-pink-400/10" },
  { href: "/study/katakana", icon: MessageSquare, label: "Katakana", description: "Reference chart for all 46 katakana", color: "text-orange-400", bg: "bg-orange-400/10" },
];

export default function StudyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Study Modes</h1>
        <p className="text-muted-foreground text-sm mt-1">Choose what you want to study</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STUDY_MODES.map((mode) => (
          <Link key={mode.href} href={mode.href}>
            <Card className="border-border/50 hover:border-primary/30 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 h-full">
              <CardContent className="p-5 flex gap-4 items-start">
                <div className={`p-3 rounded-lg ${mode.bg} ${mode.color} shrink-0`}>
                  <mode.icon className="size-5" />
                </div>
                <div>
                  <div className="font-semibold">{mode.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{mode.description}</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
