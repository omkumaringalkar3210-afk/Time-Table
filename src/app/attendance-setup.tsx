import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
import {
  extractUniqueSubjects,
  setupAttendance,
  makeSubjectId,
} from '@/services/attendance-service';
import { useTheme } from '@/theme/theme-context';

interface SetupSubjectItem {
  id: string;
  subjectName: string;
  classType: 'lecture' | 'lab';
  selected: boolean;
  occurrences: number;
}

export default function AttendanceSetupScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [loading, setLoading] = useState(true);
  const [, setCurrentUser] = useState<UserAccount | null>(null);
  const [subjects, setSubjects] = useState<SetupSubjectItem[]>([]);
  const [manualName, setManualName] = useState('');
  const [manualType, setManualType] = useState<'lecture' | 'lab'>('lecture');
  const [showManualForm, setShowManualForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);

        if (user && user.branchId && user.divisionId && user.subdivisionId) {
          const detected = extractUniqueSubjects(
            user.branchId,
            user.divisionId,
            user.subdivisionId,
            user.username
          );

          const items: SetupSubjectItem[] = detected.map((d) => ({
            id: d.id,
            subjectName: d.subjectName,
            classType: d.classType,
            selected: true,
            occurrences: d.occurrences,
          }));

          setSubjects(items);
        }
      } catch (e) {
        console.warn('Error loading detected subjects:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleSelect = (id: string) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s))
    );
  };

  const toggleType = (id: string) => {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
            ...s,
            classType: s.classType === 'lecture' ? 'lab' : 'lecture',
            id: makeSubjectId(
              s.subjectName,
              s.classType === 'lecture' ? 'lab' : 'lecture'
            ),
          }
          : s
      )
    );
  };

  const handleAddManual = () => {
    if (!manualName.trim()) return;
    const cleanName = manualName.trim().toUpperCase();
    const id = makeSubjectId(cleanName, manualType);

    if (subjects.some((s) => s.id === id)) {
      alert('This subject is already in the list.');
      return;
    }

    setSubjects((prev) => [
      ...prev,
      {
        id,
        subjectName: cleanName,
        classType: manualType,
        selected: true,
        occurrences: 0,
      },
    ]);

    setManualName('');
    setShowManualForm(false);
  };

  const handleStartTracking = async () => {
    const selected = subjects.filter((s) => s.selected);
    if (selected.length === 0) {
      alert('Please select at least one subject to track.');
      return;
    }

    try {
      setSaving(true);
      await setupAttendance(
        selected.map((s) => ({
          id: s.id,
          subjectName: s.subjectName,
          classType: s.classType,
        }))
      );
      router.replace('/attendance' as any);
    } catch (e) {
      console.warn('Failed to save setup:', e);
      alert('Failed to save setup. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedCount = subjects.filter((s) => s.selected).length;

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
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            Attendance Setup
          </Text>
          <ThemeToggle compact />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.cyan} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Reading your timetable subjects...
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
            <GlassCard borderCyan style={styles.introCard}>
              <View
                style={[styles.introIconBox, { backgroundColor: theme.cyanDim }]}
              >
                <Ionicons
                  name="shield-checkmark"
                  size={26}
                  color={theme.cyan}
                />
              </View>
              <Text style={[styles.introTitle, { color: theme.textPrimary }]}>
                Smart Attendance Tracker
              </Text>
              <Text style={[styles.introDesc, { color: theme.textSecondary }]}>
                We auto-detected your semester subjects from your timetable. Select which subjects should count toward your attendance criteria.
              </Text>

              <View style={styles.targetsInfoRow}>
                <View
                  style={[
                    styles.targetInfoBadge,
                    {
                      borderColor: theme.cyanBorder,
                      backgroundColor: theme.bgGlass,
                    },
                  ]}
                >
                  <Text style={[styles.targetInfoLabel, { color: theme.cyan }]}>
                    LECTURE TARGET
                  </Text>
                  <Text style={[styles.targetInfoVal, { color: theme.cyan }]}>
                    75%
                  </Text>
                </View>
                <View
                  style={[
                    styles.targetInfoBadge,
                    {
                      borderColor: `${theme.purple}66`,
                      backgroundColor: theme.bgGlass,
                    },
                  ]}
                >
                  <Text
                    style={[styles.targetInfoLabel, { color: theme.purple }]}
                  >
                    LAB / PRACTICAL
                  </Text>
                  <Text style={[styles.targetInfoVal, { color: theme.purple }]}>
                    100%
                  </Text>
                </View>
              </View>
            </GlassCard>

            <View style={styles.listHeaderRow}>
              <Text
                style={[styles.listHeaderTitle, { color: theme.textSecondary }]}
              >
                SUBJECTS ({selectedCount} SELECTED)
              </Text>
              <TouchableOpacity
                style={[
                  styles.addManualBtn,
                  {
                    backgroundColor: theme.bgPillAction,
                    borderColor: theme.borderAction,
                  },
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                ]}
                onPress={() => setShowManualForm(!showManualForm)}
              >
                <Ionicons
                  name={showManualForm ? 'close' : 'add'}
                  size={15}
                  color={theme.cyan}
                />
                <Text style={[styles.addManualBtnText, { color: theme.cyan }]}>
                  {showManualForm ? 'Cancel' : 'Add Subject'}
                </Text>
              </TouchableOpacity>
            </View>

            {showManualForm && (
              <GlassCard borderCyan style={styles.manualCard}>
                <Text style={[styles.manualTitle, { color: theme.textPrimary }]}>
                  Add Custom Subject
                </Text>
                <TextInput
                  style={[
                    styles.manualInput,
                    {
                      backgroundColor: theme.bgInput,
                      borderColor: theme.borderMuted,
                      color: theme.textPrimary,
                    },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                  placeholder="Subject Name (e.g. COMPILER DESIGN)"
                  placeholderTextColor={theme.textDim}
                  value={manualName}
                  onChangeText={setManualName}
                />
                <View style={styles.typeSelector}>
                  <TouchableOpacity
                    style={[
                      styles.typeChoice,
                      { borderColor: theme.borderMuted },
                      manualType === 'lecture' && {
                        borderColor: theme.cyan,
                        backgroundColor: theme.cyanDim,
                      },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                    ]}
                    onPress={() => setManualType('lecture')}
                  >
                    <Text
                      style={[
                        styles.typeChoiceText,
                        {
                          color:
                            manualType === 'lecture'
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
                      styles.typeChoice,
                      { borderColor: theme.borderMuted },
                      manualType === 'lab' && {
                        borderColor: theme.purple,
                        backgroundColor: theme.purpleDim,
                      },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                    ]}
                    onPress={() => setManualType('lab')}
                  >
                    <Text
                      style={[
                        styles.typeChoiceText,
                        {
                          color:
                            manualType === 'lab' ? theme.purple : theme.textMuted,
                        },
                      ]}
                    >
                      Lab / Practical (100%)
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={[
                    styles.addManualConfirm,
                    { backgroundColor: theme.cyan },
                    Platform.select({ web: { cursor: 'pointer' } as any }),
                  ]}
                  onPress={handleAddManual}
                >
                  <Text
                    style={[
                      styles.addManualConfirmText,
                      { color: theme.textOnAccent },
                    ]}
                  >
                    Add to List
                  </Text>
                </TouchableOpacity>
              </GlassCard>
            )}

            <View style={isDesktop ? styles.subjectsGridDesktop : undefined}>
              {subjects.map((item) => {
                const isLab = item.classType === 'lab';
                return (
                  <GlassCard
                    key={item.id}
                    style={[
                      styles.subjectCard,
                      isDesktop && styles.subjectCardDesktop,
                      !item.selected && styles.subjectCardDeselected,
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.subjectSelectArea,
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => toggleSelect(item.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={item.selected ? 'checkbox' : 'square-outline'}
                        size={23}
                        color={item.selected ? theme.cyan : theme.textMuted}
                      />
                      <View style={styles.subjectInfo}>
                        <Text
                          style={[
                            styles.subjectNameText,
                            {
                              color: item.selected
                                ? theme.textPrimary
                                : theme.textMuted,
                            },
                          ]}
                          numberOfLines={2}
                        >
                          {item.subjectName}
                        </Text>
                        {item.occurrences > 0 && (
                          <Text
                            style={[
                              styles.occurrencesText,
                              { color: theme.textMuted },
                            ]}
                          >
                            {item.occurrences} slot{item.occurrences > 1 ? 's' : ''}/week
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.typeBadgeBtn,
                        {
                          borderColor: isLab ? theme.purple : theme.cyan,
                          backgroundColor: isLab
                            ? theme.purpleDim
                            : theme.cyanDim,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                      ]}
                      onPress={() => toggleType(item.id)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.typeBadgeBtnText,
                          { color: isLab ? theme.purple : theme.cyan },
                        ]}
                      >
                        {isLab ? 'LAB (100%)' : 'LEC (75%)'}
                      </Text>
                      <Ionicons
                        name="swap-horizontal"
                        size={12}
                        color={isLab ? theme.purple : theme.cyan}
                      />
                    </TouchableOpacity>
                  </GlassCard>
                );
              })}
            </View>

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>
      )}

      {!loading && (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: theme.bgBottomBar,
              borderTopColor: theme.borderMuted,
            },
          ]}
        >
          <View style={styles.bottomBarInner}>
            <TouchableOpacity
              style={[
                styles.startBtn,
                { backgroundColor: theme.cyan },
                Platform.select({ web: { cursor: 'pointer' } as any }),
                saving && { opacity: 0.6 },
              ]}
              onPress={handleStartTracking}
              disabled={saving}
              activeOpacity={0.82}
            >
              <Ionicons name="sparkles" size={18} color={theme.textOnAccent} />
              <Text style={[styles.startBtnText, { color: theme.textOnAccent }]}>
                {saving
                  ? 'Setting up...'
                  : `Start Tracking (${selectedCount} Subjects)`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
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
  introCard: {
    padding: 18,
    borderRadius: 20,
    marginBottom: 18,
  },
  introIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  introDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  targetsInfoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  targetInfoBadge: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  targetInfoLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  targetInfoVal: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  addManualBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  addManualBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  manualCard: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 14,
  },
  manualTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 10,
  },
  manualInput: {
    borderRadius: 12,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  typeChoice: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
  },
  typeChoiceText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  addManualConfirm: {
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addManualConfirmText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  subjectsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 16,
    marginBottom: 10,
  },
  subjectCardDesktop: {
    width: '49%',
    marginBottom: 0,
  },
  subjectCardDeselected: {
    opacity: 0.48,
  },
  subjectSelectArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectNameText: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  occurrencesText: {
    fontSize: 11,
    marginTop: 2,
  },
  typeBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeBadgeBtnText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  bottomBarInner: {
    width: '100%',
    maxWidth: 920,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0, 229, 255, 0.35)',
      } as any,
      default: {
        shadowColor: '#00E5FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.45,
        shadowRadius: 12,
        elevation: 6,
      },
    }),
  },
  startBtnText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
