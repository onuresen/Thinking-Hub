// Task readers and handoffs. Read old shapes without migrating the backup on load.
window.HubTasks = (() => {
  const key = 'project-hub-v1';
  const projects = () => HubStorage.get(key)?.projects || [];
  const available = p => !!p && !p.archived && !p.archivedAt && !p._captureInbox &&
    !/^(done|closed|complete|completed|cancelled|archived)$/i.test(p.status || '');
  const archived = t => !!(t.archived || t.archivedAt);
  const done = t => !!t.done || t.status === 'done';
  const live = t => !archived(t) && !done(t);
  const normalize = t => ({
    ...t, id: t.id || t.taskId, done: done(t), archived: archived(t),
    status: done(t) ? 'done' : ['blocked', 'onhold', 'inprogress'].includes(t.status) ? t.status : 'todo',
    priority: ['high', 'low'].includes(t.priority) ? t.priority : 'medium',
    due: t.due || t.dueDate || '', assigneeId: t.assigneeId || t.assignees?.[0] || ''
  });

  function projectData(raw = {}) {
    for (const k of ['projects','members','concepts','groupOrder']) if (!Array.isArray(raw[k])) raw[k] = [];
    for (const p of raw.projects) {
      for (const k of ['tasks','members','goals','milestones','workstreams']) if (!Array.isArray(p[k])) p[k] = [];
      if (p.desc == null && p.description) p.desc = p.description;
    }
    return raw;
  }

  function newProject({ id, name, description, status, color, members = [] }) {
    return HubUtils.stampUpdate({
      id: id || 'proj-' + crypto.randomUUID(), name: name.trim(), desc: description || '',
      status: status || 'planning', color: color || '#6366f1', members,
      goals: [], milestones: [], tasks: [], workstreams: []
    });
  }

  function transition(task, status) {
    if (status === 'open') status = 'todo';
    if (!['todo','done','blocked','inprogress','onhold'].includes(status)) return false;
    task.status = status;
    task.done = status === 'done';
    task.completedAt = task.done ? task.completedAt || new Date().toISOString() : '';
    if (status !== 'blocked') task.blockedReason = '';
    HubUtils.stampUpdate(task);
    return true;
  }

  function index(list = projects()) {
    const byId = new Map();
    for (const project of list) for (const task of project.tasks || []) {
      const id = task.id || task.taskId;
      if (!id) continue;
      const label = archived(task) ? 'Archived' : done(task) ? 'Completed' : !available(project) ? 'Project closed' :
        ({ blocked: 'Blocked', onhold: 'On hold', inprogress: 'In progress' }[task.status] || 'To do');
      const record = { id, task, project, label, open: available(project) && live(task) };
      byId.set(id, record);
      if (task.source?.key) byId.set('source:' + task.source.key, record);
    }
    const inbox = HubStorage.get('capture-hub-v1')?.inbox || [];
    byId.captures = new Map();
    for (const item of Array.isArray(inbox) ? inbox : []) {
      if (!item?.id) continue;
      byId.captures.set(item.id, item.id);
      if (item.source?.key) byId.captures.set('source:' + item.source.key, item.id);
    }
    return byId;
  }

  function linkedAction(m, a, byId) {
    return a.taskId || byId.get('source:meeting:' + m.id + ':' + a.id)?.id;
  }
  function captured(m, a, byId) {
    return byId.captures?.get(a.captureId) || byId.captures?.get('source:meeting:' + m.id + ':' + a.id);
  }
  function receipt(m, a, byId) {
    const taskId = linkedAction(m, a, byId);
    if (taskId || a.taskCreated) return link({ taskId }, byId);
    const id = captured(m, a, byId);
    return id ? `<button type="button" class="task-ref" data-inbox-ref="${HubUtils.esc(id)}">In Capture ↗</button>` : '';
  }
  function pendingAction(m, a, byId) {
    return !a.done && !a.taskCreated && !linkedAction(m, a, byId) && !captured(m, a, byId);
  }
  function openTasks() {
    return projects().filter(available).flatMap(p => (p.tasks || []).filter(live)
      .map(t => ({ ...normalize(t), _projectId: p.id, _projectName: p.name, _projectColor: p.color })));
  }

  function link(action, byId) {
    const ref = byId.get(action.taskId);
    if (!ref) return '<span class="task-ref">Link missing</span>';
    return `<button type="button" class="task-ref" data-task-ref="${HubUtils.esc(action.taskId)}" title="Open in ${HubUtils.esc(ref.project.name)}">${ref.label} ↗</button>`;
  }
  document.addEventListener('click', event => {
    const inbox = event.target.closest('[data-inbox-ref]');
    if (inbox) return HubLinks.navigateTo('capture-hub', inbox.dataset.inboxRef);
    const button = event.target.closest('[data-task-ref]');
    if (button) HubLinks.navigateTo('project-hub', button.dataset.taskRef);
  });

  // Signals project plans (P241, P246). A step that is a task follows the task;
  // else the status picked in Signals counts, else the plan's own.
  const STEP_FROM_TASK = { done: 'done', inprogress: 'doing', blocked: 'stuck', onhold: 'waiting', todo: 'next' };
  const DRAFT_KIND = { agenda: 'Agenda', email: 'Email text', comparison: 'Comparison', checklist: 'Checklist', note: 'Note' };
  const plainName = t => String(t || '').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const stepKey = (owner, step) => 'signals-step:' + owner + '/' + step.id;
  const stepTask = (owner, step, byId) => byId.get('source:' + stepKey(owner, step)) || null;
  function stepStatus(owner, step, byId, picks) {
    const ref = stepTask(owner, step, byId);
    if (ref) return STEP_FROM_TASK[normalize(ref.task).status] || 'next';
    const pick = picks?.[owner + '/' + step.id];
    return (pick && typeof pick === 'object' ? pick.status : pick) || step.status;
  }
  const planLabel = (plan, names) => plan.label || names?.[plan.projectId] || plan.projectId;
  const planFits = (plan, project, names) => plan.hubProjectId ? plan.hubProjectId === project.id
    : [plan.label, names?.[plan.projectId]].map(plainName).filter(Boolean).includes(plainName(project.name));
  const nextStep = (plan, byId, picks) => (plan.steps || []).find(st => ['doing', 'next', 'stuck'].includes(stepStatus(plan.projectId, st, byId, picks)));
  function draftHtml(step) {
    const d = step.prepared, esc = HubUtils.esc;
    if (!d || !d.text) return '';
    const links = (d.sources || []).filter(u => /^https:\/\//.test(u)).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https:\/\/(www\.)?/, '').slice(0, 48))}</a>`).join(' · ');
    return `<details class="k-draft"><summary>Draft ready · ${esc(DRAFT_KIND[d.kind] || 'Draft')}: ${esc(d.title || '')}</summary>
      <div class="k-draft-text">${esc(d.text)}</div>${links ? `<div class="k-draft-src">Sources: ${links}</div>` : ''}
      <button type="button" class="btn btn-ghost" data-copy-draft>Copy</button></details>`;
  }
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-draft]');
    if (!button) return;
    const text = button.closest('.k-draft').querySelector('.k-draft-text').textContent;
    try { await navigator.clipboard.writeText(text); window.showToast?.('Draft copied.'); }
    catch { window.showToast?.('Could not copy. Select the text instead.', 'error'); }
  });
  const plans = { stepKey, stepTask, stepStatus, nextStep, label: planLabel, fits: planFits, draftHtml };

  function newTask(input) {
    const task = normalize(HubUtils.stampCreate({
      id: 'task-' + crypto.randomUUID(), title: input.title.trim(), priority: input.priority,
      due: input.due || '', assigneeId: input.assigneeId || '', assigned: input.assignee, source: input.source,
      desc: input.desc || '', milestoneId: '', blockedReason: '', completedAt: '', archivedAt: ''
    }));
    task.updatedAt = task.createdAt;
    return task;
  }
  // Re-read at submit time. A retry after the source write failed finds the
  // existing destination even if it was subsequently moved to another project.
  function create(input) {
    const data = HubStorage.get(key);
    const list = data?.projects || [];
    const project = list.find(p => p.id === input.projectId && available(p));
    if (input.source?.key) {
      for (const p of list) {
        const task = (p.tasks || []).find(t => t.source?.key === input.source.key && (input.source.tool !== 'journal-hub' || t.title === input.title.trim()));
        if (task) return { project: p, task, existing: true };
      }
    }
    if (!project || !input.title?.trim()) return null;
    const task = newTask(input);
    (project.tasks ||= []).push(task);
    project.updatedAt = task.createdAt;
    return HubStorage.set(key, data) ? { task, project } : null;
  }

  function send(input, onSaved = () => true, onInbox = () => true) {
    function submit(values) {
      const result = create(values);
      if (!result) {
        window.showToast?.('Could not add the task. Check the project and try again.', 'error');
        return false;
      }
      if (onSaved(result) === false) {
        window.showToast?.('Task saved. Retry the link when storage is available.', 'error');
        return false;
      }
      window.showToast?.((result.existing ? 'Already in ' : 'Task added to ') + result.project.name);
      return true;
    }
    const options = projects().filter(available);
    if (!input.preview && options.some(p => p.id === input.projectId)) return submit(input);
    const dialog = document.createElement('dialog');
    dialog.className = 'task-destination';
    dialog.setAttribute('aria-label', 'Create a task');
    dialog.innerHTML = `<form>
      <strong>What needs to happen?</strong>
      <input name="title" aria-label="Task title" required placeholder="A short task title">
      <label>Project<select name="project" required><option value="">Choose a project…</option></select></label>
      <label>Due date · optional<input name="due" type="date"></label>
      <div><button type="button" class="btn btn-ghost">Cancel</button>
      <button type="button" class="btn" data-inbox>Keep in Inbox</button>
      <button class="btn btn-primary" type="submit">Add task</button></div>
      <small role="status"></small>
    </form>`;
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    const title = form.elements.namedItem('title');
    title.value = input.title || '';
    form.elements.due.value = input.due || '';
    const last = HubStorage.get('hub-session-v1')?.lastProjectId;
    options.sort((a,b) => Number(b.id === last) - Number(a.id === last) || String(a.name || '').localeCompare(b.name || ''));
    for (const p of options) form.elements.project.add(new Option(p.name, p.id));
    const fail = () => { dialog.querySelector('small').textContent = 'Could not finish saving. Your text is still here.'; };
    form.onsubmit = event => {
      event.preventDefault();
      const values = { ...input, title: title.value, projectId: form.elements.project.value, due: form.elements.due.value };
      if (submit(values)) dialog.close(); else fail();
    };
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.querySelector('[data-inbox]').onclick = () => {
      if (!title.value.trim()) return title.focus();
      const data = HubStorage.get('capture-hub-v1') || {};
      const inbox = data.inbox ||= [];
      if (!inbox.some(item => input.source?.key && item.source?.key === input.source.key && item.text === title.value.trim())) {
        inbox.unshift({ id: 'cap-' + crypto.randomUUID(), text: title.value.trim(), cat: 'task',
          due: form.elements.due.value, source: input.source, capturedAt: new Date().toISOString() });
        if (!HubStorage.set('capture-hub-v1', data)) return fail();
      }
      if (onInbox(inbox.find(item => item.source?.key === input.source?.key && item.text === title.value.trim())) === false) return fail();
      dialog.close();
      window.showToast?.('Saved in Capture');
    };
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  }
  return { projectData, newProject, newTask, plans, transition, available, archived, done, live, normalize, index, link, create, send, linkedAction, receipt, pendingAction, openTasks };
})();
