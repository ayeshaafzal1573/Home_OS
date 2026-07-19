import { useRef, useEffect } from 'react';
import { View, Text, Animated, useWindowDimensions } from 'react-native';
import Svg, { G, Path, Circle } from 'react-native-svg';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import type { SpendingByCategory } from '../../../types';

interface PieChartProps {
  data: SpendingByCategory[];
}

const GAP_DEGREES = 3; // small gap between slices for a premium "separated donut" look

export function PieChart({ data }: PieChartProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const { width } = useWindowDimensions();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }),
    ]).start();
  }, []);

  if (!data || data.length === 0) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <Text style={[typography.body, { color: theme.textSecondary }]}>
          No spending data yet
        </Text>
      </View>
    );
  }

  const isSmall = width < 360;
  const size = isSmall ? 130 : 160;
  const strokeWidth = isSmall ? 26 : 32;
  const radius = size / 2;
  const center = radius;
  const innerRadius = radius - strokeWidth;

  const total = data.reduce((s, d) => s + d.amount, 0);

  let currentAngle = 0;
  const slices = data.map((d) => {
    const percentage = total > 0 ? d.amount / total : 0;
    const rawAngle = percentage * 360;
    const angle = Math.max(rawAngle - GAP_DEGREES, 0);
    const startAngle = currentAngle + GAP_DEGREES / 2;
    currentAngle += rawAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = ((startAngle + angle) * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const ix1 = center + innerRadius * Math.cos(endRad);
    const iy1 = center + innerRadius * Math.sin(endRad);
    const ix2 = center + innerRadius * Math.cos(startRad);
    const iy2 = center + innerRadius * Math.sin(startRad);

    const largeArc = angle > 180 ? 1 : 0;

    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      'Z',
    ].join(' ');

    return {
      color: d.color,
      path,
      percentage: Math.round(percentage * 100),
      category: d.category,
      amount: d.amount,
    };
  });

  return (
    <View
      style={{
        flexDirection: isSmall ? 'column' : 'row',
        gap: isSmall ? spacing.lg : spacing.xxl,
        alignItems: 'center',
      }}
    >
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          width: size,
          height: size,
        }}
      >
        <Svg width={size} height={size}>
          <G rotation={-90} origin={`${center}, ${center}`}>
            {slices.map((slice, i) => (
              <Path key={i} d={slice.path} fill={slice.color} />
            ))}
          </G>
        </Svg>

        {/* Center label — overlaid as a native View, not inside the SVG */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={[typography.caption, { color: theme.textSecondary, marginBottom: 2 }]}>
            Total
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={{
              fontSize: isSmall ? 15 : 18,
              fontWeight: '700',
              color: theme.text,
              maxWidth: innerRadius * 1.7,
            }}
          >
            Rs. {total.toLocaleString()}
          </Text>
        </View>
      </Animated.View>

      <View style={{ gap: spacing.sm, flex: 1, width: isSmall ? '100%' : undefined }}>
        {slices.map((slice, i) => (
          <LegendRow key={slice.category} slice={slice} theme={theme} index={i} />
        ))}
      </View>
    </View>
  );
}

function LegendRow({ slice, theme, index }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        delay: 150 + index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        delay: 150 + index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        opacity: fadeAnim,
        transform: [{ translateX: slideAnim }],
      }}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 3,
          backgroundColor: slice.color,
        }}
      />
      <Text
        numberOfLines={1}
        style={[typography.body, { color: theme.text, flex: 1 }]}
      >
        {slice.category}
      </Text>
      <Text style={[typography.caption, { color: theme.textSecondary }]}>
        {slice.percentage}%
      </Text>
      <Text style={[typography.bodyBold, { color: theme.text, minWidth: 60, textAlign: 'right' }]}>
        Rs. {slice.amount.toLocaleString()}
      </Text>
    </Animated.View>
  );
}