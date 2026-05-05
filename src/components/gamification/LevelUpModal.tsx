"use client";

import { motion } from "framer-motion";
import { Trophy, Zap, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getLevelTitle } from "@/lib/gamification/xp";

interface LevelUpModalProps {
  open: boolean;
  level: number;
  onClose: () => void;
}

export function LevelUpModal({ open, level, onClose }: LevelUpModalProps) {
  const title = getLevelTitle(level);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent showCloseButton={false} className="text-center max-w-xs">
        <div className="flex flex-col items-center gap-4 py-4">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            className="size-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center"
          >
            <Trophy className="size-10 text-primary" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-1">
              Level Up!
            </p>
            <h2 className="text-3xl font-bold text-primary">Level {level}</h2>
            <p className="text-muted-foreground text-sm mt-1">{title}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold"
          >
            <Zap className="size-4 fill-primary/30" />
            You leveled up!
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="w-full"
          >
            <Button onClick={onClose} className="w-full gap-2">
              Keep Going!
            </Button>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
