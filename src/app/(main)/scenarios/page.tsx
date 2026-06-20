import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DifficultyBadge } from "@/components/ui/Badge";
import { CATEGORIES } from "@/lib/data";
import type { Scenario, ScenarioCategory } from "@/lib/types";

export default async function ScenariosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: scenarios } = await supabase
    .from("scenarios")
    .select("*")
    .order("sort_order");

  const list = (scenarios ?? []) as Scenario[];

  return (
    <main className="container-app pt-6">
      <h1 className="font-display text-2xl font-extrabold text-ink">Pick a scenario</h1>
      <p className="mt-1 text-muted">Choose a situation to practice out loud.</p>

      {list.length === 0 && (
        <p className="mt-6 text-sm text-muted">No scenarios yet — run <code>seed.sql</code>.</p>
      )}

      {CATEGORIES.map((cat) => {
        const items = list.filter((s) => s.category === (cat.key as ScenarioCategory));
        if (items.length === 0) return null;
        return (
          <section key={cat.key} className="mt-7">
            <div className="flex items-baseline gap-2">
              <h2 className="font-display text-lg font-extrabold text-ink">
                {cat.emoji} {cat.label}
              </h2>
              <span className="font-jp text-xs text-muted">{cat.labelJa}</span>
            </div>
            <p className="text-sm text-muted">{cat.blurb}</p>

            <div className="mt-3 grid grid-cols-2 gap-3">
              {items.map((s) => (
                <Link
                  key={s.id}
                  href={`/conversation/${s.slug}`}
                  className="card group flex flex-col gap-2 p-4 transition-transform active:scale-[0.98]"
                >
                  <div className="bg-mesh grid h-16 place-items-center rounded-2xl text-4xl">
                    {s.emoji}
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold leading-tight text-ink">{s.title}</h3>
                    <p className="font-jp text-xs text-muted">{s.title_ja}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <DifficultyBadge level={s.difficulty} />
                    <span className="text-xs font-bold text-muted">⏱ {s.duration_min}m</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
