import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { Word } from '../domain/entities/Word';
import { messages } from '../i18n';
import type { WordWidgetProps } from './wordWidget';
import {
  createWidgetState,
  IOS_STEP_MS,
  IOS_STEPS,
  pickWidgetWords,
  type WidgetLabels,
} from './widgetState';

const appLabels = (): WidgetLabels => ({
  hint: messages.screen.widgetHint,
  emptyTitle: messages.screen.widgetEmptyTitle,
  emptyBody: messages.screen.widgetEmptyBody,
});

// Zaman çizelgesi: her dakika sıradaki kelime.
export const buildEntries = (
  words: Word[],
  now: number,
  labels: WidgetLabels,
  random: () => number = Math.random,
) => {
  const list = pickWidgetWords(words, random);
  if (list.length === 0)
    return [{ date: new Date(now), props: { words: [], labels, index: 0, revealed: false } }];
  return Array.from({ length: IOS_STEPS }, (_, i) => ({
    date: new Date(now + i * IOS_STEP_MS),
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
