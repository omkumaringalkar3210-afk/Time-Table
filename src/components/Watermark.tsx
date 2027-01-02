import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  LayoutAnimation,
  UIManager,
  Animated,
  Linking,
  Alert,
  Modal,
  TouchableOpacity,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/theme-context';

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/KGlte8ZxZ64JLy6yF2fmXN';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function Watermark() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    setExpanded(true);
    setShowModal(true);

    timerRef.current = setTimeout(() => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setExpanded(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleJoinWhatsApp = () => {
    NetInfo.fetch().then((state) => {
      if (!state.isConnected) {
        Alert.alert(
          'No Internet',
          'Please check your internet connection and try again.',
          [{ text: 'OK' }]
        );
        return;
      }
      Linking.openURL(WHATSAPP_COMMUNITY_URL).catch(() => {
        Alert.alert('Error', 'Could not open WhatsApp link.');
      });
      setShowModal(false);
    });
  };

  const bottomOffset = Platform.OS === 'web' ? 18 : Math.max(16, insets.bottom + 10);

  return (
    <>
      <View
        style={[
          styles.floatingContainer,
          { bottom: bottomOffset },
          Platform.OS === 'web' && ({ position: 'fixed', bottom: '18px', right: '18px', pointerEvents: 'box-none' } as any),
        ]}
        pointerEvents={Platform.OS === 'web' ? undefined : 'box-none'}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Pressable
            onPress={handlePress}
            hitSlop={6}
            style={({ pressed }) => [
              styles.badgePill,
              {
                backgroundColor: theme.watermarkBg,
                borderColor: expanded ? theme.cyanBorderActive : theme.watermarkBorder,
              },
              expanded && styles.badgePillExpanded,
              Platform.select({
                web: {
                  backdropFilter: 'blur(18px)',
                  WebkitBackdropFilter: 'blur(18px)',
                  boxShadow: isDark
                    ? expanded
                      ? '0 0 24px rgba(44, 230, 250, 0.55), 0 6px 14px rgba(0, 0, 0, 0.55)'
                      : '0 0 18px rgba(44, 230, 250, 0.25), 0 6px 14px rgba(0, 0, 0, 0.5)'
                    : '0 8px 22px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                } as any,
                default: {
                  shadowColor: theme.cyan,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: isDark ? 0.55 : 0.16,
                  shadowRadius: 10,
                  elevation: 8,
                },
              }),
              pressed && { opacity: 0.85 },
            ]}
          >
            <View
              style={[
                styles.glowDot,
                { backgroundColor: theme.watermarkDot },
                Platform.select({
                  web: {
                    boxShadow: `0 0 8px ${theme.watermarkDot}`,
                  } as any,
                }),
              ]}
            />
            <Text style={[styles.badgeTextLabel, { color: theme.watermarkLabel }]}>
              made by :
            </Text>
            <Text style={[styles.badgeAuthor, { color: theme.watermarkAuthor }]}>
              {expanded ? 'omkumar ingalkar' : 'om'}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {/* WhatsApp Community & Creator Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View
          style={[
            styles.modalOverlay,
            { backgroundColor: theme.bgModalOverlay },
            Platform.select({
              web: {
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
              } as any,
            }),
          ]}
        >
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.bgModalCard,
                borderColor: theme.cyanBorder,
              },
              Platform.select({
                web: {
                  boxShadow: isDark
                    ? '0 0 32px rgba(44, 230, 250, 0.25), 0 14px 36px rgba(0, 0, 0, 0.7)'
                    : '0 20px 50px rgba(15, 23, 42, 0.16)',
                } as any,
              }),
            ]}
          >
            <View style={styles.creatorIconBox}>
              <Ionicons name="logo-whatsapp" size={32} color="#25D366" />
            </View>

            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              Created by Omkumar Ingalkar
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
              Join our official WhatsApp Community to get real-time timetable updates, feature announcements, and instant support!
            </Text>

            <TouchableOpacity
              style={styles.joinBtn}
              onPress={handleJoinWhatsApp}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" />
              <Text style={styles.joinBtnText}>Join WhatsApp Community</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.supportPayBtn,
                {
                  backgroundColor: theme.bgPillAction,
                  borderColor: theme.borderAction,
                },
              ]}
              onPress={() => {
                setShowModal(false);
                router.push('/payment' as any);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="wallet-outline" size={19} color={theme.cyan} />
              <Text style={[styles.supportPayBtnText, { color: theme.textPrimary }]}>
                Pay / Support (YOUPI PG)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setShowModal(false)}
              activeOpacity={0.7}
            >
              <Text style={[styles.cancelBtnText, { color: theme.textMuted }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    right: 16,
    zIndex: 999999,
    elevation: 999999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
    gap: 6,
  },
  badgePillExpanded: {
    paddingHorizontal: 15,
  },
  glowDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  badgeTextLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    lineHeight: 16,
  },
  badgeAuthor: {
    fontWeight: '800',
    letterSpacing: 0.5,
    fontSize: 12,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.4,
  },
  creatorIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(37, 211, 102, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(37, 211, 102, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.4,
  },
  modalSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 22,
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    backgroundColor: '#25D366',
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 10,
    ...Platform.select({
      web: {
        boxShadow: '0 0 15px rgba(37, 211, 102, 0.35)',
        cursor: 'pointer',
      } as any,
    }),
  },
  joinBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  supportPayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1.3,
    marginBottom: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      } as any,
    }),
  },
  supportPayBtnText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
    }),
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
