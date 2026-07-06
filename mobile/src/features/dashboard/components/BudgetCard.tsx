import { useRef, useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.03, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <LinearGradient
        colors={scheme === 'dark' ? ['#1E1B3D', '#6C63FF'] : ['#6C63FF', '#9D7CFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: borderRadius.md,
          padding: spacing.xl,
          gap: spacing.md,
        }}
      >
        <Text style={[typography.caption, { color: 'rgba(255,255,255,0.7)', letterSpacing: 0.5 }]}>
          {month} {year} BUDGET
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs }}>
          <Text style={[typography.number, { color: '#FFFFFF' }]}>
            ${budgetUsed.toLocaleString()}
          </Text>
          <Text style={[typography.body, { color: 'rgba(255,255,255,0.6)' }]}>
            of ${totalBudget.toLocaleString()}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typography.bodyBold, { color: '#FFFFFF' }]}>
            ${budgetRemaining.toLocaleString()} left
          </Text>
        </View>

        <View style={{
          height: 6, borderRadius: 3,
          backgroundColor: 'rgba(255,255,255,0.2)',
          overflow: 'hidden',
        }}>
          <View
            style={{
              width: `${Math.min(budgetProgress, 100)}%` as any,
              height: 6, borderRadius: 3,
              backgroundColor: budgetProgress > 80 ? '#F59E0B' : '#EEEDFC',
            }}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
