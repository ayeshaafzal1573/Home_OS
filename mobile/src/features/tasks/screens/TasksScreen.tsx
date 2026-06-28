import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card, Button, Input, BottomSheet, EmptyState, Loader, useToast } from '../../../components';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks';

const statusColors: Record<string, string> = {
  TODO: '#f59e0b',
  IN_PROGRESS: '#3b82f6',
  DONE: '#22c55e',
};

export function TasksScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const { data, isLoading, refetch, isRefetching } = useTasks();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const [showSheet, setShowSheet] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });

  const handleCreate = async () => {
    if (!form.title.trim()) {
      toast.show({ message: 'Title is required', type: 'warning' });
      return;
    }
    try {
      await createMutation.mutateAsync({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        dueDate: form.dueDate || undefined,
        assignedToId: user?.id,
      });
      toast.show({ message: 'Task created', type: 'success' });
      setShowSheet(false);
      setForm({ title: '', description: '', dueDate: '' });
    } catch {
      toast.show({ message: 'Failed to create task', type: 'error' });
    }
  };

  const handleStatusChange = (id: string, currentStatus: string) => {
    const next: Record<string, string> = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'TODO' };
    updateMutation.mutate({ id, data: { status: next[currentStatus] } });
  };

  if (isLoading) return <Loader />;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.md }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Tasks</Text>
      </View>

      <FlatList
        data={data?.tasks ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="✅" title="No tasks" subtitle="Add your first task" />}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <TouchableOpacity
                onPress={() => handleStatusChange(item.id, item.status)}
                style={{ flex: 1 }}
              >
                <Text style={[
                  typography.bodyBold, { color: theme.text },
                  item.status === 'DONE' && { textDecorationLine: 'line-through', color: theme.textSecondary },
                ]}>
                  {item.title}
                </Text>
                {item.description && (
                  <Text style={[typography.caption, { color: theme.textSecondary, marginTop: spacing.xs }]}>
                    {item.description}
                  </Text>
                )}
                {item.dueDate && (
                  <Text style={[typography.small, { color: theme.warning, marginTop: spacing.xs }]}>
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </Text>
                )}
                {item.assignedTo && (
                  <Text style={[typography.small, { color: theme.textSecondary, marginTop: spacing.xs }]}>
                    Assigned to: {item.assignedTo.name}
                  </Text>
                )}
              </TouchableOpacity>
              <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
                <View style={{
                  paddingHorizontal: spacing.sm,
                  paddingVertical: 2,
                  borderRadius: 8,
                  backgroundColor: statusColors[item.status] + '20',
                }}>
                  <Text style={[typography.small, { color: statusColors[item.status], fontWeight: '700' }]}>
                    {item.status.replace('_', ' ')}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => deleteMutation.mutate(item.id)}>
                  <Text style={[typography.caption, { color: theme.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0 }}>
        <Button title="Add Task" onPress={() => setShowSheet(true)} />
      </View>

      <BottomSheet visible={showSheet} onClose={() => setShowSheet(false)} title="New Task">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Title"
            placeholder="Task title"
            value={form.title}
            onChangeText={(v) => setForm({ ...form, title: v })}
          />
          <Input
            label="Description (optional)"
            placeholder="Add details"
            value={form.description}
            onChangeText={(v) => setForm({ ...form, description: v })}
            multiline
          />
          <Input
            label="Due Date (optional)"
            placeholder="YYYY-MM-DD"
            value={form.dueDate}
            onChangeText={(v) => setForm({ ...form, dueDate: v })}
          />
          <Button title="Create" onPress={handleCreate} loading={createMutation.isPending} />
        </View>
      </BottomSheet>
    </View>
  );
}
