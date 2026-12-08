import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { strings } from '../constants/appStrings';
import { RootStackParamList } from '../navigation/types';
import { usePracticeStore } from '../stores/usePracticeStore';
import { useWordsStore } from '../stores/useWordsStore';
import { useAppColors } from '../theme/colors';
import { RADIUS, SCREEN_PADDING } from '../theme/layout';
import { display } from '../theme/type';
import { maybeRequestReview } from '../utils/reviewPrompt';
import { screenText } from './screenText';

type Props = NativeStackScreenProps<RootStackParamList, 'PracticeSummary'>;

export function PracticeSummaryScreen({ navigation, route }: Props) {
  const c = useAppColors();
  const words = useWordsStore((s) => s.words);
  const includeLearned = useWordsStore((s) => s.includeLearned);
  const start = usePracticeStore((s) => s.start);
  const remaining = words.filter((w) => !w.isLearned).length;
  const { shown, known, unknown } = route.params;
  useEffect(() => {
    void maybeRequestReview(shown > 0 && known >= shown / 2);
  }, [shown, known]);
  const summaryRows = [
    [strings.unknown, unknown],
    [strings.remaining, remaining],
  ] as const;
  const restart = () => {
    const pool = words.filter((w) => includeLearned || !w.isLearned);
    if (!pool.length) {
      navigation.popToTop();
      return;
    }
    start(words, includeLearned);
    navigation.replace('Practice');
  };
  const hero = c.tiles[known >= shown / 2 ? 1 : 0];
  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: c.background }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.center}>
        <View style={[styles.hero, { backgroundColor: hero.bg }]}>
          <Text style={[styles.title, { color: hero.fg }]}>{screenText.practiceDone}</Text>
          <Text
            accessibilityLabel={screenText.scoreLabel(shown, known)}
            style={[styles.score, { color: hero.fg }]}
          >
            {known}
            <Text style={styles.scoreTotal}> / {shown}</Text>
          </Text>
          <Text style={[styles.scoreLabel, { color: hero.fg }]}>{strings.known.toLowerCase()}</Text>
        </View>
        <View style={styles.rows}>
          {summaryRows.map(([label, value]) => (
            <View key={label} style={[styles.row, { backgroundColor: c.paper }]}>
              <Text style={[styles.rowLabel, { color: c.muted }]}>{label}</Text>
              <Text style={[styles.value, { color: c.text }]}>{value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.actions}>
        <AppButton title={strings.startPractice} onPress={restart} />
        <AppButton
          title={strings.backHome}
          variant="secondary"
          onPress={() => navigation.popToTop()}
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: SCREEN_PADDING, paddingBottom: 12 },
  scroll: { flex: 1 },
  center: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 12 },
  hero: { borderRadius: RADIUS.card + 6, padding: 28, overflow: 'hidden' },
  title: { fontFamily: display.bold, fontSize: 18, opacity: 0.9 },
  score: {
    fontFamily: display.heavy,
    fontSize: 96,
    lineHeight: 104,
    letterSpacing: -4,
    marginTop: 8,
  },
  scoreTotal: { opacity: 0.55 },
  scoreLabel: { fontFamily: display.bold, fontSize: 20, opacity: 0.9 },
  rows: { gap: 10 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: RADIUS.control + 4,
  },
  rowLabel: { fontSize: 16 },
  value: { fontFamily: display.heavy, fontSize: 26 },
  actions: { gap: 10 },
});
