import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useThemeStore } from '../store';
import { colors, typography } from '../theme';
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
        tabBarIcon: () => <>{tabIcons[route.name] ?? '📋'}</>,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: [typography.small, { fontWeight: '600' }],
        tabBarStyle: {
          backgroundColor: theme.background,
          borderTopColor: theme.border,
          paddingBottom: 4,
          height: 60,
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
