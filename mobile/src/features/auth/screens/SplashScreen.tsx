import { useEffect, useRef } from 'react';
import { View, Text, Animated, Dimensions, StyleSheet } from 'react-native';
import { Logo } from '../../../components';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const PULSE_SIZES = [220, 280, 340, 400];
const PARTICLE_COUNT = 20;

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const bgGlow1 = useRef(new Animated.Value(0)).current;
  const bgGlow2 = useRef(new Animated.Value(0)).current;
  const glowScale = useRef(new Animated.Value(0.8)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const hScale = useRef(new Animated.Value(1)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(16)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(12)).current;
  const barOpacity = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(-50)).current;
  const shineAnim = useRef(new Animated.Value(-100)).current;
  const exitScale = useRef(new Animated.Value(1)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;
  const pulseAnims = useRef(PULSE_SIZES.map(() => new Animated.Value(0))).current;

  const particleAnims = useRef(
    [...Array(PARTICLE_COUNT)].map(() => ({
      x: new Animated.Value(Math.random() * SCREEN_WIDTH),
      y: new Animated.Value(SCREEN_HEIGHT * (0.3 + Math.random() * 0.5)),
      opacity: new Animated.Value(0),
      size: 2 + Math.random() * 3,
    })),
  ).current;

  useEffect(() => {
    const staggerDelay = 200;

    const bgAnim = Animated.parallel([
      Animated.timing(bgGlow1, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(bgGlow2, { toValue: 1, duration: 1000, delay: 200, useNativeDriver: true }),
      Animated.spring(glowScale, { toValue: 1.5, friction: 6, tension: 40, useNativeDriver: true }),
    ]);

    const logoAnim = Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, friction: 4, tension: 40, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]);

    const titleAnim = Animated.parallel([
      Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(titleY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]);

    const taglineAnim = Animated.parallel([
      Animated.timing(taglineOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(taglineY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]);

    const barAnim = Animated.timing(barOpacity, { toValue: 1, duration: 400, useNativeDriver: true });

    Animated.sequence([
      bgAnim,
      Animated.delay(staggerDelay),
      logoAnim,
      Animated.delay(staggerDelay),
      titleAnim,
      Animated.delay(staggerDelay / 2),
      taglineAnim,
      Animated.delay(staggerDelay * 2),
      barAnim,
    ]).start();

    pulseAnims.forEach((anim, i) => {
      const size = PULSE_SIZES[i];
      const duration = 3500 + i * 400;
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, delay: i * 500, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ).start();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(hScale, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(hScale, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(progressAnim, { toValue: 120, duration: 1800, useNativeDriver: true }),
        Animated.timing(progressAnim, { toValue: -50, duration: 0, useNativeDriver: true }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.delay(2500),
        Animated.timing(shineAnim, { toValue: 200, duration: 500, useNativeDriver: true }),
        Animated.timing(shineAnim, { toValue: -100, duration: 0, useNativeDriver: true }),
      ]),
    ).start();

    particleAnims.forEach((p, i) => {
      const startY = SCREEN_HEIGHT * (0.3 + Math.random() * 0.5);
      p.y.setValue(startY);
      p.opacity.setValue(0);

      Animated.sequence([
        Animated.delay(1000 + i * 150),
        Animated.parallel([
          Animated.timing(p.opacity, { toValue: 0.15, duration: 600, useNativeDriver: true }),
          Animated.loop(
            Animated.sequence([
              Animated.timing(p.y, {
                toValue: startY - 40 - Math.random() * 60,
                duration: 3000 + Math.random() * 2000,
                useNativeDriver: true,
              }),
              Animated.timing(p.y, { toValue: startY, duration: 0, useNativeDriver: true }),
            ]),
          ),
        ]),
      ]).start();
    });

    const timer = setTimeout(() => {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(exitScale, { toValue: 1.08, duration: 150, useNativeDriver: true }),
          Animated.timing(shineAnim, { toValue: 200, duration: 150, useNativeDriver: true }),
        ]),
        Animated.timing(exitOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start(onFinish);
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  const rotate = logoScale.interpolate({
    inputRange: [0.6, 1],
    outputRange: ['-10deg', '0deg'],
  });

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0B0B14' }]}>
      <Animated.View
        style={{
          position: 'absolute',
          width: 350, height: 350, borderRadius: 175,
          backgroundColor: '#6C63FF',
          opacity: bgGlow1.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] }),
          top: -80, left: -80,
          transform: [{ scale: glowScale }],
        }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          width: 300, height: 300, borderRadius: 150,
          backgroundColor: '#9D7CFF',
          opacity: bgGlow2.interpolate({ inputRange: [0, 1], outputRange: [0, 0.08] }),
          bottom: -70, right: -60,
          transform: [{ scale: glowScale }],
        }}
      />

      {pulseAnims.map((anim, i) => (
        <Animated.View
          key={`pulse-${i}`}
          style={{
            position: 'absolute',
            width: PULSE_SIZES[i], height: PULSE_SIZES[i],
            borderRadius: PULSE_SIZES[i] / 2,
            backgroundColor: '#6C63FF',
            top: `${12 + i * 18}%`,
            left: `${3 + i * 22}%`,
            opacity: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.12, 0] }),
            transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 3] }) }],
          } as any}
        />
      ))}

      {particleAnims.map((p, i) => (
        <Animated.View
          key={`particle-${i}`}
          style={{
            position: 'absolute',
            width: p.size, height: p.size, borderRadius: p.size / 2,
            backgroundColor: '#fff',
            opacity: p.opacity,
            transform: [{ translateX: p.x }, { translateY: p.y }],
          }}
        />
      ))}

      <View style={StyleSheet.absoluteFill}>
        <Animated.View
          style={{
            position: 'absolute',
            width: 140, height: 140, borderRadius: 70,
            backgroundColor: '#6C63FF',
            top: '50%', left: '50%',
            marginLeft: -70, marginTop: -70,
            opacity: logoOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.25],
            }),
            transform: [{
              scale: logoScale.interpolate({
                inputRange: [0.6, 1],
                outputRange: [0.8, 1.5],
              }),
            }],
          }}
        />

        <Animated.View
          style={{
            position: 'absolute',
            width: 240, height: 240, borderRadius: 120,
            borderWidth: 1,
            borderColor: 'rgba(108, 99, 255, 0.15)',
            top: '50%', left: '50%',
            marginLeft: -120, marginTop: -120,
            opacity: logoOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.6],
            }),
            transform: [{
              scale: logoScale.interpolate({
                inputRange: [0.6, 1],
                outputRange: [0.5, 1],
              }),
            }],
          }}
        />

        <Animated.View
          style={{
            position: 'absolute',
            width: 96, height: 96, borderRadius: 28,
            backgroundColor: '#6C63FF',
            alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden',
            top: '50%', left: '50%',
            marginLeft: -48, marginTop: -48,
            opacity: exitOpacity,
            transform: [
              { scale: Animated.multiply(logoScale, exitScale) },
              { rotate },
              { translateY: floatAnim },
            ],
            shadowColor: '#6C63FF',
            shadowOffset: { width: 0, height: 20 },
            shadowOpacity: 0.6,
            shadowRadius: 60,
            elevation: 20,
          }}
        >
          <Logo size={56} />

          <Animated.View
            style={{
              position: 'absolute',
              width: 40, height: 160,
              backgroundColor: 'rgba(255,255,255,0.18)',
              transform: [
                { rotate: '25deg' },
                { translateX: shineAnim },
              ],
            }}
          />
        </Animated.View>

        <Animated.View
          style={{
            position: 'absolute',
            alignItems: 'center',
            gap: 4,
            top: '50%', left: '50%',
            marginLeft: -80,
            marginTop: 80,
            opacity: Animated.multiply(titleOpacity, exitOpacity),
            transform: [{ translateY: titleY }],
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={{ fontSize: 44, fontWeight: '800', color: '#fff', letterSpacing: -0.5 }}>
              Home
            </Text>
            <Text style={{
              fontSize: 44, fontWeight: '300',
              color: '#B8B4FF', letterSpacing: -0.5,
              marginLeft: 4,
            }}>
              OS
            </Text>
          </View>

          <Animated.Text
            style={{
              fontSize: 15, fontWeight: '500', marginTop: 8,
              color: 'rgba(255,255,255,0.45)',
              opacity: Animated.multiply(taglineOpacity, exitOpacity),
              transform: [{ translateY: taglineY }],
            }}
          >
            Your family, organized.
          </Animated.Text>
        </Animated.View>
      </View>

      <Animated.View
        style={{
          position: 'absolute', bottom: 64,
          alignSelf: 'center', alignItems: 'center', gap: 12,
          opacity: Animated.multiply(barOpacity, exitOpacity),
        }}
      >
        <View style={{
          width: 120, height: 4, borderRadius: 2,
          backgroundColor: 'rgba(255,255,255,0.08)',
          overflow: 'hidden',
        }}>
          <Animated.View
            style={{
              height: 4, width: 50,
              backgroundColor: '#6C63FF',
              borderRadius: 2,
              transform: [{ translateX: progressAnim }],
            }}
          />
        </View>
        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: 0.5 }}>
          Loading…
        </Text>
      </Animated.View>
    </View>
  );
}
