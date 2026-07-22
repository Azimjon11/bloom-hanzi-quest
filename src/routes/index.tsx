import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WORDS, generateHeatmap } from "@/data/mock";
import { Flame, Target, Layers, Clock, ArrowRight, Sparkles, BookOpen, Dumbbell } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Yǔ" },
      { name: "description", content: "Your daily Mandarin learning progress at a glance." },
      { property: "og:title", content: "Dashboard · Yǔ" },
      { property: "og:description", content: "Your daily Mandarin learning progress at a glance." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const dailyGoal = 30;
  const learned = 22;
  const streak = 47;
  const dueReviews = 18;
  const heatmap = generateHeatmap().slice(-49);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Wednesday · 早上好"
        title="Ready for today's session?"
        description="A few focused minutes today keeps the momentum going. You're doing great."
        actions={
          <Button asChild size="lg" className="rounded-full">
            <Link to="/flashcards">
              Start reviewing <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        }
      />

      {/* Stat cards */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Flame} label="Study streak" value={`${streak}`} unit="days" tint="gold" />
        <StatCard icon={Target} label="Words today" value={`${learned}`} unit={`/ ${dailyGoal}`}>
          <Progress value={(learned / dailyGoal) * 100} className="mt-3 h-1.5" />
        </StatCard>
        <StatCard icon={Layers} label="Reviews due" value={`${dueReviews}`} unit="cards" tint="jade" />
        <StatCard icon={Clock} label="Time today" value="24" unit="min" />
      </section>

      {/* Two-column */}
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Quick actions */}
        <div className="card-elevated p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl">Continue where you left off</h2>
              <p className="text-sm text-muted-foreground">HSK 3 · Chapter 4</p>
            </div>
            <div className="hidden font-hans text-4xl text-primary/30 sm:block">继续</div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <ActionTile to="/flashcards" icon={Layers} title="Flashcards" hint={`${dueReviews} due now`} />
            <ActionTile to="/practice" icon={Dumbbell} title="Practice" hint="Quiz · Listen · Match" />
            <ActionTile to="/dictionary" icon={BookOpen} title="Dictionary" hint="Look up any word" />
            <ActionTile to="/lists" icon={Sparkles} title="Explore lists" hint="HSK 1-9 · Topics" />
          </div>
        </div>

        {/* Recent words */}
        <div className="card-elevated p-6">
          <h2 className="font-display text-2xl">New today</h2>
          <ul className="mt-4 divide-y">
            {WORDS.slice(0, 5).map((w) => (
              <li key={w.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                <span className="font-hans text-2xl">{w.simplified}</span>
                <div className="min-w-0">
                  <Pinyin pinyin={w.pinyin} tones={w.tones} className="text-sm" />
                  <div className="truncate text-xs text-muted-foreground">{w.english}</div>
                </div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                  HSK {w.hsk}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Heatmap */}
      <section className="mt-8 card-elevated p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl">Last 7 weeks</h2>
            <p className="text-sm text-muted-foreground">Every square is a day of study.</p>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/stats">
              View statistics <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(7,minmax(0,1fr))]">
          {heatmap.map((d) => (
            <div
              key={d.date}
              title={`${d.date} · ${d.count} sessions`}
              className="aspect-square rounded-md"
              style={{
                backgroundColor:
                  d.count === 0
                    ? "var(--muted)"
                    : d.count === 1
                      ? "color-mix(in oklab, var(--primary) 20%, transparent)"
                      : d.count === 2
                        ? "color-mix(in oklab, var(--primary) 45%, transparent)"
                        : d.count === 3
                          ? "color-mix(in oklab, var(--primary) 70%, transparent)"
                          : "var(--primary)",
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  tint = "default",
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  unit?: string;
  tint?: "default" | "jade" | "gold";
  children?: React.ReactNode;
}) {
  const bg =
    tint === "gold"
      ? "bg-[color-mix(in_oklab,var(--gold)_18%,var(--card))]"
      : tint === "jade"
        ? "bg-[color-mix(in_oklab,var(--jade)_12%,var(--card))]"
        : "bg-card";
  return (
    <div className={`card-elevated ${bg} p-5`}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-display text-4xl leading-none">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      {children}
    </div>
  );
}

function ActionTile({
  to,
  icon: Icon,
  title,
  hint,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-2xl border bg-background/60 p-4 transition hover:border-primary/40 hover:bg-primary/5"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{hint}</div>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}
