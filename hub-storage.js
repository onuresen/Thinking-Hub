/**
 * hub-storage.js — localStorage adapter for Thinking Hub
 *
 * Unified get/set/subscribe interface backed by localStorage.
 * Tools use this API exclusively — no direct localStorage calls needed.
 *
 * Load order: this file must come before hub-links.js and hub-data.js.
 */

// Apply persisted theme immediately — runs before first paint so tools never
// flash dark when the user has chosen light mode.
(function () {
  try {
    var t = localStorage.getItem('th-theme');
    if (t) document.documentElement.setAttribute('data-theme', t);
  } catch {}
})();

window.HubStorage = (() => {

  let _subscribers = {};

  function get(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function set(key, value) {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn('[HubStorage] localStorage write failed:', e);
      if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
        if (typeof window.showToast === 'function') {
          window.showToast('⚠ Storage full — this change was NOT saved. Export a backup and clean up old data.', 'error');
        }
      }
      return false;
    }
    _checkQuota();
    _notifySubscribers(key, value);
    return true;
  }

  // ── Storage quota guard ───────────────────────────────────────────────────
  // localStorage is ~5 MB per origin in every major browser. usage() reports
  // consumption; _checkQuota() warns (once per session, throttled scan) when
  // usage crosses 80% so the user hears about it before writes start failing.
  const QUOTA_BYTES = 5 * 1024 * 1024;
  let _quotaWarned = false;
  let _lastQuotaCheck = 0;

  function usage() {
    let bytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2; // UTF-16 code units
      }
    } catch {}
    return { bytes, quota: QUOTA_BYTES, percent: Math.min(100, (bytes / QUOTA_BYTES) * 100) };
  }

  function _checkQuota() {
    if (_quotaWarned) return;
    const now = Date.now();
    if (now - _lastQuotaCheck < 30000) return;
    _lastQuotaCheck = now;
    const u = usage();
    if (u.percent >= 80) {
      _quotaWarned = true;
      console.warn('[HubStorage] localStorage at ' + u.percent.toFixed(0) + '% of ~5 MB quota');
      if (typeof window.showToast === 'function') {
        window.showToast('⚠ Local storage is ' + u.percent.toFixed(0) + '% full — export a backup and clean up old data soon.', 'error');
      }
    }
  }

  function subscribe(key, fn) {
    if (!_subscribers[key]) _subscribers[key] = new Set();
    _subscribers[key].add(fn);
    return () => {
      if (_subscribers[key]) _subscribers[key].delete(fn);
    };
  }

  function _notifySubscribers(key, value) {
    const subs = _subscribers[key];
    if (!subs || subs.size === 0) return;
    subs.forEach(fn => {
      try { fn(value, key); }
      catch (e) { console.warn('[HubStorage] subscriber error for key:', key, e); }
    });
  }

  // STANDING DECISION (P84): Thinking Hub is local-only — no cloud sync, ever.
  // The app holds confidential work data; any cloud persistence would require a
  // company security review and create breach surface for zero necessary benefit.
  // Supabase sync existed once and was deliberately removed. Do not re-add cloud
  // storage of any kind. This block clears any credentials left from that era.
  try {
    localStorage.removeItem('hub-cloud-config-v1');
    localStorage.removeItem('hub-cloud-credentials-v1');
  } catch {}

  // Cross-tab sync: fire subscribers when another tab writes to localStorage
  window.addEventListener('storage', e => {
    if (!e.key || !_subscribers[e.key]) return;
    let value = null;
    try { value = e.newValue ? JSON.parse(e.newValue) : null; } catch {}
    _notifySubscribers(e.key, value);
  });

  // Flush only dirty editors. The shell calls this synchronously before swapping
  // frames. pagehide covers direct reloads and standalone tool pages.
  const writers = new Set();
  function onFlush(writer) { writers.add(writer); return () => writers.delete(writer); }
  function flush() {
    let ok = true;
    for (const writer of writers) {
      try { if (writer() === false) ok = false; }
      catch (error) { console.warn('Could not save pending edits', error); ok = false; }
    }
    return ok;
  }
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  // Whole-document editors must not silently replace another tab's newer data.
  // A failed save can be retried on navigation, or recovered after a reload.
  function editor(key) {
    const recoveryKey = 'hub-unsaved:' + key;
    let baseline = localStorage.getItem(key);
    let pending = null;
    function stash(value) {
      pending = value;
      try { sessionStorage.setItem(recoveryKey, JSON.stringify(value)); }
      catch { window.showToast?.('Keep this tab open. The draft could not be backed up.', 'error'); }
    }
    function read() {
      baseline = localStorage.getItem(key);
      let draft;
      try { draft = sessionStorage.getItem(recoveryKey); } catch {}
      if (draft && confirm('Recover this tab’s unsaved ' + key.replace(/(-hub)?-v1$/, '') + ' draft? Saving it replaces the entire saved version for this tool, including changes from other tabs. Cancel discards this draft.')) {
        pending = JSON.parse(draft);
        return pending;
      }
      if (draft) sessionStorage.removeItem(recoveryKey);
      pending = null;
      return get(key);
    }
    function write(value) {
      const current = localStorage.getItem(key);
      if (current !== baseline) {
        stash(value);
        window.showToast?.('This data changed in another tab. Your draft is still here. Reload to choose which version to keep.', 'error');
        return false;
      }
      if (!set(key, value)) { stash(value); return false; }
      baseline = localStorage.getItem(key);
      pending = null;
      try { sessionStorage.removeItem(recoveryKey); } catch {}
      return true;
    }
    onFlush(() => !pending || write(pending));
    return { read, write, pending: () => !!pending };
  }

  return { get, set, subscribe, usage, flush, onFlush, editor };

})();
