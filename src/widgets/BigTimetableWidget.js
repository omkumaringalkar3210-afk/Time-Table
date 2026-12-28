"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BigTimetableWidget = BigTimetableWidget;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_android_widget_1 = require("react-native-android-widget");
function BigTimetableWidget({ slots, ongoingSlot, hasUser, isSunday, clockTime, clockDate, dayName, }) {
    if (!hasUser) {
        return ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#070B18',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#1E293B',
                padding: 20,
                justifyContent: 'center',
                alignItems: 'center',
            }, clickAction: "OPEN_APP", children: (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: "Open app to set your timetable", style: {
                    fontSize: 14,
                    color: '#38BDF8',
                    textAlign: 'center',
                    fontWeight: 'bold',
                } }) }));
    }
    if (isSunday || slots.length === 0) {
        return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#070B18',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#1E293B',
                padding: 20,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
            }, clickAction: "OPEN_APP", children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockTime, style: {
                        fontSize: 42,
                        fontWeight: 'bold',
                        color: '#00E5FF',
                        textAlign: 'center',
                        letterSpacing: 2,
                    } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockDate, style: {
                        fontSize: 14,
                        color: '#64748B',
                        textAlign: 'center',
                        marginTop: 6,
                        letterSpacing: 1,
                    } }), isSunday && ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: "SUNDAY \u2022 NO CLASSES", style: {
                        fontSize: 10,
                        color: '#334155',
                        textAlign: 'center',
                        marginTop: 10,
                        fontWeight: 'bold',
                        letterSpacing: 2,
                    } }))] }));
    }
    // Display all classes for today (up to 7 max to guarantee clear rendering without overflow)
    const displaySlots = slots.slice(0, 7);
    return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
            height: 'match_parent',
            width: 'match_parent',
            backgroundColor: '#070B18',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#00E5FF33',
            padding: 10,
            flexDirection: 'column',
            justifyContent: 'space-between',
        }, clickAction: "OPEN_APP", children: [(0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                    paddingBottom: 6,
                    marginBottom: 2,
                    borderBottomWidth: 1,
                    borderBottomColor: '#00E5FF22',
                }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: dayName, style: {
                            fontSize: 11,
                            fontWeight: 'bold',
                            color: '#00E5FF',
                            letterSpacing: 2,
                        } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockDate, style: {
                            fontSize: 10,
                            color: '#334155',
                            letterSpacing: 1,
                        } })] }), displaySlots.map((slot, index) => {
                const isOngoing = ongoingSlot &&
                    ongoingSlot.startTime === slot.startTime &&
                    ongoingSlot.subject === slot.subject;
                return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: isOngoing ? '#0F1E36' : '#0B132B',
                        borderRadius: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 7,
                        marginVertical: 2,
                        borderWidth: 1,
                        borderColor: isOngoing ? '#00E5FF' : '#1E293B',
                    }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: `${slot.startTime} – ${slot.endTime}`, style: {
                                fontSize: 11,
                                color: isOngoing ? '#38BDF8' : '#94A3B8',
                                fontWeight: isOngoing ? '600' : 'normal',
                            } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: slot.subject, style: {
                                fontSize: 13,
                                fontWeight: 'bold',
                                color: isOngoing ? '#00E5FF' : '#FFFFFF',
                            } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: slot.type === 'lab' ? 'LAB' : 'LECTURE', style: {
                                fontSize: 9,
                                fontWeight: 'bold',
                                color: slot.type === 'lab' ? '#10B981' : '#38BDF8',
                            } })] }, `slot-${index}`));
            })] }));
}
