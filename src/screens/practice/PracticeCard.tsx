import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '../../components/AppText';
import { Word } from '../../domain/entities/Word';
import { tileFor, useAppColors } from '../../theme/colors';
import { RADIUS, SCREEN_PADDING } from '../../theme/layout';
import { display } from '../../theme/type';
import { fitFontSize } from '../../utils/fitFontSize';
import { screenText } from '../screenText';

const VERDICT_ICON_SIZE = 16;
const CARD_PADDING = 24;
const ANSWER_PADDING = 20;
const TABLET_WIDTH = 700;
// Panel her temada beyaz olduğundan karar renkleri sabit ve koyu (WCAG AA >= 4.5:1).
const VERDICT_KNOWN = '#0B6B61';
const VERDICT_UNKNOWN = '#B3261E';

export function PracticeCard({
  word,
  answerShown,
  known,
}: {
  word: Word;
  answerShown: boolean;
  known?: boolean;
}) {
  const c = useAppColors();
  const tile = tileFor(c, word.id);
  const { width } = useWindowDimensions();
  const inner = width - 2 * (SCREEN_PADDING + CARD_PADDING);
  // Uzun ifadeler birkaç satıra yayıldığı için üst sınır da uzunlukla düşer.
  const length = word.term.length;
  const base = width >= TABLET_WIDTH ? 120 : 84;
  const termMax = length > 40 ? 40 : length > 16 ? 56 : base;
  const termSize = fitFontSize(word.term, inner, termMax, 26);
  const translationSize = fitFontSize(
    word.translation,
    inner - 2 * ANSWER_PADDING,
    word.translation.length > 40 ? 28 : 40,
    22,
  );
  return (
    <View style={[styles.card, { backgroundColor: tile.bg }]}>
      <View style={[styles.disc, styles.discBig, { backgroundColor: tile.fg }]} />
      <View style={[styles.disc, styles.discSmall, { backgroundColor: tile.fg }]} />
      <Text
        // Boyut ekrana göre hesaplandığı için sistem yazı ölçeği ayrıca uygulanmaz.
        allowFontScaling={false}
        style={[
          styles.term,
          { color: tile.fg, fontSize: termSize, lineHeight: Math.round(termSize * 1.15) },
        ]}
        accessibilityRole="header"
      >
        {word.term}
      </Text>
      {answerShown ? (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.answer, { backgroundColor: 'rgba(255,255,255,0.94)' }]}
        >
          <ScrollView contentContainerStyle={styles.answerContent}>
            <View style={styles.verdictRow}>
              <Ionicons
                name={known ? 'checkmark-circle' : 'close-circle'}
                size={VERDICT_ICON_SIZE + 4}
                color={known ? VERDICT_KNOWN : VERDICT_UNKNOWN}
              />
              <Text style={[styles.verdict, { color: known ? VERDICT_KNOWN : VERDICT_UNKNOWN }]}>
                {known ? screenText.knownVerdict : screenText.unknownVerdict}
              </Text>
            </View>
            <Text
              allowFontScaling={false}
              style={[
                styles.translation,
                { fontSize: translationSize, lineHeight: Math.round(translationSize * 1.2) },
              ]}
            >
              {word.translation}
            </Text>
            {word.exampleSentence ? (
              <Text style={styles.detail}>“{word.exampleSentence}”</Text>
            ) : null}
            {word.note ? <Text style={styles.detail}>{word.note}</Text> : null}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const INK = '#141826';
const INK_SOFT = '#4B5166';

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxHeight: 560,
    gap: 24,
    borderRadius: RADIUS.card + 6,
    overflow: 'hidden',
    padding: CARD_PADDING,
    justifyContent: 'center',
  },
  disc: { position: 'absolute', borderRadius: 999, opacity: 0.1 },
  discBig: { width: 320, height: 320, top: -110, right: -120 },
  discSmall: { width: 170, height: 170, bottom: 90, left: -70 },
  term: { fontFamily: display.heavy, letterSpacing: -1.5, textAlign: 'center' },
  answer: { flexShrink: 1, borderRadius: RADIUS.card - 4, overflow: 'hidden' },
  answerContent: { padding: ANSWER_PADDING, gap: 4 },
  verdictRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verdict: { fontFamily: display.bold, fontSize: 15 },
  translation: { fontFamily: display.heavy, color: INK },
  detail: { fontSize: 17, lineHeight: 24, marginTop: 6, color: INK_SOFT },
});
