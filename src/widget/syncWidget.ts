import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { Word } from '../domain/entities/Word';
import { messages } from '../i18n';
import type { WordWidgetProps } from './wordWidget';
import { ADVANCE_MS, createWidgetState, pickWidgetWords, type WidgetLabels } from './widgetState';

const STEPS = 24;

const appLabels = (): WidgetLabels => ({
  hint: messages.screen.widgetHint,
  emptyTitle: messages.screen.widgetEmptyTitle,
  emptyBody: messages.screen.widgetEmptyBody,
});

// Zaman çizelgesi: her 30 dakikada sıradaki kelime (iOS ekran uyanışını bildirmez).
export const buildEntries = (
  words: Word[],
  now: number,
  labels: WidgetLabels,
  random: () => number = Math.random,
) => {
  const list = pickWidgetWords(words, random);
  if (list.length === 0)
    return [{ date: new Date(now), props: { words: [], labels, index: 0, revealed: false } }];
  return Array.from({ length: STEPS }, (_, i) => ({
    date: new Date(now + i * ADVANCE_MS),
    props: {
      words: list,
      labels,
      index: i % list.length,
      revealed: false,
    } satisfies WordWidgetProps,
  }));
};

export const syncWidget = (words: Word[]) => {
  // Expo Go'da widget yerel modülleri yok; modül hiç yüklenmesin, yoksa Metro hatayı yine bildirir.
  if (isRunningInExpoGo()) return;
  // Widget hatası uygulamayı etkilemesin.
  if (Platform.OS === 'ios') {
    void import('./wordWidget')
      .then(({ wordWidget }) =>
        wordWidget.updateTimeline(buildEntries(words, Date.now(), appLabels())),
      )
      .catch(() => undefined);
  } else if (Platform.OS === 'android') {
    void import('./androidWidget')
      .then(({ pushWidgetState }) =>
        pushWidgetState(createWidgetState(words, Date.now(), appLabels())),
      )
      .catch(() => undefined);
  }
};
