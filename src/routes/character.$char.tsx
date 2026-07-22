import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEntriesContaining } from "@/hooks/use-dictionary";
import { ArrowLeft, Loader2, PlayCircle } from "lucide-react";

export const Route = createFileRoute("/character/$char")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.char} · Character · Yǔ` },
      {
        name: "description",
        content: `Explore the Chinese character ${params.char}: pinyin, meanings, and words that contain it.`,
      },
      { property: "og:title", content: `${params.char} · Yǔ` },
      {
        property: "og:description",
        content: `Meanings, related words, and components for ${params.char}.`,
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Character,
});

function Character() {
  const { char } = Route.useParams();
  const { data, isFetching } = useEntriesContaining(char, 40);
  const entries = data ?? [];

  // Prefer a single-character entry as the "primary" reading, if present
  const primary =
    entries.find((e) => e.simplified === char) ?? entries[0] ?? null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link to="/dictionary">
          <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to dictionary
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_1.4fr]">
        {/* Big character */}
        <div className="card-elevated flex flex-col items-center justify-center p-8">
          <div className="font-hans text-[14rem] leading-none">{char}</div>
          {primary && (
            <Pinyin pinyin={primary.pinyin} className="mt-4 text-2xl" />
          )}
          <Button variant="ghost" size="sm" className="mt-6 rounded-full">
            <PlayCircle className="mr-1.5 h-4 w-4" /> Stroke order
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">Animation coming soon</p>
        </div>

        {/* Details */}
        <div className="space-y-6">
          <PageHeader eyebrow="Character detail" title={char} />

          {primary && (
            <section className="card-elevated p-6">
              <h2 className="font-display text-2xl">Meaning</h2>
              {primary.definitions && primary.definitions.length > 0 ? (
                <ul className="mt-3 space-y-2 text-foreground/90">
                  {primary.definitions.slice(0, 6).map((d, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1 text-xs text-primary/60">{i + 1}.</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  No definition available for this character.
                </p>
              )}
              {primary.traditional && primary.traditional !== primary.simplified && (
                <p className="mt-4 text-sm text-muted-foreground">
                  Traditional:{" "}
                  <span className="font-hans text-lg text-foreground">
                    {primary.traditional}
                  </span>
                </p>
              )}
            </section>
          )}

          <section className="card-elevated p-6">
            <h2 className="font-display text-2xl">At a glance</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Stat
                label="Pinyin"
                value={primary?.pinyin ?? "—"}
              />
              <Stat
                label="HSK"
                value={primary?.hsk != null ? `Level ${primary.hsk}` : "—"}
              />
              <Stat
                label="Words containing"
                value={entries.length.toString()}
              />
            </dl>
          </section>
        </div>
      </div>

      <section className="mt-8 card-elevated p-6">
        <h2 className="font-display text-2xl">
          Words containing <span className="font-hans">{char}</span>
        </h2>

        {isFetching && entries.length === 0 ? (
          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : entries.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No matching words found.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {entries.map((w) => (
              <li
                key={w.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-background p-3"
              >
                <Link
                  to="/character/$char"
                  params={{ char: w.simplified }}
                  className="font-hans text-2xl transition hover:text-primary"
                >
                  {w.simplified}
                </Link>
                <div className="min-w-0">
                  <Pinyin pinyin={w.pinyin} className="text-sm" />
                  <div className="truncate text-xs text-muted-foreground">
                    {(w.definitions ?? [])[0] ?? ""}
                  </div>
                </div>
                {w.hsk != null && (
                  <Badge variant="secondary" className="rounded-full">
                    HSK {w.hsk}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 truncate text-base font-semibold">{value}</dd>
    </div>
  );
}
