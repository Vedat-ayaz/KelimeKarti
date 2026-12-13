import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/storageKeys';

const APP_ID = '6843614089';
const LOOKUP_URL = `https://itunes.apple.com/lookup?id=${APP_ID}`;
export const STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;
export const REMIND_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 5000;

// "1.0" ile "1.0.0" aynı sürüm; eksik basamak 0 sayılır.
export const isNewerVersion = (candidate: string, current: string): boolean => {
  const a = candidate.split('.').map(Number);
  const b = current.split('.').map(Number);
  if ([...a, ...b].some((part) => !Number.isInteger(part))) return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff > 0;
  }
  return false;
};

const fetchStoreVersion = async (): Promise<string | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(LOOKUP_URL, { signal: controller.signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { results?: { version?: unknown }[] };
    const version = body.results?.[0]?.version;
    return typeof version === 'string' ? version : null;
  } finally {
    clearTimeout(timer);
  }
};

const postponed = async (version: string, now: number): Promise<boolean> => {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.updatePostponed);
  if (!raw) return false;
  const saved = JSON.parse(raw) as { version?: string; at?: number };
  return saved.version === version && now - (saved.at ?? 0) < REMIND_AFTER_MS;
};

// Mağazada daha yeni bir sürüm varsa ve kısa süre önce ertelenmediyse sürümü döner.
// Ağ ya da kayıt hatası uygulamayı etkilemez: sessizce null.
export const findStoreUpdate = async (current: string, now: number): Promise<string | null> => {
  try {
    const version = await fetchStoreVersion();
    if (!version || !isNewerVersion(version, current)) return null;
    return (await postponed(version, now)) ? null : version;
  } catch {
    return null;
  }
};

export const postponeUpdate = async (version: string, now: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.updatePostponed, JSON.stringify({ version, at: now }));
  } catch {
    // Kaydedilemezse bir sonraki açılışta yeniden sorulur.
  }
};
