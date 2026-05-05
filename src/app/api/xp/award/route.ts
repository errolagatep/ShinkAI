import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getLevelFromTotalXP } from "@/lib/gamification/xp";
import type { Profile, XPSource } from "@/types/database";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { source: XPSource; amount: number; metadata?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { source, amount, metadata } = body;
  if (!source || amount === undefined || amount <= 0) {
    return NextResponse.json({ error: "Invalid source or amount" }, { status: 400 });
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profileData) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const profile = profileData as Profile;
  const prevLevelInfo = getLevelFromTotalXP(profile.total_xp);
  const newTotalXP = profile.total_xp + amount;
  const newLevelInfo = getLevelFromTotalXP(newTotalXP);
  const leveledUp = newLevelInfo.level > prevLevelInfo.level;

  await supabase.from("xp_events").insert({
    user_id: user.id,
    source,
    amount,
    metadata: metadata ?? null,
  });

  const { data: updated } = await supabase
    .from("profiles")
    .update({
      total_xp: newTotalXP,
      current_level: newLevelInfo.level,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select()
    .single();

  return NextResponse.json({
    profile: updated,
    leveledUp,
    prevLevel: prevLevelInfo.level,
    newLevel: newLevelInfo.level,
    xpAwarded: amount,
  });
}
