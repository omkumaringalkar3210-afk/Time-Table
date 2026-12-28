"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceSubjectCard = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const GlassCard_1 = require("@/components/GlassCard");
const theme_context_1 = require("@/theme/theme-context");
const AttendanceSubjectCard = ({ subject, stats, onImportPress, onHistoryPress, style, }) => {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const isLab = subject.classType === 'lab';
    const typeColor = isLab ? theme.purple : theme.cyan;
    const isNA = stats.percentage < 0;
    const isMeeting = stats.isMeetingTarget;
    const statusColor = isNA
        ? theme.textMuted
        : isMeeting
            ? theme.emerald
            : theme.rose;
    const percentDisplay = isNA ? 'N/A' : `${stats.percentage}%`;
    const progressRatio = isNA || stats.totalConducted === 0
        ? 0
        : Math.min(1, stats.totalAttended / stats.totalConducted);
    let statusMessage = '';
    if (isNA) {
        statusMessage = 'No classes conducted yet';
    }
    else if (isMeeting) {
        statusMessage = `On track! Meeting ${stats.target}% target`;
    }
    else if (stats.classesNeededToReachTarget === -1) {
        statusMessage = '100% target missed — attend all upcoming classes!';
    }
    else if (stats.classesNeededToReachTarget > 0) {
        statusMessage = `Attend next ${stats.classesNeededToReachTarget} class${stats.classesNeededToReachTarget > 1 ? 'es' : ''} to reach ${stats.target}%`;
    }
    return ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [styles.card, style], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.titleContainer, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.badgeRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                            styles.typeBadge,
                                            {
                                                backgroundColor: isLab ? theme.purpleDim : theme.cyanDim,
                                                borderColor: typeColor,
                                            },
                                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.typeBadgeText, { color: typeColor }], children: isLab ? 'LAB / PRACTICAL' : 'LECTURE' }) }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                            styles.targetBadge,
                                            { backgroundColor: theme.bgGlass },
                                        ], children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.targetBadgeText, { color: theme.textSecondary }], children: ["Target: ", stats.target, "%"] }) }), subject.previousConducted > 0 && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                            styles.importedBadge,
                                            {
                                                backgroundColor: theme.cyanDim,
                                                borderColor: theme.cyanBorder,
                                            },
                                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.importedBadgeText, { color: theme.cyan }], children: "Past Data Added" }) }))] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subjectName, { color: theme.textPrimary }], numberOfLines: 2, children: subject.subjectName })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.percentBox,
                            {
                                borderColor: statusColor,
                                backgroundColor: isDark ? 'rgba(6, 12, 24, 0.72)' : 'rgba(255, 255, 255, 0.9)',
                            },
                        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.percentNumber, { color: statusColor }], children: percentDisplay }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.percentLabel, { color: statusColor }], children: isNA ? 'NO DATA' : isMeeting ? 'ON TRACK' : 'SHORT' })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.progressContainer, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.progressBarBackground,
                        {
                            backgroundColor: isDark
                                ? 'rgba(255, 255, 255, 0.08)'
                                : 'rgba(148, 163, 184, 0.2)',
                        },
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                styles.progressBarFill,
                                {
                                    width: `${progressRatio * 100}%`,
                                    backgroundColor: statusColor,
                                },
                            ] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                styles.targetMarker,
                                {
                                    left: `${Math.min(99, stats.target)}%`,
                                    backgroundColor: isDark ? '#FFFFFF' : '#0F172A',
                                },
                            ] })] }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.statusAlert,
                    {
                        backgroundColor: isNA
                            ? theme.bgGlass
                            : isMeeting
                                ? theme.emeraldDim
                                : theme.roseDim,
                    },
                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: isNA
                            ? 'information-circle-outline'
                            : isMeeting
                                ? 'checkmark-circle'
                                : 'alert-circle', size: 14, color: statusColor }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.statusAlertText, { color: statusColor }], numberOfLines: 1, children: statusMessage })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.metricsRow,
                    {
                        backgroundColor: isDark
                            ? 'rgba(0, 0, 0, 0.24)'
                            : 'rgba(241, 245, 249, 0.85)',
                    },
                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metricItem, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricLabel, { color: theme.textMuted }], children: "CONDUCTED" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricValue, { color: theme.textPrimary }], children: stats.totalConducted })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.metricDivider, { backgroundColor: theme.borderMuted }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metricItem, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricLabel, { color: theme.emerald }], children: "ATTENDED" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricValue, { color: theme.emerald }], children: stats.totalAttended })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.metricDivider, { backgroundColor: theme.borderMuted }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metricItem, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricLabel, { color: theme.rose }], children: "MISSED" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.metricValue, { color: theme.rose }], children: stats.totalMissed })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.actionRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                            styles.actionBtn,
                            {
                                backgroundColor: theme.bgPillAction,
                                borderColor: theme.borderAction,
                            },
                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                        ], onPress: onImportPress, activeOpacity: 0.7, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "cloud-upload-outline", size: 14, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.actionBtnText, { color: theme.cyan }], children: subject.previousConducted > 0 ? 'Edit Past Totals' : '+ Add Past Totals' })] }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                            styles.actionBtn,
                            {
                                backgroundColor: theme.bgGlass,
                                borderColor: theme.borderMuted,
                            },
                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                        ], onPress: onHistoryPress, activeOpacity: 0.7, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "time-outline", size: 14, color: theme.textSecondary }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.actionBtnText, { color: theme.textSecondary }], children: "History & Logs" })] })] })] }));
};
exports.AttendanceSubjectCard = AttendanceSubjectCard;
const styles = react_native_1.StyleSheet.create({
    card: {
        padding: 16,
        marginVertical: 6,
        borderRadius: 18,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    titleContainer: {
        flex: 1,
        paddingRight: 12,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 6,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        borderWidth: 1,
    },
    typeBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    targetBadge: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 999,
    },
    targetBadgeText: {
        fontSize: 10,
        fontWeight: '600',
    },
    importedBadge: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 999,
        borderWidth: 1,
    },
    importedBadgeText: {
        fontSize: 9,
        fontWeight: '700',
    },
    subjectName: {
        fontSize: 16,
        fontWeight: '800',
        lineHeight: 22,
    },
    percentBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 14,
        borderWidth: 1.5,
        minWidth: 78,
    },
    percentNumber: {
        fontSize: 18,
        fontWeight: '900',
    },
    percentLabel: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.5,
        marginTop: 2,
    },
    progressContainer: {
        marginBottom: 10,
    },
    progressBarBackground: {
        height: 8,
        borderRadius: 4,
        position: 'relative',
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    targetMarker: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 2,
        zIndex: 2,
        opacity: 0.75,
    },
    statusAlert: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        marginBottom: 12,
    },
    statusAlertText: {
        fontSize: 11,
        fontWeight: '600',
        flex: 1,
    },
    metricsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 12,
    },
    metricItem: {
        flex: 1,
        alignItems: 'center',
    },
    metricDivider: {
        width: 1,
        height: 20,
    },
    metricLabel: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    metricValue: {
        fontSize: 15,
        fontWeight: '800',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 999,
        borderWidth: 1,
    },
    actionBtnText: {
        fontSize: 11,
        fontWeight: '700',
    },
});
