import { cn } from "@/lib/utils";

export function StreakPill({ days, className }: { days: number; className?: string }) {
  return (
    <span className={cn("chip bg-orange-50 text-flame", className)}>
      <span className="text-sm">🔥</span>
      <span className="font-extrabold">{days}</span>
    </span>
  );
}

export function XpPill({ xp, className }: { xp: number; className?: string }) {
  return (
    <span className={cn("chip bg-amber-50 text-xp", className)}>
      <span className="text-sm">⚡</span>
      <span className="font-extrabold">{xp.toLocaleString()}</span>
    </span>
  );
}

export function StatTile({
  emoji,
  value,
  label,
  className,
}: {
  emoji: string;
  value: string | number;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("card flex flex-col items-center gap-1 p-4 text-center", className)}>
      <span className="text-2xl">{emoji}</span>
      <span className="font-display text-2xl font-extrabold text-ink">{value}</span>
      <span className="text-xs font-semibold text-muted">{label}</span>
    </div>
  );
}
