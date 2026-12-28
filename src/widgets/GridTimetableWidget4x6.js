"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GridTimetableWidget4x6 = GridTimetableWidget4x6;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_android_widget_1 = require("react-native-android-widget");
/**
 * A perfect 4x6 2-column grid timetable widget matching the 4x5 native card layout,
 * optimized for taller 4x6 launcher grids with support for up to 8 sessions (4 rows × 2 cols).
 */
function GridTimetableWidget4x6({ slots, ongoingSlot, hasUser, isSunday, clockTime, clockDate, dayName, }) {
    /* ── No user set up ────────────────────────────────────────────── */
    if (!hasUser) {
        return ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#050A15',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 10,
            }, clickAction: "OPEN_APP", children: (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: "Open app to set your timetable", style: { fontSize: 11, color: '#16D9F5', textAlign: 'center', fontWeight: 'bold' } }) }));
    }
    /* ── Sunday / no classes ───────────────────────────────────────── */
    if (isSunday || slots.length === 0) {
        return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#050A15',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                padding: 10,
            }, clickAction: "OPEN_APP", children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockTime, style: { fontSize: 32, fontWeight: 'bold', color: '#16D9F5', textAlign: 'center' } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: isSunday ? 'SUNDAY • NO CLASSES' : clockDate, style: { fontSize: 10, color: '#56657A', textAlign: 'center', marginTop: 4, letterSpacing: 1 } })] }));
    }
    /* ── Grid layout (4 rows × 2 columns, up to 8 slots) ──────────── */
    const displaySlots = slots.filter((s) => s.type !== 'break').slice(0, 8);
    // Split into rows of 2
    const rows = [];
    for (let i = 0; i < displaySlots.length; i += 2) {
        rows.push(displaySlots.slice(i, i + 2));
    }
    return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
            height: 'match_parent',
            width: 'match_parent',
            backgroundColor: '#050A15',
            borderRadius: 20,
            paddingHorizontal: 12,
            paddingVertical: 10,
            flexDirection: 'column',
        }, clickAction: "OPEN_APP", children: [(0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    width: 'match_parent',
                    height: 34,
                }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: dayName, style: {
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: '#16D9F5',
                            letterSpacing: 1.5,
                        } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockTime, style: {
                            fontSize: 15,
                            color: '#56657A',
                            marginLeft: 8,
                        } })] }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                    width: 'match_parent',
                    height: 1,
                    backgroundColor: '#153345',
                    marginTop: 4,
                    marginBottom: 8,
                } }), rows.map((row, rowIndex) => ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                    flexDirection: 'row',
                    width: 'match_parent',
                    flex: 1,
                    marginBottom: rowIndex < rows.length - 1 ? 6 : 0,
                }, children: [row.map((slot, colIndex) => {
                        const isOngoing = ongoingSlot &&
                            ongoingSlot.startTime === slot.startTime &&
                            ongoingSlot.subject === slot.subject;
                        const isLab = slot.type === 'lab';
                        const isDoubt = slot.type === 'doubt' || slot.subject === 'Doubt Solving Session';
                        // Clean subject name to prevent awkward line breaks in compact grid
                        const subjectName = isDoubt
                            ? 'DSS'
                            : slot.subject.length > 10
                                ? slot.subject.slice(0, 9) + '…'
                                : slot.subject;
                        // Type badge text: LAB, LEC, or LEC for doubt sessions
                        const typeText = isLab ? 'LAB' : 'LEC';
                        // Type badge color: green for LAB, cyan for LEC
                        const typeColor = isLab ? '#39D98A' : '#19BFEF';
                        // Subject color: cyan if ongoing, white otherwise
                        const subjectColor = isOngoing ? '#19D9F5' : '#FFFFFF';
                        // Time color: highlighted if ongoing, dim otherwise
                        const timeColor = isOngoing ? '#71BBD4' : '#718099';
                        return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                                flex: 1,
                                flexDirection: 'column',
                                justifyContent: 'center',
                                backgroundColor: isOngoing ? '#0A1A2E' : '#0A0F1E',
                                borderRadius: 12,
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                marginLeft: colIndex > 0 ? 4 : 0,
                                marginRight: colIndex === 0 ? 4 : 0,
                                borderWidth: 1,
                                borderColor: isOngoing ? '#16D9F544' : '#111827',
                            }, children: [(0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: 'match_parent',
                                    }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: subjectName, style: {
                                                fontSize: subjectName.length > 7 ? 14 : 16,
                                                fontWeight: 'bold',
                                                color: subjectColor,
                                            } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: typeText, style: {
                                                fontSize: 11,
                                                fontWeight: 'bold',
                                                color: typeColor,
                                            } })] }), (0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: 'match_parent',
                                        marginTop: 4,
                                    }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: slot.startTime, style: {
                                                fontSize: 12,
                                                color: timeColor,
                                            } }), slot.room && slot.room !== '-' && ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: slot.room, style: {
                                                fontSize: 10,
                                                color: isOngoing ? '#16D9F5' : '#56657A',
                                                fontWeight: 'bold',
                                            } }))] })] }, `slot-${rowIndex}-${colIndex}`));
                    }), row.length === 1 && ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                            flex: 1,
                            marginLeft: 4,
                        } }, `empty-${rowIndex}`))] }, `row-${rowIndex}`)))] }));
}
