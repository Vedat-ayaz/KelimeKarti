import { getLocales } from 'expo-localization';
import { isPackLanguage, isUiLanguage, PackLanguage, UiLanguage } from './languages';
import { de } from './messages/de';
import { en } from './messages/en';
import { es } from './messages/es';
import { fr } from './messages/fr';
import { pt } from './messages/pt';
import { Messages, tr } from './messages/tr';

const CATALOG: Record<UiLanguage, Messages> = { tr, en, pt, es, de, fr };

export const deviceLanguageCode = (): string | undefined =>
  getLocales()[0]?.languageCode ?? undefined;

// Arayüz dili cihaz dilidir; desteklenmiyorsa İngilizce. Uygulama açıkken değişmez.
export const uiLanguage: UiLanguage = (() => {
  const code = deviceLanguageCode();
  return isUiLanguage(code) ? code : 'en';
})();

// Cihaz dili kelime çevirisi olan bir dilse, kelime çevirileri için varsayılan odur.
export const defaultNativeLanguage = (): PackLanguage | null => {
  const code = deviceLanguageCode();
  return isPackLanguage(code) ? code : null;
};

export const messages: Messages = CATALOG[uiLanguage];
