const crypto = require('node:crypto');
const {
  ALLOWED_METHODS,
  getYoupiConfig,
  applyCors,
  sendJson,
  readJsonBody,
  settlementStateFor,
} = require('./_shared');

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const cfg = getYoupiConfig();
  if (!cfg.configured) {
    sendJson(res, 503, {
      configured: false,
      error: 'YOUPI PG server environment variables are not configured yet.',
      missingVars: cfg.missingVars,
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request body' });
    return;
  }

  const rawAmount = Number(body.amount);
  if (!Number.isFinite(rawAmount) || rawAmount < 1 || rawAmount > 50000) {
    sendJson(res, 400, { error: 'Amount must be between INR 1.00 and INR 50,000.00' });
    return;
  }
  const formattedAmount = rawAmount.toFixed(2);

  const requestedMethod = String(body.method || cfg.defaultMethod).trim().toUpperCase();
  if (!ALLOWED_METHODS.has(requestedMethod)) {
    sendJson(res, 400, { error: 'Unsupported payment method' });
    return;
  }

  const orderId =
    typeof body.orderId === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(body.orderId.trim())
      ? body.orderId.trim()
      : `CC-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const idempotencyKey =
    req.headers['idempotency-key'] ||
    (typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()) ||
    `idem_${orderId}_${requestedMethod}`;

  // Determine exact allowlisted returnUrl origin
  const reqOrigin = req.headers.origin
    || (req.headers.host ? `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}` : '');
  const baseReturnOrigin = cfg.returnOrigin || reqOrigin;
  const returnUrl = baseReturnOrigin
    ? `${baseReturnOrigin}/payment?orderId=${encodeURIComponent(orderId)}`
    : undefined;

  const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 80) : '';
  const description =
    typeof body.description === 'string' && body.description.trim()
      ? body.description.trim().slice(0, 120)
      : 'Campus Connect Timetable Contribution';

  const upstreamPayload = {
    orderId,
    amount: formattedAmount,
    currency: 'INR',
    method: requestedMethod,
    description,
    ...(returnUrl ? { returnUrl } : {}),
    ...(customerName ? { customer: { name: customerName } } : {}),
    metadata: {
      source: 'campus-connect-timetable',
      tier: typeof body.tier === 'string' ? body.tier.slice(0, 40) : 'custom',
      branch: typeof body.branch === 'string' ? body.branch.slice(0, 32) : undefined,
      division: typeof body.division === 'string' ? body.division.slice(0, 16) : undefined,
    },
  };

  try {
    const upstream = await fetch(`${cfg.apiUrl}/api/v1/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Merchant-Id': cfg.merchantId,
        'X-Merchant-Key': cfg.apiKey,
        'Idempotency-Key': String(idempotencyKey),
      },
      body: JSON.stringify(upstreamPayload),
      signal: AbortSignal.timeout(12000),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      sendJson(res, upstream.status, {
        configured: true,
        error: data.error || data.message || `Gateway returned HTTP ${upstream.status}`,
        code: data.code || 'GATEWAY_ERROR',
      });
      return;
    }

    sendJson(res, 201, {
      configured: true,
      paymentId: data.paymentId,
      orderId: data.orderId || orderId,
      amount: data.amount || formattedAmount,
      amountPaise: data.amountPaise || String(Math.round(Number(formattedAmount) * 100)),
      currency: data.currency || 'INR',
      method: requestedMethod,
      status: data.status || 'INITIATED',
      settlementState: settlementStateFor(data.status || 'INITIATED', requestedMethod),
      queuePosition: data.queuePosition ?? 0,
      checkoutUrl: data.checkoutUrl,
    });
  } catch (err) {
    sendJson(res, 502, {
      configured: true,
      error: `Could not reach YOUPI PG API (${err?.message || 'network error'})`,
      code: 'GATEWAY_UNREACHABLE',
    });
  }
};
