import { Modal, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius, typography, spacing } from '../theme';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}} style={{ marginTop: 'auto' }}>
          <View style={{
            backgroundColor: theme.card,
            borderTopLeftRadius: borderRadius.xl,
            borderTopRightRadius: borderRadius.xl,
            paddingTop: spacing.xxl,
            paddingHorizontal: spacing.xxl,
            paddingBottom: spacing.xxxxl,
            maxHeight: 'auto',
          }}>
            <View style={{
              width: 36, height: 4, borderRadius: 2,
              backgroundColor: theme.textSecondary,
              alignSelf: 'center', marginBottom: spacing.lg,
              opacity: 0.3,
            }} />
            {title && (
              <Text style={[typography.heading2, { color: theme.text, marginBottom: spacing.lg }]}>
                {title}
              </Text>
            )}
            <ScrollView>{children}</ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
