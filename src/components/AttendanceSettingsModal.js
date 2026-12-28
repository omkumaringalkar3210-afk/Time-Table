"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceSettingsModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
const AttendanceSettingsModal = ({ visible, onClose, onSettingsChanged, }) => {
    const { theme } = (0, theme_context_1.useTheme)();
    const [store, setStore] = (0, react_1.useState)(null);
    const [lectureTarget, setLectureTarget] = (0, react_1.useState)('75');
    const [labTarget, setLabTarget] = (0, react_1.useState)('100');
    const [newSubjectName, setNewSubjectName] = (0, react_1.useState)('');
    const [newSubjectType, setNewSubjectType] = (0, react_1.useState)('lecture');
    const [showAddForm, setShowAddForm] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const loadData = async () => {
        try {
            const s = await (0, attendance_service_1.getAttendanceStore)();
            setStore({ ...s });
            setLectureTarget(String(s.lectureTarget ?? 75));
            setLabTarget(String(s.labTarget ?? 100));
            setError(null);
        }
        catch (e) {
            console.warn('Failed to load store in settings:', e);
        }
    };
    (0, react_1.useEffect)(() => {
        if (visible) {
            loadData();
        }
    }, [visible]);
    if (!store)
        return null;
    const handleSaveTargets = async () => {
        const lec = parseInt(lectureTarget.trim(), 10);
        const lab = parseInt(labTarget.trim(), 10);
        if (isNaN(lec) || lec < 0 || lec > 100) {
            setError('Lecture target must be between 0% and 100%');
            return;
        }
        if (isNaN(lab) || lab < 0 || lab > 100) {
            setError('Lab target must be between 0% and 100%');
            return;
        }
        try {
            await (0, attendance_service_1.updateGlobalTargets)(lec, lab);
            onSettingsChanged();
            onClose();
        }
        catch (e) {
            setError(e?.message || 'Failed to update targets');
        }
    };
    const handleToggleTrackSubject = async (subjectId) => {
        if (!store)
            return;
        const updated = { ...store };
        const subj = updated.subjects.find((s) => s.id === subjectId);
        if (subj) {
            subj.isTracked = !subj.isTracked;
            setStore(updated);
            await (0, attendance_service_1.saveAttendanceStore)(updated);
            onSettingsChanged();
        }
    };
    const handleAddNewSubject = async () => {
        if (!newSubjectName.trim()) {
            setError('Please enter a subject name');
            return;
        }
        try {
            await (0, attendance_service_1.addManualSubject)(newSubjectName.trim(), newSubjectType);
            setNewSubjectName('');
            setShowAddForm(false);
            await loadData();
            onSettingsChanged();
        }
        catch (e) {
            setError(e?.message || 'Failed to add subject');
        }
    };
    const handleResetData = async () => {
        const doReset = async () => {
            try {
                await (0, attendance_service_1.resetAttendanceData)();
                onSettingsChanged();
                onClose();
            }
            catch (e) {
                console.warn('Failed to reset:', e);
            }
        };
        if (react_native_1.Platform.OS === 'web') {
            if (window.confirm('⚠️ WARNING: This will reset all your attendance logs and tracked subjects. Are you sure?')) {
                await doReset();
            }
        }
        else {
            react_native_1.Alert.alert('Reset Attendance Data', '⚠️ Are you sure you want to reset all tracked subjects and attendance records?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset Everything', style: 'destructive', onPress: doReset },
            ]);
        }
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: visible, transparent: true, animationType: "fade", onRequestClose: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                styles.overlay,
                { backgroundColor: theme.bgModalOverlay },
                react_native_1.Platform.select({
                    web: {
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                    },
                }),
            ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.card,
                    {
                        backgroundColor: theme.bgModalCard,
                        borderColor: theme.cyanBorder,
                    },
                    react_native_1.Platform.select({
                        web: { boxShadow: theme.shadowLiveCard },
                    }),
                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.header, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerLeft, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "settings", size: 20, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: "Attendance Settings" })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: onClose, style: [
                                    styles.closeBtn,
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close", size: 22, color: theme.textSecondary }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.scroll, showsVerticalScrollIndicator: false, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.section,
                                    {
                                        backgroundColor: theme.bgGlass,
                                        borderColor: theme.borderMuted,
                                    },
                                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.sectionHeader, { color: theme.cyan }], children: "DEFAULT TARGET CRITERIA" }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.targetRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.targetCol, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.inputLabel, { color: theme.textSecondary }], children: "Lecture Target (%)" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                            styles.targetInput,
                                                            {
                                                                backgroundColor: theme.bgInput,
                                                                borderColor: theme.borderMuted,
                                                                color: theme.textPrimary,
                                                            },
                                                            react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                                        ], keyboardType: "number-pad", value: lectureTarget, onChangeText: (t) => {
                                                            setLectureTarget(t);
                                                            setError(null);
                                                        }, placeholder: "75", placeholderTextColor: theme.textDim }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.inputHint, { color: theme.textMuted }], children: "Default: 75%" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.targetCol, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.inputLabel, { color: theme.textSecondary }], children: "Lab Target (%)" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                            styles.targetInput,
                                                            {
                                                                backgroundColor: theme.bgInput,
                                                                borderColor: theme.borderMuted,
                                                                color: theme.textPrimary,
                                                            },
                                                            react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                                        ], keyboardType: "number-pad", value: labTarget, onChangeText: (t) => {
                                                            setLabTarget(t);
                                                            setError(null);
                                                        }, placeholder: "100", placeholderTextColor: theme.textDim }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.inputHint, { color: theme.textMuted }], children: "Default: 100%" })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                            styles.saveTargetBtn,
                                            {
                                                backgroundColor: theme.bgPillAction,
                                                borderColor: theme.borderAction,
                                            },
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        ], onPress: handleSaveTargets, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.saveTargetBtnText, { color: theme.cyan }], children: "Save Target Criteria" }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.section,
                                    {
                                        backgroundColor: theme.bgGlass,
                                        borderColor: theme.borderMuted,
                                    },
                                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.sectionHeaderRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.sectionHeader,
                                                    { color: theme.cyan, marginBottom: 0 },
                                                ], children: "SEMESTER SUBJECTS" }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                    styles.addSubjectToggle,
                                                    { backgroundColor: theme.bgPillAction },
                                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                ], onPress: () => setShowAddForm(!showAddForm), children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: showAddForm ? 'close' : 'add', size: 16, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.addSubjectToggleText, { color: theme.cyan }], children: showAddForm ? 'Cancel' : 'Add Subject' })] })] }), showAddForm && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                            styles.addForm,
                                            {
                                                backgroundColor: theme.bgCard,
                                                borderColor: theme.cyanBorder,
                                            },
                                        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.inputLabel, { color: theme.textSecondary }], children: "Subject Name" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                    styles.subjectInput,
                                                    {
                                                        backgroundColor: theme.bgInput,
                                                        borderColor: theme.borderMuted,
                                                        color: theme.textPrimary,
                                                    },
                                                    react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                                ], value: newSubjectName, onChangeText: setNewSubjectName, placeholder: "e.g. DATA STRUCTURES", placeholderTextColor: theme.textDim }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.typeSelectorRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                            styles.typeBtn,
                                                            {
                                                                borderColor: theme.borderMuted,
                                                                backgroundColor: theme.bgGlass,
                                                            },
                                                            newSubjectType === 'lecture' && {
                                                                borderColor: theme.cyan,
                                                                backgroundColor: theme.cyanDim,
                                                            },
                                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        ], onPress: () => setNewSubjectType('lecture'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.typeBtnText,
                                                                {
                                                                    color: newSubjectType === 'lecture'
                                                                        ? theme.cyan
                                                                        : theme.textMuted,
                                                                },
                                                            ], children: "Lecture (75%)" }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                            styles.typeBtn,
                                                            {
                                                                borderColor: theme.borderMuted,
                                                                backgroundColor: theme.bgGlass,
                                                            },
                                                            newSubjectType === 'lab' && {
                                                                borderColor: theme.purple,
                                                                backgroundColor: theme.purpleDim,
                                                            },
                                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        ], onPress: () => setNewSubjectType('lab'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.typeBtnText,
                                                                {
                                                                    color: newSubjectType === 'lab'
                                                                        ? theme.purple
                                                                        : theme.textMuted,
                                                                },
                                                            ], children: "Lab / Practical (100%)" }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                    styles.submitAddBtn,
                                                    { backgroundColor: theme.cyan },
                                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                ], onPress: handleAddNewSubject, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.submitAddBtnText, { color: theme.textOnAccent }], children: "Add to Tracker" }) })] })), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.subjectList, children: store.subjects.map((subj) => {
                                            const isLab = subj.classType === 'lab';
                                            return ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                                    styles.subjectRow,
                                                    {
                                                        backgroundColor: theme.bgCard,
                                                        borderColor: theme.borderMuted,
                                                    },
                                                    !subj.isTracked && styles.subjectRowDisabled,
                                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                ], onPress: () => handleToggleTrackSubject(subj.id), activeOpacity: 0.7, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.subjectRowLeft, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: subj.isTracked ? 'checkbox' : 'square-outline', size: 20, color: subj.isTracked ? theme.cyan : theme.textMuted }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                            styles.subjTitle,
                                                                            {
                                                                                color: subj.isTracked
                                                                                    ? theme.textPrimary
                                                                                    : theme.textMuted,
                                                                            },
                                                                        ], numberOfLines: 1, children: subj.subjectName }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subTypeDesc, { color: theme.textMuted }], children: isLab ? 'Lab / Practical' : 'Lecture' })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                            styles.trackStatus,
                                                            {
                                                                color: subj.isTracked
                                                                    ? theme.emerald
                                                                    : theme.textMuted,
                                                            },
                                                        ], children: subj.isTracked ? 'TRACKED' : 'EXCLUDED' })] }, subj.id));
                                        }) })] }), Boolean(error) && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.errorBox, { backgroundColor: theme.roseDim }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "alert-circle", size: 16, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.errorText, { color: theme.rose }], children: error })] })), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.dangerSection,
                                    { borderTopColor: theme.borderMuted },
                                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.dangerHeader, { color: theme.rose }], children: "DANGER ZONE" }), (0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                            styles.resetBtn,
                                            {
                                                backgroundColor: theme.roseDim,
                                                borderColor: `${theme.rose}55`,
                                            },
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        ], onPress: handleResetData, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "trash-bin-outline", size: 16, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.resetBtnText, { color: theme.rose }], children: "Reset All Attendance Data" })] })] })] })] }) }) }));
};
exports.AttendanceSettingsModal = AttendanceSettingsModal;
const styles = react_native_1.StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    card: {
        width: '100%',
        maxWidth: 460,
        maxHeight: '85%',
        borderRadius: 22,
        borderWidth: 1.4,
        padding: 18,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    closeBtn: {
        padding: 4,
    },
    scroll: {
        flexGrow: 0,
    },
    section: {
        marginBottom: 16,
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
    },
    sectionHeader: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.8,
        marginBottom: 10,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    addSubjectToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 999,
    },
    addSubjectToggleText: {
        fontSize: 11,
        fontWeight: '700',
    },
    targetRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    targetCol: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 4,
    },
    targetInput: {
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 15,
        fontWeight: '700',
    },
    inputHint: {
        fontSize: 9.5,
        marginTop: 2,
    },
    saveTargetBtn: {
        borderWidth: 1.2,
        borderRadius: 999,
        paddingVertical: 10,
        alignItems: 'center',
    },
    saveTargetBtnText: {
        fontSize: 12,
        fontWeight: '800',
    },
    addForm: {
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
    },
    subjectInput: {
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 14,
        marginBottom: 8,
    },
    typeSelectorRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    typeBtn: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 6,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
    },
    typeBtnText: {
        fontSize: 11,
        fontWeight: '600',
    },
    submitAddBtn: {
        borderRadius: 999,
        paddingVertical: 9,
        alignItems: 'center',
    },
    submitAddBtnText: {
        fontSize: 12,
        fontWeight: '800',
    },
    subjectList: {
        gap: 6,
    },
    subjectRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 10,
        padding: 10,
        borderWidth: 1,
    },
    subjectRowDisabled: {
        opacity: 0.5,
    },
    subjectRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
        paddingRight: 8,
    },
    subjTitle: {
        fontSize: 13,
        fontWeight: '700',
    },
    subTypeDesc: {
        fontSize: 10,
        marginTop: 1,
    },
    trackStatus: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 8,
        borderRadius: 8,
        marginBottom: 10,
    },
    errorText: {
        fontSize: 11,
        fontWeight: '600',
        flex: 1,
    },
    dangerSection: {
        marginTop: 6,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    dangerHeader: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
        marginBottom: 8,
    },
    resetBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1,
    },
    resetBtnText: {
        fontSize: 12,
        fontWeight: '700',
    },
});
