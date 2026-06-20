"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LogoMark } from "@/components/ui/Logo";
import { LEVELS, GOALS } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { EnglishLevel, LearningGoal } from "@/lib/types";
import { completeOnboarding } from "@/app/onboarding/actions";

export function OnboardingWizard({ initialName }: { initialName: string }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialName);
  const [level, setLevel] = useState<EnglishLevel | null>(null);
  const [goal, setGoal] = useState<LearningGoal | null>(null);
  const [pending, start] = useTransition();

  const total = 3;
  const canNext = step === 0 ? name.trim().length > 0 : step === 1 ? !!level : !!goal;

  function next() {
    if (step < total - 1) {
      setStep((s) => s + 1);
    } else {
      start(() =>
        completeOnboarding({ name, level: level!, goal: goal! }).catch(() => {})
      );
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="container-app flex items-center gap-3 py-5">
        {step > 0 ? (
          <button onClick={() => setStep((s) => s - 1)} className="text-muted" aria-label="Back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        ) : (
          <LogoMark />
        )}
        <ProgressBar value={((step + 1) / total) * 100} className="flex-1" />
      </div>

      <div className="container-app flex flex-1 flex-col py-4">
        {step === 0 && (
          <Step title="What should we call you?" subtitle="This is how the tutor will greet you.">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Yuki"
              className="h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-lg font-semibold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
            />
          </Step>
        )}

        {step === 1 && (
          <Step title="What's your English level?" subtitle="Be honest — you can change this later.">
            <div className="space-y-2.5">
              {LEVELS.map((l) => (
                <SelectCard
                  key={l.key}
                  active={level === l.key}
                  onClick={() => setLevel(l.key)}
                  badge={l.badge}
                  title={l.label}
                  titleJa={l.labelJa}
                  desc={l.description}
                />
              ))}
            </div>
          </Step>
        )}

        {step === 2 && (
          <Step title="What's your main goal?" subtitle="We'll suggest scenarios that fit.">
            <div className="grid grid-cols-2 gap-2.5">
              {GOALS.map((g) => (
                <button
                  key={g.key}
                  onClick={() => setGoal(g.key as LearningGoal)}
                  className={cn(
                    "card flex flex-col items-start gap-2 p-4 text-left transition-all",
                    goal === g.key ? "border-brand ring-2 ring-brand/30" : "hover:border-brand/50"
                  )}
                >
                  <span className="text-2xl">{g.emoji}</span>
                  <span className="text-sm font-bold text-ink">{g.label}</span>
                </button>
              ))}
            </div>
          </Step>
        )}
      </div>

      <div className="container-app sticky bottom-0 bg-white pb-6 pt-3">
        <Button onClick={next} disabled={!canNext || pending} fullWidth size="lg">
          {pending ? "Setting up…" : step === total - 1 ? "Start learning →" : "Continue"}
        </Button>
      </div>
    </main>
  );
}

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-3xl font-extrabold leading-tight text-ink text-balance">{title}</h1>
      <p className="mt-2 text-muted">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function SelectCard({
  active,
  onClick,
  badge,
  title,
  titleJa,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  badge: string;
  title: string;
  titleJa: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "card flex w-full items-center gap-3 p-4 text-left transition-all",
        active ? "border-brand ring-2 ring-brand/30" : "hover:border-brand/50"
      )}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface font-display text-sm font-black text-brand-700">
        {badge}
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-2">
          <span className="font-display font-extrabold text-ink">{title}</span>
          <span className="font-jp text-xs text-muted">{titleJa}</span>
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-muted">{desc}</span>
      </span>
    </button>
  );
}
