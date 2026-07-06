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
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xxxxl, gap: spacing.md }}>
      <View style={{
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: theme.surface,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontSize: 28 }}>{icon}</Text>
      </View>
      <Text style={[typography.heading2, { color: theme.text, textAlign: 'center' }]}>{title}</Text>
      {subtitle && (
        <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center' }]}>{subtitle}</Text>
      )}
    </View>
  );
}
