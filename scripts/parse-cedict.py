#!/usr/bin/env python3
"""Parse CC-CEDICT into TSV files for bulk import."""
import re, sys, csv

VOWELS = {
    'a': 'aāáǎà', 'e': 'eēéěè', 'i': 'iīíǐì',
    'o': 'oōóǒò', 'u': 'uūúǔù', 'v': 'üǖǘǚǜ',
    'A': 'AĀÁǍÀ', 'E': 'EĒÉĚÈ', 'I': 'IĪÍǏÌ',
    'O': 'OŌÓǑÒ', 'U': 'UŪÚǓÙ',
}

def apply_tone(syl):
    """Convert 'ni3' -> 'nǐ'. Returns (with_marks, plain_no_tone)."""
    m = re.match(r'^([a-zA-ZüÜ:]+)([1-5])?$', syl)
    if not m:
        return syl, re.sub(r'[0-9]', '', syl).lower().replace('u:', 'v').replace('ü','v')
    base, tone = m.group(1), m.group(2)
    base = base.replace('u:', 'ü').replace('U:', 'Ü')
    plain_no_tone = base.lower().replace('ü', 'v')
    if not tone or tone == '5':
        return base, plain_no_tone
    tone = int(tone)
    # Placement rule: a/e first; ou->o; else last vowel
    lower = base.lower()
    if 'a' in lower:
        idx = lower.index('a')
    elif 'e' in lower:
        idx = lower.index('e')
    elif 'ou' in lower:
        idx = lower.index('o')
    else:
        idx = -1
        for i, ch in enumerate(base):
            if ch.lower() in 'aeiouü':
                idx = i
        if idx < 0:
            return base, plain_no_tone
    ch = base[idx]
    key = 'v' if ch in 'üÜ' else ch
    table = VOWELS.get(key)
    if not table:
        return base, plain_no_tone
    marked = table[tone]
    return base[:idx] + marked + base[idx+1:], plain_no_tone

LINE_RE = re.compile(r'^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+/(.+)/\s*$')

def parse_line(line):
    m = LINE_RE.match(line)
    if not m: return None
    trad, simp, pinyin_raw, defs = m.groups()
    syls = pinyin_raw.split()
    marks, plains = [], []
    for s in syls:
        mk, pl = apply_tone(s)
        marks.append(mk); plains.append(pl)
    pinyin_display = ' '.join(marks)
    pinyin_search = ''.join(plains).lower()
    pinyin_search = re.sub(r'[^a-z]', '', pinyin_search)
    definitions = [d for d in defs.split('/') if d]
    return simp, trad, pinyin_display, pinyin_raw, pinyin_search, definitions

def main():
    src = sys.argv[1]
    entries_out = sys.argv[2]
    defs_out = sys.argv[3]
    entry_id = 0
    with open(src, encoding='utf-8') as f, \
         open(entries_out, 'w', encoding='utf-8', newline='') as ef, \
         open(defs_out, 'w', encoding='utf-8', newline='') as df:
        ew = csv.writer(ef, delimiter='\t', quoting=csv.QUOTE_MINIMAL, lineterminator='\n')
        dw = csv.writer(df, delimiter='\t', quoting=csv.QUOTE_MINIMAL, lineterminator='\n')
        for line in f:
            if line.startswith('#') or not line.strip(): continue
            parsed = parse_line(line.rstrip())
            if not parsed: continue
            simp, trad, pinyin, pinyin_num, pinyin_search, defs = parsed
            entry_id += 1
            ew.writerow([entry_id, simp, trad, pinyin, pinyin_num, pinyin_search])
            for i, d in enumerate(defs):
                dw.writerow([entry_id, i, d])
    print(f"Parsed {entry_id} entries")

if __name__ == '__main__':
    main()
