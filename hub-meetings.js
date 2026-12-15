// Schedule and Meetings edit the same series. Only the log belongs to one date.
window.HubMeetings = (() => {
  function entry(m, date) {
    if (!m.recurring) return m;
    const log = m.log ||= [];
    let row = log.find(l => l.date === date);
    if (!row) {
      row = { date, notes: '', actionItems: [], decisions: [] };
      log.push(row);
    }
    return row;
  }

  function previous(m, date, index) {
    const previousDate = m.recurring && (m.occurrenceDates || []).map(o => o.date)
      .filter(day => day < date).sort().pop();
    const prior = previousDate && m.log?.find(l => l.date === previousDate);
    const followUps = (prior?.actionItems || []).filter(a => HubTasks.pendingAction(m, a, index));
    return { previousDate, followUps };
  }

  // A repeated send can finish the link if only the first write succeeded.
  function sendDecision(m, row, d) {
    const list = HubStorage.get('decision-hub-v1') || [];
    if (!Array.isArray(list)) return false;
    const key = 'meeting-decision:' + m.id + ':' + d.id;
    const existing = list.find(item => item.source?.key === key);
    if (!existing) {
      const now = new Date().toISOString();
      list.push({
        id: 'dh-' + crypto.randomUUID(), title: d.text || 'Decision from ' + (m.title || 'meeting'),
        summary: 'From meeting: ' + (m.title || '') + (m.desiredOutcome ? '\nOutcome: ' + m.desiredOutcome : ''),
        status: d.status === 'decided' ? 'decided' : 'open', type: 'tactical', cynefin: '',
        confidence: 3, createdAt: now, updatedAt: now, projectId: m.projectId || '',
        tags: [], reasoning: '', options: '', outcome: '',
        source: { tool: 'meetings-hub', id: m.id, date: row.date, key }
      });
      if (!HubStorage.set('decision-hub-v1', list)) return false;
    }
    d.decisionId = (existing || list.at(-1)).id;
    d.inHub = true;
    return true;
  }
  function showContext(container, meeting, date, meetings) {
    if (!container || !date) return;
    const notes = [], decisions = [], reading = [];
    const live = x => !x.archived && !x.archivedAt && x.status !== 'archived';
    const sameProject = x => meeting.projectId && x.projectId === meeting.projectId;
    const prior = day => /^\d{4}-\d{2}-\d{2}$/.test(day) && day < date && day <= HubUtils.todayLocal();
    for (const m of meetings) {
      if (!live(m) || (m.id !== meeting.id && !sameProject(m))) continue;
      const dates = m.recurring && new Set((m.occurrenceDates || []).map(o => o.date));
      for (const row of m.recurring ? m.log || [] : [m]) {
        if (!prior(row.date) || (dates && !dates.has(row.date))) continue;
        const source = { tool:'meetings-hub', itemId:m.id, occurrenceDate:row.date, day:row.date };
        if (row.notes?.trim()) notes.push({ ...source, text:row.notes, series:m.id === meeting.id });
        for (const d of row.decisions || []) {
          if (d.text) decisions.push({ ...source, text:d.text, key:'meeting-decision:' + m.id + ':' + d.id });
        }
      }
    }
    if (meeting.projectId) {
      const list = HubStorage.get('decision-hub-v1');
      for (const d of Array.isArray(list) ? list : []) {
        if (!sameProject(d) || !live(d) || !d.title || !d.createdAt || d.status === 'open') continue;
        const day = HubUtils.isoToLocalDay(d.createdAt);
        if (prior(day) && !decisions.some(row => row.key === d.source?.key))
          decisions.push({ day, tool:'decision-hub', itemId:d.id, text:[d.title, d.reason || d.reasoning].filter(Boolean).join(' — ') });
      }
      const links = HubLinks.getLinksFor('project-hub', meeting.projectId);
      const books = new Set(links.flatMap(l => [l.a,l.b]).filter(x => x.tool === 'learning-hub').map(x => x.itemId));
      if (books.size) for (const book of HubStorage.get('learning-hub-v1')?.items || []) {
        if (!books.has(book.id) || !live(book)) continue;
        const excerpt = book.highlights?.at(-1)?.text || book.keyInsight;
        if (excerpt) {
          reading.push({ tool:'learning-hub', itemId:book.id, day:book.title, text:excerpt });
          break;
        }
      }
    }
    if (!notes.length && !decisions.length && !reading.length) return;
    const box = document.createElement('details');
    box.className = 'meeting-context';
    box.innerHTML = '<summary>Before this meeting</summary>';
    const latest = (a,b) => b.day.localeCompare(a.day);
    function add(row, kind) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = kind + ' · ' + row.day + ' — ' + row.text.slice(0,160) + (row.text.length > 160 ? '…' : '') + ' ↗';
      const { tool, itemId, occurrenceDate } = row;
      button.onclick = () => parent.postMessage({ type:'hub-navigate', tool, itemId, occurrenceDate }, location.origin);
      box.append(button);
    }
    notes.sort((a,b) => Number(b.series) - Number(a.series) || latest(a,b)).slice(0,2).forEach(row => add(row,'Notes'));
    decisions.sort(latest).slice(0,2).forEach(row => add(row,'Decision'));
    reading.forEach(row => add(row,'Reading'));
    container.prepend(box);
  }
  return { entry, previous, sendDecision, showContext };
})();
