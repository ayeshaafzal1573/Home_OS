import { View, Text } from 'react-native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}

export function BarChart({ data, height = 160 }: BarChartProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height, gap: spacing.xs }}>
        {data.map((item, i) => {
          const barH = (item.value / maxVal) * (height - 20);
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text style={[typography.small, { color: theme.textSecondary, fontSize: 9 }]}>
                {item.value}
              </Text>
              <View style={{
                width: '100%', height: Math.max(barH, 4),
                borderRadius: borderRadius.sm,
                backgroundColor: item.color ?? theme.primary,
                opacity: 0.8,
              }} />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        {data.map((item, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[typography.small, { color: theme.textSecondary, fontSize: 10 }]}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
