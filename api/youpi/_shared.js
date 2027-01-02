const crypto = require('node:crypto');

const ALLOWED_METHODS = new Set(['UPI', 'MANUAL_UPI', 'COD', 'CASH_COUNTER', 'CARD_COUNTER']);

function getYoupiConfig() {
  const apiUrl = (process.env.YOUPI_API_URL || '').trim().replace(/\/+$/, '');
  const merchantId = (process.env.YOUPI_MERCHANT_ID || '').trim();
  const apiKey = (process.env.YOUPI_MERCHANT_API_KEY || '').trim();
  const webhookSecret = (process.env.YOUPI_WEBHOOK_SECRET || '').trim();
  const defaultMethod = (process.env.YOUPI_PAYMENT_METHOD || 'MANUAL_UPI').trim().toUpperCase();
  const returnOrigin = (process.env.YOUPI_RETURN_ORIGIN || '').trim().replace(/\/+$/, '');

  const missingVars = [];
  if (!apiUrl) missingVars.push('YOUPI_API_URL');
  if (!merchantId) missingVars.push('YOUPI_MERCHANT_ID');
  if (!apiKey) missingVars.push('YOUPI_MERCHANT_API_KEY');

  return {
    configured: missingVars.length === 0,
    missingVars,
    apiUrl,
    merchantId,
    apiKey,
    webhookSecret,
    defaultMethod: ALLOWED_METHODS.has(defaultMethod) ? defaultMethod : 'MANUAL_UPI',
    returnOrigin,
  };
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  const configuredOrigin = (process.env.YOUPI_RETURN_ORIGIN || '').trim().replace(/\/+$/, '');
  if (origin) {
    const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    if (isLocalOrigin || (configuredOrigin && origin === configuredOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key');
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(Buffer.from(req.body, 'utf8'));
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 256 * 1024;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  const raw = await readRawBody(req);
  if (!raw || raw.length === 0) return {};
  return JSON.parse(raw.toString('utf8'));
}

function settlementStateFor(status, method) {
  const s = String(status || '').toUpperCase();
  const m = String(method || '').toUpperCase();
  if (s === 'RECONCILED') return 'RECONCILED';
  if (s === 'MANUAL_REVIEW') return 'MANUAL_REVIEW';
  if (s === 'OBSERVED_SUCCESS') return 'NOT_RECONCILED';
  if (s === 'SUCCESS' && (m === 'COD' || m === 'CASH_COUNTER' || m === 'CARD_COUNTER')) {
    return 'NOT_BANK_SETTLEMENT';
  }
  return 'PENDING';
}

function timingSafeHexMatch(expectedHex, providedHeader) {
  if (!providedHeader || typeof providedHeader !== 'string') return false;
  const cleanProvided = providedHeader.startsWith('sha256=')
    ? providedHeader.slice(7).trim()
    : providedHeader.trim();
  if (!/^[a-f0-9]{64}$/i.test(cleanProvided)) return false;

  const a = Buffer.from(expectedHex.toLowerCase(), 'utf8');
  const b = Buffer.from(cleanProvided.toLowerCase(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  ALLOWED_METHODS,
  getYoupiConfig,
  applyCors,
  sendJson,
  readRawBody,
  readJsonBody,
  settlementStateFor,
  timingSafeHexMatch,
};
