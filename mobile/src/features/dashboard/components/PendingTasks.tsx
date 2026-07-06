import { View, Text } from 'react-native';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { Task } from '../../../types';

interface PendingTasksProps {
  tasks: Task[];
}

export function PendingTasks({ tasks }: PendingTasksProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  if (!tasks || tasks.length === 0) return null;

  return (
    <View>
      <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
        Pending Tasks
      </Text>
      <View style={{ gap: spacing.sm }}>
        {tasks.slice(0, 5).map((task) => (
          <Card key={task.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{
              width: 8, height: 8, borderRadius: 4,
              backgroundColor: task.dueDate && new Date(task.dueDate) < new Date()
                ? theme.error : theme.warning,
            }} />
            <View style={{ flex: 1 }}>
              <Text style={[typography.body, { color: theme.text }]} numberOfLines={1}>
                {task.title}
              </Text>
              {task.assignedTo && (
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  {task.assignedTo.name}
                </Text>
              )}
            </View>
            {task.dueDate && (
              <Text style={[typography.caption, {
                color: new Date(task.dueDate) < new Date() ? theme.error : theme.textSecondary,
              }]}>
                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            )}
          </Card>
        ))}
      </View>
    </View>
  );
}
