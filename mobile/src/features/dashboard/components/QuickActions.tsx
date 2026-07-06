import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { MainTabParamList } from '../../../types';

const actions = [
  { label: 'Expense', icon: '💰', screen: 'Expenses' as keyof MainTabParamList },
  { label: 'Bills', icon: '📄', screen: 'Bills' as keyof MainTabParamList },
  { label: 'Task', icon: '✅', screen: 'Tasks' as keyof MainTabParamList },
  { label: 'Grocery', icon: '🛒', screen: 'Grocery' as keyof MainTabParamList },
];

export function QuickActions() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();

  return (
    <View>
      <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
        Quick Actions
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.label}
            activeOpacity={0.7}
            onPress={() => navigation.navigate(action.screen)}
            style={{ flex: 1 }}
          >
            <Card style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg }}>
              <View style={{
                width: 44, height: 44, borderRadius: 22,
                backgroundColor: theme.secondary,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontSize: 22 }}>{action.icon}</Text>
              </View>
              <Text style={[typography.captionBold, { color: theme.text }]}>{action.label}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
