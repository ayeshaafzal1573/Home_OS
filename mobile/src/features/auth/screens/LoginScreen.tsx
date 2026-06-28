import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useAuth } from '../../../hooks/useAuth';
import { useLoginForm } from '../hooks/useAuthForm';
import type { AuthStackParamList } from '../../../types';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const { login, isLoggingIn, loginError } = useAuth();
  const { control, handleSubmit, formState: { errors } } = useLoginForm();

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      await login(data);
    } catch {}
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xxl }}>
        <Text style={[typography.display, { color: theme.text, marginBottom: spacing.xs }]}>
          HomeOS
        </Text>
        <Text style={[typography.body, { color: theme.textSecondary, marginBottom: spacing.xxxxl }]}>
          Sign in to your household
        </Text>

        <View style={{ gap: spacing.lg }}>
          <Input
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(v) => control._updateFieldAndValidate('email', v)}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            placeholder="Enter your password"
            secureTextEntry
            onChangeText={(v) => control._updateFieldAndValidate('password', v)}
            error={errors.password?.message}
          />

          {loginError && (
            <Text style={[typography.caption, { color: theme.error }]}>
              {loginError.message}
            </Text>
          )}

          <Button
            title="Sign In"
            onPress={handleSubmit(onSubmit)}
            loading={isLoggingIn}
          />

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={[typography.caption, { color: theme.primary, textAlign: 'center' }]}>
              Forgot password?
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
            <Text style={[typography.body, { color: theme.textSecondary }]}>
              Don't have an account?
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[typography.bodyBold, { color: theme.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
