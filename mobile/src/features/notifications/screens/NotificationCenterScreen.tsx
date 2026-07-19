import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { useNotifications, useUnreadCount, useMarkAsRead, useMarkAllAsRead } from '../hooks/useNotifications';
import type { Notification, RootStackParamList } from '../../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

const typeIcons: Record<string, keyof typeof Feather.glyphMap> = {
  BILL_REMINDER: 'file-text',
  BILL_OVERDUE: 'alert-triangle',
  EXPENSE_SHARED: 'credit-card',
  TASK_ASSIGNED: 'clipboard',
  TASK_COMPLETED: 'check-circle',
  GROCERY_UPDATED: 'shopping-cart',
  MEMBER_JOINED: 'user-plus',
  BUDGET_ALERT: 'bar-chart-2',
  WARRANTY_EXPIRY: 'tool',
  MAINTENANCE_REMINDER: 'settings',
  SUBSCRIPTION_RENEWAL: 'refresh-cw',
  AI_INSIGHT: 'cpu',
  DIGEST: 'mail',
  SYSTEM: 'bell',
};

function getTimeAgo(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = now - date;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function handleNotificationPress(
  notification: Notification,
  navigation: NativeStackNavigationProp<RootStackParamList>,
  markAsRead: (id: string) => void,
) {
  if (!notification.read) {
    markAsRead(notification.id);
  }

  const data = notification.data;
  if (!data) return;

  const screen = data.screen as string;
  const params = data.params as Record<string, string> | undefined;

  if (screen) {
    (navigation as any).navigate(screen, params);
  }
}

export function NotificationCenterScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, refetch, isRefetching } = useNotifications();
  const { data: unreadCount } = useUnreadCount();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  const notifications = data?.notifications ?? [];
  const hasUnread = (unreadCount ?? 0) > 0;

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => handleNotificationPress(item, navigation, markAsRead.mutate)}
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        padding: spacing.lg,
        backgroundColor: item.read ? theme.card : theme.surface,
        borderLeftWidth: 3,
        borderLeftColor: item.read ? 'transparent' : theme.primary,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
      }}
      activeOpacity={0.7}
    >
      <View style={{
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: theme.secondary,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Feather name={typeIcons[item.type] ?? 'bell'} size={18} color={theme.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[typography.bodyBold, { color: theme.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.body && (
          <Text style={[typography.caption, { color: theme.textSecondary }]} numberOfLines={2}>
            {item.body}
          </Text>
        )}
        <Text style={[typography.caption, { color: theme.textSecondary, fontSize: 11, marginTop: 2 }]}>
          {getTimeAgo(item.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <View style={{
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: spacing.xl, paddingVertical: spacing.lg,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[typography.heading1, { color: theme.text }]}>Notifications</Text>
      </View>
      {hasUnread && (
        <TouchableOpacity onPress={() => markAllAsRead.mutate()}>
          <Text style={[typography.bodyBold, { color: theme.primary }]}>Mark all read</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const ListEmpty = () => (
    <View style={{
      flex: 1, alignItems: 'center', justifyContent: 'center',
      paddingTop: spacing.xxxxl * 2,
    }}>
      <Feather name="bell" size={48} color={theme.textSecondary} style={{ marginBottom: spacing.lg }} />
      <Text style={[typography.body, { color: theme.textSecondary }]}>No notifications yet</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xxxxl }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      />
    </SafeAreaView>
  );
}
