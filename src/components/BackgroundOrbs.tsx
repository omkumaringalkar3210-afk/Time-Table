import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '@/theme/theme-context';

interface OrbProps {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay?: number;
  targetOpacity?: number;
}

function FloatingOrb({
  color,
  size,
  initialX,
  initialY,
  duration,
  delay = 0,
  targetOpacity = 0.22,
}: OrbProps) {
  const posX = useRef(new Animated.Value(initialX)).current;
  const posY = useRef(new Animated.Value(initialY)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: targetOpacity,
      duration: 1400,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    const animate = () => {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(posX, {
            toValue: initialX + 36,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(posX, {
            toValue: initialX - 30,
            duration: duration * 1.1,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(posX, {
            toValue: initialX,
            duration: duration * 0.95,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
        Animated.sequence([
          Animated.timing(posY, {
            toValue: initialY - 40,
            duration: duration * 1.2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(posY, {
            toValue: initialY + 36,
            duration: duration * 0.9,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(posY, {
            toValue: initialY,
            duration: duration * 1.1,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.12,
            duration: duration * 0.85,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(scale, {
            toValue: 0.92,
            duration: duration * 1.05,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: duration * 0.9,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]).start(animate);
    };

    const timer = setTimeout(animate, delay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orb,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity,
          transform: [{ translateX: posX }, { translateY: posY }, { scale }],
        },
      ]}
    />
  );
}

export function BackgroundOrbs() {
  const { isDark } = useTheme();
  const { width, height } = useWindowDimensions();

  // Responsive full-viewport atmospheric glow on Web (fixes desktop clustering)
  if (Platform.OS === 'web') {
    return (
      <View
        style={[styles.webContainer, { pointerEvents: 'none' } as any]}
      >
        <View
          style={[
            styles.webOrb,
            {
              width: Math.max(420, width * 0.45),
              height: Math.max(420, width * 0.45),
              top: -height * 0.14,
              left: -width * 0.08,
              backgroundColor: isDark
                ? 'rgba(0, 210, 235, 0.075)'
                : 'rgba(253, 219, 188, 0.55)',
            } as any,
          ]}
        />
        <View
          style={[
            styles.webOrb,
            {
              width: Math.max(380, width * 0.38),
              height: Math.max(380, width * 0.38),
              top: height * 0.22,
              right: -width * 0.06,
              backgroundColor: isDark
                ? 'rgba(14, 165, 233, 0.06)'
                : 'rgba(173, 232, 235, 0.48)',
            } as any,
          ]}
        />
        <View
          style={[
            styles.webOrb,
            {
              width: Math.max(360, width * 0.36),
              height: Math.max(360, width * 0.36),
              bottom: -height * 0.12,
              left: width * 0.18,
              backgroundColor: isDark
                ? 'rgba(56, 189, 248, 0.045)'
                : 'rgba(186, 230, 253, 0.45)',
            } as any,
          ]}
        />
      </View>
    );
  }

  return (
    <View style={styles.container} pointerEvents="none">
      <FloatingOrb
        color={isDark ? '#0EA5E9' : '#FDE6C4'}
        size={260}
        initialX={-60}
        initialY={-30}
        duration={7000}
        delay={0}
        targetOpacity={isDark ? 0.08 : 0.42}
      />
      <FloatingOrb
        color={isDark ? '#14B8A6' : '#BDEEEB'}
        size={240}
        initialX={width > 400 ? width * 0.45 : 120}
        initialY={120}
        duration={8500}
        delay={300}
        targetOpacity={isDark ? 0.07 : 0.38}
      />
      <FloatingOrb
        color={isDark ? '#0284C7' : '#BAE6FD'}
        size={210}
        initialX={20}
        initialY={height * 0.45}
        duration={6200}
        delay={600}
        targetOpacity={isDark ? 0.06 : 0.36}
      />
      <FloatingOrb
        color={isDark ? '#38BDF8' : '#D1FAE5'}
        size={180}
        initialX={width > 400 ? width * 0.42 : 100}
        initialY={height * 0.68}
        duration={9000}
        delay={900}
        targetOpacity={isDark ? 0.06 : 0.35}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    zIndex: -1,
  },
  webContainer: {
    ...Platform.select({
      web: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        zIndex: 0,
      } as any,
      default: {
        position: 'absolute',
      },
    }),
  },
  webOrb: {
    position: 'absolute',
    borderRadius: 9999,
    ...Platform.select({
      web: {
        filter: 'blur(90px)',
        transition: 'background-color 0.35s ease',
      } as any,
    }),
  },
  orb: {
    position: 'absolute',
  },
});
