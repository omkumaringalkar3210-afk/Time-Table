import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
  Animated,
  Platform,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundOrbs } from '@/components/BackgroundOrbs';
import { TimetableSlotCard } from '@/components/TimetableSlotCard';
import { GlassCard } from '@/components/GlassCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TimetableService } from '@/services/timetable-service';
import {
  getCurrentUser,
  logoutUser,
  UserAccount,
} from '@/storage/preferences-storage';
import { TimetableEntry } from '@/data/timetable-data';
import { GlassShadows } from '@/theme/glass-theme';
import { useTheme } from '@/theme/theme-context';
import { syncWidgets } from '@/widgets/widget-sync';
import { EditSlotModal } from '@/components/EditSlotModal';
import { ConfirmModal } from '@/components/ConfirmModal';
import { SaturdayPdfModal } from '@/components/SaturdayPdfModal';
import { FullTimetablePdfModal } from '@/components/FullTimetablePdfModal';
import {
  buildScheduleKey,
  saveSlotEdit,
  addCustomSlot,
  deleteCustomSlot,
  revertSingleSlot,
  revertAllCustomOverrides,
  hasCustomOverrides,
  isSlotModified,
} from '@/services/custom-timetable-service';
import {
  initSaturdayPdfService,
  getSaturdayPdfSchedule,
  clearSaturdayPdfSchedule,
  ParsedSaturdaySpecialSchedule,
} from '@/services/saturday-pdf-service';
import {
  initFullTimetablePdfService,
  getFullTimetablePdf,
  StoredFullTimetablePdf,
} from '@/services/full-timetable-pdf-service';
import { getTodayPendingCount } from '@/services/attendance-service';

const DAYS = [
  { num: 1, code: 'MON', label: 'Monday' },
  { num: 2, code: 'TUE', label: 'Tuesday' },
  { num: 3, code: 'WED', label: 'Wednesday' },
  { num: 4, code: 'THU', label: 'Thursday' },
  { num: 5, code: 'FRI', label: 'Friday' },
  { num: 6, code: 'SAT', label: 'Saturday' },
  { num: 0, code: 'SUN', label: 'Sunday' },
];

