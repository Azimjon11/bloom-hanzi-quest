import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WORDS } from "@/data/mock";
import { RotateCw, Volume2 } from "lucide-react";

export const Route = createFileRoute("/flashcards")({
  head: () => ({
    meta: [
      { title: "Flashcards · Yǔ" },
      { name: "description", content: "Spaced-repetition flashcards for Mandarin vocabulary." },
      { property: "og:title", content: "Flashcards · Yǔ" },
      { property: "og:description", content: "Review with Again, Hard, Good, Easy." },
    ],
  }),
  component: Flashcards,
});

const grades = [
  { label: "Again", hint: "< 1 min", tone: "bg-[color-mix(in_oklab,var(--cinnabar)_18%,var(--card))] hover:bg-[color-mix(in_oklab,var(--cinnabar)_28%,var(--card))]" },
  { label: "Hard", hint: "6 min", tone: "bg-[color-mix(in_oklab,var(--gold)_20%,var(--card))] hover:bg-[color-mix(in_oklab,var(--gold)_30%,var(--card))]" },
  { label: "Good", hint: "1 day", tone: "bg-[color-mix(in_oklab,var(--jade)_18%,var(--card))] hover:bg-[color-mix(in_oklab,var(--jade)_28%,var(--card))]" },
  { label: "Easy", hint: "4 days", tone: "bg-[color-mix(in_oklab,var(--jade)_28%,var(--card))] hover:bg-[color-mix(in_oklab,var(--jade)_40%,var(--card))]" },
];

function Flashcards() {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = WORDS[i % WORDS.length];
  const total = 18;
  const done = i;

  const next = () => {
    setFlipped(false);
    setTimeout(() => setI((v) => v + 1), 120);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Flashcards · SRS" title="Review session" description={`${done} of ${total} reviewed today`} />

      <div className="mt-6">
        <Progress value={(done / total) * 100} className="h-1.5" />
      </div>

      {/* Card */}
      <div className="mt-10 [perspective:1600px]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="group relative block h-[380px] w-full [transform-style:preserve-3d] transition-transform duration-500 sm:h-[440px]"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
          aria-label="Flip card"
        >
          {/* Front */}
          <div className="card-elevated absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 [backface-visibility:hidden]">
            <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Character</div>
            <div className="font-hans text-[9rem] leading-none sm:text-[11rem]">{word.simplified}</div>
            <div className="text-sm text-muted-foreground">Tap to reveal</div>
          </div>
          {/* Back */}
          <div className="card-elevated absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="font-hans text-6xl sm:text-7xl">{word.simplified}</div>
            <Pinyin pinyin={word.pinyin} tones={word.tones} className="text-2xl" />
            <div className="text-lg text-foreground/90">{word.english}</div>
            {word.examples[0] && (
              <blockquote className="mt-2 max-w-lg border-l-2 border-primary/40 pl-4 text-left">
                <div className="font-hans text-lg">{word.examples[0].zh}</div>
                <div className="mt-1 text-xs italic text-muted-foreground">{word.examples[0].en}</div>
              </blockquote>
            )}
          </div>
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        <Button variant="ghost" size="sm" className="rounded-full">
          <Volume2 className="mr-1 h-3.5 w-3.5" /> Play audio
        </Button>
        <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setFlipped((f) => !f)}>
          <RotateCw className="mr-1 h-3.5 w-3.5" /> Flip
        </Button>
      </div>

      {/* Grade buttons */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {grades.map((g) => (
          <button
            key={g.label}
            onClick={next}
            disabled={!flipped}
            className={`rounded-2xl border p-4 text-left transition disabled:opacity-40 disabled:cursor-not-allowed ${g.tone}`}
          >
            <div className="text-base font-semibold">{g.label}</div>
            <div className="text-xs text-muted-foreground">{g.hint}</div>
          </button>
        ))}
      </div>
      {!flipped && (
        <p className="mt-3 text-center text-xs text-muted-foreground">Flip the card to grade your recall.</p>
      )}
    </div>
  );
}
