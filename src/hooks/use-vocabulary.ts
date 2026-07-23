import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./use-auth";
import type { DictEntry } from "./use-dictionary";

export type LearningStatus = "new" | "learning" | "reviewing" | "mastered";

export interface VocabRow {
  id: string;
  user_id: string;
  dictionary_entry_id: number;
  learning_status: LearningStatus;
  is_favorite: boolean;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  next_review: string;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VocabWithEntry extends VocabRow {
  entry: DictEntry;
}

export interface UserList {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
  word_count?: number;
}

function mapEntry(e: any): DictEntry {
  return {
    id: e.id,
    simplified: e.simplified,
    traditional: e.traditional,
    pinyin: e.pinyin,
    pinyin_search: e.pinyin_search,
    hsk: e.hsk ?? null,
    definitions: (e.dictionary_definitions ?? [])
      .sort((a: any, b: any) => a.position - b.position)
      .map((d: any) => d.definition),
    rank: 0,
  };
}

/** All vocabulary rows for the current user (lightweight — no entry data). */
export function useVocabIndex() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["vocab-index", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_vocabulary")
        .select("id, dictionary_entry_id, learning_status, is_favorite, next_review")
        .eq("user_id", user!.id);
      if (error) throw error;
      const byEntry = new Map<number, {
        id: string;
        learning_status: LearningStatus;
        is_favorite: boolean;
        next_review: string;
      }>();
      for (const r of data ?? []) {
        byEntry.set(r.dictionary_entry_id, {
          id: r.id,
          learning_status: r.learning_status as LearningStatus,
          is_favorite: r.is_favorite,
          next_review: r.next_review,
        });
      }
      return byEntry;
    },
  });
}

/** Full vocabulary rows joined with dictionary entries and definitions. */
export function useVocabulary(filter?: {
  listId?: string;
  favorites?: boolean;
  status?: LearningStatus | LearningStatus[];
  dueOnly?: boolean;
  limit?: number;
}) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["vocabulary", user?.id, filter],
    enabled: !!user,
    queryFn: async (): Promise<VocabWithEntry[]> => {
      let entryIds: number[] | null = null;
      if (filter?.listId) {
        const { data, error } = await supabase
          .from("user_list_words")
          .select("dictionary_entry_id")
          .eq("list_id", filter.listId);
        if (error) throw error;
        entryIds = (data ?? []).map((r) => r.dictionary_entry_id);
        if (entryIds.length === 0) return [];
      }

      let q = supabase
        .from("user_vocabulary")
        .select(
          "*, dictionary_entries!inner(id, simplified, traditional, pinyin, pinyin_search, hsk, dictionary_definitions(definition, position))"
        )
        .eq("user_id", user!.id);

      if (filter?.favorites) q = q.eq("is_favorite", true);
      if (filter?.status) {
        const arr = Array.isArray(filter.status) ? filter.status : [filter.status];
        q = q.in("learning_status", arr);
      }
      if (filter?.dueOnly) q = q.lte("next_review", new Date().toISOString());
      if (entryIds) q = q.in("dictionary_entry_id", entryIds);
      q = q.order("next_review", { ascending: true });
      if (filter?.limit) q = q.limit(filter.limit);

      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []).map((row: any) => ({
        ...row,
        entry: mapEntry(row.dictionary_entries),
      }));
    },
  });
}

/** Aggregate counts for dashboard/review headers. */
export function useVocabStats() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["vocab-stats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_vocabulary")
        .select("learning_status, next_review")
        .eq("user_id", user!.id);
      if (error) throw error;
      const now = Date.now();
      const stats = {
        total: data?.length ?? 0,
        new: 0,
        learning: 0,
        reviewing: 0,
        mastered: 0,
        due: 0,
      };
      for (const r of data ?? []) {
        stats[r.learning_status as LearningStatus]++;
        if (new Date(r.next_review).getTime() <= now) stats.due++;
      }
      return stats;
    },
  });
}

export function useAddToVocabulary() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: number) => {
      if (!user) throw new Error("Sign in first");
      const { error } = await supabase
        .from("user_vocabulary")
        .insert({ user_id: user.id, dictionary_entry_id: entryId, learning_status: "learning" })
        .select()
        .single();
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vocab-index"] });
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
      qc.invalidateQueries({ queryKey: ["vocab-stats"] });
    },
  });
}

export function useRemoveFromVocabulary() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: number) => {
      if (!user) throw new Error("Sign in first");
      const { error } = await supabase
        .from("user_vocabulary")
        .delete()
        .eq("user_id", user.id)
        .eq("dictionary_entry_id", entryId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vocab-index"] });
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
      qc.invalidateQueries({ queryKey: ["vocab-stats"] });
    },
  });
}

