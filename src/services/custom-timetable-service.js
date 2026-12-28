"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CUSTOM_TIMETABLE_STORAGE_KEY = void 0;
exports.buildScheduleKey = buildScheduleKey;
exports.initCustomScheduleService = initCustomScheduleService;
exports.getCustomDaySlots = getCustomDaySlots;
exports.hasCustomOverrides = hasCustomOverrides;
exports.countCustomDays = countCustomDays;
exports.isSlotModified = isSlotModified;
exports.saveSlotEdit = saveSlotEdit;
exports.addCustomSlot = addCustomSlot;
exports.deleteCustomSlot = deleteCustomSlot;
exports.revertSingleSlot = revertSingleSlot;
exports.clearDayOverride = clearDayOverride;
exports.revertAllCustomOverrides = revertAllCustomOverrides;
exports.buildCustomSlotEntry = buildCustomSlotEntry;
const preferences_storage_1 = require("@/storage/preferences-storage");
exports.CUSTOM_TIMETABLE_STORAGE_KEY = 'campus_timetable_custom_overrides_v1';
let _overridesCache = {};
let _isInitialized = false;
/**
 * Builds a deterministic schedule key based on user and class selection
 */
function buildScheduleKey(username, branchId, divisionId, subdivisionId) {
    const u = (username || 'student').trim().toLowerCase();
    const b = (branchId || '').trim().toUpperCase();
    const d = (divisionId || '').trim().toUpperCase();
    const s = (subdivisionId || '').trim().toUpperCase();
    return `${u}_${b}_${d}_${s}`;
}
/**
 * Ensures custom timetable overrides are loaded into memory cache
 */
async function initCustomScheduleService() {
    if (_isInitialized)
        return;
    try {
        const raw = await (0, preferences_storage_1.storageGet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY);
        if (raw) {
            _overridesCache = JSON.parse(raw);
        }
    }
    catch (e) {
        console.warn('Failed to load custom timetable overrides:', e);
        _overridesCache = {};
    }
    finally {
        _isInitialized = true;
    }
}
/**
 * Synchronous read of custom day slots from memory cache
 */
function getCustomDaySlots(scheduleKey, dayNum) {
    const userDays = _overridesCache[scheduleKey];
    if (!userDays || !userDays[dayNum])
        return null;
    return userDays[dayNum];
}
/**
 * Returns whether any custom edits exist for this user schedule
 */
function hasCustomOverrides(scheduleKey) {
    const userDays = _overridesCache[scheduleKey];
    if (!userDays)
        return false;
    return Object.values(userDays).some((slots) => Array.isArray(slots) && slots.length > 0);
}
/**
 * Returns total count of customized days for this schedule
 */
function countCustomDays(scheduleKey) {
    const userDays = _overridesCache[scheduleKey];
    if (!userDays)
        return 0;
    return Object.keys(userDays).length;
}
/**
 * Checks whether an individual slot at slotIndex differs from default
 */
function isSlotModified(currentSlot, defaultSlot) {
    if (!defaultSlot)
        return true; // newly added slot
    return (currentSlot.subject.trim().toUpperCase() !== defaultSlot.subject.trim().toUpperCase() ||
        currentSlot.startTime.trim() !== defaultSlot.startTime.trim() ||
        currentSlot.endTime.trim() !== defaultSlot.endTime.trim() ||
        currentSlot.room.trim().toUpperCase() !== defaultSlot.room.trim().toUpperCase() ||
        currentSlot.teacher.trim() !== defaultSlot.teacher.trim() ||
        currentSlot.type !== defaultSlot.type);
}
/**
 * Saves an edit to an existing slot at slotIndex
 */
async function saveSlotEdit(scheduleKey, dayNum, slotIndex, updatedSlot, baselineSlots) {
    await initCustomScheduleService();
    if (!_overridesCache[scheduleKey]) {
        _overridesCache[scheduleKey] = {};
    }
    // Use existing override day list if available, otherwise clone baseline
    const currentDaySlots = _overridesCache[scheduleKey][dayNum]
        ? [..._overridesCache[scheduleKey][dayNum]]
        : [...baselineSlots];
    if (slotIndex >= 0 && slotIndex < currentDaySlots.length) {
        currentDaySlots[slotIndex] = { ...updatedSlot };
    }
    else {
        currentDaySlots.push({ ...updatedSlot });
    }
    _overridesCache[scheduleKey][dayNum] = currentDaySlots;
    await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
}
/**
 * Adds a new custom slot to a day schedule
 */
