import { hashId } from './bank';

/** Deterministic shuffled deck: the same (seed, n) always yields the same item, and n = 0..len-1 visits every item exactly once.
 *  The client keeps (seed, n), so nobody sees a repeat until the whole deck is used, and the server stays stateless. */
function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function deckIndex(len: number, seed: unknown, n: unknown): number {
  const sd = typeof seed === 'string' ? seed.slice(0, 40) : '';
  const rnd = mulberry32(parseInt(hashId(sd), 36) >>> 0);
  const idx = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const pos = Math.max(0, Math.floor(Number(n) || 0)) % len;
  return idx[pos];
}
