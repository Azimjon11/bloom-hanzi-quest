import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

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
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [dark, setDark] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [goal, setGoal] = useState(30);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Account" title="You" description="Sign in to sync progress across devices." />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_1.1fr]">
        {/* Auth card */}
        <div className="card-elevated p-6">
          <div className="mb-4 inline-flex rounded-full border bg-background p-1">
            <button
              onClick={() => setMode("signin")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                mode === "signin" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode("register")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                mode === "register" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Register
            </button>
          </div>

          <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
            {mode === "register" && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="李云" className="rounded-xl bg-background" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="rounded-xl bg-background" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" placeholder="••••••••" className="rounded-xl bg-background" />
            </div>
            <Button className="w-full rounded-full" size="lg">
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>

          <Button variant="outline" className="w-full rounded-full">
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4.1-5.5 4.1-3.3 0-6-2.7-6-6.2s2.7-6.2 6-6.2c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.9 3.3 14.7 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c6.9 0 11.5-4.9 11.5-11.7 0-.8-.1-1.4-.2-2H12z" />
            </svg>
            Continue with Google
          </Button>
        </div>

        {/* Settings */}
        <div className="space-y-4">
          <div className="card-elevated p-6">
            <h2 className="font-display text-2xl">Preferences</h2>
            <div className="mt-4 space-y-4">
              <Row label="Daily goal" hint={`${goal} words per day`}>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={goal}
                  onChange={(e) => setGoal(Number(e.target.value))}
                  className="w-44 accent-[color:var(--primary)]"
                />
              </Row>
              <Row label="Dark mode" hint="Easier on the eyes at night">
                <Switch
                  checked={dark}
                  onCheckedChange={(v) => {
                    setDark(v);
                    if (typeof document !== "undefined") {
                      document.documentElement.classList.toggle("dark", v);
                    }
                  }}
                />
              </Row>
              <Row label="Daily reminders" hint="A gentle nudge at 8pm">
                <Switch checked={notifications} onCheckedChange={setNotifications} />
              </Row>
              <Row label="Character set" hint="Simplified · Mainland">
                <Button variant="outline" size="sm" className="rounded-full">
                  Change
                </Button>
              </Row>
            </div>
          </div>

          <div className="card-elevated p-6">
            <h2 className="font-display text-2xl">Sync</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to keep flashcards, notes, and history synced across devices.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-full" size="sm">Export data</Button>
              <Button variant="outline" className="rounded-full" size="sm">Reset progress</Button>
            </div>
          </div>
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
