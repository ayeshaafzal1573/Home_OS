import { View, Text, FlatList, RefreshControl, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Feather } from '@expo/vector-icons';
import { EmptyState, SkeletonLoader, useToast } from '../../../components';
import { useDocuments, useCreateDocument, useDeleteDocument } from '../hooks/useDocuments';

const CATEGORIES = ['Bill', 'Receipt', 'Contract', 'Medical', 'ID', 'Other'];

export function DocumentsScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const navigation = useNavigation();
  const toast = useToast();

  const { data: docs, isLoading, refetch, isRefetching } = useDocuments();
  const createDoc = useCreateDocument();
  const deleteDoc = useDeleteDocument();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Other');
  const [creating, setCreating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ uri: string; name: string } | null>(null);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        setSelectedFile({ uri: file.uri, name: file.name });
        if (!title.trim()) setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    } catch {
      toast.show({ message: 'Failed to pick file', type: 'error' });
    }
  };

  const glassCard = {
    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
    padding: spacing.lg,
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.show({ message: 'Enter a title', type: 'warning' });
      return;
    }
    setCreating(true);
    try {
      await createDoc.mutateAsync({
        title: title.trim(),
        category,
        fileUri: selectedFile?.uri,
        fileName: selectedFile?.name,
      });
      toast.show({ message: 'Document created', type: 'success' });
      setTitle('');
      setCategory('Other');
      setSelectedFile(null);
      setShowCreate(false);
    } catch {
      toast.show({ message: 'Failed to create document', type: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Document', `Delete "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deleteDoc.mutateAsync(id);
          toast.show({ message: 'Document deleted', type: 'success' });
        } catch {
          toast.show({ message: 'Failed to delete', type: 'error' });
        }
      }},
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather name="arrow-left" size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={[typography.heading1, { color: theme.text }]}>Documents</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowCreate(!showCreate)}
            style={{
              padding: spacing.sm,
              borderRadius: borderRadius.md,
              backgroundColor: theme.primary + '20',
            }}
          >
            <Feather name={showCreate ? 'x' : 'plus'} size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {showCreate && (
          <View style={[glassCard, { gap: spacing.md }]}>
            <TextInput
              placeholder="Document title"
              placeholderTextColor={theme.textSecondary}
              value={title}
              onChangeText={setTitle}
              style={{
                backgroundColor: theme.surface,
                color: theme.text,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                fontSize: 16,
              }}
            />
            <TouchableOpacity
              onPress={pickFile}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
                backgroundColor: theme.surface,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: theme.primary + '60',
              }}
            >
              <Feather name={selectedFile ? 'file' : 'upload'} size={18} color={theme.primary} />
              <Text style={[typography.caption, { color: selectedFile ? theme.text : theme.textSecondary, flex: 1 }]}>
                {selectedFile ? selectedFile.name : 'Tap to attach a file (optional)'}
              </Text>
              {selectedFile && (
                <TouchableOpacity onPress={() => setSelectedFile(null)}>
                  <Feather name="x" size={16} color={theme.error} />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={{
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.xs,
                    borderRadius: 999,
                    backgroundColor: category === cat ? theme.primary : theme.surface,
                  }}
                >
                  <Text style={{
                    fontSize: 13,
                    color: category === cat ? '#fff' : theme.text,
                    fontWeight: category === cat ? '600' : '400',
                  }}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              onPress={handleCreate}
              disabled={creating}
              style={{
                backgroundColor: theme.primary,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                alignItems: 'center',
              }}
            >
              {creating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Create Document</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      <FlatList
        data={docs ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, paddingBottom: spacing.xxxxl * 2, gap: spacing.sm }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={[glassCard, { flexDirection: 'row', alignItems: 'center', gap: spacing.md }]}>
                  <SkeletonLoader width={40} height={40} />
                  <View style={{ flex: 1, gap: spacing.xs }}>
                    <SkeletonLoader width="70%" height={16} />
                    <SkeletonLoader width="40%" height={12} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState title="No Documents" subtitle="Tap + to add one" />
          )
        }
        renderItem={({ item }) => (
          <View style={[glassCard, { flexDirection: 'row', alignItems: 'center', gap: spacing.md }]}>
            <View style={{
              width: 40, height: 40, borderRadius: borderRadius.md,
              backgroundColor: theme.primary + '20',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Feather name="file" size={20} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.body, { color: theme.text }]}>{item.title}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>
                {item.category} · {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.title)}>
              <Feather name="trash-2" size={18} color={theme.error} />
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
