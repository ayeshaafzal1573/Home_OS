import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useAuth } from '../../../hooks/useAuth';
import { useRegisterForm } from '../hooks/useAuthForm';
import type { AuthStackParamList } from '../../../types';

export function RegisterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const { register, isRegistering, registerError } = useAuth();
  const { setValue, handleSubmit, formState: { errors } } = useRegisterForm();

  const onSubmit = async (data: { name: string; email: string; password: string }) => {
    try {
      await register(data);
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
            <Text style={[typography.display, { color: theme.text }]}>Create Account</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Join a household
            </Text>
          </View>

          <View style={{ gap: spacing.lg }}>
            <Input
              label="Name"
              placeholder="Your full name"
              onChangeText={(v) => setValue('name', v, { shouldValidate: true })}
              error={errors.name?.message}
            />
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
              placeholder="At least 8 characters"
              secureTextEntry
              onChangeText={(v) => setValue('password', v, { shouldValidate: true })}
              error={errors.password?.message}
            />
            <Input
              label="Confirm Password"
              placeholder="Repeat your password"
              secureTextEntry
              onChangeText={(v) => setValue('confirmPassword', v, { shouldValidate: true })}
              error={errors.confirmPassword?.message}
            />

            {registerError && (
              <Text style={[typography.caption, { color: theme.error }]}>
                {registerError.message}
              </Text>
            )}

            <Button
              title="Create Account"
              onPress={handleSubmit(onSubmit)}
              loading={isRegistering}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
              <Text style={[typography.body, { color: theme.textSecondary }]}>
                Already have an account?
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={[typography.bodyBold, { color: theme.primary }]}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
