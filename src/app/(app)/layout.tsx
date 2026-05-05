import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { MobileNav } from "@/components/layout/MobileNav";
import type { Profile } from "@/types/database";

async function getOrCreateProfile(userId: string, email: string | undefined) {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (existing) return existing as Profile;

  const displayName = email?.split("@")[0] ?? "Learner";
  const { data: created, error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      display_name: displayName,
      current_jlpt: "N5",
      total_xp: 0,
      current_level: 1,
      streak_days: 0,
      timezone: "UTC",
    })
    .select()
    .single();

  if (error || !created) throw new Error("Failed to create profile");

  // Seed N5 unlocked jlpt_progress row
  await supabase.from("jlpt_progress").insert({
    user_id: userId,
    jlpt_level: "N5",
    kanji_pct: 0,
    vocab_pct: 0,
    grammar_pct: 0,
    reading_pct: 0,
    kanji_mastered: 0,
    vocab_mastered: 0,
    grammar_mastered: 0,
    unlocked: true,
    unlocked_at: new Date().toISOString(),
    completed: false,
  });

  // Seed remaining JLPT levels as locked
  for (const level of ["N4", "N3", "N2", "N1"] as const) {
    await supabase.from("jlpt_progress").insert({
      user_id: userId,
      jlpt_level: level,
      kanji_pct: 0,
      vocab_pct: 0,
      grammar_pct: 0,
      reading_pct: 0,
      kanji_mastered: 0,
      vocab_mastered: 0,
      grammar_mastered: 0,
      unlocked: false,
      completed: false,
    });
  }

  return created as Profile;
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getOrCreateProfile(user.id, user.email);

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col lg:ml-56">
        <TopNav profile={profile} />
        <main className="flex-1 pt-16 overflow-auto">
          <div className="p-4 pb-20 lg:pb-6 lg:p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