export default function TimetableDashboardScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isWideTablet = width >= 600;

  const [user, setUser] = useState<UserAccount | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    return new Date().getDay();
  });

  const [lectures, setLectures] = useState<TimetableEntry[]>([]);
  const [defaultLectures, setDefaultLectures] = useState<TimetableEntry[]>([]);
  const [hasEdits, setHasEdits] = useState(false);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
  const [isAddingNewSlot, setIsAddingNewSlot] = useState(false);
  const [showUndoAllConfirm, setShowUndoAllConfirm] = useState(false);
  const [showSaturdayPdfModal, setShowSaturdayPdfModal] = useState(false);
  const [showFullPdfModal, setShowFullPdfModal] = useState(false);
  const [saturdayPdfInfo, setSaturdayPdfInfo] =
    useState<ParsedSaturdaySpecialSchedule | null>(() => getSaturdayPdfSchedule());
  const [fullPdfInfo, setFullPdfInfo] = useState<StoredFullTimetablePdf | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [pendingAttendance, setPendingAttendance] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const scheduleKey = user
    ? buildScheduleKey(user.username, user.branchId, user.divisionId, user.subdivisionId)
    : '';

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => {
      setFeedbackToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const checkAttendance = async (currentUser: UserAccount | null) => {
    if (!currentUser?.branchId || !currentUser?.divisionId || !currentUser?.subdivisionId) return;
    try {
      const pending = await getTodayPendingCount(
        currentUser.branchId,
        currentUser.divisionId,
        currentUser.subdivisionId,
        currentUser.username
      );
      setPendingAttendance(pending);
    } catch {
      // ignore
    }
  };

  const refreshSchedule = (
    currentUser: UserAccount | null = user,
    currentDay: number = selectedDay
  ) => {
    if (!currentUser) return;
    const key = buildScheduleKey(
      currentUser.username,
      currentUser.branchId,
      currentUser.divisionId,
      currentUser.subdivisionId
    );
    const activeSlots = TimetableService.getDayLectures(
      currentUser.branchId,
      currentUser.divisionId,
      currentUser.subdivisionId,
      currentDay,
      currentUser.username
    );
    const baseSlots = TimetableService.getDefaultDayLectures(
      currentUser.branchId,
      currentUser.divisionId,
      currentUser.subdivisionId,
      currentDay,
      currentUser.username
    );
    setLectures(activeSlots);
    setDefaultLectures(baseSlots);
    setHasEdits(hasCustomOverrides(key));
    setFullPdfInfo(getFullTimetablePdf(key));
    checkAttendance(currentUser);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      syncWidgets();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      await Promise.all([
        initSaturdayPdfService(),
        initFullTimetablePdfService(),
      ]);
      setSaturdayPdfInfo(getSaturdayPdfSchedule());

      const stored = await getCurrentUser();
      if (!stored || !stored.branchId || !stored.divisionId || !stored.subdivisionId) {
        router.replace('/setup');
        return;
      }
      const key = buildScheduleKey(
        stored.username,
        stored.branchId,
        stored.divisionId,
        stored.subdivisionId
      );
      setFullPdfInfo(getFullTimetablePdf(key));
      setUser(stored);
      refreshSchedule(stored, selectedDay);
      syncWidgets();

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    })();
  }, []);

  useEffect(() => {
    if (user) {
      refreshSchedule(user, selectedDay);
    }
  }, [user, selectedDay]);

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentTime(new Date());
    syncWidgets();
    if (user) {
      refreshSchedule(user, selectedDay);
    }
    setTimeout(() => setRefreshing(false), 400);
  };

  const handleSaveSlot = async (updatedSlot: TimetableEntry) => {
    if (!user) return;
    if (isAddingNewSlot) {
      await addCustomSlot(scheduleKey, selectedDay, updatedSlot, defaultLectures);
      showToast('New class added to timetable!');
    } else if (editingSlotIndex !== null) {
      await saveSlotEdit(scheduleKey, selectedDay, editingSlotIndex, updatedSlot, defaultLectures);
      showToast('Class updated successfully!');
    }
    setEditingSlotIndex(null);
    setIsAddingNewSlot(false);
    refreshSchedule();
    syncWidgets();
  };

  const handleRevertSingleSlot = async () => {
    if (!user || editingSlotIndex === null) return;
    await revertSingleSlot(scheduleKey, selectedDay, editingSlotIndex, defaultLectures);
    setEditingSlotIndex(null);
    refreshSchedule();
    syncWidgets();
    showToast('Class reset to default college timetable.');
  };

  const handleDeleteSlot = async () => {
    if (!user || editingSlotIndex === null) return;
    await deleteCustomSlot(scheduleKey, selectedDay, editingSlotIndex, defaultLectures);
    setEditingSlotIndex(null);
    refreshSchedule();
    syncWidgets();
    showToast('Class removed from schedule.');
  };

  const handleUndoAllChanges = async () => {
    setShowUndoAllConfirm(false);
    if (!user) return;
    await revertAllCustomOverrides(scheduleKey);
    refreshSchedule();
    syncWidgets();
    showToast('All changes undone! Default timetable restored.');
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace('/setup');
  };

  const getGreeting = () => {
    const hours = currentTime.getHours();
    if (hours < 12) return 'GOOD MORNING';
    if (hours < 17) return 'GOOD AFTERNOON';
    return 'GOOD EVENING';
  };

  const isTodaySelected = selectedDay === currentTime.getDay();

  // Stats
  const totalClasses = lectures.length;
  const completedClasses = lectures.filter(
    (s) => isTodaySelected && TimetableService.getSlotStatus(s, currentTime) === 'ended'
  ).length;
  const upcomingClasses = totalClasses - completedClasses;

  const ongoingLecture = isTodaySelected
    ? lectures.find((s) => TimetableService.getSlotStatus(s, currentTime) === 'ongoing') || null
    : null;

  /* ── Shared Sub-sections ─────────────────────────────────────────────────── */

  const renderGreetingCard = () => (
    <GlassCard style={[styles.headerCard, isDesktop && styles.desktopTopCard]}>
      <View style={styles.headerLeft}>
        <Text style={[styles.greeting, { color: theme.textMuted }]}>
          {getGreeting()}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.username, { color: theme.textPrimary }]}
        >
          {user?.username ? user.username.toUpperCase() : 'STUDENT'}
        </Text>
      </View>

      <View style={styles.headerActions}>
        <ThemeToggle compact={!isDesktop} />

        <Pressable
          onPress={() => router.push('/attendance' as any)}
          hitSlop={6}
          style={({ pressed }) => [
            styles.pillActionBtn,
            {
              backgroundColor: theme.bgPillAction,
              borderColor: theme.borderAction,
            },
            Platform.select({
              web: {
                cursor: 'pointer',
                boxShadow: isDark
                  ? '0 0 16px rgba(44, 230, 250, 0.22)'
                  : '0 4px 12px rgba(22, 168, 184, 0.14)',
              } as any,
            }),
            pressed && { opacity: 0.78 },
          ]}
        >
          <Ionicons name="calendar-outline" size={14} color={theme.cyan} />
          <Text style={[styles.pillActionText, { color: theme.textPrimary }]}>
            ATTENDANCE
          </Text>
          {pendingAttendance > 0 && (
            <View
              style={[styles.attendanceBadgeDot, { backgroundColor: theme.cyan }]}
            />
          )}
        </Pressable>

        <Pressable
          onPress={() => router.push('/payment' as any)}
          hitSlop={6}
          accessibilityLabel="Open YOUPI PG Payments"
          style={({ pressed }) => [
            styles.pillActionBtn,
            {
              backgroundColor: theme.bgPillAction,
              borderColor: theme.borderAction,
              paddingHorizontal: isDesktop ? 13 : 10,
            },
            Platform.select({
              web: {
                cursor: 'pointer',
                boxShadow: isDark
                  ? '0 0 16px rgba(44, 230, 250, 0.22)'
                  : '0 4px 12px rgba(22, 168, 184, 0.14)',
              } as any,
            }),
            pressed && { opacity: 0.78 },
          ]}
        >
          <Ionicons name="wallet-outline" size={14} color={theme.cyan} />
          <Text style={[styles.pillActionText, { color: theme.textPrimary }]}>
            PAY
          </Text>
        </Pressable>

        <Pressable
          onPress={handleLogout}
          hitSlop={6}
          accessibilityLabel="Log out"
          style={({ pressed }) => [
            styles.iconCircleBtn,
            {
              backgroundColor: isDark
                ? 'rgba(251, 113, 133, 0.10)'
                : 'rgba(225, 29, 72, 0.08)',
              borderColor: isDark
                ? 'rgba(251, 113, 133, 0.35)'
                : 'rgba(225, 29, 72, 0.26)',
            },
            Platform.select({
              web: { cursor: 'pointer' } as any,
            }),
            pressed && { opacity: 0.75 },
          ]}
        >
          <Ionicons name="log-out-outline" size={15} color={theme.rose} />
        </Pressable>
      </View>
    </GlassCard>
  );

  const renderClassInfoCard = () => (
    <GlassCard style={[styles.classInfoCard, isDesktop && styles.desktopTopCard]}>
      <View style={styles.classInfoLeft}>
        <View
          style={[
            styles.branchIcon,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.06)'
                : 'rgba(148, 163, 184, 0.14)',
              borderColor: theme.borderMuted,
            },
          ]}
        >
          <Ionicons name="school" size={19} color={theme.textSecondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.branchCode, { color: theme.textPrimary }]}>
            {user?.branchCode || user?.branchId} • {user?.divisionLabel}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.batchLabel, { color: theme.textMuted }]}
          >
            Batch {user?.subdivisionLabel} • {user?.branchLabel}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/setup')}
        style={({ pressed }) => [
          styles.pillActionBtn,
          {
            backgroundColor: theme.bgPillAction,
            borderColor: theme.borderAction,
            paddingHorizontal: 14,
          },
          Platform.select({
            web: {
              cursor: 'pointer',
              boxShadow: isDark
                ? '0 0 14px rgba(44, 230, 250, 0.18)'
                : '0 4px 12px rgba(22, 168, 184, 0.12)',
            } as any,
          }),
          pressed && { opacity: 0.78 },
        ]}
      >
        <Text style={[styles.pillActionText, { color: theme.cyan }]}>CHANGE</Text>
      </Pressable>
    </GlassCard>
  );

  const renderStatsPanel = () => (
    <GlassCard style={styles.statsOuterCard}>
      <View style={styles.statsRow}>
        {/* Total Sessions */}
        <View
          style={[
            styles.statTile,
            {
              backgroundColor: theme.statTotalBg,
              borderColor: theme.statTotalBorder,
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowStatTotal,
              } as any,
            }),
          ]}
        >
          <Text
            style={[
              styles.statNumber,
              { color: theme.statTotalText },
              Platform.select({
                web: {
                  textShadow: isDark
                    ? '0 0 14px rgba(255, 255, 255, 0.25)'
                    : '0 2px 10px rgba(42, 187, 192, 0.2)',
                } as any,
              }),
            ]}
          >
            {totalClasses}
          </Text>
          <Text style={[styles.statTitle, { color: theme.textSecondary }]}>
            TOTAL SESSIONS
          </Text>
        </View>

        {/* Remaining / Scheduled */}
        <View
          style={[
            styles.statTile,
            {
              backgroundColor: theme.statRemBg,
              borderColor: theme.statRemBorder,
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowStatRem,
              } as any,
            }),
          ]}
        >
          <Text
            style={[
              styles.statNumber,
              { color: theme.statRemText },
              Platform.select({
                web: {
                  textShadow: isDark
                    ? '0 0 16px rgba(56, 189, 248, 0.45)'
                    : '0 2px 10px rgba(37, 137, 245, 0.22)',
                } as any,
              }),
            ]}
          >
            {isTodaySelected ? upcomingClasses : totalClasses}
          </Text>
          <Text style={[styles.statTitle, { color: theme.textSecondary }]}>
            {isTodaySelected ? 'REMAINING' : 'SCHEDULED'}
          </Text>
        </View>

        {/* Completed */}
        <View
          style={[
            styles.statTile,
            {
              backgroundColor: theme.statDoneBg,
              borderColor: theme.statDoneBorder,
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowStatDone,
              } as any,
            }),
          ]}
        >
          <Text
            style={[
              styles.statNumber,
              { color: theme.statDoneText },
              Platform.select({
                web: {
                  textShadow: isDark
                    ? '0 0 16px rgba(74, 222, 128, 0.45)'
                    : '0 2px 10px rgba(42, 193, 115, 0.22)',
                } as any,
              }),
            ]}
          >
            {isTodaySelected ? completedClasses : 0}
          </Text>
          <Text style={[styles.statTitle, { color: theme.textSecondary }]}>
            COMPLETED
          </Text>
        </View>
      </View>
    </GlassCard>
  );

  const renderBanners = () => (
    <>
      {Boolean(fullPdfInfo) && (
        <View
          style={[
            styles.customBanner,
            {
              backgroundColor: theme.cyanDim,
              borderColor: theme.cyanBorder,
            },
          ]}
        >
          <View style={styles.customBannerLeft}>
            <View style={[styles.customDot, { backgroundColor: theme.cyan }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.customBannerTitle, { color: theme.cyan }]}>
                IMPORTED PDF TIMETABLE
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.customBannerSub, { color: theme.textSecondary }]}
              >
                {fullPdfInfo?.sourceFileName} • {fullPdfInfo?.selectedPageLabel}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setShowFullPdfModal(true)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.undoAllBtn,
              {
                backgroundColor: theme.bgPillAction,
                borderColor: theme.borderAction,
              },
              Platform.select({ web: { cursor: 'pointer' } as any }),
              pressed && { opacity: 0.75 },
            ]}
          >
            <Ionicons name="document-text-outline" size={13} color={theme.cyan} />
            <Text style={[styles.undoAllBtnText, { color: theme.cyan }]}>
              MANAGE
            </Text>
          </Pressable>
        </View>
      )}

      {hasEdits && (
        <View
          style={[
            styles.customBanner,
            {
              backgroundColor: theme.amberDim,
              borderColor: isDark
                ? 'rgba(251, 191, 36, 0.35)'
                : 'rgba(217, 119, 6, 0.35)',
            },
          ]}
        >
          <View style={styles.customBannerLeft}>
            <View style={[styles.customDot, { backgroundColor: theme.amber }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.customBannerTitle, { color: theme.amber }]}>
                CUSTOM TIMETABLE ACTIVE
              </Text>
              <Text
                style={[styles.customBannerSub, { color: theme.textSecondary }]}
              >
                Personal changes applied to your sessions
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setShowUndoAllConfirm(true)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.undoAllBtn,
              {
                backgroundColor: isDark
                  ? 'rgba(251, 191, 36, 0.16)'
                  : 'rgba(255, 255, 255, 0.72)',
                borderColor: theme.amber,
              },
              Platform.select({ web: { cursor: 'pointer' } as any }),
              pressed && { opacity: 0.75 },
            ]}
          >
            <Ionicons name="arrow-undo-outline" size={13} color={theme.amber} />
            <Text style={[styles.undoAllBtnText, { color: theme.amber }]}>
              UNDO ALL
            </Text>
          </Pressable>
        </View>
      )}
    </>
  );

  const renderDaySelector = () => {
    const dayPills = DAYS.map((d) => {
      const isSelected = selectedDay === d.num;
      const isToday = currentTime.getDay() === d.num;

      return (
        <Pressable
          key={d.num}
          onPress={() => setSelectedDay(d.num)}
          style={({ pressed }) => [
            styles.dayPill,
            isWideTablet && styles.dayPillFluid,
            {
              backgroundColor: isSelected ? theme.bgPillSelected : theme.bgPill,
              borderColor: isSelected ? theme.cyanBorderActive : theme.borderMuted,
            },
            Platform.select({
              web: {
                cursor: 'pointer',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: isSelected
                  ? theme.shadowPillSelected
                  : isDark
                    ? 'none'
                    : '0 2px 8px rgba(15, 23, 42, 0.04)',
                transition: 'all 0.2s ease',
              } as any,
            }),
            isSelected && styles.dayPillSelected,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text
            style={[
              styles.dayCode,
              { color: isSelected ? (isDark ? '#FFFFFF' : theme.cyan) : theme.textSecondary },
              isSelected && styles.dayCodeSelected,
            ]}
          >
            {d.code}
          </Text>
          {(isSelected || isToday) && (
            <View
              style={[
                styles.todayDot,
                {
                  backgroundColor: isSelected
                    ? theme.cyan
                    : isDark
                      ? 'rgba(255, 255, 255, 0.38)'
                      : 'rgba(100, 116, 139, 0.45)',
                },
              ]}
            />
          )}
        </Pressable>
      );
    });

    return (
      <View style={styles.daySelectorArea}>
        <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>
          SELECT DAY
        </Text>
        {isWideTablet ? (
          <View style={styles.dayTrackFluid}>{dayPills}</View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dayTrack}
          >
            {dayPills}
          </ScrollView>
        )}
      </View>
    );
  };

  const renderLecturesSection = () => (
    <View style={styles.lecturesSection}>
      <View style={styles.lectureHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.dayTitle, { color: theme.textPrimary }]}>
            {DAYS.find((d) => d.num === selectedDay)?.label.toUpperCase()} SCHEDULE
          </Text>
          <Text style={[styles.lectureCount, { color: theme.textMuted }]}>
            {selectedDay === 0
              ? 'Holiday'
              : selectedDay === 6 && saturdayPdfInfo
                ? `${lectures.length} ${lectures.length === 1 ? 'class' : 'classes'} • Special PDF (${saturdayPdfInfo.scheduleDate})`
                : `${lectures.length} ${lectures.length === 1 ? 'class' : 'classes'}`}
          </Text>
        </View>

        <View style={styles.lectureHeaderActions}>
          <Pressable
            onPress={() => setShowFullPdfModal(true)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.headerAddBtn,
              {
                backgroundColor: theme.bgPillAction,
                borderColor: fullPdfInfo ? theme.emerald : theme.borderAction,
              },
              Platform.select({
                web: {
                  cursor: 'pointer',
                  boxShadow: isDark
                    ? '0 0 14px rgba(44, 230, 250, 0.18)'
                    : '0 4px 12px rgba(22, 168, 184, 0.14)',
                } as any,
              }),
              pressed && { opacity: 0.78 },
            ]}
          >
            <Ionicons
              name="document-attach-outline"
              size={14}
              color={fullPdfInfo ? theme.emerald : theme.cyan}
            />
            <Text
              style={[
                styles.headerAddBtnText,
                { color: fullPdfInfo ? theme.emerald : theme.textPrimary },
              ]}
            >
              {fullPdfInfo ? 'FULL PDF' : 'IMPORT PDF'}
            </Text>
          </Pressable>

          {selectedDay === 6 && (
            <Pressable
              onPress={() => setShowSaturdayPdfModal(true)}
              hitSlop={8}
              style={({ pressed }) => [
                styles.headerAddBtn,
                {
                  backgroundColor: theme.bgPillAction,
                  borderColor: saturdayPdfInfo ? theme.emerald : theme.borderAction,
                },
                Platform.select({
                  web: {
                    cursor: 'pointer',
                    boxShadow: isDark
                      ? '0 0 14px rgba(44, 230, 250, 0.18)'
                      : '0 4px 12px rgba(22, 168, 184, 0.14)',
                  } as any,
                }),
                pressed && { opacity: 0.78 },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={14}
                color={saturdayPdfInfo ? theme.emerald : theme.cyan}
              />
              <Text
                style={[
                  styles.headerAddBtnText,
                  { color: saturdayPdfInfo ? theme.emerald : theme.textPrimary },
                ]}
              >
                {saturdayPdfInfo ? 'UPDATE SAT PDF' : 'IMPORT SAT PDF'}
              </Text>
            </Pressable>
          )}

          {selectedDay !== 0 && (
            <Pressable
              onPress={() => {
                setEditingSlotIndex(null);
                setIsAddingNewSlot(true);
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.headerAddBtn,
                {
                  backgroundColor: theme.bgPillAction,
                  borderColor: theme.borderAction,
                },
                Platform.select({
                  web: {
                    cursor: 'pointer',
                    boxShadow: isDark
                      ? '0 0 14px rgba(44, 230, 250, 0.2)'
                      : '0 4px 12px rgba(22, 168, 184, 0.14)',
                  } as any,
                }),
                pressed && { opacity: 0.78 },
              ]}
            >
              <Ionicons name="add" size={15} color={theme.cyan} />
              <Text style={[styles.headerAddBtnText, { color: theme.textPrimary }]}>
                ADD CLASS
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {selectedDay === 6 && (
        <Pressable
          onPress={() => setShowSaturdayPdfModal(true)}
          style={({ pressed }) => [
            styles.saturdayBannerCard,
            {
              backgroundColor: saturdayPdfInfo ? theme.bgLiveCard : theme.bgCard,
              borderColor: saturdayPdfInfo ? theme.emerald : theme.cyanBorder,
            },
            Platform.select({
              web: {
                cursor: 'pointer',
                backdropFilter: 'blur(36px) saturate(180%)',
                WebkitBackdropFilter: 'blur(36px) saturate(180%)',
                boxShadow: theme.shadowCard,
              } as any,
            }),
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.saturdayBannerLeft}>
            <View
              style={[
                styles.saturdayBannerIcon,
                {
                  backgroundColor: saturdayPdfInfo
                    ? theme.emeraldDim
                    : theme.cyanDim,
                },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={18}
                color={saturdayPdfInfo ? theme.emerald : theme.cyan}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.saturdayBannerTitle, { color: theme.textPrimary }]}>
                {saturdayPdfInfo
                  ? `Special Schedule • ${saturdayPdfInfo.scheduleDate}`
                  : 'Saturday Schedule Varies Weekly'}
              </Text>
              <Text style={[styles.saturdayBannerSub, { color: theme.textMuted }]}>
                {saturdayPdfInfo
                  ? `Auto-fetched from ${saturdayPdfInfo.sourceFileName} (Section ${user?.divisionId || 'M'})`
                  : 'Upload weekly Special Schedule PDF to auto-fetch rooms & classes'}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.saturdayBannerPill,
              {
                backgroundColor: theme.bgPillAction,
                borderColor: saturdayPdfInfo ? theme.emerald : theme.borderAction,
              },
            ]}
          >
            <Text
              style={[
                styles.saturdayBannerPillText,
                { color: saturdayPdfInfo ? theme.emerald : theme.cyan },
              ]}
            >
              {saturdayPdfInfo ? 'UPDATE PDF' : 'UPLOAD PDF'}
            </Text>
          </View>
        </Pressable>
      )}

      {selectedDay === 0 ? (
        <GlassCard
          style={[
            styles.holidayCard,
            {
              backgroundColor: isDark
                ? 'rgba(251, 191, 36, 0.06)'
                : 'rgba(254, 243, 199, 0.55)',
              borderColor: isDark
                ? 'rgba(251, 191, 36, 0.28)'
                : 'rgba(245, 158, 11, 0.35)',
            },
          ]}
        >
          <View
            style={[
              styles.holidayBadge,
              {
                backgroundColor: theme.amberDim,
                borderColor: theme.amber,
              },
            ]}
          >
            <Ionicons name="sparkles" size={30} color={theme.amber} />
          </View>
          <Text style={[styles.holidayTitle, { color: theme.amber }]}>
            Sunday • Weekend Holiday
          </Text>
          <Text style={[styles.holidaySub, { color: theme.textMuted }]}>
            No classes scheduled today. Take time to relax, recharge, and prepare for the upcoming week!
          </Text>
        </GlassCard>
      ) : lectures.length === 0 ? (
        <GlassCard style={styles.emptyCard}>
          <Ionicons
            name="calendar-outline"
            size={42}
            color={theme.cyan}
            style={{ marginBottom: 12 }}
          />
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            No Classes Scheduled
          </Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            Your timetable for this day is currently empty. Tap "+ ADD CLASS" below to build your schedule!
          </Text>
          <Pressable
            onPress={() => {
              setEditingSlotIndex(null);
              setIsAddingNewSlot(true);
            }}
            style={({ pressed }) => [
              styles.emptyAddBtn,
              {
                backgroundColor: theme.bgPillAction,
                borderColor: theme.cyanBorderActive,
              },
              Platform.select({ web: { cursor: 'pointer' } as any }),
              pressed && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="add-circle" size={18} color={theme.cyan} />
            <Text style={[styles.emptyAddBtnText, { color: theme.cyan }]}>
              + ADD FIRST CLASS
            </Text>
          </Pressable>
        </GlassCard>
      ) : (
        lectures.map((slot, index) => {
          const status = isTodaySelected
            ? TimetableService.getSlotStatus(slot, currentTime)
            : 'upcoming';
          const isEdited = isSlotModified(slot, defaultLectures[index]);

          return (
            <TimetableSlotCard
              key={`${slot.subject}_${slot.startTime}_${index}`}
              slot={slot}
              status={status}
              isEdited={isEdited}
              onEdit={() => {
                setIsAddingNewSlot(false);
                setEditingSlotIndex(index);
              }}
            />
          );
        })
      )}

      {selectedDay !== 0 && lectures.length > 0 && (
        <Pressable
          onPress={() => {
            setEditingSlotIndex(null);
            setIsAddingNewSlot(true);
          }}
          style={({ pressed }) => [
            styles.bottomAddBtn,
            {
              backgroundColor: theme.bgPill,
              borderColor: theme.borderLight,
            },
            Platform.select({
              web: {
                cursor: 'pointer',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: theme.shadowCard,
              } as any,
            }),
            pressed && { opacity: 0.8 },
          ]}
        >
          <Ionicons name="add" size={17} color={theme.textSecondary} />
          <Text style={[styles.bottomAddBtnText, { color: theme.textPrimary }]}>
            Add Another Session To This Day
          </Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.cyan}
            colors={[theme.cyan]}
          />
        }
      >
        <Animated.View
          style={[
            styles.mainWrapper,
            isDesktop && styles.mainWrapperDesktop,
            { opacity: fadeAnim },
          ]}
        >
          {isDesktop ? (
            /* ── DESKTOP / COMPUTER 2-COLUMN DASHBOARD ─────────────────────── */
            <>
              <View style={styles.desktopTopRow}>
                <View style={{ flex: 1.35 }}>{renderGreetingCard()}</View>
                <View style={{ flex: 1 }}>{renderClassInfoCard()}</View>
              </View>

              <View style={styles.desktopBodyRow}>
                {/* Left Sidebar Rail */}
                <View style={styles.desktopSidebar}>
                  {renderStatsPanel()}
                  {renderBanners()}

                  {/* Live Session Snapshot Card on Desktop */}
                  <GlassCard
                    borderCyan={!!ongoingLecture}
                    style={styles.desktopSnapshotCard}
                  >
                    <Text
                      style={[
                        styles.snapshotHeading,
                        { color: theme.textMuted },
                      ]}
                    >
                      {isTodaySelected ? 'LIVE STATUS' : 'SELECTED DAY'}
                    </Text>
                    {ongoingLecture ? (
                      <>
                        <View style={styles.snapshotLiveRow}>
                          <View
                            style={[
                              styles.snapshotLiveDot,
                              { backgroundColor: theme.liveAccent },
                            ]}
                          />
                          <Text
                            style={[
                              styles.snapshotLiveTitle,
                              { color: theme.liveAccent },
                            ]}
                          >
                            {ongoingLecture.subject}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.snapshotMeta,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {ongoingLecture.startTime} — {ongoingLecture.endTime}
                          {ongoingLecture.room && ongoingLecture.room !== '-'
                            ? ` • Room ${ongoingLecture.room}`
                            : ''}
                        </Text>
                      </>
                    ) : (
                      <Text
                        style={[
                          styles.snapshotMeta,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {selectedDay === 0
                          ? 'No classes scheduled on Sunday.'
                          : lectures.length === 0
                            ? 'No classes added for this day yet.'
                            : isTodaySelected
                              ? `${upcomingClasses} session${upcomingClasses === 1 ? '' : 's'} remaining today.`
                              : `${lectures.length} session${lectures.length === 1 ? '' : 's'} scheduled.`}
                      </Text>
                    )}

                    <View style={styles.snapshotCtaStack}>
                      <Pressable
                        onPress={() => setShowFullPdfModal(true)}
                        style={({ pressed }) => [
                          styles.snapshotCtaBtn,
                          {
                            backgroundColor: theme.bgPillAction,
                            borderColor: fullPdfInfo ? theme.emerald : theme.borderAction,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                          pressed && { opacity: 0.78 },
                        ]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={15}
                          color={fullPdfInfo ? theme.emerald : theme.cyan}
                        />
                        <Text
                          style={[
                            styles.snapshotCtaText,
                            { color: fullPdfInfo ? theme.emerald : theme.cyan },
                          ]}
                        >
                          {fullPdfInfo
                            ? 'UPDATE FULL TIMETABLE PDF'
                            : 'IMPORT FULL TIMETABLE PDF'}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => setShowSaturdayPdfModal(true)}
                        style={({ pressed }) => [
                          styles.snapshotCtaBtn,
                          {
                            backgroundColor: theme.bgGlass,
                            borderColor: saturdayPdfInfo ? theme.emerald : theme.borderMuted,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                          pressed && { opacity: 0.78 },
                        ]}
                      >
                        <Ionicons
                          name="document-text-outline"
                          size={15}
                          color={saturdayPdfInfo ? theme.emerald : theme.textSecondary}
                        />
                        <Text
                          style={[
                            styles.snapshotCtaText,
                            {
                              color: saturdayPdfInfo
                                ? theme.emerald
                                : theme.textSecondary,
                            },
                          ]}
                        >
                          {saturdayPdfInfo
                            ? `SATURDAY PDF (${saturdayPdfInfo.scheduleDate})`
                            : 'IMPORT SATURDAY PDF'}
                        </Text>
                      </Pressable>
                    </View>
                  </GlassCard>
                </View>

                {/* Right Main Schedule Column */}
                <View style={styles.desktopMainCol}>
                  {renderDaySelector()}
                  {renderLecturesSection()}
                </View>
              </View>
            </>
          ) : (
            /* ── MOBILE / NARROW VIEWPORT (MATCHES REFERENCE STACK) ────────── */
            <>
              {renderGreetingCard()}
              {renderClassInfoCard()}
              {renderBanners()}
              {renderStatsPanel()}
              {renderDaySelector()}
              {renderLecturesSection()}
            </>
          )}
        </Animated.View>
      </ScrollView>

      {/* ── FLOATING FEEDBACK TOAST ── */}
      {Boolean(feedbackToast) && (
        <View
          style={[
            styles.toastWrap,
            {
              backgroundColor: theme.bgCardSolid,
              borderColor: theme.cyanBorderActive,
            },
            Platform.select({
              web: {
                boxShadow: theme.shadowLiveCard,
              } as any,
              default: GlassShadows.cardSoft,
            }),
          ]}
        >
          <Ionicons name="checkmark-circle" size={18} color={theme.cyan} />
          <Text style={[styles.toastText, { color: theme.textPrimary }]}>
            {feedbackToast}
          </Text>
        </View>
      )}

      {/* ── EDIT / ADD SLOT MODAL ── */}
      <EditSlotModal
        visible={editingSlotIndex !== null || isAddingNewSlot}
        dayLabel={DAYS.find((d) => d.num === selectedDay)?.label || ''}
        slotIndex={editingSlotIndex !== null ? editingSlotIndex : lectures.length}
        initialSlot={editingSlotIndex !== null ? lectures[editingSlotIndex] : null}
        defaultSlot={
          editingSlotIndex !== null ? defaultLectures[editingSlotIndex] : undefined
        }
        isNewSlot={isAddingNewSlot}
        onSave={handleSaveSlot}
        onRevert={
          editingSlotIndex !== null &&
            isSlotModified(lectures[editingSlotIndex], defaultLectures[editingSlotIndex])
            ? handleRevertSingleSlot
            : undefined
        }
        onDelete={
          editingSlotIndex !== null && editingSlotIndex >= defaultLectures.length
            ? handleDeleteSlot
            : undefined
        }
        onClose={() => {
          setEditingSlotIndex(null);
          setIsAddingNewSlot(false);
        }}
      />

      {/* ── CONFIRM UNDO ALL CHANGES MODAL ── */}
      <ConfirmModal
        visible={showUndoAllConfirm}
        title="Undo All Changes?"
        message="Are you sure you want to revert all your custom changes? This will restore the official college timetable for all days."
        confirmLabel="Yes, Undo All"
        cancelLabel="Keep Changes"
        confirmVariant="danger"
        iconName="arrow-undo-outline"
        onConfirm={handleUndoAllChanges}
        onCancel={() => setShowUndoAllConfirm(false)}
      />

      {/* ── SATURDAY SPECIAL SCHEDULE PDF IMPORTER ── */}
      <SaturdayPdfModal
        visible={showSaturdayPdfModal}
        divisionId={user?.divisionId || 'M'}
        onClose={() => setShowSaturdayPdfModal(false)}
        onApplied={async (parsed: ParsedSaturdaySpecialSchedule | null, msg: string) => {
          if (scheduleKey) {
            const { clearDayOverride } = await import('@/services/custom-timetable-service');
            await clearDayOverride(scheduleKey, 6);
          }
          setSaturdayPdfInfo(parsed);
          setSelectedDay(6);
          refreshSchedule(user, 6);
          syncWidgets();
          showToast(msg);
        }}
      />

      {/* ── FULL WEEKLY TIMETABLE PDF IMPORTER ── */}
      <FullTimetablePdfModal
        visible={showFullPdfModal}
        scheduleKey={scheduleKey}
        divisionId={user?.divisionId || 'M'}
        batchId={user?.subdivisionId || 'M1'}
        onClose={() => setShowFullPdfModal(false)}
        onApplied={async (stored: StoredFullTimetablePdf | null, msg: string) => {
          if (scheduleKey) {
            await revertAllCustomOverrides(scheduleKey);
          }
          if (stored && stored.days[6] && stored.days[6].length > 0 && saturdayPdfInfo) {
            await clearSaturdayPdfSchedule();
            setSaturdayPdfInfo(null);
          }
          setFullPdfInfo(stored);
          refreshSchedule(user, selectedDay);
          syncWidgets();
          showToast(msg);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 36 : 16,
    paddingBottom: 78,
    alignItems: 'center',
    width: '100%',
  },
  scrollContentDesktop: {
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 84,
  },
  mainWrapper: {
    width: '100%',
    maxWidth: 540,
  },
  mainWrapperDesktop: {
    maxWidth: 1120,
  },
  desktopTopRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 18,
    alignItems: 'stretch',
  },
  desktopTopCard: {
    marginBottom: 0,
    flex: 1,
  },
  desktopBodyRow: {
    flexDirection: 'row',
    gap: 22,
    alignItems: 'flex-start',
  },
  desktopSidebar: {
    width: 376,
    flexShrink: 0,
  },
  desktopMainCol: {
    flex: 1,
    minWidth: 0,
  },
  desktopSnapshotCard: {
    padding: 16,
    marginBottom: 16,
  },
  snapshotHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  snapshotLiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  snapshotLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  snapshotLiveTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  snapshotMeta: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
  },
  snapshotCtaStack: {
    marginTop: 14,
    gap: 8,
  },
  snapshotCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1.2,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  snapshotCtaText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },

  /* Header Card */
  headerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 12,
    width: '100%',
  },
  headerLeft: {
    flex: 1,
    paddingRight: 10,
  },
  greeting: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  username: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
  },
  pillActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.3,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
    position: 'relative',
  },
  pillActionText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  attendanceBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    top: 4,
    right: 5,
  },
  iconCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Class Info Card */
  classInfoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginBottom: 14,
    width: '100%',
  },
  classInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  branchIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  branchCode: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  batchLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },

  /* Stats Panel (3 Glowing Squircles inside outer card) */
  statsOuterCard: {
    padding: 13,
    marginBottom: 18,
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  statTile: {
    flex: 1,
    borderRadius: 17,
    borderWidth: 1.5,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '900',
    lineHeight: 42,
  },
  statTitle: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 4,
    textAlign: 'center',
  },

  /* Day Selector */
  daySelectorArea: {
    marginBottom: 18,
    width: '100%',
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 10,
  },
  dayTrack: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  dayTrackFluid: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  dayPill: {
    width: 60,
    height: 44,
    borderRadius: 13,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayPillFluid: {
    width: undefined,
    flex: 1,
  },
  dayPillSelected: {
    borderWidth: 1.6,
  },
  dayCode: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dayCodeSelected: {
    fontWeight: '800',
  },
  todayDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
    marginTop: 3,
  },

  /* Schedule Header & Cards */
  lecturesSection: {
    width: '100%',
  },
  lectureHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  lectureHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  lectureCount: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.3,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  headerAddBtnText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  holidayCard: {
    alignItems: 'center',
    paddingVertical: 42,
    paddingHorizontal: 20,
    marginTop: 6,
    width: '100%',
  },
  holidayBadge: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  holidayTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  holidaySub: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 38,
    marginTop: 6,
    width: '100%',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 270,
    lineHeight: 19,
  },
  emptyAddBtn: {
    marginTop: 16,
    borderWidth: 1.4,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyAddBtnText: {
    fontWeight: '800',
    fontSize: 12.5,
    letterSpacing: 0.6,
  },
  bottomAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1.3,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 24,
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  bottomAddBtnText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  /* Banners */
  saturdayBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1.4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    gap: 10,
    width: '100%',
  },
  saturdayBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
  },
  saturdayBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saturdayBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  saturdayBannerSub: {
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 2,
  },
  saturdayBannerPill: {
    borderWidth: 1.2,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  saturdayBannerPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  attendanceReminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1.2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
    width: '100%',
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  reminderIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  reminderSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  reminderActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  reminderActionText: {
    fontSize: 10,
    fontWeight: '800',
  },
  customBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.2,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
    width: '100%',
  },
  customBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  customDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  customBannerTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  customBannerSub: {
    fontSize: 11,
    marginTop: 2,
  },
  undoAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  undoAllBtnText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  toastWrap: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.4,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
