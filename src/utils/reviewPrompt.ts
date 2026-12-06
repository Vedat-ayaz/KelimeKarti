import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { STORAGE_KEYS } from '../constants/storageKeys';

// Puan penceresi bir kez, üçüncü başarılı çalışmadan sonra açılır: kullanıcı değeri görmüş olur.
export const REVIEW_AFTER_SESSIONS = 3;

export const maybeRequestReview = async (successful: boolean): Promise<void> => {
  if (!successful) return;
  try {
    const stored = Number(await AsyncStorage.getItem(STORAGE_KEYS.reviewSessions));
    const sessions = (Number.isFinite(stored) ? stored : 0) + 1;
    await AsyncStorage.setItem(STORAGE_KEYS.reviewSessions, String(sessions));
    if (sessions === REVIEW_AFTER_SESSIONS && (await StoreReview.isAvailableAsync())) {
      await StoreReview.requestReview();
    }
  } catch {
    // Puan istemi isteğe bağlıdır; hata uygulamayı etkilememeli.
  }
};
