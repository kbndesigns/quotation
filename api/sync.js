// GET /api/sync?secret=SYNC_SECRET&full=1
// &force=1 -> bypass lock, rebuild now (stuck queue fix)
// &bump=1  -> bump read cache & mark snapshot dirty
const crypto = require('crypto');
const cache = require('./_cache');
const { runSync, store } = require('./_lib');
const { coverage } = require('./_snapServe');

const DEFAULT_SYNC_SECRET = 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u';
const DEFAULT_GAS_SECRET = 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u';

function _timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (!ba.length || ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

async function fetchSnapshotFromGas() {
  const gasUrl = String(process.env.GAS_URL || '').trim();
  if (!gasUrl) {
    return { success: false, error: 'GAS_URL is missing in Environment Variables.' };
  }
  const gasSecret = String(
    process.env.GAS_SECRET || process.env.API_SECRET || process.env.SYNC_SECRET || DEFAULT_GAS_SECRET
  ).trim();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 55000);
  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      signal: ctl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'getSnapshot', args: [], secret: gasSecret })
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (parseErr) {
      return {
        success: false,
        error: `Invalid JSON from GAS (HTTP ${res.status}): ${text.slice(0, 300)}`
      };
    }
  } finally {
    clearTimeout(timer);
  }
}

function hasSnapshotData(snap) {
  if (!snap || typeof snap !== 'object') return false;
  return (
    (snap.doers || []).length > 0 ||
    (snap.checklistToday || []).length > 0 ||
    (snap.attendance || []).length > 0 ||
    (snap.delegations || []).length > 0 ||
    (snap.leaveRequests || []).length > 0 ||
    (snap.quotations || []).length > 0 ||
    (snap.quotationItems || []).length > 0 ||
    (snap.products || []).length > 0 ||
    (snap.clients || []).length > 0 ||
    (snap.followups || []).length > 0 ||
    (snap.milestones || []).length > 0
  );
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const q = req.query || {};
  const hdrs = req.headers || {};
  const given = String(q.secret || hdrs['x-sync-secret'] || '');
  const want = String(process.env.SYNC_SECRET || DEFAULT_SYNC_SECRET);

  if (!_timingSafeEqualStr(given, want)) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const force = q.force === '1' || q.force === 'true';
  const doBump = q.bump === '1' || q.bump === 'true';
  const full = q.full === '1' || q.full === 'true';

  try {
    if (doBump) {
      await cache.bump();
      try { await store.markDirty(); } catch (e) {}
    }

    // ── FORCE: ignore lock, call GAS getSnapshot, save, clear lock ─────────
    if (force) {
      const t0 = Date.now();
      await store.metaRef('sync').set({
        syncing: true,
        syncStartedAt: Date.now(),
        dirty: false,
        lastError: ''
      }, { merge: true });

      let stage = 'getSnapshot';
      const snap = await fetchSnapshotFromGas();

      stage = 'validate';
      if (!snap || snap.success === false || !hasSnapshotData(snap)) {
        const errMsg = (snap && snap.error) || 'getSnapshot failed or returned empty payload';
        await store.metaRef('sync').set({
          syncing: false,
          dirty: true,
          lastError: 'force: ' + errMsg
        }, { merge: true });
        return res.status(200).json({
          success: false,
          forced: true,
          error: errMsg,
          stage
        });
      }

      stage = 'save';
      const meta = await store.saveSnapshot(snap);
      await store.metaRef('sync').set({
        syncing: false,
        dirty: false,
        lastSyncAt: Date.now(),
        lastError: ''
      }, { merge: true });

      return res.status(200).json({
        success: true,
        forced: true,
        on: cache.enabled(),
        ver: cache.enabled() ? await cache.ver(true) : null,
        ms: Date.now() - t0,
        today: snap.today || null,
        counts: {
          doers: (snap.doers || []).length,
          checklistToday: (snap.checklistToday || []).length,
          attendance: (snap.attendance || []).length,
          delegations: (snap.delegations || []).length,
          leave: (snap.leaveRequests || []).length,
          quotations: (snap.quotations || []).length,
          quotationItems: (snap.quotationItems || []).length,
          products: (snap.products || []).length,
          clients: (snap.clients || []).length,
          followups: (snap.followups || []).length,
          milestones: (snap.milestones || []).length
        },
        snapshot: { version: meta.version, bytes: meta.bytes, chunks: meta.chunks },
        checklistCoverage: coverage(snap),
        sync: { ran: true, loops: 1, mode: 'force' }
      });
    }

    // ── Normal path (respects lock) ───────────────────────────────────────
    let result = null;
    if (process.env.SNAPSHOT === 'on' || full) {
      result = await runSync();
    }

    return res.status(200).json({
      success: true,
      forced: false,
      on: cache.enabled(),
      ver: cache.enabled() ? await cache.ver(true) : null,
      sync: result
    });
  } catch (e) {
    try {
      await store.metaRef('sync').set({
        syncing: false,
        dirty: true,
        lastError: String(e.message || e)
      }, { merge: true });
    } catch (e2) {}
    return res.status(200).json({
      success: false,
      forced: !!force,
      error: e.message,
      stage: e.stage || ''
    });
  }
};
