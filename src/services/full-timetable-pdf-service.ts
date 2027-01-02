import {
  TimetableEntry,
  getDivisionFacultyMap,
  getDivisionDefaultRoom,
} from '@/data/timetable-data';
import { storageGet, storageSet } from '@/storage/preferences-storage';
import { PdfTextItem, normalizeDivisionKey } from '@/services/saturday-pdf-service';

export const FULL_TIMETABLE_PDF_STORAGE_KEY = 'campus_timetable_full_pdf_v1';

export interface ParsedFullTimetablePage {
  pageNum: number;
  label: string;
  detectedBatch?: string;
  detectedDivision?: string;
  /** dayNum (1=Mon .. 6=Sat) -> TimetableEntry[] */
  days: Record<number, TimetableEntry[]>;
  totalSlots: number;
}

export interface StoredFullTimetablePdf {
  sourceFileName: string;
  importedAt: string;
  selectedPageLabel: string;
  /** dayNum (1=Mon .. 6=Sat) -> TimetableEntry[] */
  days: Record<number, TimetableEntry[]>;
}

type FullPdfStoreMap = Record<string, StoredFullTimetablePdf>;

let _fullPdfCache: FullPdfStoreMap = {};
let _fullPdfInitDone = false;

export async function initFullTimetablePdfService(): Promise<void> {
  if (_fullPdfInitDone) return;
  try {
    const raw = await storageGet(FULL_TIMETABLE_PDF_STORAGE_KEY);
    if (raw) {
      _fullPdfCache = JSON.parse(raw) as FullPdfStoreMap;
    }
  } catch (e) {
    console.warn('Failed to load full timetable PDF store:', e);
    _fullPdfCache = {};
  } finally {
    _fullPdfInitDone = true;
  }
}

export function getFullTimetablePdf(scheduleKey: string): StoredFullTimetablePdf | null {
  if (!scheduleKey) return null;
  return _fullPdfCache[scheduleKey] || null;
}

export function getFullTimetablePdfDaySlots(
  scheduleKey: string,
  dayNum: number
): TimetableEntry[] | null {
  const entry = getFullTimetablePdf(scheduleKey);
  if (!entry) return null;
  return entry.days[dayNum] || [];
}

export async function saveFullTimetablePdf(
  scheduleKey: string,
  data: StoredFullTimetablePdf
): Promise<void> {
  await initFullTimetablePdfService();
  _fullPdfCache[scheduleKey] = data;
  await storageSet(FULL_TIMETABLE_PDF_STORAGE_KEY, JSON.stringify(_fullPdfCache));
}

