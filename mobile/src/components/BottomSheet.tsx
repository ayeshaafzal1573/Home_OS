import { useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView, Animated, Dimensions, Keyboard } from 'react-native';
import { useThemeStore } from '../store';
import { colors, borderRadius, typography, spacing } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const keyboardUp = useRef(false);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => { keyboardUp.current = true; });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => { keyboardUp.current = false; });
    return () => { showSub.remove(); hideSub.remove(); };
  }, []);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          damping: 20,
          stiffness: 200,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleBackdropPress = () => {
    if (keyboardUp.current) {
      Keyboard.dismiss();
    } else {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', opacity: backdropOpacity }}>
        <TouchableOpacity
          style={{ flex: 1, justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={handleBackdropPress}
        >
          <Animated.View
            style={{
              transform: [{ translateY: slideAnim }],
            }}
          >
            <TouchableOpacity activeOpacity={1} onPress={() => {}}>
              <View style={{
                backgroundColor: theme.card,
                borderTopLeftRadius: borderRadius.xl,
                borderTopRightRadius: borderRadius.xl,
                paddingTop: spacing.xxl,
                paddingHorizontal: spacing.xxl,
                paddingBottom: spacing.xxxxl,
                maxHeight: SCREEN_HEIGHT * 0.7,
              }}>
                <View style={{
                  width: 40, height: 5, borderRadius: 2.5,
                  backgroundColor: theme.textSecondary,
                  alignSelf: 'center', marginBottom: spacing.lg,
                  opacity: 0.25,
                }} />
                {title && (
                  <Text style={[typography.heading2, { color: theme.text, marginBottom: spacing.lg }]}>
                    {title}
                  </Text>
                )}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {children}
                </ScrollView>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
}