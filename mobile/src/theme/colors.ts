export const colors = {
  light: {
    primary: '#0ea5e9',
    primaryDark: '#0284c7',
    secondary: '#64748b',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#ffffff',
    surface: '#f8fafc',
    card: '#ffffff',
    text: '#0f172a',
    textSecondary: '#64748b',
    border: '#e2e8f0',
    input: '#f1f5f9',
  },
  dark: {
    primary: '#38bdf8',
    primaryDark: '#0ea5e9',
    secondary: '#94a3b8',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#f87171',
    background: '#0f172a',
    surface: '#1e293b',
    card: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
    input: '#1e293b',
  },
};

export type ColorScheme = keyof typeof colors;