async function addCustomSlot(scheduleKey, dayNum, newSlot, baselineSlots) {
    await initCustomScheduleService();
    if (!_overridesCache[scheduleKey]) {
        _overridesCache[scheduleKey] = {};
    }
    const currentDaySlots = _overridesCache[scheduleKey][dayNum]
        ? [..._overridesCache[scheduleKey][dayNum]]
        : [...baselineSlots];
    currentDaySlots.push({ ...newSlot });
    _overridesCache[scheduleKey][dayNum] = currentDaySlots;
    await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
}
/**
 * Deletes a slot from a day schedule
 */
async function deleteCustomSlot(scheduleKey, dayNum, slotIndex, baselineSlots) {
    await initCustomScheduleService();
    if (!_overridesCache[scheduleKey]) {
        _overridesCache[scheduleKey] = {};
    }
    const currentDaySlots = _overridesCache[scheduleKey][dayNum]
        ? [..._overridesCache[scheduleKey][dayNum]]
        : [...baselineSlots];
    if (slotIndex >= 0 && slotIndex < currentDaySlots.length) {
        currentDaySlots.splice(slotIndex, 1);
    }
    _overridesCache[scheduleKey][dayNum] = currentDaySlots;
    await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
}
/**
 * Reverts a single slot at slotIndex back to its default value
 */
async function revertSingleSlot(scheduleKey, dayNum, slotIndex, defaultSlots) {
    await initCustomScheduleService();
    if (!_overridesCache[scheduleKey] || !_overridesCache[scheduleKey][dayNum]) {
        return;
    }
    const currentDaySlots = [..._overridesCache[scheduleKey][dayNum]];
    if (slotIndex < defaultSlots.length) {
        // Restore default slot
        currentDaySlots[slotIndex] = { ...defaultSlots[slotIndex] };
    }
    else {
        // If it was an added slot beyond default length, remove it
        currentDaySlots.splice(slotIndex, 1);
    }
    // Check if currentDaySlots is identical to defaultSlots
    const isIdentical = currentDaySlots.length === defaultSlots.length &&
        currentDaySlots.every((s, idx) => !isSlotModified(s, defaultSlots[idx]));
    if (isIdentical) {
        delete _overridesCache[scheduleKey][dayNum];
        if (Object.keys(_overridesCache[scheduleKey]).length === 0) {
            delete _overridesCache[scheduleKey];
        }
    }
    else {
        _overridesCache[scheduleKey][dayNum] = currentDaySlots;
    }
    await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
}
/**
 * Reverts custom edits for a single day (e.g. Saturday when importing a new PDF)
 */
async function clearDayOverride(scheduleKey, dayNum) {
    await initCustomScheduleService();
    if (_overridesCache[scheduleKey] && _overridesCache[scheduleKey][dayNum]) {
        delete _overridesCache[scheduleKey][dayNum];
        if (Object.keys(_overridesCache[scheduleKey]).length === 0) {
            delete _overridesCache[scheduleKey];
        }
        await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
    }
}
/**
 * Reverts ALL custom edits for this schedule, restoring the default timetable
 */
async function revertAllCustomOverrides(scheduleKey) {
    await initCustomScheduleService();
    if (_overridesCache[scheduleKey]) {
        delete _overridesCache[scheduleKey];
        await (0, preferences_storage_1.storageSet)(exports.CUSTOM_TIMETABLE_STORAGE_KEY, JSON.stringify(_overridesCache));
    }
}
/**
 * Helper to build a clean TimetableEntry
 */
function buildCustomSlotEntry(params) {
    const { subject, type, startTime, endTime, room, teacher } = params;
    // Derive 24-hr time display "HH:MM – HH:MM"
    const to24 = (amPmStr) => {
        const parts = amPmStr.trim().split(/\s+/);
        const [hStr, mStr] = parts[0].split(':');
        let h = parseInt(hStr, 10);
        const m = parseInt(mStr || '0', 10);
        const isPm = (parts[1] || '').toUpperCase() === 'PM';
        if (isPm && h < 12)
            h += 12;
        if (!isPm && h === 12)
            h = 0;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };
    let timeString = `${startTime} – ${endTime}`;
    try {
        timeString = `${to24(startTime)} – ${to24(endTime)}`;
    }
    catch {
        // fallback
    }
    const teacherTrimmed = teacher.trim();
    const teacherShort = teacherTrimmed
        ? teacherTrimmed.replace(/^(Dr\.|Mr\.|Ms\.|Prof\.)\s*/i, '').trim()
        : '';
    return {
        subject: subject.trim().toUpperCase() || 'UNNAMED CLASS',
        type,
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        time: timeString,
        room: room.trim() || '-',
        teacher: teacherTrimmed || '-',
        teacherShort: teacherShort || teacherTrimmed || '-',
    };
}
