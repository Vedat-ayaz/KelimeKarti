import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { defaultNativeLanguage } from '../i18n';
import { isPackLanguage, PackLanguage } from '../i18n/languages';

// Paketten bir seferde eklenecek kelime sayısı; Infinity = tümü.
export const PACK_AMOUNTS = [25, 50, 100, Infinity] as const;
export type PackAmount = (typeof PACK_AMOUNTS)[number];

const save = async (key: string, value: string) => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Seçim bu oturumda geçerli kalır; kalıcı kayıt başarısızsa sessizce geçilir.
  }
};

type State = {
  // Paket kelimelerinin çevirisinin görüleceği dil; seçilmediyse null.
  nativeLanguage: PackLanguage | null;
  packAmount: PackAmount;
  loadSettings(): Promise<void>;
  setNativeLanguage(language: PackLanguage): Promise<void>;
  setPackAmount(amount: PackAmount): Promise<void>;
};

export const useSettingsStore = create<State>((set) => ({
  nativeLanguage: defaultNativeLanguage(),
  packAmount: PACK_AMOUNTS[0],
  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.nativeLanguage);
      if (isPackLanguage(stored)) set({ nativeLanguage: stored });
      const storedAmount = Number(await AsyncStorage.getItem(STORAGE_KEYS.packAmount));
      const amount = PACK_AMOUNTS.find((value) => value === storedAmount);
      if (amount !== undefined) set({ packAmount: amount });
    } catch {
      // Ayar okunamazsa cihaz dilinden gelen varsayılan kullanılır.
    }
  },
  setNativeLanguage: async (language) => {
    set({ nativeLanguage: language });
    await save(STORAGE_KEYS.nativeLanguage, language);
  },
  setPackAmount: async (packAmount) => {
    set({ packAmount });
    await save(STORAGE_KEYS.packAmount, String(packAmount));
  },
}));
