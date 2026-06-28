import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card, Button, Input, BottomSheet, EmptyState, Loader, useToast } from '../../../components';
import { useBills, useCreateBill, useMarkBillPaid, useDeleteBill } from '../hooks/useBills';
import { BILL_TYPES } from '../../../constants';

export function BillsScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { data, isLoading, refetch, isRefetching } = useBills();
  const createMutation = useCreateBill();
  const markPaidMutation = useMarkBillPaid();
  const deleteMutation = useDeleteBill();
  const [showSheet, setShowSheet] = useState(false);
  const [form, setForm] = useState({ billType: '', amount: '', dueDate: '' });

  const handleCreate = async () => {
    if (!form.billType || !form.amount || !form.dueDate) {
      toast.show({ message: 'Please fill all fields', type: 'warning' });
      return;
    }
    try {
      await createMutation.mutateAsync({
        billType: form.billType,
        amount: parseFloat(form.amount),
        dueDate: new Date(form.dueDate).toISOString(),
      });
      toast.show({ message: 'Bill added', type: 'success' });
      setShowSheet(false);
      setForm({ billType: '', amount: '', dueDate: '' });
    } catch {
      toast.show({ message: 'Failed to add bill', type: 'error' });
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'PAID': return theme.success;
      case 'OVERDUE': return theme.error;
      default: return theme.warning;
    }
  };

  if (isLoading) return <Loader />;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.md }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Bills</Text>
      </View>

      <FlatList
        data={data?.bills ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="📄" title="No bills" subtitle="Add your first bill" />}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: theme.text }]}>{item.billType}</Text>
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  Due: {new Date(item.dueDate).toLocaleDateString()}
                </Text>
                <View style={{
                  alignSelf: 'flex-start',
                  paddingHorizontal: spacing.sm,
                  paddingVertical: 2,
                  borderRadius: 8,
                  backgroundColor: statusColor(item.status) + '20',
                  marginTop: spacing.xs,
                }}>
                  <Text style={[typography.small, { color: statusColor(item.status), fontWeight: '700' }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
                <Text style={[typography.heading3, { color: theme.text }]}>
                  ${Number(item.amount).toFixed(2)}
                </Text>
                {item.status !== 'PAID' && (
                  <TouchableOpacity onPress={() => markPaidMutation.mutate(item.id)}>
                    <Text style={[typography.caption, { color: theme.success }]}>Mark Paid</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => deleteMutation.mutate(item.id)}>
                  <Text style={[typography.caption, { color: theme.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0 }}>
        <Button title="Add Bill" onPress={() => setShowSheet(true)} />
      </View>

      <BottomSheet visible={showSheet} onClose={() => setShowSheet(false)} title="Add Bill">
        <View style={{ gap: spacing.lg }}>
          <Text style={[typography.captionBold, { color: theme.textSecondary }]}>Bill Type</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {BILL_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setForm({ ...form, billType: type })}
                style={{
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  backgroundColor: form.billType === type ? theme.primary : theme.input,
                  borderRadius: 20,
                }}
              >
                <Text style={[typography.caption, { color: form.billType === type ? '#fff' : theme.text }]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Amount"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={form.amount}
            onChangeText={(v) => setForm({ ...form, amount: v })}
          />
          <Input
            label="Due Date"
            placeholder="YYYY-MM-DD"
            value={form.dueDate}
            onChangeText={(v) => setForm({ ...form, dueDate: v })}
          />
          <Button title="Save" onPress={handleCreate} loading={createMutation.isPending} />
        </View>
      </BottomSheet>
    </View>
  );
}
