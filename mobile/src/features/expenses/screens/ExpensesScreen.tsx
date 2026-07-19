import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Card, Button, Input, BottomSheet, EmptyState, SkeletonLoader, useToast, DatePickerInput } from '../../../components';
import { useExpenses, useExpenseCategories, useCreateExpense, useDeleteExpense } from '../hooks/useExpenses';
import { useAuthStore } from '../../../store';

function ExpensesSkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <SkeletonLoader width={140} height={28} />
        <View style={{ marginTop: spacing.xs }}>
          <SkeletonLoader width={100} height={16} />
        </View>
      </View>
      <View style={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{
            backgroundColor: theme.surface,
            borderRadius: borderRadius.lg,
            padding: spacing.lg,
            gap: spacing.sm,
          }}>
            <SkeletonLoader width="70%" height={18} />
            <SkeletonLoader width="50%" height={14} />
            <SkeletonLoader width="40%" height={14} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <SkeletonLoader width={60} height={18} />
              <SkeletonLoader width={40} height={14} />
            </View>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

export function ExpensesScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const { data, isLoading, refetch, isRefetching, isError } = useExpenses();
  const { data: categories } = useExpenseCategories();
  const createMutation = useCreateExpense();
  const deleteMutation = useDeleteExpense();
  const [showSheet, setShowSheet] = useState(false);
  const [form, setForm] = useState({ categoryId: '', amount: '', description: '', expenseDate: new Date().toISOString().split('T')[0], paidById: '' });

  const handleCreate = async () => {
    if (!form.categoryId || !form.amount || !form.description || !form.paidById) {
      toast.show({ message: 'Please fill all fields', type: 'warning' });
      return;
    }
    try {
      await createMutation.mutateAsync({
        categoryId: form.categoryId,
        amount: parseFloat(form.amount),
        description: form.description,
        expenseDate: new Date(form.expenseDate).toISOString(),
        paidById: form.paidById,
      });
      toast.show({ message: 'Expense added', type: 'success' });
      setShowSheet(false);
      setForm({ categoryId: '', amount: '', description: '', expenseDate: new Date().toISOString().split('T')[0], paidById: '' });
    } catch {
      toast.show({ message: 'Failed to add expense', type: 'error' });
    }
  };

  if (isLoading) return <ExpensesSkeleton theme={theme} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Expenses</Text>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
          Track your spending
        </Text>
      </View>

      <FlatList
        data={data?.expenses ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md, paddingBottom: spacing.xxxxl }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="💰" title="No expenses yet" subtitle="Add your first expense" />}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: theme.text }]}>{item.description}</Text>
                <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 2 }]}>
                  {item.category.name} • {new Date(item.expenseDate).toLocaleDateString()}
                </Text>
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  Paid by {item.paidBy.name}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
                <Text style={[typography.bodyBold, { color: theme.error }]}>
                  Rs. {Number(item.amount).toFixed(2)}
                </Text>
                <TouchableOpacity onPress={() => deleteMutation.mutate(item.id)}>
                  <Text style={[typography.small, { color: theme.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0, paddingBottom: spacing.xxl }}>
        <Button title="Add Expense" onPress={() => setShowSheet(true)} />
      </View>

      <BottomSheet visible={showSheet} onClose={() => setShowSheet(false)} title="Add Expense">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Description"
            placeholder="What was this for?"
            value={form.description}
            onChangeText={(v) => setForm({ ...form, description: v })}
          />
          <Input
            label="Amount"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={form.amount}
            onChangeText={(v) => setForm({ ...form, amount: v })}
          />
          <DatePickerInput
            label="Date"
            value={form.expenseDate}
            onChange={(v) => setForm({ ...form, expenseDate: v })}
          />

          <Text style={[typography.label, { color: theme.textSecondary }]}>Category</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {categories?.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setForm({ ...form, categoryId: cat.id })}
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                  backgroundColor: form.categoryId === cat.id ? theme.primary : theme.input,
                  borderRadius: borderRadius.full,
                }}
              >
                <Text style={[typography.caption, { color: form.categoryId === cat.id ? '#fff' : theme.text }]}>
                  {cat.icon} {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[typography.label, { color: theme.textSecondary }]}>Paid By</Text>
          <TouchableOpacity
            onPress={() => user && setForm({ ...form, paidById: user.id })}
            style={{
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.sm,
              backgroundColor: form.paidById === user?.id ? theme.primary : theme.input,
              borderRadius: borderRadius.full,
              alignSelf: 'flex-start',
            }}
          >
            <Text style={[typography.caption, { color: form.paidById === user?.id ? '#fff' : theme.text }]}>
              {user?.name ?? 'Me'}
            </Text>
          </TouchableOpacity>

          <Button title="Save" onPress={handleCreate} loading={createMutation.isPending} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
