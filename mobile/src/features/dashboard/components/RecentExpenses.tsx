import { View, Text } from 'react-native';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { Expense } from '../../../types';

interface RecentExpensesProps {
  expenses: Expense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  if (!expenses || expenses.length === 0) return null;

  return (
    <View>
      <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
        Recent Expenses
      </Text>
      <View style={{ gap: spacing.sm }}>
        {expenses.map((expense) => (
          <Card key={expense.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: theme.secondary,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Text style={{ fontSize: 18 }}>
                {expense.category?.icon ?? '📦'}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.body, { color: theme.text }]} numberOfLines={1}>
                {expense.description}
              </Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>
                {expense.category?.name ?? 'Uncategorized'}
                {expense.paidBy ? ` · ${expense.paidBy.name}` : ''}
              </Text>
            </View>
            <Text style={[typography.bodyBold, { color: theme.text }]}>
              Rs. {Number(expense.amount).toFixed(2)}
            </Text>
          </Card>
        ))}
      </View>
    </View>
  );
}
