import type { Tone } from "@/data/mock";
import { cn } from "@/lib/utils";

const toneClass: Record<Tone, string> = {
  1: "tone-1",
  2: "tone-2",
  3: "tone-3",
  4: "tone-4",
  5: "tone-5",
};

/** Renders pinyin with each syllable colored by its tone. */
export function Pinyin({
  pinyin,
  tones,
  className,
}: {
  pinyin: string;
  tones: Tone[];
  className?: string;
}) {
  const syllables = pinyin.split(/\s+/);
  return (
    <span className={cn("font-medium tabular-nums tracking-tight", className)}>
      {syllables.map((s, i) => (
        <span key={i} className={cn(toneClass[tones[i] ?? 5], i > 0 && "ml-1")}>
          {s}
        </span>
      ))}
    </span>
  );
}
