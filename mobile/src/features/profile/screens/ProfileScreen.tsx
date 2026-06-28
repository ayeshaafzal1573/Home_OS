import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card, Button } from '../../../components';

export function ProfileScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigation = useNavigation();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.xxl }}>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <View style={{
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[typography.heading2, { color: theme.text }]}>{user?.name}</Text>
        <Text style={[typography.body, { color: theme.textSecondary }]}>{user?.email}</Text>
      </View>

      <Card style={{ gap: spacing.lg }}>
        <TouchableOpacity onPress={() => navigation.navigate('Settings' as never)}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>Settings</Text>
        </TouchableOpacity>
      </Card>

      <Button
        title="Sign Out"
        variant="outline"
        onPress={() => {
          logout();
        }}
      />
    </View>
  );
}
