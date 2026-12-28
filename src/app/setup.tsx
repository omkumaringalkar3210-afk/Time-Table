import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundOrbs } from '@/components/BackgroundOrbs';
import { GlassCard } from '@/components/GlassCard';
import { GlassButton } from '@/components/GlassButton';
import { GlassInput } from '@/components/GlassInput';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  TimetableService,
  BranchOption,
  DivisionOption,
  SubdivisionOption,
} from '@/services/timetable-service';
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUser,
  UserAccount,
} from '@/storage/preferences-storage';
import { useTheme } from '@/theme/theme-context';
import { syncWidgets } from '@/widgets/widget-sync';

const OTHER_BRANCH_OPTION: BranchOption = {
  id: 'OTHER',
  code: 'OTHER',
  name: 'Other',
  emoji: '✏️',
  color: '#00E5FF',
};

const OTHER_DIVISION_OPTION: DivisionOption = {
  id: 'OTHER',
  code: 'OTHER',
  name: 'Other',
  batchesCount: 0,
};

const OTHER_SUBDIVISION_OPTION: SubdivisionOption = {
  id: 'OTHER',
  code: 'OTHER',
  name: 'Other',
};

export default function SetupAndAuthScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [mode, setMode] = useState<'signin' | 'register'>('register');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeUser, setActiveUser] = useState<UserAccount | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [divisions, setDivisions] = useState<DivisionOption[]>([]);
  const [subdivisions, setSubdivisions] = useState<SubdivisionOption[]>([]);

  const [selectedBranch, setSelectedBranch] = useState<BranchOption | null>(null);
  const [selectedDivision, setSelectedDivision] = useState<DivisionOption | null>(null);
  const [selectedSubdivision, setSelectedSubdivision] = useState<SubdivisionOption | null>(null);

  const [customBranchName, setCustomBranchName] = useState('');
  const [customDivisionName, setCustomDivisionName] = useState('');
  const [customSubdivisionName, setCustomSubdivisionName] = useState('');

  useEffect(() => {
    const list = [...TimetableService.getBranches(), OTHER_BRANCH_OPTION];
    setBranches(list);

    (async () => {
      const active = await getCurrentUser();
      setActiveUser(active);
      if (active) {
        setUsername(active.username || '');
        const matchedBranch = list.find(
          (b) => b.id === active.branchId || b.code === active.branchCode
        );
        if (matchedBranch) {
          setSelectedBranch(matchedBranch);
        } else if (active.branchId?.startsWith('CUSTOM_') || active.branchId === 'OTHER') {
          setSelectedBranch(OTHER_BRANCH_OPTION);
          setCustomBranchName(active.branchLabel || '');
        } else if (list.length > 0) {
          setSelectedBranch(list[0]);
        }
        if (active.divisionId?.startsWith('CUSTOM_') || active.divisionId === 'OTHER') {
          setCustomDivisionName(active.divisionLabel || '');
        }
        if (active.subdivisionId?.startsWith('CUSTOM_') || active.subdivisionId === 'OTHER') {
          setCustomSubdivisionName(active.subdivisionLabel || '');
        }
      } else if (list.length > 0) {
        const defaultBranch = list.find((b) => b.code === 'IT') || list[0];
        setSelectedBranch(defaultBranch);
      }
    })();
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      if (selectedBranch.id === 'OTHER') {
        setDivisions([OTHER_DIVISION_OPTION]);
        setSelectedDivision(OTHER_DIVISION_OPTION);
      } else {
        const divList = [
          ...TimetableService.getDivisionsForBranch(selectedBranch.id),
          OTHER_DIVISION_OPTION,
        ];
        setDivisions(divList);
        if (
          activeUser &&
          (activeUser.branchId === selectedBranch.id || activeUser.branchCode === selectedBranch.code)
        ) {
          const matchedDiv = divList.find((d) => d.id === activeUser.divisionId);
          if (matchedDiv) {
            setSelectedDivision(matchedDiv);
            return;
          }
          if (activeUser.divisionId?.startsWith('CUSTOM_')) {
            setSelectedDivision(OTHER_DIVISION_OPTION);
            return;
          }
        }
        if (divList.length > 0) {
          setSelectedDivision(divList[0]);
        } else {
          setSelectedDivision(OTHER_DIVISION_OPTION);
        }
      }
    }
  }, [selectedBranch?.id]);

  useEffect(() => {
    if (selectedBranch && selectedDivision) {
      if (selectedBranch.id === 'OTHER' || selectedDivision.id === 'OTHER') {
        setSubdivisions([OTHER_SUBDIVISION_OPTION]);
        setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
      } else {
        const subList = [
          ...TimetableService.getSubdivisions(selectedBranch.id, selectedDivision.id),
          OTHER_SUBDIVISION_OPTION,
        ];
        setSubdivisions(subList);
        if (
          activeUser &&
          activeUser.divisionId === selectedDivision.id
        ) {
          const matchedSub = subList.find((s) => s.id === activeUser.subdivisionId);
          if (matchedSub) {
            setSelectedSubdivision(matchedSub);
            return;
          }
          if (activeUser.subdivisionId?.startsWith('CUSTOM_')) {
            setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
            return;
          }
        }
        if (subList.length > 0) {
          setSelectedSubdivision(subList[0]);
        } else {
          setSelectedSubdivision(OTHER_SUBDIVISION_OPTION);
        }
      }
    }
  }, [selectedBranch?.id, selectedDivision?.id]);

  const isUpdatingActiveSession =
    !!activeUser &&
    !!username.trim() &&
    activeUser.username.toLowerCase() === username.trim().toLowerCase();

  const handleRegister = async () => {
    setErrorMessage('');
    if (!username.trim()) {
      setErrorMessage('Please enter your username');
      return;
    }
    if (!isUpdatingActiveSession && (!password || password.length < 3)) {
      setErrorMessage('Password must be at least 3 characters');
      return;
    }
    if (isUpdatingActiveSession && password && password.length < 3) {
      setErrorMessage('Password must be at least 3 characters');
      return;
    }
    if (!selectedBranch || !selectedDivision || !selectedSubdivision) {
      setErrorMessage('Please select your branch, division, and batch');
      return;
    }

    const isCustomBranch = selectedBranch.id === 'OTHER';
    const isCustomDiv = selectedDivision.id === 'OTHER';
    const isCustomSub = selectedSubdivision.id === 'OTHER';

    if (isCustomBranch && !customBranchName.trim()) {
      setErrorMessage('Please enter your custom branch name');
      return;
    }
    if (isCustomDiv && !customDivisionName.trim()) {
      setErrorMessage('Please enter your custom division name');
      return;
    }
    if (isCustomSub && !customSubdivisionName.trim()) {
      setErrorMessage('Please enter your custom batch name');
      return;
    }

    const finalBranchId = isCustomBranch
      ? `CUSTOM_${customBranchName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
      : selectedBranch.id;
    const finalBranchCode = isCustomBranch
      ? customBranchName.trim().toUpperCase()
      : selectedBranch.code;
    const finalBranchLabel = isCustomBranch
      ? customBranchName.trim()
      : selectedBranch.name;

    const finalDivisionId = isCustomDiv
      ? `CUSTOM_DIV_${customDivisionName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
      : selectedDivision.id;
    const finalDivisionLabel = isCustomDiv
      ? customDivisionName.trim()
      : selectedDivision.name;

    const finalSubdivisionId = isCustomSub
      ? `CUSTOM_BATCH_${customSubdivisionName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
      : selectedSubdivision.id;
    const finalSubdivisionLabel = isCustomSub
      ? customSubdivisionName.trim()
      : selectedSubdivision.name;

    setLoading(true);

    if (isUpdatingActiveSession) {
      await updateCurrentUser({
        branchId: finalBranchId,
        branchCode: finalBranchCode,
        branchLabel: finalBranchLabel,
        divisionId: finalDivisionId,
        divisionLabel: finalDivisionLabel,
        subdivisionId: finalSubdivisionId,
        subdivisionLabel: finalSubdivisionLabel,
        ...(password ? { password } : {}),
      });
      setLoading(false);
      syncWidgets();
      router.replace('/timetable');
      return;
    }

    const result = await registerUser({
      username: username.trim(),
      password,
      branchId: finalBranchId,
      branchCode: finalBranchCode,
      branchLabel: finalBranchLabel,
      divisionId: finalDivisionId,
      divisionLabel: finalDivisionLabel,
      subdivisionId: finalSubdivisionId,
      subdivisionLabel: finalSubdivisionLabel,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    setLoading(false);
    if (!result.success) {
      setErrorMessage(result.error || 'Registration failed');
      return;
    }

    syncWidgets();
    router.replace('/timetable');
  };

  const handleSignIn = async () => {
    setErrorMessage('');
    if (!username.trim()) {
      setErrorMessage('Please enter your username');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password');
      return;
    }

    setLoading(true);
    const result = await loginUser(username.trim(), password);
    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Login failed');
      return;
    }

    syncWidgets();
    router.replace('/timetable');
  };

  const previewBranch =
    selectedBranch?.id === 'OTHER' && customBranchName.trim()
      ? customBranchName.trim()
      : selectedBranch?.code || selectedBranch?.name || 'Branch';
  const previewDiv =
    selectedDivision?.id === 'OTHER' && customDivisionName.trim()
      ? customDivisionName.trim()
      : selectedDivision?.name || 'Section';
  const previewBatch =
    selectedSubdivision?.id === 'OTHER' && customSubdivisionName.trim()
      ? customSubdivisionName.trim()
      : selectedSubdivision
        ? `Batch ${selectedSubdivision.name}`
        : 'Batch';

  const containerMaxWidth = mode === 'register' && isDesktop ? 920 : 480;

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.innerContainer, { maxWidth: containerMaxWidth }]}>
            {/* Top Utility Bar */}
            <View style={styles.topUtilityRow}>
              <View style={styles.brandRow}>
                {activeUser && (
                  <Pressable
                    onPress={() => router.replace('/timetable')}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.backPill,
                      {
                        backgroundColor: theme.bgPill,
                        borderColor: theme.borderMuted,
                      },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Ionicons name="arrow-back" size={16} color={theme.textPrimary} />
                  </Pressable>
                )}
                <View>
                  <Text style={[styles.topEyebrow, { color: theme.cyan }]}>
                    CAMPUS CONNECT
                  </Text>
                  <Text style={[styles.topTitle, { color: theme.textPrimary }]}>
                    {isUpdatingActiveSession && mode === 'register'
                      ? 'Update Class Profile'
                      : 'Timetable Setup'}
                  </Text>
                </View>
              </View>

              <ThemeToggle />
            </View>

            {/* ── SEGMENTED TAB SWITCH: REGISTER vs SIGN IN ─────────── */}
            <View
              style={[
                styles.tabContainer,
                {
                  backgroundColor: theme.bgCard,
                  borderColor: theme.borderLight,
                  maxWidth: 460,
                  alignSelf: 'center',
                  width: '100%',
                },
                Platform.select({
                  web: {
                    backdropFilter: 'blur(22px)',
                    WebkitBackdropFilter: 'blur(22px)',
                    boxShadow: theme.shadowCard,
                  } as any,
                }),
              ]}
            >
              <Pressable
                onPress={() => {
                  setMode('register');
                  setErrorMessage('');
                }}
                style={[
                  styles.tabButton,
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                  mode === 'register' && {
                    backgroundColor: theme.bgPillSelected,
                    borderWidth: 1.2,
                    borderColor: theme.cyanBorderActive,
                  },
                ]}
              >
                <Ionicons
                  name="person-add-outline"
                  size={16}
                  color={mode === 'register' ? theme.cyan : theme.textMuted}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: mode === 'register' ? theme.cyan : theme.textMuted },
                    mode === 'register' && styles.tabTextActive,
                  ]}
                >
                  {isUpdatingActiveSession ? 'PROFILE & CLASS' : 'REGISTER'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setMode('signin');
                  setErrorMessage('');
                }}
                style={[
                  styles.tabButton,
                  Platform.select({ web: { cursor: 'pointer' } as any }),
                  mode === 'signin' && {
                    backgroundColor: theme.bgPillSelected,
                    borderWidth: 1.2,
                    borderColor: theme.cyanBorderActive,
                  },
                ]}
              >
                <Ionicons
                  name="log-in-outline"
                  size={16}
                  color={mode === 'signin' ? theme.cyan : theme.textMuted}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: mode === 'signin' ? theme.cyan : theme.textMuted },
                    mode === 'signin' && styles.tabTextActive,
                  ]}
                >
                  SIGN IN
                </Text>
              </Pressable>
            </View>

            {/* ── ERROR MESSAGE BANNER ──────────────────────────────── */}
            {errorMessage ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: theme.roseDim,
                    borderColor: isDark
                      ? 'rgba(251, 113, 133, 0.45)'
                      : 'rgba(225, 29, 72, 0.35)',
                  },
                ]}
              >
                <Ionicons name="alert-circle" size={18} color={theme.rose} />
                <Text style={[styles.errorText, { color: theme.rose }]}>
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {/* ── MODE: SIGN IN ─────────────────────────────────────── */}
            {mode === 'signin' ? (
              <GlassCard borderCyan style={styles.card}>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                    USERNAME
                  </Text>
                  <GlassInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Enter your username"
                    iconName="person-outline"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                    PASSWORD
                  </Text>
                  <GlassInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    secureTextEntry
                    iconName="lock-closed-outline"
                    autoCapitalize="none"
                    onSubmitEditing={handleSignIn}
                  />
                </View>

                <View style={{ marginTop: 18 }}>
                  {loading ? (
                    <ActivityIndicator color={theme.cyan} size="large" />
                  ) : (
                    <GlassButton
                      title="SIGN IN & VIEW TIMETABLE"
                      onPress={handleSignIn}
                      iconName="arrow-forward"
                    />
                  )}
                </View>
              </GlassCard>
            ) : (
              /* ── MODE: REGISTER / UPDATE CLASS ─────────────────────── */
              <GlassCard borderCyan style={styles.card}>
                <View style={isDesktop ? styles.desktopGrid : undefined}>
                  {/* LEFT COLUMN ON DESKTOP: Account + Branch */}
                  <View style={isDesktop ? styles.desktopCol : undefined}>
                    <View style={styles.fieldGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                        1. USERNAME
                      </Text>
                      <GlassInput
                        value={username}
                        onChangeText={setUsername}
                        placeholder="e.g. Om"
                        iconName="person-outline"
                        autoCapitalize="words"
                      />
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                        {isUpdatingActiveSession
                          ? '2. PASSWORD (OPTIONAL TO UPDATE)'
                          : '2. PASSWORD'}
                      </Text>
                      <GlassInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder={
                          isUpdatingActiveSession
                            ? 'Leave blank to keep current password'
                            : 'Choose a password'
                        }
                        secureTextEntry
                        iconName="lock-closed-outline"
                        autoCapitalize="none"
                      />
                    </View>

                    <View style={styles.fieldGroup}>
                      <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }]}>
                          3. SELECT BRANCH
                        </Text>
                        {selectedBranch && (
                          <Text
                            style={[
                              styles.selectedInlineText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {selectedBranch.id === 'OTHER' && customBranchName.trim()
                              ? customBranchName
                              : selectedBranch.name}
                          </Text>
                        )}
                      </View>

                      <View style={styles.branchGrid}>
                        {branches.map((b) => {
                          const isSelected = selectedBranch?.id === b.id;
                          return (
                            <Pressable
                              key={b.id}
                              onPress={() => setSelectedBranch(b)}
                              style={[
                                styles.branchCard,
                                {
                                  backgroundColor: isSelected
                                    ? theme.bgPillSelected
                                    : theme.bgGlass,
                                  borderColor: isSelected
                                    ? theme.cyanBorderActive
                                    : theme.borderMuted,
                                },
                                Platform.select({
                                  web: {
                                    cursor: 'pointer',
                                    boxShadow: isSelected
                                      ? theme.shadowPillSelected
                                      : 'none',
                                  } as any,
                                }),
                              ]}
                            >
                              <Text style={styles.branchEmoji}>{b.emoji}</Text>
                              <Text
                                style={[
                                  styles.branchCode,
                                  {
                                    color: isSelected
                                      ? theme.cyan
                                      : theme.textSecondary,
                                  },
                                ]}
                              >
                                {b.code}
                              </Text>
                              <Text
                                numberOfLines={1}
                                style={[
                                  styles.branchName,
                                  {
                                    color: isSelected
                                      ? theme.textPrimary
                                      : theme.textMuted,
                                  },
                                ]}
                              >
                                {b.name}
                              </Text>
                              {isSelected && (
                                <View
                                  style={[
                                    styles.branchCheckDot,
                                    { backgroundColor: theme.cyan },
                                  ]}
                                >
                                  <Ionicons
                                    name="checkmark"
                                    size={10}
                                    color={theme.textOnAccent}
                                  />
                                </View>
                              )}
                            </Pressable>
                          );
                        })}
                      </View>

                      {selectedBranch?.id === 'OTHER' && (
                        <View style={{ marginTop: 12 }}>
                          <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                            ENTER BRANCH NAME
                          </Text>
                          <GlassInput
                            value={customBranchName}
                            onChangeText={setCustomBranchName}
                            placeholder="e.g. AI & Data Science"
                            iconName="school-outline"
                            autoCapitalize="words"
                          />
                        </View>
                      )}
                    </View>
                  </View>

                  {/* RIGHT COLUMN ON DESKTOP: Division + Batch + Preview + Submit */}
                  <View style={isDesktop ? styles.desktopCol : undefined}>
                    <View style={styles.fieldGroup}>
                      <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }]}>
                          4. SELECT DIVISION
                        </Text>
                        {selectedDivision && (
                          <Text
                            style={[
                              styles.selectedInlineText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {selectedDivision.id === 'OTHER' && customDivisionName.trim()
                              ? customDivisionName
                              : selectedDivision.name}
                          </Text>
                        )}
                      </View>

                      <View style={styles.chipsRow}>
                        {divisions.map((d) => {
                          const isSelected = selectedDivision?.id === d.id;
                          return (
                            <Pressable
                              key={d.id}
                              onPress={() => setSelectedDivision(d)}
                              style={[
                                styles.chipPill,
                                {
                                  backgroundColor: isSelected
                                    ? theme.bgPillSelected
                                    : theme.bgGlass,
                                  borderColor: isSelected
                                    ? theme.cyanBorderActive
                                    : theme.borderMuted,
                                },
                                Platform.select({
                                  web: {
                                    cursor: 'pointer',
                                    boxShadow: isSelected
                                      ? theme.shadowPillSelected
                                      : 'none',
                                  } as any,
                                }),
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  {
                                    color: isSelected
                                      ? theme.cyan
                                      : theme.textSecondary,
                                  },
                                  isSelected && { fontWeight: '800' },
                                ]}
                              >
                                {d.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {selectedDivision?.id === 'OTHER' && (
                        <View style={{ marginTop: 12 }}>
                          <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                            ENTER DIVISION NAME
                          </Text>
                          <GlassInput
                            value={customDivisionName}
                            onChangeText={setCustomDivisionName}
                            placeholder="e.g. Section A"
                            iconName="grid-outline"
                            autoCapitalize="words"
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.fieldGroup}>
                      <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.cyan, marginBottom: 0 }]}>
                          5. SELECT PRACTICAL BATCH
                        </Text>
                        {selectedSubdivision && (
                          <Text
                            style={[
                              styles.selectedInlineText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {selectedSubdivision.id === 'OTHER' && customSubdivisionName.trim()
                              ? customSubdivisionName
                              : `Batch ${selectedSubdivision.name}`}
                          </Text>
                        )}
                      </View>

                      <View style={styles.chipsRow}>
                        {subdivisions.map((s) => {
                          const isSelected = selectedSubdivision?.id === s.id;
                          return (
                            <Pressable
                              key={s.id}
                              onPress={() => setSelectedSubdivision(s)}
                              style={[
                                styles.chipPill,
                                {
                                  backgroundColor: isSelected
                                    ? theme.bgPillSelected
                                    : theme.bgGlass,
                                  borderColor: isSelected
                                    ? theme.cyanBorderActive
                                    : theme.borderMuted,
                                },
                                Platform.select({
                                  web: {
                                    cursor: 'pointer',
                                    boxShadow: isSelected
                                      ? theme.shadowPillSelected
                                      : 'none',
                                  } as any,
                                }),
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  {
                                    color: isSelected
                                      ? theme.cyan
                                      : theme.textSecondary,
                                  },
                                  isSelected && { fontWeight: '800' },
                                ]}
                              >
                                {s.id === 'OTHER' ? 'Other' : `Batch ${s.name}`}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {selectedSubdivision?.id === 'OTHER' && (
                        <View style={{ marginTop: 12 }}>
                          <Text style={[styles.fieldLabel, { color: theme.cyan }]}>
                            ENTER PRACTICAL BATCH NAME
                          </Text>
                          <GlassInput
                            value={customSubdivisionName}
                            onChangeText={setCustomSubdivisionName}
                            placeholder="e.g. Batch A1"
                            iconName="people-outline"
                            autoCapitalize="words"
                          />
                        </View>
                      )}
                    </View>

                    {/* Live Selection Summary Preview */}
                    <View
                      style={[
                        styles.summaryBox,
                        {
                          backgroundColor: theme.bgPillAction,
                          borderColor: theme.cyanBorder,
                        },
                      ]}
                    >
                      <Ionicons name="school-outline" size={18} color={theme.cyan} />
                      <Text
                        style={[
                          styles.summaryBoxText,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {previewBranch} • {previewDiv} • {previewBatch}
                      </Text>
                    </View>

                    {/* Submit Button */}
                    <View style={{ marginTop: 18 }}>
                      {loading ? (
                        <ActivityIndicator color={theme.cyan} size="large" />
                      ) : (
                        <GlassButton
                          title={
                            isUpdatingActiveSession
                              ? 'UPDATE & VIEW TIMETABLE'
                              : 'SAVE & VIEW TIMETABLE'
                          }
                          onPress={handleRegister}
                          iconName="sparkles-outline"
                        />
                      )}
                    </View>
                  </View>
                </View>
              </GlassCard>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  keyboardAvoid: {
    flex: 1,
    width: '100%',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 36 : 20,
    paddingBottom: 78,
    alignItems: 'center',
    width: '100%',
  },
  scrollContentDesktop: {
    paddingHorizontal: 28,
    paddingTop: 32,
  },
  innerContainer: {
    width: '100%',
  },
  topUtilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 2,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 5,
    marginBottom: 16,
    borderWidth: 1.2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tabTextActive: {
    fontWeight: '900',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.2,
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    width: '100%',
    padding: 22,
  },
  desktopGrid: {
    flexDirection: 'row',
    gap: 28,
    alignItems: 'flex-start',
  },
  desktopCol: {
    flex: 1,
    minWidth: 0,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 8,
  },
  selectedInlineText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  branchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  branchCard: {
    width: '31%',
    flexGrow: 1,
    borderWidth: 1.4,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    position: 'relative',
  },
  branchEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  branchCode: {
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  branchName: {
    fontSize: 9.5,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  branchCheckDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipPill: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 13,
    borderWidth: 1.4,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  summaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.2,
    borderRadius: 16,
    padding: 13,
    marginTop: 6,
  },
  summaryBoxText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
});
