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
  return { entry, previous, sendDecision };
})();
