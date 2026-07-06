import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useThemeStore } from '../store';
import { colors, typography, spacing } from '../theme';
import type { MainTabParamList } from '../types';
import { DashboardScreen } from '../features/dashboard/screens/DashboardScreen';
import { ExpensesScreen } from '../features/expenses/screens/ExpensesScreen';
import { BillsScreen } from '../features/bills/screens/BillsScreen';
import { GroceryScreen } from '../features/grocery/screens/GroceryScreen';
import { TasksScreen } from '../features/tasks/screens/TasksScreen';
import { HouseholdScreen } from '../features/household/screens/HouseholdScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<string, string> = {
  Dashboard: '📊',
  Expenses: '💰',
  Bills: '📄',
  Grocery: '🛒',
  Tasks: '✅',
  Household: '🏠',
};

export function MainNavigator() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <View style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: focused ? theme.secondary : 'transparent',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ fontSize: 20 }}>{tabIcons[route.name] ?? '📋'}</Text>
          </View>
        ),
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: [typography.small, { fontWeight: '600', marginTop: -4 }],
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 65,
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Bills" component={BillsScreen} />
      <Tab.Screen name="Grocery" component={GroceryScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Household" component={HouseholdScreen} />
    </Tab.Navigator>
  );
}
