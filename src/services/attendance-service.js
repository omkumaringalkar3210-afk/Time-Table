"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ATTENDANCE_STORAGE_KEY = void 0;
exports.getAttendanceStore = getAttendanceStore;
exports.saveAttendanceStore = saveAttendanceStore;
exports.invalidateAttendanceCache = invalidateAttendanceCache;
exports.makeSubjectId = makeSubjectId;
exports.extractUniqueSubjects = extractUniqueSubjects;
exports.setupAttendance = setupAttendance;
exports.addManualSubject = addManualSubject;
exports.removeSubject = removeSubject;
exports.buildRecordId = buildRecordId;
exports.markAttendance = markAttendance;
exports.getSubjectRecords = getSubjectRecords;
exports.getDateRecords = getDateRecords;
exports.importPreviousAttendance = importPreviousAttendance;
exports.getSubjectStats = getSubjectStats;
exports.getOverallStats = getOverallStats;
exports.updateGlobalTargets = updateGlobalTargets;
exports.updateSubjectTarget = updateSubjectTarget;
exports.getTodayPendingCount = getTodayPendingCount;
exports.haveAllClassesEnded = haveAllClassesEnded;
exports.resetAttendanceData = resetAttendanceData;
const timetable_service_1 = require("@/services/timetable-service");
const preferences_storage_1 = require("@/storage/preferences-storage");
// ─── Storage Key ──────────────────────────────────────────────────────────────
exports.ATTENDANCE_STORAGE_KEY = 'campus_attendance_data_v1';
// ─── Default Empty Store ──────────────────────────────────────────────────────
function makeEmptyStore() {
    return {
        subjects: [],
        records: [],
        setupComplete: false,
        lectureTarget: 75,
        labTarget: 100,
        lastUpdated: new Date().toISOString(),
    };
}
// ─── Persistence ──────────────────────────────────────────────────────────────
let _cache = null;
async function getAttendanceStore() {
    if (_cache)
        return _cache;
    try {
        const raw = await (0, preferences_storage_1.storageGet)(exports.ATTENDANCE_STORAGE_KEY);
        if (raw) {
            _cache = JSON.parse(raw);
            // Ensure fields exist (handle older schema)
            if (_cache.lectureTarget === undefined)
                _cache.lectureTarget = 75;
            if (_cache.labTarget === undefined)
                _cache.labTarget = 100;
            return _cache;
        }
    }
    catch (e) {
        console.warn('Failed to load attendance store:', e);
    }
    _cache = makeEmptyStore();
    return _cache;
}
async function saveAttendanceStore(store) {
    store.lastUpdated = new Date().toISOString();
    _cache = store;
    await (0, preferences_storage_1.storageSet)(exports.ATTENDANCE_STORAGE_KEY, JSON.stringify(store));
}
/** Invalidate in-memory cache so next read goes to disk */
function invalidateAttendanceCache() {
    _cache = null;
}
// ─── Subject ID Generation ────────────────────────────────────────────────────
/**
 * Generate a stable, deterministic subject ID from name + type.
 * Same subject appearing multiple times in the weekly timetable produces
 * the same ID, preventing duplicates.
 */
function makeSubjectId(name, classType) {
    const normalized = name.trim().toUpperCase().replace(/\s+/g, '_');
    return `sub_${normalized}_${classType}`;
}
/**
 * Scans the full weekly timetable (Mon–Sat, days 1–6) and extracts
 * unique subjects with their auto-detected type. Includes custom
 * timetable modifications.
 */
