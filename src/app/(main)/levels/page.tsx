import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LevelPicker } from "@/components/LevelPicker";
import type { EnglishLevel } from "@/lib/types";

export default async function LevelsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("level")
    .eq("id", user.id)
    .single();

  return (
    <main className="container-app pt-6">
      <h1 className="font-display text-2xl font-extrabold text-ink">Choose your level</h1>
      <p className="mt-1 text-muted">Pick where to practice. You can switch anytime.</p>
      <div className="mt-6">
        <LevelPicker current={(profile?.level ?? "beginner") as EnglishLevel} />
      </div>
    </main>
  );
}
