import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { AppTextInput } from '../components/AppTextInput';
import { strings } from '../constants/appStrings';
import { RootStackParamList } from '../navigation/types';
import { useWordsStore } from '../stores/useWordsStore';
import { useAppColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';
import { isDuplicateWord, validateWord } from '../utils/validation';

const MAX_TERM_LENGTH = 100;
const MAX_TRANSLATION_LENGTH = 200;
const MAX_EXAMPLE_LENGTH = 500;
const MAX_NOTE_LENGTH = 500;

type Props = NativeStackScreenProps<RootStackParamList, 'AddEditWord'>;
export function AddEditWordScreen({ navigation, route }: Props) {
  const c = useAppColors();
  const words = useWordsStore((s) => s.words);
  const addWord = useWordsStore((s) => s.addWord);
  const updateWord = useWordsStore((s) => s.updateWord);
  const existing = words.find((w) => w.id === route.params?.wordId);
  const [term, setTerm] = useState(existing?.term ?? '');
  const [translation, setTranslation] = useState(existing?.translation ?? '');
  const [exampleSentence, setExample] = useState(existing?.exampleSentence ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [errors, setErrors] = useState<{ term?: string; translation?: string }>({});
  const [saving, setSaving] = useState(false);
  useLayoutEffect(
    () => navigation.setOptions({ title: existing ? strings.editWord : strings.addWord }),
    [navigation, existing],
  );
  const save = async () => {
    if (saving) return;
    const validation = validateWord(term, translation);
    if (!validation.valid) {
      setErrors({
        term: term.trim() ? undefined : validation.message,
        translation: translation.trim() ? undefined : validation.message,
      });
      return;
    }
    if (isDuplicateWord(term, words, existing?.id)) {
      setErrors({ term: strings.duplicate });
      return;
    }
    const draft = { term, translation, exampleSentence, note };
    setSaving(true);
    try {
      if (existing) await updateWord(existing.id, draft);
      else await addWord(draft);
      navigation.goBack();
    } catch (error) {
      setSaving(false);
      const limit = error instanceof Error && error.message === strings.limitReached;
      Alert.alert(strings.saveFailed, limit ? strings.limitReached : strings.tryAgain);
    }
  };
  return (
    <SafeAreaView edges={['bottom']} style={[styles.safe, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
          <AppTextInput
            label={strings.term}
            value={term}
            onChangeText={(v) => {
              setTerm(v);
              setErrors({});
            }}
            maxLength={MAX_TERM_LENGTH}
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.term}
          />
          <AppTextInput
            label={strings.translation}
            value={translation}
            onChangeText={(v) => {
              setTranslation(v);
              setErrors({});
            }}
            maxLength={MAX_TRANSLATION_LENGTH}
            error={errors.translation}
          />
          <AppTextInput
            label={strings.example}
            value={exampleSentence}
            onChangeText={setExample}
            maxLength={MAX_EXAMPLE_LENGTH}
            multiline
          />
          <AppTextInput
            label={strings.note}
            value={note}
            onChangeText={setNote}
            maxLength={MAX_NOTE_LENGTH}
            multiline
          />
          <View style={styles.actions}>
            <AppButton title={strings.save} disabled={saving} onPress={() => void save()} />
            <AppButton
              title={strings.cancel}
              variant="secondary"
              onPress={() => navigation.goBack()}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1 },
  form: { padding: SCREEN_PADDING, gap: 18 },
  actions: { gap: 10, marginTop: 8 },
});
