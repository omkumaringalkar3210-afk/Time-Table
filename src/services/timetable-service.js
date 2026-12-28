"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimetableService = void 0;
const timetable_data_1 = require("@/data/timetable-data");
const custom_timetable_service_1 = require("@/services/custom-timetable-service");
const saturday_pdf_service_1 = require("@/services/saturday-pdf-service");
exports.TimetableService = {
    /**
     * Retrieves all available engineering branches from actual timetable data
     */
    getBranches() {
        return timetable_data_1.TIMETABLE_BRANCHES.map((b) => ({
            id: b.branchId,
            code: b.branchCode,
            name: b.branchLabel,
            emoji: b.emoji,
            color: b.color,
        }));
    },
    /**
     * Dynamically retrieves actual available divisions for the selected branch
     */
    getDivisionsForBranch(branchId) {
        const branch = timetable_data_1.TIMETABLE_BRANCHES.find((b) => b.branchId === branchId || b.branchCode === branchId);
        if (!branch)
            return [];
        return branch.divisions.map((d) => ({
            id: d.divisionId,
            code: d.divisionId,
            name: d.divisionLabel,
            batchesCount: d.batches.length,
        }));
    },
    /**
     * Dynamically retrieves actual available subdivisions/batches for selected division
     */
    getSubdivisions(branchId, divisionId) {
        const branch = timetable_data_1.TIMETABLE_BRANCHES.find((b) => b.branchId === branchId || b.branchCode === branchId);
        if (!branch)
            return [];
        let div = branch.divisions.find((d) => d.divisionId === divisionId);
        if (!div && branch.divisions.length > 0) {
            div = branch.divisions[0];
        }
        if (!div)
            return [];
        return div.batches.map((batch) => {
            // Extract numeric suffix if any (e.g., M1 -> 1, J2 -> 2)
            const numOnly = batch.batchId.replace(/\D/g, '') || batch.batchId;
            return {
                id: batch.batchId,
                code: numOnly,
                name: batch.batchLabel,
            };
        });
    },
    /**
     * Retrieves full week schedule for the chosen branch, division and subdivision
     */
    getWeekSchedule(branchId, divisionId, subdivisionId) {
        return (0, timetable_data_1.getDivisionSchedule)(branchId, divisionId, subdivisionId) || [];
    },
    /**
     * Retrieves default (official) lectures for a specific day without user overrides,
     * automatically applying imported Saturday Special Schedule PDF if present for day 6.
     */
    getDefaultDayLectures(branchId, divisionId, subdivisionId, dayNum) {
        if (dayNum === 6) {
            const satPdfSlots = (0, saturday_pdf_service_1.getSaturdayPdfDivisionSlots)(divisionId);
            if (satPdfSlots && satPdfSlots.length > 0) {
                return satPdfSlots.filter((s) => s.type !== 'break');
            }
        }
        const day = (0, timetable_data_1.getDaySchedule)(branchId, divisionId, subdivisionId, dayNum);
        return day?.slots.filter((s) => s.type !== 'break') || [];
    },
    /**
     * Retrieves lectures for a specific day (1=Monday ... 6=Saturday), incorporating user edits if any
     */
    getDayLectures(branchId, divisionId, subdivisionId, dayNum, username) {
        // Check if user has custom edited slots for this day
        const scheduleKey = (0, custom_timetable_service_1.buildScheduleKey)(username, branchId, divisionId, subdivisionId);
        const custom = (0, custom_timetable_service_1.getCustomDaySlots)(scheduleKey, dayNum);
        if (custom) {
            return custom.filter((s) => s.type !== 'break');
        }
        if (dayNum === 6) {
            const satPdfSlots = (0, saturday_pdf_service_1.getSaturdayPdfDivisionSlots)(divisionId);
            if (satPdfSlots && satPdfSlots.length > 0) {
                return satPdfSlots.filter((s) => s.type !== 'break');
            }
        }
        const day = (0, timetable_data_1.getDaySchedule)(branchId, divisionId, subdivisionId, dayNum);
        return day?.slots.filter((s) => s.type !== 'break') || [];
    },
    /**
     * Computes live lecture status right now, with custom overrides applied
     */
    getLiveDashboard(branchId, divisionId, subdivisionId, username) {
        const now = new Date();
        const dayNum = now.getDay();
        const effectiveDay = dayNum === 0 ? 1 : dayNum;
        const lectures = this.getDayLectures(branchId, divisionId, subdivisionId, effectiveDay, username);
        if (!lectures || lectures.length === 0)
            return { ongoing: null, upcoming: [], ended: [] };
        const ongoing = lectures.find((s) => (0, timetable_data_1.getSlotStatus)(s, now) === 'ongoing') || null;
        const upcoming = lectures.filter((s) => (0, timetable_data_1.getSlotStatus)(s, now) === 'upcoming');
        const ended = lectures.filter((s) => (0, timetable_data_1.getSlotStatus)(s, now) === 'ended');
        return { ongoing, upcoming, ended };
    },
    /**
     * Get single slot status: 'ongoing' | 'upcoming' | 'ended'
     */
    getSlotStatus(slot, currentTime = new Date()) {
        return (0, timetable_data_1.getSlotStatus)(slot, currentTime);
    },
};
// Eager initialization of custom overrides & Saturday PDF caches
(0, custom_timetable_service_1.initCustomScheduleService)();
(0, saturday_pdf_service_1.initSaturdayPdfService)();
