import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIMITS } from '../constants/limits';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { wordStorage } from '../data/storage/wordStorage';
import { Word } from '../domain/entities/Word';

const word: Word = {
  id: '1',
  term: 'Apple',
  translation: 'Elma',
  isLearned: false,
  correctCount: 0,
  wrongCount: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('wordStorage', () => {
  beforeEach(async () => AsyncStorage.clear());

  it('keeps valid words when one record is malformed and backs up the raw data', async () => {
    const raw = JSON.stringify([word, { id: '2' }]);
    await AsyncStorage.setItem(STORAGE_KEYS.words, raw);
    expect(await wordStorage.read()).toEqual([word]);
    expect(await AsyncStorage.getItem(STORAGE_KEYS.wordsBackup)).toBe(raw);
  });

  it('backs up unparsable data before returning an empty list', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.words, '{bad');
    expect(await wordStorage.read()).toEqual([]);
    expect(await AsyncStorage.getItem(STORAGE_KEYS.wordsBackup)).toBe('{bad');
  });

  it('does not create a backup for healthy data', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.words, JSON.stringify([word]));
    await wordStorage.read();
    expect(await AsyncStorage.getItem(STORAGE_KEYS.wordsBackup)).toBeNull();
  });

  it('drops unknown fields and prototype keys', async () => {
    const raw =
      '[{"id":"1","term":"Apple","translation":"Elma","isLearned":false,"correctCount":0,"wrongCount":0,"createdAt":"x","__proto__":{"admin":true},"extra":1}]';
    await AsyncStorage.setItem(STORAGE_KEYS.words, raw);
    const [read] = await wordStorage.read();
    expect(Object.keys(read!).sort()).toEqual([
      'correctCount',
      'createdAt',
      'id',
      'isLearned',
      'term',
      'translation',
      'wrongCount',
    ]);
    expect(({} as Record<string, unknown>).admin).toBeUndefined();
  });

  it('rejects negative counts, oversized text and duplicate ids', async () => {
    const records = [
      { ...word, correctCount: -1 },
      { ...word, id: '2', term: 'x'.repeat(LIMITS.termLength + 1) },
      word,
      { ...word, term: 'Pear' },
    ];
    await AsyncStorage.setItem(STORAGE_KEYS.words, JSON.stringify(records));
    expect(await wordStorage.read()).toEqual([word]);
  });

  it('refuses oversized stored data', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.words, 'x'.repeat(LIMITS.maxStoredChars + 1));
    await expect(wordStorage.read()).rejects.toThrow();
  });
});
