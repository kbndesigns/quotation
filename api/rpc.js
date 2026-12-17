// POST /api/rpc  { fn, args }   Authorization: Bearer <session token>
const { handle } = require('./_lib');

const DEFAULT_API_SECRET = 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u';
const DEFAULT_GAS_SECRET = 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'POST only' });
  }

  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const fnName = String(b.fn || b.action || '').trim();
    const fnArgs = Array.isArray(b.args) ? b.args : [];

    if (!fnName) {
      return res.status(400).json({ success: false, error: 'Missing fn or action' });
    }

    const authHeader = String(req.headers.authorization || '');
    const bearerToken = authHeader.replace(/^Bearer\s+/i, '').trim();
    const bodySecret = String(b.secret || '').trim();
    const headerSecret = String(
      req.headers['x-api-secret'] || req.headers['x-gas-secret'] || ''
    ).trim();

    const allowedSecrets = [
      process.env.API_SECRET,
      process.env.GAS_SECRET,
      DEFAULT_API_SECRET,
      DEFAULT_GAS_SECRET
    ].filter(Boolean);

    const givenSecret = bodySecret || headerSecret;

    // Agar secret diya gaya hai to validate karo; secret-only call ke liye allowedSecrets mein hona zaroori hai
    if (givenSecret && allowedSecrets.indexOf(givenSecret) === -1) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    if (!bearerToken && !givenSecret && fnName !== 'processLogin' && fnName !== 'serverUptime') {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const token = bearerToken || givenSecret || '';
    const meta = {};
    const t0 = Date.now();
    const out = await handle(fnName, fnArgs, token, meta);

    res.setHeader('X-Cache', meta.cache || 'NA');
    res.setHeader('X-GAS-MS', String(meta.gasMs || 0));
    res.setHeader(
      'Server-Timing',
      'total;dur=' + (Date.now() - t0) + ', gas;dur=' + (meta.gasMs || 0)
    );

    return res.status(200).json(out === undefined ? { success: true } : out);
  } catch (e) {
    return res.status(500).json({
      success: false,
      error: e && e.message ? e.message : String(e)
    });
  }
};
