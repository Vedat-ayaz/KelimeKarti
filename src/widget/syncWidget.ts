import { Platform } from 'react-native';
import { Word } from '../domain/entities/Word';
import type { WordWidgetProps } from './wordWidget';
import { ADVANCE_MS, createWidgetState, pickWidgetWords } from './widgetState';

const STEPS = 24;

// Zaman çizelgesi: her 30 dakikada sıradaki kelime (iOS ekran uyanışını bildirmez).
export const buildEntries = (words: Word[], now: number, random: () => number = Math.random) => {
  const list = pickWidgetWords(words, random);
  if (list.length === 0)
    return [{ date: new Date(now), props: { words: [], index: 0, revealed: false } }];
  return Array.from({ length: STEPS }, (_, i) => ({
    date: new Date(now + i * ADVANCE_MS),
    props: { words: list, index: i % list.length, revealed: false } satisfies WordWidgetProps,
  }));
};

export const syncWidget = (words: Word[]) => {
  // Expo Go'da yerel modüller yok; geliştirme derlemesinde yüklenir. Hata uygulamayı etkilemesin.
  if (Platform.OS === 'ios') {
    void import('./wordWidget')
      .then(({ wordWidget }) => wordWidget.updateTimeline(buildEntries(words, Date.now())))
      .catch(() => undefined);
  } else if (Platform.OS === 'android') {
    void import('./androidWidget')
      .then(({ pushWidgetState }) => pushWidgetState(createWidgetState(words, Date.now())))
      .catch(() => undefined);
  }
};
