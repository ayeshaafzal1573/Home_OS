export const colors = {
  light: {
    primary: '#6C63FF',
    primaryDark: '#5A52E0',
    secondary: '#EEEDfc',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    background: '#Ffffff',
    surface: '#F0EFED',
    card: '#FFFFFF',
    text: '#12131A',
    textSecondary: '#6B6F8A',
    border: 'rgba(18, 19, 26, 0.08)',
    input: '#F0EFED',
  },
  dark: {
    primary: '#7C74FF',
    primaryDark: '#6C63FF',
    secondary: '#252330',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    background: '#0F0E16',
    surface: '#252330',
    card: '#1A1921',
    text: '#EEEDF8',
    textSecondary: '#7B7A96',
    border: 'rgba(238, 237, 248, 0.08)',
    input: '#252330',
  },
};

export type ColorScheme = keyof typeof colors;
