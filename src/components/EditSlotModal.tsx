import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimetableEntry } from '@/data/timetable-data';
import { buildCustomSlotEntry } from '@/services/custom-timetable-service';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';
import { ConfirmModal } from '@/components/ConfirmModal';

const TIME_PRESETS = [
  { label: '08:30 – 09:30 AM', start: '08:30 AM', end: '09:30 AM' },
  { label: '09:30 – 10:30 AM', start: '09:30 AM', end: '10:30 AM' },
  { label: '10:45 – 11:45 AM', start: '10:45 AM', end: '11:45 AM' },
  { label: '11:45 – 12:45 PM', start: '11:45 AM', end: '12:45 PM' },
  { label: '08:30 – 10:30 AM (2 hr)', start: '08:30 AM', end: '10:30 AM' },
  { label: '10:45 – 12:45 PM (2 hr)', start: '10:45 AM', end: '12:45 PM' },
  { label: '01:30 – 02:30 PM', start: '01:30 PM', end: '02:30 PM' },
  { label: '02:30 – 03:30 PM', start: '02:30 PM', end: '03:30 PM' },
  { label: '01:30 – 03:30 PM (2 hr)', start: '01:30 PM', end: '03:30 PM' },
];

interface EditSlotModalProps {
  visible: boolean;
  dayLabel: string;
  slotIndex: number;
  initialSlot: TimetableEntry | null;
  defaultSlot?: TimetableEntry;
  isNewSlot?: boolean;
  onSave: (updatedSlot: TimetableEntry) => void;
  onRevert?: () => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function EditSlotModal({
  visible,
  dayLabel,
  slotIndex,
  initialSlot,
  isNewSlot = false,
  onSave,
  onRevert,
  onDelete,
  onClose,
}: EditSlotModalProps) {
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [subject, setSubject] = useState('');
  const [classType, setClassType] = useState<'lecture' | 'lab'>('lecture');
  const [startTime, setStartTime] = useState('08:30 AM');
  const [endTime, setEndTime] = useState('09:30 AM');
  const [room, setRoom] = useState('');
  const [teacher, setTeacher] = useState('');

  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showRevertConfirm, setShowRevertConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (initialSlot) {
      setSubject(initialSlot.subject || '');
      setClassType(initialSlot.type === 'lab' ? 'lab' : 'lecture');
      setStartTime(initialSlot.startTime || '08:30 AM');
      setEndTime(initialSlot.endTime || '09:30 AM');
      setRoom(initialSlot.room === '-' ? '' : initialSlot.room || '');
      setTeacher(initialSlot.teacher === '-' ? '' : initialSlot.teacher || '');
    } else {
      setSubject('');
      setClassType('lecture');
      setStartTime('08:30 AM');
      setEndTime('09:30 AM');
      setRoom('');
      setTeacher('');
    }
  }, [initialSlot, visible]);

  if (!visible) return null;

  const handleApplyPreset = (preset: { start: string; end: string }) => {
    setStartTime(preset.start);
    setEndTime(preset.end);
  };

  const handleTriggerSave = () => {
    if (!subject.trim()) {
      alert('Please enter a subject name.');
      return;
    }
    setShowSaveConfirm(true);
  };

  const handleConfirmedSave = () => {
    setShowSaveConfirm(false);
    const updated = buildCustomSlotEntry({
      subject,
      type: classType,
      startTime,
      endTime,
      room,
      teacher,
    });
    onSave(updated);
  };

  const handleConfirmedRevert = () => {
    setShowRevertConfirm(false);
    onRevert?.();
  };

  const handleConfirmedDelete = () => {
    setShowDeleteConfirm(false);
    onDelete?.();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType={isDesktop ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, isDesktop && styles.backdropDesktop]}
      >
        <Pressable
          style={[
            styles.backdropOverlay,
            { backgroundColor: theme.bgModalOverlay },
            Platform.select({
              web: {
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
              } as any,
            }),
          ]}
          onPress={onClose}
        />

        <View
          style={[
            styles.sheetContainer,
            isDesktop && styles.sheetContainerDesktop,
            {
              backgroundColor: theme.bgModalCard,
              borderColor: theme.cyanBorder,
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowLiveCard,
              } as any,
              default: GlassShadows.cardSoft,
            }),
          ]}
        >
          {/* Header Bar */}
          <View
            style={[styles.headerBar, { borderBottomColor: theme.borderMuted }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerSuperText, { color: theme.cyan }]}>
                {isNewSlot ? 'ADD CLASS' : `EDITING ${dayLabel.toUpperCase()}`}
              </Text>
              <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
                {isNewSlot
                  ? 'New Timetable Session'
                  : `Session #${slotIndex + 1}: ${subject || 'Class'}`}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={({ pressed }) => [
                styles.closeBtn,
                { backgroundColor: theme.bgGlass },
                Platform.select({ web: { cursor: 'pointer' } as any }),
                pressed && { opacity: 0.6 },
              ]}
            >
              <Ionicons name="close" size={20} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. SUBJECT NAME */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                <Ionicons name="book-outline" size={13} color={theme.cyan} /> SUBJECT / COURSE NAME
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: theme.bgInput,
                    borderColor: theme.borderMuted,
                    color: theme.textPrimary,
                  },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                ]}
                value={subject}
                onChangeText={setSubject}
                placeholder="e.g. CAL, ICPDS, PHYSICS"
                placeholderTextColor={theme.textDim}
                autoCapitalize="characters"
              />
            </View>

            {/* 2. CLASS TYPE */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                <Ionicons name="layers-outline" size={13} color={theme.cyan} /> CLASS TYPE
              </Text>
              <View style={styles.typeSelectorRow}>
                <Pressable
                  onPress={() => setClassType('lecture')}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: theme.bgGlass,
                      borderColor: theme.borderMuted,
                    },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                    classType === 'lecture' && {
                      borderColor: theme.cyan,
                      backgroundColor: theme.cyanDim,
                    },
                  ]}
                >
                  <Ionicons
                    name="school-outline"
                    size={20}
                    color={
                      classType === 'lecture' ? theme.cyan : theme.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.typeCardText,
                      {
                        color:
                          classType === 'lecture'
                            ? theme.cyan
                            : theme.textSecondary,
                      },
                      classType === 'lecture' && { fontWeight: '800' },
                    ]}
                  >
                    Classroom
                  </Text>
                  <Text style={[styles.typeCardSub, { color: theme.textMuted }]}>
                    Theory / Lecture
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setClassType('lab')}
                  style={[
                    styles.typeCard,
                    {
                      backgroundColor: theme.bgGlass,
                      borderColor: theme.borderMuted,
                    },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                    classType === 'lab' && {
                      borderColor: theme.emerald,
                      backgroundColor: theme.emeraldDim,
                    },
                  ]}
                >
                  <Ionicons
                    name="flask-outline"
                    size={20}
                    color={classType === 'lab' ? theme.emerald : theme.textMuted}
                  />
                  <Text
                    style={[
                      styles.typeCardText,
                      {
                        color:
                          classType === 'lab'
                            ? theme.emerald
                            : theme.textSecondary,
                      },
                      classType === 'lab' && { fontWeight: '800' },
                    ]}
                  >
                    Lab
                  </Text>
                  <Text style={[styles.typeCardSub, { color: theme.textMuted }]}>
                    Practical / Hands-on
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* 3. TIMING */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                <Ionicons name="time-outline" size={13} color={theme.cyan} /> TIMING (START & END)
              </Text>
              <View style={styles.timeInputsRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.subLabel, { color: theme.textMuted }]}>
                    Starts
                  </Text>
                  <TextInput
                    style={[
                      styles.timeInput,
                      {
                        backgroundColor: theme.bgInput,
                        borderColor: theme.borderMuted,
                        color: theme.textPrimary,
                      },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="08:30 AM"
                    placeholderTextColor={theme.textDim}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.timeSeparator}>
                  <Text style={{ color: theme.textMuted, fontSize: 16 }}>—</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.subLabel, { color: theme.textMuted }]}>
                    Ends
                  </Text>
                  <TextInput
                    style={[
                      styles.timeInput,
                      {
                        backgroundColor: theme.bgInput,
                        borderColor: theme.borderMuted,
                        color: theme.textPrimary,
                      },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                    value={endTime}
                    onChangeText={setEndTime}
                    placeholder="09:30 AM"
                    placeholderTextColor={theme.textDim}
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              <Text
                style={[
                  styles.subLabel,
                  { marginTop: 10, marginBottom: 6, color: theme.textMuted },
                ]}
              >
                Quick Time Presets:
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.presetsTrack}
              >
                {TIME_PRESETS.map((p, idx) => {
                  const isCurrent = startTime === p.start && endTime === p.end;
                  return (
                    <Pressable
                      key={idx}
                      onPress={() => handleApplyPreset(p)}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor: isCurrent
                            ? theme.bgPillSelected
                            : theme.bgGlass,
                          borderColor: isCurrent
                            ? theme.cyanBorderActive
                            : theme.borderMuted,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetText,
                          {
                            color: isCurrent ? theme.cyan : theme.textSecondary,
                          },
                          isCurrent && { fontWeight: '700' },
                        ]}
                      >
                        {p.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* 4. ROOM NUMBER */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                <Ionicons name="location-outline" size={13} color={theme.cyan} /> ROOM NUMBER / VENUE
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: theme.bgInput,
                    borderColor: theme.borderMuted,
                    color: theme.textPrimary,
                  },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                ]}
                value={room}
                onChangeText={setRoom}
                placeholder="e.g. B-304, B-216, CAD Lab"
                placeholderTextColor={theme.textDim}
                autoCapitalize="characters"
              />
            </View>

            {/* 5. FACULTY */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                <Ionicons name="person-outline" size={13} color={theme.cyan} /> FACULTY / TEACHER NAME
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: theme.bgInput,
                    borderColor: theme.borderMuted,
                    color: theme.textPrimary,
                  },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                ]}
                value={teacher}
                onChangeText={setTeacher}
                placeholder="e.g. Ms. Kavita Borhade, Dr. Amol Patil"
                placeholderTextColor={theme.textDim}
              />
            </View>

            {!isNewSlot && onRevert && (
              <Pressable
                onPress={() => setShowRevertConfirm(true)}
                style={({ pressed }) => [
                  styles.revertBtn,
                  {
                    backgroundColor: theme.amberDim,
                    borderColor: isDark
                      ? 'rgba(251, 191, 36, 0.35)'
                      : 'rgba(217, 119, 6, 0.35)',
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons name="refresh-outline" size={16} color={theme.amber} />
                <Text style={[styles.revertBtnText, { color: theme.amber }]}>
                  Reset This Class to Original
                </Text>
              </Pressable>
            )}

            {!isNewSlot && onDelete && (
              <Pressable
                onPress={() => setShowDeleteConfirm(true)}
                style={({ pressed }) => [
                  styles.deleteBtn,
                  {
                    backgroundColor: theme.roseDim,
                    borderColor: isDark
                      ? 'rgba(251, 113, 133, 0.35)'
                      : 'rgba(225, 29, 72, 0.3)',
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons name="trash-outline" size={16} color={theme.rose} />
                <Text style={[styles.deleteBtnText, { color: theme.rose }]}>
                  Remove This Class From Schedule
                </Text>
              </Pressable>
            )}
          </ScrollView>

          <View
            style={[styles.footerRow, { borderTopColor: theme.borderMuted }]}
          >
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.footerCancelBtn,
                {
                  backgroundColor: theme.bgGlass,
                  borderColor: theme.borderMuted,
                },
                Platform.select({ web: { cursor: 'pointer' } as any }),
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text
                style={[styles.footerCancelText, { color: theme.textSecondary }]}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              onPress={handleTriggerSave}
              style={({ pressed }) => [
                styles.footerSaveBtn,
                { backgroundColor: theme.cyan },
                Platform.select({
                  web: {
                    cursor: 'pointer',
                    boxShadow: isDark
                      ? '0 0 20px rgba(44, 230, 250, 0.4)'
                      : '0 6px 16px rgba(22, 168, 184, 0.25)',
                  } as any,
                  default: GlassShadows.cyanGlow,
                }),
                pressed && { opacity: 0.85 },
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={theme.textOnAccent}
              />
              <Text
                style={[styles.footerSaveText, { color: theme.textOnAccent }]}
              >
                Save Changes
              </Text>
            </Pressable>
          </View>
        </View>

        <ConfirmModal
          visible={showSaveConfirm}
          title="Save Changes?"
          message="Are you sure you want to change this timetable session? Your schedule and widgets will be updated."
          confirmLabel="Yes, Update"
          cancelLabel="Keep Editing"
          iconName="help-circle-outline"
          onConfirm={handleConfirmedSave}
          onCancel={() => setShowSaveConfirm(false)}
        />

        <ConfirmModal
          visible={showRevertConfirm}
          title="Reset This Class?"
          message="Are you sure you want to undo your edits for this class and restore the default college schedule?"
          confirmLabel="Yes, Reset"
          confirmVariant="danger"
          iconName="arrow-undo-outline"
          onConfirm={handleConfirmedRevert}
          onCancel={() => setShowRevertConfirm(false)}
        />

        <ConfirmModal
          visible={showDeleteConfirm}
          title="Remove Class?"
          message="Are you sure you want to remove this class from today's schedule?"
          confirmLabel="Yes, Remove"
          confirmVariant="danger"
          iconName="trash-outline"
          onConfirm={handleConfirmedDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdropDesktop: {
    justifyContent: 'center',
    padding: 24,
  },
  backdropOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  sheetContainerDesktop: {
    borderRadius: 28,
    borderBottomWidth: 1.5,
    maxHeight: '85%',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerSuperText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formScroll: {
    maxHeight: 460,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1.2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  typeCard: {
    flex: 1,
    borderWidth: 1.4,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  typeCardText: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  typeCardSub: {
    fontSize: 10,
    marginTop: 2,
  },
  timeInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInput: {
    borderWidth: 1.2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  timeSeparator: {
    paddingHorizontal: 10,
    paddingTop: 16,
  },
  presetsTrack: {
    gap: 8,
    paddingVertical: 4,
  },
  presetChip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presetText: {
    fontSize: 11,
    fontWeight: '600',
  },
  revertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 11,
    marginTop: 6,
    marginBottom: 8,
  },
  revertBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 11,
    marginTop: 4,
    marginBottom: 12,
  },
  deleteBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  footerCancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerCancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footerSaveBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 999,
  },
  footerSaveText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
