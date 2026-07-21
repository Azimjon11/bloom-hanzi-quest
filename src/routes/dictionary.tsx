import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WORDS } from "@/data/mock";
import { Search, Star, Volume2 } from "lucide-react";

export const Route = createFileRoute("/dictionary")({
  head: () => ({
    meta: [
      { title: "Dictionary · Yǔ" },
      { name: "description", content: "Search Chinese words by simplified, traditional, pinyin, or English." },
      { property: "og:title", content: "Dictionary · Yǔ" },
      { property: "og:description", content: "Fast Mandarin dictionary with tones, HSK levels, and examples." },
    ],
  }),
  component: Dictionary,
});

function Dictionary() {
  const [q, setQ] = useState("");
  const [favs, setFavs] = useState<Set<string>>(new Set(["3"]));

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return WORDS;
    return WORDS.filter(
      (w) =>
        w.simplified.includes(s) ||
        w.traditional.includes(s) ||
        w.pinyin.toLowerCase().includes(s) ||
        w.pinyin.replace(/\s+/g, "").toLowerCase().includes(s) ||
        w.english.toLowerCase().includes(s),
    );
  }, [q]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Dictionary" title="Look it up." description="Search by simplified, traditional, pinyin, or English." />

      <div className="mt-8 flex items-center gap-2 rounded-2xl border bg-card p-2 shadow-[var(--shadow-soft)] focus-within:border-primary/50">
        <Search className="ml-2 h-5 w-5 text-muted-foreground" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try 学习, xuexi, or 'friend'…"
          className="border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
        />
        {q && (
          <Button variant="ghost" size="sm" onClick={() => setQ("")}>
            Clear
          </Button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-16 text-center">
          <div className="font-hans text-6xl text-muted-foreground/40">无</div>
          <p className="mt-4 text-sm text-muted-foreground">No matches. Try another spelling.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4">
          {results.map((w) => (
            <li key={w.id} className="card-elevated p-6 transition hover:shadow-[var(--shadow-lift)]">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <Link
                      to="/character/$char"
                      params={{ char: w.simplified }}
                      className="font-hans text-5xl leading-none transition hover:text-primary"
                    >
                      {w.simplified}
                    </Link>
                    {w.traditional !== w.simplified && (
                      <span className="font-hans text-2xl text-muted-foreground">{w.traditional}</span>
                    )}
                    <Pinyin pinyin={w.pinyin} tones={w.tones} className="text-lg" />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="rounded-full">
                      HSK {w.hsk}
                    </Badge>
                    <Badge variant="outline" className="rounded-full font-normal">
                      {w.pos}
                    </Badge>
                    {w.measure && (
                      <Badge variant="outline" className="rounded-full font-normal">
                        measure: {w.measure}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-3 text-lg text-foreground/90">{w.english}</p>
                  {w.examples[0] && (
                    <blockquote className="mt-4 border-l-2 border-primary/40 pl-4">
                      <div className="font-hans text-xl">{w.examples[0].zh}</div>
                      <Pinyin pinyin={w.examples[0].py} tones={[]} className="mt-1 text-sm text-muted-foreground" />
                      <div className="mt-1 text-sm italic text-muted-foreground">{w.examples[0].en}</div>
                    </blockquote>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Volume2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    onClick={() => {
                      setFavs((prev) => {
                        const next = new Set(prev);
                        next.has(w.id) ? next.delete(w.id) : next.add(w.id);
                        return next;
                      });
                    }}
                  >
                    <Star
                      className={`h-4 w-4 ${favs.has(w.id) ? "fill-[color:var(--gold)] text-[color:var(--gold)]" : ""}`}
                    />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
