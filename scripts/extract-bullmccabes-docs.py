#!/usr/bin/env python3
"""Extract trivia questions from Drive doc snippets (list of {title, contentSnippet,...}) -> candidate list.
usage: bm_extract.py docs.json out.json"""
import json,re,sys,collections
docs=json.load(open(sys.argv[1]))
def clean(t):
    t=t.replace("\\\\","\x00"); t=re.sub(r"\\(.)",r"\1",t).replace("\x00","\\")
    t=re.sub(r"\*\*|__","",t); t=re.sub(r"(?<!\w)\*(?=\S)|(?<=\S)\*(?!\w)","",t)
    t=t.replace("\u00a0"," ").replace("’","'").replace("‘","'").replace("“",'"').replace("”",'"')
    return t
MARK=re.compile(r"^\s*(?:(Q)\s*(\d+)|(G)\s*(\d*)|(BACKUPS?|Backup)|(\d{1,2}))\s*[:\.\)]\s*(.*)$",re.S)
ANS=re.compile(r"^\s*A\s*\d*\s*[:\.\)]\s*(.*)$",re.S)
DONE={"Trivia May 23 2012","Trivia July 25 2012","Trivia October 17 2012","Trivia November 28 2012","Trivia January 2 2013","Trivia February 27 2013"}
BAD=re.compile(r"this week|last week|last month|this month|today|tonight|recently|currently|this year|upcoming|new film|as of |tomorrow|yesterday|\bnow\b|Durham|Raleigh|Triangle|Chapel Hill|\bCary\b|Bull McCabe|early voting|announced|this weekend|at the moment|most recent|latest|just (won|released)|\bcurrent\b|\bso far\b|\bUNC\b|Tar Heel|\bNC State\b|"
 r"pictured|picture|photograph|photo\b|\bshown\b|\bclip\b|audio|listen|click|\bimage\b|this (painting|map|poster|logo)|\bmap\b|\bfont\b|"
 r"above (two|three|four|five|six|answers)|four answers|these answers|previous answers|round [123]|\bin common\b|"
 r"for (one|two|three) points?|1 pt|1 point|each correct|name (the )?(two|three|four|five|six|seven|eight|nine|ten|all)\b|\bboth\b|true or false|\bwhich of these\b",re.I)
def alts(ans,q):
    a=re.sub(r"\s+"," ",ans).strip().strip("\"").rstrip(".").strip()
    if re.search(r"\d\s*(pt|point)|1 point|each\)|\[\d",a,re.I) or len(a)>80: return None
    out=[]; main=re.sub(r"\s*\(.*$","",a).strip().rstrip(".")
    if not main: return None
    for part in re.split(r"\s+or\s+|/",main) if len(main)<50 and not re.search(r"\band\b.*\bor\b",main) else [main]:
        part=part.strip()
        if part and part not in out: out.append(part)
    if len(out)>1 and out[0] != main: out.insert(0,main)
    for pm in re.findall(r"\(([^)]*)\)",a):
        pm=re.sub(r",?\s*but not.*$","",pm,flags=re.I).strip()
        rm=re.fullmatch(r"(\d{1,4})\s*[-–]\s*(\d{1,4})",pm)
        if rm and re.search(r"\bwithin\b",q,re.I):
            lo,hi=int(rm.group(1)),int(rm.group(2))
            if hi-lo<=60: out+=[str(n) for n in range(lo,hi+1)]
            continue
        m2=re.match(r"(?:accept|also accept|or|aka|a\.k\.a\.?|also|accept either)\s*(.*)",pm,re.I)
        if m2: out+=[x.strip() for x in re.split(r",|\bor\b",m2.group(1)) if len(x.strip())>3 or x.strip().isdigit()]
        elif len(pm)<28 and not re.search(r"anything|similar|must|only|point|pronounced|\b(was|is|the|which|actually)\b|second|third|etc|spelled",pm,re.I) and "," not in pm: out.append(pm)
    if len(re.split(r"\s+and\s+|,",main))>2 and re.search(r"\bname\b|\blist\b",q,re.I): return None
    out=[x for x in out if x and x.lower() not in("similar","anything","either")]
    return list(dict.fromkeys(out)) or None
