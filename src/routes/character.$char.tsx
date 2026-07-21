import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WORDS } from "@/data/mock";
import { ArrowLeft, PlayCircle } from "lucide-react";

export const Route = createFileRoute("/character/$char")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.char} · Character · Yǔ` },
      { name: "description", content: `Detailed information about the Chinese character ${params.char}.` },
      { property: "og:title", content: `${params.char} · Yǔ` },
      { property: "og:description", content: `Stroke count, radical, and words containing ${params.char}.` },
    ],
  }),
  component: Character,
});

function Character() {
  const { char } = Route.useParams();
  const words = WORDS.filter((w) => w.simplified.includes(char));

  // Mock character data
  const info = {
    strokes: 7,
    radical: "亻 (person)",
    components: ["亻", "尔"],
    similar: ["你", "他", "她", "们"],
  };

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
          <Button variant="ghost" size="sm" className="mt-6 rounded-full">
            <PlayCircle className="mr-1.5 h-4 w-4" /> Stroke order
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">Animation coming soon</p>
        </div>

        {/* Details */}
        <div className="space-y-6">
          <PageHeader eyebrow="Character detail" title={char} />

          <dl className="card-elevated grid grid-cols-2 gap-4 p-6 sm:grid-cols-4">
            <Stat label="Strokes" value={info.strokes.toString()} />
            <Stat label="Radical" value={info.radical} />
            <Stat label="HSK" value={words[0] ? `Level ${words[0].hsk}` : "—"} />
            <Stat label="Frequency" value="Top 500" />
          </dl>

          <section className="card-elevated p-6">
            <h2 className="font-display text-2xl">Components</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {info.components.map((c) => (
                <span key={c} className="rounded-xl border bg-background px-4 py-2 font-hans text-2xl">
                  {c}
                </span>
              ))}
            </div>
          </section>

          <section className="card-elevated p-6">
            <h2 className="font-display text-2xl">Similar characters</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {info.similar.map((c) => (
                <Link
                  key={c}
                  to="/character/$char"
                  params={{ char: c }}
                  className="rounded-xl border bg-background px-4 py-2 font-hans text-2xl transition hover:border-primary/40 hover:bg-primary/5"
                >
                  {c}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-8 card-elevated p-6">
        <h2 className="font-display text-2xl">Common words</h2>
        {words.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No matching words in the current dataset.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {words.map((w) => (
              <li key={w.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-background p-3">
                <span className="font-hans text-2xl">{w.simplified}</span>
                <div className="min-w-0">
                  <Pinyin pinyin={w.pinyin} tones={w.tones} className="text-sm" />
                  <div className="truncate text-xs text-muted-foreground">{w.english}</div>
                </div>
                <Badge variant="secondary" className="rounded-full">
                  HSK {w.hsk}
                </Badge>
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
      <dt className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-base font-semibold">{value}</dd>
    </div>
  );
}
