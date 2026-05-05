"use client";

import { useRouter } from "next/navigation";
import { Flame, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { getLevelFromTotalXP, getLevelTitle } from "@/lib/gamification/xp";
import { cn } from "@/lib/utils";

interface TopNavProps {
  profile: Profile;
}

export function TopNav({ profile }: TopNavProps) {
  const router = useRouter();
  const supabase = createClient();
  const levelInfo = getLevelFromTotalXP(profile.total_xp);
  const levelTitle = getLevelTitle(levelInfo.level);

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="fixed top-0 left-0 lg:left-56 right-0 h-16 flex items-center justify-between px-4 lg:px-6 bg-background/80 backdrop-blur-md border-b border-border/50 z-30">
      {/* XP Bar section */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="size-7 rounded-md bg-primary/20 flex items-center justify-center">
            <span className="text-primary font-bold text-xs">Lv</span>
          </div>
          <span className="font-bold text-sm text-primary">{levelInfo.level}</span>
        </div>

        <div className="flex-1 space-y-0.5">
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>{levelTitle}</span>
            <span>
              {levelInfo.nextLevelXP === Infinity
                ? `${levelInfo.currentLevelXP.toLocaleString()} XP — Max Level`
                : `${levelInfo.currentLevelXP.toLocaleString()} / ${levelInfo.nextLevelXP.toLocaleString()} XP`}
            </span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full shimmer rounded-full transition-all duration-500"
              style={{ width: `${Math.min(levelInfo.progress * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 ml-4">
        {/* Streak */}
        <div className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg",
          profile.streak_days > 0 ? "bg-orange-500/10" : "bg-secondary/50"
        )}>
          <Flame
            className={cn(
              "size-4",
              profile.streak_days >= 7
                ? "text-orange-400 fill-orange-400/30"
                : profile.streak_days > 0
                ? "text-orange-500"
                : "text-muted-foreground"
            )}
          />
          <span className={cn(
            "text-sm font-bold",
            profile.streak_days > 0 ? "text-orange-400" : "text-muted-foreground"
          )}>
            {profile.streak_days}
          </span>
        </div>

        {/* Total XP */}
        <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary/10">
          <span className="text-primary text-xs font-bold">
            {profile.total_xp.toLocaleString()} XP
          </span>
        </div>

        {/* User menu */}
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="size-8 p-0 rounded-full hover:bg-secondary"
          title="Sign out"
        >
          <LogOut className="size-3.5 text-muted-foreground" />
        </Button>
      </div>
    </header>
  );
}
