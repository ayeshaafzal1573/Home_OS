import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useToast, SkeletonLoader } from '../../../components';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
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
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { setValue, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: (user as any)?.phone ?? '',
      houseNo: (user as any)?.houseNo ?? '',
    },
  });

  const watchedName = watch('name');

  useEffect(() => {
    if (user?.avatar) {
      setAvatarUri(getFullUrl(user.avatar));
      setAvatarError(false);
      setAvatarLoading(true);
    }
  }, [user?.avatar]);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setAvatarUri(uri);
      setUploadingAvatar(true);
      try {
        const updated = await authApi.uploadAvatar(uri);
        setUser(updated);
        toast.show({ message: 'Photo updated', type: 'success' });
      } catch {
        toast.show({ message: 'Failed to upload photo', type: 'error' });
        setAvatarUri(getFullUrl(user?.avatar ?? null));
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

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

  return (
    <DismissKeyboard>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxxl }} showsVerticalScrollIndicator={false}>
          <View style={{ padding: spacing.xl, gap: spacing.xl }}>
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
                <Text style={[typography.heading2, { color: theme.text }]}>Edit Profile</Text>
              </View>
            </View>

            {/* Avatar */}
            <View style={{ alignItems: 'center' }}>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.7} disabled={uploadingAvatar}>
                <View style={{ position: 'relative' }}>
                  <View style={{
                    width: 90, height: 90, borderRadius: 45,
                    backgroundColor: avatarUri && !avatarError ? 'transparent' : theme.primary,
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                    borderWidth: 3, borderColor: theme.background,
                    shadowColor: theme.primary,
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.3,
                    shadowRadius: 16,
                    elevation: 8,
                  }}>
                    {uploadingAvatar ? (
                      <ActivityIndicator color="#fff" />
                    ) : avatarUri && !avatarError ? (
                      <View style={{ width: '100%', height: '100%' }}>
                        {avatarLoading && <SkeletonLoader width="100%" height={90} circle />}
                        <Image
                          source={{ uri: avatarUri }}
                          style={{ width: '100%', height: '100%' }}
                          onLoadEnd={() => setAvatarLoading(false)}
                          onError={() => { setAvatarError(true); setAvatarLoading(false); }}
                        />
                      </View>
                    ) : (
                      <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700' }}>
                        {watchedName?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 28, height: 28, borderRadius: 14,
                    backgroundColor: theme.primary,
                    alignItems: 'center', justifyContent: 'center',
                    borderWidth: 2.5, borderColor: theme.background,
                  }}>
                    <Feather name="camera" size={12} color="#fff" />
                  </View>
                </View>
              </TouchableOpacity>
              <Text style={[typography.bodyBold, { color: theme.text, marginTop: spacing.sm }]}>
                {watchedName || user?.name}
              </Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>
                {user?.email}
              </Text>
            </View>

            {/* Form Fields */}
            <View style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
              borderRadius: borderRadius.lg,
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
              padding: spacing.lg,
              gap: spacing.lg,
            }}>
              {/* Name */}
              <View style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="user" size={14} color={theme.primary} />
                  <Text style={[typography.captionBold, { color: theme.textSecondary }]}>Full Name</Text>
                </View>
                <TextInput
                  style={{
                    height: 48,
                    paddingHorizontal: spacing.lg,
                    backgroundColor: theme.input,
                    borderRadius: borderRadius.md,
                    borderWidth: errors.name ? 1.5 : 0,
                    borderColor: errors.name ? theme.error : undefined,
                    color: theme.text,
                    fontSize: 15,
                  }}
                  placeholder="Your full name"
                  placeholderTextColor={theme.textSecondary}
                  defaultValue={user?.name}
                  onChangeText={(v) => setValue('name', v, { shouldValidate: true })}
                />
                {errors.name && (
                  <Text style={[typography.small, { color: theme.error }]}>{errors.name.message}</Text>
                )}
              </View>

              {/* Email */}
              <View style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="mail" size={14} color={theme.primary} />
                  <Text style={[typography.captionBold, { color: theme.textSecondary }]}>Email</Text>
                </View>
                <TextInput
                  style={{
                    height: 48,
                    paddingHorizontal: spacing.lg,
                    backgroundColor: theme.input,
                    borderRadius: borderRadius.md,
                    borderWidth: errors.email ? 1.5 : 0,
                    borderColor: errors.email ? theme.error : undefined,
                    color: theme.text,
                    fontSize: 15,
                  }}
                  placeholder="your@email.com"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  defaultValue={user?.email}
                  onChangeText={(v) => setValue('email', v, { shouldValidate: true })}
                />
                {errors.email && (
                  <Text style={[typography.small, { color: theme.error }]}>{errors.email.message}</Text>
                )}
              </View>

              {/* Divider */}
              <View style={{ height: 1, backgroundColor: theme.border }} />

              {/* Phone */}
              <View style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="phone" size={14} color={theme.warning} />
                  <Text style={[typography.captionBold, { color: theme.textSecondary }]}>Phone</Text>
                </View>
                <TextInput
                  style={{
                    height: 48,
                    paddingHorizontal: spacing.lg,
                    backgroundColor: theme.input,
                    borderRadius: borderRadius.md,
                    color: theme.text,
                    fontSize: 15,
                  }}
                  placeholder="+92 300 1234567"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="phone-pad"
                  defaultValue={(user as any)?.phone}
                  onChangeText={(v) => setValue('phone', v)}
                />
              </View>

              {/* House No */}
              <View style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="home" size={14} color={theme.warning} />
                  <Text style={[typography.captionBold, { color: theme.textSecondary }]}>House No.</Text>
                </View>
                <TextInput
                  style={{
                    height: 48,
                    paddingHorizontal: spacing.lg,
                    backgroundColor: theme.input,
                    borderRadius: borderRadius.md,
                    color: theme.text,
                    fontSize: 15,
                  }}
                  placeholder="e.g. 42, Street Name"
                  placeholderTextColor={theme.textSecondary}
                  defaultValue={(user as any)?.houseNo}
                  onChangeText={(v) => setValue('houseNo', v)}
                />
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={saving}
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
                height: 52,
                borderRadius: borderRadius.lg,
                backgroundColor: saving ? theme.primary + '80' : theme.primary,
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
                  <Feather name="check-circle" size={18} color="#fff" />
                  <Text style={[typography.bodyBold, { color: '#fff' }]}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Cancel */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                alignItems: 'center', justifyContent: 'center',
                height: 44,
                borderRadius: borderRadius.lg,
                borderWidth: 1,
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
              }}
              activeOpacity={0.7}
            >
              <Text style={[typography.body, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </DismissKeyboard>
  );
}

function DismissKeyboard({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1 }}>{children}</View>;
}
