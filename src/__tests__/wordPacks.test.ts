import { LIMITS } from '../constants/limits';
import { loadPack, PACKS } from '../data/wordPacks';
import { PACK_LANGUAGES } from '../i18n/languages';

describe('word packs', () => {
  it.each(PACKS.map((pack) => pack.level))('%s has valid, unique entries', (level) => {
    const words = loadPack(level, 'tr');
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

  it.each(PACK_LANGUAGES)('%s covers almost every word of every level', (language) => {
    for (const { level } of PACKS) {
      const base = loadPack(level, 'tr').length;
      expect(loadPack(level, language).length).toBeGreaterThan(base * 0.97);
    }
  });
});