export async function clearFullTimetablePdf(scheduleKey: string): Promise<void> {
  await initFullTimetablePdfService();
  if (_fullPdfCache[scheduleKey]) {
    delete _fullPdfCache[scheduleKey];
    await storageSet(FULL_TIMETABLE_PDF_STORAGE_KEY, JSON.stringify(_fullPdfCache));
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAY_PATTERNS: { dayNum: number; label: string; regex: RegExp }[] = [
  { dayNum: 1, label: 'Monday', regex: /\b(mon|monday)\b/i },
  { dayNum: 2, label: 'Tuesday', regex: /\b(tue|tues|tuesday)\b/i },
  { dayNum: 3, label: 'Wednesday', regex: /\b(wed|wednesday)\b/i },
  { dayNum: 4, label: 'Thursday', regex: /\b(thu|thur|thurs|thursday)\b/i },
  { dayNum: 5, label: 'Friday', regex: /\b(fri|friday)\b/i },
  { dayNum: 6, label: 'Saturday', regex: /\b(sat|saturday)\b/i },
];

function matchDayNum(text: string): number | null {
  const cleaned = (text || '').trim();
  if (!cleaned) return null;
  for (const d of DAY_PATTERNS) {
    if (d.regex.test(cleaned)) return d.dayNum;
  }
  return null;
}

function normalizeClockPair(startRaw: string, endRaw: string): {
  time24: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  startMinutes: number;
} {
  const parsePart = (raw: string, fallbackPm = false): [number, number] => {
    const hasAm = /\bAM\b/i.test(raw);
    const hasPm = /\bPM\b/i.test(raw);
    const digits = raw
      .replace(/AM|PM/gi, '')
      .replace(/[:.\s]+/g, ':')
      .replace(/^:|:$/g, '');
    const [hStr, mStr] = digits.split(':');
    let h = parseInt(hStr || '8', 10);
    const m = parseInt(mStr || '0', 10);

    if (hasPm && h < 12) h += 12;
    else if (hasAm && h === 12) h = 0;
    else if (!hasAm && !hasPm && (fallbackPm || (h >= 1 && h <= 6))) {
      h += 12;
    }
    return [h, m];
  };

  const [sh, sm] = parsePart(startRaw, false);
  const startMinutes = sh * 60 + sm;
  const [eh, em] = parsePart(endRaw, sh >= 12);
  let endMinutes = eh * 60 + em;
  if (endMinutes <= startMinutes && eh < 12) {
    endMinutes += 12 * 60;
  }

  const finalEh = Math.floor(endMinutes / 60);
  const finalEm = endMinutes % 60;
  const durationMinutes = Math.max(0, endMinutes - startMinutes);

  const to24 = (h: number, m: number) =>
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  const toAmPm = (h: number, m: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  return {
    time24: `${to24(sh, sm)} – ${to24(finalEh, finalEm)}`,
    startTime: toAmPm(sh, sm),
    endTime: toAmPm(finalEh, finalEm),
    durationMinutes,
    startMinutes,
  };
}

function extractTimePair(text: string): { start: string; end: string } | null {
  const m = text.match(
    /(\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?)\s*:?\s*[-–—to]+\s*(\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?)/i
  );
  if (!m) return null;
  return {
    start: m[1].replace(/\./g, ':').replace(/\s+/g, ' ').trim(),
    end: m[2].replace(/\./g, ':').replace(/\s+/g, ' ').trim(),
  };
}

function pickBatchLine(rawLines: string[], batchHint?: string): { text: string; isBatchLine: boolean } {
  const nonEmpty = rawLines.map((l) => l.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return { text: '', isBatchLine: false };

  const combined = nonEmpty.join(' ');
  const cleanBatch = (batchHint || '').trim().toUpperCase();
  const batchDigit = cleanBatch.replace(/\D/g, '');

  // Check if cell contains slash-separated or newline-separated batch entries like "M1-CHEM / M2-CEP / M3-ICPDS"
  const segments = combined
    .split(/(?:\n|\s*[,;|]\s*|\s+\/\s+)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const batchPrefixedSegments = segments.filter((seg) =>
    /^(?:[A-Z]\d|B\d|BATCH\s*[A-Z]?\d)\s*[-:–]/i.test(seg)
  );

  if (batchPrefixedSegments.length >= 2 || (batchPrefixedSegments.length === 1 && nonEmpty.length > 1)) {
    if (cleanBatch) {
      const exact = segments.find((seg) =>
        new RegExp(`^(?:BATCH\\s*)?${cleanBatch}\\b`, 'i').test(seg)
      );
      if (exact) {
        return {
          text: exact.replace(/^(?:BATCH\s*)?[A-Z]?\d+\s*[-:–]\s*/i, '').trim(),
          isBatchLine: true,
        };
      }
      if (batchDigit) {
        const byNum = segments.find((seg) =>
          new RegExp(`^(?:BATCH\\s*)?[A-Z]?${batchDigit}\\s*[-:–]`, 'i').test(seg)
        );
        if (byNum) {
          return {
            text: byNum.replace(/^(?:BATCH\s*)?[A-Z]?\d+\s*[-:–]\s*/i, '').trim(),
            isBatchLine: true,
          };
        }
      }
    }
    // Fallback to first batch entry
    return {
      text: batchPrefixedSegments[0].replace(/^(?:BATCH\s*)?[A-Z]?\d+\s*[-:–]\s*/i, '').trim(),
      isBatchLine: true,
    };
  }

  return { text: nonEmpty.join(' '), isBatchLine: false };
}

function buildEntryFromCell(params: {
  rawLines: string[];
  time24: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  divisionHint?: string;
  batchHint?: string;
}): TimetableEntry | null {
  const { rawLines, time24, startTime, endTime, durationMinutes, divisionHint, batchHint } = params;
  const joinedAll = rawLines.join(' ').replace(/\s+/g, ' ').trim();
  if (!joinedAll) return null;

  // Ignore breaks / recess / empty dashes
  if (
    /^[-–—.*]+$/.test(joinedAll) ||
    /\b(short\s*recess|long\s*recess|lunch\s*break|tea\s*break|recess|break)\b/i.test(joinedAll)
  ) {
    return null;
  }

  const { text: selectedBatchText, isBatchLine } = pickBatchLine(rawLines, batchHint);
  let working = selectedBatchText || joinedAll;

  // Extract inline time if a cell repeats a time range, and remove it
  working = working.replace(
    /\(?\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?\s*[-–—to]+\s*\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?\)?/gi,
    ' '
  );

  // Extract Room patterns like (B-314), Room: CR-101, B-314, CR-101, PHY-LAB, LAB-2
  let room = '';
  const roomTagMatch =
    working.match(/(?:Room|Rm|Loc|Location|Venue)\s*:?\s*([A-Z0-9-]{2,12})/i) ||
    working.match(/\(([A-Z]{1,4}-\d{2,4}|CR-\d{2,4}|[A-Z]+-LAB(?:-\d+)?)\)/i) ||
    working.match(/\b([A-Z]-\d{3}|CR-\d{3}|[A-Z]{2,5}-LAB(?:-\d+)?)\b/);

  if (roomTagMatch) {
    room = roomTagMatch[1].toUpperCase();
    working = working.replace(roomTagMatch[0], ' ');
  }

  // Extract teacher patterns like Dr. X Y, Prof. X Y, Ms. X Y, Mr. X Y
  let teacher = '';
  const teacherMatch = working.match(
    /\b((?:Dr\.|Prof\.|Ms\.|Mr\.|Mrs\.)\s*[A-Za-z]+(?:\s+[A-Za-z.]+){0,2})/i
  );
  if (teacherMatch) {
    teacher = teacherMatch[1].trim();
    working = working.replace(teacherMatch[0], ' ');
  }

  // Clean leftover separators and batch prefixes
  const cleanSubject = working
    .replace(/^(?:BATCH\s*)?[A-Z]\d+\s*[-:–]\s*/i, '')
    .replace(/^\s*[-–,:|()]+\s*|\s*[-–,:|()]+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

  if (!cleanSubject || /^[-–]+$/.test(cleanSubject)) return null;

  const divKey = normalizeDivisionKey(divisionHint || '');
  const facultyMap = divKey ? getDivisionFacultyMap(divKey) : {};
  const baseSubjectForFaculty = cleanSubject
    .replace(/\s+(?:LAB|PRACTICAL|WORKSHOP|TUTORIAL|TUT)$/i, '')
    .trim();
  if (!teacher && (facultyMap[cleanSubject] || facultyMap[baseSubjectForFaculty])) {
    teacher = facultyMap[cleanSubject] || facultyMap[baseSubjectForFaculty];
  } else if (!teacher && cleanSubject.includes('/')) {
    const parts = cleanSubject.split('/').map((p) => p.trim());
    const found = parts.map((p) => facultyMap[p]).filter(Boolean);
    if (found.length > 0 && found.length <= 2) {
      teacher = found.join(', ');
    }
  }

  if (!room && divKey) {
    room = getDivisionDefaultRoom(divKey) || '';
  }

  const teacherShort = teacher
    ? teacher
        .split(', ')
        .map((t) => t.replace(/^(Dr\.|Mr\.|Ms\.|Prof\.|Mrs\.)\s*/i, '').trim())
        .join(', ')
    : '';

  const isTutorial = /\bTUTORIAL\b|\bTUT\b/i.test(cleanSubject);
  const isLab =
    !isTutorial &&
    (durationMinutes >= 110 ||
      isBatchLine ||
      /\bLAB\b|\bPRACTICAL\b|\bWORKSHOP\b/i.test(cleanSubject) ||
      ['ED', 'W/S', 'IEEP', 'CEP', 'PYTH'].includes(cleanSubject));

  const isDoubt = /\bDOUBT\b/i.test(cleanSubject);
  const type: TimetableEntry['type'] = isDoubt
    ? 'doubt'
    : isLab
    ? 'lab'
    : isTutorial
    ? 'tutorial'
    : 'lecture';

  return {
    time: time24,
    startTime,
    endTime,
    subject: cleanSubject,
    type,
    room: room || '-',
    teacher: teacher || '',
    teacherShort: teacherShort || teacher || '',
  };
}

function findNearestIndex<T extends { coord: number }>(
  target: number,
  columns: T[]
): number {
  if (columns.length === 0) return -1;
  let bestIdx = 0;
  let bestDist = Math.abs(target - columns[0].coord);
  for (let i = 1; i < columns.length; i++) {
    const d = Math.abs(target - columns[i].coord);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function detectPageContext(items: PdfTextItem[]): {
  detectedDivision?: string;
  detectedBatch?: string;
} {
  const joined = items.map((i) => i.str).join(' ');
  const divMatch = joined.match(
    /\b(?:Section|Division|Div)\s*[:-]?\s*([A-Z])\b/i
  );
  const batchMatch = joined.match(/\bBatch\s*[:-]?\s*([A-Z]\d+|\d+)\b/i);
  return {
    detectedDivision: divMatch ? divMatch[1].toUpperCase() : undefined,
    detectedBatch: batchMatch ? batchMatch[1].toUpperCase() : undefined,
  };
}

/**
 * Parses a single PDF page's coordinate items assuming Format A:
 * Day names in column headers (MON..SAT) and Time ranges down the left column.
 */
function parseDaysAsColumns(
  items: PdfTextItem[],
  divisionHint?: string,
  batchHint?: string
): Record<number, TimetableEntry[]> {
  const sortedByY = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextItem[][] = [];
  const Y_TOL = 7;

  for (const it of sortedByY) {
    const found = rows.find((r) => Math.abs(r[0].y - it.y) <= Y_TOL);
    if (found) found.push(it);
    else rows.push([it]);
  }
  rows.forEach((r) => r.sort((a, b) => a.x - b.x));

  // Locate header row containing >= 3 day names (Mon, Tue, Wed, Thu, Fri, Sat)
  let headerIdx = -1;
  let dayCols: { dayNum: number; coord: number }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const cols: { dayNum: number; coord: number }[] = [];
    for (const cell of rows[i]) {
      const d = matchDayNum(cell.str);
      if (d !== null && !cols.some((c) => c.dayNum === d)) {
        cols.push({ dayNum: d, coord: cell.x });
      }
    }
    if (cols.length >= 3) {
      headerIdx = i;
      dayCols = cols.sort((a, b) => a.coord - b.coord);
      break;
    }
  }

  if (headerIdx === -1 || dayCols.length < 3) return {};

  const timeColMaxX = dayCols[0].coord - 28;
  const timeRows: {
    y: number;
    start: string;
    end: string;
    isBreak: boolean;
  }[] = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    const rowText = row.map((c) => c.str).join(' ');
    const leftText = row
      .filter((c) => c.x <= timeColMaxX + 32)
      .map((c) => c.str)
      .join(' ');
    const pair = extractTimePair(leftText) || extractTimePair(rowText);
    if (!pair) continue;
    const isBreak = /\b(recess|break|lunch)\b/i.test(rowText);
    const avgY = row.reduce((acc, c) => acc + c.y, 0) / row.length;
    timeRows.push({
      y: avgY,
      start: pair.start,
      end: pair.end,
      isBreak,
    });
  }

  if (timeRows.length === 0) return {};

  // Bucket non-header, non-time items into (timeRowIdx, dayColIdx)
  const grid: Record<string, string[]> = {};
  const rowCoords = timeRows.map((tr) => ({ coord: tr.y }));

  for (let i = headerIdx + 1; i < rows.length; i++) {
    for (const item of rows[i]) {
      if (item.x <= timeColMaxX + 12 && extractTimePair(item.str)) continue;
      if (item.x < dayCols[0].coord - 32) continue;
      if (/^(time|day|sr\.?\s*no\.?)$/i.test(item.str)) continue;
      if (/TIMETABLE COORDINATOR|HOD|DIRECTOR|PRINCIPAL/i.test(item.str)) continue;

      const rIdx = findNearestIndex(item.y, rowCoords);
      const cIdx = findNearestIndex(item.x, dayCols);
      if (rIdx === -1 || cIdx === -1) continue;
      if (timeRows[rIdx].isBreak) continue;

      const key = `${rIdx}_${dayCols[cIdx].dayNum}`;
      if (!grid[key]) grid[key] = [];
      grid[key].push(item.str);
    }
  }

  const days: Record<number, TimetableEntry[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  for (const col of dayCols) {
    for (let rIdx = 0; rIdx < timeRows.length; rIdx++) {
      if (timeRows[rIdx].isBreak) continue;
      const lines = grid[`${rIdx}_${col.dayNum}`];
      if (!lines || lines.length === 0) continue;

      let endTimeRaw = timeRows[rIdx].end;

      // Detect merged 2-hour lab cell: next non-break slot is adjacent and empty, and current text looks like a batch/lab or explicit 2-hr block
      const nextRIdx = rIdx + 1;
      const joined = lines.join(' ');
      const looksLikeLab =
        /\b(lab|practical|workshop|ed|w\/s|ieep|cep|pyth)\b/i.test(joined) ||
        /\b[A-Z]\d\s*[-:–]/i.test(joined);

      let skipNext = false;
      if (
        looksLikeLab &&
        nextRIdx < timeRows.length &&
        !timeRows[nextRIdx].isBreak &&
        (!grid[`${nextRIdx}_${col.dayNum}`] || grid[`${nextRIdx}_${col.dayNum}`].length === 0)
      ) {
        const pairDiff = normalizeClockPair(timeRows[rIdx].start, timeRows[rIdx].end);
        if (pairDiff.durationMinutes <= 70) {
          endTimeRaw = timeRows[nextRIdx].end;
          skipNext = true;
        }
      }

      const norm = normalizeClockPair(timeRows[rIdx].start, endTimeRaw);
      const entry = buildEntryFromCell({
        rawLines: lines,
        time24: norm.time24,
        startTime: norm.startTime,
        endTime: norm.endTime,
        durationMinutes: norm.durationMinutes,
        divisionHint,
        batchHint,
      });

      if (entry) {
        days[col.dayNum].push(entry);
      }
      if (skipNext) {
        rIdx += 1;
      }
    }
  }

  return days;
}

/**
 * Parses a single PDF page's coordinate items assuming Format B:
 * Time slots across column headers and Days (Mon..Sat) down the left column.
 */
function parseDaysAsRows(
  items: PdfTextItem[],
  divisionHint?: string,
  batchHint?: string
): Record<number, TimetableEntry[]> {
  const sortedByY = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextItem[][] = [];
  const Y_TOL = 7;

  for (const it of sortedByY) {
    const found = rows.find((r) => Math.abs(r[0].y - it.y) <= Y_TOL);
    if (found) found.push(it);
    else rows.push([it]);
  }
  rows.forEach((r) => r.sort((a, b) => a.x - b.x));

  // Locate header row containing >= 3 time ranges
  let headerIdx = -1;
  let timeCols: { coord: number; start: string; end: string; isBreak: boolean }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const cols: { coord: number; start: string; end: string; isBreak: boolean }[] = [];
    for (const cell of rows[i]) {
      const pair = extractTimePair(cell.str);
      if (pair) {
        cols.push({
          coord: cell.x,
          start: pair.start,
          end: pair.end,
          isBreak: false,
        });
      }
    }
    if (cols.length >= 3) {
      headerIdx = i;
      timeCols = cols.sort((a, b) => a.coord - b.coord);
      break;
    }
  }

  if (headerIdx === -1 || timeCols.length < 3) return {};

  const dayColMaxX = timeCols[0].coord - 28;
  const dayRows: { y: number; dayNum: number }[] = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    const leftText = row
      .filter((c) => c.x <= dayColMaxX + 25)
      .map((c) => c.str)
      .join(' ');
    const d = matchDayNum(leftText);
    if (d !== null) {
      const avgY = row.reduce((acc, c) => acc + c.y, 0) / row.length;
      dayRows.push({ y: avgY, dayNum: d });
    }
  }

  if (dayRows.length === 0) return {};

  const grid: Record<string, string[]> = {};
  const rowCoords = dayRows.map((dr) => ({ coord: dr.y }));

  for (let i = headerIdx + 1; i < rows.length; i++) {
    for (const item of rows[i]) {
      if (item.x <= dayColMaxX + 20 && matchDayNum(item.str) !== null) continue;
      if (item.x < timeCols[0].coord - 32) continue;

      const rIdx = findNearestIndex(item.y, rowCoords);
      const cIdx = findNearestIndex(item.x, timeCols);
      if (rIdx === -1 || cIdx === -1) continue;

      const key = `${dayRows[rIdx].dayNum}_${cIdx}`;
      if (!grid[key]) grid[key] = [];
      grid[key].push(item.str);
    }
  }

  const days: Record<number, TimetableEntry[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  for (const dr of dayRows) {
    for (let cIdx = 0; cIdx < timeCols.length; cIdx++) {
      const lines = grid[`${dr.dayNum}_${cIdx}`];
      if (!lines || lines.length === 0) continue;

      let endRaw = timeCols[cIdx].end;
      const joined = lines.join(' ');
      const looksLikeLab =
        /\b(lab|practical|workshop|ed|w\/s|ieep|cep|pyth)\b/i.test(joined) ||
        /\b[A-Z]\d\s*[-:–]/i.test(joined);

      let skipNext = false;
      const nextCIdx = cIdx + 1;
      if (
        looksLikeLab &&
        nextCIdx < timeCols.length &&
        (!grid[`${dr.dayNum}_${nextCIdx}`] || grid[`${dr.dayNum}_${nextCIdx}`].length === 0)
      ) {
        const pairDiff = normalizeClockPair(timeCols[cIdx].start, timeCols[cIdx].end);
        if (pairDiff.durationMinutes <= 70) {
          endRaw = timeCols[nextCIdx].end;
          skipNext = true;
        }
      }

      const norm = normalizeClockPair(timeCols[cIdx].start, endRaw);
      const entry = buildEntryFromCell({
        rawLines: lines,
        time24: norm.time24,
        startTime: norm.startTime,
        endTime: norm.endTime,
        durationMinutes: norm.durationMinutes,
        divisionHint,
        batchHint,
      });

      if (entry) {
        days[dr.dayNum].push(entry);
      }
      if (skipNext) {
        cIdx += 1;
      }
    }
  }

  return days;
}

function countSlots(days: Record<number, TimetableEntry[]>): number {
  return Object.values(days).reduce((acc, arr) => acc + arr.length, 0);
}

/**
 * Parses coordinate PDF items for a single page (auto-trying Days-as-Columns and Days-as-Rows).
 */
export function parseFullTimetableFromPageItems(
  items: PdfTextItem[],
  pageNum: number,
  divisionHint?: string,
  batchHint?: string
): ParsedFullTimetablePage | null {
  const cleanItems = items
    .map((it) => ({ ...it, str: (it.str || '').trim() }))
    .filter((it) => it.str.length > 0);
  if (cleanItems.length === 0) return null;

  const ctx = detectPageContext(cleanItems);
  const effDiv = ctx.detectedDivision || divisionHint;
  const effBatch = ctx.detectedBatch || batchHint;

  const colDays = parseDaysAsColumns(cleanItems, effDiv, effBatch);
  const rowDays = parseDaysAsRows(cleanItems, effDiv, effBatch);

  const colCount = countSlots(colDays);
  const rowCount = countSlots(rowDays);

  const chosenDays = colCount >= rowCount ? colDays : rowDays;
  const totalSlots = Math.max(colCount, rowCount);

  if (totalSlots === 0) return null;

  const labelParts = [`Page ${pageNum}`];
  if (ctx.detectedDivision) labelParts.push(`Section ${ctx.detectedDivision}`);
  if (ctx.detectedBatch) labelParts.push(`Batch ${ctx.detectedBatch}`);

  return {
    pageNum,
    label: labelParts.join(' • '),
    detectedDivision: ctx.detectedDivision,
    detectedBatch: ctx.detectedBatch,
    days: chosenDays,
    totalSlots,
  };
}

/**
 * Parses plain text or pasted OCR timetable (supports Day sections like "Monday\n08:30-09:30 CAL"
 * OR tabular rows like "Time Mon Tue Wed Thu Fri Sat").
 */
export function parseFullTimetableFromPlainText(
  rawText: string,
  divisionHint?: string,
  batchHint?: string
): ParsedFullTimetablePage | null {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const ctx = detectPageContext(lines.map((l, i) => ({ str: l, x: 0, y: 1000 - i * 10 })));
  const effDiv = ctx.detectedDivision || divisionHint;
  const effBatch = ctx.detectedBatch || batchHint;

  const days: Record<number, TimetableEntry[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  let activeDay: number | null = null;
  let tableDays: number[] = [];

  for (const line of lines) {
    // Tabular header: "Time Mon Tue Wed Thu Fri [Sat]"
    const headerTokens = line.split(/\s+/);
    const matchedCols = headerTokens
      .map((tok) => matchDayNum(tok))
      .filter((d): d is number => d !== null);
    if (matchedCols.length >= 3 && /^(time|day)/i.test(headerTokens[0])) {
      tableDays = matchedCols;
      activeDay = null;
      continue;
    }

    // Tabular time row if header matched
    if (tableDays.length >= 3) {
      const pairMatch = line.match(
        /^(\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?\s*:?\s*[-–—to]+\s*\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?)\s+(.+)$/i
      );
      if (pairMatch) {
        const pair = extractTimePair(pairMatch[1]);
        if (pair) {
          const norm = normalizeClockPair(pair.start, pair.end);
          const restTokens = pairMatch[2].trim().split(/\s+/);
          if (restTokens.length === tableDays.length) {
            tableDays.forEach((dayNum, idx) => {
              const entry = buildEntryFromCell({
                rawLines: [restTokens[idx]],
                time24: norm.time24,
                startTime: norm.startTime,
                endTime: norm.endTime,
                durationMinutes: norm.durationMinutes,
                divisionHint: effDiv,
                batchHint: effBatch,
              });
              if (entry) days[dayNum].push(entry);
            });
          }
          continue;
        }
      }
    }

    // Standalone Day heading: "Monday", "TUESDAY:", etc.
    const dayOnly = matchDayNum(line.replace(/[:\-–]/g, '').trim());
    if (dayOnly !== null && line.split(/\s+/).length <= 2 && !extractTimePair(line)) {
      activeDay = dayOnly;
      tableDays = [];
      continue;
    }

    // Inline Day + time or activeDay + time: "08:30-09:30 CAL (B-314)"
    const lineDay = matchDayNum(line.split(/\s+/)[0] || '');
    const pair = extractTimePair(line);
    if (pair && (activeDay !== null || lineDay !== null)) {
      const targetDay = lineDay !== null ? lineDay : activeDay!;
      const norm = normalizeClockPair(pair.start, pair.end);
      const stripped = line
        .replace(/^(mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday)\b\s*[:-]?\s*/i, '')
        .replace(
          /(\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?\s*:?\s*[-–—to]+\s*\d{1,2}\s*[:.]\s*\d{2}(?:\s*(?:AM|PM))?)/i,
          ''
        )
        .trim();

      const entry = buildEntryFromCell({
        rawLines: [stripped],
        time24: norm.time24,
        startTime: norm.startTime,
        endTime: norm.endTime,
        durationMinutes: norm.durationMinutes,
        divisionHint: effDiv,
        batchHint: effBatch,
      });
      if (entry) {
        days[targetDay].push(entry);
      }
    }
  }

  const totalSlots = countSlots(days);
  if (totalSlots === 0) return null;

  return {
    pageNum: 1,
    label: 'Pasted Text',
    detectedDivision: effDiv,
    detectedBatch: effBatch,
    days,
    totalSlots,
  };
}

let _pdfJsPromise: Promise<any> | null = null;

function loadBrowserPdfJs(): Promise<any> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('PDF parsing requires a browser environment.'));
  }
  const win = window as any;
  if (win.pdfjsLib) return Promise.resolve(win.pdfjsLib);
  if (_pdfJsPromise) return _pdfJsPromise;

  _pdfJsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-pdfjs="true"]') as HTMLScriptElement | null;
    if (existing) {
      if (win.pdfjsLib) {
        resolve(win.pdfjsLib);
        return;
      }
      existing.addEventListener('load', () => resolve(win.pdfjsLib));
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load PDF engine (/pdf.min.js).'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = '/pdf.min.js';
    script.async = true;
    script.dataset.pdfjs = 'true';
    script.onload = () => {
      if (win.pdfjsLib) {
        if (win.pdfjsLib.GlobalWorkerOptions) {
          win.pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
        }
        resolve(win.pdfjsLib);
      } else {
        reject(new Error('PDF engine loaded without pdfjsLib global.'));
      }
    };
    script.onerror = () => {
      _pdfJsPromise = null;
      reject(new Error('Failed to load PDF engine (/pdf.min.js).'));
    };
    document.head.appendChild(script);
  });

  return _pdfJsPromise;
}

/**
 * Extracts all candidate weekly timetable pages from an uploaded full-timetable PDF ArrayBuffer.
 */
export async function parseFullTimetablePdfBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  divisionHint?: string,
  batchHint?: string
): Promise<ParsedFullTimetablePage[]> {
  const pdfjsLib = await loadBrowserPdfJs();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    disableWorker: true,
    isEvalSupported: false,
  });

  const pdf = await loadingTask.promise;
  const pages: ParsedFullTimetablePage[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const items: PdfTextItem[] = [];
    for (const rawItem of textContent.items as any[]) {
      if (!rawItem || typeof rawItem.str !== 'string') continue;
      const transform = rawItem.transform || [1, 0, 0, 1, 0, 0];
      items.push({
        str: rawItem.str,
        x: Number(transform[4] || 0),
        y: Number(transform[5] || 0),
        width: rawItem.width,
      });
    }

    const parsedPage = parseFullTimetableFromPageItems(
      items,
      pageNum,
      divisionHint,
      batchHint
    );
    if (parsedPage) {
      pages.push(parsedPage);
    } else if (items.length > 0) {
      // Plain-text fallback on flattened PDF pages
      const lineSorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
      const plainLines: string[] = [];
      let lastY: number | null = null;
      let curLine: string[] = [];
      for (const it of lineSorted) {
        if (lastY !== null && Math.abs(it.y - lastY) > 7) {
          plainLines.push(curLine.join(' '));
          curLine = [];
        }
        curLine.push(it.str);
        lastY = it.y;
      }
      if (curLine.length > 0) plainLines.push(curLine.join(' '));

      const plainParsed = parseFullTimetableFromPlainText(
        plainLines.join('\n'),
        divisionHint,
        batchHint
      );
      if (plainParsed) {
        pages.push({
          ...plainParsed,
          pageNum,
          label: `Page ${pageNum}`,
        });
      }
    }
  }

  // Sort best-matching page for user's division/batch to the front
  const cleanDiv = normalizeDivisionKey(divisionHint || '');
  const cleanBatch = (batchHint || '').trim().toUpperCase();
  pages.sort((a, b) => {
    const score = (p: ParsedFullTimetablePage) => {
      let s = 0;
      if (cleanBatch && p.detectedBatch === cleanBatch) s += 10;
      if (cleanDiv && p.detectedDivision === cleanDiv) s += 5;
      return s;
    };
    return score(b) - score(a) || a.pageNum - b.pageNum;
  });

  if (pages.length === 0 && fileName) {
    return [];
  }
  return pages;
}

initFullTimetablePdfService();
