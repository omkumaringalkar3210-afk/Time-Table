"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CircularProgress = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const theme_context_1 = require("@/theme/theme-context");
const CircularProgress = ({ percentage, size = 90, strokeWidth = 7, color, target, label, sublabel, }) => {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const baseColor = color ?? theme.cyan;
    const isNA = percentage < 0;
    const clamped = Math.max(0, Math.min(100, isNA ? 0 : percentage));
    const isMeetingTarget = target !== undefined ? clamped >= target : true;
    const activeColor = isNA
        ? theme.textMuted
        : isMeetingTarget
            ? baseColor
            : theme.rose;
    const innerSize = size - strokeWidth * 2;
    const trackColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(148, 163, 184, 0.2)';
    const webRingStyle = react_native_1.Platform.OS === 'web'
        ? {
            background: isNA
                ? trackColor
                : `conic-gradient(${activeColor} 0deg ${clamped * 3.6}deg, ${trackColor} ${clamped * 3.6}deg 360deg)`,
        }
        : {};
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.container, { width: size, alignItems: 'center' }], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.outerRing,
                    {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: trackColor,
                        borderColor: react_native_1.Platform.OS !== 'web'
                            ? isNA
                                ? theme.borderMuted
                                : activeColor
                            : 'transparent',
                        borderWidth: react_native_1.Platform.OS !== 'web' ? 2 : 0,
                    },
                    webRingStyle,
                ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.innerCircle,
                        {
                            width: innerSize,
                            height: innerSize,
                            borderRadius: innerSize / 2,
                            backgroundColor: theme.bgCardSolid,
                            borderColor: theme.borderMuted,
                        },
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.percentText, { color: activeColor }], children: isNA ? 'N/A' : `${Math.round(clamped)}%` }), target !== undefined && ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.targetBadge, { color: theme.textMuted }], children: ["\uD83C\uDFAF ", target, "%"] }))] }) }), Boolean(label) && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: theme.textPrimary }], numberOfLines: 1, children: label })), Boolean(sublabel) && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.sublabel, { color: theme.textMuted }], numberOfLines: 1, children: sublabel }))] }));
};
exports.CircularProgress = CircularProgress;
const styles = react_native_1.StyleSheet.create({
    container: {
        marginHorizontal: 4,
    },
    outerRing: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    innerCircle: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 2,
        borderWidth: 1,
    },
    percentText: {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    targetBadge: {
        fontSize: 9,
        fontWeight: '600',
        marginTop: 1,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        marginTop: 6,
        textAlign: 'center',
    },
    sublabel: {
        fontSize: 10,
        marginTop: 1,
        textAlign: 'center',
    },
});
