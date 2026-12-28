import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  iconName?: keyof typeof Ionicons.glyphMap;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  iconName = 'alert-circle-outline',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          bounciness: 6,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  const isDanger = confirmVariant === 'danger';
  const iconColor = isDanger ? theme.rose : theme.cyan;
  const confirmBtnBg = isDanger ? theme.roseDim : theme.cyanDim;
  const confirmBorder = isDanger ? theme.rose : theme.cyan;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.backdropBg,
            { backgroundColor: theme.bgModalOverlay, opacity: fadeAnim },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        </Animated.View>

        <Animated.View
          style={[
            styles.dialogCard,
            {
              backgroundColor: theme.bgModalCard,
              borderColor: theme.cyanBorder,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowLiveCard,
              } as any,
              default: GlassShadows.cardSoft,
            }),
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                borderColor: `${iconColor}55`,
                backgroundColor: `${iconColor}18`,
              },
            ]}
          >
            <Ionicons name={iconName} size={28} color={iconColor} />
          </View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>
            {title}
          </Text>
          <Text style={[styles.message, { color: theme.textSecondary }]}>
            {message}
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [
                styles.cancelBtn,
                {
                  backgroundColor: theme.bgGlass,
                  borderColor: theme.borderMuted,
                },
                Platform.select({ web: { cursor: 'pointer' } as any }),
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text style={[styles.cancelText, { color: theme.textSecondary }]}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.confirmBtn,
                { backgroundColor: confirmBtnBg, borderColor: confirmBorder },
                Platform.select({ web: { cursor: 'pointer' } as any }),
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={[styles.confirmText, { color: iconColor }]}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  backdropBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 390,
    borderRadius: 24,
    borderWidth: 1.5,
    paddingHorizontal: 22,
    paddingVertical: 24,
    alignItems: 'center',
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  message: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  confirmBtn: {
    flex: 1.3,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
