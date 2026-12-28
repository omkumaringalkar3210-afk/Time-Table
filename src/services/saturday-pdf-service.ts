import {
  TimetableEntry,
  getDivisionFacultyMap,
  getDivisionDefaultRoom,
} from '@/data/timetable-data';
import { storageGet, storageSet, storageRemove } from '@/storage/preferences-storage';

export const SATURDAY_PDF_OVERRIDE_KEY = 'campus_timetable_saturday_pdf_v1';

export interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width?: number;
}

export interface ParsedSaturdaySpecialSchedule {
  scheduleDate: string; // e.g. "26/12/2026"
  sourceFileName: string;
  importedAt: string;
  /** Division letter ("A".."N") -> Room string (e.g. "B-314") */
  rooms: Record<string, string>;
  /** Division letter ("A".."N") -> TimetableEntry[] */
  divisions: Record<string, TimetableEntry[]>;
}

let _saturdayPdfCache: ParsedSaturdaySpecialSchedule | null = null;
let _saturdayInitDone = false;

export async function initSaturdayPdfService(): Promise<void> {
  if (_saturdayInitDone) return;
  try {
    const raw = await storageGet(SATURDAY_PDF_OVERRIDE_KEY);
    if (raw) {
      _saturdayPdfCache = JSON.parse(raw) as ParsedSaturdaySpecialSchedule;
    }
  } catch (e) {
    console.warn('Failed to load Saturday PDF override:', e);
    _saturdayPdfCache = null;
  } finally {
    _saturdayInitDone = true;
  }
}

export function getSaturdayPdfSchedule(): ParsedSaturdaySpecialSchedule | null {
  return _saturdayPdfCache;
}

export function getSaturdayPdfDivisionSlots(divisionId: string): TimetableEntry[] | null {
  if (!_saturdayPdfCache) return null;
  const cleanDiv = normalizeDivisionKey(divisionId);
  return _saturdayPdfCache.divisions[cleanDiv] || null;
}

export async function saveSaturdayPdfSchedule(
  parsed: ParsedSaturdaySpecialSchedule
): Promise<void> {
  _saturdayPdfCache = parsed;
  _saturdayInitDone = true;
  await storageSet(SATURDAY_PDF_OVERRIDE_KEY, JSON.stringify(parsed));
}

export async function clearSaturdayPdfSchedule(): Promise<void> {
  _saturdayPdfCache = null;
  _saturdayInitDone = true;
  await storageRemove(SATURDAY_PDF_OVERRIDE_KEY);
}

export function normalizeDivisionKey(divisionId: string): string {
  return (divisionId || '')
    .trim()
    .toUpperCase()
    .replace(/^SECTION\s+/i, '')
    .replace(/^DIV(?:ISION)?\s+/i, '');
}

