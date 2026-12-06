import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { defaultNativeLanguage } from '../i18n';
import { isPackLanguage, PackLanguage } from '../i18n/languages';

type State = {
  // Paket kelimelerinin çevirisinin görüleceği dil; seçilmediyse null.
  nativeLanguage: PackLanguage | null;
  loadSettings(): Promise<void>;
  setNativeLanguage(language: PackLanguage): Promise<void>;
};

export const useSettingsStore = create<State>((set) => ({
  nativeLanguage: defaultNativeLanguage(),
  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.nativeLanguage);
      if (isPackLanguage(stored)) set({ nativeLanguage: stored });
    } catch {
      // Ayar okunamazsa cihaz dilinden gelen varsayılan kullanılır.
    }
  },
  setNativeLanguage: async (language) => {
    set({ nativeLanguage: language });
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.nativeLanguage, language);
    } catch {
      // Seçim bu oturumda geçerli kalır; kalıcı kayıt başarısızsa sessizce geçilir.
    }
  },
}));
