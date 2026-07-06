import { View, Text } from 'react-native';
import Svg, { G, Path, Circle } from 'react-native-svg';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { SpendingByCategory } from '../../../types';

interface PieChartProps {
  data: SpendingByCategory[];
}

export function PieChart({ data }: PieChartProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  if (!data || data.length === 0) return null;

  const size = 160;
  const radius = 70;
  const center = size / 2;
  const total = data.reduce((s, d) => s + d.amount, 0);

  let currentAngle = 0;
  const slices = data.map((d) => {
    const percentage = total > 0 ? d.amount / total : 0;
    const angle = percentage * 360;
    const startAngle = currentAngle;
    currentAngle += angle;

    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((startAngle + angle - 90) * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;

    return {
      color: d.color,
      path: `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      percentage: (percentage * 100).toFixed(0),
      category: d.category,
      amount: d.amount,
    };
  });

  return (
    <View style={{
      flexDirection: 'row',
      gap: spacing.xxl,
      alignItems: 'center',
    }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${center}, ${center}`}>
          {slices.map((slice, i) => (
            <Path key={i} d={slice.path} fill={slice.color} />
          ))}
          <Circle cx={center} cy={center} r={40} fill={theme.card} />
        </G>
        <Text
          style={{
            position: 'absolute',
            top: center - 10,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: 20,
            fontWeight: '700',
            color: theme.text,
          }}
        >
          {/* Rendered as SVG <text> */}
        </Text>
      </Svg>

      <View style={{ gap: spacing.sm, flex: 1 }}>
        {data.map((d, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: d.color }} />
            <Text style={[typography.body, { color: theme.text, flex: 1 }]}>{d.category}</Text>
            <Text style={[typography.bodyBold, { color: theme.textSecondary }]}>
              ${d.amount.toLocaleString()}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
