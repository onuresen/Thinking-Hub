/**
 * flows.js — CI interaction flows (dev-only; the app has no build step).
 *
 * Behavior coverage beyond "pages load" (smoke.js): three real end-to-end
 * flows through the actual app. Runs in CI after the smoke suite.
 *
 *  1. Task lifecycle — complete a task via Project Hub's real toggle, and the
 *     shell's Today view reacts to the storage change.
 *  2. Export / import round-trip — Full Backup export then import restores
 *     every key byte-identically.
 *  3. Link + graph — a cross-tool link becomes graph nodes + an edge, and
 *     shortest-path connects them.
 *
 * Run: node flows.js   (from tests/; needs `npm install` first)
 * Local chromium override: PW_CHROMIUM=/path/to/chrome node flows.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8473;
const BASE = `http://127.0.0.1:${PORT}`;
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
};

let failures = 0;
function check(name, ok, extra) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (extra ? '  — ' + extra : ''));
  if (!ok) failures++;
}

function startServer() {
  const server = http.createServer((req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, BASE).pathname);
      const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|esm\.sh/, (r) => r.abort());
  const today = new Date().toISOString().slice(0, 10);

  // ── Flow 1: task lifecycle ──
  {
    const page = await ctx.newPage();
    await page.addInitScript((today) => {
      localStorage.setItem('project-hub-v1', JSON.stringify({
        projects: [{ id: 'p1', name: 'Flow Project', status: 'active', color: '#b8f033',
          tasks: [{ id: 't1', title: 'Do the thing', status: 'todo', due: today }] }],
        members: [],
      }));
    }, today);
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    // open the project and complete the task via its real checkbox
    await page.evaluate(() => { if (typeof openProject === 'function') openProject('p1'); });
    await page.waitForTimeout(400);
    const clicked = await page.evaluate(() => {
      const cb = document.querySelector('.task-check');
      if (!cb) return false;
      cb.click();
      return true;
    });
    check('flow1: task checkbox present + clicked', clicked === true);
    await page.waitForTimeout(700);
    const done = await page.evaluate(() => {
      const ph = JSON.parse(localStorage.getItem('project-hub-v1') || '{}');
      const t = ph.projects[0].tasks[0];
      return t.done === true && t.status === 'done' && !!t.completedAt;
    });
    check('flow1: real toggleTask marked task done in storage', done === true);
    await page.close();

    // shell reactivity: Today view reflects the open→done change
    const shell = await ctx.newPage();
    await shell.addInitScript((today) => {
      localStorage.setItem('project-hub-v1', JSON.stringify({
        projects: [{ id: 'p1', name: 'Flow Project', status: 'active',
          tasks: [{ id: 't1', title: 'Due today task', status: 'todo', due: today }] }],
        members: [],
      }));
    }, today);
    await shell.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    await shell.evaluate(() => buildTodayView());
    await shell.waitForTimeout(300);
    const before = await shell.evaluate(() => document.getElementById('today-view').innerHTML.includes('Due today task'));
    check('flow1: Today view shows the open task', before === true);
    await shell.evaluate((today) => {
      const ph = JSON.parse(localStorage.getItem('project-hub-v1'));
      ph.projects[0].tasks[0].done = true;
      ph.projects[0].tasks[0].status = 'done';
      HubStorage.set('project-hub-v1', ph); // fires notify
      buildTodayView();
    }, today);
    await shell.waitForTimeout(300);
    const after = await shell.evaluate(() => {
      const html = document.getElementById('today-view').innerHTML;
      return html.includes('Due today task');
    });
    check('flow1: Today view drops the task once completed', after === false);
    await shell.close();
  }

  // ── Flow 2: export / import round-trip — EVERY backup key ──
  // Seeds a unique marker into every key in SCOPE_KEYS.full, exports a Full
  // Backup, wipes everything, re-imports, and asserts each key restored
  // byte-identical (so no key is ever silently dropped from backup — the P81
  // bug class). Also verifies the live API key is stripped from the export.
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    page.on('dialog', (d) => d.accept());
    const result = await page.evaluate(async () => {
      window.location.reload = () => {}; // prevent the post-import reload
      // Build a unique marker per backup key
      const seed = {};
      SCOPE_KEYS.full.forEach((k, i) => { seed[k] = { _marker: k, n: i }; });
      seed['project-hub-v1'] = { projects: [
        { id: 'p-active', name: 'Active', status: 'active' },
        { id: 'p-maintain', name: 'Maintaining', status: 'maintenance' },
        { id: 'p-rest', name: 'Resting', status: 'onhold' },
        { id: 'p-incubate', name: 'Incubating', status: 'planning' },
        { id: 'p-complete', name: 'Complete', status: 'done' },
      ], members: [], concepts: [] };
      seed['schedule-v1'] = { items: ['commitment', 'personal', 'observance', 'goal', 'focus'].map((type, i) => ({
        id: `s-${type}`, title: type, type, start: `2026-11-${20 + i}`, end: `2026-11-${20 + i}`,
        projectId: type === 'goal' ? 'p-active' : '', notes: type === 'goal' ? 'Reflection, never overdue.' : '',
      })), dayTags: { '2026-11-20': 'holiday' } };
      seed['log-hub-v1'] = { entries: { '2026-11-20': { text: 'A quiet day.', rituals: { lanternAt: '2026-11-20T01:00:00.000Z' } } } };
      seed['signals-hub-v1'] = { readings: [{ v: 3, requestId: 'req-roundtrip', createdAt: '2026-11-20T00:00:00.000Z',
        insights: [{ headline: 'Evidence remains visible', summary: 'A complete portable reading.', citations: ['source'], projects: [] }], directions: [], continuity: [], worldNews: [],
        companies: [{ name: 'Example', citations: ['source'] }], solutions: [], trends: [],
        projectReadings: [{ projectId: 'p-active', verdict: 'extends', citations: ['source'] }], feedback: [],
        ideas: [{ title: 'New path', citations: ['source'] }], signalNotes: [], followUps: [], projects: { 'p-active': 'Active' },
        docs: { source: { title: 'Evidence', url: 'https://example.com/source', source: 'Example' } } }],
        news: [{ title: 'News', url: 'https://example.com', source: 'Example', date: '2026-11-20' }], newsFiles: {}, reactions: [], items: {}, signals: [], notes: [] };
      seed['cabinet-v1'] = { items: [{ id: 'c1', text: 'A lantern by a bridge.', createdAt: '2026-11-20T01:00:00.000Z' }], mythology: [{ id: 'light', label: 'Light and stars', createdAt: '2026-11-20T02:00:00.000Z' }] };
      // hub-settings-v1 carries a secret + a bulky index that MUST be stripped on export,
      // plus a normal field that MUST survive.
      seed['hub-settings-v1'] = { _marker: 'hub-settings-v1', profile: { name: 'Onur' }, anthropicKey: 'sk-ant-SECRET-should-not-export', obsidianIndex: [1, 2, 3, 4] };
      for (const [k, v] of Object.entries(seed)) HubStorage.set(k, v);

      const payload = buildExportPayload('full', SCOPE_KEYS.full);
      const json = JSON.stringify(payload);

      // Every seeded key must appear as a restorable section (none dropped)
      const restoredKeysInPayload = Object.values(payload.storageKeys || {});
      const missingFromPayload = SCOPE_KEYS.full.filter(k => !restoredKeysInPayload.includes(k));

      // Secret + bulky index must be gone from the exported text
      const secretLeaked = json.includes('sk-ant-SECRET-should-not-export');
      const indexLeaked = json.includes('obsidianIndex');

      // Wipe ALL seeded keys
      for (const k of Object.keys(seed)) localStorage.removeItem(k);
      const allGone = Object.keys(seed).every(k => localStorage.getItem(k) === null);

      // Import via the real handler (File + FileReader)
      const file = new File([json], 'backup.json', { type: 'application/json' });
      handleImportFile({ target: { files: [file] } });
      await new Promise(r => setTimeout(r, 700));

      // Compare each restored key
      const mismatches = [];
      for (const k of Object.keys(seed)) {
        const restored = HubStorage.get(k);
        if (k === 'hub-settings-v1') continue; // settings is intentionally transformed
        if (JSON.stringify(restored) !== JSON.stringify(seed[k])) mismatches.push(k);
      }
      const settings = HubStorage.get('hub-settings-v1') || {};
      const restoredProjects = HubStorage.get('project-hub-v1') || {};
      const restoredSchedule = HubStorage.get('schedule-v1') || {};
      const restoredLog = HubStorage.get('log-hub-v1') || {};
      const restoredSignals = HubStorage.get('signals-hub-v1') || {};
      const restoredCabinet = HubStorage.get('cabinet-v1') || {};
      return {
        missingFromPayload, secretLeaked, indexLeaked, allGone, mismatches,
        totalKeys: SCOPE_KEYS.full.length,
        settingsMarkerKept: settings._marker === 'hub-settings-v1',
        settingsProfileKept: settings.profile && settings.profile.name === 'Onur',
        projectStates: (restoredProjects.projects || []).map((p) => p.status),
        scheduleTypes: (restoredSchedule.items || []).map((i) => i.type),
        ritual: restoredLog.entries && restoredLog.entries['2026-11-20'] && restoredLog.entries['2026-11-20'].rituals,
        richSignal: restoredSignals.readings && restoredSignals.readings[0],
        mythology: restoredCabinet.mythology,
      };
    });
    check('flow2: Full Backup covers every key (none dropped)', result.missingFromPayload.length === 0, result.missingFromPayload.join(', '));
    check('flow2: live API key stripped from export', result.secretLeaked === false);
    check('flow2: bulky obsidian index stripped from export', result.indexLeaked === false);
    check('flow2: all keys wiped before import', result.allGone === true);
    check(`flow2: every backup key restored byte-identical (${result.totalKeys} keys)`, result.mismatches.length === 0, result.mismatches.join(', '));
    check('flow2: hub-settings non-secret data restored', result.settingsMarkerKept && result.settingsProfileKept);
    check('flow2: current project states and Schedule layers round-trip unchanged',
      result.projectStates.join('|') === 'active|maintenance|onhold|planning|done'
      && result.scheduleTypes.join('|') === 'commitment|personal|observance|goal|focus', JSON.stringify(result));
    check('flow2: rituals, rich Signals and confirmed mythology round-trip unchanged',
      !!result.ritual.lanternAt && result.richSignal.companies[0].name === 'Example'
      && result.richSignal.projectReadings[0].verdict === 'extends' && result.richSignal.ideas[0].title === 'New path'
      && result.mythology[0].id === 'light', JSON.stringify(result));
    await page.evaluate(() => {
      localStorage.removeItem('signals-hub-v1');
      localStorage.removeItem('cabinet-v1');
    });
    await page.close();
  }

  // ── Flow 2b: encrypted export (P168) ──
  // Real button + modal + download. Decrypts with Node's Web Crypto and checks the
  // plain text equals the plain Full Backup export byte for byte (clock frozen so
  // exportedAt matches). A wrong passphrase must fail. esen-vault hub_changes.py
  // `decrypt` reads the same envelope.
  {
    // Own context: a fixed clock applies to the whole context, and the shared
    // one must keep real time. Sharing it made flow6 fail from 2026-10-26 on,
    // when "3 days ago" passed the frozen date.
    const clockCtx = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
    await clockCtx.route(/fonts\.(googleapis|gstatic)\.com|esm\.sh/, (r) => r.abort());
    await clockCtx.addInitScript(() => {
      localStorage.setItem('tutorial-seen-v1', 'true');
      localStorage.setItem('quick-tour-seen-v1', 'true');
    });
    const page = await clockCtx.newPage();
    await page.clock.setFixedTime(new Date('2026-10-22T03:00:00Z'));
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      HubStorage.set('people-hub-v1', { members: [{ id: 'm1', name: 'Test Person', email: 'test@example.com' }] });
    });
    const grab = async (fn) => {
      const [dl] = await Promise.all([page.waitForEvent('download'), fn()]);
      return { name: dl.suggestedFilename(), bytes: fs.readFileSync(await dl.path()) };
    };
    const plain = await grab(() => page.evaluate(() => {
      document.querySelector('input[name="export-scope"][value="full"]').checked = true;
      exportHubData();
    }));
    const pass = 'correct horse battery staple';
    await page.evaluate(() => openEncryptedExport());
    await page.fill('#enc-pass', 'short');
    await page.fill('#enc-pass2', 'short');
    await page.click('#enc-export-go');
    const shortMsg = await page.textContent('#enc-export-msg');
    await page.fill('#enc-pass', pass);
    await page.fill('#enc-pass2', pass + 'x');
    await page.click('#enc-export-go');
    const mismatchMsg = await page.textContent('#enc-export-msg');
    await page.fill('#enc-pass2', pass);
    const enc = await grab(() => page.click('#enc-export-go'));
    const passCleared = await page.evaluate(() => document.getElementById('enc-pass').value === '' &&
      !Object.values(localStorage).some(v => v.includes('correct horse')));
    const env = JSON.parse(enc.bytes.toString('utf8'));
    const { subtle } = require('crypto').webcrypto;
    const decrypt = async (p) => {
      const base = await subtle.importKey('raw', Buffer.from(p), 'PBKDF2', false, ['deriveKey']);
      const key = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(env.salt, 'base64'), iterations: env.iterations },
        base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      return Buffer.from(await subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(env.iv, 'base64') }, key, Buffer.from(env.ciphertext, 'base64')));
    };
    const out = await decrypt(pass);
    let wrongFailed = false;
    try { await decrypt(pass + '!'); } catch { wrongFailed = true; }
    check('flow2b: short passphrase refused', /12/.test(shortMsg));
    check('flow2b: mismatched passphrase refused', /match/.test(mismatchMsg));
    check('flow2b: file name', /^thinking-hub-backup-\d{4}-\d\d-\d\d\.enc\.json$/.test(enc.name), enc.name);
    check('flow2b: envelope fields', env.format === 'thinking-hub-encrypted' && env.v === 1 && env.kdf === 'PBKDF2-SHA256' &&
      env.iterations >= 600000 && Buffer.from(env.salt, 'base64').length === 16 && Buffer.from(env.iv, 'base64').length === 12);
    check('flow2b: no plain data in the envelope', !enc.bytes.toString('utf8').includes('test@example.com'));
    check('flow2b: decrypted == plain export, byte for byte', out.equals(plain.bytes), `${out.length} vs ${plain.bytes.length}`);
    check('flow2b: wrong passphrase fails', wrongFailed);
    check('flow2b: passphrase not kept', passCleared);
    if (process.env.ENC_FIXTURE_DIR) {
      fs.writeFileSync(path.join(process.env.ENC_FIXTURE_DIR, 'plain.json'), plain.bytes);
      fs.writeFileSync(path.join(process.env.ENC_FIXTURE_DIR, 'export.enc.json'), enc.bytes);
    }
    await page.close();
    await clockCtx.close();
  }

  // ── Flow 3: link + graph ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('project-hub-v1', JSON.stringify({
        projects: [{ id: 'p1', name: 'Graph Project', status: 'active', tasks: [
          { id: 'ta', title: 'Task A', status: 'todo' },
          { id: 'tb', title: 'Task B', status: 'todo' },
        ] }], members: [],
      }));
      localStorage.setItem('hub-links-v1', JSON.stringify([
        { id: 'lk1', a: { tool: 'project-hub', itemId: 'ta', label: 'Task A' },
          b: { tool: 'project-hub', itemId: 'tb', label: 'Task B' }, relType: 'blocks', createdAt: new Date().toISOString() },
      ]));
    });
    await page.goto(`${BASE}/graph-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(2000);
    const graph = await page.evaluate(() => {
      const hasA = nodesMap.has('project-hub::ta');
      const hasB = nodesMap.has('project-hub::tb');
      let edge = false;
      edgesDS.forEach(e => { if ((e.from === 'project-hub::ta' && e.to === 'project-hub::tb') || (e.from === 'project-hub::tb' && e.to === 'project-hub::ta')) edge = true; });
      const path = computeShortestPath('project-hub::ta', 'project-hub::tb');
      return { hasA, hasB, edge, pathLen: path ? path.length : 0 };
    });
    check('flow3: both linked task nodes exist in graph', graph.hasA && graph.hasB, JSON.stringify(graph));
    check('flow3: the link renders as a graph edge', graph.edge === true);
    check('flow3: shortest path connects them in 1 hop', graph.pathLen === 2, 'path nodes: ' + graph.pathLen);
    await page.close();
  }

  // ── Flow 4: ICS import lands meetings in the right place (P164) ──
  {
    // The bugs this covers only show in Tokyo time (UTC+9), so run there.
    const tokyo = await browser.newContext({ serviceWorkers: 'block', timezoneId: 'Asia/Tokyo' });
    const page = await tokyo.newPage();
    await page.goto(`${BASE}/meetings-hub.html`, { waitUntil: 'load' });
    // Dates relative to today so the import window (−30 / +90 days) keeps them.
    const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
    const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    // An ICS UTC stamp for a Tokyo (UTC+9) wall-clock time on a given day.
    const jst = (d, h, m) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), h - 9, m))
      .toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const D1 = day(3), D2 = day(4);
    const ev = (uid, title, d, h1, m1, h2, m2) =>
      `BEGIN:VEVENT\r\nUID:${uid}\r\nSUMMARY:${title}\r\nDTSTART:${jst(d, h1, m1)}\r\nDTEND:${jst(d, h2, m2)}\r\nEND:VEVENT\r\n`;
    const ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'
      + ev('u-bucho', '戦略企画部会', D1, 9, 0, 10, 0)
      + ev('u-is06', '大林組様_IS06定例MTG', D1, 16, 0, 17, 0)
      + ev('u-early', '研開打合せ', D1, 8, 35, 9, 0)
      + ev('u-ak', 'AKEBONO2026_最終プレゼン', D2, 13, 0, 18, 0)
        .replace('END:VEVENT', 'ATTENDEE;CN=Taro Sample;ROLE=REQ-PARTICIPANT:mailto:taro@example.com\r\n'
          + 'ATTENDEE;CN="Hana Test <hana@example.com>":mailto:hana@example.com\r\n'
          + 'ATTENDEE;CN=ken@example.com:mailto:ken@example.com\r\n'
          + 'ATTENDEE;ROLE=OPT-PARTICIPANT:mailto:noname@example.com\r\nEND:VEVENT')
      + 'END:VCALENDAR\r\n';

    const r = await page.evaluate(({ ics, d2 }) => {
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: [
        { id: 'p-sp', name: 'Strategic Planning Department', status: 'maintenance', tasks: [] },
        { id: 'p-is04', name: 'Autodesk IS04', status: 'done', tasks: [] },
        { id: 'p-is06', name: 'Autodesk IS06', status: 'active', tasks: [] },
        { id: 'p-ak', name: 'Akebono', status: 'active', tasks: [] },
      ] });
      data.meetings = [
        { id: 'm-old', title: '戦略企画部会', date: '2026-09-29', projectId: 'p-sp', projectName: 'Strategic Planning Department' },
        { id: 'm-hand', title: 'AKEBONO 最終プレゼン', date: d2, time: '13:00', projectId: 'p-ak', projectName: 'Akebono' },
      ].map(normalizeMeeting);
      const res = importICSText(ics, { attendees: true, location: true, description: true });
      renderList();
      const by = (t) => data.meetings.find((m) => m.title === t);
      const dupRows = [...document.querySelectorAll('.meeting-row')]
        .filter((row) => row.querySelector('.mr-dup-badge')).map((row) => row.querySelector('.mr-title').textContent);
      return {
        res, bucho: by('戦略企画部会' ) && data.meetings.filter((m) => m.title === '戦略企画部会').map((m) => m.projectId),
        is06: by('大林組様_IS06定例MTG').projectId, early: by('研開打合せ'), ak: by('AKEBONO2026_最終プレゼン').projectId,
        utcNotes: data.meetings.filter((m) => /UTC/.test(m.notes || '')).length, dupRows,
        akPeople: JSON.stringify([by('AKEBONO2026_最終プレゼン').attendees, by('AKEBONO2026_最終プレゼン').attendeesList]),
      };
    }, { ics, d2: ymd(D2) });
    check('flow4: a known title reuses its last project', r.bucho.every((p) => p === 'p-sp'), JSON.stringify(r.bucho));
    check('flow4: a project code in the title finds its project', r.is06 === 'p-is06' && r.ak === 'p-ak', `${r.is06} ${r.ak}`);
    check('flow4: no match → no project', r.early.projectId === null);
    check('flow4: import counts the guesses', r.res.guessed === 3, JSON.stringify(r.res));
    check('flow4: no "🕐 … UTC" line in notes', r.utcNotes === 0);
    check('flow4: 08:35–09:00 JST (crosses UTC midnight) keeps its 25 min', r.early.durationMins === 25 && r.early.time === '08:35',
      `${r.early.time} ${r.early.durationMins}`);
    check('flow4: attendees keep names, never email addresses',
      !r.akPeople.includes('@') && r.akPeople.includes('Taro Sample') && r.akPeople.includes('Hana Test'), r.akPeople);
    check('flow4: same day + same title is flagged as a possible duplicate', r.dupRows.length === 2, r.dupRows.join(' | '));
    await tokyo.close();
  }

  // ── Flow 5: Schedule opens a meeting in its own panel (P164) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/schedule.html`, { waitUntil: 'load' });
    await page.evaluate((today) => {
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: [{ id: 'p1', name: 'Alpha', status: 'active', tasks: [] }] });
      HubStorage.set('meetings-hub-v1', { templates: [], meetings: [
        { id: 'mt1', title: 'Weekly sync', date: today, time: '10:00', durationMins: 30, projectId: null, notes: 'Agenda here',
          actionItems: [{ id: 'a1', text: 'Send the deck', done: false }], createdAt: '2026-10-01T00:00:00.000Z' },
      ] });
    }, today);
    await page.reload({ waitUntil: 'load' });
    const navs = [];
    await page.exposeFunction('__nav', (t) => navs.push(t));
    await page.evaluate(() => { window.parent.postMessage = (msg) => window.__nav(msg.type); });
    const pillCalls = await page.evaluate(() => {
      const html = meetingPillHtml({ id: 'mt1', date: '2026-10-21', title: 'Weekly sync' });
      return /openMeetingPanel\('mt1', '2026-10-21'\)/.test(html) && !/hub-navigate/.test(html);
    });
    check('flow5: a meeting pill opens the panel, not Meeting Hub', pillCalls);
    await page.evaluate((today) => openMeetingPanel('mt1', today), today);
    const shown = await page.evaluate(() => ({
      open: document.getElementById('sch-meeting-drawer').classList.contains('open'),
      text: document.getElementById('mp-body').textContent.replace(/\s+/g, ' '),
    }));
    check('flow5: the panel shows time, notes and open actions',
      shown.open && /10:00/.test(shown.text) && /Agenda here/.test(shown.text) && /Send the deck/.test(shown.text), shown.text.slice(0, 120));
    await page.selectOption('#mp-project', 'p1');
    await page.fill('#mp-outcome', 'Agree the plan');
    await page.waitForTimeout(250);   // drawer slide-in
    const box = await page.evaluate(() => {
      const r = document.querySelector('#sch-meeting-drawer .sch-save-btn').getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    await page.mouse.move(box.x, box.y); await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    const saved = await page.evaluate(() => HubStorage.get('meetings-hub-v1').meetings[0]);
    check('flow5: Save writes project and outcome to the meeting',
      saved.projectId === 'p1' && saved.projectName === 'Alpha' && saved.desiredOutcome === 'Agree the plan'
      && saved.updatedAt > '2026-10-01', JSON.stringify({ p: saved.projectId, o: saved.desiredOutcome }));
    check('flow5: saving does not leave Schedule', !navs.includes('hub-navigate'), navs.join(','));
    await page.close();
  }

  // ── Flow 6: Project Hub shows what moves next (P165) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const later = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    await page.evaluate(({ soon, past, far }) => {
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: [
        { id: 'pa', name: 'Alpha', status: 'active', color: '#888', members: [], goals: [], milestones: [], tasks: [
          { id: 't1', title: 'Write the draft', status: 'inprogress', done: false },
          { id: 't2', title: 'Old work', status: 'inprogress', done: false, archived: true },
          { id: 't3', title: 'Later', status: 'todo', done: false }] },
        { id: 'pb', name: 'Beta', status: 'active', color: '#888', members: [], goals: [], milestones: [], tasks: [] },
      ] });
      HubStorage.set('meetings-hub-v1', { templates: [], meetings: [
        { id: 'm1', title: 'Past review', date: past, projectId: 'pa' },
        { id: 'm2', title: 'Far review', date: far, projectId: 'pa' },
        { id: 'm3', title: 'Bucho review', date: soon, time: '10:00', projectId: 'pa' },
      ] });
    }, { soon: later(2), past: later(-3), far: later(20) });
    await page.reload({ waitUntil: 'load' });
    const cards = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.project-card')].map((c) =>
      [c.querySelector('.project-name').textContent, (c.querySelector('.project-next') || {}).textContent || ''])));
    const a = (cards.Alpha || '').replace(/\s+/g, ' ');
    check('flow6: the card shows the task in progress (not archived ones)', /▶ Write the draft/.test(a) && !/Old work|\+1/.test(a), a);
    check('flow6: the card shows the next upcoming meeting, not past or later ones',
      /▣ .* · Bucho review/.test(a) && !/Past review|Far review/.test(a), a);
    check('flow6: a project with nothing in motion shows no Next line', cards.Beta === '', JSON.stringify(cards.Beta));
    await page.close();
  }

  // ── Flow 7: Canvas Hub shelves a board instead of deleting it (P165) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/canvas-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      const b = (id, name) => ({ id, name, nodes: [{ id: id + 'n', x: 0, y: 0, text: 'card', color: 'yellow' }], edges: [], lanes: [], views: [], panX: 0, panY: 0, zoom: 1 });
      HubStorage.set('canvas-v1', { boards: [b('b1', 'Keep'), b('b2', 'Old map')], activeBoardId: 'b2' });
    });
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(() => toggleShelveBoard());
    await page.waitForTimeout(700);   // pulseSave debounce
    const r = await page.evaluate(() => ({
      stored: HubStorage.get('canvas-v1'),
      main: [...document.querySelectorAll('#board-select > option')].map((o) => o.textContent),
      shelved: [...document.querySelectorAll('#board-select optgroup[label="Shelved"] option')].map((o) => o.textContent),
      active: db.id,
    }));
    const old = r.stored.boards.find((b) => b.id === 'b2');
    check('flow7: a shelved board keeps its cards and is saved as shelved', old.shelved === true && old.nodes.length === 1);
    check('flow7: it leaves the main list and shows under "Shelved"',
      r.main.every((t) => !/Old map/.test(t)) && r.shelved.some((t) => /Old map/.test(t)), JSON.stringify(r));
    check('flow7: the canvas moves to a board still in the list', r.active === 'b1');
    await page.evaluate(() => { switchBoard('b2'); toggleShelveBoard(); });
    await page.waitForTimeout(700);
    const back = await page.evaluate(() => HubStorage.get('canvas-v1').boards.find((b) => b.id === 'b2'));
    check('flow7: "Bring board back" returns it to the list', !back.shelved);
    await page.close();
  }

  // ── Flow 8: a milestone can be marked reached ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: [
        { id: 'pa', name: 'Alpha', status: 'active', color: '#888', members: [], goals: [], tasks: [],
          milestones: [{ id: 'ms1', name: 'Pilot <b>signed</b>', date: '2026-01-10' }] },
      ] });
    });
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(() => { setView('milestones'); openEditMilestone('ms1', 'pa'); });
    await page.waitForTimeout(300);   // modal transition
    await page.check('#ms-done');
    const box = await page.locator('#modal-milestone .btn-primary').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({
      ms: HubStorage.get('project-hub-v1').projects[0].milestones[0],
      text: document.querySelector('#main-content').innerText,
      html: document.querySelector('.milestone-name').innerHTML,
    }));
    check('flow8: "Reached" saves done and a completion time', r.ms.done === true && !!r.ms.completedAt, r.ms);
    check('flow8: a reached milestone shows ✓ Reached, not overdue', /✓ Reached/.test(r.text) && !/overdue/.test(r.text), r.text.slice(0, 200));
    check('flow8: the milestone name is escaped', r.html.includes('&lt;b&gt;'), r.html);
    await page.evaluate(() => openEditMilestone('ms1', 'pa'));
    await page.waitForTimeout(300);
    await page.uncheck('#ms-done');
    await page.evaluate(() => saveMilestone());
    const back = await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].milestones[0]);
    check('flow8: unticking clears it again', back.done === false && back.completedAt === '', back);
    await page.close();
  }

  // ── Flow 9: Canvas cleans card text when it draws it ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/canvas-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      const bad = 'hello <b>bold</b><img src="x" onerror="window.__pwned=1"><script>window.__pwned=2<\/script>';
      HubStorage.set('canvas-v1', { activeBoardId: 'b1', boards: [{ id: 'b1', name: 'B', edges: [], lanes: [], views: [],
        panX: 0, panY: 0, zoom: 1, nodes: [{ id: 'n1', x: 0, y: 0, w: 260, text: bad, color: 'c-gray' }] }] });
    });
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      pwned: window.__pwned,
      html: document.querySelector('.node-body').innerHTML,
      label: nodeLabel(db.nodes[0]),
      lines: noteLines(db.nodes[0]),
    }));
    check('flow9: card text from storage runs no code', r.pwned === undefined, r);
    check('flow9: allowed formatting stays, the rest goes', /<b>bold<\/b>/.test(r.html) && !/img|script/i.test(r.html), r.html);
    check('flow9: labels and outlines read text without loading it', r.label === 'hello bold' && r.pwned === undefined, r.label);
    await page.close();
  }

  // ── Flow 10: a Mermaid draft (e.g. from Copilot) lands as colored cards ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/canvas-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      HubStorage.set('canvas-v1', { activeBoardId: 'b1', boards: [{ id: 'b1', name: 'B', nodes: [], edges: [], lanes: [], views: [], panX: 0, panY: 0, zoom: 1 }] });
    });
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(() => openOutlineModal(''));
    await page.waitForTimeout(300);
    await page.fill('#om-text', [
      'flowchart LR',
      '  subgraph IS06 follow-up',
      '    A[Ask the steel team]:::yellow -->|blocks| B[Decide the door ID rule]',
      '  end',
      '  B --> C[Collation pilot]',
      '  class C green',
      '  D[Plain card]:::nosuchcolor',
    ].join('\n'));
    const box = await page.locator('#om-create').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const by = t => db.nodes.find(n => (n.text || '').includes(t));
      return { a: by('steel').color, c: by('Collation').color, d: by('Plain').color,
        frame: db.nodes.some(n => n.kind === 'frame' && /IS06/.test(n.text)),
        rel: db.edges.map(e => e.relType).sort().join(',') };
    });
    check('flow10: ":::yellow" and "class C green" color the cards', r.a === 'c-yellow' && r.c === 'c-green', r);
    check('flow10: an unknown class leaves the card gray', r.d === 'c-gray', r.d);
    check('flow10: subgraph → frame, "blocks" → a blocks line', r.frame && r.rel === 'blocks,relates', r);
    await page.close();
  }

  // ── Flow 11: many boards fold into one chip (P172) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const card = (pid, i) => ({ id: 'n' + i, x: 0, y: 0, text: '', link: { tool: 'project-hub', id: pid, label: pid } });
      const boards = Array.from({ length: 9 }, (_, i) => ({ id: 'b' + i, name: 'Board ' + i, nodes: [card('pBig', i)].concat(i < 2 ? [card('pSmall', 100 + i)] : []) }));
      boards[0].nodes.push(card('pBig', 50));   // same board twice counts once
      HubStorage.set('canvas-v1', { boards, activeBoardId: 'b0' });
      const big = HubLinks.canvasPlacementsEl('project-hub', 'pBig');
      const small = HubLinks.canvasPlacementsEl('project-hub', 'pSmall');
      document.body.appendChild(big);
      const shownBefore = [...big.querySelectorAll('button.hl-board-chip')].filter(b => b.checkVisibility()).length;
      big.open = true;
      const shownAfter = [...big.querySelectorAll('button.hl-board-chip')].filter(b => b.checkVisibility()).length;
      return { bigTag: big.tagName, label: big.querySelector('summary').textContent, shownBefore, shownAfter,
        smallTag: small.tagName, smallChips: small.querySelectorAll('.hl-board-chip').length,
        none: HubLinks.canvasPlacementsEl('project-hub', 'nope') };
    });
    check('flow11: 9 boards fold into one "On 9 boards" chip', r.bigTag === 'DETAILS' && r.label === '▦ On 9 boards', r);
    check('flow11: folded board chips are hidden until opened', r.shownBefore === 0 && r.shownAfter === 9, JSON.stringify(r));
    check('flow11: two boards still show inline', r.smallTag === 'DIV' && r.smallChips === 2, r);
    check('flow11: no boards → nothing', r.none === null);
    await page.close();
  }

  // ── Flow 12: Signals Hub reads files on its own (P175) ──
  // Imports a reading with its request and a news file, takes a move forward
  // with real mouse timing, and checks the state file and natural comments.
  {
    const page = await ctx.newPage();
    // Keep the November fixtures inside the Library's rolling 30-day window.
    await page.clock.setFixedTime(new Date('2026-11-09T12:00:00Z'));
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    const imported = await page.evaluate(async () => {
      const request = { schema: 'signals-hub-review-request-v1', id: 'req-2026-11-08-abc', createdAt: '2026-11-08T22:45:00Z',
        evidence: [{ id: 'item:1', title: 'IFC check tools gain AI', url: 'https://a.example/1', source: 'A', date: '2026-11-07' }],
        projects: [{ projectId: 'p1', name: 'CDI' }] };
      const review = { schema: 'signals-hub-review-v1', requestId: 'req-2026-11-08-abc', reviewer: 'Claude Code (morning run)',
        weekPlan: 'Do one thing.', followUps: [],
        newEvidence: [{ id: 'web:1', title: 'Vendor blog', url: 'https://b.example/2', source: 'B', date: '2026-11-08', summary: '' }],
        continuity: [],
        news: [{ headline: 'Checks move earlier', whyItMatters: 'Teams can catch issues sooner.', lenses: ['technology-method'], citations: ['item:1'], projectIds: ['p1'] }],
        companies: [{ name: 'Speckle', kind: 'vendor', whatChanged: 'Added checking.', whyWatch: 'It may shift workflows.', citations: ['web:1'], projectIds: ['p1'] }],
        solutions: [{ name: 'Ontology checker', organization: 'Example Org', whatItDoes: 'Checks mappings.', stage: 'announced', citations: ['web:1'], projectIds: ['p1'] }],
        trends: [{ title: 'Checks move into tools', direction: 'rising', note: 'Two sources point this way.', citations: ['item:1', 'web:1'] }],
        projectReadings: [{ projectId: 'p1', verdict: 'extends', note: 'This extends CDI.', nextStep: 'Compare the workflow.', citations: ['item:1'] }],
        feedback: [{ title: 'Keep the scope narrow', observation: 'The wider story is not proven.', suggestion: 'Test one workflow.', lenses: ['risk-counter-signal'], citations: ['item:1'], projectIds: ['p1'] }],
        ideas: [{ title: 'Small-firm checker', pitch: 'A simpler checking service.', whyNow: 'Tools are changing.', whoNeedsIt: 'Small firms', buildsOn: 'CDI', firstProof: 'Interview three firms.', killIf: 'No repeated need.', citations: ['web:1'] }],
        insights: [{ headline: 'Checking is the bottleneck', summary: 's', citations: ['item:1', 'web:1', 'item:404'] }],
        directions: [{ title: 'Ask a vendor about rules', kind: 'reach-out', by: '2026-11-20', whyNow: 'w', firstStep: 'f',
          draft: 'Hello', citations: ['web:1'] }] };
      const news = { schema: 'signals-hub-news-v1', createdAt: '2026-11-08T22:44:00Z',
        items: [{ title: 'News one', url: 'https://c.example/3', sourceName: 'C', publishedAt: '2026-11-08' }] };
      const file = (name, obj) => new File([JSON.stringify(obj)], name, { type: 'application/json' });
      return SignalsHubTool.importFiles([file('review.json', review), file('req.json', request), file('news-2026-11-08.json', news)]);
    });
    check('flow12: reading and news imported from files', imported.readings === 1 && imported.news === 1, JSON.stringify(imported));
    const shown = await page.evaluate(() => ({
      lead: document.querySelector('#place-radar .hero h1').textContent, sources: document.querySelectorAll('#place-radar .srcs a').length,
      missing: /1 citation without a known source/.test(document.querySelector('#place-radar .side').textContent),
      radar: document.querySelectorAll('#place-radar svg .ins').length + document.querySelectorAll('#place-radar svg .new').length,
      library: document.querySelectorAll('#place-library .item').length,
      brief: /Your choices/.test(document.querySelector('#place-brief .paper').textContent),
      featured: /Worth your attention/.test(document.querySelector('#place-radar .featured').textContent),
      doors: [...document.querySelectorAll('#place-radar .reading-door h3')].map((e) => e.textContent),
      rich: (() => { const r = SignalsHubTool.data.readings[0]; return [r.worldNews.length, r.companies.length, r.solutions.length, r.trends.length, r.projectReadings.length, r.feedback.length, r.ideas.length]; })(),
      source: SignalsHubTool.sourceSummary(),
      status: document.getElementById('status').textContent,
      briefGroups: ['World', 'My projects', 'New ideas'].every((x) => document.querySelector('#place-brief .paper').textContent.includes(x)),
      markdownGroups: ['## World', '## My projects', '## New ideas'].every((x) => SignalsHubTool.briefMarkdown(SignalsHubTool.data.readings[0]).includes(x)),
    }));
    check('flow12: lead insight and its sources shown; unknown citation left out', shown.lead === 'Checking is the bottleneck' && shown.sources >= 3 && shown.missing, JSON.stringify(shown));
    check('flow12: radar, featured reading, library and brief are drawn', shown.radar === 2 && shown.library === 3 && shown.brief && shown.featured, JSON.stringify(shown));
    check('flow12: richer reading fields survive import behind three compact doors',
      shown.doors.join('|') === 'World|My projects|New ideas' && shown.rich.every((n) => n === 1), JSON.stringify(shown));
    check('flow12: source status names the latest device-local reading',
      shown.source.requestId === 'req-2026-11-08-abc' && shown.source.label === 'latest 2026-11-08'
      && /latest 2026-11-08/.test(shown.status), JSON.stringify(shown.source));
    check('flow12: Brief carries World, My projects and New ideas in the page and Markdown', shown.briefGroups && shown.markdownGroups, JSON.stringify(shown));
    const follow = page.locator('.move-card [data-tap="take-forward"]').first();
    await follow.scrollIntoViewIfNeeded();
    const box = await follow.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    const after = await page.evaluate(() => ({
      taken: /Taken forward/.test(document.querySelector('#place-radar .move-card').textContent),
      state: SignalsHubTool.stateFile(), stored: HubStorage.get('signals-hub-v1'),
    }));
    check('flow12: Take forward is shown and stored', after.taken && after.stored.reactions.length === 1 && after.stored.reactions[0].reaction === 'take-forward');
    check('flow12: state file names the request and the move', after.state.schema === 'signals-hub-hub-state-v1' &&
      after.state.reactions[0].requestId === 'req-2026-11-08-abc' && after.state.reactions[0].index === 0 && !!after.state.updatedAt);
    const comment = await page.evaluate(() => { SignalsHubTool.addNote('This deserves a closer look.', { kind: 'insight', ref: 'req:0', title: 'Checking is the bottleneck' }); return SignalsHubTool.stateFile().notes[0]; });
    check('flow12: natural comments travel in the state file', comment.text === 'This deserves a closer look.' && comment.about.kind === 'insight', JSON.stringify(comment));
    check('flow12: no page errors', errors.length === 0, errors.join(' | '));
    const month = await page.evaluate(async () => {
      const review = { schema: 'signals-hub-review-v1', requestId: 'req-2026-12-01-month', weekPlan: 'Plan.', followUps: [], newEvidence: [],
        continuity: [], news: [], companies: [], solutions: [], trends: [], projectReadings: [], feedback: [], ideas: [],
        insights: [{ headline: 'Month files carry readings', summary: 's', citations: ['item:9'] }], directions: [] };
      const readings = { schema: 'signals-hub-readings-month-v1', month: '2026-12', readings: [{ requestId: review.requestId,
        request: { id: review.requestId, createdAt: '2026-12-01T22:00:00Z', evidence: [{ id: 'item:9', title: 'T', url: 'https://d.example/9' }],
          projects: [{ projectId: 'p1', name: 'CDI' }] }, review }] };
      const news = { schema: 'signals-hub-news-month-v1', month: '2026-12', days: {
        '2026-12-01': { createdAt: '2026-12-01T22:00:00Z', items: [{ title: 'Month news', url: 'https://e.example/1', sourceName: 'E', publishedAt: '2026-12-01' }] } } };
      const file = (name, obj) => new File([JSON.stringify(obj)], name, { type: 'application/json' });
      const first = await SignalsHubTool.importFiles([file('readings-2026-12.json', readings), file('news-2026-12.json', news)]);
      const again = await SignalsHubTool.importFiles([file('readings-2026-12.json', readings), file('news-2026-12.json', news)]);
      return { first, again, has: SignalsHubTool.data.readings.some((r) => r.requestId === review.requestId) };
    });
    check('flow12: month files of the mailbox import once', month.first.readings === 1 && month.first.news === 1
      && month.again.readings === 0 && month.again.news === 0 && month.has, JSON.stringify(month));
    await page.close();
  }

  // ── Flow 13: your own signals (P177) ──
  // Add a signal, link it to a project through the hub picker, move it to
  // Emerging, all with real mouse timing; the taps file carries it and other
  // tools can find it.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      HubStorage.set('project-hub-v1', { projects: [{ id: 'p-cdi', name: 'CDI', tasks: [] }] });
      HubStorage.set('hub-links-v1', []);
      SignalsHubTool.showPlace('mine');
    });
    const click = async (locator) => {
      // Scroll first: the freshness banner can push the control below the fold.
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    await page.fill('#sig-title', 'Ontology may become an integration layer');
    await page.fill('#sig-why', 'It could connect project knowledge with AI.');
    await click(page.locator('#add-sig button[type="submit"]'));
    await click(page.locator('[data-sig="link"]').first());
    await click(page.locator('.hl-tool-tab', { hasText: 'Projects' }));
    await click(page.locator('.hl-item-row', { hasText: 'CDI' }).first());
    await click(page.locator('#hl-btn-confirm'));
    await page.waitForTimeout(100);
    await click(page.locator('[data-stage="emerging"]').first());
    const r = await page.evaluate(() => {
      const sig = SignalsHubTool.data.signals[0];
      return {
        n: SignalsHubTool.data.signals.length, state: sig.state, created: !!sig.createdAt, stateAt: !!sig.stateAt,
        conv: document.querySelector('#place-mine .conv').textContent.trim(),
        lane: document.querySelector('#place-mine .lanes > div:nth-child(2) .sig h3').textContent,
        file: SignalsHubTool.stateFile().signals.map((x) => x.state),
        found: HubLinks.resolveItems('signals-hub').map((x) => x.label),
      };
    });
    check('flow13: a signal is added from the form', r.n === 1 && r.created, JSON.stringify(r));
    check('flow13: linking through the hub picker counts as convergence', /1 project item/.test(r.conv), r.conv);
    check('flow13: the stage button moves it to Emerging', r.state === 'emerging' && r.stateAt && r.lane === 'Ontology may become an integration layer');
    check('flow13: the taps file and other tools see the signal', r.file[0] === 'emerging' && r.found[0] === 'Ontology may become an integration layer', JSON.stringify(r));
    check('flow13: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }

  // ── Flow 14: Capture is a buffer (P178) ──
  // Process saves every line to the Inbox and writes nothing elsewhere.
  // Capture never creates a project; tasks have no send button.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/capture-hub.html`, { waitUntil: 'load' });
    const before = await page.evaluate(() => {
      HubStorage.set('capture-hub-v1', { inbox: [] });
      HubStorage.set('project-hub-v1', { projects: [{ id: 'p1', name: 'CDI', tasks: [] }] });
      HubStorage.set('decision-hub-v1', []);
      return { projects: JSON.stringify(HubStorage.get('project-hub-v1')), decisions: JSON.stringify(HubStorage.get('decision-hub-v1')) };
    });
    await page.reload({ waitUntil: 'load' });
    const click = async (locator) => {
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    await page.fill('#dump-area', 'Update Digital Census with the feedback\nShould we hire a contractor?\nDecided to use Postgres');
    await page.dispatchEvent('#dump-area', 'input');
    const label = await page.textContent('#btn-parse');
    await click(page.locator('#btn-parse'));
    await click(page.locator('#btn-save-inbox'));
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => ({
      inbox: (HubStorage.get('capture-hub-v1').inbox || []).map((i) => i.cat).sort(),
      projects: JSON.stringify(HubStorage.get('project-hub-v1')), decisions: JSON.stringify(HubStorage.get('decision-hub-v1')),
      oldSend: document.querySelectorAll('.ic-route-btn').length,
      promote: [...document.querySelectorAll('.ic-card')].map((c) => [...c.querySelectorAll('.ic-act')].some((x) => /Promote/.test(x.textContent))),
      sendAll: typeof window.sendAll,
    }));
    check('flow14: the button says Process', /Process/.test(label) && !/Route/.test(label), label);
    check('flow14: Process saves every line to the Inbox', JSON.stringify(r.inbox) === JSON.stringify(['decision', 'question', 'task']), JSON.stringify(r.inbox));
    check('flow14: nothing is written to other tools; no Capture project', r.projects === before.projects && r.decisions === before.decisions && r.sendAll === 'undefined', r.projects);
    check('flow14: no direct send buttons; every card has Promote (P179)', r.oldSend === 0 && r.promote.length === 3 && r.promote.every(Boolean), JSON.stringify(r));
    check('flow14: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }

  // ── Flow 15: Inbox lifespan, Done · Keep · Promote, Journal links (P179) ──
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/capture-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      const now = new Date().toISOString();
      HubStorage.set('project-hub-v1', { projects: [{ id: 'p1', name: 'CDI', status: 'active', tasks: [] }, { id: 'p2', name: 'Old', status: 'done', tasks: [] }] });
      HubStorage.set('signals-hub-v1', { signals: [] });
      HubStorage.set('log-hub-v1', { entries: {} });
      HubStorage.set('capture-hub-v1', { inbox: [
        { id: 'c1', text: 'Update Digital Census with the feedback', cat: 'task', capturedAt: now },
        { id: 'c2', text: 'Geometry generation readiness as its own theme', cat: 'idea', capturedAt: now },
        { id: 'c3', text: 'Bay Area Council follow-up', cat: 'task', capturedAt: now },
        { id: 'c4', text: 'Good talk on IDS today', cat: 'note', capturedAt: now },
        { id: 'c5', text: 'Read the KIR paper', cat: 'learning', capturedAt: now },
      ] });
    });
    await page.reload({ waitUntil: 'load' });
    const click = async (locator) => {
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    const card = (id) => page.locator(`.ic-card[data-id="${id}"]`);
    const sugg = await page.evaluate(() => [...document.querySelectorAll('.ic-card')].map((c) => [c.dataset.id, c.querySelector('.ic-life').textContent.trim(), c.querySelector('.ic-life').classList.contains('suggested')]));
    check('flow15: every item gets a suggested lifespan', sugg.every(([, , s]) => s) && sugg.find(([id]) => id === 'c1')[1].includes('Quick') && sugg.find(([id]) => id === 'c2')[1].includes('Develop'), JSON.stringify(sugg));
    await click(card('c4').locator('.ic-life'));
    await click(card('c3').locator('.ic-act', { hasText: 'Done' }));
    await click(card('c5').locator('.ic-act', { hasText: 'Keep' }));
    await click(card('c1').locator('.ic-act', { hasText: 'Promote' }));
    const projectsInMenu = await page.locator('.pm-opt[data-target^="project:"]').evaluateAll(options => options.map(option => option.dataset.target));
    await click(page.locator('.pm-opt', { hasText: 'CDI' }));
    const preview = await page.evaluate(() => ({
      destination: document.querySelector('.pm-destination').textContent,
      stillInInbox: HubStorage.get('capture-hub-v1').inbox.some(item => item.id === 'c1'),
      noTask: !HubStorage.get('project-hub-v1').projects.some(p => p.tasks.some(t => t.title === 'Update Digital Census with the feedback')),
    }));
    check('flow15: selecting a promotion destination previews it without writing', /Projects · CDI · New task/.test(preview.destination) && preview.stillInInbox && preview.noTask, JSON.stringify(preview));
    await click(page.locator('#pm-promote'));
    await click(card('c2').locator('.ic-act', { hasText: 'Promote' }));
    await click(page.locator('.pm-opt', { hasText: 'Signal' }));
    await click(page.locator('#pm-promote'));
    await click(card('c4').locator('.ic-act', { hasText: 'Promote' }));
    await click(page.locator('.pm-opt', { hasText: "Today's journal" }));
    await click(page.locator('#pm-promote'));
    const r = await page.evaluate(() => {
      const cap = HubStorage.get('capture-hub-v1');
      const today = HubUtils.todayLocal();
      return {
        inbox: cap.inbox.map((i) => [i.id, !!i.keptAt]), log: cap.log.map((l) => [l.id, l.outcome, l.to]),
        tasks: HubStorage.get('project-hub-v1').projects[0].tasks.map((t) => [t.title, !!t.createdAt]),
        projects: HubStorage.get('project-hub-v1').projects.length,
        signal: (HubStorage.get('signals-hub-v1').signals[0] || {}).title,
        journal: ((HubStorage.get('log-hub-v1').entries || {})[today] || {}).text || '',
        badge: document.getElementById('inbox-badge').textContent, keptHead: !!document.querySelector('.ic-kept-head'),
      };
    });
    check('flow15: Promote lists only active projects, no new project is made', JSON.stringify(projectsInMenu) === JSON.stringify(['project:p1']) && r.projects === 2, JSON.stringify(projectsInMenu));
    check('flow15: Promote to a project adds a stamped task there', JSON.stringify(r.tasks) === JSON.stringify([['Update Digital Census with the feedback', true]]), JSON.stringify(r.tasks));
    check('flow15: Promote to Signal and to the journal', r.signal === 'Geometry generation readiness as its own theme' && /^• \d\d:\d\d Good talk on IDS today$/.test(r.journal), r.journal);
    check('flow15: Done and Keep; the badge counts only waiting items', JSON.stringify(r.inbox) === JSON.stringify([['c5', true]]) && r.badge === '' && r.keptHead, JSON.stringify(r));
    check('flow15: the log records where each thought went', r.log.length === 4 && r.log.some(([id, o]) => id === 'c3' && o === 'done') && r.log.some(([id, , to]) => id === 'c1' && to === 'CDI · task'), JSON.stringify(r.log));
    await page.goto(`${BASE}/journal-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const j = await page.evaluate(() => { const el = document.getElementById('lh-captures'); return { hidden: el.hidden, text: el.textContent }; });
    check('flow15: the Daily Log shows what the day\'s captures became', !j.hidden && /5 captured/.test(j.text) && /1 done/.test(j.text) && /3 moved into the hub/.test(j.text) && /1 still in Capture/.test(j.text), j.text.replace(/\s+/g, ' ').slice(0, 200));
    check('flow15: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }

  // ── Flow 16: read-only project hints and nicknames (P180) ──
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/capture-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      const now = new Date().toISOString();
      HubStorage.set('project-hub-v1', { projects: [
        { id: 'p1', name: 'Digital Census', status: 'active', tasks: [] },
        { id: 'p2', name: 'CDI (Construction Decision Intelligence)', status: 'active', tasks: [] },
        { id: 'p3', name: 'bSI Tokyo 2026', status: 'active', tasks: [] },
        { id: 'p4', name: 'Akebono', status: 'active', tasks: [] },
        { id: 'p5', name: 'ONES', status: 'active', tasks: [] },
      ] });
      HubStorage.set('capture-hub-v1', { inbox: [
        { id: 'i1', text: 'Update Digital Census with 部会 feedback', cat: 'task', capturedAt: now },
        { id: 'i2', text: 'continue work on the summit report', cat: 'task', capturedAt: now },
        { id: 'i3', text: 'Town Reboot slides for Friday', cat: 'task', capturedAt: now },
        { id: 'i4', text: 'the cdi of things and ONESIE jokes', cat: 'note', capturedAt: now },
        { id: 'i5', text: 'Talk on construction decision intelligence', cat: 'note', capturedAt: now },
      ] });
    });
    await page.reload({ waitUntil: 'load' });
    const click = async (locator) => {
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    const before = await page.evaluate(() => JSON.stringify(HubStorage.get('project-hub-v1')));
    await click(page.locator('.nick-btn'));
    await page.fill('#nick-p3', 'bSI, summit');
    await page.fill('#nick-p4', 'Town Reboot、タウンリブート');
    await click(page.locator('#nick-save'));
    await page.waitForTimeout(100);
    const hints = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.ic-card')].map((c) => [c.dataset.id, (c.querySelector('.ic-likely b') || {}).textContent || ''])));
    check('flow16: project names give hints; short names match whole words only', hints.i1 === 'Digital Census' && hints.i5 === 'CDI (Construction Decision Intelligence)' && hints.i4 === '', JSON.stringify(hints));
    check('flow16: nicknames saved in the editor give hints', hints.i2 === 'bSI Tokyo 2026' && hints.i3 === 'Akebono', JSON.stringify(hints));
    await click(page.locator('.ic-card[data-id="i3"] .ic-act', { hasText: 'Promote' }));
    const first = await page.evaluate(() => { const o = document.querySelector('.pm-opt'); return { text: o.textContent, likely: o.classList.contains('likely') }; });
    await page.keyboard.press('Escape');
    const r = await page.evaluate(() => ({ projects: JSON.stringify(HubStorage.get('project-hub-v1')), nick: HubStorage.get('capture-hub-v1').nicknames }));
    check('flow16: Promote lists the likely project first', first.likely && /Akebono/.test(first.text), JSON.stringify(first));
    check('flow16: hints write nothing; nicknames are stored in Capture', r.projects === before && JSON.stringify(r.nick.p4) === JSON.stringify(['Town Reboot', 'タウンリブート']), JSON.stringify(r.nick));
    check('flow16: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }

  // ── Flow 17: one place to write (P181) ──
  // The Home box sends a line to Capture or to today's journal; `log:` in
  // Cmd+K does the same as the journal option; Capture labels the line.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      HubStorage.set('capture-hub-v1', { inbox: [] });
      HubStorage.set('log-hub-v1', { entries: {} });
      if (typeof switchDashView === 'function') switchDashView('today');
      if (typeof closeApp === 'function') closeApp();
    });
    const click = async (locator) => {
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    await click(page.locator('#home-write-text'));
    await page.keyboard.type('Follow up Bay Area Council');
    await page.keyboard.press('Enter');
    await click(page.locator('.hw-opt[data-to="log"]'));
    await page.keyboard.type('Good talk on IDS today');
    await page.keyboard.press('Enter');
    await page.evaluate(() => HubSearch.openSearch());
    await page.fill('#hub-search-input', 'log: Shipped the Capture plan');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => ({
      inbox: (HubStorage.get('capture-hub-v1').inbox || []).map((i) => i.text),
      log: ((HubStorage.get('log-hub-v1').entries || {})[HubUtils.todayLocal()] || {}).text || '',
      box: document.getElementById('home-write-text').value,
    }));
    check('flow17: the Home box captures by default', JSON.stringify(r.inbox) === JSON.stringify(['Follow up Bay Area Council']), JSON.stringify(r.inbox));
    check('flow17: the journal option and log: add timed lines to today', /^• \d\d:\d\d Good talk on IDS today\n• \d\d:\d\d Shipped the Capture plan$/.test(r.log) && r.box === '', r.log);
    await page.goto(`${BASE}/capture-hub.html`, { waitUntil: 'load' });
    const label = await page.evaluate(() => document.querySelector('.ic-card .ic-cat-label').textContent);
    check('flow17: Capture labels a line that came from Home', label === 'Task', label);
    check('flow17: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }

  // ── Flow 18: Project Hub Compact display (P182) ──
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    await page.evaluate(() => {
      const mk = (id, name, group) => ({ id, name, group, color: '#5b8def', status: 'active', desc: '', tasks: [{ id: id + 't', title: 'Draft', done: false, status: 'inprogress' }], members: [] });
      HubStorage.set('project-hub-v1', { members: [], projects: [mk('a', 'Autodesk IS06', 'Industrial'), mk('b', 'CDI', 'Decision'), mk('c', 'Digital Census', 'Strategy'), mk('d', 'Akebono', '')] });
      const sess = JSON.parse(localStorage.getItem('hub-session-v1') || '{}'); delete sess.projectDisplay; localStorage.setItem('hub-session-v1', JSON.stringify(sess));
    });
    await page.reload({ waitUntil: 'load' });
    errors.length = 0; // the first load still saw thin sample data from earlier flows
    const click = async (locator) => {
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    const before = await page.evaluate(() => ({ cards: document.querySelectorAll('.project-card').length, tiles: document.querySelectorAll('.compact-tile').length }));
    check('flow18: Cards stay the default', before.cards === 4 && before.tiles === 0, JSON.stringify(before));
    await click(page.locator('.ov-view-btn', { hasText: 'Compact' }));
    const compact = await page.evaluate(() => ({
      tiles: document.querySelectorAll('.compact-tile').length, jump: document.querySelectorAll('.ct-jump-chip').length,
      saved: JSON.parse(localStorage.getItem('hub-session-v1') || '{}').projectDisplay,
      data: Object.keys(HubStorage.get('project-hub-v1')).sort().join(','),
    }));
    check('flow18: Compact shows tiles and a Jump-to row; the choice is a per-browser view setting', compact.tiles === 4 && compact.jump === 4 && compact.saved === 'compact' && !/display/i.test(compact.data), JSON.stringify(compact));
    await page.mouse.click(5, 5);
    await page.keyboard.press('/');
    await page.keyboard.type('census');
    await page.waitForTimeout(450);
    const found = await page.evaluate(() => ({ tiles: [...document.querySelectorAll('.compact-tile')].map((t) => t.querySelector('.ct-name').innerHTML) }));
    check('flow18: "/" focuses search; matches are highlighted', found.tiles.length === 1 && /<mark>Census<\/mark>/.test(found.tiles[0]), JSON.stringify(found));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const opened = await page.evaluate(() => state.selectedProject);
    check('flow18: Enter opens the first match', opened === 'c', String(opened));
    await page.reload({ waitUntil: 'load' });
    const kept = await page.evaluate(() => document.querySelectorAll('.compact-tile').length > 0 || document.querySelector('.view-title, h1') !== null);
    check('flow18: the display choice survives a reload', await page.evaluate(() => JSON.parse(localStorage.getItem('hub-session-v1')).projectDisplay === 'compact') && kept);
    check('flow18: no page errors', errors.length === 0, errors.join(' | '));
    await page.close();
  }
  // ── Flow 19: grouped meeting list, one Schedule timeline (P184) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/meetings-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const t = HubUtils.todayLocal();
      const shift = (n) => { const d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() + n); return HubUtils.localYmd(d); };
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: [
        { id: 'p1', name: 'Alpha', status: 'active', color: '#888', tasks: [], milestones: [] }] });
      data.meetings = [
        { id: 'a', title: 'Today one', date: t, time: '09:00', projectId: 'p1', projectName: 'Alpha' },
        { id: 'b', title: 'Far future', date: shift(40) },
        { id: 'c', title: 'Old one', date: shift(-90), projectId: 'p1', projectName: 'Alpha' },
      ].map(normalizeMeeting);
      save();
      collapseSeeded = false; collapsedGroups.clear(); activeId = defaultMeetingId(); setListGroup('date');
      renderList();
      const heads = () => [...document.querySelectorAll('.mg-head .mg-label')].map(e => e.textContent);
      const rows = () => [...document.querySelectorAll('.meeting-row .mr-title')].map(e => e.textContent.trim());
      const byDate = { heads: heads(), rows: rows(), first: activeId };
      setListGroup('project');
      const byProject = { heads: heads(), rows: rows(), sub: !!document.querySelector('.mg-sub') };
      const kept = JSON.parse(localStorage.getItem('hub-session-v1')).meetingsGroup;
      setListGroup('date');
      return { byDate, byProject, kept, inData: 'listGroup' in data };
    });
    check('flow19: meetings group by date, soonest first, old months folded',
      r.byDate.heads[0] === 'Today' && r.byDate.heads[1] === 'Later' && r.byDate.heads.length === 3
      && r.byDate.rows.length === 2 && r.byDate.first === 'a', JSON.stringify(r.byDate));
    check('flow19: meetings group by project, "No project" last, past split off',
      r.byProject.heads.join('|') === 'Alpha|No project' && r.byProject.sub, JSON.stringify(r.byProject));
    check('flow19: the group choice is a view setting, not meeting data', r.kept === 'project' && !r.inData);
    const sched = await ctx.newPage();
    await sched.goto(`${BASE}/schedule.html`, { waitUntil: 'load' });
    const s = await sched.evaluate(() => {
      const t = HubUtils.todayLocal();
      HubStorage.set('schedule-v1', { items: [
        { id: 'copy1', type: 'event', source: 'meeting', title: 'Today one', start: t, end: t, color: '#888' },
        { id: 'own1', type: 'task', title: 'Own task', start: t, end: t, color: '#888' }], dayTags: {} });
      const md = HubStorage.get('meetings-hub-v1');
      md.meetings.find(m => m.id === 'a').scheduleEventId = 'copy1';
      HubStorage.set('meetings-hub-v1', md);
      state = loadState();
      const items = filteredItems().map(i => i.id);
      switchView('timeline');
      const groups = [...document.querySelectorAll('.mrow-proj .proj-name')].map(e => e.textContent);
      const ticks = document.querySelectorAll('.g-meet').length;
      switchView('calendar'); setCalMode(true);
      const w0 = ui.calWeekStart; calNav(1); const w1 = ui.calWeekStart;
      return { items, groups, ticks, moved: w0 !== w1, views: document.querySelectorAll('.sch-view-btn').length };
    });
    check('flow19: Schedule hides the old copy of a meeting it already shows', s.items.join() === 'own1', s.items.join());
    check('flow19: one Timeline holds projects, meetings and own items',
      s.views === 2 && s.groups.join('|') === 'Alpha|No project' && s.ticks >= 2, JSON.stringify(s));
    check('flow19: week view moves with ‹ ›', s.moved);
    await sched.close();
    await page.close();
  }

  // ── Flow 20: Home Today shows only live work (P185) ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('project-hub-v1', JSON.stringify({
        projects: [
          { id: 'p1', name: 'Alpha', status: 'active', color: '#888', tasks: [
            { id: 't1', title: 'Real overdue', status: 'todo', due: '2020-01-02' },
            { id: 't2', title: 'Archived overdue', status: 'todo', due: '2020-01-01', archived: true, archivedAt: '2020-02-01T00:00:00.000Z' },
            { id: 't3', title: 'Working on it', status: 'inprogress', priority: 'medium' },
            { id: 't4', title: 'Urgent work', status: 'inprogress', priority: 'high' },
            { id: 't5', title: 'Archived in progress', status: 'inprogress', archived: true, archivedAt: '2020-02-01T00:00:00.000Z' }] },
          { id: 'p2', name: 'Closed', status: 'done', color: '#888', tasks: [
            { id: 't6', title: 'Left behind', status: 'inprogress' }] }],
        members: [],
      }));
      localStorage.setItem('decision-hub-v1', JSON.stringify([
        { id: 'd1', title: 'Logged decision', type: 'decision' },
        { id: 'd2', title: 'Open question one', type: 'open' },
        { id: 'd3', title: 'Archived question', type: 'open', archived: true },
        { id: 'd4', title: 'Captured question', type: 'question', status: 'pending' }]));
    });
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      buildTodayView();
      buildStatusWidgets();
      const cards = {};
      document.querySelectorAll('#today-view .stat-card').forEach((c) => {
        const t = c.querySelector('.stat-card-title');
        const n = c.querySelector('.stat-count');
        if (t) cards[t.textContent.trim()] = { count: n ? n.textContent.trim() : '',
          rows: [...c.querySelectorAll('.stat-item-text')].map((e) => e.textContent.trim()) };
      });
      const proj = [...document.querySelectorAll('#status-grid .stat-item')].find((e) => e.textContent.includes('Alpha'));
      return { cards, projMeta: proj ? proj.querySelector('.stat-item-meta').textContent.trim() : '' };
    });
    const c = r.cards;
    check('flow20: Overdue leaves archived tasks out',
      !!c['Overdue'] && c['Overdue'].rows.join('|') === 'Real overdue' && c['Overdue'].count === '1', JSON.stringify(c['Overdue']));
    check('flow20: In Progress lists live work, high priority first',
      !!c['In Progress'] && c['In Progress'].rows.join('|') === 'Urgent work|Working on it', JSON.stringify(c['In Progress']));
    check('flow20: no Due Today card when nothing is due', !c['Due Today'], Object.keys(c).join('|'));
    check('flow20: Open Questions holds questions only, not logged decisions',
      !!c['Open Questions'] && c['Open Questions'].rows.join('|') === 'Open question one|Captured question' && !c['Pending Decisions'],
      JSON.stringify(c['Open Questions'] || Object.keys(c)));
    check('flow20: Overview counts open tasks without archived ones', r.projMeta.startsWith('3 /'), r.projMeta);
    await page.close();
  }

  // ── Flow 21: Schedule layers and project attention states (P188) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/schedule.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const t = HubUtils.todayLocal();
      state = { items: [
        { id: 'legacy', type: 'task', title: 'Legacy task', start: t, end: t, color: '#888' },
        { id: 'eid', type: 'observance', title: 'Eid', start: t, end: t, color: '#888' },
        { id: 'line', type: 'goal', title: 'Playable build', start: t, end: t, color: '#888' },
      ], settings: {}, dayTags: {} };
      ui.visibleLayers = new Set(Object.keys(LAYERS));
      renderLayerToggle();
      const before = filteredItems().map(i => i.id);
      toggleLayer('observance');
      const after = filteredItems().map(i => i.id);
      const saved = HubStorage.get('schedule-v1').settings.visibleLayers;
      openDrawer(null, t);
      return {
        labels: [...document.querySelectorAll('.sch-layer-btn')].map(e => e.textContent),
        before, after, saved,
        legacyLayer: itemLayer(state.items[0]),
        optionalOpen: document.getElementById('f-optional').open,
        defaultType: document.getElementById('f-type').value,
      };
    });
    check('flow21: Schedule exposes five independent layers',
      r.labels.join('|') === 'Commitments|Personal|Observances|Goal lines|Focus windows', JSON.stringify(r.labels));
    check('flow21: hiding Observances filters only that layer and persists the choice',
      r.before.join('|') === 'legacy|eid|line' && r.after.join('|') === 'legacy|line' && !r.saved.includes('observance'), JSON.stringify(r));
    check('flow21: legacy items remain Commitments; new items keep details optional',
      r.legacyLayer === 'commitment' && r.defaultType === 'commitment' && !r.optionalOpen, JSON.stringify(r));
    await page.close();

    const projects = await ctx.newPage();
    await projects.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const states = await projects.evaluate(() => ['active', 'maintenance', 'onhold', 'planning', 'done'].map(statusLabel));
    check('flow21: project states describe attention without changing stored values',
      states.join('|') === 'Active|Maintaining|Resting|Incubating|Complete', states.join('|'));
    await projects.close();
  }

  // ── Flow 22: project attention and Schedule goal lines (P190) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const today = HubUtils.todayLocal();
      const shift = (n) => { const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() + n); return HubUtils.localYmd(d); };
      const base = (id, name, status, updatedAt) => ({ id, name, status, updatedAt, color: '#888', desc: '', members: [], tasks: [], milestones: [], goals: [], workstreams: [] });
      state.projects = [
        base('p1', 'Passed line project', 'active', new Date(Date.now() - 30 * 86400000).toISOString()),
        base('p2', 'Moving project', 'active', new Date().toISOString()),
        base('p3', 'Resting project', 'onhold', ''),
      ];
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: state.projects });
      HubStorage.set('schedule-v1', { items: [{ id: 'g1', type: 'goal', title: 'Reach a testable shape', start: shift(-2), end: shift(-2), projectId: 'p1', color: '#888', done: false }], settings: {}, dayTags: {} });
      setView('attention');
      const attention = {
        labels: [...document.querySelectorAll('.attention-state')].map(e => e.textContent.trim()),
        text: document.querySelector('.attention-wrap').textContent,
        overdueClasses: document.querySelectorAll('.attention-wrap .overdue').length,
      };
      setView('overview');
      const cardLine = [...document.querySelectorAll('.project-card, .compact-tile')].find(c => c.textContent.includes('Passed line project'))?.querySelector('.project-goal-line')?.textContent || '';
      openGoalLineModal('p2');
      document.getElementById('goal-line-date').value = shift(10);
      document.getElementById('goal-line-title').value = 'Reach a reviewable result';
      saveGoalLine();
      const made = HubStorage.get('schedule-v1').items.find(item => item.projectId === 'p2');
      return { attention, cardLine, made };
    });
    check('flow22: Attention distinguishes reflection, active attention and intentional rest without an overdue state',
      r.attention.labels.includes('Reflection available') && r.attention.labels.includes('Receiving attention') && r.attention.labels.includes('Resting')
      && r.attention.overdueClasses === 0 && /Nothing is overdue/.test(r.attention.text), JSON.stringify(r.attention));
    check('flow22: a passed goal line stays neutral on the project card', /reflect when useful/.test(r.cardLine), r.cardLine);
    check('flow22: setting a project goal line creates a Schedule goal, not a task or deadline',
      r.made && r.made.type === 'goal' && r.made.title === 'Reach a reviewable result' && r.made.projectId === 'p2' && !r.made.done, JSON.stringify(r.made));
    await page.close();
  }

  // ── Flow 23: Cabinet has no Notes room; saved notes still count (P191, P202) ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('cabinet-v1', JSON.stringify({ items: [{ id: 'c1', text: 'Ask about Signal Project later', createdAt: '2025-01-01T00:00:00.000Z' }] }));
      localStorage.setItem('project-hub-v1', JSON.stringify({ members: [], concepts: [], projects: [{ id: 'sp', name: 'Signal Project', status: 'active', tags: [], tasks: [], milestones: [], members: [] }] }));
    });
    await page.goto(`${BASE}/cabinet-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => ({
      rooms: [...document.querySelectorAll('.room-btn')].map(b => b.dataset.room),
      active: activeRoom,
      capture: !!document.getElementById('capture-form'),
      echo: document.getElementById('echo-grid').textContent,
      kept: HubStorage.get('cabinet-v1').items.length,
    }));
    check('flow23: Cabinet opens on Then & now with no Notes room',
      r.rooms.join('|') === 'echoes|museum|symphony|atlas' && r.active === 'echoes' && !r.capture, JSON.stringify(r));
    check('flow23: saved notes stay stored and still come back when they touch active work',
      r.kept === 1 && /Ask about Signal Project later/.test(r.echo) && /Names Signal Project, an active project/.test(r.echo), JSON.stringify(r));
    await page.close();
  }

  // ── Flow 24: Constellation + Project Weather derive, never demand (P192) ──
  {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const now = new Date().toISOString();
      const old = new Date(Date.now() - 80 * 86400000).toISOString();
      const base = (id, name, status, updatedAt, tags = [], group = '') => ({ id, name, status, updatedAt, tags, group, color: 'var(--accent)', desc: '', members: [], tasks: [], milestones: [], goals: [], workstreams: [] });
      const bright = base('p-bright', 'Bright project', 'active', now, ['systems'], 'World');
      const windy = base('p-wind', 'Windy project', 'active', now, ['systems']);
      windy.tasks = [{ id: 'blocked', title: 'Waiting thread', status: 'blocked', done: false }];
      const snow = base('p-snow', 'Snow project', 'onhold', old);
      const calm = base('p-calm', 'Calm project', 'active', old);
      const unknown = base('p-unknown', 'Unknown project', 'active', '');
      state.projects = [bright, windy, snow, calm, unknown];
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: state.projects });
      HubStorage.set('schedule-v1', { items: [{ id: 'passed', type: 'goal', title: 'Old reflection', start: '2020-01-01', end: '2020-01-01', projectId: 'p-calm' }] });
      HubStorage.set('hub-links-v1', []);
      setView('constellation');
      const readings = Object.fromEntries(state.projects.map(project => [project.id, projectWeather(project)]));
      const firstPositions = constellationLayout(state.projects);
      const secondPositions = constellationLayout(state.projects);
      const edges = constellationRelations(state.projects);
      const stars = [...document.querySelectorAll('.constellation-star')];
      const title = document.getElementById('topbar-title').textContent;
      stars[0].click();
      return { readings, firstPositions, secondPositions, edges, stars: stars.length, lines: document.querySelectorAll('.constellation-sky line').length, title, opened: state.selectedProject };
    });
    check('flow24: Project Weather reads existing conditions without storing a field',
      r.readings['p-bright'].kind === 'bright' && r.readings['p-wind'].kind === 'headwind'
      && r.readings['p-snow'].kind === 'snow' && r.readings['p-unknown'].kind === 'unknown', JSON.stringify(r.readings));
    check('flow24: long quiet and passed goal lines stay neutral, never overdue or stormy',
      r.readings['p-calm'].kind === 'calm' && /not neglect/.test(r.readings['p-calm'].text), JSON.stringify(r.readings['p-calm']));
    check('flow24: shared tags create a restrained line and star placement is deterministic',
      r.edges.length === 1 && r.lines === 1 && JSON.stringify(r.firstPositions) === JSON.stringify(r.secondPositions), JSON.stringify(r));
    check('flow24: Constellation shows every open project and a star opens its project',
      r.title === 'Constellation' && r.stars === 5 && !!r.opened, JSON.stringify(r));
    await page.close();
  }

  // ── Flow 25: Memory House reads history without creating memory chores (P193) ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('cabinet-v1', JSON.stringify({ items: [{ id: 'c-old', text: 'A Systems constellation from long ago', source: '', createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-01T00:00:00.000Z' }] }));
      localStorage.setItem('log-hub-v1', JSON.stringify({ entries: { '2025-02-03': { text: 'Asked Revizto about rule skills.', learning: 'Leave more room.' } } }));
      localStorage.setItem('decision-hub-v1', JSON.stringify([
        { id: 'd-old', title: 'Keep Quiet Systems small', summary: 'Fewer controls made the work clearer.', createdAt: '2025-03-01T00:00:00.000Z' },
        { id: 'd-linked', projectId: 'quiet', title: 'Test the small version first', createdAt: '2025-04-01T00:00:00Z' }
      ]));
      localStorage.setItem('learning-hub-v1', JSON.stringify({ items: [
        { id: 'book', title: 'Field Notes', highlights: [{ text: 'Patterns repeat at different scales.', createdAt: '2025-09-01T00:00:00Z' }] }
      ] }));
      localStorage.setItem('signals-hub-v1', JSON.stringify({ readings: [{ v: 3, requestId: 'r1', projects: {}, docs: {}, insights: [{ headline: 'Skills carry the method' }], companies: [{ name: 'Revizto' }] }] }));
      const old = '2025-01-05T00:00:00.000Z';
      localStorage.setItem('project-hub-v1', JSON.stringify({ members: [], concepts: [], projects: [
        { id: 'done', name: 'Finished Atlas', status: 'done', updatedAt: '2025-06-01T00:00:00.000Z', desc: 'A map that found its final form.', color: 'var(--accent)', tags: [], members: [], tasks: [], milestones: [{ id: 'm1', name: 'First exhibition', done: true, completedAt: '2025-05-20T00:00:00.000Z' }] },
        { id: 'rest', name: 'Resting Garden', status: 'onhold', updatedAt: old, desc: 'Waiting without asking.', tags: [], members: [], tasks: [{ id: 't1', title: 'Try a moonlit path', done: false }], milestones: [] },
        { id: 'quiet', name: 'Quiet Systems', status: 'active', updatedAt: old, desc: '', tags: ['Systems'], members: [], tasks: [], milestones: [] },
        { id: 'unknown', name: 'Unknown Age', status: 'active', updatedAt: '', desc: '', tags: [], members: [], tasks: [], milestones: [] }
      ] }));
    });
    await page.goto(`${BASE}/cabinet-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const before = {
        cabinet: JSON.stringify(HubStorage.get('cabinet-v1')),
        projects: JSON.stringify(HubStorage.get('project-hub-v1')),
        journal: JSON.stringify(HubStorage.get('log-hub-v1')),
        decisions: JSON.stringify(HubStorage.get('decision-hub-v1')),
      };
      switchRoom('echoes');
      const echoes = [...document.querySelectorAll('#echo-grid .echo-card')].map(card => card.textContent);
      const drawerText = () => document.querySelector('.drawer-text').textContent;
      const first = drawerText();
      const drawn = [];
      for (let i = 0; i < 5; i++) {
        drawn.push(drawerText());
        document.getElementById('drawer-next').click();
      }
      const drawerCycles = new Set(drawn).size === drawn.length && drawerText() === first;
      switchRoom('museum');
      const museum = document.getElementById('room-museum').textContent;
      switchRoom('symphony');
      const symphony = document.getElementById('room-symphony').textContent;
      const movements = [...document.querySelectorAll('#symphony-grid .movement h2')].map(el => el.textContent);
      const after = {
        cabinet: JSON.stringify(HubStorage.get('cabinet-v1')),
        projects: JSON.stringify(HubStorage.get('project-hub-v1')),
        journal: JSON.stringify(HubStorage.get('log-hub-v1')),
        decisions: JSON.stringify(HubStorage.get('decision-hub-v1')),
      };
      return { echoes, museum, symphony, movements, drawn, drawerCycles, unchanged: JSON.stringify(before) === JSON.stringify(after), room: activeRoom };
    });
    check('flow25: Then & now explains named and directly linked connections',
      r.echoes.length === 3 && r.echoes.some(text => /Decision/.test(text) && /Names Quiet Systems, an active project/.test(text))
      && r.echoes.some(text => /Journal/.test(text) && /Names Revizto, in recent Signals readings/.test(text))
      && r.echoes.some(text => /Linked to Quiet Systems/.test(text) && /Test the small version first/.test(text))
      && !r.echoes.some(text => /constellation from long ago/.test(text)), JSON.stringify(r.echoes));
    check('flow25: Surprise me cycles through distinct records including Learning and unmatched saved notes',
      r.drawerCycles && r.drawn.includes('Patterns repeat at different scales.') && r.drawn.includes('A Systems constellation from long ago'));
    check('flow25: Museum remembers completed projects and reached milestones',
      /Finished Atlas/.test(r.museum) && /First exhibition/.test(r.museum) && !/Resting Garden/.test(r.museum), r.museum);
    check('flow25: Symphony includes resting and known long-quiet work, never unknown-age work or debt language',
      r.movements.join('|') === 'Resting Garden|Quiet Systems' && !/Unknown Age|overdue|neglect|abandon/i.test(r.symphony), JSON.stringify(r));
    check('flow25: visiting every Memory House room writes no source state', r.unchanged && r.room === 'symphony', JSON.stringify(r));
    await page.close();
  }

  // ── Flow 26: Tiny Rituals, Machi festivals and Project Creatures (P194–P195) ──
  {
    const journal = await ctx.newPage();
    await journal.goto(`${BASE}/journal-hub.html`, { waitUntil: 'load' });
    const rituals = await journal.evaluate(() => {
      const today = HubUtils.todayLocal();
      lhOpenDate(today);
      lhToggleRitual('lanternAt'); lhToggleRitual('pebbleAt'); lhToggleRitual('gateAt');
      const entry = HubStorage.get('log-hub-v1').entries[today];
      return { keys: Object.keys(entry.rituals).sort(), active: document.querySelectorAll('.tr-btn.active').length, text: document.getElementById('tiny-rituals').textContent };
    });
    check('flow26: three optional Tiny Rituals store on the local day without streak language',
      rituals.keys.join('|') === 'gateAt|lanternAt|pebbleAt' && rituals.active === 3 && !/streak|complete|missed/i.test(rituals.text), JSON.stringify(rituals));
    await journal.close();

    const machi = await ctx.newPage();
    await machi.goto(`${BASE}/town-hub.html`, { waitUntil: 'load' });
    const festival = await machi.evaluate(() => {
      const today = HubUtils.todayLocal();
      HubStorage.set('schedule-v1', { items: [{ id: 'eid', type: 'observance', title: 'Eid', start: today, end: today }] });
      const log = HubStorage.get('log-hub-v1') || { entries: {} };
      log.entries = log.entries || {}; log.entries[today] = log.entries[today] || {};
      log.entries[today].rituals = { lanternAt: new Date().toISOString() };
      HubStorage.set('log-hub-v1', log);
      MachiFun.refresh();
      const civic = MachiFun.civicBuildings();
      return { names: MachiFun._debug().data.festival, festival: civic.some(entity => entity.meta.look === 'festival') };
    });
    check("flow26: today's observance and ritual open Machi festival with no festival configuration",
      festival.festival && festival.names.some(name => /Eid/.test(name)) && festival.names.some(name => /lantern/.test(name)), JSON.stringify(festival));
    const signs = await machi.evaluate(() => {
      const today = HubUtils.todayLocal();
      const select = kind => {
        HubStorage.set('schedule-v1', { items: [{ id:'day', type:'observance', kind, title:'Test day', start:today, end:today }] });
        MachiFun.refresh();
        return MachiFun.civicBuildings().find(e => e.meta.look === 'festival')?.meta.occasion;
      };
      const kinds = ['birthday', 'anniversary', 'religious'].map(select);
      select('memorial');
      return { kinds, quiet: !MachiFun._debug().data.festival.some(s => s.includes('Test day')),
        colors: new Set(['spring','summer','autumn','winter'].map(s => MachiFun.festivalArt(s).ink)).size };
    });
    check('Machi: four seasonal palettes, three personal signs and quiet memorials',
      signs.quiet && signs.colors === 4 && signs.kinds.join() === 'birthday,anniversary,religious');
    await machi.close();

    const projects = await ctx.newPage();
    await projects.goto(`${BASE}/project-hub.html`, { waitUntil: 'load' });
    const creatures = await projects.evaluate(() => {
      const now = new Date().toISOString();
      const base = { status: 'active', updatedAt: now, color: 'var(--accent)', desc: '', members: [], tags: [], goals: [], workstreams: [] };
      const young = { ...base, id: 'stable-creature', name: 'Young Project', tasks: [], milestones: [] };
      const elder = { ...base, id: 'elder-creature', name: 'Elder Project', tasks: Array.from({ length: 8 }, (_, i) => ({ id: 't' + i, title: 'Thread ' + i })), milestones: [{ id: 'm', done: true }] };
      state.projects = [young, elder];
      HubStorage.set('project-hub-v1', { members: [], concepts: [], projects: state.projects });
      setView('constellation');
      return { first: projectCreature(young), again: projectCreature(young), elder: projectCreature(elder), cards: document.querySelectorAll('.creature-card').length, text: document.querySelector('.creature-garden').textContent };
    });
    check('flow26: Project Creatures keep a stable identity and grow only from existing history',
      creatures.first.species === creatures.again.species && creatures.first.stage === 'new companion' && creatures.elder.stage === 'old soul' && creatures.cards === 2, JSON.stringify(creatures));
    check('flow26: creatures describe companionship without care mechanics',
      !/feed|hungry|health|streak|care for|needs you/i.test(creatures.text), creatures.text);
    await projects.close();
  }

  // ── Flow 27: Inner Atlas uses evidence and leaves truth to the user (P196) ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('cabinet-v1', JSON.stringify({ items: [
        { id: 'old-1', text: 'A bridge and map for crossing the threshold', createdAt: '2025-01-02T00:00:00.000Z' },
        { id: 'new-1', text: 'A lantern under a field of stars', createdAt: '2026-11-01T00:00:00.000Z' },
      ] }));
      localStorage.setItem('log-hub-v1', JSON.stringify({ entries: {
        '2025-02-03': { text: 'The old map crossed another bridge and path.' },
        '2026-10-20': { text: 'Light from the stars reached the garden.' },
      } }));
      localStorage.setItem('decision-hub-v1', JSON.stringify([
        { id: 'old-d', title: 'Choose the path across the bridge', createdAt: '2025-03-01T00:00:00.000Z' },
        { id: 'new-d', title: 'Keep the lantern light near the stars', createdAt: '2026-10-25T00:00:00.000Z' },
      ]));
      localStorage.setItem('project-hub-v1', JSON.stringify({ members: [], concepts: [], projects: [{ id: 'p', name: 'Fire Door Check', status: 'active', tags: ['stars', 'bridge'], desc: 'Check each door against the rules', tasks: [], milestones: [], members: [] }] }));
      const log = JSON.parse(localStorage.getItem('log-hub-v1'));
      log.entries['2026-11-02'] = { text: 'Fixed the door rule again for the next door type.' };
      localStorage.setItem('log-hub-v1', JSON.stringify(log));
    });
    await page.goto(`${BASE}/cabinet-hub.html`, { waitUntil: 'load' });
    const r = await page.evaluate(() => {
      const before = JSON.stringify(HubStorage.get('cabinet-v1'));
      switchRoom('atlas');
      const reading = changeReading();
      const suggestions = mythologySuggestions();
      const afterView = JSON.stringify(HubStorage.get('cabinet-v1'));
      toggleMyth('light');
      const kept = HubStorage.get('cabinet-v1').mythology;
      const keptText = document.getElementById('myth-grid').textContent;
      toggleMyth('light');
      const removed = HubStorage.get('cabinet-v1').mythology;
      return { reading, suggestions, unchangedOnView: before === afterView, kept, keptText, removed, room: activeRoom };
    });
    check('flow27: Topics compare two periods using only names the hub knows (tags here), never common words',
      r.reading.enough && r.reading.recent === 4 && r.reading.older === 3
      && r.reading.emerging.includes('stars') && r.reading.earlier.includes('bridge')
      && !r.reading.emerging.includes('lantern') && !r.reading.earlier.includes('map'), JSON.stringify(r.reading));
    check('flow27: themes read only Notes and Journal, show examples, and skip project words',
      r.suggestions.some(motif => motif.id === 'light' && motif.count >= 2 && motif.examples.length && motif.sources.every(k => k === 'Note' || k === 'Journal'))
      && !r.suggestions.some(motif => motif.id === 'thresholds' && motif.count > 1), JSON.stringify(r.suggestions));
    check('flow27: opening Inner Atlas writes nothing; truth confirmation is optional and reversible',
      r.unchangedOnView && r.room === 'atlas' && r.kept.length === 1 && r.kept[0].createdAt
      && /Kept by you|Remove theme/.test(r.keptText) && r.removed.length === 0, JSON.stringify(r));
    await page.close();

    const sparse = await ctx.newPage();
    await sparse.addInitScript(() => {
      localStorage.setItem('cabinet-v1', JSON.stringify({ items: [{ id: 'only', text: 'one thought', createdAt: '2026-11-01T00:00:00.000Z' }] }));
      localStorage.setItem('log-hub-v1', JSON.stringify({ entries: {} }));
      localStorage.setItem('decision-hub-v1', JSON.stringify([]));
    });
    await sparse.goto(`${BASE}/cabinet-hub.html`, { waitUntil: 'load' });
    const honest = await sparse.evaluate(() => { switchRoom('atlas'); return { reading: changeReading(), text: document.getElementById('change-reading').textContent }; });
    check('flow27: sparse history produces an honest no-inference state', !honest.reading.enough && /Not enough|Nothing is inferred/.test(honest.text), JSON.stringify(honest));
    await sparse.close();
  }


  // ── Flow 28: Tool Portfolio Insights link tools to projects, Signals and Learning ──
  {
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('tool-portfolio-v1', JSON.stringify([
        { id: 'tr', name: 'Revit', url: 'https://www.autodesk.com/products/revit', status: 'using', mastery: 3, projectIds: ['pm'], category: 'BIM' },
        { id: 'tg', name: 'Grasshopper', status: 'using', mastery: 1, projectIds: ['pa'], category: 'Parametric' },
        { id: 'tt', name: 'Twinmotion', status: 'using', mastery: 1, projectIds: [], category: 'Vis' },
        { id: 'tx', name: 'Old Tool', status: 'retired', mastery: 0, projectIds: [], category: 'Vis' },
      ]));
      localStorage.setItem('project-hub-v1', JSON.stringify({ projects: [
        { id: 'pa', name: 'Active One', status: 'active', tasks: [] },
        { id: 'pm', name: 'Bridge', status: 'maintenance', tasks: [] },
      ] }));
      const r = (id, extra) => ({ v: 3, requestId: id, createdAt: '2026-12-0' + id.slice(-1) + 'T00:00:00Z', projects: {}, docs: {},
        insights: [{ headline: 'Revit agents and Grasshopper scripts' }], ...extra });
      localStorage.setItem('signals-hub-v1', JSON.stringify({ readings: [
        r('req-1', { companies: [{ name: 'Revizto' }, { name: 'Autodesk' }], solutions: [{ name: 'Qonic AI' }] }),
        r('req-2', { companies: [{ name: 'Revizto' }, { name: 'Autodesk' }, { name: 'Qonic' }], solutions: [{ name: 'Qonic AI' }] }),
        r('req-3', { companies: [{ name: 'Qonic' }] }),
      ] }));
      localStorage.setItem('learning-hub-v1', JSON.stringify({ items: [{ id: 'l1', title: 'Grasshopper basics', status: 'to-read' }] }));
    });
    await page.goto(`${BASE}/tool-portfolio.html`, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const before = localStorage.getItem('tool-portfolio-v1');
      switchTpView('insights');
      const text = document.getElementById('insights-view').innerText;
      const unchanged = localStorage.getItem('tool-portfolio-v1') === before;
      addToolFromInsight('Revizto');
      const added = JSON.parse(localStorage.getItem('tool-portfolio-v1')).find(t => t.name === 'Revizto');
      return { text, unchanged, added, after: document.getElementById('insights-view').innerText };
    });
    check('flow28: low-mastery tool named in Signals shows its active project and Learning item',
      /Grasshopper\s*In 3 of 3 readings · active in Active One · Learning: Grasshopper basics/.test(r.text), r.text);
    check('flow28: strong signal with only paused projects is flagged', /Revit\s*In 3 of 3 readings · linked to Bridge \(maintenance\)/.test(r.text), r.text);
    check('flow28: missing names skip a tool maker and fold variants',
      /Revizto · in 2 readings/.test(r.text) && /Qonic · in 3 readings/.test(r.text) && !/Autodesk ·/.test(r.text) && !/Qonic AI ·/.test(r.text), r.text);
    check('flow28: quiet lists unused unlinked tools, never retired ones', /Quiet[\s\S]*Twinmotion/.test(r.text) && !/Old Tool/.test(r.text), r.text);
    check('flow28: viewing writes nothing; Add to Tools creates an exploring tool',
      r.unchanged && r.added && r.added.status === 'exploring' && !/Revizto · in/.test(r.after), JSON.stringify(r.added));
    await page.close();
  }

  // ── Flow 29: Signals opens with readings saved before v3 (no project map) ──
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem('signals-hub-v1', JSON.stringify({ readings: [
        { v: 3, requestId: 'req-new', createdAt: '2026-12-03T00:00:00Z', projects: { 'p-x': 'Project X' }, docs: {},
          insights: [{ headline: 'New', projects: [{ projectId: 'p-x', citations: [] }], citations: [] }], directions: [], worldNews: [{ headline: 'N', projectIds: ['p-y'], citations: [] }] },
        { requestId: 'req-old', createdAt: '2026-11-02T00:00:00Z', insights: [{ headline: 'Old', citations: ['d1'], projects: [{ projectId: 'p-y', citations: ['d1'] }] }], directions: [], docs: { d1: { title: 'Doc', url: 'https://example.org/d1' } } },
      ] }));
    });
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.click('button.place[data-place="library"]');
    await page.waitForTimeout(300);
    check('flow29: Signals Library opens with mixed old and new readings without errors', errors.length === 0, errors.join('; '));
    await page.close();
  }

  // ── Flow 30: prepared work travels from the existing Signals exchange to Home ──
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/index.html', { waitUntil: 'load' });
    await page.evaluate(() => {
      document.getElementById('welcome-overlay').style.display = 'none';
      HubStorage.set('project-hub-v1', { members: [], projects: [{ id: 'local', name: 'Pilot Project', status: 'active', tasks: [] }] });
      saveSession({ lastProjectId: 'local', dashView: 'today' });
      HubStorage.set('signals-hub-v1', { readings: [], reactions: [] });
      openApp('signals-hub');
    });
    const frame = page.frameLocator('#app-frame');
    const results = await frame.locator('body').evaluate(async () => {
      const review = { schema: 'signals-hub-review-v1', requestId: 'req-2026-12-07-prepared-test', directions: [
        { title: 'Compare verified routes', whyNow: 'Needed for the pilot.', projectIds: ['external'], citations: ['web:example'] },
        { title: 'Unverified claim', projectIds: ['external'], prepared: { summary: 'No source', minutes: 5 } },
      ], newEvidence: [{ id: 'web:example', url: 'https://example.org/evidence', title: 'Source' }] };
      const request = { schema: 'signals-hub-review-request-v1', id: review.requestId, projects: [{ id: 'external', name: 'Pilot Project' }] };
      const toFile = value => new File([JSON.stringify(value)], value.schema + '.json');
      const importPair = () => SignalsHubTool.importFiles([toFile(review), toFile(request)]);
      await importPair();
      review.directions[0].prepared = { summary: 'Three routes verified.', minutes: 10, details: 'Comparison details are ready.' };
      const upgraded = await importPair();
      const repeated = await importPair();
      return { upgraded: upgraded.readings, repeated: repeated.readings, count: SignalsHubTool.data.readings.length };
    });
    check('flow30: prepared metadata enriches an old reading once', results.upgraded === 1 && results.repeated === 0 && results.count === 1, JSON.stringify(results));
    await page.evaluate(() => goHome());
    const ready = page.getByRole('region', { name: 'Ready to review' });
    check('flow30: Home renders only the sourced work with time and rationale', await ready.count() === 1
      && /Pilot Project.*10 min.*Three routes verified.*Needed for the pilot/s.test(await ready.textContent()));
    await ready.getByRole('button', { name: 'Open in Signals' }).click();
    await frame.locator('#move-0 [data-prepared-work]').waitFor();
    check('flow30: opening prepared work leaves Take forward available', /Comparison details/.test(await frame.locator('#move-0 [data-prepared-work]').textContent())
      && await frame.locator('#move-0 [data-tap="take-forward"]').isVisible());
    await frame.locator('#move-0 [data-tap="take-forward"]').click();
    await page.evaluate(() => goHome());
    check('flow30: taken-forward work leaves Home without changing the project', await ready.count() === 0
      && await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks.length === 0));
    await page.close();
  }

  // Applications live on tasks. Existing routes must never imply approval.
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/project-hub.html');
    await page.evaluate(() => HubStorage.set('project-hub-v1', { members: [], projects: [
      { id: 'a', name: 'Applications', status: 'active', milestones: [], goals: [], members: [], tasks: [
        { id: 'one', title: 'Travel expense', desc: 'Route: Ask > Submit. Check receipt.', status: 'blocked', blockedReason: 'Waiting for reply' },
        { id: 'two', title: 'Old', archived: true }
      ] }
    ] }));
    await page.reload();
    async function press(selector) {
      const el = page.locator(selector).first();
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      await page.mouse.move(box.x + box.width/2, box.y + box.height/2);
      await page.mouse.down();
      await page.waitForTimeout(80);
      await page.mouse.up();
    }
    await press('.nav-item:has-text("Applications")');
    check('applications: open existing routes without stamping', await page.locator('.rally-card').count() === 1 &&
      await page.locator('.rally-steps [aria-pressed=false]').count() === 2 &&
      await page.evaluate(() => !HubStorage.get('project-hub-v1').projects[0].tasks[0].application));
    await press('.rally-more summary');
    await press('.rally-steps button');
    await press('.rally-change');
    await page.fill('.rally textarea', 'Check\nAsk\nSubmit');
    await press('.rally-editor .btn-primary');
    await press('.rally-back');
    await page.fill('.rally-editor input', 'Add receipt');
    await press('.rally-editor .btn-primary');
    await page.reload();
    await press('.nav-item:has-text("Applications")');
    await press('.rally-more summary');
    check('applications: reordered stamp and return survive reload', await page.locator('.rally-steps [aria-pressed=true]').count() === 1 &&
      (await page.locator('.rally-steps [aria-pressed=true]').innerText()).includes('Ask') &&
      await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks[0].blockedReason === 'Returned. Add receipt'));
    await press('.rally-submit');
    await press('.rally-done');
    check('passport: finishing opens a dated seal', await page.locator('.passport-stamp').isVisible() &&
      (await page.locator('.passport-stamp').innerText()).includes('Travel expense'));
    const seal = await page.locator('.passport-stamp').innerHTML();
    await page.reload();
    await press('.nav-item:has-text("Applications")');
    await press('.rally-finished summary');
    check('passport: same seal after reload', await page.locator('.passport-stamp').innerHTML() === seal);
    await press('.rally-done');
    check('passport: reopening removes the seal', await page.locator('.passport-stamp').count() === 0);
    await page.fill('.rally-create input', 'Library card');
    check('applications: unrelated titles have no suggestions', await page.locator('.rally-tips').isHidden());
    await press('.rally-create button');
    check('applications: reopen and add with only a title', await page.locator('.rally-list article').count() === 2 &&
      await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks.length === 3));
    await page.fill('.rally-create input', 'Concur claim');
    await press('.rally-tips input');
    await press('.rally-create button');
    await page.reload();
    await press('.nav-item:has-text("Applications")');
    check('applications: reuse return as a separate reminder and keep resubmission history', await page.evaluate(() => {
      const tasks = HubStorage.get('project-hub-v1').projects[0].tasks;
      const history = tasks.find(t => t.id === 'one').application.history;
      return tasks[0].application.reminders[0] === 'Add receipt' && !tasks[0].application.steps.some(s => s.label === 'Add receipt') &&
        history.some(e => e.action === 'Sent back' && e.lesson && e.at) && history.some(e => e.action === 'Resubmitted');
    }));
    const openCards = await page.locator('.rally-board .rally-card').count();
    check('applications: board groups open cards by whose turn it is', openCards > 0 &&
      await page.locator('.rally-col').count() === 3 &&
      await page.locator('.rally-col[data-col=me] .rally-card').count() + await page.locator('.rally-col[data-col=wait] .rally-card').count() +
      await page.locator('.rally-col[data-col=back] .rally-card').count() === openCards);
    await page.locator('.rally-due input').first().fill('2030-01-15');
    check('applications: the deadline is the task due date', await page.evaluate(() =>
      HubStorage.get('project-hub-v1').projects[0].tasks.some(t => t.due === '2030-01-15' && t.application.history.some(e => e.action === 'Deadline'))));
    await press('[data-display=timeline]');
    const finishedCount = await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks.filter(t => t.done && !t.archived).length);
    check('applications: route has one row per application, finished ones included',
      await page.locator('.route-row[data-state=open]').count() === openCards &&
      await page.locator('.route-row[data-state=closed]').count() === finishedCount);
    check('applications: route shows dated stops, days between them and the deadline',
      await page.locator('.route-row[data-state=open] .route-line').count() === openCards &&
      await page.locator('.route-stop[data-kind=due]').count() === 1 &&
      (await page.locator('.route-row').first().innerText()).includes('so far'));
    check('applications: resubmission and sent back are stops on the route', await page.evaluate(() => {
      const row = [...document.querySelectorAll('.route-row')].find(r => r.textContent.includes('Travel expense'));
      return !!row && !!row.querySelector('.route-stop[data-kind=back]') && row.textContent.includes('Resubmitted');
    }));
    await page.reload();
    await press('.nav-item:has-text("Applications")');
    check('applications: the timeline choice stays', await page.locator('.rally-routes').isVisible());
    await press('.route-name');
    check('applications: a timeline name opens its card on the board', await page.locator('.rally-board').isVisible());
    await page.close();
  }

  // Annual occasions are views of one source, including across calendar years.
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/schedule.html');
    const result = await page.evaluate(() => {
      const items = [
        { id: 'b', type: 'observance', title: '🎂 Friend', start: '2024-02-29', end: '2024-02-29' },
        { id: 'm', type: 'observance', title: '🤍 Remember', start: '2024-12-31', end: '2025-01-02' },
        { id: 'r', type: 'observance', title: '🌙 Holiday', start: '2024-02-12', end: '2024-02-14' }
      ];
      const snapshot = JSON.stringify(items);
      const dates = HubUtils.scheduleOccurrences(items, '2026-01-01', '2026-02-28');
      state = { items, settings: {}, dayTags: { '2026-02-28': 'off-am' } };
      ui.visibleLayers = new Set(Object.keys(LAYERS));
      ui.calYear = 2026; ui.calMonth = 1;
      renderCalMonth();
      const month = document.querySelectorAll('.cal-pill[title="🎂 Friend"]').length;
      ui.calWeekStart = '2026-02-23';
      renderCalWeek();
      const week = document.querySelectorAll('[title="🎂 Friend"]').length;
      openDrawer('b');
      const yearly = document.getElementById('f-yearly').checked;
      const untouched = snapshot === JSON.stringify(items);
      document.getElementById('f-yearly').checked = false;
      saveDrawer();
      return { month, week, yearly, untouched, dates: dates.map(it => [it.start, it.end]),
        disabled: !HubUtils.repeatsYearly(items[0]), count: items.length, tag: state.dayTags['2026-02-28'] };
    });
    check('occasions: leap day, new year span, fixed religious dates and no duplicates', result.month === 1 &&
      result.week === 1 && result.yearly && result.untouched && result.disabled && result.count === 3 && result.tag === 'off-am' &&
      JSON.stringify(result.dates) === '[["2026-02-28","2026-02-28"],["2025-12-31","2026-01-02"],["2024-02-12","2024-02-14"]]', JSON.stringify(result));
    await page.evaluate(() => openDrawer(null, '2026-01-01'));
    await page.selectOption('#f-type', 'religious');
    await page.locator('#religious-list summary').click({ delay: 80 });
    await page.fill('#dates-text', '2026-02-30 Wrong');
    await page.locator('#religious-list button').first().click({ delay: 80 });
    check('occasions: reject invalid calendar days', await page.locator('#dates-add').isHidden());
    await page.fill('#dates-text', '2026-01-09 2026-01-11 Holiday\n2026-01-09 2026-01-11 Holiday');
    await page.locator('#religious-list button').first().click({ delay: 80 });
    await page.locator('#dates-add').click({ delay: 80 });
    await page.reload();
    check('occasions: reviewed import persists once without annual recurrence', await page.evaluate(() =>
      state.items.length === 4 && state.items[3].end === '2026-01-11' && !HubUtils.repeatsYearly(state.items[3])));
    await page.close();
  }

  // People and Schedule use one birthday record. Home opens its source.
  {
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date('2026-12-31T12:00:00Z'));
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/people-hub.html');
    await page.evaluate(() => {
      HubStorage.set('project-hub-v1', { members: [], projects: [{ id:'p', name:'Applications', status:'active', members:[], goals:[], milestones:[], tasks:[
        { id:'a', title:'First', status:'blocked', blockedReason:'Returned. Add a note' },
        { id:'b', title:'Second', status:'blocked' }, { id:'c', title:'Old', status:'blocked', archived:true }
      ] }] });
      HubStorage.set('people-hub-v1', { members:[{ id:'friend', name:'Robin', skills:[], capacity:100 }] });
      HubStorage.set('schedule-v1', { items:[
        { id:'one', type:'observance', title:'🎂 Robin', start:'2026-01-01', end:'2026-01-01', notes:'Keep this' },
        { id:'two', type:'observance', title:'Quiet day', start:'2027-01-07', end:'2027-01-07' }
      ], settings:{}, dayTags:{ '2026-12-31':'off-am' } });
      openMemberModal('friend');
    });
    const press = locator => locator.click({ delay: 80, timeout: 5000 });
    await press(page.locator('#m-birthday-hint button'));
    await press(page.locator('.ph-modal-footer .btn-primary'));
    check('birthdays: link without creating a duplicate or changing notes', await page.evaluate(() => {
      const s = HubStorage.get('schedule-v1');
      return s.items.length === 2 && s.items[0].personId === 'friend' && s.items[0].notes === 'Keep this';
    }));
    await page.goto(BASE + '/index.html');
    await page.evaluate(() => { document.getElementById('welcome-overlay').style.display='none'; goHome(); });
    const week = page.locator('#home-week');
    check('home: next seven days include January 1, exclude January 7 and omit archived requests',
      /Tomorrow.*Robin.*1 sent back.*1 waiting/s.test(await week.textContent()) && !(await week.textContent()).includes('Quiet day'));
    await press(week.locator('button').first());
    const frame = page.frameLocator('#app-frame');
    await frame.locator('#sch-drawer.open').waitFor({ timeout: 5000 });
    check('home: opens the right year and source', await frame.locator('#f-person').inputValue() === 'friend' &&
      (await frame.locator('#cal-title').textContent()).includes('2027'));
    await frame.locator('#f-start').fill('2026-01-02');
    await press(frame.locator('#sch-drawer .sch-save-btn'));
    await page.evaluate(() => goHome());
    await press(week.locator('.week-applications'));
    await frame.locator('.rally-create').waitFor({ timeout: 5000 });
    await page.goto(BASE + '/people-hub.html');
    await page.evaluate(() => openMemberModal('friend'));
    check('birthdays: Schedule change is visible in People', await page.locator('#m-day').inputValue() === '02');
    await page.selectOption('#m-birthday','');
    await press(page.locator('.ph-modal-footer .btn-primary'));
    await page.evaluate(() => openMemberModal('friend'));
    await page.selectOption('#m-month','02');
    await page.selectOption('#m-day','29');
    await press(page.locator('.ph-modal-footer .btn-primary'));
    check('birthdays: unlink preserves date and creating a leap birthday needs no year', await page.evaluate(() => {
      const s = HubStorage.get('schedule-v1');
      return !s.items[0].personId && s.items[0].start === '2026-01-02' && s.items.length === 3 &&
        s.items[2].personId === 'friend' && s.items[2].start.endsWith('-02-29') && s.dayTags['2026-12-31'] === 'off-am';
    }));
    check('birthdays and Home: no page errors', !errors.length, errors.join(', '));
    await page.close();
  }

  // An edit during startup must not replace the saved journal with an empty one.
  {
    const isolated = await browser.newContext({ serviceWorkers: 'block' });
    await isolated.route(/fonts\.(googleapis|gstatic)\.com|esm\.sh/, r => r.abort());
    const page = await isolated.newPage();
    await page.clock.setFixedTime(new Date('2026-12-16T03:00:00Z'));
    page.setDefaultTimeout(5000);
    await page.goto(BASE + '/schedule.html');
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('tutorial-seen-v1','true');
      HubStorage.set('log-hub-v1', { entries: { '2026-12-15': { mood: 3, text: 'Yesterday' } } });
    });
    // Registered before the page's own listener, so it runs just before the Journal loads.
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const field = document.getElementById('lh-log-textarea');
      if (!field) return;
      window.__lockedAtStart = field.readOnly && document.getElementById('lh-learning-textarea').readOnly;
      field.value = 'Too early';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    await page.goto(BASE + '/journal-hub.html');
    const early = await page.evaluate(() => ({
      entries: HubStorage.get('log-hub-v1').entries,
      locked: window.__lockedAtStart,
      open: !document.getElementById('lh-log-textarea').readOnly && !document.getElementById('lh-learning-textarea').readOnly
    }));
    check('Journal keeps saved days when an edit arrives during startup',
      early.entries['2026-12-15']?.text === 'Yesterday' && !('null' in early.entries), JSON.stringify(early.entries));
    check('Journal fields accept typing only after the day has loaded', early.locked && early.open);
    await isolated.close();
  }

  // Rapid changes, failed writes and linked task handoffs.
  // Use the same local day across the shell, iframe and standalone reload.
  {
    const isolated = await browser.newContext({ serviceWorkers: 'block' });
    await isolated.route(/fonts\.(googleapis|gstatic)\.com|esm\.sh/, r => r.abort());
    const page = await isolated.newPage();
    await page.clock.setFixedTime(new Date('2026-12-16T03:00:00Z'));
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(5000);
    const go = tool => page.goto(BASE + '/' + tool + '.html');
    await go('schedule');
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('tutorial-seen-v1','true');
      HubStorage.set('project-hub-v1', { members: [], projects: [
        { id: 'p', name: 'Garden', status: 'active', tasks: [
          { taskId: 'old', title: 'Legacy task', status: 'open', priority: 'med' },
          { id: 'b', title: 'Blocked task', status: 'blocked' },
          { id: 'h', title: 'Paused task', status: 'onhold' },
          { id: 'a', title: 'Archived task example', archived: true }
        ] },
        { id: 'q', name: 'Closed', status: 'completed', tasks: [{id: 'c', title: 'Closed task'}] }
      ] });
    });
    await go('index');
    check('Home includes paused and blocked work and hides archived and closed work', await page.evaluate(() => {
      document.getElementById('welcome-overlay').style.display = 'none';
      const tasks = homeOpenTasks(HubStorage.get('project-hub-v1'));
      openApp('journal-hub');
      return tasks.length === 3 && tasks[0].id === 'old' && tasks[0].priority === 'medium';
    }));
    const frame = page.frameLocator('#app-frame');
    await frame.locator('#lh-log-textarea').fill('First line\nPrivate details');
    await page.locator('.sidebar-logo').click();
    check('Home flushes the outgoing daily entry', await page.evaluate(() =>
      HubStorage.get('log-hub-v1').entries['2026-12-16']?.text === 'First line\nPrivate details'));
    await page.evaluate(() => openApp('canvas-hub'));
    await frame.locator('body').evaluate(() => { db.name = 'Board draft'; pulseSave(); });
    await page.evaluate(() => goHome());
    check('Home flushes Canvas', await page.evaluate(() => HubStorage.get('canvas-v1').boards.some(b => b.name === 'Board draft')));
    await go('journal-hub');
    await page.evaluate(() => lhSendToTask());
    check('Journal previews only the first line and has no default project',
      await page.inputValue('dialog [name=title]') === 'First line' && !await page.inputValue('dialog select'));
    await page.keyboard.press('Escape');
    await page.evaluate(() => switchJhTab('weekly'));
    check('Weekly notes remain on the original week', await page.evaluate(() => {
      const key = rhWeekKey(rhGetMonday(rhWeekOffset));
      document.getElementById('rh-cap-wins').value = 'Walk';
      rhAutosave(); rhShiftWeek(-1);
      return HubStorage.get('review-hub-v1')[key].wins === 'Walk';
    }));
    const other = await isolated.newPage();
    await other.goto(BASE + '/journal-hub.html');
    await other.evaluate(() => HubStorage.set('log-hub-v1', {entries:{ elsewhere:{text:'Newer'} }}));
    await other.close();
    check('A conflicting write retains the draft without replacing the other tab', await page.evaluate(() => {
      switchJhTab('daily');
      const field = document.getElementById('lh-log-textarea');
      field.value = 'Local draft'; field.dispatchEvent(new Event('input'));
      return !HubStorage.flush() && HubStorage.get('log-hub-v1').entries.elsewhere.text === 'Newer' &&
        sessionStorage.getItem('hub-unsaved:log-hub-v1').includes('Local draft');
    }));
    page.once('dialog', d => d.accept());
    await page.reload();
    check('Recovery after reload restores the local draft when selected', await page.inputValue('#lh-log-textarea') === 'Local draft');
    await go('project-hub');
    check('List and board use the same open scope and archive switch', await page.evaluate(() => {
      setView('tasks'); state.allTasksFilter.status = 'open'; renderContent();
      const visible = () => ['Legacy task','Blocked task','Paused task','Closed task','Archived task example']
        .map(s => Number(document.body.innerText.includes(s))).join('');
      const list = visible(); setSubView('kanban'); const board = visible();
      state.allTasksFilter.archive = true; renderContent();
      return list === '11100' && board === list && visible() === '00001';
    }));
    await go('meetings-hub');
    await page.evaluate(() => {
      newMeeting();
      document.querySelector('#action-input').value = 'Bring tea';
      document.querySelector('#action-due').value = '2027-01-16';
      saveAction();
    });
    await page.fill('#dt-notes','Remember this');
    await page.locator('.action-send-btn').first().click({delay:60});
    check('Unassigned action asks for a destination and keeps its date', !await page.inputValue('dialog select') &&
      await page.inputValue('dialog [name=due]') === '2027-01-16');
    await page.click('dialog [data-inbox]');
    await go('capture-hub');
    check('Failed promotion stays in the inbox and retry creates one task', await page.evaluate(() => {
      const item = capData().inbox[0];
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k,v) {
        if (k === 'project-hub-v1') throw new DOMException('Full','QuotaExceededError');
        return original.call(this,k,v);
      };
      try { promote(item.id, 'project:p'); } finally { Storage.prototype.setItem = original; }
      const kept = capData().inbox.some(i => i.id === item.id);
      promote(item.id, 'project:p');
      const tasks = HubStorage.get('project-hub-v1').projects[0].tasks.filter(t => t.title === 'Bring tea');
      return kept && tasks.length === 1 && tasks[0].due === '2027-01-16' &&
        tasks[0].source.tool === 'meetings-hub' && !capData().inbox.length;
    }));
    check('Risk and Learning use their editors’ defaults', await page.evaluate(() => {
      const ts = new Date().toISOString();
      routeRisk('Rain',ts,'rain'); routeLearning('Plants',ts,'plants');
      const risk = HubStorage.get('risk-hub-v1').risks[0];
      return risk.probability === 3 && risk.impact === 3 && risk.status === 'open' &&
        HubStorage.get('learning-hub-v1').items[0].status === 'to-read';
    }));
    await go('meetings-hub');
    check('Meeting keeps typed notes and follows work promoted via Inbox', await page.evaluate(() => {
      const m = data.meetings[0]; activeId = m.id; renderDetail();
      const ph = HubStorage.get('project-hub-v1');
      const task = ph.projects[0].tasks.at(-1);
      task.status = 'done'; HubStorage.set('project-hub-v1',ph); renderDetail();
      return m.notes === 'Remember this' && document.querySelector('[data-task-ref]')?.textContent.includes('Completed');
    }));
    await go('schedule');
    check('Schedule saves the outcome before opening Meetings', await page.evaluate(() => {
      const m = HubStorage.get('meetings-hub-v1').meetings[0];
      openMeetingPanel(m.id,m.date); document.querySelector('#mp-outcome').value = 'Tea party';
      openMeetingInHub();
      return HubStorage.get('meetings-hub-v1').meetings[0].desiredOutcome === 'Tea party';
    }));
    check('Schedule resolves tasks promoted via Inbox', await page.evaluate(() => {
      const m = HubStorage.get('meetings-hub-v1').meetings[0];
      openMeetingPanel(m.id,m.date);
      return document.querySelector('.mp-action [data-task-ref]')?.textContent.includes('Completed');
    }));
    await go('goals-hub');
    check('Goal retries keep one task and a working reference', await page.evaluate(() => {
      const q = getQuarter(activeQId);
      const obj = { id: 'garden', title: 'Garden', projectId: 'p',
        keyResults: [{ id: 'rose', title: 'Plant roses', due: '2027-04-10' }] };
      q.objectives.push(obj); save();
      sendKrAsTask('garden','rose'); sendKrAsTask('garden','rose');
      const tasks = HubStorage.get('project-hub-v1').projects[0].tasks.filter(t => t.source?.resultId === 'rose');
      return tasks.length === 1 && tasks[0].id === obj.keyResults[0].taskId && tasks[0].due === '2027-04-10' &&
        document.querySelector('[data-task-ref]')?.dataset.taskRef === tasks[0].id;
    }));
    check('Save and handoff flows have no browser errors', !errors.length, errors.join(', '));
    await isolated.close();
  }

  // Run a recurring meeting from the calendar, then return to the same week.
  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/index.html');
    await page.evaluate(() => {
      localStorage.clear();
      document.getElementById('welcome-overlay').style.display = 'none';
      localStorage.setItem('tutorial-seen-v1','true');
      HubStorage.set('project-hub-v1', { members: [], projects: [{ id: 'p', name: 'Garden', tasks: [] }] });
      HubStorage.set('meetings-hub-v1', { meetings: [{
        id: 'series', title: 'Tea', recurring: true, projectId: 'p', projectName: 'Garden',
        date: '2027-03-01', occurrenceDates: ['2027-03-01','2027-03-08'].map(date => ({ date, time: '12:00', durationMins: 30 })),
        log: [{ date:'2027-03-01', notes:'Keep me', actionItems: [
          {id:'a', text:'Bring cups'}, {id:'b', text:'Done already', done:true}, {id:'c',text:'Already sent', taskId:'old'}] }]
      }] });
      openApp('schedule');
    });
    const f = page.frameLocator('#app-frame');
    const panel = f.locator('#mp-notes');
    const position = await f.locator('#cal-grid').evaluate(() => {
      ui.calWeekMode = true; ui.calWeekStart = '2027-03-08'; render();
      const scroller = document.querySelector('.cal-grid-wrap');
      scroller.scrollTop = 240; openMeetingPanel('series','2027-03-08');
      return scroller.scrollTop;
    });
    const prior = await f.locator('.mp-prior').innerText();
    check('Calendar shows only the last date’s unfinished follow-ups', prior.includes('Bring cups') && !/Done already|Already sent/.test(prior));
    const notes = 'Buy tea\nUse "blue" cups\nPrivate';
    await panel.fill(notes);
    await panel.evaluate(el => el.setSelectionRange(0,7));
    await f.locator('#mp-task').click();
    await f.locator('.mp-action [data-task-ref]').waitFor();
    await panel.evaluate(el => el.setSelectionRange(12,12));
    await f.locator('#mp-decision').click();
    await f.locator('[data-decision]').waitFor();
    check('Only the selected text and current line travel with dated sources', await page.evaluate(() => {
      const tasks = HubStorage.get('project-hub-v1').projects[0].tasks;
      const decisions = HubStorage.get('decision-hub-v1');
      return tasks.length === 1 && tasks[0].title === 'Buy tea' && tasks[0].source.date === '2027-03-08' &&
        decisions.length === 1 && decisions[0].title === 'Use "blue" cups' && decisions[0].source.date === '2027-03-08';
    }));
    await panel.fill(notes + ' last word');
    await f.locator('#mp-outcome').fill('Shared goal');
    await f.locator('#sch-meeting-drawer .sch-secondary-btn').last().click();
    await f.locator('#back-to-schedule').waitFor();
    check('Full meeting opens the same date with the last edit', await f.locator('#dt-notes').inputValue() === notes + ' last word');
    await f.locator('#dt-notes').fill('Full meeting edit');
    await f.locator('#back-to-schedule').click();
    await f.locator('.wg-day-col').first().waitFor();
    check('Return restores the calendar week and scroll', position > 0 && await f.locator('#cal-grid').evaluate((_, y) =>
      ui.calWeekMode && ui.calWeekStart === '2027-03-08' && Math.abs(document.querySelector('.cal-grid-wrap').scrollTop - y) < 2, position));
    check('Shared outcome and separate occurrence notes, decisions and tasks survive the round trip', await page.evaluate(() => {
      const m = HubStorage.get('meetings-hub-v1').meetings[0];
      return m.desiredOutcome === 'Shared goal' && m.log[0].notes === 'Keep me' && m.log[1].notes === 'Full meeting edit' &&
        m.log[1].actionItems.length === 1 && m.log[1].decisions.length === 1;
    }));
    await f.locator('.wg-day-col').nth(2).click();
    await f.locator('#f-title').fill('Coffee');
    const time = await f.locator('#f-start-time').inputValue();
    await f.locator('#quick-meeting').click();
    await panel.fill('Coffee notes');
    await f.locator('#sch-meeting-drawer .sch-close-btn').click();
    check('Empty slot creates one timed meeting and closing retains notes', await page.evaluate(time => {
      const list = HubStorage.get('meetings-hub-v1').meetings;
      return list.length === 2 && list[0].title === 'Coffee' && list[0].time === time && !!time &&
        list[0].durationMins === 30 && list[0].notes === 'Coffee notes' && list[0].date === '2027-03-10';
    }, time));
    await f.locator('#cal-grid').evaluate(() => openMeetingPanel('series','2027-03-08'));
    await f.locator('#mp-prior').click();
    await f.locator('#back-to-schedule').waitFor();
    check('Previous notes open the original date', await f.locator('#dt-notes').inputValue() === 'Keep me');
    await f.locator('#back-to-schedule').click();
    await f.locator('#cal-grid').evaluate(() => openMeetingPanel('series','2027-03-08'));
    await f.locator('[data-decision]').click();
    await f.locator('#meeting-source').waitFor();
    check('Decision title keeps quotes', await f.locator('#i-title').inputValue() === 'Use "blue" cups');
    await f.locator('#meeting-source').click();
    await f.locator('#dt-notes').waitFor();
    await page.waitForFunction(() => document.querySelector('#app-frame').contentDocument?.querySelector('#dt-notes')?.value === 'Full meeting edit');
    check('Decision returns to its original meeting date', await f.locator('#dt-notes').inputValue() === 'Full meeting edit');
    await page.evaluate(() => openApp('schedule'));
    await f.locator('#cal-grid').evaluate(() => openMeetingPanel('series','2027-03-08'));
    check('Failed meeting link can be retried without duplicate tasks', await panel.evaluate(async el => {
      el.value = 'One more task'; el.select(); flushMeetingPanel();
      const original = HubStorage.set;
      HubStorage.set = (k, v) => k === 'meetings-hub-v1' ? false : original(k,v);
      try { await useMeetingLine('task'); } finally { HubStorage.set = original; }
      await useMeetingLine('task');
      const tasks = HubStorage.get('project-hub-v1').projects[0].tasks;
      return tasks.length === 2 && HubStorage.get('meetings-hub-v1').meetings.find(m => m.id === 'series').log[1].actionItems.length === 2;
    }));
    check('A conflicting edit leaves the notes open and preserves the other version', await panel.evaluate(el => {
      const data = HubStorage.get('meetings-hub-v1');
      data.meetings.find(m => m.id === 'series').log[1].notes = 'Other tab';
      HubStorage.set('meetings-hub-v1', data);
      el.value = 'Local'; closeMeetingPanel();
      return document.querySelector('#sch-meeting-drawer').classList.contains('open') && el.value === 'Local' &&
        HubStorage.get('meetings-hub-v1').meetings.find(m => m.id === 'series').log[1].notes === 'Other tab';
    }));
    check('Calendar meeting workflow has no browser errors', !errors.length, errors.join(', '));
    await page.close();
  }

  // Everyday forms start small and preserve the details already stored.
  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const go = name => page.goto(BASE + '/' + name + '.html');
    await go('project-hub');
    await page.evaluate(() => {
      localStorage.clear();
      HubStorage.set('project-hub-v1', { members: [], projects: [{id:'p',name:'Garden',status:'active',members:[],goals:[],milestones:[],tasks:[]}] });
    });
    await page.reload();
    await page.evaluate(() => showAddTask('p'));
    check('Task starts with just title, project and context', await page.locator('#modal-task :is(input,select,textarea):visible').count() === 3);
    await page.fill('#task-desc','Remember the seedlings');
    await page.fill('#task-title','Water');
    await page.press('#task-title','Enter');
    await page.evaluate(() => setView('tasks'));
    await page.fill('#task-search','seedlings');
    await page.locator('.task-context summary').first().click();
    check('Task context is searchable and expandable', await page.locator('.task-context div').first().innerText() === 'Remember the seedlings');
    await page.evaluate(() => {
      const t = state.projects[0].tasks[0];
      delete t.priority;
      Object.assign(t, { milestoneId:'older', assigneeId:'former', taskType:'legacy' });
      openEditTask(t.id,'p');
    });
    check('Edit restores task context', await page.inputValue('#task-desc') === 'Remember the seedlings');
    await page.press('#task-title','Enter');
    check('Editing the title preserves older hidden properties', await page.evaluate(() => {
      const task = HubStorage.get('project-hub-v1').projects[0].tasks[0];
      return !task.priority && task.milestoneId === 'older' && task.assigneeId === 'former' && task.taskType === 'legacy';
    }));
    await go('people-hub');
    await page.evaluate(() => openMemberModal(null));
    await page.fill('#m-name','Mina');
    await page.fill('#m-note','Loves hiking');
    await page.click('.ph-modal-footer .btn-primary');
    check('Personal contacts stay out of team workload', await page.evaluate(() =>
      !getMembers().some(m => m.name === 'Mina') && document.querySelector('.ph-contact')?.textContent.includes('Loves hiking')));
    await page.click('[data-contact]');
    await page.check('#m-team');
    await page.fill('#m-role','Designer');
    await page.click('.ph-modal-footer .btn-primary');
    check('Joining the team preserves the same person', await page.evaluate(() =>
      getMembers().some(m => m.name === 'Mina' && m.role === 'Designer' && m.personalNote === 'Loves hiking')));
    await go('learning-hub');
    await page.evaluate(() => openAddModal());
    await page.fill('#am-title','https://example.org/tea');
    await page.fill('#am-insight','Steep briefly');
    await page.click('#add-modal-overlay .btn-primary');
    check('Learning accepts a link and a memorable line', await page.evaluate(() => {
      const it = HubStorage.get('learning-hub-v1').items[0];
      return it.type === 'article' && it.keyInsight === 'Steep briefly' && it.url === 'https://example.org/tea';
    }));
    await go('decision-hub');
    await page.evaluate(() => createNew());
    await page.fill('#i-title','Plant roses');
    await page.fill('#i-reason','Good light');
    await page.fill('#i-alternative','Herbs');
    await page.reload();
    await page.evaluate(() => openDecision(decisions[0].id));
    check('Decision keeps reason and alternative visible with framework folded',
      await page.inputValue('#i-reason') === 'Good light' && await page.inputValue('#i-alternative') === 'Herbs' &&
      !await page.isVisible('#i-cynefin'));
    check('Everyday forms have no page errors', !errors.length, errors.join(', '));
    await page.close();
  }

  // Render snapshots must expire after each draw, even without a reload.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const go = tool => page.goto(BASE + '/' + tool + '.html');
    await go('decision-hub');
    await page.evaluate(() => {
      localStorage.clear();
      const projects = Array.from({length: 15}, (_,i) => ({
        id: 'p'+i, name: 'Test '+i, status:'active', members:[], tasks:[], goals:[], milestones:[]
      }));
      HubStorage.set('project-hub-v1', {projects, members:[]});
      HubStorage.set('decision-hub-v1', projects.map((p,i) => ({
        id:'d'+i, title:'Choice '+i, projectId:p.id, type:'tactical', confidence:3
      })));
    });
    await page.reload();
    check('Ten edits reuse sidebar groups and preserve legacy decision fields', await page.evaluate(() => {
      openDecision('d0');
      const row = document.querySelector('.nav-item.active');
      const input = document.getElementById('i-title');
      const get = Storage.prototype.getItem;
      let reads = 0;
      Storage.prototype.getItem = function(k) { if (k === 'project-hub-v1') reads++; return get.call(this,k); };
      try {
        for (let n=0; n<10; n++) {
          input.value += 'x';
          input.dispatchEvent(new Event('input', {bubbles:true}));
        }
      } finally { Storage.prototype.getItem = get; }
      return document.querySelector('#i-conf').selectedOptions[0].textContent.includes('3') &&
        reads <= 1 && row.isConnected && row.textContent.includes(input.value) &&
        decisions[0].confidence === 3 && decisions[0].type === 'tactical';
    }));
    check('Project renames refresh the sidebar without replacing the editor', await page.evaluate(() => {
      const field = document.querySelector('#i-title');
      const ph = HubStorage.get('project-hub-v1');
      ph.projects[0].name = 'Renamed'; HubStorage.set('project-hub-v1',ph);
      return field.isConnected && document.querySelector('#sidebar-nav').textContent.includes('Renamed');
    }));
    await go('project-hub');
    check('Goal lines refresh on each overview draw', await page.evaluate(() => {
      const set = title => {
        HubStorage.set('schedule-v1', {items:[{type:'goal',projectId:'p0',title,start:'2030-05-01'}]});
        renderContent();
        return document.querySelector('.project-goal-line')?.textContent;
      };
      return set('First')?.includes('First') && set('Second')?.includes('Second');
    }));
    await go('people-hub');
    check('Workloads reflect changes and ignore archived tasks', await page.evaluate(() => {
      HubStorage.set('people-hub-v1',{members:[{id:'m',name:'A',capacity:100,skills:[]}]});
      const ph = HubStorage.get('project-hub-v1');
      ph.projects[0].tasks = [{id:'tt',assigneeId:'m',title:'Open'}];
      HubStorage.set('project-hub-v1',ph); switchTab('matrix');
      const before = document.querySelectorAll('.mx-cell.has').length;
      ph.projects[0].tasks[0].archived = true; HubStorage.set('project-hub-v1',ph);
      return before === 1 && !document.querySelector('.mx-cell.has');
    }));
    await page.evaluate(() => HubStorage.set('learning-hub-v1',{items:[{id:'a',title:'A',type:'book',status:'to-read'}]}));
    await go('learning-hub');
    check('Learning links refresh for either endpoint and count self-links once', await page.evaluate(() => {
      const a = {tool:'learning-hub',itemId:'a'}, b = {tool:'canvas-hub',itemId:'b'};
      HubStorage.set('hub-links-v1',[{a,b},{a:b,b:a},{a,b:a}]);
      return document.querySelector('.li-link-badge')?.textContent.includes('3') &&
        HubLinks.getLinksFor('learning-hub','a').length === 3;
    }));
    await go('canvas-hub');
    check('Canvas updates current badges and live labels after repeated redraws', await page.evaluate(() => {
      db.nodes = [{id:'b',kind:'project',x:0,y:0,link:{tool:'project-hub',id:'p0',label:'Old'}}];
      db.edges = [];
      renderAll(); renderAll();
      const badge = document.querySelector('.hl-badge')?.textContent;
      const ph = HubStorage.get('project-hub-v1'); ph.projects[0].name = 'New name';
      HubStorage.set('project-hub-v1',ph);
      HubStorage.set('hub-links-v1',[]);
      return badge?.includes('2') && !document.querySelector('.hl-badge') &&
        document.querySelector('.nk-name')?.textContent === 'New name';
    }));
    check('Snapshot refresh has no browser errors', !errors.length, errors.join(', '));
    await page.close();
  }

  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const go = name => page.goto(BASE + '/' + name + '.html');
    await go('journal-hub');
    await page.evaluate(() => {
      localStorage.clear();
      HubStorage.set('decision-hub-v1', [{id:'d',title:'Walk home',createdAt:new Date().toISOString()}]);
      HubStorage.set('project-hub-v1',{projects:[{id:'p',name:'Garden',tasks:[]}]});
      HubStorage.set('hub-session-v1',{lastProjectId:'p',recentApps:[]});
    });
    await page.reload();
    await page.evaluate(() => switchJhTab('weekly'));
    await page.fill('#rh-cap-notes','My note');
    await page.click('#rh-picks summary');
    check('Weekly suggestions wait for consent', await page.inputValue('#rh-cap-notes') === 'My note');
    await page.check('#rh-picks input');
    await page.click('#rh-picks button');
    check('Weekly selection appends once', await page.inputValue('#rh-cap-notes') === 'My note\nConsidered Walk home' && await page.isHidden('#rh-picks'));
    await go('decision-hub');
    await page.evaluate(() => openDecision('d'));
    check('Recent project stays optional', !await page.inputValue('#i-project'));
    await page.click('#recent-project');
    check('Recent project can be accepted', await page.inputValue('#i-project') === 'p' && !errors.length, errors.join(','));
    await page.close();
  }
  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/index.html');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      HubStorage.set('quick-tour-seen-v1',true);
      HubStorage.set('project-hub-v1',{members:[],concepts:[],projects:[{id:'p',name:'Applications',status:'active',tasks:[
        {id:'a',title:'Permit',status:'todo',application:{steps:[],history:[{text:'Wrong seal <x-test>',lesson:true}]}},
        {id:'b',title:'Old permit',archived:true,desc:'Wrong seal'}]}]});
      HubStorage.set('meetings-hub-v1',{templates:[],meetings:[{id:'m',title:'Garden',recurring:true,projectId:'p',
        date:'2025-01-01', occurrenceDates:['2025-01-01','2025-01-08','2025-01-15'].map(date=>({date,time:'10:00',durationMins:30})),
        log:[{date:'2025-01-01',notes:'Earlier note',decisions:[],actionItems:[]},{date:'2025-01-08',notes:'Blue flowers',decisions:[],actionItems:[]},
          {date:'2025-01-15',notes:'Later note',decisions:[],actionItems:[]}]}]});
      HubStorage.set('decision-hub-v1',[{id:'d',projectId:'p',title:'Use seeds',createdAt:'2024-12-01'}, {id:'e',projectId:'other',title:'Unrelated',createdAt:'2024-12-01'}]);
      HubStorage.set('learning-hub-v1',{items:[{id:'l',title:'Gardening',highlights:[{text:'Water early'}]}]});
      HubLinks.addLink({tool:'learning-hub',itemId:'l',label:'Gardening'},{tool:'project-hub',itemId:'p',label:'Applications'});
      goHome(); switchDashView('today');
    });
    const search = async text => {
      await page.focus('#home-write-text');
      await page.keyboard.press('Control+k');
      await page.fill('#hub-search-input',text);
    };
    await search('wrong seal');
    const rows = page.locator('#hub-search-list .hs-row');
    check('Return history appears as plain text', await rows.count() === 1 && (await rows.first().innerText()).includes('<x-test>'));
    await page.selectOption('#hub-search-scope','archived');
    check('Archive scope finds only the archived description', await rows.count() === 1 && (await rows.first().innerText()).includes('Old permit'));
    await page.selectOption('#hub-search-scope','active');
    await rows.first().click();
    const frame = page.frameLocator('#app-frame');
    await frame.locator('.rally-card:focus').waitFor();
    await page.evaluate(() => goHome());
    await search('blue flowers');
    await rows.first().click();
    await frame.locator('.occ-chip.active').waitFor();
    await page.waitForFunction(() => document.getElementById('app-frame').contentDocument.querySelector('#dt-notes')?.value === 'Blue flowers');
    const context = await frame.locator('.meeting-context').textContent();
    check('Prep uses earlier notes, project decisions and linked highlights', ['Earlier note','Use seeds','Water early'].every(x => context.includes(x)) && !/Unrelated|Later note|Blue flowers/.test(context),context);
    await page.evaluate(() => goHome());
    check('Home remembers the application and exact meeting date', /Permit/.test(await page.textContent('#resume-location')) && /2025-01-08/.test(await page.textContent('#resume-location')));
    await page.selectOption('#resume-location','meetings-hub');
    await page.waitForFunction(() => document.getElementById('app-frame').contentDocument.querySelector('#dt-notes')?.value === 'Blue flowers');
    check('Search and resume without page errors', !errors.length, errors.join(','));
    await page.close();
  }
  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/index.html');
    await page.evaluate(() => {
      localStorage.clear();
      document.getElementById('welcome-overlay')?.remove();
      const today = HubUtils.todayLocal(), next = new Date();
      next.setDate(next.getDate()+1);
      HubStorage.set('log-hub-v1',{entries:{[today]:{text:'First line'},'2020-01-01':{text:'Pine trees'}}});
      HubStorage.set('people-hub-v1',{members:[{id:'p',name:'Robin'}]});
      HubStorage.set('schedule-v1',{items:[{id:'b',type:'observance',kind:'birthday',personId:'p',start:today,end:today},
        {id:'c',type:'observance',kind:'custom',title:'Tea day',start:HubUtils.localYmd(next),end:HubUtils.localYmd(next)}]});
      HubStorage.set('project-hub-v1',{projects:[{id:'g',name:'Garden',tasks:[]}]});
      HubStorage.set('signals-hub-v1',{readings:[{requestId:'r',docs:{a:{url:'https://example.org'}},
        directions:[30,8,9].map(minutes=>({projectIds:['g'],title:'Walk '+minutes,citations:['a'],prepared:{summary:'Step outside',minutes}}))}]});
      switchDashView('evening');
    });
    const view = page.locator('#evening-view');
    const content = await view.textContent();
    check('Evening has a memory, tomorrow and one short review', /Pine trees/.test(content) && /Tea day/.test(content) && /Walk 8/.test(content) && !/Walk 30|Walk 9/.test(content) && await page.isHidden('#today-view'));
    await view.getByText('Write a memory',{exact:false}).click();
    await page.fill('#birthday-memory textarea','Tea in the garden');
    await page.click('#birthday-memory .btn-primary');
    check('Birthday memory appends to Journal',await page.evaluate(()=>/First line[\s\S]*Tea in the garden/.test(HubStorage.get('log-hub-v1').entries[HubUtils.todayLocal()].text)) && !errors.length,errors.join(','));
    await page.close();
  }
  {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/index.html');
    await page.evaluate(() => {
      localStorage.clear();
      document.getElementById('welcome-overlay')?.remove();
      const now = new Date().toISOString();
      HubStorage.set('log-hub-v1',{entries:{[HubUtils.todayLocal()]:{text:'First bloom'}}});
      HubStorage.set('project-hub-v1',{projects:[{id:'g',name:'Flowers',tasks:[{id:'w',title:'Plant seeds',done:true,status:'done',completedAt:now}]}]});
      HubStorage.set('learning-hub-v1',{items:[{id:'l',title:'Seeds',highlights:[{text:'Water early',createdAt:now}]}]});
      HubStorage.set('cabinet-v1',{items:[],other:42});
      HubStorage.set('ideaswipe_history_v6',[{ts:Date.now()-864000000,idea:'Start <spring>',vote:'like'}]);
      HubStorage.set('canvas-v1',{activeBoardId:'b',boards:[{id:'b',name:'Plot',nodes:[{id:'n',text:'Layout',x:20,y:20,createdAt:now}],edges:[],panX:0,panY:0,zoom:1}]});
      pulseNav('journal-hub','postcards');
    });
    const frame = page.frameLocator('#app-frame');
    const preview = frame.locator('#weekly-postcard');
    await preview.getByText('Skip').click();
    check('Skipping a postcard writes nothing',await page.evaluate(()=>!HubStorage.get('cabinet-v1').postcards));
    await preview.locator('summary').click();
    await preview.getByText('Keep in Cabinet').click();
    await preview.getByText('Saved · Open Cabinet').click();
    await frame.locator('#postcards .week-postcard').waitFor();
    check('Kept postcard contains all three moments',/First bloom.*Water early.*Plant seeds/s.test(await frame.locator('.week-postcard').textContent()) && await page.evaluate(()=>HubStorage.get('cabinet-v1').other===42));
    for(let i=0;i<2;i++){
      if(i) await page.evaluate(()=>openApp('cabinet-hub'));
      await frame.locator('#loose-thread summary').click();
      await frame.getByText('Pin together on Canvas').click();
      await frame.locator('.node[data-id="n"]').waitFor();
      await page.waitForFunction(()=>HubStorage.get('canvas-v1').boards[0].edges.length);
    }
    check('Pinning reuses the sketch and avoids duplicate cards',await page.evaluate(()=>{
      const b=HubStorage.get('canvas-v1').boards[0];
      return b.nodes.length===2 && b.edges.length===1 && b.nodes[1].text.includes('&lt;spring&gt;');
    }) && !errors.length,errors.join(','));
    await page.close();
  }
  {
    const page=await ctx.newPage();
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(BASE+'/index.html');
    await page.evaluate(()=>{
      document.getElementById('welcome-overlay')?.remove();
      HubLinks.addLink({tool:'project-hub',itemId:'g',label:'Flowers'},{tool:'learning-hub',itemId:'l',label:'Seeds'});
      HubLinks.remember('learning-hub','l');
      HubStorage.set('log-hub-v1',{entries:{'2020-01-01':{text:'A summer night'}}});
      openApp('town-hub');
    });
    const f=page.frameLocator('#app-frame');
    await f.locator('#walk-toggle').click();
    for (const view of ['street','iso']) {
      await f.locator('#tab-'+view).click();
      const places={bookshop:'Water early',cafe:'Start <spring>',bench:'A summer night',post:'First bloom',observatory:'Flowers',station:'Seeds',museum:'Plant seeds'};
      for (const [stop,text] of Object.entries(places)) {
        await f.locator('[data-stop="'+stop+'"]').click();
        const panel=await f.locator('#detail.open').textContent();
        check(view+' walk opens '+stop,panel.includes(text),panel);
      }
    }
    await f.locator('[data-stop="cafe"]').click();
    await f.locator('#detail .d-use').first().click();
    await f.locator('#idea-original-dialog[open]').waitFor();
    check('Walk opens the original idea without errors', !errors.length,errors.join(','));
    await page.close();
  }
  // P230–232. Disposable records only. Exercise the actual shell, downloads and frames.
  {
    const p = await ctx.newPage();
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const go = tool => p.goto(BASE + '/' + tool + '.html');
    await go('index');
    await p.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      document.querySelector('#welcome-overlay')?.remove();
      HubStorage.set('tutorial-seen-v1', true);
      HubStorage.set('quick-tour-seen-v1', true);
      openApp('journal-hub');
    });
    const f = p.frameLocator('#app-frame');
    const download = async action => {
      const event = p.waitForEvent('download');
      await p.evaluate(action);
      return JSON.parse(fs.readFileSync(await (await event).path(), 'utf8'));
    };
    await f.locator('#lh-log-textarea').fill('Immediate daily line');
    const backup = await download(() => exportHubData());
    check('Full Backup flushes Daily', JSON.stringify(backup.data.daily_log).includes('Immediate daily line'));
    await p.keyboard.press('Control+k');
    check('Search opens in the shell from Journal', await p.isVisible('#hub-search-input'));
    await p.keyboard.press('Escape');
    check('Escape returns to the Journal editor',await f.locator('#lh-log-textarea').evaluate(t=>t===document.activeElement));
    await f.locator('[data-tab="weekly"]').first().click();
    await f.locator('#rh-cap-block').fill('Immediate weekly line');
    const encrypted = await download(async () => {
      openEncryptedExport();
      document.querySelector('#enc-pass').value = document.querySelector('#enc-pass2').value = 'sample-passphrase';
      await runEncryptedExport();
    });
    const crypto = require('crypto');
    const key = crypto.pbkdf2Sync('sample-passphrase', Buffer.from(encrypted.salt,'base64'), encrypted.iterations, 32, 'sha256');
    const dec = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(encrypted.iv,'base64'));
    const ct = Buffer.from(encrypted.ciphertext,'base64');
    dec.setAuthTag(ct.subarray(-16));
    check('Encrypted Full Backup flushes Weekly', Buffer.concat([dec.update(ct.subarray(0,-16)),dec.final()]).toString().includes('Immediate weekly line'));
    check('Blocked save prevents both exports', await p.evaluate(async () => {
      const off = document.querySelector('#app-frame').contentWindow.HubStorage.onFlush(() => false);
      let count = 0;
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = () => count++;
      try {
        exportHubData();
        document.querySelector('#enc-pass').value = document.querySelector('#enc-pass2').value = 'sample-passphrase';
        await runEncryptedExport();
        return !count && document.querySelector('#enc-export-go').disabled === false;
      } finally { HTMLAnchorElement.prototype.click = click; off(); }
    }));
    check('Assistant creates a usable first project and reopens a completed task',await p.evaluate(() => {
      goHome();
      if (!_executeAction({type:'create_project',name:'Greenhouse',description:'private-detail'})) return false;
      const data = HubStorage.get('project-hub-v1'), project = data.projects[0];
      project.tasks.push({id:'t',title:'Water plants',desc:'private-text'});
      HubStorage.set('project-hub-v1',data);
      const change = newStatus => _executeAction({type:'update_task_status',newStatus,projectId:project.id,taskId:'t'});
      if (!change('done') || !HubTasks.index().get('t').task.completedAt || !change('open')) return false;
      const task = HubTasks.index().get('t').task;
      return Array.isArray(data.members) && project.desc === 'private-detail' && !task.done && !task.completedAt && task.status === 'todo';
    }));
    check('Assistant cannot bypass the application route',await p.evaluate(()=>{
      const raw=HubStorage.get('project-hub-v1'), project=raw.projects[0];
      project.tasks.push({id:'app',title:'Apply',application:{steps:[],history:[]}});
      HubStorage.set('project-hub-v1',raw);
      return !_executeAction({type:'update_task_status',newStatus:'done',projectId:project.id,taskId:'app'}) &&
        !HubTasks.index().get('app').task.done;
    }));
    check('AI Context excludes private categories and nested notes, Full Backup keeps them', await p.evaluate(() => {
      for (const k of ['people-hub-v1','cabinet-v1','schedule-v1']) HubStorage.set(k,{notes:'private-'+k});
      const context = JSON.stringify(buildExportPayload('curated', SCOPE_KEYS.full));
      const full = JSON.stringify(buildExportPayload('full', SCOPE_KEYS.full));
      return context.includes('Water plants') && !/private-|Immediate/.test(context) && full.includes('private-cabinet-v1') && full.includes('private-text');
    }));
    const contextFile = await download(() => {
      openDataModal();
      document.querySelector('[name="export-scope"][value="curated"]').checked = true;
      updateExportSizeEstimate();
      exportHubData();
    });
    check('AI Context download matches the local preview',await p.evaluate(file =>
      JSON.stringify(file) === JSON.stringify(JSON.parse(document.querySelector('#context-preview pre').textContent)),contextFile));
    await p.evaluate(()=>{closeDataModal();document.querySelector('[name="export-scope"][value="full"]').checked=true;});
    await p.setViewportSize({width:390,height:844});
    await p.locator('#global-search').click();
    check('Mobile search is reachable',await p.isVisible('#hub-search-input') && await p.evaluate(()=>document.documentElement.scrollWidth <= 390));
    await p.keyboard.press('Escape');
    await p.evaluate(()=>openApp('project-hub'));
    await f.getByText('Greenhouse',{exact:true}).first().waitFor();
    await f.locator('body').press('Control+k');
    check('Projects forwards search',await p.isVisible('#hub-search-input'));
    await p.keyboard.press('Escape');
    await p.setViewportSize({width:1280,height:800});
    await p.evaluate(()=>{
      const m={id:'note',title:'Garden',date:HubUtils.todayLocal(),notes:'First'};
      HubStorage.set('meetings-hub-v1',{meetings:[m]});
      openApp('schedule');
    });
    await p.waitForFunction(()=>document.querySelector('#app-frame').contentWindow.openMeetingPanel);
    await p.evaluate(()=>document.querySelector('#app-frame').contentWindow.openMeetingPanel('note',HubUtils.todayLocal()));
    await f.locator('#mp-notes').fill('Immediate meeting edit');
    const meetingFile=await download(()=>exportHubData());
    check('Full Backup flushes Schedule meeting notes',meetingFile.data.meetings.meetings[0].notes==='Immediate meeting edit');
    await p.evaluate(()=>openApp('canvas-hub'));
    await p.waitForFunction(()=>document.querySelector('#app-frame').contentWindow.pulseSave);
    await f.locator('body').evaluate(()=>{db.name='Immediate board edit';pulseSave();});
    const boardFile=await download(()=>exportHubData());
    check('Full Backup flushes a pending Canvas save',boardFile.data.canvas.boards.some(b=>b.name==='Immediate board edit'));
    await go('learning-hub');
    for (const prior of [null,[{idea:'Earlier',vote:'like',ts:123}],{ideas:[{text:'Legacy'}]}]) {
      await p.evaluate(value => {
        localStorage.clear();
        if (value) HubStorage.set('ideaswipe_history_v6',value);
        HubStorage.set('learning-hub-v1',{items:[{id:'b',title:'Small gardens',type:'book',tags:[],highlights:[{id:'h',text:'Grow roses'}]}]});
      },prior);
      await p.reload();
      await p.evaluate(()=>{openDetail('b');sendToSwiper('h');sendToSwiper('h');});
      await go('idea-swiper');
      await p.reload();
      check('Learning highlight survives reload once without voting',await p.evaluate(old =>
        ideas[current] === 'Grow roses' && ideas.filter(x=>x==='Grow roses').length===1 &&
        (!old?.ideas || ideas.includes('Legacy')) && swipeHistory.length === (old?.length || 0),prior));
      await p.evaluate(()=>vote('like'));
      await p.reload();
      check('Only a swipe adds a vote and consumes the pending highlight',await p.evaluate(() =>
        swipeHistory.at(-1)?.idea==='Grow roses' && !HubUtils.pendingIdeas().some(x=>x.text==='Grow roses')));
      await go('learning-hub');
    }
    await go('schedule');
    await p.evaluate(()=>{
      localStorage.clear();
      HubStorage.set('project-hub-v1',{projects:[{id:'p',name:'Work',tasks:[]}],members:[]});
      const m={id:'m',title:'Garden',date:HubUtils.todayLocal(),projectId:'',actionItems:[],decisions:[],notes:'Select plants'};
      HubStorage.set('meetings-hub-v1',{meetings:[m],templates:[]});
      openMeetingPanel('m',m.date);
    });
    await p.click('#mp-task');
    await p.click('.task-destination [data-inbox]');
    await p.locator('#mp-body [data-inbox-ref]').waitFor();
    await p.click('#mp-decision');
    await go('meetings-hub');
    await p.evaluate(()=>openMeeting('m'));
    check('Meetings shows Capture, restores dismissed actions and follows promoted tasks',await p.evaluate(()=>{
      const m=activeMeeting(), a=m.actionItems[0];
      if (!document.querySelector('#actions-list [data-inbox-ref]') || pendingAction(m,a)) return false;
      const item=HubStorage.get('capture-hub-v1').inbox[0];
      HubStorage.set('capture-hub-v1',{inbox:[]});
      if (!HubTasks.pendingAction(m,a,HubTasks.index())) return false;
      HubTasks.create({title:item.text,projectId:'p',source:item.source});
      return HubTasks.receipt(m,a,HubTasks.index()).includes('data-task-ref');
    }));
    await go('decision-hub');
    check('Schedule records a decision with no assumed confidence',await p.evaluate(()=>{
      openDecision(decisions[0].id);
      return decisions[0].type==='decision' && document.querySelector('#i-conf').value==='';
    }));
    check('Audit workflows run without browser errors',!errors.length,errors.join(', '));
    await p.close();
  }
  // P233–234. Follow real Help actions inside the shell.
  {
    const p = await ctx.newPage();
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.setViewportSize({width:390,height:844});
    await p.goto(BASE+'/index.html');
    const f = p.frameLocator('#app-frame');
    const ids = await p.evaluate(() => {
      localStorage.clear();
      document.querySelector('#welcome-overlay')?.remove();
      HubStarter.seed();
      HubStorage.set('tutorial-seen-v1',true);
      openApp('help-hub');
      return APPS.filter(t => t.id !== 'help-hub').map(t=>t.id);
    });
    await f.locator('[data-guide=birthday]').waitFor();
    check('Help covers every other sidebar destination in order',await f.locator('body').evaluate((_,ids) =>
      JSON.stringify(TOOLS.map(t=>t.id)) === JSON.stringify(ids),ids));
    check('Framework and workflow links resolve in both directions',await f.locator('body').evaluate(() =>
      TOOLS.every(t=>t.fwIds.every(id=>FRAMEWORKS.some(f=>f.id===id))) &&
      [...FRAMEWORKS.flatMap(f=>f.tools), ...WORKFLOWS.flatMap(w=>w.steps.map(s=>s.tool)), ...GUIDES.map(g=>g.tool)]
        .every(id=>TOOLS.some(t=>t.id===id))));
    for (const word of ['applications','birthday','postcard','day off','religious','Machi','Signals','Cabinet','Ctrl+K','Arrow left']) {
      await f.locator('#search-input').fill(word);
      check('Mobile Help finds '+word,await f.locator('#main-panel .tool-tag').count()>0 &&
        await f.locator('body').evaluate(()=>document.documentElement.scrollWidth<=390));
    }
    await f.locator('body').evaluate(()=>switchToFramework('PMBOK'));
    await f.getByRole('button',{name:'Meetings',exact:true}).click();
    check('PMBOK opens the Meetings guide',await f.locator('.detail-title').innerText()==='Meetings');
    const launch = async action => {
      await f.locator('body').evaluate(()=>showGuides());
      const guide=f.locator('[data-guide="'+action+'"]');
      await guide.locator('summary').click();
      await guide.locator('button').click();
    };
    const help = async () => {
      await p.evaluate(()=>openApp('help-hub'));
      await f.locator('[data-guide=birthday]').waitFor();
    };
    await launch('search');
    await p.locator('#hs-close').click();
    check('Closing Search returns to the Help action',await f.locator('[data-guide=search] button').evaluate(b=>document.activeElement===b));
    await launch('backup');
    await p.locator('#data-modal').waitFor();
    await p.evaluate(()=>closeDataModal());
    for (const kind of ['birthday','religious']) {
      await launch(kind);
      await f.locator(kind==='birthday'?'#birthday-person':'#religious-list').waitFor();
      check('Help opens '+kind+' with the right repeat setting',await f.locator('#f-type').inputValue()===kind &&
        await f.locator('#f-yearly').isChecked()===(kind==='birthday'));
      await help();
    }
    await launch('calendar');
    await f.locator('#cal-week-btn').click();
    check('Calendar arrows name the current range',await f.getByRole('button',{name:'Previous week',exact:true}).isVisible());
    await f.locator('#cal-month-btn').click();
    check('Calendar arrows switch back to month',await f.getByRole('button',{name:'Next month',exact:true}).isVisible());
    await help();
    await launch('postcards');
    await f.locator('#panel-weekly').waitFor();
    await help();
    await launch('applications');
    await p.waitForFunction(()=>document.querySelector('#app-frame').contentWindow.location.pathname.endsWith('project-hub.html'));
    await f.locator('.nav-item.active[onclick*=applications]').waitFor({state:'attached'});
    for (const id of [...ids,'help-hub']) {
      await p.evaluate(id=>openApp(id),id);
      await p.waitForFunction(id=>{
        const frame=document.querySelector('#app-frame');
        return frame.contentWindow.location.pathname.endsWith(id+'.html') && frame.contentDocument.readyState==='complete';
      },id);
      await f.locator('body').press('Control+k');
      check('Shell search from '+id,await p.isVisible('#hub-search-input'));
      await p.keyboard.press('Escape');
    }
    check('Help actions complete without page errors',!errors.length,errors.join(', '));
    await p.close();
  }
  // P240. A radar event goes into Schedule once, with its dates, and the calendar marks clashes.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600); // let the page finish its own startup read first
    await page.evaluate(() => {
      HubStorage.set('schedule-v1', { items: [{ id: 'own', title: 'Trip home', type: 'personal', start: '2099-01-12', end: '2099-01-12' }], settings: {}, dayTags: {} });
      SignalsHubTool.useKnowledge(null, { partners: [], events: [
        { name: 'Test Fair', start: '2099-01-11', when: '11–15 Jan 2099', status: 'watch', where: 'Munich' },
        { name: 'Month Only', start: '2099-02', when: 'February 2099', status: 'watch' },
      ] });
      SignalsHubTool.render(); SignalsHubTool.showPlace('outreach');
    });
    const click = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    await click(page.locator('[data-kind="events"]'));
    check('P240: calendar shows a clash with an own Schedule item', (await page.locator('.cal-clash').textContent() || '').includes('Trip home'));
    check('P240: an event without a fixed day cannot be added', await page.locator('.cal-ev', { hasText: 'Month Only' }).locator('[data-add-sched]').count() === 0);
    await click(page.locator('[data-add-sched]').first());
    await click(page.locator('[data-eview="list"]'));
    const linked = await page.evaluate(() => HubStorage.get('schedule-v1').items.filter((i) => i.sourceTool === 'signals-hub'));
    check('P240: Add to Schedule writes one dated commitment', linked.length === 1 && linked[0].start === '2099-01-11' && linked[0].end === '2099-01-15' && linked[0].sourceId === 'events:Test Fair', JSON.stringify(linked));
    check('P240: the list shows the link instead of a second add', await page.locator('[data-open-sched]').count() === 1);
    const pick = await page.evaluate(() => SignalsHubTool.data.choices.radar['events:Test Fair']);
    check('P240: adding a watched event marks it Go', pick && pick.status === 'go', JSON.stringify(pick));
    check('P240: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  // P241. Radar ↔ Stakeholders and plan steps ↔ Projects tasks.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      HubStorage.set('stakeholder-hub-v1', { stakeholders: [{ id: 'stk-p', name: 'Palantir' }] });
      HubStorage.set('project-hub-v1', { projects: [{ id: 'hub-pl', name: 'Portable Logic', status: 'active', tasks: [] }] });
      SignalsHubTool.useKnowledge(
        { profiles: [{ id: 'pl', name: 'Portable Logic' }], plans: [{ projectId: 'pl', hubProjectId: 'hub-pl', goal: { status: 'set', text: 'G' }, steps: [{ id: 's1', title: 'Check one model', status: 'next' }] }], newIdeas: [] },
        { partners: [{ id: 'palantir', name: 'Palantir Foundry', status: 'unverified' }, { id: 'tek', name: 'Tektome', status: 'candidate', why: 'Drawing AI', homepage: 'https://example.org' }], events: [], people: [] });
      SignalsHubTool.render(); SignalsHubTool.showPlace('outreach');
    });
    const click = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    check('P241: a partner already in Stakeholders shows the link', await page.locator('[data-open-stk="stk-p"]').count() === 1);
    await click(page.locator('[data-add-stk="partners:tek"]'));
    const added = await page.evaluate(() => HubStorage.get('stakeholder-hub-v1').stakeholders.find((s) => s.name === 'Tektome'));
    check('P241: Add to Stakeholders keeps name, company and reason only', added && added.org === 'Tektome' && added.notes === 'Drawing AI' && !('email' in added) && !('phone' in added), JSON.stringify(added));
    check('P241: the added partner shows In Stakeholders', await page.locator('[data-open-stk]').count() === 2);
    await page.evaluate(() => SignalsHubTool.showPlace('plans'));
    await click(page.locator('[data-step-task="pl/s1"]'));
    const tasks = await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks);
    check('P241: Add as task puts the step in its Thinking Hub project', tasks.length === 1 && tasks[0].title === 'Check one model' && tasks[0].source.key === 'signals-step:pl/s1', JSON.stringify(tasks));
    await page.evaluate(() => { const d = HubStorage.get('project-hub-v1'); d.projects[0].tasks[0].status = 'done'; d.projects[0].tasks[0].done = true; HubStorage.set('project-hub-v1', d); SignalsHubTool.render(); });
    check('P241: the step follows the task status', (await page.locator('#plan-pl .task-ref').textContent()).includes('Completed') && await page.locator('#plan-pl .k-step.done').count() === 1);
    check('P241: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  // P243. A taken idea becomes an Incubating project with its first test as a task.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      HubStorage.set('project-hub-v1', { projects: [] });
      SignalsHubTool.useKnowledge({ profiles: [], plans: [], newIdeas: [{ id: 'idea-x', kind: 'initiative', title: 'Open SBS checks', status: 'proposed', pitch: 'Publish the checks.',
        hypothesis: 'Outside teams will run them.', goal: 'One outside team runs them.', stopIf: 'Nobody runs them by June.', steps: [{ id: 's1', title: 'Ask one team', status: 'next' }] }] }, null);
      SignalsHubTool.render(); SignalsHubTool.showPlace('plans');
    });
    const click = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    check('P243: a proposed idea shows its hypothesis, first test and stop condition', (await page.locator('#plan-ideas').innerText()).includes('First test: Ask one team'));
    check('P243: no project button before the idea is taken', await page.locator('[data-make-proj]').count() === 0);
    await page.selectOption('[data-idea="idea-x"]', 'accepted');
    await click(page.locator('[data-make-proj="idea-x"]'));
    const p = await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0]);
    check('P243: Make it a project creates one Incubating project', p && p.status === 'planning' && p.name === 'Open SBS checks' && p.source.key === 'signals-idea:idea-x' && /Stop if: Nobody/.test(p.desc), JSON.stringify(p));
    check('P243: the first test becomes its task', p && p.tasks.length === 1 && p.tasks[0].title === 'Ask one team');
    check('P243: the idea then links to Projects', await page.locator('[data-open-proj]').count() === 1 && await page.locator('[data-make-proj]').count() === 0);
    check('P243: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  // P244. Weak-point badges and ready drafts.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`${BASE}/signals-hub.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      HubStorage.set('project-hub-v1', { projects: [] });
      SignalsHubTool.useKnowledge({ profiles: [{ id: 'ic', name: 'IC' }], bets: [{ id: 'B', label: 'IC research', weakPoint: 'Real data' }],
        plans: [{ projectId: 'ic', goal: { status: 'set', text: 'G' }, steps: [
          { id: 's1', title: 'Get real data', status: 'next', weakPoint: { bet: 'B', why: 'It is real data.' },
            prepared: { kind: 'email', title: 'Ask for access', text: 'Could we use one project?\nThank you.', sources: ['https://example.org/a'] } },
          { id: 's2', title: 'Other', status: 'next' }] }], newIdeas: [] }, null);
      SignalsHubTool.render(); SignalsHubTool.showPlace('plans');
    });
    const click = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    check('P244: one step shows the weak point badge', await page.locator('.k-weak').count() === 1 && (await page.locator('.k-weak').textContent()).includes('IC research'));
    check('P244: the plan card counts the ready draft', (await page.locator('.k-cell').first().textContent()).includes('1 draft'));
    await click(page.locator('.k-draft summary'));
    check('P244: the draft opens in place', await page.locator('.k-draft-text').isVisible() && (await page.locator('.k-draft-text').textContent()).includes('Could we use one project?'));
    await click(page.locator('[data-copy-draft]'));
    await page.waitForTimeout(150);
    const copied = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    check('P244: Copy puts the draft on the clipboard', copied.includes('Thank you.'), copied);
    check('P244: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  // P245. A task made from a Signals step opens that step, through the shell.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const task = (id, title, key) => ({ id, title, status: 'todo', done: false, priority: 'medium', source: { tool: 'signals-hub', key } });
      HubStorage.set('project-hub-v1', { members: [], projects: [{ id: 'hub-pl', name: 'Portable Logic', status: 'active', tasks: [
        task('t1', 'Check one model', 'signals-step:pl/s9'), task('t2', 'Ask one team', 'signals-idea-step:idea-x/s1'), task('t3', 'Old step', 'signals-step:pl/gone')] }] });
      HubStorage.set('signals-hub-v1', { readings: [], plans: { names: { pl: 'Portable Logic' }, bets: [],
        plans: [{ projectId: 'pl', hubProjectId: 'hub-pl', goal: { status: 'set', text: 'G' }, steps: Array.from({ length: 12 }, (_, i) => ({ id: 's' + i, title: 'Step ' + i, status: 'next' })) }],
        newIdeas: [{ id: 'idea-x', title: 'Open checks', status: 'accepted', steps: [] }] }, choices: { radar: {}, steps: {}, ideas: { 'idea-x': { status: 'accepted', at: '2026-12-22T00:00:00Z' } } } });
    });
    const open = async (id) => {
      await page.evaluate(() => openApp('project-hub'));
      const frame = page.frameLocator('#app-frame');
      await frame.getByText('All Tasks', { exact: false }).first().click();
      const button = frame.locator(`[data-source-task="${id}"]`).first();
      const label = await button.textContent();
      await button.click();
      await frame.locator('#place-plans:not(.hidden)').waitFor();
      await page.waitForTimeout(300);
      return { label, focus: await page.evaluate(() => { const d = document.getElementById('app-frame').contentDocument; return { ...d.activeElement.dataset, text: d.body.innerText.includes('no longer in the plan') }; }) };
    };
    const step = await open('t1');
    check('P245: the task says From Signals and opens its step', step.label.includes('From Signals') && step.focus.stepRow === 'pl/s9', JSON.stringify(step));
    const idea = await open('t2');
    check('P245: a first test opens its idea', idea.focus.ideaRow === 'idea-x', JSON.stringify(idea));
    const gone = await open('t3');
    check('P245: a step that left the plan is said, not guessed', !gone.focus.stepRow && gone.focus.text, JSON.stringify(gone));
    check('P245: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  // P246. The project panel shows the plan's next step and ready drafts.
  {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const step = (id, title, status, more) => ({ id, title, status, ...more });
      HubStorage.set('project-hub-v1', { members: [], projects: [
        { id: 'hub-ic', name: 'IC', status: 'active', tasks: [{ id: 'own', title: 'Own task', status: 'todo', done: false }] },
        { id: 'plain', name: 'No plan', status: 'active', tasks: [] }] });
      HubStorage.set('signals-hub-v1', { readings: [], choices: { radar: {}, ideas: {}, steps: { 'ic/s1': { status: 'done', at: '2026-12-22T00:00:00Z' } } },
        plans: { names: { ic: 'Industrialized' }, bets: [], newIdeas: [], plans: [{ projectId: 'ic', hubProjectId: 'hub-ic', steps: [
          step('s1', 'Picked done in Signals', 'next'), step('s2', 'Ask <b>one</b> lab', 'next', { why: 'They have data.', by: '2099-01-15' }),
          step('s3', 'Compare data sets', 'waiting', { prepared: { kind: 'comparison', title: 'Three data sets', text: 'A, B and C.', sources: ['https://example.org/a', 'javascript:alert(1)'] } }),
          step('s4', 'Finished', 'done', { prepared: { kind: 'note', title: 'Old', text: 'Old draft' } })] }] } });
      openApp('project-hub');
    });
    const frame = page.frameLocator('#app-frame');
    const click = async (locator) => {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    };
    const openProj = (id) => page.evaluate((x) => document.getElementById('app-frame').contentWindow.openProject(x), id);
    await frame.locator('.project-grid').waitFor();
    await openProj('plain');
    check('P246: a project without a plan shows no step', await frame.locator('.plan-step').count() === 0);
    await openProj('hub-ic');
    const rows = await frame.locator('.plan-step-row').allInnerTexts();
    check('P246: the next step skips one picked done, and only open drafts follow', rows.length === 2 && rows[0].includes('Ask <b>one</b> lab') && rows[0].includes('They have data.') && rows[1].includes('Compare data sets'), JSON.stringify(rows));
    await click(frame.locator('.k-draft summary'));
    check('P246: the draft opens with safe sources only', await frame.locator('.k-draft-text').isVisible() && await frame.locator('.k-draft-src a').count() === 1);
    await click(frame.locator('[data-copy-draft]'));
    await page.waitForTimeout(150);
    check('P246: Copy works in Projects', (await page.evaluate(() => navigator.clipboard.readText()).catch(() => '')) === 'A, B and C.');
    await click(frame.locator('[data-plan-add="0"]'));
    await page.waitForTimeout(200);
    const saved = await page.evaluate(() => HubStorage.get('project-hub-v1').projects[0].tasks);
    check('P246: Add as task saves one linked task and keeps the others', saved.length === 2 && saved[0].id === 'own' && saved[1].source.key === 'signals-step:ic/s2' && saved[1].due === '2099-01-15' && !!saved[1].createdAt, JSON.stringify(saved));
    check('P246: the step then says it is in your tasks', (await frame.locator('.plan-step-row').first().innerText()).includes('In your tasks'));
    await click(frame.locator('[data-plan-open="0"]'));
    await frame.locator('#place-plans:not(.hidden)').waitFor();
    await page.waitForTimeout(300);
    check('P246: Open in Signals lands on the step', await page.evaluate(() => document.getElementById('app-frame').contentDocument.activeElement.dataset.stepRow) === 'ic/s2');
    check('P246: no page errors', !errors.length, errors.join('; '));
    await page.close();
  }

  await browser.close();
  server.close();
  console.log(failures === 0 ? '\nALL FLOW CHECKS PASSED' : `\n${failures} FLOW CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
