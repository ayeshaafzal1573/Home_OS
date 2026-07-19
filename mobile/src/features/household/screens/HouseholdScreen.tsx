import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { Card, Button, Input, BottomSheet, SkeletonLoader, EmptyState, useToast } from '../../../components';
import { useHousehold, useCreateHousehold, useInviteMember, useRemoveMember } from '../hooks/useHousehold';

function HouseholdSkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <SkeletonLoader width={24} height={24} />
          <SkeletonLoader width={140} height={28} />
        </View>
        <SkeletonLoader width={100} height={14} />
        {[1, 2, 3].map((i) => (
          <View key={i} style={{
            backgroundColor: theme.surface, borderRadius: borderRadius.lg,
            padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md,
          }}>
            <SkeletonLoader width={44} height={44} circle />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <SkeletonLoader width="60%" height={16} />
              <SkeletonLoader width="40%" height={12} />
            </View>
            <SkeletonLoader width={60} height={20} />
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

export function HouseholdScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { data: household, isLoading, refetch, isRefetching } = useHousehold();
  const createMutation = useCreateHousehold();
  const inviteMutation = useInviteMember();
  const removeMutation = useRemoveMember();
  const [showCreate, setShowCreate] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'MEMBER'>('MEMBER');

  const handleCreate = async () => {
    if (!name.trim()) return;
    try {
      await createMutation.mutateAsync(name.trim());
      setShowCreate(false);
      setName('');
      toast.show({ message: 'Household created', type: 'success' });
    } catch {
      toast.show({ message: 'Failed to create household', type: 'error' });
    }
  };

  const handleInvite = async () => {
    if (!email.trim()) return;
    try {
      await inviteMutation.mutateAsync({ email: email.trim(), role });
      setShowInvite(false);
      setEmail('');
      toast.show({ message: 'Member invited', type: 'success' });
    } catch {
      toast.show({ message: 'Failed to invite member', type: 'error' });
    }
  };

  const navigation = useNavigation();

  if (isLoading) return <HouseholdSkeleton theme={theme} />;

  if (!household) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center' }} edges={['top']}>
        <EmptyState icon="🏠" title="No household yet" subtitle="Create one to get started" />
        <View style={{ padding: spacing.xl }}>
          <Button title="Create Household" onPress={() => setShowCreate(true)} />
        </View>

        <BottomSheet visible={showCreate} onClose={() => setShowCreate(false)} title="Create Household">
          <View style={{ gap: spacing.lg }}>
            <Input
              label="Household Name"
              placeholder="e.g. Smith Family"
              value={name}
              onChangeText={setName}
            />
            <Button title="Create" onPress={handleCreate} loading={createMutation.isPending} />
          </View>
        </BottomSheet>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[typography.heading1, { color: theme.text }]}>{household.name}</Text>
        </View>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
          {household.members.length} {household.members.length === 1 ? 'member' : 'members'}
        </Text>
      </View>

      <FlatList
        data={household.members ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md, paddingBottom: spacing.xxxxl }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{
                width: 44, height: 44, borderRadius: 22,
                backgroundColor: theme.primary,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
                  {item.user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: theme.text }]}>{item.user.name}</Text>
                <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 2 }]}>{item.user.email}</Text>
              </View>
              <View style={{
                paddingHorizontal: spacing.md,
                paddingVertical: 3,
                borderRadius: borderRadius.sm,
                backgroundColor: item.role === 'OWNER' ? theme.primary + '20' : theme.surface,
              }}>
                <Text style={[typography.small, { color: item.role === 'OWNER' ? theme.primary : theme.textSecondary, fontWeight: '700' }]}>
                  {item.role}
                </Text>
              </View>
              {item.role !== 'OWNER' && (
                <TouchableOpacity onPress={() => removeMutation.mutate(item.id)}>
                  <Text style={[typography.small, { color: theme.error }]}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>
          </Card>
        )}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0, paddingBottom: spacing.xxl }}>
        <Button title="Invite Member" onPress={() => setShowInvite(true)} />
      </View>

      <BottomSheet visible={showInvite} onClose={() => setShowInvite(false)} title="Invite Member">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Email"
            placeholder="member@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Text style={[typography.label, { color: theme.textSecondary }]}>Role</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <TouchableOpacity
              onPress={() => setRole('MEMBER')}
              style={{
                flex: 1, paddingVertical: spacing.sm, borderRadius: borderRadius.full,
                backgroundColor: role === 'MEMBER' ? theme.primary : theme.input,
                alignItems: 'center',
              }}
            >
              <Text style={[typography.caption, { color: role === 'MEMBER' ? '#fff' : theme.text }]}>Member</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setRole('ADMIN')}
              style={{
                flex: 1, paddingVertical: spacing.sm, borderRadius: borderRadius.full,
                backgroundColor: role === 'ADMIN' ? theme.primary : theme.input,
                alignItems: 'center',
              }}
            >
              <Text style={[typography.caption, { color: role === 'ADMIN' ? '#fff' : theme.text }]}>Admin</Text>
            </TouchableOpacity>
          </View>
          <Button title="Send Invite" onPress={handleInvite} loading={inviteMutation.isPending} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
