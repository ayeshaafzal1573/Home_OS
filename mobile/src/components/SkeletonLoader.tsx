import { useEffect, useRef } from 'react';
import { View, Animated, ViewStyle } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius } from '../theme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  style?: ViewStyle;
  circle?: boolean;
}

export function SkeletonLoader({ width = '100%', height = 20, style, circle }: SkeletonLoaderProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[{
        width: width as any,
        height,
        backgroundColor: theme.surface,
        borderRadius: circle ? (width as number) / 2 || 999 : borderRadius.sm,
        opacity,
      }, style]}
    />
  );
}
