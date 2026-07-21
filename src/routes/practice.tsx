import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WORDS } from "@/data/mock";
import { CheckCircle2, Headphones, Keyboard, Puzzle, ScanLine, Sparkles, Type } from "lucide-react";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "Practice · Yǔ" },
      { name: "description", content: "Quiz, listening, matching, typing — practice Mandarin your way." },
      { property: "og:title", content: "Practice · Yǔ" },
      { property: "og:description", content: "Six practice modes to build real fluency." },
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

function Practice() {
  const [mode, setMode] = useState<(typeof modes)[number]["id"] | null>(null);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Practice"
        title="Sharpen your Chinese"
        description="Six ways to test what you know. Pick one to start."
      />

      {mode ? (
        <ExerciseView modeId={mode} onExit={() => setMode(null)} />
      ) : (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

function ExerciseView({ modeId, onExit }: { modeId: string; onExit: () => void }) {
  const [answer, setAnswer] = useState<string | null>(null);
  const word = WORDS[3];
  const options = [WORDS[3].english, WORDS[7].english, WORDS[1].english, WORDS[9].english].sort();

  return (
    <div className="mt-8">
      <Button variant="ghost" size="sm" onClick={onExit} className="mb-4">
        ← Choose another mode
      </Button>
      <div className="card-elevated p-8">
        <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {modes.find((m) => m.id === modeId)?.label}
        </div>
        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <div className="font-hans text-7xl">{word.simplified}</div>
          <Pinyin pinyin={word.pinyin} tones={word.tones} className="text-xl" />
        </div>
        {modeId === "type" || modeId === "fill" ? (
          <div className="mt-8">
            <Input placeholder="Type your answer…" className="rounded-xl bg-background text-base" />
          </div>
        ) : (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {options.map((opt) => {
              const correct = opt === word.english;
              const chosen = answer === opt;
              const state =
                answer == null
                  ? "border bg-background hover:border-primary/40 hover:bg-primary/5"
                  : correct
                    ? "border-primary bg-[color-mix(in_oklab,var(--jade)_15%,var(--card))]"
                    : chosen
                      ? "border-destructive bg-[color-mix(in_oklab,var(--destructive)_10%,var(--card))]"
                      : "border bg-background opacity-60";
              return (
                <button
                  key={opt}
                  onClick={() => answer == null && setAnswer(opt)}
                  className={`flex items-center justify-between rounded-2xl px-5 py-4 text-left transition ${state}`}
                >
                  <span className="text-base">{opt}</span>
                  {answer && correct && <CheckCircle2 className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-8 flex justify-between text-sm text-muted-foreground">
          <span>Question 1 of 10</span>
          <Button size="sm" className="rounded-full" onClick={() => setAnswer(null)}>
            Next →
          </Button>
        </div>
      </div>
    </div>
  );
}
