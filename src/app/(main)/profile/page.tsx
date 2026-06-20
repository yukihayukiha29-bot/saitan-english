import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/Button";
import { StreakPill, XpPill } from "@/components/ui/Stats";
import { levelFromXp, initials, formatMinutes } from "@/lib/utils";
import { LEVEL_LABEL, LEVEL_BADGE, GOALS } from "@/lib/data";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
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

  const name = profile?.name ?? "Learner";
  const xp = profile?.xp ?? 0;
  const tier = levelFromXp(xp);
  const goal = GOALS.find((g) => g.key === profile?.goal);

  return (
    <main className="container-app pt-6">
      <h1 className="font-display text-2xl font-extrabold text-ink">Profile</h1>

      {/* Identity card */}
      <div className="card mt-5 flex flex-col items-center p-6 text-center">
        {profile?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatar_url}
            alt={name}
            className="h-20 w-20 rounded-full object-cover shadow-card"
          />
        ) : (
          <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-100 font-display text-2xl font-black text-brand-700">
            {initials(name)}
          </div>
        )}
        <h2 className="mt-3 font-display text-xl font-extrabold text-ink">{name}</h2>
        <p className="text-sm text-muted">{profile?.email ?? user.email}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="chip bg-surface text-ink">
            {LEVEL_BADGE[profile?.level ?? "beginner"]} {LEVEL_LABEL[profile?.level ?? "beginner"]}
          </span>
          {goal && (
            <span className="chip bg-surface text-muted">
              {goal.emoji} {goal.label}
            </span>
          )}
        </div>
      </div>

      {/* Quick stats */}
      <div className="mt-4 flex gap-2">
        <StreakPill days={profile?.streak ?? 0} />
        <XpPill xp={xp} />
        <span className="chip bg-surface text-muted">League {tier.tier}</span>
      </div>

      {/* Stat strip */}
      <div className="card mt-4 grid grid-cols-3 divide-x divide-line">
        <Stat label="XP" value={xp.toLocaleString()} />
        <Stat label="Time" value={formatMinutes(profile?.total_minutes ?? 0)} />
        <Stat label="Best streak" value={profile?.longest_streak ?? 0} />
      </div>

      {/* Settings */}
      <h2 className="mt-7 font-display text-lg font-extrabold text-ink">Settings</h2>
      <div className="card mt-3 divide-y divide-line">
        <SettingRow href="/levels" emoji="📊" title="English level" hint={LEVEL_LABEL[profile?.level ?? "beginner"]} />
        <SettingRow href="/onboarding" emoji="🎯" title="Learning goal" hint={goal?.label ?? "Not set"} />
        <SettingRow href="/scenarios" emoji="🗣️" title="Practice scenarios" />
        <SettingRow href="/progress" emoji="📈" title="My progress" />
      </div>

      {/* About */}
      <div className="card mt-4 divide-y divide-line">
        <SettingRow href="#" emoji="🔔" title="Notifications" hint="Coming soon" muted />
        <SettingRow href="#" emoji="❓" title="Help & support" hint="Coming soon" muted />
        <SettingRow href="#" emoji="📄" title="Privacy policy" hint="Coming soon" muted />
      </div>

      {/* Sign out */}
      <form action={signOut} className="mt-6">
        <Button type="submit" variant="outline" fullWidth size="lg">
          Sign out
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">SAITAN English · v1.0 — 最短ルートで英語を話せる</p>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2 py-4">
      <span className="font-display text-xl font-extrabold text-ink">{value}</span>
      <span className="text-xs font-semibold text-muted">{label}</span>
    </div>
  );
}

function SettingRow({
  href,
  emoji,
  title,
  hint,
  muted,
}: {
  href: string;
  emoji: string;
  title: string;
  hint?: string;
  muted?: boolean;
}) {
  return (
    <Link href={href} className="flex items-center gap-3 p-4">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface text-lg">{emoji}</span>
      <span className="flex-1 font-bold text-ink">{title}</span>
      {hint && <span className={muted ? "text-xs text-muted" : "text-sm font-semibold text-muted"}>{hint}</span>}
      <span className="text-muted">›</span>
    </Link>
  );
}
