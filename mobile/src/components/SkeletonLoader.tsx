import { View, ViewStyle } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius } from '../theme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({ width = '100%', height = 20, style }: SkeletonLoaderProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <View
      style={[{
        width: width as any,
        height,
        backgroundColor: theme.border,
        borderRadius: borderRadius.sm,
        opacity: 0.5,
      }, style]}
    />
  );
}
