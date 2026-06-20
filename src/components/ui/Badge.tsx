import { cn } from "@/lib/utils";
import { LEVEL_BADGE } from "@/lib/data";
import { difficultyColor } from "@/lib/utils";
import type { EnglishLevel } from "@/lib/types";

export function DifficultyBadge({ level, className }: { level: EnglishLevel; className?: string }) {
  const c = difficultyColor(level);
  return (
    <span className={cn("chip capitalize", c.bg, c.text, className)}>
      <span className="font-extrabold">{LEVEL_BADGE[level]}</span>
      <span className="opacity-70">{level}</span>
    </span>
  );
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("chip bg-surface text-muted", className)}>{children}</span>;
}
