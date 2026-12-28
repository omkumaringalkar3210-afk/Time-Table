"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SetupAndAuthScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const BackgroundOrbs_1 = require("@/components/BackgroundOrbs");
const GlassCard_1 = require("@/components/GlassCard");
const GlassButton_1 = require("@/components/GlassButton");
const GlassInput_1 = require("@/components/GlassInput");
const ThemeToggle_1 = require("@/components/ThemeToggle");
const timetable_service_1 = require("@/services/timetable-service");
const preferences_storage_1 = require("@/storage/preferences-storage");
const theme_context_1 = require("@/theme/theme-context");
const widget_sync_1 = require("@/widgets/widget-sync");
const OTHER_BRANCH_OPTION = {
    id: 'OTHER',
    code: 'OTHER',
    name: 'Other',
    emoji: '✏️',
    color: '#00E5FF',
};
const OTHER_DIVISION_OPTION = {
    id: 'OTHER',
    code: 'OTHER',
    name: 'Other',
    batchesCount: 0,
};
const OTHER_SUBDIVISION_OPTION = {
    id: 'OTHER',
    code: 'OTHER',
    name: 'Other',
};
function SetupAndAuthScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 900;
    const [mode, setMode] = (0, react_1.useState)('register');
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [errorMessage, setErrorMessage] = (0, react_1.useState)('');
    const [activeUser, setActiveUser] = (0, react_1.useState)(null);
    const [username, setUsername] = (0, react_1.useState)('');
    const [password, setPassword] = (0, react_1.useState)('');
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [divisions, setDivisions] = (0, react_1.useState)([]);
    const [subdivisions, setSubdivisions] = (0, react_1.useState)([]);
    const [selectedBranch, setSelectedBranch] = (0, react_1.useState)(null);
    const [selectedDivision, setSelectedDivision] = (0, react_1.useState)(null);
    const [selectedSubdivision, setSelectedSubdivision] = (0, react_1.useState)(null);
    const [customBranchName, setCustomBranchName] = (0, react_1.useState)('');
    const [customDivisionName, setCustomDivisionName] = (0, react_1.useState)('');
    const [customSubdivisionName, setCustomSubdivisionName] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        const list = [...timetable_service_1.TimetableService.getBranches(), OTHER_BRANCH_OPTION];
        setBranches(list);
        (async () => {
            const active = await (0, preferences_storage_1.getCurrentUser)();
            setActiveUser(active);
            if (active) {
                setUsername(active.username || '');
                const matchedBranch = list.find((b) => b.id === active.branchId || b.code === active.branchCode);
                if (matchedBranch) {
                    setSelectedBranch(matchedBranch);
                }
                else if (active.branchId?.startsWith('CUSTOM_') || active.branchId === 'OTHER') {
                    setSelectedBranch(OTHER_BRANCH_OPTION);
                    setCustomBranchName(active.branchLabel || '');
                }
                else if (list.length > 0) {
                    setSelectedBranch(list[0]);
                }
                if (active.divisionId?.startsWith('CUSTOM_') || active.divisionId === 'OTHER') {
                    setCustomDivisionName(active.divisionLabel || '');
                }
                if (active.subdivisionId?.startsWith('CUSTOM_') || active.subdivisionId === 'OTHER') {
                    setCustomSubdivisionName(active.subdivisionLabel || '');
                }
            }
            else if (list.length > 0) {
                const defaultBranch = list.find((b) => b.code === 'IT') || list[0];
                setSelectedBranch(defaultBranch);
            }
        })();
    }, []);
    (0, react_1.useEffect)(() => {
        if (selectedBranch) {
            if (selectedBranch.id === 'OTHER') {
                setDivisions([OTHER_DIVISION_OPTION]);
                setSelectedDivision(OTHER_DIVISION_OPTION);
            }
            else {
                const divList = [
                    ...timetable_service_1.TimetableService.getDivisionsForBranch(selectedBranch.id),
                    OTHER_DIVISION_OPTION,
                ];
                setDivisions(divList);
                if (activeUser &&
                    (activeUser.branchId === selectedBranch.id || activeUser.branchCode === selectedBranch.code)) {
                    const matchedDiv = divList.find((d) => d.id === activeUser.divisionId);
                    if (matchedDiv) {
                        setSelectedDivision(matchedDiv);
                        return;
                    }
                    if (activeUser.divisionId?.startsWith('CUSTOM_')) {
                        setSelectedDivision(OTHER_DIVISION_OPTION);
                        return;
                    }
                }
                if (divList.length > 0) {
                    setSelectedDivision(divList[0]);
                }
                else {
                    setSelectedDivision(OTHER_DIVISION_OPTION);
                }
            }
        }
    }, [selectedBranch?.id]);
    (0, react_1.useEffect)(() => {
        if (selectedBranch && selectedDivision) {
            if (selectedBranch.id === 'OTHER' || selectedDivision.id === 'OTHER') {
                setSubdivisions([OTHER_SUBDIVISION_OPTION]);
                setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
            }
            else {
                const subList = [
                    ...timetable_service_1.TimetableService.getSubdivisions(selectedBranch.id, selectedDivision.id),
                    OTHER_SUBDIVISION_OPTION,
                ];
                setSubdivisions(subList);
                if (activeUser &&
                    activeUser.divisionId === selectedDivision.id) {
                    const matchedSub = subList.find((s) => s.id === activeUser.subdivisionId);
                    if (matchedSub) {
                        setSelectedSubdivision(matchedSub);
                        return;
                    }
                    if (activeUser.subdivisionId?.startsWith('CUSTOM_')) {
                        setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
                        return;
                    }
                }
                if (subList.length > 0) {
                    setSelectedSubdivision(subList[0]);
                }
                else {
                    setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
                }
            }
        }
    }, [selectedBranch?.id, selectedDivision?.id]);
    const isUpdatingActiveSession = !!activeUser &&
        !!username.trim() &&
        activeUser.username.toLowerCase() === username.trim().toLowerCase();
    const handleRegister = async () => {
        setErrorMessage('');
        if (!username.trim()) {
            setErrorMessage('Please enter your username');
            return;
        }
        if (!isUpdatingActiveSession && (!password || password.length < 3)) {
            setErrorMessage('Password must be at least 3 characters');
            return;
        }
        if (isUpdatingActiveSession && password && password.length < 3) {
            setErrorMessage('Password must be at least 3 characters');
            return;
        }
        if (!selectedBranch || !selectedDivision || !selectedSubdivision) {
            setErrorMessage('Please select your branch, division, and batch');
            return;
        }
        const isCustomBranch = selectedBranch.id === 'OTHER';
        const isCustomDiv = selectedDivision.id === 'OTHER';
        const isCustomSub = selectedSubdivision.id === 'OTHER';
        if (isCustomBranch && !customBranchName.trim()) {
            setErrorMessage('Please enter your custom branch name');
            return;
        }
        if (isCustomDiv && !customDivisionName.trim()) {
            setErrorMessage('Please enter your custom division name');
            return;
        }
        if (isCustomSub && !customSubdivisionName.trim()) {
            setErrorMessage('Please enter your custom batch name');
            return;
        }
        const finalBranchId = isCustomBranch
            ? `CUSTOM_${customBranchName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
            : selectedBranch.id;
        const finalBranchCode = isCustomBranch
            ? customBranchName.trim().toUpperCase()
            : selectedBranch.code;
        const finalBranchLabel = isCustomBranch
            ? customBranchName.trim()
            : selectedBranch.name;
        const finalDivisionId = isCustomDiv
            ? `CUSTOM_DIV_${customDivisionName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
            : selectedDivision.id;
        const finalDivisionLabel = isCustomDiv
            ? customDivisionName.trim()
            : selectedDivision.name;
        const finalSubdivisionId = isCustomSub
            ? `CUSTOM_BATCH_${customSubdivisionName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
            : selectedSubdivision.id;
        const finalSubdivisionLabel = isCustomSub
            ? customSubdivisionName.trim()
            : selectedSubdivision.name;
        setLoading(true);
        if (isUpdatingActiveSession) {
            await (0, preferences_storage_1.updateCurrentUser)({
                branchId: finalBranchId,
                branchCode: finalBranchCode,
                branchLabel: finalBranchLabel,
                divisionId: finalDivisionId,
                divisionLabel: finalDivisionLabel,
                subdivisionId: finalSubdivisionId,
                subdivisionLabel: finalSubdivisionLabel,
                ...(password ? { password } : {}),
            });
            setLoading(false);
            (0, widget_sync_1.syncWidgets)();
            router.replace('/timetable');
            return;
        }
        const result = await (0, preferences_storage_1.registerUser)({
            username: username.trim(),
            password,
            branchId: finalBranchId,
            branchCode: finalBranchCode,
            branchLabel: finalBranchLabel,
            divisionId: finalDivisionId,
            divisionLabel: finalDivisionLabel,
            subdivisionId: finalSubdivisionId,
            subdivisionLabel: finalSubdivisionLabel,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
        setLoading(false);
        if (!result.success) {
            setErrorMessage(result.error || 'Registration failed');
            return;
        }
        (0, widget_sync_1.syncWidgets)();
        router.replace('/timetable');
    };
    const handleSignIn = async () => {
        setErrorMessage('');
        if (!username.trim()) {
            setErrorMessage('Please enter your username');
            return;
        }
        if (!password) {
            setErrorMessage('Please enter your password');
            return;
        }
        setLoading(true);
        const result = await (0, preferences_storage_1.loginUser)(username.trim(), password);
        setLoading(false);
        if (!result.success) {
            setErrorMessage(result.error || 'Login failed');
            return;
        }
        (0, widget_sync_1.syncWidgets)();
        router.replace('/timetable');
    };
    const previewBranch = selectedBranch?.id === 'OTHER' && customBranchName.trim()
        ? customBranchName.trim()
        : selectedBranch?.code || selectedBranch?.name || 'Branch';
    const previewDiv = selectedDivision?.id === 'OTHER' && customDivisionName.trim()
        ? customDivisionName.trim()
        : selectedDivision?.name || 'Section';
    const previewBatch = selectedSubdivision?.id === 'OTHER' && customSubdivisionName.trim()
        ? customSubdivisionName.trim()
        : selectedSubdivision
            ? `Batch ${selectedSubdivision.name}`
            : 'Batch';
    const containerMaxWidth = mode === 'register' && isDesktop ? 920 : 480;
    return ((0, jsx_runtime_1.jsxs)(react_native_1.SafeAreaView, { style: [
            styles.safeArea,
            { backgroundColor: react_native_1.Platform.OS === 'web' ? 'transparent' : theme.bgBase },
        ], children: [(0, jsx_runtime_1.jsx)(BackgroundOrbs_1.BackgroundOrbs, {}), (0, jsx_runtime_1.jsx)(react_native_1.KeyboardAvoidingView, { style: styles.keyboardAvoid, behavior: react_native_1.Platform.OS === 'ios' ? 'padding' : undefined, children: (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scroll, contentContainerStyle: [
                        styles.scrollContent,
                        isDesktop && styles.scrollContentDesktop,
                    ], showsVerticalScrollIndicator: false, keyboardShouldPersistTaps: "handled", children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.innerContainer, { maxWidth: containerMaxWidth }], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.topUtilityRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.brandRow, children: [activeUser && ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => router.replace('/timetable'), hitSlop: 8, style: ({ pressed }) => [
                                                    styles.backPill,
                                                    {
                                                        backgroundColor: theme.bgPill,
                                                        borderColor: theme.borderMuted,
                                                    },
                                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                    pressed && { opacity: 0.75 },
                                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "arrow-back", size: 16, color: theme.textPrimary }) })), (0, jsx_runtime_1.jsxs)(react_native_1.View, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.topEyebrow, { color: theme.cyan }], children: "CAMPUS CONNECT" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.topTitle, { color: theme.textPrimary }], children: isUpdatingActiveSession && mode === 'register'
                                                            ? 'Update Class Profile'
                                                            : 'Timetable Setup' })] })] }), (0, jsx_runtime_1.jsx)(ThemeToggle_1.ThemeToggle, {})] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.tabContainer,
                                    {
                                        backgroundColor: theme.bgCard,
                                        borderColor: theme.borderLight,
                                        maxWidth: 460,
                                        alignSelf: 'center',
                                        width: '100%',
                                    },
                                    react_native_1.Platform.select({
                                        web: {
                                            backdropFilter: 'blur(22px)',
                                            WebkitBackdropFilter: 'blur(22px)',
                                            boxShadow: theme.shadowCard,
                                        },
                                    }),
                                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => {
                                            setMode('register');
                                            setErrorMessage('');
                                        }, style: [
                                            styles.tabButton,
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            mode === 'register' && {
                                                backgroundColor: theme.bgPillSelected,
                                                borderWidth: 1.2,
                                                borderColor: theme.cyanBorderActive,
                                            },
                                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "person-add-outline", size: 16, color: mode === 'register' ? theme.cyan : theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.tabText,
                                                    { color: mode === 'register' ? theme.cyan : theme.textMuted },
                                                    mode === 'register' && styles.tabTextActive,
                                                ], children: isUpdatingActiveSession ? 'PROFILE & CLASS' : 'REGISTER' })] }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => {
                                            setMode('signin');
                                            setErrorMessage('');
                                        }, style: [
                                            styles.tabButton,
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            mode === 'signin' && {
                                                backgroundColor: theme.bgPillSelected,
                                                borderWidth: 1.2,
                                                borderColor: theme.cyanBorderActive,
                                            },
                                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "log-in-outline", size: 16, color: mode === 'signin' ? theme.cyan : theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.tabText,
                                                    { color: mode === 'signin' ? theme.cyan : theme.textMuted },
                                                    mode === 'signin' && styles.tabTextActive,
                                                ], children: "SIGN IN" })] })] }), errorMessage ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.errorBanner,
                                    {
                                        backgroundColor: theme.roseDim,
                                        borderColor: isDark
                                            ? 'rgba(251, 113, 133, 0.45)'
                                            : 'rgba(225, 29, 72, 0.35)',
                                    },
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "alert-circle", size: 18, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.errorText, { color: theme.rose }], children: errorMessage })] })) : null, mode === 'signin' ? ((0, jsx_runtime_1.jsxs)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.card, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "USERNAME" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: username, onChangeText: setUsername, placeholder: "Enter your username", iconName: "person-outline", autoCapitalize: "none" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "PASSWORD" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: password, onChangeText: setPassword, placeholder: "Enter your password", secureTextEntry: true, iconName: "lock-closed-outline", autoCapitalize: "none", onSubmitEditing: handleSignIn })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: { marginTop: 18 }, children: loading ? ((0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { color: theme.cyan, size: "large" })) : ((0, jsx_runtime_1.jsx)(GlassButton_1.GlassButton, { title: "SIGN IN & VIEW TIMETABLE", onPress: handleSignIn, iconName: "arrow-forward" })) })] })) : ((0, jsx_runtime_1.jsx)(GlassCard_1.GlassCard, { borderCyan: true, style: styles.card, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: isDesktop ? styles.desktopGrid : undefined, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: isDesktop ? styles.desktopCol : undefined, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "1. USERNAME" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: username, onChangeText: setUsername, placeholder: "e.g. Om", iconName: "person-outline", autoCapitalize: "words" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: isUpdatingActiveSession
                                                                ? '2. PASSWORD (OPTIONAL TO UPDATE)'
                                                                : '2. PASSWORD' }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: password, onChangeText: setPassword, placeholder: isUpdatingActiveSession
                                                                ? 'Leave blank to keep current password'
                                                                : 'Choose a password', secureTextEntry: true, iconName: "lock-closed-outline", autoCapitalize: "none" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.labelRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }], children: "3. SELECT BRANCH" }), selectedBranch && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                        styles.selectedInlineText,
                                                                        { color: theme.textSecondary },
                                                                    ], children: selectedBranch.id === 'OTHER' && customBranchName.trim()
                                                                        ? customBranchName
                                                                        : selectedBranch.name }))] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.branchGrid, children: branches.map((b) => {
                                                                const isSelected = selectedBranch?.id === b.id;
                                                                return ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setSelectedBranch(b), style: [
                                                                        styles.branchCard,
                                                                        {
                                                                            backgroundColor: isSelected
                                                                                ? theme.bgPillSelected
                                                                                : theme.bgGlass,
                                                                            borderColor: isSelected
                                                                                ? theme.cyanBorderActive
                                                                                : theme.borderMuted,
                                                                        },
                                                                        react_native_1.Platform.select({
                                                                            web: {
                                                                                cursor: 'pointer',
                                                                                boxShadow: isSelected
                                                                                    ? theme.shadowPillSelected
                                                                                    : 'none',
                                                                            },
                                                                        }),
                                                                    ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.branchEmoji, children: b.emoji }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                                styles.branchCode,
                                                                                {
                                                                                    color: isSelected
                                                                                        ? theme.cyan
                                                                                        : theme.textSecondary,
                                                                                },
                                                                            ], children: b.code }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 1, style: [
                                                                                styles.branchName,
                                                                                {
                                                                                    color: isSelected
                                                                                        ? theme.textPrimary
                                                                                        : theme.textMuted,
                                                                                },
                                                                            ], children: b.name }), isSelected && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                                                                styles.branchCheckDot,
                                                                                { backgroundColor: theme.cyan },
                                                                            ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark", size: 10, color: theme.textOnAccent }) }))] }, b.id));
                                                            }) }), selectedBranch?.id === 'OTHER' && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { marginTop: 12 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "ENTER BRANCH NAME" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: customBranchName, onChangeText: setCustomBranchName, placeholder: "e.g. AI & Data Science", iconName: "school-outline", autoCapitalize: "words" })] }))] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: isDesktop ? styles.desktopCol : undefined, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.labelRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }], children: "4. SELECT DIVISION" }), selectedDivision && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                        styles.selectedInlineText,
                                                                        { color: theme.textSecondary },
                                                                    ], children: selectedDivision.id === 'OTHER' && customDivisionName.trim()
                                                                        ? customDivisionName
                                                                        : selectedDivision.name }))] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.chipsRow, children: divisions.map((d) => {
                                                                const isSelected = selectedDivision?.id === d.id;
                                                                return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => setSelectedDivision(d), style: [
                                                                        styles.chipPill,
                                                                        {
                                                                            backgroundColor: isSelected
                                                                                ? theme.bgPillSelected
                                                                                : theme.bgGlass,
                                                                            borderColor: isSelected
                                                                                ? theme.cyanBorderActive
                                                                                : theme.borderMuted,
                                                                        },
                                                                        react_native_1.Platform.select({
                                                                            web: {
                                                                                cursor: 'pointer',
                                                                                boxShadow: isSelected
                                                                                    ? theme.shadowPillSelected
                                                                                    : 'none',
                                                                            },
                                                                        }),
                                                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                            styles.chipText,
                                                                            {
                                                                                color: isSelected
                                                                                    ? theme.cyan
                                                                                    : theme.textSecondary,
                                                                            },
                                                                            isSelected && { fontWeight: '800' },
                                                                        ], children: d.name }) }, d.id));
                                                            }) }), selectedDivision?.id === 'OTHER' && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { marginTop: 12 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "ENTER DIVISION NAME" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: customDivisionName, onChangeText: setCustomDivisionName, placeholder: "e.g. Section A", iconName: "grid-outline", autoCapitalize: "words" })] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.labelRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }], children: "5. SELECT PRACTICAL BATCH" }), selectedSubdivision && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                        styles.selectedInlineText,
                                                                        { color: theme.textSecondary },
                                                                    ], children: selectedSubdivision.id === 'OTHER' && customSubdivisionName.trim()
                                                                        ? customSubdivisionName
                                                                        : `Batch ${selectedSubdivision.name}` }))] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.chipsRow, children: subdivisions.map((s) => {
                                                                const isSelected = selectedSubdivision?.id === s.id;
                                                                return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => setSelectedSubdivision(s), style: [
                                                                        styles.chipPill,
                                                                        {
                                                                            backgroundColor: isSelected
                                                                                ? theme.bgPillSelected
                                                                                : theme.bgGlass,
                                                                            borderColor: isSelected
                                                                                ? theme.cyanBorderActive
                                                                                : theme.borderMuted,
                                                                        },
                                                                        react_native_1.Platform.select({
                                                                            web: {
                                                                                cursor: 'pointer',
                                                                                boxShadow: isSelected
                                                                                    ? theme.shadowPillSelected
                                                                                    : 'none',
                                                                            },
                                                                        }),
                                                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                            styles.chipText,
                                                                            {
                                                                                color: isSelected
                                                                                    ? theme.cyan
                                                                                    : theme.textSecondary,
                                                                            },
                                                                            isSelected && { fontWeight: '800' },
                                                                        ], children: s.id === 'OTHER' ? 'Other' : `Batch ${s.name}` }) }, s.id));
                                                            }) }), selectedSubdivision?.id === 'OTHER' && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { marginTop: 12 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.cyan }], children: "ENTER PRACTICAL BATCH NAME" }), (0, jsx_runtime_1.jsx)(GlassInput_1.GlassInput, { value: customSubdivisionName, onChangeText: setCustomSubdivisionName, placeholder: "e.g. Batch A1", iconName: "people-outline", autoCapitalize: "words" })] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                        styles.summaryBox,
                                                        {
                                                            backgroundColor: theme.bgPillAction,
                                                            borderColor: theme.cyanBorder,
                                                        },
                                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "school-outline", size: 18, color: theme.cyan }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [
                                                                styles.summaryBoxText,
                                                                { color: theme.textPrimary },
                                                            ], children: [previewBranch, " \u2022 ", previewDiv, " \u2022 ", previewBatch] })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: { marginTop: 18 }, children: loading ? ((0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { color: theme.cyan, size: "large" })) : ((0, jsx_runtime_1.jsx)(GlassButton_1.GlassButton, { title: isUpdatingActiveSession
                                                            ? 'UPDATE & VIEW TIMETABLE'
                                                            : 'SAVE & VIEW TIMETABLE', onPress: handleRegister, iconName: "sparkles-outline" })) })] })] }) }))] }) }) })] }));
}
const styles = react_native_1.StyleSheet.create({
    safeArea: {
        flex: 1,
        width: '100%',
    },
    keyboardAvoid: {
        flex: 1,
        width: '100%',
    },
    scroll: {
        flex: 1,
        width: '100%',
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: react_native_1.Platform.OS === 'android' ? 36 : 20,
        paddingBottom: 78,
        alignItems: 'center',
        width: '100%',
    },
    scrollContentDesktop: {
        paddingHorizontal: 28,
        paddingTop: 32,
    },
    innerContainer: {
        width: '100%',
    },
    topUtilityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    backPill: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    topEyebrow: {
        fontSize: 10.5,
        fontWeight: '800',
        letterSpacing: 2,
    },
    topTitle: {
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: 0.3,
    },
    tabContainer: {
        flexDirection: 'row',
        borderRadius: 999,
        padding: 5,
        marginBottom: 16,
        borderWidth: 1.2,
    },
    tabButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 999,
    },
    tabText: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1,
    },
    tabTextActive: {
        fontWeight: '900',
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1.2,
        borderRadius: 14,
        padding: 12,
        marginBottom: 16,
    },
    errorText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
    },
    card: {
        width: '100%',
        padding: 22,
    },
    desktopGrid: {
        flexDirection: 'row',
        gap: 28,
        alignItems: 'flex-start',
    },
    desktopCol: {
        flex: 1,
        minWidth: 0,
    },
    fieldGroup: {
        marginBottom: 18,
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    fieldLabel: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1.3,
        marginBottom: 8,
    },
    selectedInlineText: {
        fontSize: 11.5,
        fontWeight: '700',
    },
    branchGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    branchCard: {
        width: '31%',
        flexGrow: 1,
        borderWidth: 1.4,
        borderRadius: 16,
        paddingVertical: 12,
        paddingHorizontal: 6,
        alignItems: 'center',
        position: 'relative',
    },
    branchEmoji: {
        fontSize: 20,
        marginBottom: 4,
    },
    branchCode: {
        fontSize: 13.5,
        fontWeight: '900',
        letterSpacing: 0.8,
    },
    branchName: {
        fontSize: 9.5,
        fontWeight: '600',
        marginTop: 2,
        textAlign: 'center',
    },
    branchCheckDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chipPill: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 13,
        borderWidth: 1.4,
    },
    chipText: {
        fontSize: 13,
        fontWeight: '700',
    },
    summaryBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1.2,
        borderRadius: 16,
        padding: 13,
        marginTop: 6,
    },
    summaryBoxText: {
        fontSize: 13,
        fontWeight: '700',
        flex: 1,
    },
});
