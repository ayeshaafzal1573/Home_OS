import { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Animated,
  Dimensions,
  TouchableOpacity,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Logo } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Page {
  icon: string | 'logo';
  title: string;
  description: string;
  color: string;
}

const PAGES: Page[] = [
  {
    icon: 'logo',
    title: 'Welcome to HomeOS',
    description:
      'Your all-in-one home management app. Keep your household running smoothly, all in one place.',
    color: '#6C63FF',
  },
  {
    icon: '💰',
    title: 'Track Everything',
    description:
      'Monitor shared expenses, split bills, manage groceries, and stay on top of tasks effortlessly.',
    color: '#10B981',
  },
  {
    icon: '👨‍👩‍👧‍👦',
    title: 'Work Together',
    description:
      'Invite your household members, assign roles, and collaborate seamlessly on daily chores.',
    color: '#F59E0B',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const isLastPage = currentIndex === PAGES.length - 1;

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setCurrentIndex(index);
    },
    [],
  );

  const handleNext = () => {
    if (isLastPage) {
      onComplete();
    } else {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    }
  };

  const renderPage = ({ item }: { item: Page }) => (
    <View
      style={{
        width: SCREEN_WIDTH,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xxxl,
      }}
    >
      <View
        style={{
          width: 160,
          height: 160,
          borderRadius: 80,
          backgroundColor: item.color + '1A',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.huge,
        }}
      >
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: item.color + '14',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {item.icon === 'logo' ? (
            <Logo size={80} />
          ) : (
            <Text style={{ fontSize: 56 }}>{item.icon}</Text>
          )}
        </View>
      </View>

      <Text
        style={[
          typography.display,
          { color: theme.text, textAlign: 'center', marginBottom: spacing.md },
        ]}
      >
        {item.title}
      </Text>

      <Text
        style={[
          typography.body,
          {
            color: theme.textSecondary,
            textAlign: 'center',
            lineHeight: 22,
            paddingHorizontal: spacing.lg,
          },
        ]}
      >
        {item.description}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatListRef}
          data={PAGES}
          renderItem={renderPage}
          keyExtractor={(_, i) => String(i)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          gap: spacing.sm,
          marginBottom: spacing.xxxl,
        }}
      >
        {PAGES.map((_, i) => {
          const inputRange = [
            (i - 1) * SCREEN_WIDTH,
            i * SCREEN_WIDTH,
            (i + 1) * SCREEN_WIDTH,
          ];
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 28, 8],
            extrapolate: 'clamp',
          });
          const dotOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={`dot-${i}`}
              style={{
                height: 8,
                borderRadius: 4,
                backgroundColor: theme.primary,
                width: dotWidth,
                opacity: dotOpacity,
              }}
            />
          );
        })}
      </View>

      <View
        style={{
          paddingHorizontal: spacing.xxl,
          paddingBottom: spacing.huge,
          gap: spacing.md,
        }}
      >
        <Button
          title={isLastPage ? 'Get Started' : 'Next'}
          onPress={handleNext}
        />
        {!isLastPage && (
          <TouchableOpacity
            onPress={onComplete}
            style={{ alignItems: 'center', paddingVertical: spacing.sm }}
          >
            <Text style={[typography.bodyBold, { color: theme.textSecondary }]}>
              Skip
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
