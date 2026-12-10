"""Lists Portuguese words that remain in the English prose after translate.py
(descriptions, hints, objectives, feedback and code comments)."""
import collections
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / "dist" / "code-i18n"
sys.stdout.reconfigure(encoding="utf-8")

lits = json.loads((HERE / "literals_en.json").read_text(encoding="utf-8"))
names = json.loads((HERE / "names_en.json").read_text(encoding="utf-8"))["global"]
words = lambda s: set(re.findall(r"[A-Za-zÀ-ÿ]{3,}", s))
pt_words, en_words = set(), set()
for pt, en in list(lits["exact"].items()) + list(lits["fstrings"].items()):
    pt_words |= {w.lower() for w in words(pt)}
    en_words |= {w.lower() for w in words(en)}
for pt, en in names.items():
    pt_words |= {w.lower() for w in re.split(r"_|(?<=[a-z])(?=[A-Z])", pt) if len(w) >= 3}
    en_words |= {w.lower() for w in re.split(r"_|(?<=[a-z])(?=[A-Z])", en) if len(w) >= 3}
vocab = pt_words - en_words - {"media", "motor", "ram", "core", "lia", "vicente", "benedito", "ofélia", "são", "paulo", "atlas", "smith", "ana"}
pat = re.compile(r"(?<![\w])(" + "|".join(sorted(map(re.escape, vocab), key=len, reverse=True)) + r")(?![\w])", re.I)

en = json.loads((WORK / "en.json").read_text(encoding="utf-8"))
hits = collections.defaultdict(list)


def scan(where, text):
    for m in pat.finditer(text or ""):
        hits[where].append(text[max(0, m.start() - 45): m.end() + 35].replace("\n", " "))


for cid, e in en["challenges"].items():
    for k, v in e["_texts"].items():
        for i, s in enumerate(v if isinstance(v, list) else [v]):
            scan(f"{cid}:{k}", s)
    for k, v in (e.get("checkFeedback") or {}).items():
        if isinstance(v, dict):
            scan(f"{cid}:feedback", v["en"])
    for f in ("starterCode", "solution"):
        for line in (e.get(f) or "").split("\n"):
            if "#" in line:
                scan(f"{cid}:{f}#", line[line.index("#"):])
for bid, b in en["bosses"].items():
    for i, a in enumerate(b["_texts"]["acts"]):
        for k in ("narrative",):
            scan(f"{bid}#{i}:{k}", a[k])
        for s in a["objectives"]:
            scan(f"{bid}#{i}:objective", s)
        for s in a["hints"]:
            scan(f"{bid}#{i}:hint", s)
    for i, a in enumerate(b["acts"]):
        scan(f"{bid}#{i}:starter#", a["starterHint"])

print(len(hits), "fields with Portuguese words")
for where, found in hits.items():
    for snippet in dict.fromkeys(found):
        print(f"{where} | {snippet}")
