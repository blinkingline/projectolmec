#!/usr/bin/env python3
"""Importer: "Round 3.txt" (match-day dump) -> data/questions/ll-<category>.json.
Handles three layouts: one-line "N. CAT - question   ANSWER", "Correct Answer:" blocks, and
question line followed by an ALL-CAPS answer line. The leading "N. CATEGORY - " is stripped (the category
becomes the file's category instead).
Skipped: anything needing an image/audio/map/photo, CURR EVENTS (dated), and multi-part answers."""
import json, os, re, sys, collections
SRC = sys.argv[1] if len(sys.argv) > 1 else "Round 3.txt"
L = open(SRC, encoding="utf-8-sig").read().replace("\r", "").split("\n")

CATS = {"AMER HIST": "American History", "WORLD HIST": "World History", "ART": "Art", "BUS/ECON": "Business & Economics",
 "CLASS MUSIC": "Classical Music", "FILM": "Film", "FOOD/DRINK": "Food & Drink", "GAMES/SPORT": "Games & Sports",
 "GEOGRAPHY": "Geography", "LANGUAGE": "Language", "LIFESTYLE": "Lifestyle", "LITERATURE": "Literature",
 "MATH": "Math", "POP MUSIC": "Pop Music", "SCIENCE": "Science", "TELEVISION": "Television", "THEATRE": "Theatre"}
VISUAL = re.compile(r"click here|\bimage\b|\baudio\b|\bclip\b|photograph|\bphoto\b|pictured|this (painting|picture|map|poster|screenshot|man|woman|person|building|logo|symbol|diagram|drawing)|"
                    r"\bmap\b|screenshot|\bposter\b|who painted this|identify this|name this (man|woman|person|surgeon|actor|actress)|misspelled|\bshown\b|depicted|highlighted|in this (image|photo)|this is a|\bcover of\b", re.I)
MULTI = re.compile(r"\bname (the )?(two|three|four|five|six|seven|eight|nine|ten|all)\b|\bboth\b|\bname all\b|\bidentify (the )?(two|three|four|five)\b|\bfor (one|two|three) points?\b", re.I)
SMALL = {"a","an","the","of","and","in","on","at","to","for","by","de","van","von","la","le","or","vs"}
def pretty(a):
    a = a.strip().strip(".")
    if a != a.upper(): return a
    out = []
    for i, w in enumerate(a.split()):
        if re.search(r"[A-Z]\.[A-Z]", w) or (len(w) <= 4 and not re.search(r"[AEIOUY]", w)) or w in ("USA","UK","USSR","NASA","FBI","CIA","NATO","NBA","NFL","MLB","NHL","TV","DNA","AOL","NYC","UN","UCLA","USC","MIT","ABBA","AC/DC","R.E.M."):
            out.append(w); continue
        lw = w.lower()
        if i > 0 and lw in SMALL: out.append(lw); continue
        out.append(re.sub(r"(^|[-'(/])([a-z])", lambda m: m.group(1) + m.group(2).upper(), lw) if not re.match(r"^[a-z]+'s$", lw) else lw.capitalize())
    return " ".join(out)
def expand(ans):
    alts = []
    for part in re.split(r"\s*,\s*|\s+/\s+|\s+OR\s+", ans):
        part = part.strip()
        if part: alts.append(part)
    return alts
TEXT_FIXES = [("Sever Years", "Seven Years"), ("asteroid military installation", "nearby military installation"),
 ("Filli in the blank", "Fill in the blank"), ("A photovoltaic power stations is", "A photovoltaic power station is"), ("Who the only person", "Who is the only person")]
DROP = ["Owl City", "Committee on Appropriations", "current leader of the United Kingdom",
 "Zdeno Chara", "only city to be the home to two NBA", "Kourtney Kardashian", "for over ten years, has held the world record",
 "top-grossing animated film of all time", "eip = ?", "Euler's Identity"]
ANSWER_FIX = {"Walk": ["Walk", "Random Walk"], "The Four Horsement": ["The Four Horsemen", "Four Horsemen"], "a bug's life": ["A Bug's Life"],
 "Fort Mchenry": ["Fort McHenry", "Fort M'Henry"], "Mcdonalds": ["McDonald's", "McDonalds"], "Alexander Mccall Smith": ["Alexander McCall Smith", "McCall Smith"],
 "M*a*s*h": ["M*A*S*H", "MASH"], "That 70S Show": ["That '70s Show", "That 70s Show"], "Scsi": ["SCSI"], "Tass": ["TASS"],
 "MR. Fantastic": ["Mr. Fantastic", "Reed Richards"], "Musée Dorsay": ["Musée d'Orsay", "Musee d'Orsay", "Orsay"],
 "Actors's Equity Association": ["Actors' Equity Association", "Actors Equity", "Equity"], "Al Hirshfeld": ["Al Hirschfeld", "Hirschfeld"],
 "HRH Prince Henry of Wales": ["Prince Harry", "Prince Henry of Wales", "Prince Henry", "Harry"], "(Children'S) Hospital": ["Children's Hospital", "Great Ormond Street Hospital", "Hospital"],
 "b2 - 4ac": ["b^2 - 4ac", "b² - 4ac", "b2 - 4ac"], "18": ["18", "XVIII", "Louis XVIII"], "1/X": ["1/x"],
 "Dame Edna Everage": ["Dame Edna Everage", "Dame Edna", "Edna Everage"], "Mitral": ["Mitral Valve", "Mitral", "Bicuspid Valve"]}
