"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, LayoutDashboard, Zap, Target, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SessionStats {
  total: number;
  correct: number;
  xpEarned: number;
  timeMs: number;
}

interface SessionSummaryProps {
  stats: SessionStats;
  onStudyAgain: () => void;
}

export function SessionSummary({ stats, onStudyAgain }: SessionSummaryProps) {
  const router = useRouter();
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const minutes = Math.floor(stats.timeMs / 60000);
  const seconds = Math.floor((stats.timeMs % 60000) / 1000);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center gap-6 text-center max-w-sm mx-auto py-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 20 }}
        className="size-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center"
      >
        <CheckCircle2 className="size-10 text-primary" />
      </motion.div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">Session Complete!</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {accuracy >= 80 ? "Great work!" : accuracy >= 60 ? "Keep it up!" : "Keep practicing!"}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 w-full">
        <div className="bg-card rounded-xl p-4 border border-border/50 flex flex-col items-center gap-1">
          <Target className="size-4 text-muted-foreground mb-1" />
          <p className="text-xl font-bold">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Reviewed</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border/50 flex flex-col items-center gap-1">
          <CheckCircle2 className="size-4 text-green-400 mb-1" />
          <p className="text-xl font-bold text-green-400">{accuracy}%</p>
          <p className="text-xs text-muted-foreground">Accuracy</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border/50 flex flex-col items-center gap-1">
          <Zap className="size-4 text-primary mb-1" />
          <p className="text-xl font-bold text-primary">+{stats.xpEarned}</p>
          <p className="text-xs text-muted-foreground">XP Earned</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Clock className="size-3.5" />
        <span>{minutes > 0 ? `${minutes}m ` : ""}{seconds}s</span>
      </div>

      <div className="flex gap-3 w-full">
        <Button
          variant="outline"
          className="flex-1 gap-2"
          onClick={onStudyAgain}
        >
          <RotateCcw className="size-4" />
          Again
        </Button>
        <Button
          className="flex-1 gap-2"
          onClick={() => router.push("/dashboard")}
        >
          <LayoutDashboard className="size-4" />
          Dashboard
        </Button>
      </div>
    </motion.div>
  );
}
