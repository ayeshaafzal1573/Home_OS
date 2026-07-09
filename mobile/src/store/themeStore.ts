import { create } from 'zustand';
import { useColorScheme } from 'react-native';
import type { ColorScheme } from '../theme';
import { getItem, setItem } from './storage';
import { STORAGE_KEYS } from '../constants';

interface ThemeState {
  scheme: ColorScheme;
  systemScheme: ColorScheme | null;
  toggle: () => void;
  setScheme: (scheme: ColorScheme) => void;
  setSystemScheme: (scheme: ColorScheme | null) => void;
}

function getInitialScheme(): ColorScheme {
  const stored = getItem(STORAGE_KEYS.THEME);
  if (stored === 'light' || stored === 'dark') return stored;
  return 'light';
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  scheme: getInitialScheme(),
  systemScheme: null,
  toggle: () =>
    set((s) => {
      const next = s.scheme === 'light' ? 'dark' : 'light';
      setItem(STORAGE_KEYS.THEME, next);
      return { scheme: next, systemScheme: null };
    }),
  setScheme: (scheme) => {
    setItem(STORAGE_KEYS.THEME, scheme);
    set({ scheme, systemScheme: null });
  },
  setSystemScheme: (systemScheme) => {
    if (!systemScheme) return;
    set({ systemScheme, scheme: systemScheme });
    setItem(STORAGE_KEYS.THEME, systemScheme);
  },
}));