function extractUniqueSubjects(branchId, divisionId, subdivisionId, username) {
    const seen = new Map();
    for (let dayNum = 1; dayNum <= 6; dayNum++) {
        const slots = timetable_service_1.TimetableService.getDayLectures(branchId, divisionId, subdivisionId, dayNum, username);
        for (const slot of slots) {
            if (slot.type === 'break')
                continue;
            // Map timetable types to our two categories
            const classType = slot.type === 'lab' ? 'lab' : 'lecture';
            // Doubt sessions use original subject if available
            const subjectName = slot.type === 'doubt' && slot.originalSubject
                ? slot.originalSubject
                : slot.subject;
            // Skip "Doubt Solving Session" as a subject name (it's a session type, not a subject)
            if (subjectName === 'Doubt Solving Session')
                continue;
            const id = makeSubjectId(subjectName, classType);
            if (seen.has(id)) {
                const existing = seen.get(id);
                existing.occurrences += 1;
                if (slot.teacher && slot.teacher !== '-' && !existing.teachers.includes(slot.teacher)) {
                    existing.teachers.push(slot.teacher);
                }
                if (slot.room && slot.room !== '-' && !existing.rooms.includes(slot.room)) {
                    existing.rooms.push(slot.room);
                }
            }
            else {
                seen.set(id, {
                    id,
                    subjectName: subjectName.trim().toUpperCase(),
                    classType,
                    teachers: slot.teacher && slot.teacher !== '-' ? [slot.teacher] : [],
                    rooms: slot.room && slot.room !== '-' ? [slot.room] : [],
                    occurrences: 1,
                });
            }
        }
    }
    return Array.from(seen.values()).sort((a, b) => a.subjectName.localeCompare(b.subjectName));
}
// ─── Setup / Subject Management ───────────────────────────────────────────────
/**
 * Initialize attendance tracking with selected subjects.
 * Called once during first-time setup.
 */
async function setupAttendance(selectedSubjects) {
    const store = await getAttendanceStore();
    const subjects = selectedSubjects.map((s) => ({
        id: s.id,
        subjectName: s.subjectName,
        classType: s.classType,
        isTracked: true,
        previousAttended: 0,
        previousConducted: 0,
    }));
    store.subjects = subjects;
    store.setupComplete = true;
    await saveAttendanceStore(store);
}
/**
 * Add a new manually-created subject to the tracker.
 */
async function addManualSubject(subjectName, classType) {
    const store = await getAttendanceStore();
    const id = makeSubjectId(subjectName, classType);
    // Prevent duplicate
    const existing = store.subjects.find((s) => s.id === id);
    if (existing) {
        existing.isTracked = true;
        await saveAttendanceStore(store);
        return existing;
    }
    const subject = {
        id,
        subjectName: subjectName.trim().toUpperCase(),
        classType,
        isTracked: true,
        previousAttended: 0,
        previousConducted: 0,
    };
    store.subjects.push(subject);
    await saveAttendanceStore(store);
    return subject;
}
/**
 * Remove (untrack) a subject. Records are kept for safety.
 */
async function removeSubject(subjectId) {
    const store = await getAttendanceStore();
    const subj = store.subjects.find((s) => s.id === subjectId);
    if (subj) {
        subj.isTracked = false;
        await saveAttendanceStore(store);
    }
}
// ─── Attendance Record CRUD ───────────────────────────────────────────────────
/**
 * Build a unique record ID from subject + date + slot to prevent duplicates.
 */
function buildRecordId(subjectId, date, slotTime) {
    return `${subjectId}__${date}__${slotTime.replace(/\s+/g, '')}`;
}
/**
 * Mark attendance for a specific class occurrence.
 * Creates a new record or updates an existing one.
 */
async function markAttendance(params) {
    const store = await getAttendanceStore();
    const recordId = buildRecordId(params.subjectId, params.date, params.slotTime);
    const now = new Date().toISOString();
    const existingIdx = store.records.findIndex((r) => r.id === recordId);
    if (existingIdx >= 0) {
        // Update existing record
        store.records[existingIdx].status = params.status;
        store.records[existingIdx].updatedAt = now;
    }
    else {
        // Create new record
        store.records.push({
            id: recordId,
            subjectId: params.subjectId,
            date: params.date,
            dayNum: params.dayNum,
            slotTime: params.slotTime,
            status: params.status,
            isManualHistory: params.isManualHistory || false,
            createdAt: now,
            updatedAt: now,
        });
    }
    await saveAttendanceStore(store);
}
/**
 * Get all records for a specific subject, sorted by date descending.
 */
