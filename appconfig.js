// ════════════════════════════════════════════════════════════════════════════
// appconfig.js — Quotation App (Customized for Master Sheet)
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
  MASTER_SHEET_GID:  '29798835',
  MASTER_SHEET_URL:  'https://docs.google.com/spreadsheets/d/1cfts6dBcFsNt1dsebYqvpqRBnbg__pBLGe_32NNbMgI/edit?gid=29798835#gid=29798835',
  APP_ORIGIN:        'https://quotation.kbndesigns.com',

  // ── Sheet Tabs (Matches GAS _QT_SCHEMAS) ─────────────────────────────────
  SHEETS: {
    DOER_LIST:          'Doer List',
    APP_CONFIG:         'AppConfig',
    QUOTATIONS:         'Quotations',
    QUOTATION_ITEMS:    'Quotation_Items',
    PRODUCTS_CATALOG:   'Products_Catalog',
    CLIENTS_MASTER:     'Clients_Master',
    QUOTATION_FOLLOWUPS:'Quotation_Followups',
    QUOTATION_MILESTONES:'Quotation_Terms_Milestones'
  },

  // ── App & Company Defaults ───────────────────────────────────────────────
  APP_NAME:        'KBN Quotation',
  APP_VERSION:     '4.2',
  APP_COMPANY:     'KBN DESIGNS',
  DEFAULT_COMPANY: 'KBN DESIGNS',
  TIMEZONE:        'Asia/Kolkata',
  DEFAULT_TAX_PCT: 18,
  DEFAULT_VALID_DAYS: 15,

  // ── Session ─────────────────────────────────────────────────────────────
  SESSION_KEY:     'quotation_session_v1',
  SESSION_HOURS:   168,   // 7 days; can still override via AppConfig sheet

  // ── API Timeouts & Fast Cache ────────────────────────────────────────────
  DEFAULT_TIMEOUT: 30000,   // 30s
  LONG_TIMEOUT:    60000,   // 60s for analytics / PDF / sync
  READ_CACHE_MS:   12000,   // 12s frontend read cache for snappy navigation

  // ── Polling ─────────────────────────────────────────────────────────────
  POLL_INTERVAL:   30000    // 30s badge / uptime poll

};

// Convenience shortcuts
window.GAS_URL = window.APP_CONFIG.GAS_URL;
window.API_SECRET = window.APP_CONFIG.API_SECRET;
window.GAS_SECRET = window.APP_CONFIG.GAS_SECRET;
window.SYNC_URL = window.APP_CONFIG.SYNC_URL;
window.SYNC_SECRET = window.APP_CONFIG.SYNC_SECRET;
window.MASTER_SHEET_ID = window.APP_CONFIG.MASTER_SHEET_ID;
window.MASTER_SHEET_URL = window.APP_CONFIG.MASTER_SHEET_URL;
window.SHEET_TABS = window.APP_CONFIG.SHEETS;


// Firebase client (Phase 2 live version) — Project settings → Web app se bharo
window.FIREBASE_WEB = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};
