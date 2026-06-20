"use server";

import { createClient } from "@/lib/supabase/server";
import type { ChatMessage, SessionSummary } from "@/lib/types";

const XP_PER_SESSION = 50;

export async function saveConversation(input: {
  scenarioId: string | null;
  transcript: ChatMessage[];
  summary: SessionSummary;
  durationSec: number;
}): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { summary } = input;
  const turns = input.transcript.filter((m) => m.role === "user").length;
  const xp = XP_PER_SESSION + turns * 5;

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      user_id: user.id,
      scenario_id: input.scenarioId,
      transcript: input.transcript,
      score: summary.overall,
      fluency_score: summary.fluency,
      pronunciation_score: summary.pronunciation,
      grammar_score: summary.grammar,
      vocabulary: summary.vocabulary,
      corrections: summary.corrections,
      feedback: summary.feedback,
      xp_earned: xp,
      duration_sec: input.durationSec,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Could not save" };

  // Update streak, XP and minutes atomically via RPC.
  await supabase.rpc("apply_session_result", {
    p_xp: xp,
    p_minutes: Math.max(1, Math.round(input.durationSec / 60)),
  });

  return { id: data.id };
}
