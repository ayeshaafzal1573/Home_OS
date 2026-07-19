import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing, borderRadius } from '../../../theme';
import { Card, Button, Input, BottomSheet, EmptyState, SkeletonLoader, useToast } from '../../../components';
import { useGroceryLists, useCreateGroceryList, useDeleteGroceryList, useAddGroceryItem, useToggleGroceryItem, useDeleteGroceryItem } from '../hooks/useGrocery';

function GrocerySkeleton({ theme }: { theme: any }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <SkeletonLoader width={120} height={28} />
        <View style={{ marginTop: spacing.xs }}>
          <SkeletonLoader width={200} height={16} />
        </View>
      </View>
      <View style={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={{
            backgroundColor: theme.surface,
            borderRadius: borderRadius.lg,
            padding: spacing.lg,
            gap: spacing.sm,
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <SkeletonLoader width="50%" height={18} />
              <SkeletonLoader width={60} height={24} />
            </View>
            <SkeletonLoader width="30%" height={14} />
            <SkeletonLoader width="100%" height={4} />
            <SkeletonLoader width="100%" height={14} />
            <SkeletonLoader width="80%" height={14} />
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

export function GroceryScreen() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const toast = useToast();
  const { data: lists, isLoading, refetch, isRefetching } = useGroceryLists();
  const createListMutation = useCreateGroceryList();
  const deleteListMutation = useDeleteGroceryList();
  const addItemMutation = useAddGroceryItem();
  const toggleItemMutation = useToggleGroceryItem();
  const deleteItemMutation = useDeleteGroceryItem();
  const [showListSheet, setShowListSheet] = useState(false);
  const [showItemSheet, setShowItemSheet] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [listName, setListName] = useState('');
  const [itemTitle, setItemTitle] = useState('');
  const [itemQty, setItemQty] = useState('1');

  const handleCreateList = async () => {
    if (!listName.trim()) return;
    try {
      await createListMutation.mutateAsync(listName.trim());
      setShowListSheet(false);
      setListName('');
      toast.show({ message: 'List created', type: 'success' });
    } catch {
      toast.show({ message: 'Failed to create list', type: 'error' });
    }
  };

  const handleAddItem = async () => {
    if (!itemTitle.trim() || !selectedListId) return;
    try {
      await addItemMutation.mutateAsync({ listId: selectedListId, data: { title: itemTitle.trim(), quantity: itemQty } });
      setShowItemSheet(false);
      setItemTitle('');
      setItemQty('1');
      toast.show({ message: 'Item added', type: 'success' });
    } catch {
      toast.show({ message: 'Failed to add item', type: 'error' });
    }
  };

  if (isLoading) return <GrocerySkeleton theme={theme} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.sm }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Grocery</Text>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.xs }]}>
          Shopping lists for your household
        </Text>
      </View>

      <FlatList
        data={lists ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md, paddingBottom: spacing.xxxxl }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="🛒" title="No lists yet" subtitle="Create your first grocery list" />}
        renderItem={({ item }) => {
          const completed = item.items.filter((i) => i.completed).length;
          const progress = item.items.length > 0 ? Math.round((completed / item.items.length) * 100) : 0;
          return (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md }}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyBold, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 2 }]}>
                    {completed}/{item.items.length} items
                  </Text>
                  {item.items.length > 0 && (
                    <View style={{
                      height: 4, borderRadius: 2,
                      backgroundColor: theme.surface,
                      marginTop: spacing.sm,
                      overflow: 'hidden',
                    }}>
                      <View style={{
                        height: '100%', width: `${progress}%`,
                        backgroundColor: theme.primary,
                        borderRadius: 2,
                      }} />
                    </View>
                  )}
                </View>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <TouchableOpacity
                    onPress={() => { setSelectedListId(item.id); setShowItemSheet(true); }}
                    style={{
                      paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
                      backgroundColor: theme.secondary, borderRadius: borderRadius.sm,
                    }}
                  >
                    <Text style={[typography.caption, { color: theme.primary, fontWeight: '600' }]}>+ Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteListMutation.mutate(item.id)}>
                    <Text style={[typography.small, { color: theme.error, marginTop: spacing.xs }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {item.items.map((groceryItem) => (
                <View key={groceryItem.id} style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                  paddingVertical: spacing.sm,
                  borderTopWidth: 1,
                  borderTopColor: theme.border,
                }}>
                  <TouchableOpacity
                    onPress={() => toggleItemMutation.mutate({
                      listId: item.id,
                      itemId: groceryItem.id,
                      completed: !groceryItem.completed,
                    })}
                    style={{
                      width: 22, height: 22, borderRadius: 11,
                      borderWidth: 2, borderColor: theme.primary,
                      backgroundColor: groceryItem.completed ? theme.primary : 'transparent',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {groceryItem.completed && (
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>✓</Text>
                    )}
                  </TouchableOpacity>
                  <Text style={[
                    typography.body,
                    { color: groceryItem.completed ? theme.textSecondary : theme.text, flex: 1 },
                    groceryItem.completed && { textDecorationLine: 'line-through' },
                  ]}>
                    {groceryItem.title}
                  </Text>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>
                    {groceryItem.quantity}
                  </Text>
                  <TouchableOpacity onPress={() => deleteItemMutation.mutate({ listId: item.id, itemId: groceryItem.id })}>
                    <Text style={[typography.caption, { color: theme.error }]}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </Card>
          );
        }}
      />

      <View style={{ padding: spacing.xl, paddingTop: 0, paddingBottom: spacing.xxl }}>
        <Button title="New List" onPress={() => setShowListSheet(true)} />
      </View>

      <BottomSheet visible={showListSheet} onClose={() => setShowListSheet(false)} title="New Grocery List">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="List Name"
            placeholder="e.g. Weekly Groceries"
            value={listName}
            onChangeText={setListName}
          />
          <Button title="Create" onPress={handleCreateList} loading={createListMutation.isPending} />
        </View>
      </BottomSheet>

      <BottomSheet visible={showItemSheet} onClose={() => setShowItemSheet(false)} title="Add Item">
        <View style={{ gap: spacing.lg }}>
          <Input
            label="Item Name"
            placeholder="e.g. Milk, Eggs"
            value={itemTitle}
            onChangeText={setItemTitle}
          />
          <Input
            label="Quantity"
            placeholder="e.g. 2, 500g"
            value={itemQty}
            onChangeText={setItemQty}
          />
          <Button title="Add" onPress={handleAddItem} loading={addItemMutation.isPending} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
