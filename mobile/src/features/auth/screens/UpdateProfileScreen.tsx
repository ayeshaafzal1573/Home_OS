import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, useToast, DismissKeyboardView } from '../../../components';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { authApi } from '../../../services/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
});

export function UpdateProfileScreen() {
  const navigation = useNavigation();
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const toast = useToast();
  const { setValue, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const onSubmit = async (data: { name: string; email: string }) => {
    try {
      const updatedUser = await authApi.updateProfile(data);
      setUser(updatedUser);
      toast.show({ message: 'Profile updated', type: 'success' });
      navigation.goBack();
    } catch {
      toast.show({ message: 'Failed to update profile', type: 'error' });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <DismissKeyboardView>
        <View style={{ padding: spacing.xl, gap: spacing.xxl, flex: 1 }}>
          <View>
            <Text style={[typography.heading1, { color: theme.text }]}>Update Profile</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Edit your name and email
            </Text>
          </View>
          <View style={{ gap: spacing.lg }}>
            <Input
              label="Name"
              placeholder="Your name"
              defaultValue={user?.name}
              onChangeText={(v) => setValue('name', v, { shouldValidate: true })}
              error={errors.name?.message}
            />
            <Input
              label="Email"
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              defaultValue={user?.email}
              onChangeText={(v) => setValue('email', v, { shouldValidate: true })}
              error={errors.email?.message}
            />
            <Button title="Save Changes" onPress={handleSubmit(onSubmit)} />
          </View>
        </View>
      </DismissKeyboardView>
    </SafeAreaView>
  );
}