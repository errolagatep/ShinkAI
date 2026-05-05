"use client";

import { motion } from "framer-motion";
import type { CardContent } from "@/app/api/srs/due/route";

interface FlashCardProps {
  content: CardContent;
  isFlipped: boolean;
  onFlip: () => void;
}

export function FlashCard({ content, isFlipped, onFlip }: FlashCardProps) {
  return (
    <div
      className="relative w-full max-w-lg mx-auto cursor-pointer select-none"
      style={{ perspective: "1200px", height: "260px" }}
      onClick={onFlip}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-2xl border border-border/50 bg-card flex flex-col items-center justify-center p-8 gap-1 shadow-sm"
          style={{ backfaceVisibility: "hidden" }}
        >
          <p className="ja font-bold text-foreground leading-none text-center"
            style={{ fontSize: content.front.length > 2 ? "2.5rem" : "4rem" }}>
            {content.front}
          </p>
          {content.frontRomaji && (
            <p className="text-base text-primary/70 font-medium tracking-wide mt-1">
              {content.frontRomaji}
            </p>
          )}
          {content.frontSub && (
            <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">
              {content.frontSub}
            </p>
          )}
          <p className="absolute bottom-4 text-xs text-muted-foreground/30 tracking-wide">
            tap to reveal
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl border border-primary/20 bg-gradient-to-b from-card to-card/80 flex flex-col items-center justify-center p-8 gap-3 shadow-sm"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <p className="text-2xl font-bold text-foreground text-center leading-snug">
            {content.back}
          </p>
          {content.backSub && (
            <p className="text-base text-muted-foreground ja text-center leading-relaxed">
              {content.backSub}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
