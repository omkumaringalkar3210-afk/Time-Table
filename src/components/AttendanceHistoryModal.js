"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceHistoryModal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const attendance_service_1 = require("@/services/attendance-service");
const theme_context_1 = require("@/theme/theme-context");
const AttendanceHistoryModal = ({ visible, subject, onClose, onDataChanged, }) => {
    const { theme } = (0, theme_context_1.useTheme)();
    const [records, setRecords] = (0, react_1.useState)([]);
    const loadRecords = async () => {
        if (!subject)
            return;
        try {
            const store = await (0, attendance_service_1.getAttendanceStore)();
            const recs = (0, attendance_service_1.getSubjectRecords)(store, subject.id);
            setRecords(recs);
        }
        catch (e) {
            console.warn('Failed to load subject records:', e);
        }
    };
    (0, react_1.useEffect)(() => {
        if (visible && subject) {
            loadRecords();
        }
    }, [visible, subject]);
    if (!subject)
        return null;
    const handleUpdateStatus = async (record, newStatus) => {
        try {
            await (0, attendance_service_1.markAttendance)({
                subjectId: record.subjectId,
                date: record.date,
                dayNum: record.dayNum,
                slotTime: record.slotTime,
                status: newStatus,
                isManualHistory: record.isManualHistory,
            });
            await loadRecords();
            onDataChanged();
        }
        catch (e) {
            console.warn('Failed to update record:', e);
        }
    };
    const handleDeleteRecord = async (recordId) => {
        const doDelete = async () => {
            try {
                const store = await (0, attendance_service_1.getAttendanceStore)();
                store.records = store.records.filter((r) => r.id !== recordId);
                await (0, attendance_service_1.saveAttendanceStore)(store);
                await loadRecords();
                onDataChanged();
            }
            catch (e) {
                console.warn('Failed to delete record:', e);
            }
        };
        if (react_native_1.Platform.OS === 'web') {
            if (window.confirm('Delete this attendance record?')) {
                await doDelete();
            }
        }
        else {
            react_native_1.Alert.alert('Delete Record', 'Are you sure you want to delete this attendance log?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: doDelete },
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
                    styles.modalCard,
                    {
                        backgroundColor: theme.bgModalCard,
                        borderColor: theme.cyanBorder,
                    },
                    react_native_1.Platform.select({
                        web: { boxShadow: theme.shadowLiveCard },
                    }),
                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.header, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerLeft, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "time", size: 20, color: theme.cyan }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: "Attendance History" }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.subTitle, { color: theme.textSecondary }], numberOfLines: 1, children: [subject.subjectName, " (", subject.classType.toUpperCase(), ")"] })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: onClose, style: [
                                    styles.closeBtn,
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close", size: 22, color: theme.textSecondary }) })] }), subject.previousConducted > 0 && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                            styles.historyNotice,
                            {
                                backgroundColor: theme.cyanDim,
                                borderColor: theme.cyanBorder,
                            },
                        ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "information-circle", size: 16, color: theme.cyan }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.historyNoticeText, { color: theme.cyan }], children: ["Historical import: ", subject.previousAttended, " attended /", ' ', subject.previousConducted, " conducted"] })] })), (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scrollList, contentContainerStyle: styles.scrollContent, children: records.length === 0 ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.emptyContainer, children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "calendar-outline", size: 38, color: theme.textMuted }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptyTitle, { color: theme.textSecondary }], children: "No individual logs yet" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.emptySubtitle, { color: theme.textMuted }], children: "Attendance marked from the daily tracker will appear here." })] })) : (records.map((record) => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                styles.recordItem,
                                {
                                    backgroundColor: theme.bgGlass,
                                    borderColor: theme.borderMuted,
                                },
                            ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.recordLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.recordDate, { color: theme.textPrimary }], children: record.date }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.recordSlot, { color: theme.textMuted }], children: record.slotTime })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.statusButtons, children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.statusToggleBtn,
                                                {
                                                    borderColor: theme.borderMuted,
                                                    backgroundColor: theme.bgCard,
                                                },
                                                record.status === 'present' && {
                                                    backgroundColor: theme.emerald,
                                                    borderColor: theme.emerald,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => handleUpdateStatus(record, 'present'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.statusToggleText,
                                                    { color: theme.textSecondary },
                                                    record.status === 'present' && {
                                                        color: theme.textOnAccent,
                                                        fontWeight: '800',
                                                    },
                                                ], children: "P" }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.statusToggleBtn,
                                                {
                                                    borderColor: theme.borderMuted,
                                                    backgroundColor: theme.bgCard,
                                                },
                                                record.status === 'absent' && {
                                                    backgroundColor: theme.rose,
                                                    borderColor: theme.rose,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => handleUpdateStatus(record, 'absent'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.statusToggleText,
                                                    { color: theme.textSecondary },
                                                    record.status === 'absent' && {
                                                        color: '#FFFFFF',
                                                        fontWeight: '800',
                                                    },
                                                ], children: "A" }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.statusToggleBtn,
                                                {
                                                    borderColor: theme.borderMuted,
                                                    backgroundColor: theme.bgCard,
                                                },
                                                record.status === 'cancelled' && {
                                                    backgroundColor: theme.amber,
                                                    borderColor: theme.amber,
                                                },
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => handleUpdateStatus(record, 'cancelled'), children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.statusToggleText,
                                                    { color: theme.textSecondary },
                                                    record.status === 'cancelled' && {
                                                        color: theme.textOnAccent,
                                                        fontWeight: '800',
                                                    },
                                                ], children: "C" }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                                styles.deleteBtn,
                                                react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                            ], onPress: () => handleDeleteRecord(record.id), children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "trash-outline", size: 16, color: theme.rose }) })] })] }, record.id)))) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                            styles.doneBtn,
                            {
                                backgroundColor: theme.bgGlass,
                                borderColor: theme.borderMuted,
                            },
                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                        ], onPress: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.doneBtnText, { color: theme.textPrimary }], children: "Close History" }) })] }) }) }));
};
exports.AttendanceHistoryModal = AttendanceHistoryModal;
const styles = react_native_1.StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    modalCard: {
        width: '100%',
        maxWidth: 460,
        maxHeight: '80%',
        borderRadius: 22,
        borderWidth: 1.4,
        padding: 18,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
    },
    subTitle: {
        fontSize: 12,
        maxWidth: 240,
    },
    closeBtn: {
        padding: 4,
    },
    historyNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginBottom: 10,
    },
    historyNoticeText: {
        fontSize: 11,
        fontWeight: '600',
        flex: 1,
    },
    scrollList: {
        flexGrow: 0,
        marginVertical: 4,
    },
    scrollContent: {
        paddingVertical: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 32,
        gap: 8,
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    emptySubtitle: {
        fontSize: 12,
        textAlign: 'center',
    },
    recordItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 6,
    },
    recordLeft: {
        flex: 1,
    },
    recordDate: {
        fontSize: 13,
        fontWeight: '700',
    },
    recordSlot: {
        fontSize: 11,
        marginTop: 2,
    },
    statusButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statusToggleBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusToggleText: {
        fontSize: 12,
        fontWeight: '700',
    },
    deleteBtn: {
        padding: 6,
        marginLeft: 4,
    },
    doneBtn: {
        borderWidth: 1,
        paddingVertical: 12,
        borderRadius: 999,
        alignItems: 'center',
        marginTop: 10,
    },
    doneBtnText: {
        fontSize: 14,
        fontWeight: '700',
    },
});
