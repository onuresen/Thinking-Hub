/**
 * hub-search.js — Unified Global Search for Thinking Hub
 * 
 * Includes the Cmd+K UI overlay and the cross-tool search logic.
 */

window.HubSearch = (() => {

  const TOOLS = [
    'project-hub', 'schedule', 'idea-swiper', 'decision-hub', 'canvas-hub',
    'meetings-hub', 'goals-hub', 'risk-hub', 'learning-hub', 'stakeholder-hub',
    'tags-hub', 'tool-portfolio', 'journal-hub', 'signals-hub', 'capture-hub'
  ];

  function isShortcut(e) {
    return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key?.toLowerCase() === 'k';
  }

  function init() {
    _injectStyles();
    _injectModal();
    
    document.addEventListener('keydown', e => {
      if (isShortcut(e)) {
        e.preventDefault();
        openSearch();
      }
      if (e.key === 'Escape' && _isOpen) {
        closeSearch();
      }
    });

  }

  let records;
  let _isOpen = false;
  let _selectedIndex = -1;
  let _results = [];

  let returnFocus, releaseTrap;
  function openSearch() {
    const input = document.getElementById('hub-search-input');
    if (_isOpen) return input.focus();
    const active = document.activeElement;
    const target = active?.id === 'app-frame' ? active.contentDocument?.activeElement : active;
    if (typeof window.flushActiveTool === 'function' && !window.flushActiveTool()) return;
    _isOpen = true;
    document.getElementById('hub-search-overlay').style.display = 'flex';
    returnFocus = target;
    releaseTrap = HubUtils.trapFocus(document.getElementById('hub-search-modal'));
    records = null;
    document.getElementById('hub-search-scope').value = 'active';
    input.value = '';
    input.focus();
    renderResults('');
  }

  function closeSearch() {
    if (!_isOpen) return;
    releaseTrap?.();
    records = null;
    _isOpen = false;
    document.getElementById('hub-search-overlay').style.display = 'none';
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }

  function doSearch(query) {
    if (!query || !query.trim()) return [];
    const q = query.trim().toLowerCase();
    const scope = _isOpen ? document.getElementById('hub-search-scope').value : 'active';
    if (!_isOpen) records = null;
    const results = [];
    records ||= TOOLS.flatMap(tool => HubLinks.resolveItems(tool, true).map(item => ({ tool, ...item })));
    for (const item of records) {
      if (scope !== 'all' && !!item.archived !== (scope === 'archived')) continue;
      const includes = x => String(x || '').toLowerCase().includes(q);
      const field = item.fields?.find(includes);
      if (!field && !includes(item.subtitle) && (item.occurrenceDate || !includes(item.label))) continue;
      let subtitle = (item.archived ? 'Archived · ' : '') + (item.subtitle || '');
      if (field) {
        const pos = field.toLowerCase().indexOf(q);
        const start = Math.max(0, pos - 36), end = pos + q.length + 64;
        subtitle += ' · ' + (start ? '…' : '') + field.slice(start,end).replace(/\s+/g,' ') + (end < field.length ? '…' : '');
      }
      const { tool, id, label, occurrenceDate, view } = item;
      results.push({ tool, id, label, subtitle, occurrenceDate, view });
    }
    if (!_isOpen) records = null;
    return results;
  }

  // Quick actions: `task: …`, `capture: …`, `log: …`, `decide: …`, or bare `focus`.
  // Parsed first and shown as a distinct row above search results.
  function parseAction(query) {
    const q = (query || '').trim();
    const m = q.match(/^(task|capture|decide|log)\s*:\s*(.+)$/i);
    if (m) return { type: m[1].toLowerCase(), text: m[2].trim() };
    if (/^focus\s*:?\s*$/i.test(q)) return { type: 'focus', text: '' };
    return null;
  }

  function _actionMeta(a) {
    const t = _esc(a.text);
    switch (a.type) {
      case 'task': return { icon: '✓', label: `Capture task: “${t}”`, sub: '→ Capture' };
      case 'capture': return { icon: '⊕', label: `Capture: “${t}”`, sub: '→ Capture' };
      case 'decide': return { icon: '⊖', label: `Log decision: “${t}”`, sub: '→ Decisions' };
      case 'log': return { icon: '📓', label: `Today's journal: “${t}”`, sub: '→ Daily Log' };
      case 'focus': return { icon: '◷', label: 'Open Journal', sub: '→ Journal' };
      default: return { icon: '›', label: t, sub: '' };
    }
  }

  function renderResults(query) {
    const action = parseAction(query);
    const searchResults = doSearch(query);
    _results = action ? [{ _isAction: true, ...action }, ...searchResults] : searchResults;

    const list = document.getElementById('hub-search-list');
    list.innerHTML = '';
    _selectedIndex = _results.length > 0 ? 0 : -1;

    if (!_results.length) {
      list.innerHTML = !query
        ? '<div class="hs-empty">Type to search — or run a quick action:<br><b>task:</b> …&nbsp;&nbsp;<b>capture:</b> …&nbsp;&nbsp;<b>log:</b> …&nbsp;&nbsp;<b>decide:</b> …&nbsp;&nbsp;<b>focus</b></div>'
        : '<div class="hs-empty">No results found for "' + _esc(query) + '"</div>';
      return;
    }

    let globalIndex = 0;

    // Action row first (distinct style)
    if (_results[0] && _results[0]._isAction) {
      const meta = _actionMeta(_results[0]);
      const row = document.createElement('div');
      row.className = 'hs-row hs-action-row selected';
      row.dataset.index = globalIndex;
      row.innerHTML = `
        <div class="hs-row-label"><span class="hs-action-icon">${meta.icon}</span> ${meta.label}</div>
        <div class="hs-row-sub">${_esc(meta.sub)}</div>
      `;
      const idx = globalIndex;
      row.onmouseover = () => setSelection(idx);
      row.onclick = () => selectItem(idx);
      list.appendChild(row);
      globalIndex++;
    }

    // Group the search results by tool (same TOOLS order as doSearch → index-aligned)
    const groups = {};
    _results.forEach(r => {
      if (r._isAction) return;
      if (!groups[r.tool]) groups[r.tool] = [];
      groups[r.tool].push(r);
    });

    for (const tool of TOOLS) {
      if (!groups[tool]) continue;

      const groupHeader = document.createElement('div');
      groupHeader.className = 'hs-group-header';
      const appInfo = (typeof APPS !== 'undefined' ? APPS.find(a => a.id === tool) : null);
      groupHeader.textContent = appInfo ? `${appInfo.icon} ${appInfo.label}` : tool.replace('-', ' ').toUpperCase();
      list.appendChild(groupHeader);

      groups[tool].forEach(item => {
        const row = document.createElement('div');
        row.className = 'hs-row' + (globalIndex === 0 ? ' selected' : '');
        row.dataset.index = globalIndex;
        row.innerHTML = `
          <div class="hs-row-label">${_esc(item.label)}</div>
          <div class="hs-row-sub">${_esc(item.subtitle)}</div>
        `;

        const idx = globalIndex;
        row.onmouseover = () => setSelection(idx);
        row.onclick = () => selectItem(idx);

        list.appendChild(row);
        globalIndex++;
      });
    }
  }

  function setSelection(index) {
    _selectedIndex = index;
    const rows = document.querySelectorAll('.hs-row');
    rows.forEach(r => r.classList.remove('selected'));
    const selected = document.querySelector(`.hs-row[data-index="${index}"]`);
    if (selected) {
      selected.classList.add('selected');
      selected.scrollIntoView({ block: 'nearest' });
    }
  }

  function selectItem(index) {
    if (index < 0 || index >= _results.length) return;
    const item = _results[index];
    if (item._isAction) { executeAction(item); return; }
    closeSearch();
    const { tool, id:itemId, occurrenceDate, view } = item;
    if (typeof window.pulseNav === 'function') window.pulseNav(tool, { itemId, occurrenceDate, view });
    else _navigate(tool, itemId);
  }

  function _navigate(tool, itemId) {
    if (typeof window.pulseNav === 'function') return window.pulseNav(tool, itemId);
    if (typeof window.openApp !== 'function') return;
    window.openApp(tool);
    if (itemId) {
      setTimeout(() => {
        const frame = document.getElementById('app-frame');
        if (frame && frame.contentWindow) {
          frame.contentWindow.postMessage({ type: 'hub-highlight', itemId }, window.location.origin || '*');
        }
      }, 500);
    }
  }

  function executeAction(action) {
    const toast = (m) => { if (typeof window.showToast === 'function') window.showToast(m); };
    try {
      if (action.type === 'task' || action.type === 'capture') {
        if (!writeCapture(action.text, action.type === 'task' ? 'task' : null)) return;
        toast('Captured — sort it later in Capture');
      } else if (action.type === 'log') {
        if (!writeLog(action.text)) return;
        toast("Added to today's journal");
      } else if (action.type === 'decide') {
        const decisions = HubStorage.get('decision-hub-v1') || [];
        const arr = Array.isArray(decisions) ? decisions : [];
        const id = 'dh-' + Date.now();
        arr.push(HubUtils.decisionDraft({ id, title: action.text }));
        if (!HubStorage.set('decision-hub-v1', arr)) return;
        toast('Decision logged');
        _navigate('decision-hub', id);
      } else if (action.type === 'focus') {
        _navigate('journal-hub', null);
      }
      closeSearch();
    } catch (e) {
      toast('Action failed: ' + (e.message || e));
    }
  }

  // One place to write (P181): Cmd+K and the Home box share these.
  // A capture lands in the Capture Inbox; Capture labels it when it opens.
  function writeCapture(text, cat) {
    text = String(text || '').trim();
    if (!text) return false;
    const raw = HubStorage.get('capture-hub-v1') || {};
    if (!Array.isArray(raw.inbox)) raw.inbox = [];
    raw.inbox.unshift({ id: 'cap-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), text, cat: cat || null, capturedAt: new Date().toISOString() });
    return HubStorage.set('capture-hub-v1', raw);
  }
  // Same line format as Capture's "Promote → Today's journal".
  function writeLog(text) {
    text = String(text || '').trim();
    if (!text) return false;
    const lh = HubStorage.get('log-hub-v1') || {};
    if (!lh.entries) lh.entries = {};
    const day = HubUtils.todayLocal();
    const e = lh.entries[day] || (lh.entries[day] = { mood: 0, text: '' });
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    e.text = (e.text ? e.text.replace(/\s+$/, '') + '\n' : '') + `• ${time} ${text}`;
    e.updatedAt = new Date().toISOString();
    return HubStorage.set('log-hub-v1', lh);
  }

  const _esc = typeof HubUtils !== 'undefined' ? HubUtils.esc
    : str => (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function _injectModal() {
    if (document.getElementById('hub-search-overlay')) return;
    const div = document.createElement('div');
    div.id = 'hub-search-overlay';
    div.innerHTML = `
      <div id="hub-search-modal" role="dialog" aria-modal="true" aria-label="Search Thinking Hub">
        <div class="hs-input-wrap">
          <select aria-label="Search scope" id="hub-search-scope" style="color:var(--text);background:var(--surface);max-width:35%">
            <option value="active">Active</option><option value="all">All</option><option value="archived">Archived</option>
          </select>
          <input type="text" id="hub-search-input" aria-label="Search Thinking Hub" placeholder="Search Thinking Hub…" autocomplete="off" spellcheck="false">
          <button type="button" class="btn btn-ghost" id="hs-close">Close</button>
        </div>
        <div id="hub-search-list">
          <div class="hs-empty">Type to search — or run a quick action:<br><b>task:</b> …&nbsp;&nbsp;<b>capture:</b> …&nbsp;&nbsp;<b>log:</b> …&nbsp;&nbsp;<b>decide:</b> …&nbsp;&nbsp;<b>focus</b></div>
        </div>
        <div class="hs-footer">
          Navigate with <span>↑</span> <span>↓</span> and press <span>Enter</span> to select
        </div>
      </div>
    `;
    document.body.appendChild(div);

    const input = document.getElementById('hub-search-input');
    
    document.getElementById('hs-close').onclick = closeSearch;
    document.getElementById('hub-search-scope').onchange = () => renderResults(input.value);
    div.addEventListener('click', e => {
      if (e.target === div) closeSearch();
    });

    input.addEventListener('input', e => {
      renderResults(e.target.value);
    });

    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (_selectedIndex < _results.length - 1) setSelection(_selectedIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (_selectedIndex > 0) setSelection(_selectedIndex - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        selectItem(_selectedIndex);
      }
    });
  }

  function _injectStyles() {
    if (document.getElementById('hs-style')) return;
    const style = document.createElement('style');
    style.id = 'hs-style';
    style.textContent = `
      #hub-search-overlay {
        position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
        display: none; align-items: flex-start; justify-content: center; z-index: 10000;
        padding-top: 15vh;
      }
      #hub-search-modal {
        width: 600px; max-width: 90vw; background: var(--surface);
        border: 1px solid var(--border); border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.4); display: flex; flex-direction: column;
        overflow: hidden;
      }
      .hs-input-wrap {
        display: flex; align-items: center; padding: 0 16px; border-bottom: 1px solid var(--border);
      }
      .hs-icon { opacity: 0.5; font-size: 18px; margin-right: 12px; }
      #hub-search-input {
        min-width: 0; margin-left: 10px; flex: 1; border: none; background: transparent; color: var(--text);
        font-family: 'DM Sans', sans-serif; font-size: 18px; padding: 18px 0; outline: none;
      }
      #hub-search-input::placeholder { color: var(--text2); }
      #hub-search-list {
        max-height: min(400px, 55vh); overflow-y: auto; padding: 10px 0;
      }
      .hs-empty { padding: 30px 20px; text-align: center; color: var(--text2); font-size: 14px; }
      .hs-group-header {
        font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 800; color: var(--text2);
        text-transform: uppercase; letter-spacing: 1.5px; padding: 12px 16px 6px;
      }
      .hs-row {
        display: grid; gap: 3px; grid-template-columns:minmax(0,1fr);
        padding: 10px 16px; cursor: pointer; border-left: 3px solid transparent;
      }
      .hs-row.selected { background: var(--accent-dim); border-left-color: var(--accent); }
      .hs-action-row { border-left-color: var(--accent); background: var(--accent-dim); }
      .hs-action-row .hs-row-label { font-weight: 600; }
      .hs-action-icon {
        display: inline-block; width: 18px; text-align: center; color: var(--accent);
        font-family: monospace; margin-right: 4px;
      }
      .hs-row-label { font-size: 14px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }
      .hs-row-sub { font-size: 12px; color: var(--text2); white-space: normal; overflow-wrap: anywhere; }
      .hs-footer {
        padding: 10px 16px; border-top: 1px solid var(--border);
        font-size: 11px; color: var(--text2); background: rgba(0,0,0,0.2);
        display: flex; align-items: center; gap: 8px;
      }
      .hs-footer span {
        background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 10px;
      }
    `;
    document.head.appendChild(style);
  }

  return { init, isShortcut, openSearch, closeSearch, search: doSearch, writeCapture, writeLog };
})();
