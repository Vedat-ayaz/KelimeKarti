// Kelime paketlerinin çevirisi bulunan ana diller; sıra, paket dosyalarındaki sütun sırasıdır.
export const PACK_LANGUAGES = ['tr', 'pt', 'es', 'de', 'fr'] as const;
export type PackLanguage = (typeof PACK_LANGUAGES)[number];

// Arayüz dili: paket dilleri artı İngilizce (başka bir dil için yedek).
export const UI_LANGUAGES = [...PACK_LANGUAGES, 'en'] as const;
export type UiLanguage = (typeof UI_LANGUAGES)[number];

// Her dil kendi adıyla gösterilir; kullanıcı arayüz dilini anlamasa da kendi dilini tanır.
export const LANGUAGE_NAMES: Record<PackLanguage, string> = {
  tr: 'Türkçe',
  pt: 'Português',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
};

export const isPackLanguage = (value: unknown): value is PackLanguage =>
  PACK_LANGUAGES.some((language) => language === value);

export const isUiLanguage = (value: unknown): value is UiLanguage =>
  UI_LANGUAGES.some((language) => language === value);
