import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DictEntry {
  id: number;
  simplified: string;
  traditional: string;
  pinyin: string;
  pinyin_search: string;
  hsk: number | null;
  definitions: string[] | null;
  rank: number;
}

/** Debounce any value by `delay` ms. */
export function useDebounced<T>(value: T, delay = 180): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Query the CC-CEDICT-backed dictionary via the ranked search RPC. */
export function useDictionarySearch(query: string, max = 40) {
  const q = useDebounced(query.trim(), 160);
  return useQuery({
    queryKey: ["dictionary-search", q, max],
    enabled: q.length > 0,
    staleTime: 60_000,
    queryFn: async (): Promise<DictEntry[]> => {
      const { data, error } = await supabase.rpc("search_dictionary" as never, {
        q,
        max_results: max,
      } as never);
      if (error) throw error;
      return (data ?? []) as DictEntry[];
    },
  });
}

/** Fetch entries whose simplified form contains a given character. */
export function useEntriesContaining(char: string, max = 30) {
  return useQuery({
    queryKey: ["entries-containing", char, max],
    enabled: !!char,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<DictEntry[]> => {
      const { data, error } = await supabase.rpc("search_dictionary" as never, {
        q: char,
        max_results: max,
      } as never);
      if (error) throw error;
      return (data ?? []) as DictEntry[];
    },
  });
}

const RECENT_KEY = "yu.recentSearches";
const RECENT_MAX = 12;

export function loadRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function pushRecentSearch(q: string): string[] {
  const trimmed = q.trim();
  if (!trimmed || typeof window === "undefined") return loadRecentSearches();
  const cur = loadRecentSearches().filter((s) => s !== trimmed);
  const next = [trimmed, ...cur].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function clearRecentSearches() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    /* ignore */
  }
}

export function useRecentSearches() {
  const [recents, setRecents] = useState<string[]>(() => loadRecentSearches());
  useEffect(() => {
    setRecents(loadRecentSearches());
  }, []);
  return {
    recents,
    push: (q: string) => setRecents(pushRecentSearch(q)),
    clear: () => {
      clearRecentSearches();
      setRecents([]);
    },
  };
}