function formatTimeRange(startRaw: string, endRaw: string): {
  time24: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
} {
  const normalizeClock = (raw: string): [number, number] => {
    const cleaned = raw.replace(/[:\s]+/g, ':').replace(/^:/, '').replace(/:$/, '');
    const [hStr, mStr] = cleaned.split(':');
    let h = parseInt(hStr || '8', 10);
    const m = parseInt(mStr || '30', 10);
    // College hours run 08:00 AM through 06:00 PM; treat 01:00..06:59 as 13:00..18:59
    if (h >= 1 && h <= 6) {
      h += 12;
    }
    return [h, m];
  };

  const [sh, sm] = normalizeClock(startRaw);
  const [eh, em] = normalizeClock(endRaw);
  const durationMinutes = Math.max(0, eh * 60 + em - (sh * 60 + sm));

  const to24 = (h: number, m: number) =>
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  const toAmPm = (h: number, m: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  return {
    time24: `${to24(sh, sm)} – ${to24(eh, em)}`,
    startTime: toAmPm(sh, sm),
    endTime: toAmPm(eh, em),
    durationMinutes,
  };
}

function extractTimePairFromString(text: string): { start: string; end: string } | null {
  // Matches "08:30-09:30", "09:30:-10:30", "10:45 - 11:45", "1:30-2:30"
  const m = text.match(/(\d{1,2}\s*:\s*\d{2})\s*:?\s*[-–]\s*(\d{1,2}\s*:\s*\d{2})/);
  if (!m) return null;
  return {
    start: m[1].replace(/\s+/g, ''),
    end: m[2].replace(/\s+/g, ''),
  };
}

function buildEntryFromSubject(
  divisionKey: string,
  subjectRaw: string,
  room: string,
  time24: string,
  startTime: string,
  endTime: string,
  durationMinutes = 60
): TimetableEntry {
  const cleanSubject = subjectRaw.replace(/\s+/g, ' ').trim().toUpperCase();
  const facultyMap = getDivisionFacultyMap(divisionKey);
  let teacher = facultyMap[cleanSubject] || '';
  if (!teacher && cleanSubject.includes('/')) {
    const parts = cleanSubject.split('/').map((p) => p.trim());
    const found = parts.map((p) => facultyMap[p]).filter(Boolean);
    if (found.length > 0 && found.length <= 2) {
      teacher = found.join(', ');
    }
  }
  const teacherShort = teacher
    ? teacher
        .split(', ')
        .map((t) => t.replace(/^(Dr\.|Mr\.|Ms\.|Prof\.)\s*/i, '').trim())
        .join(', ')
    : '';

  const isLab =
    durationMinutes >= 110 ||
    cleanSubject === 'ED' ||
    cleanSubject === 'W/S' ||
    cleanSubject === 'IEEP' ||
    cleanSubject === 'CEP' ||
    cleanSubject === 'PYTH' ||
    cleanSubject.includes('LAB');

  return {
    time: time24,
    startTime,
    endTime,
    subject: cleanSubject,
    type: isLab ? 'lab' : 'lecture',
    room: room || getDivisionDefaultRoom(divisionKey) || '-',
    teacher: teacher || '',
    teacherShort: teacherShort || teacher || '',
  };
}

/**
 * Parses coordinate-positioned PDF items (from pdfjs) representing the JSPM RSCOE
 * Saturday Special Schedule table (supports multi-section blocks like A..G and H..N).
 */
export function parseSaturdayScheduleFromPdfItems(
  items: PdfTextItem[],
  sourceFileName = 'Special Schedule.pdf'
): ParsedSaturdaySpecialSchedule {
  const cleanItems = items
    .map((it) => ({
      ...it,
      str: (it.str || '').trim(),
    }))
    .filter((it) => it.str.length > 0);

  // Extract schedule date if present (e.g. "Date: 26/12/2026 (SATURDAY)")
  const fullJoinedText = cleanItems.map((i) => i.str).join(' ');
  const dateMatch = fullJoinedText.match(/Date\s*:?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i);
  const scheduleDate = dateMatch ? dateMatch[1] : 'Saturday Special';

  // Group items into visual rows by Y coordinate (PDF y increases upward; sort top-down)
  const sortedByY = [...cleanItems].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextItem[][] = [];
  const Y_TOLERANCE = 7;

  for (const item of sortedByY) {
    const existingRow = rows.find(
      (r) => Math.abs(r[0].y - item.y) <= Y_TOLERANCE
    );
    if (existingRow) {
      existingRow.push(item);
    } else {
      rows.push([item]);
    }
  }

  for (const r of rows) {
    r.sort((a, b) => a.x - b.x);
  }

  const divisions: Record<string, TimetableEntry[]> = {};
  const rooms: Record<string, string> = {};

  interface SectionColumn {
    division: string;
    x: number;
  }

  let activeColumns: SectionColumn[] = [];
  let activeTimeColMaxX = 0;

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx];
    const rowText = row.map((r) => r.str).join(' ');

    // Detect header row: starts with "Time" and contains single-letter division columns (A..Z)
    const hasTimeHeader = row.some((c) => /^Time$/i.test(c.str));
    const singleLetters = row.filter((c) => /^[A-Z]$/i.test(c.str));

    if ((hasTimeHeader && singleLetters.length >= 2) || singleLetters.length >= 5) {
      const timeItem = row.find((c) => /^Time$/i.test(c.str));
      activeColumns = singleLetters.map((c) => ({
        division: c.str.toUpperCase(),
        x: c.x,
      }));
      activeTimeColMaxX = timeItem
        ? (timeItem.x + activeColumns[0].x) / 2
        : activeColumns[0].x - 20;
      for (const col of activeColumns) {
        if (!divisions[col.division]) {
          divisions[col.division] = [];
        }
      }
      continue;
    }

    if (activeColumns.length === 0) continue;

    // Detect Location row ("Location B-304 B-204 ...")
    const isLocationRow = row.some((c) => /^Location$/i.test(c.str));
    if (isLocationRow) {
      const blockRooms: Record<string, string[]> = {};
      for (const cell of row) {
        if (/^Location$/i.test(cell.str) || cell.x < activeTimeColMaxX) continue;
        const nearest = findNearestColumn(cell.x, activeColumns);
        if (nearest) {
          if (!blockRooms[nearest.division]) blockRooms[nearest.division] = [];
          blockRooms[nearest.division].push(cell.str);
        }
      }
      for (const [divKey, parts] of Object.entries(blockRooms)) {
        rooms[divKey] = parts.join(' ').trim();
      }
      continue;
    }

    // Stop active table section when reaching signatures/footer
    if (/TIMETABLE COORDINATOR|HOD|DIRECTOR/i.test(rowText)) {
      activeColumns = [];
      continue;
    }

    // Skip recess/break rows
    if (/RECESS|LUNCH|BREAK/i.test(rowText)) {
      continue;
    }

    // Detect time slot row (leftmost cell or combined time text matches HH:MM-HH:MM)
    const timeCandidates = row.filter((c) => c.x <= activeTimeColMaxX + 28);
    const timeText = timeCandidates.map((c) => c.str).join('');
    const timePair = extractTimePairFromString(timeText);
    if (!timePair) continue;

    const { time24, startTime, endTime, durationMinutes } = formatTimeRange(
      timePair.start,
      timePair.end
    );

    // Map each remaining cell in the row to its nearest active division column
    const cellByDiv: Record<string, string[]> = {};
    for (const cell of row) {
      if (cell.x <= activeTimeColMaxX + 22 && extractTimePairFromString(cell.str)) {
        continue;
      }
      if (cell.x < activeColumns[0].x - 28) continue;

      const nearest = findNearestColumn(cell.x, activeColumns);
      if (nearest) {
        if (!cellByDiv[nearest.division]) cellByDiv[nearest.division] = [];
        cellByDiv[nearest.division].push(cell.str);
      }
    }

    for (const col of activeColumns) {
      const tokens = cellByDiv[col.division];
      if (!tokens || tokens.length === 0) continue;
      const subjectText = tokens.join(' ').trim();
      if (!subjectText || /^[-–]+$/.test(subjectText)) continue;

      const room = rooms[col.division] || getDivisionDefaultRoom(col.division) || '';
      const entry = buildEntryFromSubject(
        col.division,
        subjectText,
        room,
        time24,
        startTime,
        endTime,
        durationMinutes
      );
      divisions[col.division].push(entry);
    }
  }

  return {
    scheduleDate,
    sourceFileName,
    importedAt: new Date().toISOString(),
    rooms,
    divisions,
  };
}

