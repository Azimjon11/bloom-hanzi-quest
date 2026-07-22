import type { Tone } from "@/data/mock";
import { cn } from "@/lib/utils";

const toneClass: Record<Tone, string> = {
  1: "tone-1",
  2: "tone-2",
  3: "tone-3",
  4: "tone-4",
  5: "tone-5",
};

// Map tone-marked vowels to their tone number
const TONE_MAP: Record<string, Tone> = {};
const marks: [string, Tone][] = [
  ["āēīōūǖĀĒĪŌŪǕ", 1],
  ["áéíóúǘÁÉÍÓÚǗ", 2],
  ["ǎěǐǒǔǚǍĚǏǑǓǙ", 3],
  ["àèìòùǜÀÈÌÒÙǛ", 4],
];
for (const [chars, t] of marks) {
  for (const ch of chars) TONE_MAP[ch] = t;
}

function detectTone(syllable: string): Tone {
  for (const ch of syllable) {
    const t = TONE_MAP[ch];
    if (t) return t;
  }
  return 5;
}

/**
 * Renders pinyin with each syllable colored by its tone.
 * Tones can be passed explicitly, or derived from the pinyin's tone marks.
 */
export function Pinyin({
  pinyin,
  tones,
  className,
}: {
  pinyin: string;
  tones?: Tone[];
  className?: string;
}) {
  const syllables = pinyin.split(/\s+/).filter(Boolean);
  return (
    <span className={cn("font-medium tabular-nums tracking-tight", className)}>
      {syllables.map((s, i) => {
        const tone = tones?.[i] ?? detectTone(s);
        return (
          <span key={i} className={cn(toneClass[tone], i > 0 && "ml-1")}>
            {s}
          </span>
        );
      })}
    </span>
  );
}
