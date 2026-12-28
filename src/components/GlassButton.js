"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassButton = GlassButton;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
function GlassButton({ title, onPress, style, disabled = false, loading = false, iconName = 'arrow-forward', variant = 'primary', }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const scale = (0, react_1.useRef)(new react_native_1.Animated.Value(1)).current;
    const handlePressIn = () => {
        react_native_1.Animated.spring(scale, {
            toValue: 0.97,
            useNativeDriver: react_native_1.Platform.OS !== 'web',
            bounciness: 6,
        }).start();
    };
    const handlePressOut = () => {
        react_native_1.Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: react_native_1.Platform.OS !== 'web',
            bounciness: 8,
        }).start();
    };
    const isPrimary = variant === 'primary';
    const isGhost = variant === 'ghost';
    return ((0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { style: [{ transform: [{ scale }] }, style], children: (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onPress, onPressIn: handlePressIn, onPressOut: handlePressOut, disabled: disabled || loading, style: ({ pressed }) => [
                styles.button,
                isPrimary && {
                    backgroundColor: isDark ? theme.cyanDim : theme.bgPillAction,
                    borderWidth: 1.8,
                    borderColor: theme.cyanBorderActive,
                    ...react_native_1.Platform.select({
                        web: {
                            boxShadow: isDark
                                ? '0 0 22px rgba(44, 230, 250, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
                                : '0 8px 22px rgba(22, 168, 184, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                            cursor: 'pointer',
                        },
                        default: glass_theme_1.GlassShadows.neonButton,
                    }),
                },
                !isPrimary && !isGhost && {
                    backgroundColor: theme.bgGlass,
                    borderWidth: 1.4,
                    borderColor: theme.borderMuted,
                    ...react_native_1.Platform.select({
                        web: { cursor: 'pointer' },
                    }),
                },
                isGhost && {
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: 'transparent',
                    ...react_native_1.Platform.select({
                        web: { cursor: 'pointer' },
                    }),
                },
                disabled && {
                    borderColor: theme.borderMuted,
                    backgroundColor: theme.bgGlassSubtle,
                    opacity: 0.55,
                },
                pressed && !disabled && { opacity: 0.86 },
            ], children: loading ? ((0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { color: theme.cyan, size: "small" })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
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
                                react_native_1.Platform.select({
                                    web: {
                                        textShadow: '0 0 10px rgba(44, 230, 250, 0.6)',
                                    },
                                }),
                        ], children: title }), Boolean(iconName) && ((0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: iconName, size: 18, color: disabled
                            ? theme.textDim
                            : isPrimary
                                ? theme.cyan
                                : theme.textSecondary, style: styles.icon }))] })) }) }));
}
const styles = react_native_1.StyleSheet.create({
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
