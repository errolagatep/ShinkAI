"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { useDailyChallenges } from "@/hooks/useDailyChallenges";
import { generateDailyQuizzes } from "@/lib/quiz/generate";
import { QuizSession } from "./QuizSession";
import type { QuizType, DailyQuiz } from "@/lib/quiz/generate";

interface DailyChallengesProps {
  /** total SRS cards reviewed this session — drives the SRS challenge */
  srsReviewed: number;
}

export function DailyChallenges({ srsReviewed }: DailyChallengesProps) {
  const { challenges, updateSRS, completeQuiz } = useDailyChallenges();
  const [collapsed, setCollapsed] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<DailyQuiz | null>(null);

  // Keep SRS challenge in sync with parent
  useMemo(() => {
    if (srsReviewed > 0) updateSRS(srsReviewed);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srsReviewed]);

  const quizzes = useMemo(() => generateDailyQuizzes(5), []);

  function startQuiz(type: QuizType) {
    const quiz = quizzes.find((q) => q.type === type);
    if (quiz) setActiveQuiz(quiz);
  }

  function handleQuizComplete(score: number) {
    if (!activeQuiz) return;
    completeQuiz(activeQuiz.type, score);
    setActiveQuiz(null);
  }

  const completedCount = challenges.filter((c) => c.completed).length;
  const totalCount = challenges.length;
  const allDone = completedCount === totalCount;

  return (
    <>
      {activeQuiz && (
        <QuizSession
          quiz={activeQuiz}
          onComplete={handleQuizComplete}
          onClose={() => setActiveQuiz(null)}
        />
      )}

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        {/* Header */}
        <button
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/30 transition-colors"
          onClick={() => setCollapsed((c) => !c)}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold">Today&apos;s Challenges</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              allDone ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
            }`}>
              {completedCount}/{totalCount}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {allDone && <span className="text-xs text-primary flex items-center gap-1"><Zap className="size-3 fill-primary/30" />All done!</span>}
            {collapsed ? <ChevronDown className="size-4 text-muted-foreground" /> : <ChevronUp className="size-4 text-muted-foreground" />}
          </div>
        </button>

        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border/40"
          >
            <div className="divide-y divide-border/30">
              {challenges.map((ch) => {
                const pct = Math.min((ch.current / ch.target) * 100, 100);
                return (
                  <div key={ch.type} className="flex items-center gap-3 px-4 py-3">
                    {/* Icon */}
                    <div className={`size-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                      ch.completed ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
                    }`}>
                      {ch.completed ? <CheckCircle2 className="size-4" /> : <span className="ja">{ch.icon}</span>}
                    </div>

                    {/* Label + bar */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${ch.completed ? "text-muted-foreground line-through" : ""}`}>
                          {ch.label}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums ml-2 shrink-0">
                          {ch.current}/{ch.target}
                        </span>
                      </div>
                      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${ch.completed ? "bg-primary" : "bg-primary/40"}`}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                    </div>

                    {/* Action */}
                    {ch.type !== "srs" && !ch.completed && (
                      <button
                        className="text-xs font-medium text-primary border border-primary/30 rounded-lg px-3 py-1.5 hover:bg-primary/10 transition-colors shrink-0"
                        onClick={() => startQuiz(ch.type as QuizType)}
                      >
                        Start
                      </button>
                    )}
                    {ch.type !== "srs" && ch.completed && (
                      <div className="text-xs text-primary shrink-0 flex items-center gap-1">
                        <Zap className="size-3 fill-primary/30" />+{ch.xp} XP
                      </div>
                    )}
                    {ch.type === "srs" && ch.completed && (
                      <div className="text-xs text-primary shrink-0 flex items-center gap-1">
                        <Zap className="size-3 fill-primary/30" />+{ch.xp} XP
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
}
