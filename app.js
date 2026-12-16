// ════════════════════════════════════════════════════════════════════════════
// app.js — Quotation v4.2
// Core utilities: date parsing, formatting, GAS/RPC bridge, session, CSV download
// Load order: appconfig.js → app.js → index.html inline script
// ════════════════════════════════════════════════════════════════════════════
(function(W) {
  'use strict';

  var MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  W._parseAnyDate = function(s) {
    if (!s) return null;
    var str = String(s).trim();
    if (!str || str === '-' || str === 'undefined' || str === 'null') return null;

    var gmtM = str.match(/([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/);
    if (gmtM) {
      var mo = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
      var d = new Date(+gmtM[3], mo[gmtM[1]] || 0, +gmtM[2], +gmtM[4], +gmtM[5], +gmtM[6]);
      return isNaN(d) ? null : d;
    }
    var ddmm = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?)?/);
    if (ddmm) {
      var d2 = new Date(+ddmm[3], +ddmm[2] - 1, +ddmm[1], +(ddmm[4] || 0), +(ddmm[5] || 0));
      return isNaN(d2) ? null : d2;
    }
    var norm = str.length === 10 ? str + 'T00:00:00' : str.replace(' ', 'T');
    var d3 = new Date(norm);
    return isNaN(d3) ? null : d3;
  };

  W._extractTimeStr = function(s) {
    if (!s) return '';
    var str = String(s).trim();
    var gm = str.match(/(\d{4})\s+(\d{2}):(\d{2})/);
    if (gm) {
      var h = +gm[2], m = +gm[3];
      var ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
      return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
    }
    var dot = str.indexOf(' · ');
    if (dot > -1) return str.substring(dot + 3).trim();
    if (str.match(/^\d{1,2}:\d{2}/)) {
      var p = str.split(':'), h2 = +p[0], m2 = +p[1];
      var ap2 = h2 >= 12 ? 'PM' : 'AM', h12_2 = h2 % 12 || h2;
      return h12_2 + ':' + (m2 < 10 ? '0' : '') + m2 + ' ' + ap2;
    }
    return str;
  };

  W._today     = function() { return new Date().toISOString().slice(0, 10); };
  W._currMonth = function() { return new Date().toISOString().slice(0, 7); };
  W._daysAgo   = function(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  W._daysLater = function(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  W._fmtDate = function(s) {
    if (!s || s === '-' || s === 'undefined' || s === 'null') return '—';
    try {
      var d = W._parseAnyDate(s);
      if (!d) return String(s).slice(0, 16);
      return d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear();
    } catch (e) { return s; }
  };
  W._fmtDateShort = function(s) {
    if (!s || s === '-') return '—';
    try {
      var d = W._parseAnyDate(s);
      if (!d) return String(s).slice(0, 10);
      return d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear();
    } catch (e) { return s; }
  };
  W._fmtDateTime = function(s) {
    if (!s || s === '-') return '—';
    try {
      var d = W._parseAnyDate(s);
      if (!d) return String(s).slice(0, 16);
      var h = d.getHours(), m = d.getMinutes();
      var ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
      return d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear() + ' ' + h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
    } catch (e) { return s; }
  };
  W._fmtTimestamp = function(s) {
    if (!s) return '—';
    try {
      var d = W._parseAnyDate(s);
      if (!d) return String(s).slice(0, 16);
      var now = new Date(), diff = now - d;
      if (diff < 60000) return 'Just now';
      if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
      if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
      if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
      return W._fmtDate(s);
    } catch (e) { return s; }
  };

  W._tsShort = function(ts) {
    if (!ts) return '';
    var s = String(ts).trim();
    if (s === '-' || s === 'undefined' || s === 'null') return '—';

    var d = W._parseAnyDate(s);
    if (!d || isNaN(d)) return s.slice(0, 16);

    var hhmm = '';
    var spIdx = s.search(/\s+\d{2}:\d{2}/);
    if (spIdx > -1) hhmm = s.substring(spIdx).trim().slice(0, 5);
    var tIdx = s.indexOf('T');
    if (!hhmm && tIdx > 0) hhmm = s.substring(tIdx + 1, tIdx + 6);
    if (!hhmm) { var gm = s.match(/(\d{2}):(\d{2}):\d{2}\s*(?:GMT|$)/); if (gm) hhmm = gm[1] + ':' + gm[2]; }
    if (!hhmm) { var hd = d.getHours(), md = d.getMinutes(); hhmm = ('0' + hd).slice(-2) + ':' + ('0' + md).slice(-2); }

    function to12(hm) {
      if (!hm || hm === '00:00') return '';
      var p = hm.split(':'), h = +p[0], m = +p[1];
      return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h >= 12 ? ' PM' : ' AM');
    }
    var timeStr = to12(hhmm);

    var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    var y0 = new Date(t0); y0.setDate(t0.getDate() - 1);
    var d0 = new Date(d); d0.setHours(0, 0, 0, 0);

    var prefix;
    if (d0.getTime() === t0.getTime()) prefix = 'Today';
    else if (d0.getTime() === y0.getTime()) prefix = 'Yesterday';
    else prefix = d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear();

    return timeStr ? prefix + ' ' + timeStr : prefix;
  };

  W._dl = function(dateStr) {
    if (!dateStr) return null;
    return Math.round((new Date(dateStr + 'T00:00:00') - new Date(W._today() + 'T00:00:00')) / 86400000);
  };
  W._dayName = function(dateStr) {
    try { return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long' }); } catch (e) { return ''; }
  };
  W._isoWeek = function(d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    return Math.ceil((((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 1))) / 86400000) + 1) / 7);
  };
  W._currentWeek = function() { return W._isoWeek(new Date()); };

  W._esc = function(s) {
    if (s === null || s === undefined) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
  W._req = function(v, label) {
    if (!v || !String(v).trim()) {
      if (typeof W._toast === 'function') W._toast((label || 'Field') + ' is required', 'warn');
      return false;
    }
    return true;
  };

  var SK = (W.APP_CONFIG && W.APP_CONFIG.SESSION_KEY) || 'quotation_session_v1';
  var SH = (W.APP_CONFIG && W.APP_CONFIG.SESSION_HOURS) || 12;
  W._saveSession = function(u, t) {
    try {
      var payload = JSON.stringify({ user: u, token: t, exp: Date.now() + SH * 3600000 });
      localStorage.setItem(SK, payload);
    } catch (e) {}
  };
  W._loadSession = function() {
    try {
      var r = localStorage.getItem(SK);
      if (!r) return null;
      var s = JSON.parse(r);
      return (s && s.user && s.token && Date.now() < (s.exp || 0)) ? s : null;
    } catch (e) { return null; }
  };
  W._clearSession = function() {
    try {
      localStorage.removeItem(SK);
    } catch (e) {}
  };

  function _getSessionToken() {
    if (W._sessionToken) return W._sessionToken;
    var s = W._loadSession();
    return (s && s.token) || '';
  }

  function _rpcPost(endpoint, secret, fn, sa, timeoutMs, onOk, onErr) {
    var done = false;
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var tm = setTimeout(function() {
      if (done) return;
      done = true;
      if (typeof W._lbHide === 'function') W._lbHide();
      if (ctrl) { try { ctrl.abort(); } catch (e) {} }
      if (onErr) onErr({ message: 'Request timed out.' });
    }, timeoutMs || 25000);

    var headers = { 'Content-Type': 'application/json' };
    var tok = _getSessionToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    if (secret) headers['X-API-Secret'] = secret;

    fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ fn: fn, args: sa }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function(data) {
        if (done) return;
        done = true;
        clearTimeout(tm);
        if (typeof W._lbHide === 'function') W._lbHide();
        if (data && data.success === false && data.error) {
          if (onErr) onErr({ message: data.error });
          else if (typeof W._toast === 'function') W._toast('Error: ' + data.error, 'err');
        } else {
          if (onOk) onOk(data);
        }
      })
      .catch(function(err) {
        if (done) return;
        done = true;
        clearTimeout(tm);
        if (typeof W._lbHide === 'function') W._lbHide();
        var msg = (err && err.name === 'AbortError')
          ? 'Request timed out.'
          : ((err && err.message) || 'Network error. Check connection.');
        if (onErr) onErr({ message: msg });
        else if (typeof W._toast === 'function') W._toast(msg, 'err');
      });
  }

  W._gas = function(fn, args, onOk, onErr, _retry) {
    if (typeof W._lbShow === 'function') W._lbShow();
    var cfg = W.APP_CONFIG || {};
    var GU = W.GAS_URL || cfg.GAS_URL || '';
    var RPC = cfg.RPC_ENDPOINT || (!GU ? '/api/rpc' : '');
    var SEC = W.API_SECRET || cfg.API_SECRET || cfg.GAS_SECRET || '';
    var sa = (args || []).concat([W._U || null]);

    if (RPC) {
      _rpcPost(RPC, SEC, fn, sa, cfg.DEFAULT_TIMEOUT || 25000, onOk, function(err) {
        if ((_retry || 0) < 1) {
          if (typeof W._lbShow === 'function') W._lbShow();
          setTimeout(function() { W._gas(fn, args, onOk, onErr, 1); }, 1000);
          return;
        }
        if (onErr) onErr(err);
        else if (typeof W._toast === 'function') W._toast(err.message || 'Connection error', 'err');
      });
      return;
    }

    var cb = '_cb' + Date.now() + Math.floor(Math.random() * 9999);
    var plObj = { action: fn, args: sa };
    if (SEC) plObj.secret = SEC;
    var pl = encodeURIComponent(JSON.stringify(plObj));
    var url = GU + (GU.indexOf('?') > -1 ? '&' : '?') + 'callback=' + cb + '&payload=' + pl;
    var done = false, sc = document.createElement('script'), rt = _retry || 0;
    var tm = setTimeout(function() {
      if (done) return; done = true;
      if (typeof W._lbHide === 'function') W._lbHide();
      sc.remove(); delete W[cb];
      if (rt < 1) { setTimeout(function() { W._gas(fn, args, onOk, onErr, 1); }, 1000); return; }
      if (onErr) onErr({ message: 'Network error. Check connection.' });
      else if (typeof W._toast === 'function') W._toast('Connection error — tap to retry', 'err');
    }, 25000);
    W[cb] = function(data) {
      if (done) return; done = true;
      if (typeof W._lbHide === 'function') W._lbHide();
      clearTimeout(tm); sc.remove(); delete W[cb];
      if (data && data.success === false && data.error) {
        if (onErr) onErr({ message: data.error });
        else if (typeof W._toast === 'function') W._toast('Error: ' + data.error, 'err');
      } else {
        if (onOk) onOk(data);
      }
    };
    sc.onerror = function() {
      if (done) return; done = true; clearTimeout(tm); sc.remove(); delete W[cb];
      if (onErr) onErr({ message: 'Network error.' });
    };
    sc.src = url; document.head.appendChild(sc);
  };

  W._gasX = function(fn, args, timeout, onOk, onErr) {
    var cfg = W.APP_CONFIG || {};
    var GU = W.GAS_URL || cfg.GAS_URL || '';
    var RPC = cfg.RPC_ENDPOINT || (!GU ? '/api/rpc' : '');
    var SEC = W.API_SECRET || cfg.API_SECRET || cfg.GAS_SECRET || '';
    var sa = (args || []).concat([W._U || null]);

    if (RPC) {
      _rpcPost(RPC, SEC, fn, sa, timeout || cfg.LONG_TIMEOUT || 15000, onOk, onErr);
      return;
    }

    var cb = '_cb' + Date.now() + Math.floor(Math.random() * 9999);
    var plObj = { action: fn, args: sa };
    if (SEC) plObj.secret = SEC;
    var pl = encodeURIComponent(JSON.stringify(plObj));
    var url = GU + (GU.indexOf('?') > -1 ? '&' : '?') + 'callback=' + cb + '&payload=' + pl;
    var done = false, sc = document.createElement('script');
    var tm = setTimeout(function() {
      if (done) return; done = true; sc.remove(); delete W[cb];
      if (onErr) onErr({ message: 'Timeout ' + (timeout / 1000) + 's' });
    }, timeout || 15000);
    W[cb] = function(data) {
      if (done) return; done = true; clearTimeout(tm); sc.remove(); delete W[cb];
      if (data && data.success === false && data.error) { if (onErr) onErr({ message: data.error }); }
      else { if (onOk) onOk(data); }
    };
    sc.onerror = function() {
      if (done) return; done = true; clearTimeout(tm); sc.remove(); delete W[cb];
      if (onErr) onErr({ message: 'Network error' });
    };
    sc.src = url; document.head.appendChild(sc);
  };

  W._downloadCSV = function(filename, rows) {
    var csv = rows.map(function(r) {
      return r.map(function(c) {
        return '"' + String(c === null || c === undefined ? '' : c).replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
    a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

})(window);
(function (W) {
  'use strict';

  var _appCache = new Map();
  var _appInflight = new Map();
  var READ_ACTION_RE = /^(get|list|fetch|check|validate)/i;
  var DEFAULT_TTL_MS = 12000;

  function _localDateStr(offsetDays) {
    var d = new Date();
    if (typeof offsetDays === 'number') d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = ('0' + (d.getMonth() + 1)).slice(-2);
    var day = ('0' + d.getDate()).slice(-2);
    return y + '-' + m + '-' + day;
  }

  // Local date helpers (avoids UTC vs local midnight mismatch)
  W._todayFast = function () { return _localDateStr(0); };
  W._currMonthFast = function () { return _localDateStr(0).slice(0, 7); };
  W._daysAgoFast = function (n) { return _localDateStr(-(Number(n) || 0)); };
  W._daysLaterFast = function (n) { return _localDateStr(Number(n) || 0); };

  function _cacheKey(fn, args) {
    try {
      return fn + '::' + JSON.stringify(args || []);
    } catch (e) {
      return fn + '::' + String(Date.now());
    }
  }

  W._clearAppCache = function (prefix) {
    if (!_appCache.size) return;
    if (!prefix) {
      _appCache.clear();
      return;
    }
    Array.from(_appCache.keys()).forEach(function (k) {
      if (k.indexOf(prefix) === 0) _appCache.delete(k);
    });
  };

  function _isTransientError(err) {
    var msg = String((err && err.message) || err || '').toLowerCase();
    if (!msg) return true;
    if (msg.indexOf('401') > -1 || msg.indexOf('403') > -1 || msg.indexOf('not_authenticated') > -1) {
      return false;
    }
    return (
      msg.indexOf('timeout') > -1 ||
      msg.indexOf('network') > -1 ||
      msg.indexOf('abort') > -1 ||
      msg.indexOf('502') > -1 ||
      msg.indexOf('503') > -1 ||
      msg.indexOf('504') > -1 ||
      msg.indexOf('busy') > -1
    );
  }

  /**
   * Fast wrapper over W._gas with read cache, inflight dedup, and smart retry on writes/reads
   */
  W._gasFast = function (fn, args, onOk, onErr, opts) {
    args = Array.isArray(args) ? args : [];
    opts = opts || {};
    var isRead = READ_ACTION_RE.test(String(fn || ''));
    var ttl = typeof opts.ttl === 'number' ? opts.ttl : (isRead ? DEFAULT_TTL_MS : 0);
    var maxRetries = typeof opts.retries === 'number' ? opts.retries : (isRead ? 1 : 1);
    var key = _cacheKey(fn, args);

    if (ttl > 0 && !opts.force) {
      var hit = _appCache.get(key);
      if (hit && hit.exp > Date.now()) {
        if (typeof onOk === 'function') onOk(hit.val);
        return;
      }
    }

    if (ttl > 0 && _appInflight.has(key)) {
      _appInflight.get(key).then(
        function (res) { if (typeof onOk === 'function') onOk(res); },
        function (err) { if (typeof onErr === 'function') onErr(err); }
      );
      return;
    }

    var attempt = 0;
    var promise = new Promise(function (resolve, reject) {
      function runOnce() {
        attempt++;
        W._gas(
          fn,
          args,
          function (data) {
            if (!isRead) {
              W._clearAppCache();
            } else if (ttl > 0) {
              _appCache.set(key, { val: data, exp: Date.now() + ttl });
            }
            if (typeof onOk === 'function') onOk(data);
            resolve(data);
          },
          function (err) {
            if (attempt <= maxRetries && _isTransientError(err)) {
              setTimeout(runOnce, 400 * attempt);
              return;
            }
            if (typeof onErr === 'function') onErr(err);
            reject(err);
          }
        );
      }
      runOnce();
    });

    if (ttl > 0) {
      _appInflight.set(key, promise);
      promise.finally(function () { _appInflight.delete(key); });
    }
  };
})(window);
