"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassInput = GlassInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const theme_context_1 = require("@/theme/theme-context");
function GlassInput({ value, onChangeText, placeholder = 'ENTER USERNAME', autoFocus = false, secureTextEntry = false, iconName = 'person-outline', autoCapitalize = 'words', onSubmitEditing, }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const [isFocused, setIsFocused] = (0, react_1.useState)(false);
    const [isPasswordVisible, setIsPasswordVisible] = (0, react_1.useState)(false);
    const glowAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    const handleFocus = () => {
        setIsFocused(true);
        react_native_1.Animated.timing(glowAnim, {
            toValue: 1,
            duration: 220,
            useNativeDriver: false,
        }).start();
    };
    const handleBlur = () => {
        setIsFocused(false);
        react_native_1.Animated.timing(glowAnim, {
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
    return ((0, jsx_runtime_1.jsxs)(react_native_1.Animated.View, { style: [
            styles.container,
            {
                borderColor,
                backgroundColor,
                ...react_native_1.Platform.select({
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
                    },
                    default: {
                        shadowColor: theme.cyan,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: isFocused ? 0.55 : 0,
                        shadowRadius: isFocused ? 14 : 0,
                        elevation: isFocused ? 6 : 0,
                    },
                }),
            },
        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: iconName, size: 19, color: isFocused ? theme.cyan : theme.textMuted, style: styles.icon }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                    styles.input,
                    { color: theme.textPrimary },
                    react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                ], value: value, onChangeText: onChangeText, placeholder: placeholder, placeholderTextColor: theme.textDim, onFocus: handleFocus, onBlur: handleBlur, autoFocus: autoFocus, secureTextEntry: secureTextEntry && !isPasswordVisible, autoCapitalize: autoCapitalize, autoCorrect: false, returnKeyType: "done", onSubmitEditing: onSubmitEditing }), secureTextEntry ? ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => setIsPasswordVisible(!isPasswordVisible), hitSlop: 12, style: styles.actionBtn, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: isPasswordVisible ? 'eye-off-outline' : 'eye-outline', size: 19, color: isPasswordVisible ? theme.cyan : theme.textMuted }) })) : value.length > 0 ? ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => onChangeText(''), hitSlop: 10, style: styles.actionBtn, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close-circle", size: 18, color: theme.textMuted }) })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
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
        ...react_native_1.Platform.select({
            web: { cursor: 'pointer' },
        }),
    },
});
