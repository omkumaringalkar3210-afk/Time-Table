"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemeToggle = ThemeToggle;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const theme_context_1 = require("@/theme/theme-context");
function ThemeToggle({ compact = false }) {
    const { isDark, theme, toggleTheme } = (0, theme_context_1.useTheme)();
    return ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: toggleTheme, hitSlop: 8, accessibilityLabel: isDark ? 'Switch to light theme' : 'Switch to dark theme', style: ({ pressed }) => [
            styles.pill,
            compact && styles.pillCompact,
            {
                backgroundColor: theme.bgPill,
                borderColor: theme.borderAction,
            },
            react_native_1.Platform.select({
                web: {
                    cursor: 'pointer',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    boxShadow: isDark
                        ? '0 0 12px rgba(44, 230, 250, 0.14)'
                        : '0 2px 10px rgba(15, 23, 42, 0.05)',
                },
            }),
            pressed && { opacity: 0.78 },
        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: isDark ? 'sunny-outline' : 'moon-outline', size: 15, color: theme.cyan }), !compact && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: isDark ? 'LIGHT' : 'DARK' }))] }));
}
const styles = react_native_1.StyleSheet.create({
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
