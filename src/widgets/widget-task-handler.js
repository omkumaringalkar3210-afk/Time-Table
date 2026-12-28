"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.widgetTaskHandler = widgetTaskHandler;
const jsx_runtime_1 = require("react/jsx-runtime");
const widget_sync_1 = require("./widget-sync");
const SmallTimetableWidget_1 = require("./SmallTimetableWidget");
const BigTimetableWidget_1 = require("./BigTimetableWidget");
const MiniGridTimetableWidget_1 = require("./MiniGridTimetableWidget");
const GridTimetableWidget4x6_1 = require("./GridTimetableWidget4x6");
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
async function widgetTaskHandler(props) {
    const { widgetAction, widgetInfo, renderWidget } = props;
    switch (widgetAction) {
        case 'WIDGET_ADDED':
        case 'WIDGET_UPDATE':
        case 'WIDGET_RESIZED': {
            const data = await (0, widget_sync_1.getWidgetScheduleData)();
            const { clockTime, clockDate, dayName } = getClockStrings(new Date());
            if (widgetInfo.widgetName === 'SmallTimetableWidget') {
                renderWidget((0, jsx_runtime_1.jsx)(SmallTimetableWidget_1.SmallTimetableWidget, { ongoing: data.ongoing, next: data.next, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate }));
            }
            else if (widgetInfo.widgetName === 'BigTimetableWidget') {
                renderWidget((0, jsx_runtime_1.jsx)(BigTimetableWidget_1.BigTimetableWidget, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName }));
            }
            else if (widgetInfo.widgetName === 'MiniGridTimetableWidget') {
                renderWidget((0, jsx_runtime_1.jsx)(MiniGridTimetableWidget_1.MiniGridTimetableWidget, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName }));
            }
            else if (widgetInfo.widgetName === 'GridTimetableWidget4x6') {
                renderWidget((0, jsx_runtime_1.jsx)(GridTimetableWidget4x6_1.GridTimetableWidget4x6, { slots: data.slots, ongoingSlot: data.ongoing, hasUser: Boolean(data.user), isSunday: data.isSunday, clockTime: clockTime, clockDate: clockDate, dayName: dayName }));
            }
            break;
        }
        case 'WIDGET_DELETED':
            break;
        case 'WIDGET_CLICK':
            break;
        default:
            break;
    }
}
