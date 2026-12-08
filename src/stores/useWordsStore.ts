import { create } from 'zustand';
import { wordRepository } from '../data/repositories/AsyncStorageWordRepository';
import { LIMITS } from '../constants/limits';
import { strings } from '../constants/appStrings';
import { Word, WordDraft } from '../domain/entities/Word';
import { createId } from '../utils/id';
import { nowIso } from '../utils/date';
import { normalizeText } from '../utils/validation';

export type WordFilter = 'all' | 'unlearned' | 'learned';
type State = {
  words: Word[];
  isLoading: boolean;
  hasLoaded: boolean;
  error?: string;
  searchQuery: string;
  filter: WordFilter;
  includeLearned: boolean;
  loadWords(): Promise<void>;
  addWord(draft: WordDraft): Promise<void>;
  addWords(drafts: WordDraft[]): Promise<number>;
  updateWord(id: string, draft: WordDraft): Promise<void>;
  deleteWord(id: string): Promise<void>;
  recordAnswer(id: string, known: boolean): Promise<void>;
  toggleLearned(id: string): Promise<void>;
  setSearchQuery(value: string): void;
  setFilter(value: WordFilter): void;
  setIncludeLearned(value: boolean): void;
};

const clip = (value: string | undefined, max: number): string | undefined =>
  value?.trim().slice(0, max) || undefined;

const clean = (draft: WordDraft): WordDraft => ({
  term: clip(draft.term, LIMITS.termLength) ?? '',
  translation: clip(draft.translation, LIMITS.translationLength) ?? '',
  exampleSentence: clip(draft.exampleSentence, LIMITS.exampleLength),
  note: clip(draft.note, LIMITS.noteLength),
});

const mapWord = (words: Word[], id: string, change: (word: Word) => Word): Word[] =>
  words.map((word) => (word.id === id ? change(word) : word));

export const useWordsStore = create<State>((set, get) => {
  // Yazmalar sırayla çalışır ve her biri bir öncekinin sonucundan başlar;
  // böylece art arda gelen işlemler birbirinin değişikliğini ezmez.
  let queue: Promise<unknown> = Promise.resolve();
  const commit = (update: (words: Word[]) => Word[]): Promise<void> => {
    const run = queue.then(async () => {
      // Yükleme başarısızken yazmak, okunamayan kayıtların üzerine boş liste yazardı.
      if (get().error) throw new Error(strings.loadFailed);
      const words = update(get().words);
      await wordRepository.saveAll(words);
      set({ words });
    });
    queue = run.catch(() => undefined);
    return run;
  };

  return {
    words: [],
    isLoading: false,
    hasLoaded: false,
    searchQuery: '',
    filter: 'all',
    includeLearned: false,
    loadWords: async () => {
      set({ isLoading: true, error: undefined });
      const run = queue.then(async () => {
        try {
          set({ words: await wordRepository.getAll(), isLoading: false, hasLoaded: true });
        } catch {
          // Mevcut listeyi koru: boş listeye düşmek sonraki yazmada veriyi silerdi.
          set({ isLoading: false, error: strings.loadFailed });
        }
      });
      queue = run;
      await run;
    },
    addWord: (draft) =>
      commit((words) => {
        if (words.length >= LIMITS.maxWords) throw new Error(strings.limitReached);
        return [
          ...words,
          {
            id: createId(),
            ...clean(draft),
            isLearned: false,
            correctCount: 0,
            wrongCount: 0,
            createdAt: nowIso(),
          },
        ];
      }),
    // Toplu ekleme: listede zaten olan kelimeleri ve sınırı aşanları atlar; eklenen sayısını döndürür.
    addWords: async (drafts) => {
      let added = 0;
      await commit((words) => {
        const known = new Set(words.map((word) => normalizeText(word.term)));
        const fresh: Word[] = [];
        for (const draft of drafts) {
          if (words.length + fresh.length >= LIMITS.maxWords) break;
          const cleaned = clean(draft);
          const key = normalizeText(cleaned.term);
          if (!cleaned.term || !cleaned.translation || known.has(key)) continue;
          known.add(key);
          fresh.push({
            id: createId(),
            ...cleaned,
            isLearned: false,
            correctCount: 0,
            wrongCount: 0,
            createdAt: nowIso(),
          });
        }
        added = fresh.length;
        return [...words, ...fresh];
      });
      return added;
    },
    updateWord: (id, draft) =>
      commit((words) => mapWord(words, id, (word) => ({ ...word, ...clean(draft) }))),
    deleteWord: (id) => commit((words) => words.filter((word) => word.id !== id)),
    recordAnswer: (id, known) =>
      commit((words) =>
        mapWord(words, id, (word) => ({
          ...word,
          isLearned: known,
          correctCount: word.correctCount + (known ? 1 : 0),
          wrongCount: word.wrongCount + (known ? 0 : 1),
          lastPracticedAt: nowIso(),
        })),
      ),
    toggleLearned: (id) =>
      commit((words) => mapWord(words, id, (word) => ({ ...word, isLearned: !word.isLearned }))),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setFilter: (filter) => set({ filter }),
    setIncludeLearned: (includeLearned) => set({ includeLearned }),
  };
});
