import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card, Loader } from '../../../components';
import { DashboardCard } from '../components/DashboardCard';
import { useDashboard } from '../hooks/useDashboard';

export function DashboardScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, refetch, isRefetching } = useDashboard();

  if (isLoading) return <Loader />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <Text style={[typography.heading1, { color: theme.text }]}>
        Welcome, {user?.name?.split(' ')[0]}
      </Text>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DashboardCard
          title="Monthly Spending"
          value={`$${data?.monthlySpending ?? 0}`}
          icon="💰"
        />
        <DashboardCard
          title="Pending Tasks"
          value={data?.pendingTaskCount ?? 0}
          icon="✅"
        />
      </View>

      {data?.upcomingBills && data.upcomingBills.length > 0 && (
        <Card>
          <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
            Upcoming Bills
          </Text>
          <View style={{ gap: spacing.sm }}>
            {data.upcomingBills.map((bill) => (
              <View key={bill.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[typography.body, { color: theme.text }]}>{bill.billType}</Text>
                <Text style={[typography.bodyBold, { color: theme.warning }]}>
                  ${Number(bill.amount).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {data?.recentExpenses && data.recentExpenses.length > 0 && (
        <Card>
          <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
            Recent Expenses
          </Text>
          <View style={{ gap: spacing.sm }}>
            {data.recentExpenses.map((expense) => (
              <View key={expense.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View>
                  <Text style={[typography.body, { color: theme.text }]}>{expense.description}</Text>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>
                    {expense.category.name}
                  </Text>
                </View>
                <Text style={[typography.bodyBold, { color: theme.text }]}>
                  ${Number(expense.amount).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {data?.groceryProgress && data.groceryProgress.length > 0 && (
        <Card>
          <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
            Grocery Progress
          </Text>
          <View style={{ gap: spacing.sm }}>
            {data.groceryProgress.map((list) => (
              <View key={list.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[typography.body, { color: theme.text }]}>{list.name}</Text>
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  {list.completed}/{list.total}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}
    </ScrollView>
  );
}
