import { View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Input, useToast, DismissKeyboard } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { useForgotPasswordForm } from '../hooks/useAuthForm';
import { authApi } from '../api';
import { AuthScreenWrapper } from '../components/AuthScreenWrapper';
import type { AuthStackParamList } from '../../../types';

export function ForgotPasswordScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const theme = colors[useThemeStore((s) => s.scheme)];
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useForgotPasswordForm();

  const onSubmit = async (data: { email: string }) => {
    try {
      await authApi.forgotPassword(data.email);
      toast.show({ message: 'OTP sent to your email', type: 'success' });
      navigation.navigate('VerifyOTP', { email: data.email });
    } catch {
      toast.show({ message: 'Something went wrong', type: 'error' });
    }
  };

  return (
    <DismissKeyboard>
      <AuthScreenWrapper
        title="Reset Password"
        subtitle="Enter your email to receive an OTP"
        showBack
        onBack={() => navigation.goBack()}
      >
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(v) => setValue('email', v, { shouldValidate: true })}
            error={errors.email?.message}
          />
          <Button title="Send OTP" onPress={handleSubmit(onSubmit)} />
        </View>
      </AuthScreenWrapper>
    </DismissKeyboard>
  );
}
