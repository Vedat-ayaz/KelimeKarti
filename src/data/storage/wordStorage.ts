import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIMITS } from '../../constants/limits';
import { STORAGE_KEYS } from '../../constants/storageKeys';
import { Word } from '../../domain/entities/Word';

type RawRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is RawRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text = (value: unknown, max: number): string | undefined =>
  typeof value === 'string' && value.length <= max ? value : undefined;

const count = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= LIMITS.maxCount
    ? value
    : undefined;

const optionalText = (value: unknown, max: number): string | undefined | null => {
  if (value === undefined || value === null) return undefined;
  return text(value, max) ?? null;
};

// Yalnızca bilinen alanları yeni bir nesneye kopyalar; fazladan alanlar ve
// __proto__ gibi anahtarlar kayıta taşınmaz. Geçersiz kayıt için null döner.
const toWord = (value: unknown): Word | null => {
  if (!isRecord(value)) return null;
  const id = text(value.id, LIMITS.idLength);
  const term = text(value.term, LIMITS.termLength);
  const translation = text(value.translation, LIMITS.translationLength);
  const createdAt = text(value.createdAt, LIMITS.isoLength);
  const correctCount = count(value.correctCount);
  const wrongCount = count(value.wrongCount);
  const exampleSentence = optionalText(value.exampleSentence, LIMITS.exampleLength);
  const note = optionalText(value.note, LIMITS.noteLength);
  const lastPracticedAt = optionalText(value.lastPracticedAt, LIMITS.isoLength);
  if (
    !id ||
    term === undefined ||
    translation === undefined ||
    createdAt === undefined ||
    correctCount === undefined ||
    wrongCount === undefined ||
    typeof value.isLearned !== 'boolean' ||
    exampleSentence === null ||
    note === null ||
    lastPracticedAt === null
  ) {
    return null;
  }
  const word: Word = {
    id,
    term,
    translation,
    isLearned: value.isLearned,
    correctCount,
    wrongCount,
    createdAt,
  };
  if (exampleSentence !== undefined) word.exampleSentence = exampleSentence;
  if (note !== undefined) word.note = note;
  if (lastPracticedAt !== undefined) word.lastPracticedAt = lastPracticedAt;
  return word;
};

const parseWords = (value: unknown): { words: Word[]; lossless: boolean } => {
  if (!Array.isArray(value)) return { words: [], lossless: false };
  const ids = new Set<string>();
  const words: Word[] = [];
  for (const item of value.slice(0, LIMITS.maxWords)) {
    const word = toWord(item);
    if (word && !ids.has(word.id)) {
      ids.add(word.id);
      words.push(word);
    }
  }
  return { words, lossless: words.length === value.length };
};

// Okunamayan veri bir sonraki yazmada ezileceği için, önce ham halini yedekler.
const backupRaw = async (raw: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.wordsBackup, raw);
  } catch {
    // Yedekleme başarısız olsa da okuma devam etmeli.
  }
};

export const wordStorage = {
  async read(): Promise<Word[]> {
    // Depolama erişimi hatası burada yutulmaz: boş liste dönüp sonraki yazmada
    // gerçek veriyi ezmek yerine çağıran taraf hatayı görür.
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.words);
    if (!raw) return [];
    if (raw.length > LIMITS.maxStoredChars) throw new Error('Kayıtlı veri çok büyük.');
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      await backupRaw(raw);
      return [];
    }
    const { words, lossless } = parseWords(parsed);
    if (!lossless) await backupRaw(raw);
    return words;
  },
  async write(words: Word[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.words, JSON.stringify(words));
  },
};
