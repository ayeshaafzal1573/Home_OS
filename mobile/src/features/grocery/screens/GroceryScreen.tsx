import { View, Text, FlatList, RefreshControl, TouchableOpacity, TextInput } from 'react-native';
import { useState } from 'react';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card, Button, BottomSheet, EmptyState, Loader, useToast } from '../../../components';
import { useGroceryLists, useCreateGroceryList, useDeleteGroceryList, useAddGroceryItem, useToggleGroceryItem, useDeleteGroceryItem } from '../hooks/useGrocery';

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

  if (isLoading) return <Loader />;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ padding: spacing.xl, paddingBottom: spacing.md }}>
        <Text style={[typography.heading1, { color: theme.text }]}>Grocery</Text>
      </View>

      <FlatList
        data={lists ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: 0, gap: spacing.md }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyState icon="🛒" title="No lists yet" subtitle="Create your first grocery list" />}
        renderItem={({ item }) => {
          const completed = item.items.filter((i) => i.completed).length;
          return (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
                <View>
                  <Text style={[typography.bodyBold, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>
                    {completed}/{item.items.length} items
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <TouchableOpacity
                    onPress={() => { setSelectedListId(item.id); setShowItemSheet(true); }}
                  >
                    <Text style={[typography.caption, { color: theme.primary }]}>Add Item</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteListMutation.mutate(item.id)}>
                    <Text style={[typography.caption, { color: theme.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {item.items.map((groceryItem) => (
                <View key={groceryItem.id} style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                  paddingVertical: spacing.xs,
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

      <View style={{ padding: spacing.xl, paddingTop: 0 }}>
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
          <TextInput
            placeholder="Item name"
            placeholderTextColor={theme.textSecondary}
            value={itemTitle}
            onChangeText={setItemTitle}
            style={{
              height: 48,
              paddingHorizontal: spacing.lg,
              backgroundColor: theme.input,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: theme.border,
              color: theme.text,
              fontSize: 16,
            }}
          />
          <TextInput
            placeholder="Quantity (e.g. 2, 500g)"
            placeholderTextColor={theme.textSecondary}
            value={itemQty}
            onChangeText={setItemQty}
            style={{
              height: 48,
              paddingHorizontal: spacing.lg,
              backgroundColor: theme.input,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: theme.border,
              color: theme.text,
              fontSize: 16,
            }}
          />
          <Button title="Add" onPress={handleAddItem} loading={addItemMutation.isPending} />
        </View>
      </BottomSheet>
    </View>
  );
}
