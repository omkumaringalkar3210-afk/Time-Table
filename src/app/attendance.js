"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AttendanceDashboardScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const GlassCard_1 = require("@/components/GlassCard");
const ThemeToggle_1 = require("@/components/ThemeToggle");
const CircularProgress_1 = require("@/components/CircularProgress");
const AttendanceSubjectCard_1 = require("@/components/AttendanceSubjectCard");
const PreviousAttendanceModal_1 = require("@/components/PreviousAttendanceModal");
const AttendanceHistoryModal_1 = require("@/components/AttendanceHistoryModal");
const AttendanceSettingsModal_1 = require("@/components/AttendanceSettingsModal");
const preferences_storage_1 = require("@/storage/preferences-storage");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
function AttendanceDashboardScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 900;
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [refreshing, setRefreshing] = (0, react_1.useState)(false);
    const [store, setStore] = (0, react_1.useState)(null);
    const [overallStats, setOverallStats] = (0, react_1.useState)(null);
    const [pendingToday, setPendingToday] = (0, react_1.useState)(0);
    const [currentUser, setCurrentUser] = (0, react_1.useState)(null);
    const [activeTab, setActiveTab] = (0, react_1.useState)('all');
    const [selectedSubjectForImport, setSelectedSubjectForImport] = (0, react_1.useState)(null);
    const [selectedSubjectForHistory, setSelectedSubjectForHistory] = (0, react_1.useState)(null);
    const [settingsVisible, setSettingsVisible] = (0, react_1.useState)(false);
    const loadData = (0, react_1.useCallback)(async () => {
        try {
            const user = await (0, preferences_storage_1.getCurrentUser)();
            setCurrentUser(user);
            const s = await (0, attendance_service_1.getAttendanceStore)();
            if (!s.setupComplete || s.subjects.length === 0) {
                router.replace('/attendance-setup');
                return;
            }
            setStore(s);
            setOverallStats((0, attendance_service_1.getOverallStats)(s));
            if (user && user.branchId && user.divisionId && user.subdivisionId) {
                const pending = await (0, attendance_service_1.getTodayPendingCount)(user.branchId, user.divisionId, user.subdivisionId, user.username);
                setPendingToday(pending);
            }
        }
        catch (e) {
            console.warn('Failed to load attendance dashboard:', e);
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [router]);
    (0, react_1.useEffect)(() => {
        loadData();
    }, [loadData]);
    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };
    if (loading) {
        return ((0, jsx_runtime_1.jsxs)(react_native_1.SafeAreaView, { style: [
                styles.safeArea,
                { backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase },
            ], children: [(0, jsx_runtime_1.jsx)(BackgroundOrbs_1.BackgroundOrbs, {}), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.loadingContainer, children: [(0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "large", color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.loadingText, { color: theme.textSecondary }], children: "Loading attendance data..." })] })] }));
    }
    if (!store || !overallStats)
        return null;
    const filteredSubjects = store.subjects.filter((s) => {
        if (!s.isTracked)
            return false;
        if (activeTab === 'lecture')
            return s.classType === 'lecture';
        if (activeTab === 'lab')
            return s.classType === 'lab';
        return true;
    });
    return ((0, jsx_runtime_1.jsxs)(react_native_1.SafeAreaView, { style: [
            styles.safeArea,
            { backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase },
        ], children: [(0, jsx_runtime_1.jsx)(BackgroundOrbs_1.BackgroundOrbs, {}), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.headerOuter,
                    {
                        borderBottomColor: theme.borderMuted,
                        backgroundColor: isDark
                            ? 'rgba(7, 16, 25, 0.72)'
                            : 'rgba(255, 255, 255, 0.68)',
                    },
                    react_native_1.Platform.select({
                        web: {
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                        },
                    }),
                ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerInner, children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                styles.headerBtn,
                                { backgroundColor: theme.bgPill, borderColor: theme.borderMuted },
                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                            ], onPress: () => router.back(), hitSlop: { top: 10, bottom: 10, left: 10, right: 10 }, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "arrow-back", size: 20, color: theme.textPrimary }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerTitleBox, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerTitle, { color: theme.textPrimary }], children: "Attendance Tracker" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.headerSubtitle, { color: theme.textMuted }], children: [currentUser?.divisionLabel || currentUser?.divisionId || 'Semester', " Overview"] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerRightActions, children: [(0, jsx_runtime_1.jsx)(ThemeToggle_1.ThemeToggle, { compact: true }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                        styles.headerBtn,
                                        { backgroundColor: theme.bgPill, borderColor: theme.borderAction },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                    ], onPress: () => setSettingsVisible(true), hitSlop: { top: 10, bottom: 10, left: 10, right: 10 }, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "settings-outline", size: 19, color: theme.cyan }) })] })] }) }), (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scroll, contentContainerStyle: [
                    styles.scrollContent,
                    isDesktop && styles.scrollContentDesktop,
                ], refreshControl: (0, jsx_runtime_1.jsx)(react_native_1.RefreshControl, { refreshing: refreshing, onRefresh: onRefresh, tintColor: theme.cyan }), children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.centeredWrapper, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: isDesktop ? styles.desktopTopGrid : undefined, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: isDesktop ? { flex: 1.55 } : undefined, children: (0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.statsOverviewCard, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.overviewHeader, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.overviewTitle, { color: theme.cyan }], children: "SEMESTER ATTENDANCE CRITERIA" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.overviewCount, { color: theme.textSecondary }], children: [overallStats.totalAttended, " / ", overallStats.totalConducted, " classes"] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.ringsRow, children: [(0, jsx_runtime_1.jsx)(CircularProgress_1.CircularProgress, { percentage: overallStats.overallPercentage, label: "Overall", sublabel: `${overallStats.totalAttended}/${overallStats.totalConducted}`, color: theme.cyan, size: 92 }), (0, jsx_runtime_1.jsx)(CircularProgress_1.CircularProgress, { percentage: overallStats.lecturePercentage, target: overallStats.lectureTarget, label: "Lectures", sublabel: `${overallStats.lectureAttended}/${overallStats.lectureConducted}`, color: theme.cyanBright, size: 92 }), (0, jsx_runtime_1.jsx)(CircularProgress_1.CircularProgress, { percentage: overallStats.labPercentage, target: overallStats.labTarget, label: "Labs", sublabel: `${overallStats.labAttended}/${overallStats.labConducted}`, color: theme.purple, size: 92 })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                    styles.quickMetricsStrip,
                                                    {
                                                        backgroundColor: isDark
                                                            ? 'rgba(0, 0, 0, 0.28)'
                                                            : 'rgba(241, 245, 249, 0.85)',
                                                    },
                                                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.quickMetric, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmLabel, { color: theme.textMuted }], children: "TOTAL ATTENDED" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmValue, { color: theme.emerald }], children: overallStats.totalAttended })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.qmDivider, { backgroundColor: theme.borderMuted }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.quickMetric, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmLabel, { color: theme.textMuted }], children: "MISSED" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmValue, { color: theme.rose }], children: Math.max(0, overallStats.totalConducted - overallStats.totalAttended) })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.qmDivider, { backgroundColor: theme.borderMuted }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.quickMetric, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmLabel, { color: theme.textMuted }], children: "TARGET LEC" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.qmValue, { color: theme.cyan }], children: [overallStats.lectureTarget, "%"] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.qmDivider, { backgroundColor: theme.borderMuted }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.quickMetric, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.qmLabel, { color: theme.textMuted }], children: "TARGET LAB" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.qmValue, { color: theme.purple }], children: [overallStats.labTarget, "%"] })] })] })] }) }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: isDesktop ? { flex: 1 } : undefined, children: (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                            styles.markBanner,
                                            isDesktop && styles.markBannerDesktop,
                                            {
                                                backgroundColor: theme.bgLiveCard,
                                                borderColor: theme.cyanBorderActive,
                                            },
                                            react_native_1.Platform.select({
                                                web: {
                                                    cursor: 'pointer',
                                                    backdropFilter: 'blur(32px) saturate(165%)',
                                                    WebkitBackdropFilter: 'blur(32px) saturate(165%)',
                                                    boxShadow: theme.shadowLiveCard,
                                                },
                                            }),
                                        ], onPress: () => router.push('/mark-attendance'), activeOpacity: 0.82, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.markBannerLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                                            styles.markIconBox,
                                                            {
                                                                backgroundColor: theme.cyan,
                                                            },
                                                        ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "calendar-outline", size: 22, color: theme.textOnAccent }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.markBannerTitle, { color: theme.textPrimary }], children: "Mark Today's Classes" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                    styles.markBannerSubtitle,
                                                                    { color: theme.textSecondary },
                                                                ], children: pendingToday > 0
                                                                    ? `${pendingToday} class${pendingToday > 1 ? 'es' : ''} waiting to be marked`
                                                                    : 'All scheduled classes recorded today' })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                                    styles.markBannerArrow,
                                                    { backgroundColor: theme.cyan },
                                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "chevron-forward", size: 18, color: theme.textOnAccent }) })] }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.subjectsHeaderRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.subjectsHeaderTitle, { color: theme.textSecondary }], children: ["INDIVIDUAL SUBJECTS (", filteredSubjects.length, ")"] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                        styles.tabsContainer,
                                        {
                                            backgroundColor: theme.bgCard,
                                            borderColor: theme.borderMuted,
                                        },
                                    ], children: ['all', 'lecture', 'lab'].map((tab) => ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                            styles.tabBtn,
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            activeTab === tab && {
                                                backgroundColor: theme.bgPillSelected,
                                                borderColor: theme.borderAction,
                                                borderWidth: 1,
                                            },
                                        ], onPress: () => setActiveTab(tab), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.tabText,
                                                {
                                                    color: activeTab === tab ? theme.cyan : theme.textMuted,
                                                },
                                                activeTab === tab && { fontWeight: '800' },
                                            ], children: tab === 'all' ? 'All' : tab === 'lecture' ? 'Lectures' : 'Labs' }) }, tab))) })] }), filteredSubjects.length === 0 ? ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: styles.emptyStateCard, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "folder-open-outline", size: 36, color: theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyStateTitle, { color: theme.textSecondary }], children: "No subjects in this category" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyStateSubtitle, { color: theme.textMuted }], children: "You can adjust tracked subjects in Settings." })] })) : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: isDesktop ? styles.subjectsGridDesktop : undefined, children: filteredSubjects.map((subj) => {
                                const stats = (0, attendance_service_1.getSubjectStats)(store, subj.id);
                                if (!stats)
                                    return null;
                                return ((0, jsx_runtime_1.jsx)(AttendanceSubjectCard_1.AttendanceSubjectCard, { subject: subj, stats: stats, style: isDesktop ? styles.subjectCardDesktop : undefined, onImportPress: () => setSelectedSubjectForImport(subj), onHistoryPress: () => setSelectedSubjectForHistory(subj) }, subj.id));
                            }) }))] }) }), (0, jsx_runtime_1.jsx)(PreviousAttendanceModal_1.PreviousAttendanceModal, { visible: !!selectedSubjectForImport, subject: selectedSubjectForImport, onClose: () => setSelectedSubjectForImport(null), onSaved: loadData }), (0, jsx_runtime_1.jsx)(AttendanceHistoryModal_1.AttendanceHistoryModal, { visible: !!selectedSubjectForHistory, subject: selectedSubjectForHistory, onClose: () => setSelectedSubjectForHistory(null), onDataChanged: loadData }), (0, jsx_runtime_1.jsx)(AttendanceSettingsModal_1.AttendanceSettingsModal, { visible: settingsVisible, onClose: () => setSettingsVisible(false), onSettingsChanged: loadData })] }));
}
const styles = react_native_1.StyleSheet.create({
    safeArea: {
        flex: 1,
        width: '100%',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
    },
    headerOuter: {
        width: '100%',
        borderBottomWidth: 1,
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    headerInner: {
        width: '100%',
        maxWidth: 1080,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitleBox: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 1,
    },
    headerRightActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    scroll: {
        flex: 1,
        width: '100%',
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 80,
        alignItems: 'center',
        width: '100%',
    },
    scrollContentDesktop: {
        paddingHorizontal: 28,
        paddingTop: 24,
    },
    centeredWrapper: {
        width: '100%',
        maxWidth: 1080,
    },
    desktopTopGrid: {
        flexDirection: 'row',
        gap: 18,
        alignItems: 'stretch',
        marginBottom: 18,
    },
    markBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 20,
        borderWidth: 1.6,
        paddingVertical: 14,
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    markBannerDesktop: {
        flex: 1,
        marginBottom: 0,
        paddingHorizontal: 20,
    },
    markBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
        paddingRight: 8,
    },
    markIconBox: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
    },
    markBannerTitle: {
        fontSize: 16,
        fontWeight: '800',
    },
    markBannerSubtitle: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    markBannerArrow: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statsOverviewCard: {
        padding: 18,
        borderRadius: 20,
        marginBottom: 18,
    },
    overviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    overviewTitle: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.8,
    },
    overviewCount: {
        fontSize: 12,
        fontWeight: '700',
    },
    ringsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginVertical: 6,
    },
    quickMetricsStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 8,
        marginTop: 14,
    },
    quickMetric: {
        flex: 1,
        alignItems: 'center',
    },
    qmDivider: {
        width: 1,
        height: 20,
    },
    qmLabel: {
        fontSize: 8.5,
        fontWeight: '800',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    qmValue: {
        fontSize: 13.5,
        fontWeight: '800',
    },
    subjectsHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        marginTop: 4,
        flexWrap: 'wrap',
        gap: 10,
    },
    subjectsHeaderTitle: {
        fontSize: 11.5,
        fontWeight: '800',
        letterSpacing: 0.9,
    },
    tabsContainer: {
        flexDirection: 'row',
        borderRadius: 999,
        borderWidth: 1,
        padding: 3,
        gap: 2,
    },
    tabBtn: {
        paddingVertical: 5,
        paddingHorizontal: 12,
        borderRadius: 999,
    },
    tabText: {
        fontSize: 11.5,
        fontWeight: '600',
    },
    subjectsGridDesktop: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
        alignItems: 'stretch',
    },
    subjectCardDesktop: {
        width: '49%',
        marginVertical: 0,
    },
    emptyStateCard: {
        padding: 28,
        alignItems: 'center',
        gap: 8,
        borderRadius: 18,
    },
    emptyStateTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    emptyStateSubtitle: {
        fontSize: 12,
    },
});
