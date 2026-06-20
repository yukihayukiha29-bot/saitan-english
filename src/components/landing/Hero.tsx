import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export function Hero() {
  return (
    <header className="relative overflow-hidden bg-mesh">
      <nav className="container-app flex items-center justify-between py-5">
        <Logo />
        <ButtonLink href="/login" variant="ghost" size="sm">
          Log in
        </ButtonLink>
      </nav>

      <div className="container-app pb-14 pt-8 text-center">
        <span className="chip mx-auto mb-5 bg-white text-brand-700 shadow-card">
          🇯🇵 → 🇬🇧 最短ルートで話せる
        </span>

        <h1 className="font-display text-[40px] font-extrabold leading-[1.05] tracking-tight text-ink text-balance">
          The <span className="text-brand">shortest path</span> to speaking English
        </h1>

        <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-muted text-balance">
          Practice real conversations with a patient AI tutor. Speak out loud, get instant
          feedback, and watch your confidence grow — five minutes a day.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3">
          <ButtonLink href="/login" size="lg" className="w-full max-w-xs">
            Start for free →
          </ButtonLink>
          <a href="#how" className="text-sm font-bold text-brand-700 hover:underline">
            See how it works
          </a>
        </div>

        <PhoneMock />
      </div>
    </header>
  );
}

function PhoneMock() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-[280px] animate-float">
      <div className="rounded-[2.2rem] border-[6px] border-ink bg-white p-3 shadow-pop">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-line" />
        {/* fake AI bubble */}
        <div className="space-y-2.5 text-left">
          <div className="max-w-[80%] rounded-2xl rounded-tl-md bg-surface px-3.5 py-2.5 text-sm font-medium text-ink">
            Hi! Where are you traveling to? ✈️
          </div>
          <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-brand px-3.5 py-2.5 text-sm font-semibold text-white">
            I&apos;m going to London next week!
          </div>
          <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-surface px-3.5 py-2.5 text-sm font-medium text-ink">
            Nice! Do you need help finding your hotel?
          </div>
        </div>
        {/* mic */}
        <div className="mt-4 flex items-center justify-center">
          <div className="relative grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-btn">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand" />
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" />
              <path d="M19 11a7 7 0 0 1-14 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
