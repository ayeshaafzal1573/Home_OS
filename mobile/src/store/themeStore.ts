import { create } from 'zustand';
import type { ColorScheme } from '../theme';

interface ThemeState {
  scheme: ColorScheme;
  toggle: () => void;
  setScheme: (scheme: ColorScheme) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  scheme: 'light',
  toggle: () => set((s) => ({ scheme: s.scheme === 'light' ? 'dark' : 'light' })),
  setScheme: (scheme) => set({ scheme }),
}));
