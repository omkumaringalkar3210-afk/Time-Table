const { getYoupiConfig, applyCors, sendJson } = require('./_shared');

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
  let gatewayReachable = false;

  if (cfg.configured) {
    try {
      const upstream = await fetch(`${cfg.apiUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(4000),
      });
      gatewayReachable = upstream.ok;
    } catch {
      gatewayReachable = false;
    }
  }

  sendJson(res, 200, {
    configured: cfg.configured,
    gatewayReachable,
    missingVars: cfg.missingVars,
    defaultMethod: cfg.defaultMethod,
    webhookConfigured: Boolean(cfg.webhookSecret),
  });
};
