"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EditSlotModal = EditSlotModal;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const custom_timetable_service_1 = require("@/services/custom-timetable-service");
const glass_theme_1 = require("@/theme/glass-theme");
const theme_context_1 = require("@/theme/theme-context");
const ConfirmModal_1 = require("@/components/ConfirmModal");
const TIME_PRESETS = [
    { label: '08:30 – 09:30 AM', start: '08:30 AM', end: '09:30 AM' },
    { label: '09:30 – 10:30 AM', start: '09:30 AM', end: '10:30 AM' },
    { label: '10:45 – 11:45 AM', start: '10:45 AM', end: '11:45 AM' },
    { label: '11:45 – 12:45 PM', start: '11:45 AM', end: '12:45 PM' },
    { label: '08:30 – 10:30 AM (2 hr)', start: '08:30 AM', end: '10:30 AM' },
    { label: '10:45 – 12:45 PM (2 hr)', start: '10:45 AM', end: '12:45 PM' },
    { label: '01:30 – 02:30 PM', start: '01:30 PM', end: '02:30 PM' },
    { label: '02:30 – 03:30 PM', start: '02:30 PM', end: '03:30 PM' },
    { label: '01:30 – 03:30 PM (2 hr)', start: '01:30 PM', end: '03:30 PM' },
];
function EditSlotModal({ visible, dayLabel, slotIndex, initialSlot, isNewSlot = false, onSave, onRevert, onDelete, onClose, }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const { width } = (0, react_native_1.useWindowDimensions)();
    const isDesktop = width >= 768;
    const [subject, setSubject] = (0, react_1.useState)('');
    const [classType, setClassType] = (0, react_1.useState)('lecture');
    const [startTime, setStartTime] = (0, react_1.useState)('08:30 AM');
    const [endTime, setEndTime] = (0, react_1.useState)('09:30 AM');
    const [room, setRoom] = (0, react_1.useState)('');
    const [teacher, setTeacher] = (0, react_1.useState)('');
    const [showSaveConfirm, setShowSaveConfirm] = (0, react_1.useState)(false);
    const [showRevertConfirm, setShowRevertConfirm] = (0, react_1.useState)(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (initialSlot) {
            setSubject(initialSlot.subject || '');
            setClassType(initialSlot.type === 'lab' ? 'lab' : 'lecture');
            setStartTime(initialSlot.startTime || '08:30 AM');
            setEndTime(initialSlot.endTime || '09:30 AM');
            setRoom(initialSlot.room === '-' ? '' : initialSlot.room || '');
            setTeacher(initialSlot.teacher === '-' ? '' : initialSlot.teacher || '');
        }
        else {
            setSubject('');
            setClassType('lecture');
            setStartTime('08:30 AM');
            setEndTime('09:30 AM');
            setRoom('');
            setTeacher('');
        }
    }, [initialSlot, visible]);
    if (!visible)
        return null;
    const handleApplyPreset = (preset) => {
        setStartTime(preset.start);
        setEndTime(preset.end);
    };
    const handleTriggerSave = () => {
        if (!subject.trim()) {
            alert('Please enter a subject name.');
            return;
        }
        setShowSaveConfirm(true);
    };
    const handleConfirmedSave = () => {
        setShowSaveConfirm(false);
        const updated = (0, custom_timetable_service_1.buildCustomSlotEntry)({
            subject,
            type: classType,
            startTime,
            endTime,
            room,
            teacher,
        });
        onSave(updated);
    };
    const handleConfirmedRevert = () => {
        setShowRevertConfirm(false);
        onRevert?.();
    };
    const handleConfirmedDelete = () => {
        setShowDeleteConfirm(false);
        onDelete?.();
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { transparent: true, visible: visible, animationType: isDesktop ? 'fade' : 'slide', onRequestClose: onClose, children: (0, jsx_runtime_1.jsxs)(react_native_1.KeyboardAvoidingView, { behavior: react_native_1.Platform.OS === 'ios' ? 'padding' : undefined, style: [styles.backdrop, isDesktop && styles.backdropDesktop], children: [(0, jsx_runtime_1.jsx)(react_native_1.Pressable, { style: [
                        styles.backdropOverlay,
                        { backgroundColor: theme.bgModalOverlay },
                        react_native_1.Platform.select({
                            web: {
                                backdropFilter: 'blur(10px)',
                                WebkitBackdropFilter: 'blur(10px)',
                            },
                        }),
                    ], onPress: onClose }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                        styles.sheetContainer,
                        isDesktop && styles.sheetContainerDesktop,
                        {
                            backgroundColor: theme.bgModalCard,
                            borderColor: theme.cyanBorder,
                        },
                        react_native_1.Platform.select({
                            web: {
                                boxShadow: theme.shadowLiveCard,
                            },
                            default: glass_theme_1.GlassShadows.cardSoft,
                        }),
                    ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.headerBar, { borderBottomColor: theme.borderMuted }], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerSuperText, { color: theme.cyan }], children: isNewSlot ? 'ADD CLASS' : `EDITING ${dayLabel.toUpperCase()}` }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerTitle, { color: theme.textPrimary }], children: isNewSlot
                                                ? 'New Timetable Session'
                                                : `Session #${slotIndex + 1}: ${subject || 'Class'}` })] }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onClose, hitSlop: 10, style: ({ pressed }) => [
                                        styles.closeBtn,
                                        { backgroundColor: theme.bgGlass },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.6 },
                                    ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close", size: 20, color: theme.textSecondary }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.formScroll, contentContainerStyle: styles.formContent, showsVerticalScrollIndicator: false, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "book-outline", size: 13, color: theme.cyan }), " SUBJECT / COURSE NAME"] }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                styles.textInput,
                                                {
                                                    backgroundColor: theme.bgInput,
                                                    borderColor: theme.borderMuted,
                                                    color: theme.textPrimary,
                                                },
                                                react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                            ], value: subject, onChangeText: setSubject, placeholder: "e.g. CAL, ICPDS, PHYSICS", placeholderTextColor: theme.textDim, autoCapitalize: "characters" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "layers-outline", size: 13, color: theme.cyan }), " CLASS TYPE"] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.typeSelectorRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setClassType('lecture'), style: [
                                                        styles.typeCard,
                                                        {
                                                            backgroundColor: theme.bgGlass,
                                                            borderColor: theme.borderMuted,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        classType === 'lecture' && {
                                                            borderColor: theme.cyan,
                                                            backgroundColor: theme.cyanDim,
                                                        },
                                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "school-outline", size: 20, color: classType === 'lecture' ? theme.cyan : theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.typeCardText,
                                                                {
                                                                    color: classType === 'lecture'
                                                                        ? theme.cyan
                                                                        : theme.textSecondary,
                                                                },
                                                                classType === 'lecture' && { fontWeight: '800' },
                                                            ], children: "Classroom" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.typeCardSub, { color: theme.textMuted }], children: "Theory / Lecture" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setClassType('lab'), style: [
                                                        styles.typeCard,
                                                        {
                                                            backgroundColor: theme.bgGlass,
                                                            borderColor: theme.borderMuted,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                        classType === 'lab' && {
                                                            borderColor: theme.emerald,
                                                            backgroundColor: theme.emeraldDim,
                                                        },
                                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "flask-outline", size: 20, color: classType === 'lab' ? theme.emerald : theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                                styles.typeCardText,
                                                                {
                                                                    color: classType === 'lab'
                                                                        ? theme.emerald
                                                                        : theme.textSecondary,
                                                                },
                                                                classType === 'lab' && { fontWeight: '800' },
                                                            ], children: "Lab" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.typeCardSub, { color: theme.textMuted }], children: "Practical / Hands-on" })] })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "time-outline", size: 13, color: theme.cyan }), " TIMING (START & END)"] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.timeInputsRow, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subLabel, { color: theme.textMuted }], children: "Starts" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                                styles.timeInput,
                                                                {
                                                                    backgroundColor: theme.bgInput,
                                                                    borderColor: theme.borderMuted,
                                                                    color: theme.textPrimary,
                                                                },
                                                                react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                                            ], value: startTime, onChangeText: setStartTime, placeholder: "08:30 AM", placeholderTextColor: theme.textDim, autoCapitalize: "characters" })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.timeSeparator, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: { color: theme.textMuted, fontSize: 16 }, children: "\u2014" }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subLabel, { color: theme.textMuted }], children: "Ends" }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                                styles.timeInput,
                                                                {
                                                                    backgroundColor: theme.bgInput,
                                                                    borderColor: theme.borderMuted,
                                                                    color: theme.textPrimary,
                                                                },
                                                                react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                                            ], value: endTime, onChangeText: setEndTime, placeholder: "09:30 AM", placeholderTextColor: theme.textDim, autoCapitalize: "characters" })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.subLabel,
                                                { marginTop: 10, marginBottom: 6, color: theme.textMuted },
                                            ], children: "Quick Time Presets:" }), (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: styles.presetsTrack, children: TIME_PRESETS.map((p, idx) => {
                                                const isCurrent = startTime === p.start && endTime === p.end;
                                                return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: () => handleApplyPreset(p), style: [
                                                        styles.presetChip,
                                                        {
                                                            backgroundColor: isCurrent
                                                                ? theme.bgPillSelected
                                                                : theme.bgGlass,
                                                            borderColor: isCurrent
                                                                ? theme.cyanBorderActive
                                                                : theme.borderMuted,
                                                        },
                                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                            styles.presetText,
                                                            {
                                                                color: isCurrent ? theme.cyan : theme.textSecondary,
                                                            },
                                                            isCurrent && { fontWeight: '700' },
                                                        ], children: p.label }) }, idx));
                                            }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "location-outline", size: 13, color: theme.cyan }), " ROOM NUMBER / VENUE"] }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                styles.textInput,
                                                {
                                                    backgroundColor: theme.bgInput,
                                                    borderColor: theme.borderMuted,
                                                    color: theme.textPrimary,
                                                },
                                                react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                            ], value: room, onChangeText: setRoom, placeholder: "e.g. B-304, B-216, CAD Lab", placeholderTextColor: theme.textDim, autoCapitalize: "characters" })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputGroup, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.label, { color: theme.textSecondary }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "person-outline", size: 13, color: theme.cyan }), " FACULTY / TEACHER NAME"] }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                                styles.textInput,
                                                {
                                                    backgroundColor: theme.bgInput,
                                                    borderColor: theme.borderMuted,
                                                    color: theme.textPrimary,
                                                },
                                                react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                            ], value: teacher, onChangeText: setTeacher, placeholder: "e.g. Ms. Kavita Borhade, Dr. Amol Patil", placeholderTextColor: theme.textDim })] }), !isNewSlot && onRevert && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowRevertConfirm(true), style: ({ pressed }) => [
                                        styles.revertBtn,
                                        {
                                            backgroundColor: theme.amberDim,
                                            borderColor: isDark
                                                ? 'rgba(251, 191, 36, 0.35)'
                                                : 'rgba(217, 119, 6, 0.35)',
                                        },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.7 },
                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "refresh-outline", size: 16, color: theme.amber }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.revertBtnText, { color: theme.amber }], children: "Reset This Class to Original" })] })), !isNewSlot && onDelete && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowDeleteConfirm(true), style: ({ pressed }) => [
                                        styles.deleteBtn,
                                        {
                                            backgroundColor: theme.roseDim,
                                            borderColor: isDark
                                                ? 'rgba(251, 113, 133, 0.35)'
                                                : 'rgba(225, 29, 72, 0.3)',
                                        },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.7 },
                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "trash-outline", size: 16, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.deleteBtnText, { color: theme.rose }], children: "Remove This Class From Schedule" })] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.footerRow, { borderTopColor: theme.borderMuted }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onClose, style: ({ pressed }) => [
                                        styles.footerCancelBtn,
                                        {
                                            backgroundColor: theme.bgGlass,
                                            borderColor: theme.borderMuted,
                                        },
                                        react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        pressed && { opacity: 0.75 },
                                    ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.footerCancelText, { color: theme.textSecondary }], children: "Cancel" }) }), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: handleTriggerSave, style: ({ pressed }) => [
                                        styles.footerSaveBtn,
                                        { backgroundColor: theme.cyan },
                                        react_native_1.Platform.select({
                                            web: {
                                                cursor: 'pointer',
                                                boxShadow: isDark
                                                    ? '0 0 20px rgba(44, 230, 250, 0.4)'
                                                    : '0 6px 16px rgba(22, 168, 184, 0.25)',
                                            },
                                            default: glass_theme_1.GlassShadows.cyanGlow,
                                        }),
                                        pressed && { opacity: 0.85 },
                                    ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark-circle-outline", size: 18, color: theme.textOnAccent }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.footerSaveText, { color: theme.textOnAccent }], children: "Save Changes" })] })] })] }), (0, jsx_runtime_1.jsx)(ConfirmModal_1.ConfirmModal, { visible: showSaveConfirm, title: "Save Changes?", message: "Are you sure you want to change this timetable session? Your schedule and widgets will be updated.", confirmLabel: "Yes, Update", cancelLabel: "Keep Editing", iconName: "help-circle-outline", onConfirm: handleConfirmedSave, onCancel: () => setShowSaveConfirm(false) }), (0, jsx_runtime_1.jsx)(ConfirmModal_1.ConfirmModal, { visible: showRevertConfirm, title: "Reset This Class?", message: "Are you sure you want to undo your edits for this class and restore the default college schedule?", confirmLabel: "Yes, Reset", confirmVariant: "danger", iconName: "arrow-undo-outline", onConfirm: handleConfirmedRevert, onCancel: () => setShowRevertConfirm(false) }), (0, jsx_runtime_1.jsx)(ConfirmModal_1.ConfirmModal, { visible: showDeleteConfirm, title: "Remove Class?", message: "Are you sure you want to remove this class from today's schedule?", confirmLabel: "Yes, Remove", confirmVariant: "danger", iconName: "trash-outline", onConfirm: handleConfirmedDelete, onCancel: () => setShowDeleteConfirm(false) })] }) }));
}
const styles = react_native_1.StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    backdropDesktop: {
        justifyContent: 'center',
        padding: 24,
    },
    backdropOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    sheetContainer: {
        width: '100%',
        maxWidth: 560,
        maxHeight: '90%',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderWidth: 1.5,
        borderBottomWidth: 0,
        paddingBottom: react_native_1.Platform.OS === 'ios' ? 34 : 20,
    },
    sheetContainerDesktop: {
        borderRadius: 28,
        borderBottomWidth: 1.5,
        maxHeight: '85%',
    },
    headerBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 14,
        borderBottomWidth: 1,
    },
    headerSuperText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.2,
        marginBottom: 2,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    formScroll: {
        maxHeight: 460,
    },
    formContent: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    inputGroup: {
        marginBottom: 18,
    },
    label: {
        fontSize: 11.5,
        fontWeight: '800',
        letterSpacing: 0.6,
        marginBottom: 8,
    },
    subLabel: {
        fontSize: 11,
        marginBottom: 4,
    },
    textInput: {
        borderWidth: 1.2,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        fontWeight: '600',
    },
    typeSelectorRow: {
        flexDirection: 'row',
        gap: 12,
    },
    typeCard: {
        flex: 1,
        borderWidth: 1.4,
        borderRadius: 16,
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignItems: 'center',
    },
    typeCardText: {
        fontSize: 14,
        fontWeight: '700',
        marginTop: 6,
    },
    typeCardSub: {
        fontSize: 10,
        marginTop: 2,
    },
    timeInputsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeInput: {
        borderWidth: 1.2,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 13,
        fontWeight: '700',
        textAlign: 'center',
    },
    timeSeparator: {
        paddingHorizontal: 10,
        paddingTop: 16,
    },
    presetsTrack: {
        gap: 8,
        paddingVertical: 4,
    },
    presetChip: {
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    presetText: {
        fontSize: 11,
        fontWeight: '600',
    },
    revertBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 11,
        marginTop: 6,
        marginBottom: 8,
    },
    revertBtnText: {
        fontSize: 13,
        fontWeight: '700',
    },
    deleteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 11,
        marginTop: 4,
        marginBottom: 12,
    },
    deleteBtnText: {
        fontSize: 13,
        fontWeight: '700',
    },
    footerRow: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 20,
        paddingTop: 14,
        borderTopWidth: 1,
    },
    footerCancelBtn: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 999,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerCancelText: {
        fontSize: 14,
        fontWeight: '700',
    },
    footerSaveBtn: {
        flex: 1.6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 13,
        borderRadius: 999,
    },
    footerSaveText: {
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 0.4,
    },
});
