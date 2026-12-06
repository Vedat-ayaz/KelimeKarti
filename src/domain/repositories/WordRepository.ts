import { Word } from '../entities/Word';

export interface WordRepository {
  getAll(): Promise<Word[]>;
  saveAll(words: Word[]): Promise<void>;
}
