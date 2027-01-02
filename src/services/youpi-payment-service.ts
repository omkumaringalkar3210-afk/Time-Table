import { Platform, Linking } from 'react-native';
import { storageGet, storageSet } from '@/storage/preferences-storage';

export type YoupiPaymentMethod = 'UPI' | 'MANUAL_UPI' | 'COD';

export type YoupiLifecycleStatus =
  | 'INITIATED'
  | 'QUEUED'
  | 'ACTIVE'
  | 'PROCESSING'
  | 'OBSERVED_SUCCESS'
  | 'RECONCILED'
  | 'MANUAL_REVIEW'
  | 'SUCCESS'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'SANDBOX_DEMO';

export interface YoupiHealthResponse {
  bridgeReachable: boolean;
  configured: boolean;
  gatewayReachable: boolean;
  missingVars: string[];
  defaultMethod: YoupiPaymentMethod;
  webhookConfigured: boolean;
  baseUrlUsed: string;
}

export interface YoupiPaymentRecord {
  paymentId: string;
  orderId: string;
  amount: string;
  currency: string;
  method: YoupiPaymentMethod;
  status: YoupiLifecycleStatus;
  settlementState: string;
  checkoutUrl?: string;
  utr?: string;
  tier?: string;
  isSandbox?: boolean;
  createdAt: string;
  updatedAt: string;
}

const HISTORY_STORAGE_KEY = 'campus_timetable_youpi_payments_v1';

function getCandidateBaseUrls(): string[] {
  const candidates: string[] = [];
  const envUrl =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_YOUPI_BRIDGE_URL
      ? String(process.env.EXPO_PUBLIC_YOUPI_BRIDGE_URL).trim().replace(/\/+$/, '')
      : '';

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (isLocal) {
      if (envUrl) candidates.push(envUrl);
      candidates.push('http://127.0.0.1:8787');
      candidates.push('');
    } else {
      // Production (Vercel): prefer same-origin /api/youpi/*
      candidates.push('');
      if (envUrl) candidates.push(envUrl);
    }
  } else if (envUrl) {
    candidates.push(envUrl);
  }

  return Array.from(new Set(candidates));
}

