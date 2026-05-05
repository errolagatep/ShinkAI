"use client";

import { motion } from "framer-motion";
import type { Rating } from "@/lib/srs/algorithm";

interface RatingButtonsProps {
  intervalPreview: Record<number, string>;
  onRate: (rating: Rating) => void;
  isLoading?: boolean;
}

const RATINGS: Array<{ rating: Rating; label: string; key: string; colorClass: string }> = [
  { rating: 0, label: "Again", key: "1", colorClass: "border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 active:bg-red-500/30" },
  { rating: 1, label: "Hard", key: "2", colorClass: "border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 active:bg-orange-500/30" },
  { rating: 2, label: "Good", key: "3", colorClass: "border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20 active:bg-green-500/30" },
  { rating: 3, label: "Easy", key: "4", colorClass: "border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 active:bg-blue-500/30" },
];

export function RatingButtons({ intervalPreview, onRate, isLoading }: RatingButtonsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid grid-cols-4 gap-2 w-full max-w-lg mx-auto"
    >
      {RATINGS.map(({ rating, label, colorClass }) => (
        <button
          key={rating}
          onClick={() => onRate(rating)}
          disabled={isLoading}
          className={`flex flex-col items-center gap-1 px-2 py-3 rounded-xl border text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${colorClass}`}
        >
          <span>{label}</span>
          <span className="text-xs opacity-60 font-normal">{intervalPreview[rating]}</span>
        </button>
      ))}
    </motion.div>
  );
}
