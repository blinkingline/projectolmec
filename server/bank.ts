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

export function loadBank(dir: string): Q[] {
  const out: Q[] = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const file = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as QFile;
    for (const [q, ...a] of file.questions) out.push({ id: hashId(q), cat: file.category, q, a });
  }
  return out;
}
