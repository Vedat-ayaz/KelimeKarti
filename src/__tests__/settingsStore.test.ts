import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSettingsStore } from '../stores/useSettingsStore';

describe('ayarlar', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useSettingsStore.setState({ packAmount: 25 });
  });

  it('kelime sayısı seçimi (tümü dahil) yeniden açılışta korunur', async () => {
    await useSettingsStore.getState().setPackAmount(Infinity);
    useSettingsStore.setState({ packAmount: 25 });
    await useSettingsStore.getState().loadSettings();
    expect(useSettingsStore.getState().packAmount).toBe(Infinity);
  });

  it('geçersiz kayıt varsayılanı değiştirmez', async () => {
    await AsyncStorage.setItem('@cardmemo/packAmount', '7');
    await useSettingsStore.getState().loadSettings();
    expect(useSettingsStore.getState().packAmount).toBe(25);
  });
});