START = re.compile(r"^\s*(?:\d+\.\s*)?(?:([A-Z][A-Z/ ]{2,14}?) - )?(\S.*)$")
items = collections.defaultdict(list); seen = set(); skipped = collections.Counter()
i = 0
while i < len(L):
    s = L[i].strip()
    m = re.match(r"^(\d+)\.\s*(?:([A-Z][A-Z/ ]{1,14}?) - )?(\S.*)$", s) or re.match(r"^()([A-Z][A-Z/ ]{1,14}?) - (\S.*)$", s)
    if not m or s.startswith("Correct Answer") or s.startswith("Your Answer"):
        i += 1; continue
    cat, text = m.group(2), m.group(3)
    ans = None
    parts = re.split(r"\s{3,}", text.strip())
    if len(parts) >= 2 and parts[-1].strip():
        text, ans = " ".join(parts[:-1]), parts[-1]
    else:
        j = i + 1
        while j < len(L) and not L[j].strip(): j += 1
        if j < len(L):
            nxt = L[j].strip()
            if nxt.startswith("Correct Answer:"): ans = nxt.split(":", 1)[1].strip()
            elif re.match(r"^[A-Z0-9 ,.'\-/()&:?!\"]+$", nxt) and not re.match(r"^\d+\.", nxt) and not re.match(r"^[A-Z/ ]+ - ", nxt): ans = nxt
    i += 1
    text = text.strip(); 
    if not ans or not ans.strip(): skipped["noanswer"] += 1; continue
    if cat is None:
        mm = re.match(r"^([A-Z][A-Z/ ]{1,14}?) - (.*)$", text)
        if mm: cat, text = mm.group(1), mm.group(2)
    if cat == "CURR EVENTS": skipped["curr"] += 1; continue
    if VISUAL.search(text): skipped["visual"] += 1; continue
    if MULTI.search(text): skipped["multi"] += 1; continue
    alts = expand(ans)
    if len(alts) > 1 and not re.search(r"\bany\b|\bone of\b|\bgive\b", text, re.I): skipped["multi"] += 1; continue
    ym = re.fullmatch(r"(\d{4})\s*-\s*(\d{4})", ans.strip())
    if ym: alts = [str(n) for n in range(int(ym.group(1)), int(ym.group(2)) + 1)]
    if text.startswith("LIFESTYL.E - "): text = text[len("LIFESTYL.E - "):]
    text = re.sub(r"(\w)\?s\b", r"\1's", text)
    text = re.sub(r'(?<=\w)"(?=\w)', "'", text)
    for a, b in TEXT_FIXES: text = text.replace(a, b)
    if re.search(r"<[^>]+>|[A-Za-z]\?[A-Za-z]|[A-Za-z]\?\?", text): skipped["garbled"] += 1; continue
    if any(d in text for d in DROP): skipped["dated"] += 1; continue
    if len(text) < 25 or text.lower() in seen: skipped["short/dupe"] += 1; continue
    seen.add(text.lower())
    pa = []
    for a in alts:
        for b in (a.split("/") if "/" in a else [a]):
            pm = re.fullmatch(r"(.+?)\s*\((.+)\)", b.strip())
            for c in ([pm.group(1), pm.group(2), pm.group(1) + " " + pm.group(2)] if pm else [b]):
                c = c.strip()
                if c: pa.append(c if re.fullmatch(r"\d+", c) else pretty(c))
    fix = ANSWER_FIX.get(pa[0])
    if fix: pa = fix + [x for x in pa if x not in fix]
    pa = list(dict.fromkeys(pa))
    items[CATS.get(cat, "Learned League")].append([text, *pa])
os.makedirs("data/questions", exist_ok=True)
tot = 0
for cat, qs in sorted(items.items()):
    slug = re.sub(r"[^a-z]+", "-", cat.lower()).strip("-")
    json.dump({"category": cat, "questions": qs}, open(f"data/questions/ll-{slug}.json", "w"), ensure_ascii=False, indent=0)
    tot += len(qs); print(cat, len(qs))
print("total", tot, dict(skipped))
