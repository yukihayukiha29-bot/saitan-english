"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { EnglishLevel, LearningGoal } from "@/lib/types";

export async function completeOnboarding(payload: {
  name: string;
  level: EnglishLevel;
  goal: LearningGoal;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("profiles")
    .update({
      name: payload.name.trim() || "Learner",
      level: payload.level,
      goal: payload.goal,
      onboarded: true,
    })
    .eq("id", user.id);

  redirect("/dashboard");
}
