import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '@/theme/theme-context';

interface CircularProgressProps {
  percentage: number; // -1 for N/A, otherwise 0 - 100
  size?: number;
  strokeWidth?: number;
  color?: string;
  target?: number;
  label?: string;
  sublabel?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  size = 90,
  strokeWidth = 7,
  color,
  target,
  label,
  sublabel,
}) => {
  const { theme, isDark } = useTheme();
  const baseColor = color ?? theme.cyan;
  const isNA = percentage < 0;
  const clamped = Math.max(0, Math.min(100, isNA ? 0 : percentage));
  const isMeetingTarget = target !== undefined ? clamped >= target : true;
  const activeColor = isNA
    ? theme.textMuted
    : isMeetingTarget
      ? baseColor
      : theme.rose;

  const innerSize = size - strokeWidth * 2;
  const trackColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(148, 163, 184, 0.2)';

  const webRingStyle =
    Platform.OS === 'web'
      ? ({
        background: isNA
          ? trackColor
          : `conic-gradient(${activeColor} 0deg ${clamped * 3.6}deg, ${trackColor} ${clamped * 3.6}deg 360deg)`,
      } as any)
      : {};

  return (
    <View style={[styles.container, { width: size, alignItems: 'center' }]}>
      <View
        style={[
          styles.outerRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: trackColor,
            borderColor:
              Platform.OS !== 'web'
                ? isNA
                  ? theme.borderMuted
                  : activeColor
                : 'transparent',
            borderWidth: Platform.OS !== 'web' ? 2 : 0,
          },
          webRingStyle,
        ]}
      >
        <View
          style={[
            styles.innerCircle,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
              backgroundColor: theme.bgCardSolid,
              borderColor: theme.borderMuted,
            },
          ]}
        >
          <Text style={[styles.percentText, { color: activeColor }]}>
            {isNA ? 'N/A' : `${Math.round(clamped)}%`}
          </Text>
          {target !== undefined && (
            <Text style={[styles.targetBadge, { color: theme.textMuted }]}>
              🎯 {target}%
            </Text>
          )}
        </View>
      </View>

      {Boolean(label) && (
        <Text style={[styles.label, { color: theme.textPrimary }]} numberOfLines={1}>
          {label}
        </Text>
      )}
      {Boolean(sublabel) && (
        <Text style={[styles.sublabel, { color: theme.textMuted }]} numberOfLines={1}>
          {sublabel}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 4,
  },
  outerRing: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  innerCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
    borderWidth: 1,
  },
  percentText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  targetBadge: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  sublabel: {
    fontSize: 10,
    marginTop: 1,
    textAlign: 'center',
  },
});
