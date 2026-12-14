import { describe, it, expect } from 'vitest';
import path from 'node:path';
import fs from 'node:fs';
import { loadBank } from './bank';
import { isCorrect } from './match';
import { deckIndex } from './deck';

const root = path.resolve(__dirname, '..');
const bank = loadBank(path.join(root, 'data/questions'));

describe('question bank', () => {
  it('is non-empty and well-formed', () => {
    expect(bank.length).toBeGreaterThan(0);
    for (const q of bank) {
      expect(q.q.trim().length, q.q).toBeGreaterThan(10);
      expect(q.a.length, q.q).toBeGreaterThan(0);
      for (const a of q.a) expect(a.trim(), q.q).not.toBe('');
    }
  });
  it('has no duplicate ids or question texts', () => {
    const ids = new Set<string>(), texts = new Set<string>();
    for (const q of bank) {
      expect(ids.has(q.id), `dup id: ${q.q}`).toBe(false);
      expect(texts.has(q.q.toLowerCase()), `dup text: ${q.q}`).toBe(false);
      ids.add(q.id); texts.add(q.q.toLowerCase());
    }
  });
  it('does not leak its answer inside the question', () => {
    for (const q of bank) {
      const text = ` ${q.q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `;
      const a = q.a[0].toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
      if (/(came|published|came out|was) (first|next)\b|came next|^Complete this analogy/i.test(q.q)) continue; // multiple-choice style: options are in the question
      if (a.length > 3) expect(text.includes(` ${a} `), `answer in question: ${q.q}`).toBe(false);
    }
  });
  it('has advice', () => {
    const advice = JSON.parse(fs.readFileSync(path.join(root, 'data/advice.json'), 'utf8'));
    expect(advice.length).toBeGreaterThan(10);
  });
});

describe('surnames', () => {
  it('accepts a surname alone for who-questions', () => {
    const q = bank.find((x) => x.q.includes('Blade Runner'))!;
    expect(isCorrect('Scott', q.a)).toBe(true);
    expect(isCorrect('ridley scott', q.a)).toBe(true);
    expect(isCorrect('Ridley', q.a)).toBe(false);
  });
});

describe('answer matching', () => {
  it('ignores case, articles, accents and punctuation', () => {
    expect(isCorrect('the TIGRIS', ['Tigris'])).toBe(true);
    expect(isCorrect('Zloty', ['Złoty'])).toBe(true);
    expect(isCorrect('Nur Sultan', ['Nur-Sultan'])).toBe(true);
  });
  it('tolerates typos in longer answers only', () => {
    expect(isCorrect('Ouagadougo', ['Ouagadougou'])).toBe(true);
    expect(isCorrect('Iraq', ['Iran'])).toBe(false);
  });
  it('requires exact numbers', () => {
    expect(isCorrect('391', ['391'])).toBe(true);
    expect(isCorrect('392', ['391'])).toBe(false);
    expect(isCorrect('', ['391'])).toBe(false);
  });
});

describe('no-repeat deck', () => {
  it('visits every item exactly once per seed, in a seed-dependent order', () => {
    const len = bank.length;
    const a = Array.from({ length: len }, (_, n) => deckIndex(len, 'abc', n));
    expect(new Set(a).size).toBe(len);
    const b = Array.from({ length: len }, (_, n) => deckIndex(len, 'xyz', n));
    expect(new Set(b).size).toBe(len);
    expect(a.join()).not.toBe(b.join());
    expect(deckIndex(len, 'abc', len)).toBe(a[0]); // wraps
  });
});
