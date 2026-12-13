import { StackActions } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { strings } from '../constants/appStrings';
import { RootStackParamList } from '../navigation/types';
import { usePracticeStore } from '../stores/usePracticeStore';
import { useWordsStore } from '../stores/useWordsStore';
import { useAppColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';
import { display } from '../theme/type';
import { PracticeCard } from './practice/PracticeCard';
import { usePracticeExit } from './practice/usePracticeExit';
import { screenText } from './screenText';

type Props = NativeStackScreenProps<RootStackParamList, 'Practice'>;

export function PracticeScreen({ navigation }: Props) {
  const c = useAppColors();
  const words = useWordsStore((s) => s.words);
  const recordAnswer = useWordsStore((s) => s.recordAnswer);
  const queue = usePracticeStore((s) => s.queue);
  const index = usePracticeStore((s) => s.index);
  const answerShown = usePracticeStore((s) => s.answerShown);
  const lastAnswer = usePracticeStore((s) => s.lastAnswer);
  const summary = usePracticeStore((s) => s.summary);
  const answer = usePracticeStore((s) => s.answer);
  const next = usePracticeStore((s) => s.next);
  const leave = usePracticeExit(navigation);
  const word = words.find((w) => w.id === queue[index]);
  const busy = useRef(false);
  const maxProgress = useRef(0);

  if (!word) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
        <EmptyState title={screenText.cardNotFoundTitle} body={screenText.cardNotFoundBody} />
        <AppButton title={strings.backHome} onPress={() => leave(StackActions.popToTop())} />
      </SafeAreaView>
    );
  }

  const isLast = index >= queue.length - 1;

  const respond = async (known: boolean) => {
    if (answerShown || busy.current) return;
    busy.current = true;
    answer(word.id, known);
    try {
      await recordAnswer(word.id, known);
    } catch {
      Alert.alert(strings.saveFailed, strings.tryAgain);
    }
  };

  const advance = () => {
    busy.current = false;
    if (isLast) leave(StackActions.replace('PracticeSummary', summary));
    else next();
  };

  // Kuyruk büyüse (bilinmeyen kart sona eklenince) bile çubuk geri gitmez.
  maxProgress.current = Math.max(maxProgress.current, (index + 1) / queue.length);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: c.background }]}>
      <Text style={[styles.progressLabel, { color: c.muted }]}>
        {index + 1} / {queue.length}
      </Text>
      <ProgressBar
        ratio={maxProgress.current}
        color={c.primary}
        height={6}
        label={screenText.progress}
      />
      <View style={styles.center}>
        <PracticeCard word={word} answerShown={answerShown} known={lastAnswer} />
      </View>
      <View style={styles.buttons}>
        {answerShown ? (
          <AppButton title={isLast ? strings.finish : strings.next} onPress={advance} />
        ) : (
          <View style={styles.responseRow}>
            <View style={styles.flex}>
              <AppButton
                title={strings.dontKnow}
                variant="danger"
                onPress={() => void respond(false)}
              />
            </View>
            <View style={styles.flex}>
              <AppButton
                title={strings.know}
                variant="success"
                onPress={() => void respond(true)}
              />
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: SCREEN_PADDING, paddingTop: 6, paddingBottom: 12 },
  progressLabel: { fontFamily: display.bold, fontSize: 15, marginBottom: 10 },
  center: { flex: 1, justifyContent: 'center', paddingVertical: 14 },
  buttons: { paddingTop: 4 },
  responseRow: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});
