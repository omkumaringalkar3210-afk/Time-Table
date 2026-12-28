import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundOrbs } from '@/components/BackgroundOrbs';
import { GlassCard } from '@/components/GlassCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getCurrentUser, UserAccount } from '@/storage/preferences-storage';
import { TimetableService } from '@/services/timetable-service';
import { TimetableEntry } from '@/data/timetable-data';
import {
  AttendanceStore,
  AttendanceStatus,
  getAttendanceStore,
  makeSubjectId,
  buildRecordId,
  markAttendance,
} from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface ScheduledSlotItem {
  slot: TimetableEntry;
  subjectId: string;
  isTracked: boolean;
  status: AttendanceStatus;
}

export default function MarkAttendanceScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [loading, setLoading] = useState(true);
  const [, setCurrentUser] = useState<UserAccount | null>(null);
  const [, setStore] = useState<AttendanceStore | null>(null);
  const [slots, setSlots] = useState<ScheduledSlotItem[]>([]);
  const [todayIso, setTodayIso] = useState('');
  const [todayFormatted, setTodayFormatted] = useState('');

  const loadSchedule = useCallback(async () => {
    try {
      const now = new Date();
      const iso = now.toISOString().split('T')[0];
      setTodayIso(iso);

      const dayNames = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ];
      setTodayFormatted(
        `${dayNames[now.getDay()]}, ${monthNames[now.getMonth()]} ${now.getDate()}`
      );

      const user = await getCurrentUser();
      setCurrentUser(user);

      const attStore = await getAttendanceStore();
      setStore(attStore);

      const dayNum = now.getDay();
      if (dayNum === 0) {
        setSlots([]);
        setLoading(false);
        return;
      }

      if (user && user.branchId && user.divisionId && user.subdivisionId) {
        const rawSlots = TimetableService.getDayLectures(
          user.branchId,
          user.divisionId,
          user.subdivisionId,
          dayNum,
          user.username
        );

        const items: ScheduledSlotItem[] = [];

        for (const slot of rawSlots) {
          if (slot.type === 'break') continue;

          const subjectName =
            slot.type === 'doubt' && slot.originalSubject
              ? slot.originalSubject
              : slot.subject;
          if (subjectName === 'Doubt Solving Session') continue;

          const classType: 'lecture' | 'lab' =
            slot.type === 'lab' ? 'lab' : 'lecture';
          const subjectId = makeSubjectId(subjectName, classType);
          const isTracked = attStore.subjects.some(
            (s) => s.id === subjectId && s.isTracked
          );

          const recordId = buildRecordId(subjectId, iso, slot.startTime);
          const existingRecord = attStore.records.find((r) => r.id === recordId);
          const status: AttendanceStatus = existingRecord
            ? existingRecord.status
            : 'not_marked';

          items.push({
            slot,
            subjectId,
            isTracked,
            status,
          });
        }

        setSlots(items);
      }
    } catch (e) {
      console.warn('Failed to load today schedule:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const handleSetStatus = async (
    item: ScheduledSlotItem,
    newStatus: AttendanceStatus
  ) => {
    const finalStatus: AttendanceStatus =
      item.status === newStatus ? 'not_marked' : newStatus;

    setSlots((prev) =>
      prev.map((s) =>
        s.slot.startTime === item.slot.startTime && s.subjectId === item.subjectId
          ? { ...s, status: finalStatus }
          : s
      )
    );

    const now = new Date();
    await markAttendance({
      subjectId: item.subjectId,
      date: todayIso,
      dayNum: now.getDay(),
      slotTime: item.slot.startTime,
      status: finalStatus,
    });
  };

  const markedCount = slots.filter((s) => s.status !== 'not_marked').length;
  const totalCount = slots.length;

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />

      {/* Centered Header */}
      <View
        style={[
          styles.headerOuter,
          {
            borderBottomColor: theme.borderMuted,
            backgroundColor: isDark
              ? 'rgba(7, 16, 25, 0.72)'
              : 'rgba(255, 255, 255, 0.68)',
          },
          Platform.select({
            web: {
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            } as any,
          }),
        ]}
      >
        <View style={styles.headerInner}>
          <TouchableOpacity
            style={[
              styles.backBtn,
              { backgroundColor: theme.bgPill, borderColor: theme.borderMuted },
              Platform.select({ web: { cursor: 'pointer' } as any }),
            ]}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              Mark Attendance
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.cyan }]}>
              {todayFormatted}
            </Text>
          </View>
          <ThemeToggle compact />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.cyan} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Loading today's schedule...
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
        >
          <View style={styles.centeredWrapper}>
            <GlassCard borderCyan style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View>
                  <Text style={[styles.progressLabel, { color: theme.cyan }]}>
                    TODAY'S PROGRESS
                  </Text>
                  <Text
                    style={[styles.progressTitle, { color: theme.textPrimary }]}
                  >
                    {markedCount} of {totalCount} classes marked
                  </Text>
                </View>
                <View
                  style={[styles.progressPill, { backgroundColor: theme.cyanDim }]}
                >
                  <Text style={[styles.progressPillText, { color: theme.cyan }]}>
                    {totalCount > 0
                      ? `${Math.round((markedCount / totalCount) * 100)}%`
                      : '0%'}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.progressBarTrack,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'rgba(148, 163, 184, 0.2)',
                  },
                ]}
              >
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width:
                        totalCount > 0
                          ? `${(markedCount / totalCount) * 100}%`
                          : '0%',
                      backgroundColor: theme.cyan,
                    },
                  ]}
                />
              </View>
            </GlassCard>

            {slots.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Ionicons name="sunny-outline" size={44} color={theme.amber} />
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                  No classes scheduled today
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                  Enjoy your holiday! Past attendance can still be edited in the Dashboard.
                </Text>
              </GlassCard>
            ) : (
              <View style={isDesktop ? styles.slotsGridDesktop : undefined}>
                {slots.map((item, index) => {
                  const isLab = item.slot.type === 'lab';
                  const subjectName =
                    item.slot.type === 'doubt' && item.slot.originalSubject
                      ? item.slot.originalSubject
                      : item.slot.subject;

                  return (
                    <GlassCard
                      key={`${item.slot.startTime}_${index}`}
                      style={[
                        styles.slotCard,
                        isDesktop && styles.slotCardDesktop,
                        item.status === 'present' && {
                          borderColor: theme.emerald,
                          backgroundColor: theme.emeraldDim,
                        },
                        item.status === 'absent' && {
                          borderColor: theme.rose,
                          backgroundColor: theme.roseDim,
                        },
                        item.status === 'cancelled' && {
                          borderColor: theme.amber,
                          backgroundColor: theme.amberDim,
                        },
                      ]}
                    >
                      <View style={styles.slotHeader}>
                        <View style={styles.slotTimeBadge}>
                          <Ionicons
                            name="time-outline"
                            size={12}
                            color={theme.cyan}
                          />
                          <Text
                            style={[styles.slotTimeText, { color: theme.cyan }]}
                          >
                            {item.slot.time}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.typeBadge,
                            {
                              borderColor: isLab ? theme.purple : theme.cyan,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.typeBadgeText,
                              { color: isLab ? theme.purple : theme.cyan },
                            ]}
                          >
                            {isLab ? 'LAB / PRACTICAL' : 'LECTURE'}
                          </Text>
                        </View>
                      </View>

                      <Text
                        style={[
                          styles.subjectTitle,
                          { color: theme.textPrimary },
                        ]}
                        numberOfLines={2}
                      >
                        {subjectName}
                      </Text>

                      <View style={styles.metaRow}>
                        {Boolean(item.slot.room && item.slot.room.trim() && item.slot.room !== '-') && (
                          <View
                            style={[
                              styles.metaChip,
                              { backgroundColor: theme.bgGlass },
                            ]}
                          >
                            <Ionicons
                              name="location-outline"
                              size={12}
                              color={theme.textMuted}
                            />
                            <Text
                              style={[
                                styles.metaChipText,
                                { color: theme.textSecondary },
                              ]}
                            >
                              {item.slot.room}
                            </Text>
                          </View>
                        )}
                        {Boolean(item.slot.teacher && item.slot.teacher.trim() && item.slot.teacher !== '-') && (
                          <View
                            style={[
                              styles.metaChip,
                              { backgroundColor: theme.bgGlass },
                            ]}
                          >
                            <Ionicons
                              name="person-outline"
                              size={12}
                              color={theme.textMuted}
                            />
                            <Text
                              style={[
                                styles.metaChipText,
                                { color: theme.textSecondary },
                              ]}
                              numberOfLines={1}
                            >
                              {item.slot.teacher}
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.btnRow}>
                        <TouchableOpacity
                          style={[
                            styles.statusBtn,
                            {
                              borderColor: theme.borderMuted,
                              backgroundColor: theme.bgGlass,
                            },
                            Platform.select({ web: { cursor: 'pointer' } as any }),
                            item.status === 'present' && {
                              backgroundColor: theme.emerald,
                              borderColor: theme.emerald,
                            },
                          ]}
                          onPress={() => handleSetStatus(item, 'present')}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name="checkmark-circle"
                            size={17}
                            color={
                              item.status === 'present'
                                ? theme.textOnAccent
                                : theme.emerald
                            }
                          />
                          <Text
                            style={[
                              styles.statusBtnText,
                              {
                                color:
                                  item.status === 'present'
                                    ? theme.textOnAccent
                                    : theme.emerald,
                              },
                            ]}
                          >
                            Present
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.statusBtn,
                            {
                              borderColor: theme.borderMuted,
                              backgroundColor: theme.bgGlass,
                            },
                            Platform.select({ web: { cursor: 'pointer' } as any }),
                            item.status === 'absent' && {
                              backgroundColor: theme.rose,
                              borderColor: theme.rose,
                            },
                          ]}
                          onPress={() => handleSetStatus(item, 'absent')}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name="close-circle"
                            size={17}
                            color={
                              item.status === 'absent' ? '#FFFFFF' : theme.rose
                            }
                          />
                          <Text
                            style={[
                              styles.statusBtnText,
                              {
                                color:
                                  item.status === 'absent'
                                    ? '#FFFFFF'
                                    : theme.rose,
                              },
                            ]}
                          >
                            Absent
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.statusBtn,
                            {
                              borderColor: theme.borderMuted,
                              backgroundColor: theme.bgGlass,
                            },
                            Platform.select({ web: { cursor: 'pointer' } as any }),
                            item.status === 'cancelled' && {
                              backgroundColor: theme.amber,
                              borderColor: theme.amber,
                            },
                          ]}
                          onPress={() => handleSetStatus(item, 'cancelled')}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name="remove-circle-outline"
                            size={17}
                            color={
                              item.status === 'cancelled'
                                ? theme.textOnAccent
                                : theme.amber
                            }
                          />
                          <Text
                            style={[
                              styles.statusBtnText,
                              {
                                color:
                                  item.status === 'cancelled'
                                    ? theme.textOnAccent
                                    : theme.amber,
                              },
                            ]}
                          >
                            Cancelled
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </GlassCard>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  headerOuter: {
    width: '100%',
    borderBottomWidth: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerInner: {
    width: '100%',
    maxWidth: 920,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
    alignItems: 'center',
    width: '100%',
  },
  scrollContentDesktop: {
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  centeredWrapper: {
    width: '100%',
    maxWidth: 920,
  },
  progressCard: {
    padding: 16,
    borderRadius: 18,
    marginBottom: 18,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  progressPill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
  },
  progressPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 18,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  slotsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  slotCard: {
    padding: 15,
    borderRadius: 18,
    marginBottom: 12,
  },
  slotCardDesktop: {
    width: '49%',
    marginBottom: 0,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slotTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotTimeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subjectTitle: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  metaChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
