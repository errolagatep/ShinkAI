import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Achievement, UserAchievement } from "@/types/database";

const RARITY_STYLES = {
  common: "border-border/50 bg-card/50",
  rare: "border-blue-500/30 bg-blue-500/5",
  epic: "border-purple-500/30 bg-purple-500/5",
  legendary: "border-yellow-500/30 bg-yellow-500/5",
};

const RARITY_BADGE = {
  common: "bg-secondary text-muted-foreground",
  rare: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  epic: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  legendary: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
};

export default async function AchievementsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: allAchievements }, { data: earned }] = await Promise.all([
    supabase.from("achievements").select("*").order("category").order("xp_reward"),
    supabase.from("user_achievements").select("achievement_id, earned_at").eq("user_id", user.id),
  ]);

  const earnedIds = new Set((earned ?? []).map((e) => e.achievement_id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Achievements</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {earnedIds.size} / {allAchievements?.length ?? 0} unlocked
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(allAchievements as Achievement[] ?? []).map((ach) => {
          const isEarned = earnedIds.has(ach.id);
          return (
            <Card
              key={ach.id}
              className={cn(
                "border transition-all",
                RARITY_STYLES[ach.rarity],
                !isEarned && "opacity-50"
              )}
            >
              <CardContent className="p-4 flex gap-3 items-start">
                <div className="text-2xl shrink-0 mt-0.5">
                  {isEarned ? ach.icon : <Lock className="size-6 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{ach.name}</span>
                    <Badge className={cn("text-[10px] px-1.5 py-0 border", RARITY_BADGE[ach.rarity])}>
                      {ach.rarity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {isEarned ? ach.description : "???"}
                  </p>
                  {isEarned && (
                    <span className="text-[10px] text-primary font-medium">+{ach.xp_reward} XP</span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
