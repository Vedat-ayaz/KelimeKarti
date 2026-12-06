import { strings } from '../constants/appStrings';
import { LIMITS } from '../constants/limits';
import { Word } from '../domain/entities/Word';

export type ValidationResult = { valid: true } | { valid: false; message: string };

// Yabancı kelimeler için tr-TR locale kullanılmaz: 'Item' -> 'ıtem' olur ve 'item' ile eşleşmez.
// Türkçe 'İ' ve 'ı' da 'i' ile birleştirilir, böylece 'istanbul' araması 'İstanbul' kaydını bulur.
export const normalizeText = (value: string): string =>
  value.trim().replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/ı/g, 'i');

export const validateWord = (term: string, translation: string): ValidationResult => {
  const cleanTerm = term.trim();
  const cleanTranslation = translation.trim();
  if (!cleanTerm || !cleanTranslation) return { valid: false, message: strings.required };
  if (cleanTerm.length > LIMITS.termLength || cleanTranslation.length > LIMITS.translationLength) {
    return { valid: false, message: strings.tooLong };
  }
  return { valid: true };
};

export const isDuplicateWord = (term: string, words: Word[], ignoredId?: string): boolean => {
  const target = normalizeText(term);
  return words.some((word) => word.id !== ignoredId && normalizeText(word.term) === target);
};