export function useToggleFavorite() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ entryId, favorite }: { entryId: number; favorite: boolean }) => {
      if (!user) throw new Error("Sign in first");
      // Upsert to ensure row exists
      const { data: existing } = await supabase
        .from("user_vocabulary")
        .select("id")
        .eq("user_id", user.id)
        .eq("dictionary_entry_id", entryId)
        .maybeSingle();
      if (!existing) {
        const { error } = await supabase.from("user_vocabulary").insert({
          user_id: user.id,
          dictionary_entry_id: entryId,
          is_favorite: favorite,
          learning_status: "learning",
        });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_vocabulary")
          .update({ is_favorite: favorite })
          .eq("id", existing.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vocab-index"] });
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
      qc.invalidateQueries({ queryKey: ["vocab-stats"] });
    },
  });
}

/** ------------- Lists ------------- */

export function useLists() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user-lists", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<UserList[]> => {
      const { data, error } = await supabase
        .from("user_lists")
        .select("*, user_list_words(count)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((l: any) => ({
        ...l,
        word_count: l.user_list_words?.[0]?.count ?? 0,
      }));
    },
  });
}

export function useCreateList() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; description?: string; color?: string; icon?: string }) => {
      if (!user) throw new Error("Sign in first");
      const { data, error } = await supabase
        .from("user_lists")
        .insert({ ...input, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["user-lists"] }),
  });
}

export function useDeleteList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (listId: string) => {
      const { error } = await supabase.from("user_lists").delete().eq("id", listId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["user-lists"] });
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
    },
  });
}

/** Lists an entry belongs to for the current user. */
export function useEntryListMemberships(entryId: number | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["entry-lists", user?.id, entryId],
    enabled: !!user && !!entryId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_list_words")
        .select("list_id, user_lists!inner(id, name, color, user_id)")
        .eq("dictionary_entry_id", entryId!)
        .eq("user_lists.user_id", user!.id);
      if (error) throw error;
      return new Set((data ?? []).map((r: any) => r.list_id as string));
    },
  });
}

export function useToggleListMembership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      listId,
      entryId,
      include,
    }: {
      listId: string;
      entryId: number;
      include: boolean;
    }) => {
      if (include) {
        const { error } = await supabase
          .from("user_list_words")
          .insert({ list_id: listId, dictionary_entry_id: entryId });
        if (error && error.code !== "23505") throw error;
      } else {
        const { error } = await supabase
          .from("user_list_words")
          .delete()
          .eq("list_id", listId)
          .eq("dictionary_entry_id", entryId);
        if (error) throw error;
      }
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["entry-lists", undefined, vars.entryId] });
      qc.invalidateQueries({ queryKey: ["user-lists"] });
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
    },
  });
}

/** ---------- SM-2 SRS ---------- */

export type Grade = 0 | 3 | 4 | 5; // Again / Hard / Good / Easy

export function computeSm2(prev: {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
}, grade: Grade) {
  let { ease_factor, interval_days, repetitions } = prev;
  if (grade < 3) {
    repetitions = 0;
    interval_days = 1 / 288; // ~5 minutes
  } else {
    repetitions += 1;
    if (repetitions === 1) interval_days = 1;
    else if (repetitions === 2) interval_days = 6;
    else interval_days = Math.round(interval_days * ease_factor);
    ease_factor = Math.max(1.3, ease_factor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  }
  let status: LearningStatus;
  if (repetitions === 0) status = "learning";
  else if (interval_days >= 30) status = "mastered";
  else if (repetitions >= 2) status = "reviewing";
  else status = "learning";
  const next = new Date(Date.now() + interval_days * 86_400_000).toISOString();
  return { ease_factor, interval_days, repetitions, next_review: next, status };
}

export function useReviewCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ row, grade }: { row: VocabRow; grade: Grade }) => {
      const next = computeSm2(row, grade);
      const { error } = await supabase
        .from("user_vocabulary")
        .update({
          ease_factor: next.ease_factor,
          interval_days: next.interval_days,
          repetitions: next.repetitions,
          next_review: next.next_review,
          learning_status: next.status,
          last_reviewed_at: new Date().toISOString(),
        })
        .eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vocabulary"] });
      qc.invalidateQueries({ queryKey: ["vocab-stats"] });
      qc.invalidateQueries({ queryKey: ["vocab-index"] });
    },
  });
}
