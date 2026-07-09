import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Button, Input, useToast } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useResetPasswordForm } from '../hooks/useAuthForm';
import { authApi } from '../api';
import type { AuthStackParamList } from '../../../types';

export function ResetPasswordScreen() {
  const route = useRoute<RouteProp<AuthStackParamList, 'ResetPassword'>>();
  const navigation = useNavigation();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useResetPasswordForm();

  const onSubmit = async (data: { password: string }) => {
    try {
      await authApi.resetPassword(route.params.token, data.password);
      toast.show({ message: 'Password reset successfully', type: 'success' });
      navigation.goBack();
    } catch {
      toast.show({ message: 'Invalid or expired token', type: 'error' });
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
            <Text style={[typography.display, { color: theme.text }]}>New Password</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Choose a new password
            </Text>
          </View>

          <View style={{ gap: spacing.lg }}>
            <Input
              label="New Password"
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
            <Button title="Reset Password" onPress={handleSubmit(onSubmit)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
