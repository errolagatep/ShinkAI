import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JLPTProgressGrid } from "@/components/progress/JLPTProgressGrid";
import { getLevelFromTotalXP, getLevelTitle } from "@/lib/gamification/xp";
import { JLPT_META } from "@/types/gamification";
import { FlipHorizontal, MessageSquare, BookOpen, Flame, Zap, Trophy } from "lucide-react";
import type { Profile, JLPTProgress } from "@/types/database";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: progressRows }, { data: dueSRS }, { data: recentAchievements }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("jlpt_progress").select("*").eq("user_id", user.id),
      supabase
        .from("srs_cards")
        .select("id", { count: "exact" })
        .eq("user_id", user.id)
        .lte("due_date", new Date().toISOString())
        .neq("state", "new"),
      supabase
        .from("user_achievements")
        .select("*, achievement:achievements(*)")
        .eq("user_id", user.id)
        .order("earned_at", { ascending: false })
        .limit(3),
    ]);

  if (!profile) redirect("/login");

  const p = profile as Profile;
  const levelInfo = getLevelFromTotalXP(p.total_xp);
  const levelTitle = getLevelTitle(levelInfo.level);
  const dueCount = dueSRS?.length ?? 0;
  const currentMeta = JLPT_META[p.current_jlpt];

  const today = new Date().toLocaleDateString("en-CA");
  const isActiveToday = p.last_study_date === today;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isActiveToday ? "Welcome back! 🎌" : "Good to see you! Let's study 🎌"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isActiveToday
              ? `${p.streak_days}-day streak — keep going!`
              : "Start your session to maintain your streak"}
          </p>
        </div>
        <Badge
          className={`${currentMeta.bgColor} ${currentMeta.color} ${currentMeta.borderColor} border font-bold px-3 py-1`}
        >
          {p.current_jlpt}
        </Badge>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<Flame className="size-5 text-orange-400" />}
          label="Day Streak"
          value={p.streak_days.toString()}
          sub={isActiveToday ? "Studied today ✓" : "Study to continue"}
          highlight={p.streak_days > 0}
        />
        <StatCard
          icon={<Zap className="size-5 text-primary" />}
          label="Total XP"
          value={p.total_xp.toLocaleString()}
          sub={`Level ${levelInfo.level} · ${levelTitle}`}
        />
        <StatCard
          icon={<FlipHorizontal className="size-5 text-blue-400" />}
          label="Cards Due"
          value={dueCount.toString()}
          sub={dueCount === 0 ? "All caught up!" : "Ready to review"}
          highlight={dueCount > 0}
        />
        <StatCard
          icon={<Trophy className="size-5 text-yellow-400" />}
          label="Achievements"
          value={recentAchievements?.length.toString() ?? "0"}
          sub="View all"
          href="/achievements"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <QuickAction
          href="/study/flashcards"
          icon={<FlipHorizontal className="size-5" />}
          title="Review Cards"
          description={dueCount > 0 ? `${dueCount} due now` : "No cards due"}
          primary={dueCount > 0}
        />
        <QuickAction
          href="/study"
          icon={<BookOpen className="size-5" />}
          title="Study Mode"
          description="Kanji, vocab & grammar"
        />
        <QuickAction
          href="/chat"
          icon={<MessageSquare className="size-5" />}
          title="AI Tutor"
          description="Chat with Sensei"
        />
      </div>

      {/* JLPT Progress */}
      <div>
        <h2 className="text-lg font-semibold mb-3">JLPT Progress</h2>
        <JLPTProgressGrid progressRows={(progressRows as JLPTProgress[]) ?? []} />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  highlight,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  href?: string;
}) {
  const content = (
    <Card className={`border-border/50 ${highlight ? "border-primary/30 bg-primary/5" : ""}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="p-1.5 rounded-md bg-secondary/50">{icon}</div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
          <div className="text-xs text-muted-foreground/70 mt-0.5">{sub}</div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) return <Link href={href}>{content}</Link>;
  return content;
}

function QuickAction({
  href,
  icon,
  title,
  description,
  primary,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  primary?: boolean;
}) {
  return (
    <Link href={href}>
      <Card
        className={`border-border/50 hover:border-primary/40 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
          primary ? "border-primary/30 bg-primary/5 shadow-primary/10 shadow-lg" : ""
        }`}
      >
        <CardContent className="p-4 flex items-center gap-4">
          <div
            className={`p-2.5 rounded-lg ${primary ? "bg-primary/20 text-primary" : "bg-secondary/70 text-foreground/70"}`}
          >
            {icon}
          </div>
          <div>
            <div className="font-semibold text-sm">{title}</div>
            <div className="text-xs text-muted-foreground">{description}</div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
