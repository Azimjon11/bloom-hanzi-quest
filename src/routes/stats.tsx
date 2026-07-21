import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { generateHeatmap } from "@/data/mock";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Statistics · Yǔ" },
      { name: "description", content: "Track your Mandarin progress: time, accuracy, and words learned." },
      { property: "og:title", content: "Statistics · Yǔ" },
      { property: "og:description", content: "Charts, heatmap, and accuracy stats." },
    ],
  }),
  component: Stats,
});

const weekData = [
  { day: "Mon", minutes: 22, accuracy: 84 },
  { day: "Tue", minutes: 30, accuracy: 88 },
  { day: "Wed", minutes: 18, accuracy: 79 },
  { day: "Thu", minutes: 35, accuracy: 91 },
  { day: "Fri", minutes: 28, accuracy: 87 },
  { day: "Sat", minutes: 42, accuracy: 93 },
  { day: "Sun", minutes: 24, accuracy: 85 },
];

function Stats() {
  const heatmap = generateHeatmap();
  const totalMinutes = weekData.reduce((s, d) => s + d.minutes, 0);
  const avgAcc = Math.round(weekData.reduce((s, d) => s + d.accuracy, 0) / weekData.length);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Statistics" title="Your progress" description="Numbers that reflect real effort." />

      <section className="mt-8 grid gap-4 sm:grid-cols-4">
        <Stat label="Time this week" value={`${totalMinutes} min`} />
        <Stat label="Accuracy" value={`${avgAcc}%`} />
        <Stat label="Words learned" value="1,247" />
        <Stat label="Longest streak" value="63 days" />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card-elevated p-6">
          <h2 className="font-display text-2xl">Daily study time</h2>
          <p className="text-sm text-muted-foreground">Last 7 days · minutes</p>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekData} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                  }}
                />
                <Area type="monotone" dataKey="minutes" stroke="var(--primary)" strokeWidth={2} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-elevated p-6">
          <h2 className="font-display text-2xl">Accuracy</h2>
          <p className="text-sm text-muted-foreground">Last 7 days · %</p>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekData} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[60, 100]} stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                  }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="var(--gold)" strokeWidth={2} fill="url(#g2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-8 card-elevated p-6">
        <h2 className="font-display text-2xl">Activity · 20 weeks</h2>
        <p className="text-sm text-muted-foreground">Each column is a week, each row a weekday.</p>
        <div className="mt-5 flex gap-1.5 overflow-x-auto pb-2">
          {Array.from({ length: 20 }).map((_, w) => (
            <div key={w} className="grid grid-rows-7 gap-1.5">
              {heatmap.slice(w * 7, w * 7 + 7).map((d) => (
                <div
                  key={d.date}
                  title={`${d.date} · ${d.count}`}
                  className="h-3.5 w-3.5 rounded-[4px]"
                  style={{
                    backgroundColor:
                      d.count === 0
                        ? "var(--muted)"
                        : d.count === 1
                          ? "color-mix(in oklab, var(--primary) 22%, transparent)"
                          : d.count === 2
                            ? "color-mix(in oklab, var(--primary) 45%, transparent)"
                            : d.count === 3
                              ? "color-mix(in oklab, var(--primary) 70%, transparent)"
                              : "var(--primary)",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-elevated p-5">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 font-display text-3xl">{value}</div>
    </div>
  );
}
