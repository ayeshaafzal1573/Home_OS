import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Button } from '../../../components';

export function ProfileScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigation = useNavigation();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.xxl }}>
      <View style={{ alignItems: 'center', gap: spacing.lg, marginTop: spacing.xxxxl }}>
        <View style={{
          width: 88, height: 88, borderRadius: 44,
          backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <Text style={[typography.heading2, { color: theme.text }]}>{user?.name}</Text>
          <Text style={[typography.body, { color: theme.textSecondary }]}>{user?.email}</Text>
        </View>
      </View>

      <View style={{
        backgroundColor: theme.card,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: theme.border,
        overflow: 'hidden',
      }}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings' as never)}
          style={{
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            padding: spacing.lg,
          }}
        >
          <Text style={[typography.body, { color: theme.text }]}>Settings</Text>
          <Text style={[typography.body, { color: theme.textSecondary }]}>→</Text>
        </TouchableOpacity>
      </View>

      <Button
        title="Sign Out"
        variant="outline"
        onPress={logout}
      />
    </View>
  );
}
