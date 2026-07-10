import { View, Text } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input, useToast, DismissKeyboard } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useResetPasswordForm } from '../hooks/useAuthForm';
import { authApi } from '../api';
import { AuthScreenWrapper } from '../components/AuthScreenWrapper';
import type { AuthStackParamList } from '../../../types';

export function ResetPasswordScreen() {
  const route = useRoute<RouteProp<AuthStackParamList, 'ResetPassword'>>();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const theme = colors[useThemeStore((s) => s.scheme)];
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useResetPasswordForm();

  const onSubmit = async (data: { password: string }) => {
    try {
      await authApi.resetPassword(route.params.email, route.params.otp, data.password);
      toast.show({ message: 'Password reset successfully', type: 'success' });
      navigation.navigate('Login');
    } catch {
      toast.show({ message: 'Invalid or expired OTP', type: 'error' });
    }
  };

  return (
    <DismissKeyboard>
      <AuthScreenWrapper
        title="New Password"
        subtitle="Choose a new password for your account"
        showBack
        onBack={() => navigation.goBack()}
      >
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
      </AuthScreenWrapper>
    </DismissKeyboard>
  );
}
