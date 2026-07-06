import { View, Text, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';

export function SettingsScreen() {
  const { scheme, toggle } = useThemeStore();
  const theme = colors[scheme];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.xxl }}>
      <Text style={[typography.heading1, { color: theme.text }]}>Settings</Text>

      <View style={{
        backgroundColor: theme.card,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: theme.border,
        overflow: 'hidden',
      }}>
        <View style={{
          flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
          padding: spacing.lg,
        }}>
          <View style={{ gap: spacing.xs }}>
            <Text style={[typography.body, { color: theme.text }]}>Dark Mode</Text>
            <Text style={[typography.caption, { color: theme.textSecondary }]}>
              Toggle dark theme
            </Text>
          </View>
          <TouchableOpacity
            onPress={toggle}
            style={{
              width: 50, height: 28, borderRadius: 14,
              backgroundColor: scheme === 'dark' ? theme.primary : theme.surface,
              justifyContent: 'center',
              paddingHorizontal: 3,
            }}
          >
            <View style={{
              width: 22, height: 22, borderRadius: 11,
              backgroundColor: '#fff',
              alignSelf: scheme === 'dark' ? 'flex-end' : 'flex-start',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.15,
              shadowRadius: 2,
              elevation: 2,
            }} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
