"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimetableSlotCard = TimetableSlotCard;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
function TimetableSlotCard({ slot, status, isEdited = false, onEdit, }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const isOngoing = status === 'ongoing';
    const isEnded = status === 'ended';
    const pulseAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(1)).current;
    (0, react_1.useEffect)(() => {
        if (!isOngoing)
            return;
        const loop = react_native_1.Animated.loop(react_native_1.Animated.sequence([
            react_native_1.Animated.timing(pulseAnim, {
                toValue: 0.35,
                duration: 900,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }),
            react_native_1.Animated.timing(pulseAnim, {
                toValue: 1,
                duration: 900,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }),
        ]));
        loop.start();
        return () => loop.stop();
    }, [isOngoing]);
    const getTypeMeta = () => {
        switch (slot.type) {
            case 'lab':
                return {
                    label: 'LAB',
                    color: theme.emerald,
                    bg: theme.emeraldDim,
                };
            case 'tutorial':
                return {
                    label: 'TUTORIAL',
                    color: theme.amber,
                    bg: theme.amberDim,
                };
            case 'doubt':
                return {
                    label: 'DOUBT SESSION',
                    color: theme.purple,
                    bg: theme.purpleDim,
                };
            default:
                return {
                    label: 'LECTURE',
                    color: theme.textSecondary,
                    bg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(148, 163, 184, 0.12)',
                };
        }
    };
    const typeMeta = getTypeMeta();
    const isDoubt = slot.type === 'doubt';
    const liveColor = isDoubt ? theme.purple : theme.liveAccent;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
            styles.card,
            {
                backgroundColor: isOngoing ? theme.bgLiveCard : theme.bgCard,
                borderColor: isOngoing
                    ? isDoubt
                        ? theme.purple
                        : theme.cyanBorderActive
                    : isEdited
                        ? 'rgba(251, 191, 36, 0.45)'
                        : theme.borderLight,
            },
            isDoubt &&
                !isOngoing && {
                borderColor: isDark ? 'rgba(192, 132, 252, 0.28)' : 'rgba(147, 51, 234, 0.25)',
            },
            isEdited && !isOngoing && styles.cardEdited,
            isEnded && styles.cardEnded,
            react_native_1.Platform.select({
                web: {
                    backdropFilter: 'blur(36px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(36px) saturate(180%)',
                    backgroundImage: isDark
                        ? isOngoing
                            ? 'linear-gradient(145deg, rgba(44, 230, 250, 0.16) 0%, rgba(4, 20, 30, 0.46) 55%, rgba(0, 0, 0, 0.65) 100%)'
                            : 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(0, 0, 0, 0.35) 100%)'
                        : isOngoing
                            ? 'linear-gradient(145deg, rgba(236, 254, 255, 0.92) 0%, rgba(224, 249, 248, 0.72) 100%)'
                            : 'linear-gradient(145deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.36) 100%)',
                    boxShadow: isOngoing ? theme.shadowLiveCard : theme.shadowCard,
                    transition: 'transform 0.2s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                },
                default: isOngoing ? glass_theme_1.GlassShadows.cyanGlow : glass_theme_1.GlassShadows.cardSoft,
            }),
        ], children: [isOngoing && ((0, jsx_runtime_1.jsx)(react_native_1.View, { pointerEvents: react_native_1.Platform.OS === 'web' ? undefined : 'none', style: [
                    styles.liveAmbientSheen,
                    react_native_1.Platform.OS === 'web' && { pointerEvents: 'none' },
                    {
                        backgroundColor: isDoubt
                            ? 'rgba(168, 85, 247, 0.08)'
                            : isDark
                                ? 'rgba(44, 230, 250, 0.06)'
                                : 'rgba(54, 198, 204, 0.08)',
                    },
                ] })), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.topRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.timeAndLiveWrap, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [
                                    styles.timeText,
                                    {
                                        color: isOngoing ? theme.textPrimary : theme.textSecondary,
                                    },
                                ], children: [slot.startTime, " \u2014 ", slot.endTime] }), isOngoing && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.liveBadge,
                                    {
                                        backgroundColor: isDoubt ? theme.purpleDim : theme.liveBadgeBg,
                                        borderColor: isDoubt ? theme.purple : theme.liveBadgeBorder,
                                    },
                                    react_native_1.Platform.select({
                                        web: {
                                            boxShadow: isDark
                                                ? `0 0 14px ${liveColor}38`
                                                : `0 2px 10px ${liveColor}22`,
                                        },
                                    }),
                                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { style: [
                                            styles.livePulseDot,
                                            { backgroundColor: liveColor, opacity: pulseAnim },
                                        ] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.liveBadgeText, { color: liveColor }], children: "LIVE NOW" })] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.badgeRow, children: [isEdited && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.editedBadge,
                                    {
                                        backgroundColor: theme.amberDim,
                                        borderColor: isDark ? 'rgba(251, 191, 36, 0.5)' : 'rgba(217, 119, 6, 0.45)',
                                    },
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "pencil", size: 9, color: theme.amber }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.editedBadgeText, { color: theme.amber }], children: "EDITED" })] })), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                    styles.typeBadge,
                                    {
                                        backgroundColor: typeMeta.bg,
                                        borderColor: slot.type === 'lecture'
                                            ? isDark
                                                ? 'rgba(255, 255, 255, 0.14)'
                                                : 'rgba(148, 163, 184, 0.3)'
                                            : `${typeMeta.color}55`,
                                    },
                                ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.typeBadgeText, { color: typeMeta.color }], children: typeMeta.label }) }), onEdit && ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onEdit, hitSlop: 8, accessibilityLabel: `Edit ${slot.subject}`, style: ({ pressed }) => [
                                    styles.editIconBtn,
                                    {
                                        backgroundColor: isDark
                                            ? 'rgba(255, 255, 255, 0.05)'
                                            : 'rgba(148, 163, 184, 0.12)',
                                        borderColor: isDark
                                            ? 'rgba(255, 255, 255, 0.12)'
                                            : 'rgba(148, 163, 184, 0.28)',
                                    },
                                    react_native_1.Platform.select({
                                        web: { cursor: 'pointer' },
                                    }),
                                    pressed && { opacity: 0.65 },
                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "create-outline", size: 13, color: theme.cyan }) }))] })] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                    styles.subjectTitle,
                    { color: theme.textPrimary },
                    isOngoing && { color: liveColor },
                    isEnded && { color: theme.textMuted },
                    isDoubt && !isOngoing && { color: theme.purple },
                ], numberOfLines: 2, children: slot.subject }), slot.type === 'doubt' && slot.originalSubject ? ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.originalSubjectText, { color: theme.purple }], numberOfLines: 1, children: ["Substitutes: ", slot.originalSubject] })) : null, slot.subjectCode ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subjectCode, { color: theme.cyan }], children: slot.subjectCode })) : null, (Boolean(slot.room && slot.room.trim() && slot.room !== '-') ||
                Boolean(slot.teacher && slot.teacher.trim() && slot.teacher !== '-')) && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metaRow, children: [Boolean(slot.room && slot.room.trim() && slot.room !== '-') && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metaItem, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "location", size: 13, color: isOngoing ? liveColor : theme.textMuted }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [
                                    styles.metaText,
                                    { color: isOngoing ? theme.textSecondary : theme.textMuted },
                                ], children: ["Room: ", slot.room] })] })), Boolean(slot.teacher && slot.teacher.trim() && slot.teacher !== '-') && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.metaItem, { flex: 1, minWidth: 140 }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "people", size: 13, color: isOngoing ? liveColor : theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                    styles.metaText,
                                    { color: isOngoing ? theme.textSecondary : theme.textMuted, flexShrink: 1 },
                                ], numberOfLines: 1, children: slot.teacher })] }))] }))] }));
}
const styles = react_native_1.StyleSheet.create({
    card: {
        borderRadius: 20,
        borderWidth: 1.4,
        paddingHorizontal: 18,
        paddingVertical: 16,
        marginBottom: 13,
        position: 'relative',
        overflow: 'hidden',
    },
    liveAmbientSheen: {
        position: 'absolute',
        top: -30,
        right: -30,
        width: 160,
        height: 160,
        borderRadius: 80,
    },
    cardEdited: {
        borderLeftWidth: 3.5,
    },
    cardEnded: {
        opacity: 0.62,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    timeAndLiveWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        flex: 1,
    },
    timeText: {
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.2,
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: 999,
    },
    livePulseDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 5,
    },
    liveBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
    },
    typeBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
        borderWidth: 1,
    },
    typeBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.6,
    },
    editedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        borderWidth: 1,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 999,
    },
    editedBadgeText: {
        fontSize: 9.5,
        fontWeight: '800',
        letterSpacing: 0.6,
    },
    editIconBtn: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    subjectTitle: {
        fontSize: 21,
        fontWeight: '800',
        lineHeight: 27,
        letterSpacing: 0.2,
        marginBottom: 4,
    },
    originalSubjectText: {
        fontSize: 11.5,
        fontWeight: '600',
        letterSpacing: 0.3,
        marginBottom: 6,
        fontStyle: 'italic',
        opacity: 0.8,
    },
    subjectCode: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 6,
    },
    metaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 14,
        marginTop: 6,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    metaText: {
        fontSize: 12.5,
        fontWeight: '500',
    },
});
