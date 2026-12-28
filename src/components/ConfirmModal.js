"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfirmModal = ConfirmModal;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
function ConfirmModal({ visible, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', confirmVariant = 'primary', iconName = 'alert-circle-outline', onConfirm, onCancel, }) {
    const { theme } = (0, theme_context_1.useTheme)();
    const fadeAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    const scaleAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(0.92)).current;
    (0, react_1.useEffect)(() => {
        if (visible) {
            react_native_1.Animated.parallel([
                react_native_1.Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: react_native_1.Platform.OS !== 'web',
                }),
                react_native_1.Animated.spring(scaleAnim, {
                    toValue: 1,
                    bounciness: 6,
                    useNativeDriver: react_native_1.Platform.OS !== 'web',
                }),
            ]).start();
        }
        else {
            react_native_1.Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }).start();
        }
    }, [visible]);
    if (!visible)
        return null;
    const isDanger = confirmVariant === 'danger';
    const iconColor = isDanger ? theme.rose : theme.cyan;
    const confirmBtnBg = isDanger ? theme.roseDim : theme.cyanDim;
    const confirmBorder = isDanger ? theme.rose : theme.cyan;
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { transparent: true, visible: visible, animationType: "none", onRequestClose: onCancel, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.backdrop, children: [(0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { style: [
                        styles.backdropBg,
                        { backgroundColor: theme.bgModalOverlay, opacity: fadeAnim },
                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { style: react_native_1.StyleSheet.absoluteFill, onPress: onCancel }) }), (0, jsx_runtime_1.jsxs)(react_native_1.Animated.View, { style: [
                        styles.dialogCard,
                        {
                            backgroundColor: theme.bgModalCard,
                            borderColor: theme.cyanBorder,
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                        react_native_1.Platform.select({
                            web: {
                                boxShadow: theme.shadowLiveCard,
                            },
                            default: glass_theme_1.GlassShadows.cardSoft,
                        }),
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                styles.iconWrap,
                                {
                                    borderColor: `${iconColor}55`,
                                    backgroundColor: `${iconColor}18`,
                                },
                            ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: iconName, size: 28, color: iconColor }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: title }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.message, { color: theme.textSecondary }], children: message }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.buttonRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onCancel, style: ({ pressed }) => [
                                        styles.cancelBtn,
                                        {
                                            backgroundColor: theme.bgGlass,
                                            borderColor: theme.borderMuted,
                                        },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.75 },
                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cancelText, { color: theme.textSecondary }], children: cancelLabel }) }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onConfirm, style: ({ pressed }) => [
                                        styles.confirmBtn,
                                        { backgroundColor: confirmBtnBg, borderColor: confirmBorder },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.8 },
                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.confirmText, { color: iconColor }], children: confirmLabel }) })] })] })] }) }));
}
const styles = react_native_1.StyleSheet.create({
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
