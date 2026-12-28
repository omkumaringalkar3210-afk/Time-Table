"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = IndexScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const preferences_storage_1 = require("@/storage/preferences-storage");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const theme_context_1 = require("@/theme/theme-context");
function IndexScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme } = (0, theme_context_1.useTheme)();
    (0, react_1.useEffect)(() => {
        let mounted = true;
        (async () => {
            await new Promise((resolve) => setTimeout(resolve, 200));
            const user = await (0, preferences_storage_1.getCurrentUser)();
            if (!mounted)
                return;
            if (user && user.username && user.branchId && user.divisionId && user.subdivisionId) {
                router.replace('/timetable');
            }
            else {
                router.replace('/setup');
            }
        })();
        return () => {
            mounted = false;
        };
    }, []);
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
            styles.container,
            { backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase },
        ], children: [(0, jsx_runtime_1.jsx)(BackgroundOrbs_1.BackgroundOrbs, {}), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.centerContent, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.logoBadge,
                            {
                                backgroundColor: theme.cyanDim,
                                borderColor: theme.cyanBorderActive,
                            },
                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.logoEmoji, children: "\u26A1" }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: "CAMPUS CONNECT" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subtitle, { color: theme.cyan }], children: "TIMETABLE" }), (0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { color: theme.cyan, size: "small", style: { marginTop: 24 } })] })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerContent: {
        alignItems: 'center',
    },
    logoBadge: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    logoEmoji: {
        fontSize: 32,
    },
    title: {
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 3,
    },
    subtitle: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 4,
        marginTop: 4,
    },
});
