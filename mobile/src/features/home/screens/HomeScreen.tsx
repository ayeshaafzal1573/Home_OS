import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { SkeletonLoader } from '../../../components';
import { BudgetCard } from '../../dashboard/components/BudgetCard';
import { StatCards } from '../../dashboard/components/StatCards';
import { PieChart } from '../../dashboard/components/PieChart';
import { QuickActions } from '../../dashboard/components/QuickActions';
import { UpcomingBills } from '../../dashboard/components/UpcomingBills';
import { PendingTasks } from '../../dashboard/components/PendingTasks';
import { RecentExpenses } from '../../dashboard/components/RecentExpenses';
import { useHome } from '../hooks/useHome';
import { useUnreadCount } from '../../notifications/hooks/useNotifications';
import type { RootStackParamList } from '../../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function HomeSkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, gap: spacing.xxl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ gap: spacing.xs }}>
            <SkeletonLoader width={100} height={16} />
            <SkeletonLoader width={160} height={28} />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <SkeletonLoader width={44} height={44} circle />
            <SkeletonLoader width={44} height={44} circle />
          </View>
        </View>
        <SkeletonLoader width="100%" height={120} />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <SkeletonLoader width="33%" height={80} />
          <SkeletonLoader width="33%" height={80} />
          <SkeletonLoader width="33%" height={80} />
        </View>
        <SkeletonLoader width="100%" height={160} />
        <SkeletonLoader width="100%" height={56} />
        <SkeletonLoader width="100%" height={56} />
        <SkeletonLoader width="100%" height={56} />
      </View>
    </SafeAreaView>
  );
}

export function HomeScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, refetch, isRefetching } = useHome();
  const { data: unreadCount } = useUnreadCount();

  if (isLoading) return <HomeSkeleton theme={theme} />;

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
              <TouchableOpacity
                onPress={() => navigation.navigate('Analytics')}
                style={{
                  width: 44, height: 44, borderRadius: 22,
                  backgroundColor: theme.secondary,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Feather name="bar-chart-2" size={20} color={theme.text} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('NotificationCenter')}
                style={{
                  width: 44, height: 44, borderRadius: 22,
                  backgroundColor: theme.secondary,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Feather name="bell" size={20} color={theme.text} />
                {(unreadCount ?? 0) > 0 && (
                  <View style={{
                    position: 'absolute', top: -2, right: -2,
                    width: 18, height: 18, borderRadius: 9,
                    backgroundColor: theme.error,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                      {unreadCount! > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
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
