import { useMemo } from 'react';
import { Word } from '../../domain/entities/Word';
import { WordFilter } from '../../stores/useWordsStore';
import { normalizeText } from '../../utils/validation';

export function useVisibleWords(words: Word[], filter: WordFilter, searchQuery: string): Word[] {
  return useMemo(() => {
    const query = normalizeText(searchQuery);
    return words.filter((word) => {
      const matchesFilter = filter === 'all' || (filter === 'learned') === word.isLearned;
      return (
        matchesFilter &&
        (!query || normalizeText(`${word.term} ${word.translation}`).includes(query))
      );
    });
  }, [words, filter, searchQuery]);
}
