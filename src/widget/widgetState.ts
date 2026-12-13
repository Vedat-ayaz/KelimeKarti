import { Word } from '../domain/entities/Word';
import { shuffle } from '../utils/shuffle';

export type WidgetWord = { term: string; translation: string };
export type WidgetLabels = { hint: string; emptyTitle: string; emptyBody: string };
export type WidgetState = {
  words: WidgetWord[];
  labels: WidgetLabels;
  index: number;
  revealed: boolean;
  changedAt: number;
};

export const MAX_WIDGET_WORDS = 30;
export const DEFAULT_WIDGET_LABELS: WidgetLabels = {
  hint: 'Tap for the translation',
  emptyTitle: 'No words',
  emptyBody: 'Add words in the app',
};
const MAX_WIDGET_TEXT = 200;
export const ADVANCE_MS = 30 * 60 * 1000;
// iOS widget'a ekranın açıldığını bildirmez; en yakını her dakika yeni kelime göstermek.
// Kayıtlar bitince yerel yama listeyi başa sarar, uygulamanın açılması gerekmez.
export const IOS_STEP_MS = 60 * 1000;
export const IOS_STEPS = 40;

export const pickWidgetWords = (words: Word[], random: () => number): WidgetWord[] =>
  shuffle(words, random)
    .slice(0, MAX_WIDGET_WORDS)
    .map(({ term, translation }) => ({ term, translation }));

export const createWidgetState = (
  words: Word[],
  now: number,
  labels: WidgetLabels,
  random: () => number = Math.random,
): WidgetState => ({
  words: pickWidgetWords(words, random),
  labels,
  index: 0,
  revealed: false,
  changedAt: now,
});

// Dokunma: önce Türkçesi açılır, tekrar dokununca sıradaki kelimeye geçilir.
export const tapWidgetState = (state: WidgetState, now: number): WidgetState => {
  if (state.words.length === 0) return state;
  if (!state.revealed) return { ...state, revealed: true, changedAt: now };
  return {
    ...state,
    index: (state.index + 1) % state.words.length,
    revealed: false,
    changedAt: now,
  };
};

// Android ekran uyanışını widget'a bildirmez; sistem yenilemesinde süre dolduysa sıradaki kelimeye geçilir.
export const refreshWidgetState = (state: WidgetState, now: number): WidgetState => {
  if (state.words.length === 0 || now - state.changedAt < ADVANCE_MS) return state;
  return {
    ...state,
    index: (state.index + 1) % state.words.length,
    revealed: false,
    changedAt: now,
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toLabels = (value: unknown): WidgetLabels => {
  if (!isRecord(value)) return DEFAULT_WIDGET_LABELS;
  const read = (key: keyof WidgetLabels): string => {
    const text = value[key];
    return typeof text === 'string' && text
      ? text.slice(0, MAX_WIDGET_TEXT)
      : DEFAULT_WIDGET_LABELS[key];
  };
  return { hint: read('hint'), emptyTitle: read('emptyTitle'), emptyBody: read('emptyBody') };
};

const toWidgetWord = (value: unknown): WidgetWord | null => {
  if (!isRecord(value)) return null;
  const { term, translation } = value;
  if (typeof term !== 'string' || typeof translation !== 'string') return null;
  return {
    term: term.slice(0, MAX_WIDGET_TEXT),
    translation: translation.slice(0, MAX_WIDGET_TEXT),
  };
};

// Paylaşılan depodan okunan veri güvenilmez sayılır: şekil, tür ve boyut doğrulanır.
export const parseWidgetState = (value: unknown): WidgetState | null => {
  if (!isRecord(value) || !Array.isArray(value.words)) return null;
  const words = value.words
    .slice(0, MAX_WIDGET_WORDS)
    .map(toWidgetWord)
    .filter((word): word is WidgetWord => word !== null);
  const { index, revealed, changedAt } = value;
  return {
    words,
    labels: toLabels(value.labels),
    index:
      typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < words.length
        ? index
        : 0,
    revealed: revealed === true,
    changedAt: typeof changedAt === 'number' && Number.isFinite(changedAt) ? changedAt : 0,
  };
};
