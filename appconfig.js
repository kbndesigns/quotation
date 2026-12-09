// ════════════════════════════════════════════════════════════════════════════
// appconfig.js — Quotation App
// Master Sheet : https://docs.google.com/spreadsheets/d/1cfts6dBcFsNt1dsebYqvpqRBnbg__pBLGe_32NNbMgI/edit?gid=29798835#gid=29798835
// ─────────────────────────────────────────────────────────────────────────
// SIRF YAHAN CONFIG CHANGE KARO — index.html ya app.js mein kuch nahi
// ════════════════════════════════════════════════════════════════════════════

window.APP_CONFIG = {

  // ── GAS Web App URL, RPC Route & Vercel Sync ─────────────────────────────
  GAS_URL: '',
  RPC_ENDPOINT: '/api/rpc',
  SYNC_URL: 'https://quotation.kbndesigns.com/api/sync',
  API_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',
  GAS_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',
  SYNC_SECRET: 'u4r98432j43uf843yt8hf8394yut84j9843fu42u2r2u',

  // ── Project, Sheet & App Links ───────────────────────────────────────────
  SCRIPT_PROJECT_ID: '16Y85bN4ratzwca_xTep2aHo2oIjjFOiuL6OwMGxvqqPuMI6dicqcvlGD',
  MASTER_SHEET_ID:   '1cfts6dBcFsNt1dsebYqvpqRBnbg__pBLGe_32NNbMgI',
  MASTER_SHEET_URL:  'https://docs.google.com/spreadsheets/d/1cfts6dBcFsNt1dsebYqvpqRBnbg__pBLGe_32NNbMgI/edit?gid=29798835#gid=29798835',
  APP_ORIGIN:        'https://quotation.kbndesigns.com',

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
window.GAS_SECRET = window.APP_CONFIG.GAS_SECRET;
window.SYNC_URL = window.APP_CONFIG.SYNC_URL;
window.SYNC_SECRET = window.APP_CONFIG.SYNC_SECRET;
window.MASTER_SHEET_URL = window.APP_CONFIG.MASTER_SHEET_URL;


// Firebase client (Phase 2 live version) — Project settings → Web app se bharo
window.FIREBASE_WEB = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};
