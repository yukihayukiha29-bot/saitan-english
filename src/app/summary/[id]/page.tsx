import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { ButtonLink } from "@/components/ui/Button";
import type { Conversation } from "@/lib/types";

export default async function SummaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conv } = await supabase
    .from("conversations")
    .select("*, scenarios(title, slug, emoji)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!conv) notFound();

  const c = conv as Conversation & { scenarios?: { title: string; slug: string; emoji: string } };
  const sub = [
    { label: "Fluency", value: c.fluency_score ?? 0, emoji: "🌊" },
    { label: "Pronunciation", value: c.pronunciation_score ?? 0, emoji: "🗣️" },
    { label: "Grammar", value: c.grammar_score ?? 0, emoji: "📐" },
  ];

  return (
    <main className="min-h-dvh bg-white pb-28">
      {/* Celebration header */}
      <div className="bg-mesh px-5 pb-8 pt-10 text-center">
        <p className="text-5xl">🎉</p>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">Conversation complete!</h1>
        <p className="text-muted">{c.scenarios?.title}</p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 shadow-card">
          <span className="text-lg">⚡</span>
          <span className="font-display text-lg font-extrabold text-xp">+{c.xp_earned} XP</span>
        </div>
      </div>

      <div className="container-app -mt-2">
        {/* Overall ring */}
        <div className="card flex flex-col items-center p-6">
          <ScoreRing value={c.score ?? 0} label="Overall" size={140} />
          <div className="mt-5 grid w-full grid-cols-3 gap-3">
            {sub.map((s) => (
              <div key={s.label} className="rounded-2xl bg-surface p-3 text-center">
                <div className="text-lg">{s.emoji}</div>
                <div className="font-display text-xl font-extrabold text-ink">{s.value}</div>
                <div className="text-[11px] font-semibold text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* AI feedback */}
        {c.feedback && (
          <section className="card mt-4 p-5">
            <h2 className="font-display text-lg font-extrabold text-ink">💬 Coach feedback</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{c.feedback}</p>
          </section>
        )}

        {/* Corrections */}
        {c.corrections?.length > 0 && (
          <section className="card mt-4 p-5">
            <h2 className="font-display text-lg font-extrabold text-ink">📐 Grammar corrections</h2>
            <ul className="mt-3 space-y-3">
              {c.corrections.map((cor, i) => (
                <li key={i} className="rounded-2xl bg-surface p-3.5">
                  <p className="text-sm text-rose-500 line-through">{cor.original}</p>
                  <p className="mt-0.5 text-sm font-bold text-success">{cor.corrected}</p>
                  {cor.note && <p className="mt-1 font-jp text-xs text-muted">{cor.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Vocabulary */}
        {c.vocabulary?.length > 0 && (
          <section className="card mt-4 p-5">
            <h2 className="font-display text-lg font-extrabold text-ink">📚 Vocabulary learned</h2>
            <ul className="mt-3 space-y-2">
              {c.vocabulary.map((v, i) => (
                <li key={i} className="flex items-start justify-between gap-3 border-b border-line pb-2 last:border-0">
                  <span className="font-bold text-ink">{v.word}</span>
                  <span className="font-jp text-sm text-muted">{v.meaning}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Sticky CTAs */}
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-white px-5 pb-[max(env(safe-area-inset-bottom),12px)] pt-3">
        <div className="container-app flex gap-3 px-0">
          {c.scenarios?.slug && (
            <ButtonLink href={`/conversation/${c.scenarios.slug}`} variant="outline" fullWidth>
              Try again
            </ButtonLink>
          )}
          <ButtonLink href="/dashboard" fullWidth>
            Done
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
