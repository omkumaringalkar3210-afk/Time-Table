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
  ParsedSaturdaySpecialSchedule,
  parseSaturdayPdfBuffer,
  parseSaturdayScheduleFromPlainText,
  saveSaturdayPdfSchedule,
  clearSaturdayPdfSchedule,
  getSaturdayPdfSchedule,
  normalizeDivisionKey,
} from '@/services/saturday-pdf-service';

interface SaturdayPdfModalProps {
  visible: boolean;
  divisionId: string;
  onClose: () => void;
  onApplied: (
    schedule: ParsedSaturdaySpecialSchedule | null,
    message: string
  ) => void;
}

export function SaturdayPdfModal({
  visible,
  divisionId,
  onClose,
  onApplied,
}: SaturdayPdfModalProps) {
  const { theme, isDark } = useTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [parsing, setParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<ParsedSaturdaySpecialSchedule | null>(null);
  const [showPasteMode, setShowPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [existingSchedule, setExistingSchedule] =
    useState<ParsedSaturdaySpecialSchedule | null>(null);

  const cleanDivision = normalizeDivisionKey(divisionId || 'M');

  useEffect(() => {
    if (visible) {
      setExistingSchedule(getSaturdayPdfSchedule());
      setPreview(null);
      setErrorMsg(null);
      setShowPasteMode(Platform.OS !== 'web');
    }
  }, [visible]);

  if (!visible) return null;

  const handleFileChange = async (event: any) => {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setParsing(true);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = await parseSaturdayPdfBuffer(buffer, file.name);
      const divCount = Object.keys(parsed.divisions).length;
      if (divCount === 0) {
        setErrorMsg(
          'Could not detect divisions (A–N) in this PDF. Try a text-based Special Schedule PDF or paste the schedule text below.'
        );
        setPreview(null);
        setShowPasteMode(true);
      } else {
        setPreview(parsed);
      }
    } catch (err: any) {
      console.warn('PDF parse error:', err);
      setErrorMsg(
        err?.message ||
          'Failed to read this PDF (it may be an image scan). You can paste the schedule text below as a fallback.'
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
      setErrorMsg('Please paste the Saturday Special Schedule text first.');
      return;
    }
    const parsed = parseSaturdayScheduleFromPlainText(pastedText, 'Pasted Text');
    if (Object.keys(parsed.divisions).length === 0) {
      setErrorMsg(
        'Could not match division rows (e.g. "Time A B C ..." and "08:30-09:30 ...").'
      );
      return;
    }
    setPreview(parsed);
  };

  const handleApply = async () => {
    if (!preview) return;
    await saveSaturdayPdfSchedule(preview);
    setExistingSchedule(preview);
    onApplied(
      preview,
      `Saturday Special Schedule (${preview.scheduleDate}) synced for ${
        Object.keys(preview.divisions).length
      } sections!`
    );
    onClose();
  };

  const handleResetToDefault = async () => {
    await clearSaturdayPdfSchedule();
    setExistingSchedule(null);
    setPreview(null);
    onApplied(null, 'Saturday restored to default built-in schedule.');
    onClose();
  };

  const activePreview = preview || existingSchedule;
  const userDivSlots: TimetableEntry[] =
    activePreview?.divisions[cleanDivision] || [];
  const allDivKeys = activePreview
    ? Object.keys(activePreview.divisions).sort()
    : [];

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
                backdropFilter: 'blur(32px) saturate(165%)',
                WebkitBackdropFilter: 'blur(32px) saturate(165%)',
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
                <Ionicons name="document-text-outline" size={20} color={theme.cyan} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.eyebrow, { color: theme.cyan }]}>
                  WEEKLY SPECIAL SCHEDULE
                </Text>
                <Text style={[styles.title, { color: theme.textPrimary }]}>
                  Import Saturday PDF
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
              Upload the college's weekly Saturday Special Schedule PDF (JSPM RSCOE format with sections A–N). Rooms, timings, subjects, and faculty will be auto-fetched for Section {cleanDivision} and all other sections.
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
                  {parsing ? 'Reading Saturday PDF...' : 'Choose Saturday Schedule PDF'}
                </Text>
                <Text style={[styles.uploadSub, { color: theme.textMuted }]}>
                  Auto-detects Date, Section Rooms (B-102…B-315) & Slots (08:30–12:45)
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
                  : 'Or paste schedule text directly'}
              </Text>
            </Pressable>

            {showPasteMode && (
              <View style={styles.pasteContainer}>
                <TextInput
                  multiline
                  value={pastedText}
                  onChangeText={setPastedText}
                  placeholder={`Paste lines like:\nDate: 26/12/2026 (SATURDAY)\nTime H I J K L M N\nLocation B-102 B-217 B-303 B-216 B-315 B-314 B-307\n08:30-09:30 BEE PEE DM DM DM BIO ICPDS`}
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
                    Auto-Fetch From Pasted Text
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

            {activePreview && (
              <View
                style={[
                  styles.previewCard,
                  {
                    backgroundColor: theme.bgGlass,
                    borderColor: preview ? theme.emerald : theme.cyanBorder,
                  },
                ]}
              >
                <View style={styles.previewHeader}>
                  <Text
                    style={[
                      styles.previewBadge,
                      { color: preview ? theme.emerald : theme.cyan },
                    ]}
                  >
                    {preview ? 'READY TO APPLY' : 'CURRENTLY ACTIVE PDF'}
                  </Text>
                  <Text style={[styles.previewDate, { color: theme.textMuted }]}>
                    {activePreview.scheduleDate}
                  </Text>
                </View>

                <Text style={[styles.previewFile, { color: theme.textPrimary }]}>
                  {activePreview.sourceFileName} • {allDivKeys.length} sections detected ({allDivKeys.join(', ')})
                </Text>

                {userDivSlots.length > 0 ? (
                  <View style={styles.slotsList}>
                    <Text style={[styles.sectionPreviewTitle, { color: theme.cyan }]}>
                      PREVIEW FOR SECTION {cleanDivision} ({activePreview.rooms[cleanDivision] || 'Default Room'}):
                    </Text>
                    {userDivSlots.map((slot, idx) => (
                      <View
                        key={`${slot.startTime}_${idx}`}
                        style={[
                          styles.previewSlotRow,
                          {
                            backgroundColor: isDark
                              ? 'rgba(255, 255, 255, 0.04)'
                              : 'rgba(255, 255, 255, 0.72)',
                            borderColor: theme.borderMuted,
                          },
                        ]}
                      >
                        <Text style={[styles.previewTime, { color: theme.textSecondary }]}>
                          {slot.startTime} – {slot.endTime}
                        </Text>
                        <Text style={[styles.previewSubj, { color: theme.textPrimary }]}>
                          {slot.subject}
                        </Text>
                        <Text style={[styles.previewRoom, { color: theme.cyan }]}>
                          {slot.room}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.noSectionWarn, { color: theme.amber }]}>
                    Section {cleanDivision} was not found in the extracted columns ({allDivKeys.join(', ')}).
                  </Text>
                )}
              </View>
            )}
          </ScrollView>

          <View style={[styles.footerRow, { borderTopColor: theme.borderMuted }]}>
            {existingSchedule && !preview && (
              <Pressable
                onPress={handleResetToDefault}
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
                  Reset Default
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

            {preview && (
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
                  Apply to Saturday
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
    maxWidth: 540,
    maxHeight: '88%',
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
    paddingVertical: 22,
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
    minHeight: 105,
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
  previewCard: {
    borderWidth: 1.3,
    borderRadius: 16,
    padding: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  previewBadge: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  previewDate: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  previewFile: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 10,
  },
  sectionPreviewTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  slotsList: {
    gap: 6,
  },
  previewSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 8,
  },
  previewTime: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  previewSubj: {
    fontSize: 13,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
  },
  previewRoom: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  noSectionWarn: {
    fontSize: 12,
    fontWeight: '600',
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
    flex: 1.5,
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