rows=[]
for d in docs:
    title=d["title"]; snip=d.get("contentSnippet") or ""
    if not title.startswith("Trivia") or "Rules" in title or "answer" in title.lower() or not snip: continue
    t=clean(snip); cut=len(t)-80
    paras=[p for p in re.split(r"\n\s*\n",t)]
    # strip qualifiers
    rnd=1; i=0; year=int((re.search(r"(20\d\d)",title) or [0,"2009"])[1]) if re.search(r"20\d\d",title) else 0
    pos=0
    while i<len(paras):
        p=paras[i].strip()
        mr=re.match(r"^(?:round|ROUND)\s*(\d)",p)
        if mr: rnd=int(mr.group(1))
        if re.match(r"^-{3,}$",p): i+=1; continue
        m=MARK.match(p) if not ANS.match(p) else None
        if m and not re.match(r"^(?:round|ROUND)",p):
            kind="Q" if m.group(1) else "G" if (m.group(3) or m.group(5)) else "N"
            num=m.group(2) or m.group(4) or m.group(6)
            qtext=[m.group(7)]; j=i+1; ans=None
            while j<len(paras) and j<i+14:
                pj=paras[j].strip()
                ma=ANS.match(pj)
                if ma: ans=ma.group(1); break
                if MARK.match(pj) and not pj.startswith(("(")) and re.match(r"^\s*(Q\s*\d+|\d{1,2}\s*[\.\)]|G\d*\s*:)",pj): break
                qtext.append(pj); j+=1
            if ans is not None and sum(len(x) for x in paras[:j+1])<cut-10:
                q=" ".join(" ".join(qtext).split())
                q=re.sub(r"\s*\\?\[\d(?:-\d)?\]\s*","",q)
                rows.append((title,rnd,kind,num,q,ans.split("\n")[0].strip() if not re.search(r"\n",ans.strip()) else ans.strip().split("\n")[0]))
                i=j+1; continue
        i+=1
print(len(rows),"raw rows from",len({r[0] for r in rows}),"docs")
cand=[];seen=set();seenans=set();why=collections.Counter()
for title,rnd,kind,num,q,a in rows:
    if title in DONE: why["done"]+=1; continue
    yr=int(re.search(r"(20\d\d)",title).group(1)) if re.search(r"20\d\d",title) else 0
    if kind=="Q" and rnd==1 and num in("3","10") and yr>=2011: why["R1q3/10"]+=1; continue
    if rnd==3 and num=="10": why["R3q10"]+=1; continue
    if rnd==2 and not (q.rstrip().endswith("?") and len(q)>45): why["R2bare"]+=1; continue
    if BAD.search(q): why["bad"]+=1; continue
    q=re.sub(r"\s*\(?\s*sponsored by.*$","",q,flags=re.I|re.S).strip()
    q=re.sub(r"(?<=\w)\"(?=\w)","'",q)
    if len(q)<30: why["short"]+=1; continue
    al=alts(a,q)
    if not al: why["ans"]+=1; continue
    k=re.sub(r"\W+","",q.lower())
    if k in seen: why["dupe"]+=1; continue
    ak=re.sub(r"\W+","",al[0].lower())
    if kind=="G" and ak in seenans: why["dupe-g"]+=1; continue
    if re.search(r"(^|\W)"+re.escape(al[0].lower())+r"(\W|$)",q.lower()) and len(al[0])>3: why["leak"]+=1; continue
    seen.add(k)
    if kind=="G": seenans.add(ak)
    cand.append([q,*al,title])
print(len(cand),why.most_common(12))
json.dump(cand,open(sys.argv[2],"w"),ensure_ascii=False)
