import { View, Text } from 'react-native';
import { useThemeStore } from '../store';
import { colors, typography, spacing } from '../theme';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon = '📭', title, subtitle }: EmptyStateProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xxxxl, gap: spacing.sm }}>
      <Text style={{ fontSize: 48 }}>{icon}</Text>
      <Text style={[typography.heading3, { color: theme.text }]}>{title}</Text>
      {subtitle && (
        <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center' }]}>{subtitle}</Text>
      )}
    </View>
  );
}
