import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input, Logo } from '../../../components';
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
  const { setValue, handleSubmit, formState: { errors } } = useLoginForm();

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      await login(data);
    } catch {}
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xxl }}>
          <View style={{ alignItems: 'center', marginBottom: spacing.xxxxl }}>
            <Logo size={72} style={{ marginBottom: spacing.lg }} />
            <Text style={[typography.display, { color: theme.text }]}>HomeOS</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Sign in to your household
            </Text>
          </View>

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
              <Text style={[typography.captionBold, { color: theme.primary, textAlign: 'center' }]}>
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
    </SafeAreaView>
  );
}
