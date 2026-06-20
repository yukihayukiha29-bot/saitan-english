import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { signInWithEmail, signInWithGoogle } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string; next?: string }>;
}) {
  const sp = await searchParams;
  const isSignup = sp.mode === "signup";

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="container-app flex flex-1 flex-col justify-center py-10">
        <Link href="/" className="mx-auto mb-8">
          <Logo />
        </Link>

        <div className="card p-6">
          <h1 className="font-display text-2xl font-extrabold text-ink">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isSignup ? "Start your shortest path to English." : "Log in to keep your streak alive."}
          </p>

          {sp.error && (
            <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
              {sp.error}
            </div>
          )}

          {/* Google */}
          <form action={signInWithGoogle} className="mt-5">
            <Button type="submit" variant="outline" fullWidth>
              <GoogleIcon /> Continue with Google
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs font-bold text-muted">
            <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
          </div>

          {/* Email */}
          <form action={signInWithEmail} className="space-y-3">
            <input type="hidden" name="mode" value={isSignup ? "signup" : "login"} />
            <Field name="email" type="email" placeholder="you@example.com" label="Email" autoComplete="email" />
            <Field
              name="password"
              type="password"
              placeholder="••••••••"
              label="Password"
              autoComplete={isSignup ? "new-password" : "current-password"}
            />
            <Button type="submit" fullWidth size="lg" className="!mt-5">
              {isSignup ? "Sign up" : "Log in"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            {isSignup ? "Already have an account? " : "New to SAITAN? "}
            <Link
              href={isSignup ? "/login" : "/login?mode=signup"}
              className="font-bold text-brand-700 hover:underline"
            >
              {isSignup ? "Log in" : "Create one"}
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </main>
  );
}

function Field({
  name,
  type,
  placeholder,
  label,
  autoComplete,
}: {
  name: string;
  type: string;
  placeholder: string;
  label: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-ink">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className="h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-[15px] font-medium text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
