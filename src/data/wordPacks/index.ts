import { WordDraft } from '../../domain/entities/Word';
import { PACK_LANGUAGES, PackLanguage } from '../../i18n/languages';

export type PackLevel = 'a1' | 'a2' | 'b1' | 'b2';

export type PackInfo = {
  level: PackLevel;
  code: string;
  tile: 0 | 1 | 2 | 3;
};

// Kelime listesi: CEFR-J Vocabulary Profile 1.5 (Tono Lab, TUFS), ücretsiz kullanım; çeviriler bu uygulama için hazırlandı.
export const PACKS: readonly PackInfo[] = [
  { level: 'a1', code: 'A1', tile: 0 },
  { level: 'a2', code: 'A2', tile: 1 },
  { level: 'b1', code: 'B1', tile: 2 },
  { level: 'b2', code: 'B2', tile: 3 },
];

// Her satır: [İngilizce kelime, ...PACK_LANGUAGES sırasıyla çeviriler]. Çevirisi olmayan dil boş metindir.
type Entry = readonly string[];

// Paketler ilk kullanımda yüklenir; uygulama açılışı büyük listeleri okumaz.
/* eslint-disable @typescript-eslint/no-require-imports -- dinamik yükleme bilerek require ile */
const loaders: Record<PackLevel, () => Entry[]> = {
  a1: () => require('./a1.json') as Entry[],
  a2: () => require('./a2.json') as Entry[],
  b1: () => require('./b1.json') as Entry[],
  b2: () => require('./b2.json') as Entry[],
};

/* eslint-enable @typescript-eslint/no-require-imports */

export const loadPack = (level: PackLevel, language: PackLanguage): WordDraft[] => {
  const column = PACK_LANGUAGES.indexOf(language) + 1;
  const drafts: WordDraft[] = [];
  for (const entry of loaders[level]()) {
    const term = entry[0];
    const translation = entry[column];
    if (term && translation) drafts.push({ term, translation });
  }
  return drafts;
};
