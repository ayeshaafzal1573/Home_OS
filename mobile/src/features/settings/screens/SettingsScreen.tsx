import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';

const themeOptions = [
  { key: 'system', label: 'System', icon: '📱' },
  { key: 'light', label: 'Light', icon: '☀️' },
  { key: 'dark', label: 'Dark', icon: '🌙' },
] as const;

export function SettingsScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const systemScheme = useThemeStore((s) => s.systemScheme);
  const setScheme = useThemeStore((s) => s.setScheme);
  const setSystemScheme = useThemeStore((s) => s.setSystemScheme);
  const toggle = useThemeStore((s) => s.toggle);
  const theme = colors[scheme];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.xxl }} edges={['top']}>
      <Text style={[typography.heading1, { color: theme.text }]}>Settings</Text>

      <View style={{
        backgroundColor: theme.card,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: theme.border,
        overflow: 'hidden',
      }}>
        <View style={{ padding: spacing.lg, gap: spacing.lg }}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>App Theme</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {themeOptions.map((opt) => {
              const isActive = opt.key === 'system'
                ? systemScheme !== null
                : scheme === opt.key && systemScheme === null;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => {
                    if (opt.key === 'system') {
                      // will be picked up by App.tsx useEffect
                      setScheme('light');
                      setSystemScheme(null);
                    } else {
                      setScheme(opt.key);
                    }
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    borderRadius: borderRadius.sm,
                    backgroundColor: isActive ? theme.primary : theme.surface,
                    alignItems: 'center',
                    gap: spacing.xs,
                  }}
                >
                  <Text style={{ fontSize: 20 }}>{opt.icon}</Text>
                  <Text style={[
                    typography.captionBold,
                    { color: isActive ? '#fff' : theme.text },
                  ]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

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
              Quick toggle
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
    </SafeAreaView>
  );
}
