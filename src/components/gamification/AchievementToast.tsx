"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Trophy } from "lucide-react";

interface Achievement {
  key: string;
  name: string;
  description: string;
  xp_reward: number;
  icon: string;
}

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export function AchievementToast({ achievement, onDismiss }: AchievementToastProps) {
  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, x: 100, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-6 right-6 z-50 cursor-pointer"
          onClick={onDismiss}
        >
          <div className="flex items-center gap-3 bg-card border border-primary/20 rounded-2xl p-4 shadow-lg max-w-xs">
            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Trophy className="size-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-primary font-semibold uppercase tracking-wide">Achievement Unlocked!</p>
              <p className="font-semibold text-sm text-foreground truncate">{achievement.name}</p>
              <p className="text-xs text-muted-foreground truncate">{achievement.description}</p>
            </div>
            {achievement.xp_reward > 0 && (
              <div className="text-primary text-xs font-bold shrink-0">
                +{achievement.xp_reward} XP
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
