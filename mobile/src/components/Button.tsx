import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';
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
    secondary: theme.secondary,
    outline: 'transparent',
    ghost: 'transparent',
  };

  const txt: Record<string, string> = {
    primary: '#ffffff',
    secondary: theme.primary,
    outline: theme.primary,
    ghost: theme.primary,
  };

  const height: Record<string, number> = { sm: 36, md: 48, lg: 56 };
  const pad: Record<string, number> = { sm: spacing.lg, md: spacing.xl, lg: spacing.xxl };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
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
        opacity: disabled ? 0.4 : 1,
        shadowColor: variant === 'primary' ? theme.primary : 'transparent',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
        elevation: variant === 'primary' ? 8 : 0,
      }, style]}
    >
      {loading ? (
        <ActivityIndicator color={txt[variant]} size="small" />
      ) : (
        <Text style={[typography.button, { color: txt[variant] }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
