"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = MarkAttendanceScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const GlassCard_1 = require("@/components/GlassCard");
const ThemeToggle_1 = require("@/components/ThemeToggle");
const preferences_storage_1 = require("@/storage/preferences-storage");
const timetable_service_1 = require("@/services/timetable-service");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
function MarkAttendanceScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 900;
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [, setCurrentUser] = (0, react_1.useState)(null);
    const [, setStore] = (0, react_1.useState)(null);
    const [slots, setSlots] = (0, react_1.useState)([]);
    const [todayIso, setTodayIso] = (0, react_1.useState)('');
    const [todayFormatted, setTodayFormatted] = (0, react_1.useState)('');
    const loadSchedule = (0, react_1.useCallback)(async () => {
        try {
            const now = new Date();
            const iso = now.toISOString().split('T')[0];
            setTodayIso(iso);
            const dayNames = [
                'Sunday',
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
            ];
            const monthNames = [
                'January',
                'February',
                'March',
                'April',
                'May',
                'June',
                'July',
                'August',
                'September',
                'October',
                'November',
                'December',
            ];
            setTodayFormatted(`${dayNames[now.getDay()]}, ${monthNames[now.getMonth()]} ${now.getDate()}`);
            const user = await (0, preferences_storage_1.getCurrentUser)();
            setCurrentUser(user);
            const attStore = await (0, attendance_service_1.getAttendanceStore)();
            setStore(attStore);
            const dayNum = now.getDay();
            if (dayNum === 0) {
                setSlots([]);
                setLoading(false);
                return;
            }
            if (user && user.branchId && user.divisionId && user.subdivisionId) {
                const rawSlots = timetable_service_1.TimetableService.getDayLectures(user.branchId, user.divisionId, user.subdivisionId, dayNum, user.username);
                const items = [];
                for (const slot of rawSlots) {
                    if (slot.type === 'break')
                        continue;
                    const subjectName = slot.type === 'doubt' && slot.originalSubject
                        ? slot.originalSubject
                        : slot.subject;
                    if (subjectName === 'Doubt Solving Session')
                        continue;
                    const classType = slot.type === 'lab' ? 'lab' : 'lecture';
                    const subjectId = (0, attendance_service_1.makeSubjectId)(subjectName, classType);
                    const isTracked = attStore.subjects.some((s) => s.id === subjectId && s.isTracked);
                    const recordId = (0, attendance_service_1.buildRecordId)(subjectId, iso, slot.startTime);
                    const existingRecord = attStore.records.find((r) => r.id === recordId);
                    const status = existingRecord
                        ? existingRecord.status
                        : 'not_marked';
                    items.push({
                        slot,
                        subjectId,
                        isTracked,
                        status,
                    });
                }
                setSlots(items);
            }
        }
        catch (e) {
            console.warn('Failed to load today schedule:', e);
        }
        finally {
            setLoading(false);
        }
    }, []);
    (0, react_1.useEffect)(() => {
        loadSchedule();
    }, [loadSchedule]);
    const handleSetStatus = async (item, newStatus) => {
        const finalStatus = item.status === newStatus ? 'not_marked' : newStatus;
        setSlots((prev) => prev.map((s) => s.slot.startTime === item.slot.startTime && s.subjectId === item.subjectId
            ? { ...s, status: finalStatus }
            : s));
        const now = new Date();
        await (0, attendance_service_1.markAttendance)({
            subjectId: item.subjectId,
            date: todayIso,
            dayNum: now.getDay(),
            slotTime: item.slot.startTime,
            status: finalStatus,
        });
    };
    const markedCount = slots.filter((s) => s.status !== 'not_marked').length;
    const totalCount = slots.length;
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
                                styles.backBtn,
                                { backgroundColor: theme.bgPill, borderColor: theme.borderMuted },
                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                            ], onPress: () => router.back(), hitSlop: { top: 10, bottom: 10, left: 10, right: 10 }, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "arrow-back", size: 20, color: theme.textPrimary }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerCenter, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerTitle, { color: theme.textPrimary }], children: "Mark Attendance" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerSubtitle, { color: theme.cyan }], children: todayFormatted })] }), (0, jsx_runtime_1.jsx)(ThemeToggle_1.ThemeToggle, { compact: true })] }) }), loading ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.loadingContainer, children: [(0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "large", color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.loadingText, { color: theme.textSecondary }], children: "Loading today's schedule..." })] })) : ((0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scroll, contentContainerStyle: [
                    styles.scrollContent,
                    isDesktop && styles.scrollContentDesktop,
                ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.centeredWrapper, children: [(0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.progressCard, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.progressHeader, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.progressLabel, { color: theme.cyan }], children: "TODAY'S PROGRESS" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.progressTitle, { color: theme.textPrimary }], children: [markedCount, " of ", totalCount, " classes marked"] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.progressPill, { backgroundColor: theme.cyanDim }], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.progressPillText, { color: theme.cyan }], children: totalCount > 0
                                                    ? `${Math.round((markedCount / totalCount) * 100)}%`
                                                    : '0%' }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                        styles.progressBarTrack,
                                        {
                                            backgroundColor: isDark
                                                ? 'rgba(255, 255, 255, 0.08)'
                                                : 'rgba(148, 163, 184, 0.2)',
                                        },
                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                            styles.progressBarFill,
                                            {
                                                width: totalCount > 0
                                                    ? `${(markedCount / totalCount) * 100}%`
                                                    : '0%',
                                                backgroundColor: theme.cyan,
                                            },
                                        ] }) })] }), slots.length === 0 ? ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: styles.emptyCard, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "sunny-outline", size: 44, color: theme.amber }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyTitle, { color: theme.textPrimary }], children: "No classes scheduled today" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptySubtitle, { color: theme.textMuted }], children: "Enjoy your holiday! Past attendance can still be edited in the Dashboard." })] })) : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: isDesktop ? styles.slotsGridDesktop : undefined, children: slots.map((item, index) => {
                                const isLab = item.slot.type === 'lab';
                                const subjectName = item.slot.type === 'doubt' && item.slot.originalSubject
                                    ? item.slot.originalSubject
                                    : item.slot.subject;
                                return ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [
                                        styles.slotCard,
                                        isDesktop && styles.slotCardDesktop,
                                        item.status === 'present' && {
                                            borderColor: theme.emerald,
                                            backgroundColor: theme.emeraldDim,
                                        },
                                        item.status === 'absent' && {
                                            borderColor: theme.rose,
                                            backgroundColor: theme.roseDim,
                                        },
                                        item.status === 'cancelled' && {
                                            borderColor: theme.amber,
                                            backgroundColor: theme.amberDim,
                                        },
                                    ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.slotHeader, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.slotTimeBadge, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "time-outline", size: 12, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.slotTimeText, { color: theme.cyan }], children: item.slot.time })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                                        styles.typeBadge,
                                                        {
                                                            borderColor: isLab ? theme.purple : theme.cyan,
                                                        },
                                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                            styles.typeBadgeText,
                                                            { color: isLab ? theme.purple : theme.cyan },
                                                        ], children: isLab ? 'LAB / PRACTICAL' : 'LECTURE' }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.subjectTitle,
                                                { color: theme.textPrimary },
                                            ], numberOfLines: 2, children: subjectName }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metaRow, children: [Boolean(item.slot.room && item.slot.room.trim() && item.slot.room !== '-') && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                        styles.metaChip,
                                                        { backgroundColor: theme.bgGlass },
                                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "location-outline", size: 12, color: theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.metaChipText,
                                                                { color: theme.textSecondary },
                                                            ], children: item.slot.room })] })), Boolean(item.slot.teacher && item.slot.teacher.trim() && item.slot.teacher !== '-') && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                        styles.metaChip,
                                                        { backgroundColor: theme.bgGlass },
                                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "person-outline", size: 12, color: theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.metaChipText,
                                                                { color: theme.textSecondary },
                                                            ], numberOfLines: 1, children: item.slot.teacher })] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.btnRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                        styles.statusBtn,
                                                        {
                                                            borderColor: theme.borderMuted,
                                                            backgroundColor: theme.bgGlass,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        item.status === 'present' && {
                                                            backgroundColor: theme.emerald,
                                                            borderColor: theme.emerald,
                                                        },
                                                    ], onPress: () => handleSetStatus(item, 'present'), activeOpacity: 0.8, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark-circle", size: 17, color: item.status === 'present'
                                                                ? theme.textOnAccent
                                                                : theme.emerald }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.statusBtnText,
                                                                {
                                                                    color: item.status === 'present'
                                                                        ? theme.textOnAccent
                                                                        : theme.emerald,
                                                                },
                                                            ], children: "Present" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                        styles.statusBtn,
                                                        {
                                                            borderColor: theme.borderMuted,
                                                            backgroundColor: theme.bgGlass,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        item.status === 'absent' && {
                                                            backgroundColor: theme.rose,
                                                            borderColor: theme.rose,
                                                        },
                                                    ], onPress: () => handleSetStatus(item, 'absent'), activeOpacity: 0.8, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close-circle", size: 17, color: item.status === 'absent' ? '#FFFFFF' : theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.statusBtnText,
                                                                {
                                                                    color: item.status === 'absent'
                                                                        ? '#FFFFFF'
                                                                        : theme.rose,
                                                                },
                                                            ], children: "Absent" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                        styles.statusBtn,
                                                        {
                                                            borderColor: theme.borderMuted,
                                                            backgroundColor: theme.bgGlass,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        item.status === 'cancelled' && {
                                                            backgroundColor: theme.amber,
                                                            borderColor: theme.amber,
                                                        },
                                                    ], onPress: () => handleSetStatus(item, 'cancelled'), activeOpacity: 0.8, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "remove-circle-outline", size: 17, color: item.status === 'cancelled'
                                                                ? theme.textOnAccent
                                                                : theme.amber }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.statusBtnText,
                                                                {
                                                                    color: item.status === 'cancelled'
                                                                        ? theme.textOnAccent
                                                                        : theme.amber,
                                                                },
                                                            ], children: "Cancelled" })] })] })] }, `${item.slot.startTime}_${index}`));
                            }) }))] }) }))] }));
}
const styles = react_native_1.StyleSheet.create({
    safeArea: {
        flex: 1,
        width: '100%',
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
        maxWidth: 920,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '800',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 1,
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
        maxWidth: 920,
    },
    progressCard: {
        padding: 16,
        borderRadius: 18,
        marginBottom: 18,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    progressLabel: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
    },
    progressTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginTop: 2,
    },
    progressPill: {
        paddingHorizontal: 11,
        paddingVertical: 4,
        borderRadius: 999,
    },
    progressPillText: {
        fontSize: 12,
        fontWeight: '800',
    },
    progressBarTrack: {
        height: 7,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    emptyCard: {
        padding: 32,
        borderRadius: 18,
        alignItems: 'center',
        gap: 10,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 19,
    },
    slotsGridDesktop: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
    },
    slotCard: {
        padding: 15,
        borderRadius: 18,
        marginBottom: 12,
    },
    slotCardDesktop: {
        width: '49%',
        marginBottom: 0,
    },
    slotHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    slotTimeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    slotTimeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        borderWidth: 1,
    },
    typeBadgeText: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    subjectTitle: {
        fontSize: 16,
        fontWeight: '800',
        lineHeight: 21,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    metaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    metaChipText: {
        fontSize: 11,
        fontWeight: '600',
    },
    btnRow: {
        flexDirection: 'row',
        gap: 8,
    },
    statusBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
    },
    statusBtnText: {
        fontSize: 11.5,
        fontWeight: '700',
    },
});
