import { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Logo } from '../../../components';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AuthScreenWrapperProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  showLogo?: boolean;
}

export function AuthScreenWrapper({ title, subtitle, children, showBack, onBack, showLogo = true }: AuthScreenWrapperProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <View style={{ flex: 1, paddingHorizontal: spacing.xxl }}>
            {showBack && (
              <TouchableOpacity
                onPress={onBack}
                style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                  alignItems: 'center', justifyContent: 'center',
                  marginTop: spacing.md, marginBottom: spacing.lg,
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                }}
              >
                <Ionicons name="chevron-back" size={22} color={theme.text} />
              </TouchableOpacity>
            )}

            <View style={{ flex: 1, justifyContent: 'center' }}>
              <View style={{
                alignItems: 'center', marginBottom: spacing.xxxl,
              }}>
                {showLogo && (
                  <View style={{
                    width: 80, height: 80, borderRadius: 24,
                    backgroundColor: theme.primary,
                    alignItems: 'center', justifyContent: 'center',
                    marginBottom: spacing.lg,
                    shadowColor: theme.primary,
                    shadowOffset: { width: 0, height: 12 },
                    shadowOpacity: 0.4,
                    shadowRadius: 30,
                    elevation: 12,
                  }}>
                    <Logo size={48} />
                  </View>
                )}
                <Text style={[typography.display, { color: theme.text, textAlign: 'center' }]}>{title}</Text>
                <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
                  {subtitle}
                </Text>
              </View>

              <View style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
                borderRadius: 24,
                padding: spacing.xxl,
                borderWidth: 1,
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.8)',
                shadowColor: isDark ? '#000' : theme.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: isDark ? 0.3 : 0.06,
                shadowRadius: 24,
                elevation: 4,
              }}>
                {children}
              </View>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
