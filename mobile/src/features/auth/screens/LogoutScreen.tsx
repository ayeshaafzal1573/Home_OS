import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Button } from '../../../components';
import { useAuth } from '../../../hooks/useAuth';

export function LogoutScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const { logout } = useAuth();
  const navigation = useNavigation();
  const user = useAuthStore((s) => s.user);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
      ],
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{
        flex: 1, padding: spacing.xl,
        justifyContent: 'center', alignItems: 'center', gap: spacing.xxl,
      }}>
        <View style={{ alignItems: 'center', gap: spacing.lg }}>
          <Text style={{ fontSize: 64 }}>🚪</Text>
          <Text style={[typography.heading1, { color: theme.text, textAlign: 'center' }]}>
            Sign Out
          </Text>
          <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center' }]}>
            {user?.email ? `Signed in as ${user.email}` : 'Are you sure you want to sign out?'}
          </Text>
        </View>
        <View style={{ width: '100%', gap: spacing.md }}>
          <Button
            title="Yes, Sign Out"
            onPress={handleLogout}
          />
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}