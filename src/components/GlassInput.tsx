import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Animated,
  Platform,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/theme-context';

interface GlassInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  secureTextEntry?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onSubmitEditing?: () => void;
}

export function GlassInput({
  value,
  onChangeText,
  placeholder = 'ENTER USERNAME',
  autoFocus = false,
  secureTextEntry = false,
  iconName = 'person-outline',
  autoCapitalize = 'words',
  onSubmitEditing,
}: GlassInputProps) {
  const { theme, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(glowAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(glowAnim, {
      toValue: 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  };

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(148, 163, 184, 0.35)',
      theme.cyanBorderActive,
    ],
  });

  const backgroundColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.bgInput, theme.bgInputFocused],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor,
          backgroundColor,
          ...Platform.select({
            web: {
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: isFocused
                ? isDark
                  ? '0 0 22px rgba(44, 230, 250, 0.32), inset 0 0 8px rgba(44, 230, 250, 0.1)'
                  : '0 0 0 3px rgba(22, 168, 184, 0.14), 0 6px 18px rgba(15, 23, 42, 0.06)'
                : isDark
                ? 'none'
                : '0 2px 8px rgba(15, 23, 42, 0.04)',
            } as any,
            default: {
              shadowColor: theme.cyan,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: isFocused ? 0.55 : 0,
              shadowRadius: isFocused ? 14 : 0,
              elevation: isFocused ? 6 : 0,
            },
          }),
        },
      ]}
    >
      <Ionicons
        name={iconName}
        size={19}
        color={isFocused ? theme.cyan : theme.textMuted}
        style={styles.icon}
      />
      <TextInput
        style={[
          styles.input,
          { color: theme.textPrimary },
          Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textDim}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoFocus={autoFocus}
        secureTextEntry={secureTextEntry && !isPasswordVisible}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={onSubmitEditing}
      />

      {secureTextEntry ? (
        <Pressable
          onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          hitSlop={12}
          style={styles.actionBtn}
        >
          <Ionicons
            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
            size={19}
            color={isPasswordVisible ? theme.cyan : theme.textMuted}
          />
        </Pressable>
      ) : value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} style={styles.actionBtn}>
          <Ionicons name="close-circle" size={18} color={theme.textMuted} />
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    width: '100%',
  },
  icon: {
    marginRight: 11,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  actionBtn: {
    padding: 6,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
    }),
  },
});
