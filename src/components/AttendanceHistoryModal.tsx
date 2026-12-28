import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  TrackedSubject,
  AttendanceRecord,
  AttendanceStatus,
  getAttendanceStore,
  getSubjectRecords,
  markAttendance,
  saveAttendanceStore,
} from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface AttendanceHistoryModalProps {
  visible: boolean;
  subject: TrackedSubject | null;
  onClose: () => void;
  onDataChanged: () => void;
}

export const AttendanceHistoryModal: React.FC<AttendanceHistoryModalProps> = ({
  visible,
  subject,
  onClose,
  onDataChanged,
}) => {
  const { theme } = useTheme();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const loadRecords = async () => {
    if (!subject) return;
    try {
      const store = await getAttendanceStore();
      const recs = getSubjectRecords(store, subject.id);
      setRecords(recs);
    } catch (e) {
      console.warn('Failed to load subject records:', e);
    }
  };

  useEffect(() => {
    if (visible && subject) {
      loadRecords();
    }
  }, [visible, subject]);

  if (!subject) return null;

  const handleUpdateStatus = async (
    record: AttendanceRecord,
    newStatus: AttendanceStatus
  ) => {
    try {
      await markAttendance({
        subjectId: record.subjectId,
        date: record.date,
        dayNum: record.dayNum,
        slotTime: record.slotTime,
        status: newStatus,
        isManualHistory: record.isManualHistory,
      });
      await loadRecords();
      onDataChanged();
    } catch (e) {
      console.warn('Failed to update record:', e);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    const doDelete = async () => {
      try {
        const store = await getAttendanceStore();
        store.records = store.records.filter((r) => r.id !== recordId);
        await saveAttendanceStore(store);
        await loadRecords();
        onDataChanged();
      } catch (e) {
        console.warn('Failed to delete record:', e);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Delete this attendance record?')) {
        await doDelete();
      }
    } else {
      Alert.alert(
        'Delete Record',
        'Are you sure you want to delete this attendance log?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: doDelete },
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
            styles.modalCard,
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
              <Ionicons name="time" size={20} color={theme.cyan} />
              <View>
                <Text style={[styles.title, { color: theme.textPrimary }]}>
                  Attendance History
                </Text>
                <Text
                  style={[styles.subTitle, { color: theme.textSecondary }]}
                  numberOfLines={1}
                >
                  {subject.subjectName} ({subject.classType.toUpperCase()})
                </Text>
              </View>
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

          {subject.previousConducted > 0 && (
            <View
              style={[
                styles.historyNotice,
                {
                  backgroundColor: theme.cyanDim,
                  borderColor: theme.cyanBorder,
                },
              ]}
            >
              <Ionicons name="information-circle" size={16} color={theme.cyan} />
              <Text style={[styles.historyNoticeText, { color: theme.cyan }]}>
                Historical import: {subject.previousAttended} attended /{' '}
                {subject.previousConducted} conducted
              </Text>
            </View>
          )}

          <ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollContent}
          >
            {records.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={38}
                  color={theme.textMuted}
                />
                <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
                  No individual logs yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                  Attendance marked from the daily tracker will appear here.
                </Text>
              </View>
            ) : (
              records.map((record) => (
                <View
                  key={record.id}
                  style={[
                    styles.recordItem,
                    {
                      backgroundColor: theme.bgGlass,
                      borderColor: theme.borderMuted,
                    },
                  ]}
                >
                  <View style={styles.recordLeft}>
                    <Text
                      style={[styles.recordDate, { color: theme.textPrimary }]}
                    >
                      {record.date}
                    </Text>
                    <Text
                      style={[styles.recordSlot, { color: theme.textMuted }]}
                    >
                      {record.slotTime}
                    </Text>
                  </View>

                  <View style={styles.statusButtons}>
                    <TouchableOpacity
                      style={[
                        styles.statusToggleBtn,
                        {
                          borderColor: theme.borderMuted,
                          backgroundColor: theme.bgCard,
                        },
                        record.status === 'present' && {
                          backgroundColor: theme.emerald,
                          borderColor: theme.emerald,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => handleUpdateStatus(record, 'present')}
                    >
                      <Text
                        style={[
                          styles.statusToggleText,
                          { color: theme.textSecondary },
                          record.status === 'present' && {
                            color: theme.textOnAccent,
                            fontWeight: '800',
                          },
                        ]}
                      >
                        P
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.statusToggleBtn,
                        {
                          borderColor: theme.borderMuted,
                          backgroundColor: theme.bgCard,
                        },
                        record.status === 'absent' && {
                          backgroundColor: theme.rose,
                          borderColor: theme.rose,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => handleUpdateStatus(record, 'absent')}
                    >
                      <Text
                        style={[
                          styles.statusToggleText,
                          { color: theme.textSecondary },
                          record.status === 'absent' && {
                            color: '#FFFFFF',
                            fontWeight: '800',
                          },
                        ]}
                      >
                        A
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.statusToggleBtn,
                        {
                          borderColor: theme.borderMuted,
                          backgroundColor: theme.bgCard,
                        },
                        record.status === 'cancelled' && {
                          backgroundColor: theme.amber,
                          borderColor: theme.amber,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => handleUpdateStatus(record, 'cancelled')}
                    >
                      <Text
                        style={[
                          styles.statusToggleText,
                          { color: theme.textSecondary },
                          record.status === 'cancelled' && {
                            color: theme.textOnAccent,
                            fontWeight: '800',
                          },
                        ]}
                      >
                        C
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.deleteBtn,
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => handleDeleteRecord(record.id)}
                    >
                      <Ionicons name="trash-outline" size={16} color={theme.rose} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.doneBtn,
              {
                backgroundColor: theme.bgGlass,
                borderColor: theme.borderMuted,
              },
              Platform.select({ web: { cursor: 'pointer' } as any }),
            ]}
            onPress={onClose}
          >
            <Text style={[styles.doneBtnText, { color: theme.textPrimary }]}>
              Close History
            </Text>
          </TouchableOpacity>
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
  modalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '80%',
    borderRadius: 22,
    borderWidth: 1.4,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  subTitle: {
    fontSize: 12,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 4,
  },
  historyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  historyNoticeText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  scrollList: {
    flexGrow: 0,
    marginVertical: 4,
  },
  scrollContent: {
    paddingVertical: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  recordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  recordLeft: {
    flex: 1,
  },
  recordDate: {
    fontSize: 13,
    fontWeight: '700',
  },
  recordSlot: {
    fontSize: 11,
    marginTop: 2,
  },
  statusButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusToggleBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 6,
    marginLeft: 4,
  },
  doneBtn: {
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 10,
  },
  doneBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
