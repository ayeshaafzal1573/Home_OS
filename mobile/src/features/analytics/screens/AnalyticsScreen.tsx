import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { SkeletonLoader } from '../../../components';
import { useAnalytics } from '../hooks/useAnalytics';
import { PieChart } from '../../dashboard/components/PieChart';
import { BarChart } from '../components/BarChart';
import { AreaChart } from '../components/AreaChart';
import type { RootStackParamList } from '../../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

function AnalyticsSkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, gap: spacing.xxl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <SkeletonLoader width={24} height={24} />
          <SkeletonLoader width={120} height={28} />
        </View>
        <View style={{ backgroundColor: theme.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.sm }}>
          <SkeletonLoader width="60%" height={18} />
          <SkeletonLoader width="100%" height={120} />
        </View>
        <View style={{ backgroundColor: theme.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.sm }}>
          <SkeletonLoader width="50%" height={18} />
          <SkeletonLoader width="100%" height={100} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <SkeletonLoader width="33%" height={80} />
          <SkeletonLoader width="33%" height={80} />
          <SkeletonLoader width="33%" height={80} />
        </View>
        <View style={{ backgroundColor: theme.surface, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.sm }}>
          <SkeletonLoader width="40%" height={18} />
          <SkeletonLoader width="100%" height={10} />
          <SkeletonLoader width="100%" height={100} />
        </View>
      </View>
    </SafeAreaView>
  );
}

export function AnalyticsScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, refetch, isRefetching } = useAnalytics();

  const glassCard = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
    padding: spacing.lg,
  };

  if (isLoading) return <AnalyticsSkeleton theme={theme} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, gap: spacing.xxl, paddingBottom: spacing.xxxxl * 2 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[typography.heading1, { color: theme.text }]}>Analytics</Text>
        </View>

          {data && (
          <>
            {/* Stat Cards */}

            {/* Bar Chart - Category Breakdown */}
            {data.spendingByCategory && data.spendingByCategory.length > 0 && (
              <View style={glassCard}>
                <Text style={[typography.bodyBold, { color: theme.text, marginBottom: spacing.md }]}>
                  Category Breakdown
                </Text>
                <BarChart
                  data={data.spendingByCategory.map((c) => ({
                    label: c.category.slice(0, 4),
                    value: c.amount,
                    color: c.color,
                  }))}
                />
              </View>
            )}

            {/* Area Chart - Daily Spending Trend */}
            {data.recentExpenses && data.recentExpenses.length > 1 && (
              <View style={glassCard}>
                <Text style={[typography.bodyBold, { color: theme.text, marginBottom: spacing.md }]}>
                  Spending Trend
                </Text>
                <AreaChart
                  data={data.recentExpenses.slice(-7).map((e) => ({
                    label: new Date(e.expenseDate).toLocaleDateString('en', { weekday: 'short' }),
                    value: e.amount,
                  }))}
                  color={theme.primary}
                />
              </View>
            )}
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Income</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Feather name="trending-up" size={14} color={theme.success} />
                  <Text style={[typography.bodyBold, { color: theme.success }]}>
                    Rs.{data.income.toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Spent</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Feather name="trending-down" size={14} color={theme.warning} />
                  <Text style={[typography.bodyBold, { color: theme.warning }]}>
                    Rs.{data.spent.toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Saved</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Feather name="trending-up" size={14} color={theme.primary} />
                  <Text style={[typography.bodyBold, { color: theme.primary }]}>
                    Rs.{data.saved.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Budget Progress */}
            <View style={glassCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
                <Text style={[typography.bodyBold, { color: theme.text }]}>Budget Overview</Text>
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  {data.month} {data.year}
                </Text>
              </View>
              <View style={{ height: 10, borderRadius: 5, backgroundColor: theme.border, overflow: 'hidden' }}>
                <View style={{
                  width: `${Math.min(data.budgetProgress, 100)}%`,
                  height: 10, borderRadius: 5,
                  backgroundColor: data.budgetProgress > 80 ? theme.warning : theme.primary,
                }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm }}>
                <Text style={[typography.small, { color: theme.textSecondary }]}>
                  Rs.{data.budgetUsed.toLocaleString()} used
                </Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>
                  Rs.{data.budgetRemaining.toLocaleString()} left
                </Text>
              </View>
            </View>

            {/* Pie Chart - Category */}
            {data.spendingByCategory && data.spendingByCategory.length > 0 && (
              <View style={glassCard}>
                <Text style={[typography.bodyBold, { color: theme.text, marginBottom: spacing.md }]}>
                  Spending by Category
                </Text>
                <PieChart data={data.spendingByCategory} />
              </View>
            )}

            {/* Summary Cards */}
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Feather name="file-text" size={22} color={theme.warning} />
                <Text style={[typography.heading2, { color: theme.text }]}>
                  {data.upcomingBills.length}
                </Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Bills Due</Text>
              </View>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Feather name="check-square" size={22} color={theme.primary} />
                <Text style={[typography.heading2, { color: theme.text }]}>
                  {data.pendingTaskCount}
                </Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Tasks</Text>
              </View>
              <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
                <Feather name="shopping-cart" size={22} color={theme.success} />
                <Text style={[typography.heading2, { color: theme.text }]}>
                  {data.groceryProgress.length}
                </Text>
                <Text style={[typography.small, { color: theme.textSecondary }]}>Lists</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
