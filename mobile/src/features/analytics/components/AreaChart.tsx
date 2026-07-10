import { View, Text } from 'react-native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';

interface AreaChartProps {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
}

export function AreaChart({ data, height = 140, color }: AreaChartProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const chartColor = color ?? theme.primary;

  const points = data.map((d, i) => ({
    x: i,
    y: (1 - d.value / maxVal) * (height - 20),
    value: d.value,
    label: d.label,
  }));

  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ height, justifyContent: 'flex-end' }}>
        {points.map((p, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: `${(i / Math.max(points.length - 1, 1)) * 100}%`,
              bottom: p.y,
              width: 8, height: 8, borderRadius: 4,
              backgroundColor: chartColor,
              marginLeft: -4,
              shadowColor: chartColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.5,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <View style={{
              position: 'absolute', bottom: 12, left: -12, width: 32,
              alignItems: 'center',
            }}>
              <Text style={[typography.small, { color: theme.textSecondary, fontSize: 9 }]}>
                {p.value}
              </Text>
            </View>
          </View>
        ))}
        {points.slice(0, -1).map((p, i) => {
          const next = points[i + 1];
          const lineH = Math.abs(p.y - next.y);
          const lineAngle = Math.atan2(next.y - p.y, 1) * (180 / Math.PI);
          const isUp = next.y < p.y;
          return (
            <View
              key={`line-${i}`}
              style={{
                position: 'absolute',
                left: `${(i / Math.max(points.length - 1, 1)) * 100 + 4}%`,
                bottom: isUp ? p.y - 4 : p.y + 4,
                width: `${100 / Math.max(points.length - 1, 1) - 8}%`,
                height: 2,
                backgroundColor: chartColor + '60',
                transform: [{ rotate: `${lineAngle}deg` }],
              }}
            />
          );
        })}
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 1,
          backgroundColor: theme.border,
        }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {data.map((d, i) => (
          <Text key={i} style={[typography.small, { color: theme.textSecondary, fontSize: 9 }]}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
