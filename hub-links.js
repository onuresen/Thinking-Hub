/**
 * hub-links.js — Cross-tool linking for Thinking Hub
 *
 * Exposes a global `HubLinks` singleton. Load this file in any tool via:
 *   <script src="hub-storage.js"></script>
 *   <script src="hub-links.js"></script>
 *
 * Storage key: hub-links-v1
 * Link shape: { id, a: {tool, itemId, label}, b: {tool, itemId, label}, createdAt }
 */

// Fallback shim: keep working if hub-storage.js failed to load.
if (typeof window.HubStorage === 'undefined') {
  window.HubStorage = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
    subscribe: () => (() => { }),
  };
}

window.HubLinks = (() => {

  const STORAGE_KEY = 'hub-links-v1';

  const TOOL_NAMES = {
    'project-hub': 'Projects',
    'schedule': 'Schedule',
    'idea-swiper': 'Ideas',
    'decision-hub': 'Decisions',
    'meetings-hub': 'Meetings',
    'goals-hub': 'Goals',
    'risk-hub': 'Risks',
    'learning-hub': 'Learning Log',
    'stakeholder-hub': 'Stakeholders',
    'tool-portfolio': 'Tools',
    'tags-hub': 'Tags',
    'signals-hub': 'Signals',
  };

  let _currentTool = null;

  // ── Storage ────────────────────────────────────────────────────────────────

  function getAll() {
    return HubStorage.get(STORAGE_KEY) || [];
  }

  function _saveAll(links) {
    return HubStorage.set(STORAGE_KEY, links);
  }

  // 'leads-to' was merged into 'blocks' in Graph Hub's link-creation UI (they were already
  // treated identically by the graph engine's traversal logic) — migrate any links still
  // carrying the old value so 3 relationship types is consistent everywhere, not 3 for new
  // links and 4 for old ones. Idempotent: only writes if something actually needed changing.
  (function _migrateLegacyRelTypes() {
    const links = getAll();
    let changed = false;
    links.forEach(l => {
      if (l.relType === 'leads-to') { l.relType = 'blocks'; changed = true; }
    });
    if (changed) _saveAll(links);
  })();

  // Count each link once per endpoint, including self-links.
  function countsFor(toolId) {
    const counts = new Map();
    for (const { a, b } of getAll()) {
      if (a?.tool === toolId) counts.set(a.itemId, (counts.get(a.itemId) || 0) + 1);
      if (b?.tool === toolId && (a?.tool !== toolId || a.itemId !== b.itemId))
        counts.set(b.itemId, (counts.get(b.itemId) || 0) + 1);
    }
    return counts;
  }

  function getLinksFor(toolId, itemId) {
    return getAll().filter(l =>
      (l.a.tool === toolId && l.a.itemId === itemId) ||
      (l.b.tool === toolId && l.b.itemId === itemId)
    );
  }

  function addLink(a, b, opts) {
    opts = opts || {};
    const links = getAll();
    const dupe = links.some(l =>
      (l.a.tool === a.tool && l.a.itemId === a.itemId && l.b.tool === b.tool && l.b.itemId === b.itemId) ||
      (l.a.tool === b.tool && l.a.itemId === b.itemId && l.b.tool === a.tool && l.b.itemId === a.itemId)
    );
    if (dupe) return false;
    const link = { id: 'lk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), a, b, createdAt: new Date().toISOString() };
    if (opts.relType) link.relType = opts.relType;
    if (opts.note) link.note = opts.note;
    links.push(link);
    return _saveAll(links);
  }

  function removeLink(id) {
    _saveAll(getAll().filter(l => l.id !== id));
  }

  // ── Item resolver ──────────────────────────────────────────────────────────
  // Returns [{id, label, subtitle}] for all linkable items in a tool

  function resolveItems(toolId, search = false) {
    // Only the open search dialog needs these fields. Never persist the text.
    function extra(r, owner) {
      if (!search) return {};
      const archived = x => !!(x?.archived || x?.archivedAt || x?.status === 'archived');
      const app = r.application;
      const fields = [r.desc, r.description, r.notes, r.note, r.blockedReason, r.reason, r.reasoning,
        r.revisitWhen, r.summary, r.options, r.outcome, r.learning, r.text, r.agenda, r.desiredOutcome,
        r.author, r.keyInsight, app?.note];
      for (const group of [r.highlights, r.decisions, r.actionItems, app?.history, app?.reminders]) {
        if (Array.isArray(group)) for (const line of group) fields.push(line?.text || line);
      }
      return { archived: archived(r) || archived(owner), fields: fields.filter(x => typeof x === 'string' && x) };
    }
    try {
      if (search && toolId === 'capture-hub') {
        const data = HubStorage.get('capture-hub-v1') || {};
        return ['inbox','log'].flatMap(key => (data[key] || []).map(x => ({
          ...extra(x), id:x.id, label:x.text?.slice(0,60) || 'Capture', subtitle:key === 'log' ? 'History' : 'Inbox'
        })));
      }
      if (toolId === 'project-hub') {
        const data = HubStorage.get('project-hub-v1');
        if (!data) return [];
        const items = [];
        for (const p of (data.projects || [])) {
          items.push({ ...extra(p), id: p.id, label: p.name || '(untitled project)', subtitle: 'Project' });
          for (const t of (p.tasks || [])) {
            const application = search && !t.archived && !t.archivedAt && (t.application || /^applications$/i.test(p.name?.trim()));
            items.push({ ...extra(t, p), ...(application ? {view:'applications'} : {}), id: t.id || t.taskId, label: t.title || '(untitled)', subtitle: p.name });
          }
        }
        return items;
      }

      if (toolId === 'decision-hub') {
        const data = HubStorage.get('decision-hub-v1');
        if (!data) return [];
        return data.map(e => ({
          ...extra(e), id: e.id,
          label: e.title || '(untitled)',
          subtitle: e.type || 'decision'
        }));
      }

      if (toolId === 'idea-swiper') {
        const history = HubStorage.get('ideaswipe_history_v6');
        if (!history) return [];
        return history
          .filter(h => h.vote === 'like' || h.vote === 'super')
          .map(h => ({
            id: String(h.ts),
            label: (h.idea || '').slice(0, 60),
            subtitle: h.vote === 'super' ? '★ super' : '♥ like'
          }));
      }

      if (toolId === 'schedule') {
        const data = HubStorage.get('schedule-v1');
        if (!data) return [];
        return (data.items || []).map(i => ({
          ...extra(i), id: i.id,
          label: i.title || '(untitled)',
          subtitle: i.projectRef || i.type || 'item'
        }));
      }

      if (toolId === 'canvas-hub') {
        const raw = HubStorage.get('canvas-v1');
        if (!raw) return [];
        // Canvas supports multiple named boards (each board's own
        // {nodes, edges, panX, panY, zoom}); a pre-multi-board save is a
        // flat single-board shape — treat it as one unnamed board.
        const boards = Array.isArray(raw.boards) ? raw.boards : (raw.nodes ? [{ name: '', nodes: raw.nodes }] : []);
        const multi = boards.length > 1;
        const items = [];
        boards.forEach(b => {
          (b.nodes || [])
            .filter(n => n.text || (n.link && n.link.label))
            .forEach(n => {
              // strip HTML tags from rich-text node content
              const tmp = (n.text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
              const label = (n.link && n.link.label) || tmp.slice(0, 60) || '(canvas node)';
              items.push({ ...extra(n, b), id: n.id, label, subtitle: multi && b.name ? b.name : 'Canvas' });
            });
        });
        return items;
      }

      if (toolId === 'meetings-hub') {
        const data = HubStorage.get('meetings-hub-v1');
        if (!data) return [];
        const MT = { standup:'⚡', weekly:'📅', '1on1':'👥', planning:'🗺', kickoff:'🚀', decision:'⊕', retro:'⟲', review:'↺', custom:'▣' };
        return (data.meetings || []).flatMap(m => {
          const rows = [{ ...extra(m),
          id: m.id,
          label: m.title || '(untitled meeting)',
          subtitle: (MT[m.type] || '▣') + ' ' + (m.date || 'meeting')
          }];
          if (search && m.recurring) {
            const dates = new Set((m.occurrenceDates || []).map(o => o.date));
            for (const log of m.log || []) if (dates.has(log.date)) {
              rows.push({ ...extra(log, m), id:m.id, label:m.title || 'Meeting', subtitle:log.date, occurrenceDate:log.date });
            }
          }
          return rows;
        });
      }

      if (toolId === 'goals-hub') {
        const data = HubStorage.get('goals-hub-v1');
        if (!data) return [];
        const items = [];
        for (const q of (data.quarters || [])) {
          for (const obj of (q.objectives || [])) {
            items.push({ ...extra(obj, q), id: obj.id, label: obj.title || '(untitled objective)', subtitle: q.label || 'OKR' });
          }
        }
        return items;
      }

      if (toolId === 'risk-hub') {
        const data = HubStorage.get('risk-hub-v1');
        if (!data) return [];
        return (data.risks || []).map(r => ({
          ...extra(r), id: r.id,
          label: r.title || '(untitled risk)',
          subtitle: r.category || 'risk'
        }));
      }

      if (toolId === 'learning-hub') {
        const data = HubStorage.get('learning-hub-v1');
        if (!data) return [];
        const TI = { book: '📖', article: '📄', course: '🎓', video: '▶' };
        return (data.items || []).map(it => ({
          ...extra(it), id: it.id,
          label: it.title || '(untitled)',
          subtitle: (TI[it.type] || '◈') + ' ' + (it.type || 'learning')
        }));
      }

      if (toolId === 'stakeholder-hub') {
        const data = HubStorage.get('stakeholder-hub-v1');
        if (!data) return [];
        return (data.stakeholders || []).map(sh => ({
          ...extra(sh), id: sh.id,
          label: sh.name || '(unnamed)',
          subtitle: sh.role || 'stakeholder'
        }));
      }

      if (toolId === 'tool-portfolio') {
        const data = HubStorage.get('tool-portfolio-v1');
        if (!Array.isArray(data)) return [];
        const normCat = s => (s || '').trim() || 'OTHER';
        return data.map(t => ({
          ...extra(t), id: t.id,
          label: t.name || '(untitled)',
          subtitle: normCat(t.category)
        }));
      }

      if (toolId === 'journal-hub') {
        const data = HubStorage.get('log-hub-v1');
        if (!data || !data.entries) return [];
        return Object.keys(data.entries)
          .sort((a, b) => b.localeCompare(a))
          .slice(0, search ? undefined : 100)
          .map(date => {
            const e = data.entries[date] || {};
            const preview = (e.text || '').slice(0, 50) || '(no entry)';
            return { ...extra(e), id: date, label: date, subtitle: preview };
          });
      }

      if (toolId === 'focus-hub') {
        const data = HubStorage.get('focus-hub-v1');
        if (!data || !Array.isArray(data.sessions)) return [];
        return data.sessions.slice(-100).reverse().map(s => {
          const mins = s.elapsedSec ? Math.floor(s.elapsedSec / 60) : (s.durationMin || 0);
          return {
            id: s.id,
            label: s.taskTitle || '(no task)',
            subtitle: `${mins}m${s.completed ? ' ✓' : ''}`
          };
        });
      }

      if (toolId === 'signals-hub') {
        // Onur's own signals (P177): observations he watches, not tasks.
        const data = HubStorage.get('signals-hub-v1');
        if (!data || !Array.isArray(data.signals)) return [];
        return data.signals.map(s => ({ ...extra(s), id: s.id, label: s.title || '(untitled signal)', subtitle: 'Signal · ' + (s.state || 'watching') }));
      }

      if (toolId === 'tags-hub') {
        // Prefer HubTags.scanUsage() when loaded — includes tags already in
        // use but not yet in the registry (e.g. graph nodes for them exist
        // before they've been ensure()'d). Falls back to the registry alone
        // for tools that don't load hub-tags.js.
        if (typeof HubTags !== 'undefined') {
          return HubTags.scanUsage().map(u => ({ id: u.name, label: u.name, subtitle: 'Tag' }));
        }
        const data = HubStorage.get('hub-tags-v1');
        if (!data || !Array.isArray(data.tags)) return [];
        return data.tags.map(t => ({
          id: t.name,
          label: t.name,
          subtitle: 'Tag'
        }));
      }
    } catch { }
    return [];
  }

  // ── Canvas placements (P134) ───────────────────────────────────────────────
  // Which Canvas boards hold a card linked to this item? Returns
  // [{boardId, boardName, nodeId}], one entry per card.

  function canvasPlacements(toolId, itemId) {
    const out = [];
    try {
      const raw = HubStorage.get('canvas-v1');
      if (!raw) return out;
      const boards = Array.isArray(raw.boards) ? raw.boards
        : [{ id: 'legacy', name: 'Canvas', nodes: raw.nodes || [] }];
      boards.forEach(b => (b.nodes || []).forEach(n => {
        if (n && n.link && n.link.tool === toolId && n.link.id === itemId) {
          out.push({ boardId: b.id, boardName: b.name || 'Canvas', nodeId: n.id });
        }
      }));
    } catch { }
    return out;
  }

  // Small "On boards: A · B" row. Click a board to open that card on the
  // Canvas. Returns null when the item is on no board. More than two boards
  // fold into one "▦ On N boards" chip, so a busy project keeps its space
  // for tasks (P172).
  const BOARDS_INLINE_MAX = 2;

  function canvasPlacementsEl(toolId, itemId) {
    const seen = new Set();
    const list = canvasPlacements(toolId, itemId).filter(p => !seen.has(p.boardId) && seen.add(p.boardId));
    if (!list.length) return null;
    const chips = list.map(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hl-board-chip';
      btn.textContent = '▦ ' + p.boardName;
      btn.title = 'Open this card on the Canvas';
      btn.onclick = e => { e.stopPropagation(); navigateTo('canvas-hub', p.nodeId); };
      return btn;
    });
    if (list.length > BOARDS_INLINE_MAX) {
      const fold = document.createElement('details');
      fold.className = 'hl-boards-fold';
      const sum = document.createElement('summary');
      sum.className = 'hl-board-chip';
      sum.textContent = `▦ On ${list.length} boards`;
      sum.title = list.map(p => p.boardName).join('\n');
      fold.appendChild(sum);
      const row = document.createElement('div');
      row.className = 'hl-boards';
      chips.forEach(c => row.appendChild(c));
      fold.appendChild(row);
      return fold;
    }
    const wrap = document.createElement('div');
    wrap.className = 'hl-boards';
    const lbl = document.createElement('span');
    lbl.className = 'hl-boards-label';
    lbl.textContent = 'On boards:';
    wrap.appendChild(lbl);
    chips.forEach(c => wrap.appendChild(c));
    return wrap;
  }

  // ── Navigation (postMessage to hub parent) ─────────────────────────────────

  function navigateTo(toolId, itemId) {
    try {
      window.parent.postMessage({ type: 'hub-navigate', tool: toolId, itemId }, window.location.origin || '*');
    } catch { }
  }

  // ── Utilities ──────────────────────────────────────────────────────────────

  const _esc = typeof HubUtils !== 'undefined' ? HubUtils.esc
    : s => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ── CSS injection ──────────────────────────────────────────────────────────

  function _injectStyles() {
    if (document.getElementById('hl-styles')) return;
    const style = document.createElement('style');
    style.id = 'hl-styles';
    style.textContent = `
      .hl-boards {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        margin-top: 6px;
        font-size: 11px;
      }
      .hl-boards-label { color: var(--text3); }
      .hl-board-chip {
        background: var(--surface2);
        border: 1px solid var(--border2);
        color: var(--text2);
        border-radius: var(--r-sm);
        padding: 1px 7px;
        font-size: 11px;
        font-family: var(--font-body);
        cursor: pointer;
      }
      .hl-board-chip:hover { border-color: var(--accent); color: var(--text); }
      .hl-boards-fold { margin-top: 6px; font-size: 11px; }
      .hl-boards-fold > summary { display: inline-block; list-style: none; }
      .hl-boards-fold > summary::-webkit-details-marker { display: none; }
      .hl-boards-fold > summary::after { content: ' ▾'; color: var(--text3); }
      .hl-boards-fold[open] > summary::after { content: ' ▴'; }
      .hl-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: none;
        background: transparent;
        color: var(--text3, #6d6c78);
        cursor: pointer;
        border-radius: 5px;
        font-size: 12px;
        transition: background 0.12s, color 0.12s;
        flex-shrink: 0;
        opacity: 0;
        transition: opacity 0.12s, background 0.12s, color 0.12s;
      }
      .hl-btn:hover {
        background: var(--accent-dim);
        color: var(--accent);
      }

      /* Show link button on parent hover */
      .task-item:hover .hl-btn,
      .card:hover .hl-btn,
      .item:hover .hl-btn,
      .hist-item:hover .hl-btn {
        opacity: 1;
      }

      .hl-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        background: var(--accent-dim);
        color: var(--accent);
        border-radius: 999px;
        padding: 2px 7px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        border: 1px solid var(--accent-glow);
        transition: background 0.12s;
        flex-shrink: 0;
        line-height: 1.4;
      }
      .hl-badge:hover { background: var(--accent-glow); }

      /* ── Link picker modal ──────────────────────────────── */
      #hl-modal-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.6);
        z-index: 9000;
        align-items: center;
        justify-content: center;
      }
      #hl-modal-overlay.open { display: flex; }

      #hl-modal {
        background: #1a1a1f;
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 14px;
        width: 480px;
        max-width: 92vw;
        max-height: 70vh;
        display: flex;
        flex-direction: column;
        box-shadow: 0 20px 60px rgba(0,0,0,0.65);
      }

      .hl-modal-hdr {
        padding: 16px 18px 12px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
      }
      .hl-modal-title {
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: 14px;
        color: #f0efe8;
      }
      .hl-modal-close {
        background: none;
        border: none;
        color: #6d6c78;
        cursor: pointer;
        font-size: 18px;
        line-height: 1;
        padding: 2px 6px;
        border-radius: 6px;
      }
      .hl-modal-close:hover { color: #f0efe8; background: rgba(255,255,255,0.07); }

      .hl-tool-tabs {
        display: flex;
        gap: 4px;
        padding: 10px 14px 10px;
        overflow-x: auto;
        flex-shrink: 0;
        scroll-behavior: smooth;
        scrollbar-width: thin;
        scrollbar-color: rgba(255,255,255,0.25) transparent;
      }
      .hl-tool-tabs::-webkit-scrollbar { height: 5px; }
      .hl-tool-tabs::-webkit-scrollbar-track { background: transparent; }
      .hl-tool-tabs::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.25);
        border-radius: 3px;
      }
      .hl-tool-tabs::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.4); }
      .hl-tool-tab {
        border: 1px solid rgba(255,255,255,0.1);
        background: transparent;
        color: #9998a0;
        border-radius: 6px;
        padding: 5px 11px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.1s, color 0.1s, border-color 0.1s;
        font-family: inherit;
      }
      .hl-tool-tab:hover { background: rgba(255,255,255,0.06); color: #f0efe8; }
      .hl-tool-tab.active {
        background: var(--accent-dim);
        color: var(--accent);
        border-color: var(--accent-glow);
      }

      .hl-items-list {
        flex: 1;
        overflow-y: auto;
        padding: 8px 14px 14px;
        min-height: 0;
      }
      .hl-item-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        cursor: pointer;
        border: 1px solid transparent;
        transition: background 0.1s, border-color 0.1s;
        margin-top: 2px;
      }
      .hl-item-row:hover { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.08); }
      .hl-item-row.selected {
        background: var(--accent-dim);
        border-color: var(--accent-glow);
      }
      .hl-item-row.hl-already-linked { opacity: 0.45; cursor: default; }
      .hl-item-label {
        font-size: 13px;
        color: #f0efe8;
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hl-item-sub {
        font-size: 11px;
        color: #6d6c78;
        flex-shrink: 0;
        font-family: 'JetBrains Mono', 'DM Mono', monospace;
      }
      .hl-empty {
        text-align: center;
        color: #6d6c78;
        padding: 28px 14px;
        font-size: 13px;
        line-height: 1.6;
      }

      .hl-modal-footer {
        padding: 12px 18px;
        border-top: 1px solid rgba(255,255,255,0.08);
        display: flex;
        align-items: center;
        gap: 10px;
        flex-shrink: 0;
      }
      .hl-selected-hint {
        font-size: 12px;
        color: #6d6c78;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hl-btn-cancel {
        padding: 7px 14px;
        background: transparent;
        color: #9998a0;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 8px;
        font-size: 13px;
        cursor: pointer;
        flex-shrink: 0;
        font-family: inherit;
        transition: color 0.1s, border-color 0.1s;
      }
      .hl-btn-cancel:hover { color: #f0efe8; border-color: rgba(255,255,255,0.2); }
      .hl-btn-confirm {
        padding: 7px 16px;
        background: var(--accent);
        color: #111;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        flex-shrink: 0;
        font-family: inherit;
        transition: opacity 0.1s;
      }
      .hl-btn-confirm:disabled { opacity: 0.35; cursor: default; }
      .hl-btn-confirm:not(:disabled):hover { opacity: 0.85; }

      /* ── Links popover ──────────────────────────────── */
      #hl-popover {
        position: fixed;
        background: #1a1a1f;
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 10px;
        padding: 6px;
        min-width: 230px;
        max-width: 300px;
        z-index: 8500;
        box-shadow: 0 8px 30px rgba(0,0,0,0.55);
      }
      .hl-pop-title {
        font-size: 9px;
        letter-spacing: 1.8px;
        text-transform: uppercase;
        color: #6d6c78;
        padding: 4px 8px 8px;
        font-family: 'JetBrains Mono', 'DM Mono', monospace;
      }
      .hl-link-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
        transition: background 0.1s;
      }
      .hl-link-row:hover { background: rgba(255,255,255,0.06); }
      .hl-link-tool {
        font-size: 10px;
        color: var(--accent);
        flex-shrink: 0;
        font-family: 'JetBrains Mono', 'DM Mono', monospace;
        max-width: 80px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hl-link-label {
        font-size: 12px;
        color: #f0efe8;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hl-link-del {
        background: none;
        border: none;
        color: #55545c;
        cursor: pointer;
        font-size: 13px;
        padding: 0 3px;
        line-height: 1;
        flex-shrink: 0;
        transition: color 0.1s;
      }
      .hl-link-del:hover { color: #e8455a; }
    `;
    document.head.appendChild(style);
  }

  // ── Modal injection ────────────────────────────────────────────────────────

  function _injectModal() {
    if (document.getElementById('hl-modal-overlay')) return;
    const div = document.createElement('div');
    div.id = 'hl-modal-overlay';
    div.innerHTML = `
      <div id="hl-modal">
        <div class="hl-modal-hdr">
          <span class="hl-modal-title">Link to another tool</span>
          <button class="hl-modal-close" id="hl-modal-close-btn">✕</button>
        </div>
        <div class="hl-tool-tabs" id="hl-tool-tabs"></div>
        <div class="hl-items-list" id="hl-items-list"></div>
        <div class="hl-modal-footer">
          <span class="hl-selected-hint" id="hl-selected-hint">Select an item above</span>
          <button class="hl-btn-cancel" id="hl-btn-cancel">Cancel</button>
          <button class="hl-btn-confirm" id="hl-btn-confirm" disabled>Link</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);

    div.addEventListener('click', e => { if (e.target === div) _closePickerModal(); });
    document.getElementById('hl-modal-close-btn').onclick = _closePickerModal;
    document.getElementById('hl-btn-cancel').onclick = _closePickerModal;
    document.getElementById('hl-btn-confirm').onclick = _confirmLink;

    // Allow a normal mouse wheel (vertical scroll) to scroll the tool tabs
    // horizontally, since the tab strip has no vertical overflow of its own.
    const tabsEl = document.getElementById('hl-tool-tabs');
    tabsEl.addEventListener('wheel', e => {
      if (e.deltaY !== 0 && tabsEl.scrollWidth > tabsEl.clientWidth) {
        e.preventDefault();
        tabsEl.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  // ── Modal state ────────────────────────────────────────────────────────────

  let _modalCtx = null;       // { fromTool, fromItemId, fromLabel }
  let _selectedTarget = null; // { tool, itemId, label }

  function openModal(fromTool, fromItemId, fromLabel) {
    _modalCtx = { fromTool, fromItemId, fromLabel };
    _selectedTarget = null;

    const tabs = document.getElementById('hl-tool-tabs');
    tabs.innerHTML = '';
    const otherTools = Object.keys(TOOL_NAMES).filter(t => t !== fromTool);
    otherTools.forEach(toolId => {
      const btn = document.createElement('button');
      btn.className = 'hl-tool-tab';
      btn.textContent = TOOL_NAMES[toolId];
      btn.dataset.tool = toolId;
      btn.onclick = () => _selectTab(toolId);
      tabs.appendChild(btn);
    });

    document.getElementById('hl-btn-confirm').disabled = true;
    document.getElementById('hl-selected-hint').textContent = 'Select an item above';
    const overlay = document.getElementById('hl-modal-overlay');
    overlay.classList.add('open');
    if (_hlUntrap) _hlUntrap();
    _hlUntrap = (typeof HubUtils !== 'undefined' && HubUtils.trapFocus) ? HubUtils.trapFocus(overlay) : null;

    if (otherTools.length > 0) _selectTab(otherTools[0]);
  }
  let _hlUntrap = null;

  function _selectTab(toolId) {
    _selectedTarget = null;
    document.getElementById('hl-btn-confirm').disabled = true;
    document.getElementById('hl-selected-hint').textContent = 'Select an item above';

    document.querySelectorAll('.hl-tool-tab').forEach(t => {
      const active = t.dataset.tool === toolId;
      t.classList.toggle('active', active);
      if (active) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });

    const items = resolveItems(toolId);
    const list = document.getElementById('hl-items-list');

    if (!items.length) {
      list.innerHTML = `<div class="hl-empty">No items in <b>${_esc(TOOL_NAMES[toolId])}</b> yet.<br>Add some items there first.</div>`;
      return;
    }

    const alreadyLinkedIds = _modalCtx
      ? getLinksFor(_modalCtx.fromTool, _modalCtx.fromItemId).map(l =>
        l.a.tool === toolId ? l.a.itemId : l.b.tool === toolId ? l.b.itemId : null
      ).filter(Boolean)
      : [];

    list.innerHTML = '';
    items.forEach(item => {
      const already = alreadyLinkedIds.includes(item.id);
      const row = document.createElement('div');
      row.className = 'hl-item-row' + (already ? ' hl-already-linked' : '');
      row.innerHTML = `
        <span class="hl-item-label">${_esc(item.label)}</span>
        <span class="hl-item-sub">${_esc(item.subtitle || '')}${already ? ' · linked' : ''}</span>
      `;
      if (!already) {
        row.onclick = () => {
          document.querySelectorAll('.hl-item-row').forEach(r => r.classList.remove('selected'));
          row.classList.add('selected');
          _selectedTarget = { tool: toolId, itemId: item.id, label: item.label };
          document.getElementById('hl-btn-confirm').disabled = false;
          document.getElementById('hl-selected-hint').textContent = '→ ' + item.label;
        };
      }
      list.appendChild(row);
    });
  }

  function _confirmLink() {
    if (!_modalCtx || !_selectedTarget) return;
    addLink(
      { tool: _modalCtx.fromTool, itemId: _modalCtx.fromItemId, label: _modalCtx.fromLabel },
      _selectedTarget
    );
    _closePickerModal();
    if (typeof window.__hl_onLinkChange === 'function') window.__hl_onLinkChange();
  }

  function _closePickerModal() {
    const overlay = document.getElementById('hl-modal-overlay');
    if (overlay) overlay.classList.remove('open');
    if (_hlUntrap) { _hlUntrap(); _hlUntrap = null; }
    _modalCtx = null;
    _selectedTarget = null;
  }

  // ── Popover ────────────────────────────────────────────────────────────────

  function _removePopover() {
    const existing = document.getElementById('hl-popover');
    if (existing) existing.remove();
  }

  function showLinksPopover(toolId, itemId, anchorEl) {
    _removePopover();
    const links = getLinksFor(toolId, itemId);
    if (!links.length) return;

    const pop = document.createElement('div');
    pop.id = 'hl-popover';
    pop.innerHTML = `<div class="hl-pop-title">Linked items</div>`;

    links.forEach(link => {
      const other = (link.a.tool === toolId && link.a.itemId === itemId) ? link.b : link.a;
      const row = document.createElement('div');
      row.className = 'hl-link-row';
      row.innerHTML = `
        <span class="hl-link-tool">${_esc(TOOL_NAMES[other.tool] || other.tool)}</span>
        <span class="hl-link-label">${_esc(other.label)}</span>
        <button class="hl-link-del" title="Remove link">✕</button>
      `;
      const delBtn = row.querySelector('.hl-link-del');
      delBtn.onclick = e => {
        e.stopPropagation();
        removeLink(link.id);
        _removePopover();
        if (typeof window.__hl_onLinkChange === 'function') window.__hl_onLinkChange();
      };
      row.onclick = e => {
        if (e.target === delBtn) return;
        _removePopover();
        navigateTo(other.tool, other.itemId);
      };
      pop.appendChild(row);
    });

    document.body.appendChild(pop);

    const rect = anchorEl.getBoundingClientRect();
    const popW = 250;
    let left = rect.left;
    if (left + popW > window.innerWidth - 8) left = window.innerWidth - popW - 8;
    pop.style.top = (rect.bottom + 6) + 'px';
    pop.style.left = Math.max(8, left) + 'px';

    setTimeout(() => {
      document.addEventListener('click', _removePopover, { once: true });
    }, 0);
  }

  // ── Highlight ──────────────────────────────────────────────────────────────

  function _highlightItem(itemId) {
    const el = document.querySelector(`[data-id="${itemId}"], [data-task-id="${itemId}"], [data-ts="${itemId}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const prev = el.style.transition;
    el.style.transition = 'box-shadow 0.25s';
    el.style.boxShadow = '0 0 0 2px var(--accent), 0 0 16px var(--accent-glow)';
    setTimeout(() => {
      el.style.boxShadow = '';
      el.style.transition = prev;
    }, 2200);
  }

  // ── Init ───────────────────────────────────────────────────────────────────

  function init(toolId) {
    _currentTool = toolId;
    _injectStyles();
    _injectModal();
    window.addEventListener('message', e => {
      if (e.data && e.data.type === 'hub-highlight' && e.data.itemId) {
        _highlightItem(e.data.itemId);
      }
    });
  }

  // ── Suggested links (P138) ─────────────────────────────────────────────────
  // An item that names a project, but isn't linked to it and doesn't belong
  // to it, is suggested as a "relates" link. Nothing is linked until accepted.
  // Single-word names match case-sensitively ("ONES", "CDI") so ordinary words
  // don't fire; multi-word names ignore case. "CDI (Construction Decision
  // Intelligence)" matches either part.

  const SUGGEST_IGNORE_KEY = 'linkSuggestIgnored';   // inside hub-settings-v1

  function _nameMatchers(name) {
    const full = String(name || '').trim();
    const before = full.replace(/\s*\(.*\)\s*/, '').trim();
    const inside = (full.match(/\(([^)]+)\)/) || [])[1];
    const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return [...new Set([full, before, inside].filter(Boolean).map(t => t.trim()))]
      .filter(t => /[^\x00-\x7f]/.test(t) ? t.length >= 2 : t.length >= 3)
      .map(t => ({ t, re: new RegExp('(^|[^A-Za-z0-9])' + esc(t) + '($|[^A-Za-z0-9])', /\s/.test(t) ? 'i' : '') }));
  }

  function _suggestIgnored() {
    const st = HubStorage.get('hub-settings-v1') || {};
    return (st[SUGGEST_IGNORE_KEY] && typeof st[SUGGEST_IGNORE_KEY] === 'object') ? st[SUGGEST_IGNORE_KEY] : {};
  }

  function suggestLinks() {
    const ph = HubStorage.get('project-hub-v1') || {};
    const projects = (Array.isArray(ph.projects) ? ph.projects : []).filter(p => p && p.id && !p.archived);
    const matchers = projects.map(p => ({ p, ms: _nameMatchers(p.name) })).filter(x => x.ms.length);
    const linked = new Set();
    getAll().forEach(l => {
      linked.add(l.a.tool + ':' + l.a.itemId + '>' + l.b.itemId);
      linked.add(l.b.tool + ':' + l.b.itemId + '>' + l.a.itemId);
    });
    const ignored = _suggestIgnored();
    const arr = v => (Array.isArray(v) ? v : []);
    const items = [];
    arr(HubStorage.get('decision-hub-v1')).filter(d => d && !d.archived).forEach(d =>
      items.push({ tool: 'decision-hub', id: d.id, label: d.title || '(untitled decision)', text: [d.title, d.summary].join(' '), own: d.projectId }));
    const mh = HubStorage.get('meetings-hub-v1') || {};
    arr(mh.meetings).filter(m => m && !m.archived).forEach(m =>
      items.push({ tool: 'meetings-hub', id: m.id, label: m.title || '(untitled meeting)', text: [m.title, m.agenda, m.desiredOutcome].join(' '), own: m.projectId }));
    arr((HubStorage.get('risk-hub-v1') || {}).risks).filter(r => r && !r.archived).forEach(r =>
      items.push({ tool: 'risk-hub', id: r.id, label: r.title || '(untitled risk)', text: r.title, own: r.projectId }));
    arr((HubStorage.get('learning-hub-v1') || {}).items).filter(r => r && !r.archived).forEach(r =>
      items.push({ tool: 'learning-hub', id: r.id, label: r.title || '(untitled)', text: r.title }));
    projects.forEach(p => arr(p.tasks).filter(t => t && !t.archived).forEach(t =>
      items.push({ tool: 'project-hub', id: t.id || t.taskId, label: t.title || '(untitled task)', text: t.title, own: p.id })));

    const out = [];
    items.forEach(it => {
      if (!it.id) return;
      matchers.forEach(({ p, ms }) => {
        if (p.id === it.own || p.id === it.id) return;
        if (linked.has(it.tool + ':' + it.id + '>' + p.id)) return;
        const key = it.tool + ':' + it.id + '>' + p.id;
        if (ignored[key]) return;
        const hit = ms.find(m => m.re.test(it.text || ''));
        if (!hit) return;
        out.push({
          key, match: hit.t,
          from: { tool: it.tool, itemId: it.id, label: it.label },
          to: { tool: 'project-hub', itemId: p.id, label: p.name },
        });
      });
    });
    return out.slice(0, 300);
  }

  function acceptSuggestion(s) {
    return addLink(s.from, s.to, { relType: 'relates' });
  }

  function ignoreSuggestion(s) {
    const st = HubStorage.get('hub-settings-v1') || {};
    const ig = { ..._suggestIgnored(), [s.key]: new Date().toISOString() };
    HubStorage.set('hub-settings-v1', { ...st, [SUGGEST_IGNORE_KEY]: ig });
  }

  // One location per tool in this tab. Resolve labels from current records.
  function locations() {
    try {
      const recent = JSON.parse(sessionStorage.getItem('hub-resume-v1') || '[]');
      const schedule = JSON.parse(sessionStorage.getItem('schedule-position-v1') || 'null');
      if (schedule?.view && schedule.at > Date.now() - 7200000) {
        recent.push({ tool:'schedule', at:schedule.at, calendar:schedule.view });
      }
      return recent.filter(r => r.at > Date.now() - 86400000).sort((a,b) => b.at - a.at);
    } catch { return []; }
  }
  function resumeOptions() {
    const options = [];
    const live = x => x && !x.archived && !x.archivedAt && x.status !== 'archived';
    for (const r of locations()) {
      const { tool, itemId, occurrenceDate, calendar } = r;
      const match = x => x.id === itemId && live(x);
      let label, target = { itemId };
      if (tool === 'schedule' && calendar) {
        label = calendar.activeView === 'timeline' ? 'Timeline' : calendar.calWeekMode
          ? 'Week of ' + calendar.calWeekStart : 'Calendar · ' + calendar.calYear + '/' + (calendar.calMonth + 1);
        target = null; // Schedule restores its own scroll and date.
      } else if (tool === 'project-hub') {
        for (const p of HubStorage.get('project-hub-v1')?.projects || []) {
          const task = live(p) && p.tasks?.find(match);
          if (task && (task.application || /^applications$/i.test(p.name?.trim()))) label = 'Application · ' + task.title;
        }
        target.view = 'applications';
      } else if (tool === 'canvas-hub') {
        const board = HubStorage.get('canvas-v1')?.boards?.find(match);
        if (board) {
          label = 'Board · ' + board.name;
          target = { itemId, view:'board', panX:r.panX, panY:r.panY, zoom:r.zoom };
        }
      } else if (tool === 'meetings-hub') {
        const m = HubStorage.get('meetings-hub-v1')?.meetings?.find(match);
        if (m && (!m.recurring || m.occurrenceDates?.some(o => o.date === occurrenceDate))) {
          label = (occurrenceDate || m.date || 'Meeting') + ' · ' + m.title;
          target.occurrenceDate = occurrenceDate;
        }
      } else if (tool === 'learning-hub' || tool === 'decision-hub') {
        const raw = HubStorage.get(tool + '-v1');
        const item = (raw?.items || raw)?.find?.(match);
        if (item) label = (tool === 'learning-hub' ? 'Reading' : 'Decision') + ' · ' + item.title;
      }
      if (label) options.push({label,tool,target});
    }
    return options;
  }

  function remember(tool, itemId, detail = {}) {
    if (!itemId) return;
    try {
      const recent = locations().filter(r => r.tool !== tool && r.tool !== 'schedule');
      recent.unshift({ tool, itemId, ...detail, at:Date.now() });
      sessionStorage.setItem('hub-resume-v1', JSON.stringify(recent.slice(0,5)));
    } catch {}
  }

  // Context is a suggestion, never an automatic assignment.
  function recentProject() {
    const session = HubStorage.get('hub-session-v1');
    if (session?.lastProjectAt && Date.now() - session.lastProjectAt > 7 * 86400000) return null;
    const id = session?.lastProjectId;
    if (!id) return null;
    return HubStorage.get('project-hub-v1')?.projects?.find(p => p.id === id && p.name && !p._captureInbox &&
      !p.archived && !p.archivedAt && !/^(done|closed|completed|complete|cancelled|archived)$/i.test(p.status || ''));
  }

  function offerProject(button, select) {
    const project = recentProject();
    if (!project || select.value || !Array.from(select.options).some(o => o.value === project.id)) return;
    button.hidden = false;
    button.textContent = 'Use ' + project.name;
    button.onclick = () => {
      select.value = project.id;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      button.hidden = true;
    };
    select.addEventListener('change', () => { button.hidden = !!select.value; });
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return {
    init,
    getAll,
    getLinksFor, countsFor, remember, locations, resumeOptions, recentProject, offerProject,
    addLink,
    removeLink,
    resolveItems,
    navigateTo,
    canvasPlacements,
    canvasPlacementsEl,
    suggestLinks,
    acceptSuggestion,
    ignoreSuggestion,
    openModal,
    showLinksPopover
  };

})();
