import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { AppProviders } from './src/providers/AppProviders';
import { RootNavigator } from './src/navigation';
import { useAuthStore, useThemeStore } from './src/store';
import { colors } from './src/theme';

export default function App() {
  const scheme = useThemeStore((s) => s.scheme);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    setLoading(false);
  }, []);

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