function findNearestColumn<T extends { x: number }>(
  x: number,
  columns: T[]
): T | null {
  if (columns.length === 0) return null;
  let best = columns[0];
  let bestDist = Math.abs(x - best.x);
  for (let i = 1; i < columns.length; i++) {
    const dist = Math.abs(x - columns[i].x);
    if (dist < bestDist) {
      best = columns[i];
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Normalizes spaced multi-word subjects or slash subjects inside plain OCR text lines
 */
function tokenizeSubjectLine(rawSubjects: string): string[] {
  const normalized = rawSubjects
    .replace(/\s*\/\s*/g, '/')
    .replace(/\bBCVS\s+I\b/gi, 'BCVS_I')
    .replace(/\bPROF\s+ENG\b/gi, 'PROF_ENG')
    .trim();

  return normalized
    .split(/\s+/)
    .map((tok) => tok.replace(/_/g, ' '))
    .filter(Boolean);
}

/**
 * Fallback parser for plain OCR or pasted schedule text lines
 */
export function parseSaturdayScheduleFromPlainText(
  rawText: string,
  sourceFileName = 'Pasted Schedule'
): ParsedSaturdaySpecialSchedule {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const dateMatch = rawText.match(/Date\s*:?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i);
  const scheduleDate = dateMatch ? dateMatch[1] : 'Saturday Special';

  const divisions: Record<string, TimetableEntry[]> = {};
  const rooms: Record<string, string> = {};

  let currentDivs: string[] = [];

  for (const line of lines) {
    const headerMatch = line.match(/^Time\s+([A-Z](?:\s+[A-Z])+)$/i);
    if (headerMatch) {
      currentDivs = headerMatch[1]
        .trim()
        .split(/\s+/)
        .map((d) => d.toUpperCase());
      for (const d of currentDivs) {
        if (!divisions[d]) divisions[d] = [];
      }
      continue;
    }

    const locMatch = line.match(/^Location\s+(.+)$/i);
    if (locMatch && currentDivs.length > 0) {
      const locTokens = locMatch[1].trim().split(/\s+/);
      currentDivs.forEach((d, idx) => {
        if (locTokens[idx]) {
          rooms[d] = locTokens[idx];
        }
      });
      continue;
    }

    const timeMatch = line.match(
      /^(\d{1,2}\s*:\s*\d{2}\s*:?\s*[-–]\s*\d{1,2}\s*:\s*\d{2})\s+(.+)$/
    );
    if (timeMatch && currentDivs.length > 0) {
      const pair = extractTimePairFromString(timeMatch[1]);
      if (!pair) continue;
      const { time24, startTime, endTime, durationMinutes } = formatTimeRange(
        pair.start,
        pair.end
      );
      const tokens = tokenizeSubjectLine(timeMatch[2]);

      if (tokens.length === currentDivs.length) {
        currentDivs.forEach((d, idx) => {
          const subj = tokens[idx];
          if (!subj || /^[-–]+$/.test(subj)) return;
          divisions[d].push(
            buildEntryFromSubject(
              d,
              subj,
              rooms[d] || getDivisionDefaultRoom(d) || '',
              time24,
              startTime,
              endTime,
              durationMinutes
            )
          );
        });
      }
    }
  }

  return {
    scheduleDate,
    sourceFileName,
    importedAt: new Date().toISOString(),
    rooms,
    divisions,
  };
}

let _pdfJsPromise: Promise<any> | null = null;

/**
 * Loads pdf.min.js from /pdf.min.js at runtime in browser so Metro bundler never touches Node canvas/fs.
 */
function loadBrowserPdfJs(): Promise<any> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('PDF parsing requires a browser environment.'));
  }
  const win = window as any;
  if (win.pdfjsLib) {
    return Promise.resolve(win.pdfjsLib);
  }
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
 * Extracts coordinate text items from an uploaded PDF ArrayBuffer in browser/Web.
 */
export async function parseSaturdayPdfBuffer(
  buffer: ArrayBuffer,
  fileName: string
): Promise<ParsedSaturdaySpecialSchedule> {
  const pdfjsLib = await loadBrowserPdfJs();

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    disableWorker: true,
    isEvalSupported: false,
  });

  const pdf = await loadingTask.promise;
  const allItems: PdfTextItem[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    const pageYOffset = (pageNum - 1) * (viewport.height + 100);

    for (const rawItem of textContent.items as any[]) {
      if (!rawItem || typeof rawItem.str !== 'string') continue;
      const transform = rawItem.transform || [1, 0, 0, 1, 0, 0];
      const x = Number(transform[4] || 0);
      const y = Number(transform[5] || 0) - pageYOffset;
      allItems.push({
        str: rawItem.str,
        x,
        y,
        width: rawItem.width,
      });
    }
  }

  let parsed = parseSaturdayScheduleFromPdfItems(allItems, fileName);

  if (Object.keys(parsed.divisions).length === 0) {
    const fallbackText = allItems.map((i) => i.str).join('\n');
    parsed = parseSaturdayScheduleFromPlainText(fallbackText, fileName);
  }

  return parsed;
}

initSaturdayPdfService();
