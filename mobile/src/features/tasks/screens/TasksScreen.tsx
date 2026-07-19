import { useRef, useEffect } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Card, Button, Input, BottomSheet, EmptyState, SkeletonLoader, useToast, DatePickerInput } from '../../../components';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks';

const statusColors: Record<string, string> = {
  TODO: '#F59E0B',
  IN_PROGRESS: '#6C63FF',
  DONE: '#10B981',
};

function TaskItem({ item, index, onStatusChange, onDelete, theme }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 400, delay: index * 80, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity onPress={() => onStatusChange(item.id, item.status)} activeOpacity={0.7}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
              <View style={{
                width: 24, height: 24, borderRadius: 12,
                borderWidth: 2, borderColor: item.status === 'DONE' ? theme.success : theme.primary,
                backgroundColor: item.status === 'DONE' ? theme.success : 'transparent',
                alignItems: 'center', justifyContent: 'center',
                marginTop: 2,
              }}>
                {item.status === 'DONE' && (
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>✓</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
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
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
                  {item.dueDate && (
                    <Text style={[typography.small, { color: theme.warning }]}>
                      Due: {new Date(item.dueDate).toLocaleDateString()}
                    </Text>
                  )}
                  {item.assignedTo && (
                    <Text style={[typography.small, { color: theme.textSecondary }]}>
                      {item.assignedTo.name}
                    </Text>
                  )}
                </View>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: spacing.xs }}>
              <View style={{
                paddingHorizontal: spacing.sm,
                paddingVertical: 3,
                borderRadius: borderRadius.sm,
                backgroundColor: statusColors[item.status] + '20',
              }}>
                <Text style={[typography.small, { color: statusColors[item.status], fontWeight: '700' }]}>
                  {item.status.replace('_', ' ')}
                </Text>
              </View>
              <TouchableOpacity onPress={() => onDelete(item.id)}>
                <Text style={[typography.small, { color: theme.error }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    </Animated.View>
  );
}

function TasksSkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <SkeletonLoader width={100} height={28} />
        <View style={{ marginTop: spacing.xs }}>
          <SkeletonLoader width={200} height={16} />
        </View>
      </View>
      <View style={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{
            backgroundColor: theme.surface,
            borderRadius: borderRadius.lg,
            padding: spacing.lg,
            flexDirection: 'row',
            gap: spacing.md,
          }}>
            <SkeletonLoader width={24} height={24} circle />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <SkeletonLoader width="80%" height={18} />
              <SkeletonLoader width="60%" height={14} />
              <SkeletonLoader width="40%" height={12} />
            </View>
            <View style={{ gap: spacing.xs, alignItems: 'flex-end' }}>
              <SkeletonLoader width={70} height={20} />
              <SkeletonLoader width={40} height={12} />
            </View>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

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

  if (isLoading) return <TasksSkeleton theme={theme} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Tasks</Text>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
          Keep track of what needs to get done
        </Text>
      </View>

      <FlatList
        data={data?.tasks ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md, paddingBottom: spacing.xxxxl }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="✅" title="No tasks" subtitle="Add your first task" />}
        renderItem={({ item, index }) => (
          <TaskItem
            item={item}
            index={index}
            theme={theme}
            onStatusChange={handleStatusChange}
            onDelete={(id: string) => deleteMutation.mutate(id)}
          />
        )}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0, paddingBottom: spacing.xxl }}>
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
          <DatePickerInput
            label="Due Date (optional)"
            value={form.dueDate}
            onChange={(v) => setForm({ ...form, dueDate: v })}
          />
          <Button title="Create" onPress={handleCreate} loading={createMutation.isPending} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
