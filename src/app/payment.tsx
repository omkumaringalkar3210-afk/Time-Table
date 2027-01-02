import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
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
import { useTheme } from '@/theme/theme-context';
import { getCurrentUser, UserAccount } from '@/storage/preferences-storage';
import {
  YoupiHealthResponse,
  YoupiPaymentMethod,
  YoupiPaymentRecord,
  checkYoupiHealth,
  createYoupiPaymentSession,
  fetchYoupiPaymentStatus,
  launchYoupiCheckout,
  getPaymentHistory,
  upsertPaymentHistory,
  getStatusDisplayMeta,
} from '@/services/youpi-payment-service';

const TIERS = [
  { id: 'coffee', label: 'Chai / Coffee', amount: 19, tag: 'QUICK TIP' },
  { id: 'supporter', label: 'Campus Supporter', amount: 49, tag: 'POPULAR' },
  { id: 'pro', label: 'Campus Pro Sponsor', amount: 99, tag: 'CREATOR' },
];

const PAYMENT_MODES: {
  id: YoupiPaymentMethod;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    id: 'MANUAL_UPI',
    title: 'Manual UPI (QR + UTR)',
    subtitle: 'Shows YOUPI UPI QR; submit 12-digit UTR for verification',
    icon: 'qr-code-outline',
  },
  {
    id: 'UPI',
    title: 'YOUPI UPI (Observer)',
    subtitle: 'Single-slot UPI QR with WhatsApp OTP & SMS/Gmail observer',
    icon: 'flash-outline',
  },
  {
    id: 'COD',
    title: 'Campus Desk / Pledge',
    subtitle: 'Record an offline / counter pledge without online UPI transfer',
    icon: 'wallet-outline',
  },
];

