import AsyncStorage from '@react-native-async-storage/async-storage';
import { useWordsStore } from '../stores/useWordsStore';

describe('words store', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useWordsStore.setState({ words: [], error: undefined });
  });

  it('does not lose updates when actions run back to back', async () => {
    const { addWord } = useWordsStore.getState();
    await Promise.all([
      addWord({ term: 'a', translation: 'b' }),
      addWord({ term: 'c', translation: 'd' }),
      addWord({ term: 'e', translation: 'f' }),
    ]);
    expect(useWordsStore.getState().words).toHaveLength(3);
    const first = useWordsStore.getState().words[0]!;
    await Promise.all([
      useWordsStore.getState().toggleLearned(first.id),
      useWordsStore.getState().toggleLearned(first.id),
      useWordsStore.getState().recordAnswer(first.id, true),
    ]);
    expect(useWordsStore.getState().words.find((w) => w.id === first.id)?.correctCount).toBe(1);
  });

  it('updates and deletes words', async () => {
    await useWordsStore.getState().addWord({ term: ' a ', translation: 'b' });
    const id = useWordsStore.getState().words[0]!.id;
    expect(useWordsStore.getState().words[0]?.term).toBe('a');
    await useWordsStore.getState().updateWord(id, { term: 'x', translation: 'y' });
    expect(useWordsStore.getState().words[0]?.term).toBe('x');
    await useWordsStore.getState().deleteWord(id);
    expect(useWordsStore.getState().words).toEqual([]);
  });

  it('keeps the current list when loading fails', async () => {
    useWordsStore.setState({
      words: [
        {
          id: '1',
          term: 'a',
          translation: 'b',
          isLearned: false,
          correctCount: 0,
          wrongCount: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });
    // mockRestore, async-storage jest mock'unun getItem'ını sıfırlayıp sonraki testleri bozar; Once zaten tükenir.
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('io'));
    await useWordsStore.getState().loadWords();
    expect(useWordsStore.getState().words).toHaveLength(1);
    expect(useWordsStore.getState().error).toBeDefined();
  });

  it('truncates oversized input and rejects adds past the word limit', async () => {
    await useWordsStore.getState().addWord({ term: 'a'.repeat(500), translation: 'b' });
    const filler = useWordsStore.getState().words[0]!;
    expect(filler.term).toHaveLength(100);
    useWordsStore.setState({
      words: Array.from({ length: 5000 }, (_, i) => ({ ...filler, id: `${i}` })),
    });
    await expect(
      useWordsStore.getState().addWord({ term: 'x', translation: 'y' }),
    ).rejects.toThrow();
  });

  it('refuses to write while the last load failed', async () => {
    useWordsStore.setState({ error: 'Kelimeler yüklenemedi.' });
    await expect(
      useWordsStore.getState().addWord({ term: 'x', translation: 'y' }),
    ).rejects.toThrow();
    expect(await AsyncStorage.getItem('@cardmemo/words')).toBeFalsy();
  });

  it('adds many words at once, skipping duplicates and respecting the limit', async () => {
    await useWordsStore.getState().addWord({ term: 'Cat', translation: 'kedi' });
    const added = await useWordsStore.getState().addWords([
      { term: 'cat', translation: 'kedi' },
      { term: 'dog', translation: 'köpek' },
      { term: 'DOG', translation: 'köpek' },
      { term: 'bird', translation: '' },
      { term: 'fish', translation: 'balık' },
    ]);
    expect(added).toBe(2);
    expect(useWordsStore.getState().words.map((w) => w.term)).toEqual(['Cat', 'dog', 'fish']);
  });

  it('stops bulk adds at the word limit', async () => {
    const filler = {
      id: 'x',
      term: 't',
      translation: 'u',
      isLearned: false,
      correctCount: 0,
      wrongCount: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    useWordsStore.setState({
      words: Array.from({ length: 4999 }, (_, i) => ({ ...filler, id: `${i}`, term: `w${i}` })),
    });
    const added = await useWordsStore.getState().addWords([
      { term: 'n1', translation: 'a' },
      { term: 'n2', translation: 'b' },
    ]);
    expect(added).toBe(1);
    expect(useWordsStore.getState().words).toHaveLength(5000);
  });

  it('serializes a load queued behind a write', async () => {
    const write = useWordsStore.getState().addWord({ term: 'a', translation: 'b' });
    await useWordsStore.getState().loadWords();
    await write;
    expect(useWordsStore.getState().words.map((w) => w.term)).toEqual(['a']);
  });
});
