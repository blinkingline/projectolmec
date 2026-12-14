/** Forgiving answer matching: case/accent/punctuation-insensitive, leading articles ignored, small typos tolerated on longer text answers. */
export function norm(s: string): string {
  return s
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[łøđß]|æ|œ/g, (c) => ({ 'ł': 'l', 'ø': 'o', 'đ': 'd', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe' } as Record<string, string>)[c])
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const stripArticle = (s: string) => s.replace(/^(the|a|an)\s+/, '');

export function lev(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

export function isCorrect(guess: string, answers: string[]): boolean {
  const g = stripArticle(norm(guess));
  if (!g) return false;
  for (const a of answers) {
    const n = stripArticle(norm(a));
    if (!n) continue;
    if (g === n || g.replace(/ /g, '') === n.replace(/ /g, '')) return true;
    if (/\d/.test(n)) continue; // numbers must match exactly
    const tol = n.length >= 12 ? 2 : n.length >= 6 ? 1 : 0;
    if (tol && lev(g, n) <= tol) return true;
  }
  return false;
}
