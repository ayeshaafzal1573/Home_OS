import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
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
  const { control, handleSubmit, formState: { errors } } = useResetPasswordForm();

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
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xxl }}>
        <Text style={[typography.display, { color: theme.text, marginBottom: spacing.xxxxl }]}>
          New Password
        </Text>

        <View style={{ gap: spacing.lg }}>
          <Input
            label="New Password"
            placeholder="At least 8 characters"
            secureTextEntry
            onChangeText={(v) => control._updateFieldAndValidate('password', v)}
            error={errors.password?.message}
          />
          <Input
            label="Confirm Password"
            placeholder="Repeat your password"
            secureTextEntry
            onChangeText={(v) => control._updateFieldAndValidate('confirmPassword', v)}
            error={errors.confirmPassword?.message}
          />
          <Button title="Reset Password" onPress={handleSubmit(onSubmit)} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