function getSubjectRecords(store, subjectId) {
    return store.records
        .filter((r) => r.subjectId === subjectId)
        .sort((a, b) => b.date.localeCompare(a.date) || b.slotTime.localeCompare(a.slotTime));
}
/**
 * Get attendance records for a specific date.
 */
function getDateRecords(store, date) {
    return store.records.filter((r) => r.date === date);
}
// ─── Previous / Historical Attendance Import ──────────────────────────────────
/**
 * Import previous attendance totals for a subject.
 * Validates that attended ≤ conducted and both are non-negative.
 */
async function importPreviousAttendance(subjectId, totalConducted, totalAttended) {
    if (totalConducted < 0 || totalAttended < 0) {
        return { success: false, error: 'Values must be non-negative.' };
    }
    if (!Number.isInteger(totalConducted) || !Number.isInteger(totalAttended)) {
        return { success: false, error: 'Values must be whole numbers.' };
    }
    if (totalAttended > totalConducted) {
        return { success: false, error: 'Attended cannot exceed total conducted.' };
    }
    const store = await getAttendanceStore();
    const subj = store.subjects.find((s) => s.id === subjectId);
    if (!subj) {
        return { success: false, error: 'Subject not found.' };
    }
    subj.previousConducted = totalConducted;
    subj.previousAttended = totalAttended;
    await saveAttendanceStore(store);
    return { success: true };
}
// ─── Statistics Calculation ───────────────────────────────────────────────────
/**
 * Calculate attendance stats for a single subject.
 * Combines imported historical totals with individual records.
 */
function getSubjectStats(store, subjectId) {
    const subj = store.subjects.find((s) => s.id === subjectId && s.isTracked);
    if (!subj)
        return null;
    // Count finalized records (present/absent only; not_marked and cancelled don't count)
    const records = store.records.filter((r) => r.subjectId === subjectId);
    const presentCount = records.filter((r) => r.status === 'present').length;
    const absentCount = records.filter((r) => r.status === 'absent').length;
    const pendingCount = records.filter((r) => r.status === 'not_marked').length;
    // Combine with historical imports
    const totalAttended = subj.previousAttended + presentCount;
    const totalConducted = subj.previousConducted + presentCount + absentCount;
    const totalMissed = totalConducted - totalAttended;
    const percentage = totalConducted > 0
        ? Math.round((totalAttended / totalConducted) * 10000) / 100
        : -1;
    // Determine target
    const target = subj.customTarget !== undefined
        ? subj.customTarget
        : (subj.classType === 'lab' ? store.labTarget : store.lectureTarget);
    const isMeetingTarget = percentage >= target;
    // Calculate consecutive classes needed to reach target
    let classesNeeded = 0;
    if (percentage >= 0 && !isMeetingTarget) {
        if (target >= 100) {
            // Can never recover 100% once missed
            classesNeeded = -1;
        }
        else {
            // Formula: ceil((target * conducted - 100 * attended) / (100 - target))
            const numerator = (target * totalConducted) - (100 * totalAttended);
            const denominator = 100 - target;
            classesNeeded = Math.max(0, Math.ceil(numerator / denominator));
        }
    }
    return {
        subjectId: subj.id,
        subjectName: subj.subjectName,
        classType: subj.classType,
        totalConducted,
        totalAttended,
        totalMissed,
        percentage,
        target,
        isMeetingTarget,
        classesNeededToReachTarget: classesNeeded,
        pendingCount,
    };
}
/**
 * Calculate overall stats across all tracked subjects.
 * Uses sum-of-attended / sum-of-conducted (not averaged percentages).
 */
