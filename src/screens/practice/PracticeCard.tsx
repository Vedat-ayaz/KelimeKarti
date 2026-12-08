import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Word } from '../../domain/entities/Word';
import { tileFor, useAppColors } from '../../theme/colors';
import { RADIUS } from '../../theme/layout';
import { display } from '../../theme/type';
import { screenText } from '../screenText';

const VERDICT_ICON_SIZE = 16;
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
  return (
    <View style={[styles.card, { backgroundColor: tile.bg }]}>
      <View style={[styles.disc, styles.discBig, { backgroundColor: tile.fg }]} />
      <View style={[styles.disc, styles.discSmall, { backgroundColor: tile.fg }]} />
      <Text
        numberOfLines={3}
        adjustsFontSizeToFit
        style={[styles.term, { color: tile.fg }]}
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
            <Text style={styles.translation}>{word.translation}</Text>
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
    gap: 16,
    borderRadius: RADIUS.card + 6,
    overflow: 'hidden',
    padding: 28,
    justifyContent: 'space-between',
  },
  disc: { position: 'absolute', borderRadius: 999, opacity: 0.1 },
  discBig: { width: 320, height: 320, top: -110, right: -120 },
  discSmall: { width: 170, height: 170, bottom: 90, left: -70 },
  term: { fontFamily: display.heavy, fontSize: 52, lineHeight: 58, letterSpacing: -1.5 },
  answer: { flexShrink: 1, borderRadius: RADIUS.card - 4, overflow: 'hidden' },
  answerContent: { padding: 20, gap: 4 },
  verdictRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verdict: { fontFamily: display.bold, fontSize: 15 },
  translation: { fontFamily: display.heavy, fontSize: 32, lineHeight: 38, color: INK },
  detail: { fontSize: 15, lineHeight: 22, marginTop: 6, color: INK_SOFT },
});
