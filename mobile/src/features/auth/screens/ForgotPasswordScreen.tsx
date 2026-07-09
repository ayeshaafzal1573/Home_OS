import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, useToast } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useForgotPasswordForm } from '../hooks/useAuthForm';
import { authApi } from '../api';

export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useForgotPasswordForm();

  const onSubmit = async (data: { email: string }) => {
    try {
      await authApi.forgotPassword(data.email);
      toast.show({ message: 'If that email exists, a reset link has been sent', type: 'success' });
      navigation.goBack();
    } catch {
      toast.show({ message: 'Something went wrong', type: 'error' });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xxl }}>
          <View style={{ alignItems: 'center', marginBottom: spacing.xxxxl }}>
            <Text style={[typography.display, { color: theme.text }]}>Reset Password</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Enter your email to receive a reset link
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
            <Button title="Send Reset Link" onPress={handleSubmit(onSubmit)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
