import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Input, useToast, DismissKeyboard, SkeletonLoader } from '../../../components';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { authApi } from '../../../services/auth';
import { getFullUrl } from '../../../services/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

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
  const isDark = scheme === 'dark';
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(getFullUrl(user?.avatar ?? null));
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);

  const { setValue, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: (user as any)?.phone ?? '',
      houseNo: (user as any)?.houseNo ?? '',
    },
  });

  useEffect(() => {
    if (user?.avatar) {
      setAvatarUri(getFullUrl(user.avatar));
      setAvatarError(false);
      setAvatarLoading(true);
    }
  }, [user?.avatar]);

  const onSubmit = async (data: { name: string; email: string; phone?: string; houseNo?: string }) => {
    setSaving(true);
    try {
      const updatedUser = await authApi.updateProfile(data);
      setUser(updatedUser);
      toast.show({ message: 'Profile updated', type: 'success' });
      navigation.goBack();
    } catch {
      toast.show({ message: 'Failed to update profile', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const glassCard = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
    padding: spacing.lg,
  };

  const fieldRow = (label: string, icon: keyof typeof Feather.glyphMap, value: string, key: string, placeholder: string, keyboardType?: any, autoCapitalize?: any) => (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Feather name={icon} size={14} color={theme.textSecondary} />
        <Text style={[typography.captionBold, { color: theme.textSecondary }]}>{label}</Text>
      </View>
      <Input
        placeholder={placeholder}
        defaultValue={value}
        onChangeText={(v) => setValue(key as any, v, { shouldValidate: true })}
        error={(errors as any)[key]?.message}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );

  return (
    <DismissKeyboard>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxxl }} showsVerticalScrollIndicator={false}>
          <View style={{ padding: spacing.xl, gap: spacing.xxl }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{
                  width: 40, height: 40, borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                  alignItems: 'center', justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                }}
              >
                <Feather name="arrow-left" size={20} color={theme.text} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={[typography.heading2, { color: theme.text }]}>Update Profile</Text>
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  Edit your personal details
                </Text>
              </View>
            </View>

            {/* Avatar Card */}
            <View style={glassCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
                <View style={{ position: 'relative' }}>
                  <View style={{
                    width: 72, height: 72, borderRadius: 36,
                    backgroundColor: avatarUri && !avatarError ? 'transparent' : theme.primary,
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                    borderWidth: 2, borderColor: theme.primary + '30',
                  }}>
                    {avatarUri && !avatarError ? (
                      <View style={{ width: '100%', height: '100%' }}>
                        {avatarLoading && (
                          <SkeletonLoader width="100%" height={72} circle />
                        )}
                        <Image
                          source={{ uri: avatarUri }}
                          style={{
                            width: '100%', height: '100%',
                          }}
                          onLoadEnd={() => setAvatarLoading(false)}
                          onError={() => { setAvatarError(true); setAvatarLoading(false); }}
                        />
                      </View>
                    ) : (
                      <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>
                        {user?.name?.charAt(0).toUpperCase()}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={{ flex: 1, gap: spacing.xs }}>
                  <Text style={[typography.bodyBold, { color: theme.text }]}>{user?.name}</Text>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>{user?.email}</Text>
                  <View style={{
                    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
                    marginTop: spacing.xs,
                  }}>
                    <View style={{
                      paddingHorizontal: spacing.sm, paddingVertical: 2,
                      borderRadius: borderRadius.sm,
                      backgroundColor: theme.success + '15',
                    }}>
                      <Text style={[typography.small, { color: theme.success, fontWeight: '600' }]}>
                        Active
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Personal Info */}
            <View style={glassCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md }}>
                <View style={{
                  width: 28, height: 28, borderRadius: 8,
                  backgroundColor: theme.primary + '15',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Feather name="user" size={14} color={theme.primary} />
                </View>
                <Text style={[typography.bodyBold, { color: theme.text }]}>Personal Info</Text>
              </View>
              <View style={{ gap: spacing.md }}>
                {fieldRow('Full Name', 'user', user?.name ?? '', 'name', 'Your full name')}
                {fieldRow('Email', 'mail', user?.email ?? '', 'email', 'your@email.com', 'email-address', 'none')}
              </View>
            </View>

            {/* Contact Info */}
            <View style={glassCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md }}>
                <View style={{
                  width: 28, height: 28, borderRadius: 8,
                  backgroundColor: theme.warning + '15',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Feather name="phone" size={14} color={theme.warning} />
                </View>
                <Text style={[typography.bodyBold, { color: theme.text }]}>Contact</Text>
              </View>
              <View style={{ gap: spacing.md }}>
                {fieldRow('Phone', 'phone', (user as any)?.phone ?? '', 'phone', '+92 300 1234567', 'phone-pad')}
                {fieldRow('House No.', 'home', (user as any)?.houseNo ?? '', 'houseNo', 'e.g. 42, Street Name')}
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={saving}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
                paddingVertical: spacing.lg,
                borderRadius: borderRadius.lg,
                backgroundColor: theme.primary,
                shadowColor: theme.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
              activeOpacity={0.8}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather name="check" size={18} color="#fff" />
                  <Text style={[typography.bodyBold, { color: '#fff' }]}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </DismissKeyboard>
  );
}
