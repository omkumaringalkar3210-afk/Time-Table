"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TimetableDashboardScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const TimetableSlotCard_1 = require("@/components/TimetableSlotCard");
const GlassCard_1 = require("@/components/GlassCard");
const ThemeToggle_1 = require("@/components/ThemeToggle");
const timetable_service_1 = require("@/services/timetable-service");
const preferences_storage_1 = require("@/storage/preferences-storage");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
const widget_sync_1 = require("@/widgets/widget-sync");
const EditSlotModal_1 = require("@/components/EditSlotModal");
const ConfirmModal_1 = require("@/components/ConfirmModal");
const SaturdayPdfModal_1 = require("@/components/SaturdayPdfModal");
const custom_timetable_service_1 = require("@/services/custom-timetable-service");
const saturday_pdf_service_1 = require("@/services/saturday-pdf-service");
const attendance_service_1 = require("@/services/attendance-service");
const DAYS = [
    { num: 1, code: 'MON', label: 'Monday' },
    { num: 2, code: 'TUE', label: 'Tuesday' },
    { num: 3, code: 'WED', label: 'Wednesday' },
    { num: 4, code: 'THU', label: 'Thursday' },
    { num: 5, code: 'FRI', label: 'Friday' },
    { num: 6, code: 'SAT', label: 'Saturday' },
    { num: 0, code: 'SUN', label: 'Sunday' },
];
function TimetableDashboardScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 960;
    const isWideTablet = width >= 600;
    const [user, setUser] = (0, react_1.useState)(null);
    const [selectedDay, setSelectedDay] = (0, react_1.useState)(() => {
        return new Date().getDay();
    });
    const [lectures, setLectures] = (0, react_1.useState)([]);
    const [defaultLectures, setDefaultLectures] = (0, react_1.useState)([]);
    const [hasEdits, setHasEdits] = (0, react_1.useState)(false);
    const [editingSlotIndex, setEditingSlotIndex] = (0, react_1.useState)(null);
    const [isAddingNewSlot, setIsAddingNewSlot] = (0, react_1.useState)(false);
    const [showUndoAllConfirm, setShowUndoAllConfirm] = (0, react_1.useState)(false);
    const [showSaturdayPdfModal, setShowSaturdayPdfModal] = (0, react_1.useState)(false);
    const [saturdayPdfInfo, setSaturdayPdfInfo] = (0, react_1.useState)(() => (0, saturday_pdf_service_1.getSaturdayPdfSchedule)());
    const [feedbackToast, setFeedbackToast] = (0, react_1.useState)(null);
    const [refreshing, setRefreshing] = (0, react_1.useState)(false);
    const [currentTime, setCurrentTime] = (0, react_1.useState)(new Date());
    const [pendingAttendance, setPendingAttendance] = (0, react_1.useState)(0);
    const fadeAnim = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    const scheduleKey = user
        ? (0, custom_timetable_service_1.buildScheduleKey)(user.username, user.branchId, user.divisionId, user.subdivisionId)
        : '';
    const showToast = (msg) => {
        setFeedbackToast(msg);
        setTimeout(() => {
            setFeedbackToast((cur) => (cur === msg ? null : cur));
        }, 3200);
    };
    const checkAttendance = async (currentUser) => {
        if (!currentUser?.branchId || !currentUser?.divisionId || !currentUser?.subdivisionId)
            return;
        try {
            const pending = await (0, attendance_service_1.getTodayPendingCount)(currentUser.branchId, currentUser.divisionId, currentUser.subdivisionId, currentUser.username);
            setPendingAttendance(pending);
        }
        catch {
            // ignore
        }
    };
    const refreshSchedule = (currentUser = user, currentDay = selectedDay) => {
        if (!currentUser)
            return;
        const key = (0, custom_timetable_service_1.buildScheduleKey)(currentUser.username, currentUser.branchId, currentUser.divisionId, currentUser.subdivisionId);
        const activeSlots = timetable_service_1.TimetableService.getDayLectures(currentUser.branchId, currentUser.divisionId, currentUser.subdivisionId, currentDay, currentUser.username);
        const baseSlots = timetable_service_1.TimetableService.getDefaultDayLectures(currentUser.branchId, currentUser.divisionId, currentUser.subdivisionId, currentDay);
        setLectures(activeSlots);
        setDefaultLectures(baseSlots);
        setHasEdits((0, custom_timetable_service_1.hasCustomOverrides)(key));
        checkAttendance(currentUser);
    };
    (0, react_1.useEffect)(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
            (0, widget_sync_1.syncWidgets)();
        }, 30000);
        return () => clearInterval(interval);
    }, []);
    (0, react_1.useEffect)(() => {
        (async () => {
            await (0, saturday_pdf_service_1.initSaturdayPdfService)();
            setSaturdayPdfInfo((0, saturday_pdf_service_1.getSaturdayPdfSchedule)());
            const stored = await (0, preferences_storage_1.getCurrentUser)();
            if (!stored || !stored.branchId || !stored.divisionId || !stored.subdivisionId) {
                router.replace('/setup');
                return;
            }
            setUser(stored);
            refreshSchedule(stored, selectedDay);
            (0, widget_sync_1.syncWidgets)();
            react_native_1.Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 320,
                useNativeDriver: react_native_1.Platform.OS !== 'web',
            }).start();
        })();
    }, []);
    (0, react_1.useEffect)(() => {
        if (user) {
            refreshSchedule(user, selectedDay);
        }
    }, [user, selectedDay]);
    const onRefresh = async () => {
        setRefreshing(true);
        setCurrentTime(new Date());
        (0, widget_sync_1.syncWidgets)();
        if (user) {
            refreshSchedule(user, selectedDay);
        }
        setTimeout(() => setRefreshing(false), 400);
    };
    const handleSaveSlot = async (updatedSlot) => {
        if (!user)
            return;
        if (isAddingNewSlot) {
            await (0, custom_timetable_service_1.addCustomSlot)(scheduleKey, selectedDay, updatedSlot, defaultLectures);
            showToast('New class added to timetable!');
        }
        else if (editingSlotIndex !== null) {
            await (0, custom_timetable_service_1.saveSlotEdit)(scheduleKey, selectedDay, editingSlotIndex, updatedSlot, defaultLectures);
            showToast('Class updated successfully!');
        }
        setEditingSlotIndex(null);
        setIsAddingNewSlot(false);
        refreshSchedule();
        (0, widget_sync_1.syncWidgets)();
    };
    const handleRevertSingleSlot = async () => {
        if (!user || editingSlotIndex === null)
            return;
        await (0, custom_timetable_service_1.revertSingleSlot)(scheduleKey, selectedDay, editingSlotIndex, defaultLectures);
        setEditingSlotIndex(null);
        refreshSchedule();
        (0, widget_sync_1.syncWidgets)();
        showToast('Class reset to default college timetable.');
    };
    const handleDeleteSlot = async () => {
        if (!user || editingSlotIndex === null)
            return;
        await (0, custom_timetable_service_1.deleteCustomSlot)(scheduleKey, selectedDay, editingSlotIndex, defaultLectures);
        setEditingSlotIndex(null);
        refreshSchedule();
        (0, widget_sync_1.syncWidgets)();
        showToast('Class removed from schedule.');
    };
    const handleUndoAllChanges = async () => {
        setShowUndoAllConfirm(false);
        if (!user)
            return;
        await (0, custom_timetable_service_1.revertAllCustomOverrides)(scheduleKey);
        refreshSchedule();
        (0, widget_sync_1.syncWidgets)();
        showToast('All changes undone! Default timetable restored.');
    };
    const handleLogout = async () => {
        await (0, preferences_storage_1.logoutUser)();
        router.replace('/setup');
    };
    const getGreeting = () => {
        const hours = currentTime.getHours();
        if (hours < 12)
            return 'GOOD MORNING';
        if (hours < 17)
            return 'GOOD AFTERNOON';
        return 'GOOD EVENING';
    };
    const isTodaySelected = selectedDay === currentTime.getDay();
    // Stats
    const totalClasses = lectures.length;
    const completedClasses = lectures.filter((s) => isTodaySelected && timetable_service_1.TimetableService.getSlotStatus(s, currentTime) === 'ended').length;
    const upcomingClasses = totalClasses - completedClasses;
    const ongoingLecture = isTodaySelected
        ? lectures.find((s) => timetable_service_1.TimetableService.getSlotStatus(s, currentTime) === 'ongoing') || null
        : null;
    /* ── Shared Sub-sections ─────────────────────────────────────────────────── */
    const renderGreetingCard = () => ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [styles.headerCard, isDesktop && styles.desktopTopCard], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.greeting, { color: theme.textMuted }], children: getGreeting() }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [styles.username, { color: theme.textPrimary }], children: user?.username ? user.username.toUpperCase() : 'STUDENT' })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerActions, children: [(0, jsx_runtime_1.jsx)(ThemeToggle_1.ThemeToggle, { compact: !isDesktop }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => router.push('/attendance'), hitSlop: 6, style: ({ pressed }) => [
                            styles.pillActionBtn,
                            {
                                backgroundColor: theme.bgPillAction,
                                borderColor: theme.borderAction,
                            },
                            react_native_1.Platform.select({
                                web: {
                                    cursor: 'pointer',
                                    boxShadow: isDark
                                        ? '0 0 16px rgba(44, 230, 250, 0.22)'
                                        : '0 4px 12px rgba(22, 168, 184, 0.14)',
                                },
                            }),
                            pressed && { opacity: 0.78 },
                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "calendar-outline", size: 14, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.pillActionText, { color: theme.textPrimary }], children: "ATTENDANCE" }), pendingAttendance > 0 && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.attendanceBadgeDot, { backgroundColor: theme.cyan }] }))] }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: handleLogout, hitSlop: 6, accessibilityLabel: "Log out", style: ({ pressed }) => [
                            styles.iconCircleBtn,
                            {
                                backgroundColor: isDark
                                    ? 'rgba(251, 113, 133, 0.10)'
                                    : 'rgba(225, 29, 72, 0.08)',
                                borderColor: isDark
                                    ? 'rgba(251, 113, 133, 0.35)'
                                    : 'rgba(225, 29, 72, 0.26)',
                            },
                            react_native_1.Platform.select({
                                web: { cursor: 'pointer' },
                            }),
                            pressed && { opacity: 0.75 },
                        ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "log-out-outline", size: 15, color: theme.rose }) })] })] }));
    const renderClassInfoCard = () => ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [styles.classInfoCard, isDesktop && styles.desktopTopCard], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.classInfoLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.branchIcon,
                            {
                                backgroundColor: isDark
                                    ? 'rgba(255, 255, 255, 0.06)'
                                    : 'rgba(148, 163, 184, 0.14)',
                                borderColor: theme.borderMuted,
                            },
                        ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "school", size: 19, color: theme.textSecondary }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.branchCode, { color: theme.textPrimary }], children: [user?.branchCode || user?.branchId, " \u2022 ", user?.divisionLabel] }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { numberOfLines: 1, style: [styles.batchLabel, { color: theme.textMuted }], children: ["Batch ", user?.subdivisionLabel, " \u2022 ", user?.branchLabel] })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => router.push('/setup'), style: ({ pressed }) => [
                    styles.pillActionBtn,
                    {
                        backgroundColor: theme.bgPillAction,
                        borderColor: theme.borderAction,
                        paddingHorizontal: 14,
                    },
                    react_native_1.Platform.select({
                        web: {
                            cursor: 'pointer',
                            boxShadow: isDark
                                ? '0 0 14px rgba(44, 230, 250, 0.18)'
                                : '0 4px 12px rgba(22, 168, 184, 0.12)',
                        },
                    }),
                    pressed && { opacity: 0.78 },
                ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.pillActionText, { color: theme.cyan }], children: "CHANGE" }) })] }));
    const renderStatsPanel = () => ((0, jsx_runtime_1.jsx)(GlassCard_1.GlassCard, { style: styles.statsOuterCard, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.statsRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.statTile,
                        {
                            backgroundColor: theme.statTotalBg,
                            borderColor: theme.statTotalBorder,
                        },
                        react_native_1.Platform.select({
                            web: {
                                boxShadow: theme.shadowStatTotal,
                            },
                        }),
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                styles.statNumber,
                                { color: theme.statTotalText },
                                react_native_1.Platform.select({
                                    web: {
                                        textShadow: isDark
                                            ? '0 0 14px rgba(255, 255, 255, 0.25)'
                                            : '0 2px 10px rgba(42, 187, 192, 0.2)',
                                    },
                                }),
                            ], children: totalClasses }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.statTitle, { color: theme.textSecondary }], children: "TOTAL SESSIONS" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.statTile,
                        {
                            backgroundColor: theme.statRemBg,
                            borderColor: theme.statRemBorder,
                        },
                        react_native_1.Platform.select({
                            web: {
                                boxShadow: theme.shadowStatRem,
                            },
                        }),
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                styles.statNumber,
                                { color: theme.statRemText },
                                react_native_1.Platform.select({
                                    web: {
                                        textShadow: isDark
                                            ? '0 0 16px rgba(56, 189, 248, 0.45)'
                                            : '0 2px 10px rgba(37, 137, 245, 0.22)',
                                    },
                                }),
                            ], children: isTodaySelected ? upcomingClasses : totalClasses }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.statTitle, { color: theme.textSecondary }], children: isTodaySelected ? 'REMAINING' : 'SCHEDULED' })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.statTile,
                        {
                            backgroundColor: theme.statDoneBg,
                            borderColor: theme.statDoneBorder,
                        },
                        react_native_1.Platform.select({
                            web: {
                                boxShadow: theme.shadowStatDone,
                            },
                        }),
                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                styles.statNumber,
                                { color: theme.statDoneText },
                                react_native_1.Platform.select({
                                    web: {
                                        textShadow: isDark
                                            ? '0 0 16px rgba(74, 222, 128, 0.45)'
                                            : '0 2px 10px rgba(42, 193, 115, 0.22)',
                                    },
                                }),
                            ], children: isTodaySelected ? completedClasses : 0 }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.statTitle, { color: theme.textSecondary }], children: "COMPLETED" })] })] }) }));
    const renderBanners = () => ((0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: hasEdits && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                styles.customBanner,
                {
                    backgroundColor: theme.amberDim,
                    borderColor: isDark
                        ? 'rgba(251, 191, 36, 0.35)'
                        : 'rgba(217, 119, 6, 0.35)',
                },
            ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.customBannerLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.customDot, { backgroundColor: theme.amber }] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.customBannerTitle, { color: theme.amber }], children: "CUSTOM TIMETABLE ACTIVE" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.customBannerSub, { color: theme.textSecondary }], children: "Personal changes applied to your sessions" })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowUndoAllConfirm(true), hitSlop: 8, style: ({ pressed }) => [
                        styles.undoAllBtn,
                        {
                            backgroundColor: isDark
                                ? 'rgba(251, 191, 36, 0.16)'
                                : 'rgba(255, 255, 255, 0.72)',
                            borderColor: theme.amber,
                        },
                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                        pressed && { opacity: 0.75 },
                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "arrow-undo-outline", size: 13, color: theme.amber }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.undoAllBtnText, { color: theme.amber }], children: "UNDO ALL" })] })] })) }));
    const renderDaySelector = () => {
        const dayPills = DAYS.map((d) => {
            const isSelected = selectedDay === d.num;
            const isToday = currentTime.getDay() === d.num;
            return ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setSelectedDay(d.num), style: ({ pressed }) => [
                    styles.dayPill,
                    isWideTablet && styles.dayPillFluid,
                    {
                        backgroundColor: isSelected ? theme.bgPillSelected : theme.bgPill,
                        borderColor: isSelected ? theme.cyanBorderActive : theme.borderMuted,
                    },
                    react_native_1.Platform.select({
                        web: {
                            cursor: 'pointer',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                            boxShadow: isSelected
                                ? theme.shadowPillSelected
                                : isDark
                                    ? 'none'
                                    : '0 2px 8px rgba(15, 23, 42, 0.04)',
                            transition: 'all 0.2s ease',
                        },
                    }),
                    isSelected && styles.dayPillSelected,
                    pressed && { opacity: 0.85 },
                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                            styles.dayCode,
                            { color: isSelected ? (isDark ? '#FFFFFF' : theme.cyan) : theme.textSecondary },
                            isSelected && styles.dayCodeSelected,
                        ], children: d.code }), (isSelected || isToday) && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.todayDot,
                            {
                                backgroundColor: isSelected
                                    ? theme.cyan
                                    : isDark
                                        ? 'rgba(255, 255, 255, 0.38)'
                                        : 'rgba(100, 116, 139, 0.45)',
                            },
                        ] }))] }, d.num));
        });
        return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.daySelectorArea, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.sectionHeading, { color: theme.textSecondary }], children: "SELECT DAY" }), isWideTablet ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.dayTrackFluid, children: dayPills })) : ((0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: styles.dayTrack, children: dayPills }))] }));
    };
    const renderLecturesSection = () => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.lecturesSection, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.lectureHeaderRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.dayTitle, { color: theme.textPrimary }], children: [DAYS.find((d) => d.num === selectedDay)?.label.toUpperCase(), " SCHEDULE"] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.lectureCount, { color: theme.textMuted }], children: selectedDay === 0
                                    ? 'Holiday'
                                    : selectedDay === 6 && saturdayPdfInfo
                                        ? `${lectures.length} ${lectures.length === 1 ? 'class' : 'classes'} • Special PDF (${saturdayPdfInfo.scheduleDate})`
                                        : `${lectures.length} ${lectures.length === 1 ? 'class' : 'classes'}` })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.lectureHeaderActions, children: [selectedDay === 6 && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowSaturdayPdfModal(true), hitSlop: 8, style: ({ pressed }) => [
                                    styles.headerAddBtn,
                                    {
                                        backgroundColor: theme.bgPillAction,
                                        borderColor: saturdayPdfInfo ? theme.emerald : theme.borderAction,
                                    },
                                    react_native_1.Platform.select({
                                        web: {
                                            cursor: 'pointer',
                                            boxShadow: isDark
                                                ? '0 0 14px rgba(44, 230, 250, 0.18)'
                                                : '0 4px 12px rgba(22, 168, 184, 0.14)',
                                        },
                                    }),
                                    pressed && { opacity: 0.78 },
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "document-text-outline", size: 14, color: saturdayPdfInfo ? theme.emerald : theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                            styles.headerAddBtnText,
                                            { color: saturdayPdfInfo ? theme.emerald : theme.textPrimary },
                                        ], children: saturdayPdfInfo ? 'UPDATE SAT PDF' : 'IMPORT SAT PDF' })] })), selectedDay !== 0 && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => {
                                    setEditingSlotIndex(null);
                                    setIsAddingNewSlot(true);
                                }, hitSlop: 8, style: ({ pressed }) => [
                                    styles.headerAddBtn,
                                    {
                                        backgroundColor: theme.bgPillAction,
                                        borderColor: theme.borderAction,
                                    },
                                    react_native_1.Platform.select({
                                        web: {
                                            cursor: 'pointer',
                                            boxShadow: isDark
                                                ? '0 0 14px rgba(44, 230, 250, 0.2)'
                                                : '0 4px 12px rgba(22, 168, 184, 0.14)',
                                        },
                                    }),
                                    pressed && { opacity: 0.78 },
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "add", size: 15, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerAddBtnText, { color: theme.textPrimary }], children: "ADD CLASS" })] }))] })] }), selectedDay === 6 && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowSaturdayPdfModal(true), style: ({ pressed }) => [
                    styles.saturdayBannerCard,
                    {
                        backgroundColor: saturdayPdfInfo ? theme.bgLiveCard : theme.bgCard,
                        borderColor: saturdayPdfInfo ? theme.emerald : theme.cyanBorder,
                    },
                    react_native_1.Platform.select({
                        web: {
                            cursor: 'pointer',
                            backdropFilter: 'blur(36px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(36px) saturate(180%)',
                            boxShadow: theme.shadowCard,
                        },
                    }),
                    pressed && { opacity: 0.85 },
                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.saturdayBannerLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                    styles.saturdayBannerIcon,
                                    {
                                        backgroundColor: saturdayPdfInfo
                                            ? theme.emeraldDim
                                            : theme.cyanDim,
                                    },
                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "document-text-outline", size: 18, color: saturdayPdfInfo ? theme.emerald : theme.cyan }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.saturdayBannerTitle, { color: theme.textPrimary }], children: saturdayPdfInfo
                                            ? `Special Schedule • ${saturdayPdfInfo.scheduleDate}`
                                            : 'Saturday Schedule Varies Weekly' }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.saturdayBannerSub, { color: theme.textMuted }], children: saturdayPdfInfo
                                            ? `Auto-fetched from ${saturdayPdfInfo.sourceFileName} (Section ${user?.divisionId || 'M'})`
                                            : 'Upload weekly Special Schedule PDF to auto-fetch rooms & classes' })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.saturdayBannerPill,
                            {
                                backgroundColor: theme.bgPillAction,
                                borderColor: saturdayPdfInfo ? theme.emerald : theme.borderAction,
                            },
                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                styles.saturdayBannerPillText,
                                { color: saturdayPdfInfo ? theme.emerald : theme.cyan },
                            ], children: saturdayPdfInfo ? 'UPDATE PDF' : 'UPLOAD PDF' }) })] })), selectedDay === 0 ? ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [
                    styles.holidayCard,
                    {
                        backgroundColor: isDark
                            ? 'rgba(251, 191, 36, 0.06)'
                            : 'rgba(254, 243, 199, 0.55)',
                        borderColor: isDark
                            ? 'rgba(251, 191, 36, 0.28)'
                            : 'rgba(245, 158, 11, 0.35)',
                    },
                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.holidayBadge,
                            {
                                backgroundColor: theme.amberDim,
                                borderColor: theme.amber,
                            },
                        ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "sparkles", size: 30, color: theme.amber }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.holidayTitle, { color: theme.amber }], children: "Sunday \u2022 Weekend Holiday" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.holidaySub, { color: theme.textMuted }], children: "No classes scheduled today. Take time to relax, recharge, and prepare for the upcoming week!" })] })) : lectures.length === 0 ? ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: styles.emptyCard, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "calendar-outline", size: 42, color: theme.cyan, style: { marginBottom: 12 } }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyTitle, { color: theme.textPrimary }], children: "No Classes Scheduled" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptySub, { color: theme.textMuted }], children: "Your timetable for this day is currently empty. Tap \"+ ADD CLASS\" below to build your schedule!" }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => {
                            setEditingSlotIndex(null);
                            setIsAddingNewSlot(true);
                        }, style: ({ pressed }) => [
                            styles.emptyAddBtn,
                            {
                                backgroundColor: theme.bgPillAction,
                                borderColor: theme.cyanBorderActive,
                            },
                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                            pressed && { opacity: 0.8 },
                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "add-circle", size: 18, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyAddBtnText, { color: theme.cyan }], children: "+ ADD FIRST CLASS" })] })] })) : (lectures.map((slot, index) => {
                const status = isTodaySelected
                    ? timetable_service_1.TimetableService.getSlotStatus(slot, currentTime)
                    : 'upcoming';
                const isEdited = (0, custom_timetable_service_1.isSlotModified)(slot, defaultLectures[index]);
                return ((0, jsx_runtime_1.jsx)(TimetableSlotCard_1.TimetableSlotCard, { slot: slot, status: status, isEdited: isEdited, onEdit: () => {
                        setIsAddingNewSlot(false);
                        setEditingSlotIndex(index);
                    } }, `${slot.subject}_${slot.startTime}_${index}`));
            })), selectedDay !== 0 && lectures.length > 0 && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => {
                    setEditingSlotIndex(null);
                    setIsAddingNewSlot(true);
                }, style: ({ pressed }) => [
                    styles.bottomAddBtn,
                    {
                        backgroundColor: theme.bgPill,
                        borderColor: theme.borderLight,
                    },
                    react_native_1.Platform.select({
                        web: {
                            cursor: 'pointer',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            boxShadow: theme.shadowCard,
                        },
                    }),
                    pressed && { opacity: 0.8 },
                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "add", size: 17, color: theme.textSecondary }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.bottomAddBtnText, { color: theme.textPrimary }], children: "Add Another Session To This Day" })] }))] }));
    return ((0, jsx_runtime_1.jsxs)(react_native_1.SafeAreaView, { style: [
            styles.safeArea,
            { backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase },
        ], children: [(0, jsx_runtime_1.jsx)(BackgroundOrbs_1.BackgroundOrbs, {}), (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scroll, contentContainerStyle: [
                    styles.scrollContent,
                    isDesktop && styles.scrollContentDesktop,
                ], showsVerticalScrollIndicator: false, refreshControl: (0, jsx_runtime_1.jsx)(react_native_1.RefreshControl, { refreshing: refreshing, onRefresh: onRefresh, tintColor: theme.cyan, colors: [theme.cyan] }), children: (0, jsx_runtime_1.jsx)(react_native_1.Animated.View, { style: [
                        styles.mainWrapper,
                        isDesktop && styles.mainWrapperDesktop,
                        { opacity: fadeAnim },
                    ], children: isDesktop ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.desktopTopRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: { flex: 1.35 }, children: renderGreetingCard() }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: { flex: 1 }, children: renderClassInfoCard() })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.desktopBodyRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.desktopSidebar, children: [renderStatsPanel(), renderBanners(), (0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: !!ongoingLecture, style: styles.desktopSnapshotCard, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                            styles.snapshotHeading,
                                                            { color: theme.textMuted },
                                                        ], children: isTodaySelected ? 'LIVE STATUS' : 'SELECTED DAY' }), ongoingLecture ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.snapshotLiveRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                                                            styles.snapshotLiveDot,
                                                                            { backgroundColor: theme.liveAccent },
                                                                        ] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                            styles.snapshotLiveTitle,
                                                                            { color: theme.liveAccent },
                                                                        ], children: ongoingLecture.subject })] }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [
                                                                    styles.snapshotMeta,
                                                                    { color: theme.textSecondary },
                                                                ], children: [ongoingLecture.startTime, " \u2014 ", ongoingLecture.endTime, ongoingLecture.room && ongoingLecture.room !== '-'
                                                                        ? ` • Room ${ongoingLecture.room}`
                                                                        : ''] })] })) : ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                            styles.snapshotMeta,
                                                            { color: theme.textSecondary },
                                                        ], children: selectedDay === 0
                                                            ? 'No classes scheduled on Sunday.'
                                                            : lectures.length === 0
                                                                ? 'No classes added for this day yet.'
                                                                : isTodaySelected
                                                                    ? `${upcomingClasses} session${upcomingClasses === 1 ? '' : 's'} remaining today.`
                                                                    : `${lectures.length} session${lectures.length === 1 ? '' : 's'} scheduled.` })), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowSaturdayPdfModal(true), style: ({ pressed }) => [
                                                            styles.snapshotCtaBtn,
                                                            {
                                                                backgroundColor: theme.bgPillAction,
                                                                borderColor: theme.borderAction,
                                                            },
                                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                            pressed && { opacity: 0.78 },
                                                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "document-text-outline", size: 15, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.snapshotCtaText, { color: theme.cyan }], children: saturdayPdfInfo
                                                                    ? `SATURDAY PDF (${saturdayPdfInfo.scheduleDate})`
                                                                    : 'IMPORT SATURDAY PDF' })] })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.desktopMainCol, children: [renderDaySelector(), renderLecturesSection()] })] })] })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [renderGreetingCard(), renderClassInfoCard(), renderBanners(), renderStatsPanel(), renderDaySelector(), renderLecturesSection()] })) }) }), Boolean(feedbackToast) && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.toastWrap,
                    {
                        backgroundColor: theme.bgCardSolid,
                        borderColor: theme.cyanBorderActive,
                    },
                    react_native_1.Platform.select({
                        web: {
                            boxShadow: theme.shadowLiveCard,
                        },
                        default: glass_theme_1.GlassShadows.cardSoft,
                    }),
                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark-circle", size: 18, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.toastText, { color: theme.textPrimary }], children: feedbackToast })] })), (0, jsx_runtime_1.jsx)(EditSlotModal_1.EditSlotModal, { visible: editingSlotIndex !== null || isAddingNewSlot, dayLabel: DAYS.find((d) => d.num === selectedDay)?.label || '', slotIndex: editingSlotIndex !== null ? editingSlotIndex : lectures.length, initialSlot: editingSlotIndex !== null ? lectures[editingSlotIndex] : null, defaultSlot: editingSlotIndex !== null ? defaultLectures[editingSlotIndex] : undefined, isNewSlot: isAddingNewSlot, onSave: handleSaveSlot, onRevert: editingSlotIndex !== null &&
                    (0, custom_timetable_service_1.isSlotModified)(lectures[editingSlotIndex], defaultLectures[editingSlotIndex])
                    ? handleRevertSingleSlot
                    : undefined, onDelete: editingSlotIndex !== null && editingSlotIndex >= defaultLectures.length
                    ? handleDeleteSlot
                    : undefined, onClose: () => {
                    setEditingSlotIndex(null);
                    setIsAddingNewSlot(false);
                } }), (0, jsx_runtime_1.jsx)(ConfirmModal_1.ConfirmModal, { visible: showUndoAllConfirm, title: "Undo All Changes?", message: "Are you sure you want to revert all your custom changes? This will restore the official college timetable for all days.", confirmLabel: "Yes, Undo All", cancelLabel: "Keep Changes", confirmVariant: "danger", iconName: "arrow-undo-outline", onConfirm: handleUndoAllChanges, onCancel: () => setShowUndoAllConfirm(false) }), (0, jsx_runtime_1.jsx)(SaturdayPdfModal_1.SaturdayPdfModal, { visible: showSaturdayPdfModal, divisionId: user?.divisionId || 'M', onClose: () => setShowSaturdayPdfModal(false), onApplied: async (parsed, msg) => {
                    if (scheduleKey) {
                        const { clearDayOverride } = await Promise.resolve().then(() => __importStar(require('@/services/custom-timetable-service')));
                        await clearDayOverride(scheduleKey, 6);
                    }
                    setSaturdayPdfInfo(parsed);
                    setSelectedDay(6);
                    refreshSchedule(user, 6);
                    (0, widget_sync_1.syncWidgets)();
                    showToast(msg);
                } })] }));
}
const styles = react_native_1.StyleSheet.create({
    safeArea: {
        flex: 1,
        width: '100%',
    },
    scroll: {
        flex: 1,
        width: '100%',
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: react_native_1.Platform.OS === 'android' ? 36 : 16,
        paddingBottom: 78,
        alignItems: 'center',
        width: '100%',
    },
    scrollContentDesktop: {
        paddingHorizontal: 28,
        paddingTop: 28,
        paddingBottom: 84,
    },
    mainWrapper: {
        width: '100%',
        maxWidth: 540,
    },
    mainWrapperDesktop: {
        maxWidth: 1120,
    },
    desktopTopRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 18,
        alignItems: 'stretch',
    },
    desktopTopCard: {
        marginBottom: 0,
        flex: 1,
    },
    desktopBodyRow: {
        flexDirection: 'row',
        gap: 22,
        alignItems: 'flex-start',
    },
    desktopSidebar: {
        width: 376,
        flexShrink: 0,
    },
    desktopMainCol: {
        flex: 1,
        minWidth: 0,
    },
    desktopSnapshotCard: {
        padding: 16,
        marginBottom: 16,
    },
    snapshotHeading: {
        fontSize: 10.5,
        fontWeight: '800',
        letterSpacing: 1.4,
        marginBottom: 8,
    },
    snapshotLiveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    snapshotLiveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    snapshotLiveTitle: {
        fontSize: 17,
        fontWeight: '800',
    },
    snapshotMeta: {
        fontSize: 13,
        fontWeight: '500',
        lineHeight: 19,
    },
    snapshotCtaBtn: {
        marginTop: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        borderWidth: 1.2,
        borderRadius: 999,
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    snapshotCtaText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.7,
    },
    /* Header Card */
    headerCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 18,
        marginBottom: 12,
        width: '100%',
    },
    headerLeft: {
        flex: 1,
        paddingRight: 10,
    },
    greeting: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1.6,
    },
    username: {
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 0.6,
        marginTop: 2,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    pillActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderWidth: 1.3,
        borderRadius: 999,
        paddingHorizontal: 13,
        paddingVertical: 7,
        position: 'relative',
    },
    pillActionText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.7,
    },
    attendanceBadgeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        position: 'absolute',
        top: 4,
        right: 5,
    },
    iconCircleBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1.2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    /* Class Info Card */
    classInfoCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 13,
        paddingHorizontal: 16,
        marginBottom: 14,
        width: '100%',
    },
    classInfoLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
        marginRight: 10,
    },
    branchIcon: {
        width: 40,
        height: 40,
        borderRadius: 13,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    branchCode: {
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    batchLabel: {
        fontSize: 12,
        fontWeight: '500',
        marginTop: 2,
    },
    /* Stats Panel (3 Glowing Squircles inside outer card) */
    statsOuterCard: {
        padding: 13,
        marginBottom: 18,
        width: '100%',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    statTile: {
        flex: 1,
        borderRadius: 17,
        borderWidth: 1.5,
        paddingVertical: 14,
        paddingHorizontal: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statNumber: {
        fontSize: 36,
        fontWeight: '900',
        lineHeight: 42,
    },
    statTitle: {
        fontSize: 9.5,
        fontWeight: '700',
        letterSpacing: 0.6,
        marginTop: 4,
        textAlign: 'center',
    },
    /* Day Selector */
    daySelectorArea: {
        marginBottom: 18,
        width: '100%',
    },
    sectionHeading: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1.4,
        marginBottom: 10,
    },
    dayTrack: {
        flexDirection: 'row',
        gap: 8,
        paddingVertical: 2,
    },
    dayTrackFluid: {
        flexDirection: 'row',
        gap: 8,
        width: '100%',
    },
    dayPill: {
        width: 60,
        height: 44,
        borderRadius: 13,
        borderWidth: 1.4,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    dayPillFluid: {
        width: undefined,
        flex: 1,
    },
    dayPillSelected: {
        borderWidth: 1.6,
    },
    dayCode: {
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    dayCodeSelected: {
        fontWeight: '800',
    },
    todayDot: {
        width: 4.5,
        height: 4.5,
        borderRadius: 2.25,
        marginTop: 3,
    },
    /* Schedule Header & Cards */
    lecturesSection: {
        width: '100%',
    },
    lectureHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
        gap: 8,
    },
    lectureHeaderActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
    },
    dayTitle: {
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 1.1,
    },
    lectureCount: {
        fontSize: 12.5,
        fontWeight: '500',
        marginTop: 2,
    },
    headerAddBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        borderWidth: 1.3,
        borderRadius: 999,
        paddingHorizontal: 13,
        paddingVertical: 7,
    },
    headerAddBtnText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.6,
    },
    holidayCard: {
        alignItems: 'center',
        paddingVertical: 42,
        paddingHorizontal: 20,
        marginTop: 6,
        width: '100%',
    },
    holidayBadge: {
        width: 62,
        height: 62,
        borderRadius: 31,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    holidayTitle: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 8,
        textAlign: 'center',
    },
    holidaySub: {
        fontSize: 13,
        textAlign: 'center',
        maxWidth: 300,
        lineHeight: 20,
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: 38,
        marginTop: 6,
        width: '100%',
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 6,
    },
    emptySub: {
        fontSize: 13,
        textAlign: 'center',
        maxWidth: 270,
        lineHeight: 19,
    },
    emptyAddBtn: {
        marginTop: 16,
        borderWidth: 1.4,
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 999,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    emptyAddBtnText: {
        fontWeight: '800',
        fontSize: 12.5,
        letterSpacing: 0.6,
    },
    bottomAddBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        borderWidth: 1.3,
        borderRadius: 999,
        paddingVertical: 13,
        paddingHorizontal: 24,
        alignSelf: 'center',
        marginTop: 6,
        marginBottom: 16,
    },
    bottomAddBtnText: {
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    /* Banners */
    saturdayBannerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 18,
        borderWidth: 1.4,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginBottom: 14,
        gap: 10,
        width: '100%',
    },
    saturdayBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        flex: 1,
    },
    saturdayBannerIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saturdayBannerTitle: {
        fontSize: 13.5,
        fontWeight: '800',
    },
    saturdayBannerSub: {
        fontSize: 11.5,
        fontWeight: '500',
        marginTop: 2,
    },
    saturdayBannerPill: {
        borderWidth: 1.2,
        borderRadius: 999,
        paddingHorizontal: 11,
        paddingVertical: 6,
    },
    saturdayBannerPillText: {
        fontSize: 10.5,
        fontWeight: '800',
        letterSpacing: 0.6,
    },
    attendanceReminderCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 16,
        borderWidth: 1.2,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 14,
        width: '100%',
    },
    reminderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
        paddingRight: 8,
    },
    reminderIconBox: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    reminderTitle: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.6,
    },
    reminderSubtitle: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 1,
    },
    reminderActionPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 999,
    },
    reminderActionText: {
        fontSize: 10,
        fontWeight: '800',
    },
    customBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1.2,
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 11,
        marginBottom: 14,
        width: '100%',
    },
    customBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 10,
    },
    customDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 10,
    },
    customBannerTitle: {
        fontSize: 10.5,
        fontWeight: '900',
        letterSpacing: 0.7,
    },
    customBannerSub: {
        fontSize: 11,
        marginTop: 2,
    },
    undoAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    undoAllBtnText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    toastWrap: {
        position: 'absolute',
        bottom: 24,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1.4,
        borderRadius: 999,
        paddingHorizontal: 18,
        paddingVertical: 11,
    },
    toastText: {
        fontSize: 13,
        fontWeight: '700',
    },
});
