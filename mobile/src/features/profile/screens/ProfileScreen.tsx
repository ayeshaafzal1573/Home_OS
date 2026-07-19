import { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator, Switch, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import { authApi } from '../../../services/auth';
import { getFullUrl } from '../../../services/api';
import { SkeletonLoader, useToast } from '../../../components';
import { useI18n } from '../../../i18n';
import type { RootStackParamList } from '../../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export function ProfileScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const toggle = useThemeStore((s) => s.toggle);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [avatarUri, setAvatarUri] = useState<string | null>(getFullUrl(user?.avatar ?? null));
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();
  const { language, setLanguage } = useI18n();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [alertEnabled, setAlertEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [budgetText, setBudgetText] = useState(String((user as any)?.monthlyBudget ?? 5000));
  const [savingBudget, setSavingBudget] = useState(false);

  const handleBiometric = useCallback(async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) {
      toast.show({ message: 'Biometric not available on this device', type: 'warning' });
      return;
    }
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!enrolled) {
      toast.show({ message: 'No biometric enrolled. Set up in device settings.', type: 'warning' });
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: biometricEnabled ? 'Disable Biometric' : 'Enable Biometric',
      fallbackLabel: 'Use passcode',
    });
    if (result.success) {
      setBiometricEnabled(!biometricEnabled);
      toast.show({ message: `Biometric ${biometricEnabled ? 'disabled' : 'enabled'}`, type: 'success' });
    }
  }, [biometricEnabled]);

  const saveBudget = useCallback(async () => {
    const val = parseInt(budgetText, 10);
    if (isNaN(val) || val < 0) {
      toast.show({ message: 'Enter a valid budget amount', type: 'warning' });
      return;
    }
    setSavingBudget(true);
    try {
      const updated = await authApi.updateProfile({ name: user!.name, email: user!.email, monthlyBudget: val });
      setUser(updated);
      toast.show({ message: 'Budget updated', type: 'success' });
    } catch {
      toast.show({ message: 'Failed to save budget', type: 'error' });
    } finally {
      setSavingBudget(false);
    }
  }, [budgetText, user]);

  useEffect(() => {
    if (user?.avatar) {
      setAvatarUri(getFullUrl(user.avatar));
      setAvatarError(false);
      setAvatarLoading(true);
    }
  }, [user?.avatar]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setAvatarUri(uri);
      setUploading(true);
      try {
        const updated = await authApi.uploadAvatar(uri);
        setUser(updated);
        toast.show({ message: 'Profile photo updated', type: 'success' });
      } catch {
        toast.show({ message: 'Failed to upload photo', type: 'error' });
        setAvatarUri(getFullUrl(user?.avatar ?? null));
      } finally {
        setUploading(false);
      }
    }
  };

  const glassCard = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
    padding: spacing.lg,
  };

  const sectionTitle = (title: string) => (
    <Text style={[typography.bodyBold, { color: theme.text, marginBottom: spacing.md }]}>{title}</Text>
  );

  const menuRow = (label: string, icon: keyof typeof Feather.glyphMap, onPress?: () => void, right?: React.ReactNode) => (
    <TouchableOpacity
      key={label}
      onPress={onPress}
      disabled={!onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1, borderBottomColor: theme.border,
      }}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <Feather name={icon} size={18} color={theme.textSecondary} style={{ width: 28 }} />
      <Text style={[typography.body, { color: theme.text, flex: 1 }]}>{label}</Text>
      {right ?? (onPress ? <Feather name="chevron-right" size={18} color={theme.textSecondary} /> : null)}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxxl * 2 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: spacing.xl, paddingTop: spacing.md, gap: spacing.xxl }}>
          {/* Header */}
          <View>
            <Text style={[typography.heading1, { color: theme.text }]}>Profile</Text>
            <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
              Your account and preferences
            </Text>
          </View>

          {/* Avatar + Name + Contact */}
          <View style={{ alignItems: 'center', gap: spacing.md }}>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.7} disabled={uploading}>
              <View style={{ position: 'relative' }}>
                <View style={{
                  width: 110, height: 110, borderRadius: 55,
                  backgroundColor: avatarUri && !avatarError ? 'transparent' : theme.primary,
                  alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden',
                  borderWidth: 3, borderColor: theme.primary + '40',
                  shadowColor: theme.primary, shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.3, shadowRadius: 20, elevation: 8,
                }}>
                  {uploading ? (
                    <ActivityIndicator color="#fff" />
                  ) : avatarUri && !avatarError ? (
                    <View style={{ width: '100%', height: '100%' }}>
                      {avatarLoading && (
                        <SkeletonLoader width="100%" height={110} circle />
                      )}
                      <Image
                        source={{ uri: avatarUri }}
                        style={[{
                          width: '100%', height: '100%',
                        }, avatarLoading && { position: 'absolute', opacity: 0 }]}
                        onLoadEnd={() => setAvatarLoading(false)}
                        onError={() => { setAvatarError(true); setAvatarLoading(false); }}
                      />
                    </View>
                  ) : (
                    <Text style={{ color: '#fff', fontSize: 44, fontWeight: '700' }}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>
                <View style={{
                  position: 'absolute', bottom: 2, right: 2,
                  width: 30, height: 30, borderRadius: 15,
                  backgroundColor: theme.primary,
                  alignItems: 'center', justifyContent: 'center',
                  borderWidth: 2.5, borderColor: theme.background,
                }}>
                  <Feather name="camera" size={14} color="#fff" />
                </View>
              </View>
            </TouchableOpacity>
            <View style={{ alignItems: 'center', gap: spacing.xs }}>
              <Text style={[typography.heading2, { color: theme.text }]}>{user?.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                <Feather name="mail" size={14} color={theme.textSecondary} />
                <Text style={[typography.body, { color: theme.textSecondary }]}>{user?.email}</Text>
              </View>
              {(user as any)?.phone && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="phone" size={14} color={theme.textSecondary} />
                  <Text style={[typography.body, { color: theme.textSecondary }]}>{(user as any).phone}</Text>
                </View>
              )}
              {(user as any)?.houseNo && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Feather name="home" size={14} color={theme.textSecondary} />
                  <Text style={[typography.body, { color: theme.textSecondary }]}>{(user as any).houseNo}</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => navigation.navigate('UpdateProfile')}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
                  marginTop: spacing.xs,
                  paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
                  borderRadius: 999,
                  backgroundColor: theme.primary + '20',
                  borderWidth: 1, borderColor: theme.primary + '40',
                }}
              >
                <Feather name="edit-2" size={14} color={theme.primary} />
                <Text style={[typography.captionBold, { color: theme.primary }]}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Monthly Budget Card */}
          <View style={{
            borderRadius: borderRadius.lg,
            overflow: 'hidden',
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 8,
          }}>
            <View style={{
              backgroundColor: isDark ? 'rgba(108,99,255,0.2)' : theme.primary,
              padding: spacing.lg,
              gap: spacing.md,
            }}>
              {/* Top Row: Icon + Label + Save */}
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 8,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center', justifyContent: 'center',
                  marginRight: spacing.sm,
                }}>
                  <Feather name="credit-card" size={16} color="#fff" />
                </View>
                <Text style={[typography.bodyBold, { color: '#fff', flex: 1 }]}>
                  Monthly Budget
                </Text>
                {savingBudget ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <TouchableOpacity
                    onPress={saveBudget}
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      paddingHorizontal: spacing.md,
                      paddingVertical: 4,
                      borderRadius: borderRadius.sm,
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[typography.captionBold, { color: '#fff' }]}>Save</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Input Row */}
              <View style={{
                flexDirection: 'row', alignItems: 'center',
                backgroundColor: 'rgba(255,255,255,0.15)',
                borderRadius: borderRadius.sm,
                height: 44,
                paddingHorizontal: spacing.md,
              }}>
                <Text style={[typography.bodyBold, { color: 'rgba(255,255,255,0.8)', marginRight: 4 }]}>Rs.</Text>
                <TextInput
                  style={{
                    flex: 1,
                    color: '#fff',
                    fontSize: 20,
                    fontWeight: '700',
                    height: 44,
                    paddingVertical: 0,
                  }}
                  value={budgetText}
                  onChangeText={setBudgetText}
                  keyboardType="numeric"
                  onBlur={saveBudget}
                  returnKeyType="done"
                  placeholder="5000"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                />
              </View>

              {/* Quick Chips */}
              <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                {[2000, 5000, 10000, 20000].map((amt) => {
                  const isActive = budgetText === String(amt);
                  return (
                    <TouchableOpacity
                      key={amt}
                      onPress={() => setBudgetText(String(amt))}
                      style={{
                        flex: 1,
                        height: 30,
                        borderRadius: borderRadius.sm,
                        backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.08)',
                        alignItems: 'center', justifyContent: 'center',
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[typography.small, {
                        color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                        fontWeight: isActive ? '700' : '500',
                      }]}>
                        {amt >= 1000 ? `${amt / 1000}K` : amt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          {/* 3 Stat Boxes */}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
              <Feather name="credit-card" size={22} color={theme.warning} />
              <Text style={[typography.heading2, { color: theme.text }]}>--</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Expenses</Text>
            </View>
            <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
              <Feather name="check-square" size={22} color={theme.primary} />
              <Text style={[typography.heading2, { color: theme.text }]}>--</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Tasks</Text>
            </View>
            <View style={[glassCard, { flex: 1, alignItems: 'center', gap: spacing.xs }]}>
              <Feather name="check-circle" size={22} color={theme.success} />
              <Text style={[typography.heading2, { color: theme.text }]}>--</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Done</Text>
            </View>
          </View>

          {/* Family Members */}
          <View style={glassCard}>
            {sectionTitle('Family Members')}
            {menuRow('Household', 'users', () => navigation.navigate('Household'))}
          </View>

          {/* Documents */}
          <View style={glassCard}>
            {sectionTitle('Documents')}
            {menuRow('View Documents', 'file-text', () => navigation.navigate('Documents'))}
          </View>

          {/* Language */}
          <View style={glassCard}>
            {sectionTitle('Language / زبان')}
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              {[
                { key: 'en', label: 'English', native: 'English' },
                { key: 'ur', label: 'Urdu', native: 'اردو' },
              ].map((lang) => {
                const isActive = language === lang.key;
                return (
                  <TouchableOpacity
                    key={lang.key}
                    onPress={() => setLanguage(lang.key as 'en' | 'ur')}
                    style={{
                      flex: 1,
                      paddingVertical: spacing.md,
                      borderRadius: borderRadius.sm,
                      backgroundColor: isActive ? theme.primary : theme.surface,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={[typography.captionBold, { color: isActive ? '#fff' : theme.text }]}>
                      {lang.native}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Settings */}
          <View style={glassCard}>
            {sectionTitle('Settings')}
            <View style={{ gap: spacing.xs }}>
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing.md,
                paddingVertical: spacing.sm,
                borderBottomWidth: 1, borderBottomColor: theme.border,
              }}>
                <Feather name="moon" size={18} color={theme.textSecondary} style={{ width: 28 }} />
                <Text style={[typography.body, { color: theme.text, flex: 1 }]}>Dark Mode</Text>
                <TouchableOpacity onPress={toggle} style={{
                  width: 50, height: 28, borderRadius: 14,
                  backgroundColor: scheme === 'dark' ? theme.primary : theme.surface,
                  justifyContent: 'center', paddingHorizontal: 3,
                }}>
                  <View style={{
                    width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff',
                    alignSelf: scheme === 'dark' ? 'flex-end' : 'flex-start',
                  }} />
                </TouchableOpacity>
              </View>
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing.md,
                paddingVertical: spacing.sm,
                borderBottomWidth: 1, borderBottomColor: theme.border,
              }}>
                <Feather name="bell" size={18} color={theme.textSecondary} style={{ width: 28 }} />
                <Text style={[typography.body, { color: theme.text, flex: 1 }]}>Push Notifications</Text>
                <Switch
                  value={pushEnabled}
                  onValueChange={setPushEnabled}
                  trackColor={{ false: theme.border, true: theme.primary + '80' }}
                  thumbColor={pushEnabled ? theme.primary : theme.textSecondary}
                />
              </View>
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing.md,
                paddingVertical: spacing.sm,
                borderBottomWidth: 1, borderBottomColor: theme.border,
              }}>
                <Feather name="alert-triangle" size={18} color={theme.textSecondary} style={{ width: 28 }} />
                <Text style={[typography.body, { color: theme.text, flex: 1 }]}>Alerts</Text>
                <Switch
                  value={alertEnabled}
                  onValueChange={setAlertEnabled}
                  trackColor={{ false: theme.border, true: theme.primary + '80' }}
                  thumbColor={alertEnabled ? theme.primary : theme.textSecondary}
                />
              </View>
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing.md,
                paddingVertical: spacing.sm,
              }}>
                <Feather name="lock" size={18} color={theme.textSecondary} style={{ width: 28 }} />
                <Text style={[typography.body, { color: theme.text, flex: 1 }]}>Biometric</Text>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleBiometric}
                  trackColor={{ false: theme.border, true: theme.primary + '80' }}
                  thumbColor={biometricEnabled ? theme.primary : theme.textSecondary}
                />
              </View>
            </View>
          </View>

          {/* Sign Out */}
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: () => navigation.navigate('Logout') },
              ]);
            }}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md,
              paddingVertical: spacing.lg,
              borderRadius: borderRadius.lg,
              borderWidth: 1,
              borderColor: theme.error + '40',
              backgroundColor: isDark ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.05)',
            }}
          >
            <Feather name="log-out" size={18} color={theme.error} />
            <Text style={[typography.bodyBold, { color: theme.error }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
