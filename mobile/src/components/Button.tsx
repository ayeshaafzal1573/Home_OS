import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius, typography, spacing } from '../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, style }: ButtonProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  const bg: Record<string, string> = {
    primary: theme.primary,
    secondary: theme.surface,
    outline: 'transparent',
    ghost: 'transparent',
  };

  const txt: Record<string, string> = {
    primary: '#ffffff',
    secondary: theme.text,
    outline: theme.primary,
    ghost: theme.primary,
  };

  const height: Record<string, number> = { sm: 36, md: 44, lg: 52 };
  const pad: Record<string, number> = { sm: spacing.md, md: spacing.lg, lg: spacing.xl };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[{
        height: height[size],
        paddingHorizontal: pad[size],
        backgroundColor: bg[variant],
        borderRadius: borderRadius.md,
        borderWidth: variant === 'outline' ? 1.5 : 0,
        borderColor: variant === 'outline' ? theme.primary : undefined,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        opacity: disabled ? 0.5 : 1,
      }, style]}
    >
      {loading ? (
        <ActivityIndicator color={txt[variant]} size="small" />
      ) : (
        <Text style={[typography.bodyBold, { color: txt[variant] }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
