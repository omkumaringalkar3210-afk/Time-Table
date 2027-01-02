const crypto = require('node:crypto');
const {
  getYoupiConfig,
  sendJson,
  readRawBody,
  settlementStateFor,
  timingSafeHexMatch,
} = require('./_shared');

// In-process deduplication cache for delivery IDs (bounded to 500 entries)
const processedDeliveries = new Map();

function rememberDelivery(deliveryId, record) {
  if (!deliveryId) return;
  if (processedDeliveries.size >= 500) {
    const oldestKey = processedDeliveries.keys().next().value;
    if (oldestKey) processedDeliveries.delete(oldestKey);
  }
  processedDeliveries.set(deliveryId, record);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const cfg = getYoupiConfig();
  if (!cfg.webhookSecret) {
    sendJson(res, 503, { error: 'YOUPI_WEBHOOK_SECRET is not configured on server' });
    return;
  }

  let rawBuffer;
  try {
    rawBuffer = await readRawBody(req);
  } catch (err) {
    sendJson(res, 400, { error: err?.message || 'Could not read raw webhook body' });
    return;
  }

  const rawText = rawBuffer.toString('utf8');
  const sigV1 = req.headers['x-gateway-signature'];
  const sigV2 = req.headers['x-gateway-signature-v2'];
  const timestampHeader = req.headers['x-gateway-timestamp'];
  const deliveryIdHeader = req.headers['x-gateway-delivery-id'];

  // Verify HMAC-SHA256 over raw unparsed bytes (supports V1 & V2 signatures)
  const expectedV1 = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(rawBuffer)
    .digest('hex');

  const v1Ok = timingSafeHexMatch(expectedV1, sigV1);
  let v2Ok = false;
  if (sigV2 && timestampHeader) {
    const expectedV2 = crypto
      .createHmac('sha256', cfg.webhookSecret)
      .update(`${String(timestampHeader)}.${rawText}`, 'utf8')
      .digest('hex');
    v2Ok = timingSafeHexMatch(expectedV2, sigV2);
  }

  if (!v1Ok && !v2Ok) {
    sendJson(res, 401, { error: 'Invalid webhook signature' });
    return;
  }

  // Validate freshness (2-hour window covers YouPI PG's 1-hour retry backoff schedule)
  if (timestampHeader) {
    const tsMs = Number(timestampHeader);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 2 * 60 * 60 * 1000) {
      sendJson(res, 401, { error: 'Webhook timestamp outside tolerance window' });
      return;
    }
  }

  let payload;
  try {
    payload = JSON.parse(rawText);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON webhook body' });
    return;
  }

  const deliveryId = String(deliveryIdHeader || payload.deliveryId || '');
  if (deliveryId && processedDeliveries.has(deliveryId)) {
    sendJson(res, 200, { received: true, duplicate: true, deliveryId });
    return;
  }

  const event = String(payload.event || req.headers['x-gateway-event'] || '').toUpperCase();
  const method = String(payload.method || 'UPI').toUpperCase();
  const settlementState = payload.settlementState || settlementStateFor(event, method);

  const summary = {
    deliveryId,
    paymentId: payload.paymentId,
    orderId: payload.orderId,
    event,
    method,
    amount: payload.amount,
    utr: payload.utr || '',
    settlementState,
    reconciled: event === 'RECONCILED' && settlementState === 'RECONCILED',
    receivedAt: new Date().toISOString(),
  };

  rememberDelivery(deliveryId || payload.paymentId, summary);

  sendJson(res, 200, {
    received: true,
    event,
    settlementState,
  });
};
