import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, DismissKeyboard } from '../../../components';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useAuth } from '../../../hooks/useAuth';
import { useLoginForm } from '../hooks/useAuthForm';
import { AuthScreenWrapper } from '../components/AuthScreenWrapper';
import type { AuthStackParamList } from '../../../types';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const theme = colors[useThemeStore((s) => s.scheme)];
  const { login, isLoggingIn, loginError } = useAuth();
  const { setValue, handleSubmit, formState: { errors } } = useLoginForm();

  const onSubmit = async (data: { email: string; password: string }) => {
    try { await login(data); } catch {}
  };

  return (
    <DismissKeyboard>
      <AuthScreenWrapper title="HomeOS" subtitle="Sign in to your household">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(v) => setValue('email', v, { shouldValidate: true })}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            placeholder="Enter your password"
            secureTextEntry
            onChangeText={(v) => setValue('password', v, { shouldValidate: true })}
            error={errors.password?.message}
          />

          {loginError && (
            <Text style={[typography.caption, { color: theme.error }]}>{loginError.message}</Text>
          )}

          <Button title="Sign In" onPress={handleSubmit(onSubmit)} loading={isLoggingIn} />

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={[typography.captionBold, { color: theme.primary, textAlign: 'center' }]}>
              Forgot password?
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
            <Text style={[typography.body, { color: theme.textSecondary }]}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[typography.bodyBold, { color: theme.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AuthScreenWrapper>
    </DismissKeyboard>
  );
}
