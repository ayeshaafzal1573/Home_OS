import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../constants';

const store: Record<string, string> = {};

export async function preloadStorage(): Promise<void> {
  const keys = Object.values(STORAGE_KEYS);
  for (const key of keys) {
    try {
      const value = await SecureStore.getItemAsync(key);
      if (value !== null) {
        store[key] = value;
      }
    } catch {}
  }
}

export function getItem(key: string): string | null {
  return store[key] ?? null;
}

export function setItem(key: string, value: string): void {
  store[key] = value;
  SecureStore.setItemAsync(key, value).catch(() => {});
}

export function removeItem(key: string): void {
  delete store[key];
  SecureStore.deleteItemAsync(key).catch(() => {});
}

export function clearAll(): void {
  Object.values(STORAGE_KEYS).forEach((k) => {
    delete store[k];
    SecureStore.deleteItemAsync(k).catch(() => {});
  });
}

export function clearTokens(): void {
  removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  removeItem(STORAGE_KEYS.REFRESH_TOKEN);
}