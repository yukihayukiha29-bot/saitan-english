import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StreakPill, XpPill } from "@/components/ui/Stats";
import { DifficultyBadge } from "@/components/ui/Badge";
import { levelFromXp, initials } from "@/lib/utils";
import { LEVEL_LABEL } from "@/lib/data";
import type { Conversation, Profile, Scenario } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();

  // Today's lesson = a scenario matching the user's level (fallback: any).
  const { data: lessonRows } = await supabase
    .from("scenarios")
    .select("*")
    .eq("difficulty", profile?.level ?? "beginner")
    .order("sort_order")
    .limit(1);
  const lesson = (lessonRows?.[0] ?? null) as Scenario | null;

  const { data: recent } = await supabase
    .from("conversations")
    .select("id, score, created_at, scenario_id, scenarios(title, emoji)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(3);

  const xp = profile?.xp ?? 0;
  const tier = levelFromXp(xp);
  const name = profile?.name ?? "Learner";

  return (
    <main className="container-app pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">{greeting()},</p>
          <h1 className="font-display text-2xl font-extrabold text-ink">{name} 👋</h1>
        </div>
        <Link
          href="/profile"
          className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 font-display text-sm font-black text-brand-700"
        >
          {initials(name)}
        </Link>
      </div>

      {/* Streak + XP */}
      <div className="mt-4 flex gap-2">
        <StreakPill days={profile?.streak ?? 0} />
        <XpPill xp={xp} />
        <span className="chip bg-surface text-muted">
          {LEVEL_LABEL[profile?.level ?? "beginner"]}
        </span>
      </div>

      {/* League progress */}
      <div className="card mt-4 p-5">
        <div className="flex items-center justify-between">
          <span className="font-display font-extrabold text-ink">League {tier.tier}</span>
          <span className="text-sm font-bold text-muted">{tier.toNext} XP to next</span>
        </div>
        <ProgressBar value={tier.pct} className="mt-3" />
      </div>

      {/* Today's lesson */}
      <h2 className="mt-7 font-display text-lg font-extrabold text-ink">Today&apos;s lesson</h2>
      {lesson ? (
        <div className="card mt-3 overflow-hidden">
          <div className="bg-mesh flex items-center gap-4 p-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-3xl shadow-card">
              {lesson.emoji}
            </div>
            <div className="flex-1">
              <h3 className="font-display text-lg font-extrabold text-ink">{lesson.title}</h3>
              <p className="text-sm text-muted">{lesson.duration_min} min · +50 XP</p>
            </div>
          </div>
          <div className="p-4">
            <ButtonLink href={`/conversation/${lesson.slug}`} fullWidth size="lg">
              Start conversation
            </ButtonLink>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">No lessons available yet — run the seed SQL.</p>
      )}

      {/* Browse all */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <ButtonLink href="/scenarios" variant="soft" fullWidth>
          All scenarios
        </ButtonLink>
        <ButtonLink href="/levels" variant="outline" fullWidth>
          Change level
        </ButtonLink>
      </div>

      {/* Recent conversations */}
      <div className="mt-7 flex items-center justify-between">
        <h2 className="font-display text-lg font-extrabold text-ink">Recent conversations</h2>
        <Link href="/progress" className="text-sm font-bold text-brand-700">
          See all
        </Link>
      </div>

      {recent && recent.length > 0 ? (
        <ul className="mt-3 space-y-2.5">
          {recent.map((c: any) => (
            <li key={c.id}>
              <Link href={`/summary/${c.id}`} className="card flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-xl">
                  {c.scenarios?.emoji ?? "💬"}
                </span>
                <span className="flex-1">
                  <span className="block font-bold text-ink">{c.scenarios?.title ?? "Conversation"}</span>
                  <span className="block text-xs text-muted">{relativeDate(c.created_at)}</span>
                </span>
                {typeof c.score === "number" && (
                  <span className="font-display text-lg font-extrabold text-brand-700">{c.score}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-3 p-6 text-center">
          <p className="text-3xl">🌱</p>
          <p className="mt-2 text-sm font-medium text-muted">
            No conversations yet. Start your first one above!
          </p>
        </div>
      )}
    </main>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function relativeDate(iso: string) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  return d.toLocaleDateString();
}
