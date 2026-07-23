import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useLists, useVocabulary, type LearningStatus, type VocabWithEntry } from "@/hooks/use-vocabulary";
import { CheckCircle2, Headphones, Keyboard, Loader2, Puzzle, ScanLine, Sparkles, Type } from "lucide-react";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "Practice · Yǔ" },
      { name: "description", content: "Practice your saved Mandarin vocabulary with quizzes and typing." },
      { property: "og:title", content: "Practice · Yǔ" },
      { property: "og:description", content: "Multiple practice modes drawn from your vocabulary." },
    ],
  }),
  component: Practice,
});

const modes = [
  { id: "mc", label: "Multiple choice", icon: Sparkles, hint: "Pick the right meaning" },
  { id: "listen", label: "Listening", icon: Headphones, hint: "Hear it, type it" },
  { id: "match", label: "Matching", icon: Puzzle, hint: "Pair words to meanings" },
  { id: "fill", label: "Fill in the blank", icon: Type, hint: "Complete the sentence" },
  { id: "recognize", label: "Character recognition", icon: ScanLine, hint: "Read the character" },
  { id: "type", label: "Typing", icon: Keyboard, hint: "Pinyin or hànzì" },
] as const;

type ModeId = (typeof modes)[number]["id"];
type Source = "all" | "due" | "learning" | "favorites" | string; // string = list id

function Practice() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<ModeId | null>(null);
  const [source, setSource] = useState<Source>("due");

  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (!user) return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Practice" title="Sign in to practice" description="Practice runs on your saved vocabulary." />
      <div className="card-elevated mt-8 p-8 text-center">
        <Button asChild className="rounded-full"><Link to="/account">Sign in</Link></Button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Practice" title="Sharpen your Chinese" description="Six ways to test what you know." />
      <SourcePicker value={source} onChange={setSource} />
      {mode ? (
        <ExerciseView modeId={mode} source={source} onExit={() => setMode(null)} />
      ) : (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className="card-elevated group flex items-start gap-4 p-6 text-left transition hover:border-primary/40 hover:shadow-[var(--shadow-lift)]"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <m.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-xl">{m.label}</div>
                <div className="mt-1 text-sm text-muted-foreground">{m.hint}</div>
              </div>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}

function SourcePicker({ value, onChange }: { value: Source; onChange: (v: Source) => void }) {
  const { data: lists } = useLists();
  const options: { id: Source; label: string }[] = [
    { id: "due", label: "Due today" },
    { id: "learning", label: "Learning" },
    { id: "favorites", label: "Favorites" },
    { id: "all", label: "All saved" },
    ...((lists ?? []).map((l) => ({ id: l.id, label: l.name }))),
  ];
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-full border px-3 py-1 text-sm transition ${
            value === o.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function useSourceVocab(source: Source) {
  const filter =
    source === "all" ? {} :
    source === "due" ? { dueOnly: true } :
    source === "favorites" ? { favorites: true } :
    source === "learning" ? { status: ["learning", "new"] as LearningStatus[] } :
    { listId: source };
  return useVocabulary({ ...filter, limit: 100 });
}

function ExerciseView({ modeId, source, onExit }: { modeId: ModeId; source: Source; onExit: () => void }) {
  const { data, isFetching } = useSourceVocab(source);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [correct, setCorrect] = useState<boolean | null>(null);

  const pool = data ?? [];
  const card = pool[i % Math.max(pool.length, 1)];

  const options = useMemo(() => {
    if (!card || pool.length < 2) return [] as string[];
    const others = pool.filter((c) => c.entry.id !== card.entry.id);
    const picks = shuffle(others).slice(0, 3).map((c) => c.entry.definitions?.[0] ?? c.entry.pinyin);
    return shuffle([card.entry.definitions?.[0] ?? card.entry.pinyin, ...picks]);
  }, [card, pool]);

  if (isFetching) return <div className="mt-10 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

  if (!card) {
    return (
      <div className="mt-8">
        <Button variant="ghost" size="sm" onClick={onExit} className="mb-4">← Choose another mode</Button>
        <div className="card-elevated p-8 text-center">
          <p className="text-sm text-muted-foreground">No words available for this source.</p>
          <Button asChild className="mt-4 rounded-full"><Link to="/dictionary">Add some words</Link></Button>
        </div>
      </div>
    );
  }

  const next = () => {
    setAnswer(null);
    setTyped("");
    setCorrect(null);
    setI((v) => v + 1);
  };

  const check = () => {
    const target = card.entry.pinyin.toLowerCase().replace(/\s+/g, "");
    const attempt = typed.toLowerCase().replace(/\s+/g, "");
    setCorrect(attempt === target || attempt === card.entry.simplified);
  };

  return (
    <div className="mt-6">
      <Button variant="ghost" size="sm" onClick={onExit} className="mb-4">← Choose another mode</Button>
      <div className="card-elevated p-8">
        <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {modes.find((m) => m.id === modeId)?.label}
        </div>
        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <div className="font-hans text-7xl">{card.entry.simplified}</div>
          {answer && <Pinyin pinyin={card.entry.pinyin} className="text-xl" />}
        </div>
        {modeId === "type" || modeId === "fill" ? (
          <div className="mt-8 space-y-3">
            <Input
              placeholder="Type pinyin or character…"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check()}
              className="rounded-xl bg-background text-base"
              autoFocus
            />
            {correct != null && (
              <div className={`rounded-xl p-3 text-sm ${correct ? "bg-[color-mix(in_oklab,var(--jade)_18%,var(--card))]" : "bg-[color-mix(in_oklab,var(--cinnabar)_18%,var(--card))]"}`}>
                {correct ? "Correct." : `Answer: ${card.entry.pinyin} — ${card.entry.definitions?.[0]}`}
              </div>
            )}
            <div className="flex justify-end gap-2">
              {correct == null ? (
                <Button onClick={check} className="rounded-full">Check</Button>
              ) : (
                <Button onClick={next} className="rounded-full">Next →</Button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {options.map((opt) => {
                const isCorrect = opt === (card.entry.definitions?.[0] ?? card.entry.pinyin);
                const chosen = answer === opt;
                const state =
                  answer == null
                    ? "border bg-background hover:border-primary/40 hover:bg-primary/5"
                    : isCorrect
                      ? "border-primary bg-[color-mix(in_oklab,var(--jade)_15%,var(--card))]"
                      : chosen
                        ? "border-destructive bg-[color-mix(in_oklab,var(--destructive)_10%,var(--card))]"
                        : "border bg-background opacity-60";
                return (
                  <button key={opt} onClick={() => answer == null && setAnswer(opt)}
                    className={`flex items-center justify-between rounded-2xl px-5 py-4 text-left transition ${state}`}>
                    <span className="text-base">{opt}</span>
                    {answer && isCorrect && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex justify-between text-sm text-muted-foreground">
              <span>Card {i + 1} of {pool.length}</span>
              <Button size="sm" className="rounded-full" onClick={next} disabled={!answer}>Next →</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
