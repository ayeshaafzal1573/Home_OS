import { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore, useThemeStore } from '../store';
import { colors } from '../theme';
import { Loader } from '../components';
import { SplashScreen } from '../features/auth/screens/SplashScreen';
import { OnboardingScreen } from '../features/onboarding/screens/OnboardingScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { navigationRef } from './navigationRef';
import { HouseholdScreen } from '../features/household/screens/HouseholdScreen';
import { ChangePasswordScreen } from '../features/auth/screens/ChangePasswordScreen';
import { LogoutScreen } from '../features/auth/screens/LogoutScreen';
import { UpdateProfileScreen } from '../features/auth/screens/UpdateProfileScreen';
import { NotificationCenterScreen } from '../features/notifications/screens/NotificationCenterScreen';
import { AnalyticsScreen } from '../features/analytics/screens/AnalyticsScreen';
import { DocumentsScreen } from '../features/documents/screens/DocumentsScreen';
import { getItem, setItem } from '../store/storage';
import { STORAGE_KEYS } from '../constants';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const scheme = useThemeStore((s) => s.scheme);
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(
    () => !getItem(STORAGE_KEYS.ONBOARDING_COMPLETED),
  );

  if (isLoading) return <Loader />;
  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;
  if (showOnboarding) {
    return (
      <OnboardingScreen
        onComplete={() => {
          setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
          setShowOnboarding(false);
        }}
      />
    );
  }

  return (
    <NavigationContainer ref={navigationRef}
      theme={{
        dark: scheme === 'dark',
        colors: {
          primary: colors[scheme].primary,
          background: colors[scheme].background,
          card: colors[scheme].card,
          text: colors[scheme].text,
          border: colors[scheme].border,
          notification: colors[scheme].error,
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '800' },
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors[scheme].background },
          animation: 'slide_from_right',
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Main" component={MainNavigator} />
            <Stack.Screen name="Household" component={HouseholdScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="Logout" component={LogoutScreen} />
            <Stack.Screen name="UpdateProfile" component={UpdateProfileScreen} />
            <Stack.Screen name="NotificationCenter" component={NotificationCenterScreen} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
            <Stack.Screen name="Documents" component={DocumentsScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}