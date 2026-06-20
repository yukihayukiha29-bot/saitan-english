import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const BENEFITS = [
  { emoji: "🗣️", title: "Speak from day one", body: "No grammar drills. Real conversations where your mouth does the work." },
  { emoji: "🤖", title: "A tutor with infinite patience", body: "The AI never rushes you, never judges, and is awake at 2am." },
  { emoji: "🇯🇵", title: "Made for Japanese learners", body: "Tap any line for an instant Japanese translation when you get stuck." },
  { emoji: "📈", title: "Feedback you can act on", body: "Fluency and pronunciation scores plus exactly what to fix next time." },
];

const STEPS = [
  { n: "01", title: "Pick a scenario", body: "Restaurant, job interview, first date — choose what matters to you." },
  { n: "02", title: "Talk it out", body: "Speak with your voice. The AI replies naturally and keeps the chat going." },
  { n: "03", title: "Learn from feedback", body: "Get a score, new vocabulary, and corrections after every session." },
];

export function Benefits() {
  return (
    <section className="container-app py-16">
      <SectionTitle eyebrow="Why SAITAN" title="Built to get you talking" />
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BENEFITS.map((b) => (
          <div key={b.title} className="card p-5">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-surface text-2xl">{b.emoji}</div>
            <h3 className="mt-3 font-display text-lg font-extrabold text-ink">{b.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{b.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="bg-surface py-16">
      <div className="container-app">
        <SectionTitle eyebrow="How it works" title="Three steps, zero pressure" />
        <ol className="mt-8 space-y-3">
          {STEPS.map((s) => (
            <li key={s.n} className="card flex gap-4 p-5">
              <span className="font-display text-2xl font-black text-brand-200">{s.n}</span>
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink">{s.title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PLANS = [
  {
    name: "Free",
    price: "¥0",
    cadence: "forever",
    features: ["1 conversation / day", "All beginner scenarios", "Voice input & playback", "Basic feedback"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "¥980",
    cadence: "/ month",
    features: ["Unlimited conversations", "All levels & scenarios", "Detailed pronunciation scores", "Vocabulary & grammar review", "Streak protection"],
    cta: "Go Pro",
    highlight: true,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="container-app py-16">
      <SectionTitle eyebrow="Pricing" title="Start free. Upgrade when you're hooked." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={cn(
              "card relative p-6",
              p.highlight && "border-brand ring-2 ring-brand/30"
            )}
          >
            {p.highlight && (
              <span className="chip absolute -top-3 left-6 bg-brand text-white">Most popular</span>
            )}
            <h3 className="font-display text-xl font-extrabold text-ink">{p.name}</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-display text-4xl font-black text-ink">{p.price}</span>
              <span className="text-sm font-semibold text-muted">{p.cadence}</span>
            </div>
            <ul className="mt-5 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm font-medium text-ink">
                  <Check /> {f}
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/login"
              variant={p.highlight ? "primary" : "outline"}
              fullWidth
              className="mt-6"
            >
              {p.cta}
            </ButtonLink>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container-app pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-brand-deep p-8 text-center text-white shadow-pop">
        <div className="bg-mesh pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <h2 className="font-display text-3xl font-extrabold leading-tight text-balance">
            Your English starts with one conversation.
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-brand-100">
            Join thousands of learners taking the shortest path to fluency.
          </p>
          <ButtonLink href="/login" variant="dark" size="lg" className="mt-6 bg-white !text-brand-700 shadow-[0_4px_0_0_#0A4742]">
            Start for free →
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="container-app flex flex-col items-center gap-3 text-center">
        <Logo />
        <p className="text-xs text-muted">最短ルートで、英語を話せるように。</p>
        <p className="text-xs text-muted">© {new Date().getFullYear()} SAITAN English</p>
      </div>
    </footer>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <span className="text-sm font-extrabold uppercase tracking-wider text-brand">{eyebrow}</span>
      <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink text-balance">
        {title}
      </h2>
    </div>
  );
}

function Check() {
  return (
    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 13 4 4L19 7" />
      </svg>
    </span>
  );
}
