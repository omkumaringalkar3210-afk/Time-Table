"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaturdayPdfModal = SaturdayPdfModal;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const theme_context_1 = require("@/theme/theme-context");
const glass_theme_1 = require("@/theme/glass-theme");
const saturday_pdf_service_1 = require("@/services/saturday-pdf-service");
function SaturdayPdfModal({ visible, divisionId, onClose, onApplied, }) {
    const { theme, isDark } = (0, theme_context_1.useTheme)();
    const fileInputRef = (0, react_1.useRef)(null);
    const [parsing, setParsing] = (0, react_1.useState)(false);
    const [errorMsg, setErrorMsg] = (0, react_1.useState)(null);
    const [preview, setPreview] = (0, react_1.useState)(null);
    const [showPasteMode, setShowPasteMode] = (0, react_1.useState)(false);
    const [pastedText, setPastedText] = (0, react_1.useState)('');
    const [existingSchedule, setExistingSchedule] = (0, react_1.useState)(null);
    const cleanDivision = (0, saturday_pdf_service_1.normalizeDivisionKey)(divisionId || 'M');
    (0, react_1.useEffect)(() => {
        if (visible) {
            setExistingSchedule((0, saturday_pdf_service_1.getSaturdayPdfSchedule)());
            setPreview(null);
            setErrorMsg(null);
            setShowPasteMode(react_native_1.Platform.OS !== 'web');
        }
    }, [visible]);
    if (!visible)
        return null;
    const handleFileChange = async (event) => {
        const file = event?.target?.files?.[0];
        if (!file)
            return;
        setErrorMsg(null);
        setParsing(true);
        try {
            const buffer = await file.arrayBuffer();
            const parsed = await (0, saturday_pdf_service_1.parseSaturdayPdfBuffer)(buffer, file.name);
            const divCount = Object.keys(parsed.divisions).length;
            if (divCount === 0) {
                setErrorMsg('Could not detect divisions (A–N) in this PDF. Try a text-based Special Schedule PDF or paste the schedule text below.');
                setPreview(null);
                setShowPasteMode(true);
            }
            else {
                setPreview(parsed);
            }
        }
        catch (err) {
            console.warn('PDF parse error:', err);
            setErrorMsg(err?.message ||
                'Failed to read this PDF (it may be an image scan). You can paste the schedule text below as a fallback.');
            setShowPasteMode(true);
        }
        finally {
            setParsing(false);
            if (event?.target) {
                event.target.value = '';
            }
        }
    };
    const handlePickPdf = () => {
        if (react_native_1.Platform.OS === 'web' && fileInputRef.current) {
            fileInputRef.current.click();
        }
        else {
            setShowPasteMode(true);
        }
    };
    const handleParsePasted = () => {
        setErrorMsg(null);
        if (!pastedText.trim()) {
            setErrorMsg('Please paste the Saturday Special Schedule text first.');
            return;
        }
        const parsed = (0, saturday_pdf_service_1.parseSaturdayScheduleFromPlainText)(pastedText, 'Pasted Text');
        if (Object.keys(parsed.divisions).length === 0) {
            setErrorMsg('Could not match division rows (e.g. "Time A B C ..." and "08:30-09:30 ...").');
            return;
        }
        setPreview(parsed);
    };
    const handleApply = async () => {
        if (!preview)
            return;
        await (0, saturday_pdf_service_1.saveSaturdayPdfSchedule)(preview);
        setExistingSchedule(preview);
        onApplied(preview, `Saturday Special Schedule (${preview.scheduleDate}) synced for ${Object.keys(preview.divisions).length} sections!`);
        onClose();
    };
    const handleResetToDefault = async () => {
        await (0, saturday_pdf_service_1.clearSaturdayPdfSchedule)();
        setExistingSchedule(null);
        setPreview(null);
        onApplied(null, 'Saturday restored to default built-in schedule.');
        onClose();
    };
    const activePreview = preview || existingSchedule;
    const userDivSlots = activePreview?.divisions[cleanDivision] || [];
    const allDivKeys = activePreview
        ? Object.keys(activePreview.divisions).sort()
        : [];
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: visible, transparent: true, animationType: "fade", onRequestClose: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                styles.overlay,
                { backgroundColor: theme.bgModalOverlay },
                react_native_1.Platform.select({
                    web: {
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                    },
                }),
            ], children: (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                    styles.card,
                    {
                        backgroundColor: theme.bgModalCard,
                        borderColor: theme.cyanBorder,
                    },
                    react_native_1.Platform.select({
                        web: {
                            backdropFilter: 'blur(32px) saturate(165%)',
                            WebkitBackdropFilter: 'blur(32px) saturate(165%)',
                            boxShadow: theme.shadowLiveCard,
                        },
                        default: glass_theme_1.GlassShadows.cardSoft,
                    }),
                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.header, { borderBottomColor: theme.borderMuted }], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerLeft, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.iconBadge, { backgroundColor: theme.cyanDim }], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "document-text-outline", size: 20, color: theme.cyan }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: { flex: 1 }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.eyebrow, { color: theme.cyan }], children: "WEEKLY SPECIAL SCHEDULE" }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.textPrimary }], children: "Import Saturday PDF" })] })] }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onClose, style: [
                                    styles.closeBtn,
                                    { backgroundColor: theme.bgGlass },
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: (0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "close", size: 20, color: theme.textSecondary }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.scroll, showsVerticalScrollIndicator: false, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.desc, { color: theme.textSecondary }], children: ["Upload the college's weekly Saturday Special Schedule PDF (JSPM RSCOE format with sections A\u2013N). Rooms, timings, subjects, and faculty will be auto-fetched for Section ", cleanDivision, " and all other sections."] }), react_native_1.Platform.OS === 'web' && ((0, jsx_runtime_1.jsx)("input", { ref: fileInputRef, type: "file", accept: ".pdf,application/pdf", style: { display: 'none' }, onChange: handleFileChange })), react_native_1.Platform.OS === 'web' && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: handlePickPdf, disabled: parsing, style: ({ pressed }) => [
                                    styles.uploadBox,
                                    {
                                        backgroundColor: theme.bgPillAction,
                                        borderColor: theme.cyanBorderActive,
                                    },
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                    pressed && { opacity: 0.85 },
                                ], children: [parsing ? ((0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { color: theme.cyan, size: "small" })) : ((0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "cloud-upload-outline", size: 28, color: theme.cyan })), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.uploadTitle, { color: theme.textPrimary }], children: parsing ? 'Reading Saturday PDF...' : 'Choose Saturday Schedule PDF' }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.uploadSub, { color: theme.textMuted }], children: "Auto-detects Date, Section Rooms (B-102\u2026B-315) & Slots (08:30\u201312:45)" })] })), (0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: () => setShowPasteMode(!showPasteMode), style: [
                                    styles.pasteToggleRow,
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: showPasteMode ? 'chevron-up' : 'clipboard-outline', size: 14, color: theme.cyan }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.pasteToggleText, { color: theme.cyan }], children: showPasteMode
                                            ? 'Hide text paste box'
                                            : 'Or paste schedule text directly' })] }), showPasteMode && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.pasteContainer, children: [(0, jsx_runtime_1.jsx)(react_native_1.TextInput, { multiline: true, value: pastedText, onChangeText: setPastedText, placeholder: `Paste lines like:\nDate: 26/12/2026 (SATURDAY)\nTime H I J K L M N\nLocation B-102 B-217 B-303 B-216 B-315 B-314 B-307\n08:30-09:30 BEE PEE DM DM DM BIO ICPDS`, placeholderTextColor: theme.textDim, style: [
                                            styles.pasteInput,
                                            {
                                                backgroundColor: theme.bgInput,
                                                borderColor: theme.borderMuted,
                                                color: theme.textPrimary,
                                            },
                                            react_native_1.Platform.OS === 'web' && { outlineStyle: 'none' },
                                        ] }), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: handleParsePasted, style: [
                                            styles.parseTextBtn,
                                            {
                                                backgroundColor: theme.bgPillAction,
                                                borderColor: theme.borderAction,
                                            },
                                            react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.parseTextBtnLabel, { color: theme.cyan }], children: "Auto-Fetch From Pasted Text" }) })] })), Boolean(errorMsg) && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.errorBox, { backgroundColor: theme.roseDim }], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "alert-circle", size: 16, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.errorText, { color: theme.rose }], children: errorMsg })] })), activePreview && ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                    styles.previewCard,
                                    {
                                        backgroundColor: theme.bgGlass,
                                        borderColor: preview ? theme.emerald : theme.cyanBorder,
                                    },
                                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.previewHeader, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                    styles.previewBadge,
                                                    { color: preview ? theme.emerald : theme.cyan },
                                                ], children: preview ? 'READY TO APPLY' : 'CURRENTLY ACTIVE PDF' }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.previewDate, { color: theme.textMuted }], children: activePreview.scheduleDate })] }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.previewFile, { color: theme.textPrimary }], children: [activePreview.sourceFileName, " \u2022 ", allDivKeys.length, " sections detected (", allDivKeys.join(', '), ")"] }), userDivSlots.length > 0 ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.slotsList, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.sectionPreviewTitle, { color: theme.cyan }], children: ["PREVIEW FOR SECTION ", cleanDivision, " (", activePreview.rooms[cleanDivision] || 'Default Room', "):"] }), userDivSlots.map((slot, idx) => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
                                                    styles.previewSlotRow,
                                                    {
                                                        backgroundColor: isDark
                                                            ? 'rgba(255, 255, 255, 0.04)'
                                                            : 'rgba(255, 255, 255, 0.72)',
                                                        borderColor: theme.borderMuted,
                                                    },
                                                ], children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.previewTime, { color: theme.textSecondary }], children: [slot.startTime, " \u2013 ", slot.endTime] }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.previewSubj, { color: theme.textPrimary }], children: slot.subject }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.previewRoom, { color: theme.cyan }], children: slot.room })] }, `${slot.startTime}_${idx}`)))] })) : ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.noSectionWarn, { color: theme.amber }], children: ["Section ", cleanDivision, " was not found in the extracted columns (", allDivKeys.join(', '), ")."] }))] }))] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.footerRow, { borderTopColor: theme.borderMuted }], children: [existingSchedule && !preview && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: handleResetToDefault, style: [
                                    styles.resetBtn,
                                    {
                                        backgroundColor: theme.roseDim,
                                        borderColor: `${theme.rose}55`,
                                    },
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "refresh-outline", size: 15, color: theme.rose }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.resetBtnText, { color: theme.rose }], children: "Reset Default" })] })), (0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onClose, style: [
                                    styles.cancelBtn,
                                    {
                                        backgroundColor: theme.bgGlass,
                                        borderColor: theme.borderMuted,
                                    },
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cancelBtnText, { color: theme.textSecondary }], children: "Close" }) }), preview && ((0, jsx_runtime_1.jsxs)(react_native_1.Pressable, { onPress: handleApply, style: [
                                    styles.applyBtn,
                                    { backgroundColor: theme.cyan },
                                    react_native_1.Platform.select({ web: { cursor: 'pointer' } }),
                                ], children: [(0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark-circle-outline", size: 17, color: theme.textOnAccent }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.applyBtnText, { color: theme.textOnAccent }], children: "Apply to Saturday" })] }))] })] }) }) }));
}
const styles = react_native_1.StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18,
    },
    card: {
        width: '100%',
        maxWidth: 540,
        maxHeight: '88%',
        borderRadius: 24,
        borderWidth: 1.4,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    iconBadge: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    eyebrow: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.2,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        marginTop: 1,
    },
    closeBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scroll: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    desc: {
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 14,
    },
    uploadBox: {
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderRadius: 18,
        paddingVertical: 22,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginBottom: 12,
    },
    uploadTitle: {
        fontSize: 15,
        fontWeight: '800',
        marginTop: 2,
    },
    uploadSub: {
        fontSize: 11.5,
        textAlign: 'center',
    },
    pasteToggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingVertical: 6,
        marginBottom: 8,
    },
    pasteToggleText: {
        fontSize: 12,
        fontWeight: '700',
    },
    pasteContainer: {
        marginBottom: 14,
        gap: 8,
    },
    pasteInput: {
        minHeight: 105,
        borderWidth: 1.2,
        borderRadius: 14,
        padding: 12,
        fontSize: 12.5,
        textAlignVertical: 'top',
    },
    parseTextBtn: {
        borderWidth: 1.2,
        borderRadius: 999,
        paddingVertical: 9,
        alignItems: 'center',
    },
    parseTextBtnLabel: {
        fontSize: 12.5,
        fontWeight: '800',
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
    },
    errorText: {
        fontSize: 12,
        fontWeight: '600',
        flex: 1,
    },
    previewCard: {
        borderWidth: 1.3,
        borderRadius: 16,
        padding: 14,
        marginTop: 4,
        marginBottom: 16,
    },
    previewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    previewBadge: {
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.9,
    },
    previewDate: {
        fontSize: 11.5,
        fontWeight: '700',
    },
    previewFile: {
        fontSize: 12.5,
        fontWeight: '600',
        marginBottom: 10,
    },
    sectionPreviewTitle: {
        fontSize: 10.5,
        fontWeight: '800',
        letterSpacing: 0.7,
        marginBottom: 8,
    },
    slotsList: {
        gap: 6,
    },
    previewSlotRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 7,
        gap: 8,
    },
    previewTime: {
        fontSize: 11.5,
        fontWeight: '600',
    },
    previewSubj: {
        fontSize: 13,
        fontWeight: '800',
        flex: 1,
        textAlign: 'center',
    },
    previewRoom: {
        fontSize: 11.5,
        fontWeight: '700',
    },
    noSectionWarn: {
        fontSize: 12,
        fontWeight: '600',
    },
    footerRow: {
        flexDirection: 'row',
        gap: 10,
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderTopWidth: 1,
    },
    resetBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        borderWidth: 1.2,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 11,
    },
    resetBtnText: {
        fontSize: 12.5,
        fontWeight: '700',
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1.2,
        borderRadius: 999,
        paddingVertical: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelBtnText: {
        fontSize: 13.5,
        fontWeight: '700',
    },
    applyBtn: {
        flex: 1.5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        borderRadius: 999,
        paddingVertical: 11,
    },
    applyBtnText: {
        fontSize: 13.5,
        fontWeight: '800',
    },
});
