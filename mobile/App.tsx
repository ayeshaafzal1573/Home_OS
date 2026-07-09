import { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { AppProviders } from './src/providers/AppProviders';
import { RootNavigator } from './src/navigation';
import { useAuthStore, useThemeStore } from './src/store';
import { colors } from './src/theme';
import { preloadStorage, getItem, clearTokens } from './src/store/storage';
import { STORAGE_KEYS } from './src/constants';
import { Loader } from './src/components';
import api from './src/services/api';
import { registerForPushNotifications } from './src/services/notifications';

export default function App() {
  const scheme = useThemeStore((s) => s.scheme);
  const setScheme = useThemeStore((s) => s.setScheme);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setUser = useAuthStore((s) => s.setUser);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const systemScheme = useColorScheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function init() {
      await preloadStorage();

      const accessToken = getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = getItem(STORAGE_KEYS.REFRESH_TOKEN);

      if (accessToken && refreshToken) {
        try {
          const { data } = await api.get('/auth/me');
          if (data.data) {
            setUser(data.data);
          } else {
            clearTokens();
            setUser(null);
          }
        } catch {
          try {
            const { data } = await api.post('/auth/refresh', { refreshToken });
            if (data.data?.accessToken) {
              const { setItem } = await import('./src/store/storage');
              setItem(STORAGE_KEYS.ACCESS_TOKEN, data.data.accessToken);
              const { data: userData } = await api.get('/auth/me');
              if (userData.data) {
                setUser(userData.data);
              }
            }
          } catch {
            clearTokens();
            setUser(null);
          }
        }
      }

      setLoading(false);
      setReady(true);
    }

    init();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const stored = scheme;
    if (systemScheme && stored !== systemScheme) {
      setScheme(systemScheme);
    }
  }, [systemScheme, ready]);

  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);

  if (!ready) return <Loader />;

  return (
    <AppProviders>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors[scheme].background}
      />
      <RootNavigator />
    </AppProviders>
  );
}