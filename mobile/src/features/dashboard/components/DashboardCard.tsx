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
      <View style={{
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: theme.secondary,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <Text style={[typography.caption, { color: theme.textSecondary, marginTop: spacing.xs }]}>{title}</Text>
      <Text style={[typography.heading2, { color: theme.text }]}>{value}</Text>
    </Card>
  );
}
