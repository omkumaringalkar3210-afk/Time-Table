"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreviousAttendanceModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
const PreviousAttendanceModal = ({ visible, subject, onClose, onSaved, }) => {
    const { theme } = (0, theme_context_1.useTheme)();
    const [conductedText, setConductedText] = (0, react_1.useState)('');
    const [attendedText, setAttendedText] = (0, react_1.useState)('');
    const [error, setError] = (0, react_1.useState)(null);
    const [isSaving, setIsSaving] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (subject) {
            setConductedText(subject.previousConducted > 0 ? String(subject.previousConducted) : '');
            setAttendedText(subject.previousAttended > 0 ? String(subject.previousAttended) : '');
            setError(null);
        }
    }, [subject, visible]);
    if (!subject)
        return null;
    const handleSave = async () => {
        setError(null);
        const conducted = conductedText.trim() === '' ? 0 : parseInt(conductedText.trim(), 10);
        const attended = attendedText.trim() === '' ? 0 : parseInt(attendedText.trim(), 10);
        if (isNaN(conducted) || conducted < 0) {
            setError('Total conducted classes must be a positive number');
            return;
        }
        if (isNaN(attended) || attended < 0) {
            setError('Attended classes must be a positive number');
            return;
        }
        if (attended > conducted) {
            setError('Attended classes cannot exceed total conducted classes');
            return;
        }
        try {
            setIsSaving(true);
            const res = await (0, attendance_service_1.importPreviousAttendance)(subject.id, conducted, attended);
            if (res.success) {
                onSaved();
                onClose();
            }
            else {
                setError(res.error || 'Failed to save');
            }
        }
        catch (e) {
            setError(e?.message || 'Unexpected error occurred');
        }
        finally {
            setIsSaving(false);
        }
    };
    const handleClear = async () => {
        try {
            setIsSaving(true);
            await (0, attendance_service_1.importPreviousAttendance)(subject.id, 0, 0);
            onSaved();
            onClose();
        }
        catch (e) {
            setError(e?.message || 'Failed to clear');
        }
        finally {
            setIsSaving(false);
        }
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: visible, transparent: true, animationType: "fade", onRequestClose: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.TouchableWithoutFeedback, { onPress: react_native_1.Keyboard.dismiss, children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.overlay,
                    { backgroundColor: theme.bgModalOverlay },
                    react_native_1.Platform.select({
                        web: {
                            backdropFilter: 'blur(10px)',
                            WebkitBackdropFilter: 'blur(10px)',
                        },
                    }),
                ], children: (0, jsx_runtime_1.jsx)(react_native_1.KeyboardAvoidingView, { behavior: react_native_1.Platform.OS === 'ios' ? 'padding' : undefined, style: styles.modalContainer, children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.card,
                            {
                                backgroundColor: theme.bgModalCard,
                                borderColor: theme.cyanBorder,
                            },
                            react_native_1.Platform.select({
                                web: { boxShadow: theme.shadowLiveCard },
                            }),
                        ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.header, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerLeft, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "cloud-upload", size: 20, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: "Past Attendance Totals" })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: onClose, style: [
                                            styles.closeBtn,
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close", size: 20, color: theme.textSecondary }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.subjectBox,
                                    {
                                        backgroundColor: theme.bgGlass,
                                        borderColor: theme.borderMuted,
                                    },
                                ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subjectType, { color: theme.cyan }], children: subject.classType.toUpperCase() }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subjectName, { color: theme.textPrimary }], children: subject.subjectName })] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.helpText, { color: theme.textSecondary }], children: "If you already had classes before using this app, enter your historical totals below. These will be factored into all semester calculations." }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: "Total Conducted Classes So Far" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                            styles.input,
                                            {
                                                backgroundColor: theme.bgInput,
                                                borderColor: theme.borderMuted,
                                                color: theme.textPrimary,
                                            },
                                            react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                        ], keyboardType: "number-pad", value: conductedText, onChangeText: (t) => {
                                            setConductedText(t);
                                            setError(null);
                                        }, placeholder: "e.g. 14", placeholderTextColor: theme.textDim })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: "Classes You Attended" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                            styles.input,
                                            {
                                                backgroundColor: theme.bgInput,
                                                borderColor: theme.borderMuted,
                                                color: theme.textPrimary,
                                            },
                                            react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                        ], keyboardType: "number-pad", value: attendedText, onChangeText: (t) => {
                                            setAttendedText(t);
                                            setError(null);
                                        }, placeholder: "e.g. 12", placeholderTextColor: theme.textDim })] }), Boolean(error) && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.errorBox, { backgroundColor: theme.roseDim }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "alert-circle", size: 16, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.errorText, { color: theme.rose }], children: error })] })), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.buttonRow, children: [subject.previousConducted > 0 && ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                            styles.clearBtn,
                                            {
                                                borderColor: `${theme.rose}55`,
                                                backgroundColor: theme.roseDim,
                                            },
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        ], onPress: handleClear, disabled: isSaving, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.clearBtnText, { color: theme.rose }], children: "Clear Totals" }) })), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                            styles.saveBtn,
                                            { backgroundColor: theme.cyan },
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            isSaving && { opacity: 0.6 },
                                        ], onPress: handleSave, disabled: isSaving, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.saveBtnText, { color: theme.textOnAccent }], children: isSaving ? 'Saving...' : 'Save Totals' }) })] })] }) }) }) }) }));
};
exports.PreviousAttendanceModal = PreviousAttendanceModal;
const styles = react_native_1.StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 420,
    },
    card: {
        borderRadius: 22,
        borderWidth: 1.4,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
    },
    closeBtn: {
        padding: 4,
    },
    subjectBox: {
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
    },
    subjectType: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    subjectName: {
        fontSize: 15,
        fontWeight: '700',
    },
    helpText: {
        fontSize: 12,
        lineHeight: 17,
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 6,
    },
    input: {
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 16,
        fontWeight: '600',
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 10,
        borderRadius: 10,
        marginBottom: 14,
    },
    errorText: {
        fontSize: 12,
        fontWeight: '600',
        flex: 1,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 6,
    },
    clearBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 999,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    clearBtnText: {
        fontSize: 13,
        fontWeight: '700',
    },
    saveBtn: {
        flex: 2,
        paddingVertical: 12,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveBtnText: {
        fontSize: 14,
        fontWeight: '800',
    },
});