function getOverallStats(store) {
    let totalAttended = 0;
    let totalConducted = 0;
    let lectureAttended = 0;
    let lectureConducted = 0;
    let labAttended = 0;
    let labConducted = 0;
    let pendingCount = 0;
    for (const subj of store.subjects) {
        if (!subj.isTracked)
            continue;
        const stats = getSubjectStats(store, subj.id);
        if (!stats)
            continue;
        totalAttended += stats.totalAttended;
        totalConducted += stats.totalConducted;
        pendingCount += stats.pendingCount;
        if (subj.classType === 'lecture') {
            lectureAttended += stats.totalAttended;
            lectureConducted += stats.totalConducted;
        }
        else {
            labAttended += stats.totalAttended;
            labConducted += stats.totalConducted;
        }
    }
    return {
        overallPercentage: totalConducted > 0
            ? Math.round((totalAttended / totalConducted) * 10000) / 100
            : -1,
        lecturePercentage: lectureConducted > 0
            ? Math.round((lectureAttended / lectureConducted) * 10000) / 100
            : -1,
        labPercentage: labConducted > 0
            ? Math.round((labAttended / labConducted) * 10000) / 100
            : -1,
        totalAttended,
        totalConducted,
        lectureAttended,
        lectureConducted,
        labAttended,
        labConducted,
        lectureTarget: store.lectureTarget,
        labTarget: store.labTarget,
        pendingCount,
    };
}
// ─── Target Management ────────────────────────────────────────────────────────
async function updateGlobalTargets(lectureTarget, labTarget) {
    const store = await getAttendanceStore();
    store.lectureTarget = Math.max(0, Math.min(100, lectureTarget));
    store.labTarget = Math.max(0, Math.min(100, labTarget));
    await saveAttendanceStore(store);
}
async function updateSubjectTarget(subjectId, target) {
    const store = await getAttendanceStore();
    const subj = store.subjects.find((s) => s.id === subjectId);
    if (subj) {
        subj.customTarget = target;
        await saveAttendanceStore(store);
    }
}
// ─── Reminder Helpers ─────────────────────────────────────────────────────────
/**
 * Counts how many of today's scheduled classes have no attendance record yet.
 */
async function getTodayPendingCount(branchId, divisionId, subdivisionId, username) {
    const store = await getAttendanceStore();
    if (!store.setupComplete)
        return 0;
    const now = new Date();
    const dayNum = now.getDay();
    if (dayNum === 0)
        return 0; // Sunday
    const today = now.toISOString().split('T')[0];
    const todayRecords = getDateRecords(store, today);
    const slots = timetable_service_1.TimetableService.getDayLectures(branchId, divisionId, subdivisionId, dayNum, username);
    let pending = 0;
    for (const slot of slots) {
        if (slot.type === 'break')
            continue;
        // Resolve the subject name for lookup
        const subjectName = slot.type === 'doubt' && slot.originalSubject
            ? slot.originalSubject
            : slot.subject;
        if (subjectName === 'Doubt Solving Session')
            continue;
        const classType = slot.type === 'lab' ? 'lab' : 'lecture';
        const subjectId = makeSubjectId(subjectName, classType);
        // Only count if this subject is being tracked
        const isTracked = store.subjects.some((s) => s.id === subjectId && s.isTracked);
        if (!isTracked)
            continue;
        // Check if a record exists for this slot today
        const hasRecord = todayRecords.some((r) => r.subjectId === subjectId && r.slotTime === slot.startTime);
        if (!hasRecord)
            pending++;
    }
    return pending;
}
/**
 * Determines if all today's classes have ended (for reminder display).
 */
function haveAllClassesEnded(branchId, divisionId, subdivisionId, username) {
    const now = new Date();
    const dayNum = now.getDay();
    if (dayNum === 0)
        return false;
    const slots = timetable_service_1.TimetableService.getDayLectures(branchId, divisionId, subdivisionId, dayNum, username);
    const nonBreaks = slots.filter((s) => s.type !== 'break');
    if (nonBreaks.length === 0)
        return false;
    return nonBreaks.every((s) => timetable_service_1.TimetableService.getSlotStatus(s, now) === 'ended');
}
// ─── Reset ────────────────────────────────────────────────────────────────────
async function resetAttendanceData() {
    _cache = makeEmptyStore();
    await saveAttendanceStore(_cache);
}
