import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Load .env locally if present without adding dotenv dependency
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const healthHandler = require('../api/youpi/health');
const createPaymentHandler = require('../api/youpi/create-payment');
const statusHandler = require('../api/youpi/status');
const webhookHandler = require('../api/youpi/webhook');

const PORT = Number(process.env.PAYMENT_BRIDGE_PORT || 8787);

const server = http.createServer(async (req, res) => {
  const pathname = (req.url || '/').split('?')[0];
  try {
    if (pathname === '/api/youpi/health') {
      await healthHandler(req, res);
      return;
    }
    if (pathname === '/api/youpi/create-payment') {
      await createPaymentHandler(req, res);
      return;
    }
    if (pathname === '/api/youpi/status') {
      await statusHandler(req, res);
      return;
    }
    if (pathname === '/api/youpi/webhook') {
      await webhookHandler(req, res);
      return;
    }
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Not found' }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err?.message || 'Internal bridge error' }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[YOUPI Payment Bridge] Listening on http://127.0.0.1:${PORT}`);
});
