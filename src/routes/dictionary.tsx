import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VocabActions } from "@/components/vocab-actions";
import { AddToListButton } from "@/components/add-to-list-button";
import {
  useDictionarySearch,
  useRecentSearches,
  type DictEntry,
} from "@/hooks/use-dictionary";
import { Loader2, Search, Volume2, X } from "lucide-react";

export const Route = createFileRoute("/dictionary")({
  head: () => ({
    meta: [
      { title: "Dictionary · Yǔ" },
      {
        name: "description",
        content:
          "Search 124,000+ Chinese words by simplified, traditional, pinyin, or English — with tones, and instant ranked results.",
      },
      { property: "og:title", content: "Dictionary · Yǔ" },
      {
        property: "og:description",
        content:
          "A fast Mandarin dictionary powered by CC-CEDICT: 124k+ entries, tone-colored pinyin, and intelligent ranking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Dictionary · Yǔ" },
      { name: "twitter:description", content: "Search 124,000+ Chinese words in Yǔ." },
    ],
  }),
  component: Dictionary,
});

function Dictionary() {
  const [q, setQ] = useState("");
  const [favs, setFavs] = useState<Set<number>>(new Set());
  const { data, isFetching, error } = useDictionarySearch(q);
  const { recents, push, clear } = useRecentSearches();

  // Track successful searches into recents
  useEffect(() => {
    if (q.trim() && data && data.length > 0) {
      const timer = setTimeout(() => push(q), 400);
      return () => clearTimeout(timer);
    }
  }, [q, data, push]);

  const results: DictEntry[] = data ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Dictionary"
        title="Look it up."
        description="Search 124,000+ Chinese words by simplified, traditional, pinyin, or English."
      />

      <div className="mt-8 flex items-center gap-2 rounded-2xl border bg-card p-2 shadow-[var(--shadow-soft)] focus-within:border-primary/50">
        <Search className="ml-2 h-5 w-5 text-muted-foreground" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try 学习, xuexi, nihao, or 'friend'…"
          className="border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
        />
        {isFetching && q && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
        {q && (
          <Button variant="ghost" size="sm" onClick={() => setQ("")}>
            Clear
          </Button>
        )}
      </div>

      {!q && recents.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recent
          </span>
          {recents.map((r) => (
            <button
              key={r}
              onClick={() => setQ(r)}
              className="rounded-full border bg-card px-3 py-1 text-sm transition hover:border-primary/40 hover:bg-primary/5"
            >
              {r}
            </button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="ml-1 h-7 gap-1 rounded-full text-xs text-muted-foreground"
            onClick={clear}
          >
            <X className="h-3 w-3" /> clear
          </Button>
        </div>
      )}

      {!q ? (
        <EmptyState />
      ) : error ? (
        <div className="mt-16 text-center">
          <div className="font-hans text-6xl text-destructive/50">错</div>
          <p className="mt-4 text-sm text-destructive">Search failed. Please try again.</p>
        </div>
      ) : results.length === 0 && !isFetching ? (
        <div className="mt-16 text-center">
          <div className="font-hans text-6xl text-muted-foreground/40">无</div>
          <p className="mt-4 text-sm text-muted-foreground">No matches. Try another spelling.</p>
        </div>
      ) : (
        <>
          {results.length > 0 && (
            <p className="mt-6 text-xs text-muted-foreground">
              {results.length} result{results.length === 1 ? "" : "s"}
            </p>
          )}
          <ul className="mt-3 grid gap-4">
            {results.map((w) => (
              <EntryCard
                key={w.id}
                w={w}
                fav={favs.has(w.id)}
                onToggle={() =>
                  setFavs((prev) => {
                    const n = new Set(prev);
                    if (n.has(w.id)) n.delete(w.id);
                    else n.add(w.id);
                    return n;
                  })
                }
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function EntryCard({
  w,
  fav,
  onToggle,
}: {
  w: DictEntry;
  fav: boolean;
  onToggle: () => void;
}) {
  const defs = w.definitions ?? [];
  const primary = defs[0] ?? "";
  const rest = defs.slice(1, 4);
  return (
    <li className="card-elevated p-6 transition hover:shadow-[var(--shadow-lift)]">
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
            {w.traditional && w.traditional !== w.simplified && (
              <span className="font-hans text-2xl text-muted-foreground">
                {w.traditional}
              </span>
            )}
            <Pinyin pinyin={w.pinyin} className="text-lg" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {w.hsk != null && (
              <Badge variant="secondary" className="rounded-full">
                HSK {w.hsk}
              </Badge>
            )}
          </div>
          <p className="mt-3 text-lg text-foreground/90">{primary}</p>
          {rest.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {rest.map((d, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-primary/50">·</span>
                  <span>{d}</span>
                </li>
              ))}
              {defs.length > 4 && (
                <li className="text-xs italic">+{defs.length - 4} more</li>
              )}
            </ul>
          )}
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <Button variant="ghost" size="icon" className="rounded-full" aria-label="Play audio">
            <Volume2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={onToggle}
            aria-label={fav ? "Remove from favorites" : "Add to favorites"}
          >
            <Star
              className={`h-4 w-4 ${fav ? "fill-[color:var(--gold)] text-[color:var(--gold)]" : ""}`}
            />
          </Button>
        </div>
      </div>
    </li>
  );
}

function EmptyState() {
  const suggestions = ["你好", "学习", "朋友", "机会", "xuexi", "coffee"];
  return (
    <div className="mt-14 text-center">
      <div className="font-hans text-7xl text-primary/25">词</div>
      <p className="mt-4 text-sm text-muted-foreground">
        Start typing to search 124,000+ entries from CC-CEDICT.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <SuggestionChip key={s} label={s} />
        ))}
      </div>
    </div>
  );
}

function SuggestionChip({ label }: { label: string }) {
  return (
    <button
      onClick={() => {
        const input = document.querySelector<HTMLInputElement>('input[placeholder^="Try"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            "value",
          )?.set;
          setter?.call(input, label);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
        }
      }}
      className="rounded-full border bg-card px-4 py-1.5 text-sm transition hover:border-primary/40 hover:bg-primary/5"
    >
      {label}
    </button>
  );
}
