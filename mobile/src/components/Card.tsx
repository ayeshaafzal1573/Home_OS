import { View, ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { useThemeStore } from '../store';
import { colors, borderRadius, spacing } from '../theme';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <View style={[{
      backgroundColor: theme.card,
      borderRadius: borderRadius.md,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: theme.border,
    }, style]}>
      {children}
    </View>
  );
}
