import { WordDraft } from '../../domain/entities/Word';

export type PackLevel = 'a1' | 'a2' | 'b1' | 'b2';

export type PackInfo = {
  level: PackLevel;
  code: string;
  name: string;
  hint: string;
  tile: 0 | 1 | 2 | 3;
};

// Kelime listesi: CEFR-J Vocabulary Profile 1.5 (Tono Lab, TUFS), ücretsiz kullanım; Türkçe karşılıklar bu uygulama için hazırlandı.
export const PACKS: readonly PackInfo[] = [
  { level: 'a1', code: 'A1', name: 'Başlangıç', hint: 'Günlük en temel sözcükler', tile: 0 },
  { level: 'a2', code: 'A2', name: 'Temel', hint: 'Alışveriş, aile, gündelik konuşma', tile: 1 },
  { level: 'b1', code: 'B1', name: 'Orta', hint: 'Kendini rahat ifade etme', tile: 2 },
  { level: 'b2', code: 'B2', name: 'Orta üstü', hint: 'Akıcı ve ayrıntılı anlatım', tile: 3 },
];

type Entry = readonly [term: string, translation: string];

// Paketler ilk kullanımda yüklenir; uygulama açılışı büyük listeleri okumaz.
/* eslint-disable @typescript-eslint/no-require-imports -- dinamik yükleme bilerek require ile */
const loaders: Record<PackLevel, () => Entry[]> = {
  a1: () => require('./a1.json') as Entry[],
  a2: () => require('./a2.json') as Entry[],
  b1: () => require('./b1.json') as Entry[],
  b2: () => require('./b2.json') as Entry[],
};

/* eslint-enable @typescript-eslint/no-require-imports */

export const loadPack = (level: PackLevel): WordDraft[] =>
  loaders[level]().map(([term, translation]) => ({ term, translation }));

export const packSize = (level: PackLevel): number => loaders[level]().length;
