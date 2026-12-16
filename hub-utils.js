/**
 * hub-utils.js — Shared utilities for Thinking Hub
 * Load before hub-links.js and hub-search.js.
 */

const HubUtils = (() => {

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Trap Tab / Shift+Tab focus within a modal element (P87 D2).
  // Returns an untrap() function; call it when the modal closes.
  function trapFocus(modalEl) {
    if (!modalEl) return () => {};
    const SEL = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    function onKey(e) {
      if (e.key !== 'Tab') return;
      const nodes = [...modalEl.querySelectorAll(SEL)]
        .filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
    modalEl.addEventListener('keydown', onKey);
    return () => modalEl.removeEventListener('keydown', onKey);
  }

  // ── Timestamp convention (P90) ─────────────────────────────────────────
  // Standard record lifecycle stamps used across every data tool so future
  // "outdated / busy / stale" insights have a consistent base to read.
  //   createdAt  — set ONCE when a record is first created (never overwritten,
  //                never fabricated for pre-existing records → blank = unknown)
  //   updatedAt  — bumped on every meaningful edit
  //   archivedAt — set when a record is archived, cleared when un-archived
  const nowISO = () => new Date().toISOString();

  // Local (not UTC) "today" as YYYY-MM-DD. toISOString() is always UTC, which
  // silently reports yesterday's date for ~9 hours a day for a JST user —
  // use this wherever "today" means "the calendar day where I am right now".
  function todayLocal() {
    return localYmd(new Date());
  }

  // Local calendar day of a Date as YYYY-MM-DD. Use instead of
  // d.toISOString().slice(0, 10), which gives the UTC day.
  function localYmd(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Local calendar day of a stored value. A full ISO timestamp
  // ("2026-09-29T22:37:32Z") is converted to the local day; a plain date
  // ("2026-09-30") is already a local day and is returned as-is.
  // Use instead of someTimestamp.slice(0, 10).
  function isoToLocalDay(v) {
    if (!v) return '';
    const s = String(v);
    if (s.length <= 10 || s.indexOf('T') < 0) return s.slice(0, 10);
    const d = new Date(s);
    return isNaN(d) ? s.slice(0, 10) : localYmd(d);
  }

  // Call on a brand-new record before pushing it into storage.
  function stampCreate(o) {
    if (o && !o.createdAt) o.createdAt = nowISO();
    return o;
  }
  // Call whenever a record is edited. Best-effort backfills createdAt if the
  // record predates the convention (so it isn't left with an update but no create).
  function stampUpdate(o) {
    if (!o) return o;
    const t = nowISO();
    o.updatedAt = t;
    if (!o.createdAt) o.createdAt = t;
    return o;
  }
  // Toggle archive state with a timestamp. Pass the desired archived boolean.
  function stampArchive(o, archived) {
    if (!o) return o;
    o.archived = !!archived;
    o.archivedAt = archived ? nowISO() : '';
    return o;
  }

  // Human "3w ago" / "just now" / "" (unknown) from an ISO string — for age badges.
  function relativeAge(iso) {
    if (!iso) return '';
    const then = new Date(iso).getTime();
    if (isNaN(then)) return '';
    const s = Math.max(0, (Date.now() - then) / 1000);
    if (s < 45) return 'just now';
    const m = s / 60; if (m < 45) return Math.round(m) + 'm ago';
    const h = m / 60; if (h < 24) return Math.round(h) + 'h ago';
    const d = h / 24; if (d < 7) return Math.round(d) + 'd ago';
    const w = d / 7; if (w < 5) return Math.round(w) + 'w ago';
    const mo = d / 30; if (mo < 12) return Math.round(mo) + 'mo ago';
    return Math.round(d / 365) + 'y ago';
  }
  // Days since an ISO timestamp (Infinity if unknown) — for staleness thresholds.
  function daysSince(iso) {
    if (!iso) return Infinity;
    const then = new Date(iso).getTime();
    if (isNaN(then)) return Infinity;
    return (Date.now() - then) / 86400000;
  }

  // ── AI Assistant visibility (user preference) ──────────────────────────────
  // Distinct from the deployment policy in enterprise-config.js: that one decides
  // whether AI may run at all, this one only decides whether its controls are in
  // the way. Stored in hub-settings-v1 so it needs no new storage key, and applied
  // here because hub-utils.js loads in every page — the shell and every tool.
  const SETTINGS_KEY = 'hub-settings-v1';

  function aiVisible() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return s.aiAssistantVisible !== false;   // default on; only an explicit false hides it
    } catch { return true; }
  }

  function applyAiVisibility() {
    try {
      document.documentElement.setAttribute('data-ai-hidden', aiVisible() ? 'false' : 'true');
    } catch {}
  }

  function setAiVisible(on) {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch {}
    s.aiAssistantVisible = !!on;
    try {
      if (typeof HubStorage !== 'undefined' && HubStorage.set) HubStorage.set(SETTINGS_KEY, s);
      else localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {}
    applyAiVisibility();
    return !!on;
  }

  applyAiVisibility();

  function preparedMove(reading, move) {
    const value = move?.prepared;
    const summary = typeof value?.summary === 'string' ? value.summary.trim().slice(0, 280) : '';
    const minutes = value?.minutes;
    const hasSource = Array.isArray(move?.citations) && move.citations.some(id =>
      /^https?:\/\//i.test(reading?.docs?.[id]?.url || ''));
    if (!summary || !Number.isInteger(minutes) || minutes < 1 || minutes > 120 || !hasSource) return null;
    const details = typeof value.details === 'string' ? value.details.trim().slice(0, 2000) : '';
    return { summary, minutes, details };
  }

  // Keep a single source item. Occurrences use calendar dates, never elapsed local hours.
  const occasions = {
    birthday: { icon: '🎂', color: '#f472b6', yearly: true },
    anniversary: { icon: '🎁', color: '#fb923c', yearly: true },
    memorial: { icon: '🤍', color: '#94a3b8', yearly: true },
    religious: { icon: '🌙', color: '#a78bfa' },
    holiday: { icon: '🎌', color: '#34d399' },
    family: { icon: '🏡', color: '#4ade80' },
    special: { icon: '🌷', color: '#f472b6' },
  };
  function occasionKind(item) {
    if (item?.type !== 'observance') return '';
    if (item.kind != null) return Object.hasOwn(occasions, item.kind) ? item.kind : '';
    // Earlier exports used these icons as their only category.
    return Object.keys(occasions).find(k => item.title?.trimStart().startsWith(occasions[k].icon)) || '';
  }
  function repeatsYearly(item) {
    const kind = occasionKind(item);
    return item.type === 'observance' && kind !== 'religious' &&
      (item.repeat === 'yearly' || (item.repeat == null && !!occasions[kind]?.yearly));
  }
  function scheduleOccurrences(items, from, through) {
    return items.flatMap(item => {
      if (!item) return [];
      const kind = occasionKind(item);
      const style = occasions[kind];
      const view = style ? { ...item, kind,
        title: item.title?.trimStart().startsWith(style.icon) ? item.title : style.icon + ' ' + (item.title || ''),
        color: item.kind == null && item.color === '#60a5fa' ? style.color : item.color || style.color } : item;
      if (!from || !through || !item.start || !repeatsYearly(item)) return [view];
      const span = Math.max(0, Date.parse(item.end || item.start) - Date.parse(item.start));
      if (!Number.isFinite(span)) return [view];
      const first = Math.max(+item.start.slice(0, 4), +from.slice(0, 4) - Math.ceil(span / 31536000000));
      const dates = [];
      for (let year = first; year <= +through.slice(0, 4); year++) {
        let start = String(year).padStart(4, '0') + item.start.slice(4);
        // Remember leap-day occasions on the last day of February.
        if (start.endsWith('-02-29') && new Date(start).getUTCDate() !== 29) start = year + '-02-28';
        const end = new Date(Date.parse(start) + span).toISOString().slice(0, 10);
        if (start <= through && end >= from) dates.push({ ...view, start, end });
      }
      return dates;
    });
  }

  function journalMemory(today = todayLocal()) {
    const entries = HubStorage.get('log-hub-v1')?.entries || {};
    const dates = Object.keys(entries).filter(day => day < today && !entries[day]?.archived &&
      typeof entries[day]?.text === 'string' && entries[day].text.trim()).sort().reverse();
    const date = dates.find(day => day.slice(5) === today.slice(5)) || dates[0];
    return date ? { date, text:entries[date].text.trim() } : null;
  }

  function postcard(from, lines) {
    const card = document.createElement('article');
    card.className = 'week-postcard';
    card.innerHTML = '<span aria-hidden="true">☀<br>⌂ ✿</span><strong></strong>';
    card.querySelector('strong').textContent = 'Week of ' + from;
    for (const text of lines) {
      const p = document.createElement('p');
      p.textContent = text;
      card.append(p);
    }
    return card;
  }

  // Older Learning builds wrote pending highlights into the history slot.
  // Save the queue before replacing that object with a vote array.
  function pendingIdeas() {
    const history = HubStorage.get('ideaswipe_history_v6');
    const queue = HubStorage.get('ideaswipe_pending_v1') || [];
    if (!Array.isArray(queue)) return null;
    if (Array.isArray(history?.ideas)) {
      for (const row of history.ideas) {
        if (row?.text && !queue.some(q => q.text === row.text)) queue.push(row);
      }
      if (!HubStorage.set('ideaswipe_pending_v1', queue) || !HubStorage.set('ideaswipe_history_v6', [])) return null;
    }
    return queue;
  }

  function decisionType(d) {
    if (d.type === 'question' || (d.type === 'tactical' && d.status === 'open')) return 'open';
    return ['note','risk','open'].includes(d.type) ? d.type : 'decision';
  }
  function decisionDraft(fields) {
    return stampUpdate({ id: 'dh-' + crypto.randomUUID(), type: 'decision', confidence: '',
      projectId: '', summary: '', reason: '', alternative: '', tags: '', outcome: null, ...fields });
  }

  return { decisionType, decisionDraft, pendingIdeas, postcard, journalMemory, occasions, occasionKind, repeatsYearly, scheduleOccurrences, esc, trapFocus, preparedMove, stampCreate, stampUpdate, stampArchive, relativeAge, daysSince, todayLocal, localYmd, isoToLocalDay,
           aiVisible, setAiVisible, applyAiVisibility };
})();
