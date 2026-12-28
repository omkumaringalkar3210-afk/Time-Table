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
  const { theme } = useTheme();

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
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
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
