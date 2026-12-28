"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackgroundOrbs = BackgroundOrbs;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const theme_context_1 = require("@/theme/theme-context");
function FloatingOrb({ color, size, initialX, initialY, duration, delay = 0, targetOpacity = 0.22, }) {
    const posX = (0, react_1.useRef)(new react_native_1.Animated.Value(initialX)).current;
    const posY = (0, react_1.useRef)(new react_native_1.Animated.Value(initialY)).current;
    const scale = (0, react_1.useRef)(new react_native_1.Animated.Value(1)).current;
    const opacity = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    (0, react_1.useEffect)(() => {
        react_native_1.Animated.timing(opacity, {
            toValue: targetOpacity,
            duration: 1400,
            delay,
            useNativeDriver: react_native_1.Platform.OS !== 'web',
        }).start();
        const animate = () => {
            react_native_1.Animated.parallel([
                react_native_1.Animated.sequence([
                    react_native_1.Animated.timing(posX, {
                        toValue: initialX + 36,
                        duration,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(posX, {
                        toValue: initialX - 30,
                        duration: duration * 1.1,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(posX, {
                        toValue: initialX,
                        duration: duration * 0.95,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                ]),
                react_native_1.Animated.sequence([
                    react_native_1.Animated.timing(posY, {
                        toValue: initialY - 40,
                        duration: duration * 1.2,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(posY, {
                        toValue: initialY + 36,
                        duration: duration * 0.9,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(posY, {
                        toValue: initialY,
                        duration: duration * 1.1,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.sin),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                ]),
                react_native_1.Animated.sequence([
                    react_native_1.Animated.timing(scale, {
                        toValue: 1.12,
                        duration: duration * 0.85,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.quad),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(scale, {
                        toValue: 0.92,
                        duration: duration * 1.05,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.quad),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                    react_native_1.Animated.timing(scale, {
                        toValue: 1,
                        duration: duration * 0.9,
                        easing: react_native_1.Easing.inOut(react_native_1.Easing.quad),
                        useNativeDriver: react_native_1.Platform.OS !== 'web',
                    }),
                ]),
            ]).start(animate);
        };
        const timer = setTimeout(animate, delay);
        return () => clearTimeout(timer);
    }, []);
    return ((0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { pointerEvents: "none", style: [
            styles.orb,
            {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color,
                opacity,
                transform: [{ translateX: posX }, { translateY: posY }, { scale }],
            },
        ] }));
}
function BackgroundOrbs() {
    const { isDark } = (0, theme_context_1.useTheme)();
    const { width, height } = (0, react_native_1.useWindowDimensions)();
    // Responsive full-viewport atmospheric glow on Web (fixes desktop clustering)
    if (react_native_1.Platform.OS === 'web') {
        return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.webContainer, { pointerEvents: 'none' }], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                        styles.webOrb,
                        {
                            width: Math.max(420, width * 0.45),
                            height: Math.max(420, width * 0.45),
                            top: -height * 0.14,
                            left: -width * 0.08,
                            backgroundColor: isDark
                                ? 'rgba(0, 210, 235, 0.075)'
                                : 'rgba(253, 219, 188, 0.55)',
                        },
                    ] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                        styles.webOrb,
                        {
                            width: Math.max(380, width * 0.38),
                            height: Math.max(380, width * 0.38),
                            top: height * 0.22,
                            right: -width * 0.06,
                            backgroundColor: isDark
                                ? 'rgba(14, 165, 233, 0.06)'
                                : 'rgba(173, 232, 235, 0.48)',
                        },
                    ] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                        styles.webOrb,
                        {
                            width: Math.max(360, width * 0.36),
                            height: Math.max(360, width * 0.36),
                            bottom: -height * 0.12,
                            left: width * 0.18,
                            backgroundColor: isDark
                                ? 'rgba(56, 189, 248, 0.045)'
                                : 'rgba(186, 230, 253, 0.45)',
                        },
                    ] })] }));
    }
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, pointerEvents: "none", children: [(0, jsx_runtime_1.jsx)(FloatingOrb, { color: isDark ? '#0EA5E9' : '#FDE6C4', size: 260, initialX: -60, initialY: -30, duration: 7000, delay: 0, targetOpacity: isDark ? 0.08 : 0.42 }), (0, jsx_runtime_1.jsx)(FloatingOrb, { color: isDark ? '#14B8A6' : '#BDEEEB', size: 240, initialX: width > 400 ? width * 0.45 : 120, initialY: 120, duration: 8500, delay: 300, targetOpacity: isDark ? 0.07 : 0.38 }), (0, jsx_runtime_1.jsx)(FloatingOrb, { color: isDark ? '#0284C7' : '#BAE6FD', size: 210, initialX: 20, initialY: height * 0.45, duration: 6200, delay: 600, targetOpacity: isDark ? 0.06 : 0.36 }), (0, jsx_runtime_1.jsx)(FloatingOrb, { color: isDark ? '#38BDF8' : '#D1FAE5', size: 180, initialX: width > 400 ? width * 0.42 : 100, initialY: height * 0.68, duration: 9000, delay: 900, targetOpacity: isDark ? 0.06 : 0.35 })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        zIndex: -1,
    },
    webContainer: {
        ...react_native_1.Platform.select({
            web: {
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                overflow: 'hidden',
                zIndex: 0,
            },
            default: {
                position: 'absolute',
            },
        }),
    },
    webOrb: {
        position: 'absolute',
        borderRadius: 9999,
        ...react_native_1.Platform.select({
            web: {
                filter: 'blur(90px)',
                transition: 'background-color 0.35s ease',
            },
        }),
    },
    orb: {
        position: 'absolute',
    },
});
