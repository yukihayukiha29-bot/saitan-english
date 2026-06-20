import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { WeekChart } from "@/components/ui/WeekChart";
import { StatTile } from "@/components/ui/Stats";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ButtonLink } from "@/components/ui/Button";
import { levelFromXp, formatMinutes, lastSevenDays } from "@/lib/utils";
import { LEVEL_LABEL } from "@/lib/data";
import type { Conversation, Profile } from "@/lib/types";

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, score, xp_earned, duration_sec, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (conversations ?? []) as Pick<
    Conversation,
    "id" | "score" | "xp_earned" | "duration_sec" | "created_at"
  >[];

  const xp = profile?.xp ?? 0;
  const tier = levelFromXp(xp);
  const totalConversations = rows.length;
  const totalMinutes =
    profile?.total_minutes ??
    Math.round(rows.reduce((s, r) => s + (r.duration_sec ?? 0), 0) / 60);
  const avgScore =
    rows.length > 0
      ? Math.round(
          rows.reduce((s, r) => s + (r.score ?? 0), 0) /
            rows.filter((r) => typeof r.score === "number").length || 0
        )
      : 0;

  // Weekly XP — bucket xp_earned into the last 7 days.
  const week = lastSevenDays();
  const byDay = new Map(week.map((d) => [d.date, 0]));
  for (const r of rows) {
    const key = new Date(r.created_at).toISOString().slice(0, 10);
    if (byDay.has(key)) byDay.set(key, (byDay.get(key) ?? 0) + (r.xp_earned ?? 0));
  }
  const chartData = week.map((d) => ({ label: d.label, value: byDay.get(d.date) ?? 0 }));
  const weekTotal = chartData.reduce((s, d) => s + d.value, 0);

  return (
    <main className="container-app pt-6">
      <h1 className="font-display text-2xl font-extrabold text-ink">Progress</h1>
      <p className="mt-1 text-sm text-muted">Keep the streak alive — consistency beats intensity.</p>

      {/* Weekly chart */}
      <div className="card mt-5 p-5">
        <div className="flex items-center justify-between">
          <span className="font-display font-extrabold text-ink">This week</span>
          <span className="chip bg-amber-50 text-xp">
            <span>⚡</span>
            <span className="font-extrabold">{weekTotal} XP</span>
          </span>
        </div>
        <WeekChart data={chartData} className="mt-4" />
      </div>

      {/* Stat grid */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatTile emoji="💬" value={totalConversations} label="Conversations" />
        <StatTile emoji="⏱️" value={formatMinutes(totalMinutes)} label="Learning time" />
        <StatTile emoji="🔥" value={profile?.streak ?? 0} label="Day streak" />
        <StatTile emoji="🎯" value={avgScore ? `${avgScore}` : "—"} label="Avg. score" />
      </div>

      {/* League progress */}
      <div className="card mt-4 p-5">
        <div className="flex items-center justify-between">
          <span className="font-display font-extrabold text-ink">League {tier.tier}</span>
          <span className="text-sm font-bold text-muted">{tier.toNext} XP to next</span>
        </div>
        <ProgressBar value={tier.pct} className="mt-3" />
        <div className="mt-3 flex items-center justify-between text-xs font-semibold text-muted">
          <span>{xp.toLocaleString()} XP total</span>
          <span>{LEVEL_LABEL[profile?.level ?? "beginner"]}</span>
        </div>
      </div>

      {/* Best streak */}
      <div className="card mt-4 flex items-center gap-4 p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-2xl">
          🏆
        </span>
        <div className="flex-1">
          <p className="font-display text-lg font-extrabold text-ink">
            {profile?.longest_streak ?? 0}-day record
          </p>
          <p className="text-sm text-muted">Your longest streak so far</p>
        </div>
      </div>

      {totalConversations === 0 && (
        <div className="card mt-4 p-6 text-center">
          <p className="text-3xl">🚀</p>
          <p className="mt-2 text-sm font-medium text-muted">
            No data yet. Finish a conversation to start tracking progress.
          </p>
          <ButtonLink href="/scenarios" className="mt-4" size="lg">
            Start practicing
          </ButtonLink>
        </div>
      )}

      <div className="mt-6">
        <Link href="/scenarios" className="text-sm font-bold text-brand-700">
          Browse scenarios →
        </Link>
      </div>
    </main>
  );
}
