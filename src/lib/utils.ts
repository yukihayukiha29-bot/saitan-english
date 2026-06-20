import type { EnglishLevel } from "./types";

/** Tailwind-friendly className joiner. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** XP needed to reach the next "league" — simple 500-XP tiers. */
export function levelFromXp(xp: number) {
  const tier = Math.floor(xp / 500);
  const into = xp % 500;
  return { tier: tier + 1, into, pct: Math.round((into / 500) * 100), toNext: 500 - into };
}

export function difficultyColor(level: EnglishLevel) {
  return {
    beginner: { bg: "bg-brand-100", text: "text-brand-700" },
    elementary: { bg: "bg-brand-200", text: "text-brand-800" },
    intermediate: { bg: "bg-amber-100", text: "text-amber-700" },
    advanced: { bg: "bg-rose-100", text: "text-rose-700" },
  }[level];
}

export function formatMinutes(total: number) {
  if (total < 60) return `${total}m`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** Last 7 day labels (Mon..Sun style) ending today. */
export function lastSevenDays(): { label: string; date: string }[] {
  const out: { label: string; date: string }[] = [];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out.push({ label: days[d.getDay()], date: d.toISOString().slice(0, 10) });
  }
  return out;
}

export function initials(name?: string | null) {
  if (!name) return "🙂";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
