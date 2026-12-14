import fs from 'node:fs';
import path from 'node:path';

export interface Q { id: string; cat: string; q: string; a: string[] }
export interface QFile { category: string; questions: string[][] }

/** Stable id derived from the question text, so adding questions never reshuffles existing ids. */
export function hashId(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

const PERSON_Q = /^who\b|\bwhose\b|\b(?:what|which) (?:[\w-]+ ){0,3}(?:director|composer|author|poet|painter|sculptor|architect|playwright|mathematician|physicist|astronomer|scientist|writer|actor|actress|singer|saxophonist|trumpeter|sprinter|runner|footballer|player|emperor|king|general|chancellor|pharaoh|tsar|sultan|president|artist|chess player|professor|sitcom star|man|woman|person|comedian|musician|rapper|boxer|novelist|philosopher|economist|inventor|explorer|politician|senator|athlete|golfer|cyclist|skater|pitcher|quarterback|coach|chef|photographer|poet|journalist|dancer|pianist|guitarist|violinist|conductor|designer|filmmaker|screenwriter|lyricist|cartoonist|illustrator|biologist|chemist|engineer|astronaut|mogul|billionaire|anchor|host|executive|leader|queen|princess|prince|duke|pope)\b/i;

/** For "who"-style questions, a full name like "Ridley Scott" also accepts just "Scott". */
export function withSurnames(q: string, a: string[]): string[] {
  if (!PERSON_Q.test(q)) return a;
  const out = [...a];
  for (const ans of a) {
    const w = ans.split(' ');
    if (w.length < 2 || w.length > 4 || w.some((x) => !/^[A-Z][\p{L}'-]*\.?$/u.test(x)) || /^(St|Dr|Mr)\.?$/.test(w[0])) continue;
    const last = w[w.length - 1];
    if (/^([IVXL]+|Jr\.?|Great)$/.test(last) || w[0] === "The") continue;
    if (!out.some((o) => o.toLowerCase() === last.toLowerCase())) out.push(last);
  }
  return out;
}

export function loadBank(dir: string): Q[] {
  const out: Q[] = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const file = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as QFile;
    for (const [q, ...a] of file.questions) out.push({ id: hashId(q), cat: file.category, q, a: withSurnames(q, a) });
  }
  return out;
}
