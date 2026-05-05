"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { GRAMMAR_N5 } from "@/constants/curriculum/grammar-n5";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function GrammarPage() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Grammar — N5</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {GRAMMAR_N5.length} grammar patterns · JLPT N5 level
        </p>
      </div>

      <div className="space-y-2">
        {GRAMMAR_N5.map((point, i) => {
          const isOpen = expanded === point.id;

          return (
            <div
              key={point.id}
              className={cn(
                "bg-card border rounded-xl overflow-hidden transition-colors",
                isOpen ? "border-primary/30" : "border-border/50 hover:border-border"
              )}
            >
              <button
                className="w-full flex items-center gap-4 p-4 text-left"
                onClick={() => setExpanded(isOpen ? null : point.id)}
              >
                <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="ja font-semibold text-base text-foreground leading-tight">
                    {point.pattern}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {point.meaning}
                  </p>
                </div>
                <Badge variant="secondary" className="text-xs shrink-0">N5</Badge>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground shrink-0 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-4 border-t border-border/30 pt-4">
                      {/* Explanation */}
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1.5">
                          Explanation
                        </p>
                        <p className="text-sm text-foreground/90">{point.explanation}</p>
                      </div>

                      {/* Formulas */}
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1.5">
                          Formula
                        </p>
                        <div className="space-y-1">
                          {point.formulas.map((f) => (
                            <code
                              key={f}
                              className="block text-xs bg-secondary/50 rounded-lg px-3 py-2 font-mono text-foreground/80"
                            >
                              {f}
                            </code>
                          ))}
                        </div>
                      </div>

                      {/* Examples */}
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1.5">
                          Examples
                        </p>
                        <div className="space-y-2.5">
                          {point.examples.map((ex) => (
                            <div
                              key={ex.ja}
                              className="bg-secondary/30 rounded-lg px-3 py-2.5 space-y-0.5"
                            >
                              <p className="ja text-sm font-medium text-foreground">{ex.ja}</p>
                              <p className="text-xs text-muted-foreground">{ex.reading}</p>
                              <p className="text-xs text-foreground/70 italic">{ex.en}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      {point.notes && (
                        <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2.5">
                          <p className="text-xs text-amber-400/80">{point.notes}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
