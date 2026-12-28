"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Watermark = Watermark;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const netinfo_1 = __importDefault(require("@react-native-community/netinfo"));
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const vector_icons_1 = require("@expo/vector-icons");
const theme_context_1 = require("@/theme/theme-context");
const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/KGlte8ZxZ64JLy6yF2fmXN';
if (react_native_1.Platform.OS === 'android' &&
    react_native_1.UIManager.setLayoutAnimationEnabledExperimental) {
    react_native_1.UIManager.setLayoutAnimationEnabledExperimental(true);
}
function Watermark() {
    const insets = (0, react_native_safe_area_context_1.useSafeAreaInsets)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const [expanded, setExpanded] = (0, react_1.useState)(false);
    const [showModal, setShowModal] = (0, react_1.useState)(false);
    const timerRef = (0, react_1.useRef)(null);
    const scaleAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(1)).current;
    const handlePress = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        react_native_1.LayoutAnimation.configureNext(react_native_1.LayoutAnimation.Presets.easeInEaseOut);
        react_native_1.Animated.sequence([
            react_native_1.Animated.timing(scaleAnim, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }),
            react_native_1.Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                tension: 50,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }),
        ]).start();
        setExpanded(true);
        setShowModal(true);
        timerRef.current = setTimeout(() => {
            react_native_1.LayoutAnimation.configureNext(react_native_1.LayoutAnimation.Presets.easeInEaseOut);
            setExpanded(false);
        }, 3000);
    };
    (0, react_1.useEffect)(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);
    const handleJoinWhatsApp = () => {
        netinfo_1.default.fetch().then((state) => {
            if (!state.isConnected) {
                react_native_1.Alert.alert('No Internet', 'Please check your internet connection and try again.', [{ text: 'OK' }]);
                return;
            }
            react_native_1.Linking.openURL(WHATSAPP_COMMUNITY_URL).catch(() => {
                react_native_1.Alert.alert('Error', 'Could not open WhatsApp link.');
            });
            setShowModal(false);
        });
    };
    const bottomOffset = react_native_1.Platform.OS === 'web' ? 18 : Math.max(16, insets.bottom + 10);
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.floatingContainer,
                    { bottom: bottomOffset },
                    react_native_1.Platform.OS === 'web' && { position: 'fixed', bottom: '18px', right: '18px', pointerEvents: 'box-none' },
                ], pointerEvents: react_native_1.Platform.OS === 'web' ? undefined : 'box-none', children: (0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { style: { transform: [{ scale: scaleAnim }] }, children: (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: handlePress, hitSlop: 6, style: ({ pressed }) => [
                            styles.badgePill,
                            {
                                backgroundColor: theme.watermarkBg,
                                borderColor: expanded ? theme.cyanBorderActive : theme.watermarkBorder,
                            },
                            expanded && styles.badgePillExpanded,
                            react_native_1.Platform.select({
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
                                },
                                default: {
                                    shadowColor: theme.cyan,
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: isDark ? 0.55 : 0.16,
                                    shadowRadius: 10,
                                    elevation: 8,
                                },
                            }),
                            pressed && { opacity: 0.85 },
                        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                    styles.glowDot,
                                    { backgroundColor: theme.watermarkDot },
                                    react_native_1.Platform.select({
                                        web: {
                                            boxShadow: `0 0 8px ${theme.watermarkDot}`,
                                        },
                                    }),
                                ] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.badgeTextLabel, { color: theme.watermarkLabel }], children: "made by :" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.badgeAuthor, { color: theme.watermarkAuthor }], children: expanded ? 'omkumar ingalkar' : 'om' })] }) }) }), (0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: showModal, transparent: true, animationType: "fade", onRequestClose: () => setShowModal(false), children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                        styles.modalOverlay,
                        { backgroundColor: theme.bgModalOverlay },
                        react_native_1.Platform.select({
                            web: {
                                backdropFilter: 'blur(10px)',
                                WebkitBackdropFilter: 'blur(10px)',
                            },
                        }),
                    ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.modalContent,
                            {
                                backgroundColor: theme.bgModalCard,
                                borderColor: theme.cyanBorder,
                            },
                            react_native_1.Platform.select({
                                web: {
                                    boxShadow: isDark
                                        ? '0 0 32px rgba(44, 230, 250, 0.25), 0 14px 36px rgba(0, 0, 0, 0.7)'
                                        : '0 20px 50px rgba(15, 23, 42, 0.16)',
                                },
                            }),
                        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.creatorIconBox, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "logo-whatsapp", size: 32, color: "#25D366" }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.modalTitle, { color: theme.textPrimary }], children: "Created by Omkumar Ingalkar" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.modalSubtitle, { color: theme.textSecondary }], children: "Join our official WhatsApp Community to get real-time timetable updates, feature announcements, and instant support!" }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: styles.joinBtn, onPress: handleJoinWhatsApp, activeOpacity: 0.8, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "logo-whatsapp", size: 20, color: "#FFFFFF" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.joinBtnText, children: "Join WhatsApp Community" })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: styles.cancelBtn, onPress: () => setShowModal(false), activeOpacity: 0.7, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cancelBtnText, { color: theme.textMuted }], children: "Close" }) })] }) }) })] }));
}
const styles = react_native_1.StyleSheet.create({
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
        ...react_native_1.Platform.select({
            web: {
                boxShadow: '0 0 15px rgba(37, 211, 102, 0.35)',
                cursor: 'pointer',
            },
        }),
    },
    joinBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    cancelBtn: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        ...react_native_1.Platform.select({
            web: { cursor: 'pointer' },
        }),
    },
    cancelBtnText: {
        fontSize: 13,
        fontWeight: '700',
    },
});
