// ════════════════════════════════════════════════════════════════════════════
// appconfig.js — Quotation App
// ─────────────────────────────────────────────────────────────────────────
// SIRF YAHAN CONFIG CHANGE KARO — index.html ya app.js mein kuch nahi
// ════════════════════════════════════════════════════════════════════════════

window.APP_CONFIG = {

  // ── GAS Web App URL, RPC Route & Vercel Sync ─────────────────────────────
  GAS_URL: '',
  RPC_ENDPOINT: '/api/rpc',
  SYNC_URL: 'https://quotation.kbndesigns.com.vercel.app/api/sync',
  API_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',
  GAS_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',
  SYNC_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',

  // ── App Info ────────────────────────────────────────────────────────────
  APP_NAME:    'Quotation',
  APP_VERSION: '1.0',
  APP_COMPANY: 'Quotation',

  // ── Session ─────────────────────────────────────────────────────────────
  SESSION_KEY:     'quotation_session_v1',
  SESSION_HOURS:   168,   // 7 days; can still override via AppConfig sheet

  // ── API Timeouts ─────────────────────────────────────────────────────────
  DEFAULT_TIMEOUT: 30000,   // 30s
  LONG_TIMEOUT:    60000,   // 60s for analytics / checklist generate

  // ── Polling ─────────────────────────────────────────────────────────────
  POLL_INTERVAL:   30000,   // 30s badge / uptime poll

};

// Convenience shortcuts
window.GAS_URL = window.APP_CONFIG.GAS_URL;
window.API_SECRET = window.APP_CONFIG.API_SECRET;
window.SYNC_URL = window.APP_CONFIG.SYNC_URL;


// Firebase client (Phase 2 live version) — Project settings → Web app se bharo
window.FIREBASE_WEB = {
  apiKey: 'PASTE_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'PASTE',
  appId: 'PASTE'
};
