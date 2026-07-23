import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import {
  useVocabulary,
  useVocabStats,
  useReviewCard,
  type Grade,
  type VocabWithEntry,
} from "@/hooks/use-vocabulary";
import { Loader2, RotateCw, Volume2 } from "lucide-react";

export const Route = createFileRoute("/flashcards")({
  head: () => ({
    meta: [
      { title: "Flashcards · Yǔ" },
      { name: "description", content: "Review your saved Mandarin vocabulary with spaced repetition." },
      { property: "og:title", content: "Flashcards · Yǔ" },
      { property: "og:description", content: "SRS review from your personal dictionary." },
    ],
  }),
  component: Flashcards,
});

const grades: { label: string; grade: Grade; hint: string; tone: string }[] = [
  { label: "Again", grade: 0, hint: "< 5 min", tone: "bg-[color-mix(in_oklab,var(--cinnabar)_18%,var(--card))] hover:bg-[color-mix(in_oklab,var(--cinnabar)_28%,var(--card))]" },
  { label: "Hard", grade: 3, hint: "harder", tone: "bg-[color-mix(in_oklab,var(--gold)_20%,var(--card))] hover:bg-[color-mix(in_oklab,var(--gold)_30%,var(--card))]" },
  { label: "Good", grade: 4, hint: "on time", tone: "bg-[color-mix(in_oklab,var(--jade)_18%,var(--card))] hover:bg-[color-mix(in_oklab,var(--jade)_28%,var(--card))]" },
  { label: "Easy", grade: 5, hint: "easier", tone: "bg-[color-mix(in_oklab,var(--jade)_28%,var(--card))] hover:bg-[color-mix(in_oklab,var(--jade)_40%,var(--card))]" },
];

function Flashcards() {
  const { user, loading } = useAuth();
  const { data: stats } = useVocabStats();
  const { data: due, isFetching } = useVocabulary({ dueOnly: true, limit: 60 });
  const review = useReviewCard();
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  const cards = useMemo<VocabWithEntry[]>(() => due ?? [], [due]);
  const card = cards[i];
  const total = cards.length + sessionCount;

  if (loading || (user && isFetching && !due)) {
    return <div className="grid min-h-[50vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  if (!user) return <SignInPrompt />;

  if (!card) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
        <PageHeader eyebrow="Flashcards · SRS" title="All caught up" description="Nothing is due right now." />
        <div className="card-elevated mt-8 p-8 text-center">
          <div className="font-hans text-7xl text-primary/25">好</div>
          <p className="mt-4 text-sm text-muted-foreground">
            {stats?.total ? `You have ${stats.total} words saved.` : "Add words from the dictionary to start reviewing."}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button asChild className="rounded-full"><Link to="/dictionary">Find words</Link></Button>
            <Button asChild variant="outline" className="rounded-full"><Link to="/lists">My lists</Link></Button>
          </div>
          {stats && (
            <div className="mt-8 grid grid-cols-4 gap-3 text-center">
              <MiniStat label="Learning" value={stats.learning} />
              <MiniStat label="Reviewing" value={stats.reviewing} />
              <MiniStat label="Mastered" value={stats.mastered} />
              <MiniStat label="Total" value={stats.total} />
            </div>
          )}
        </div>
      </div>
    );
  }

  const next = () => {
    setFlipped(false);
    setTimeout(() => {
      setI((v) => v + 1);
      setSessionCount((c) => c + 1);
    }, 120);
  };

  const grade = async (g: Grade) => {
    await review.mutateAsync({ row: card, grade: g });
    next();
  };

  const entry = card.entry;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Flashcards · SRS"
        title="Review session"
        description={`${sessionCount} reviewed · ${cards.length - i} remaining`}
      />

      <div className="mt-6">
        <Progress value={total > 0 ? (sessionCount / total) * 100 : 0} className="h-1.5" />
      </div>

      <div className="mt-10 [perspective:1600px]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="group relative block h-[380px] w-full [transform-style:preserve-3d] transition-transform duration-500 sm:h-[440px]"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
          aria-label="Flip card"
        >
          <div className="card-elevated absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 [backface-visibility:hidden]">
            <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Character</div>
            <div className="font-hans text-[7rem] leading-none sm:text-[10rem]">{entry.simplified}</div>
            <div className="text-sm text-muted-foreground">Tap to reveal</div>
          </div>
          <div className="card-elevated absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="font-hans text-5xl sm:text-7xl">{entry.simplified}</div>
            <Pinyin pinyin={entry.pinyin} className="text-2xl" />
            {(entry.definitions ?? []).slice(0, 3).map((d, idx) => (
              <div key={idx} className={idx === 0 ? "text-lg text-foreground/90" : "text-sm text-muted-foreground"}>{d}</div>
            ))}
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

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {grades.map((g) => (
          <button
            key={g.label}
            onClick={() => grade(g.grade)}
            disabled={!flipped || review.isPending}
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

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-background/60 p-3">
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl">{value}</div>
    </div>
  );
}

function SignInPrompt() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Flashcards" title="Sign in to review" description="Your vocabulary and progress live in your account." />
      <div className="card-elevated mt-8 p-8 text-center">
        <Button asChild className="rounded-full"><Link to="/account">Sign in</Link></Button>
      </div>
    </div>
  );
}
