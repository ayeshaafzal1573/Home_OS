import { View, ActivityIndicator } from 'react-native';
import { useThemeStore } from '../store';
import { colors } from '../theme';

export function Loader() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={theme.primary} />
    </View>
  );
}
