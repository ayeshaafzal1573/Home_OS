import { useRef, useEffect } from 'react';
import { View, Text, Animated, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Feather } from '@expo/vector-icons';

interface StatCardsProps {
  income: number;
  spent: number;
  saved: number;
}

export function StatCards({ income, spent, saved }: StatCardsProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const { width } = useWindowDimensions();

  // Breakpoints: small phones (SE etc.), normal phones, tablets
  const isSmall = width < 360;
  const isTablet = width >= 768;

  const stats = [
    {
      label: 'Income',
      value: `Rs: ${income.toLocaleString()}`,
      icon: 'arrow-down-left' as const,

      color: theme.success,
      gradient: isDark
        ? ['rgba(52,199,89,0.28)', 'rgba(52,199,89,0.06)']
        : ['rgba(52,199,89,0.22)', 'rgba(52,199,89,0.05)'],
    },
    {
      label: 'Spent',
      value: `Rs: ${spent.toLocaleString()}`,
      icon: 'arrow-up-right' as const,
      color: theme.warning,
      gradient: isDark
        ? ['rgba(245,158,11,0.28)', 'rgba(245,158,11,0.06)']
        : ['rgba(245,158,11,0.22)', 'rgba(245,158,11,0.05)'],
    },
    {
      label: 'Saved',
      value: `Rs: ${saved.toLocaleString()}`,
      icon: 'trending-up' as const,
      color: theme.primary,
      gradient: isDark
        ? ['rgba(108,99,255,0.28)', 'rgba(108,99,255,0.06)']
        : ['rgba(108,99,255,0.22)', 'rgba(108,99,255,0.05)'],
    },
  ];

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: isSmall ? 'wrap' : 'nowrap',
        gap: isSmall ? spacing.xs : spacing.sm,
      }}
    >
      {stats.map((stat, i) => (
        <StatCardItem
          key={stat.label}
          stat={stat}
          theme={theme}
          isDark={isDark}
          index={i}
          isSmall={isSmall}
          isTablet={isTablet}
          minWidth={isSmall ? '30%' : undefined}
        />
      ))}
    </View>
  );
}

function StatCardItem({ stat, theme, isDark, index, isSmall, isTablet, minWidth }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const iconSize = isSmall ? 34 : isTablet ? 52 : 44;
  const iconFontSize = isSmall ? 14 : isTablet ? 20 : 18;
  const valueFontSize = isSmall ? 14 : isTablet ? 20 : undefined; // undefined => typography default

  return (
    <Animated.View
      style={{
        flex: isSmall ? undefined : 1,
        width: minWidth,
        minWidth: isSmall ? '30%' : undefined,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <Card
        style={{
          gap: isSmall ? spacing.xs : spacing.sm,
          alignItems: 'center',
          paddingVertical: isSmall ? spacing.sm : spacing.lg,
          paddingHorizontal: isSmall ? spacing.xs : spacing.md,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
          backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
          shadowColor: isDark ? '#000' : stat.color,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isDark ? 0.3 : 0.12,
          shadowRadius: 12,
          elevation: 3,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize / 2,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)',
          }}
        >
          <LinearGradient
            colors={stat.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <Feather name={stat.icon} size={iconFontSize} color={stat.color} />
        </View>

        <Text
          numberOfLines={1}
          style={[
            typography.label,
            {
              color: theme.textSecondary,
              letterSpacing: 0.3,
              fontSize: isSmall ? 11 : undefined,
            },
          ]}
        >
          {stat.label}
        </Text>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[
            typography.heading3,
            {
              color: theme.text,
              fontWeight: '700',
              fontSize: valueFontSize,
            },
          ]}
        >
          {stat.value}
        </Text>
      </Card>
    </Animated.View>
  );
}