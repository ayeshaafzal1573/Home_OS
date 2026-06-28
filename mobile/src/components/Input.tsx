import { View, TextInput, Text, TextInputProps, ViewStyle } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius, typography, spacing } from '../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export function Input({ label, error, style, containerStyle, ...props }: InputProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      {label && (
        <Text style={[typography.captionBold, { color: theme.textSecondary }]}>{label}</Text>
      )}
      <TextInput
        placeholderTextColor={theme.textSecondary}
        style={[
          {
            height: 48,
            paddingHorizontal: spacing.lg,
            backgroundColor: theme.input,
            borderRadius: borderRadius.md,
            borderWidth: 1,
            borderColor: error ? theme.error : theme.border,
            color: theme.text,
            fontSize: 16,
          },
          style,
        ]}
        {...props}
      />
      {error && (
        <Text style={[typography.small, { color: theme.error }]}>{error}</Text>
      )}
    </View>
  );
}
