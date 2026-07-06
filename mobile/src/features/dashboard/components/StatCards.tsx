import { View, Text } from 'react-native';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';

interface StatCardsProps {
  income: number;
  spent: number;
  saved: number;
}

export function StatCards({ income, spent, saved }: StatCardsProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  const stats = [
    {
      label: 'Income',
      value: `+$${income.toLocaleString()}`,
      icon: '↓',
      color: theme.success,
      bg: theme.success + '18',
    },
    {
      label: 'Spent',
      value: `$${spent.toLocaleString()}`,
      icon: '↑',
      color: theme.warning,
      bg: theme.warning + '18',
    },
    {
      label: 'Saved',
      value: `$${saved.toLocaleString()}`,
      icon: '★',
      color: theme.primary,
      bg: theme.primary + '18',
    },
  ];

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      {stats.map((stat) => (
        <Card key={stat.label} style={{ flex: 1, gap: spacing.sm, alignItems: 'center', paddingVertical: spacing.lg }}>
          <View style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: stat.bg,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ color: stat.color, fontSize: 18, fontWeight: '700' }}>{stat.icon}</Text>
          </View>
          <Text style={[typography.label, { color: theme.textSecondary }]}>{stat.label}</Text>
          <Text style={[typography.heading3, { color: theme.text }]}>{stat.value}</Text>
        </Card>
      ))}
    </View>
  );
}
