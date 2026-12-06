import { loadPack, PACKS } from '../data/wordPacks';
import { LIMITS } from '../constants/limits';

describe('word packs', () => {
  it.each(PACKS.map((pack) => pack.level))('%s has valid, unique entries', (level) => {
    const words = loadPack(level);
    expect(words.length).toBeGreaterThan(500);
    const seen = new Set<string>();
    for (const { term, translation } of words) {
      expect(term.trim()).not.toBe('');
      expect(translation.trim()).not.toBe('');
      expect(term.length).toBeLessThanOrEqual(LIMITS.termLength);
      expect(translation.length).toBeLessThanOrEqual(LIMITS.translationLength);
      expect(seen.has(term.toLowerCase())).toBe(false);
      seen.add(term.toLowerCase());
    }
  });
});
