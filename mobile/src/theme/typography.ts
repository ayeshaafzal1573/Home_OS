import { TextStyle } from 'react-native';

export const typography: Record<string, TextStyle> = {
  display: { fontSize: 34, fontWeight: '700', lineHeight: 41 },
  heading1: { fontSize: 28, fontWeight: '700', lineHeight: 34 },
  heading2: { fontSize: 22, fontWeight: '600', lineHeight: 28 },
  heading3: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 22 },
  bodyBold: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  captionBold: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  small: { fontSize: 11, fontWeight: '400', lineHeight: 16 },
};
