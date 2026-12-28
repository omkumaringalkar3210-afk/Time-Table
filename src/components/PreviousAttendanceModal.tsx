import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TrackedSubject, importPreviousAttendance } from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface PreviousAttendanceModalProps {
  visible: boolean;
  subject: TrackedSubject | null;
  onClose: () => void;
  onSaved: () => void;
}

export const PreviousAttendanceModal: React.FC<PreviousAttendanceModalProps> = ({
  visible,
  subject,
  onClose,
  onSaved,
}) => {
  const { theme } = useTheme();
  const [conductedText, setConductedText] = useState('');
  const [attendedText, setAttendedText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (subject) {
      setConductedText(
        subject.previousConducted > 0 ? String(subject.previousConducted) : ''
      );
      setAttendedText(
        subject.previousAttended > 0 ? String(subject.previousAttended) : ''
      );
      setError(null);
    }
  }, [subject, visible]);

  if (!subject) return null;

  const handleSave = async () => {
    setError(null);
    const conducted =
      conductedText.trim() === '' ? 0 : parseInt(conductedText.trim(), 10);
    const attended =
      attendedText.trim() === '' ? 0 : parseInt(attendedText.trim(), 10);

    if (isNaN(conducted) || conducted < 0) {
      setError('Total conducted classes must be a positive number');
      return;
    }
    if (isNaN(attended) || attended < 0) {
      setError('Attended classes must be a positive number');
      return;
    }
    if (attended > conducted) {
      setError('Attended classes cannot exceed total conducted classes');
      return;
    }

    try {
      setIsSaving(true);
      const res = await importPreviousAttendance(subject.id, conducted, attended);
      if (res.success) {
        onSaved();
        onClose();
      } else {
        setError(res.error || 'Failed to save');
      }
    } catch (e: any) {
      setError(e?.message || 'Unexpected error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    try {
      setIsSaving(true);
      await importPreviousAttendance(subject.id, 0, 0);
      onSaved();
      onClose();
    } catch (e: any) {
      setError(e?.message || 'Failed to clear');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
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
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalContainer}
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
                  <Ionicons name="cloud-upload" size={20} color={theme.cyan} />
                  <Text style={[styles.title, { color: theme.textPrimary }]}>
                    Past Attendance Totals
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={[
                    styles.closeBtn,
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                  ]}
                >
                  <Ionicons name="close" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.subjectBox,
                  {
                    backgroundColor: theme.bgGlass,
                    borderColor: theme.borderMuted,
                  },
                ]}
              >
                <Text style={[styles.subjectType, { color: theme.cyan }]}>
                  {subject.classType.toUpperCase()}
                </Text>
                <Text style={[styles.subjectName, { color: theme.textPrimary }]}>
                  {subject.subjectName}
                </Text>
              </View>

              <Text style={[styles.helpText, { color: theme.textSecondary }]}>
                If you already had classes before using this app, enter your historical totals below. These will be factored into all semester calculations.
              </Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Total Conducted Classes So Far
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bgInput,
                      borderColor: theme.borderMuted,
                      color: theme.textPrimary,
                    },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                  keyboardType="number-pad"
                  value={conductedText}
                  onChangeText={(t) => {
                    setConductedText(t);
                    setError(null);
                  }}
                  placeholder="e.g. 14"
                  placeholderTextColor={theme.textDim}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Classes You Attended
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bgInput,
                      borderColor: theme.borderMuted,
                      color: theme.textPrimary,
                    },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                  keyboardType="number-pad"
                  value={attendedText}
                  onChangeText={(t) => {
                    setAttendedText(t);
                    setError(null);
                  }}
                  placeholder="e.g. 12"
                  placeholderTextColor={theme.textDim}
                />
              </View>

              {Boolean(error) && (
                <View style={[styles.errorBox, { backgroundColor: theme.roseDim }]}>
                  <Ionicons name="alert-circle" size={16} color={theme.rose} />
                  <Text style={[styles.errorText, { color: theme.rose }]}>
                    {error}
                  </Text>
                </View>
              )}

              <View style={styles.buttonRow}>
                {subject.previousConducted > 0 && (
                  <TouchableOpacity
                    style={[
                      styles.clearBtn,
                      {
                        borderColor: `${theme.rose}55`,
                        backgroundColor: theme.roseDim,
                      },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                    ]}
                    onPress={handleClear}
                    disabled={isSaving}
                  >
                    <Text style={[styles.clearBtnText, { color: theme.rose }]}>
                      Clear Totals
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[
                    styles.saveBtn,
                    { backgroundColor: theme.cyan },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                    isSaving && { opacity: 0.6 },
                  ]}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  <Text style={[styles.saveBtnText, { color: theme.textOnAccent }]}>
                    {isSaving ? 'Saving...' : 'Save Totals'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1.4,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  subjectBox: {
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  subjectType: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: '700',
  },
  helpText: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '600',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  clearBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
