import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { ConversationClient } from "@/components/ConversationClient";
import type { EnglishLevel, Scenario } from "@/lib/types";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: scenario } = await supabase
    .from("scenarios")
    .select("*")
    .eq("slug", slug)
    .single<Scenario>();
  if (!scenario) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, level")
    .eq("id", user.id)
    .single();

  return (
    <ConversationClient
      scenario={scenario}
      level={(profile?.level ?? "beginner") as EnglishLevel}
      name={profile?.name ?? "there"}
    />
  );
}
