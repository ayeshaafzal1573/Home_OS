import { TextStyle } from 'react-native';

export const typography: Record<string, TextStyle> = {
  display: { fontSize: 34, fontWeight: '700', lineHeight: 41 },
  heading1: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  heading2: { fontSize: 20, fontWeight: '600', lineHeight: 26 },
  heading3: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  bodyBold: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  captionBold: { fontSize: 12, fontWeight: '600', lineHeight: 16 },
  small: { fontSize: 10, fontWeight: '400', lineHeight: 14 },
  label: { fontSize: 11, fontWeight: '600', lineHeight: 16, letterSpacing: 0.5 },
  button: { fontSize: 15, fontWeight: '600', lineHeight: 22 },
  number: { fontSize: 38, fontWeight: '700', lineHeight: 44 },
};
