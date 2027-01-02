const { getYoupiConfig, applyCors, sendJson, settlementStateFor } = require('./_shared');

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const cfg = getYoupiConfig();
  if (!cfg.configured) {
    sendJson(res, 503, {
      configured: false,
      error: 'YOUPI PG server environment variables are not configured.',
      missingVars: cfg.missingVars,
    });
    return;
  }

  let paymentId = '';
  try {
    const u = new URL(req.url, 'http://localhost');
    paymentId = (u.searchParams.get('paymentId') || '').trim();
  } catch {}

  if (!paymentId || !/^[A-Za-z0-9_-]{8,80}$/.test(paymentId)) {
    sendJson(res, 400, { error: 'Valid paymentId query parameter is required.' });
    return;
  }

  try {
    const upstream = await fetch(`${cfg.apiUrl}/api/v1/payments/${encodeURIComponent(paymentId)}`, {
      method: 'GET',
      headers: {
        'X-Merchant-Key': cfg.apiKey,
      },
      signal: AbortSignal.timeout(10000),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      sendJson(res, upstream.status, {
        error: data.error || data.message || `Gateway returned HTTP ${upstream.status}`,
      });
      return;
    }

    const status = data.status || 'INITIATED';
    const method = data.method || cfg.defaultMethod;

    sendJson(res, 200, {
      paymentId: data.paymentId || paymentId,
      orderId: data.orderId,
      amount: data.amount,
      amountPaise: data.amountPaise,
      currency: data.currency || 'INR',
      status,
      method,
      verificationLevel: Number(data.verificationLevel ?? 0),
      settlementState: settlementStateFor(status, method),
      utr: data.utr || data.bankReferenceNumber || '',
      completedAt: data.completedAt || null,
    });
  } catch (err) {
    sendJson(res, 502, {
      error: `Failed to query YOUPI PG status: ${err?.message || 'network error'}`,
    });
  }
};
