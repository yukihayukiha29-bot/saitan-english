import { cn } from "@/lib/utils";

/** Lightweight CSS bar chart for weekly XP — no chart lib needed. */
export function WeekChart({
  data,
  className,
}: {
  data: { label: string; value: number }[];
  className?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={cn("flex items-end justify-between gap-2", className)} style={{ height: 160 }}>
      {data.map((d, i) => {
        const h = Math.round((d.value / max) * 120);
        const active = d.value > 0;
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-[120px] w-full items-end justify-center">
              <div
                className={cn(
                  "w-full max-w-[26px] rounded-t-lg transition-all duration-500",
                  active ? "bg-gradient-to-t from-brand to-brand-soft" : "bg-line"
                )}
                style={{ height: Math.max(h, active ? 8 : 4) }}
                title={`${d.value} XP`}
              />
            </div>
            <span className="text-[11px] font-bold text-muted">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
