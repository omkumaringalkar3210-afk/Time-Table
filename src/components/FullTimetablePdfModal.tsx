import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/theme-context';
import { GlassShadows } from '@/theme/glass-theme';
import { TimetableEntry } from '@/data/timetable-data';
import {
  ParsedFullTimetablePage,
  StoredFullTimetablePdf,
  parseFullTimetablePdfBuffer,
  parseFullTimetableFromPlainText,
  saveFullTimetablePdf,
  clearFullTimetablePdf,
  getFullTimetablePdf,
} from '@/services/full-timetable-pdf-service';

const PREVIEW_DAYS = [
  { dayNum: 1, code: 'MON' },
  { dayNum: 2, code: 'TUE' },
  { dayNum: 3, code: 'WED' },
  { dayNum: 4, code: 'THU' },
  { dayNum: 5, code: 'FRI' },
  { dayNum: 6, code: 'SAT' },
];

interface FullTimetablePdfModalProps {
  visible: boolean;
  scheduleKey: string;
  divisionId: string;
  batchId: string;
  onClose: () => void;
  onApplied: (stored: StoredFullTimetablePdf | null, message: string) => void;
}

export function FullTimetablePdfModal({
  visible,
  scheduleKey,
  divisionId,
  batchId,
  onClose,
  onApplied,
}: FullTimetablePdfModalProps) {
  const { theme, isDark } = useTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [parsing, setParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fileName, setFileName] = useState('Full Timetable.pdf');
  const [candidatePages, setCandidatePages] = useState<ParsedFullTimetablePage[]>([]);
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [previewDayNum, setPreviewDayNum] = useState(1);
  const [showPasteMode, setShowPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [existingStored, setExistingStored] = useState<StoredFullTimetablePdf | null>(null);

  useEffect(() => {
    if (visible) {
      setExistingStored(getFullTimetablePdf(scheduleKey));
      setCandidatePages([]);
      setSelectedPageIdx(0);
      setPreviewDayNum(1);
      setErrorMsg(null);
      setShowPasteMode(Platform.OS !== 'web');
    }
  }, [visible, scheduleKey]);

  if (!visible) return null;

  const selectedCandidate = candidatePages[selectedPageIdx] || null;
  const activeDaysMap: Record<number, TimetableEntry[]> | null = selectedCandidate
    ? selectedCandidate.days
    : existingStored
    ? existingStored.days
    : null;

  const handleFileChange = async (event: any) => {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setParsing(true);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const pages = await parseFullTimetablePdfBuffer(
        buffer,
        file.name,
        divisionId,
        batchId
      );
      if (pages.length === 0) {
        setErrorMsg(
          'Could not detect a weekly timetable grid in this PDF. Try a text-based timetable PDF or paste the schedule text below.'
        );
        setCandidatePages([]);
        setShowPasteMode(true);
      } else {
        setCandidatePages(pages);
        setSelectedPageIdx(0);
        const firstDayWithSlots =
          PREVIEW_DAYS.find((d) => (pages[0].days[d.dayNum] || []).length > 0)?.dayNum || 1;
        setPreviewDayNum(firstDayWithSlots);
      }
    } catch (err: any) {
      console.warn('Full timetable PDF parse error:', err);
      setErrorMsg(
        err?.message ||
          'Failed to read this PDF (it may be a scanned image). Paste your schedule text below as a fallback.'
      );
      setShowPasteMode(true);
    } finally {
      setParsing(false);
      if (event?.target) {
        event.target.value = '';
      }
    }
  };

  const handlePickPdf = () => {
    if (Platform.OS === 'web' && fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      setShowPasteMode(true);
    }
  };

  const handleParsePasted = () => {
    setErrorMsg(null);
    if (!pastedText.trim()) {
      setErrorMsg('Please paste your weekly timetable text first.');
      return;
    }
    const parsed = parseFullTimetableFromPlainText(pastedText, divisionId, batchId);
    if (!parsed) {
      setErrorMsg(
        'Could not match days & time slots. Example: "Monday" followed by "08:30-09:30 CAL (B-314)".'
      );
      return;
    }
    setFileName('Pasted Weekly Timetable');
    setCandidatePages([parsed]);
    setSelectedPageIdx(0);
    const firstDayWithSlots =
      PREVIEW_DAYS.find((d) => (parsed.days[d.dayNum] || []).length > 0)?.dayNum || 1;
    setPreviewDayNum(firstDayWithSlots);
  };

  const handleApply = async () => {
    if (!selectedCandidate || !scheduleKey) return;
    const stored: StoredFullTimetablePdf = {
      sourceFileName: fileName,
      importedAt: new Date().toISOString(),
      selectedPageLabel: selectedCandidate.label,
      days: selectedCandidate.days,
    };
    await saveFullTimetablePdf(scheduleKey, stored);
    setExistingStored(stored);
    onApplied(
      stored,
      `Full weekly timetable imported (${selectedCandidate.totalSlots} classes across Mon–Sat)!`
    );
    onClose();
  };

  const handleRestoreOfficial = async () => {
    if (!scheduleKey) return;
    await clearFullTimetablePdf(scheduleKey);
    setExistingStored(null);
    setCandidatePages([]);
    onApplied(null, 'Restored official built-in weekly timetable.');
    onClose();
  };

  const previewSlots = activeDaysMap ? activeDaysMap[previewDayNum] || [] : [];
  const totalWeekSlots = activeDaysMap
    ? Object.values(activeDaysMap).reduce((sum, arr) => sum + arr.length, 0)
    : 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          { backgroundColor: theme.bgModalOverlay },
          Platform.select({
            web: {
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
            } as any,
          }),
        ]}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.bgModalCard,
              borderColor: theme.cyanBorder,
            },
            Platform.select({
              web: {
                backdropFilter: 'blur(36px) saturate(180%)',
                WebkitBackdropFilter: 'blur(36px) saturate(180%)',
                boxShadow: theme.shadowLiveCard,
              } as any,
              default: GlassShadows.cardSoft,
            }),
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.borderMuted }]}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconBadge, { backgroundColor: theme.cyanDim }]}>
                <Ionicons name="calendar-outline" size={20} color={theme.cyan} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.eyebrow, { color: theme.cyan }]}>
                  FULL WEEK AUTO-SYNC
                </Text>
                <Text style={[styles.title, { color: theme.textPrimary }]}>
                  Import Full Timetable PDF
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.bgGlass },
                Platform.select({ web: { cursor: 'pointer' } as any }),
              ]}
            >
              <Ionicons name="close" size={20} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <Text style={[styles.desc, { color: theme.textSecondary }]}>
              Upload any weekly college timetable PDF (Mon–Sat grid or day-by-day schedule). Automatically extracts classes, labs, rooms, and timings for Section {divisionId} • Batch {batchId}.
            </Text>

            {Platform.OS === 'web' && (
              <input
                ref={fileInputRef as any}
                type="file"
                accept=".pdf,application/pdf"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            )}

            {Platform.OS === 'web' && (
              <Pressable
                onPress={handlePickPdf}
                disabled={parsing}
                style={({ pressed }) => [
                  styles.uploadBox,
                  {
                    backgroundColor: theme.bgPillAction,
                    borderColor: theme.cyanBorderActive,
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                  pressed && { opacity: 0.85 },
                ]}
              >
                {parsing ? (
                  <ActivityIndicator color={theme.cyan} size="small" />
                ) : (
                  <Ionicons name="cloud-upload-outline" size={28} color={theme.cyan} />
                )}
                <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
                  {parsing ? 'Scanning Full Timetable PDF...' : 'Choose Full Timetable PDF'}
                </Text>
                <Text style={[styles.uploadSub, { color: theme.textMuted }]}>
                  Supports horizontal or vertical weekly grids, batch splits ({batchId}) & multi-page PDFs
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => setShowPasteMode(!showPasteMode)}
              style={[
                styles.pasteToggleRow,
                Platform.select({ web: { cursor: 'pointer' } as any }),
              ]}
            >
              <Ionicons
                name={showPasteMode ? 'chevron-up' : 'clipboard-outline'}
                size={14}
                color={theme.cyan}
              />
              <Text style={[styles.pasteToggleText, { color: theme.cyan }]}>
                {showPasteMode
                  ? 'Hide text paste box'
                  : 'Or paste full week text directly'}
              </Text>
            </Pressable>

            {showPasteMode && (
              <View style={styles.pasteContainer}>
                <TextInput
                  multiline
                  value={pastedText}
                  onChangeText={setPastedText}
                  placeholder={`Paste lines like:\nMonday\n08:30-09:30 CAL (B-314)\n09:30-10:30 IKS\n10:45-12:45 CHEM Lab\nTuesday\n08:30-10:30 ICPDS Lab`}
                  placeholderTextColor={theme.textDim}
                  style={[
                    styles.pasteInput,
                    {
                      backgroundColor: theme.bgInput,
                      borderColor: theme.borderMuted,
                      color: theme.textPrimary,
                    },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                />
                <Pressable
                  onPress={handleParsePasted}
                  style={[
                    styles.parseTextBtn,
                    {
                      backgroundColor: theme.bgPillAction,
                      borderColor: theme.borderAction,
                    },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                  ]}
                >
                  <Text style={[styles.parseTextBtnLabel, { color: theme.cyan }]}>
                    Auto-Fetch Weekly Schedule From Text
                  </Text>
                </Pressable>
              </View>
            )}

            {Boolean(errorMsg) && (
              <View style={[styles.errorBox, { backgroundColor: theme.roseDim }]}>
                <Ionicons name="alert-circle" size={16} color={theme.rose} />
                <Text style={[styles.errorText, { color: theme.rose }]}>
                  {errorMsg}
                </Text>
              </View>
            )}

            {/* Multi-Page Selector if PDF had >1 timetable page */}
            {candidatePages.length > 1 && (
              <View style={styles.pagePickerWrap}>
                <Text style={[styles.pagePickerLabel, { color: theme.textMuted }]}>
                  DETECTED TIMETABLE PAGES ({candidatePages.length}):
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.pageChipsRow}
                >
                  {candidatePages.map((pg, idx) => {
                    const isSel = idx === selectedPageIdx;
                    return (
                      <Pressable
                        key={`${pg.pageNum}_${idx}`}
                        onPress={() => setSelectedPageIdx(idx)}
                        style={[
                          styles.pageChip,
                          {
                            backgroundColor: isSel
                              ? theme.bgPillSelected
                              : theme.bgGlass,
                            borderColor: isSel
                              ? theme.cyanBorderActive
                              : theme.borderMuted,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                        ]}
                      >
                        <Text
                          style={[
                            styles.pageChipText,
                            { color: isSel ? theme.cyan : theme.textSecondary },
                          ]}
                        >
                          {pg.label} ({pg.totalSlots})
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Day-by-Day Preview */}
            {activeDaysMap && (
              <View
                style={[
                  styles.previewCard,
                  {
                    backgroundColor: theme.bgGlass,
                    borderColor: selectedCandidate ? theme.emerald : theme.cyanBorder,
                  },
                ]}
              >
                <View style={styles.previewHeader}>
                  <Text
                    style={[
                      styles.previewBadge,
                      { color: selectedCandidate ? theme.emerald : theme.cyan },
                    ]}
                  >
                    {selectedCandidate ? 'READY TO APPLY' : 'ACTIVE IMPORTED PDF'}
                  </Text>
                  <Text style={[styles.previewCount, { color: theme.textMuted }]}>
                    {totalWeekSlots} sessions/week
                  </Text>
                </View>

                <Text style={[styles.previewFile, { color: theme.textPrimary }]}>
                  {selectedCandidate ? fileName : existingStored?.sourceFileName}
                </Text>

                {/* Preview Day Tabs */}
                <View style={styles.dayTabsRow}>
                  {PREVIEW_DAYS.map((d) => {
                    const isSel = previewDayNum === d.dayNum;
                    const count = (activeDaysMap[d.dayNum] || []).length;
                    return (
                      <Pressable
                        key={d.dayNum}
                        onPress={() => setPreviewDayNum(d.dayNum)}
                        style={[
                          styles.dayTab,
                          {
                            backgroundColor: isSel
                              ? theme.bgPillSelected
                              : theme.bgCard,
                            borderColor: isSel
                              ? theme.cyanBorderActive
                              : theme.borderMuted,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayTabCode,
                            { color: isSel ? theme.cyan : theme.textSecondary },
                          ]}
                        >
                          {d.code}
                        </Text>
                        <Text
                          style={[styles.dayTabCount, { color: theme.textMuted }]}
                        >
                          {count}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {previewSlots.length === 0 ? (
                  <Text style={[styles.noDaySlots, { color: theme.textMuted }]}>
                    No classes extracted for this day.
                  </Text>
                ) : (
                  <View style={styles.slotsList}>
                    {previewSlots.map((slot, idx) => (
                      <View
                        key={`${slot.startTime}_${slot.subject}_${idx}`}
                        style={[
                          styles.previewSlotRow,
                          {
                            backgroundColor: isDark
                              ? 'rgba(255, 255, 255, 0.04)'
                              : 'rgba(255, 255, 255, 0.78)',
                            borderColor: theme.borderMuted,
                          },
                        ]}
                      >
                        <Text style={[styles.previewTime, { color: theme.textSecondary }]}>
                          {slot.startTime} – {slot.endTime}
                        </Text>
                        <View style={{ flex: 1, paddingHorizontal: 8 }}>
                          <Text
                            numberOfLines={1}
                            style={[styles.previewSubj, { color: theme.textPrimary }]}
                          >
                            {slot.subject}
                          </Text>
                          {Boolean(slot.teacher) && (
                            <Text
                              numberOfLines={1}
                              style={[styles.previewTeacher, { color: theme.textMuted }]}
                            >
                              {slot.teacher}
                            </Text>
                          )}
                        </View>
                        <View style={styles.previewRightMeta}>
                          <Text
                            style={[
                              styles.previewType,
                              {
                                color:
                                  slot.type === 'lab' ? theme.emerald : theme.cyan,
                              },
                            ]}
                          >
                            {slot.type.toUpperCase()}
                          </Text>
                          {Boolean(slot.room && slot.room !== '-') && (
                            <Text style={[styles.previewRoom, { color: theme.textMuted }]}>
                              {slot.room}
                            </Text>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.footerRow, { borderTopColor: theme.borderMuted }]}>
            {existingStored && !selectedCandidate && (
              <Pressable
                onPress={handleRestoreOfficial}
                style={[
                  styles.resetBtn,
                  {
                    backgroundColor: theme.roseDim,
                    borderColor: `${theme.rose}55`,
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                ]}
              >
                <Ionicons name="refresh-outline" size={15} color={theme.rose} />
                <Text style={[styles.resetBtnText, { color: theme.rose }]}>
                  Restore Official
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={onClose}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: theme.bgGlass,
                  borderColor: theme.borderMuted,
                },
                Platform.select({ web: { cursor: 'pointer' } as any }),
              ]}
            >
              <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>
                Close
              </Text>
            </Pressable>

            {selectedCandidate && (
              <Pressable
                onPress={handleApply}
                style={[
                  styles.applyBtn,
                  { backgroundColor: theme.cyan },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={17}
                  color={theme.textOnAccent}
                />
                <Text style={[styles.applyBtnText, { color: theme.textOnAccent }]}>
                  Apply Full Timetable
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 580,
    maxHeight: '90%',
    borderRadius: 24,
    borderWidth: 1.4,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  uploadSub: {
    fontSize: 11.5,
    textAlign: 'center',
  },
  pasteToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginBottom: 8,
  },
  pasteToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pasteContainer: {
    marginBottom: 14,
    gap: 8,
  },
  pasteInput: {
    minHeight: 110,
    borderWidth: 1.2,
    borderRadius: 14,
    padding: 12,
    fontSize: 12.5,
    textAlignVertical: 'top',
  },
  parseTextBtn: {
    borderWidth: 1.2,
    borderRadius: 999,
    paddingVertical: 9,
    alignItems: 'center',
  },
  parseTextBtnLabel: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  pagePickerWrap: {
    marginBottom: 12,
  },
  pagePickerLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  pageChipsRow: {
    gap: 8,
  },
  pageChip: {
    borderWidth: 1.2,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pageChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  previewCard: {
    borderWidth: 1.3,
    borderRadius: 18,
    padding: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  previewBadge: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  previewCount: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  previewFile: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  dayTabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  dayTab: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  dayTabCode: {
    fontSize: 11,
    fontWeight: '800',
  },
  dayTabCount: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  noDaySlots: {
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 14,
  },
  slotsList: {
    gap: 6,
  },
  previewSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  previewTime: {
    fontSize: 11,
    fontWeight: '600',
    width: 116,
  },
  previewSubj: {
    fontSize: 13,
    fontWeight: '800',
  },
  previewTeacher: {
    fontSize: 10.5,
    marginTop: 1,
  },
  previewRightMeta: {
    alignItems: 'flex-end',
  },
  previewType: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  previewRoom: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1.2,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  resetBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.2,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  applyBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 11,
  },
  applyBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
});
