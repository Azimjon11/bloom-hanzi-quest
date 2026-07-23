import { Button } from "@/components/ui/button";
import { Star, BookmarkPlus, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import {
  useVocabIndex,
  useAddToVocabulary,
  useRemoveFromVocabulary,
  useToggleFavorite,
  type LearningStatus,
} from "@/hooks/use-vocabulary";

const STATUS_LABEL: Record<LearningStatus, string> = {
  new: "New",
  learning: "Learning",
  reviewing: "Reviewing",
  mastered: "Mastered",
};

const STATUS_TONE: Record<LearningStatus, string> = {
  new: "bg-muted text-muted-foreground",
  learning: "bg-[color-mix(in_oklab,var(--gold)_25%,var(--card))] text-foreground",
  reviewing: "bg-[color-mix(in_oklab,var(--jade)_20%,var(--card))] text-foreground",
  mastered: "bg-primary text-primary-foreground",
};

export function VocabStatusBadge({ status }: { status: LearningStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${STATUS_TONE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function VocabActions({ entryId }: { entryId: number }) {
  const { user } = useAuth();
  const { data: index } = useVocabIndex();
  const info = index?.get(entryId);
  const add = useAddToVocabulary();
  const remove = useRemoveFromVocabulary();
  const toggleFav = useToggleFavorite();

  if (!user) {
    return (
      <Button asChild variant="outline" size="sm" className="rounded-full">
        <Link to="/account">Sign in to save</Link>
      </Button>
    );
  }

  const inVocab = !!info;

  return (
    <div className="flex items-center gap-1">
      {info && <VocabStatusBadge status={info.learning_status} />}
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label={info?.is_favorite ? "Unfavorite" : "Favorite"}
        onClick={() => toggleFav.mutate({ entryId, favorite: !info?.is_favorite })}
      >
        <Star
          className={`h-4 w-4 ${info?.is_favorite ? "fill-[color:var(--gold)] text-[color:var(--gold)]" : ""}`}
        />
      </Button>
      <Button
        variant={inVocab ? "secondary" : "default"}
        size="sm"
        className="rounded-full"
        onClick={() =>
          inVocab ? remove.mutate(entryId) : add.mutate(entryId)
        }
      >
        {inVocab ? (
          <><Check className="mr-1 h-3.5 w-3.5" /> Saved</>
        ) : (
          <><BookmarkPlus className="mr-1 h-3.5 w-3.5" /> Add</>
        )}
      </Button>
    </div>
  );
}
