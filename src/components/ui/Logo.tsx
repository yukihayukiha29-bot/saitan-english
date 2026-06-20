import { cn } from "@/lib/utils";

/**
 * SAITAN mark — a speech bubble carved into a forward arrow ("shortest path").
 * The arrow nods to 最短 (saitan, "shortest"): the quickest route to speaking.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("h-9 w-9", className)} aria-hidden>
      <defs>
        <linearGradient id="saitan-g" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7DE4DD" />
          <stop offset="1" stopColor="#0F6F68" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#saitan-g)" />
      {/* speech bubble */}
      <path
        d="M11 14a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-4 4v-4h-1a3 3 0 0 1-3-3v-8Z"
        fill="white"
      />
      {/* forward arrow inside */}
      <path d="M16 18h6m0 0-2.4-2.4M22 18l-2.4 2.4" stroke="#0F6F68" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-xl font-extrabold tracking-tight text-ink">
        SAITAN<span className="text-brand"> English</span>
      </span>
    </div>
  );
}
