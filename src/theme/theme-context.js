"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemeProvider = ThemeProvider;
exports.useTheme = useTheme;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const glass_theme_1 = require("@/theme/glass-theme");
const preferences_storage_1 = require("@/storage/preferences-storage");
const THEME_STORAGE_KEY = 'campus_timetable_theme_mode_v1';
const ThemeContext = (0, react_1.createContext)({
    mode: 'dark',
    theme: glass_theme_1.DARK_THEME,
    isDark: true,
    toggleTheme: () => { },
    setThemeMode: () => { },
});
function applyWebThemeVariables(theme) {
    if (react_native_1.Platform.OS !== 'web' || typeof document === 'undefined')
        return;
    document.documentElement.style.backgroundColor = theme.bgBase;
    document.body.style.backgroundColor = theme.bgBase;
    document.body.style.color = theme.textPrimary;
    const root = document.getElementById('root');
    if (root) {
        root.style.backgroundColor = theme.bgBase;
        root.style.backgroundImage = theme.bgWebGradient;
        root.style.backgroundAttachment = 'fixed';
    }
    let style = document.getElementById('campus-timetable-theme-vars');
    if (!style) {
        style = document.createElement('style');
        style.id = 'campus-timetable-theme-vars';
        document.head.appendChild(style);
    }
    style.textContent = `
    html, body, #root {
      background-color: ${theme.bgBase} !important;
      color: ${theme.textPrimary} !important;
    }
    #root {
      background-image: ${theme.bgWebGradient} !important;
      background-attachment: fixed !important;
    }
    input:focus, textarea:focus, select:focus {
      outline: none !important;
    }
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: ${theme.isDark ? 'rgba(6, 13, 22, 0.4)' : 'rgba(226, 232, 240, 0.45)'};
    }
    ::-webkit-scrollbar-thumb {
      background: ${theme.isDark ? 'rgba(44, 230, 250, 0.28)' : 'rgba(22, 168, 184, 0.35)'};
      border-radius: 999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: ${theme.isDark ? 'rgba(44, 230, 250, 0.5)' : 'rgba(22, 168, 184, 0.55)'};
    }
  `;
}
function ThemeProvider({ children }) {
    const [mode, setMode] = (0, react_1.useState)('dark');
    (0, react_1.useEffect)(() => {
        let active = true;
        (async () => {
            const saved = await (0, preferences_storage_1.storageGet)(THEME_STORAGE_KEY);
            if (!active)
                return;
            if (saved === 'light' || saved === 'dark') {
                setMode(saved);
            }
        })();
        return () => {
            active = false;
        };
    }, []);
    const theme = mode === 'light' ? glass_theme_1.LIGHT_THEME : glass_theme_1.DARK_THEME;
    (0, react_1.useEffect)(() => {
        applyWebThemeVariables(theme);
    }, [theme]);
    const setThemeMode = (0, react_1.useCallback)((next) => {
        setMode(next);
        (0, preferences_storage_1.storageSet)(THEME_STORAGE_KEY, next);
    }, []);
    const toggleTheme = (0, react_1.useCallback)(() => {
        setMode((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            (0, preferences_storage_1.storageSet)(THEME_STORAGE_KEY, next);
            return next;
        });
    }, []);
    return ((0, jsx_runtime_1.jsx)(ThemeContext.Provider, { value: {
            mode,
            theme,
            isDark: mode === 'dark',
            toggleTheme,
            setThemeMode,
        }, children: children }));
}
function useTheme() {
    return (0, react_1.useContext)(ThemeContext);
}
