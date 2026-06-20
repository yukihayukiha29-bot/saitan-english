"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LEVELS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import type { EnglishLevel } from "@/lib/types";
import { setLevel } from "@/app/(main)/levels/actions";

export function LevelPicker({ current }: { current: EnglishLevel }) {
  const [selected, setSelected] = useState<EnglishLevel>(current);
  const [pending, start] = useTransition();
  const router = useRouter();

  function startLevel() {
    start(async () => {
      await setLevel(selected);
      router.push("/scenarios");
    });
  }

  return (
    <div className="space-y-3">
      {LEVELS.map((l) => {
        const active = selected === l.key;
        return (
          <div
            key={l.key}
            className={cn(
              "card overflow-hidden transition-all",
              active && "border-brand ring-2 ring-brand/30"
            )}
          >
            <button onClick={() => setSelected(l.key)} className="flex w-full items-center gap-4 p-5 text-left">
              <span
                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-base font-black text-white"
                style={{ background: l.color }}
              >
                {l.badge}
              </span>
              <span className="flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-display text-lg font-extrabold text-ink">{l.label}</span>
                  <span className="font-jp text-xs text-muted">{l.labelJa}</span>
                  {current === l.key && (
                    <span className="chip bg-brand-100 text-brand-700">Current</span>
                  )}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{l.description}</span>
                <span className="mt-1 block text-xs font-bold text-brand-700">{l.cefr}</span>
              </span>
            </button>

            {active && (
              <div className="animate-fade-up border-t border-line p-4">
                <Button onClick={startLevel} disabled={pending} fullWidth size="lg">
                  {pending ? "Loading…" : `Start ${l.label} →`}
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
