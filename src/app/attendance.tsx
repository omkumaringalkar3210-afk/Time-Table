import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundOrbs } from '@/components/BackgroundOrbs';
import { GlassCard } from '@/components/GlassCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CircularProgress } from '@/components/CircularProgress';
import { AttendanceSubjectCard } from '@/components/AttendanceSubjectCard';
import { PreviousAttendanceModal } from '@/components/PreviousAttendanceModal';
import { AttendanceHistoryModal } from '@/components/AttendanceHistoryModal';
import { AttendanceSettingsModal } from '@/components/AttendanceSettingsModal';
import { getCurrentUser, UserAccount } from '@/storage/preferences-storage';
import {
  AttendanceStore,
  getAttendanceStore,
  getOverallStats,
  getSubjectStats,
  TrackedSubject,
  OverallStats,
  getTodayPendingCount,
} from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

export default function AttendanceDashboardScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [store, setStore] = useState<AttendanceStore | null>(null);
  const [overallStats, setOverallStats] = useState<OverallStats | null>(null);
  const [pendingToday, setPendingToday] = useState(0);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  const [activeTab, setActiveTab] = useState<'all' | 'lecture' | 'lab'>('all');

  const [selectedSubjectForImport, setSelectedSubjectForImport] =
    useState<TrackedSubject | null>(null);
  const [selectedSubjectForHistory, setSelectedSubjectForHistory] =
    useState<TrackedSubject | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);

      const s = await getAttendanceStore();

      if (!s.setupComplete || s.subjects.length === 0) {
        router.replace('/attendance-setup' as any);
        return;
      }

      setStore(s);
      setOverallStats(getOverallStats(s));

      if (user && user.branchId && user.divisionId && user.subdivisionId) {
        const pending = await getTodayPendingCount(
          user.branchId,
          user.divisionId,
          user.subdivisionId,
          user.username
        );
        setPendingToday(pending);
      }
    } catch (e) {
      console.warn('Failed to load attendance dashboard:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
        ]}
      >
        <BackgroundOrbs />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.cyan} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Loading attendance data...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!store || !overallStats) return null;

  const filteredSubjects = store.subjects.filter((s) => {
    if (!s.isTracked) return false;
    if (activeTab === 'lecture') return s.classType === 'lecture';
    if (activeTab === 'lab') return s.classType === 'lab';
    return true;
  });

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />

      {/* Centered Responsive Header */}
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
              styles.headerBtn,
              { backgroundColor: theme.bgPill, borderColor: theme.borderMuted },
              Platform.select({ web: { cursor: 'pointer' } as any }),
            ]}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleBox}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              Attendance Tracker
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.textMuted }]}>
              {currentUser?.divisionLabel || currentUser?.divisionId || 'Semester'} Overview
            </Text>
          </View>

          <View style={styles.headerRightActions}>
            <ThemeToggle compact />
            <TouchableOpacity
              style={[
                styles.headerBtn,
                { backgroundColor: theme.bgPill, borderColor: theme.borderAction },
                Platform.select({ web: { cursor: 'pointer' } as any }),
              ]}
              onPress={() => setSettingsVisible(true)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="settings-outline" size={19} color={theme.cyan} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.cyan}
          />
        }
      >
        <View style={styles.centeredWrapper}>
          {/* Top Overview Area: Side-by-side on desktop */}
          <View style={isDesktop ? styles.desktopTopGrid : undefined}>
            <View style={isDesktop ? { flex: 1.55 } : undefined}>
              <GlassCard borderCyan style={styles.statsOverviewCard}>
                <View style={styles.overviewHeader}>
                  <Text style={[styles.overviewTitle, { color: theme.cyan }]}>
                    SEMESTER ATTENDANCE CRITERIA
                  </Text>
                  <Text style={[styles.overviewCount, { color: theme.textSecondary }]}>
                    {overallStats.totalAttended} / {overallStats.totalConducted} classes
                  </Text>
                </View>

                <View style={styles.ringsRow}>
                  <CircularProgress
                    percentage={overallStats.overallPercentage}
                    label="Overall"
                    sublabel={`${overallStats.totalAttended}/${overallStats.totalConducted}`}
                    color={theme.cyan}
                    size={92}
                  />

                  <CircularProgress
                    percentage={overallStats.lecturePercentage}
                    target={overallStats.lectureTarget}
                    label="Lectures"
                    sublabel={`${overallStats.lectureAttended}/${overallStats.lectureConducted}`}
                    color={theme.cyanBright}
                    size={92}
                  />

                  <CircularProgress
                    percentage={overallStats.labPercentage}
                    target={overallStats.labTarget}
                    label="Labs"
                    sublabel={`${overallStats.labAttended}/${overallStats.labConducted}`}
                    color={theme.purple}
                    size={92}
                  />
                </View>

                <View
                  style={[
                    styles.quickMetricsStrip,
                    {
                      backgroundColor: isDark
                        ? 'rgba(0, 0, 0, 0.28)'
                        : 'rgba(241, 245, 249, 0.85)',
                    },
                  ]}
                >
                  <View style={styles.quickMetric}>
                    <Text style={[styles.qmLabel, { color: theme.textMuted }]}>
                      TOTAL ATTENDED
                    </Text>
                    <Text style={[styles.qmValue, { color: theme.emerald }]}>
                      {overallStats.totalAttended}
                    </Text>
                  </View>
                  <View style={[styles.qmDivider, { backgroundColor: theme.borderMuted }]} />
                  <View style={styles.quickMetric}>
                    <Text style={[styles.qmLabel, { color: theme.textMuted }]}>
                      MISSED
                    </Text>
                    <Text style={[styles.qmValue, { color: theme.rose }]}>
                      {Math.max(
                        0,
                        overallStats.totalConducted - overallStats.totalAttended
                      )}
                    </Text>
                  </View>
                  <View style={[styles.qmDivider, { backgroundColor: theme.borderMuted }]} />
                  <View style={styles.quickMetric}>
                    <Text style={[styles.qmLabel, { color: theme.textMuted }]}>
                      TARGET LEC
                    </Text>
                    <Text style={[styles.qmValue, { color: theme.cyan }]}>
                      {overallStats.lectureTarget}%
                    </Text>
                  </View>
                  <View style={[styles.qmDivider, { backgroundColor: theme.borderMuted }]} />
                  <View style={styles.quickMetric}>
                    <Text style={[styles.qmLabel, { color: theme.textMuted }]}>
                      TARGET LAB
                    </Text>
                    <Text style={[styles.qmValue, { color: theme.purple }]}>
                      {overallStats.labTarget}%
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </View>

            {/* Mark Today Banner inside Attendance Tracker */}
            <View style={isDesktop ? { flex: 1 } : undefined}>
              <TouchableOpacity
                style={[
                  styles.markBanner,
                  isDesktop && styles.markBannerDesktop,
                  {
                    backgroundColor: theme.bgLiveCard,
                    borderColor: theme.cyanBorderActive,
                  },
                  Platform.select({
                    web: {
                      cursor: 'pointer',
                      backdropFilter: 'blur(32px) saturate(165%)',
                      WebkitBackdropFilter: 'blur(32px) saturate(165%)',
                      boxShadow: theme.shadowLiveCard,
                    } as any,
                  }),
                ]}
                onPress={() => router.push('/mark-attendance' as any)}
                activeOpacity={0.82}
              >
                <View style={styles.markBannerLeft}>
                  <View
                    style={[
                      styles.markIconBox,
                      {
                        backgroundColor: theme.cyan,
                      },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={22}
                      color={theme.textOnAccent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.markBannerTitle, { color: theme.textPrimary }]}>
                      Mark Today's Classes
                    </Text>
                    <Text
                      style={[
                        styles.markBannerSubtitle,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {pendingToday > 0
                        ? `${pendingToday} class${pendingToday > 1 ? 'es' : ''} waiting to be marked`
                        : 'All scheduled classes recorded today'}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.markBannerArrow,
                    { backgroundColor: theme.cyan },
                  ]}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={theme.textOnAccent}
                  />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Subjects Header & Filter Tabs */}
          <View style={styles.subjectsHeaderRow}>
            <Text style={[styles.subjectsHeaderTitle, { color: theme.textSecondary }]}>
              INDIVIDUAL SUBJECTS ({filteredSubjects.length})
            </Text>

            <View
              style={[
                styles.tabsContainer,
                {
                  backgroundColor: theme.bgCard,
                  borderColor: theme.borderMuted,
                },
              ]}
            >
              {(['all', 'lecture', 'lab'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tabBtn,
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                    activeTab === tab && {
                      backgroundColor: theme.bgPillSelected,
                      borderColor: theme.borderAction,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color:
                          activeTab === tab ? theme.cyan : theme.textMuted,
                      },
                      activeTab === tab && { fontWeight: '800' },
                    ]}
                  >
                    {tab === 'all' ? 'All' : tab === 'lecture' ? 'Lectures' : 'Labs'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Subjects Grid / List */}
          {filteredSubjects.length === 0 ? (
            <GlassCard style={styles.emptyStateCard}>
              <Ionicons
                name="folder-open-outline"
                size={36}
                color={theme.textMuted}
              />
              <Text style={[styles.emptyStateTitle, { color: theme.textSecondary }]}>
                No subjects in this category
              </Text>
              <Text style={[styles.emptyStateSubtitle, { color: theme.textMuted }]}>
                You can adjust tracked subjects in Settings.
              </Text>
            </GlassCard>
          ) : (
            <View style={isDesktop ? styles.subjectsGridDesktop : undefined}>
              {filteredSubjects.map((subj) => {
                const stats = getSubjectStats(store, subj.id);
                if (!stats) return null;

                return (
                  <AttendanceSubjectCard
                    key={subj.id}
                    subject={subj}
                    stats={stats}
                    style={isDesktop ? styles.subjectCardDesktop : undefined}
                    onImportPress={() => setSelectedSubjectForImport(subj)}
                    onHistoryPress={() => setSelectedSubjectForHistory(subj)}
                  />
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modals */}
      <PreviousAttendanceModal
        visible={!!selectedSubjectForImport}
        subject={selectedSubjectForImport}
        onClose={() => setSelectedSubjectForImport(null)}
        onSaved={loadData}
      />

      <AttendanceHistoryModal
        visible={!!selectedSubjectForHistory}
        subject={selectedSubjectForHistory}
        onClose={() => setSelectedSubjectForHistory(null)}
        onDataChanged={loadData}
      />

      <AttendanceSettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSettingsChanged={loadData}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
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
  headerOuter: {
    width: '100%',
    borderBottomWidth: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerInner: {
    width: '100%',
    maxWidth: 1080,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    maxWidth: 1080,
  },
  desktopTopGrid: {
    flexDirection: 'row',
    gap: 18,
    alignItems: 'stretch',
    marginBottom: 18,
  },
  markBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  markBannerDesktop: {
    flex: 1,
    marginBottom: 0,
    paddingHorizontal: 20,
  },
  markBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  markIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  markBannerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  markBannerArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsOverviewCard: {
    padding: 18,
    borderRadius: 20,
    marginBottom: 18,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  overviewTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  overviewCount: {
    fontSize: 12,
    fontWeight: '700',
  },
  ringsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginVertical: 6,
  },
  quickMetricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginTop: 14,
  },
  quickMetric: {
    flex: 1,
    alignItems: 'center',
  },
  qmDivider: {
    width: 1,
    height: 20,
  },
  qmLabel: {
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  qmValue: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  subjectsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 10,
  },
  subjectsHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  tabBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  tabText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  subjectsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    alignItems: 'stretch',
  },
  subjectCardDesktop: {
    width: '49%',
    marginVertical: 0,
  },
  emptyStateCard: {
    padding: 28,
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyStateSubtitle: {
    fontSize: 12,
  },
});
