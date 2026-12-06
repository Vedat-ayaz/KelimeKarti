import { Word } from '../../domain/entities/Word';
import { WordRepository } from '../../domain/repositories/WordRepository';
import { wordStorage } from '../storage/wordStorage';

export class AsyncStorageWordRepository implements WordRepository {
  getAll(): Promise<Word[]> {
    return wordStorage.read();
  }
  saveAll(words: Word[]): Promise<void> {
    return wordStorage.write(words);
  }
}

export const wordRepository = new AsyncStorageWordRepository();
