import { useEffect } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { APP_VERSION } from '../constants/appVersion';
import { messages } from '../i18n';
import { findStoreUpdate, postponeUpdate, STORE_URL } from './storeUpdate';

// Açılışta bir kez bakılır; çalışma sırasında araya girmez.
export const useUpdatePrompt = () => {
  useEffect(() => {
    // Uygulama yalnızca App Store'da yayında.
    if (Platform.OS !== 'ios') return;
    void findStoreUpdate(APP_VERSION, Date.now()).then((version) => {
      if (!version) return;
      const text = messages.screen;
      Alert.alert(text.updateTitle, text.updateBody, [
        {
          text: text.updateLater,
          style: 'cancel',
          onPress: () => void postponeUpdate(version, Date.now()),
        },
        {
          text: text.updateNow,
          isPreferred: true,
          onPress: () => void Linking.openURL(STORE_URL).catch(() => undefined),
        },
      ]);
    });
  }, []);
};
