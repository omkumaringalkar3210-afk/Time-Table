"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimetableService = void 0;
const timetable_data_1 = require("@/data/timetable-data");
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
     * Retrieves lectures for a specific day (1=Monday ... 6=Saturday)
     */
    getDayLectures(branchId, divisionId, subdivisionId, dayNum) {
        const day = (0, timetable_data_1.getDaySchedule)(branchId, divisionId, subdivisionId, dayNum);
        return day?.slots.filter((s) => s.type !== 'break') || [];
    },
    /**
     * Computes live lecture status right now
     */
    getLiveDashboard(branchId, divisionId, subdivisionId) {
        return (0, timetable_data_1.getTodayLiveSchedule)(branchId, divisionId, subdivisionId);
    },
    /**
     * Get single slot status: 'ongoing' | 'upcoming' | 'ended'
     */
    getSlotStatus(slot, currentTime = new Date()) {
        return (0, timetable_data_1.getSlotStatus)(slot, currentTime);
    },
};
