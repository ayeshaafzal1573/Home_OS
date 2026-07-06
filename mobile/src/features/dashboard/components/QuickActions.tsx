import { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { MainTabParamList } from '../../../types';

const actions = [
  {
    label: 'Expense',
    icon: 'credit-card' as const,
    screen: 'Expenses' as keyof MainTabParamList,
    gradient: ['rgba(108,99,255,0.24)', 'rgba(108,99,255,0.05)'],
    color: '#6C63FF',
  },
  {
    label: 'Bills',
    icon: 'file-text' as const,
    screen: 'Bills' as keyof MainTabParamList,
    gradient: ['rgba(59,130,246,0.24)', 'rgba(59,130,246,0.05)'],
    color: '#3B82F6',
  },
  {
    label: 'Task',
    icon: 'check-square' as const,
    screen: 'Tasks' as keyof MainTabParamList,
    gradient: ['rgba(52,199,89,0.24)', 'rgba(52,199,89,0.05)'],
    color: '#34C759',
  },
  {
    label: 'Grocery',
    icon: 'shopping-cart' as const,
    screen: 'Grocery' as keyof MainTabParamList,
    gradient: ['rgba(245,158,11,0.24)', 'rgba(245,158,11,0.05)'],
    color: '#F59E0B',
  },
];

export function QuickActions() {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const isDark = scheme === 'dark';
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { width } = useWindowDimensions();

  const isSmall = width < 360;
  const isTablet = width >= 768;

  return (
    <View>
      <Text style={[typography.heading3, { color: theme.text, marginBottom: spacing.md }]}>
        Quick Actions
      </Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: isSmall ? 'wrap' : 'nowrap',
          gap: isSmall ? spacing.xs : spacing.sm,
        }}
      >
        {actions.map((action, i) => (
          <ActionItem
            key={action.label}
            action={action}
            theme={theme}
            isDark={isDark}
            index={i}
            isSmall={isSmall}
            isTablet={isTablet}
            onPress={() => navigation.navigate(action.screen)}
          />
        ))}
      </View>
    </View>
  );
}

function ActionItem({ action, theme, isDark, index, isSmall, isTablet, onPress }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(8)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onPressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, speed: 40 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };

  const iconSize = isSmall ? 36 : isTablet ? 54 : 44;
  const iconGlyphSize = isSmall ? 16 : isTablet ? 24 : 20;

  return (
    <Animated.View
      style={{
        flex: isSmall ? undefined : 1,
        minWidth: isSmall ? '22%' : undefined,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <Card
          style={{
            alignItems: 'center',
            gap: isSmall ? spacing.xs : spacing.sm,
            paddingVertical: isSmall ? spacing.sm : spacing.lg,
            paddingHorizontal: isSmall ? spacing.xs : spacing.sm,
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
            backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
            shadowColor: isDark ? '#000' : theme.primary,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: isDark ? 0.3 : 0.1,
            shadowRadius: 10,
            elevation: 3,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: iconSize,
              height: iconSize,
              borderRadius: iconSize / 2,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)',
            }}
          >
            <LinearGradient
              colors={action.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <Feather name={action.icon} size={iconGlyphSize} color={action.color} />
          </View>

          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={[
              typography.captionBold,
              { color: theme.text, fontSize: isSmall ? 11 : undefined },
            ]}
          >
            {action.label}
          </Text>
        </Card>
      </TouchableOpacity>
    </Animated.View>
  );
}