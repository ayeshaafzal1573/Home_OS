import { useRef, useEffect } from 'react';
import { View, Text, Animated, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const tabIcons: Record<string, keyof typeof Feather.glyphMap> = {
  Dashboard: 'grid',
  Expenses: 'credit-card',
  Bills: 'file-text',
  Grocery: 'shopping-cart',
  Tasks: 'check-square',
  Household: 'home',
};

export function MainNavigator() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabIcon
            name={tabIcons[route.name] ?? 'circle'}
            focused={focused}
            theme={theme}
            isDark={isDark}
          />
        ),
        tabBarShowLabel: true,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarLabelStyle: [typography.small, { fontWeight: '600', marginTop: 2 }],
        tabBarItemStyle: { paddingTop: 6 },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Math.max(insets.bottom - 8, 8),

          height: 70,

          borderRadius: 24,

          borderTopWidth: 0,

          elevation: 0,

          backgroundColor: 'transparent',
        },
        tabBarBackground: () => (
          <BlurView
            intensity={Platform.OS === 'ios' ? 50 : 80}
            tint={isDark ? 'dark' : 'light'}
            style={{
              flex: 1,
              borderRadius: 28,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.4)',
              backgroundColor: isDark
                ? 'rgba(20,18,40,0.55)'
                : 'rgba(255,255,255,0.55)',
            }}
          />
        ),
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

function TabIcon({
  name,
  focused,
  theme,
  isDark,
}: {
  name: keyof typeof Feather.glyphMap;
  focused: boolean;
  theme: any;
  isDark: boolean;
}) {
  const scaleAnim = useRef(new Animated.Value(focused ? 1 : 0.9)).current;
  const bgOpacityAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: focused ? 1 : 0.9,
        useNativeDriver: true,
        speed: 20,
        bounciness: 8,
      }),
      Animated.timing(bgOpacityAnim, {
        toValue: focused ? 1 : 0,
        duration: 220,
        useNativeDriver: true, // ✅ opacity supports native driver
      }),
    ]).start();
  }, [focused]);

  return (
    <Animated.View
      style={{
        width: 40,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: scaleAnim }],
      }}
    >
      {/* Background pill — separate layer, opacity-only animation */}
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: 16,
          backgroundColor: isDark ? 'rgba(108,99,255,0.22)' : 'rgba(108,99,255,0.14)',
          opacity: bgOpacityAnim,
        }}
      />

      <Feather
        name={name}
        size={20}
        color={focused ? theme.primary : theme.textSecondary}
      />
    </Animated.View>
  );
}
