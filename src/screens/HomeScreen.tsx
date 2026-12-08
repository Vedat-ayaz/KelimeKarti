import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo } from 'react';
import { Alert, FlatList, ListRenderItem, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { WordListItem } from '../components/WordListItem';
import { strings } from '../constants/appStrings';
import { Word } from '../domain/entities/Word';
import { RootStackParamList } from '../navigation/types';
import { usePracticeStore } from '../stores/usePracticeStore';
import { useWordsStore } from '../stores/useWordsStore';
import { useAppColors } from '../theme/colors';
import { SCREEN_PADDING } from '../theme/layout';
import { HomeListHeader } from './home/HomeListHeader';
import { useVisibleWords } from './home/useVisibleWords';
import { screenText } from './screenText';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const showSaveError = () => Alert.alert(strings.saveFailed, strings.tryAgain);

export function HomeScreen({ navigation }: Props) {
  const c = useAppColors();
  const words = useWordsStore((s) => s.words);
  const loadError = useWordsStore((s) => s.error);
  const hasLoaded = useWordsStore((s) => s.hasLoaded);
  const searchQuery = useWordsStore((s) => s.searchQuery);
  const filter = useWordsStore((s) => s.filter);
  const includeLearned = useWordsStore((s) => s.includeLearned);
  const loadWords = useWordsStore((s) => s.loadWords);
  const deleteWord = useWordsStore((s) => s.deleteWord);
  const toggleLearned = useWordsStore((s) => s.toggleLearned);
  const setSearchQuery = useWordsStore((s) => s.setSearchQuery);
  const setFilter = useWordsStore((s) => s.setFilter);
  const setIncludeLearned = useWordsStore((s) => s.setIncludeLearned);
  const startPractice = usePracticeStore((s) => s.start);

  useEffect(() => {
    void loadWords();
  }, [loadWords]);

  useEffect(() => {
    if (loadError) Alert.alert(screenText.loadFailed, strings.tryAgain);
  }, [loadError]);

  const visibleWords = useVisibleWords(words, filter, searchQuery);
  const learned = useMemo(() => words.filter((word) => word.isLearned).length, [words]);
  const poolSize = includeLearned ? words.length : words.length - learned;

  const begin = () => {
    if (!poolSize) {
      Alert.alert(words.length ? strings.noUnlearned : strings.emptyTitle);
      return;
    }
    startPractice(words, includeLearned);
    navigation.navigate('Practice');
  };

  const edit = useCallback(
    (wordId: string) => navigation.navigate('AddEditWord', { wordId }),
    [navigation],
  );
  const toggle = useCallback(
    (id: string) => {
      toggleLearned(id).catch(showSaveError);
    },
    [toggleLearned],
  );
  const confirmDelete = useCallback(
    (id: string) =>
      Alert.alert(strings.deleteTitle, strings.deleteBody, [
        { text: strings.cancel, style: 'cancel' },
        {
          text: strings.delete,
          style: 'destructive',
          onPress: () => {
            deleteWord(id).catch(showSaveError);
          },
        },
      ]),
    [deleteWord],
  );

  const renderItem = useCallback<ListRenderItem<Word>>(
    ({ item }) => (
      <WordListItem word={item} onEdit={edit} onDelete={confirmDelete} onToggle={toggle} />
    ),
    [edit, confirmDelete, toggle],
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <FlatList
        data={visibleWords}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <HomeListHeader
            learned={learned}
            total={words.length}
            poolSize={poolSize}
            includeLearned={includeLearned}
            searchQuery={searchQuery}
            filter={filter}
            onAdd={() => navigation.navigate('AddEditWord')}
            onStart={begin}
            onOpenPacks={() => navigation.navigate('WordPacks')}
            onOpenSettings={() => navigation.navigate('Settings')}
            onIncludeLearnedChange={setIncludeLearned}
            onSearchChange={setSearchQuery}
            onFilterChange={setFilter}
          />
        }
        ListEmptyComponent={
          !hasLoaded ? undefined : words.length ? (
            <EmptyState title={screenText.noResultsTitle} body={screenText.noResultsBody} />
          ) : (
            <EmptyState />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 40, flexGrow: 1 },
});
