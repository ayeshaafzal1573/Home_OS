import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, useToast, DismissKeyboard } from '../../../components';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { authApi } from '../../../services/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { AuthScreenWrapper } from '../components/AuthScreenWrapper';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  houseNo: z.string().optional(),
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
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: (user as any)?.phone ?? '',
      houseNo: (user as any)?.houseNo ?? '',
    },
  });

  const onSubmit = async (data: { name: string; email: string; phone?: string; houseNo?: string }) => {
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
    <DismissKeyboard>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
        <AuthScreenWrapper
          title="Update Profile"
          subtitle="Edit your personal details"
          showBack
          onBack={() => navigation.goBack()}
        >
          <View style={{ gap: spacing.lg }}>
            <Input
              label="Name"
              placeholder="Your full name"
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
            <Input
              label="Phone"
              placeholder="+1 234 567 8900"
              keyboardType="phone-pad"
              defaultValue={(user as any)?.phone}
              onChangeText={(v) => setValue('phone', v)}
              error={errors.phone?.message}
            />
            <Input
              label="House No."
              placeholder="e.g. 42, Street Name"
              defaultValue={(user as any)?.houseNo}
              onChangeText={(v) => setValue('houseNo', v)}
              error={errors.houseNo?.message}
            />
            <Button title="Save Changes" onPress={handleSubmit(onSubmit)} />
          </View>
        </AuthScreenWrapper>
      </SafeAreaView>
    </DismissKeyboard>
  );
}