import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Loader } from '../../../components';
import { BudgetCard } from '../components/BudgetCard';
import { StatCards } from '../components/StatCards';
import { PieChart } from '../components/PieChart';
import { QuickActions } from '../components/QuickActions';
import { UpcomingBills } from '../components/UpcomingBills';
import { PendingTasks } from '../components/PendingTasks';
import { RecentExpenses } from '../components/RecentExpenses';
import { useDashboard } from '../hooks/useDashboard';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function DashboardScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, refetch, isRefetching } = useDashboard();

  if (isLoading) return <Loader />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing.xxxxl + spacing.lg }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.xxl }}>
          <View style={{
            flexDirection: 'row', justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyBold, { color: theme.primary }]}>
                {getGreeting()}
              </Text>
              <Text style={[typography.display, { color: theme.text, marginTop: 2 }]} numberOfLines={1}>
                {user?.name?.split(' ')[0]}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
              <TouchableOpacity style={{
                width: 44, height: 44, borderRadius: 22,
                backgroundColor: theme.secondary,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontSize: 20 }}>🔔</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{
                width: 44, height: 44, borderRadius: 22,
                backgroundColor: theme.primary,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '700' }}>
                  {user?.name?.charAt(0)?.toUpperCase() ?? 'H'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {data && (
            <>
              <BudgetCard
                month={data.month}
                year={data.year}
                budgetUsed={data.budgetUsed}
                totalBudget={data.totalBudget}
                budgetRemaining={data.budgetRemaining}
                budgetProgress={data.budgetProgress}
              />

              <StatCards
                income={data.income}
                spent={data.spent}
                saved={data.saved}
              />

              {data.spendingByCategory && data.spendingByCategory.length > 0 && (
                <View>
                  <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
                    Spending by Category
                  </Text>
                  <PieChart data={data.spendingByCategory} />
                </View>
              )}

              <QuickActions />

              <UpcomingBills bills={data.upcomingBills} />

              {data.pendingTasks && data.pendingTasks.length > 0 && (
                <PendingTasks tasks={data.pendingTasks} />
              )}

              <RecentExpenses expenses={data.recentExpenses} />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
