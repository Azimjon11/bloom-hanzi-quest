# Dictionary import

The dictionary is CC-CEDICT (CC BY-SA 4.0), ~125,000 Chinese–English entries.
It is loaded into the `dictionary_entries` and `dictionary_definitions` tables
and queried via the `search_dictionary(q text, max_results int)` SQL function.

## Re-importing

1. Download the latest CC-CEDICT:
   ```bash
   curl -sSL -o cedict.txt.gz \
     https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz
   gunzip -f cedict.txt.gz
   ```
2. Parse to TSV:
   ```bash
   python3 scripts/parse-cedict.py cedict.txt entries.tsv defs.tsv
   ```
3. Load into the database (needs a role with INSERT on the tables):
   ```sql
   \copy public.dictionary_entries (id, simplified, traditional, pinyin, pinyin_numeric, pinyin_search)
     FROM 'entries.tsv' WITH (FORMAT csv, DELIMITER E'\t');
   \copy public.dictionary_definitions (entry_id, position, definition)
     FROM 'defs.tsv' WITH (FORMAT csv, DELIMITER E'\t');
   SELECT setval('public.dictionary_entries_id_seq',
                 (SELECT max(id) FROM public.dictionary_entries));
   ```
