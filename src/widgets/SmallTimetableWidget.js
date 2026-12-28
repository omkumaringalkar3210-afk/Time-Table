"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmallTimetableWidget = SmallTimetableWidget;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_android_widget_1 = require("react-native-android-widget");
function SmallTimetableWidget({ ongoing, next, hasUser, isSunday, clockTime, clockDate, }) {
    if (!hasUser) {
        return ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#070B18',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#1E293B',
                padding: 16,
                justifyContent: 'center',
                alignItems: 'center',
            }, clickAction: "OPEN_APP", children: (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: "Open app to set your timetable", style: {
                    fontSize: 13,
                    color: '#38BDF8',
                    textAlign: 'center',
                    fontWeight: '600',
                } }) }));
    }
    if (isSunday) {
        return ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#070B18',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#1E293B',
                padding: 16,
                justifyContent: 'center',
                alignItems: 'center',
            }, clickAction: "OPEN_APP", children: (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: "Sunday \u2022 No Classes", style: {
                    fontSize: 14,
                    color: '#94A3B8',
                    textAlign: 'center',
                    fontWeight: '600',
                } }) }));
    }
    if (!ongoing && !next) {
        return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: '#070B18',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: '#1E293B',
                padding: 16,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
            }, clickAction: "OPEN_APP", children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockTime, style: {
                        fontSize: 36,
                        fontWeight: 'bold',
                        color: '#00E5FF',
                        textAlign: 'center',
                        letterSpacing: 2,
                    } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: clockDate, style: {
                        fontSize: 13,
                        color: '#64748B',
                        textAlign: 'center',
                        marginTop: 4,
                        letterSpacing: 1,
                    } })] }));
    }
    // If there's no ongoing class right now, promote next class to top slot
    const primary = ongoing || next;
    const secondary = ongoing ? next : null;
    const isPrimaryOngoing = Boolean(ongoing);
    return ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
            height: 'match_parent',
            width: 'match_parent',
            backgroundColor: '#070B18',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#00E5FF33',
            padding: 12,
            justifyContent: 'space-between',
            flexDirection: 'column',
        }, clickAction: "OPEN_APP", children: [primary && ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                    flexDirection: 'column',
                    backgroundColor: isPrimaryOngoing ? '#0F1E36' : '#0B132B',
                    borderRadius: 12,
                    padding: 10,
                    borderWidth: 1,
                    borderColor: isPrimaryOngoing ? '#00E5FF' : '#1E293B',
                }, children: [(0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: 'match_parent',
                        }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: primary.subject, style: {
                                    fontSize: 16,
                                    fontWeight: 'bold',
                                    color: isPrimaryOngoing ? '#00E5FF' : '#FFFFFF',
                                } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: primary.type === 'lab' ? 'LAB' : 'LECTURE', style: {
                                    fontSize: 10,
                                    fontWeight: 'bold',
                                    color: primary.type === 'lab' ? '#10B981' : '#38BDF8',
                                } })] }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: `${primary.startTime} – ${primary.endTime}`, style: {
                            fontSize: 11,
                            color: '#94A3B8',
                            marginTop: 4,
                        } })] })), secondary ? ((0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                    flexDirection: 'column',
                    backgroundColor: '#0B132B',
                    borderRadius: 12,
                    padding: 10,
                    marginTop: 8,
                    borderWidth: 1,
                    borderColor: '#1E293B',
                }, children: [(0, jsx_runtime_1.jsxs)(react_native_android_widget_1.FlexWidget, { style: {
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: 'match_parent',
                        }, children: [(0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: secondary.subject, style: {
                                    fontSize: 14,
                                    fontWeight: 'bold',
                                    color: '#FFFFFF',
                                } }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: secondary.type === 'lab' ? 'LAB' : 'LECTURE', style: {
                                    fontSize: 9,
                                    fontWeight: 'bold',
                                    color: secondary.type === 'lab' ? '#10B981' : '#38BDF8',
                                } })] }), (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: `${secondary.startTime} – ${secondary.endTime}`, style: {
                            fontSize: 10,
                            color: '#64748B',
                            marginTop: 3,
                        } })] })) : ((0, jsx_runtime_1.jsx)(react_native_android_widget_1.FlexWidget, { style: {
                    padding: 6,
                    alignItems: 'center',
                    justifyContent: 'center',
                }, children: (0, jsx_runtime_1.jsx)(react_native_android_widget_1.TextWidget, { text: ongoing ? 'Last class of the day' : '', style: {
                        fontSize: 11,
                        color: '#64748B',
                    } }) }))] }));
}