export async function checkYoupiHealth(): Promise<YoupiHealthResponse> {
  const bases = getCandidateBaseUrls();
  for (const base of bases) {
    try {
      const res = await fetch(`${base}/api/youpi/health`, {
        method: 'GET',
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = await res.json();
      if (res.ok) {
        return {
          bridgeReachable: true,
          configured: Boolean(data.configured),
          gatewayReachable: Boolean(data.gatewayReachable),
          missingVars: Array.isArray(data.missingVars) ? data.missingVars : [],
          defaultMethod: data.defaultMethod || 'MANUAL_UPI',
          webhookConfigured: Boolean(data.webhookConfigured),
          baseUrlUsed: base,
        };
      }
    } catch {
      // try next candidate
    }
  }

  return {
    bridgeReachable: false,
    configured: false,
    gatewayReachable: false,
    missingVars: ['YOUPI_API_URL', 'YOUPI_MERCHANT_ID', 'YOUPI_MERCHANT_API_KEY'],
    defaultMethod: 'MANUAL_UPI',
    webhookConfigured: false,
    baseUrlUsed: '',
  };
}

export async function createYoupiPaymentSession(params: {
  amount: number;
  method: YoupiPaymentMethod;
  tier?: string;
  description?: string;
  customerName?: string;
  branch?: string;
  division?: string;
  baseUrlOverride?: string;
}): Promise<{
  ok: boolean;
  configured: boolean;
  session?: YoupiPaymentRecord;
  error?: string;
  missingVars?: string[];
}> {
  const bases = params.baseUrlOverride !== undefined
    ? [params.baseUrlOverride]
    : getCandidateBaseUrls();

  let lastError = 'Payment bridge is not running.';

  for (const base of bases) {
    try {
      const res = await fetch(`${base}/api/youpi/create-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: params.amount,
          method: params.method,
          tier: params.tier,
          description: params.description,
          customerName: params.customerName,
          branch: params.branch,
          division: params.division,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = await res.json();

      if (res.status === 503 && data.configured === false) {
        return {
          ok: false,
          configured: false,
          error: data.error || 'YOUPI PG server variables not configured.',
          missingVars: data.missingVars,
        };
      }

      if (!res.ok) {
        return {
          ok: false,
          configured: true,
          error: data.error || `Gateway error (HTTP ${res.status})`,
        };
      }

      const record: YoupiPaymentRecord = {
        paymentId: data.paymentId,
        orderId: data.orderId,
        amount: String(data.amount || params.amount.toFixed(2)),
        currency: data.currency || 'INR',
        method: params.method,
        status: data.status || 'INITIATED',
        settlementState: data.settlementState || 'PENDING',
        checkoutUrl: data.checkoutUrl,
        tier: params.tier,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await upsertPaymentHistory(record);
      return { ok: true, configured: true, session: record };
    } catch (err: any) {
      lastError = err?.message || lastError;
    }
  }

  return {
    ok: false,
    configured: false,
    error: lastError,
  };
}

export async function fetchYoupiPaymentStatus(
  paymentId: string,
  baseUrlOverride?: string
): Promise<{ ok: boolean; data?: Partial<YoupiPaymentRecord>; error?: string }> {
  const bases = baseUrlOverride !== undefined
    ? [baseUrlOverride]
    : getCandidateBaseUrls();

  for (const base of bases) {
    try {
      const res = await fetch(
        `${base}/api/youpi/status?paymentId=${encodeURIComponent(paymentId)}`
      );
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || `HTTP ${res.status}` };
      }
      return {
        ok: true,
        data: {
          paymentId: data.paymentId,
          orderId: data.orderId,
          amount: data.amount,
          currency: data.currency,
          status: data.status,
          method: data.method,
          settlementState: data.settlementState,
          utr: data.utr || '',
          updatedAt: new Date().toISOString(),
        },
      };
    } catch {
      // try next base
    }
  }
  return { ok: false, error: 'Could not reach payment status API.' };
}

let _youpiScriptPromise: Promise<any> | null = null;

function loadYoupiBrowserScript(): Promise<any> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Browser environment required'));
  }
  const win = window as any;
  if (win.Youpi) return Promise.resolve(win.Youpi);
  if (_youpiScriptPromise) return _youpiScriptPromise;

  _youpiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-youpi-sdk="true"]') as HTMLScriptElement | null;
    if (existing) {
      if (win.Youpi) {
        resolve(win.Youpi);
        return;
      }
      existing.addEventListener('load', () => resolve(win.Youpi));
      existing.addEventListener('error', () => reject(new Error('Failed to load /youpi.js')));
      return;
    }

    const script = document.createElement('script');
    script.src = '/youpi.js';
    script.async = true;
    script.dataset.youpiSdk = 'true';
    script.onload = () => {
      if (win.Youpi) resolve(win.Youpi);
      else reject(new Error('/youpi.js loaded without Youpi global'));
    };
    script.onerror = () => {
      _youpiScriptPromise = null;
      reject(new Error('Could not load /youpi.js'));
    };
    document.head.appendChild(script);
  });

  return _youpiScriptPromise;
}

export async function launchYoupiCheckout(
  session: YoupiPaymentRecord,
  callbacks: {
    onEvent?: (status: YoupiLifecycleStatus, extra?: { utr?: string; settlementState?: string }) => void;
    onClose?: () => void;
  }
): Promise<void> {
  if (!session.checkoutUrl) {
    throw new Error('Missing checkoutUrl from payment gateway.');
  }

  if (Platform.OS === 'web') {
    const Youpi = await loadYoupiBrowserScript();
    let portalOrigin = '';
    try {
      portalOrigin = new URL(session.checkoutUrl).origin;
    } catch {}

    await Youpi.pay({
      orderId: session.orderId,
      paymentId: session.paymentId,
      checkoutUrl: session.checkoutUrl,
      portalUrl: portalOrigin || undefined,
      amount: session.amount,
      currency: session.currency,
      name: 'Campus Connect Timetable',
      description: session.tier || 'Timetable Contribution',
      handler: (result: any) => {
        const nextStatus = (result?.status || 'OBSERVED_SUCCESS') as YoupiLifecycleStatus;
        callbacks.onEvent?.(nextStatus, {
          utr: result?.utr,
          settlementState: result?.settlement_state,
        });
      },
      onFailed: () => callbacks.onEvent?.('FAILED'),
      onExpired: () => callbacks.onEvent?.('EXPIRED'),
      onCancelled: () => callbacks.onEvent?.('CANCELLED'),
      onSuspicious: () => callbacks.onEvent?.('MANUAL_REVIEW'),
      onClose: () => callbacks.onClose?.(),
    });
    return;
  }

  await Linking.openURL(session.checkoutUrl);
}

export async function getPaymentHistory(): Promise<YoupiPaymentRecord[]> {
  try {
    const raw = await storageGet(HISTORY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as YoupiPaymentRecord[]) : [];
  } catch {
    return [];
  }
}

export async function upsertPaymentHistory(record: YoupiPaymentRecord): Promise<YoupiPaymentRecord[]> {
  const existing = await getPaymentHistory();
  const idx = existing.findIndex((r) => r.paymentId === record.paymentId);
  if (idx >= 0) {
    existing[idx] = { ...existing[idx], ...record, updatedAt: new Date().toISOString() };
  } else {
    existing.unshift(record);
  }
  const trimmed = existing.slice(0, 12);
  await storageSet(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function getStatusDisplayMeta(status: YoupiLifecycleStatus, isSandbox?: boolean) {
  if (isSandbox) {
    return {
      label: status === 'RECONCILED' ? 'SANDBOX RECONCILED' : 'SANDBOX PREVIEW',
      note: 'Simulated local test session (no real bank payment occurred).',
      tone: 'cyan' as const,
    };
  }
  switch (status) {
    case 'RECONCILED':
      return {
        label: 'RECONCILED',
        note: 'Matched against imported bank statement.',
        tone: 'emerald' as const,
      };
    case 'OBSERVED_SUCCESS':
      return {
        label: 'OBSERVED (PENDING CHECK)',
        note: 'Bank alert detected. Awaiting final statement reconciliation.',
        tone: 'amber' as const,
      };
    case 'MANUAL_REVIEW':
      return {
        label: 'MANUAL REVIEW (UTR)',
        note: 'UTR claim submitted. Pending admin bank verification.',
        tone: 'amber' as const,
      };
    case 'SUCCESS':
      return {
        label: 'ORDER PLACED',
        note: 'Counter/COD order recorded (not a bank UPI settlement).',
        tone: 'emerald' as const,
      };
    case 'FAILED':
    case 'EXPIRED':
    case 'CANCELLED':
      return {
        label: status,
        note: 'Payment session ended without completion.',
        tone: 'rose' as const,
      };
    default:
      return {
        label: status,
        note: 'Checkout opened — waiting for completion in YOUPI PG.',
        tone: 'cyan' as const,
      };
  }
}
