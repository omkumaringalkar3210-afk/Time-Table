import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AttendanceStore,
  getAttendanceStore,
  updateGlobalTargets,
  saveAttendanceStore,
  addManualSubject,
  resetAttendanceData,
} from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface AttendanceSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onSettingsChanged: () => void;
}

export const AttendanceSettingsModal: React.FC<AttendanceSettingsModalProps> = ({
  visible,
  onClose,
  onSettingsChanged,
}) => {
  const { theme } = useTheme();
  const [store, setStore] = useState<AttendanceStore | null>(null);
  const [lectureTarget, setLectureTarget] = useState('75');
  const [labTarget, setLabTarget] = useState('100');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectType, setNewSubjectType] = useState<'lecture' | 'lab'>('lecture');
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const s = await getAttendanceStore();
      setStore({ ...s });
      setLectureTarget(String(s.lectureTarget ?? 75));
      setLabTarget(String(s.labTarget ?? 100));
      setError(null);
    } catch (e) {
      console.warn('Failed to load store in settings:', e);
    }
  };

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible]);

  if (!store) return null;

  const handleSaveTargets = async () => {
    const lec = parseInt(lectureTarget.trim(), 10);
    const lab = parseInt(labTarget.trim(), 10);

    if (isNaN(lec) || lec < 0 || lec > 100) {
      setError('Lecture target must be between 0% and 100%');
      return;
    }
    if (isNaN(lab) || lab < 0 || lab > 100) {
      setError('Lab target must be between 0% and 100%');
      return;
    }

    try {
      await updateGlobalTargets(lec, lab);
      onSettingsChanged();
      onClose();
    } catch (e: any) {
      setError(e?.message || 'Failed to update targets');
    }
  };

  const handleToggleTrackSubject = async (subjectId: string) => {
    if (!store) return;
    const updated = { ...store };
    const subj = updated.subjects.find((s) => s.id === subjectId);
    if (subj) {
      subj.isTracked = !subj.isTracked;
      setStore(updated);
      await saveAttendanceStore(updated);
      onSettingsChanged();
    }
  };

  const handleAddNewSubject = async () => {
    if (!newSubjectName.trim()) {
      setError('Please enter a subject name');
      return;
    }

    try {
      await addManualSubject(newSubjectName.trim(), newSubjectType);
      setNewSubjectName('');
      setShowAddForm(false);
      await loadData();
      onSettingsChanged();
    } catch (e: any) {
      setError(e?.message || 'Failed to add subject');
    }
  };

  const handleResetData = async () => {
    const doReset = async () => {
      try {
        await resetAttendanceData();
        onSettingsChanged();
        onClose();
      } catch (e) {
        console.warn('Failed to reset:', e);
      }
    };

    if (Platform.OS === 'web') {
      if (
        window.confirm(
          '⚠️ WARNING: This will reset all your attendance logs and tracked subjects. Are you sure?'
        )
      ) {
        await doReset();
      }
    } else {
      Alert.alert(
        'Reset Attendance Data',
        '⚠️ Are you sure you want to reset all tracked subjects and attendance records?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset Everything', style: 'destructive', onPress: doReset },
        ]
      );
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          { backgroundColor: theme.bgModalOverlay },
          Platform.select({
            web: {
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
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
              web: { boxShadow: theme.shadowLiveCard } as any,
            }),
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="settings" size={20} color={theme.cyan} />
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Attendance Settings
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.closeBtn,
                Platform.select({ web: { cursor: 'pointer' } as any }),
              ]}
            >
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Target Settings Section */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.bgGlass,
                  borderColor: theme.borderMuted,
                },
              ]}
            >
              <Text style={[styles.sectionHeader, { color: theme.cyan }]}>
                DEFAULT TARGET CRITERIA
              </Text>

              <View style={styles.targetRow}>
                <View style={styles.targetCol}>
                  <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                    Lecture Target (%)
                  </Text>
                  <TextInput
                    style={[
                      styles.targetInput,
                      {
                        backgroundColor: theme.bgInput,
                        borderColor: theme.borderMuted,
                        color: theme.textPrimary,
                      },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                    keyboardType="number-pad"
                    value={lectureTarget}
                    onChangeText={(t) => {
                      setLectureTarget(t);
                      setError(null);
                    }}
                    placeholder="75"
                    placeholderTextColor={theme.textDim}
                  />
                  <Text style={[styles.inputHint, { color: theme.textMuted }]}>
                    Default: 75%
                  </Text>
                </View>

                <View style={styles.targetCol}>
                  <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                    Lab Target (%)
                  </Text>
                  <TextInput
                    style={[
                      styles.targetInput,
                      {
                        backgroundColor: theme.bgInput,
                        borderColor: theme.borderMuted,
                        color: theme.textPrimary,
                      },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                    keyboardType="number-pad"
                    value={labTarget}
                    onChangeText={(t) => {
                      setLabTarget(t);
                      setError(null);
                    }}
                    placeholder="100"
                    placeholderTextColor={theme.textDim}
                  />
                  <Text style={[styles.inputHint, { color: theme.textMuted }]}>
                    Default: 100%
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.saveTargetBtn,
                  {
                    backgroundColor: theme.bgPillAction,
                    borderColor: theme.borderAction,
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                ]}
                onPress={handleSaveTargets}
              >
                <Text style={[styles.saveTargetBtnText, { color: theme.cyan }]}>
                  Save Target Criteria
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tracked Subjects Section */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.bgGlass,
                  borderColor: theme.borderMuted,
                },
              ]}
            >
              <View style={styles.sectionHeaderRow}>
                <Text
                  style={[
                    styles.sectionHeader,
                    { color: theme.cyan, marginBottom: 0 },
                  ]}
                >
                  SEMESTER SUBJECTS
                </Text>
                <TouchableOpacity
                  style={[
                    styles.addSubjectToggle,
                    { backgroundColor: theme.bgPillAction },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                  ]}
                  onPress={() => setShowAddForm(!showAddForm)}
                >
                  <Ionicons
                    name={showAddForm ? 'close' : 'add'}
                    size={16}
                    color={theme.cyan}
                  />
                  <Text style={[styles.addSubjectToggleText, { color: theme.cyan }]}>
                    {showAddForm ? 'Cancel' : 'Add Subject'}
                  </Text>
                </TouchableOpacity>
              </View>

              {showAddForm && (
                <View
                  style={[
                    styles.addForm,
                    {
                      backgroundColor: theme.bgCard,
                      borderColor: theme.cyanBorder,
                    },
                  ]}
                >
                  <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                    Subject Name
                  </Text>
                  <TextInput
                    style={[
                      styles.subjectInput,
                      {
                        backgroundColor: theme.bgInput,
                        borderColor: theme.borderMuted,
                        color: theme.textPrimary,
                      },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                    ]}
                    value={newSubjectName}
                    onChangeText={setNewSubjectName}
                    placeholder="e.g. DATA STRUCTURES"
                    placeholderTextColor={theme.textDim}
                  />

                  <View style={styles.typeSelectorRow}>
                    <TouchableOpacity
                      style={[
                        styles.typeBtn,
                        {
                          borderColor: theme.borderMuted,
                          backgroundColor: theme.bgGlass,
                        },
                        newSubjectType === 'lecture' && {
                          borderColor: theme.cyan,
                          backgroundColor: theme.cyanDim,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => setNewSubjectType('lecture')}
                    >
                      <Text
                        style={[
                          styles.typeBtnText,
                          {
                            color:
                              newSubjectType === 'lecture'
                                ? theme.cyan
                                : theme.textMuted,
                          },
                        ]}
                      >
                        Lecture (75%)
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.typeBtn,
                        {
                          borderColor: theme.borderMuted,
                          backgroundColor: theme.bgGlass,
                        },
                        newSubjectType === 'lab' && {
                          borderColor: theme.purple,
                          backgroundColor: theme.purpleDim,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => setNewSubjectType('lab')}
                    >
                      <Text
                        style={[
                          styles.typeBtnText,
                          {
                            color:
                              newSubjectType === 'lab'
                                ? theme.purple
                                : theme.textMuted,
                          },
                        ]}
                      >
                        Lab / Practical (100%)
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.submitAddBtn,
                      { backgroundColor: theme.cyan },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                    ]}
                    onPress={handleAddNewSubject}
                  >
                    <Text
                      style={[styles.submitAddBtnText, { color: theme.textOnAccent }]}
                    >
                      Add to Tracker
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.subjectList}>
                {store.subjects.map((subj) => {
                  const isLab = subj.classType === 'lab';
                  return (
                    <TouchableOpacity
                      key={subj.id}
                      style={[
                        styles.subjectRow,
                        {
                          backgroundColor: theme.bgCard,
                          borderColor: theme.borderMuted,
                        },
                        !subj.isTracked && styles.subjectRowDisabled,
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => handleToggleTrackSubject(subj.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.subjectRowLeft}>
                        <Ionicons
                          name={subj.isTracked ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={subj.isTracked ? theme.cyan : theme.textMuted}
                        />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.subjTitle,
                              {
                                color: subj.isTracked
                                  ? theme.textPrimary
                                  : theme.textMuted,
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {subj.subjectName}
                          </Text>
                          <Text
                            style={[styles.subTypeDesc, { color: theme.textMuted }]}
                          >
                            {isLab ? 'Lab / Practical' : 'Lecture'}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.trackStatus,
                          {
                            color: subj.isTracked
                              ? theme.emerald
                              : theme.textMuted,
                          },
                        ]}
                      >
                        {subj.isTracked ? 'TRACKED' : 'EXCLUDED'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {Boolean(error) && (
              <View style={[styles.errorBox, { backgroundColor: theme.roseDim }]}>
                <Ionicons name="alert-circle" size={16} color={theme.rose} />
                <Text style={[styles.errorText, { color: theme.rose }]}>
                  {error}
                </Text>
              </View>
            )}

            <View
              style={[
                styles.dangerSection,
                { borderTopColor: theme.borderMuted },
              ]}
            >
              <Text style={[styles.dangerHeader, { color: theme.rose }]}>
                DANGER ZONE
              </Text>
              <TouchableOpacity
                style={[
                  styles.resetBtn,
                  {
                    backgroundColor: theme.roseDim,
                    borderColor: `${theme.rose}55`,
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                ]}
                onPress={handleResetData}
              >
                <Ionicons name="trash-bin-outline" size={16} color={theme.rose} />
                <Text style={[styles.resetBtnText, { color: theme.rose }]}>
                  Reset All Attendance Data
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
    borderRadius: 22,
    borderWidth: 1.4,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    flexGrow: 0,
  },
  section: {
    marginBottom: 16,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addSubjectToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  addSubjectToggleText: {
    fontSize: 11,
    fontWeight: '700',
  },
  targetRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  targetCol: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  targetInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: '700',
  },
  inputHint: {
    fontSize: 9.5,
    marginTop: 2,
  },
  saveTargetBtn: {
    borderWidth: 1.2,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveTargetBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  addForm: {
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  subjectInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 8,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  submitAddBtn: {
    borderRadius: 999,
    paddingVertical: 9,
    alignItems: 'center',
  },
  submitAddBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  subjectList: {
    gap: 6,
  },
  subjectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
  },
  subjectRowDisabled: {
    opacity: 0.5,
  },
  subjectRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  subjTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  subTypeDesc: {
    fontSize: 10,
    marginTop: 1,
  },
  trackStatus: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  dangerSection: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  dangerHeader: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
