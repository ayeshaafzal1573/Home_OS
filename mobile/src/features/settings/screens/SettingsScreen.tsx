import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../../store';
import { useI18n } from '../../../i18n';
import { colors, typography, spacing, borderRadius } from '../../../theme';

const themeOptions = [
  { key: 'system', label: 'System', icon: '📱' },
  { key: 'light', label: 'Light', icon: '☀️' },
  { key: 'dark', label: 'Dark', icon: '🌙' },
] as const;

const languages = [
  { key: 'en', label: 'English', native: 'English' },
  { key: 'ur', label: 'Urdu', native: 'اردو' },
] as const;

export function SettingsScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const isDark = scheme === 'dark';
  const systemScheme = useThemeStore((s) => s.systemScheme);
  const setScheme = useThemeStore((s) => s.setScheme);
  const setSystemScheme = useThemeStore((s) => s.setSystemScheme);
  const theme = colors[scheme];
  const { language, setLanguage, t } = useI18n();

  const containerStyle = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
    overflow: 'hidden' as const,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.xxl }} edges={['top']}>
      <Text style={[typography.heading1, { color: theme.text }]}>{t('settings.title')}</Text>

      <View style={containerStyle}>
        <View style={{ padding: spacing.lg, gap: spacing.lg }}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>{t('settings.appTheme')}</Text>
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
                  <Text style={[typography.captionBold, { color: isActive ? '#fff' : theme.text }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      <View style={containerStyle}>
        <View style={{ padding: spacing.lg, gap: spacing.lg }}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>Language / زبان</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {languages.map((lang) => {
              const isActive = language === lang.key;
              return (
                <TouchableOpacity
                  key={lang.key}
                  onPress={() => setLanguage(lang.key as 'en' | 'ur')}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    borderRadius: borderRadius.sm,
                    backgroundColor: isActive ? theme.primary : theme.surface,
                    alignItems: 'center',
                    gap: spacing.xs,
                  }}
                >
                  <Text style={[typography.captionBold, { color: isActive ? '#fff' : theme.text }]}>
                    {lang.native}
                  </Text>
                  <Text style={[typography.small, { color: isActive ? 'rgba(255,255,255,0.7)' : theme.textSecondary }]}>
                    {lang.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
