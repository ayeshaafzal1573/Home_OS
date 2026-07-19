import { useRef, useEffect } from 'react';
import { View, Text, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';

interface BudgetCardProps {
  month: string;
  year: number;
  budgetUsed: number;
  totalBudget: number;
  budgetRemaining: number;
  budgetProgress: number;
}

export function BudgetCard({
  month,
  year,
  budgetUsed,
  totalBudget,
  budgetRemaining,
  budgetProgress,
}: BudgetCardProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.02, duration: 2200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
      ]),
    );
    loop.start();

    Animated.timing(progressAnim, {
      toValue: Math.min(budgetProgress, 100),
      duration: 900,
      useNativeDriver: false,
    }).start();

    return () => loop.stop();
  }, [budgetProgress]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const isOverBudget = budgetProgress > 80;

  return (
    <Animated.View
      style={{
        transform: [{ scale: pulseAnim }],
        borderRadius: borderRadius.lg ?? 24,
        shadowColor: isDark ? '#000' : '#6C63FF',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.5 : 0.25,
        shadowRadius: 24,
        elevation: 10,
      }}
    >
      {/* Base gradient — gives the glass something colourful to sit on top of */}
      <LinearGradient
        colors={
          isDark
            ? ['#241F4D', '#4C3FBF', '#6C63FF']
            : ['#7C6BFF', '#9D7CFF', '#B79BFF']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: borderRadius.lg ?? 24,
          overflow: 'hidden',
        }}
      >
        {/* Glass layer */}
        <BlurView
          intensity={Platform.OS === 'ios' ? 40 : 60}
          tint={isDark ? 'dark' : 'light'}
          style={{
            padding: spacing.xl,
            gap: spacing.md,
            borderWidth: 1,
            borderColor: isDark
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(255,255,255,0.35)',
            borderRadius: borderRadius.lg ?? 24,
          }}
        >
          {/* Subtle top highlight for that frosted-glass sheen */}
          <LinearGradient
            colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 0.6 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '55%',
              borderTopLeftRadius: borderRadius.lg ?? 24,
              borderTopRightRadius: borderRadius.lg ?? 24,
            }}
          />

          <Text
            style={[
              typography.caption,
              {
                color: isDark ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.85)',
                letterSpacing: 1.2,
                fontWeight: '600',
                textTransform: 'uppercase',
              },
            ]}
          >
            {month} {year} · Budget
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs }}>
            <Text
              style={[
                typography.number,
                {
                  color: '#FFFFFF',
                  textShadowColor: 'rgba(0,0,0,0.15)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 4,
                },
              ]}
            >
              Rs. {budgetUsed.toLocaleString()}
            </Text>
            <Text
              style={[
                typography.body,
                { color: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.75)' },
              ]}
            >
              of Rs. {totalBudget.toLocaleString()}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={[typography.bodyBold, { color: '#FFFFFF' }]}>
              Rs. {budgetRemaining.toLocaleString()} left
            </Text>

            {/* Small pill badge, common on premium iOS cards */}
            <View
              style={{
                paddingHorizontal: spacing.sm,
                paddingVertical: 2,
                borderRadius: 999,
                backgroundColor: isOverBudget
                  ? 'rgba(245,158,11,0.25)'
                  : 'rgba(255,255,255,0.18)',
                borderWidth: 1,
                borderColor: isOverBudget
                  ? 'rgba(245,158,11,0.4)'
                  : 'rgba(255,255,255,0.25)',
              }}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color: isOverBudget ? '#FDE68A' : 'rgba(255,255,255,0.85)',
                    fontWeight: '600',
                  },
                ]}
              >
                {Math.round(budgetProgress)}%
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View
            style={{
              height: 8,
              borderRadius: 4,
              backgroundColor: 'rgba(255,255,255,0.18)',
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={{
                width: progressWidth,
                height: 8,
                borderRadius: 4,
                backgroundColor: isOverBudget ? '#F59E0B' : '#FFFFFF',
                shadowColor: isOverBudget ? '#F59E0B' : '#FFFFFF',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 4,
              }}
            />
          </View>
        </BlurView>
      </LinearGradient>
    </Animated.View>
  );
}