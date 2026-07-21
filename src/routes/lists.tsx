import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LISTS } from "@/data/mock";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/lists")({
  head: () => ({
    meta: [
      { title: "Vocabulary Lists · Yǔ" },
      { name: "description", content: "HSK levels, themed lists, and your own custom vocabulary." },
      { property: "og:title", content: "Vocabulary Lists · Yǔ" },
      { property: "og:description", content: "Choose an HSK level or topic and start learning." },
    ],
  }),
  component: Lists,
});

const tabs = [
  { id: "all", label: "All" },
  { id: "hsk", label: "HSK" },
  { id: "topic", label: "Topics" },
  { id: "custom", label: "My lists" },
] as const;

function Lists() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("all");
  const shown = LISTS.filter((l) => tab === "all" || l.category === tab);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Vocabulary"
        title="Lists"
        description="Pick your path — HSK levels or themed collections."
        actions={
          <Button className="rounded-full">
            <Plus className="mr-1 h-4 w-4" /> New list
          </Button>
        }
      />

      <div className="mt-6 inline-flex rounded-full border bg-card p-1 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((list) => (
          <article
            key={list.id}
            className="card-elevated group relative flex flex-col p-6 transition hover:shadow-[var(--shadow-lift)]"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display text-2xl">{list.name}</div>
                {list.tag && (
                  <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-primary/80">
                    {list.tag}
                  </div>
                )}
              </div>
              <div className="font-hans text-3xl text-primary/25 transition group-hover:text-primary/50">
                {list.category === "hsk" ? "级" : list.category === "topic" ? "题" : "我"}
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{list.description}</p>
            <div className="mt-6 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{list.count} words</span>
              <span className="font-medium text-primary">{list.progress}%</span>
            </div>
            <Progress value={list.progress} className="mt-2 h-1.5" />
            <Button variant="ghost" size="sm" className="mt-4 self-start rounded-full">
              Study →
            </Button>
          </article>
        ))}
      </section>
    </div>
  );
}
