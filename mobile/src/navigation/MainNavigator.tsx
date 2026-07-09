import { useRef, useEffect } from 'react';
import { Animated, Platform, StyleSheet, Dimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeStore } from '../store';
import { colors, typography } from '../theme';
import type { MainTabParamList } from '../types';
import { DashboardScreen } from '../features/dashboard/screens/DashboardScreen';
import { ExpensesScreen } from '../features/expenses/screens/ExpensesScreen';
import { BillsScreen } from '../features/bills/screens/BillsScreen';
import { GroceryScreen } from '../features/grocery/screens/GroceryScreen';
import { TasksScreen } from '../features/tasks/screens/TasksScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<string, keyof typeof Feather.glyphMap> = {
  Dashboard: 'grid',
  Expenses: 'credit-card',
  Bills: 'file-text',
  Grocery: 'shopping-cart',
  Tasks: 'check-square',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 65;
const TAB_WIDTH = (SCREEN_WIDTH - 32) / 5;

export function MainNavigator() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';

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
        tabBarShowLabel: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          position: 'relative',
          left: 16,
          right: 16,
          height: TAB_BAR_HEIGHT,
          borderRadius: 24,
          borderTopWidth: 2,
          elevation: 0,
          backgroundColor: 'transparent',
          shadowColor: '#6C63FF',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.12,
          shadowRadius: 24,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={Platform.OS === 'ios' ? 60 : 90}
            tint={isDark ? 'dark' : 'light'}
            style={{
              flex: 1,
              borderRadius: 28,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)',
              backgroundColor: isDark
                ? 'rgba(20,18,40,0.6)'
                : 'rgba(255,255,255,0.6)',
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
  const scaleAnim = useRef(new Animated.Value(focused ? 1 : 0.85)).current;
  const bgOpacityAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;
  const translateYAnim = useRef(new Animated.Value(focused ? -2 : 3)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: focused ? 1 : 0.85,
        useNativeDriver: true,
        damping: 12,
        stiffness: 200,
        mass: 0.7,
      }),
      Animated.timing(bgOpacityAnim, {
        toValue: focused ? 1 : 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(translateYAnim, {
        toValue: focused ? -2 : 3,
        useNativeDriver: true,
        damping: 14,
        stiffness: 180,
      }),
    ]).start();
  }, [focused]);

  const iconColor = focused ? theme.primary : theme.textSecondary;

  return (
    <Animated.View
      style={{
        width: TAB_WIDTH,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [
          { scale: scaleAnim },
          { translateY: translateYAnim },
        ],
      }}
    >
      <Animated.View
        style={{
          ...StyleSheet.absoluteFillObject,
          borderRadius: 14,
          backgroundColor: isDark ? 'rgba(108,99,255,0.25)' : 'rgba(108,99,255,0.15)',
          opacity: bgOpacityAnim,
        }}
      />

      <Feather name={name} size={20} color={iconColor} />
    </Animated.View>
  );
}
