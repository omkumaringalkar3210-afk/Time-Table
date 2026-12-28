"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AttendanceSetupScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const GlassCard_1 = require("@/components/GlassCard");
const ThemeToggle_1 = require("@/components/ThemeToggle");
const preferences_storage_1 = require("@/storage/preferences-storage");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
function AttendanceSetupScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 900;
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [, setCurrentUser] = (0, react_1.useState)(null);
    const [subjects, setSubjects] = (0, react_1.useState)([]);
    const [manualName, setManualName] = (0, react_1.useState)('');
    const [manualType, setManualType] = (0, react_1.useState)('lecture');
    const [showManualForm, setShowManualForm] = (0, react_1.useState)(false);
    const [saving, setSaving] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        (async () => {
            try {
                const user = await (0, preferences_storage_1.getCurrentUser)();
                setCurrentUser(user);
                if (user && user.branchId && user.divisionId && user.subdivisionId) {
                    const detected = (0, attendance_service_1.extractUniqueSubjects)(user.branchId, user.divisionId, user.subdivisionId, user.username);
                    const items = detected.map((d) => ({
                        id: d.id,
                        subjectName: d.subjectName,
                        classType: d.classType,
                        selected: true,
                        occurrences: d.occurrences,
                    }));
                    setSubjects(items);
                }
            }
            catch (e) {
                console.warn('Error loading detected subjects:', e);
            }
            finally {
                setLoading(false);
            }
        })();
    }, []);
    const toggleSelect = (id) => {
        setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s)));
    };
    const toggleType = (id) => {
        setSubjects((prev) => prev.map((s) => s.id === id
            ? {
                ...s,
                classType: s.classType === 'lecture' ? 'lab' : 'lecture',
                id: (0, attendance_service_1.makeSubjectId)(s.subjectName, s.classType === 'lecture' ? 'lab' : 'lecture'),
            }
            : s));
    };
    const handleAddManual = () => {
        if (!manualName.trim())
            return;
        const cleanName = manualName.trim().toUpperCase();
        const id = (0, attendance_service_1.makeSubjectId)(cleanName, manualType);
        if (subjects.some((s) => s.id === id)) {
            alert('This subject is already in the list.');
            return;
        }
        setSubjects((prev) => [
            ...prev,
            {
                id,
                subjectName: cleanName,
                classType: manualType,
                selected: true,
                occurrences: 0,
            },
        ]);
        setManualName('');
        setShowManualForm(false);
    };
    const handleStartTracking = async () => {
        const selected = subjects.filter((s) => s.selected);
        if (selected.length === 0) {
            alert('Please select at least one subject to track.');
            return;
        }
        try {
            setSaving(true);
            await (0, attendance_service_1.setupAttendance)(selected.map((s) => ({
                id: s.id,
                subjectName: s.subjectName,
                classType: s.classType,
            })));
            router.replace('/attendance');
        }
        catch (e) {
            console.warn('Failed to save setup:', e);
            alert('Failed to save setup. Please try again.');
        }
        finally {
            setSaving(false);
        }
    };
    const selectedCount = subjects.filter((s) => s.selected).length;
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
                            ], onPress: () => router.back(), hitSlop: { top: 10, bottom: 10, left: 10, right: 10 }, children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "arrow-back", size: 20, color: theme.textPrimary }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerTitle, { color: theme.textPrimary }], children: "Attendance Setup" }), (0, jsx_runtime_1.jsx)(ThemeToggle_1.ThemeToggle, { compact: true })] }) }), loading ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.loadingContainer, children: [(0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "large", color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.loadingText, { color: theme.textSecondary }], children: "Reading your timetable subjects..." })] })) : ((0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scroll, contentContainerStyle: [
                    styles.scrollContent,
                    isDesktop && styles.scrollContentDesktop,
                ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.centeredWrapper, children: [(0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.introCard, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.introIconBox, { backgroundColor: theme.cyanDim }], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "shield-checkmark", size: 26, color: theme.cyan }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.introTitle, { color: theme.textPrimary }], children: "Smart Attendance Tracker" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.introDesc, { color: theme.textSecondary }], children: "We auto-detected your semester subjects from your timetable. Select which subjects should count toward your attendance criteria." }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.targetsInfoRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                styles.targetInfoBadge,
                                                {
                                                    borderColor: theme.cyanBorder,
                                                    backgroundColor: theme.bgGlass,
                                                },
                                            ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.targetInfoLabel, { color: theme.cyan }], children: "LECTURE TARGET" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.targetInfoVal, { color: theme.cyan }], children: "75%" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                styles.targetInfoBadge,
                                                {
                                                    borderColor: `${theme.purple}66`,
                                                    backgroundColor: theme.bgGlass,
                                                },
                                            ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.targetInfoLabel, { color: theme.purple }], children: "LAB / PRACTICAL" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.targetInfoVal, { color: theme.purple }], children: "100%" })] })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.listHeaderRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.listHeaderTitle, { color: theme.textSecondary }], children: ["SUBJECTS (", selectedCount, " SELECTED)"] }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                        styles.addManualBtn,
                                        {
                                            backgroundColor: theme.bgPillAction,
                                            borderColor: theme.borderAction,
                                        },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                    ], onPress: () => setShowManualForm(!showManualForm), children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: showManualForm ? 'close' : 'add', size: 15, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.addManualBtnText, { color: theme.cyan }], children: showManualForm ? 'Cancel' : 'Add Subject' })] })] }), showManualForm && ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.manualCard, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.manualTitle, { color: theme.textPrimary }], children: "Add Custom Subject" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                        styles.manualInput,
                                        {
                                            backgroundColor: theme.bgInput,
                                            borderColor: theme.borderMuted,
                                            color: theme.textPrimary,
                                        },
                                        react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                    ], placeholder: "Subject Name (e.g. COMPILER DESIGN)", placeholderTextColor: theme.textDim, value: manualName, onChangeText: setManualName }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.typeSelector, children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.typeChoice,
                                                { borderColor: theme.borderMuted },
                                                manualType === 'lecture' && {
                                                    borderColor: theme.cyan,
                                                    backgroundColor: theme.cyanDim,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => setManualType('lecture'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.typeChoiceText,
                                                    {
                                                        color: manualType === 'lecture'
                                                            ? theme.cyan
                                                            : theme.textMuted,
                                                    },
                                                ], children: "Lecture (75%)" }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.typeChoice,
                                                { borderColor: theme.borderMuted },
                                                manualType === 'lab' && {
                                                    borderColor: theme.purple,
                                                    backgroundColor: theme.purpleDim,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => setManualType('lab'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.typeChoiceText,
                                                    {
                                                        color: manualType === 'lab' ? theme.purple : theme.textMuted,
                                                    },
                                                ], children: "Lab / Practical (100%)" }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                        styles.addManualConfirm,
                                        { backgroundColor: theme.cyan },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                    ], onPress: handleAddManual, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                            styles.addManualConfirmText,
                                            { color: theme.textOnAccent },
                                        ], children: "Add to List" }) })] })), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: isDesktop ? styles.subjectsGridDesktop : undefined, children: subjects.map((item) => {
                                const isLab = item.classType === 'lab';
                                return ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { style: [
                                        styles.subjectCard,
                                        isDesktop && styles.subjectCardDesktop,
                                        !item.selected && styles.subjectCardDeselected,
                                    ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                styles.subjectSelectArea,
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => toggleSelect(item.id), activeOpacity: 0.7, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: item.selected ? 'checkbox' : 'square-outline', size: 23, color: item.selected ? theme.cyan : theme.textMuted }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.subjectInfo, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.subjectNameText,
                                                                {
                                                                    color: item.selected
                                                                        ? theme.textPrimary
                                                                        : theme.textMuted,
                                                                },
                                                            ], numberOfLines: 2, children: item.subjectName }), item.occurrences > 0 && ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [
                                                                styles.occurrencesText,
                                                                { color: theme.textMuted },
                                                            ], children: [item.occurrences, " slot", item.occurrences > 1 ? 's' : '', "/week"] }))] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                styles.typeBadgeBtn,
                                                {
                                                    borderColor: isLab ? theme.purple : theme.cyan,
                                                    backgroundColor: isLab
                                                        ? theme.purpleDim
                                                        : theme.cyanDim,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => toggleType(item.id), activeOpacity: 0.8, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                        styles.typeBadgeBtnText,
                                                        { color: isLab ? theme.purple : theme.cyan },
                                                    ], children: isLab ? 'LAB (100%)' : 'LEC (75%)' }), (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "swap-horizontal", size: 12, color: isLab ? theme.purple : theme.cyan })] })] }, item.id));
                            }) }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: { height: 100 } })] }) })), !loading && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.bottomBar,
                    {
                        backgroundColor: theme.bgBottomBar,
                        borderTopColor: theme.borderMuted,
                    },
                ], children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.bottomBarInner, children: (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                            styles.startBtn,
                            { backgroundColor: theme.cyan },
                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                            saving && { opacity: 0.6 },
                        ], onPress: handleStartTracking, disabled: saving, activeOpacity: 0.82, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "sparkles", size: 18, color: theme.textOnAccent }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.startBtnText, { color: theme.textOnAccent }], children: saving
                                    ? 'Setting up...'
                                    : `Start Tracking (${selectedCount} Subjects)` })] }) }) }))] }));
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
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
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
    introCard: {
        padding: 18,
        borderRadius: 20,
        marginBottom: 18,
    },
    introIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    introTitle: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 6,
    },
    introDesc: {
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 14,
    },
    targetsInfoRow: {
        flexDirection: 'row',
        gap: 10,
    },
    targetInfoBadge: {
        flex: 1,
        padding: 10,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    targetInfoLabel: {
        fontSize: 9.5,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    targetInfoVal: {
        fontSize: 17,
        fontWeight: '900',
        marginTop: 2,
    },
    listHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    listHeaderTitle: {
        fontSize: 11.5,
        fontWeight: '800',
        letterSpacing: 0.8,
    },
    addManualBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1.2,
    },
    addManualBtnText: {
        fontSize: 11,
        fontWeight: '700',
    },
    manualCard: {
        padding: 14,
        borderRadius: 16,
        marginBottom: 14,
    },
    manualTitle: {
        fontSize: 13.5,
        fontWeight: '700',
        marginBottom: 10,
    },
    manualInput: {
        borderRadius: 12,
        borderWidth: 1.2,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        marginBottom: 10,
    },
    typeSelector: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 10,
    },
    typeChoice: {
        flex: 1,
        paddingVertical: 9,
        borderRadius: 10,
        borderWidth: 1.2,
        alignItems: 'center',
    },
    typeChoiceText: {
        fontSize: 11.5,
        fontWeight: '700',
    },
    addManualConfirm: {
        borderRadius: 999,
        paddingVertical: 10,
        alignItems: 'center',
    },
    addManualConfirmText: {
        fontSize: 12.5,
        fontWeight: '800',
    },
    subjectsGridDesktop: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    subjectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 13,
        borderRadius: 16,
        marginBottom: 10,
    },
    subjectCardDesktop: {
        width: '49%',
        marginBottom: 0,
    },
    subjectCardDeselected: {
        opacity: 0.48,
    },
    subjectSelectArea: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
        paddingRight: 8,
    },
    subjectInfo: {
        flex: 1,
    },
    subjectNameText: {
        fontSize: 14,
        fontWeight: '700',
        lineHeight: 19,
    },
    occurrencesText: {
        fontSize: 11,
        marginTop: 2,
    },
    typeBadgeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
    },
    typeBadgeBtnText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.4,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: react_native_1.Platform.OS === 'ios' ? 28 : 16,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    bottomBarInner: {
        width: '100%',
        maxWidth: 920,
    },
    startBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 999,
        ...react_native_1.Platform.select({
            web: {
                boxShadow: '0 4px 16px rgba(0, 229, 255, 0.35)',
            },
            default: {
                shadowColor: '#00E5FF',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.45,
                shadowRadius: 12,
                elevation: 6,
            },
        }),
    },
    startBtnText: {
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
});