export default function YoupiPaymentScreen() {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 920;

  const [user, setUser] = useState<UserAccount | null>(null);
  const [health, setHealth] = useState<YoupiHealthResponse | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);

  const [selectedTierId, setSelectedTierId] = useState<string>('supporter');
  const [customAmount, setCustomAmount] = useState('');
  const [method, setMethod] = useState<YoupiPaymentMethod>('MANUAL_UPI');
  const [payerName, setPayerName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [history, setHistory] = useState<YoupiPaymentRecord[]>([]);
  const [activeSession, setActiveSession] = useState<YoupiPaymentRecord | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const refreshState = useCallback(async () => {
    setCheckingHealth(true);
    const [storedUser, h, hist] = await Promise.all([
      getCurrentUser(),
      checkYoupiHealth(),
      getPaymentHistory(),
    ]);
    setUser(storedUser);
    if (storedUser?.username && !payerName) {
      setPayerName(storedUser.username);
    }
    setHealth(h);
    if (h.defaultMethod) {
      setMethod(h.defaultMethod);
    }
    setHistory(hist);
    setCheckingHealth(false);
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const resolvedAmount =
    selectedTierId === 'custom'
      ? Number(customAmount || 0)
      : TIERS.find((t) => t.id === selectedTierId)?.amount || 49;

  const handlePayWithYoupi = async () => {
    setErrorMsg(null);
    setInfoBanner(null);

    if (!Number.isFinite(resolvedAmount) || resolvedAmount < 1 || resolvedAmount > 50000) {
      setErrorMsg('Please enter a valid amount between ₹1 and ₹50,000.');
      return;
    }

    setSubmitting(true);
    const tierLabel =
      selectedTierId === 'custom'
        ? `Custom ₹${resolvedAmount}`
        : TIERS.find((t) => t.id === selectedTierId)?.label || 'Contribution';

    const res = await createYoupiPaymentSession({
      amount: resolvedAmount,
      method,
      tier: tierLabel,
      description: `Campus Connect Timetable • ${tierLabel}`,
      customerName: payerName.trim() || user?.username || undefined,
      branch: user?.branchCode,
      division: user?.divisionId,
      baseUrlOverride: health?.bridgeReachable ? health.baseUrlUsed : undefined,
    });

    if (!res.ok || !res.session) {
      setSubmitting(false);
      setErrorMsg(res.error || 'Could not start YOUPI payment session.');
      return;
    }

    const session = res.session;
    setActiveSession(session);
    setHistory(await getPaymentHistory());
    setSubmitting(false);

    try {
      await launchYoupiCheckout(session, {
        onEvent: async (nextStatus, extra) => {
          const updated = await upsertPaymentHistory({
            ...session,
            status: nextStatus,
            utr: extra?.utr || session.utr,
            settlementState: extra?.settlementState || session.settlementState,
          });
          setHistory(updated);
          const cur = updated.find((r) => r.paymentId === session.paymentId) || session;
          setActiveSession(cur);
        },
        onClose: async () => {
          await handleRefreshSession(session.paymentId);
        },
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not open YOUPI checkout portal.');
    }
  };

  const handleSandboxSimulation = async () => {
    setErrorMsg(null);
    if (!Number.isFinite(resolvedAmount) || resolvedAmount < 1) {
      setErrorMsg('Enter an amount >= ₹1 to run a sandbox preview.');
      return;
    }
    const simId = `SIM-${Date.now().toString(36).toUpperCase()}`;
    const simRecord: YoupiPaymentRecord = {
      paymentId: simId,
      orderId: `CC-DEMO-${Date.now().toString().slice(-6)}`,
      amount: resolvedAmount.toFixed(2),
      currency: 'INR',
      method,
      status: method === 'MANUAL_UPI' ? 'MANUAL_REVIEW' : 'OBSERVED_SUCCESS',
      settlementState: 'SANDBOX_DEMO',
      utr: method === 'MANUAL_UPI' ? 'DEMO412398765432' : '',
      tier: 'Sandbox Preview',
      isSandbox: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = await upsertPaymentHistory(simRecord);
    setHistory(updated);
    setActiveSession(simRecord);
    setInfoBanner(
      'Sandbox preview session created locally. Connect YOUPI PG env vars to process live UPI sessions.'
    );
  };

  const handleRefreshSession = async (paymentId: string) => {
    const existing = history.find((h) => h.paymentId === paymentId);
    if (existing?.isSandbox) return;
    setRefreshingId(paymentId);
    const res = await fetchYoupiPaymentStatus(
      paymentId,
      health?.bridgeReachable ? health.baseUrlUsed : undefined
    );
    if (res.ok && res.data && existing) {
      const updated = await upsertPaymentHistory({
        ...existing,
        ...res.data,
      });
      setHistory(updated);
      if (activeSession?.paymentId === paymentId) {
        setActiveSession(updated.find((r) => r.paymentId === paymentId) || null);
      }
    }
    setRefreshingId(null);
  };

  const gatewayReady = Boolean(health?.bridgeReachable && health?.configured);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: Platform.OS === 'web' ? 'transparent' : theme.bgBase },
      ]}
    >
      <BackgroundOrbs />

      {/* Centered Top Header */}
      <View
        style={[
          styles.headerOuter,
          {
            borderBottomColor: theme.borderMuted,
            backgroundColor: isDark
              ? 'rgba(2, 4, 8, 0.72)'
              : 'rgba(255, 255, 255, 0.68)',
          },
          Platform.select({
            web: {
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            } as any,
          }),
        ]}
      >
        <View style={styles.headerInner}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backBtn,
              { backgroundColor: theme.bgPill, borderColor: theme.borderMuted },
              Platform.select({ web: { cursor: 'pointer' } as any }),
              pressed && { opacity: 0.75 },
            ]}
          >
            <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              YOUPI PG Payment Mode
            </Text>
            <Text style={[styles.headerSub, { color: theme.cyan }]}>
              0% Fee Self-Hosted UPI Gateway
            </Text>
          </View>

          <ThemeToggle compact />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
      >
        <View style={styles.centeredWrapper}>
          <View style={isDesktop ? styles.desktopGrid : undefined}>
            {/* LEFT COLUMN: Checkout Builder */}
            <View style={isDesktop ? { flex: 1.2 } : undefined}>
              <GlassCard borderCyan style={styles.mainCard}>
                <View style={styles.cardTopRow}>
                  <View>
                    <Text style={[styles.eyebrow, { color: theme.cyan }]}>
                      CAMPUS CONNECT • SUPPORT & PRO
                    </Text>
                    <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                      Pay via YOUPI PG
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: gatewayReady
                          ? theme.emeraldDim
                          : theme.amberDim,
                        borderColor: gatewayReady ? theme.emerald : theme.amber,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: gatewayReady
                            ? theme.emerald
                            : theme.amber,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: gatewayReady ? theme.emerald : theme.amber },
                      ]}
                    >
                      {checkingHealth
                        ? 'CHECKING...'
                        : gatewayReady
                        ? health?.gatewayReachable
                          ? 'GATEWAY ONLINE'
                          : 'SERVER CONFIGURED'
                        : 'SETUP NEEDED'}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.helperCopy, { color: theme.textSecondary }]}>
                  All timetable, PDF auto-fetch, and attendance features stay 100% free. Use YOUPI PG to send an optional contribution or test the self-hosted UPI checkout flow.
                </Text>

                {/* Tier Selection */}
                <Text style={[styles.sectionLabel, { color: theme.cyan }]}>
                  1. SELECT AMOUNT (INR)
                </Text>
                <View style={styles.tiersRow}>
                  {TIERS.map((tier) => {
                    const isSel = selectedTierId === tier.id;
                    return (
                      <Pressable
                        key={tier.id}
                        onPress={() => setSelectedTierId(tier.id)}
                        style={[
                          styles.tierCard,
                          {
                            backgroundColor: isSel
                              ? theme.bgPillSelected
                              : theme.bgGlass,
                            borderColor: isSel
                              ? theme.cyanBorderActive
                              : theme.borderMuted,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                        ]}
                      >
                        <Text style={[styles.tierTag, { color: theme.cyan }]}>
                          {tier.tag}
                        </Text>
                        <Text
                          style={[
                            styles.tierAmount,
                            { color: isSel ? theme.cyan : theme.textPrimary },
                          ]}
                        >
                          ₹{tier.amount}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={[styles.tierLabel, { color: theme.textMuted }]}
                        >
                          {tier.label}
                        </Text>
                      </Pressable>
                    );
                  })}

                  <Pressable
                    onPress={() => setSelectedTierId('custom')}
                    style={[
                      styles.tierCard,
                      {
                        backgroundColor:
                          selectedTierId === 'custom'
                            ? theme.bgPillSelected
                            : theme.bgGlass,
                        borderColor:
                          selectedTierId === 'custom'
                            ? theme.cyanBorderActive
                            : theme.borderMuted,
                      },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                    ]}
                  >
                    <Text style={[styles.tierTag, { color: theme.cyan }]}>
                      FLEX
                    </Text>
                    <Text
                      style={[
                        styles.tierAmount,
                        {
                          color:
                            selectedTierId === 'custom'
                              ? theme.cyan
                              : theme.textPrimary,
                        },
                      ]}
                    >
                      Custom
                    </Text>
                    <Text style={[styles.tierLabel, { color: theme.textMuted }]}>
                      Any ₹1+
                    </Text>
                  </Pressable>
                </View>

                {selectedTierId === 'custom' && (
                  <View style={styles.inputWrap}>
                    <TextInput
                      keyboardType="numeric"
                      value={customAmount}
                      onChangeText={setCustomAmount}
                      placeholder="Enter INR amount (e.g. 150)"
                      placeholderTextColor={theme.textDim}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.bgInput,
                          borderColor: theme.borderMuted,
                          color: theme.textPrimary,
                        },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                      ]}
                    />
                  </View>
                )}

                {/* Payment Method Selector */}
                <Text style={[styles.sectionLabel, { color: theme.cyan }]}>
                  2. SELECT YOUPI PAYMENT MODE
                </Text>
                <View style={styles.methodsStack}>
                  {PAYMENT_MODES.map((m) => {
                    const isSel = method === m.id;
                    return (
                      <Pressable
                        key={m.id}
                        onPress={() => setMethod(m.id)}
                        style={[
                          styles.methodRow,
                          {
                            backgroundColor: isSel
                              ? theme.bgPillSelected
                              : theme.bgGlass,
                            borderColor: isSel
                              ? theme.cyanBorderActive
                              : theme.borderMuted,
                          },
                          Platform.select({ web: { cursor: 'pointer' } as any }),
                        ]}
                      >
                        <View
                          style={[
                            styles.methodIconBox,
                            {
                              backgroundColor: isSel
                                ? theme.cyanDim
                                : theme.bgCard,
                            },
                          ]}
                        >
                          <Ionicons
                            name={m.icon}
                            size={18}
                            color={isSel ? theme.cyan : theme.textMuted}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.methodTitle,
                              { color: theme.textPrimary },
                            ]}
                          >
                            {m.title}
                          </Text>
                          <Text
                            style={[
                              styles.methodSub,
                              { color: theme.textMuted },
                            ]}
                          >
                            {m.subtitle}
                          </Text>
                        </View>
                        <Ionicons
                          name={isSel ? 'radio-button-on' : 'radio-button-off'}
                          size={19}
                          color={isSel ? theme.cyan : theme.textDim}
                        />
                      </Pressable>
                    );
                  })}
                </View>

                {/* Optional Name */}
                <Text style={[styles.sectionLabel, { color: theme.cyan }]}>
                  3. YOUR NAME (OPTIONAL)
                </Text>
                <TextInput
                  value={payerName}
                  onChangeText={setPayerName}
                  placeholder="Student name"
                  placeholderTextColor={theme.textDim}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bgInput,
                      borderColor: theme.borderMuted,
                      color: theme.textPrimary,
                      marginBottom: 14,
                    },
                    Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
                  ]}
                />

                {Boolean(errorMsg) && (
                  <View style={[styles.alertBox, { backgroundColor: theme.roseDim }]}>
                    <Ionicons name="alert-circle" size={16} color={theme.rose} />
                    <Text style={[styles.alertText, { color: theme.rose }]}>
                      {errorMsg}
                    </Text>
                  </View>
                )}

                {Boolean(infoBanner) && (
                  <View style={[styles.alertBox, { backgroundColor: theme.cyanDim }]}>
                    <Ionicons name="information-circle" size={16} color={theme.cyan} />
                    <Text style={[styles.alertText, { color: theme.cyan }]}>
                      {infoBanner}
                    </Text>
                  </View>
                )}

                <View style={styles.ctaRow}>
                  <Pressable
                    onPress={handlePayWithYoupi}
                    disabled={submitting}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      { backgroundColor: theme.cyan },
                      Platform.select({ web: { cursor: 'pointer' } as any }),
                      (submitting || pressed) && { opacity: 0.85 },
                    ]}
                  >
                    {submitting ? (
                      <ActivityIndicator color={theme.textOnAccent} size="small" />
                    ) : (
                      <>
                        <Ionicons
                          name="shield-checkmark-outline"
                          size={18}
                          color={theme.textOnAccent}
                        />
                        <Text
                          style={[
                            styles.primaryBtnText,
                            { color: theme.textOnAccent },
                          ]}
                        >
                          Pay ₹{resolvedAmount || 0} with YOUPI PG
                        </Text>
                      </>
                    )}
                  </Pressable>

                  {!gatewayReady && (
                    <Pressable
                      onPress={handleSandboxSimulation}
                      style={({ pressed }) => [
                        styles.secondaryBtn,
                        {
                          backgroundColor: theme.bgPillAction,
                          borderColor: theme.borderAction,
                        },
                        Platform.select({ web: { cursor: 'pointer' } as any }),
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <Ionicons
                        name="flask-outline"
                        size={16}
                        color={theme.cyan}
                      />
                      <Text style={[styles.secondaryBtnText, { color: theme.cyan }]}>
                        Sandbox Preview
                      </Text>
                    </Pressable>
                  )}
                </View>
              </GlassCard>
            </View>

            {/* RIGHT COLUMN: Gateway Status, Active Session & History */}
            <View style={isDesktop ? { flex: 1 } : { marginTop: 16 }}>
              {!gatewayReady && (
                <GlassCard style={styles.setupCard}>
                  <View style={styles.setupHeader}>
                    <Ionicons
                      name="server-outline"
                      size={18}
                      color={theme.amber}
                    />
                    <Text style={[styles.setupTitle, { color: theme.amber }]}>
                      CONNECT YOUR YOUPI PG SERVER
                    </Text>
                  </View>
                  <Text style={[styles.setupDesc, { color: theme.textSecondary }]}>
                    For security, YOUPI PG requires merchant keys on the server (`/api/youpi/*`), never in browser code. Set these environment variables in `.env` (with `npm run payment-api`) or Vercel Project Settings:
                  </Text>
                  <View
                    style={[
                      styles.envBox,
                      {
                        backgroundColor: isDark
                          ? 'rgba(0, 0, 0, 0.45)'
                          : 'rgba(241, 245, 249, 0.9)',
                        borderColor: theme.borderMuted,
                      },
                    ]}
                  >
                    <Text style={[styles.envLine, { color: theme.textPrimary }]}>
                      YOUPI_API_URL=http://localhost:6100
                    </Text>
                    <Text style={[styles.envLine, { color: theme.textPrimary }]}>
                      YOUPI_MERCHANT_ID=&lt;merchant-uuid&gt;
                    </Text>
                    <Text style={[styles.envLine, { color: theme.textPrimary }]}>
                      YOUPI_MERCHANT_API_KEY=&lt;rotated-api-key&gt;
                    </Text>
                    <Text style={[styles.envLine, { color: theme.textPrimary }]}>
                      YOUPI_WEBHOOK_SECRET=&lt;webhook-secret&gt;
                    </Text>
                  </View>
                  <Text style={[styles.setupNote, { color: theme.textMuted }]}>
                    Also allowlist this app's origin in YOUPI PG's `YOUPI_ALLOWED_ORIGINS` and `YOUPI_ALLOWED_RETURN_ORIGINS`.
                  </Text>
                </GlassCard>
              )}

              {/* Active Session Card */}
              {activeSession && (
                <GlassCard borderCyan style={styles.activeCard}>
                  <Text style={[styles.eyebrow, { color: theme.cyan }]}>
                    LATEST PAYMENT SESSION
                  </Text>
                  <View style={styles.activeTop}>
                    <Text style={[styles.activeAmount, { color: theme.textPrimary }]}>
                      ₹{activeSession.amount}
                    </Text>
                    <Text style={[styles.activeStatus, { color: theme.cyan }]}>
                      {getStatusDisplayMeta(activeSession.status, activeSession.isSandbox).label}
                    </Text>
                  </View>
                  <Text style={[styles.activeMeta, { color: theme.textSecondary }]}>
                    Order: {activeSession.orderId}
                  </Text>
                  <Text style={[styles.activeNote, { color: theme.textMuted }]}>
                    {getStatusDisplayMeta(activeSession.status, activeSession.isSandbox).note}
                  </Text>
                </GlassCard>
              )}

              {/* History Card */}
              <GlassCard style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <Text style={[styles.sectionLabel, { color: theme.cyan, marginBottom: 0 }]}>
                    RECENT YOUPI SESSIONS ({history.length})
                  </Text>
                  <Pressable
                    onPress={refreshState}
                    style={[Platform.select({ web: { cursor: 'pointer' } as any })]}
                  >
                    <Ionicons name="refresh" size={16} color={theme.textMuted} />
                  </Pressable>
                </View>

                {history.length === 0 ? (
                  <Text style={[styles.emptyHistory, { color: theme.textMuted }]}>
                    No payment sessions recorded yet.
                  </Text>
                ) : (
                  <View style={styles.historyList}>
                    {history.map((item) => {
                      const meta = getStatusDisplayMeta(item.status, item.isSandbox);
                      const toneColor =
                        meta.tone === 'emerald'
                          ? theme.emerald
                          : meta.tone === 'amber'
                          ? theme.amber
                          : meta.tone === 'rose'
                          ? theme.rose
                          : theme.cyan;
                      return (
                        <View
                          key={item.paymentId}
                          style={[
                            styles.historyRow,
                            {
                              backgroundColor: theme.bgGlass,
                              borderColor: theme.borderMuted,
                            },
                          ]}
                        >
                          <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text style={[styles.histOrder, { color: theme.textPrimary }]}>
                              ₹{item.amount} • {item.method}
                            </Text>
                            <Text numberOfLines={1} style={[styles.histSub, { color: theme.textMuted }]}>
                              {item.orderId}
                              {item.utr ? ` • UTR ${item.utr}` : ''}
                            </Text>
                            <Text style={[styles.histState, { color: toneColor }]}>
                              {meta.label}
                            </Text>
                          </View>

                          {!item.isSandbox && (
                            <Pressable
                              onPress={() => handleRefreshSession(item.paymentId)}
                              style={[
                                styles.refreshPill,
                                {
                                  backgroundColor: theme.bgPillAction,
                                  borderColor: theme.borderAction,
                                },
                                Platform.select({ web: { cursor: 'pointer' } as any }),
                              ]}
                            >
                              {refreshingId === item.paymentId ? (
                                <ActivityIndicator size="small" color={theme.cyan} />
                              ) : (
                                <Ionicons name="sync-outline" size={14} color={theme.cyan} />
                              )}
                            </Pressable>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </GlassCard>
            </View>
          </View>
        </View>
      </ScrollView>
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
    maxWidth: 1080,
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
  headerSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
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
    paddingTop: 26,
  },
  centeredWrapper: {
    width: '100%',
    maxWidth: 1080,
  },
  desktopGrid: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  mainCard: {
    padding: 20,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: '900',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  helperCopy: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  tiersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  tierCard: {
    flex: 1,
    minWidth: 100,
    borderWidth: 1.4,
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tierTag: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  tierAmount: {
    fontSize: 19,
    fontWeight: '900',
  },
  tierLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
  inputWrap: {
    marginBottom: 14,
  },
  input: {
    borderWidth: 1.2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    fontWeight: '600',
  },
  methodsStack: {
    gap: 8,
    marginBottom: 16,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.3,
    borderRadius: 16,
    padding: 12,
  },
  methodIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  methodSub: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryBtn: {
    flex: 1.6,
    minWidth: 190,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryBtn: {
    flex: 1,
    minWidth: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.3,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  setupCard: {
    padding: 16,
    marginBottom: 16,
  },
  setupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  setupTitle: {
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  setupDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  envBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
    marginBottom: 8,
  },
  envLine: {
    fontSize: 11.5,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
    fontWeight: '600',
  },
  setupNote: {
    fontSize: 11,
    lineHeight: 16,
  },
  activeCard: {
    padding: 16,
    marginBottom: 16,
  },
  activeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 4,
  },
  activeAmount: {
    fontSize: 24,
    fontWeight: '900',
  },
  activeStatus: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  activeMeta: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeNote: {
    fontSize: 11.5,
    marginTop: 4,
    lineHeight: 16,
  },
  historyCard: {
    padding: 16,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyHistory: {
    fontSize: 12.5,
    textAlign: 'center',
    paddingVertical: 16,
  },
  historyList: {
    gap: 8,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    padding: 11,
  },
  histOrder: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  histSub: {
    fontSize: 11,
    marginTop: 2,
  },
  histState: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 3,
    letterSpacing: 0.4,
  },
  refreshPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
