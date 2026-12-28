"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWidgetScheduleData = getWidgetScheduleData;
exports.syncWidgets = syncWidgets;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_android_widget_1 = require("react-native-android-widget");
const async_storage_1 = __importDefault(require("@react-native-async-storage/async-storage"));
const preferences_storage_1 = require("@/storage/preferences-storage");
const timetable_service_1 = require("@/services/timetable-service");
const timetable_data_1 = require("@/data/timetable-data");
const SmallTimetableWidget_1 = require("./SmallTimetableWidget");
const BigTimetableWidget_1 = require("./BigTimetableWidget");
const MiniGridTimetableWidget_1 = require("./MiniGridTimetableWidget");
const GridTimetableWidget4x6_1 = require("./GridTimetableWidget4x6");
/** Formats the current time as HH:MM AM/PM and a short date string */
function getClockStrings(now) {
    const hours24 = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    const mm = minutes.toString().padStart(2, '0');
    const clockTime = `${hours12}:${mm} ${ampm}`;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const fullDays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dd = now.getDate().toString().padStart(2, '0');
    const clockDate = `${days[now.getDay()]}, ${dd} ${months[now.getMonth()]}`;
    const dayName = fullDays[now.getDay()];
    return { clockTime, clockDate, dayName };
}
/**
 * Reads user preferences and calculates today's accurate live schedule
 */
async function getWidgetScheduleData() {
    try {
        const raw = await async_storage_1.default.getItem(preferences_storage_1.CURRENT_USER_KEY);
        if (!raw) {
            return {
                user: null,
                slots: [],
                ongoing: null,
                next: null,
                isSunday: false,
            };
        }
        const user = JSON.parse(raw);
        const now = new Date();
        const dayNum = now.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
        if (dayNum === 0) {
            return {
                user,
                slots: [],
                ongoing: null,
                next: null,
                isSunday: true,
            };
        }
        const slots = timetable_service_1.TimetableService.getDayLectures(user.branchId, user.divisionId, user.subdivisionId, dayNum, user.username);
        const ongoing = slots.find((s) => (0, timetable_data_1.getSlotStatus)(s, now) === 'ongoing') || null;
        const upcoming = slots.filter((s) => (0, timetable_data_1.getSlotStatus)(s, now) === 'upcoming');
        const next = upcoming.length > 0 ? upcoming[0] : null;
        return {
            user,
            slots,
            ongoing,
            next,
            isSunday: false,
        };
    }
    catch (error) {
        console.warn('Error reading schedule for widget:', error);
        return {
            user: null,
            slots: [],
            ongoing: null,
            next: null,
            isSunday: false,
        };
    }
}
/**
 * Triggers an immediate refresh of both Android widgets on the home screen
 */
async function syncWidgets() {
    try {
        const data = await getWidgetScheduleData();
        const { clockTime, clockDate, dayName } = getClockStrings(new Date());
        await (0, react_native_android_widget_1.requestWidgetUpdate)({
            widgetName: 'SmallTimetableWidget',
            renderWidget: () => ((0, jsx_runtime_1.jsx)(SmallTimetableWidget_1.SmallTimetableWidget, { ongoing: data.ongoing, next: data.next, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate })),
        });
        await (0, react_native_android_widget_1.requestWidgetUpdate)({
            widgetName: 'BigTimetableWidget',
            renderWidget: () => ((0, jsx_runtime_1.jsx)(BigTimetableWidget_1.BigTimetableWidget, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName })),
        });
        await (0, react_native_android_widget_1.requestWidgetUpdate)({
            widgetName: 'MiniGridTimetableWidget',
            renderWidget: () => ((0, jsx_runtime_1.jsx)(MiniGridTimetableWidget_1.MiniGridTimetableWidget, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName })),
        });
        await (0, react_native_android_widget_1.requestWidgetUpdate)({
            widgetName: 'GridTimetableWidget4x6',
            renderWidget: () => ((0, jsx_runtime_1.jsx)(GridTimetableWidget4x6_1.GridTimetableWidget4x6, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName })),
        });
    }
    catch (err) {
        // If running in development or outside native Android, ignore gracefully
        console.log('Widget update requested (ignored on unsupported platform):', err);
    }
}
