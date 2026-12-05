"""Export a compact lookup from the Hồ Ngọc Đức dictionary SQLite mirror."""

import json
import re
import sqlite3
import sys
from collections import defaultdict
from pathlib import Path


def glosses(text):
    for line in text.splitlines()[1:]:
        if not line.startswith("-"):
            continue
        content = re.sub(r"^\s*\{[^}]*\}\s*", "", line[1:].strip())
        for phrase in re.split(r"[,;]", content):
            phrase = phrase.strip(" .…")
            if re.fullmatch(r"[a-zA-ZÀ-ỹĐđ -]{2,54}", phrase) and len(phrase.split()) <= 8:
                yield phrase


source = Path(sys.argv[1]).resolve()
output = Path(sys.argv[2])
with sqlite3.connect(source.as_uri() + "?mode=ro", uri=True) as db:
    rows = db.execute("""
        SELECT word, meaning_text, sources.name
        FROM words
        JOIN meanings ON words.id = meanings.word_id
        JOIN sources ON meanings.source_id = sources.id
    """).fetchall()

reverse = defaultdict(list)
for vietnamese, text, name in rows:
    if name != "VietDuc" or len(vietnamese.split()) > 6:
        continue
    for line in text.splitlines()[1:]:
        german = re.sub(r"^\s*\[[^\]]*\]\s*", "", line.removeprefix("- "))
        for word in german.split(","):
            word = word.strip()
            if re.fullmatch(r"[A-Za-zÄÖÜäöüß -]{2,45}", word):
                reverse[word].append(vietnamese)

lexicon = {}
for word, text, name in rows:
    if name != "DucViet" or not re.fullmatch(r"[A-Za-zÄÖÜäöüß -]{2,45}", word):
        continue
    header = text.splitlines()[0].removeprefix("@").split(" (")[0].strip()
    article_match = re.fullmatch(r"(der|die|das) " + re.escape(word), header)
    if header != word and not article_match:
        continue
    article = article_match[1] if article_match else ""
    candidates = list(dict.fromkeys(glosses(text)))
    agreed = [term for term in candidates if term in reverse.get(word, ())]
    if agreed:
        meanings = agreed[:2]
    elif 1 <= len(candidates) <= 4:
        meanings = candidates[:2]
    else:
        continue
    if word not in lexicon or (article and not lexicon[word][1]):
        lexicon[word] = ["; ".join(meanings), article]

output.write_text(json.dumps(lexicon, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(lexicon)} entries")
