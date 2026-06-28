import { View, Text } from 'react-native';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: string;
}

export function DashboardCard({ title, value, icon }: DashboardCardProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <Card style={{ flex: 1, gap: spacing.sm }}>
      <Text style={{ fontSize: 28 }}>{icon}</Text>
      <Text style={[typography.caption, { color: theme.textSecondary }]}>{title}</Text>
      <Text style={[typography.heading2, { color: theme.text }]}>{value}</Text>
    </Card>
  );
}
