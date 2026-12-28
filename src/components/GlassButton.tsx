import React, { useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Animated,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  loading?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function GlassButton({
  title,
  onPress,
  style,
  disabled = false,
  loading = false,
  iconName = 'arrow-forward',
  variant = 'primary',
}: GlassButtonProps) {
  const { theme, isDark } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: Platform.OS !== 'web',
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: Platform.OS !== 'web',
      bounciness: 8,
    }).start();
  };

  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.button,
          isPrimary && {
            backgroundColor: isDark ? theme.cyanDim : theme.bgPillAction,
            borderWidth: 1.8,
            borderColor: theme.cyanBorderActive,
            ...Platform.select({
              web: {
                boxShadow: isDark
                  ? '0 0 22px rgba(44, 230, 250, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
                  : '0 8px 22px rgba(22, 168, 184, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                cursor: 'pointer',
              } as any,
              default: GlassShadows.neonButton,
            }),
          },
          !isPrimary && !isGhost && {
            backgroundColor: theme.bgGlass,
            borderWidth: 1.4,
            borderColor: theme.borderMuted,
            ...Platform.select({
              web: { cursor: 'pointer' } as any,
            }),
          },
          isGhost && {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: 'transparent',
            ...Platform.select({
              web: { cursor: 'pointer' } as any,
            }),
          },
          disabled && {
            borderColor: theme.borderMuted,
            backgroundColor: theme.bgGlassSubtle,
            opacity: 0.55,
          },
          pressed && !disabled && { opacity: 0.86 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={theme.cyan} size="small" />
        ) : (
          <>
            <Text
              style={[
                styles.btnText,
                {
                  color: disabled
                    ? theme.textDim
                    : isPrimary
                    ? theme.cyan
                    : isGhost
                    ? theme.textMuted
                    : theme.textPrimary,
                },
                isPrimary &&
                  isDark &&
                  Platform.select({
                    web: {
                      textShadow: '0 0 10px rgba(44, 230, 250, 0.6)',
                    } as any,
                  }),
              ]}
            >
              {title}
            </Text>
            {Boolean(iconName) && (
              <Ionicons
                name={iconName}
                size={18}
                color={
                  disabled
                    ? theme.textDim
                    : isPrimary
                    ? theme.cyan
                    : theme.textSecondary
                }
                style={styles.icon}
              />
            )}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  icon: {
    marginLeft: 8,
  },
});
