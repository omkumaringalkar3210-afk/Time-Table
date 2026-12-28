"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RootLayout;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const expo_router_1 = require("expo-router");
const expo_status_bar_1 = require("expo-status-bar");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const react_native_1 = require("react-native");
const theme_context_1 = require("@/theme/theme-context");
const Watermark_1 = require("@/components/Watermark");
function RootNavigator() {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    (0, react_1.useEffect)(() => {
        if (react_native_1.Platform.OS === 'web' && typeof document !== 'undefined') {
            const styleId = 'campus-timetable-global-web-styles';
            if (!document.getElementById(styleId)) {
                const style = document.createElement('style');
                style.id = styleId;
                style.textContent = `
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            min-height: 100% !important;
            overflow-x: hidden !important;
            -webkit-overflow-scrolling: touch !important;
            touch-action: pan-y !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
          }
          #root {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            min-height: 100vh !important;
            overflow-x: hidden !important;
          }
          * {
            box-sizing: border-box !important;
          }
          input, textarea {
            outline: none !important;
          }
        `;
                document.head.appendChild(style);
            }
        }
    }, []);
    return ((0, jsx_runtime_1.jsxs)(react_native_safe_area_context_1.SafeAreaProvider, { style: {
            backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase,
            flex: 1,
            width: '100%',
        }, children: [(0, jsx_runtime_1.jsx)(expo_status_bar_1.StatusBar, { style: isDark ? 'light' : 'dark' }), (0, jsx_runtime_1.jsxs)(expo_router_1.Stack, { screenOptions: {
                    headerShown: false,
                    contentStyle: {
                        backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase,
                        width: '100%',
                    },
                    animation: 'fade',
                }, children: [(0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "index" }), (0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "setup", options: { animation: 'fade' } }), (0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "timetable", options: { animation: 'fade' } }), (0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "attendance", options: { animation: 'fade' } }), (0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "attendance-setup", options: { animation: 'fade' } }), (0, jsx_runtime_1.jsx)(expo_router_1.Stack.Screen, { name: "mark-attendance", options: { animation: 'fade' } })] }), (0, jsx_runtime_1.jsx)(Watermark_1.Watermark, {})] }));
}
function RootLayout() {
    return ((0, jsx_runtime_1.jsx)(theme_context_1.ThemeProvider, { children: (0, jsx_runtime_1.jsx)(RootNavigator, {}) }));
}
