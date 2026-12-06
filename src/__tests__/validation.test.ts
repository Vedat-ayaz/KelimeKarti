import { Word } from '../domain/entities/Word';
import { isDuplicateWord, normalizeText, validateWord } from '../utils/validation';
const word: Word = {
  id: '1',
  term: 'Apple',
  translation: 'Elma',
  isLearned: false,
  correctCount: 0,
  wrongCount: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
};
describe('word validation', () => {
  it('rejects an empty term', () => expect(validateWord(' ', 'Elma').valid).toBe(false));
  it('rejects an empty translation', () => expect(validateWord('Apple', ' ').valid).toBe(false));
  it('accepts valid content', () => expect(validateWord('Apple', 'Elma').valid).toBe(true));
  it('rejects an over-long term', () =>
    expect(validateWord('a'.repeat(101), 'Elma').valid).toBe(false));
  it('finds duplicates case-insensitively', () =>
    expect(isDuplicateWord(' apple ', [word])).toBe(true));
  it('treats English capital I like lowercase i', () =>
    expect(isDuplicateWord('Item', [{ ...word, term: 'item' }])).toBe(true));
  it('folds Turkish dotless ı and keeps ASCII I', () => {
    expect(normalizeText('Iğdır')).toBe(normalizeText('ığdır'));
    expect(normalizeText('ISPARTA')).toBe('isparta');
  });
  it('matches Turkish dotted İ with i', () =>
    expect(normalizeText('İstanbul')).toBe(normalizeText('istanbul')));
});
