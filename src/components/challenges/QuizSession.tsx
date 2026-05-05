"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, XCircle, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DailyQuiz, QuizQuestion } from "@/lib/quiz/generate";

interface QuizSessionProps {
  quiz: DailyQuiz;
  onComplete: (score: number) => void;
  onClose: () => void;
}

type AnswerState = "idle" | "correct" | "wrong";

export function QuizSession({ quiz, onComplete, onClose }: QuizSessionProps) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [done, setDone] = useState(false);

  const q: QuizQuestion | undefined = quiz.questions[qIndex];
  const total = quiz.questions.length;

  useEffect(() => {
    setQIndex(0);
    setScore(0);
    setSelected(null);
    setAnswerState("idle");
    setDone(false);
  }, [quiz]);

  function handleSelect(idx: number) {
    if (answerState !== "idle" || !q) return;
    setSelected(idx);
    const correct = idx === q.correctIndex;
    setAnswerState(correct ? "correct" : "wrong");
    if (correct) setScore((s) => s + 1);
    setTimeout(() => {
      if (qIndex + 1 >= total) {
        setDone(true);
        onComplete(correct ? score + 1 : score);
      } else {
        setQIndex((i) => i + 1);
        setSelected(null);
        setAnswerState("idle");
      }
    }, 1100);
  }

  const optionClass = (idx: number) => {
    const base = "w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-150";
    if (answerState === "idle") return `${base} border-border/50 bg-secondary/30 hover:bg-secondary hover:border-primary/30 cursor-pointer`;
    if (idx === q?.correctIndex) return `${base} border-green-500/60 bg-green-500/15 text-green-300 cursor-default`;
    if (idx === selected && answerState === "wrong") return `${base} border-red-500/60 bg-red-500/15 text-red-300 cursor-default`;
    return `${base} border-border/30 bg-secondary/10 text-muted-foreground cursor-default`;
  };

  const pct = Math.round((score / total) * 100);

  if (done) {
    const perfect = score === total;
    const passed = score >= 3;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card border border-border/50 rounded-2xl p-8 max-w-sm w-full text-center space-y-5"
        >
          <div className="flex justify-center">
            {perfect ? (
              <div className="size-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Trophy className="size-8 text-primary" />
              </div>
            ) : passed ? (
              <div className="size-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="size-8 text-green-400" />
              </div>
            ) : (
              <div className="size-16 rounded-full bg-muted/30 flex items-center justify-center">
                <XCircle className="size-8 text-muted-foreground" />
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold">
              {perfect ? "Perfect!" : passed ? "Challenge Complete!" : "Keep Practicing"}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">{quiz.label}</p>
          </div>

          <div className="flex items-center justify-center gap-2 text-3xl font-bold">
            <span className={passed ? "text-primary" : "text-muted-foreground"}>{score}</span>
            <span className="text-muted-foreground/40 text-xl">/</span>
            <span className="text-muted-foreground">{total}</span>
          </div>

          {passed && (
            <div className="flex items-center justify-center gap-1.5 text-sm text-primary">
              <Zap className="size-4 fill-primary/30" />
              <span>+{perfect ? "50" : "40"} XP awarded</span>
            </div>
          )}

          <Button onClick={onClose} className="w-full">
            {passed ? "Done" : "Try Again Tomorrow"}
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card border border-border/50 rounded-2xl w-full max-w-md overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{quiz.label}</p>
            <p className="text-sm font-medium mt-0.5">Question {qIndex + 1} of {total}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1">
            <X className="size-4" />
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5 px-5 pb-4">
          {quiz.questions.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                i < qIndex ? "bg-primary" : i === qIndex ? "bg-primary/50" : "bg-secondary"
              }`}
            />
          ))}
        </div>

        {/* Question card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={qIndex}
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -30, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="px-5"
          >
            <div className="bg-secondary/30 rounded-xl p-6 text-center mb-5">
              <p className="ja font-bold text-foreground leading-none"
                style={{ fontSize: q.prompt.length <= 3 ? "3.5rem" : q.prompt.length <= 8 ? "2rem" : "1.25rem" }}>
                {q.prompt}
              </p>
              {q.promptSub && (
                <p className="text-xs text-muted-foreground mt-3 tracking-wide">{q.promptSub}</p>
              )}
            </div>

            <p className="text-xs text-muted-foreground text-center mb-3">What does this mean?</p>

            <div className="space-y-2 pb-5">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  className={optionClass(idx)}
                  onClick={() => handleSelect(idx)}
                >
                  <span className="text-muted-foreground mr-2 text-xs">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
