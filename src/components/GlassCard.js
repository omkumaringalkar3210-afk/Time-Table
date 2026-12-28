"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlassCard = GlassCard;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
function GlassCard({ children, style, glow = false, borderCyan = false, }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
            styles.card,
            {
                backgroundColor: glow ? theme.bgLiveCard : theme.bgCard,
                borderColor: glow
                    ? theme.cyanBorderActive
                    : borderCyan
                        ? theme.cyanBorder
                        : theme.borderLight,
            },
            react_native_1.Platform.select({
                web: {
                    backdropFilter: 'blur(36px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(36px) saturate(180%)',
                    backgroundImage: isDark
                        ? glow
                            ? 'linear-gradient(145deg, rgba(44, 230, 250, 0.16) 0%, rgba(4, 20, 30, 0.46) 55%, rgba(0, 0, 0, 0.62) 100%)'
                            : 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(0, 0, 0, 0.35) 100%)'
                        : 'linear-gradient(145deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.36) 100%)',
                    boxShadow: glow ? theme.shadowLiveCard : theme.shadowCard,
                    transition: 'background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                },
                default: glow ? glass_theme_1.GlassShadows.cyanGlow : glass_theme_1.GlassShadows.cardSoft,
            }),
            style,
        ], children: children }));
}
const styles = react_native_1.StyleSheet.create({
    card: {
        borderRadius: 22,
        borderWidth: 1.4,
        padding: 18,
    },
});
