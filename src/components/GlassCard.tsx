import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from 'react-native';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  glow?: boolean;
  borderCyan?: boolean;
}

export function GlassCard({
  children,
  style,
  glow = false,
  borderCyan = false,
}: GlassCardProps) {
  const { theme, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: glow ? theme.bgLiveCard : theme.bgCard,
          borderColor: glow
            ? theme.cyanBorderActive
            : borderCyan
            ? theme.cyanBorder
            : theme.borderLight,
        },
        Platform.select({
          web: {
            backdropFilter: 'blur(36px) saturate(180%)',
            WebkitBackdropFilter: 'blur(36px) saturate(180%)',
            backgroundImage: isDark
              ? glow
                ? 'linear-gradient(145deg, rgba(44, 230, 250, 0.16) 0%, rgba(4, 20, 30, 0.46) 55%, rgba(0, 0, 0, 0.62) 100%)'
                : 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(0, 0, 0, 0.35) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.36) 100%)',
            boxShadow: glow ? theme.shadowLiveCard : theme.shadowCard,
            transition: 'background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
          } as any,
          default: glow ? GlassShadows.cyanGlow : GlassShadows.cardSoft,
        }),
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1.4,
    padding: 18,
  },
});
