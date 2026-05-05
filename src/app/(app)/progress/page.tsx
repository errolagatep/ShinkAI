import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { JLPTProgressGrid } from "@/components/progress/JLPTProgressGrid";
import type { JLPTProgress } from "@/types/database";

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: progressRows } = await supabase
    .from("jlpt_progress")
    .select("*")
    .eq("user_id", user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">JLPT Progress</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your mastery across all JLPT levels — N5 through N1
        </p>
      </div>
      <JLPTProgressGrid progressRows={(progressRows as JLPTProgress[]) ?? []} />
    </div>
  );
}
