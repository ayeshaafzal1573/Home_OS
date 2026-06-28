import { STORAGE_KEYS } from '../constants';

const store: Record<string, string> = {};

export function getItem(key: string): string | null {
  return store[key] ?? null;
}

export function setItem(key: string, value: string): void {
  store[key] = value;
}

export function removeItem(key: string): void {
  delete store[key];
}

export function clearAll(): void {
  Object.values(STORAGE_KEYS).forEach((k) => delete store[k]);
}
