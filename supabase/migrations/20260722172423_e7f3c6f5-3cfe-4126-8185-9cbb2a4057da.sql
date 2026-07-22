
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Normalized dictionary schema
CREATE TABLE public.dictionary_entries (
  id BIGSERIAL PRIMARY KEY,
  simplified TEXT NOT NULL,
  traditional TEXT NOT NULL,
  pinyin TEXT NOT NULL,                 -- tone marks, spaced e.g. "nǐ hǎo"
  pinyin_numeric TEXT NOT NULL,         -- original numeric e.g. "ni3 hao3"
  pinyin_search TEXT NOT NULL,          -- no tones, no spaces, lowercase e.g. "nihao"
  hsk SMALLINT,
  frequency INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.dictionary_definitions (
  id BIGSERIAL PRIMARY KEY,
  entry_id BIGINT NOT NULL REFERENCES public.dictionary_entries(id) ON DELETE CASCADE,
  position SMALLINT NOT NULL DEFAULT 0,
  definition TEXT NOT NULL
);

-- Fast lookup indexes
CREATE INDEX idx_entries_simplified ON public.dictionary_entries (simplified);
CREATE INDEX idx_entries_traditional ON public.dictionary_entries (traditional);
CREATE INDEX idx_entries_pinyin_search ON public.dictionary_entries (pinyin_search text_pattern_ops);
CREATE INDEX idx_entries_simplified_trgm ON public.dictionary_entries USING gin (simplified gin_trgm_ops);
CREATE INDEX idx_entries_pinyin_search_trgm ON public.dictionary_entries USING gin (pinyin_search gin_trgm_ops);
CREATE INDEX idx_defs_entry ON public.dictionary_definitions (entry_id);
CREATE INDEX idx_defs_trgm ON public.dictionary_definitions USING gin (definition gin_trgm_ops);

-- Grants + RLS (public read-only reference data)
GRANT SELECT ON public.dictionary_entries TO anon, authenticated;
GRANT SELECT ON public.dictionary_definitions TO anon, authenticated;
GRANT ALL ON public.dictionary_entries TO service_role;
GRANT ALL ON public.dictionary_definitions TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.dictionary_entries_id_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.dictionary_definitions_id_seq TO service_role;

ALTER TABLE public.dictionary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dictionary_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dictionary entries are readable by everyone"
  ON public.dictionary_entries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Dictionary definitions are readable by everyone"
  ON public.dictionary_definitions FOR SELECT TO anon, authenticated USING (true);

-- Ranked search RPC
CREATE OR REPLACE FUNCTION public.search_dictionary(q TEXT, max_results INT DEFAULT 30)
RETURNS TABLE (
  id BIGINT,
  simplified TEXT,
  traditional TEXT,
  pinyin TEXT,
  pinyin_search TEXT,
  hsk SMALLINT,
  definitions TEXT[],
  rank INT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  qs TEXT := lower(regexp_replace(coalesce(q,''), '\s+', '', 'g'));
BEGIN
  IF length(qs) = 0 THEN
    RETURN;
  END IF;

  RETURN QUERY
  WITH matches AS (
    -- Chinese exact
    SELECT e.id, 1 AS rank
    FROM public.dictionary_entries e
    WHERE e.simplified = q OR e.traditional = q
    UNION
    -- Pinyin exact (no tones, no spaces)
    SELECT e.id, 2
    FROM public.dictionary_entries e
    WHERE e.pinyin_search = qs
    UNION
    -- Chinese prefix
    SELECT e.id, 3
    FROM public.dictionary_entries e
    WHERE e.simplified LIKE q || '%' OR e.traditional LIKE q || '%'
    UNION
    -- Pinyin prefix
    SELECT e.id, 4
    FROM public.dictionary_entries e
    WHERE e.pinyin_search LIKE qs || '%'
    UNION
    -- Chinese contains
    SELECT e.id, 5
    FROM public.dictionary_entries e
    WHERE e.simplified LIKE '%' || q || '%' OR e.traditional LIKE '%' || q || '%'
    UNION
    -- Definition ILIKE
    SELECT d.entry_id, 6
    FROM public.dictionary_definitions d
    WHERE d.definition ILIKE '%' || q || '%'
  ),
  best AS (
    SELECT m.id, MIN(m.rank) AS rank
    FROM matches m
    GROUP BY m.id
  )
  SELECT
    e.id, e.simplified, e.traditional, e.pinyin, e.pinyin_search, e.hsk,
    (SELECT array_agg(d.definition ORDER BY d.position) FROM public.dictionary_definitions d WHERE d.entry_id = e.id),
    b.rank
  FROM best b
  JOIN public.dictionary_entries e ON e.id = b.id
  ORDER BY b.rank ASC, length(e.simplified) ASC, e.simplified ASC
  LIMIT max_results;
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_dictionary(TEXT, INT) TO anon, authenticated;
