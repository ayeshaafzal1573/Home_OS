import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, useToast } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { authApi } from '../../../services/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export function ChangePasswordScreen() {
  const navigation = useNavigation();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (data: { currentPassword: string; newPassword: string }) => {
    try {
      await authApi.changePassword(data.currentPassword, data.newPassword);
      toast.show({ message: 'Password changed successfully. Please login again.', type: 'success' });
      navigation.goBack();
    } catch {
      toast.show({ message: 'Failed to change password', type: 'error' });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.xl, gap: spacing.xxl }}>
          <View>
            <Text style={[typography.heading1, { color: theme.text }]}>Change Password</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Enter your current password and a new one
            </Text>
          </View>

          <View style={{ gap: spacing.lg }}>
            <Input
              label="Current Password"
              placeholder="Enter current password"
              secureTextEntry
              onChangeText={(v) => setValue('currentPassword', v, { shouldValidate: true })}
              error={errors.currentPassword?.message}
            />
            <Input
              label="New Password"
              placeholder="At least 8 characters"
              secureTextEntry
              onChangeText={(v) => setValue('newPassword', v, { shouldValidate: true })}
              error={errors.newPassword?.message}
            />
            <Input
              label="Confirm New Password"
              placeholder="Repeat new password"
              secureTextEntry
              onChangeText={(v) => setValue('confirmPassword', v, { shouldValidate: true })}
              error={errors.confirmPassword?.message}
            />
            <Button title="Change Password" onPress={handleSubmit(onSubmit)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}