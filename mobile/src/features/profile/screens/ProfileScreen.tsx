import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore, useAuthStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { BottomSheet } from '../../../components';
import type { RootStackParamList } from '../../../types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export function ProfileScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const user = useAuthStore((s) => s.user);
  const toggle = useThemeStore((s) => s.toggle);
  const logout = useAuthStore((s) => s.logout);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showSheet, setShowSheet] = useState(false);

  const menuItems = [
    { label: 'Settings', icon: '⚙️', onPress: () => { setShowSheet(false); navigation.navigate('Settings'); } },
    { label: 'Household', icon: '🏠', onPress: () => { setShowSheet(false); navigation.navigate('Household'); } },
  ];

  const handleUpdateProfile = () => {
    setShowSheet(false);
    navigation.navigate('UpdateProfile');
  };

  const handleChangePassword = () => {
    setShowSheet(false);
    navigation.navigate('ChangePassword');
  };

  const handleLogout = () => {
    setShowSheet(false);
    navigation.navigate('Logout');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.xxl }}>
        <TouchableOpacity
          onPress={() => setShowSheet(true)}
          style={{ alignItems: 'center', gap: spacing.lg, marginTop: spacing.xxxxl }}
          activeOpacity={0.7}
        >
          <View style={{
            width: 88, height: 88, borderRadius: 44,
            backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ color: '#fff', fontSize: 36, fontWeight: '700' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <Text style={[typography.heading2, { color: theme.text }]}>{user?.name}</Text>
            <Text style={[typography.body, { color: theme.textSecondary }]}>{user?.email}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggle}
          style={{
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            backgroundColor: theme.card,
            borderRadius: borderRadius.md,
            borderWidth: 1,
            borderColor: theme.border,
            padding: spacing.lg,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Feather name={scheme === 'dark' ? 'moon' : 'sun'} size={18} color={theme.text} />
            <Text style={[typography.body, { color: theme.text }]}>Dark Mode</Text>
          </View>
          <View style={{
            width: 44, height: 24, borderRadius: 12,
            backgroundColor: scheme === 'dark' ? theme.primary : theme.surface,
            justifyContent: 'center',
            paddingHorizontal: 3,
          }}>
            <View style={{
              width: 18, height: 18, borderRadius: 9,
              backgroundColor: '#fff',
              alignSelf: scheme === 'dark' ? 'flex-end' : 'flex-start',
            }} />
          </View>
        </TouchableOpacity>

        <View style={{
          backgroundColor: theme.card,
          borderRadius: borderRadius.md,
          borderWidth: 1,
          borderColor: theme.border,
          overflow: 'hidden',
        }}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              onPress={item.onPress}
              style={{
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                padding: spacing.lg,
                borderBottomWidth: idx < menuItems.length - 1 ? 1 : 0,
                borderBottomColor: theme.border,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Text style={{ fontSize: 18 }}>{item.icon}</Text>
                <Text style={[typography.body, { color: theme.text }]}>{item.label}</Text>
              </View>
              <Text style={[typography.body, { color: theme.textSecondary }]}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <BottomSheet visible={showSheet} onClose={() => setShowSheet(false)} title="Profile Options">
        <View style={{ gap: spacing.lg }}>
          <TouchableOpacity
            onPress={handleUpdateProfile}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}
          >
            <Text style={{ fontSize: 20 }}>✏️</Text>
            <View>
              <Text style={[typography.body, { color: theme.text }]}>Update Details</Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>Change name or email</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleChangePassword}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}
          >
            <Text style={{ fontSize: 20 }}>🔐</Text>
            <View>
              <Text style={[typography.body, { color: theme.text }]}>Change Password</Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>Update your password</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleLogout}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}
          >
            <Text style={{ fontSize: 20 }}>🚪</Text>
            <View>
              <Text style={[typography.body, { color: theme.error }]}>Sign Out</Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>Sign out of your account</Text>
            </View>
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}