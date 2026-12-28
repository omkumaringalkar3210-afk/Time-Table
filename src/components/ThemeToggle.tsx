import React from 'react';
import { Pressable, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/theme-context';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { isDark, theme, toggleTheme } = useTheme();

  return (
    <Pressable
      onPress={toggleTheme}
      hitSlop={8}
      accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      style={({ pressed }) => [
        styles.pill,
        compact && styles.pillCompact,
        {
          backgroundColor: theme.bgPill,
          borderColor: theme.borderAction,
        },
        Platform.select({
          web: {
            cursor: 'pointer',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: isDark
              ? '0 0 12px rgba(44, 230, 250, 0.14)'
              : '0 2px 10px rgba(15, 23, 42, 0.05)',
          } as any,
        }),
        pressed && { opacity: 0.78 },
      ]}
    >
      <Ionicons
        name={isDark ? 'sunny-outline' : 'moon-outline'}
        size={15}
        color={theme.cyan}
      />
      {!compact && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {isDark ? 'LIGHT' : 'DARK'}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.2,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  pillCompact: {
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
});
