"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { EnglishLevel } from "@/lib/types";

export async function setLevel(level: EnglishLevel) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("profiles").update({ level }).eq("id", user.id);
  revalidatePath("/levels");
  revalidatePath("/dashboard");
}
