import AsyncStorage from '@react-native-async-storage/async-storage';
import appJson from '../../app.json';
import { APP_VERSION } from '../constants/appVersion';
import {
  findStoreUpdate,
  isNewerVersion,
  postponeUpdate,
  REMIND_AFTER_MS,
} from '../update/storeUpdate';

const respond = (body: unknown, ok = true) => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok, json: async () => body }) as never;
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('uygulama sürümü app.json ile aynı', () => {
  expect(APP_VERSION).toBe(appJson.expo.version);
});

test('sürüm karşılaştırması', () => {
  expect(isNewerVersion('1.0', '1.0.0')).toBe(false);
  expect(isNewerVersion('1.0.1', '1.0.0')).toBe(true);
  expect(isNewerVersion('1.10', '1.9')).toBe(true);
  expect(isNewerVersion('0.9', '1.0')).toBe(false);
  expect(isNewerVersion('beta', '1.0')).toBe(false);
});

test('yeni sürüm varsa döner, yoksa ve hata olursa null', async () => {
  respond({ results: [{ version: '1.1' }] });
  await expect(findStoreUpdate('1.0.0', 0)).resolves.toBe('1.1');
  respond({ results: [{ version: '1.0' }] });
  await expect(findStoreUpdate('1.0.0', 0)).resolves.toBeNull();
  respond({ results: [] });
  await expect(findStoreUpdate('1.0.0', 0)).resolves.toBeNull();
  respond({}, false);
  await expect(findStoreUpdate('1.0.0', 0)).resolves.toBeNull();
  globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline')) as never;
  await expect(findStoreUpdate('1.0.0', 0)).resolves.toBeNull();
});

test('"Sonra" denince aynı sürüm üç gün sorulmaz, daha yenisi hemen sorulur', async () => {
  respond({ results: [{ version: '1.1' }] });
  await postponeUpdate('1.1', 1000);
  await expect(findStoreUpdate('1.0.0', 1000 + REMIND_AFTER_MS - 1)).resolves.toBeNull();
  await expect(findStoreUpdate('1.0.0', 1000 + REMIND_AFTER_MS)).resolves.toBe('1.1');
  respond({ results: [{ version: '1.2' }] });
  await expect(findStoreUpdate('1.0.0', 1001)).resolves.toBe('1.2');
});
