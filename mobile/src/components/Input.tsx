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
        <Text style={[typography.label, { color: theme.textSecondary }]}>{label}</Text>
      )}
      <TextInput
        placeholderTextColor={theme.textSecondary}
        style={[
          {
            height: 48,
            paddingHorizontal: spacing.lg,
            backgroundColor: theme.input,
            borderRadius: borderRadius.md,
            borderWidth: error ? 1.5 : 0,
            borderColor: error ? theme.error : undefined,
            color: theme.text,
            fontSize: 15,
            fontWeight: '400',
          },
          style,
        ]}
        {...props}
      />
      {error && (
        <Text style={[typography.small, { color: theme.error, marginTop: spacing.xs }]}>{error}</Text>
      )}
    </View>
  );
}
