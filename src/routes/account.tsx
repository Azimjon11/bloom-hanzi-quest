import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

function friendlyAuthError(err: any): string {
  const code = err?.code ?? err?.error_code;
  const msg = err?.message ?? "";
  if (code === "invalid_credentials") return "That email and password don't match. Try again or register.";
  if (code === "email_not_confirmed") return "Please verify your email with the code we sent.";
  if (code === "otp_expired" || /expired/i.test(msg)) return "That code has expired. Request a new one.";
  if (code === "otp_disabled") return "Email code verification isn't enabled. Contact support.";
  if (/invalid.*(otp|token)/i.test(msg) || code === "invalid_otp") return "That code isn't right. Double-check and try again.";
  if (code === "weak_password" || /weak|pwned/i.test(msg)) return "That password is too common. Try a longer, unique one.";
  if (code === "user_already_exists" || /already registered|already exists/i.test(msg)) return "An account with that email already exists. Try signing in.";
  if (code === "over_email_send_rate_limit") return "Too many attempts — please wait a minute and try again.";
  return msg || "Something went wrong. Please try again.";
}
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useVocabStats } from "@/hooks/use-vocabulary";
import { toast } from "sonner";
import { Loader2, LogOut, MailCheck } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account · Yǔ" },
      { name: "description", content: "Sign in, manage settings, and sync your Mandarin progress." },
      { property: "og:title", content: "Account · Yǔ" },
      { property: "og:description", content: "Sign in and personalize Yǔ." },
    ],
  }),
  component: Account,
});

function Account() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Account" title="You" description="Sign in to sync progress across devices." />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_1.1fr]">
        {user ? <SignedInPanel email={user.email ?? ""} onSignOut={signOut} /> : <AuthPanel />}
        <PreferencesPanel />
      </div>
    </div>
  );
}

type Step = "form" | "verify";

function AuthPanel() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.code === "email_not_confirmed" || /confirm/i.test(error.message)) {
            // Resend and switch to verify step
            await supabase.auth.resend({ type: "signup", email });
            toast.message("Please verify your email", { description: "We sent you a fresh 6-digit code." });
            setStep("verify");
            return;
          }
          throw error;
        }
        toast.success("Welcome back");
        navigate({ to: "/" });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name || undefined },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Account created");
          navigate({ to: "/" });
        } else {
          toast.message("Check your inbox", { description: "Enter the 6-digit code we sent to verify." });
          setStep("verify");
        }
      }
    } catch (err: any) {
      toast.error(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  if (step === "verify") {
    return (
      <VerifyPanel
        email={email}
        password={password}
        onBack={() => setStep("form")}
        onVerified={() => navigate({ to: "/" })}
      />
    );
  }

  return (
    <div className="card-elevated p-6">
      <div className="mb-4 inline-flex rounded-full border bg-background p-1">
        {(["signin", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {m === "signin" ? "Sign in" : "Register"}
          </button>
        ))}
      </div>

      <form className="space-y-3" onSubmit={submit}>
        {mode === "register" && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="李云" className="rounded-xl bg-background" />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="rounded-xl bg-background" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw">Password</Label>
          <Input id="pw" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="rounded-xl bg-background" />
          {mode === "register" && (
            <p className="text-xs text-muted-foreground">At least 8 characters. Avoid common or breached passwords.</p>
          )}
        </div>
        <Button type="submit" disabled={busy} className="w-full rounded-full" size="lg">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
    </div>
  );
}

function VerifyPanel({
  email,
  password,
  onBack,
  onVerified,
}: {
  email: string;
  password: string;
  onBack: () => void;
  onVerified: () => void;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (code.trim().length !== 6) {
      toast.error("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code.trim(),
        type: "email",
      });
      if (error) throw error;
      // If session didn't attach (rare), attempt password sign-in as fallback
      if (!data.session && password) {
        await supabase.auth.signInWithPassword({ email, password });
      }
      toast.success("Email verified");
      onVerified();
    } catch (err: any) {
      toast.error(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (cooldown > 0 || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
      toast.success("New code sent");
      setCooldown(30);
    } catch (err: any) {
      toast.error(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card-elevated p-6">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-5 w-5" />
        </div>
        <div>
          <div className="font-display text-2xl leading-tight">Verify your email</div>
          <div className="text-sm text-muted-foreground">
            We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>
          </div>
        </div>
      </div>

      <form className="mt-6 space-y-3" onSubmit={verify}>
        <div className="space-y-1.5">
          <Label htmlFor="otp">Verification code</Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="rounded-xl bg-background text-center text-lg tracking-[0.4em]"
          />
        </div>
        <Button type="submit" disabled={busy || code.length !== 6} className="w-full rounded-full" size="lg">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Verify & continue
        </Button>
      </form>

      <div className="mt-4 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onBack}
          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Use a different email
        </button>
        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || busy}
          className="font-medium text-primary disabled:text-muted-foreground"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </div>
  );
}

function SignedInPanel({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const { data: stats } = useVocabStats();
  const navigate = useNavigate();
  return (
    <div className="card-elevated p-6">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Signed in
      </div>
      <div className="mt-1 truncate font-display text-2xl">{email}</div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <MiniStat label="Saved" value={stats?.total ?? 0} />
        <MiniStat label="Learning" value={stats?.learning ?? 0} />
        <MiniStat label="Reviewing" value={stats?.reviewing ?? 0} />
        <MiniStat label="Mastered" value={stats?.mastered ?? 0} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <Link to="/lists">My lists</Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full"
          onClick={async () => {
            await onSignOut();
            navigate({ to: "/account" });
            toast.success("Signed out");
          }}
        >
          <LogOut className="mr-1 h-3.5 w-3.5" /> Sign out
        </Button>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-background/60 p-4">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-display text-3xl">{value}</div>
    </div>
  );
}

function PreferencesPanel() {
  const [dark, setDark] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [goal, setGoal] = useState(30);
  return (
    <div className="space-y-4">
      <div className="card-elevated p-6">
        <h2 className="font-display text-2xl">Preferences</h2>
        <div className="mt-4 space-y-4">
          <Row label="Daily goal" hint={`${goal} words per day`}>
            <input
              type="range" min={5} max={100} step={5} value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-44 accent-[color:var(--primary)]"
            />
          </Row>
          <Row label="Dark mode" hint="Easier on the eyes at night">
            <Switch checked={dark} onCheckedChange={(v) => {
              setDark(v);
              if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", v);
            }} />
          </Row>
          <Row label="Daily reminders" hint="A gentle nudge at 8pm">
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </Row>
        </div>
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b pb-4 last:border-b-0 last:pb-0">
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        <div className="truncate text-xs text-muted-foreground">{hint}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
