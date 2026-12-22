# Thinking Hub — history

All priorities, decisions and verification notes, newest at the top of the backlog list below. Moved out of `CLAUDE.md` on 2026-10-06 (P158) so sessions read less. The current rules live in `CLAUDE.md`.

## Latest

### Priority 246 — Next step and draft on the project
A project's panel (Tasks tab) opens with the next step of its Signals plan: title, why, date and status. Ready drafts of open steps open in place, with sources and **Copy**. **Add as task** makes the linked task. **Open in Signals** lands on the step. A project without a plan, or with no open step, shows nothing.

Key decisions
- **Decision:** on the project itself, not on Home. **Why:** Onur picked it (2026-12-22); the step belongs where the work is. **Alternative:** Home → Today; it adds to a page that already shows the current direction. **Confidence:** med
- **Decision:** step status, next step and draft rendering moved from Signals into `HubTasks.plans`. **Why:** both pages must name the same next step. **Confidence:** high
- **Decision:** Projects adds the task to its own open state and saves. **Why:** `HubTasks.create` writes storage directly, and the page's older copy could then overwrite it. **Confidence:** high

Files: `project-hub.html`, `hub-tasks.js`, `signals-hub.html`, `theme.css`, `styles/project-hub.css`, `help-hub.html`, `sw.js`, `tests/flows.js`.

### Priority 245 — A Signals task opens its step
A task made from a plan step or a new idea now shows **From Signals ↗** in Projects, like tasks from Meetings, Goals, Journal and Capture. It opens Signals → Projects at that step or idea. If the step has left the plan, Signals says so. Help and the AI upload guide describe the Projects and Radar tabs and the Signals links.

Key decisions
- **Decision:** reuse the task's source key as the jump target. **Why:** P241 and P243 already store it, so older tasks work too and nothing new is saved. **Confidence:** high

Files: `project-hub.html`, `signals-hub.html`, `help-hub.html`, `ai-upload-guide.md`, `sw.js`, `tests/flows.js`. The Copilot slice and guide changed with it in esen-vault (`scripts/hub_changes.py`).

### Priority 244 — Weak-point badges and ready drafts
Signals → Projects shows **Moves the IC research weak point** on steps, ideas and radar items the morning run marks (`weakPoint: { bet, why }`, with the bet's label and weak point from `bets` in `projects.json`). A plan card shows a dot when it has such a step and counts its ready drafts. A step with a draft (`prepared: { kind, title, text, sources }`) shows **Draft ready**: it opens in place, with its sources and a **Copy** button. Drafts are written by the morning run, at most three a morning, under 2000 characters, with no contact details (checked).

Key decisions
- **Decision:** the draft opens in Signals, not as a file. **Why:** Onur reads Signals daily; a file in a repo is one step too far. **Confidence:** med
- **Decision:** only a label and the weak point in a few words reach Thinking Hub. **Why:** bet and judge pages are private to the vault. **Confidence:** high

Files: `signals-hub.html`, `sw.js`, `tests/flows.js`. Engine: personal-lab `signals_plans.py`, runbook steps 7d and 7e.

### Priority 243 — A taken idea becomes an Incubating project
New ideas in Signals → Projects now show what we think (hypothesis), the first test (the idea's first step) and when to stop. Once an idea is taken, **Make it a project** creates a Thinking Hub project with status Incubating: the pitch, hypothesis, goal, stop condition and reason in its description, and the first test as its one task. The project carries `source: { tool: 'signals-hub', key: 'signals-idea:<id>' }`, and the idea then shows **In Projects ↗**. Taken ideas without a project stay visible until they get one. The morning run reads such projects from the backup and records the idea as taken with its `hubProjectId`.

Key decisions
- **Decision:** Incubating, not Active. **Why:** Incubating keeps an idea without asking for attention; Onur decides when it becomes active work. **Confidence:** high
- **Decision:** only the first test becomes a task. **Why:** the next steps depend on what the test shows; seeding all steps would fill Projects with guesses. **Alternative:** copy every idea step as a task. **Confidence:** med
- **Decision:** a button after "Take it", not automatic on the pick. **Why:** "Take it" can mean "fold into an existing plan"; creating a project is its own choice. **Confidence:** med

Files: `signals-hub.html`, `sw.js`, `tests/flows.js`. Engine: personal-lab `signals_plans.py` (idea fields required), `signals_cloud.py`, `signals_page.py`.

### Priority 242 — Weekly readings: banner waits 8 days
The morning run now writes a full reading on Mondays only, with a one-line push each morning (personal-lab `be039c1`). The Signals banner warned after 3 days, which would fire every Thursday. It now warns after 8 days and says a reading comes each Monday.

Files: `signals-hub.html`, `sw.js`.

### Priority 241 — Radar ↔ Stakeholders, plan steps ↔ Projects tasks
Radar partners and people show **In Stakeholders ↗** when Stakeholders already has them (same name, an alias, or a company name the radar name starts with, like "Palantir Foundry" → Palantir). The others get **Add to Stakeholders**: name, role, company, homepage, reason and first move. No contact details. Plan steps get **Add as task**: it goes straight into the plan's Thinking Hub project (`hubProjectId` in `projects.json`, else the same project name, else the usual project picker). The task's source key is `signals-step:<plan>/<step>`. A linked step shows the task's status link instead of the status menu, and its status follows the task. The morning run reads the same three links from the backup and applies them with `statusVia` (personal-lab `linked_choices`).

Key decisions
- **Decision:** Stakeholders owns people and companies Onur works with; Projects owns steps that became tasks; the radar and plans keep leads and the plan shape. **Why:** Onur, 2026-12-21: a better single source of truth. Six names and 14 plans were kept twice. **Alternative:** copy statuses both ways on every change; rejected: two writers for one fact. **Confidence:** med
- **Decision:** plans carry `hubProjectId`, set by the morning run. **Why:** Signals ids (`illoca-plamo`) and Thinking Hub ids (`rd-illoca-pilot`) differ; a name match breaks when one is renamed. **Confidence:** high
- **Decision:** a link never replaces a firmer status (Registered, In talks). **Why:** a Stakeholders entry says "I know them", not "we are in talks". **Confidence:** med

Files: `signals-hub.html`, `sw.js`, `tests/flows.js`. Engine: personal-lab `Signals-Hub/signals_cloud.py` (`linked_choices`, `merge_choices`), `signals_page.py`, `signals_hub.py`.

### Priority 240 — Radar events calendar and Schedule link
Radar → Events opens as a calendar: one card per month, coming events only, skipped and past ones hidden, events with only a month under their month and events with no date at the end. Each event can go to Schedule with **Add to Schedule**: one Commitment with the event's start and end days, place, reason and homepage in its notes, `sourceTool: 'signals-hub'` and `sourceId` = the radar key. After that the event shows **In Schedule ↗**, which opens it there. A watched event becomes Go when added. The calendar names your own Schedule commitments and personal plans on the same days. Schedule's source badge now says where a linked item came from. List view keeps the status pickers and gets the same button.

Key decisions
- **Decision:** Schedule owns an event's date once Onur adds it; the radar keeps the lead. **Why:** Onur, 2026-12-21: a better single source of truth, even partly. Events were in two places with no link. **Alternative:** show radar events inside Schedule automatically; rejected: 34 leads would crowd a calendar of commitments, and "propose, never auto-import". **Revisit when:** the radar holds only events Onur plans to attend. **Confidence:** med
- **Decision:** the end day is read from the `when` text ("11–15 Jan 2027", "26 Jun – 1 Jul"); otherwise one day. Month-only events cannot be added. **Why:** `radar.json` has a start but no end field; a guessed day would put a wrong date in Schedule. **Confidence:** high
- **Decision:** a month card list, not a day grid. **Why:** about 30 events spread over a year; a grid would be mostly empty cells. Schedule already has the day grid. **Confidence:** med

Files: `signals-hub.html`, `schedule.html`, `sw.js`, `tests/flows.js`.

### Priority 239 — Signals in one place: Projects, Radar, fresh data
Signals now has Projects and Radar next to Today. Projects shows each project's goal, steps and helpers, and the new ideas, from `projects.json`. Radar shows partners, communities, events and people from `radar.json`. Both files are read from the linked signals-hub folder (one level above the mailbox) or imported by hand, and kept in `signals-hub-v1`, so they stay readable when the folder link lapses. A status pick is stored with its time in `choices` and written to `hub-state.json`; the morning run applies it as Onur's when it is newer than the item's last pick. A banner says when the folder link lapsed, when the folder is the mailbox only, or when the newest reading is more than three days old.

Key decisions
- **Decision:** Thinking Hub Signals is the one daily place; `Signals-Hub.html` stays as a no-install view and the local app as the engine. **Why:** Onur, 2026-12-21: three places drifted apart (Thinking Hub showed a reading from 2 Nov). Matches the 2 Nov call: Thinking Hub is the face. **Alternative:** the static page gains the reading and comments (it cannot write files), or keep the split by job. **Confidence:** med
- **Decision:** a pick carries its time and wins only when newer. **Why:** a pick stays in the browser; without a time it would undo later changes made elsewhere every morning. **Confidence:** high
- **Decision:** text that looks like an email or phone number is dropped when the files are read. **Why:** the radar must hold no personal contact data; this is a second guard. Dates pass (8 digits, a phone has 9 or more).

Files: `signals-hub.html`, `sw.js`. Engine: personal-lab `Signals-Hub/signals_page.py` (`apply_choices`), `signals_hub.py`, `signals_cloud.py`.

### Priority 238 — Applications route
The Applications Timeline is now one route per application instead of one shared calendar. Each dated event is a stop: Started, each stamp, Submitted, Sent back, Resubmitted, Waiting, Reply, Closed, Reopened. Stops are evenly spaced and the days are written between them. Waiting is a dotted line. Open applications end in Today and the deadline. Finished applications are included, with their total days and whether they closed before the deadline. A name opens its card, or its passport page when finished.

Key decisions
- **Decision:** even spacing with day counts, not a shared calendar. **Why:** applications run from three days to two months; one calendar made short ones slivers and stretched the axis for all. Schedule already shows deadlines on a real calendar. **Alternative:** all rows from their own Day 0 on one days scale; rejected because the short-vs-long problem stays. A route inside each Board card was rejected too (adds a surface; Lean). **Revisit when:** Onur wants to compare how long one kind of application takes. **Confidence:** med.
- **Decision:** stops come only from dated history; a removed stamp drops its stop. **Why:** no new fields, nothing guessed (P90). Older applications without dates show a short route. **Confidence:** high.

Files: `project-hub.html`, `styles/project-hub.css`, `tests/flows.js`, `CHANGELOG.md`.

### Priority 237 — Journal could overwrite itself during startup
An edit that arrived before the Journal had loaded was saved by the first `HubStorage.flush()`. `lhData` was still empty and `lhActiveDate` was null, so the write replaced every saved day with one entry under `"null"`. An unstable step in `tests/flows.js` led to it. `lhSave` and `lhSaveEntry` now do nothing until a day is open, and both text fields start `readonly`.

Key decisions
- **Decision:** lock the fields and guard the save in the Journal. **Why:** the gap is in the Journal's own startup: its fields are in the HTML before its data is read. **Alternative:** a guard in `HubStorage.editor`; a refused write makes `flush()` fail, and then the Journal would not open. **Confidence:** high.
- The flow test now checks the date an entry is saved under, not only its text. A forced early edit covers the overwrite.

Files: `journal-hub.html`, `tests/flows.js`.

### Priority 236 — Applications board and timeline
Applications use the full page. Board (default) puts open applications in three columns: Your turn, Waiting, Sent back, soonest deadline first. Each card shows a phase bar with days per step, days waiting, and an "Until" date. Timeline shows one row per open application: phases as bars across the weeks, waiting as a dotted line, the deadline as a marker. The choice is kept in `hub-session-v1.applicationsDisplay`. Stamps and the passport stay.

Key decisions
- **Decision:** the deadline is the task's own `due`. **Why:** Schedule's Timeline already shows dated tasks, so no new sync or storage. **Alternative:** per-step target dates shown in Schedule; Onur chose deadline only. **Confidence:** high.
- **Decision:** phase days come from dated history entries (Started, Stamped, Submitted, Sent back). **Why:** no new fields. A step without a dated stamp shows no days, never a guess (P90). **Confidence:** med.
- Board and Timeline both stay (Onur's choice). If one goes unused, retire it (Lean).

Files: `project-hub.html`, `styles/project-hub.css`, `tests/flows.js`.

### Priority 235 — Documentation review
README.md follows the 21 sidebar destinations. ai-upload-guide.md maps the 26 possible Full Backup sections and separates recovery from limited sharing. The changelog records the P230–234 fixes. No storage or runtime change.

### Priority 234 — Everyday Help
Help starts with seven everyday questions. Each can open the appropriate tool, form or shell control. Search includes examples, features and familiar words. Added Machi, Cabinet and Signals. Updated both tours, sidebar descriptions and the Capture, Ideas and Decisions instructions.

Key decisions
- The shell supplies labels and ordering. Frameworks and workflows link by tool ID so renaming a tool leaves the connection intact.
- Keep frameworks available as optional reading. Guide shortcuts open a view or draft and leave saving to the user.

### Priority 233 — Search and calendar navigation
Search traps keyboard focus while open and restores it on dismissal. Added a visible Close button and dynamic labels for calendar arrows. The browser suite checks keyboard search in every frame, Help links and mobile guide actions.


### Priority 232 — Meetings, Decisions and search
Schedule records a chosen line as a decision. Open or deferred meeting items and Weekly blockers become open questions. Journal and meeting drafts link back to their source. Schedule and Meetings show In Capture until dismissal or promotion. Schedule tolerates a missing items list. The shell Search button and Ctrl/⌘ K work inside tool frames.

Key decisions
- Preserve earlier numeric ratings and show the stored value. Only explicit low, medium and high ratings enter calibration because a numeric scale was never defined.
- Resolve the current Capture or task destination from its source key so removing a capture makes the original follow-up actionable again.

### Priority 231 — Learning and project handoffs
Learning opens a highlight for review in Ideas. HubTasks shares project defaults and completion transitions between Projects and the assistant. Application status stays in the route editor to preserve its history.

Key decisions
- Keep `ideaswipe_pending_v1` in backups separately from the vote array. Recover pending objects written by earlier versions before replacing the old slot. Only swiping creates a vote.

### Priority 230 — Backup and AI Context
The shell flushes pending editors before exports, manual snapshots, change previews and restore operations. AI Context previews selected project, goal and decision data locally.

Key decisions
- Use a scalar field allowlist so new note fields stay private by default. Changes to the preview require another review. Full Backup retains the original record shapes.


### Priority 229 — Take a walk in Machi
town-hub.html adds seven optional stops in Street and Bird’s-eye. machi-fun.js and machi-iso.js draw the bench. Ideas opens the original saved thought.

Key decisions
- Share the walk and use existing landmarks to keep both views aligned without modifying stamped engines.
- Read existing Hub data on each visit. The station shares hub-links.js resume options with Home. The walk has no separate activity records.

### Priority 228 — A postcard and a loose thread
Weekly Journal can keep a postcard in Cabinet. Cabinet pairs a liked idea with a recent Canvas card. Group 7 already surfaces one linked highlight in both meeting views.

Key decisions
- Store only chosen snapshots in cabinet-v1 so Skip writes nothing.
- Use dated cards or a newly created board for sketches. Canvas owns the undoable pin and reuses its original card.

### Priority 227 — A quieter evening
index.html, styles/index.css and hub-utils.js add an Evening tab with a past Journal line, tomorrow’s observances and an optional birthday note.

Key decisions
- Keep the existing Journal and append only on Save to preserve earlier writing.
- Use a cited, untaken Signals action of ten minutes or less so there is nothing new to estimate.

### Priority 226 — Find the source and pick up again
hub-search.js and hub-links.js search local text while the dialog is open. Active, All and Archived control scope. Home resolves tab bookmarks against live records for a day. Schedule keeps its two-hour position. Meetings and Schedule use hub-meetings.js for prior notes, decisions and one explicitly linked reading. tests/flows.js covers search, source navigation, meeting context and resume.

### Priority 225 — Less weekly admin
Journal offers dated local activity to append by choice. Decisions, Meetings, Learning and Capture offer the recent project through hub-links.js. Home omits repeated shortcuts and due tasks. Projects folds extra views and Goals folds unused scores. Existing advanced controls remain available. Browser coverage in tests/flows.js checks weekly selection and project consent.

### Priority 224 — Faster typing and fewer repeated reads
Decisions builds a project name map per sidebar render. Typing updates the active row, and moving a decision to another project regroups the list. People indexes workload by member and project. Projects groups goal lines by project. Learning and Canvas count links once per draw. Canvas shares live items across cards of the same kind.

**Key decisions**
- Limit indexes to one synchronous draw so edits from other tabs are picked up. A single Canvas subscription refreshes badges on the current board, releasing removed cards. Graph data, layout and drawing quality are unchanged.
- Preserve missing priorities and former assignments when editing folded task fields. The display fallback stays Medium. New tasks retain the existing default.
- Test read counts and data freshness separately from time. In a local Chromium comparison on the same December 15 snapshot, ten title inputs read Projects once, down from 1,331. Mean handler time fell from about 87 ms to 0.3 ms per input. Wall-clock timings depend on the machine and are not test thresholds.

Files include Decisions, People, Projects, Learning, Canvas, `hub-links.js`, project styles, `sw.js` and `tests/flows.js`.

### Priority 223 — Simpler everyday forms
Tasks start with title, project and context. Use Enter in the title to save. Search task text in All Tasks. People separates personal contacts from team setup. Decisions puts reasons and alternatives first with visible autosave. Learning accepts a title or link and a memorable line.

**Key decisions**
- Existing people stay in the team. New contacts opt in to team reporting and workload. Schedule still owns birthdays.
- Keep the application route before changing a legacy description. Store newly selected reminders separately so they never count as approvals. Existing steps and stamps remain intact.
- Keep advanced fields folded even on existing records. Only change classification values when edited.

Files include the Projects, People, Decisions and Learning pages, project styles, service worker and browser flows.

### Priority 222 — Meetings inside Schedule
Write notes directly in the calendar, see the previous date’s unfinished actions and send a selection or the current line to a task or decision. Empty slots offer Save as meeting. Full Meetings can return to the original calendar view.

**Key decisions**
- Both screens use the same meeting record and dated log. Project and desired outcome apply to the series. An intervening edit to the same field keeps the drawer open for review.
- A stable key per meeting, date, action type and text makes retries safe. Task and decision links point back to the source occurrence. Notes stay intact.
- Keep the view and scroll position in this tab for two hours to make short round trips easy. The bookmark contains no meeting text. Quick meetings default to 30 minutes and create one meeting record.

Files include `hub-meetings.js`, `hub-tasks.js`, `schedule.html`, `styles/schedule.css`, `meetings-hub.html`, `decision-hub.html`, `index.html`, `sw.js` and `tests/flows.js`.

### Priority 221 — Consistent tasks and handoffs
Projects, Home and Schedule share task rules. Meetings, Goals, Journal and Capture use one task creator. The board follows the list filters and includes blocked and on-hold work. Meeting actions and goals show the linked task’s current state. Capture uses the Learning and Risk editors’ defaults.

**Key decisions**
- Count unfinished, unarchived tasks on unfinished projects. Keep archived tasks accessible separately. Normalize legacy fields on read so opening a view requires no migration.
- Use a stable source reference to find an existing task after an interrupted transfer. Ask for a destination when needed. Preview Journal text before sending it.
- Use 3 for both default risk scores to match the editor. Learning starts at To Read.

Files include `hub-tasks.js`, `hub-links.js`, the affected tool pages, `index.html`, `styles/project-hub.css`, `theme.css`, `sw.js` and `tests/flows.js`.

### Priority 220 — Keep edits when moving around
Daily and weekly Journal entries, Canvas boards and meeting notes save before leaving. Schedule carries edits and the selected occurrence into Meetings. Capture waits for the destination write before removing a source.

**Key decisions**
- Keep delayed saves during typing and dragging. Flush before changing context so the last edit stays with the right record.
- Check for intervening writes to whole documents. Keep a failed draft in this tab’s session storage when possible. Recovery requires an explicit choice because it replaces the saved document.

Files include `hub-storage.js`, `hub-search.js`, `index.html`, Journal, Canvas, Meetings, Schedule, Capture and `tests/flows.js`. Remaining proposals are in [the roadmap](ROADMAP.md).

### Priority 219 — Previous follow-ups in recurring Meetings
The selected occurrence shows open follow-ups from its immediately preceding date with a shortcut to the original notes. Completion and task conversion stay on the original action.

### Priority 218 — Compare Tools for a project
Tools Compare shows the selected project's linked tools, marks candidates that are piloting, and keeps an optional next-test note per tool and project.

### Priority 217 — Use a Learning insight from Resume project
Home surfaces one saved takeaway for the resumed project, using a direct link, project-name mention or shared tag. Open the original Learning record or review a task draft. Saving that task attaches the source and takeaway through the existing Graph link store.

### Priority 216 — Rediscover past work in Cabinet
From the drawer starts with a connected entry when available. Surprise me cycles through a daily shuffle of older Journal entries, Decisions, saved notes, and Learning highlights, with direct links back to their sources. Then & now also recognizes decisions explicitly linked to an active project. Browsing adds no records or tracking.

### Priority 215 — Resume project context on Home
Home shows the latest decision or past meeting and one open meeting follow-up for the project selected by Resume project. Each opens the original record, including the occurrence for a recurring meeting. Ready to review continues to prefer prepared Signals work for that project.

### Priority 214 — Reuse Graph positions on reopen
Graph saves positions after its initial layout pass in session storage. An exact node and link match can open from those positions without repeating hidden stabilization. The network continues to run physics after opening. A cold start or a changed graph runs the normal layout.

### Priority 213 — Skip redundant Graph rebuilds
Graph relies on its existing link-storage subscription instead of also rebuilding after the same link change callback. The shell's theme message triggers a rebuild only when the theme changes. Graph construction and layout retain their existing inputs.

### Priority 212 — Morning and afternoon leave in Schedule
Day Off supports full day, morning and afternoon. Month cells and week headers tint the corresponding half for partial leave. The existing `off` value still means full day, and partial leave uses two new day-tag values in the existing backup format.

### ~~Priority 211 — Signals reads the month files of the mailbox~~ ✓ Done `[group: signals]`
The Signals Hub mailbox now keeps one file per month (`readings-YYYY-MM.json`, `news-YYYY-MM.json`) instead of one file per day. Signals reads them from a linked folder or by Import files, and still reads the old `reviews/`, `requests/`, `news/` and `state/` folders. A linked `signals-hub` folder resolves to its `mailbox/`. Taps are written to `hub-state.json` in the mailbox.

Key decisions:
- **Decision:** split a month file into the single readings and news days the page already knows. **Why:** import dedupe (`hasReading`, `newsFiles` keyed `news-<day>.json`) keeps working, so nothing imports twice. **Alternative:** a new store shape, rejected as churn. **Confidence:** high.

**Verified:** flows (new flow12 month-file check; the flow12 Library count check fails before this change too) and smoke.

**Files:** `signals-hub.html`, `tests/flows.js`

### ~~Priority 210 — Ready to review on Home~~ ✓ Done `[group: prepared work]`
Home shows one source-backed prepared item beside the Resume project shortcuts. It opens the matching reading and action in Signals, carries the estimated review time, and leaves approval to Take forward. Prepared work travels as optional metadata on the existing reading exchange.

**Verified:** Chromium at 320, 390 and 1440 px with the One Sekai pilot, repeated imports, and navigation to the sourced move. Smoke, flows and Vault Bridge pass.

**Files:** `index.html`, `styles/index.css`, `signals-hub.html`, `hub-utils.js`, `sw.js`, `tests/flows.js`

### ~~Priority 209 — Overview and discovery pages~~ ✓ Done `[group: overview]`
Tools Insights opens the projects and Learning items it cites. Selecting a Graph node shows its direct dependencies, affected items and other links alongside the focused highlight, with a Full graph action to clear the selection. Machi can locate and open existing tool landmarks in Street and Bird's-eye views.

**Verified:** Chromium at 390 and 1440 px through the Hub shell for Tools deep links, Graph relationship direction and navigation, and Machi landmark location in both views. Smoke, flows and Vault Bridge pass.

**Files:** `tool-portfolio.html`, `graph-hub.html`, `town-hub.html`, `sw.js`

### ~~Priority 208 — Decision and relationship pages~~ ✓ Done `[group: direction]`
Decisions surfaces rationale, revisit details and outcomes. Goals shows the latest dated key-result update, Risks puts owner and mitigation on the register, People shows the projects behind each member's load, and Stakeholders displays waiting-on items and optional next follow-ups in the roster.

**Verified:** Chromium at 390 and 1440 px for decision summaries, key-result updates, risk details, assignment counts and follow-up editing. Smoke, flows and Vault Bridge pass.

**Files:** `decision-hub.html`, `goals-hub.html`, `risk-hub.html`, `people-hub.html`, `stakeholder-hub.html`, `sw.js`

### ~~Priority 207 — Reading and reflection~~ ✓ Done `[group: think]`
Learning offers a Resume shortcut for recent in-progress work. Signals places the reading summary, comments and actions ahead of file setup, with Take forward still recording the explicit choice. Cabinet highlights the text that connects past entries to current work. Journal puts writing first with prompts and rituals folded below it. Saved Ideas can open as selected notes in Idea Canvas and return to their original text and History.

**Verified:** Chromium at 320, 390 and 1440 px for the five reading and reflection flows. Smoke, flows and Vault Bridge pass.

**Files:** `learning-hub.html`, `signals-hub.html`, `cabinet-hub.html`, `journal-hub.html`, `idea-swiper.html`, `styles/idea-swiper.css`, `sw.js`

### ~~Priority 206 — Toolbars, filters and narrow screens~~ ✓ Done `[group: polish]`
Canvas keeps Undo, Redo, Zoom and Connect in reach and groups other commands under More on narrow screens. Graph keeps Fit to Screen and New Link visible, with Options for secondary commands and a compact node-filter panel. Profile wraps all categories into view, Tags keeps row actions inside the viewport, and Help gives its view buttons and search dedicated space on phones.

**Verified:** Chromium at 320, 390, 640, 761, 1024 and 1440 px. Checked Canvas Layout and keyboard export, Graph Options and node filters, all Profile categories, tag rename, and Help search and navigation. Smoke, flows and Vault Bridge pass.

**Files:** `canvas-hub.html`, `graph-hub.html`, `achievements-hub.html`, `tags-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`

### ~~Priority 205 — Daily work and quick capture~~ ✓ Done `[group: work]`
Home opens the last project or one with work underway, the next meeting occurrence, and the existing quick-capture field. Schedule groups crowded week slots and opens the full list of entries when a month cell overflows. Meetings adds direct links to notes, decisions, and open actions for the selected occurrence. Capture fits narrow screens and previews the chosen promotion destination before writing.

**Verified:** Chromium at 320, 390 and 1440 px for Home shortcuts, recurring meeting navigation and note preservation, Schedule month and week groups, and Capture review and promotion. Smoke, flows and Vault Bridge pass.

**Files:** `index.html`, `schedule.html`, `meetings-hub.html`, `capture-hub.html`, related styles, `sw.js`, `tests/flows.js`

### ~~Priority 204 — Project detail layout~~ ✓ Done `[group: projects]`
Project descriptions and board links use the width below the title. A labeled Actions menu holds the project commands, with Close beside it. Long descriptions open on demand and scroll within a bounded area so the project sections stay reachable. The panel docks on wide screens, overlays the project list on narrower desktops, and fills the Projects viewport on phones.

**Verified:** Chromium at 320, 390, 1024, 1280 and 1440 px through the Hub shell with a long description and three Canvas boards. Checked description expansion, section reachability, Actions and One-pager, Settings save and project links.

**Files:** `project-hub.html`, `styles/project-hub.css`, `sw.js`

### ~~Priority 203 — Sidebar in a new order, with plain group names~~ ✓ Done `[group: shell]`
Onur gave the order: Projects, Schedule, Meetings, Tools, Learning, Canvas, Journal, Capture, Ideas, Dependency Graph, Machi, Signals, Cabinet, Decisions, Goals, Risks, People, Stakeholders, Profile, Tags, Help.
- **Groups:** Work (Projects, Schedule, Meetings, Tools) · Think (Learning, Canvas, Journal, Capture, Ideas) · Overview (Dependency Graph, Machi, Signals, Cabinet) · Direction (Decisions, Goals, Risks) · People (People, Stakeholders) · You & help (Profile, Tags, Help).
- **Renames:** Tool Portfolio → Tools, Idea Swiper → Ideas, Risk Register → Risks. Labels only: ids, file names and storage keys stay (P184).
- Same order and groups in `HUB_PAGES` (Machi), Help's tool list, link labels, Canvas live cards, Capture routing and change-file labels. Machi gets one color per new group.

**Key decisions**
- **Decision:** group by what you do with a tool, not by data type. **Why:** Onur's order runs daily work → thinking → looking at the whole → direction → people → settings; the old "People & Network" held Tools, Machi and the graph. **Alternative:** keep the old five groups and only reorder; rejected, the order cut across them. **Confidence:** med.
- **Decision:** Dependency Graph → **Graph** (Onur's pick, same day). **Why:** it was the longest label and did not match the others. **Alternative:** Links; rejected, easy to confuse with website links and bookmarks. Map clashes with Machi and Constellation. **Confidence:** high.

**Verified:** smoke (APPS = HUB_PAGES), flows and vault-bridge pass (also after the Graph rename, cache v72).

**Files:** `index.html`, `town-hub.html`, `help-hub.html`, `tool-portfolio.html`, `idea-swiper.html`, `risk-hub.html`, `graph-hub.html`, `hub-links.js`, `canvas-hub.html`, `capture-hub.html`, `hub-changes.js`, `machi-fun.js`, `learning-hub.html`, `achievements-hub.html`, `sw.js` (cache v70), docs

### ~~Priority 202 — Cabinet: Notes room removed; Words becomes Topics~~ ✓ Done `[group: learning]`
Onur after using P201: Notes is not needed (Canvas and Journal already hold loose notes), and Words was heavy with common words ("four", "import", "real", "excel").
- **Notes room removed.** Cabinet opens on Then & now. Rooms: Then & now, Done, Paused, Topics. `cabinet-v1` stays (delete the code, keep the data): saved notes still count in Then & now and themes, and kept themes still live there.
- **Words → Topics.** Counts only names the hub already knows: project names and their short form ("IC"), project tags, the tag registry, tool names and company/solution names in Signals readings. On the 12-04 backup: new = door, joinery, Hollowheart, Object-Centric Drawing, ontology; steady = CDI, Revit, ONES, AI; fading = copilot.

**Key decisions**
- **Decision:** a topic must be a name the hub knows, not a frequent word. **Why:** a stop list can never be long enough; Onur's own names are the words that mean something to him. **Alternative:** a bigger stop list or common-English frequency filter — rejected, still noise and a list to maintain. **Revisit when:** a topic he writes about has no project, tag or tool (then add a tag). **Confidence:** med.
- **Decision:** remove the Notes room instead of hiding it. **Why:** Onur: Canvas and Journal cover it; it was never used (no `cabinet-v1` in the 12-04 backup). **Confidence:** high.

**Verified:** smoke, flows (flow23 rewritten for the removed room, flow27 checks common words never show) and vault-bridge pass. Browser run on the 12-04 backup, no console errors.

**Files:** `cabinet-hub.html`, `index.html`, `tests/flows.js`, `sw.js` (cache v69), `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 201 — Cabinet made clear: plain rooms, Then & now with reasons, Words without work words~~ ✓ Done `[group: learning]`
Onur opened Cabinet (P191–P196) and did not understand what each room is for, or whether it is useful. His 12-04 backup had no `cabinet-v1`: it was never used. Kept every room (his choice), but each one now says what it does in plain English, and the two rooms that "read" data now give real reasons.
- **Room names:** Notes (was Cabinet), Then & now (Echoes), Done (Museum), Paused (Unfinished Symphony), Words (Inner Atlas). Tool name stays Cabinet. Storage, ids and `data-room` values are unchanged.
- **Then & now:** shows only Notes, Journal entries and Decisions older than a week that name an active project (also its short form in brackets, e.g. "IC") or a name from the last 3 Signals readings (their companies and solutions, and Tools those readings mention). Each card lists why it is there. No random pick, no "a quiet return" filler; empty when nothing links.
- **Words:** plain labels (New / Steady / Fading) and a longer stop list. Themes (was Personal mythology) read only Notes and Journal, skip any word used in project records, and show two example lines. On Onur's data the old version called his CDI fire-door work "Doors and thresholds: beginnings, crossings"; now it shows no theme.
- **Done / Paused:** plain text and buttons ("Open project"); "Long pause" now says "No change for N days".

**Key decisions**
- **Decision:** keep all five rooms and fix what they give. **Why:** Onur chose it (Default: the tools are labs; simplify the understanding, not the features). **Alternative:** keep only Echoes on Home and retire the rest — offered, not chosen. **Confidence:** med.
- **Decision:** Then & now shows nothing rather than a random memory. **Why:** a card without a reason was the "what is this?" problem. **Confidence:** high.
- **Decision:** themes ignore project words and Decisions. **Why:** work records use words literally (a door, a bridge in OneBridge); reading them as personal images was wrong on real data. **Revisit when:** Notes and Journal hold enough personal writing to show themes at all. **Confidence:** med.

**Verified:** smoke, flows (flow23/25/27 updated; flow25 now checks the reasons, flow27 checks that project words do not count) and vault-bridge pass. Browser run on the 12-04 backup: Then & now shows five records, each with its reason (e.g. a 09-15 decision "names Revit, in recent Signals readings"); Words shows no theme; no console errors.

**Files:** `cabinet-hub.html`, `index.html` (tool description), `tests/flows.js`, `sw.js` (cache v68), `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 200 — Tool Portfolio Insights: tools linked to projects, Signals and Learning~~ ✓ Done `[group: tools]`
A new **💡 Insights** tab in Tool Portfolio. It reads links the hub already keeps and shows five groups: tools Signals keeps naming while mastery is low (with the Learning item, if any); tools Signals keeps naming while every linked project is paused; companies and solutions named in 2+ readings that match no tool (with **+ Add to Tools**); active projects that rest on low-mastery tools; and quiet tools (no active project, no Signals mention, no use in 90 days). Viewing writes nothing. Also fixed: Signals Library crashed when readings saved before v3 (no `projects` map) sat next to new ones.

Origin: Copilot's 12-03 review proposed new labels (`dormant`, a `scope` field, a Company / Mine switch). Onur: a label is not a goal; it must enable an insight. A one-off cross-check on the 12-04 backup (esen-vault `projects/thinking-hub/Tool-Portfolio-Cross-Check-2026-12-04`) showed the insight comes from links alone. Onur chose this view over the labels.

**Key decisions**
- **Decision:** insight from existing links, no new fields. **Why:** Onur's call that labels must enable a decision; the cross-check found real moves (paused Revit work, blind spots, learning gaps) with no new data. **Alternative:** Copilot's scope / dormant / Company-Mine model — deferred, add only if the view shows it needs them. **Confidence:** med.
- **Decision:** do not use `lastUsedAt` as a main signal; it only keeps a tool out of Quiet. **Why:** only 9 of 29 tools have ever logged a use; age-based views stay empty (and Onur skips age info). **Confidence:** high.
- **Decision:** blind spots come from the names a reading lists as companies and solutions, not from free-text term mining. **Why:** the reading already names them; mining would need a vocabulary to maintain. A maker named in a tool's URL (autodesk.com → Autodesk) and name variants ("Qonic AI" → "Qonic") are folded. **Revisit when:** a term that matters (MCP, IFC) keeps missing because it is never a company or solution. **Confidence:** med.
- **Decision:** the view never changes status, ring or mastery; the only write is a user-pressed Add to Tools (status exploring). **Why:** ring is the company stance and status is Onur's; Copilot changed them on its own reading before. **Confidence:** high.

**Verified:** smoke, flows (new flow28 for Insights, flow29 for the Signals fix, which failed before the fix) and vault-bridge pass. Browser run on the real 12-04 backup with the 8 latest readings imported through Signals: Revit flagged as strong-but-paused, Grasshopper as strong-but-low-mastery, Qonic / Revizto / Mott MacDonald named as missing, no console errors.

**Files:** `tool-portfolio.html`, `signals-hub.html`, `tests/flows.js`, `sw.js` (cache v67), `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 199 — Learning: abridged copies, reading-progress import, highlights that come back~~ ✓ Done `[group: learning]`
A Learning item can carry an abridged copy (`abridged = {url, key, chapters}`), set in the edit dialog and shown as a "▤ Abridged" link. "Import reading progress" reads a reading-progress file (`{shelf: "reading-shelf", progress: {key: {read: [chapter ids]}}, chapters: {key: n}}`) and sets progress from chapters read. Highlights may carry a `ref` (chapter), shown under the text. The Today Resurface card now rotates through key insight and highlights at 30/90/180/365 days instead of always showing the first.

**Key decisions**
- **Decision:** import only moves progress forward. **Why:** an item finished outside the shelf (e.g. read on paper) must not drop back to 0 when an old or partial file is imported. **Alternative:** mirror the file exactly — rejected, it would undo manual progress. **Confidence:** high.
- **Decision:** the hub stores only the link, shelf code and chapter count, never book text. **Why:** the copies are private study files that live outside the app; the hub stays small and nothing leaves the device. **Confidence:** high.
- **Decision:** import is a manual file pick, no folder link or sync. **Why:** the shelf keeps its ticks in its own browser storage; a file is the only local, zero-egress bridge (P84, P93). **Confidence:** high.
- **Decision:** extend the existing highlights list and Resurface card rather than a new review surface. **Why:** lean rule (P152–P157); every one of 49 items had empty highlights, so filling them makes the existing resurface loop pay off. **Revisit when:** spaced review is wanted. **Confidence:** med.

**Verified:** smoke, flows and vault-bridge suites pass. A browser check with real Learning data after both change files: link opens the copy, highlights show chapter refs, a sample progress file set 30% / 5% and left a finished item at 100%, the edit dialog keeps the fields, no console errors.

**Files:** `learning-hub.html`, `index.html`, `sw.js` (cache v66), `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 198 — Current-data backup and Copilot exchange proof~~ ✓ Done `[group: data]`
Full Backup's byte-identical round trip now carries explicit fixtures for every attention-oriented Project state, all five Schedule meanings, Journal Tiny Rituals, rich Signals readings and citations, and confirmed Cabinet mythology. The esen-vault Copilot contract and slice tests carry the same Project and Schedule vocabulary, including legacy `event` compatibility and the rule that passed goal lines create reflection rather than overdue debt.

**Key decisions**
- **Decision:** prove the current nested shapes inside the existing Full Backup instead of adding another export format. **Why:** one durable backup is easier to trust and maintain than feature-specific bundles. **Confidence:** high.
- **Decision:** preserve stored status codes and document their newer human meanings. **Why:** existing data remains compatible while Copilot sees Active, Maintaining, Resting, Incubating and Complete correctly. **Confidence:** high.

**Verified:** flow2 restores all 25 backup keys byte-identically and makes explicit assertions for the new nested shapes; esen-vault `test_hub_changes.py` verifies current Project and Schedule slice semantics.

**Files:** `tests/flows.js`, `docs/HISTORY.md`, `CHANGELOG.md`; esen-vault `scripts/hub_changes.py`, `scripts/test_hub_changes.py`, and Copilot documentation.

### ~~Priority 197 — Device-honest Signals loading~~ ✓ Done `[group: signals]`
Signals now explains that linked esen-inbox folders and browser storage are device-local. Folder linking requests read access only; write access is requested later, only when a comment or Take forward must update `state/hub-state.json`. The status line names the latest imported reading so an empty or stale phone can be distinguished from an empty source folder. Full Backup remains the portable path between devices.

**Key decisions**
- **Decision:** keep Signals local-first and make the device boundary visible. **Why:** a phone cannot read a Windows folder, and pretending otherwise makes a healthy source look broken. **Alternative:** add automatic cloud synchronization; rejected by the standing no-cloud-sync boundary for confidential work data. **Confidence:** high.
- **Decision:** request read permission for loading and defer write permission until state is written. **Why:** reading news should not require unnecessary write authority. **Confidence:** high.

**Verified:** flow12 covers rich reading import, the latest-reading source status and portable backed-up state.

**Files:** `signals-hub.html`, `tests/flows.js`, `sw.js`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 196 — Inner Atlas: What changed in me? + Personal Mythology~~ ✓ Done `[group: learning]`
Memory House now includes an Inner Atlas room. “What changed in me?” compares document-level recurring language across an older season and the most recent 120 days, using only dated Cabinet fragments, Journal entries and Decisions. It shows newly recurring, enduring and earlier language, or refuses to infer when either season has fewer than two records. Personal Mythology detects a small fixed vocabulary of poetic motifs across those sources plus Projects; motifs need at least two supporting records and remain suggestions until the user optionally chooses “This feels true.” Confirmations are reversible and live in backed-up `cabinet-v1`.

**Key decisions**
- **Decision:** comparison is local, lexical and evidence-visible rather than AI-generated interpretation. **Why:** a private identity reflection should not create API egress or pretend to diagnose personal change. **Alternative:** ask an AI provider to narrate a transformation; rejected because it would be more authoritative-sounding than the evidence supports. **Confidence:** high.
- **Decision:** require at least two dated records in both seasons and say “not enough” otherwise. **Why:** missing or sparse history must not become a fabricated story. **Confidence:** high.
- **Decision:** mythology uses transparent recurring motif dictionaries and requires recurrence across records. **Why:** suggestions should be understandable and stable rather than mysterious personality labels. **Confidence:** high.
- **Decision:** “This feels true” is optional and reversible, with no review queue or completion state. **Why:** the system may suggest a symbol, but only the user can make it personally true. **Confidence:** high.

**Verified:** flow27 covers evidence thresholds, recent/older comparison, multi-source motifs, optional confirmation, backup persistence, reversal and no automatic writing on view.

**Files:** `cabinet-hub.html`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `docs/CREATIVE-DIRECTIONS.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 195 — Project Creatures~~ ✓ Done `[group: projects]`
Every open project now has a stable creature companion in Constellation. Species comes deterministically from project identity; new companion, familiar companion and old soul stages come from existing task and reached-milestone history; motion comes from Project Weather. The creature appears beside its star and in a small garden below the sky.

**Key decisions**
- **Decision:** creatures are derived companions, not pets to maintain. **Why:** feeding, naming, health or happiness mechanics would turn play into another responsibility. **Alternative:** a creature-care loop; rejected because the user would become its bottleneck. **Confidence:** high.
- **Decision:** identity is stable while stage and motion can change from real project history. **Why:** the creature should feel recognizable without adding a stored profile. **Confidence:** high.

**Verified:** flow26 covers stable identity, history-derived stages, weather-derived motion and the absence of care mechanics.

### ~~Priority 194 — Tiny Rituals + Machi Festivals~~ ✓ Done `[group: journal, machi]`
Daily Log offers three optional one-click gestures on today only: light a lantern, leave a pebble and close the gate. They live inside the day's `log-hub-v1` entry and can be toggled off. They do not count toward Journal streaks and carry no completion score. Machi's existing festival ground now appears for today's rituals and Schedule observances as well as recent project completions, in both Street and Bird's-eye views.

**Key decisions**
- **Decision:** rituals are gestures, not habits. **Why:** missing one must mean nothing. **Alternative:** reminders, streaks or daily completion; rejected because they manufacture obligation. **Confidence:** high.
- **Decision:** Machi derives celebrations from Journal and Schedule rather than storing festival setup. **Why:** meaningful days should animate the world without event-management input. **Confidence:** high.
- **Decision:** reuse the festival ground already drawn by both Machi views. **Why:** this preserves the two-view contract without introducing parallel rendering or duplicate state. **Confidence:** high.

**Verified:** flow26 covers ritual toggling, local-day storage, no streak semantics, observance and ritual festivals, and zero festival configuration.

**Files:** `journal-hub.html`, `project-hub.html`, `styles/project-hub.css`, `machi-fun.js`, `town-hub.html`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `docs/CREATIVE-DIRECTIONS.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 193 — Memory House: Echoes, Museum and Unfinished Symphony~~ ✓ Done `[group: learning]`
Cabinet has grown into one Memory House with four rooms rather than three additional hubs. Echoes chooses up to three deterministic daily returns from existing Cabinet fragments, Journal entries and Decisions; terms from active projects can make a return contextually resonant without creating a link. Museum presents completed projects and reached milestones with their descriptions and dates. Unfinished Symphony presents resting, incubating and long-quiet projects as movements with a few open-task motifs.

**Key decisions**
- **Decision:** all three experiences live as rooms inside Cabinet. **Why:** they share one memory purpose and should not add three navigation destinations. **Alternative:** separate Echoes, Museum and Symphony hubs; rejected because more surfaces would compete for attention. **Confidence:** high.
- **Decision:** the rooms read live source data and store nothing new. **Why:** Journal, Decisions and Projects remain authoritative, and the user never has to curate a parallel archive. **Alternative:** copy selected records into `cabinet-v1`; rejected because copies drift and create filing work. **Confidence:** high.
- **Decision:** Echoes changes deterministically with the local day and appears only when opened. **Why:** resurfacing should feel like discovery without notifications, unread counts or view tracking. **Confidence:** high.
- **Decision:** Unfinished Symphony includes intentional states and active projects with known quiet history, but never uses overdue, abandoned or neglected language. Missing timestamps remain unknown and do not qualify. **Why:** unfinished work can be meaningful without becoming debt. **Confidence:** high.

**Verified:** flow25 covers multi-source Echoes, contextual resonance, Museum exhibits, Symphony inclusion rules, neutral language and zero-write rendering. Full suite passes.

**Files:** `cabinet-hub.html`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `docs/CREATIVE-DIRECTIONS.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 192 — Constellation View + Project Weather~~ ✓ Done `[group: projects]`
Projects now has a Constellation view: every open project appears as a star, while existing direct links, shared tags and shared groups form restrained constellation lines. Each star carries a poetic weather reading derived from attention state, current activity, blocked threads and future goal lines. A compact weather shelf keeps the readings accessible on smaller screens.

**Key decisions**
- **Decision:** Constellation and Weather are one Projects view, not two new tools. **Why:** they are two readings of the same project state and should not grow navigation or input requirements. **Alternative:** separate Constellation and Weather hubs; rejected because the user would have to maintain and revisit more surfaces. **Confidence:** high.
- **Decision:** weather is derived and never stored as a project field or score. **Why:** conditions should change naturally with work already recorded. **Alternative:** ask the user to select weather; rejected because it creates another upkeep loop. **Confidence:** high.
- **Decision:** a passed goal line never creates storm, debt or negative weather. **Why:** goal lines are reflection points, not deadlines. Blocked tasks can produce Headwind because that describes explicit current evidence; long quiet periods become Long calm, not neglect. **Confidence:** high.
- **Decision:** lines require a direct project link, shared tag or shared group. Shared people only annotate an existing line. **Why:** common collaborators alone would turn a solo portfolio into a dense, misleading web. **Confidence:** high.

**Verified:** flow24 covers derived weather, neutral passed goal lines, deterministic star placement, restrained relationship lines and project opening. Full suite passes.

**Files:** `project-hub.html`, `styles/project-hub.css`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `docs/CREATIVE-DIRECTIONS.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 191 — Cabinet of Curiosities~~ ✓ Done `[group: learning]`
Cabinet is a small home for fragments that do not need to become projects. A single quiet surface captures text with an optional source link, browses the shelf and randomly resurfaces one existing curiosity. Items can be corrected or removed, but have no categories, processing status, completion state, reminders or required explanation.

**Key decisions**
- **Decision:** Cabinet is a distinct plain-noun tool backed by `cabinet-v1`. **Why:** curiosities need a durable home whose meaning is not “learning material” or “idea to evaluate.” **Alternative:** route them through Capture or Idea Swiper; rejected because both imply later processing. **Confidence:** high.
- **Decision:** resurfacing happens only when Cabinet is opened and does not record views, streaks or freshness. **Why:** returning should feel like wandering, not a new attention system. **Alternative:** scheduled reminders and resurfacing scores; rejected because they create maintenance pressure. **Confidence:** high.
- **Decision:** the first experiment accepts text and an optional source link only. **Why:** it proves the emotional loop without adding image storage, taxonomy or import complexity. **Revisit when:** the shelf earns regular use and local image keepsakes clearly matter. **Confidence:** high.

**Verified:** flow23 covers creation, backup-key ownership, optional links, editing, wandering and removal. Full suite passes.

**Files:** `cabinet-hub.html`, `index.html`, `town-hub.html`, `machi-fun.js`, `sw.js`, `tests/flows.js`, `CLAUDE.md`, `docs/CREATIVE-DIRECTIONS.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 190 — Project attention without goal-line debt~~ ✓ Done `[group: projects]`
Projects now connects its attention states to Schedule goal lines. A project card and detail panel can set a dated reflection point with an optional meaningful-progress description; the result is a normal Schedule Goal line tied to that project. Cards show the nearest future line or the most recent passed line.

The new Attention view separates reflection available, an approaching goal line, recently receiving attention, open without pressure, and intentional lower-attention states. It offers Set next line, Open project and Let it rest / Make active. Nothing has to be cleared.

**Binding rule:** passing a goal line never creates an overdue state, red treatment, backlog count, required explanation or automatic rescheduling. It only makes a quiet reflection available.

**Key decisions**
- **Decision:** a goal line is stored as a Schedule `type: goal` item, not a project deadline or task. **Why:** it should share the calendar layer while remaining outside completion pressure. **Alternative:** add a project due date; rejected because due dates create debt semantics. **Confidence:** high.
- **Decision:** Attention includes intentionally quiet states and uses optional actions only. **Why:** the view must explain why something is quiet rather than manufacture maintenance work. **Alternative:** a neglected-project queue; rejected because it would make Onur the system's bottleneck again. **Confidence:** high.
- **Decision:** missing activity history says unknown, never stale. **Why:** legacy records must not be treated as neglected. **Confidence:** high.

**Verified:** flow22 covers passed-line reflection, neutral presentation, intentional rest and creation of a linked Schedule Goal line. Full suite passes.

**Files:** `project-hub.html`, `styles/project-hub.css`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 189 — Full Signals reading without engine complexity~~ ✓ Done `[group: integrations]`
Thinking Hub now preserves the canonical reading's three groups instead of silently dropping the richer November 14 fields. Today opens World, My projects and New ideas through three compact disclosure doors; Brief carries the same groups in its page and Markdown output. Existing reading frame, featured interpretation, Library, Mine, comments and Take forward remain intact.

The import version advances so a linked folder can replace an older partial copy of the same reading. World retains news, companies, solutions and trends; My projects retains per-project verdicts and feedback; New ideas retains initiatives that sit outside current projects. Citations are still limited to known request or web evidence.

**Key decisions**
- **Decision:** show the three reading groups inside Today rather than add three permanent top-level places. **Why:** the separation survives, but navigation and required attention do not grow. **Alternative:** copy Personal Lab's World, My projects and New ideas tabs and their subnavigation; rejected because Thinking Hub would duplicate the engine's operational complexity. **Confidence:** high.
- **Decision:** Personal Lab continues to own Prove, Projects configuration, Focus, Partners, Topics, Map, Evolution and the Experiment picker. **Why:** Thinking Hub is the portable reading and reflection surface, not a second engine. **Confidence:** high.
- **Decision:** preserve richer fields locally but keep comments and Take forward as the only interactions. **Why:** reading more context must not create more feedback homework. **Confidence:** high.

**Verified:** flow12 covers rich import, the three compact doors, Brief page and Markdown output, citations, comments and Take forward. Full suite passes.

**Files:** `signals-hub.html`, `tests/flows.js`, `sw.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 188 — Schedule layers and project attention states~~ ✓ Done `[group: schedule]`
Schedule can hold work and personal time without flattening them into one task list. Items are Commitments, Personal plans, Observances, Goal lines or Focus windows; each layer can be hidden independently. New items require only a title and date, with time, project, notes, color and completion under Optional details. Legacy Task, Milestone and Event records appear as Commitments without migration.

Project status language now describes the attention a project should ask for: Active, Maintaining, Resting, Incubating and Complete. Stored values are unchanged so backups, filters and integrations remain compatible.

**Key decisions**
- **Decision:** layer is a property of the schedule item, not a second calendar or a new hub. **Why:** one view can show life together while toggles prevent personal, faith and work entries from becoming one undifferentiated list. **Alternative:** separate personal and work calendars; rejected because switching calendars hides useful context. **Confidence:** high.
- **Decision:** observances and goal lines are visually quiet and do not become tasks. **Why:** a meaningful date is not work, and a desired progress point is not a deadline. **Alternative:** reuse tasks and milestones; rejected because their completion and overdue language adds pressure. **Confidence:** high.
- **Decision:** keep the existing project status values and change their product meaning. **Why:** it gives the clearer attention model without a risky data migration. **Confidence:** high.

**Files:** `schedule.html`, `styles/schedule.css`, `project-hub.html`, `tests/flows.js`, `sw.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### Rule change 2026-11-15 — P168 "backups go to GitHub only encrypted" removed
Onur (2026-11-15) dropped the rule. Plain JSON exports in the private `esen-inbox` repo are fine. The "Export encrypted" feature stays. If it changes, its envelope format in `index.html` and `hub_changes.py decrypt` still change together.

### ~~Priority 187 — Home shows returned proof status~~ ✓ Done `[group: home]`
The vault can now apply `direction-system-outcome-v1` to the current row after preview. Thinking Hub already reads that row, so Home now shows its plain current status above the next action.
- A proving move can say that its proof is in progress.
- A done move can show the returned judgment and reason.
- A parked move can show why it stopped.
- Thinking Hub remains read-only. It does not complete, park or replace the current item.

**Key decision:** keep finished and parked work current until Onur chooses the replacement. **Why:** an outcome is evidence, not permission to choose the next priority. **Alternative:** automatically advance to the next item; rejected because it silently changes direction. **Confidence:** high.

**Verified:** the Vault Bridge fixture parses a current status and Home renders it in the Current Direction card. Full suite passes.

**Files:** `index.html`, `tests/vault-bridge.js`, `sw.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 186 — Home reads the vault's current direction~~ ✓ Done `[group: home]`
Onur wanted one central place to see current status and choose what to do without reconciling AI sessions. The vault now owns that record in `Now.md`.
- Home Today reads `Now.md` through the existing local Vault Bridge.
- **Current Direction** shows the chosen item first and up to three items already in motion.
- Waiting, slow-simmer and on-hold work stay out of the recommendation card.
- The card is read-only. Thinking Hub does not store or infer a second priority list.

**Key decisions**
- **Decision:** `Now.md` owns current direction; Thinking Hub is a view. **Why:** two editable priority lists would drift. **Alternative:** copy the state into `project-hub-v1`; rejected because it would need reconciliation. **Confidence:** high.
- **Decision:** reuse the local Vault Bridge. **Why:** it already holds the user-approved folder handle and preserves the no-cloud boundary. **Alternative:** add a new file picker or sync service; rejected as duplicated access and extra setup. **Confidence:** high.

**Verified:** Vault Bridge tests cover the `Now.md` parser and the Home card through a fake local vault. Full suite passes.

**Files:** `hub-vault-bridge.js`, `index.html`, `tests/vault-bridge.js`, `sw.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 185 — Home Today shows only live work~~ ✓ Done `[group: home]`
Onur (2026-11-10) asked for improvement ideas from his 2026-11-06 backup and picked "Fix Home first". With his data, Home listed 23 overdue tasks (19 archived) and 44 of 50 decisions as pending, and "Due Today" was almost always empty (8 of 69 open tasks have a due date).
- **Archived tasks are out.** One helper, `homeOpenTasks()`, gives Home its tasks: not done, not archived. Today (In Progress, Due Today, Overdue), My Work, the Projects open count and the blocked count use it or the same rule. Today also skips tasks of a finished project.
- **In Progress card** on Today: tasks with status in progress, high priority first, then last changed. "Due Today" shows only when something is due.
- **Open Questions** replaces "Pending Decisions": entries of type Open Q (`open`), not archived.
- **Capture** saves a promoted question as `type: 'open'` and a decision as `type: 'decision'`. It wrote `question` / `general` with `status: 'pending'`; the Decisions page knows neither, and its Type field turned them into "Decision" on the next save.
- A long project name beside a title is cut at 42% of the row (`.stat-item > .stat-item-meta`).
- With the real backup: In Progress 17, Overdue 4, no Open Questions card.

**Key decisions**
- **Decision:** "pending" is read from `type`, never from `status`. **Why:** the Decisions page has no status field, so a status can never be cleared there; four writers set four different values (none, `open`, `pending`, `decided`). **Alternative:** treat `open` / `pending` status as pending; rejected, such an entry would stay on Home for good. **Revisit when:** Decisions gets a status field. **Confidence:** high.
- **Decision:** Home still reads `type: 'question'` as an open question. **Why:** entries Capture wrote before this fix keep that type until edited. **Confidence:** high.
- **Decision:** In Progress shows everyone's tasks, not only Onur's. **Why:** 13 of his 17 are his own; the rest are work he follows. "Me" is a per-browser setting and may be unset. **Revisit when:** delegated tasks crowd the card. **Confidence:** med.
- **Decision:** the Overview "% complete" still counts archived tasks. **Why:** whether an archived, unfinished task counts as work is a separate question; not asked. **Confidence:** med.

**Verified:** new flow20 (5 checks) fails on the old code and passes now; `npm test`: smoke, all flows, vault-bridge pass. Home rendered with the real 2026-11-06 backup in a headless browser, dark theme: no page errors.

**Files:** `index.html`, `styles/index.css`, `capture-hub.html`, `sw.js` (cache v54), `tests/flows.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 184 — Meetings and Schedule redesign, plain tool names~~ ✓ Done `[group: meetings]`
Onur (2026-11-06): the meeting list is flat; wanted grouping by date or project, and a UI pass on Meetings and Schedule. Also asked whether "Hub" is used consistently.

**Meetings**
- **List grouped** by Date (Today, This week, Next week, Later, Earlier this week, then past months folded) or by Project ("No project" last, a "Past" divider inside each group). Rows show day, time, length, project color, open actions. Past rows dim; today is green. Opens on today's or the next meeting.
- **Detail page rebuilt.** Header: title + a "Today / In 3 days" chip, then Type · Date · Time · Minutes · Project as labelled fields, the outcome line, People, and Link note / Links. Body: Agenda and Notes on the left, Decisions and Action items on the right, always open. Lifecycle actions (Repeat, Make weekly, Archive, Delete) moved to a footer. A series shows its dates with past dimmed and a dot where notes exist.
- **Removed** the "→ Schedule" button and the "Upcoming from Schedule" box.

**Schedule**
- **One Timeline**, built on the old Projects view: each open project lane shows its meetings as ticks (click opens the meeting panel), then milestones, tasks with due dates, and Schedule items tied to the project. A "No project" group holds the rest. The old item-only Timeline is gone.
- Calendar and Timeline share one toolbar (‹ title ›, a Month|Week or Weeks|Months switch, Today). Week view moves with ‹ › (it was stuck on this week). `t` goes to today in either view.
- Meetings show time and a project-color edge; past ones dim. Weekend and work-hour shading uses neutral surfaces instead of tinted washes.

**Names**
- "Hub" is the app's name only. Labels changed to Projects, Meetings, Capture, Journal, People, Stakeholders, Machi, Learning, Canvas, Decisions, Goals, Signals, Help. Kept: Schedule, Dependency Graph, Tool Portfolio, Idea Swiper, Risk Register, Profile, Tags. Page titles now match the sidebar (no "Tool Portfolio Hub", "IdeaSwipe v7").

**Key decisions**
- **Decision:** rename labels only; file names, tool ids and storage keys keep `-hub`. **Why:** ids live in links, backups, change files and the vault scripts; renaming them breaks data for no user gain. **Alternative:** full rename with a migration, rejected as risk without benefit. **Confidence:** high.
- **Decision:** remove "→ Schedule" and hide the old copies instead of deleting them. **Why:** Schedule reads meetings directly, so the copy showed twice; hiding keeps data, and a copy whose meeting was deleted still shows as a normal event. **Alternative:** delete the copies on load, rejected (deletes user data). **Confidence:** high.
- **Decision:** merge into the Projects view and call it Timeline. **Why:** Onur: Projects is richer; the merged view must not look empty. **Alternative:** keep both views. **Confidence:** high.
- **Decision:** the Date/Project choice lives in `hub-session-v1.meetingsGroup`. **Why:** a view setting, same as P182's display choice; it must not enter backups. **Confidence:** high.
- **Decision:** lifecycle actions go to a footer, not a "⋯" menu. **Why:** they are rare, and a menu only hides clutter; placing them by meaning fixes the structure. **Confidence:** med.

**Verified:** new flow19 (date and project groups, folded months, view setting not in data; Schedule hides old meeting copies, one Timeline with projects + "No project" + meeting ticks, week ‹ › moves). `npm test`: smoke, all flows, vault-bridge pass. Screenshots dark and light, desktop and phone, with 29 sample meetings.

**Files:** `meetings-hub.html`, `styles/meetings-hub.css`, `schedule.html`, `styles/schedule.css`, `index.html` and every tool page (labels), `hub-*.js` (labels), `machi-fun.js`, `machi-iso.js`, `sw.js` (cache v53), `tests/flows.js`, `CLAUDE.md`, `README.md`, `PRIVACY.md`, `AGENTS.md`, `ai-upload-guide.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 183 — Signals Hub parity: Comment → Take forward → Prove~~ ✓ Done `[group: integrations]`
Onur asked for the native Thinking Hub page to catch up with the canonical Signals Hub after its November 7–9 simplification and reading-design work.
- Replaced Follow / Later / Not for me and Keep / Counter / Hide with natural **Comment** and the explicit **Take forward** authority boundary. Comments and active Mine signals travel in `state/hub-state.json` and the full backup.
- Added the compact reading frame, relevance / emergence / evidence priority modes, featured interpretation, and plain-language Radar method disclosure. Mine remains Thinking Hub's distinct surface.
- The desktop Signals Hub sync imports hub comments and Take forward events idempotently, so a choice made here reaches durable Prove rather than only influencing the next cloud reading.

**Key decisions**
- **Decision:** keep the native file-fed page, not a localhost frame. **Why:** it remains portable, zero-egress and useful without the desktop engine. **Confidence:** high.
- **Decision:** Prove stays in the canonical app, while Thinking Hub transfers explicit choices. **Why:** duplicating proof state would create two owners. **Confidence:** high.

**Files:** `signals-hub.html`, `tests/flows.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`; paired Personal Lab import and tests.

### ~~Fix — .ics import kept email addresses as attendee names~~ ✓ Done `[group: meetings]`
Onur (2026-11-06): the contact check kept flagging emails he never saw. One came from a meeting import: an attendee with no display name was stored by its address.
- **Cause:** `extractCN` fell back to the `mailto:` address when an attendee had no `CN`, and kept a `CN` that was itself an address (or "Name <address>").
- **Fix:** keep the display name only. Drop the `<address>` part; skip an attendee whose name is empty or an address.
- **Key decision:** skip, not shorten to the part before `@`. **Why:** that part is still an identifier, and an attendee without a name adds nothing to a meeting note. **Confidence:** high.
- **Not changed:** meetings imported earlier keep what they have. Remove those addresses in the attendee list by hand.
- **Verified:** new flow4 check (named, quoted-with-address, address-as-name, no-name attendees) fails on the old code and passes now; smoke, all flows and vault-bridge pass.

### ~~Fix — Compact showed unstyled, with huge rings (new page, old stylesheet)~~ ✓ Done `[group: platform]`
Onur (2026-11-05): after merging P182, Compact on his PC had unstyled buttons and tiles, and each progress ring filled the screen.
- **Cause:** a tool page loads with a `?v=` stamp, so the new `project-hub.html` arrived at once. Its stylesheet has no stamp: the service worker's background refresh used `fetch(req)`, which could take the browser's HTTP-cached copy (GitHub Pages: about 10 minutes), and the cache is one load behind anyway. A new page met an old stylesheet. The ring SVG had only a `viewBox`, so without its CSS it grew to full width.
- **Fix:** the background refresh asks the server (`cache: 'no-cache'`); install precaches with `cache: 'reload'`; cache v52 so every browser installs fresh. The ring carries `width`/`height` itself.
- **Verified:** smoke and all flows pass; with the service worker on and a 10-minute HTTP cache, install leaves the new stylesheet in cache v52.

### ~~Test fix — flow6 failed from 2026-10-26 (frozen clock leaked)~~ ✓ Done `[group: tests]`
CI had been red on every run since 2026-10-26, always one check: flow6 ("next upcoming meeting").
- **Cause:** flow2b freezes the clock at 2026-10-22 to compare export files byte for byte. Playwright's clock belongs to the whole browser context, so every later page in the shared context thought today was 2026-10-22. From 2026-10-26, flow6's "3 days ago" meeting fell after that date and looked upcoming. The app was right; the test was not.
- **Fix:** flow2b runs in its own context (fonts blocked, welcome skipped) and closes it. Other flows keep real time.
- **Verified:** `npm test`: smoke, all flows (flow6 included) and vault-bridge pass.

### ~~Priority 182 — Project Hub: Compact display~~ ✓ Done `[group: projects]`
Onur (2026-11-05): he likes the cards, but with 46 projects one is hard to find. Wanted a second, slightly minimalist style that helps search — "not a boring flat list". Cards stay the default.
- **▦ Cards / ▤ Compact** switch in the Overview filter bar. The choice is a per-browser view setting (`hub-session-v1.projectDisplay`), never project data.
- **Compact tiles**, about four times as many per screen, in the same groups: the project color as a side bar, name, a small progress ring, status, open-task count, a risk badge, and the next thing (task in progress or next meeting). Done projects fade. Hover shows the description. Drag to reorder still works.
- **Jump to** row with one chip per group (color, count) that scrolls to it.
- **Search** (both styles): `/` focuses it, Enter opens the first match, Esc clears it. It now matches the group name too. Compact highlights the match in the name, or shows the matching part of the description.

**Key decisions**
- **Decision:** tiles in groups with a ring and a "next" line, not a table. **Why:** Onur asked for search help without a flat list; tiles keep the card's color and status at a glance. **Confidence:** med.
- **Decision:** the display choice lives in `hub-session-v1`. **Why:** a view setting must not show up in backups or change files. **Confidence:** high.

**Verified:** new flow18 (Cards default; real-mouse switch; Jump to; `/`, typing, highlight; Enter opens the match; choice survives reload) passes; smoke passes; flow6 fails as on `main`. Screenshots dark and light with 39 sample projects in 6 groups.

**Files:** `project-hub.html`, `styles/project-hub.css`, `tests/flows.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 181 — One place to write: Home box and `log:`~~ ✓ Done `[group: capture]`
Onur (2026-11-05) had used neither Capture nor Journal much and asked about merging them. Decided: link, don't merge; give one easy place to write instead.
- **Home writing box** under the greeting: type and press Enter. **Capture** (default) puts the line in the Capture Inbox; **Today's journal** adds "• HH:MM text" to today's Daily Log.
- **Cmd+K `log: …`** does the same as the journal option. Help text lists it.
- `HubSearch.writeCapture` / `writeLog` are the one writer for both. Capture labels a line that arrives without one when it opens.
- `sw.js` cache v51 (P176–P181 changed several app files).

**Key decisions**
- **Decision:** a box on Home, not a merged Capture + Journal tool. **Why:** Onur wants one easy place to write; a merge would mix a buffer (should empty) with a record (should grow). **Alternative:** merge the tools; rejected as forced. **Confidence:** med.

**Verified:** new flow17 (real typing: Home box to Capture, switch to journal, `log:` in Cmd+K; Capture labels the line) passes; smoke passes; flow6 fails as on `main`.

**Files:** `index.html`, `styles/index.css`, `hub-search.js`, `capture-hub.html`, `sw.js`, `tests/flows.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 180 — Capture: read-only project hints and nicknames (Group 3)~~ ✓ Done `[group: capture]`
Follows P179. Last group of the Capture plan (vault `Roadmap.md`).
- Each Inbox card may show **"Likely: Digital Census"**. It comes from project names (and both parts of "CDI (Construction Decision Intelligence)") and from **Project nicknames**.
- **Project nicknames** (button in the Inbox head): one line per active project, comma-separated words, Japanese too (、 works). Stored in `capture-hub-v1.nicknames` (backed up with Capture).
- Matching: a short or capitalised single word ("CDI", "ONES", "bSI") matches only as a whole word with the same case; longer names ignore case; Japanese matches as plain text.
- The likely project comes first in **Promote**, marked "likely". A hint never writes anything.

**Key decisions**
- **Decision:** nicknames live in Capture, edited there. **Why:** only Capture uses them; no new key, no new tool. **Alternative:** a field on each project in Project Hub. Rejected for now: touches the biggest tool for a hint. **Revisit when:** another tool needs project nicknames. **Confidence:** med.

**Verified:** new flow16 (nickname editor with real typing, hints for names and nicknames, "cdi"/"ONESIE" do not match, likely first in Promote, nothing written) passes; smoke passes; flow6 fails as on `main`.

**Files:** `capture-hub.html`, `tests/flows.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 179 — Capture Inbox: lifespan, Done · Keep · Promote, Journal links (Group 2)~~ ✓ Done `[group: capture]`
Follows P178. Plan in vault `Roadmap.md` § Capture Hub as a buffer; Capture ↔ Journal: link, don't merge (Onur 2026-11-05).
- **Lifespan** per Inbox item: ⚡ Quick, ◆ Develop, ○ Reference. A rule suggests one (dashed chip); a click cycles it and stores it. Old items get a suggestion too, nothing is rewritten. Filter chips per lifespan.
- **Done** clears an item. **Keep** holds it on purpose under "Kept"; the badge counts only waiting items.
- **Promote ▾** is the only way out of Capture: a task in an existing active project (never a new project), a Signal (Signals Hub Mine), a decision or open question, a risk, a learning, or today's Daily Log (`• HH:MM text`). The old per-card send buttons are gone.
- `capture-hub-v1.log` records where each thought went (done / promoted, to what), last 500.
- **Journal Hub (read-only):** the Daily Log shows "Captured this day" (5 captured · 1 done · 2 moved into the hub · 2 still in Capture, with a list); the Weekly Review shows what is still in Capture from that week. Both open Capture.

**Key decisions**
- **Decision:** the lifespan suggestion is computed, not stored. **Why:** old items get it without a migration; a stored value always means Onur chose it. **Confidence:** high.
- **Decision:** the journal only reads Capture. **Why:** link, don't merge; one owner per record. **Confidence:** high.
- **Decision:** "Idea" is not a Promote target. **Why:** the hub has no idea store besides Idea Swiper's swipe history; a developing idea is a Signal. **Revisit when:** Onur misses it.

**Verified:** new flow15 (real mouse: suggested lifespans, change, Done, Keep, Promote to a project, to Signal and to the journal; no new project; the Daily Log panel) passes; flow14 updated; smoke passes; flow6 fails as on `main`.

**Files:** `capture-hub.html`, `journal-hub.html`, `tests/flows.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 178 — Capture is a buffer (Group 1)~~ ✓ Done `[group: capture]`
From Copilot's Capture suggestion and the 2026-11-05 plan with Onur (vault `Roadmap.md` § Capture Hub as a buffer). Capture now, sort later.
- **Parse & Route → Process.** Process saves every line to the Inbox with its label. "Send All" is gone; nothing is written to other tools.
- Categories are labels, not destinations: the category menu no longer names a tool.
- Capture never creates a project: the "📥 Capture" project code is removed. An existing one stays for Onur to clean up.
- From the Inbox, one click still sends a question, decision, risk or learning to its tool. Tasks have no send button until Promote (Group 2) can pick an existing project.
- Help Hub card rewritten to match.

**Key decisions**
- **Decision:** keep the per-card send for non-task kinds now; tasks wait for Promote. **Why:** a deliberate one-card click is fine; only tasks needed a project and so made the junk project. **Alternative:** remove all sending until Group 2. Rejected: a week without any way out of the Inbox. **Confidence:** med.

**Verified:** new flow14 (real mouse: Process, Save to Inbox; no other key changes; no Capture project; task has no send button) passes; smoke passes; flow6 fails as on `main`.

**Files:** `capture-hub.html`, `help-hub.html`, `tests/flows.js`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 177 — Signals Hub: your own signals (Mine)~~ ✓ Done `[group: integrations]`
From Copilot's 2026-10-28 Signals Hub idea, reviewed with Onur 2026-11-05. He chose (1) own signals with a life cycle and (2) convergence counted from links; (3) "Act turns into real work" waits.
- New place **Mine**: a short form (what you notice, where, why it may matter), lanes 👀 Watching · 🌱 Emerging · 🔥 Act, and Converted / Faded / All views. Stored in `signals-hub-v1.signals` with the P90 timestamps and `stateAt`.
- Convergence: links come from `hub-links-v1` (the hub's own link picker, both directions). The card counts them per kind ("2 project items · 1 meeting") and adds Claude's notes ("1 reading supports it"). No manual score.
- A hint suggests the next stage when several independent things point at a signal. Only Onur moves it.
- `signals-hub` is now a HubLinks target: `TOOL_NAMES`, `resolveItems`, Cmd+K search, Health Check. A jump to a signal opens Mine.
- Claude reads active signals: the taps file carries them; the morning run lists them as `yourSignals`; a reading may return `signalNotes` (supports / contradicts / new-angle, with sources). They show on the signal, in a "Your signals" panel on the Radar and in the Brief.

**Key decisions**
- **Decision:** signals live in Signals Hub, links in the hub's link store. **Why:** no duplicate project lists (Copilot's rule); any tool can link to a signal. **Alternative:** a separate Signals tool. Rejected: one more sidebar entry (lean). **Confidence:** med.
- **Decision:** stage changes are only by hand; the page only hints. **Why:** propose, never auto-apply (P104). **Confidence:** high.

**Verified:** new flow13 (real mouse: add, link through the picker, move to Emerging; taps file and resolver see it) passes; smoke and vault-bridge pass; flow6 fails as on `main`. Screenshots dark and light with real readings and sample signals.

**Files:** `signals-hub.html`, `hub-links.js`, `hub-search.js`, `index.html` (Health Check tools), `tests/flows.js`, `CLAUDE.md`, `CHANGELOG.md`, `docs/HISTORY.md`

### ~~Priority 176 — Signals Hub redesign: Radar, Library, Brief~~ ✓ Done `[group: integrations]`
Onur (2026-11-05): the P175 page is "too minimalist compared to standalone Signals Hub. UI is bad as well."
- Same three places as the app, in the hub's own tokens: **Radar** (week headline, this week's plan, a radar of the reading with your projects on the ring, insights placed by evidence, moves and new directions; project pulse; still-open moves; moves with Follow / Later / Not for me; on the horizon; feed pulse; what Claude sees), **Library** (rail: search, 7/30/all days, group by date / Claude's themes / project / source, show filters, sources with counts; cards say which insight or move used them; Keep / Counter / Hide), **Brief** (one page: what changed with numbered sources, your calls, projects touched, horizon; print, copy, Markdown).
- A reading now keeps project names and source summaries (reading v2). Older stored readings are read again from the linked folder.
- Import, folder and taps-file buttons moved into the Radar side card.

**Key decisions**
- **Decision:** match the app's places and look, built with hub tokens and fonts. **Why:** Onur judged the app's structure useful and the hub page too thin; redesign the structure, don't add controls (Feedback-Loop Default, 2026-10-29). **Alternative:** frame or link the app again. Rejected in P175. **Confidence:** med.
- Prove is still only in the app.

**Verified:** flow12 extended (radar, library and brief drawn) passes; smoke and vault-bridge pass; flow6 fails as on `main`. Screenshots in dark and light with Onur's real readings and a real news file.

**Files:** `signals-hub.html`, `tests/flows.js`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 175 — Signals Hub as a hub tool of its own~~ ✓ Done `[group: integrations]`
Onur (2026-11-04): the P174 frame only worked while the separate app ran on this computer. "Not acceptable for Thinking Hub's style." He wants a copy inside the hub that reads the data by import or automatically, like the vault folder. Since the same day, Claude's morning run (cloud) fetches the news and writes the readings, so the hub no longer needs the app for daily use.
- `signals-hub.html` rewritten. Two tabs: **Reading** (lead insight, this week's plan, still-open moves with Keep / Nudge / Drop?, moves with Follow / Later / Not for me and optional reasons, draft copy, what Claude sees; every line opens its sources) and **News** (search, source filter, ★ Keep, ⇄ Counter, ✕ Hide).
- Data in: **Link folder** (File System Access, handle kept in IndexedDB, read on every open, like the Vault Bridge) or **Import files** (reading + its request, news files, the app's taps file).
- Data out: taps and marks go to `signals-hub/state/hub-state.json` in the linked folder (`signals-hub-hub-state-v1`), or **Save taps file**, and into the full backup (`signals-hub-v1`). The morning run reads the newer of the two.
- Taps made in the separate app carry over once from its `state/pc-state.json`.
- Stores only the sources a reading cites, a few KB each; at most 8 readings and 500 news items (30 days).
- P174 frame removed: `frame-src` back to `'self'` on every page.

**Key decisions**
- **Decision:** a native hub page fed by files; the separate app stays an optional engine. **Why:** the cloud now does the fetching and the reasoning, so the hub only needs to read files and keep taps; a page that depends on a running server is not the hub's style. **Alternative:** keep the frame (dead without the app), or port the whole app (feeds and SQLite need a server, P84). **Revisit when:** Prove (proof tracking) is used weekly; it still lives only in the app. **Confidence:** med.
- **Decision:** taps travel two ways: a taps file in the linked folder and the full backup. **Why:** Onur chose both (2026-11-04): the file is fast, the backup is a fallback he already pushes. **Confidence:** med.
- **Decision:** a reading's moves are keyed by request id (`signals-<request id>-<n>`), the one id both the hub and the app know. **Why:** the app's review ids exist only in its database.

**Verified:** smoke (3 new checks) and vault-bridge pass; flows: new flow12 passes (import, real mouse Follow, taps file, backup key, no page errors); flow6 still fails as on `main` (meeting dates). Screenshots in dark and light with Onur's real latest readings; his 5 app taps carried over.

**Files:** `signals-hub.html` (rewritten), `index.html` (APPS desc, `SCOPE_KEYS.full`, `EXPORT_KEY_LABELS`, `APP_FILE_STORAGE_KEYS`), CSP `frame-src` on every page, `sw.js` (cache v50), `tests/smoke.js`, `tests/flows.js`, `PRIVACY.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/HISTORY.md`

### ~~Priority 174 — Signals Hub inside the hub~~ ✓ Done `[group: integrations]`
Onur (2026-11-02): he can't judge Signals Hub until it lives in the hub. Bring it in now and adjust it here.
- New sidebar tool **Signals Hub** (Strategy & Decisions, 📡). `signals-hub.html` frames Signals Hub running on this computer at `http://127.0.0.1:8770` (personal-lab `Signals-Hub`, its own Python server and SQLite).
- Signals Hub sends `signals-ready` when it loads. No answer in 4 s → "Signals Hub is not running" with **Try again** and **Open in a new tab**. UI text names no launcher or service (P170).
- The page passes the hub theme to the frame (`hub-theme`, only to that origin). Inside the hub, Signals Hub hides its own logo and theme button.
- Machi Hub: the tool gets the dovecote (carrier pigeons bring messages); no new drawing.

**Key decisions**
- **Decision:** frame the local app now; Signals Hub keeps its engine and data. **Why:** it needs a local server (feeds, SQLite, exchange with Claude), which the hub must not have (P84). Framing it lets Onur use it in the hub today. **Alternative:** rebuild it as a native hub tool — weeks of work before he can judge it. **Revisit when:** a part of Signals Hub is used daily and should live in hub data. **Confidence:** med.
- **Decision:** portable. One self-contained page (no hub script, no storage key, no backup change) and five registrations, listed in the file header. **Why:** Onur may decide to remove it. **Confidence:** high.
- **Decision:** the CSP adds `http://127.0.0.1:8770` to `frame-src` on every page (one CSP, P93). Loopback only, frames only: no `connect-src` change, nothing leaves the computer. Smoke-tested, and only `signals-hub.html` may frame it.

**Verified:** smoke (all pass, 3 new checks) and vault-bridge pass; flows has one failure (flow6, meeting dates) that also fails on `main` without this change. In a browser: the hub at a local address opened the tool, Signals Hub showed with the hub sidebar, switching the hub to light switched Signals Hub too, and with Signals Hub stopped the page said "not running".

**Files:** `signals-hub.html` (new), `index.html` (APPS), `town-hub.html` (HUB_PAGES), `machi-fun.js` (LANDMARKS), `sw.js` (PRECACHE, cache v49), CSP `frame-src` on every page, `tests/smoke.js`, `PRIVACY.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/HISTORY.md`

### ~~Priority 173 — Settings in three tabs~~ ✓ Done `[group: data]`
Follows P171. Onur wants the tab he uses daily first.
- **Export & Import** (opens by default): export size, Export scope, Export, Import, Export encrypted, Apply changes, Verify, last backup / restore.
- **Integrations**: unchanged.
- **Snapshots & Reset**: storage meter, Local Snapshots, Health Check, Danger Zone.
- "Last full backup: never — export one below" now says "above".

**Verified:** `npm test` passes. Screenshots of all three tabs, opened with the real gear button and real mouse clicks; no page errors.

**Files:** `index.html`, `sw.js` (cache v48), `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 172 — Fold "On boards" when there are many~~ ✓ Done `[group: canvas]`
A project on 9 boards filled half the project panel with board chips, one per line. Tasks were pushed below the fold.
- More than two boards → one chip, "▦ On 9 boards ▾". Click to open the list; hover shows the names. One or two boards stay inline as before.
- Shared code (`HubLinks.canvasPlacementsEl`), so Tool Portfolio folds too. A board with the same item twice counts once.

**Key decisions**
- **Decision:** fold in place with `<details>`, not a new "Boards" tab. **Why:** one line, no new surface (Lean rule), works in both callers. **Alternative:** a Boards tab next to Tasks — one more tab for a list opened rarely. **Confidence:** med.

**Verified:** `npm test` passes. flows.js flow 11 (9 boards → one chip, hidden until opened; 2 boards inline; none → nothing). Screenshot of the project panel: closed is one line.

**Files:** `hub-links.js`, `sw.js` (cache v47), `tests/flows.js`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 171 — Export first in Settings → Data~~ ✓ Done `[group: data]`
Onur exports almost every day and uses Local Snapshots only in an emergency. Snapshots sat above Export.
- Order now: storage meter → Export scope, Export, Import, Export encrypted, Apply changes, Verify → Local Snapshots → Danger Zone.
- The import hint said "To bring in a Claude pass…". Now: "To add changes on top, use Apply changes." (P170 rule.)

**Files:** `index.html`, `sw.js` (cache v46), `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 170 — Neutral wording for Export encrypted~~ ✓ Done `[group: data]`
P168 put our own routine into the UI: "(for GitHub)", "Push it to hub-inbox", "for GitHub only". Onur: GitHub is how he uses it, not a rule for everyone.
- Button: **🔒 Export encrypted**. Dialog, import toast and verifier text say what the file is, not where to put it.
- SECURITY.md, PRIVACY.md and CHANGELOG follow.

**Key decisions**
- **Decision:** UI text describes what a feature does, never Onur's own workflow (repo names, branches, services). **Why:** the app is general; a personal routine in the UI reads as a rule for every user and goes stale when the routine changes (hub-inbox was gone a day later). **Alternative:** keep the hint — wrong for anyone else, and already wrong for Onur. **Confidence:** high.

**Files:** `index.html`, `sw.js` (cache v45), `SECURITY.md`, `PRIVACY.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/HISTORY.md`

### ~~Priority 169 — No Home card for change files~~ ✓ Done `[group: data]`
Change files no longer live in the vault. Raw files, backups and change files moved to a separate private repo, `esen-inbox`. Onur applies change files by hand.
- Removed: the Home "Change files" card, the vault folder scan (`HubChanges.scanVault`, `HubVaultBridge.listFolder` / `readFile` / `setChangesFolder`), the "Change files folder" field in Settings, and the file list in the review dialog.
- Removed: "Dismiss file". It only hid a file from the Home queue.
- Kept: Settings → Data → Apply changes. Same review: status per change, untick, snapshot, apply. `changeSets` still records applied files, so a file picked again says "Applied on …".
- Kept: the change file format and status logic in `hub-changes.js`.

**Key decisions**
- **Decision:** remove the folder scan, not just the card. **Why:** nothing else read the folder. Dead code invites a second path. **Alternative:** keep the scan for a future folder. **Revisit when:** the hub can read `esen-inbox` locally and Onur wants a queue again. **Confidence:** high.
- **Decision:** remove "Dismiss file". **Why:** without a queue it had no effect. **Alternative:** keep it — a button that does nothing visible. **Confidence:** med.

**Verified:** `npm test` passes. vault-bridge.js: Home shows no card even with files in the vault's `hub-changes/`; the scan functions are gone; a file picked through Settings → Data shows the right statuses, applies, takes a `pre-changes` snapshot, and reads "Nothing to apply" when picked again. No page or console errors.

**Files:** `index.html`, `hub-changes.js`, `hub-vault-bridge.js`, `styles/index.css`, `sw.js` (cache v44), `tests/vault-bridge.js`, `README.md`, `SECURITY.md`, `CLAUDE.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 168 — Encrypted export for GitHub~~ ✓ Done `[group: data]`
GitHub is the only path between the work PC and Claude. Backups hold third-party contact data. They must not sit on GitHub as plain JSON again (esen-vault `meta/Security-Cleanup-2026-10-21.md`).
- **Settings → Data → 🔒 Export encrypted (for GitHub).** A small dialog asks for a passphrase twice (12+ characters). The file is `thinking-hub-backup-YYYY-MM-DD.enc.json`.
- Envelope: `{ format: "thinking-hub-encrypted", v: 1, kdf: "PBKDF2-SHA256", iterations: 600000, cipher: "AES-GCM-256", salt, iv, ciphertext }`, base64. The ciphertext ends with the 16-byte GCM tag.
- The plain text is exactly the Full Backup export text. esen-vault `scripts/hub_changes.py decrypt` gets it back byte for byte.
- Import Backup and the verifier refuse the encrypted file with a clear message.
- The plain Export, Import, AI Context and change files are unchanged.

**Key decisions**
- **Decision:** a new button, not an option on the existing export. **Why:** the plain export feeds Copilot and must stay one click. **Alternative:** an "encrypt" checkbox — easy to forget either way. **Confidence:** high.
- **Decision:** Web Crypto only, inline in `index.html`. **Why:** zero dependencies (P93); no new file for `PRECACHE`. **Alternative:** a `hub-crypto.js` module — only one caller. **Revisit when:** a second feature encrypts. **Confidence:** med.
- **Decision:** the hub cannot import the encrypted file. **Why:** it is a transport format for GitHub. Restore stays the plain Full Backup. **Alternative:** decrypt on import — more surface for no use today. **Revisit when:** Onur needs to restore from GitHub. **Confidence:** med.
- **Decision:** passphrase lives only in two password inputs, cleared on close. **Why:** a stored passphrase next to the data protects nothing. **Confidence:** high.

**Verified:** `npm test` passes. flows.js flow 2b: real dialog, short and mismatched passphrases refused, download decrypted with Node Web Crypto equals the plain export byte for byte (clock frozen), wrong passphrase fails, passphrase not in storage. The same browser file decrypted with `hub_changes.py decrypt` is byte-equal too.

**Files:** `index.html`, `sw.js` (cache v43), `tests/flows.js`, `SECURITY.md`, `PRIVACY.md`, `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 167 — Canvas cleans card text; Mermaid colors~~ ✓ Done `[group: canvas]`
Copilot now works with Canvas through text, not coordinates (esen-vault `hub-changes/COPILOT.md` § Canvas). Two things had to change first.
- **Card text is cleaned when drawn.** It was cleaned only on board import. Text from a change file or storage went into the page as-is, and the page allows inline scripts. Now every draw goes through the same allowlist (memoized). Labels and outlines read text in a detached document, so nothing loads.
- **Mermaid colors.** In Paste outline / Mermaid, a class named after a card color paints the card: `A[Text]:::red` or `class A,B green`. Unknown classes are ignored. So a Copilot draft can follow the board's color key; subgraphs were already frames.
- Live-card picker escapes item ids.

**Key decisions**
- **Decision:** clean on draw, not only on import. **Why:** cards reach storage three ways (import, paste, change file); only one was guarded. **Alternative:** clean in the change-file engine — misses storage written any other way. **Confidence:** high.
- **Decision:** Copilot adds to Canvas as Mermaid text you paste, never as positions in a change file. **Why:** Copilot can't see the board; Canvas already lays out pasted Mermaid. **Alternative:** document node shapes for change files. **Revisit when:** Copilot can render the board. **Confidence:** high.

**Verified:** `npm test` passes. flows.js flow 9 (stored `<img onerror>` / `<script>` run nothing; `<b>` stays; labels clean) fails on the old code and passes now. Flow 10 (`:::yellow`, `class C green`, unknown class, subgraph → frame, `blocks` line). Real 10-22 data: five boards render, no card uses tags outside the allowlist.

**Files:** `canvas-hub.html`, `tests/flows.js`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 166 — A milestone can be reached~~ ✓ Done `[group: project-hub]`
Copilot now maintains goals and milestones through change files (esen-vault `hub-changes/COPILOT.md`). It asked how to record a reached milestone. There was no way: a milestone showed only linked-task progress, and a past date read "⚠ overdue" forever.
- **Reached:** the milestone editor has a "Reached" checkbox. It stores `done` and `completedAt` (first time ticked; unticking clears both). The card shows "✓ Reached <date>" instead of the overdue warning.
- Schedule already drew `done` milestones as done; it now shows the milestone name (it read a `title` field milestones don't have). The One-Pager read `title`/`due` too; now `name`/`date`. Machi no longer counts a reached milestone as stalled.
- Milestone names are escaped on the cards.

**Key decisions**
- **Decision:** a milestone is reached by a tick, not by its tasks reaching 100%. **Why:** a milestone is evidence or a change of state ("pilot signed"). Many have no linked tasks. **Alternative:** derive it from linked tasks — a milestone with no tasks could never be reached. **Confidence:** high.
- **Decision:** reuse the task fields `done` + `completedAt`. **Why:** Schedule and the One-Pager already filter on `done`; one meaning across records. **Confidence:** high.

**Verified:** `npm test` passes. flows.js flow 8 (tick → saved with a time, ✓ Reached shown, no overdue, name escaped; untick clears).

**Files:** `project-hub.html`, `schedule.html`, `town-hub.html`, `sw.js` (cache v42), `tests/flows.js`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 165 — Show what's next; shelve a board~~ ✓ Done `[group: project-hub]`
Group C of the 10-20 usage review. Onur's work is paced by meetings, not due dates: 87 of 100 open tasks have no date. He was reviewing 11 canvas boards to delete some, and delete can't be undone.
- **Project Hub "Next" line:** each Overview card shows the task in progress (▶, "+N" if more) and the project's next meeting (▣ date · title), from today on, including series dates. Nothing in motion → no line.
- **Canvas "Shelve board":** board menu (⋯) → Shelve board. The board leaves the main list and shows under "Shelved" at the bottom of the board select. ⋯ → Bring board back returns it. The delete confirm points to it.

**Key decisions**
- **Decision:** The Next line reads tasks and meetings the hub already has. No "next action" field. **Why:** in-progress tasks and project-linked meetings already say what moves; P164 makes the meeting links reliable. **Alternative:** a pinned next-action field per project — one more thing to keep up to date. **Confidence:** high.
- **Decision:** Shelved boards stay one pick away in an optgroup, not hidden. **Why:** a board you can't find is as good as deleted. **Confidence:** med.
- **Decision:** `shelved` is a flag on the board in `canvas-v1`. **Why:** backups and duplicates carry it with no new key; a duplicate starts unshelved. **Confidence:** high.

**Verified:** `npm test` passes. flows.js flow 6 (Next line: in-progress only, not archived; next upcoming meeting only) and flow 7 (shelve, list, land on a listed board, bring back). Real data: the line shows on 9 projects, no page errors.

**Files:** `project-hub.html`, `styles/project-hub.css`, `canvas-hub.html`, `sw.js` (cache v41), `tests/flows.js`, `CLAUDE.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 164 — Meetings land in the right place~~ ✓ Done `[group: meetings]`
Group B of the 10-20 usage review. Schedule ⇄ Meetings was the most common move in the hub. 12 of 14 meetings imported since 10-13 had no project. 49 of 81 meetings had only a "🕐 … UTC" line as notes.
- **Project on import:** an imported meeting takes the project of the latest earlier meeting with the same title ("第7回" and "#6" ignored). Else a project whose name appears in the title (IS06, ONES, AKEBONO). One clear match, or nothing. Done projects are skipped.
- **No time line in notes:** ICS import no longer writes "🕐 … UTC". The time has its own field.
- **Length fix:** a meeting crossing 09:00 JST (00:00 UTC) kept no length. Now the end wraps to the next day.
- **Duplicate hint:** same day, same title, same time (or one has none) shows "⧉ duplicate?" in the list.
- **Schedule meeting panel:** clicking a meeting opens a side panel: time, project, desired outcome, vault note, open actions, notes. Save edits project and outcome. "Open in Meeting Hub" for the rest.
- Old data is cleaned by a change file in the vault, not by the app.

**Key decisions**
- **Decision:** Title memory first, project-name match second, and only one clear match. **Why:** on Onur's data it filled the right two and left the rest empty. A wrong project is worse than none. **Alternative:** fuzzy title matching — IS04 and IS06 titles differ by one digit. **Confidence:** high.
- **Decision:** Name tokens keep CJK attached ("ADSC勉強会"). **Why:** splitting off "ADSC" sent the IS06 建具 hearing to the study group project. **Confidence:** high.
- **Decision:** Existing time lines are removed by a vault change file, not on load. **Why:** an in-app cleanup would turn the restore file's note changes into conflicts. **Confidence:** high.
- **Decision:** The duplicate hint is computed at render. Nothing is stored or merged. **Why:** Onur decides which copy stays. **Confidence:** med.

**Verified:** `npm test` passes. flows.js flow 4 (ICS import in Tokyo time: title memory, code match, no match, no UTC line, 08:35–09:00 = 25 min, duplicate chip) and flow 5 (meeting panel, real-mouse Save, no navigation). The guess run on Onur's real meetings: 2 right, 0 wrong.

**Files:** `meetings-hub.html`, `schedule.html`, `styles/meetings-hub.css`, `styles/schedule.css`, `sw.js` (cache v40), `tests/flows.js`, `CLAUDE.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 163 — Change files: a pass lands on top of live data~~ ✓ Done `[group: vault-bridge]`
Every Claude pass was a full-backup round trip: export → pass → Import Backup, which replaces everything. Nine passes ran in October.
The 10-19 improvement pass never reached the app (149 changes). Edits made after an export were lost on import.
Onur (2026-10-21): *"Please bring any lost info and start with group A."*
- **Change file** (`hub-changes.js`, new): only the changes, each aimed at an item by id. Ops: `add`, `set`, `unset`, `remove`.
- **Status first:** each change is checked against live data before anything is written. New, Changed since, Already in, Already there, Not found.
- **Review modal:** changes grouped by tool. New ones are ticked. "Changed since" shows the current value and stays unticked. Apply takes a snapshot first.
- **Two ways in:** a Home card for files in the vault's `hub-changes/` folder (Vault Bridge reads it; folder in Settings → Integrations), or Settings → Data → Apply changes.
- **Record:** applied or dismissed files go in `hub-vault-bridge-v1.changeSets` (backed up), so the card does not offer them again. Applying twice is harmless.
- **Vault side:** `scripts/hub_changes.py` in esen-vault builds a file (diff two exports, or a Builder) and checks it against an export.

**Key decisions**
- **Decision:** Passes ship as change files. Import Backup stays for restore only. **Why:** an overwrite loses anything edited after the export, and a pass never imported is lost silently. Changes aimed by id can be reviewed, applied late, or applied twice. **Alternative:** merge whole backups on import — it cannot tell a deletion from "not there yet". **Confidence:** high.
- **Decision:** `null`, `""`, `[]` and a missing field are the same "empty" when a change is checked. **Why:** ICS import writes null, forms write '', old records lack the field. Telling them apart flagged 18 real changes as conflicts on the first real file. **Confidence:** high.
- **Decision:** An applied change bumps `updatedAt` only on records that already carry a timestamp (P90). **Why:** canvas cards and key results never had one and should not grow one. **Confidence:** med.
- **Decision:** Applied files are recorded in `hub-vault-bridge-v1`, not a new key. **Why:** that key is already backed up and is the vault's own state. **Alternative:** `hub-changes-v1` — one more key for SCOPE_KEYS, EXPORT_KEY_LABELS and the round-trip test. **Confidence:** high.
- **Decision:** Same trust as a Full Backup. Canvas HTML in a change file is not cleaned (a backup import does not clean it either). **Why:** files come from your own vault and passes; the preview shows every change and a snapshot is taken. **Revisit when:** change files come from other people. **Confidence:** med.

**Verified:** `npm test` passes. vault-bridge.js has 21 new checks: statuses, the empty rule, folder scan, Today card, real-mouse ticking, a double click, apply, snapshot, idempotency, dismiss. Real data: the 10-20 export plus the 10-19 restore file (149 changes) and the business-card file (22) through the UI. Same result as the Python tool. All 149 read "Already in" afterwards. Ten tools open with no errors.

**Files:** `hub-changes.js` (new), `hub-vault-bridge.js`, `index.html`, `styles/index.css`, `sw.js` (PRECACHE + cache v39), `tests/vault-bridge.js`, `README.md`, `SECURITY.md`, `CLAUDE.md`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 162 — Machi street: fill the empty town~~ ✓ Done `[group: machi-hub]`
Onur (screenshots): *"top screen is rich but lights and trees are acting standalone and unnecessarily wide but empty town."* The engine gives each place a fixed 26px slot with a lamp post, and starts each district on a new row. Tool Park rows read as lone trees between lamps; row ends sat empty.
- **Park rows:** one continuous park. A hedge with flowers (autumn: fallen leaves, winter: snow and night lights) runs under the tool trees. Small trees and pines sit at the slot edges, so the tool tree in the middle stays clear.
- **Empty slots:** filled with scenery. Town rows: houses, vending machines, playground, garden, parking, pond. Park rows: grove with bench, pond, garden. No two of the same side by side.
- **Summer lanterns** now hang on the street lamps instead of a string across the row.

**Key decisions**
- **Decision:** Scenery is decoration only: no hitbox, no data. **Why:** Machi is for fun (Onur 2026-10-01); a click target with nothing behind it would be noise. **Confidence:** high.
- **Decision:** Fix it in `machi-fun.js`, not the engine layout. **Why:** the engine is a stamped copy; slot and row sizes stay as they are. **Alternative:** pack rows tighter in the engine — a third local fork. **Revisit when:** Street is chosen over Bird's-eye and the engine is re-copied. **Confidence:** med.

**Verified:** Playwright with 38 tools, all 19 pages and the civic row, in autumn night, summer day and summer night. `npm test` passes.

**Files:** `machi-fun.js`, `sw.js` (cache v38), `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 161 — Machi: landmarks, tool trees, city services, festivals~~ ✓ Done `[group: machi-hub]`
Onur: *"going great please start building these."* Rounds 2 and 3 of the Machi plan, in both views.
- **Landmarks:** every Hub page has its own place. Depot, clock tower (real time), bus terminal, post office, café, dovecote, apartments, embassy, greenhouse, city hall, library, Ferris wheel, art studio, shrine, stadium, fire station, home, market, school.
- **Tool Park:** Portfolio tools are trees. using → leafy tree, piloting → pine, exploring → sapling, retired → bare tree. Mastery sets the size. Used recently → blossoms or fruit. 60+ days unused → wilts (brown, falling leaf), no fire.
- **City services:** police box (any project), hospital (risks being mitigated), festival ground (a project marked done in the last 14 days, with a real `updatedAt`). The fire station sends a truck to each burning place (max 2).
- **Seasons:** spring picnic blankets, summer matsuri lanterns, autumn moon, winter tree lights.

**Key decisions**
- **Decision:** One shared `meta.look` per entity, set in `machi-fun.js`; each view draws its own version. **Why:** both views stay in step from one mapping; retiring a view deletes only its drawing. **Alternative:** a mapping per view — two lists to keep in sync. **Confidence:** high.
- **Decision:** Second local engine addition, `hostDrawn`. **Why:** the street view must skip its plain block for landmarks and trees; overpainting would need the sky colour behind them. **Alternative:** overpaint in the decorator — fragile with day/night and seasons. **Revisit when:** next re-copy from Vibe_Coding (port it first; smoke test guards it). **Confidence:** med.
- **Decision:** Tool trees keep `incident: 'fire'` internally but draw as wilting. **Why:** HUD, weather and ticker logic stay unchanged; only the picture and words change. **Confidence:** high.
- **Decision:** Festival needs a real `updatedAt` on the done project. **Why:** P90 — unknown age never counts. **Confidence:** high.

**Verified:** Playwright, both views, all four seasons, day and night, with every place on screen. Real-mouse clicks on the festival and a wilting tree open the right popover. Two new smoke checks (engine keeps `hostDrawn`; every Hub page has a landmark). `npm test` passes.

**Files:** `machi-fun.js`, `machi-iso.js`, `machi-engine.js` (hostDrawn), `town-hub.html`, `sw.js` (cache v37), `tests/smoke.js`, `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 160 — Machi: Street / Bird's-eye tab + Journal Line train~~ ✓ Done `[group: machi-hub]`
Onur wanted a richer town, a train, and a layout that is not just rows. Unsure which style is better, he asked for both behind a tab. One gets retired later.
- **Tab:** 🏙 Street (the old view) / 🗾 Bird's-eye. The choice is kept in `machi-milestones-v1.view`.
- **Bird's-eye (`machi-iso.js`, new):** an isometric island. Road grid with some segments dropped, a river with bridges and boats, a park with a pond, a rail loop. Same entities as the street view. Hub pages cluster downtown, Portfolio tools near the park, civic near the river. Day/night, seasons, weather, fireworks, fires, cranes, flags, hover label, popover on click.
- **Journal Line (both views):** a train. One carriage per day with a Daily Log entry in the last 7 days. Street view: raised track above the first row, pillars only in gaps. Click → Journal Hub.
- Next rounds (planned): tools as trees, unique landmarks per tool, parks; then fire station, hospital, police box, school, festivals.

**Key decisions**
- **Decision:** Bird's-eye is its own Thinking-Hub file with the same public methods as `MachiHub.Town`. **Why:** the engine is a stamped copy we can't reach upstream; the host swaps views without branching everywhere. **Alternative:** add an iso mode inside `machi-engine.js` — a big fork of a stamped file. **Revisit when:** Onur retires one view; delete that file and the tab. **Confidence:** high.
- **Decision:** Store the view in `machi-milestones-v1`, not a new key. **Why:** it is ephemeral UI state, and that key is already out of backups. **Alternative:** a new key — one more entry for the not-backed-up list. **Confidence:** med.
- **Decision:** Journal Line carriages = Daily Log days this week. **Why:** playful and data-driven, no stats (Machi is for fun, Onur 2026-10-01). **Confidence:** med.

**Verified:** Playwright: both views render; real-mouse click on a bird's-eye car opens its popover; the view survives reload; day, night, spring, winter screenshots checked. New smoke check. `npm test` passes.

**Files:** `machi-iso.js` (new), `town-hub.html`, `machi-fun.js`, `sw.js` (PRECACHE + cache v36), `tests/smoke.js`, `docs/HISTORY.md`, `CHANGELOG.md`, `CLAUDE.md`

### ~~Priority 159 — Machi: a car opens its own project~~ ✓ Done `[group: machi-hub]`
Clicking a car's "Open in Project Hub →" opened Project Hub's home, not the project.
The link was a plain `href`. It loaded the tool inside Machi's iframe with no item id.
Now every Machi popover link posts `hub-navigate` to the shell. Cars pass the project id, so the shell's `hub-highlight` path selects it. Standalone Machi keeps the plain link.

**Key decisions**
- **Decision:** Reuse the shell's `hub-navigate` + `hub-highlight` path. **Why:** it already selects a project by id, and the sidebar updates too. **Alternative:** a `?project=` URL param in Project Hub — new code for the same job. **Confidence:** high.

**Verified:** Playwright, shell → Machi → car popover link → Project Hub with the clicked project selected. `npm test` passes.

**Files:** `town-hub.html`, `docs/HISTORY.md`, `CHANGELOG.md`

### ~~Priority 158 — Slim CLAUDE.md~~ ✓ Done `[group: declutter]`
CLAUDE.md was ~3,100 lines, mostly finished priorities. It now holds rules, the current file map, keys and binding decisions (~230 lines). Everything else moved here unchanged.

**Decision:** History in one file, not deleted. **Why:** old "why" notes are still useful for grep; they just don't need to be read every session. **Confidence:** high.

### ~~Priority 157 — Retire storage keys of deleted tools~~ ✓ Done `[group: declutter]`
- `kmqt_current_v2`, `argument-hub-v1`, `reflection-hub-v1`, `hub-warroom-v1`, `scrum-hub-v1`, `retro-hub-v1` (+ `rb-*` flags) removed from Full Backup, AI Context and export labels.
- `RETIRED_KEYS` in `index.html`. After the daily snapshot, `dropRetiredKeys()` takes a `retired-keys` snapshot, then removes them. No snapshot → nothing is removed.
- Import (v2, single-tool, v1) skips retired keys. The rest of an old backup restores normally.
- Retro: `hub-links` resolver, starter seed and the two retro achievements removed.

**Decision:** Archive in the browser snapshot and the user's own backup files, not in the vault. **Why:** the vault now gitignores hub backups (names, org chart). **Alternative:** a vault note with the JSON — rejected for that reason. **Confidence:** high.

### ~~Priority 156 — Remove html2canvas~~ ✓ Done `[group: declutter]`
- `vendor/html2canvas.min.js` (~200 KB) deleted. It was only a Safari fallback for Canvas PNG export (P133).
- Export now shows "Export failed — this browser blocks it. Use Chrome or Edge." when `foreignObject` export fails.
- Removed from `sw.js`, SECURITY, README, THIRD-PARTY-NOTICES and the SBOM. The MIT text stays: vis-network bundles MIT code.

**Decision:** Drop the fallback. **Why:** Onur uses Chrome/Edge; one export path is simpler. **Revisit when:** Safari export is needed. **Confidence:** med.

---

# Thinking Hub — Claude Context

## What this is
Multi-tool personal productivity web app. **No build step, no Node.js.** Pure HTML/CSS/JS loaded directly in browser. Standalone tool pages share one shell (`index.html`) via iframe + postMessage.

## Architecture in one sentence
`index.html` (shell) → loads tools in `<iframe id="app-frame">` → tools share state via `HubStorage` (localStorage — **local-only by standing decision, see below**).

## ⛔ Standing decision: NO cloud sync (P84)
The app holds **confidential work data**. Cloud persistence of any kind (Supabase, Firebase, any third-party backend) would require a company security review and creates breach surface for no acceptable benefit. Supabase sync was built once and **deliberately removed** by the user. Do not propose or re-add cloud storage, telemetry, or any feature that sends user data to a server. Fonts, icons, and runtime libraries are self-hosted. Optional AI is deployment-controlled: Anthropic direct is the only automatic application API egress; Microsoft Copilot handoff only previews/copies locally and opens a user-controlled browser destination after confirmation. Durability is handled locally: Full Backup export/import + IndexedDB snapshots (`hub-snapshots.js`).

## File map
| File | Role |
|------|------|
| `index.html` | Shell: sidebar, home dashboard, iframe router, cloud panel |
| `theme.css` | **Only** global CSS — all tools must use its variables |
| `hub-storage.js` | Storage adapter: `get/set/subscribe` + quota guard. Must load first. Local-only (no cloud). |
| `hub-utils.js` | Shared utilities: `HubUtils.esc` (HTML escaping), `trapFocus`, and the **timestamp convention** helpers `stampCreate`/`stampUpdate`/`stampArchive` + `relativeAge`/`daysSince` (P90), and the **local-day** helpers `todayLocal`/`localYmd`/`isoToLocalDay` (P126). Load second. |
| `hub-starter-data.js` | First-run sample data seeder (`HubStarter.seed()` / `HubStarter.hasAnyData()`). Loaded in `index.html` only. |
| `hub-obsidian.js` | Obsidian vault reader: `HubObsidian.pickVault/indexVault/search/attachAutocomplete` |
| `hub-vault-bridge.js` | **Vault Bridge (P104)** — reads the Obsidian vault as a *source*: `HubVaultBridge.init/connect/reconnect/scanDays/scanDecisions/accept/ignore`. Persists the directory handle in IndexedDB (`thinking-hub-vault`) so access survives reloads, reports days the vault recorded and the hub did not, and parses canonical-schema decision blocks into a propose/accept queue. Loaded in `index.html` only. |
| `hub-vault-notes.js` | **Linked-note review dialog (P138)** — `HubVaultNotes.open/pending/primeNoteLists`. Shared by Project Hub (note checkboxes → tasks) and Meeting Hub (note decisions/asks → Decision Hub + actions). Reads through `HubVaultBridge` (`readNote/listNotes/parseChecklist/parseMeetingNote`); accepted/ignored items go in the bridge's `seen` map. |
| `hub-data.js` | Read API for project/task/member data (`project-hub-v1`) |
| `hub-tags.js` | Centralized tag/topic registry: `HubTags.getRegistry/ensure/findCanonical/removeFromRegistry/scanUsage/rename/attachAutocomplete` — `scanUsage`/`rename` operate across all `TAG_SOURCES` (every tool with a `tags` field) |
| `hub-links.js` | Cross-tool linking via postMessage + UI (picker modal, badges). `canvasPlacements` / `canvasPlacementsEl` list the Canvas boards an item sits on (P134) |
| `hub-search.js` | Global Cmd+K search, injected into index.html only |
| `hub-tutorial.js` | Onboarding tour, injected into index.html only |
| `hub-toast.js` | Toast notifications — tiny, self-contained |
| `hub-bootstrap.js` | Init coordinator (35 lines) — call last in each tool |
| `enterprise-config.js` | Deployment-owned immutable AI policy loaded before `hub-ai.js`; master enable plus provider allowlist. Not stored in localStorage, so backups cannot override it. |
| `hub-ai.js` | Provider-neutral AI module: Anthropic direct adapter plus no-key Microsoft Copilot preview/copy/open handoff. Exposes provider/policy state and existing capture/chat/query/act APIs. No runtime SDK/CDN. |
| `hub-snapshots.js` | IndexedDB rolling snapshots: `HubSnapshots.init/take/list/restore` — daily auto-snapshot of all localStorage, point-in-time restore (P84). Loaded in `index.html` only. |
| `project-hub.html` | Project + task tracking |
| `schedule.html` | Calendar / timeline |
| `idea-swiper.html` | Rapid idea triage (swipe) |
| ~~`kmqt-board.html`~~ | ❌ **Deleted (P88)** — file removed. `kmqt_current_v2` data is NOT purged (retained in Full Backup + MCP-sync + Reflection Board's "↓ From KMQT Board" import bridge). |
| `decision-hub.html` | Decision log + alignment matrix + **Assumptions tab** (reads `assumptions-hub-v1`). Canonical schema fields (alternative / revisit-when / revisit-date / outcome) + `⚖ Calibration` modal (P51) |
| `canvas-hub.html` | Infinite spatial canvas — freeform sticky notes plus typed Goal/Project/Tool/R&D-bet nodes that can live-link to a real Goals Hub objective / Project Hub project / Tool Portfolio entry (P110); multiple named boards, and typed connections (relates/blocks/depends-on) via a click popover (P111); right-click empty canvas to add a note or a searchable live-linked node, replacing the old bulk-checklist modal (P112). Goal/Project/Tool nodes are display-only cards (icon + live name, favicon-led for Tool) with no editable text — the select/open row to relink only appears once selected (P117). Multi-select + Layout menu (align, spread, tidy grid, by type, fit, snap) (P127). Right-click node menu (open linked item, focus, connect, duplicate, color, delete), double-click a linked card to open it, Focus mode (F), Ctrl+F find across boards (P128). Frames (labelled areas that move their contents), labels on connections, fade parked projects/tools (P129). Copy/cut/paste between boards, board menu: duplicate, export .json / Markdown, import board file with HTML cleaning (P130). Drag on empty canvas = box select, right/middle/Space-drag = pan; column/row layers with pinned headers (P131). Jump menu, saved views on 1–9, present mode through frames (P132). Export PNG = whole board at 2× via SVG foreignObject (P133). Live cards also for tasks, decisions, risks, meetings, stakeholders; note → real task/decision/risk; lines → Dependency Graph links; Obsidian `.canvas` export/import (P134). Expand a project card into its world, paste Markdown/Mermaid → cards, Layout → Flow along lines (P135). "+" menu: blank, 5 built-in templates, your saved templates (`canvas-v1.templates`); System map board (`board.systemMap`) built from the hub; pull Dependency Graph links onto a board (P136). Speaker notes per frame (`node.notes`) shown in Present mode; export frames as slides (.zip of PNGs + slides.md); export a self-contained interactive HTML file (P137). Paste a table → column layers with aligned rows; hover a card to light its own lines (P150). Per-board color key (`board.colorKey`) with click-to-highlight (P151) |
| `graph-hub.html` | Task dependency graph (vis-network) — Critical Path highlighting (P75); per-node Reasoning Path / Impact Analysis trace (P77) |
| `tool-portfolio.html` | Curated tool/vendor directory |
| ~~`scrum-hub.html`~~ | ❌ **Deleted 2026-06-13** (Priority 50) — file removed. `scrum-hub-v1` localStorage data is NOT purged (still in Full Backup + MCP sync key lists) but no tool reads it. |
| ~~`focus-hub.html`~~ | ❌ **Deleted (P152)** — Time Journal (now Journal Hub → Time Journal tab). Data in `focus-hub-v1`. Data kept in Full Backup. |
| ~~`log-hub.html`~~ | ❌ **Deleted (P152)** — Daily Log (now Journal Hub → Daily tab). Data in `log-hub-v1`. Data kept in Full Backup. |
| ~~`retro-hub.html`~~ | ❌ **Deleted (P152)** — Retro Board. Data in `retro-hub-v1`, not read by any tool. Data kept in Full Backup. |
| ~~`reflection-hub.html`~~ | ❌ **Deleted (P120)** — file removed. `reflection-hub-v1` localStorage data is NOT purged (still in Full Backup + MCP sync key lists) but no tool reads it. |
| ~~`assumptions-hub.html`~~ | ❌ **Deleted (P152)** — Assumptions (now Decision Hub → Assumptions tab). Data in `assumptions-hub-v1`. Data kept in Full Backup. |
| ~~`review-hub.html`~~ | ❌ **Deleted (P152)** — Weekly Review (now Journal Hub → Weekly tab). Data in `review-hub-v1`. Data kept in Full Backup. |
| `journal-hub.html` | Journal Hub — Daily Log + Weekly Review + **Time Journal** (P123) under one tab bar; day chips link weekly → daily; data stays in `log-hub-v1` + `review-hub-v1` + `focus-hub-v1` |
| ~~`matrix-hub.html`~~ | ❌ **Deleted (P152)** — Priority Matrix (now Project Hub → Priority Matrix view). Data in `matrix-hub-v1`. Data kept in Full Backup. |
| `meetings-hub.html` | Meeting Hub — structured meetings with type templates, RACI-lite attendee roles, decision register, schedule sync, recurring templates, dependency graph links, and .ics calendar import (Outlook/Teams) |
| ~~`argument-hub.html`~~ | ❌ **Deleted (P120)** — file removed. `argument-hub-v1` localStorage data is NOT purged (still in Full Backup + MCP sync key lists) but no tool reads it. |
| `goals-hub.html` | OKR / quarterly goals hub |
| `learning-hub.html` | Reading & learning log |
| `stakeholder-hub.html` | Stakeholder Map — Organizations roster (vendor/consultant/internal dept grouping, relationship health) as the default view, with the Power/Interest grid as a secondary tab |
| `risk-hub.html` | Risk register with heat-map |
| `achievements-hub.html` | Achievements & milestones tracker + **Profile** (identity header: name / role / who-is-me, edits `hub-settings-v1.profile`; P53) |
| `help-hub.html` | Help & Guide — tool directory, framework reference (37 frameworks), 4 suggested workflows |
| ~~`frameworks-hub.html`~~ | ❌ **Deleted (P120)** — file removed. It had no storage key of its own (Blocked Depth/V-Model read live from Project Hub). |
| ~~`blocked-depth.html`~~ | ❌ **Deleted (P152)** — Blocked Depth iceberg view. Unreachable since P120. No storage key. Data kept in Full Backup. |
| `tags-hub.html` | Tags — central tag/topic registry; rename/merge duplicates and add topic-only tags, applies everywhere via `hub-tags.js` |
| `capture-hub.html` | Capture Hub — brain-dump inbox with auto-routing of items to other tools. Storage `capture-hub-v1` |
| `people-hub.html` | People Hub — member roster, org tree, load matrix, "Me View" (canonical `selfMemberId` reader). Storage `people-hub-v1` |
| `town-hub.html` | Machi Hub — living pixel city rendering Hub activity, tools, projects, people, achievements and risk response (Codex-agent work; see "Machi Hub history" section). Reads other tools' keys; own storage `machi-milestones-v1` (ephemeral) |
| `machi-engine.js` | Machi town renderer core — host-agnostic canvas engine. ⚠ STAMPED COPY: canonical source lives in `Vibe_Coding/MachiHub`; edit there and re-copy. ⚠ Local addition not yet upstream: `setDecorator()` (P140) — port it before the next re-copy (smoke test fails if it's lost) |
| `machi-fun.js` | **Machi fun layer (P140)** — Thinking-Hub-only, NOT stamped. Draws through `Town.setDecorator()`: library (Learning Hub), post office (Capture Hub), bus stop + buses/taxis (Meeting Hub), art studio + easels (Spatial Canvas), pigeons for `hub-links-v1`, click sparkles. Keeps `inboxSeen` in `machi-milestones-v1` |
| `machi-achievements.js` | Machi achievement rule engine (derives badges on town entities). ⚠ STAMPED COPY from `Vibe_Coding/MachiHub` |
| `manifest.json` | PWA manifest — installable app metadata + icons (P80) |
| `sw.js` | Service worker — precaches all app assets, stale-while-revalidate offline support (P80). ⚠ New app files must be added to its `PRECACHE` list. |
| `VERSION` | Canonical Semantic Versioning source for releases from v1.1.0 onward. Tag must equal `v` + this exact value. |
| `CHANGELOG.md` | Dated user/operator-visible release impact and security notes; Keep-a-Changelog structure. |
| `docs/RELEASING.md` | Maintainer and administrator contract for preparing, publishing, verifying, pinning, and rolling back immutable releases. |
| `docs/AI-PROVIDERS.md` | Reviewer/operator contract for Copilot handoff, Anthropic direct, deployment allowlist, privacy boundary, and deferred direct Microsoft APIs. |
| `.github/workflows/release.yml` | Tag-triggered release gate: validates tag/version/changelog, reruns tests, builds an export-filtered archive + SHA-256 file, then publishes GitHub Release assets. |
| `favicon.svg` | App identity mark (golden network hub — central spark radiating to interconnected thought nodes). Embeds the same raster used by the PWA icons so the browser tab, sidebar logo, and welcome header all match. The golden PNGs under `icons/` are the design source of truth (user-supplied). |
| `scripts/render-icons.js` | Dev-only Playwright renderer that regenerates the 192/512/maskable PNG set from `favicon.svg`. |
| `vendor/` | Self-hosted pinned libraries and fonts: `vis-network.min.js` 9.1.9, `html2canvas.min.js` 1.4.1, plus OFL WOFF2 subsets under `vendor/fonts/` (P80/P93 — no runtime CDN dependency) |
| `styles/` | Shared `fonts.css` plus extracted tool stylesheets (P85 B1). The five largest tools (`project-hub`, `idea-swiper`, `index`, `schedule`, `meetings-hub`) keep extracted CSS for browser caching. ⚠ New files here must be added to `sw.js` PRECACHE. |
| `icons/` | PWA install + favicon icons (16/32/192/512/maskable-512 PNG) — golden network-hub mark |
| `tests/` | Dev-only test suite (Node + Playwright; the app itself stays no-build). `smoke.js` auto-discovers every root HTML page, fails on real JS errors, checks `sw.js` PRECACHE completeness + shell basics (Cmd+K, storage, SW). `flows.js` runs 3 end-to-end interaction flows (task lifecycle, export/import round-trip, link→graph→shortest-path). `vault-bridge.js` covers P104 against a stubbed directory handle backed by fixture notes. All three run by CI on every PR (`.github/workflows/smoke.yml`) |

## Script load order (required)
`hub-storage.js` → `hub-utils.js` → `hub-starter-data.js` (index.html only) → `hub-obsidian.js` → `hub-vault-bridge.js` (index.html, project-hub, meetings-hub) → `hub-vault-notes.js` (project-hub, meetings-hub) → `hub-tags.js` (tools with tag inputs + `tags-hub.html`) → `hub-links.js` → `hub-search.js` → `hub-toast.js` → `hub-bootstrap.js` → `enterprise-config.js` → `hub-ai.js` (last two on index.html + tools with a manual AI feature)

## CSS token conventions
All color, font, radius via CSS variables from `theme.css`. Never hardcode hex values — use:
- `var(--accent)` not `#b8f033`
- `var(--accent-dim)` for low-opacity tint (~0.1)
- `var(--accent-glow)` for medium-opacity tint (~0.25)
- `var(--accent-like/super/nope)` for status colors (green/orange/red)
- `var(--node-*)` / `var(--border-*)` for colored card variants
- `var(--font-body/display/mono)` for fonts
- `var(--surface/surface2/surface3)` for backgrounds
- `var(--text/text2/text3)` for text
- `var(--r/r-sm)` for border radius

Both dark (default) and light (`[data-theme="light"]`) are fully defined. Both must be kept in sync whenever adding new tokens.

## JS injected CSS rule
When JS modules inject `<style>` blocks (hub-links.js, hub-search.js, hub-tutorial.js), use CSS vars — not hardcoded hex. CSS vars resolve correctly in injected stylesheets.

## localStorage keys (source of truth)
`hub-session-v1`, `project-hub-v1`, `schedule-v1`, `decision-hub-v1`, `kmqt_current_v2` ⚠ orphaned (KMQT Board deleted P88, data retained), `canvas-v1`, `hub-links-v1`, `ideaswipe_history_v6`, `hub-cloud-config-v1`, `th-theme`, `tutorial-seen-v1`, `quick-tour-seen-v1`, `focus-hub-v1`, `log-hub-v1`, `retro-hub-v1`, `assumptions-hub-v1`, `review-hub-v1`, `matrix-hub-v1`, `meetings-hub-v1`, `goals-hub-v1`, `learning-hub-v1`, `stakeholder-hub-v1`, `risk-hub-v1`, `argument-hub-v1` ⚠ orphaned (Argument Hub deleted P120, data retained), `scrum-hub-v1` ⚠ orphaned (tool deleted P50, data retained), `hub-activity-v1`, `hub-settings-v1`, `tool-portfolio-v1`, `reflection-hub-v1` ⚠ orphaned (Reflection Board deleted P120, data retained), `hub-warroom-v1` ⚠ orphaned (War Room deleted P50, data retained), `hub-resurface-v1` (ephemeral — Resurface dismiss-state, P51; excluded from backup/sync like other UI-state keys), `hub-tags-v1` (central tag/topic registry, P57), `hub-last-backup-v1` (ephemeral — last-full-backup + nudge timestamps, P80; excluded from backup/sync), `capture-hub-v1` (Capture Hub inbox), `people-hub-v1` (People Hub roster/org tree), `machi-milestones-v1` (ephemeral — Machi milestone dedupe/baseline state; deliberately excluded from backup/sync per Codex P81C decision), `rb-migration-done-v1` / `rb-reacted-v1` ⚠ orphaned (ephemeral — Reflection Board migration flag + reaction state; tool deleted P120), `ai-drawer-pos-v1` (ephemeral — AI drawer position), `hub-briefing-v1` (ephemeral — cached daily AI morning briefing `{date, text}`, P86; excluded from backup/sync), `hub-vault-bridge-v1` (Vault Bridge state — daily-notes folder, cached unrecorded days, and the accepted/ignored dedupe map; **backed up + synced**, because losing `seen` would re-propose already-imported decisions as duplicates)

## Runtime dependencies
| Component | Used in | Version / source |
|-----|---------|---------|
| DM Sans, Fraunces, JetBrains Mono, Syne | All HTML files via `styles/fonts.css` | Self-hosted WOFF2 subsets; source record + OFL in `vendor/fonts/` (P93) |
| vis-network | graph-hub.html | **9.1.9** — self-hosted at `vendor/vis-network.min.js` (P80) |
| html2canvas | canvas-hub.html | **1.4.1** — self-hosted at `vendor/html2canvas.min.js` (P80). Fallback only since P133 |
| Anthropic Messages API | Manual AI features only | Direct local fetch client in `hub-ai.js`; no SDK dependency (P93) |
| Microsoft 365 Copilot handoff | Manual AI features only | Browser navigation + reviewed clipboard copy; no API, credential, SDK, or automatic submission (P96) |

## What NOT to do
- **Do not add cloud sync or any server-side persistence** — standing P84 decision (confidential work data); see the ⛔ section at the top
- Do not add new color hex values — extend `theme.css` tokens instead
- Do not use `var(--font-m)` — it doesn't exist, use `var(--font-mono)`
- Do not use `color-mix()` without a fallback property above it
- Do not break `hub-storage.js` load order
- Do not hardcode colors in JS-injected CSS strings
- Do not load runtime libraries, fonts, or favicons from a CDN; keep the P93 zero-egress boundary
- Do not bypass `ThinkingHubPolicy.aiEnabled` or `allowedAiProviders`; every AI surface needs `.ai-surface` and every operation must go through guarded `HubAI`
- Do not add a Microsoft/Direct Line/Graph secret to browser code. Direct Copilot APIs stay deferred until an explicitly approved identity/backend architecture exists.
- Do not use `var(--font-b)` or `var(--font-d)` (undefined aliases) — use `var(--font-body)` / `var(--font-display)`

## ⏱ Timestamp convention (P90)
Every persisted **record** should carry a consistent lifecycle-timestamp trio so cross-tool "outdated / busy / stale" insights have a stable base to read. Use the shared helpers in `hub-utils.js` — never hand-roll `new Date().toISOString()` per field:
- `HubUtils.stampCreate(o)` — set **once** on a brand-new record (`createdAt`). Never overwrites.
- `HubUtils.stampUpdate(o)` — bump `updatedAt` on every meaningful edit (best-effort backfills `createdAt`).
- `HubUtils.stampArchive(o, archived)` — sets `archived` + `archivedAt` (cleared on un-archive).
- `HubUtils.relativeAge(iso)` / `daysSince(iso)` — for age badges + staleness thresholds.

**Cardinal rule: never fabricate `createdAt` for pre-existing records.** Missing timestamp = *unknown age*, which must NOT be treated as "stale" (would flood the Resurface widget / Health Check with every legacy record). Staleness features only surface items that carry a real timestamp, so they "activate" naturally as records get stamped going forward. Stamp at the mutation site (where the record object is in hand), not centrally in a `save()` that doesn't know which record changed.

## Shared UI primitives (already in theme.css — reuse, don't duplicate)
`.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.card`, `.input/.select/.textarea`, `.label`, `.empty-state`, `.ui-modal-overlay / .ui-modal`, `.ui-section-header / .ui-section-title / .ui-section-line`, `.ai-badge`

## Priority 109 — Settings toggle: show/hide the AI Assistant `[group: settings]`
The AI drawer sits at the bottom of the shell permanently. Onur's company blocks AI, so it was pure obstruction. Added a **Show AI Assistant** checkbox in ⚙ Settings → Integrations → AI Assistant.

- `hub-utils.js` gains `HubUtils.aiVisible() / setAiVisible() / applyAiVisibility()`, stored as `hub-settings-v1.aiAssistantVisible` (default `true`; only an explicit `false` hides). Applied on load — `hub-utils.js` is in every page, so the shell *and* every tool honor it.
- `theme.css`: `[data-ai-hidden="true"] .ai-surface:not(.ai-settings-group) { display:none !important }`.
- `index.html`: the checkbox, `onAiVisibleToggle()` + `_syncAiVisibleToggle()`, called from `_refreshAiProviderUI()` **and** `switchSettingsTab('integrations')`.

**Key decisions:**
- **Decision:** a second root attribute (`data-ai-hidden`) rather than reusing `data-ai-enabled`. **Why:** that attribute is owned by `enterprise-config.js` and is the organization's hard gate; a user preference must never be able to write to it, or turning the drawer back on would look like re-enabling AI against policy. Two attributes, two meanings, policy always wins. **Confidence:** high.
- **Decision:** exempt `.ai-settings-group` from the preference rule only, not from the policy rule. **Why:** the checkbox lives inside the AI settings group, which is itself `.ai-surface` — hiding it would strand the user with no way back. But when the *policy* disables AI the whole group should still vanish, since there is nothing to configure. **Confidence:** high.
- **Decision:** reuse `hub-settings-v1`, no new storage key. **Why:** avoids touching the backup/sync key lists (the P81 drift bug class), and the preference surviving a restore is desirable. **Confidence:** high.

Verified in a real browser: drawer hides/returns, preference persists across reload, reaches `focus-hub` in an iframe, the checkbox stays reachable when off, and a deployment policy of `aiEnabled:false` still hides everything including the checkbox. Two regression checks added to `tests/smoke.js`.

**Files:** `hub-utils.js`, `theme.css`, `styles/index.css`, `index.html`, `tests/smoke.js`, `CLAUDE.md`

---

## ⚠ AI feature marker convention (P86)
**Every control that invokes an AI provider MUST carry the `.ai-badge` marker** — a small coral `✦ AI` pill (theme.css, uses `--accent2`) with provider-aware guidance. This is a standing convention so external processing or token/cost implications are never a surprise. Current AI surfaces all carry it: the shell AI drawer, Today Briefing, Journal Draft, and Focus Energy Insights. Any new AI control must add the badge and route through `HubAI`; Copilot handoff must preview before clipboard/navigation, while Anthropic direct must remain explicit and key-aware.

## Known duplication (accepted, don't add more)
- `_esc(s)` now lives in `hub-utils.js` (`HubUtils.esc`); `hub-links.js` and `hub-search.js` fall back to an inline copy if `HubUtils` is not loaded — intentional resilience
- HubStorage safety shim in both `hub-data.js` and `hub-links.js` — intentional fallback

---

## File Editing Safety
- **Never use PowerShell `-replace` regex for multi-file bulk edits.** Use `.Replace()` (literal string method) in PowerShell, or the Edit tool with an exact `old_string`. The `-replace` operator with concatenated strings causes a parse error that silently writes `$null` to files, truncating them to 3 bytes.
- **Dry-run bulk operations mentally before running.** If a replacement string touches a substring that also appears inside other strings (e.g. `hub.html` inside `project-hub.html`), it will corrupt those filenames too. Use `replace_all: false` and a unique context window.
- **Preserve straight quotes in verbatim strings.** Never let an editor substitute smart quotes (`"` / `"`) inside JS template literals or C# verbatim strings — they break silently.
- **After any innerHTML-heavy refactor, verify event handlers still fire.** Reassigning `innerHTML` strips all attached listeners; re-check buttons/form submits after the change.
- **Read a file before editing it.** The Edit tool requires at least one prior Read in the session. For files not yet read, use Read first rather than guessing content.

## Workflow Conventions
- **Default workflow: rank → group → execute → update.** When given a backlog or feature list, always propose a ranked plan grouped into 2–4 efficient batches before touching any code. Wait for approval, then implement one group at a time. Update CLAUDE.md at the end to mark items done and capture any new follow-up work.
- **Checkpoint after each group.** Before starting the next group, confirm the previous one is working. For pure HTML/JS this means a quick sanity check on logic and storage keys; for compiled projects it means a clean build.
- **Keep CLAUDE.md in sync.** Mark backlog items ✓ Done as soon as they ship. Add new decisions, conventions, or file-map entries in the same session they're introduced — don't defer.
- **Record decisions, not just outcomes.** When a completed item involves a non-obvious choice (a tradeoff, a "why this approach over the alternative", a convention that future work should follow or avoid), add a **"Key decisions"** bullet list under that backlog entry — one line per decision, framed as *what was chosen* + *why* (not just what changed). Skip this for purely mechanical changes (typo fixes, simple wiring) where the "why" is self-evident. This is what lets future sessions reuse reasoning instead of re-litigating it.
- **Search for existing bindings before adding shortcuts.** Grep for the key combo across all HTML files to avoid collisions.
- **Always edit the main project files, never the worktree copies.** Worktrees live at `.claude/worktrees/*/` — these are isolated git branches for sandboxed work and changes there do NOT affect the real app. Always confirm you are editing `C:\Users\onure\Documents\GitHub\Thinking-Hub\*.html` (or equivalent), not a path containing `.claude/worktrees/`.

---

## Obsidian integration — current state (Option A, done)

**What's in place:**
- Vault name stored in `hub-settings-v1` → `{ obsidianVault: string }` via index.html ⚙️ modal
- `project-hub.html` tasks: `obsidianNote` field on task objects; `⟡ Note` badge in task-meta opens `obsidian://` URI; `⟡` action button on hover calls `promptObsidianNote()` for any task (new or existing); field in Add Task modal
- `decision-hub.html` decisions: `obsidianNote` field; input + `⟡ Open` button in Log tab; saved in `saveCurrent()`
- Link format: `obsidian://open?vault={vaultName}&file={notePath}` — one-way, opens note in Obsidian

**Known limitation:** One-way only — app can open notes but cannot read content back.

---

## ~~Obsidian integration — Option B~~ ✓ Done

**Goal:** Read the Obsidian vault folder directly in the browser, index note titles/frontmatter, and surface related notes next to items — no backend, no Obsidian running required.

**Approach:** File System Access API (`window.showDirectoryPicker()`)

**Implementation steps when ready:**

1. **New shared module `hub-obsidian.js`** — exposes `HubObsidian` singleton:
   - `HubObsidian.pickVault()` — calls `showDirectoryPicker()`, stores the `FileSystemDirectoryHandle` in memory and (if available) the persisted handle via `navigator.storage.getDirectory()`
   - `HubObsidian.indexVault()` — walks the dir recursively, reads all `.md` files, parses YAML frontmatter (`---` block), returns `[{ path, title, tags, aliases, frontmatter, snippet }]`
   - `HubObsidian.search(query)` — fuzzy match against indexed titles/aliases/tags
   - `HubObsidian.isAvailable()` — returns `typeof window.showDirectoryPicker === 'function'`
   - Store index in `hub-settings-v1` → `{ ..., obsidianIndex: [...], obsidianIndexedAt: ISO }` (refresh on demand)

2. **Frontmatter parsing** — inline micro-parser (no npm): split on `---`, parse `key: value` and `key: [a, b]` lines. No dependency needed for basic Obsidian frontmatter.

3. **UI additions:**
   - In index.html ⚙️ modal: "Pick Vault Folder" button (shown only when `HubObsidian.isAvailable()`); shows indexed note count + last-indexed time; "Re-index" button
   - In `project-hub.html` task modal: autocomplete suggestions for `task-obsidian` field — as user types, show matching note titles from the index
   - In `decision-hub.html` log tab: same autocomplete on `i-obsidian` input
   - Optional: "Related notes" panel next to a task — shows notes whose title/tags overlap with task title

4. **Browser compatibility fallback:** If `showDirectoryPicker` not available, show a message pointing user to set the vault name manually (Option A still works without B).

5. **Storage key:** Vault `FileSystemDirectoryHandle` cannot be serialised to localStorage — must be re-requested each session. Store only the index (titles/paths/frontmatter) in `hub-settings-v1`. Handle stale index gracefully (show "last indexed X ago, re-index?").

**Implemented files:**
| File | Change |
|------|--------|
| `hub-obsidian.js` ✓ | Full vault reader + index module (`HubObsidian` singleton) |
| `index.html` ✓ | Loads `hub-obsidian.js`; vault picker UI in ⚙️ modal (File System Access API) |
| `project-hub.html` ✓ | Autocomplete on `#task-obsidian` input via `HubObsidian.attachAutocomplete()` |
| `decision-hub.html` ✓ | Autocomplete on `#i-obsidian` input in log tab |

---

## Export system — current state (done)

The ⚙️ Data & Backup modal in `index.html` has a scoped export with three radio-card options:

| Scope | Storage keys | Filename | Restorable? |
|-------|-------------|----------|-------------|
| **Full Backup** | All 28 data keys (no cloud creds, no UI prefs) — count fixed in P81 after an audit found reflection/capture/people/scrum/warroom keys silently missing | `thinking-hub-backup-YYYY-MM-DD.json` | ✓ Yes |
| **AI Context** | 16 high-signal keys (projects, goals, decisions, reviews, risks, meetings, assumptions, KMQT, schedule, learning, matrix, stakeholders, retros, tool portfolio, reflection board, people) | `thinking-hub-ai-context-YYYY-MM-DD.json` | ✗ Read-only |
| **Current Tool** | Active tool's key(s) only | `{tool-id}-export-YYYY-MM-DD.json` | ✗ Read-only |

**Export format (v2):**
```json
{
  "version": 2,
  "app": "Thinking Hub",
  "exportedAt": "...",
  "scope": "curated",
  "summary": { "projects": 3, "open_tasks": 12, ... },
  "storageKeys": { "projects": "project-hub-v1", ... },
  "data": { "projects": {...}, "goals": {...}, ... }
}
```

**Key implementation details (`index.html`):**
- `EXPORT_KEY_LABELS` — maps storage keys to human-readable JSON section names
- `SCOPE_KEYS.full / .curated` — arrays defining which keys each scope covers
- `APP_FILE_STORAGE_KEYS` — maps tool HTML filenames to their storage key(s) (used by Current Tool scope)
- `stripAINoise(value)` — recursively removes `color`, `taskId`, `taskCreated`, `obsidianNote` from AI Context exports only
- `buildExportSummary(data)` — generates the `summary` block (counts) for AI Context exports
- `buildExportPayload(scope, storageKeys)` — assembles the v2 JSON payload
- `updateExportSizeEstimate()` — called on radio `onchange` and modal open; updates `#data-size-str` with scope-specific KB + tool count
- Import (`handleImportFile`) handles both v2 (restores via `storageKeys` map) and v1 legacy (flat key→string) formats; blocks restore of non-Full-Backup scopes

**Excluded from all exports:** `hub-cloud-config-v1` (Supabase credentials), `hub-session-v1`, `th-theme`, `tutorial-seen-v1`, `quick-tour-seen-v1` (ephemeral UI state), `hub-settings-v1.anthropicKey` (live API key — stripped from the settings block specifically, rest of `hub-settings-v1` still exports; see Priority 66).

---

## Improvement Backlog

Prioritized list. Items marked with the same **group tag** can be implemented together in one session for efficiency.

---

### ~~Workstream UI disabled~~ ✓ Done
Workstreams tab, panel, and task-form field removed from `project-hub.html`. Data (`proj.workstreams`, `task.workstreamId`) preserved in localStorage untouched.
**Files:** `project-hub.html`

---

### ~~Per-project member roles~~ ✓ Done
`proj.members` migrated from `[string]` to `[{memberId, role}]`. `normalizeProjMembers()`, `getProjMemberIds()`, `getProjMemberRole()`, `saveProjMemberRole()` helpers added. Settings tab now shows an inline role `<input list="proj-role-suggestions">` per assigned member (Owner / Lead / Contributor / Reviewer / Sponsor / Consulted / Informed). People tab shows project-specific role, falling back to global role if unset.
**Files:** `project-hub.html`

---

### ~~New tool: Scrum Board~~ ✓ Done `[group: new-tools-solo]`
Full PSPO-aligned scrum tool: **Backlog** (MoSCoW priority, story points, type icons, status groups), **Sprint Board** (kanban drag-drop, sprint meta bar, burndown), **Review & Retro** (velocity chart, review notes, Went Well / Improve / Actions), **Definition of Done** (categorised checklist). Storage key: `scrum-hub-v1`. Sidebar: EXECUTE group, IT/Dev profile.
**Files:** `scrum-hub.html` (new), `index.html`, `CLAUDE.md`

---

---

### ~~Group C — Health & hygiene~~ ✓ Done
- **C6 — Auto-unassign on member removal** — already implemented in both `removeProjectMember` and `deleteMember`. No change needed.
- **C7 — Staleness indicators** — `latestTimestamp()` + `relativeAge()` helpers added to `index.html`; each of the 5 dashboard stat cards shows "updated Xd ago" in the footer, amber-tinted if > 13 days.
- **C8 — Achievements Hub audit + cross-link** — fixed two data-reading bugs (`decision-hub-v1` is a plain array, not `{decisions:[]}`, and goals objectives are nested under `quarters[].objectives`); added 🏅 button to project detail panel header navigating to achievements via `hub-navigate` postMessage.
**Files:** `index.html`, `achievements-hub.html`, `project-hub.html`

---

### ~~Group A — Tool consolidation~~ ✓ Done
- **A1 — Assumptions Hub → Decision Hub "Assumptions" tab** — full lane view (Assumed / Testing / Validated / Invalidated), inline edit modal, "+ New assumption" pre-linked to current decision, "Show all" toggle. Data stays in `assumptions-hub-v1`. Standalone `assumptions-hub.html` retired from sidebar (file kept).
- **A2 — Priority Matrix → Project Hub "Priority Matrix" view** — full 2×2 Eisenhower grid with drag-drop, card CRUD, "Import tasks" modal pulling from project state. Badge in sidebar shows open item count. Data stays in `matrix-hub-v1`. Standalone `matrix-hub.html` retired from sidebar (file kept).
**Files:** `decision-hub.html`, `project-hub.html`, `index.html`, `CLAUDE.md`

---

### ~~Group B — Project as gravity center~~ ✓ Done
- **B3 — Goals ↔ Project Hub bridge** — `projectId` + `projectName` fields added to objectives in `goals-hub.html`; project select in objective modal populated from `HubData.getProjects()`; project badge shown on objective cards. Project Hub overview reads `goals-hub-v1` and renders "🎯 X" chip on each project card.
- **B4 — Risk Register → Project Hub badge** — Project Hub overview reads `risk-hub-v1` and renders "⚠ X" chip on each project card (risks already had `projectId` field).
- **B5 — Project context panel in shell sidebar** — Persistent mini-card between sidebar-nav and sidebar-footer in `index.html`; shown/hidden via new `hub-project-active` postMessage sent from `openProject()`/`closePanel()` in project-hub; displays project name (with color bar), open task count, next due date, OKR count, risk count. Auto-hides when navigating to a different tool or going home.
**Files:** `goals-hub.html`, `project-hub.html`, `index.html`

### ~~Priority 1 — Schedule ↔ Project Hub sync~~ ✓ Done `[group: data-layer]`
**ID:** 1C — **Implemented.** `schedule.html` has `syncFromProjectHub()` called on `HubData.onChange()` — fixed a `JSON.parse()` double-parse bug that was silently preventing it from running. After the first manual import, due-date changes in Project Hub auto-sync to Schedule.  
**Files:** `schedule.html`

---

### ~~Priority 2 — Graph Hub: create links + edge notes + orphan filter~~ ✓ Done `[group: graph-links]`
**ID:** 1D — **Implemented.** "+ New Link" modal already existed; edge note panel already existed (fixed `JSON.parse` double-parse bug in `saveEdgeNote`); added "Orphans" filter button that hides all connected nodes, showing only items with zero links.  
**Files:** `graph-hub.html`

---

### ~~Priority 3 — Hub dashboard widget items clickable~~ ✓ Done `[group: hub-shell]`
**ID:** 2B — **Implemented.** All stat widgets (projects, schedule, decisions, questions) already have `data-tool` + `data-item-id` and the click handler navigates + highlights.  
**Files:** `index.html`

---

### ~~Priority 4 — Decision Hub progressive disclosure~~ ✓ Done `[group: decision-ux]`
**ID:** 2A — **Implemented.** Log tab now shows only Title + Summary by default; Project/Type/Confidence/Tags/Reasoning/Obsidian collapse behind "More fields ↓" (auto-opens if any of those fields have values). Workspace tab already had show/hide via `toggleWsExtra`.  
**Files:** `decision-hub.html`

---

### ~~Priority 5 — Project Hub task filtering~~ ✓ Done `[group: project-ux]`
**ID:** 2E — **Implemented.**  
- Task filter bar (status + priority chips) exists in the single-project detail panel.  
- Overview filter bar added: **multi-select member chips**, project **status chips** (Active/Planning/On Hold/Done), **search input**, and **sort** (Manual/Name/Status/Open Tasks). Count badge shows "X of Y projects".  
- All Tasks view filter bar added: **multi-select member chips**, status chips (All/Open/Done), priority chips (All/High/Med/Low).  
- Kanban view respects `allTasksFilter` (member + priority).  
- Sidebar member pills now multi-select and sync with overview filter.  
- State keys: `overviewFilter { members[], status, search, sort }` and `allTasksFilter { members[], status, priority }` — session memory only, no new storage key.  
**Files:** `project-hub.html`

---

### ~~Priority 6 — Better cross-tool onboarding tour~~ ✓ Done `[group: hub-shell]`
**ID:** 2F — **Implemented.** `startWorkflowTour()` added to `index.html` — 5 steps covering Project Hub → Schedule sync → Idea Swiper pipeline → Decision Hub → Graph + Cmd+K. Triggered by `hub-first-project` postMessage from `project-hub.html` when the first project is created (guarded by `quick-tour-seen-v1` storage key). Reuses `HubTutorial.start()`.  
**Files:** `index.html`, `project-hub.html`

---

### ~~Priority 7 — New tool: Focus Timer~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3B — **Implemented.**  
**Files:** `focus-hub.html`

---

### ~~Priority 8 — New tool: Daily Log~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3D — **Implemented.**  
**Files:** `log-hub.html`

---

### ~~Priority 9 — New tool: Retrospective Board~~ ✓ Done `[group: new-tools-team]`
**ID:** 3C — **Implemented.**  
**Files:** `retro-hub.html`

---

### ~~Priority 10 — New tool: Assumption Tracker~~ ✓ Done `[group: new-tools-team]`
**ID:** 3E — **Implemented.**  
**Files:** `assumptions-hub.html`

---

### ~~Priority 11–14 — Visual polish pass~~ ✓ Done `[group: visual-polish]`
**ID:** 4A, 4B, 4C, 4D — all implemented.

**~~4A — Dark/light Canvas node colors~~** ✓ Done: Light mode `--node-*` tokens already saturated in `theme.css` (e.g. blue = `#bed8f5` with `--border-blue: #4a90c8`).

**~~4B — Micro-animations on card interactions~~** ✓ Done: `@keyframes card-enter`, `check-pop`, `task-fade-done` in `theme.css`; wired in `project-hub.html` (`saveTask` + `toggleTask`), `kmqt-board.html` (`addItem`), `decision-hub.html` (`createNew`).

**~~4C — Empty state illustrations~~** ✓ Done: Inline SVG illustrations already present in `graph-hub.html`, `kmqt-board.html` column empties, and others.

**~~4D — Iframe loading progress bar~~** ✓ Done: `#load-bar` with `@keyframes progress-run` + `.active` class toggled on iframe load/unload in `index.html`.

---

### ~~Priority 15 — Project Hub compact mode~~ ✓ Done `[group: project-ux]`
**ID:** 4E — **Implemented.** `.compact-mode` CSS + `compactMode` session state + `.tf-compact` toggle button already present.  
**Files:** `project-hub.html`

---

### ~~Priority 16 — Escape utility deduplication~~ ✓ Done `[group: tech-hygiene]`
**ID:** 5D — **Implemented.** Created `hub-utils.js` exposing `HubUtils.esc()`; both `hub-links.js` and `hub-search.js` use it with an inline fallback. Added `hub-utils.js` before `hub-links.js` in all 21 HTML files. Script load order updated.  
**Files:** `hub-utils.js` (new), `hub-links.js`, `hub-search.js`, all HTML files, `CLAUDE.md`

---

### ~~Priority 17 — Fix postMessage wildcard origin~~ ✓ Done `[group: tech-hygiene]`
**ID:** 5A — **Implemented.** `hub-links.js` already uses `window.location.origin || '*'`.  
**Files:** `hub-links.js`

---

### ~~Priority 18 — z-index tokens~~ ✓ Done `[group: tech-hygiene]`
**ID:** 5B — **Implemented.** `theme.css` already defines `--z-base`, `--z-sticky`, `--z-popover`, `--z-overlay`, `--z-modal`, `--z-tooltip`, `--z-toast`.  
**Files:** `theme.css`

---

### ~~Priority 19 — New tool: Weekly Review~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3A — **Implemented.**  
**Files:** `review-hub.html`

---

### ~~Priority 20 — KMQT keyboard shortcut overlay~~ ✓ Done `[group: kmqt-ux]`
**ID:** 2C — **Implemented.** `?` button in header opens `shortcut-overlay` modal listing all shortcuts.  
**Files:** `kmqt-board.html`

---

### ~~Priority 21 — Tool Portfolio search~~ ✓ Done `[group: solo-quick]`
**ID:** 2D — **Implemented.** Search input (`#sidebar-search`) + clear button already exist; `renderList()` filters by name/category/description.  
**Files:** `tool-portfolio.html`

---

### ~~Priority 22 — Idea Swiper → Project Hub pipeline~~ ✓ Done `[group: cross-tool-bridges]`
**ID:** 1A — **Implemented.** `→ Hub` button exists on Like/Super results. Fixed `confirmSendToHub()` which was writing to a nonexistent top-level `raw.tasks`; now correctly pushes into `project.tasks` within `raw.projects`.  
**Files:** `idea-swiper.html`

---

### ~~Priority 23 — KMQT "Thinking" → Decision Hub~~ ✓ Done `[group: kmqt-ux]`
**ID:** 1B — **Implemented.** `→ Decision` button in KMQT panel (visible when T-column item selected). Fixed `logAsDecision()` to create a proper decision object (correct `dh-` ID format, all required fields). Added `hub-highlight` postMessage listener to `decision-hub.html` so the new decision is automatically opened on arrival.  
**Files:** `kmqt-board.html`, `decision-hub.html`

---

### ~~Priority 24 — Decision Hub → KMQT question bridge~~ ✓ Done `[group: decision-ux]`
**ID:** 1E — **Implemented.** "⊞ Send as KMQT Question" button in the Decision Hub workspace action bar; `sendToKmqt()` writes to `kmqt_current_v2` Q-column directly.  
**Files:** `decision-hub.html`

---

### ~~Priority 25 — Canvas nodes searchable via Cmd+K~~ ✓ Done `[group: cross-tool-bridges]`
**ID:** 1F — **Implemented.** `resolveItems('canvas-hub')` resolver already exists in `hub-links.js`; `canvas-hub.html` already has `hub-highlight` postMessage listener that pans to and flashes the node.  
**Files:** `hub-links.js`, `canvas-hub.html`

---

### ~~Priority 26 — New tool: Priority / Impact Matrix~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3F — **Implemented.**  
**Files:** `matrix-hub.html`

---

### ~~Priority 27 — New tool: Meeting Notes~~ ✓ Done `[group: new-tools-team]`
**ID:** 3G — **Implemented.**  
**Files:** `meetings-hub.html`

---

### ~~Priority 28 — New tool: OKR / Goals Hub~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3H — **Implemented.**  
**Files:** `goals-hub.html`

---

### ~~Priority 29 — New tool: Reading & Learning Log~~ ✓ Done `[group: new-tools-solo]`
**ID:** 3I — **Implemented.**  
**Files:** `learning-hub.html`

---

### ~~Priority 30 — New tool: Stakeholder Map~~ ✓ Done `[group: new-tools-team]`
**ID:** 3J — **Implemented.**  
**Files:** `stakeholder-hub.html`

---

### ~~Priority 31 — New tool: Risk Register~~ ✓ Done `[group: new-tools-team]`
**ID:** 3K — **Implemented.**  
**Files:** `risk-hub.html`

---

### ~~Priority 32 — Framework Tier 1 & 2 improvements~~ ✓ Done `[group: framework-grounding]`
Framework-grounded enhancements across 7 tools, matching each tool to its primary methodologies.

- **Scrum Board — Sprint Goal field**: Sprint meta bar now has a plain-text `#sprint-goal-input` field. Stored in `state.sprintGoal`, persisted to `scrum-hub-v1`. Grounds the sprint in Scrum's official Sprint Goal concept.
- **Decision Hub — Cynefin domain tag**: Log tab now has a `<select>` for `#i-cynefin` (Clear / Complicated / Complex / Chaotic / Disorder). Stored on decision object as `cynefin`. Badge rendered on decision cards. Helps users frame decisions using Dave Snowden's sense-making model.
- **Goals Hub — OKR scoring (0.0–1.0) + committed vs. aspirational**: Each Key Result now has a `score` field (0.0–1.0 number input) and a `krType` field ('committed'|'aspirational'). Score averaged per objective. Type shown as a colored badge.
- **Tool Portfolio — Technology Radar ring**: Each tool now has a `ring` field (Adopt / Trial / Assess / Hold). Shown as a colored badge in the detail panel and sidebar list. Based on ThoughtWorks Technology Radar framework.
- **Risk Register — Treatment plan + owner + review date**: Each risk now has `treatment` (text), `owner` (text), and `reviewDate` (date) fields in the add/edit modal, rendered in the risk detail card.
- **Stakeholder Map — Engagement level**: Each stakeholder card now has an engagement level field (Unaware / Resistant / Neutral / Supportive / Leading). Grounded in PMBOK stakeholder engagement assessment matrix.
- **Learning Log — Key insight field (Feynman)**: Each log entry now has a `keyInsight` textarea field ("explain it simply"). Grounded in the Feynman Technique — learning by articulating in plain language.

**Files:** `scrum-hub.html`, `decision-hub.html`, `goals-hub.html`, `tool-portfolio.html`, `risk-hub.html`, `stakeholder-hub.html`, `learning-hub.html`

---

### ~~Priority 33 — Framework Quick Wins (10 improvements)~~ ✓ Done `[group: framework-quick-wins]`
Second wave of framework-grounded enhancements, addressing remaining gaps from the tool→framework mapping.

- **Scrum Board — WIP limits on Sprint kanban**: Each kanban column (To Do / In Progress / Done) now has a WIP limit input. Columns turn red when over limit. Stored in `state.wipLimits`. Grounded in Kanban's core WIP constraint principle.
- **Project Hub — WIP limits on Kanban view**: Same WIP limit inputs added to the Project Hub kanban. Stored in `state.kanbanWip`, persisted to `project-hub-v1`.
- **Focus Timer — Energy level (GTD)**: Session form now has an Energy select (⚡ High / 🌤 Medium / 🌙 Low). Stored in `timerState.energy`, saved to session records. Aligns with GTD's context-based task selection.
- **Focus Timer — Context tagging (GTD)**: `<input list>` with datalist suggestions (`@deep-work`, `@admin`, `@calls`, `@creative`, `@learning`, `@errands`). Stored in `timerState.context`. Shown as badge on session history.
- **Focus Timer — Pomodoro estimation**: Number input (1–20 pomodoros). Stored in `timerState.pomodoroEst`, shown as `🍅 X` badge in session history.
- **Decision Hub — ABP Signpost + Hedging Action**: Assumption cards now have two new fields: `signpost` (observable confirmation event) and `hedge` (fallback action if assumption fails). Grounded in RAND Corp's Assumption-Based Planning methodology.
- **Daily Log — Bullet Journal mode chips**: Three mode chips (📓 Journal / ✅ Tasks / 📅 Events) switch the textarea placeholder to match the Bullet Journal Method's rapid-logging entry types.
- **Daily Log — Feynman "What did I learn?" prompt**: Dedicated learning textarea below each entry. Stored as `entry.learning`. Grounded in the Feynman Technique.
- **Tool Portfolio — TOGAF Architecture Layer**: Each tool now has an `archLayer` field (Business / Data / Application / Technology). Shown as a select in the detail panel. Grounded in TOGAF's four architecture domains.
- **Goals Hub — Risk count chip**: Objective cards now show a `⚠ X risks` badge when the objective's linked project has open risks in the Risk Register. Reads `risk-hub-v1` live.
- **KMQT Board — Tags on items**: Each KMQT item now has a `tags` array (comma-input in edit modal). Tags shown as pills in each column. Enables Kaizen-style categorization of improvement themes.

**Files:** `scrum-hub.html`, `project-hub.html`, `focus-hub.html`, `decision-hub.html`, `log-hub.html`, `tool-portfolio.html`, `goals-hub.html`, `kmqt-board.html`

---

### ~~Priority 34 — New tool: Help & Guide~~ ✓ Done `[group: new-tools-solo]`
Dedicated help/about page surfacing all 19 tools with framework connections, when-to-use guidance, key features, and sample scenarios. Also includes a Framework Reference (37 frameworks) and 4 pre-built workflow guides.

**Three view modes:**
- **Tools** — sidebar lists all 19 tools grouped by workflow cycle; detail panel shows frameworks used, when to use, key features, sample scenario
- **Frameworks** — sidebar lists all 37 frameworks grouped by domain; detail panel shows what it is, certifications, which tools use it
- **Workflows** — 4 workflow cards: Project Kickoff, Weekly Rhythm, Decision Sprint, Idea → Delivery

**Framework domains covered:** Project & Task (blue), Agile & Lean (green), Goal-Setting (yellow), Decision-Making (purple), Risk & Governance (red), Stakeholder & People (orange), Personal Productivity (cyan), Knowledge & Learning, Design & Ideation.

**Files:** `help-hub.html` (new), `index.html` (APPS array), `CLAUDE.md` (file map)

---

### ~~Priority 35 — UX Safety & Polish (A1+A2+A3)~~ ✓ Done `[group: ux-polish]`
Three quality-of-life passes across multiple tools.

- **A1 — Delete confirmations**: `canvas-hub` (`deleteNode`), `matrix-hub` (`deleteItem`), `retro-hub` (`deleteItem`), `review-hub` (`removeRock`) — all guard with `confirm()` before mutation.
- **A2 — Save toast feedback**: 9 tools now call `showToast()` after save: `goals-hub`, `meetings-hub`, `risk-hub`, `assumptions-hub`, `matrix-hub`, `graph-hub`, `focus-hub`, `tool-portfolio`, `scrum-hub`. (`log-hub` and `review-hub` already had save-status feedback; `canvas-hub` auto-saves silently by design.)
- **A3 — Empty state messages**: Upgraded 4 tools that showed blank screens to first-time users: `goals-hub`, `meetings-hub`, `risk-hub`, `learning-hub`. Others already had adequate empties.

**Files:** `canvas-hub.html`, `matrix-hub.html`, `retro-hub.html`, `review-hub.html`, `goals-hub.html`, `meetings-hub.html`, `risk-hub.html`, `assumptions-hub.html`, `graph-hub.html`, `focus-hub.html`, `tool-portfolio.html`, `learning-hub.html`, `theme.css`

---

### ~~Priority 36 — Cross-tool Data Surfacing (B1+B2+B3)~~ ✓ Done `[group: cross-tool-data]`
Three data-surfacing improvements across tools.

- **B1 — Project badges on tool list rows**: `meetings-hub`, `risk-hub`, `scrum-hub` backlog now show a `.proj-badge` chip when no project filter is active. `decision-hub` already groups by project; `stakeholder-hub` doesn't store `projectId`.
- **B2 — Weekly Review auto-summary**: `review-hub` Done column now auto-pulls activity chips from decisions, risks, meetings, focus sessions, retro actions, and learning entries made in the review week — displayed as `buildActivityHTML()` section below existing task rows.
- **B3 — Focus sessions → task time badges**: `project-hub` task rows show a `⏱ Xm` focus badge (monospace, surface3 bg) when `focus-hub` has sessions logged for that task ID. Uses module-level `_focusMap` built by `buildFocusMap()`.

**Files:** `meetings-hub.html`, `risk-hub.html`, `scrum-hub.html`, `review-hub.html`, `project-hub.html`

---

### ~~Priority 37 — Global Search Expansion (C1)~~ ✓ Done `[group: search]`
Cmd+K expanded from 6 to 13 tools. Added resolvers in `hub-links.js` for `meetings-hub`, `goals-hub`, `risk-hub`, `learning-hub`, `retro-hub`, `stakeholder-hub`, `scrum-hub`. Added all 7 to `TOOLS` array in `hub-search.js`. Each resolver returns `{id, label, subtitle}` items navigable via `hub-highlight` postMessage.

**Files:** `hub-links.js`, `hub-search.js`

---

### ~~Priority 38 — Dashboard Widgets & Profile Filtering (D1+D2)~~ ✓ Done `[group: dashboard]`
Four new home dashboard status widgets + profile-aware filtering.

- **D1 — New widgets**: Open risks (with severity color dots), meeting action items (unresolved, non-task-created), focus sessions today (total time + completed count), retro actions from latest retro board. All subscribe to their storage keys for live updates.
- **D2 — Profile filtering**: `buildHomeDashboard()` filters the app grid to only show tools in the active profile. `buildStatusWidgets()` filters widgets the same way. Profile chip onclick triggers both rebuilds. The `everything` profile (default) shows all tools and all widgets.

**Files:** `index.html`

---

### ~~Priority 39 — Retro-hub drag-drop between columns (E1)~~ ✓ Done `[group: retro-ux]`
Cards in retro-hub are now draggable across columns. Each card gets `draggable="true"` and `data-col` attributes. `initDragDrop()` wires a single delegated `dragstart`/`dragend` pair on document (so listeners survive innerHTML re-renders) plus `dragover`/`dragleave`/`drop` on each `.col-body`. Dropping on a different column splices the item from the source array, appends it to the target, saves, and re-renders both columns. Also fixed two hardcoded hex values in retro-hub CSS (`#f59e0b` → `var(--accent-super)`, `#a78bfa` → `var(--border-purple)`).

**Files:** `retro-hub.html`

---

### ~~Priority 40 — New tool: Blocked Depth~~ ✓ Done `[group: new-tools-solo]`
Iceberg cascade view: surface a blocked task above the waterline, reveal every open task, at-risk milestone, and affected person frozen beneath it. Proportional card heights encode cascade impact at a glance.

**Concept:** Inspired by SmartPM's "size up the iceberg" risk-depth framing. Above the waterline = the visible blocked task (severity bar, owner chip, project chip, reason). Below the waterline = cascade depth (waiting tasks, milestones at risk, people affected). Impact score = `tasks × 1 + milestones × 1.8 + people × 0.8`. Cards are proportionally sized and sortable by deepest / longest blocked / milestone risk. Click any layer row to expand the item list.

**Key decisions:**
- Cascade heuristic: open, non-done siblings in the same project = "downstream" (no explicit `dependsOn` field in the data model)
- Sea gradient uses tool-local CSS vars (`--_sea-top/mid/deep`) — decorative, not in theme.css
- All semantic colors use theme.css tokens: `--accent-nope` (blocked), `--accent-super` (tasks), `--border-purple` (milestones), `--border-blue` (people)
- Profiles: `dx` and `dev` (not `bim` — less relevant to BIM authoring workflow)

**Files:** `blocked-depth.html` (new), `index.html` (APPS + PROFILES), `CLAUDE.md` (file map)

---

### ~~Priority 41 — Design identity pass (3 groups)~~ ✓ Done `[group: design-identity]`
Frontend-design review found the app read as "generic dark dashboard + one neon-lime accent + DM Sans everywhere." Three-group pass to give it a distinctive, memorable identity. All Group 1 work is token-level (`theme.css`), so it propagates to all tools automatically.

- **Group 1 — Token foundation (`theme.css`):**
  - **Typography**: `--font-display` split from `--font-body` and set to **Fraunces** (editorial serif, `opsz` axis, `font-optical-sizing: auto`); `--font-body` stays DM Sans; `.logo` + the sidebar logo mark stay Syne. Display serif lands on headings/greetings/card names/section titles only.
  - **Secondary identity tokens**: `--accent2` / `--accent2-dim` / `--accent2-glow` added to all themes (dark = warm coral `#ff8a5c`, light = terracotta `#e0603a`).
  - **Background atmosphere**: `body` now layers two corner gradient meshes (`--atmo-1`, `--atmo-2`) + a tiling inline-SVG `feTurbulence` grain (~3.5%). `background-attachment: scroll` (NOT `fixed` — fixed risks scroll-raster jank inside the 20 iframe tools).
  - **New 3rd theme `ink`**: paper background + **terracotta/oxblood** pivoted accent + ink-indigo secondary, full node/border palette. Theme toggle now cycles `dark → light → ink` (🌙→🌞→🖋) via a `cycle` array in `applyTheme`'s click handler.
  - **Micro**: scrollbars 3px→7px; new `--r-chip` (5px) radius tier applied to the shared `.proj-badge` primitive.
- **Group 2 — Shell motion (`index.html`):**
  - **Staggered entrance**: `.app-card` uses the existing `card-enter` keyframe with index-based `animationDelay` (`i * 0.035s`) set in `buildHomeDashboard`. Deliberately NOT applied to stat cards (their `buildStatusWidgets` re-runs on every storage subscribe — would flicker).
  - **Differentiated hover**: app-cards lift + soft shadow; stat-cards get a left accent-bar reveal via `::before` `scaleY` (replacing the old identical accent-dim flood); nav-items keep their flat fill.
  - **Logo**: solid accent mark, Syne face, `--accent-glow` shadow + inset highlight, a `--accent2` corner dot via `::after`, and a subtle scale/rotate on `.sidebar-logo:hover`.
- **Group 3 — Layout break (`index.html`):**
  - **Hero card**: first tool in the active profile (Project Hub in `everything`) gets `.app-card--hero` — `grid-column: span 2`, dual-tone `--accent-dim → --accent2-dim` gradient, 44px icon, 23px serif name (18px on mobile). Breaks the uniform `auto-fill` rhythm. Mobile (2-col grid) renders it full-width.

**Verification note:** preview screenshots were infra-flaky this session (renderer raster hung while the page stayed responsive to `eval`); changes were verified via computed-style inspection + zero console errors. Hero confirmed at 2× sibling width.

**Files:** `theme.css`, `index.html`

**Follow-up — tool consistency propagation (Groups A + B):** Group 1's tokens reach all tools via `theme.css`, but tools that *hardcoded* the old lime (`#b8f033` / `rgba(184,240,51,…)`) broke under `ink`/light. Swept 32 occurrences across 12 files:
- **Group A (CSS `<style>` blocks → tokens):** `focus-hub`, `decision-hub`, `graph-hub`, `stakeholder-hub`, `matrix-hub`, `tool-portfolio`, `project-hub` (×4), `index.html` (×4), + one inline-style template in `schedule` (CSS vars resolve in inline `style=""`). Mapped to `--accent-dim` / `--accent-glow` / `--accent`.
- **Group B (JS canvas/SVG — vars don't resolve there):** `canvas-hub` SVG edges now use inline `style.stroke = 'var(--accent-glow)'` (auto theme-reactive, incl. delete-hover → `--accent-nope`); `canvas-hub` minimap `ctx.strokeStyle` + `graph-hub` vis-network highlight/hover colors resolved at render via `getComputedStyle('--accent' / '--accent-glow')`. Verified: accent resolves to terracotta inside the iframe under `ink`.
- **Deliberately left as-is:** fixed color *palettes* (`goals-hub` `OBJ_COLORS`, `achievements-hub` `COLORS`, `schedule` swatch list) and `project-hub` kanban "Done" semantic color — these are user-selectable/saved color choices, not theme accents.

**Follow-up — app-wide hover signature ✓ Done:** carried the home `.stat-card` left accent-bar reveal into tool interiors so the app feels authored beyond the shell. Implemented as ONE grouped rule in `theme.css` (no per-tool HTML edits) using `::after` (dodges existing `::before` decorations), applied to the primary clickable list-item class of each list-style tool: `.task-item .risk-row .meeting-row .list-item .obj-card .bl-item .session-row .assumption-card .asm-card .lh-entry-item`. Cascade-safe — tool `<style>` loads after theme.css, so any tool already styling its row's `::after`/position wins and the rule silently no-ops. **Scope is intentional:** spatial/board tools (canvas, graph, matrix & stakeholder 2×2 grids, kanban columns) and sidebar `nav-item` lists keep their own idiom; the bar suits vertical content lists only. Bar uses `var(--accent)` so it tracks all three themes (verified terracotta under `ink`).

**Follow-up — canvas-hub minimap ink fix ✓ Done:** the minimap previously classified `ink` as dark (`_isDark = theme !== 'light'`), drawing dark node tiles on ink's paper background. Removed the `_isDark` branch and the hardcoded `colorFillDark`/`colorFillLight` maps entirely; node fills now read the theme-aware `--node-*` tokens via `getComputedStyle` (`--node-` + class.slice(2)), node borders use `--border2`, and the viewport rectangle uses `--text2`. Correct in all three themes. Verified: under `ink`, tokens resolve to paper values (`--node-blue #cdd9ec`, `--border2`/`--text2` dark ink) with no console errors. `_isDark` no longer appears anywhere in canvas-hub.

**Files:** `theme.css`, `index.html`, `focus-hub.html`, `decision-hub.html`, `graph-hub.html`, `stakeholder-hub.html`, `matrix-hub.html`, `tool-portfolio.html`, `project-hub.html`, `schedule.html`, `canvas-hub.html`

---

### ~~Priority 42 — War Room Mode~~ ✓ Done `[group: war-room]`
Fullscreen "glanceable status board" overlay, toggled by `W` key (`toggleWarRoom()`), always-dark hardcoded palette (intentional — not theme-aware). Auto-refreshes every 60s; live clock ticks every 1s.

**6 panels:**
- **Today's Focus** — read-only display of pinned tasks (✓ mark done / × unpin), plus today's focus-session summary. Picking happens in **Project Hub** via the new 🎯 task action button (see below); empty state points users there. Persisted to `hub-warroom-v1` (`{ date, focusIds: ['projId::taskId', ...] }`, max 8, resets daily).
- **My Active Projects** — ALL active projects (no cap), filtered to `selfMemberId` if set, with progress bar + open/mine counts.
- **This Month** — full-panel month calendar grid (current month, leading/trailing days from adjacent months dimmed), days with schedule items get a dot; today outlined. No upcoming-list below — calendar fills the whole panel like the Schedule tool.
- **Today's Web** — single unified radial dependency graph (`_wrTodayWebGraph()`): a center "hub" node (today's date number) connects to up to 5 first-ring "today" items (pinned focus tasks, due-today tasks, today's meetings — color-coded), each of which can have up to 2 second-ring satellite nodes for cross-tool linked items via `HubLinks.getLinksFor()` (glyph + tooltip with tool name/label). Animated dashed connector lines (hub→item solid dash, item→satellite finer dash). Item labels render toward the hub side (not away) to avoid overlapping satellite nodes. Empty state if no items today.
- **Key Metrics** — 4 rows / 12 chips: open/blocked/overdue tasks; decisions/risks/OKR avg; % tasks done/focus time today/project count; team members/meetings in next 7d/tasks done in last 7d.
- **Needs Attention** — blocked / overdue / due-today tasks.

**Visual pass:** `.wr-atmo` ambient drifting gradient-mesh background (`@keyframes wr-atmo-drift`, 32s loop, 4 gradients, higher opacity/blur); `.wr-body`/`.wr-panel`/`.wr-header` backgrounds further lightened (`rgba`) so the atmo glow bleeds through clearly.

**Project Hub → War Room focus picker:** Each task row in `project-hub.html` has a 🎯 action button (`toggleWarRoomFocus()`) that pins/unpins the task to/from `hub-warroom-v1` (max 8, resets daily, shows a toast). `_warroomFocusSet` / `buildWarroomFocusSet()` track today's pinned keys (`projectId::taskId`); the button shows active (green) state and the task's action bar stays visible without hover via `.task-item:has(.task-action-btn.warroom.active)`.

**Files:** `index.html`, `project-hub.html`, `CLAUDE.md`

---

### ~~Priority 43 — Meeting Hub: ICS calendar import~~ ✓ Done `[group: meetings-import]`
"📥 Import .ics" button in the Meeting Hub topbar lets users import meetings from an Outlook/Teams/Google calendar export (`.ics` file), including weekly recurring meetings.

**Implementation (`meetings-hub.html`):**
- Inline RFC5545-ish parser: `unfoldICS` (line continuation), `parseICS` (VEVENT → object: uid, summary, description, location, status, dtstart/dtend, rrule, exdates, attendees via `CN=` extraction), `parseICSDateValue` (UTC / local / all-day formats), `parseRRULE`.
- `expandEventOccurrences(ev, windowStart, windowEnd)` expands DAILY/WEEKLY (incl. BYDAY)/MONTHLY/YEARLY RRULEs with INTERVAL/COUNT/UNTIL/EXDATE support, capped at 5000 iterations.
- Import window: today − 7 days to today + 90 days. `STATUS:CANCELLED` events are skipped.
- `guessMeetingType(title)` maps keywords (standup, 1:1, retro, planning, kickoff, review, decision, weekly/sync) to `MEETING_TYPES` keys; defaults to `custom`.
- Each imported meeting gets `icsUid` + `icsKey` (`${uid}::${date}`) fields for dedup on re-import. Time/location/description go into the `notes` field (no schema changes).
- `handleIcsImport(event)` reads the file via `FileReader`, calls `importICSText(text)`, shows a toast with import counts.

**Files:** `meetings-hub.html`, `CLAUDE.md`

---

### ~~Priority 44 — Meeting Hub: attendee management + repeat~~ ✓ Done `[group: meetings-import]`
Follow-up to ICS import — large imported attendee lists were unwieldy, attendee names had no link to registered members, and recurring meeting types were tags only with no way to create the next occurrence.

**Implementation (`meetings-hub.html`):**
- **Attendee pill collapse** — `ATTENDEE_COLLAPSE_THRESHOLD = 15`; lists longer than that show the first 15 + a "+N more" toggle (`toggleAttendeesExpanded()`, module-level `attendeesExpanded` flag).
- **Bulk attendee edit** — "✎ Edit list" button opens a modal (`#attendees-modal-overlay`) with a one-name-per-line textarea; `saveAttendeesBulk()` re-diffs against the existing list (preserving roles for names that still match) and `clearAllAttendees()` wipes the list with a confirm.
- **Member-aware autocomplete** — `getHubMembers()` reads `HubData.getMembers()`; the "+ Add" name input gets a `<datalist id="att-member-suggestions">` of registered member names (free text still allowed). Attendees whose name matches a registered member show a small colored `.att-member-dot` (member's saved color) in their pill.
- **Repeat / duplicate meeting** — "🔁 Repeat" button opens `#repeat-modal-overlay` with quick-pick chips (+1 day / +1 week / +2 weeks / +1 month, default based on meeting type) and a date input. `confirmRepeatMeeting()` creates a new meeting copying title/type/attendees/agenda/project, with notes/action items/decisions/schedule sync reset to fresh. `addDaysToDate`/`addMonthToDate` reuse the `dateFromYMD`/`ymdFromDate` helpers from ICS import.

**Files:** `meetings-hub.html`, `CLAUDE.md`

---

### ~~Priority 45 — War Room polish + AI Smart Priorities + home page integration~~ ✓ Done `[group: war-room-polish]`
Follow-up to Priority 42 (War Room Mode) — readability, calendar, animation, AI, and discoverability improvements.

- **Readability colors** — `.wr-clock`, `.wr-date`, `.wr-exit-hint` (+ `kbd`), and `.wr-footer` brightened from near-invisible dark blues (`#1e3050`/`#2a3a50`/`#3a5a78`) to the existing readable palette (`#b8d0e8`/`#7a98b8`/`#5a7a98`).
- **Weekend calendar styling** — "This Month" panel: Sat/Sun `.wr-cal-dow` headers and `.wr-cal-day` cells get `.is-weekend` (warm terracotta tint `#d97757`/`#d99a85`), placed before `.is-today` in source order so today's styling still wins when both apply.
- **Panel entrance + refresh animation** — `.wr-panel` plays a staggered `wr-panel-enter` (translateY+scale fade-in, `nth-child` delays) each time War Room opens; `.wr-panel-list` gets a `wr-refreshing` flash class re-triggered via reflow on every 60s `_buildWarRoom()` cycle.
- **AI Smart Priorities panel** — replaces "Needs Attention". New `✦ Smart Priorities` panel (purple `--_wra:#a78bfa`) with a `↻` refresh button (`#wr-briefing-refresh`, spins while loading). Manual-trigger only (no auto token spend). `_wrGenerateBriefing()` sends today's blocked/overdue/due-today tasks + open risks to `HubAI.chat()` with a system prompt asking for the top 3-5 items to tackle first, each as one short "<item> — <reason>" line. Result cached in `hub-warroom-v1.aiBriefing {text, generatedAt}`, reset daily alongside `focusIds` via new `_wrLoadState()`. Shows a "Settings → Integrations" hint link if `HubAI.isConfigured()` is false.
- **Home page War Room button** — `⚔` icon button in the session bar (next to the tour `?` button) calls `toggleWarRoom()`, for users who don't know the `W` shortcut.
- **Today tab "Today's Focus" card** — `buildTodayView()` now reads pinned tasks from `hub-warroom-v1` (today's `focusIds`) and renders them first in the Today grid, each with a `.today-focus-check` ○ button calling `_wrToggleDone()`. `_wrToggleDone`/`_wrRemoveFocus` now also call `buildTodayView()` so the card updates live.

**Files:** `index.html`, `CLAUDE.md`

---

### ~~Priority 46 — Schedule Calendar: meetings, full-height grid, weekend styling~~ ✓ Done `[group: schedule-calendar]`
Three improvements to the Calendar view in `schedule.html`.

- **Meetings on calendar** — `getMeetingsByDate()` reads `meetings-hub-v1` and groups meetings by `date`. `meetingPillHtml(m)` renders each as a `.cal-pill.meeting` (▣ icon, `--node-blue`/`--border-blue` styling) that calls `parent.postMessage({type:'hub-navigate', tool:'meetings-hub', itemId:m.id}, ...)` on click. Both `renderCalMonth()` and `renderCalWeek()` show meeting pills first, then schedule-item pills, up to a combined `shownLimit` of 4 per day (month view), with a `+N more` overflow indicator.
- **Full-height grid** — `.cal-grid` now uses `grid-template-rows: repeat(var(--cal-rows, 6), minmax(0, 1fr))` + `height: 100%` + `min-height: 480px`; JS sets `--cal-rows` per render (`days.length / 7` for month view — 5 or 6 depending on the month, `1` for week view). Eliminates the gap below the grid and gives each day cell more room. `.cal-day-cell` switched from fixed `min-height: 88px` to `min-height: 0; overflow-y: auto`.
- **Weekend styling** — `.cal-week-label.weekend` (Sat/Sun headers) uses `var(--accent2)`; `.cal-day-cell.weekend` / `:hover` use `var(--accent2-dim)` / `var(--accent2-glow)` — same secondary-identity tokens as the War Room weekend calendar (Priority 45), theme-aware across dark/light/ink.

**Key decisions:**
- **`--cal-rows` over a fixed `repeat(6, ...)`** — months render 5 or 6 week-rows depending on layout; computing the actual row count (`days.length / 7`) and feeding it into `grid-template-rows` via a CSS custom property lets every row stretch evenly to fill `.cal-grid-wrap`, whether the month has 5 or 6 rows, with no leftover gap.
- **Token-based weekend color, not War Room's hardcoded hex** — War Room's calendar uses a fixed terracotta hex because War Room is intentionally non-theme-aware (always-dark). `schedule.html` IS theme-aware (dark/light/ink), so `--accent2` / `--accent2-dim` / `--accent2-glow` were used instead — same visual language, but correct across all three themes.
- **Meetings get a distinct pill style (`.cal-pill.meeting`, `--node-blue`/`--border-blue`)** rather than reusing the per-item color system schedule items use — meetings don't carry a `color` field, and a fixed style makes them instantly distinguishable from project tasks/milestones at a glance.
- **Meeting pills are prioritized first, then schedule items fill remaining slots** (combined `shownLimit = 4`, raised from the old `3` now that cells are taller) — meetings are fixed-time commitments and arguably more "calendar-native" than multi-day task bars, so they get visual priority when a day is crowded.
- **Hardcoded `▣` icon instead of importing `MEETING_TYPES`** — `MEETING_TYPES` (per-type icons) is defined only in `meetings-hub.html`'s scope and isn't accessible from `schedule.html`. Rather than duplicating that map across files, reused the single glyph `index.html` already uses for the Meeting Hub tool itself — keeps the cross-tool icon vocabulary consistent without a second source of truth.

**Files:** `schedule.html`, `CLAUDE.md`

---

### ~~Priority 47 — Time-block week grid + drag/resize + AI energy insights~~ ✓ Done `[group: time-grid-and-insights]`
Inspired by external time-blocking tools (Sunsama/Akiflow-style). Four-part build: time fields on items/meetings, a real hourly week grid, drag/resize for blocks, and an AI panel correlating focus energy with daily mood.

- **Time-of-day fields** — `schedule-v1` items gained optional `startTime`/`endTime` (HH:MM, `null`/`null` = all-day); `meetings-hub-v1` meetings gained `time` (HH:MM, `''` = no time) and `durationMins`. Drawer/detail forms expose `<input type="time" step="1800">` pairs; saving with only a start time defaults the end to `start + 30min` via new `timeToMinutes`/`minutesToTime`/`addMinutesToTime` helpers in `schedule.html`. ICS import and `confirmRepeatMeeting()` carry `time`/`durationMins` through; `syncToSchedule()` derives `endTime` from `time + durationMins`.
- **Hourly week grid** — Calendar week view in `schedule.html` replaced with a 06:00–22:00 grid (30-min slots, `WG_START_MIN`/`WG_END_MIN`/`WG_SLOT_MIN`/`WG_PX_PER_MIN` constants). A sticky all-day row holds multi-day items, date-only items, and untimed meetings. Day columns show `WORK_PERIODS` bands (`08:30-12:00`, `13:00-17:30`, `var(--accent-dim)`) on weekdays and `--accent2-dim` weekend tint. Single-day timed items and timed meetings render as positioned `.wg-block`s via `layoutLanes()` (greedy overlap → side-by-side lanes). Clicking empty grid space (`handleGridClick`) opens the Add Item drawer with the clicked time pre-filled (`openDrawer(id, prefillDate, prefillTime)`).
- **Drag & resize** — `.wg-block`s support drag-to-move (reassigns day + snaps time to 30 min, `wgBlockMouseDown`/`wgDragMove`/`wgDragEnd`) and drag-to-resize from a bottom-edge handle (`wgResizeMouseDown`, min 30-min duration). A <4px mouse movement is treated as a click (opens drawer / navigates to meeting) instead of a drag. Items persist via `saveState()`; meetings persist via `HubStorage.set('meetings-hub-v1', data)` (`moveItem`/`resizeItem`/`moveMeeting`/`resizeMeeting`).
- **AI Energy Insights (Focus Hub)** — New "✦ Energy Insights" panel in `focus-hub.html`'s sidebar, manual-trigger (`↻` button, no auto token spend, mirrors War Room's Smart Priorities pattern). `generateInsights()` builds a 14-day digest of completed focus sessions (time of day, duration, energy, GTD context, task) joined with that day's mood (1-5) from `log-hub-v1.entries`, sends it to `HubAI.chat()` with a pattern-finding system prompt, and caches the 3-5 result lines in `focus-hub-v1.aiInsights {text, generatedAt}`.

**Key decisions:**
- **06:00-22:00 grid range with hardcoded `WORK_PERIODS`** — user explicitly wants 08:30-12:00 / 13:00-17:30 visualized as a fixed reference band (including as a soft check against their own overworking past 17:30), not a configurable setting — simplicity over flexibility here is intentional.
- **Greedy global lane assignment, not per-cluster** — `layoutLanes()` assigns lanes per day-column across all blocks rather than computing independent overlap clusters; acceptable v1 simplification given typical low item density per day, avoids more complex interval-graph coloring.
- **Drag preview reparents the live `.wg-block` node** (not a separate ghost element) — simplest way to get real-time visual feedback across day columns without duplicating render logic; lane position (left/width) is reset to full-width during drag and recomputed correctly on the post-drop `renderCalendar()`.
- **Click vs. drag disambiguation via movement threshold** (4px), not a separate drag handle — blocks can be as short as one 30-min slot (24px), too small to carve out a dedicated handle area without hurting usability.
- **`hub-ai.js` loaded directly in `focus-hub.html`** — previously "index.html only" by convention, but the module is self-contained (reads `hub-settings-v1` via plain `localStorage`, dynamically imports its own SDK) so it works identically inside any same-origin iframe. Loading it per-tool (rather than relaying through `index.html` via postMessage) keeps the `HubAI.chat()` call-site identical to the established War Room pattern. Convention updated: `hub-ai.js` may be loaded by index.html *and* any tool with its own manual AI feature.
- **Insights are per-day digests, not raw session dumps** — grouping sessions by day and pairing each day's session list with that single day's mood keeps the prompt compact (≤14 lines) and gives the model an explicit unit of correlation (a "day"), rather than asking it to infer day boundaries from timestamps itself.

**Files:** `schedule.html`, `meetings-hub.html`, `focus-hub.html`, `CLAUDE.md`

---

### ~~Priority 48 — ICS UTC time fix, Timeline label dedup, Meeting Hub time picker~~ ✓ Done `[group: meetings-and-timeline-followups]`
Three follow-up fixes from real-world use of Priority 47's time-block grid.

- **ICS import dropped time for UTC events** — `parseICSDateValue` correctly parsed `Z`-suffixed (UTC) `DTSTART`/`DTEND` values, but `importICSText` only assigned `time`/`durationMins` when `!ev.dtstart.utc`, so any UTC-stamped event (the default for Outlook/Teams/Google exports) silently fell back to `time: ''` and rendered in the all-day row instead of its hour slot. New `icsUtcToLocal(dateStr, timeStr)` converts the UTC instant to the browser's local date+time via `Date.UTC(...)` + local getters; `importICSText` now uses the converted local time and shifts the meeting's `date` if the conversion crosses midnight (dedup `key`/`icsKey` still use the original UTC date, so re-import dedup is unaffected).
- **Timeline view "ITEMS" label column removed** — the Gantt/Timeline view had item titles rendered in three places: the persistent left sidebar (`#item-list`), a frozen 220px "ITEMS" label column (`.gantt-labels`/`#gantt-label-rows`), and inline inside each `.gantt-bar`. Removed the `.gantt-labels` column entirely (HTML, CSS, the `gantt-labels-scroll` ↔ `gantt-scroll` vertical scroll-sync IIFE, and the label-row rendering in `renderTimeline()`) — the sidebar already provides the title+date list with click-to-select, and `.gantt-bar`/`.gantt-milestone` already get a `.selected` highlight independent of the label column. `.gantt-scroll` (flex:1) now fills the full width.
- **Meeting Hub time picker redone** — `#dt-time` was a native `<input type="time" step="1800">` (locale AM/PM, 1-min spinner granularity). Replaced with a `<select>` populated by `meetingTimeOptions()`: 24h `HH:MM` values every 15 min from `06:00` to `22:00` (mirrors the Schedule week-grid's `WG_START_MIN`/`WG_END_MIN` range), plus a `— no time —` empty option. If a meeting's stored `time` doesn't fall on the 15-min grid (e.g. an odd ICS-imported time), an extra `<option>` preserves and selects that exact value so it isn't silently changed.

**Key decisions:**
- **UTC→local conversion shifts the date but keeps dedup keyed on the original UTC date** — `existingKeys`/`icsKey` are computed from `expandEventOccurrences`'s UTC-based `dateStr` *before* the local conversion, so re-importing the same ICS file still dedups correctly even though the displayed `m.date` may differ by ±1 day from that key.
- **`;TZID=` (non-`Z`) ICS timestamps are left as-is** — only `Z`-suffixed UTC timestamps get converted; events with an explicit `TZID` parameter are rare in the exports this app targets (Teams/Outlook default to UTC) and would need an IANA timezone table to convert correctly, which is out of scope.
- **Timeline dedup removes the column, not the inline bar label** — the frozen label column and the sidebar showed identical title lists; the inline bar label is the only one that's contextually useful while scanning the timeline (tells you what a bar is without looking away), so it stays.
- **Meeting time picker is a plain `<select>`, not a custom popup** — matches the existing `.type-select`/`.project-select` pattern already in the same toolbar row, needs no new CSS/JS widget, and browsers' native select search-by-typed-text still works for quick navigation.

**Follow-up — Meeting Hub `hub-highlight` listener ✓ Done:** clicking a meeting pill/block in `schedule.html` sends `hub-navigate` → `index.html` opens `meetings-hub.html` and posts `hub-highlight` with the `itemId`, but `meetings-hub.html` had no listener for it, so the first meeting in the list stayed selected regardless of which one was clicked. Added the same `hub-highlight` → `openMeeting(id)` pattern already used by `decision-hub.html`.

**Files:** `meetings-hub.html`, `schedule.html`, `CLAUDE.md`

---

### ~~Priority 49 — Project Hub: "Maintenance" project status~~ ✓ Done `[group: project-ux]`
Added `maintenance` as a project status, alongside `planning`/`active`/`onhold`/`done`. Previously only existed as an option in the new-project modal (`#proj-status`) — the existing-project Settings tab dropdown (`#ps-status`) was missing it, so projects already marked Maintenance couldn't be changed back via Settings and the status wasn't selectable for existing projects at all.

- `.s-maintenance` badge CSS added (uses `--node-purple`/`--border-purple`, already defined in all 3 themes).
- `statusClass()`/`statusLabel()` map `maintenance` → `'s-maintenance'` / `'Maintenance'`.
- `<option value="maintenance">Maintenance</option>` added to both `#proj-status` (new project modal) and `#ps-status` (Settings tab), positioned between "On Hold" and "Done".
- Overview filter chips gained a "Maintenance" chip; sort-by-status `ord` map gained `maintenance: 3` (between `onhold` and `done`, which shifted to `4`).

**Key decisions:**
- **`--node-purple`/`--border-purple` for the badge** — both tokens already exist in dark/light/ink themes, satisfying the "no new hex values" rule without adding new tokens.
- **`tool-portfolio.html`'s project-status color map (`statusColor`) was left unchanged** — `maintenance` falls through its `|| 'var(--text3)'` default, the same as `done` already does; not worth a special color for a small inline checkbox-list label.
- **Dashboard "active projects" filters (`index.html`) were left unchanged** — they already use `status !== 'done' && status !== 'archived'`, so `maintenance` projects correctly count as active/ongoing without any edit.

**Files:** `project-hub.html`, `CLAUDE.md`
### ~~Priority 49 — Declutter: retire Scrum Board into Frameworks~~ ✓ Done `[group: tool-consolidation]`
Scrum Board removed from the sidebar (solo/strategy work doesn't run sprints — it was unused) and moved into `frameworks-hub.html` as a third tab alongside Blocked Depth and V-Model. Frameworks is now the explicit home for parked/experimental method tools.

**Key decisions:**
- **Move into Frameworks, don't delete** — keeps `scrum-hub.html` + `scrum-hub-v1` data intact and the tool reachable, just out of the main nav. *Why:* may be revisited; deletion is irreversible and the file is cheap to keep. *Alternative rejected:* delete the file (loses data and the option to return). *Confidence:* high.
- **Nested iframe, lazy-loaded on first tab open** — *Why:* Scrum is a full tool, not an inline panel like Blocked Depth/V-Model; an iframe avoids re-implementing it, and lazy-load avoids loading Scrum every time Frameworks opens. *Tradeoff:* cross-tool links from inside the nested Scrum won't reach the shell (2-level nesting) — acceptable for a parked experiment.

**Files:** `index.html` (removed APPS entry), `frameworks-hub.html` (Scrum tab + panel + lazy-load), `CLAUDE.md`

---

### ~~Priority 50 — Delete War Room + Scrum Board~~ ✓ Done `[group: declutter]`
Removed two tools the user confirmed they don't use. This is the **follow-through on Priority 49's reasoning** — P49 retired Scrum from the sidebar but kept it parked "in case it's revisited"; one month of non-use (and the same logic now applied to War Room) converted "park it" into "delete it." The 🎯 "Today's Focus" picker — which only ever fed War Room — went with it.

**What was removed:**
- **War Room** (lived entirely in `index.html`): CSS (`#war-room` + all `.wr-*`, ~192 lines), the `⚔` session-bar button, the `W`/`Esc` keyboard handlers, the whole JS module (`toggleWarRoom`, `_buildWarRoom`, `_wr*` helpers, `_wrTodayWebGraph`, AI Smart Priorities briefing — ~414 lines), and the 6-panel HTML overlay (~49 lines). Plus the dependent **🎯 Today's Focus picker** in `project-hub.html` (button, `toggleWarRoomFocus`/`buildWarroomFocusSet`, `.warroom` CSS) and the "Today's Focus" section in `index.html`'s `buildTodayView()`.
- **Scrum Board**: deleted `scrum-hub.html`; removed the Frameworks tab/panel/lazy-load (`frameworks-hub.html`); the `add_backlog_item` AI action + system-prompt line + context digest (`index.html`, `hub-ai.js`); the graph node/color/label/resolver entries (`graph-hub.html`); the Cmd+K resolver + search entry (`hub-links.js`, `hub-search.js`); the starter seed (`hub-starter-data.js`); the tool card + workflow step + framework `tools:` references (`help-hub.html`); and doc rows (`README.md`).

**Key decisions:**
- **Decision:** Delete both tools outright rather than retire-into-Frameworks again. **Why:** P49 already proved "retire but keep" just produces dead weight nobody returns to; the user explicitly confirmed non-use of both. **Alternative rejected:** another sidebar-hide (P49's approach) — it leaves the maintenance + cognitive cost without the upside. **Confidence:** high.
- **Decision:** Do NOT purge `scrum-hub-v1` / `hub-warroom-v1` from localStorage; keep both in the Full Backup + MCP-sync key lists. **Why:** code deletion is reversible via git, but silently dropping a user's historical data from backups is not — preserving the keys keeps any existing data recoverable while the tools are gone. **Alternative rejected:** strip the keys everywhere for a "clean" removal — fails the safety principle of never destroying data the user didn't ask to delete. **Confidence:** high. **Revisit when:** the user explicitly asks to wipe the orphaned data.
- **Decision:** Keep the abstract Scrum / Kanban / MoSCoW / Agile-Retrospectives **framework reference entries** in `help-hub.html`, only repointing their `tools:` lists off the deleted Scrum Board. **Why:** they're methodology education, valid independent of whether a Scrum *tool* ships. **Alternative rejected:** delete the framework entries too — loses reference value for no benefit. **Confidence:** med.
- **Lesson for future tool-building:** both deleted tools were team/sprint-shaped (War Room "glanceable command center", Scrum sprints) in what is actually a **solo strategy/thinking app**. The recurring failure mode is building for an imagined team cadence rather than the single user's real workflow. Weight new-tool proposals against *"would the solo user open this weekly?"* before building. Focus Timer was kept precisely because it passes that test (it's load-bearing for Project Hub time badges, Weekly Review, and AI Energy Insights).

**Files:** `index.html`, `project-hub.html`, `frameworks-hub.html`, `graph-hub.html`, `help-hub.html`, `hub-ai.js`, `hub-links.js`, `hub-search.js`, `hub-starter-data.js`, `README.md`, `CLAUDE.md` · **Deleted:** `scrum-hub.html`

---

### ~~Priority 51 — Resurface loop + Decision calibration~~ ✓ Done `[group: decision-loop]`
Two paired features built together because they share the revisit-date plumbing. Origin: a vault-audit observation — **Thinking Hub is all *capture*, almost no *resurface*.** Every tool is a write surface; nothing brings the past back. The esen-vault roadmap independently flagged the same disease from the other side (decisions never calibrated, ~44/45 missing confidence, orphaned drafts, learnings logged but never revisited). The fix is the Readwise/Anki bet: capture is worthless until something resurfaces it at the right moment.

**Phase B — Decision Hub canonical-schema parity + calibration (`decision-hub.html`):**
- Decision object gained `alternative`, `revisitWhen` (condition text), `revisitDate` (optional date — drives resurfacing), `outcome` `{result, note, scoredAt}`, and `createdAt` (new decisions). All graceful for existing records.
- Log "More fields" collapse now has *Alternative considered*, a *Revisit when* row (condition + date), and an *Outcome* block (held / partly / didn't / too-early + note) that flags "↻ revisit due" when the date has passed. This completes the canonical **Decision / Why / Alternative / Revisit-when / Confidence** schema the vault uses.
- `⚖ Calibration` topbar button → modal: hit-rate per confidence band (held=1, partly=½, didn't=0), an overconfidence read ("high-confidence calls hold ~half the time → widen options"), and a count of decisions past their revisit date waiting to be scored. Makes the never-run monthly calibration ritual trivial.
- Sidebar nav-items show a `↻` when a decision's revisit date has passed and it's unscored.

**Phase A — Resurface widget (`index.html`):**
- New `↻ Resurface` card at the top of the **Today** dashboard (the default landing), pulling three high-signal sources via `buildResurfaceItems()`: (1) decisions due for revisit (`revisitDate ≤ today`, no outcome) — the keystone bridge to Phase B; (2) stale assumptions in "testing" untouched 14+ days; (3) on-this-day learning — a finished Learning item's `keyInsight`/first highlight from 30/90/180/365 days ago (±3d).
- Each row opens the item (`hub-highlight` via `_pendingHighlight` + `openApp`); a `✕` dismisses it for 30 days via new `hub-resurface-v1` store (`{ dismissed: { key: ISO } }`). Recording a decision's Outcome removes it from the queue → the loop closes.

**Key decisions:**
- **Decision:** Build #1 (resurface) + #2 (calibration) as one group. **Why:** both hinge on `revisitDate` — the resurface card's #1 source *is* the calibration trigger; splitting them would build the same date-plumbing twice and ship a resurface card with nothing to surface. **Alternative rejected:** ship calibration first, resurface later — leaves Phase B's revisit dates with no surfacing, so users would never notice a decision came due. **Confidence:** high.
- **Decision:** Put the Resurface card on the **Today** view, not the Overview status grid. **Why:** Today is the default landing and a daily ritual surface; resurfacing is a daily habit (Readwise's whole model). Overview is opt-in. **Alternative rejected:** the status-widget grid (original plan) — lower visibility, profile-filtered. **Confidence:** med. **Revisit when:** if Today gets too crowded, demote to a collapsible strip.
- **Decision:** `hub-resurface-v1` is ephemeral — excluded from Full Backup + MCP sync (like `tutorial-seen-v1`). **Why:** it's just dismiss-timing state that regenerates naturally; backing it up would resurrect stale dismissals on restore. **Confidence:** high.
- **Decision:** Calibration weights partly=½ and *excludes* "too-early" from the denominator. **Why:** a not-yet-resolved decision shouldn't count against (or for) calibration; only resolved outcomes measure whether confidence was right. **Confidence:** med.
- **Why this passes the solo test ([[build-for-solo-not-team]]):** resurfacing past insights and scoring your own past calls are pure solo-metacognition rituals — the opposite of the team-cadence tools deleted in P50. They make the *existing* write-only tools (Decision Hub, Learning Log, Assumptions) pay off instead of adding a new surface.

**Files:** `decision-hub.html`, `index.html`, `CLAUDE.md`

---

### ~~Priority 52 — New tool: Argument Hub (Pyramid Principle)~~ ✓ Done `[group: new-tools-solo]`
A structured-argument builder grounded in Barbara Minto's *The Pyramid Principle* — chosen by the user *while reading the book*, and justified by real recurring uses (the dormant Publishing pipeline of orphaned LinkedIn drafts, SBS management asks currently written as ad-hoc decks, and decision rationales). Fills a genuine gap: Thinking Hub had **no writing/structuring surface** at all.

**What it does (`argument-hub.html`, storage `argument-hub-v1`):**
- **SCQA introduction** — Situation / Complication / Question fields with inline guidance; the *Answer* is explicitly the governing thought (Minto's intro-as-story leading the reader to the question).
- **Governing thought** — the single apex assertion; everything below supports it.
- **Recursive supporting pyramid** — each grouping node carries a **logic type** (Grouping=inductive / Argument=deductive) and an **ordering principle** (time / structure / degree). Inline editing (text edits don't re-render → focus preserved; structural ops do).
- **Live structure checks** — only the Minto rules that are *truly* checkable: SCQA complete; governing thought stated; **no single-child groups** ("a point can't have one sub-point"); ordering set on each group; >5-per-group breadth nudge; plus a non-automatable "does each box *summarise* the ones below (insight, not topic)?" prompt.
- **Markdown export** in document order (intro → answer → points top-down) — copy or download `.md`, drops into a post/memo/decision.
- **"Load worked example"** (a complete Minto-style argument) so the method is obvious on first open.

**Wiring:** APPS entry (Strategy & Decisions group, icon `△`); `dx`/Strategy profile; backup + MCP-sync + EXPORT_KEY_LABELS + APP_FILE_STORAGE_KEYS; Cmd+K resolver (`hub-links.js`) + label + `hub-search.js` TOOLS; `hub-highlight` listener; help-hub tool card + three framework reference entries (Pyramid-Principle, SCQA, MECE under Knowledge & Learning).

**Key decisions:**
- **Decision:** Build a *new tool*, not a panel inside Decision Hub. **Why:** structuring a persuasive case is a distinct activity from logging a decision (Decision Hub records *what* you chose; Argument Hub structures *how you make the case*); they're complementary and would crowd each other. **Alternative rejected:** a "structure" tab in Decision Hub — overloads an already 4-tab tool. **Confidence:** med.
- **Decision:** Only automate checks that are genuinely verifiable (single-child groups, missing ordering, breadth), and make MECE/summary *prompts* rather than fake validations. **Why:** MECE ("no overlaps, no gaps") and "does this summarise?" are semantic judgments a heuristic can't honestly verify; a false ✓ would be worse than a prompt. **Confidence:** high.
- **Decision:** Model the governing thought as the tree *root node* (`root.text`), with `root.logic`/`root.order` describing the key line. **Why:** makes the pyramid uniformly recursive (apex and every sub-group share one node shape and one render fn) instead of special-casing the top level. **Confidence:** high.
- **Why this passes the solo test ([[build-for-solo-not-team]]):** drafting an argument is solo work, and it serves the user's own real outputs (posts, management asks, decision write-ups). Unlike the deleted War Room/Scrum, it isn't team-cadence-shaped — and the user pull-requested it themselves while reading the source book, the strongest possible "would the solo user open this weekly?" signal.

**Files:** `argument-hub.html` (new), `index.html`, `hub-links.js`, `hub-search.js`, `help-hub.html`, `CLAUDE.md`

---

### ~~Priority 53 — Rename "Profile" → "Mode", and a real Profile (identity) page~~ ✓ Done `[group: profile]`
Two-phase job triggered by a naming-correctness observation from the user: the app's "Profile" strip (Everything / Strategy / Project / Core) is **not** a profile — it's a tool-filter — and the conventional meaning of "Profile" (user identity) was the more correct claim. So we fixed the misnomer first, then built the real thing.

**Phase 0 — rename the tool-filter `Profile → Mode` (`index.html` only):**
- `PROFILES → MODES`, `_activeProfile → _activeMode`, `buildProfileStrip → buildModeStrip`, `.profile-chip/.profile-strip → .mode-chip/.mode-strip`, `selectWelcomeProfile → selectWelcomeMode`, `_welcomeProfile → _welcomeMode`, `data-profile → data-mode`, the welcome-modal "role cards" copy, and the onboarding string.
- **Backward-compatible storage migration:** the session field moved `profile → mode`, but `loadSession()` reads `mode ?? profile ?? 'everything'` and `saveSession` writes `mode`, so any existing user's saved selection survives untouched. Verified: a seeded legacy `{profile:'dx'}` resolved to Strategy mode; clicking a chip wrote the new `mode` field; filtering correct across all modes (Project=10, Everything=21, Core=8 tools).
- Done with **literal `.Replace()`** (never regex `-replace`, per the file-safety rule) for the unique identifiers, then hand-fixed the bare-`profile` stragglers (session field, two local vars, comments, onboarding copy).

**Phase 1 — Profile page, folded into Achievements (`achievements-hub.html`):**
- The Achievements hero already had an avatar + username + level (a GitHub-profile-shaped surface). Added an identity layer on top: **name, role, and "this is me"** (a dropdown of People Hub members), edited via an **"✎ Edit profile"** modal.
- Identity persists in **`hub-settings-v1.profile = { name, role, selfMemberId }`** (backed up + synced). The hero reads it with a fallback chain `profile.name → selfMember.name → sessionName → 'Thinking Hub'`; avatar tints to the linked member's color.
- **`selfMemberId` stays canonical in `hub-session-v1`** (where People Hub's "Me View" and the home "My Work" widget already read it) — the Profile page writes *both* session (for those readers) and `settings.profile.selfMemberId` (for backup). A `_healSelfMemberId()` on load restores session from settings if a backup-restore wiped the ephemeral session. Verified end-to-end incl. the restore case.

**Key decisions:**
- **Decision:** Rename the tool-filter to **Mode**, not Workspace/Layout/View. **Why:** "Mode" accurately names a *working state you switch into* (which is what filtering tools by context does); "Layout" implies spatial rearrangement that doesn't happen, "View" collides with the dashboard views, "Role" collides with People Hub member roles, "Workspace" was the user's second choice but they picked Mode. **Confidence:** high.
- **Decision:** Fix the misnomer *before* building Profile, rather than calling the new page "Me" to dodge the collision. **Why:** the user's point — incumbency isn't correctness; if the existing usage is wrong, free the right word for the right meaning. **Confidence:** high.
- **Decision:** Fold Profile into Achievements rather than a new tool or the ⚙️ modal. **Why:** the achievements heatmap already reads like a GitHub contribution graph, so identity-on-top is the natural GitHub-profile pattern; a new tool fails the solo "don't add surfaces" test ([[build-for-solo-not-team]]). **Alternative rejected:** moving *all* settings (backup, cloud, API keys) there too — that's utility plumbing, not identity; it would clutter a personal page. Those stay in the ⚙️ modal. **Confidence:** high.
- **Decision:** Keep `selfMemberId` canonical in `hub-session-v1` and dual-write to settings, rather than moving it wholesale. **Why:** avoids touching every existing reader (People Hub, My Work widget) while still surviving backup via the settings mirror + self-heal. **Confidence:** med.

**Phase 2 — relabel the tool `Achievements → Profile`** (user chose "Profile"): updated the sidebar label + icon (`🏅 → 👤`) and `desc` in `index.html` APPS, the `help-hub.html` tool card (label/icon/whenToUse/features) + the Systems-Thinking framework `tools:` list, the `<title>` in `achievements-hub.html`, the Project Hub detail-panel button title, and `README.md`. The id (`achievements-hub`), filename, and all internal code (`_allAchievements`, `hub-activity-v1`, etc.) stay unchanged for stability — only user-facing strings moved.

**Still open (minor):** People Hub also exposes a who-is-me setter (harmless — same canonical `selfMemberId` key, stays in sync); could later become a read-only link to Profile.

**Files:** `index.html`, `achievements-hub.html`, `help-hub.html`, `project-hub.html`, `README.md`, `CLAUDE.md`

---

### ~~Priority 54 — Profile/Achievements bug fixes + Link-modal scroll fix~~ ✓ Done `[group: bugfix]`
Two small bug-fix passes found via real use.

- **Sticky streak badges** (`achievements-hub.html`) — "Hub Fanatic" and "Week Warrior" (login-streak achievements) re-locked every time the streak broke, even after being earned once. `evaluate()` re-runs from live data on every load with no memory of past unlocks. Fix: on load, any achievement whose id is in `hub-activity-v1.seenAchievements` is forced to `unlocked: true` / `progress = total` regardless of what `evaluate()` returns — achievements are now permanent once earned.
- **Canvas Painter fix** (`achievements-hub.html`) — never unlocked because the evaluator read `canvas-v1.items`, but `canvas-hub.html` actually stores nodes under `canvas-v1.nodes`. Fixed the key.
- **Ink theme hero** (`achievements-hub.html`) — the hero/"Top badger" block had no `[data-theme="ink"]` overrides for its local `--_ach-*` vars, so it inherited the dark theme's near-black "night sky" palette on the paper-themed `ink` UI. Added an ink-appropriate palette (warm paper gradient, amber star tones, indigo heatmap tints) plus extended the existing light-theme `.ach-hero::before` / `.ach-edit-btn` overrides to also apply under `ink`.
- **Link-to-another-tool modal horizontal scroll** (`hub-links.js`) — the `.hl-tool-tabs` row (Schedule, Idea Swiper, ... Tool Portfolio) was technically `overflow-x: auto` but had no usable scroll affordance, so tabs past "Goal..." were unreachable. Added a visible custom scrollbar (themed via `rgba` overlay, not hardcoded against `theme.css` tokens since it's an overlay), a wheel→horizontal-scroll handler, and `scrollIntoView({inline:'nearest'})` when a tab is selected/activated.

**Files:** `achievements-hub.html`, `hub-links.js`, `CLAUDE.md`

---

### ~~Priority 55 — Project Hub: "Groupings" view (custom group ordering)~~ ✓ Done `[group: project-ux]`
Project cards can be tagged with a free-text `proj.group`, and the Overview groups cards under these labels — but group order was always alphabetical with no way to customize it. Added a dedicated **Groupings** view (Views sidebar, badge = number of named groups) showing one **compact row per group**: drag handle (`⠿`), color accent dot, group name, and a stats line (project count, open tasks, avg progress %, and avg goal % if any project in the group has goals). A trailing non-draggable "Ungrouped" row appears if any projects have no group. Dragging rows reorders `state.groupOrder` (persisted to `project-hub-v1`), and the Overview's group order now reads from the same `groupOrder` via a shared `getGroupOrder(names)` helper (known groups in saved order, any newly-discovered groups appended alphabetically — no migration needed). Empty state shown when no projects have a group set.

**Key decisions:**
- **Decision:** Compact one-row-per-group layout (not draggable Overview section headers). **Why:** the user pointed out that with 5+ projects per group, Overview group sections already fill the screen — dragging a header far enough to reorder against another group would require scrolling while dragging. A dedicated view where every group fits in a few lines keeps all drop targets visible at once. **Alternative rejected:** making Overview's existing group headers draggable in place — same ordering data, but unusable once groups have any real size. **Confidence:** high.
- **Decision:** Single shared `getGroupOrder(names)` helper feeding both the new Groupings view and Overview's group rendering, with graceful alphabetical fallback for groups not yet in `state.groupOrder`. **Why:** one ordering source avoids drift between the two views and needs no backfill/migration — any project's group that isn't yet in `groupOrder` just sorts to the end alphabetically until the user drags it. **Confidence:** high.
- **Decision:** "avg goal %" only shown when at least one project in the group has goals; "avg progress %" always shown (based on task completion). **Why:** most groups won't have OKR-style goals set, so an always-present "avg goal 0%" would be noise; task-based progress is universal. **Confidence:** med.

**Files:** `project-hub.html`, `CLAUDE.md`

---

### ~~Priority 56 — Dependency Graph: make Projects linkable, not just Tasks~~ ✓ Done `[group: graph-links]`
Cross-tool links to Project Hub previously only resolved to individual **tasks**, but some dependencies genuinely belong at the project level (a whole project blocks/relates to a decision, risk, etc.) or relate to multiple tasks at once. Rather than replacing task-linking, projects are now a parallel linkable item type — both remain available.

- **`hub-links.js`** — `resolveItems('project-hub')` now also returns one entry per project (`{id: p.id, label: p.name, subtitle: 'Project'}`) ahead of that project's tasks, so any tool's "Link to another tool" picker can target a project itself, distinguished from tasks by the "Project" subtitle.
- **`graph-hub.html`** — `fetchNodeMeta('project-hub', itemId)` now falls back to a project lookup (`Type: Project`, `Status`, `Open tasks`) when `itemId` doesn't match any task. The "+ New Link" modal's existing Projects/Tasks toggle already produced project-id links pointing at the project's auto-loaded parent node — only the node-panel metadata was missing.
- **`project-hub.html`** — the project detail panel header gained a `🔗` link button (`HubLinks.openModal('project-hub', proj.id, proj.name)`) and a link-count badge below the title (`HubLinks.showLinksPopover(...)`), mirroring the existing per-task link button/badge. Also added a `window.__hl_onLinkChange` hook (chained, like `canvas-hub.html`'s) so both the new project badge and the existing task badges refresh immediately after creating a link, instead of waiting for the next unrelated re-render.

**Key decisions:**
- **Decision:** Add projects as an additional linkable type, don't replace task-linking. **Why:** task-level links still carry precise "this specific task is blocked by X" info (feeds Blocked Depth's cascade view); project-level links cover the cases where the dependency isn't about one task. Users pick the right altitude per link. **Confidence:** high.
- **Decision:** No ID prefixing (e.g. `proj:<id>`) to disambiguate project vs. task link endpoints — project and task ids share the same `itemId` namespace. **Why:** `graph-hub.html`'s existing "+ New Link" Projects/Tasks toggle already created project-id links this way (itemId = raw project id, same format as `uid()` task ids), and `project-hub.html`'s `hub-highlight` listener already tries task-id-then-project-id. Introducing a prefix now would create two incompatible link formats for the same tool. Collision risk between a 7-char base36 task id and project id is negligible for a personal app. **Confidence:** high.

**Follow-up — linked tasks auto-host to their project ✓ Done:** with both tasks and projects now appearing as graph nodes, a linked task floated with no visual tie to its project — unlike decisions/risks/goals/meetings/stakeholders, which all get an auto dashed edge to their project via `projectId`. `buildGraph()`'s manual-link overlay now builds a `taskProjectMap` (task id → parent project id) from `project-hub-v1`, and for any linked task adds the same dashed "hosted by" auto-edge to its parent project node (deduped via `taskHostEdgeAdded`, only when the project node already exists — i.e. Auto Links is on). No new nodes — just one edge per linked task, keeping the project hierarchy visible without crowding.

**Files:** `hub-links.js`, `graph-hub.html`, `project-hub.html`, `CLAUDE.md`

---

### Priority 57 — Tags Hub: centralized tag/topic registry (Group 1 of 3) `[group: tags-hub]`
Tags exist scattered across ~5 tools (Learning Log, Reflection Board, KMQT Board, Meeting Hub, Decision Hub) with no shared registry — duplicates like "BIM" / "bim" / "Bim" accumulate and nothing lets a tag stand alone as a "topic" (e.g. for future Dependency Graph topic nodes). Group 1 builds the foundation: a shared registry module + management UI.

- **`hub-tags.js`** (new) — `HubTags` singleton, storage `hub-tags-v1` (`{tags:[{name, createdAt}]}`). `TAG_SOURCES` is a uniform `{id, label, storageKey, collect(data) → [{get(), set(arr)}]}` list covering all 5 tag locations — including `decision-hub-v1`'s comma-separated-string tags via a `get`/`set` adapter that splits/joins, so `scanUsage()` and `rename()` treat array-tags and CSV-tags identically. `scanUsage()` returns per-tag usage counts + per-source breakdown (case-insensitive grouping); `rename(old, new)` rewrites every matching tag across all sources (deduping on merge) and updates the registry; `ensure()`/`findCanonical()`/`removeFromRegistry()` manage standalone "topic" entries; `attachAutocomplete()` wires a `<datalist>` from registry + live usage.
- **`tags-hub.html`** (new) — lists every tag (registry + in-use, including zero-use "topics") with usage counts and per-tool source chips; inline rename-with-merge (✎), delete-from-registry (✕), add new topic-only tags, search filter. `hub-highlight` listener flashes the matching row.
- **Wiring** — APPS entry (Tools & Focus group, 🏷, `dx`/Strategy mode), `hub-links.js` `TOOL_NAMES` + `resolveItems('tags-hub')` (reads `hub-tags-v1` directly via `HubStorage`, no `hub-tags.js` dependency needed in other tools), `hub-search.js` `TOOLS` array (Cmd+K), `EXPORT_KEY_LABELS`/`APP_FILE_STORAGE_KEYS`/`SCOPE_KEYS.full`/`MCP_SYNC_KEYS` in `index.html`.

**Bug found + fixed while verifying Cmd+K:** `hub-search.js` declared `const HubSearch = (() => {...})()` instead of `window.HubSearch = ...`. Top-level `const`/`let` in a non-module `<script>` does NOT become a `window` property, so `hub-bootstrap.js`'s `if (window.HubSearch) HubSearch.init()` was always false — **the Cmd+K overlay was never injected and the shortcut never worked, for any tool, since Priority 16/37**. One-line fix (`window.HubSearch = ...`); verified end-to-end with Playwright (overlay opens, "BIM" tag found under "🏷 Tags" group, click navigates to Tags Hub and flashes the row).

**Key decisions:**
- **Decision:** Unify array-tags (most tools) and CSV-string-tags (`decision-hub-v1`) behind a `{get(), set(arr)}` accessor per `TAG_SOURCES` entry. **Why:** lets `scanUsage`/`rename` be written once with no per-source special-casing. **Confidence:** high.
- **Decision:** `resolveItems('tags-hub')` reads `hub-tags-v1` directly via `HubStorage`, not through `HubTags`. **Why:** keeps the cross-tool link/search picker working in any tool without forcing `hub-tags.js` as a new dependency everywhere — same pattern `hub-links.js` already uses for every other tool's storage key. **Confidence:** high.
- **Decision:** `rename()` handles both pure renames and merges in one function (dedupes if the target name already exists on an item). **Why:** from the UI these are the same user action ("change this tag's name to X") — splitting them would need the UI to predict which case applies. **Confidence:** high.

**Files:** `hub-tags.js` (new), `tags-hub.html` (new), `hub-links.js`, `hub-search.js`, `index.html`, `CLAUDE.md`

---

### ~~Priority 57 follow-up — Group 2: retrofit existing tag inputs~~ ✓ Done `[group: tags-hub]`
Group 1 built the registry; Group 2 wires it into the tag-entry UIs that already existed so new tags get canonical casing + autocomplete suggestions automatically.

- **`learning-hub.html`** — loads `hub-tags.js`; `renderDetail()` calls `HubTags.attachAutocomplete(#tag-input)`; `handleTagKey()` runs the typed tag through `HubTags.ensure()` before adding it to `item.tags`.
- **`decision-hub.html`** — loads `hub-tags.js`; new `normalizeTags(raw)` helper splits the CSV `#i-tags` value, runs each part through `HubTags.ensure()`, dedupes case-insensitively, and rejoins — called from `saveCurrent()`. `renderContent()`'s Log tab attaches `HubTags.attachAutocomplete(#i-tags)`.
- **`kmqt-board.html`** — loads `hub-tags.js`; `openEdit()` attaches autocomplete to `#edit-tags`; `saveEdit()` runs each parsed tag through `HubTags.ensure()` with the same dedup pattern before assigning `item.tags`.
- **`hub-tags.js` — `findCanonical()` enhanced**: previously only matched against registry entries; now also falls back to any tag already in use (`scanUsage()`) with a matching lowercase name. Fixes a duplicate-casing bug where typing `"bim"` when `"BIM"` was already used somewhere (but not yet in the registry) would register `"bim"` as a second, separate tag instead of normalizing to the existing `"BIM"`.

**Verified** (Playwright, local static server): all three tools — typing a lowercase/duplicate variant of an existing tag normalizes to the canonical casing, dedupes, registers in `hub-tags-v1`, and the input gets a working `<datalist>` (`list="..."` attribute populated with registry + in-use tag names). No console errors in any of the three tools.

**Key decisions:**
- **Decision:** Skip `reflection-hub.html` and `meetings-hub.html` — no retrofit. **Why:** neither tool has an actual tag-*input* UI to retrofit; reflection-hub's tags are display/copy-only and meetings-hub never sets a `tags` field anywhere in its UI. Adding new tag-entry UI to either tool would be a feature addition beyond Group 2's retrofit scope. **Alternative rejected:** build new tag-input UI for both — out of scope, not requested, and not addressing an existing pain point. **Confidence:** high. **Revisit when:** either tool gains a tag-entry field for other reasons — retrofit it then.
- **Decision:** `findCanonical()` now checks live usage (`scanUsage()`) in addition to the registry. **Why:** the registry only contains tags explicitly `ensure()`'d or added as topics; many tags already exist on items from before Tags Hub existed and were never registered. Without this fallback, `ensure("bim")` when `"BIM"` is already used (but unregistered) would create a second `"bim"` registry entry instead of normalizing to the existing casing. **Confidence:** high.

**Files:** `hub-tags.js`, `learning-hub.html`, `decision-hub.html`, `kmqt-board.html`, `CLAUDE.md`

---

### ~~Priority 57 follow-up — Group 3: Dependency Graph Tag nodes~~ ✓ Done `[group: tags-hub]`
Final Tags Hub group — every tag from the central registry now appears as a node in `graph-hub.html`, linkable like any other tool via the existing "+ New Link" modal.

- **`graph-hub.html`** loads `hub-tags.js`. `loadAutoNodes()` now creates one `tags-hub::<name>` node per `HubTags.scanUsage()` entry (registry tags including zero-use "topics", plus any tag already in use anywhere but not yet registered) — built *before* the per-tool sections so item nodes can reference them. New `addTagEdges(itemId, tags)` adds a dotted (`[2,3]`) auto-edge from a node to each of its tag nodes, titled `tagged: <name>`; wired into the three auto-node sections whose source tools are also `TAG_SOURCES` and already have graph nodes — decisions (`d.tags` CSV split), meetings (`m.tags` array), learning items (`item.tags` array). `addAutoEdge()` gained an optional 4th `dashStyle` param (defaults to the existing `[5,5]` "hosted by"/"belongs to" dash) so tag edges get a visually distinct dotted style.
- **`TOOL_LABELS`/`TOOL_COLORS_DARK`/`TOOL_COLORS_LIGHT`** gained a `tags-hub` entry — label "Tags", colors reuse the existing `--node-gray`/`--border-gray` token hex values (`#2a2a30`/`#444` dark, `#e4e4ea`/`#8888a0` light) since gray was the only one of the 6 node-color tokens not yet claimed by another tool, and it suits tags' role as neutral cross-cutting connectors.
- **`fetchNodeMeta()`** gained a `tags-hub` case showing "Used in: N item(s)" + "Sources: ..." (or "— not yet used —" for zero-use topics) via `HubTags.scanUsage()`.
- Subscribed to `hub-tags-v1` so the graph rebuilds live when tags are renamed/added/removed via Tags Hub.
- **`hub-links.js`** `resolveItems('tags-hub')` subtitle changed `'Topic'` → `'Tag'` (the user flagged that introducing "Topic"/"Theme" terminology in the graph would drift from the "Tags" name used everywhere else — Tags Hub, sidebar, Cmd+K). Also enhanced: when `HubTags` is loaded (now true in `graph-hub.html`), `resolveItems('tags-hub')` returns `HubTags.scanUsage()` results (registry + any in-use-but-unregistered tags) instead of registry-only — otherwise an in-use tag like "Shop drawing" would render as a graph node (via `scanUsage()`) but be unselectable in the "+ New Link" picker and fail to preselect via right-click "Add link from here". Tools without `hub-tags.js` loaded keep the old registry-only fallback.

**Verified** (Playwright): seeded `hub-tags-v1` (BIM + zero-use "unused-topic"), a decision with CSV tags "BIM, Shop drawing", a meeting tagged "Shop drawing", a learning item tagged "BIM". After load, `nodesMap` contained `tags-hub::BIM`, `tags-hub::Shop drawing` (in-use but unregistered), and `tags-hub::unused-topic`, plus the three item nodes. `fetchNodeMeta('tags-hub','BIM')` → "Used in: 2 item(s)" / "Sources: Learning Log, Decision Hub"; `fetchNodeMeta('tags-hub','unused-topic')` → "— not yet used —". "+ New Link" modal lists "Tags" as a tool with all three tags selectable; right-click-style preselect of the unregistered "Shop drawing" tag correctly populates the picker. (vis-network itself couldn't render in the sandbox — CDN blocked — but all graph-data-layer logic, which is independent of vis, was verified directly.)

**Key decisions:**
- **Decision:** Only wire `addTagEdges` for decision-hub, meetings-hub, and learning-hub items. **Why:** these are the only `TAG_SOURCES` whose items already have auto-generated nodes in `loadAutoNodes()`; kmqt-board and reflection-hub items have no graph nodes at all (out of scope — would be a much larger addition of new node types). Tag *nodes* themselves still appear for every tag regardless of source, so kmqt/reflection tags are visible as standalone nodes, just without an edge back to their (non-existent) item node. **Alternative rejected:** add new auto-node types for kmqt/reflection items — substantial scope creep beyond "tags as graph nodes". **Confidence:** high. **Revisit when:** kmqt-board/reflection-hub items get auto-nodes in the graph for other reasons.
- **Decision:** Dotted (`[2,3]`) dash style for tag edges vs. the existing `[5,5]` dash for "belongs to project" edges. **Why:** both are auto-generated dashed edges but represent different relationships (hierarchy vs. categorization); a finer dot distinguishes them on hover/zoom without adding a legend entry or new color. **Confidence:** med.
- **Decision:** `resolveItems('tags-hub')` conditionally uses `HubTags.scanUsage()` when available, falling back to registry-only `hub-tags-v1.tags` otherwise — rather than always requiring `hub-tags.js`. **Why:** preserves Group 1's "no new dependency for every tool" decision for tools that don't need the richer view, while fixing the graph's specific need (in-use-but-unregistered tags must be link-targetable since they're already visible as nodes). **Confidence:** high.

**Files:** `graph-hub.html`, `hub-links.js`, `CLAUDE.md`

---

### ~~Priority 57 follow-up — Bugfix: Tags Hub "+ Add" did nothing~~ ✓ Done `[group: tags-hub]`
User report: "when I add a tag in Tags Hub, nothing happens. no list of tags or new tag etc." Root cause: `hub-tags.js`'s `decision-hub` `TAG_SOURCES` accessor assumed `d.tags` is always a CSV string (`(d.tags || '').split(',')`), but **six other tools push new `decision-hub-v1` entries with `tags: []` (an array literal)** — `capture-hub.html`, `journal-hub.html` (×2), `review-hub.html`, `meetings-hub.html` (×2), `log-hub.html`. The instant any such decision exists, `[].split` throws `TypeError` **uncaught** inside `scanUsage()`, which both `renderList()` and `addTopic()` (via `findCanonical`→`ensure`) call directly with no try/catch around `entry.get()` — so the whole script dies before `tag-list-wrap.innerHTML` is ever set (empty list) and before `addTopic()` reaches `renderList()`/`input.value = ''` (the "+ Add" click visibly does nothing).

**Fix:** `hub-tags.js`'s `decision-hub` accessor now normalizes on read — `Array.isArray(d.tags) ? d.tags.filter(Boolean) : (d.tags || '').split(',')...` — so both the legacy/buggy array shape and the canonical CSV-string shape work. `set()` is unchanged (`arr.join(', ')`), so any decision touched by `rename()`/`ensure()` self-heals to the canonical CSV string on its next mutation.

**Key decisions:**
- **Decision:** Fix in `hub-tags.js`'s accessor (normalize on read), not in the 6 call sites that push `tags: []`. **Why:** one defensive read-side fix covers all current and future callers that get this wrong, is forward-compatible, and self-heals affected decisions to CSV the next time `rename()`/`ensure()` touches them — touching 6 files for the same one-line change is more risk for no extra benefit. **Alternative rejected:** fix all 6 push-sites to use `tags: ''` — correct in principle but doesn't fix *existing* user data already saved with `tags: []`, which is the actual failure the user hit. **Confidence:** high.
- **Decision:** Did not add blanket try/catch around every `entry.get()` in `scanUsage()`/`rename()`. **Why:** the discovered bug is a specific, real, reproducible type mismatch with a precise fix; a blanket catch would silently swallow *other* future bugs in tag scanning with no signal. **Confidence:** med. **Revisit when:** another tag-source type-mismatch bug surfaces — consider a shared "always return an array" normalization helper at that point.

**Files:** `hub-tags.js`, `CLAUDE.md`

---

### ~~Priority 58 — Tool Portfolio: "Enabled Projects" list ordering~~ ✓ Done `[group: solo-quick]`
The "Enabled Projects" checklist in a tool's detail panel was listed in raw `project-hub-v1` storage order (effectively creation order). `_renderProjectLinksHTML()` now groups projects by `proj.group`, ordered per Project Hub's saved `groupOrder` (same order as its Groupings view, unseen groups appended alphabetically), with ungrouped projects last; projects are sorted alphabetically within each group. A small uppercase group-name heading is shown above each group's rows — only when more than one group exists (a single implicit "no groups" bucket renders as a flat alphabetical list, unchanged from before except for the new alphabetical sort).

**Files:** `tool-portfolio.html`, `CLAUDE.md`

---

### ~~Priority 59 — Tags Hub: alphabetical sort + filters~~ ✓ Done `[group: tags-hub]`
Tags Hub's list previously inherited `HubTags.scanUsage()`'s default order (usage count desc). Added a **Sort** chip group (A–Z / Most used, default A–Z) and a **Used in** chip group (All / one chip per `TAG_SOURCES` tool / Unused) above the tag list. Filtering and sorting are applied client-side over `scanUsage()`'s result in `load()`; the search box still narrows further within the active filter. The true "no tags exist anywhere" empty state is now checked against the *unfiltered* `scanUsage()` so an active filter with zero matches shows "No tags match this filter" instead of the onboarding empty-state.

**Key decisions:**
- **Decision:** Default sort changed to alphabetical (A–Z), not usage. **Why:** that was the explicit ask — usage-desc made the list reorder as counts changed, which is harder to scan when looking for a specific tag to rename/manage. **Confidence:** high.
- **Decision:** Filter/sort state is session-only (module-level vars, not persisted). **Why:** Tags Hub is a quick management screen, not a place users return to mid-task; persisting would add a new `localStorage` write path for a low-value convenience. **Confidence:** med.

**Files:** `tags-hub.html`, `CLAUDE.md`

---

### ~~Priority 60 — Tags Hub: layout space-efficiency pass~~ ✓ Done `[group: tags-hub]`
User-reported screenshot showed large empty left/right margins (`.content { max-width: 760px }`, centered) on the Tags Hub list, which doesn't need a narrow reading column. Widened `.content` to `max-width: 1100px` (full-width within that bound), kept `.intro` paragraph at `max-width: 760px` so the prose stays readable. Converted `.tag-list-head`/`.tag-row` from flex to a shared CSS grid (`grid-template-columns: 220px 90px 1fr auto`) so the name/count/source-chip/action columns align cleanly across rows at the wider width; `.tag-name-input` (rename mode) switched from `min-width: 140px` to `width: 100%` to fill its grid cell.

**Key decisions:**
- **Decision:** Split max-widths — `.content` at 1100px, `.intro` paragraph at 760px. **Why:** the tag list benefits from the extra horizontal room (more space for source chips before wrapping), but a 1100px-wide paragraph of body text would hurt readability. **Confidence:** high.

---

### ~~Priority 61 — Tags Hub: drop retired KMQT Board source + cascading tag delete~~ ✓ Done `[group: tags-hub]`
Two bug fixes from real use.

- **Stale "KMQT Board" source** — `hub-tags.js`'s `TAG_SOURCES` had a `kmqt-board` entry reading `kmqt_current_v2`, the pre-Reflection-Board tool's leftover localStorage. KMQT Board was retired long ago (its data is now only a one-time "Import KMQT" source inside Reflection Board, read directly via `HubStorage` — not through `HubTags`), but Tags Hub kept surfacing its old tags as a live "KMQT Board" source/filter chip even though Reflection Board itself was empty. Removed the `kmqt-board` entry entirely — its tags no longer appear in `scanUsage()`, the "Used in" filter, or the Dependency Graph's tag nodes. `kmqt_current_v2` itself is untouched, so "Import KMQT" in Reflection Board still works.
- **"Delete" did nothing for in-use tags** — `deleteTopic()` only ever called `HubTags.removeFromRegistry()`, which deletes the registry entry but leaves the tag on every item that has it. For a tag still in use, `scanUsage()` (which also includes any tag still attached to an item, registered or not) would still return it on the next render, so the row reappeared unchanged — looking like the click did nothing. New `HubTags.removeTag(name)` strips the tag (case-insensitive) from every item across all `TAG_SOURCES` *and* the registry, returning the affected-item count; `deleteTopic()` now calls this, with a confirm dialog and toast reflecting the cascading delete ("used on N items — delete it everywhere?").

**Key decisions:**
- **Decision:** Remove the `kmqt-board` `TAG_SOURCES` entry outright rather than special-casing it (e.g. hiding it only when Reflection Board is empty). **Why:** the tool is permanently retired and its data is a one-shot import source, not a live tag surface — there's no future state where treating `kmqt_current_v2` as an active `TAG_SOURCES` entry would be correct again. **Alternative rejected:** conditionally hide based on Reflection Board's contents — adds runtime branching for a source that should never have stayed registered post-retirement. **Confidence:** high.
- **Decision:** `removeTag()` cascades to *every* source unconditionally — no "remove from registry only" option remains. **Why:** that was the explicit ask ("no need to have orphaned tags in tools when the tag is deleted from Tag Hub"), and a registry-only removal is exactly the behavior that looked broken (tag reappears because it's still in use). **Confidence:** high.

**Files:** `hub-tags.js`, `tags-hub.html`, `CLAUDE.md`

**Files:** `tags-hub.html`, `CLAUDE.md`

---

### ~~Priority 62 — Schedule: remove manual import button + tab-specific sidebar~~ ✓ Done `[group: schedule-ux]`
Three improvements to `schedule.html` from user-reported issues.

- **Remove manual "↓ Import" button** — `syncFromProjectHub()` already runs automatically on `HubData.onChange()`, so the manual import button was redundant. Removed CSS (`.sch-import-btn`, `.sch-overlay`, `.sch-modal-*`, `.sch-import-*`, `.sch-btn-primary:disabled`), HTML (button + `#import-overlay` modal), and JS (`_pendingImport`, `openImportModal`, `closeImportModal`, `executeImport`, `updateImportBadge`).
- **Tab order changed to Calendar → Timeline → Projects** — Calendar is the most-used view, so it's now first. Default `activeView` changed from `'timeline'` to `'calendar'`.
- **Calendar not visible on first load** — `#view-timeline` was missing `class="view-hidden"` in HTML (so Timeline was visible on load); `#view-calendar` had `class="view-hidden"` (hidden). Fixed by swapping the classes. Init now calls `switchView(ui.activeView)` instead of `render()` so `view-hidden` classes and sidebar-filter section visibility are correctly set from the start.
- **Tab-specific sidebar content** — The sidebar showed a flat item list for all three tabs, misaligning with Timeline's fixed `ROW_H=44px` rows and providing no value on Calendar. Fix:
  - Removed `#item-list` and `#sidebar-footer` from the sidebar HTML; removed `renderSidebar()` call from `render()`; `.sch-filter` wrapped in `#sidebar-filter-section` (shown only when `view === 'timeline'`).
  - Added a frozen `.gantt-label-col` (196px) directly inside `#view-timeline`'s `.gantt-layout` flex container, with `.gantt-label-head` ("Item") and `#gantt-label-body`. `renderTimeline()` renders one `44px` `.gantt-label-row` per item (color dot + name), synchronized to `gantt-scroll`'s vertical scrollTop. Clicking a label row calls `selectAndEdit`.
  - Calendar and Projects tabs have a clean sidebar with no item list.

**Key decisions:**
- **Decision:** Add the label column *inside* `#view-timeline`'s `.gantt-layout`, not in the shared sidebar. **Why:** the gantt uses fixed `ROW_H=44px` rows — the only way to guarantee pixel-perfect alignment is to make the label column part of the same flex row as `.gantt-wrap`, using identical row heights and scroll-syncing via `scrollTop`. A sidebar-based list can't guarantee this since sidebar rows can wrap or have variable padding. **Alternative rejected:** keep sidebar list but enforce fixed height — too fragile; any font-size difference or browser zoom breaks alignment. **Confidence:** high.
- **Decision:** Filter chips remain in the sidebar (hidden on Calendar/Projects, shown on Timeline). **Why:** the filters (`#sidebar-filter-section`) are Timeline-specific (item type/status/project filters); hiding them on other tabs is cleaner than moving them into the toolbar. They share the sidebar's existing padding and width without a new layout region. **Confidence:** high.

**Files:** `schedule.html`, `CLAUDE.md`

---

### ~~Priority 63 — Project list sorted by group order across all tools~~ ✓ Done `[group: data-layer]`
Project selects/lists in 7 tools previously used raw `project-hub-v1` storage order (creation order). A single `HubData.getProjectsSorted()` function in `hub-data.js` now groups projects by `groupOrder` (Project Hub's saved drag order), sorts alphabetically within each group, and appends ungrouped projects last — identical to Project Hub's Groupings view. All 7 `getProjects()` call sites swapped to `getProjectsSorted()`.

**Key decisions:**
- **Decision:** Add `getProjectsSorted()` to `hub-data.js` alongside `getProjects()` rather than replacing it. **Why:** `getProjects()` is used by `hub-links.js` and `hub-search.js` for Cmd+K resolution where any stable order is acceptable, and `getProjectsSorted()` has slightly higher overhead (reads `groupOrder`). Keeping both lets callers opt in. **Confidence:** high.

**Files:** `hub-data.js`, `meetings-hub.html`, `goals-hub.html`, `risk-hub.html`, `stakeholder-hub.html`, `decision-hub.html`, `schedule.html`, `CLAUDE.md`

---

### ~~Roadmap Group B — Resurface Loop Expansion~~ ✓ Done `[group: resurface-expansion]`
Seven improvements extending the Resurface card and Today view to pull from more buried data sources.

- **B1 — Risks due for review** — `buildResurfaceItems()` now reads `risk-hub-v1` and surfaces open/mitigating risks where `reviewDate ≤ today`, up to 2 entries, dismissable for 30d. Dismiss key: `risk:<id>`.
- **B2 — Condition-only decision revisits** — Decisions with `revisitWhen` text but no `revisitDate` are surfaced at 30/60/90d cadence (±3d window) after `createdAt`. Dismiss key: `dec-cond:<id>:<days>`.
- **B3 — Liked/super ideas older than 30d** — `ideaswipe_history_v6` entries with `vote === 'like'|'super'` and age > 30d are surfaced (newest first, up to 2). Dismiss key: `idea:<ts>`.
- **B4 — This Week's Rocks card in Today view** — Reads `review-hub-v1[currentWeekKey].rocks` (up to 3 pinned tasks from the Weekly Review); renders as a "🪨 This Week's Rocks" stat-card in Today. Clicking each rock navigates to project-hub. Helper `_currentWeekKey()` added before `buildTodayView()`.
- **B5 — Overdue meeting action items** — Meeting Hub's "Add Action" modal gained an optional **Due date** `<input type="date">` field (saved as `a.dueDate`). `buildResurfaceItems()` surfaces actions where `dueDate ≤ today` and `!done`. Dismiss key: `action:<id>`.
- **B6 — Stale KRs** — `toggleKR()` and `updateKRProgress()` in `goals-hub.html` now stamp `kr.updatedAt` on every KR mutation. `buildResurfaceItems()` surfaces KRs (latest active quarter) where `updatedAt` exists and age ≥ 14d, linking to the parent objective. Dismiss key: `kr:<id>`.
- **B7 — Calibration nudge strip** — When ≥3 decisions are past `revisitDate` and unscored, a full-width amber strip appears at the top of the Today grid prompting "calibrate your calls", navigating to decision-hub on click. Rendered before the Resurface card.

**Key decisions:**
- **Decision:** B3 (ideas) surfaces all liked/super ideas >30d — not just those without a linked project — because `ideaswipe_history_v6` entries don't carry a `projectId` (the send-to-hub flow creates the task but doesn't back-mark the idea). **Why:** a resurfaced idea the user already actioned is still harmless (they dismiss it); an unsent idea that wasn't resurfaced is the actual loss. **Confidence:** high.
- **Decision:** B4 rocks card navigates to `journal-hub` (not `project-hub`) on card click, but each rock row navigates to `project-hub` for `hub-highlight`. **Why:** the rocks panel lives in the Journal/Weekly Review, so the card-level CTA goes to "manage your rocks"; item-level CTA goes to the underlying task. **Confidence:** med.
- **Decision:** B7 nudge uses inline `style.cssText` (not a CSS class) for the strip. **Why:** it's a one-off element appended to a `.status-grid` without a CSS class of its own; adding a class to `theme.css` for one element that appears only when ≥3 decisions are overdue is disproportionate. **Confidence:** high.

**Files:** `index.html`, `meetings-hub.html`, `goals-hub.html`, `CLAUDE.md`

---

### Rejected — Stakeholder Map embedded in Project Hub, and People Hub → Profile consolidation `[group: tool-consolidation]`
Two consolidation ideas were proposed and one was fully implemented, then both were explicitly rejected by the user in the same session.

- **Decision:** Do NOT embed a Stakeholders view inside Project Hub. Stakeholder Map (`stakeholder-hub.html`) stays a fully standalone sidebar tool, unchanged. **Why:** implemented once (power/interest grid view + Add Stakeholder modal inside `project-hub.html`, mirroring the Priority Matrix / Assumptions precedent) and the user disliked the result in practice: *"to be honest I didn't like Stakeholders inside project hub. it's better as a separate tool as it is now."* Reverted via `git revert` — `project-hub.html`, `index.html`, `help-hub.html` restored to pre-embedding state. **Alternative rejected:** keep the embedded view as an additional surface alongside the standalone tool — user wants the standalone tool only, no embedded duplicate. **Confidence:** high. **Revisit when:** the user asks for it again — don't re-propose proactively.
- **Decision:** Do NOT add a "Team" tab to the Profile page (`achievements-hub.html`) surfacing People Hub's Org Tree + Load Matrix. People Hub (`people-hub.html`) stays exactly as it is, unmodified and in the sidebar. **Why:** this was a proposed (not yet built) alternative to deleting People Hub; user rejected the proposal outright: *"I didn't like your People Hub to profile suggestion as well so keep it as it is."* **Alternative rejected:** delete People Hub entirely — user already ruled this out earlier in the same exchange ("E1 is out, I do wanna delete People Hub" was misread by the assistant as approval to consolidate; the user's actual ask was either improve-in-place or leave alone, and the final answer is leave alone). **Confidence:** high. **Lesson:** the precedent of prior successful tool-consolidations (Assumptions → Decision Hub, Priority Matrix → Project Hub) does not generalize to every tool — Stakeholder Map and People Hub both work better as their existing standalone forms. Don't re-propose either consolidation without new user-initiated interest.

**Files:** `project-hub.html`, `index.html`, `help-hub.html`, `CLAUDE.md`

---

### ~~Priority 64 — Stakeholder Map: central registry + sorted project checklist~~ ✓ Done `[group: stakeholder-ux]`
Two follow-up fixes to `stakeholder-hub.html`, prompted by real use after the E2 revert above (Stakeholder Map staying a standalone tool made these gaps visible): every "+ Add stakeholder" created a brand-new record scoped to the current project filter, so the same person added to a second project became a duplicate (with risk of casing/spelling drift), and there was no way to edit a stakeholder's project links after creation.

- **Central registry picker in the Add modal** — a new "Existing stakeholder" `<select>` (alphabetical) sits above the name field; picking one skips creating a duplicate and instead adds the current project filter to that stakeholder's `projectIds` (deduped), then opens their detail panel. Typing a name that case-insensitively matches an existing stakeholder (datalist-assisted) shows the same merge behavior on save — catches accidental retypes even if the user didn't use the dropdown. `data.stakeholders` was already a single global array (not per-project), so the "registry" already existed in the data model — the gap was purely UI (no way to reuse an existing record).
- **Projects checklist in the detail panel** — a stakeholder's `projectIds` can now be edited directly via a grouped, checkbox-style project list (buffered in `_dpProjectIds`, committed on Save), reusing the exact group-order + alphabetical-within-group sorting from `getProjectsSorted()`/`hub-data.js` (Priority 63) and the same grouped-checklist rendering pattern as Tool Portfolio's "Enabled Projects" list (Priority 58).
- **Project filter dropdown sorted plain alphabetically** — the topbar project filter (next to "+ Add stakeholder") switched from `HubData.getProjectsSorted()` (group-order-aware) to `HubData.getProjects()` sorted by name only. User explicitly asked for simple alphabetical here, opting out of group-based ordering for this one list.
- Added `hub-toast.js` (was missing) for save/link feedback, consistent with the rest of the app (Priority 35/45).

**Key decisions:**
- **Decision:** Merge-on-match is non-blocking (a hint, not a hard validation error) — typing a name that happens to match is treated as intentional reuse, not an error to dismiss. **Why:** false positives are harmless (worst case: linking an existing record to one more project, which is itself a valid action), and a hard block would force users through an extra "are you sure" for what's usually the desired outcome anyway. **Confidence:** high.
- **Decision:** Reused the exact `getProjectsSorted()`-equivalent grouping logic locally in `stakeholder-hub.html` rather than refactoring it into a shared helper. **Why:** matches the existing "known duplication, accepted" pattern in this codebase (the same logic is already inlined in `tool-portfolio.html`); a shared helper would need to move group-by-name + saved-order logic out of `hub-data.js` into something importable by tools without `hub-data.js`, which is broader scope than this fix needed. **Confidence:** med.
- **Decision:** The topbar project filter uses plain alphabetical (`getProjects()` + sort by name), not `getProjectsSorted()`'s group-aware order, even though the detail panel's checklist does use the group-aware order. **Why:** the user explicitly asked for "alphabetical, grouping is okay to skip if hard" for this specific dropdown — a flat scanning list benefits more from pure A–Z than from group clustering, whereas the checklist's grouping helps when toggling many projects at once. **Confidence:** high.

**Files:** `stakeholder-hub.html`, `CLAUDE.md`

---

### ~~Priority 65 — Dependency Graph: fix Tools legend overlapping search/stats~~ ✓ Done `[group: graph-links]`
The `.legend` (Tools), `.controls` (bottom-left button row), and `#empty` empty-state were all `position: absolute` direct children of `<body>` with no positioned ancestor — so their `top`/`right`/`inset` offsets resolved against the full viewport, not the graph canvas area below the header. With `.legend { top: 20px; right: 20px }`, that placed it inside the header's vertical space, overlapping the node-search input and the "N nodes · N links" count label.

**Fix:** wrapped `.controls`, `#legend`, `#empty`, and `#mynetwork` in a new `.canvas-area` div (`position: relative; flex: 1; display: flex; flex-direction: column; overflow: hidden`) — the header stays a sibling above it. The three previously-viewport-anchored elements now position relative to `.canvas-area`, which only starts below the header, so `top: 20px` lands just under the header instead of inside it. Verified via headless-browser layout check: legend top (95.5px) now clears the header bottom (75.5px) with zero rect overlap against both the search input and stats label.

**Key decisions:**
- **Decision:** Anchor via a wrapping `position: relative` container, not by adding a hardcoded top offset (e.g. `top: 90px`) to clear the header. **Why:** the header's height isn't fixed — the filter-bar row appears/disappears depending on whether filters are active, so a hardcoded offset would either leave a gap or re-overlap when the header's height changes. Anchoring to a sibling container that starts after the header is layout-independent. **Confidence:** high.
- **Decision:** Legend stays non-draggable, made collapsible-only. **Why:** that's what was asked — the legend already had a working collapse toggle from a prior pass; fixing the anchor/overlap bug doesn't require adding drag support, which is separate scope. **Confidence:** high. **Revisit when:** the user asks for drag-to-reposition specifically.

**Files:** `graph-hub.html`, `CLAUDE.md`

---

### ~~Priority 66 — Strip live Anthropic API key from exports~~ ✓ Done `[group: data-safety]`
Triggered by reviewing a real Full Backup upload — `hub-settings-v1.anthropicKey` (the user's live API key, saved in plaintext via the ⚙️ Integrations panel) was included in every export, including the Full Backup the user routinely uploads to an external AI alongside a meeting transcript for analysis. A backup file is meant to be shareable/uploadable; a live credential inside it is not.

- **`buildExportPayload()`** (`index.html`) — the existing `hub-settings-v1` field-stripping (already removing `obsidianIndex`/`obsidianIndexedAt`) now also destructures out `anthropicKey` before the section is added to the export payload. Applies to all scopes (Full Backup, AI Context, Current Tool) since all three go through the same function.
- **`handleImportFile()`** (`index.html`) — restoring a v2 backup now special-cases the `hub-settings-v1` section: instead of a blind `HubStorage.set()` overwrite, it merges in the *currently configured* local `anthropicKey` (`{ ...val, anthropicKey: existing.anthropicKey }`) so restoring a backup — old or new — never wipes (or silently re-imports a stale) key already saved in the browser.
- **`ai-upload-guide.md`** updated to state new exports are safe to share as-is; only pre-2026-06-17 backup files still need the key manually deleted before uploading externally.

**Key decisions:**
- **Decision:** Strip the key on export rather than encrypt/mask it. **Why:** there's no in-browser secret to encrypt *with* — any obfuscation reversible by the app is just as reversible by anyone reading the export, so omission is the only real fix. **Alternative rejected:** partial masking (e.g. show last 4 chars) — gives a false sense of safety since the use case (uploading to an external AI) doesn't need to see the key at all. **Confidence:** high.
- **Decision:** On import, always prefer the existing local key over whatever (if anything) is in the backup, rather than prompting or importing it. **Why:** post-fix, new exports never carry a key, so the only way a backup *would* contain one is an old export from before this change — importing a possibly-stale/different-account key automatically would be a worse default than just leaving the current browser's key alone. **Alternative rejected:** prompt the user on conflict — overkill for a field most users never look at after initial setup. **Confidence:** med.

**Files:** `index.html`, `ai-upload-guide.md`, `CLAUDE.md`

---

### ~~Priority 67 — Dependency Graph: view options (animations, sizing, clustering, recency filter)~~ ✓ Done `[group: graph-view-options]`
User loves the Dependency Graph and asked for Onexus-style ambient motion plus a few structural features, all explicitly **opt-in toggles that preserve the current default look** — none of this changes what the graph shows by default.

- **Ambient Drift toggle** (`opt-ambient-drift`, default ON) — formalizes the existing physics behavior (the user-loved "nodes slowly rotate after a drag") as a named, explicit setting rather than an accidental side-effect. `physicsOptionsFor(enabled, ambientDrift)` returns the original `centralGravity:0.004`/`minVelocity:0.5` tuning when ON (unchanged default feel) or a firmer `centralGravity:0.02`/`minVelocity:2.5` when OFF, so unchecking it makes the layout settle and stay still instead of drifting indefinitely.
- **Edge Flow** (`opt-edge-flow`, default OFF) — small dots animate along each visible edge from `from` → `to`, looping. **Breathing Nodes** (`opt-breathing`, default OFF) — a pulsing accent-colored glow halo around every visible node. Both are drawn via `network.on('afterDrawing', ...)` (vis-network's raw-canvas hook, coordinates already in node-position space) driven by a single shared `requestAnimationFrame` loop (`startAnimationLoop`) that only runs while at least one of the two is enabled, calling `network.redraw()` each frame to re-trigger the hook.
- **Degree-based sizing** (`opt-degree-sizing`, default OFF, explicit checkbox per the user's request — "might disturb looking, I don't know until trying") — since every node uses `shape:'box'` (auto-sized to label, `size` has no effect), this scales `margin`/`font.size` proportionally to each node's edge-degree (most-connected node = largest) instead. Computed once per `buildGraph()` call, only when enabled.
- **Cluster by project / by tool** (`#cluster-select` dropdown in the controls bar) — uses vis-network's native `network.clusterByConnection()` (one-hop, per project node) and `network.cluster()` (joinCondition by `tool`) rather than a custom implementation. Double-clicking a cluster node opens it (`network.openCluster()`) instead of navigating; switching modes or rebuilding the graph calls `openAllClusters()` first to avoid stacking stale clusters.
- **"New since" filter** (`#new-since-select` in the header — All time / 24h / 7d / 30d) — hides *manual* cross-tool links (`edge._linkId`) created before the cutoff; auto-generated structural edges (project/task/tag relationships, which have no creation timestamp of their own and aren't "new" in a meaningful sense) are unaffected. Backed by a `linkCreatedAt` map built from `HubLinks.getAll()`'s `link.createdAt` during every `buildGraph()`.
- **"View Options" panel** — new collapsible panel (`.view-opts`, modeled on the existing `.legend` pattern) anchored top-left (top-right is Legend, bottom-left is the button row), toggled via a new "View ▾" button in the controls bar, housing the four checkboxes.
- **Export as PNG** (`⬇ PNG` button in the controls bar) — `exportGraphPNG()` reads vis-network's own canvas (`network.canvas.frame.canvas`), composites it onto a freshly-drawn `--bg`-colored canvas (vis-network's canvas itself is transparent, so a raw `toDataURL()` would export with no background), then triggers a download via a throwaway `<a download>` link. No new dependency — pure canvas API.

**Key decisions:**
- **Decision:** All four checkboxes + cluster mode are session-only state (plain module-level JS vars), not persisted to localStorage. **Why:** matches the established convention for every other graph toggle (`physicsEnabled`, `autoLinksEnabled`, `leavesOnly`, `orphansOnly`) and Tags Hub's filter/sort state (Priority 59) — these are viewing preferences for the current look-around, not data. **Confidence:** high.
- **Decision:** Edge Flow + Breathing Nodes share one `requestAnimationFrame` loop rather than two independent ones. **Why:** both only need to force a redraw each frame; a single loop that no-ops when both are off (and self-terminates) is simpler and avoids double `network.redraw()` calls per frame. **Confidence:** high.
- **Decision:** Degree-based sizing scales `margin`/`font.size`, not vis's `size` property. **Why:** every node in this graph uses `shape:'box'`, which auto-sizes to its label text — `size` is a no-op for box-shaped nodes in vis-network. **Confidence:** high.
- **Decision:** Clustering uses vis-network's native cluster API (`clusterByConnection`/`cluster`) instead of a custom group-and-hide implementation. **Why:** vis-network already handles the visual collapse, the synthetic cluster node, edge re-routing, and the open/close lifecycle — reimplementing that would duplicate well-tested library behavior for no benefit. **Confidence:** high.
- **Decision:** "New since" only filters manual links, not auto-generated structural edges. **Why:** auto edges (e.g. "task → project", "tagged: X") represent standing relationships derived from current data, not a discrete moment of creation — there's no meaningful "new" timestamp to filter on, and hiding them would make the graph look broken rather than filtered. **Confidence:** high.
- **Deferred to a later session (explicit, per user request):** shortest-path highlighting between two selected nodes.

**Files:** `graph-hub.html`, `CLAUDE.md`

---

### ~~Priority 68 — Stakeholder Map: Organizations view (vendor/consultant/dept roster)~~ ✓ Done `[group: stakeholder-ux]`
The classic PMBOK Power/Interest 2×2 ("Manage Closely / Keep Satisfied / Keep Informed / Monitor") didn't match how the user actually works: managing relationships with external **vendor** companies, external **consultant** companies, and internal **departments** (same company, different team) — abstract influence-quadrant triage wasn't the relatable lens.

- **New fields on stakeholder objects:** `org` (free-text company/department name, with a shared `<datalist id="org-suggestions">` across both the Add modal and Detail panel for consistent spelling/casing), `orgType` (`'vendor'|'consultant'|'dept'|''`), `responsiveness` (unrated or 1–5 select), `lastContact` (optional date).
- **New default view — "Organizations":** a two-tab switcher in the topbar (`Organizations` default, `Power / Interest` secondary — same `.view-tab`/`.view-tab-bar` visual pattern as `journal-hub.html`'s `.jh-tab`, written fresh here since it's a small enough pattern not to warrant a new shared CSS class). `getOrgGroups(items)` groups stakeholders by `org` (alphabetical, ungrouped last); each org renders as a card showing an org-type badge (vendor=`--node-blue`/`--border-blue`, consultant=`--node-purple`/`--border-purple`, dept=`--accent2`/`--accent2-dim`, unset=gray), a relationship-health line (`orgHealth()`: most recent `lastContact` across members, colored `--accent-like` if ≤30 days / `--accent-super` if stale, plus avg `responsiveness` if any member is rated), project chips (union of all members' `projectIds`, resolved via `HubData.getProjects()`), the member roster (reusing the existing `renderCard()` person-card), and a "+ Add person to this org" button that pre-fills the Add modal's org/org-type fields via new `_addModalOrg`/`_addModalOrgType` state.
- **Power/Interest matrix kept, not deleted** — demoted to the second tab; still useful for an individual stakeholder who's politically tricky regardless of which org they belong to.

**Key decisions:**
- **Decision:** Keep the Power/Interest matrix as a secondary tab rather than removing it. **Why:** the user said it's "not very related" to their day-to-day, not useless outright — it still has a niche use for a specific hard-to-read individual. Deleting it would lose that case for no benefit, since both views read from the same `data.stakeholders` array with no migration needed. **Confidence:** high.
- **Decision:** `org` is free-text (datalist-assisted) rather than a separate "Organizations" registry object. **Why:** matches this codebase's established "registry via shared string, not a new entity table" pattern (e.g. Tags Hub's tag strings, not tag IDs) — grouping happens at render time via `getOrgGroups()`, so there's no new storage shape or migration, and a typo is just a render-time miss-group, easily fixed by editing the field, not a referential-integrity break. **Alternative rejected:** a dedicated `organizations` array with `orgId` foreign keys on stakeholders — more correct in the abstract, but adds a second CRUD surface (rename, merge, delete-cascade) for a personal app where org count is small. **Confidence:** med. **Revisit when:** org count grows large enough that typo-drift becomes a real problem — at that point a Tags-Hub-style central registry (Priority 57) would be the natural upgrade path.
- **Decision:** `responsiveness`/`lastContact` are optional with explicit "not rated"/empty defaults, not required fields. **Why:** most existing stakeholders predate these fields and backfilling every record on day one isn't realistic; the health indicator already handles "no contact logged" as a neutral (non-colored) state rather than treating missing data as automatically stale. **Confidence:** high.

**Files:** `stakeholder-hub.html`, `CLAUDE.md`

---

### ~~Priority 69 — Stakeholder Map: wider detail panel + auto-favicon avatar from URL~~ ✓ Done `[group: stakeholder-ux]`
Two small follow-up polish items.

- **Wider detail panel** — `.detail-panel` width bumped `300px → 420px`; there was unused horizontal space next to it, and the panel was getting cramped after Priority 68 added 4 more fields (org, org type, responsiveness, last contact) on top of the original 7.
- **Auto-favicon avatar from URL** — new `url` field on stakeholder objects (Website / Profile URL, in the Detail panel). When set, `shAvatarHtml()` swaps the `.sh-avatar` initials circle for a Google favicon (`https://www.google.com/s2/favicons?domain=...`) resolved from the URL's hostname, with an `onerror` fallback back to the existing initials — exact same auto-icon-with-fallback pattern as `tool-portfolio.html`'s `toolIconHtml()`. A live preview row (icon + domain + "auto" tag) appears under the URL input as you type, mirroring Tool Portfolio's `_iconPreviewHtml()`.

**Key decisions:**
- **Decision:** Reuse Tool Portfolio's exact favicon-fetch + onerror-fallback pattern rather than inventing a new one. **Why:** it's already proven in this codebase, needs no new dependency, and keeps the "auto icon, fallback to initials/emoji" idiom consistent across tools. **Confidence:** high.
- **Decision:** `url` only added to the Detail panel, not the Add modal. **Why:** matches the explicit ask (the user only mentioned the right panel) — most stakeholders won't have a URL on first add, so it's a detail-panel enrichment field, not a required step. **Confidence:** med. **Revisit when:** if quick-add usage shows people want to set it immediately on creation.

**Files:** `stakeholder-hub.html`, `CLAUDE.md`

---

### ~~Priority 70 — Stakeholder Map: drag-and-drop persons between orgs + draggable org reordering~~ ✓ Done `[group: stakeholder-ux]`
Two drag-and-drop interactions added to the Organizations view, mirroring the established `project-hub.html` Groupings drag-reorder pattern (Priority 55).

- **Draggable person cards** — every stakeholder card rendered inside an org card (`renderCard(sh, true)`) is now `draggable="true"`. Dragging a person onto a different org card sets `sh.org` to that org's name (and backfills `sh.orgType` from the target org if the person had none set), then re-renders. Dropping on the "No organization" bucket clears `sh.org`. Matrix-view cards (`renderGrid()`) are unaffected — `renderCard()`'s new `draggable` param defaults falsy there, so person-drag is scoped to the Organizations view only.
- **Draggable org cards** — each named org card (not the "No organization" bucket) is itself `draggable="true"` with a `⠿` drag handle in its header. Dropping one org card onto another reorders a new persisted `data.orgOrder` array (string org names), unknown orgs appended alphabetically — same backfill-on-drop pattern as `project-hub.html`'s `state.groupOrder`. `getOrgGroups()` now sorts named groups by `orgOrder` index instead of pure alphabetical.
- Both drag types share one drop target (the org card) and are disambiguated by which module-level var is set (`personDragSrc` vs `orgDragSrc`) — since a person card's own `draggable="true"` takes priority over its draggable org-card ancestor for the browser's native drag-start targeting, no extra region-restriction logic was needed.

**Key decisions:**
- **Decision:** Reuse the org card itself as the drop target for both interactions (person-move and org-reorder), rather than separate drop zones. **Why:** HTML5 drag events naturally route a `dragstart` to the most specific `draggable` ancestor under the cursor — starting a drag from a person card (also `draggable`) never bubbles to the parent org card's dragstart, so one `ondrop` handler reading `personDragSrc` vs `orgDragSrc` cleanly disambiguates which action is in flight with no separate hit-test regions. **Confidence:** high.
- **Decision:** The "No organization" bucket card is a valid drop target for persons (clears `sh.org`) but is never itself draggable and never participates in `orgOrder`. **Why:** matches Project Hub Groupings' `isUngrouped` precedent — an implicit bucket has no stable identity to reorder against. **Confidence:** high.

**Files:** `stakeholder-hub.html`, `CLAUDE.md`

---

### ~~Priority 71 — Help & Guide: staleness sweep~~ ✓ Done `[group: docs-hygiene]`
After 20+ priorities of feature work (P40-P70) since `help-hub.html` was last touched, an audit found its Tools/Frameworks/Workflows reference data had drifted from the real app. Fixed all findings.

- **Added 2 missing tool cards** — **Capture Hub** (brain-dump-and-auto-route, was in `index.html` APPS but never had a help-hub entry at all) and **Tags Hub** (central tag registry, Priority 57 — shipped without a help-hub card).
- **Refreshed 7 stale tool cards** whose `features`/`desc`/`sample` text predated major capability additions: **Stakeholder Map** (Organizations view is now the default, not Power/Interest — P68/70), **Schedule** (hourly time-block grid + meetings-on-calendar — P46/47), **Meeting Hub** (.ics import, attendee bulk-edit/repeat — P43/44), **Project Hub** (Groupings view — P55), **Decision Hub** (Calibration modal + resurface schema fields — P51), **Dependency Graph** (view-options pack: Ambient Drift/Edge Flow/Breathing Nodes/clustering/PNG export — P67; Tag nodes — P57), **Focus Timer** (AI Energy Insights — P47).
- **Fixed 1 dead reference** — Decision Hub's feature list said "Send to KMQT Board as a question"; KMQT Board was retired long ago in favor of Reflection Board. Corrected.
- **Threaded Argument Hub into the Decision Sprint workflow** as a closing step (structure the case before presenting it) — it existed as a tool card (added Priority 52) but wasn't referenced by any of the 4 workflow guides.
- **Verified clean, no action needed:** Frameworks list (Pyramid Principle/SCQA/MECE present and correctly tied to Argument Hub; no Scrum Board/War Room references anywhere); the "Profile" relabel (Priority 53) already correctly reflected in both the tool card and the Systems Thinking framework's `tools:` list.

**Key decisions:**
- **Decision:** Audit via a read-only subagent pass before editing, rather than editing while auditing. **Why:** the staleness was spread across 21 tool cards plus 3 reference arrays — a structured "find everything first, then fix in one batch" pass surfaces the full scope before any edit, avoiding partial fixes that miss siblings of the same bug (e.g. catching all 7 stale cards in one sweep instead of fixing them as separately-reported issues). **Confidence:** high.
- **Decision:** Tags Hub's tool card lists `PKM` as its only framework tie-in (no new "Taxonomy"/"Tagging" framework invented). **Why:** the project's framework reference is meant to be real, named methodologies with certifications/provenance — inventing a framework just to give a new tool a longer `frameworks` array would dilute that. PKM (Personal Knowledge Management) is the closest genuine fit since tag registries are a PKM-organization concern. **Confidence:** med.

**Files:** `help-hub.html`, `CLAUDE.md`

---

### ~~Priority 72 — Meeting Hub: multi-file .ics import~~ ✓ Done `[group: meetings-import]`
"📥 Import .ics" previously only accepted a single file (`event.target.files[0]`), forcing repeated imports (and repeated toasts) when a user had several calendar exports (e.g. separate personal/work calendars) to bring in at once. File input gained the `multiple` attribute; `handleIcsImport` now reads all selected files in parallel (`Promise.all` over `FileReader`), and `importICSText` was split from its side effects — it now just parses+dedupes one file's text and returns `{added, skipped}` instead of calling `save()`/`renderList()`/`showToast()` itself. The caller aggregates totals across every file, then does exactly one `save()`, one `renderList()`, and one combined toast (e.g. "Imported 5 meetings, 2 already imported, 1 file failed"). A per-file try/catch means one malformed `.ics` doesn't abort the rest of the batch. Dedup (`icsKey`) still works correctly across the batch since `data.meetings` is mutated in-place between sequential per-file `importICSText` calls, so a duplicate event repeated across two of the selected files is still caught.

**Key decisions:**
- **Decision:** Read all files in parallel (`Promise.all`) but import them sequentially inside `.then()`, rather than importing inside each file's own `reader.onload`. **Why:** sequential import (not parallel) is required for cross-file dedup correctness — `existingKeys` is rebuilt from `data.meetings` at the start of each `importICSText` call, so files must be processed one after another for a duplicate event present in two files to be caught on the second occurrence. Reading is parallelized since `FileReader` I/O has no such ordering constraint. **Confidence:** high.
- **Decision:** `importICSText` no longer performs its own save/render/toast — that responsibility moved entirely to `handleIcsImport`. **Why:** with N files needing one combined summary instead of N separate toasts, the side effects had to move to the batch-level caller; keeping `importICSText` a pure parse-and-return function also makes it easier to reason about per-file error isolation. **Confidence:** high.

**Files:** `meetings-hub.html`, `CLAUDE.md`

---

### ~~Priority 73 — Meeting Hub: .ics import options (skip Attendees/Location/Description)~~ ✓ Done `[group: meetings-import]`
Follow-up to Priority 72 — imported attendee names, locations, and raw invite bodies can be confidential or simply noise the user doesn't want carried into Meeting Hub. "📥 Import .ics" now opens a small **Import Options** modal first (`#ics-opts-modal-overlay`) with three checkboxes — Attendees, Location, Description/notes (all default-checked, preserving prior full-import behavior) — before the native file picker opens. "Choose file(s)…" snapshots the checkbox states into a module-level `icsImportPrefs` object, closes the modal, and triggers the (unchanged) multi-file `#ics-file-input`. Title/date/time are always imported (not toggleable — they're required for the meeting to exist at all).

`importICSText(text, opts)` gained an `opts` param (`{attendees, location, description}`, defaulting to all-true for safety if called without one): `attendeesList` is built only when `opts.attendees` is true (otherwise `[]`, so `attendees`/`attendeesList` both end up empty); `📍 location` and the raw description line are only pushed into `notesParts` when their respective flag is true. `handleIcsImport` snapshots `icsImportPrefs` once per batch and passes it to every file's `importICSText` call, so a multi-file import applies one consistent set of choices across all selected files.

`icsImportPrefs` persists only in memory for the page session (not localStorage) — reopening the modal later in the same session shows the last-used choices as a convenience, but a fresh page load always resets to all-checked.

**Key decisions:**
- **Decision:** Options apply per-import-batch (one modal → one set of choices → all files in that selection), not per-file. **Why:** the modal opens once before the file picker, and a user importing several files in one go (e.g. work + personal calendars) is very likely to want the same privacy choice applied uniformly; per-file granularity would need a second UI pass after file selection, adding friction for a feature whose whole point is fewer surprises. **Confidence:** high.
- **Decision:** Session-only in-memory prefs (module-level var), not persisted to `localStorage`. **Why:** matches the codebase convention for viewing/session preferences (Tags Hub filter/sort, graph view-options toggles) — this is a "how do you want this specific action to behave right now" choice, not durable data; a stale "attendees off" default silently surviving a reload could cause a user to think an import silently dropped attendees they actually wanted. Confirming from a clean all-checked default on reload is safer. **Confidence:** med.
- **Decision:** All three checkboxes default to checked (preserves pre-P73 behavior) rather than defaulting Attendees to unchecked. **Why:** the ask was to make attendees *optional*, not to change the default import behavior for users who haven't hit a confidentiality concern yet — an unannounced default change would silently drop data for existing workflows. **Confidence:** high.

**Files:** `meetings-hub.html`, `CLAUDE.md`

---

### ~~Priority 74 — Meeting Hub: recurring series consolidation (weekly meetings)~~ ✓ Done `[group: meetings-import]`
Real-world pain: importing a Teams .ics with weekly standing meetings (section sync, department meeting) created one flat meeting record per week — crowding the meeting list and, since Dependency Graph puts one node per meeting record, crowding the graph too. The user explicitly didn't want per-occurrence detail, just "show them in calendar and link in Dependency Graph." Four-group build across the tools that read meeting data.

- **Group 1 — Series data model + ICS import (`meetings-hub.html`):** Recurring events (`RRULE` + `UID`) are now consolidated into **one** meeting record — `recurring: true`, `occurrenceDates: [{date, time, durationMins}]`, `icsOccKeys` (internal dedup keys), and `log: [{date, notes, actionItems, decisions}]` — one lightweight per-week entry instead of a whole separate meeting. Re-importing the same series just appends new dates/log entries (dedup via `icsOccKeys`, independent of the flat-meeting `icsKey` mechanism). Non-recurring events are untouched. `normalizeMeeting()` backfills the new fields. A new `activeLogEntry(m)` helper resolves to `m` itself for flat meetings or the selected week's log entry for a series — every notes/action-item/decision read-write call site (`flushCurrentDetail`, `toggleAction`, `deleteAction`, `sendActionToProjectHub`, `saveAction`, `logDecision`, `updateDecision`, `cycleDecisionStatus`, `sendDecisionToHub`, `deleteDecision`, `initMHActionDrag`, `sendMeetingAsDecision`) routes through it, so the CRUD logic didn't need to fork on `m.recurring` beyond that one indirection. The detail panel gains a horizontal date-chip strip (`selectOccurrence()`) to pick which week's log is being viewed/edited, defaulting to today's occurrence → nearest upcoming → most recent past (`seriesAnchorOccurrence()`), plus a "+ Add week" date input for manually logging an occurrence the ICS didn't cover. Agenda/attendees/project/type stay series-level (shared); the "🔁 Repeat" and "→ Schedule" buttons are hidden for series (repeat is meaningless when re-import already grows the series; schedule sync is superseded by Group 2's native per-occurrence pills). Sidebar rows show `🔁 <next date> · N×` instead of N separate rows.
  - **Legacy-data migration, folded into the normal import flow:** `absorbLegacyOccurrences(icsUid)` — the first time a recurring `icsUid` is encountered post-upgrade, any *pre-existing flat* meeting records sharing that `icsUid` (i.e. a user's already-imported weekly-occurrence pile from before this feature existed) are folded into the new series record (preserving each week's notes/action items/decisions as log entries) and removed, so re-importing an old export cleans up instead of duplicating. `migrateLinksToSeries(oldIds, newId)` rewrites any `hub-links-v1` entries pointing at the swallowed occurrence-record ids onto the new series id so existing cross-tool links don't dangle.
- **Group 2 — Calendar (`schedule.html`):** `getMeetingsByDate()` expands a series' `occurrenceDates` into one pseudo-meeting-pill per date (spread of the series + that occurrence's own date/time/durationMins) instead of reading a single `m.date` — month view, week all-day row, and the timed week-grid all get this for free since they share one function. Dragging/resizing a week-grid block now threads the occurrence's original day-column (`drag.origIso`) through to `moveMeeting`/`resizeMeeting` as an `occDate` param, so a drag targets just that one occurrence's `occurrenceDates` entry (and its matching `log` entry's date, kept in sync) — not the whole series. Non-recurring meetings are unaffected (same single-scalar path as before).
- **Group 3 — Dependency Graph (`graph-hub.html`):** node creation needed no change at all — `loadAutoNodes()` already just iterates `meetings-hub-v1`'s array 1:1, so consolidating occurrences into one record automatically collapses the graph. Only `fetchNodeMeta()`'s meeting-detail branch changed, to show "🔁 weekly series · Next: `<date>` · Occurrences: N" instead of a single `Date` field when `m.recurring`.
- **Group 4 — Home dashboard + Achievements (`index.html`, `achievements-hub.html`):** new shared helpers `mhActionItemsOf(m)` (flattens `log[].actionItems` for a series, or returns `m.actionItems` for flat) and `mhOccursOn(m, dateStr)` (checks `occurrenceDates` membership vs. a single `m.date` match) — used across the Overview "Meeting Actions" widget, the resurface "overdue meeting action items" card, the "Attention" panel's open-actions count, and the Today view's "Today's Meetings" card (which also now shows that day's specific occurrence time, not the series anchor). Achievements' "Meeting Maker" (`Log 5 meetings`) switched from counting `meetings.length` (records) to summing occurrences across series + flat records — otherwise consolidating a heavy recurring-meeting user's dozens of weekly records into a couple of series records would have made this achievement harder to reach for exactly the users this feature serves.

**Verified end-to-end** (headless-browser tests, not just unit logic): a 3-month weekly-series ICS import collapsed 15 occurrences into 2 records (1 series + 1 one-off); per-week notes stayed correctly isolated when switching occurrence chips; dragging one week's calendar block only moved that week (verified via mouse-drag simulation) while sibling weeks and all log entries stayed untouched; legacy pre-existing flat records (with real notes/action items and an existing cross-tool link) were correctly absorbed into a new series on re-import with the link rewritten to the new id and zero orphaned records left behind; the graph detail panel and both home-dashboard/achievements fixes were confirmed against seeded series data.

**Key decisions:**
- **Decision:** Per-week log entries (`log: [{date, notes, actionItems, decisions}]`) inside one series record, not a fully shared/flat notes field. **Why:** user's explicit choice when asked — they didn't want separate *meeting records*, but still wanted to tell one week's notes/actions apart from another's. **Alternative rejected:** one shared running log for the whole series (simpler, offered as the other option) — user picked the per-week variant. **Confidence:** high (explicit user choice).
- **Decision:** Detail-panel Date/Time/Duration inputs are removed entirely for a series (replaced by a static "🔁 Weekly series · N occurrences" label); per-occurrence date/time editing lives only in the Schedule week-grid (Group 2's drag/resize), not duplicated in Meeting Hub's detail panel. **Why:** editing "the date" of a series in a single scalar field is meaningless once there are many dates, and the calendar is the more natural surface for adjusting one occurrence's time — avoiding a second editing UI for the same data cuts real implementation risk (a second `flushCurrentDetail` branch mutating `occurrenceDates` by array index) for a feature the user didn't ask for. **Confidence:** high.
- **Decision:** Legacy-record absorption runs automatically inside the normal `importICSText()` flow (triggered the first time a series' `icsUid` is seen), not as a separate one-time "migrate my data" button. **Why:** the exact trigger for the problem (re-importing an updated Teams export) is also the natural trigger for the fix — no separate UI, no separate migration state to track, and it only touches data for `icsUid`s the user is actively re-importing (never blind-migrates untouched data). **Confidence:** high.
- **Decision:** `migrateLinksToSeries` rewrites dangling link ids rather than leaving them or deleting them. **Why:** per this repo's data-safety convention (never silently destroy user data, prefer a reversible fix) — a link the user manually created (e.g. "this meeting relates to that risk") should keep pointing at *something meaningful* after consolidation, and the series is the correct new target. **Confidence:** high.
- **Decision:** Achievements' "Meeting Maker" now counts occurrences-across-series instead of raw record count. **Why:** the achievement's intent was always "you've logged meetings," and this feature's whole purpose is to stop creating a record per occurrence — counting records post-consolidation would silently regress progress for the exact users (heavy recurring-meeting importers) this feature targets. **Confidence:** high.

**Known deferred limitation:** ICS `RECURRENCE-ID` overrides (a single moved/modified occurrence of a recurring event, sharing the master's `UID` but without its own `RRULE`) are not specially parsed — they fall through the non-recurring import path and can appear as an extra flat record alongside the series rather than replacing that one occurrence. This was a pre-existing gap (not introduced by this change) and is out of scope here; revisit if a real Teams/Outlook export surfaces it in practice.

**Files:** `meetings-hub.html`, `schedule.html`, `graph-hub.html`, `index.html`, `achievements-hub.html`, `CLAUDE.md`

---

### ~~Priority 74 follow-up — Manual weekly series (no ICS required)~~ ✓ Done `[group: meetings-import]`
Priority 74's series data model was built while investigating a Teams ICS import complaint, but the user's actual ask was broader: control recurrence **from inside Meeting Hub itself** — pick a meeting, mark it weekly, set a start/end date — with no calendar export involved. The data model (`recurring`/`occurrenceDates`/`log`) and every consumer (calendar, graph, dashboard, achievements) already work regardless of how a series was created, so this was purely a UI gap, not a redo.

- **"📆 Make Weekly" button** (shown on any non-recurring meeting, next to "🔁 Repeat") opens a modal: start date (defaults to the meeting's current date), an end date field, and quick-pick chips (+4 weeks / +3 months / +6 months / +1 year). `confirmMakeWeekly()` calls `weeklyDatesInRange(start, end)` — a plain weekly stepper (`addDaysToDate(cur, 7)`, capped at 520 iterations ≈ 10 years) — converts the meeting to `recurring: true`, and builds `occurrenceDates`/`log` for every week in range, same weekday as the start date. The meeting's existing notes/action items/decisions are preserved as the log entry for the start-date occurrence (nothing is lost by converting).
- **"🔁 Extend Series" button** replaces "Repeat" once a meeting is recurring — same modal, but the start-date field is hidden and the range begins the week after the series' current last occurrence, so repeated clicks keep pushing the end date out without ever creating a gap or duplicate week.
- Both flows reuse the exact `occurrenceDates`/`log`/`syncSeriesAnchor` plumbing from ICS import — a manually-created series and an ICS-imported one are indistinguishable to every other consumer (calendar, graph, dashboard widgets, achievements) once created. `icsUid` stays unset for manual series, which is intentional: it means a later ICS import can never accidentally merge into a hand-built series (they only merge when the iCal UID actually matches).

**Verified end-to-end:** creating a meeting, filling in notes, then "Make Weekly" with the "+3 months" quick-pick generated 14 same-weekday occurrences with the original notes correctly attached to the start-date week; "Extend Series" with another "+3 months" click added 13 more weeks continuing seamlessly from the prior end date (27 total, no gap or overlap).

**Key decisions:**
- **Decision:** No day-of-week picker — the series always repeats on whatever weekday the start date falls on. **Why:** matches the explicit ask ("starting date... automatically every week") without adding a control nobody asked for; changing the weekday is just changing the start date. **Confidence:** high.
- **Decision:** "Make Weekly" converts an *existing* meeting in place rather than being a separate creation flow. **Why:** reuses the whole existing title/agenda/attendees/notes editing UI with zero duplication, and directly parallels how "🔁 Repeat" already works (act on the currently open meeting) rather than introducing a second "+ New weekly meeting" entry point. **Confidence:** high.
- **Decision:** "Extend Series" always continues from the series' actual last occurrence (not from today or a user-typed start), with no way to leave a gap. **Why:** a gap in a "standing weekly meeting" is almost certainly a mistake, not intent — anchoring to the last occurrence makes the extension always contiguous by construction. **Confidence:** high.

**Files:** `meetings-hub.html`, `CLAUDE.md`

---

### ~~Priority 75 — Dependency Graph: Critical Path highlighting~~ ✓ Done `[group: graph-links]`
Sourced from an esen-vault cross-pollination check: the vault's `frameworks/Critical-Path-Method.md` reference note had flagged an honest gap since May — "Dependency Graph shows the network but does not calculate or highlight the critical path" — and it was still true. Added a "⛓ Critical Path" toggle to Graph Hub that highlights the longest chain of dependency-linked, dated tasks and shows each task's schedule float.

**Implementation (`graph-hub.html`):** No schema changes — reuses two things that already existed but weren't connected: the `blocks`/`depends-on` `relType` values on manual links (already directional — `blocks` arrows a→b, `depends-on` arrows a→b meaning b is the predecessor) and Project Hub tasks' existing `due` field. `computeCriticalPath()` builds a predecessor→successor adjacency map from `hub-links-v1` entries where both endpoints are project-hub tasks with a `due` date, runs Kahn's algorithm for a topological sort (any nodes left over are in a cycle and are excluded, not crashed on), then a longest-path DP by hop count (ties broken by later due date) to find the chain. Float per task = days between its due date and its longest-chain predecessor's due date; ≤0 is flagged "at risk." The critical chain is highlighted in the graph (accent-colored thick border/edges) and listed in a new bottom-right `.cpath-panel` (finish date + task count, click a row to focus that node); `fetchNodeMeta`'s project-hub task branch gained `Due` and, when a float is computed, `Float` rows. Reapplies automatically after any `buildGraph()` rebuild (theme switch, clustering, etc.) via a silent re-apply that skips the "no chain found" toast.

**Key decisions:**
- **Decision:** Derive dependency direction from the *existing* `blocks`/`depends-on` link types instead of adding a new field or link type. **Why:** these relTypes already carry directional arrows in the graph and are already selectable in both the edge-panel and "+ New Link" modal — any user who'd already tagged links this way gets critical-path analysis for free, and it keeps the feature at zero schema/migration cost. **Alternative rejected:** infer direction purely from comparing two linked tasks' due dates (no relType needed at all) — rejected because it would silently mis-order same-day or reversed-intent links with no way for the user to correct it; requiring an explicit `blocks`/`depends-on` link keeps the computation honest about what it actually knows. **Confidence:** high.
- **Decision:** Use hop-count longest-path (not duration-weighted CPM) as the "critical path," with due-date gaps surfaced separately as "float." **Why:** this app deliberately has no task-duration/start-date fields — the `Now.md` vault note records a standing rule to avoid execution-step-level estimation overhead — so a textbook forward/backward-pass CPM would need new fields this project has intentionally avoided. Hop-count longest-path is the closest honest analogue: "longest dependency chain," with float computed from the due dates that already exist. **Confidence:** med. **Revisit when:** if task start dates are ever added for other reasons, upgrade to duration-weighted CPM.
- **Decision:** Cyclic dependencies are excluded from the ranking (reported via a small ⚠ note) rather than erroring or breaking the whole computation. **Why:** matches this codebase's general defensive-parsing convention (e.g. the Tags Hub `[].split` crash fixed in Priority 57) — a bad/contradictory link shouldn't take down an otherwise-useful feature. **Confidence:** high.

**Files:** `graph-hub.html`, `CLAUDE.md`

**Follow-up — Project Hub: quick dependency link ✓ Done:** Critical Path only works if `blocks`/`depends-on` links exist, but creating one required leaving Project Hub for Graph Hub's "+ New Link" modal. Added a "⛓" action button on each task row → small modal, pick a sibling task in the same project + a direction (Depends on / Blocks) → calls `HubLinks.addLink(..., {relType})` directly. No changes to the shared `hub-links.js` picker (kept generic/cross-tool as-is); this is a project-hub-local modal scoped to same-project tasks only, since that's the only case Critical Path can use.

**Files:** `project-hub.html`, `CLAUDE.md`

---

### ~~Priority 76 — Web performance audit + font-loading consolidation (Fix #1)~~ ✓ Done `[group: perf]`
Ran a runtime performance audit of the whole app (served locally, measured Navigation/Resource Timing in a real browser + static analysis of every file). Findings, worst-first: (1) **fonts loaded twice on every page** — a render-blocking `@import` in `theme.css:1` (`Syne:700;800 + DM Sans + Fraunces`) *and* a per-page `<link>` (`Syne:700 + DM Sans + JetBrains`), with **DM Sans downloaded twice** (~37KB dup) and font weight-strings inconsistent across tools (so no cross-tool cache reuse); only `capture-hub.html` had a `preconnect`. (2) Heavy tools carry a large HTML/inline-CSS parse tax paid on every open (project-hub 209KB HTML / 52KB inline CSS → ~105ms parse-to-interactive, re-parsed each switch since the iframe is torn down to `about:blank` on close). (3) `graph-hub` loads **673KB of vis-network** synchronously from unpkg (blocks its render). Non-issues confirmed: `APP_LOAD_TS = Date.now()` is per-session (caching works within a session), storage subscriptions are per-key (no re-render storm), localStorage read cost is trivial/data-dependent.

**Fix #1 shipped (fonts only — the highest-leverage, lowest-risk item; #2/#3 deferred):**
- Removed the render-blocking `@import` from `theme.css:1`.
- Gave all 29 standard tools **one byte-identical** Google Fonts `<link>` (`DM Sans:400;500;700 + Fraunces:400;500;600;700 + JetBrains Mono:400;500 + Syne:700;800` — the exact **union of what each page already fetched**, so no glyph/weight is lost and rendering is unchanged), each preceded by `preconnect` to `fonts.googleapis.com` + `fonts.gstatic.com`.
- `capture-hub.html`: kept its richer italic/opsz set, **extended** it to cover the weights it used to get from the `@import` (Fraunces 500;600;700, Syne 800) so it's self-sufficient after removal; added the gstatic preconnect.
- `blocked-depth.html`: had **no** font link of its own (relied solely on the `@import`) — added the canonical link explicitly so it didn't lose fonts.
- **31 files changed** (29 tools + capture + blocked-depth + theme.css). Both target URLs validated (HTTP 200, all four families) before any edit.

**Measured before → after (shell load):** font stylesheet requests 2 → **1**; woff2 downloads 5 (DM Sans doubled) → **4 (no dupes)**; render-blocking `@import` waterfall removed; `preconnect` now on every page; fonts now cache **once** across all tools instead of per-tool variants. Verified: no console errors, headings still render Fraunces, `font-weight:800` Fraunces still synthesizes from 700 exactly as before — **zero visual change**.

**Key decisions:**
- **Decision:** Ship Fix #1 (fonts) only; defer #2 (lazy-load/pin vis-network) and #3 (extract project-hub's inline CSS). **Why:** #1 is the widest-reach, lowest-risk change (mechanical, fully reversible, zero visual change) and touches every tool via one shared URL; #2 changes how a 673KB lib initializes (race risk) and #3 is cascade-order-sensitive (tool `<style>` intentionally loads after `theme.css`) — both are medium-risk and warrant their own session. **Confidence:** high.
- **Decision:** Canonical URL = the **exact union of currently-fetched weights**, not a "correct" superset. **Why:** the goal was a *pure delivery fix with zero visual change* — notably, `font-weight:800` on Fraunces is used widely but Fraunces 800 was never in any font URL, so those headings have **always** been faux-synthesized from 700; adding real 800 would be a visible design change, out of scope for a perf pass. Keep the synthesis behavior identical; flag 800 as a separate future design call. **Confidence:** high.
- **Decision:** `capture-hub.html` keeps its own richer (italic/opsz/weight-300) URL rather than folding into the one canonical URL. **Why:** capture genuinely renders DM Sans italic + weight 300 + optical sizing that the other 29 don't; a single universal URL would either strip those (regress capture) or add `opsz` to the other 29's DM Sans (which, with the browser-default `font-optical-sizing: auto`, could subtly shift their rendering). Two URLs = both capture and the 29 stay byte-identical. **Confidence:** high.
- **Decision:** Used a controlled Node script (literal targeted regex, per-file match-count check) for the 29-file sweep, not PowerShell `-replace`. **Why:** the repo's standing file-safety rule — `-replace` with concatenated strings can silently truncate files; a verified Node `String.replace` with a tight `fonts.googleapis.com/css2` anchor + `git diff` review is safe. **Confidence:** high.

**Deferred (not done):** #2 lazy-load + local-pin vis-network / html2canvas; #3 extract heavy tools' inline `<style>` to cached external CSS; #4 evaluate dropping/subsetting Fraunces (67KB/page); #5 iframe keep-alive (highest-risk — live timers/subscriptions; likely skip). Also noted for a future *design* (not perf) pass: Fraunces 800 headings render synthesized — add real 800 if desired.

**Files:** all 30 tool HTML files, `theme.css`, `CLAUDE.md`

---

### ~~Priority 77 — Dependency Graph: Reasoning Path / Impact Analysis trace mode~~ ✓ Done `[group: graph-links]`
Sourced from cross-pollinating an esen-vault session's work on OneRoot (a decision-reasoning tool) into Thinking Hub. OneRoot's founding move is answering two questions about any node: *why does it exist* (walk backward) and *what does it affect* (walk forward). Priority 75's Critical Path already proved the underlying idea works here — a directed adjacency built from `blocks`/`depends-on` `relType`s — but only for the single longest chain among *dated project-hub tasks*. This generalizes it to **any node, any tool, on demand**: two new buttons in the node panel, "⤺ Reasoning Path" (backward) and "⤻ Impact Analysis" (forward).

**Implementation (`graph-hub.html`):** `_impactAdjacency()` builds a forward/backward adjacency map over the *whole* current graph (manual `hub-links-v1` entries **and** auto context edges — tags, task→project hosting, decision/risk/goal/meeting→project), not just dated tasks. Direction is **not** the same as raw edge direction for every `relType` — same caveat ONEXUS's `what_if` MCP tool documents for its own graph traversal: `blocks`/`leads-to` impact flows *with* the edge (a blocks b → if a slips, b is affected), but `depends-on` impact flows *against* it (a depends-on b → if b changes, a is affected, not the reverse). Auto edges and `relates` have no causal direction, so they're walked both ways. `traceFromNode(nodeId, mode)` is a depth-tracked BFS over the chosen adjacency direction, capped at 6 hops. Highlighting reuses Critical Path's exact visual language (accent-colored border/edge width) via a full `buildGraph()` reset before each new trace, so stale highlights from a prior trace or Critical Path never stack. Results render in a new bottom-left `.trace-panel` (mirrors `.cpath-panel`'s styling, kept as a separate panel so the two features can't visually collide), grouped by hop count, each row focusable.

**Key decisions:**
- **Decision:** Add an explicit `visited` set to the BFS, unlike OneRoot's own `reasoningPath()`/`impactTree()` (documented in `OneRoot_v2/CLAUDE.md` as having *no* cycle guard). **Why:** OneRoot's datasets are hand-authored and kept deliberately acyclic, so it never needed one; this graph has no such guarantee — two decisions can easily end up mutually `depends-on` each other — so an unguarded walk would infinite-loop. **Confidence:** high.
- **Decision:** Include auto context edges (tags, task→project, decision/risk/goal/meeting→project) in the trace, not just manual `blocks`/`depends-on`/`leads-to` links. **Why:** excluding them would make Reasoning Path silently incomplete — e.g. two tasks under the same project sharing no manual link still share real context a "why does this exist" trace should surface. They're walked bidirectionally since they carry no causal direction, same treatment as `relates`. **Confidence:** high.
- **Decision:** Reuse Critical Path's per-`relType` direction convention verbatim (don't reinvent it) rather than defining a fresh direction table. **Why:** it was already correct, already reviewed (Priority 75), and this is exactly the "one engine, generalize the traversal" move OneRoot's own architecture is built around — keeping direction semantics in one place avoids the two features silently disagreeing later. **Confidence:** high.
- **Decision:** Full `buildGraph()` reset at the start of every `applyTrace()` call, instead of tracking + reverting the previous highlight set manually. **Why:** matches Critical Path's own reset idiom (`clearCriticalPath()` already does this) — cheap at personal-scale graph sizes, and categorically avoids a class of stale-highlight bugs (old trace or Critical Path colors lingering on nodes not in the new result) that manual bookkeeping would risk. **Confidence:** high.

**Verified** against a seeded test graph (2 decisions, 2 tasks, 1 risk, one of each `relType` including a chained `depends-on`) via the real UI path (`showNodePanel` → button click, not just the underlying function): confirmed the `depends-on` reversal in isolation (`forward[task-1]` correctly excludes `task-2`; `forward[task-2]` correctly includes `task-1`) before trusting the full BFS output, then verified the rendered panel text, hop counts, and highlighted node/edge sets end to end, and that `clearTrace()` fully resets border widths. Zero console errors.

**Files:** `graph-hub.html`, `CLAUDE.md`

---

### ~~Priority 78 — Tool Portfolio: Freshness × Mastery matrix tab~~ ✓ Done `[group: tool-portfolio-personal-lens]`
Brainstormed 2026-07-12, cross-session from Vibe_Coding. The existing Technology Radar ring (adopt/trial/assess/hold) frames every tool as a company-wide adoption call — but the user isn't the one deciding Obayashi's full software portfolio, only evaluating a subset of tools they're actually asked to. Wanted a second, personal axis: how fresh/used and how well-known each tool is to *them*, presented as something interactive and a bit fun to check in on — not another rigor exercise.

**Implementation:** Three new fields on each tool object, additive to the existing schema (`lastUsedAt` ISO timestamp, `useCount` integer, `mastery` 0–3), populated via a new **Matrix** tab. `tool-portfolio.html` had no top-level view-switcher (`renderList`/`renderDetail`/`renderCompare` were simultaneous panels, not swappable pages) — added a minimal two-button tab bar (List / Matrix, `switchTpView()`) toggling which renders, without touching existing panels or the ring/status filter logic. The Matrix tab is a 5×4 CSS grid (`renderMatrix()`): freshness rows (Today / This week / This month / Stale 31–90d / Forgotten >90d or never, via `getFreshnessBucket()`) × mastery columns (Novice / Comfortable / Skilled / Power-user). Each tool renders as a chip inside its cell, tinted by `category` (`categoryPaletteKey()`, hashed into one of 6 palette colors). Tapping a chip opens a popover (`openChipPopover()`): a "✓ Used today" button (`logToolUsage()` sets `lastUsedAt = now`, `useCount += 1`, chip jumps to the Today row), a 4-dot mastery selector (`setToolMastery()`, click dot `lvl` to set mastery to exactly `lvl`, chip moves column), and a "View details →" link that switches to List and opens the existing `renderDetail` panel for ring/notes/project links. New tools default to `lastUsedAt: null` (Forgotten row) and `mastery: 0` (Novice column), so nothing is ever invisible.

**Key decisions:**
- **Decision:** Add `lastUsedAt`/`useCount`/`mastery` alongside the existing `ring`, not replacing it. **Why:** the user is only responsible for evaluating a subset of tools — `ring` still matters for those; the new axis answers a different question (personal relationship, not company adoption). **Alternative:** replace `ring` outright — rejected, would erase the smaller but real eval use case. **Confidence:** high.
- **Decision:** Track `useCount` (lifetime tap count) instead of a true consecutive-day streak. **Why:** streak logic has timezone/day-boundary edge cases not worth solving for a first version; a lifetime count is simpler and still gives a satisfying climbing number. **Alternative:** full streak tracking — deferred as a possible v2 if `useCount` doesn't hold up. **Confidence:** med.
- **Decision:** Bucketed grid (5×4 cells) over a free-floating scatter plot (continuous freshness axis, tools as drifting dots). **Why:** matches a design precedent already explored in Vibe_Coding's abandoned software-matrix table, far simpler to build and keep tappable/readable as tool count grows — a scatter plot needs collision handling and degrades past a couple dozen tools. **Alternative:** scatter plot — deferred as a possible v2 evolution. **Confidence:** high.
- **Decision:** `category` shown as chip color, not as a third grid axis or a filter dropdown. **Why:** a 2D grid can only show two axes; color preserves at-a-glance category clustering with no extra UI chrome. **Alternative:** category as filter dropdown — simpler but less immediately visible; user chose color. **Revisit when:** after real usage, if the color palette gets muddy with many categories. **Confidence:** med — this is the part of the design the user was least sure of.
- **Decision:** Build the full experience now (colors, `useCount`, popover) rather than a stripped-down trial version. **Why:** explicit user call, made despite acknowledging real uncertainty about whether the whole concept holds up under daily use. **Revisit when:** after 1–2 weeks of real usage — if it doesn't stick, prune complexity rather than add more. **Confidence:** med.

**Verified** across all 4 implementation tasks via the real UI path (chip click → popover → button/dot click, not just the underlying functions), plus a seeded test tool where `file://` browser navigation wasn't available: confirmed the popover's initial state ("Used 0× · last never", dot 0 filled), that "✓ Used today" moves the chip into the Today row and updates the usage label to "Used 1× · last {today}", that clicking mastery dot `lvl` sets `mastery` to exactly `lvl` and moves the chip to that column (verified Today × Skilled after clicking dot index 2), that "View details →" switches to List and opens the same tool's detail panel (`currentId` matched), and that all three fields (`lastUsedAt`, `useCount`, `mastery`) and the resulting grid position survive a full page reload (`HubStorage` persistence, not just in-memory state). Zero console errors throughout.

**Files:** `tool-portfolio.html` only — tab bar, `renderMatrix()`, `getFreshnessBucket()`, `categoryPaletteKey()`, popover component (`openChipPopover`/`closeChipPopover`/`logToolUsage`/`setToolMastery`), new fields on `tool-portfolio-v1` storage objects. Per the "category as chip color" decision above (confidence: med, the part of the design the user was least sure of), revisit after 1–2 weeks of real use before adding anything further (filter dropdown, true streak counter).

---

### ~~Priority 79 — Project Hub: Priority Matrix reframed as Impact × Effort~~ ✓ Done `[group: project-ux]`
User feedback: the Eisenhower Urgent/Important matrix's "Delegate" and "Eliminate" quadrants "seem more like an evaluation for software" than something that fits real project/task triage. Root cause discussed first: Eisenhower's matrix was built for a manager's daily inbox (meetings, requests from others) — "Delegate" only makes sense with a team under you, which doesn't match this app's solo-strategist user (same lesson as the War Room/Scrum Board deletions, Priority 50).

**Implementation (`project-hub.html`):** Swapped to the **Action Priority Matrix** (Impact × Effort) — a real named framework, not invented, with no quadrant that assumes anyone but you. Quadrants: **Quick Win** (High Impact, Low Effort — do first), **Major Project** (High Impact, High Effort — schedule deliberately), **Fill-in** (Low Impact, Low Effort — batch when idle), **Thankless Task** (Low Impact, High Effort — avoid/cut). Axis labels changed from "Urgency →" / "Not Important · Important" to "Impact →" / "Low Effort · High Effort". Quadrant colors moved off ad-hoc hardcoded hex (`#ef4444`, `#f59e0b`, plus matching `rgba()` tints) onto the existing `--node-*`/`--border-*` green/blue/gray/red token pairs already used the same way elsewhere (Tool Portfolio chips, Capture Hub type badges) — fixes a pre-existing "no new hex" violation as a side effect of the rename, not a separate pass.

**Data migration:** `MX_LEGACY_MIGRATION` maps old→new quadrant keys (`do-now→quick-win`, `schedule→major-project`, `delegate→fill-in`, `eliminate→thankless`), applied idempotently inside `loadMx()` — only writes back to `matrix-hub-v1` if a legacy value is actually found, so existing users' triaged items land in the analogous new quadrant automatically, no data loss. `syncMxWithTasks()`'s auto-import default (previously `'schedule'`, the "important but not urgent" holding pen for freshly-synced open tasks) changed to `'fill-in'` — the least presumptuous quadrant, since an untriaged task's real impact/effort isn't known yet.

**Key decisions:**
- **Decision:** Reuse the exact same 2×2 spatial drag-drop UI, just relabel axes/quadrants/colors — not a rebuild. **Why:** the spatial triage motion (see everything at once, drag to reprioritize) was never the complaint; only the *label semantics* didn't fit. Rebuilding the interaction layer would be scope creep on a framing fix. **Confidence:** high.
- **Decision:** Legacy quadrant → new quadrant mapping is `do-now→quick-win`, `schedule→major-project`, `delegate→fill-in`, `eliminate→thankless`, not a different pairing. **Why:** preserves each old quadrant's *intent* as closely as the two frameworks allow — "urgent & important, act now" → "high impact, low effort, act now"; "important, not urgent, plan for it" → "high impact, high effort, deliberate work"; "urgent but not important, get it off your plate" → "low impact, low effort, harmless"; "not urgent, not important, drop it" → "low impact, high effort, actively avoid" (the strongest "stop doing this" quadrant in the new scheme). **Alternative:** a straight positional mapping (same grid slot, ignore intent) — rejected, would silently misfile items like "eliminate" (drop entirely) into "fill-in" (harmless busywork) rather than "thankless" (actively avoid). **Confidence:** med — reasonable but not the only defensible mapping; a user could disagree on any one pairing without it being wrong.
- **Decision:** `syncMxWithTasks()`'s auto-added-task default changed from `'schedule'` to `'fill-in'`. **Why:** the original comment already called this bucket "untriaged" — `'schedule'` (Important, Not Urgent) made an implicit importance claim about a task nobody had reviewed yet; `'fill-in'` (Low Impact, Low Effort) is the least presumptuous landing spot in the new scheme, matching the original's actual intent better than a literal analog would. **Confidence:** med.
- **Decision:** Did not touch the retired standalone `matrix-hub.html` (unreachable from the sidebar since Priority 24's "Priority Matrix → Project Hub view" consolidation). **Why:** matches this codebase's standing precedent for retired tool files (kmqt-board.html, etc.) — left as historical/dead code, not actively maintained. **Confidence:** high.

**Verified:** real headless-browser test — seeded one legacy item per old quadrant (`do-now`/`schedule`/`delegate`/`eliminate`) plus one untriaged task, reloaded, opened the Priority Matrix view: all four items migrated to the correct new quadrant in storage and rendered under the correct new quadrant heading; the untriaged task auto-synced into Fill-in; axis labels read "Impact →" / "Low Effort" / "High Effort"; the add-item modal defaulted to Quick Win with all four new options present. Zero errors from the matrix code path (one unrelated pre-existing error surfaced from incomplete seed data in an unrelated sidebar member-list function, not from this change).

**Files:** `project-hub.html`, `CLAUDE.md`

---

### ~~Priority 80 — World-class platform Group A: PWA + offline + self-hosted libs + storage safety~~ ✓ Done `[group: platform-foundation]`
First group of the "world top class platform" roadmap (Groups B–D pending: hygiene/CI, AI layer, mobile+graph polish). Makes Thinking Hub an installable, fully offline-capable PWA and closes the P76-deferred CDN dependency.

- **PWA install** — `manifest.json` (standalone display, dark `#0b0b0d` theme) + `icons/` (192/512/maskable-512 PNGs rendered from the sidebar "TH" logo mark in real Syne 800 — lime tile, coral corner dot, matching `.sidebar-logo-mark` exactly). `<link rel="manifest">` + `<meta name="theme-color">` added to `index.html` head. Existing `favicon.svg` (lightbulb) left unchanged — swapping it for the TH mark is a separate branding call.
- **Offline support** — `sw.js` at repo root: precaches all 54 app assets (every tool HTML, all shared JS, theme.css, vendor libs, icons); same-origin GETs use stale-while-revalidate with `ignoreSearch` matching (handles the `?v=APP_LOAD_TS` iframe cache-busters); bare `/` navigations fall back to cached `index.html`; Google Fonts get a cache-first runtime cache; all other origins (Supabase, Anthropic API, favicon services) pass through untouched. Registered from `index.html` on http/https only — `file://` opens keep working without it.
- **Self-hosted pinned libs** — `vendor/vis-network.min.js` (9.1.9) + `vendor/html2canvas.min.js` (1.4.1), extracted from official npm registry tarballs; `graph-hub.html` / `canvas-hub.html` script tags swapped from unpkg. Zero CDN references remain anywhere (P76 deferred item #2 closed).
- **Storage quota guard** — `HubStorage.usage()` (bytes / ~5 MB quota / percent, UTF-16-accurate) + `_checkQuota()` in `set()`: warns via toast once per session (30s-throttled scan) when usage crosses 80%; a `QuotaExceededError` on write now shows an explicit "change was NOT saved" error toast instead of failing silently.
- **Backup freshness** — usage meter bar (accent → amber ≥70% → red ≥90%) + "Last full backup: X" line in the ⚙ Data & Backup pane; Full Backup export stamps `hub-last-backup-v1` (ephemeral key, excluded from exports/sync); gentle stale-backup toast on load when data >100 KB and last backup >30d (or never), at most every 3 days.

**Key decisions:**
- **Decision:** Stale-while-revalidate for same-origin assets, not cache-first with versioned cache names. **Why:** no build step means no way to bump a cache version per deploy — SWR serves instantly from cache and refreshes in the background, so code updates land one reload later with zero deploy ceremony. **Alternative rejected:** network-first (loses the instant-load and offline-first benefit); versioned precache (requires manual version bumps every edit — guaranteed to be forgotten). **Confidence:** high.
- **Decision:** SW cache stores under search-stripped URLs and matches with `ignoreSearch`. **Why:** the shell loads every tool iframe as `file.html?v=<timestamp>` (fresh per session) — without this, every session would cache-miss and every old entry would be garbage. **Confidence:** high.
- **Decision:** Vendor libs pulled from npm registry tarballs, not unpkg. **Why:** same bytes, and the npm registry is the canonical source; also the only reachable one in the dev sandbox. **Confidence:** high.
- **Decision:** Quota warning threshold 80% with a hard-failure toast as backstop, not proactive blocking. **Why:** blocking writes near quota would lose data *now* to prevent losing it *later*; warning early + loud failure keeps the user in control. **Confidence:** med.
- **Decision:** `hub-last-backup-v1` is ephemeral (excluded from exports) like `hub-resurface-v1`. **Why:** restoring a backup shouldn't resurrect a stale "you backed up recently" state — freshness must reflect this browser's reality. **Confidence:** high.
- **Maintenance rule introduced:** any new app file must be added to `sw.js`'s `PRECACHE` list (noted in the file map).

**Verified** (Playwright against a local server, 21 checks, all passing): SW registers and precaches 54 entries; page becomes SW-controlled; full offline reload of the shell works; tool pages serve offline despite `?v=` busters; manifest + all 3 icons + vendor libs fetch 200; graph-hub renders its vis-network canvas from the vendored lib with seeded data, no JS errors; usage meter populates; Full Backup export stamps `hub-last-backup-v1` and flips the line to "today"; quota toast fires at 86% fill on a fresh session; no real JS errors in the shell (sandbox-only font-fetch noise excluded).

**Files:** `manifest.json` (new), `sw.js` (new), `vendor/vis-network.min.js` (new), `vendor/html2canvas.min.js` (new), `icons/icon-192.png` / `icon-512.png` / `icon-maskable-512.png` (new), `index.html`, `graph-hub.html`, `canvas-hub.html`, `hub-storage.js`, `CLAUDE.md`

---

### ~~Priority 81 — World-class platform Group B: engineering hygiene (tests + CI + doc consolidation + backup audit)~~ ✓ Done `[group: platform-hygiene]`
Second group of the world-class-platform roadmap. Protects everything else: automated smoke tests on every PR, one source of truth for agent docs, and a data-safety audit that found (and fixed) real backup gaps.

- **Backup key audit + fix (`index.html`)** — enumerated every storage key actually used across all files and diffed against the export/sync lists. **Found live user data silently missing from Full Backup:** `reflection-hub-v1` (Reflection Board — a headline tool), `capture-hub-v1`, `people-hub-v1`, plus `scrum-hub-v1`/`hub-warroom-v1` (which the P50 decision said were retained in backups — the doc was right, the code wasn't). All five added to `SCOPE_KEYS.full`, `MCP_SYNC_KEYS`, and `EXPORT_KEY_LABELS`; `reflection-hub-v1` + `people-hub-v1` also added to AI Context (curated); `APP_FILE_STORAGE_KEYS` gained reflection/capture/people rows. `machi-milestones-v1` deliberately NOT added — Codex P81C decided it's ephemeral.
- **Doc consolidation** — `AGENTS.md` (a forked 229 KB parallel copy maintained by a Codex agent, with colliding priority numbers and the drifted lists that caused the backup bug) replaced with a short pointer declaring `CLAUDE.md` the single source of truth for all agents. Its unique content — the Machi Hub history (Codex P79–86) — was condensed into CLAUDE.md's "Machi Hub history" section; file map + storage-key list gained the previously-undocumented `capture-hub.html`, `people-hub.html`, `town-hub.html`, `machi-*.js`, `people-hub-v1`, `capture-hub-v1`, `machi-milestones-v1` entries.
- **Repo cleanup** — deleted committed scratch files `.codex-inspect-machi.py` (local Windows-path inspection script) and `.codex-machi-engine.tmp` (stale working copy of machi-engine.js); git history preserves both.
- **Smoke suite (`tests/smoke.js`)** — dev-only Node + Playwright (app itself stays no-build): embedded static server; **auto-discovers every root `*.html`** and fails on any real JS error (new tools are covered with no list to maintain); static check that every app file is in `sw.js`'s `PRECACHE` (enforces the P80 maintenance rule automatically); shell checks — sidebar builds, `HubStorage` round-trip, **Cmd+K opens the search overlay** (regression guard for the P57 silent breakage), service worker registers. `tests/node_modules/` gitignored; `package-lock.json` committed for CI.
- **CI (`.github/workflows/smoke.yml`)** — runs the suite on every PR and push to main (setup-node 20, `npm ci`, `playwright install chromium`, `node smoke.js`).

**Key decisions:**
- **Decision:** Smoke tests auto-discover pages from the filesystem instead of a maintained list. **Why:** the P57 lesson — silent breakage lives exactly in the gap between "what exists" and "what someone remembered to list"; discovery can't drift. Same reasoning for the PRECACHE check being computed from the real file listing. **Confidence:** high.
- **Decision:** AGENTS.md becomes a pointer, not a synced copy. **Why:** two 200 KB copies guarantee re-drift (it already caused colliding priority numbers and the backup bug); any agent can read CLAUDE.md directly. **Alternative rejected:** scripted sync between the two — machinery to maintain a redundancy. **Confidence:** high.
- **Decision:** Respect the Codex decision that `machi-milestones-v1` stays out of backups, even while fixing the other missing keys. **Why:** it was an explicit, reasoned ephemerality call (recovery-milestone dedupe state), not drift — overriding it silently would be exactly the doc-vs-code divergence this group exists to end. **Confidence:** high.
- **Decision:** Console "Failed to load resource" noise is filtered in tests; only `pageerror` and real console errors fail. **Why:** font/CDN fetches vary by sandbox and network; failing CI on network weather would train everyone to ignore red. **Confidence:** high.

**Files:** `index.html`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `tests/package.json` (new), `tests/package-lock.json` (new), `tests/smoke.js` (new), `.github/workflows/smoke.yml` (new) · **Deleted:** `.codex-inspect-machi.py`, `.codex-machi-engine.tmp`

---

### ~~Priority 82 — World-class platform Group C: AI as a platform layer~~ ✓ Done `[group: platform-ai]`
Third group of the world-class-platform roadmap. The planned "Ask my Hub chat panel" turned out to **already exist** (the `#ai-drawer` in `index.html` with query/capture/act intents) — so this group fixed the two real gaps found on inspection: the AI could only see ~6 of the app's ~20 data sources, and the chat had no conversation memory.

- **Full-hub AI context (`hub-ai.js`)** — `_getRichContext()` (used by both `query` and `act`) expanded from projects/decisions/risks/goals/KMQT/links to also cover: **meetings** (series-aware — next occurrence date + open action items flattened from per-week logs), **schedule** (next 14 days), **learning log** (with key insights), **reflection board** (latest board, per-column), **open assumptions**, **stakeholders grouped by org**, **people roster**, **recent journal entries** (last 3, with mood), **focus summary** (last 7d count+minutes), and **capture inbox**. Every section is tightly capped (4–10 items) and try/catch-isolated, so context stays token-frugal and one malformed key can't break the rest. Also newly exported as `HubAI.getRichContext()` for testability/reuse.
- **Multi-turn chat memory** — `HubAI.query(userMessage, history)` now accepts prior `{q, a}` turns (last 4 sent as real user/assistant messages); the shell drawer passes its existing `_aiTurns` query history, so follow-up questions ("and what about next week?") finally work. Action/capture turns are excluded from history (their output is UI cards, not prose).
- **AI Weekly Review draft (`journal-hub.html`)** — "✦ Draft with AI" button in the Weekly tab's Capture column header. `rhBuildAiDigest(monStr, sunStr)` collects the displayed week's REAL activity: tasks completed that week (`completedAt`), decisions logged, meetings held (series occurrences expanded), new risks, focus sessions (count/minutes/task titles), and daily journal entries (text + learning + mood). `rhAiDraft()` sends the digest to `HubAI.chat()` with a JSON-only prompt and fills **wins / learnings / blockers — only fields that are empty**; anything the user already wrote is never overwritten (toast reports filled vs. kept counts). No-key → hint toast; no activity → "nothing to draft from" toast, zero tokens spent. `hub-ai.js` added to journal-hub's script chain (established per-tool pattern from P47).

**Key decisions:**
- **Decision:** Expand the existing drawer's context rather than building a separate "Ask my Hub" panel. **Why:** the drawer already IS the ask-my-hub surface (query/capture/act since before this group) — a second chat UI would duplicate it; the actual deficiency was what the AI could see. **Confidence:** high.
- **Decision:** AI draft fills only empty fields, never merges into non-empty ones. **Why:** a weekly review is a personal reflection ritual — silently mixing machine text into the user's own words is the one unforgivable failure mode here; skipped fields are reported in the toast so nothing is mysterious. **Alternative rejected:** append below user text with a separator — still pollutes the field the user considers "theirs". **Confidence:** high.
- **Decision:** History capped at last 4 query turns, sent as real message pairs (not stuffed into the system prompt). **Why:** real turns let the model use its native conversation handling; 4 turns bounds token growth in a context that already carries the workspace digest. **Confidence:** med.
- **Decision:** Draft digest is built from the *displayed* week (respects `rhWeekOffset`), not always the current week. **Why:** back-filling last week's review is exactly when a draft helps most. **Confidence:** high.

**Verified** (24 Playwright checks + full smoke suite, all passing): all 13 new context sections render correct lines from seeded data (incl. series next-occurrence and flattened per-week action items); drawer's first query sends empty history and the second carries the first turn's q/a; the journal draft digest contains the seeded done-task/decision/meeting/journal lines; wins/block fill from a stubbed AI response while a pre-filled learn field is left untouched; the draft persists to `review-hub-v1` after the debounced autosave.

**Files:** `hub-ai.js`, `index.html`, `journal-hub.html`, `CLAUDE.md`

---

### ~~Priority 83 — World-class platform Group D: shortest path + mobile overflow fixes~~ ✓ Done `[group: platform-polish]`
Final group of the world-class-platform roadmap (A: PWA/offline, B: tests/CI/docs, C: AI layer).

- **Graph Hub shortest-path highlighting (`graph-hub.html`)** — closes the P67 explicitly-deferred item. New "⇢ Shortest Path to…" button in the node panel arms path mode (`pathSourceId` + toast "click the target node", Esc cancels); the next `selectNode` click completes the pair. `computeShortestPath(a,b)` is a plain BFS with parent-pointer reconstruction over the **union** of `_impactAdjacency()`'s forward+backward maps — deliberately direction-agnostic, unlike the directional Reasoning/Impact traces, because "how are these two connected" is a connectivity question, not a causal one. Uses the same broad edge set (manual links + auto tag/host context edges) so any visible connection counts as a hop. Result renders in the existing `.trace-panel` (title "SHORTEST PATH", start → N-hops rows, each focusable) with the established accent-highlight idiom over a fresh `buildGraph()` baseline; disconnected nodes get an honest "No connection found" panel.
- **Mobile overflow audit + fixes** — drove all 31 pages at 390×844 measuring `scrollWidth` overflow. **26 were already clean** (the shell and heavy tools had real mobile work from prior priorities); 5 overflowed: `reflection-hub` (+376px), `stakeholder-hub` (+163), `assumptions-hub` (+202), `retro-hub` (+113), `review-hub` (+138). Root causes: fixed-height non-wrapping topbars (all five) and reflection-hub's fixed 210px/240px side panels + `min-width:880px` board grid. Fixes are per-file media queries: topbars wrap (`height:auto; flex-wrap:wrap`) at ≤640px; reflection-hub additionally stacks its layout at ≤700px (`.rb-main` becomes block-flow with full-width panels, board grid collapses to one column). All 31 pages now measure zero horizontal overflow.

**Key decisions:**
- **Decision:** Shortest path walks the union of forward+backward adjacency (direction-agnostic), including auto context edges. **Why:** the question "how are A and B connected" doesn't care which way causality points — a `depends-on` chain traversed backward is still a real connection; excluding auto edges would wrongly report "no path" for items connected only through a shared project or tag. **Alternative rejected:** causal-only directional pathfinding — that's what Reasoning/Impact traces already do from a single node. **Confidence:** high.
- **Decision:** Reuse the existing `.trace-panel` + accent highlight idiom rather than a new panel/color. **Why:** third feature sharing one visual language (Critical Path, traces, now path) — a new panel would add chrome without information; `buildGraph()` reset before applying guarantees no overlay stacking, same as P75/P77. **Confidence:** high.
- **Decision:** Mobile fixes are per-file media queries, not a shared `theme.css` rule. **Why:** the offending selectors are tool-local (`.rb-topbar`, `.rb-main`, per-tool `.topbar` blocks with differing gaps/heights) — a global rule would need to know every tool's local class names anyway, and theme.css stays tool-agnostic by convention. **Confidence:** high.
- **Decision:** Reflection Board stacks panels vertically on phones rather than hiding them. **Why:** the left panel holds quick-add and snapshots — hiding it would remove capability on mobile; stacking keeps everything reachable and measured usable in a real 390px screenshot. **Confidence:** med.

**Verified** (14 Group-D Playwright checks + full 31-page mobile re-audit + smoke suite, all passing): BFS returns the exact t1→t2→d1 chain on a seeded graph and `null` for a disconnected island; path mode arms/clears correctly; the panel shows "SHORTEST PATH" with start/1 hop/2 hops rows; mid-path node border verified accent at width 3; the two-click completion flow works through the real selectNode path; all five previously-overflowing pages measure +0px at 390px and the stacked reflection-hub layout was visually confirmed.

**Files:** `graph-hub.html`, `reflection-hub.html`, `stakeholder-hub.html`, `assumptions-hub.html`, `retro-hub.html`, `review-hub.html`, `CLAUDE.md`

---

### ~~Priority 84 — Local-first durability: no-cloud decision + snapshots + health check~~ ✓ Done `[group: local-durability]`
First group of the phase-2 roadmap, reshaped after the user ruled out cloud sync entirely (confidential work data; company approval would be required; Supabase was built once before and deliberately removed). Items 1–3 of "revised Group A" shipped. Item 4 (two-way sync file via a user-picked folder) was **declined** — see decision below.

**Decision (item 4 — multi-device folder sync): NOT building it.** **Why:** the user works almost entirely on **one computer** and moves data via the existing Full Backup file (carried to/from esen-vault through Claude — export to update the vault, import to update the app). That single-machine + backup-file workflow is fully served by the existing export/import + AI-context flows; folder-sync solves a multi-device problem the user doesn't have, and File System Access API is desktop-Chromium-only anyway (wouldn't include the phone). **Alternative rejected:** per-key last-write-wins sync file — sound, but no real use case to justify the added surface. **Revisit when:** the user starts regularly editing on a second computer. **Confidence:** high (explicit user call).

- **No-cloud standing decision** — recorded as the ⛔ section at the top of this file + "What NOT to do" entry, in `hub-storage.js`'s credential-cleanup comment, and in `README.md` (rewritten from "optional Supabase sync" marketing to an explicit local-only privacy stance). Stale Supabase references cleaned from `README.md`, `hub-data.js`, `sw.js`, the file map (`supabase-schema.sql` was already deleted from disk but still listed), and the external-deps table.
- **Rolling local snapshots (`hub-snapshots.js`, new)** — `HubSnapshots.init/take/list/restore` over IndexedDB (`thinking-hub-snapshots` DB). On shell load (deferred 2.5s) takes one auto-snapshot per day of **ALL localStorage keys verbatim** (raw strings — no key list to drift, the P81 lesson) and prunes: autos kept 14 days, then Mondays-only to 60 days; manual/safety snapshots keep newest 10. `restore(id)` first takes a `pre-restore` safety snapshot, then overwrites every key and removes keys that didn't exist at snapshot time (true point-in-time semantics), caller reloads. ⚙ Data & Backup gained a "🕒 Local Snapshots" section: list (date/size/keys), "📸 Take snapshot now", per-row Restore with a plain-language confirm.
- **Data health check (⚙ Data pane)** — "🩺 Health Check" runs three scans: (1) unparseable JSON in any stored key (points at snapshot restore as the fix); (2) dangling cross-tool links via `HubLinks.resolveItems()` — **only for the 18 tools with resolver branches** (`HEALTH_RESOLVABLE_TOOLS`), with a project-hub special case accepting milestone ids (the resolver only lists projects+tasks), so links to unresolvable tools are never falsely flagged; (3) unrecognized localStorage keys (informational only). "Repair" removes dangling links after auto-taking a `pre-repair` snapshot.

**Key decisions:**
- **Decision:** Local-only is a permanent architectural stance, not a temporary gap — recorded in four places (CLAUDE.md ⛔ section, What-NOT-to-do, hub-storage.js comment, README). **Why:** confidential work data + the company-approval requirement make cloud sync a liability, and the user already built-then-removed Supabase once; without a loud record, future sessions would keep re-proposing it (this session did exactly that). **Confidence:** high. **Revisit when:** the user gets explicit company clearance and asks — never proactively.
- **Decision:** Snapshot ALL localStorage keys verbatim rather than a curated list. **Why:** the P81 audit proved curated key lists silently drift; a full capture can't miss a new tool's data. Ephemeral keys ride along harmlessly (a few hundred bytes). **Confidence:** high.
- **Decision:** `restore()` also deletes keys created after the snapshot (true point-in-time), rather than merge-overwriting only. **Why:** a half-restore that leaves newer keys produces a state that never existed — worse for debugging corruption than a clean rollback; the automatic `pre-restore` snapshot makes the trade safe. **Confidence:** med.
- **Decision:** Health check judges dangling links only for tools with `resolveItems` branches, and treats "resolver returned empty" as evidence (tool data really is empty → link really is dangling) while unresolvable tools are skipped entirely. **Why:** `resolveItems()` returns `[]` for both "no data" and "unsupported tool" — an explicit supported-tool list is the only way to distinguish them and never delete a valid link. **Confidence:** high.
- **Decision:** Malformed-JSON findings are report-only (no auto-fix). **Why:** the tool can't invent the user's data back; the honest remedy is restoring a snapshot, which the finding text points at. **Confidence:** high.

**Verified** (16 Playwright checks + full smoke suite, all passing): auto snapshot taken on load; manual snapshot → mutate → restore round-trip reverts the mutation, removes a key added after the snapshot, and leaves a `pre-restore` snapshot; retention pruning (>14d non-Monday removed, >14d Monday kept, >60d removed, verified by injecting fake old records directly into IDB); health check flags a seeded malformed key, exactly one dangling link (naming it), skips an unresolvable-tool endpoint, reports an unknown key; repair removes only the dangling link and takes a `pre-repair` snapshot; the snapshot list UI renders.

**Files:** `hub-snapshots.js` (new), `index.html`, `hub-storage.js`, `hub-data.js`, `sw.js`, `README.md`, `CLAUDE.md`

---

### ~~Priority 85 — Group B: Speed & capture flow~~ ✓ Done `[group: speed-capture]`
Phase-2 Group B. Implemented on Opus with careful per-item verification (the user flagged B1 as risky and switched to Opus specifically for it).

- **B1 — Extract heavy inline CSS to `styles/`** — moved the inline `<style>` blocks of the 5 largest tools (`project-hub` 52 KB, `idea-swiper` 46 KB, `index` 45 KB, `schedule` 25 KB, `meetings-hub` 22 KB) into `styles/<name>.css`, each `<link>`ed at the exact position of the old block (immediately after the `theme.css` link — cascade order preserved). project-hub and idea-swiper each had TWO back-to-back `<style>` blocks (tiny starter + big one); both were concatenated in order into one file. Now browser-cached across tool re-opens instead of re-parsed from HTML every switch. `sw.js` PRECACHE + `tests/smoke.js` `mustCache` extended to cover `styles/*.css` so CI enforces offline coverage (PRECACHE now 60 entries).
- **B2 — Cmd+K quick actions (`hub-search.js`)** — typing `task: …`, `capture: …`, `decide: …`, or bare `focus` shows a distinct accent action row above search results; Enter executes. `task:`/`capture:` push to the `capture-hub-v1` inbox (exact Capture Hub item shape, `task:` sets `cat:'task'`); `decide:` creates a `dh-` decision record and navigates to Decision Hub; `focus` opens Focus Timer. Modeled as a synthetic first entry in `_results` so arrow-nav and index math are unchanged; plain queries (e.g. "task" without a colon) search exactly as before.
- **B3 — PWA share-target + app shortcuts (`manifest.json`, `capture-hub.html`)** — manifest gains a `share_target` (GET → `capture-hub.html` with title/text/url params) and 3 `shortcuts` (Capture / Journal / Today). `capture-hub.html`'s `_ingestShareParams()` runs on load: if `title`/`text`/`url` are present it combines them (`title — text url`), pushes an inbox item, and `history.replaceState`s the query away so a refresh doesn't re-add. The shell's `?v=<ts>` cache-buster is correctly ignored (only fires on real share fields).

**Key decisions:**
- **Decision:** Concatenate the two adjacent `<style>` blocks (starter + main) into ONE `styles/*.css` rather than two files. **Why:** they're back-to-back with only whitespace between, so concatenation in source order preserves cascade exactly; one file per tool is cleaner than a tiny orphan file. A guard in the extraction script aborted if anything but whitespace sat between blocks. **Confidence:** high.
- **Decision:** Verify B1 as visually lossless via before/after full-page screenshots at all 3 themes (animations disabled for determinism) + computed-style spot checks, not just "smoke passes". **Why:** the risk of CSS extraction is silent visual regression, which page-load tests don't catch. Result: pixel-identical except 8–9 px of glyph antialiasing on one logo character (a load-timing artifact of inline→external, confirmed harmless by a 4× magnified crop). **Confidence:** high.
- **Decision:** Quick actions are a synthetic entry prepended to `_results`, not a separate rendering path. **Why:** keeps the existing arrow-key nav, `_selectedIndex` math, and Enter handling working with zero changes; the action just carries an `_isAction` flag that `selectItem` branches on. **Confidence:** high.
- **Decision:** `task:`/`capture:` route to the Capture inbox, NOT directly to a project task. **Why:** routing to a real project needs a picker; the palette should stay a fast keyboard capture surface — Capture Hub already owns routing. **Confidence:** high.

**Verified** (before/after visual harness on B1: 15 page/theme combos pixel-compared; B2: 14 Playwright checks driving the real palette; B3: 9 Playwright checks with isolated contexts; full smoke suite green after each). 

**Files:** `styles/` (new, 5 files), `project-hub.html`, `idea-swiper.html`, `index.html`, `schedule.html`, `meetings-hub.html`, `sw.js`, `tests/smoke.js`, `hub-search.js`, `manifest.json`, `capture-hub.html`, `CLAUDE.md`

---

### ~~Priority 86 — Group C: AI deepening + AI-feature markers~~ ✓ Done `[group: platform-ai-2]`
Phase-2 Group C, plus a user-requested tweak: **mark every AI-key-consuming feature** so token cost is never a surprise.

- **AI feature marker (`theme.css` + all AI surfaces)** — new shared `.ai-badge` primitive (coral `--accent2` pill reading `✦ AI`, `cursor:help`, tooltip "Uses your Anthropic API key · consumes tokens"). Applied to every control that calls the API: the shell AI drawer panel header, the new Today Briefing card, Journal Hub "Draft with AI", Focus Hub "Energy Insights". Recorded as a standing convention (see "⚠ AI feature marker convention" near the top) so any future AI control must carry it.
- **C1 — Broaden AI action vocabulary (`hub-ai.js` + `index.html`)** — the AI drawer's `act()` can now propose three more action types: `create_meeting` (→ `meetings-hub-v1`, minimal shape; meetings-hub's `normalizeMeeting` backfills series fields on next open, so `recurring`/`occurrenceDates` are NOT set prematurely), `create_assumption` (→ `assumptions-hub-v1`), `create_learning` (→ `learning-hub-v1`). Added to all four places: the `act()` system-prompt spec, `_executeAction`'s branch, and the icon/label maps. Each write shape is copied verbatim from the target tool's own creation function.
- **C2 — Morning briefing card on Today (`index.html`)** — a `✦ Briefing` `.stat-card` at the top of `buildTodayView()`'s grid (right after Resurface), carrying the `.ai-badge`. Manual-trigger only (no auto token spend — the established P45/P47/P82 pattern): "✦ Brief me" builds the prompt from `HubAI.getRichContext().lines` + a briefing system prompt and calls `HubAI.chat()`. Result cached per-day in the ephemeral `hub-briefing-v1` `{date, text}`; `buildTodayView()` renders cached text (and a "↻ Refresh" button) when `date === today`, else the empty state. No key → hint toast, zero tokens.

**Key decisions:**
- **Decision:** One shared `.ai-badge` in theme.css, applied to every AI trigger, rather than ad-hoc per-tool marks. **Why:** the user's ask is that AI/token cost be *recognizable at a glance everywhere* — a single coral primitive with a consistent tooltip is instantly learnable and reaches all tools via theme.css. Coral `--accent2` (not the lime `--accent`) makes it read as a distinct "this costs something" signal, not a normal action. **Confidence:** high.
- **Decision:** Briefing lives inside the Today grid (shows only when the grid renders), not as an always-present standalone strip. **Why:** it belongs with the other Today cards and the manual button means no cost until asked; on a truly all-clear day there's nothing to brief anyway. **Confidence:** med. **Revisit when:** if users want a briefing even on empty days, render the grid whenever a key is configured.
- **Decision:** `create_meeting` writes a minimal (non-recurring) meeting and lets `meetings-hub`'s `normalizeMeeting` backfill series fields on next open. **Why:** avoids duplicating series plumbing in the shell and matches how manual meeting creation already works. **Confidence:** high.
- **Decision:** `hub-briefing-v1` is ephemeral (excluded from backup/sync, added to health-check KNOWN). **Why:** a cached daily briefing regenerates trivially and shouldn't resurrect stale on a backup restore — same class as `hub-resurface-v1`/`hub-last-backup-v1`. **Confidence:** high.

**Verified** (26 Playwright checks + full smoke suite, all passing): all three new action executors write the exact expected shapes and the proposed-action cards render their labels; each created record renders in its target tool (meetings/assumptions/learning) with zero console errors; the briefing card shows "Brief me" → calls chat once → caches with today's date → renders the text → a reload shows the cached text with NO further API call → a stale (yesterday) cache returns the empty state → no-key shows the hint toast; the `.ai-badge` with the token tooltip is present on focus-hub and journal-hub. Visual confirmation of the coral badge + briefing card on the Today view.

**Files:** `theme.css`, `hub-ai.js`, `index.html`, `focus-hub.html`, `journal-hub.html`, `CLAUDE.md`

---

### ~~Priority 87 — Group D: Fit & finish~~ ✓ Done `[group: platform-finish]`
Final phase-2 group. Three independent items.

- **D1 — Real Fraunces 800** — headings using `font-weight:800` with `--font-display` previously rendered browser-synthesized faux-bold (real 800 was never in any fonts URL — P76 finding). Appended `;9..144,800` to the canonical Google Fonts URL across 30 files via a Node script (literal `String.replace` + per-file match-count guard — never regex-replace, per the file-safety rule); `capture-hub.html`'s richer italic/opsz URL got roman `0,9..144,800` added by hand. Validated Google actually serves the Fraunces 800 face for the new URL (400/500/600/700/800 all present). Deliberate visual change — headings now draw true 800. (Did NOT self-host/subset fonts — Google serves unicode-range subsets and `sw.js` runtime-caches them; out of scope.)
- **D2 — Accessibility pass** — `theme.css` gained a global `@media (prefers-reduced-motion: reduce)` block (near-instant animations/transitions, caps infinite loops like the load-bar, `scroll-behavior:auto`) — reaches every tool + shell via theme.css. `hub-utils.js` gained `HubUtils.trapFocus(modalEl)` (cycles Tab/Shift+Tab within a modal's focusables, returns an untrap fn), applied to `index.html`'s `#data-modal` and `hub-links.js`'s picker modal. `index.html`: active nav-item gets `aria-current="page"`, AI drawer panel gets `role="dialog" aria-label`. (The `#data-modal` role/aria-modal and icon-button aria-labels already existed.)
- **D3 — CI interaction flows (`tests/flows.js`, new)** — three end-to-end behavior flows beyond smoke's "pages load": (1) **task lifecycle** — complete a task via Project Hub's real `.task-check`/`toggleTask`, and the shell Today view reacts to the storage change; (2) **export/import round-trip** — Full Backup export → wipe → `handleImportFile` restores every key byte-identically; (3) **link + graph** — a `hub-links` link becomes graph nodes + an edge and `computeShortestPath` connects them 1-hop. Wired into `.github/workflows/smoke.yml` as a step after the smoke suite; `tests/package.json` `test` script runs both.

**Key decisions:**
- **Decision:** Reduced-motion uses one universal `*{animation-duration:.001ms;animation-iteration-count:1;transition-duration:.001ms}` rule, not per-animation disables. **Why:** it's the industry-standard reduced-motion reset — catches every animation/transition/infinite-loop app-wide (including tool-local ones) with no enumeration to keep in sync. **Confidence:** high.
- **Decision:** Flow 1 drives Project Hub's real task toggle (`.task-check` → `toggleTask`) for the tool side, but asserts the shell's reactivity at the storage level (mutate + `HubStorage.set` notify → re-check Today), rather than fighting the project-creation modal UI. **Why:** the outline's explicit guidance — behavior coverage, not UI pixel fidelity; the create-project modal is selector-archaeology, while `toggleTask` + storage reactivity are the load-bearing behaviors. **Confidence:** high.
- **Decision:** Flow 2 stubs `location.reload` to a no-op so the round-trip can be asserted in-page after `handleImportFile`'s FileReader completes. **Why:** the real handler reloads 1s after import; the test needs to read restored keys before that. **Confidence:** high.

**Verified** (D1: URL correctness validated against Google's live CSS + smoke; D2: 12 Playwright checks — reduced-motion duration/iteration, Tab + Shift+Tab wrap, aria-current, modal close/restore; D3: 11 flow checks, all green on first run; full smoke suite green throughout).

**Files:** 30 tool HTML files (fonts URL), `capture-hub.html`, `theme.css`, `hub-utils.js`, `index.html`, `hub-links.js`, `tests/flows.js` (new), `tests/package.json`, `.github/workflows/smoke.yml`, `CLAUDE.md`

---

### ~~Priority 88 — Declutter: remove redundant per-tool export/import + retire KMQT Board~~ ✓ Done `[group: declutter]`
A two-part decluttering pass driven by the user reviewing what they actually use. Extends the P50 lesson (delete unused surfaces rather than leave them parked).

**Part 1 — Remove redundant per-tool JSON export/import.** The ⚙ Data & Backup menu already covers all export/import (Full Backup = restorable whole-app; Current Tool = per-tool export), so scattered per-tool JSON buttons were redundant — and **Project Hub's `importJSON` was a footgun**: it replaced `project-hub-v1` wholesale while links/schedule/decisions kept referencing the old state, creating dangling cross-tool references. Removed: Project Hub's Export/Import topbar buttons + `#import-file` input + `exportJSON`/`importJSON`; Reflection Board's "↓ JSON" export button + `exportJSON`. **Kept** (distinct features, not backup redundancy): all markdown/PNG "share" exports, `.ics` import, cross-tool "Import KMQT/Retro/tasks" migration, and the shell's single-tool-format import branch (so any pre-existing per-tool export file still imports centrally).

**Part 2 — Retire KMQT Board (the tool), keep Reflection Board.** The user confirmed they use *neither* KMQT nor Reflection Board (the latter was a reimagining of the former), but chose to retire only KMQT for now and keep Reflection Board in the sidebar. Full P50-style tool retirement across ~15 files: deleted `kmqt-board.html`; removed the home "Open Questions" dashboard widget, the AI `add_kmqt_item` action (prompt + `_executeAction` + icon/label maps + KMQT context block in `hub-ai.js`), Decision Hub's "Send as KMQT Question" button+fn, Review Hub's "→ KMQT Q" button+fn, the `kmqt-board` entries in `hub-search.js`/`hub-links.js`(resolver+TOOL_NAMES)/`graph-hub.html`(color+label maps)/`index.html` `HEALTH_RESOLVABLE_TOOLS` + `APP_FILE_STORAGE_KEYS`, the `seedKmqt()` starter seed, the `sw.js` precache entry, onboarding-tour KMQT copy, and the tags-hub empty-state text. **Capture Hub's "question" category re-pointed** from KMQT → **Decision Hub** (`routeQuestion` now writes a `decision-hub-v1` record with `type:'question'`, `status:'pending'`).

**Key decisions:**
- **Decision:** Preserve `kmqt_current_v2` data + Reflection Board's "↓ From KMQT Board" import bridge, even though the KMQT *tool* is deleted. **Why:** P50 data-safety rule — never purge user data on a tool retirement; the bridge (reads the raw key) stays the one in-app path to migrate old KMQT notes into Reflection Board if ever wanted. Deletion is reversible via git; silent data loss is not. **Confidence:** high.
- **Decision:** Re-point Capture Hub questions to Decision Hub, not to Reflection Board's Question column. **Why:** Decision Hub is actively used and questions are decision-adjacent; routing into Reflection Board (which the user doesn't use) would send captures into a dead end. **Alternative rejected:** make "question" non-routable (stays in inbox) — leaves captures unrouted. **Confidence:** med.
- **Decision:** Leave harmless passive label-maps that merely *name* kmqt-board (`achievements-hub` activity list, `town-hub` Machi registry, `schedule` source-label map) rather than chase every string. **Why:** they read the preserved data / are display lookups, never present KMQT as a live tool; editing Machi risks the stamped-copy rule for no benefit. Matches P50's "remove tool surfaces, tolerate inert references." **Confidence:** high.
- **Lesson reinforced:** the user tried the same "thinking board" concept twice (KMQT → Reflection Board) and neither stuck, because the *job* (dump-and-sort-into-columns) is already covered by tools they do use (Capture Hub, Journal, Decision Hub). Board-shaped tools keep not sticking for this solo user — weight that against any future "reflection board" proposal.

**Verified:** smoke (auto-discovers pages; PRECACHE 60→59) + flows suites green; targeted checks confirm the Reflection From-KMQT bridge still imports the preserved data, Capture questions land in Decision Hub as `type:'question'`, and `HubLinks.resolveItems('kmqt-board')` returns empty (no live items). Reflection Board still loads clean with its Markdown export intact.

**Files:** `project-hub.html`, `reflection-hub.html`, `index.html`, `hub-ai.js`, `hub-search.js`, `hub-links.js`, `graph-hub.html`, `decision-hub.html`, `review-hub.html`, `capture-hub.html`, `hub-starter-data.js`, `tags-hub.html`, `sw.js`, `CLAUDE.md` · **Deleted:** `kmqt-board.html`

---

### ~~Priority 89 — Project Hub: "Recent" overview sort~~ ✓ Done `[group: project-ux]`
Added a **🕒 Recent** option to the Overview sort dropdown (between Manual and A–Z Name) that orders recently-updated projects first. Projects had no update timestamp, so a `proj.updatedAt` field was introduced and stamped by a `touchProject(projId)` / `touchProjectOfTask(taskId, projectId)` helper pair on every meaningful mutation: task add/edit/toggle/delete/archive/rename/checklist-toggle/obsidian-note, kanban status-drop, in-project drag reorder, project create/settings/group-tag edit, milestone + goal add/edit/delete, goal progress slider, and member add/remove/role. Sort uses `projectRecency(p)` = `updatedAt` else newest task `completedAt` else 0, so existing projects (no stamp) still sort sensibly by their last task completion and never-touched projects sink to the bottom. `loadState()` backfills `updatedAt: ''` on load.

**Key decisions:**
- **Decision:** Store an explicit `proj.updatedAt` stamped at mutation sites, with a `completedAt` fallback — rather than deriving recency purely from existing timestamps. **Why:** projects have no single activity timestamp; task `completedAt` alone would miss edits, settings changes, and non-completion task work. An explicit stamp captures all real activity going forward; the fallback keeps historical data reasonable without a migration. **Alternative rejected:** stamp centrally in `saveState()` — it doesn't know which project changed. **Confidence:** high.
- **Decision:** Pure reorder operations (Manual project drag in Overview, group-order drag in Groupings) do NOT bump `updatedAt`. **Why:** rearranging cards under Manual sort isn't "updating a project"; bumping recency there would make the Recent order shuffle every time the user tidies the Manual layout. **Confidence:** high.

**Files:** `project-hub.html`, `CLAUDE.md`

---

### ~~Priority 90 — App-wide timestamp base (created / updated / archived) + staleness insights~~ ✓ Done `[group: timestamps]`
Follow-on from P89's project `updatedAt`: the user asked to generalize timestamps across the app (tasks, learning, tools, etc.) as a **base for future "outdated / busy" insights**. Built as foundation + 3 groups (full scope, user-approved).

**Foundation (`hub-utils.js`):** shared `stampCreate`/`stampUpdate`/`stampArchive` + `relativeAge`/`daysSince` helpers and a documented convention (see "⏱ Timestamp convention" near the top). One code path for record lifecycle stamps so tools do it identically.

**Group 1 — core work items:** Project Hub **tasks** gained `createdAt`/`updatedAt`/`archivedAt`, stamped on add/edit/toggle/rename/checklist/obsidian/kanban-drop/archive (also fixed kanban drop never setting `completedAt`); milestones + goals stamped too. Decision Hub (`updatedAt` on save, `archivedAt` on archive), Risk Hub (`archivedAt`), Assumptions (already had created/updated).

**Group 2 — knowledge & catalog:** Learning Hub (updatedAt on item + all sub-edits, archivedAt), Goals Hub (quarter created/updated/archivedAt, objective updatedAt — KRs already stamped), Meeting Hub (created/updated/archivedAt normalized centrally in `normalizeMeeting`; updatedAt on real edits only, archivedAt on archive), Reflection Board (item updatedAt via `updateItem`, board archivedAt), Tool Portfolio (tool created/updated, updatedAt on field edits). Stakeholder + Capture already carried created/updated — left as-is.

**Group 3 — visible insights (`index.html`, `project-hub.html`):** (a) Resurface widget gained a **stale open tasks** source (open, real timestamp, untouched 30+ days) — impossible before tasks had `updatedAt`; (b) Project Hub task rows show a subtle **relative-age badge** on open tasks 7+ days old (amber past 30d); (c) Data Health Check gained an **"Outdated"** section counting stale open tasks (30d+) and inactive active projects (60d+).

**Key decisions:**
- **Decision:** Never fabricate `createdAt` for pre-existing records; missing = "unknown age", never "stale". **Why:** backfilling a fake create date is dishonest and would make every legacy record instantly flood the Resurface widget / Health Check. Staleness features require a real timestamp, so they activate naturally as records get stamped going forward. **Alternative rejected:** backfill `createdAt` from `id`-embedded timestamps or file order — unreliable and still a fabrication. **Confidence:** high.
- **Decision:** Stamp at each mutation site (record in hand), not centrally in `save()`. **Why:** `save()` persists the whole store and doesn't know which record changed; per-site stamping is the only way to attribute `updatedAt` correctly. Repeats P89's `touchProject` reasoning. **Confidence:** high.
- **Decision:** For Meeting Hub, stamp `updatedAt` in the debounced `scheduleSave` (fires only on real input) + `saveAction`, NOT in `flushCurrentDetail`. **Why:** `flushCurrentDetail` also runs on navigation/open, so stamping there would make `updatedAt` mean "last viewed" instead of "last edited". **Confidence:** high.
- **Decision:** Age badge only on **open** tasks, 7+ days, amber at 30d — not on every card everywhere. **Why:** timestamps are invisible plumbing until read; one visible signal in the most-used tool proves the base works without cluttering fresh/done rows or 15 render paths. Broader per-card badges can follow if wanted. **Confidence:** med. **Revisit when:** the user wants age badges in other tools.
- **Decision:** Tool Portfolio's `logToolUsage` keeps writing only `lastUsedAt` (not `updatedAt`). **Why:** "used" ≠ "edited"; a future tool-staleness insight should read `lastUsedAt` (the domain-right signal), leaving `updatedAt` for actual config edits. **Confidence:** med.

**Verified:** all touched files parse (vm.Script); foundation helpers + stale-task/age-badge logic unit-tested in isolation; full **smoke + flows** suites green against the pre-installed browser (incl. the task-lifecycle flow exercising the stamped `toggleTask`, and the export/import round-trip confirming the new fields ride along in Full Backup).

**Files:** `hub-utils.js`, `project-hub.html`, `decision-hub.html`, `risk-hub.html`, `learning-hub.html`, `goals-hub.html`, `meetings-hub.html`, `reflection-hub.html`, `tool-portfolio.html`, `index.html`, `CLAUDE.md`

---

### ~~Phase 0 (Workspaces prep) — data-safety pass: backup verifier + full round-trip test~~ ✓ Done `[group: workspaces]`
First concrete step toward the Workspaces model (below) — the user's explicit "make sure existing data + workflows are safe **before** building the workspace layer." No workspace feature yet; this only hardens/verifies the existing backup path.

- **Read-only backup verifier (`index.html`)** — a "🔍 Verify a backup file" button in ⚙ Data & Backup. `verifyBackupFile()` parses a chosen `.json` via `FileReader` and reports exactly what a restore *would* do — format detection (v2 full / v2 curated-or-current / single-tool / v1 legacy / unrecognized), which storage keys it would restore, which known keys are missing (maybe legitimately empty), any extra/unknown sections, and an **API-key-leak warning** if the file contains an `sk-ant` string — **without writing a single byte to storage** (clears the file input, never calls `HubStorage.set`). Lets the user confirm their real backup file is trustworthy before relying on it. v1 branch also flags when none of the keys look like real Hub keys (`-v\d+`/`_v\d+`/in `SCOPE_KEYS.full`).
- **Full-coverage round-trip test (`tests/flows.js`)** — flow2 rewritten to seed a unique marker into **every** key in `SCOPE_KEYS.full` (28 keys), export a Full Backup, wipe all, re-import via the real `handleImportFile`, and assert **each key restored byte-identical** (guards the P81 "silently-dropped key" bug class going forward). Also asserts the live `anthropicKey` and bulky `obsidianIndex` are stripped from the export (P66) and that `hub-settings-v1` non-secret data survives.

**Key decisions:**
- **Decision:** The verifier is strictly read-only and mirrors what `handleImportFile` *would* do, rather than being a stricter/independent validator. **Why:** its whole value is honesty about the real import path — if it said "unrecognized" for something import would happily restore (or vice-versa), it would mislead. It reuses the same format-detection branches as `handleImportFile`. **Confidence:** high.
- **Decision:** Round-trip test seeds *all* `SCOPE_KEYS.full` keys, not a representative few. **Why:** the P81 bug was a key silently missing from the backup list; only full-coverage catches that class, and the test auto-scales as keys are added to `SCOPE_KEYS.full`. **Confidence:** high.

**Verified:** browser checks — clean full backup validates + warns of no leak, a secret-bearing file warns, curated export is blocked, bad JSON flagged, all with storage provably unchanged; full smoke + flows suites green (flow2 now 6 assertions incl. all-28-keys byte-identical).

**Files:** `index.html`, `tests/flows.js`, `CLAUDE.md`

---

### 💭 Proposed / parked — Workspaces ("Solutions") model `[group: workspaces]` — NOT STARTED (direction chosen, Phase 0 done, Phase 1 not yet built)
**User decision (2026-07-21):** go with **Model A** (in-browser workspace switcher) — it's **mobile-suitable**, which matters; **folder-in-Explorer browsing (Model B) is NOT important** and is dropped as a requirement (revisit only if the user later asks). **Explicitly not building yet:** the user wants to first **make sure existing data + all current workflows are solid and safe** before adding a workspace layer on top — don't rush this. So: Model A is the agreed shape when the time comes; the immediate priority is data/workflow safety, not this feature. Open questions #1 (folder must-have?) and #2 (mobile?) are now answered — folder no, mobile yes; #3 (scope = everything vs Project-Hub-only) still open, leaning "everything."

**Status update (2026-07-21):** Phase 0 data-safety pass is ✓ Done (see entry above — backup verifier + full-coverage round-trip test). **User will do the Phase-1 build "later, with a calm mind"** — no rush; the recommended next step for them is a personal dry-run (export a Full Backup → "🔍 Verify a backup file" → confirm it reads clean) before Phase 1 (the non-destructive Model A workspace layer) begins. Do NOT start Phase 1 until the user asks.

Brainstormed 2026-07-21 (no code written). Origin: after moving the risky Project Hub "Reset" button into a Settings danger zone (see the reset change), the user noted that *deleting just Project Hub data* is an odd action, and floated a bigger idea — a **Visual-Studio-"Solution"-style workspace model**: create multiple named workspaces, load/unload, auto-open the last one; optionally back them with a **user-accessible folder** (manage/delete files in Explorer, so no in-app "delete data" button is needed). Use cases raised: (a) occasional "fresh start", (b) *potential* future multi-user-on-one-PC "own account each time" (user is the only user today — hypothetical).

**Key framing / findings from the discussion:**
- **The workspace frame dissolves the reset problem.** "Fresh start" becomes *create a new empty workspace + switch to it* (non-destructive — old data still exists); "delete my data" becomes *delete a workspace / its file*. No destructive "erase everything" button needed.
- **Browser file/folder access is real and already used here** — `hub-obsidian.js` already calls `window.showDirectoryPicker()` (File System Access API). **Caveats:** Chromium-desktop only (no Firefox/Safari, **no mobile**); needs a user-gesture click to grant, and a re-grant click most sessions after a browser restart (so fully-silent "auto-open last folder" isn't guaranteed); write-back is whole-dataset-on-change (debounced).
- **~90% of the plumbing already exists:** `hub-snapshots.js` already captures *all* localStorage into IndexedDB and restores point-in-time. A "workspace" is essentially a **named, switchable snapshot** you save into / load out of.

**Two models (recommendation: lead with A, offer B as an optional bridge):**
- **Model A — in-browser workspace switcher (recommended core):** each workspace = full set of hub keys in IndexedDB; switch = save-current→load-selected; auto-open-last = remember active workspace id. ✅ works in every browser, zero permission prompts, silent auto-open, reuses snapshot code. ❌ data lives in browser storage, not an Explorer-visible folder (Full Backup export still covers portability).
- **Model B — folder-backed workspaces:** each workspace = a `.json` file in a picked directory; load reads it, edits write back. ✅ files visible/manageable/deletable in Explorer (the user's "delete it yourself" vision), portable. ❌ Chromium-desktop only (no phone), re-grant click most sessions, more complexity.

**Honest caveat recorded:** workspaces give *separation*, not *privacy* — on a shared PC anyone could switch workspaces. True per-user accounts would need a passphrase (browser-local encryption has real limits) — treat as a separate, later question; do NOT build auth as part of this.

**Open questions to resolve before building:** (1) is folder-in-Explorer a must-have (→ accept Chromium-desktop-only, Model B) or nice-to-have (→ Model A first)? (2) does the user ever open this on mobile (rules Model B in/out as primary store)? (3) workspace scope = everything (all tools — argued yes, a true separate world) vs. Project Hub only? **Next step if pursued:** sketch the Model A UX (sidebar workspace picker: New / Switch / Rename / Export-to-folder) before committing. **Compatible with the ⛔ no-cloud standing decision (P84)** — this is all local.

---

### ~~Priority 91 — Enterprise readiness Group A: legal baseline + README truth pass~~ ✓ Done `[group: enterprise-readiness]`
Closed the first enterprise-review gate without changing runtime behavior or the standing local-only architecture.

- Added the repository's first real **`LICENSE`**: Apache License 2.0, with the project copyright notice. The README's previous MIT badge/link claimed a license file that did not exist.
- Added **`THIRD-PARTY-NOTICES`** covering every direct runtime and development dependency currently identified: self-hosted vis-network 9.1.9 and html2canvas 1.4.1; remotely loaded Anthropic TypeScript SDK 0.52.0; Google Fonts families DM Sans, Fraunces, JetBrains Mono, and Syne; and dev-only Playwright 1.61.1. Includes the MIT terms and points Apache/OFL components to their included or canonical license text.
- Corrected the public README's material drift: removed deleted KMQT surfaces, updated Full Backup from 20 to 28 registered keys, corrected the API-key export warning, synchronized the shared-module/load-order summary, replaced absolute "nothing leaves" claims with the honest local-records/optional-AI/font/favicon boundary, and added a reviewer-facing summary of existing PWA/CI/recovery/accessibility strengths plus explicit remaining work.

**Key decisions:**
- **Decision:** License Thinking Hub under **Apache-2.0**, not MIT. **Why:** both are permissive, but Apache-2.0 adds an explicit patent grant and termination terms that make the legal posture clearer for enterprise adoption. The README's former MIT badge was not backed by a license file, so there was no established license to preserve. **Alternative:** MIT — shorter and familiar, but weaker for the specific corporate-review goal. **Confidence:** high.
- **Decision:** Include development-only Playwright in the third-party inventory alongside runtime dependencies. **Why:** the notice should describe the repository an enterprise receives, not only code executed in the end-user browser. **Confidence:** high.
- **Decision:** Fix urgent README truth issues in Group A instead of waiting for Tier 3 polish. **Why:** a nonexistent MIT license, a deleted tool, an incorrect backup-key count, and absolute no-egress language undermine the legal baseline itself. The full security/privacy/deployment package remains Group B. **Confidence:** high.

**Verified:** license/notice files present; dependency names and pinned versions cross-checked against vendored headers, `hub-ai.js`, Google Fonts declarations, and `tests/package-lock.json`; README has no remaining MIT/KMQT/20-key claims; `git diff --check` clean; full smoke suite (all 30 root HTML pages + shell/storage/search/SW checks) and all 13 interaction-flow checks pass, including the Phase 0 all-28-key byte-identical backup round trip. No runtime files, storage keys, scripts, styles, or service-worker assets changed.

**Files:** `LICENSE` (new), `THIRD-PARTY-NOTICES` (new), `README.md`, `CLAUDE.md`

---

### ~~Priority 92 — Enterprise readiness Group B: security, privacy, and deployment review package~~ ✓ Done `[group: enterprise-readiness]`
Turned the actual local/browser/egress architecture into documents an IT, security, privacy, or deployment reviewer can assess. This group is documentation and operating guidance only; it does not add Workspaces or claim Group C technical controls.

- **`SECURITY.md`** — support scope (`main` until versioned releases exist), private-reporting-first vulnerability process with a safe fallback, security architecture, browser-storage/shared-profile risk, optional AI and local-file boundaries, supply-chain posture, operator responsibilities, and explicit out-of-scope cases. No invented SLA. The GitHub private-advisory URL is preferred but documented with an unavailable-form fallback because this environment could not verify the repository setting.
- **`PRIVACY.md`** — source-specific local-storage/IndexedDB/Cache Storage retention; complete outbound-host table with trigger, disclosed data, and whether core use needs it; feature-level AI context categories; backup/index/key handling; access/deletion/portability; and enterprise operator responsibilities. Separates Thinking Hub behavior from hosting/web-server logs and modified deployments.
- **`docs/DEPLOYMENT.md`** — connected vs restricted operation, HTTPS/static-host requirements, current network controls, recommended response headers without pretending a complete CSP exists, managed-browser/user-isolation guidance, predeployment checklist, backup/restore operations, upgrade/rollback, incident/offboarding, and known limitations. Explicitly says future Workspaces are not an access-control boundary.
- **README** now links the four reviewer artifacts (security, privacy/egress, deployment, third-party notices) and identifies the remaining Group C controls accurately.

**Key decisions:**
- **Decision:** Keep security, privacy/egress, and deployment responsibilities in three focused documents rather than one enterprise whitepaper. **Why:** they have different owners and review jobs (security reporter/reviewer, privacy reviewer, deployment administrator) while cross-linking avoids duplicated policy claims. **Confidence:** high.
- **Decision:** Document only `main` as supported and promise best-effort handling, not response/remediation deadlines. **Why:** versioned releases and a staffed security SLA do not exist yet; an invented promise would weaken rather than improve enterprise trust. **Revisit when:** Group D introduces releases or a real support commitment. **Confidence:** high.
- **Decision:** Recommend network blocking as the interim enforceable AI-off control, while clearly marking the in-app organization kill switch as pending Group C. **Why:** "do not enter a key" is user guidance, not administration; the current code has no policy layer. **Confidence:** high.
- **Decision:** State that Workspaces are separation/convenience, never authentication or access control. **Why:** browser-local workspace switching cannot protect data from someone who can access the same profile/origin. **Confidence:** high.

**Verified:** outbound destinations and triggers audited from every root HTML/shared JS file (excluding vendored code); AI payload categories matched to `hub-ai.js`; retention matched to `hub-snapshots.js`; export exclusions matched to `buildExportPayload()`; service-worker caching matched to `sw.js`; all local Markdown links resolve; `git diff --check` clean; full smoke + interaction-flow suites remain green. No storage keys, runtime code, styles, script order, or service-worker assets changed.

**Files:** `SECURITY.md` (new), `PRIVACY.md` (new), `docs/DEPLOYMENT.md` (new), `README.md`, `CLAUDE.md`

---

### ~~Priority 93 — Enterprise readiness Group C: zero-egress runtime + CSP + organization AI policy~~ ✓ Done `[group: enterprise-readiness]`
Closed the technical security tier while preserving the no-build/static architecture and leaving Workspaces untouched.

- **Self-hosted fonts:** all 30 root HTML pages now load `styles/fonts.css`; 19 browser-optimized WOFF2 subsets cover DM Sans (normal/italic 300–700), Fraunces (normal/italic 300–800 incl. real 800), JetBrains Mono (400–500 with Latin/Greek/Cyrillic/Vietnamese subsets), and Syne (400–800). `vendor/fonts/OFL.txt` + `SOURCES.md` preserve license/source/axes. All font assets are precached; Google Fonts requests and the old runtime font cache path are gone.
- **No runtime AI SDK/CDN:** removed the `esm.sh` dynamic import entirely. `hub-ai.js` now has a small direct Anthropic Messages API client with the same response shape, explicit API version/browser header, structured HTTP errors, and the existing model/payload behavior. This is smaller and has less supply-chain surface than vendoring esm.sh's SDK bundle + Node polyfill chain.
- **Local-only icons:** Stakeholder Map and Tool Portfolio no longer send user-entered domains to Google's favicon service. They render existing initials/emoji locally; URL/domain display remains.
- **Organization AI policy:** new `enterprise-config.js`, loaded immediately before `hub-ai.js` in shell/Focus/Journal. Deployment-owned immutable `aiEnabled:false` is not browser storage and cannot be changed by backup import. It hides every `.ai-surface`, makes `isConfigured()` false, rejects all calls before fetch, and prevents key changes through the app. Network blocking remains defense in depth.
- **Repository CSP:** every root HTML page carries the same tested meta policy: default/script/style/image/font/connect/frame/worker/manifest/object/base/form boundaries; only same-origin runtime resources plus optional `api.anthropic.com` connections. `unsafe-inline` remains explicitly because the existing no-build architecture uses inline scripts/styles and ~1,000 event-handler attributes. Deployment guide retains HTTP-header `frame-ancestors 'self'` because meta CSP cannot enforce it.
- **Offline/service-worker:** `enterprise-config.js`, `styles/fonts.css`, all font assets, OFL, and source record added to `sw.js` PRECACHE (59 → 82 entries); the obsolete external font-cache branch was removed. `enterprise-config.js` gets a special **network-first/no-store** path with cached offline fallback so an online administrator's AI-off change is never delayed by normal stale-while-revalidate behavior.
- **Regression enforcement:** smoke now fails if any page lacks CSP, any root runtime file reintroduces Google Fonts/Google favicon/esm.sh hosts, or any local font asset is absent from PRECACHE. Browser checks intercept the direct Anthropic request and validate model/API headers, then replace the deployment policy with `aiEnabled:false` and prove all marked UI is hidden and zero API requests occur.
- Updated README, SECURITY, PRIVACY, deployment guide, third-party notices, file map, dependency table, script order, and standing rules to the new boundary.

**Key decisions:**
- **Decision:** Remove the Anthropic SDK rather than vendor the esm.sh bundle. **Why:** the app uses only one non-streaming `messages.create` shape; the inspected bundle pulled a Node-process/events/tty polyfill chain. A 35-line direct client preserves behavior while eliminating a runtime dependency and CDN. **Alternative:** vendor the SDK + polyfills — more code and notices for no used capability. **Confidence:** high.
- **Decision:** Keep the deployment AI policy in a static, immutable pre-AI script rather than localStorage. **Why:** user data/imports must never override organization policy; a reviewed deployment file is auditable and centrally host-controlled. **Alternative:** a Settings toggle — user preference, not administrative enforcement. **Confidence:** high.
- **Decision:** Serve the policy network-first while online, with cache only as offline fallback. **Why:** ordinary stale-while-revalidate could execute yesterday's `aiEnabled:true` once after an administrator deployed `false`; a security policy must prefer current server truth. **Confidence:** high.
- **Decision:** Remove remote favicons instead of proxying or caching them. **Why:** domain-derived initials/emoji already exist, preserve recognition, and eliminate disclosure of user-entered domains plus another host. **Confidence:** high.
- **Decision:** Ship a pragmatic CSP with `unsafe-inline`, not pretend the current architecture supports a strict nonce/hash policy. **Why:** removing inline scripts/styles and ~1,000 handler attributes is a separate architectural migration; today's policy still blocks undeclared origins, plugins, base changes, and forms without breaking the app. **Revisit when:** a build/extraction migration is explicitly approved. **Confidence:** high.
- **Decision:** Vendor the full Google-served script subsets (including Latin-ext, Vietnamese, Greek, Cyrillic where provided), not Latin-only. **Why:** enterprise names/content can be multilingual even when Japanese glyphs use system fallbacks; the total offline cost remains modest. **Confidence:** med.

**Verified:** `npm test` green: 82-entry PRECACHE coverage, CSP on all 30 pages, retired egress hosts absent, every page loads without JS/CSP errors, direct Anthropic request contract passes, policy-disabled UI + zero-request assertion passes, and all 13 existing flows pass including the all-28-key backup round trip. Source/static checks confirm no Google Fonts, Google favicon, or esm.sh runtime strings; no new storage keys; `git diff --check` clean.

**Files:** all 30 root HTML pages; `enterprise-config.js` (new), `hub-ai.js`, `theme.css`, `styles/fonts.css` (new), `vendor/fonts/*` (new), `stakeholder-hub.html`, `tool-portfolio.html`, `sw.js`, `tests/smoke.js`, `README.md`, `SECURITY.md`, `PRIVACY.md`, `docs/DEPLOYMENT.md`, `THIRD-PARTY-NOTICES`, `CLAUDE.md`

---

### ~~Priority 94 — Enterprise readiness Group D: versioned release and reviewer handoff~~ ✓ Done `[group: enterprise-readiness]`
Closed the final planned enterprise-readiness group without changing application runtime behavior, storage, or the parked Workspaces direction.

- **Release identity:** `VERSION` is the canonical source from v1.1.0 onward. The historical `v1.0` tag is preserved and explicitly identified as predating the formal contract; current enterprise hardening is recorded as v1.1.0.
- **Auditable change history:** new `CHANGELOG.md` uses dated Semantic Versioning entries, calls out security and network-boundary changes, and links release/compare views.
- **Repeatable publication:** new tag-triggered `.github/workflows/release.yml` proves `tag == v$VERSION`, requires a matching dated changelog entry, requires the tagged commit to descend from `origin/main`, reruns full smoke + interaction flows, creates a `git archive` ZIP, writes its SHA-256 checksum, and publishes both as immutable GitHub Release assets. `.gitattributes` removes development/agent-only surfaces from the distributable archive.
- **Operator contract:** new `docs/RELEASING.md` defines version choice, review gates, annotated tagging, checksum verification, deployment evidence, immutability, support, and rollback. `SECURITY.md` now supports only the latest published release from v1.1.0 onward; `docs/DEPLOYMENT.md` requires a verified release/tag/commit/checksum rather than a moving branch.
- **Reviewer front door:** README now points directly to GitHub Releases, `VERSION`, changelog, release verification, and the completed security/privacy/deployment/notice package. The enterprise roadmap no longer presents release discipline as pending.
- **Regression enforcement:** smoke checks Semantic Versioning syntax, the current changelog entry, and the release workflow's tag validation, full-test, checksum, and publication gates.

**Key decisions:**
- **Decision:** Treat `v1.1.0` as the first release under the formal enterprise contract while preserving `v1.0` as historical. **Why:** rewriting or deleting an existing public tag would destroy provenance; the old tag genuinely existed but lacked today's review/release guarantees. **Confidence:** high.
- **Decision:** Publish a checksummed `git archive` from the reviewed tag rather than a hand-curated deployment folder. **Why:** Git supplies a reproducible commit-bound file set, while `.gitattributes export-ignore` keeps test/agent metadata out without maintaining a fragile second application-file allowlist. **Confidence:** high.
- **Decision:** Use GitHub's bundled `gh` CLI instead of adding a third-party release action. **Why:** it avoids another privileged supply-chain dependency in a workflow with `contents:write`. **Confidence:** high.
- **Decision:** Support only the latest published release, not `main`, historical versions, or an LTS matrix. **Why:** the project has no staffed multi-branch maintenance operation; a narrow honest policy is actionable for both maintainers and enterprise operators. **Revisit when:** maintainers can reliably backport and test multiple release lines. **Confidence:** high.
- **Decision:** Prepare but do not create the v1.1.0 tag from an uncommitted working tree. **Why:** tags must identify an immutable reviewed commit on `main`; the release workflow enforces that boundary after the user commits and pushes. **Confidence:** high.

**Verified:** full `tests/npm test` green: 30-page smoke/CSP/egress/offline/AI-policy suite plus all 13 interaction flows; new checks confirm SemVer `1.1.0`, its dated changelog entry, and the workflow's tag/full-test/checksum/publication gates. `git diff --check` clean; export attributes confirmed for tests, agent context, and workflow metadata; all required reviewer/release artifacts present. No localStorage keys, application scripts/styles, CSP values, AI policy, or service-worker runtime assets were added by Group D.

**Files:** `VERSION` (new), `CHANGELOG.md` (new), `.gitattributes` (new), `.github/workflows/release.yml` (new), `docs/RELEASING.md` (new), `tests/smoke.js`, `README.md`, `SECURITY.md`, `docs/DEPLOYMENT.md`, `CLAUDE.md`

---

### ~~Priority 95 — Convergence PWA identity~~ ✓ Done `[group: visual-identity]`
Replaced the generic TH-letter tile and unrelated third-party lightbulb favicon with one coherent, original app mark selected by the user.

- **Convergence mark:** three lime thought nodes flow into one clarity spark, with restrained coral insight rays. It expresses the Hub's core promise—many tools and signals becoming one clear thought—without relying on small lettering.
- **One canonical vector:** `favicon.svg` is the accessible source master and browser favicon. `scripts/render-icons.js` deterministically renders `icon-192.png`, `icon-512.png`, and `icon-maskable-512.png` from the same geometry using the existing dev-only Playwright installation.
- **Consistent in-app identity:** the shell sidebar and first-run welcome header now render the same canonical SVG; no TH-letter logo remains in the home experience.
- **Maskable-safe composition:** all identity-bearing geometry was pulled inside the conservative central circular safe zone; the near-black background remains full bleed for launcher-specific circle, squircle, and rounded-square masks.
- **Regression checks:** smoke verifies the canonical Convergence title/palette and exact PNG dimensions declared by the manifest. Changelog records the visible identity change for v1.1.0.

**Key decisions:**
- **Decision:** Choose Convergence over Portal, Synapse, and Faceted Spark. **Why:** it communicates Thinking Hub's specific value—multiple inputs becoming clarity—while remaining recognizable without text at taskbar size. **Confidence:** high.
- **Decision:** Use a hand-authored SVG master rather than ship the exploratory generated concept bitmap. **Why:** app identity needs precise geometry, deterministic regeneration, clean scaling, accessible metadata, and reliable mask cropping. **Confidence:** high.
- **Decision:** Keep the dark tile full bleed and the symbol within the maskable safe zone. **Why:** operating systems apply different icon masks; background loss is harmless, but clipped nodes/rays would damage the mark. **Confidence:** high.

**Verified:** 192×192 and both 512×512 PNGs regenerated from the SVG; visual review at full and reduced size; full `tests/npm test` green, including canonical identity/palette, shell/welcome usage, manifest-dimension assertions, all 30 pages, and all 13 interaction flows. No storage, script load order, CSP, egress, or application behavior changed.

**Files:** `favicon.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`, `scripts/render-icons.js` (new), `index.html`, `styles/index.css`, `.gitattributes`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 96 — Provider-neutral AI + Microsoft Copilot handoff~~ ✓ Done `[group: enterprise-readiness]`
Reduce dependence on personal Anthropic keys without weakening the local-first/serverless boundary.

- **Provider-neutral core:** `HubAI` now resolves the deployment allowlist and the user's permitted preference on every operation. Existing capture/query/act/chat callers work through one provider completion boundary; users who already have a valid Anthropic key keep Anthropic by default, while new/no-key profiles follow deployment order (Copilot first).
- **Copilot boundary:** every feature constructs and previews the exact prompt locally in a focus-trapped shared modal. Only an explicit **Copy and open Copilot** confirmation writes it to the clipboard and navigates to the fixed Microsoft 365 Copilot URL. Thinking Hub does not authenticate to Microsoft, call a Microsoft API, paste, submit, receive, persist, or auto-apply the response. Cancel/backdrop/Escape produce zero clipboard, navigation, or API activity.
- **Policy:** immutable `enterprise-config.js` now has `allowedAiProviders`; a stored `hub-settings-v1.aiProvider` preference cannot override it. Anthropic key testing/saving and requests also fail when Anthropic is not allowed. Master AI-off blocks both clipboard and network behavior and hides all marked surfaces.
- **Provider-aware UI:** Settings shows only allowed providers and reveals the relevant Copilot explanation or Anthropic key controls. Drawer status, Briefing, Focus Energy Insights, Journal Draft, and AI badges use provider-aware guidance; Copilot completion/cancel is reported as a handoff rather than a false API failure.
- **Direct integration deferred:** Microsoft 365 Copilot Chat API is preview/unsupported for production and currently demands broad delegated Graph read scopes. Secured Copilot Studio embedding requires a server-side Direct Line secret-to-token exchange. Neither belongs in the v1.1 static architecture.
- **Docs-first contract:** README, security, privacy, deployment, changelog, and new `docs/AI-PROVIDERS.md` were updated before runtime code, per user request.

**Key decisions:**
- **Decision:** Implement a user-mediated Copilot handoff rather than a direct Microsoft API client. **Why:** it removes the personal API-key requirement while preserving zero backend, no Microsoft secret/token storage, explicit disclosure review, and organization-managed Copilot authentication. **Alternative:** Graph Chat API — preview, production-unsupported, license-bound, and broad delegated permissions. **Confidence:** high.
- **Decision:** Keep Anthropic as an optional provider rather than remove it. **Why:** it supports the fully integrated structured-response/action workflow today; provider choice reduces dependency without regressing existing personal use. **Confidence:** high.
- **Decision:** Put provider allowlisting in immutable deployment policy and preference in the existing settings object. **Why:** administrators control permitted boundaries while users can select only within them; no new storage key or import authority is created. **Confidence:** high.
- **Decision:** Require preview before clipboard/navigation for every Copilot handoff. **Why:** opening a destination is not meaningful consent to disclose the full prompt; the user must see the exact payload and be able to cancel with zero side effects. **Confidence:** high.

**Verified:** full `tests/npm test` green. Expanded smoke proves: direct Anthropic request contract and selectable integrated provider; Copilot exact-prompt preview; cancel with zero clipboard/navigation/API activity; confirmation copies the reviewed context and opens only `https://m365.cloud.microsoft/chat/`; Copilot-only policy overrides a stored Anthropic preference and blocks key save/test/network; master AI-off hides shell/Focus/Journal surfaces and causes zero clipboard/navigation/network; all 30 pages and all 13 interaction flows pass, including the byte-identical 28-key backup round trip. No new storage key, color token, runtime dependency, CSP origin, or script-order change.

**Files:** `docs/AI-PROVIDERS.md` (new), `README.md`, `SECURITY.md`, `PRIVACY.md`, `docs/DEPLOYMENT.md`, `CHANGELOG.md`, `enterprise-config.js`, `hub-ai.js`, `index.html`, `focus-hub.html`, `journal-hub.html`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 97 — New golden network-hub icon~~ ✓ Done `[group: visual-identity]`
User supplied a new app mark (golden network hub — a central spark radiating to interconnected thought nodes) as PNGs copied into `icons/` and asked to have it used everywhere, replacing the P95 Convergence mark. The PWA PNGs (`icon-192/512/maskable-512`, plus new `icon-16`/`icon-32`) were already committed; the one remaining old-design file was `favicon.svg` (still the lime Convergence vector), which drives the browser tab, sidebar logo, and welcome header via three `<img src="favicon.svg">` references.

- **`favicon.svg` rebuilt** to embed the new golden mark (the crisp 192px raster as a `data:image/png` inside a titled SVG wrapper), so the favicon/logo/welcome now render pixel-identical to the PWA icons. Transparent background (matches the supplied PNGs).
- **Shell head** gained `icon-32`/`icon-16` PNG favicon links + an `apple-touch-icon` (192), wiring the smaller sizes the user copied.
- **`sw.js`** precaches the two new icon sizes; **`tests/smoke.js`** favicon assertion updated (title "Thinking Hub" + embedded PNG, replacing the old Convergence title + lime/coral hex check); **`scripts/render-icons.js`** comment/log de-Convergence'd and noted the PNGs are now the design source of truth.

**Key decisions:**
- **Decision:** Embed the user's raster inside `favicon.svg` rather than hand-author a fresh golden vector. **Why:** the design is a detailed multi-node network the user chose exactly; embedding guarantees the favicon/logo match the PWA icons pixel-for-pixel with zero risk of a "close but different" redraw. The SVG is only loaded by `index.html` (≤42px uses) so the ~37 KB embed is fine. **Alternative rejected:** re-vectorize the hub — cleaner engineering but risks a visibly different mark than the one the user copied. **Confidence:** high. **Revisit when:** a true scalable vector master is wanted — re-author `favicon.svg` as geometry and re-run `render-icons.js`.

**Files:** `favicon.svg`, `index.html`, `sw.js`, `scripts/render-icons.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 98 — Enterprise-review polish + v1.2.0 release~~ ✓ Done `[group: enterprise-readiness]`
A small batch of recognized IT/security/procurement-review signals, bundled and shipped as the **v1.2.0** release (which also carries the P96 Copilot handoff + P97 icon work — those landed *after* v1.1.0 was already cut, so they were in no release). User picked all four items.

- **`security.txt` (RFC 9116)** — new `/.well-known/security.txt` with `Contact`/`Policy`/`Expires`, pointing at the GitHub private-advisory reporting path already in `SECURITY.md` (which now links it).
- **CycloneDX SBOM** — new `sbom.cdx.json` inventorying pinned deps (vis-network 9.1.9, html2canvas 1.4.1, the four OFL fonts, dev-only Playwright 1.61.1) with the app component pinned to `VERSION`. Linked from `THIRD-PARTY-NOTICES` + README.
- **Accessibility statement** — new `docs/ACCESSIBILITY.md`: honest self-assessment (keyboard, focus-trap, reduced-motion, ARIA, theming) + explicit known limitations (no external WCAG audit; canvas/graph/matrix tools not AT-exposed). Linked from README.
- **API-key UX hardening** — the Settings key field was *already* `type="password"`; strengthened the adjacent hint into an explicit ⚠ plaintext-at-rest / shared-device warning (also notes it's excluded from backups).
- **Release plumbing** — `VERSION` → `1.2.0`; `CHANGELOG.md` `[1.2.0] - 2026-07-22` (folded the Unreleased Copilot/icon items + the four above) with updated compare links; three new smoke assertions (security.txt contact+expiry, SBOM validity + version pin, accessibility doc present). New reviewer artifacts ship in the release archive (not export-ignored).

**Key decisions:**
- **Decision:** Release the current work as **v1.2.0**, not by moving `v1.1.0`. **Why:** `v1.1.0` is an already-published, immutable GitHub Release (cut 2026-07-21 at `6d0e746`, before the Copilot feature/logo/icons); moving a published tag violates the release contract's immutability principle and destroys provenance. The post-1.1.0 work includes a real feature (Copilot handoff) → SemVer **minor** bump. **Alternative rejected:** overwrite v1.1.0 (immutability breach) or v1.1.1 patch (understates a feature add). **Confidence:** high.
- **Decision:** SBOM app-component version is asserted `=== VERSION` in smoke. **Why:** couples the SBOM to the release so a future version bump can't silently ship a stale SBOM. **Confidence:** high.
- **Decision:** Accessibility statement is an honest partial self-assessment, not a WCAG/VPAT conformance claim. **Why:** the canvas/graph/matrix tools genuinely aren't AT-exposed; a false "AA conformant" claim is worse than a documented-gaps statement for a real reviewer. **Confidence:** high.

**Files:** `.well-known/security.txt` (new), `sbom.cdx.json` (new), `docs/ACCESSIBILITY.md` (new), `SECURITY.md`, `THIRD-PARTY-NOTICES`, `README.md`, `index.html`, `VERSION`, `CHANGELOG.md`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 99 — Project One-Pager + Personal Pulse~~ ✓ Done `[group: make-data-pay-off]`
Two "make the data you've been entering reflect back at you" features (user picked both from a fresh-idea shortlist). Both are read-only aggregation over existing data — no new storage key, no new sidebar tool, no board. Ship in v1.2.0 (pre-tag).

- **Project One-Pager (`project-hub.html`)** — a `📄` button in the project detail-panel header opens a printable / copy-as-Markdown overlay (`#op-overlay`) aggregating one project's scattered data onto a single sheet: header (status/progress/group), description, **Open Tasks** (sorted by due→priority, overdue-flagged, cap 25), **Milestones**, **Goals/OKRs** (with computed %), **Open Decisions** (revisit-due + question pills), **Open Risks** (by severity = probability×impact), **Upcoming Meetings** (next occurrence ≥ today, series-aware), **Stakeholders** (by `projectIds`). `buildOnePager()` emits parallel HTML + Markdown; `🖨 Print` uses a `@media print` block (in `styles/project-hub.css`) that hides everything but the sheet; `📋 Copy Markdown` writes to clipboard. Esc/backdrop close. CSS lives in `styles/project-hub.css` (extracted-CSS convention, P85).
- **Personal Pulse (`index.html`)** — **enhanced the existing home Analytics view** rather than build a redundant tool (Analytics already had focus heatmap + tasks-created chart + capture breakdown). Added a "Pulse — momentum & what's going stale" section: stat row (Tasks Completed this week [throughput, complements the existing "created" chart], Stale Open Tasks 30d+, Quiet Projects 60d+, Calibration Debt) + a clickable "Going stale — oldest untouched" list (top stale tasks + inactive projects, each `pulseNav(tool,id)` → highlight) + a calibration-debt nudge to Decision Hub. All staleness reads the P90 record timestamps and **only counts records with a real timestamp** (missing = unknown age, never "stale") — honest by construction.

**Key decisions:**
- **Decision:** Enhance the existing Analytics view for Pulse, not a new `pulse-hub.html` tool. **Why:** Analytics already existed and covered half the pitch; a second metrics surface would duplicate it and add a sidebar/precache/backup surface for read-only data. Same "check before building a 'new' thing" lesson as the v1.1.0-already-released discovery this session. **Alternative rejected:** standalone Pulse tool. **Confidence:** high.
- **Decision:** One-Pager emits Markdown in parallel with the HTML (not HTML-scraped-to-MD). **Why:** the user's real outputs are management asks / decision write-ups that start as Markdown; a clean parallel build gives copy-paste-ready text without a converter. **Confidence:** high.
- **Decision:** One-Pager is read-only aggregation with no persisted "report" object. **Why:** it's a live view of current project state; persisting a snapshot would immediately drift and needs a CRUD surface nobody asked for. Print/Markdown are the "save" paths. **Confidence:** high.
- **Verified** end-to-end (Playwright, seeded cross-tool data): One-Pager renders every section correctly (overdue flag, goal %, revisit-due decision, question pill, risk severity 20, series next-occurrence excluding past dates, stakeholders) with correct parallel Markdown; Pulse shows completed-throughput, flags 45d/90d stale items, excludes fresh tasks, surfaces quiet projects + calibration debt, `pulseNav` global wired. Full smoke + flows green.

**Files:** `project-hub.html`, `styles/project-hub.css`, `index.html`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 100 — Repurpose Focus Timer → Time Journal~~ ✓ Done `[group: make-data-pay-off]`
Theme C, item 1 (user picked "Time Journal — log after the fact"; deferred the graph/canvas a11y item). The Focus Timer had near-zero real use (Pomodoro's start-and-wait never suited the user) but was load-bearing for 6 consumers, so it was a standing *repurpose* candidate rather than a delete. Reframed the tool around retrospective work-logging while keeping the exact `focus-hub-v1` session shape, so every consumer keeps working untouched.

- **New primary UI (`focus-hub.html`):** a "Log a work block" form (task select from Project Hub, duration quick-chips 15/30/45/60/90 + custom, a `started` time input, energy ⚡🌤🌙, context `@tag`, optional note) + a "Today" timeline with a running `Xh Ym · N blocks` total and per-row delete. `logBlock()` writes a session with the **same fields** the timer produced (`taskId/taskTitle/projectId/durationMin/elapsedSec/completed/startedAt/endedAt/energy/context/pomodoroEst`) plus `note` + `logged:true`; `completed:true` so the Today-dashboard "done" count and time badges include logged blocks. `startedAt` is derived from the entered time (defaults to now), `endedAt = start + duration`.
- **Timer demoted, not deleted:** the whole ring/countdown/controls moved into a collapsed `<details>` ("⏱ Prefer to run a live timer?"). All timer functions (`startTimer`/`recordSession`/…) are intact and still record sessions; `recordSession` now also refreshes the Today log.
- **Rename (labels only, id/storage unchanged — P53 precedent):** `<title>`, sidebar logo, mob header → "Time Journal"; `index.html` APPS label/icon/desc + the home "Focus Today" widget → "Time Today"; `help-hub.html` card (desc/whenToUse/features/sample) + 4 framework `tools:` label refs. Tool id `focus-hub` and key `focus-hub-v1` untouched.
- **Latent bug fixed:** `focus-hub.html` called `showToast` but never loaded `hub-toast.js` — so the timer's own completion toast would have thrown a `ReferenceError`. Added the missing `<script src="hub-toast.js">` (fixes both the new logging path and the pre-existing timer path).

**Key decisions:**
- **Decision:** Keep the same `focus-hub-v1` session object shape (add only `note`/`logged`), rather than a new data model. **Why:** 6 tools read these sessions (time badges, Today, achievements, AI Energy Insights, search, links); a new shape would break all of them. Repurposing the *framing* over the *same data* is the whole point of why this tool was kept instead of deleted. **Confidence:** high.
- **Decision:** Logged blocks are `completed:true`. **Why:** a retrospectively-logged block is real finished work; consumers that count "completed" sessions (Today dashboard) and sum duration should include them. **Confidence:** high.
- **Decision:** Demote the timer into a collapsed `<details>` instead of removing it. **Why:** some deep-work blocks are still worth timing live, and the timer code already feeds the same session log; keeping it costs nothing and preserves the option. **Confidence:** high.
- **Verified** end-to-end (Playwright, seeded task): the log form renders, `logBlock()` writes the exact expected session shape with the entered 09:30 start time, Today's timeline shows the block + note + 45m total, the form resets, the timer markup/functions are preserved, and no console errors. Full smoke + flows green.

**Files:** `focus-hub.html`, `index.html`, `help-hub.html`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 101 — Tool Portfolio: restore favicon auto-fetch~~ ✓ Done `[group: bugfix]`
User report: "Tools portfolio doesn't get icon from links anymore. it was working previously." Root cause: P93's zero-egress pass had deliberately removed favicon auto-fetching from Tool Portfolio (and Stakeholder Map) to stop sending user-entered domains to Google's favicon service. That was a real, documented tradeoff — not a bug — but the user explicitly asked to have it back for Tool Portfolio when told the tradeoff.

- **`toolIconHtml()` (`tool-portfolio.html`)** restored to its pre-P93 form: an `<img src="https://www.google.com/s2/favicons?domain=<host>&sz=32">` with an `onerror` fallback to the tool's emoji/initials. `_iconPreviewHtml()`'s "local icon" label reverted to "auto" to match.
- **CSP `img-src` sweep (all 30 pages)** — the app enforces one byte-identical CSP across every page (smoke-tested), so `https://www.google.com` was added to `img-src` app-wide (same precedent as `connect-src https://api.anthropic.com`, added everywhere even though only some tools call it), rather than forking a second CSP just for this one page.
- **Stakeholder Map is unaffected** — its icons stay local-only (initials/emoji, no favicon fetch); only Tool Portfolio's request was reopened.
- **`tests/smoke.js`** updated: removed `google.com/s2/favicons` from the "retired egress hosts" list (it's no longer fully retired) and added two new checks — favicon-service use is confined to `tool-portfolio.html` (fails if any other page starts using it, including stakeholder-hub.html) and `tool-portfolio.html`'s CSP actually allows the host it fetches from.
- **`PRIVACY.md`** outbound-network table gained a `www.google.com` (favicon service) row with trigger/data/required-for-core-use columns, and the "self-hosted, no Google favicon contact" line was corrected to name Tool Portfolio's fetch and Stakeholder Map's continued local-only behavior.

**Key decisions:**
- **Decision:** Reopen the egress for Tool Portfolio only, not Stakeholder Map. **Why:** that's exactly what the user asked for when given the tradeoff; Stakeholder Map's local-only icons from P93 weren't reported as broken and there's no reason to widen the change beyond the actual complaint. **Confidence:** high. — ⚠ **Superseded by P103**: the user later asked for Stakeholder Map parity, so both pages now fetch favicons.
- **Decision:** Widen the shared CSP's `img-src` app-wide rather than special-case one page's CSP string. **Why:** the "all app pages share one CSP contract" smoke check (and the CSP-templating convention it enforces) predates this fix and is a deliberate simplicity choice — 29 pages that will never call `google.com` gain a dormant allowance, but that's the same tradeoff already accepted for `api.anthropic.com`. **Alternative rejected:** a second, page-specific CSP just for `tool-portfolio.html` — breaks the "one contract" invariant and its regression test for a single page. **Confidence:** high.
- **Revisit when:** if another zero-egress pass is done, this is the one page that would need re-litigating with the user again — it's a real, disclosed, opt-in-by-the-user exception to the P93 stance, not an oversight.

**Verified:** full smoke suite green (30/30 pages, CSP-contract check, the two new favicon-scoping checks) + full flows suite green; live-browser check confirmed the `<img>` tag fires a real request to `https://www.google.com/s2/favicons?domain=github.com&sz=32` for a seeded tool with a URL, with zero CSP console violations, and falls back to the emoji icon on network failure (sandbox has no route to google.com, which is expected and exercises the same fallback path a real offline/blocked network would).

**Files:** `tool-portfolio.html`, all 30 root HTML pages (CSP `img-src`), `tests/smoke.js`, `PRIVACY.md`, `CLAUDE.md`

---

### ~~Priority 102 — Bugfix: favicons still blocked after P101 (CSP redirect target)~~ ✓ Done `[group: bugfix]`
User report: favicons still not showing in Tool Portfolio on the live GitHub Pages deployment, despite P101 restoring the fetch. Verified first that the deployed page was NOT stale: live `tool-portfolio.html` served the P101 `<img>` code and the P101 CSP, with no service worker controlling the page — so neither caching nor deployment lag was involved.

**Root cause:** `https://www.google.com/s2/favicons` **301-redirects** to a per-domain Google static shard (`t0`–`t3.gstatic.com`). **CSP is enforced against redirect targets, not just the initial request URL** — so `img-src … https://www.google.com` allowed the entry request, then blocked the redirect, `onerror` fired, and every icon fell back to its emoji. The browser reports such a violation against the *original* URL (spec-mandated censoring, so the redirect target isn't leaked), which is why the console blamed `www.google.com` — a host the policy plainly allowed. Fix: add `https://*.gstatic.com` to `img-src` across all 30 pages (one shared CSP contract, same precedent as P101).

**Key decisions:**
- **Decision:** Allow the wildcard `https://*.gstatic.com` rather than pinning the exact shard. **Why:** the redirect target is **not stable** — probing real domains returned `t0` (github, anthropic, autodesk), `t3` (figma, notion), and `t1` (slack). Pinning any single shard would leave most tools broken, reproducing this same bug for a subset of icons. Scope stays narrow in the way that matters: it's `img-src` only, on Google's static-asset CDN. **Alternative rejected:** request `t2.gstatic.com/faviconV2?…` directly to skip the redirect and pin one exact host — tighter policy, but it depends on an undocumented endpoint shape and the shard evidence shows a single host is wrong. **Confidence:** high.
- **Decision:** Add a dedicated smoke check for the redirect target (`CSP allows the favicon redirect target (gstatic shards)`) instead of folding it into the existing host check. **Why:** the existing check asserted the *entry* host and passed throughout the entire outage — it was structurally blind to the failure. A separate named assertion makes the redirect hop an explicit, independently-failing contract. **Confidence:** high.
- **Lesson (verification, not code):** P101's verification note recorded that the icon "falls back to the emoji on network failure (sandbox has no route to google.com … expected)". That reasoning is what let the bug ship — a blocked-by-CSP image and an unreachable-network image are the *same observable outcome*, so the check could not distinguish the two and the negative result was read as success. When a verification step can't tell the failure mode from the expected environment noise, it isn't evidence. Here the distinguishing signal was a `securitypolicyviolation` listener plus a same-origin control image; that separated "CSP blocked it" from "no network" in one run.

**Verified:** real browser against the fixed page — three tools whose domains resolve to three *different* gstatic shards (t0/t1/t3) all loaded genuine 32×32 favicons (`naturalWidth: 32`, no emoji fallback) with **zero** `securitypolicyviolation` events; a same-origin control image confirmed the harness could load images at all. Reproduced the original failure on the live site first (both the redirect URL and a direct gstatic request raised `img-src` violations while the control loaded). Full smoke (30/30 pages, one-CSP-contract, both favicon checks) + full flows suite green.

**Files:** all 30 root HTML pages (CSP `img-src`), `tests/smoke.js`, `PRIVACY.md`, `CLAUDE.md`

---

### ~~Priority 103 — Wrong-shape storage hardening + Stakeholder Map favicons~~ ✓ Done `[group: bugfix]`
Two items found while investigating P102, both fixed at the user's request.

**Part 1 — wrong-shape stored data silently blanked a tool.** Discovered by accident: seeding `tool-portfolio-v1` with `{tools:[…]}` instead of a flat array made Tool Portfolio render **completely blank** — no tools, no empty state, no visible error. `load()` used `HubStorage.get(KEY) || []`, which guards `null` but not a wrong *type*; the value then hit `ensureOrderFields()` and threw `TypeError: tools.forEach is not a function` **before** `renderList()` could draw even the "No tools" empty state. Same bug class as the P57 Tags Hub `[].split` crash. Fixed by normalizing on read (`Array.isArray(raw) ? raw : []`) at all four sites: `tool-portfolio.html` (`load()` + the `HubLinks.resolveItems` override), `decision-hub.html` (`loadData`), `idea-swiper.html` (`loadSwipeHistory`).

**Part 2 — Stakeholder Map favicons (P101 parity).** P69 built favicon-from-URL avatars; P93 removed the fetch; P101 restored it for Tool Portfolio only. Now restored for Stakeholder Map too, using the identical pattern (`<img src="…/s2/favicons?domain=…&sz=32">` + `onerror` → local initials). `shAvatarHtml()` and `renderUrlPreview()` updated; the preview row's tag reverted `local` → `auto`. The `.sh-avatar img` / `.url-preview-icon img` CSS rules were still present from P69, so no styling changes were needed.

**Key decisions:**
- **Decision:** Fix Part 1 by normalizing the type on read, not by wrapping call sites in try/catch. **Why:** `decision-hub` and `idea-swiper` *already had* try/catch around the read and were still vulnerable — a wrong-typed value doesn't throw when read, it throws later at the first array method, well past the catch. The catch gave false confidence; type normalization addresses the actual defect. **Confidence:** high.
- **Decision:** Keep the favicon URL string inline in both pages rather than extracting a shared `HubUtils.faviconUrl()` helper. **Why:** the smoke suite enforces the egress boundary by grepping runtime files for the literal `google.com/s2/favicons` — routing it through a shared helper would hide the string from exactly the files whose egress is being audited, weakening the check that keeps this exception contained. Two occurrences of a one-line URL is the cheaper tradeoff. **Alternative rejected:** a `hub-utils.js` helper — cleaner deduplication, but it would make "which pages fetch favicons?" unanswerable by static scan. **Confidence:** high.
- **Decision:** Split the smoke check into "confined to the two opted-in pages" **plus** a new "both opted-in pages actually fetch favicons". **Why:** the old check only asserted that *no other* page fetches favicons — it would have passed just as happily if the feature were silently deleted from both pages, which is the P102 failure mode (a check that can't fail when the feature breaks). The positive assertion closes that. **Confidence:** high.

**Verified** (real browser, local server): Part 1 — the exact `{tools:[…]}` value that previously produced a blank panel now renders the normal "No tools." empty state with no throw, and `HubLinks.resolveItems('tool-portfolio')` still returns an array; wrong-shape values in `decision-hub-v1` and `ideaswipe_history_v6` leave both tools rendering normally with `Array.isArray` true and zero console errors. Part 2 — two stakeholders with URLs resolving to two *different* gstatic shards (t0 github, t3 figma) both loaded genuine 32×32 favicons with the initials fallback correctly hidden, a third stakeholder without a URL correctly showed initials "CN", and there were zero `securitypolicyviolation` events. Full smoke + flows suites green, including both reworked favicon checks.

**Files:** `tool-portfolio.html`, `decision-hub.html`, `idea-swiper.html`, `stakeholder-hub.html`, `tests/smoke.js`, `PRIVACY.md`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 104 — Vault Bridge: read the Obsidian vault as a source~~ ✓ Done `[group: vault-bridge]`
Origin: a usage audit of the user's real 2026-08-05 Full Backup, run in an esen-vault session. The numbers were blunt — days the app was opened per month went **31 (May) → 18 (June) → 12 (July) → 1 (August)**, while **24 of 32 recent work-days had an esen-vault daily note but no Thinking Hub session at all**, and the vault held **353 `**Decision:**` blocks against Decision Hub's 19**. Every "process" surface was empty while its "capture" half filled (Meeting Hub: 28 meetings, 20 with notes, **0 action items, 0 decisions**; Learning Log: 38 items, **0 keyInsight**; Time Journal: 1 session ever). The diagnosis was not a missing tool: **the work log moved to the vault**, where notes get written as a side effect of doing the work with an agent at zero marginal cost, while Thinking Hub asks for the same information to be re-typed later. That contest has one outcome.

**The fix is to stop competing for writes and start consuming.** Thinking Hub's Obsidian integration ran one way only — Option A opens a note, Option B indexes titles for autocomplete. Nothing ever flowed vault → hub, which is why three hand-built reconciliation passes (2026-07-26 / 07-30 / 08-05) each produced a reconciled backup that **was never imported**, and why `cdi-proj` went missing twice.

- **`hub-vault-bridge.js`** (new) — `HubVaultBridge`, storage `hub-vault-bridge-v1`.
  - **Persistent directory handle** in IndexedDB (`thinking-hub-vault`). `hub-obsidian.js` only ever held its handle in memory, so every session needed a fresh folder pick — the friction that would have killed this feature. On load `init()` restores the handle and calls `queryPermission`; `granted` scans silently, `prompt` surfaces a one-click **Reconnect** (the browser requires that gesture). New `HubObsidian.adoptHandle()` shares the handle back, so "Re-index" works after a reload too.
  - **Cheap scan (automatic, ~3s after load):** enumerates `daily/**` *filenames only* — no file reads — extracts `YYYY-MM-DD`, and diffs against `_hubActiveDays()`: every ISO timestamp in **all** localStorage (raw string scan, no curated key list — the P81 lesson), anchored on the `T` so plain `YYYY-MM-DD` due/meeting dates are excluded (a task *due* on a date is not evidence anything was recorded that day). Bounded to a 60-day lookback; today is never a gap.
  - **Deep scan (on demand):** reads those notes and parses canonical-schema blocks. Tolerant by necessity — the same vault writes the schema in two shapes: one label per bullet, and several labels inside one wrapped paragraph. Works on absolute offsets, not lines, so a field's text is cleaned once *after* joining.
  - **Review queue** — nothing imports automatically. Each proposal shows Decision / Why / Alternative / Revisit-when / confidence + source path, with per-item Accept (optionally to a project) / Ignore, "Accept all", and per-day Dismiss. Accepted records match `decision-hub.html`'s own `createNew()` shape exactly and carry `obsidianNote` back to the source note.
- **`index.html`** — a `⟡ Vault Bridge` Today card (gap count, or a Reconnect prompt), the review modal (`.ui-modal` + `HubUtils.trapFocus` + Esc), and a Settings → Integrations → Obsidian sub-section (Connect / Rescan / daily-notes folder / status). `styles/index.css` gains the `.vb-*` card styles.

**Key decisions:**
- **Decision:** Invert the Obsidian integration's direction rather than build a new tool. **Why:** the vault is already the richer, cheaper write surface — competing with it loses; consuming it makes every *existing* hub surface true instead of three weeks stale, and finally gives Resurface/Calibration (P51) live data. It adds no sidebar entry. **Alternative rejected:** a new "vault" tool — fails the solo test ([[build-for-solo-not-team]]) and duplicates Obsidian. **Confidence:** high.
- **Decision:** Propose-then-accept; never auto-import. **Why:** a heuristic parser reading prose is exactly the thing that must not write to a decision log unattended — the same discipline the three manual reconciliation passes used. A wrong decision silently added is worse than one missed. **Confidence:** high.
- **Decision:** A bold run counts as a schema label only if it carries a colon **and** maps to a known field alias. **Why:** notes use bold for emphasis mid-sentence (`**Secure Service Account**`); treating every bold run as a boundary truncated field text, and treating only line-start runs as labels missed the wrapped-paragraph shape where `**Why:**` appears mid-line. Colon + known alias separates them cleanly, and unknown colon'd labels (`**Finding:**`) end the current field without closing the block. **Confidence:** high.
- **Decision:** A section heading supplies the title only when it is itself a decision heading (`### Decision — …`); otherwise the title is derived from the decision text and the heading is kept as `context`. **Why:** the first parser gave all three decisions under one `## CDI — …` section the same name. Verified against the real vault. **Confidence:** high.
- **Decision:** Each field's text stops at the first blank line. **Why:** without it the *last* field of a block ran to the next label or EOF and swallowed the note's following prose (real case: 2026-08-03's `Revisit when` absorbed two paragraphs). Continuations inside a field are wrapped/indented without blank lines, so this never truncates real content. **Confidence:** high.
- **Decision:** `hub-vault-bridge-v1` **is** backed up + synced, unlike the other ephemeral UI-state keys. **Why:** its `seen` map is the accept/ignore dedupe — losing it on a restore would re-propose every already-imported decision as a duplicate. That is a data-integrity consequence, not just a stale-UI one. **Confidence:** high.
- **Decision:** Cheap filename-only scan automatic, expensive content scan on demand. **Why:** directory enumeration is fast enough for every load; reading ~1000 notes is 1–3s and belongs behind an explicit click. **Confidence:** high.
- **Deliberately not built:** the third bullet of the original proposal — task/project drift detection. It needs a mapping between vault project notes and hub projects that does not exist (only **1 of 121** tasks has an `obsidianNote`), so it would be name-guessing. Revisit if `obsidianNote` coverage grows.

**Verified** against the **real esen-vault** (`hub-vault-bridge.js` loaded in a VM, parsing the actual 2026-07-27 → 08-05 daily notes): 10 decisions extracted, matching what the 08-05 reconciliation had transcribed by hand, with correct per-field capture and no markdown artifacts. Then a committed suite, `tests/vault-bridge.js` — 27 checks driving the real code path through a stubbed `showDirectoryPicker` backed by fixture notes in both schema shapes: connect, gap detection (incl. the hub-has-a-record day, the >60-day note, and today all correctly excluded), all five schema fields, distinct titles under a shared heading, line-break-spanning bold, non-schema labels, inline multi-label paragraphs, the Today card, the modal, accept/ignore/re-scan dedupe, day dismissal, the IndexedDB round-trip, and silent degradation without the API. Full `smoke` (all 30 pages, CSP, egress, PRECACHE) + `flows` (now 29 backup keys) green.

**Known limitation, stated rather than hidden:** persisting a *genuine* `FileSystemDirectoryHandle` across a reload could not be verified in the sandbox — `showDirectoryPicker` needs a real file dialog, and a fake handle carrying methods is not structured-cloneable (`DataCloneError`, confirmed). The IndexedDB round-trip is asserted directly instead; real handles are serializable per the File System Access spec. **Worth one real check on first use.** Also: on a first connect against a long-neglected vault the queue is large (159 proposals across 39 days on the user's real vault) — that *is* the backlog the feature exists to surface, and the modal scrolls with per-item Ignore and Accept-all, but it is a heavy first sitting.

**Files:** `hub-vault-bridge.js` (new), `tests/vault-bridge.js` (new), `hub-obsidian.js`, `index.html`, `styles/index.css`, `sw.js`, `tests/package.json`, `.github/workflows/smoke.yml`, `PRIVACY.md`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 105 — Project Hub reset relocated + archived-items visibility pass + 30-day meeting import~~ ✓ Done `[group: bugfix]`
Three small, independent user-reported fixes.

- **Reset button moved out of per-project Settings** — Project Hub's "⚠ Reset Project Hub" danger-zone card lived inside the *individual project* Settings panel, alongside "Delete Project" — a whole-tool wipe has no business being scoped to one project's settings. Moved to the shell's general ⚙ Settings → Data & Backup pane (its own Danger Zone section, after the backup verifier). The new `resetProjectHubData()` (`index.html`) operates directly on `project-hub-v1` via `HubStorage` — it works whether or not Project Hub is the tool currently open — and refreshes the Project Hub iframe afterward if it is (same reload idiom already used by MCP Sync's "Load from file"). `resetToDefault()` and its per-project button were deleted from `project-hub.html` entirely (dead code, no other call sites).
- **Meeting Hub .ics import window: 7 days back → 30 days back** — `importICSText()`'s `windowStart` and the "no upcoming meetings found" toast text both updated. Import-forward window (90 days) is unchanged.
- **Archived-items visibility pass** — every tool's existing "show archived" toggle (they already existed everywhere; nothing new was built here) got two consistency fixes: (1) label format standardized to `📦 Archived (N)` (previously varied — bare `📦`, `📦 (N)`, icon-only with just a `title` tooltip) across Project Hub (task-level chip), Learning Hub, Meeting Hub, Retro Board, and Risk Hub; (2) the count is colored `var(--accent)` whenever N > 0, so a toggle with waiting archived items is visually distinct from an empty one, not just a static icon easy to overlook. Decision Hub's existing per-project archived badge (only rendered when count > 0, so already reasonably discoverable) had its muted gray recolored to the same accent treatment for consistency. Goals Hub's "Archived Quarters (N)" section was left untouched — it was already the best pattern in the app (a full-width collapsible list with a real "Restore" button per item, not a small icon toggle).
- **Reflection Board bug fix — archived boards were unreachable.** `st.showArchived` existed in state but nothing in the UI ever set it to `true`, so archiving a board removed it from the board-select dropdown with **no path back** — and if it was your only board, `archiveActiveBoard()` silently spawned a brand-new blank "Reflection Board" in its place. Added a working `🗄 Archived (N)` toggle button next to "+ Board" (`toggleShowArchivedBoards()`); `archiveActiveBoard()` now toggles instead of being one-way (mirrors every other tool's archive/restore pattern), and the existing "📦" button relabels itself `↩ Restore` when the active board is already archived.

**Key decisions:**
- **Decision:** Keep `resetToDefault()`'s actual effect (`project-hub-v1` → `{members:[],projects:[],concepts:[]}`) rather than re-seed sample content. **Why:** that's what the original `DEFAULT_STATE` already was — an empty object, not a sample-data seed — despite the confirm dialog's "replaces them with the sample content" wording; preserving the real prior behavior avoids introducing new (and untested) reseed logic for a danger-zone action. Trimmed the now-inaccurate "sample content" phrase from both confirm prompts. **Confidence:** high.
- **Decision:** Don't build a centralized cross-tool archive browser. **Why:** explicit user choice when offered the tradeoff — every tool with archiving already has an in-tool 📦 toggle with Restore; the actual complaint was that these toggles are easy to miss and inconsistent, not that a single browser was missing. **Alternative rejected:** a new "Archived Items" section in ⚙ Data & Backup, or a dedicated sidebar tool — both real options, not chosen. **Confidence:** high (explicit user call).
- **Decision:** Fix Reflection Board's missing toggle as part of this pass rather than filing it separately. **Why:** it's the most severe instance of the exact bug being fixed everywhere else — archived boards weren't just "hard to see," they were **completely unreachable** through the UI, and a board being archived while it's your only one silently fabricates a replacement. Directly in scope. **Confidence:** high.

**Files:** `project-hub.html`, `index.html`, `meetings-hub.html`, `learning-hub.html`, `retro-hub.html`, `risk-hub.html`, `decision-hub.html`, `reflection-hub.html`, `CLAUDE.md`

---

### ~~Priority 106 — Fix flat project-select sorting across 8 lists~~ ✓ Done `[group: bugfix]`
User report: "meeting hub's Project list doesn't seem to have a proper sorting logic." Root cause: `HubData.getProjectsSorted()` (Priority 63) is a **group-order-aware** sort — it clusters projects by the user's saved Groupings order, then alphabetically *within* each group — designed for views that actually render group headers (Tool Portfolio's "Enabled Projects" checklist, Stakeholder Map's detail-panel checklist). Six **flat** `<select>` dropdowns with no group headers were calling it anyway, so their option order silently followed the user's custom group order instead of reading as alphabetical — exactly the same complaint already raised and fixed once for Stakeholder Map's project filter (Priority 64), but the fix never propagated to these other call sites.

- **6 flat selects switched from `getProjectsSorted()` to plain `getProjects().slice().sort(name)`** (Stakeholder Map's existing pattern): Meeting Hub's detail-panel project select, Decision Hub's Log-tab project select, Goals Hub's objective-modal project select, Risk Hub's detail-panel project select *and* its topbar project filter, Schedule's timeline project filter.
- **Idea Swiper's "Send to Project" select had no sorting at all** (raw creation order) — added the same alphabetical sort.
- **Decision Hub's sidebar project-group headers** were ordered by `Object.keys()` on an object built by iterating decisions in storage order — i.e. whichever project a decision happened to reference first, not alphabetically. Sorted by project name via `getProjectName()`, with "No Project" always pinned last (it isn't a real project name to sort against).
- `HubData.getProjectsSorted()` itself is untouched and no longer has any caller in the app, but is kept as-is — it's a legitimate, documented utility for a future *genuinely grouped* list view, not dead code to delete.

**Key decisions:**
- **Decision:** Flat lists get plain A–Z; only views that visibly render group headers keep group-order-aware sorting. **Why:** a flat `<select>` has no way to show *why* two adjacent options are next to each other — group clustering there just looks like broken sorting, which is precisely what was reported. This is the same call already made for Stakeholder Map's filter in Priority 64; this pass just finishes applying it everywhere the same shape of bug existed. **Confidence:** high.
- **Decision:** Leave `getProjectsSorted()` in `hub-data.js` even though nothing calls it anymore. **Why:** it's correctly documented, cheap to keep, and is exactly the function a future grouped view should reach for instead of re-deriving the same logic inline (as Tool Portfolio and Stakeholder Map's detail panel already do locally, per the accepted-duplication note in Priority 64). Deleting a correct, documented, low-cost utility on the chance nothing will ever want it again is the wrong tradeoff. **Confidence:** med.

**Files:** `meetings-hub.html`, `decision-hub.html`, `goals-hub.html`, `risk-hub.html`, `schedule.html`, `idea-swiper.html`, `CLAUDE.md`

---

### ~~Priority 107 — Last-restored tracking + honest Vault Bridge freshness~~ ✓ Done `[group: usability]`
Two small usability gaps found from a real usage audit (esen-vault session), not new tools.

- **Last restored line (`index.html`)** — Settings → Data & Backup already showed "Last full backup: X" for exports but nothing for imports. That gap mattered: the app's own history shows a reconciled backup getting built but never restored, undiscovered for weeks, four times in a row. `handleImportFile()` now stamps `hub-last-backup-v1.{restoredAt, restoredScope}` on every successful import (Full Backup, single-tool, and legacy v1 alike); a new `#last-restore-line` renders it the same way as the backup line.
- **Vault Bridge: no more stale flash (`index.html`)** — the Today "Vault Bridge" gap card read `HubVaultBridge`'s last-session cached state on first paint, so for the ~3s before the deferred on-load rescan finished, a days-old count could render looking exactly as current as a fresh one — the actual reason a 3-day-stale scan went unnoticed. New `_vaultBridgeScannedThisSession` flag keeps the gap-mode card hidden until this session's own scan completes (the 'permission' reconnect prompt is exempt — it doesn't depend on scan freshness); once shown, the card also states "checked {time}" so the count's freshness is never ambiguous.

**Key decisions:**
- **Decision:** Stamp `restoredAt` for every successful import branch, not just the Full Backup path. **Why:** all three branches (`v2 full`, single-tool, `v1` legacy) overwrite real local data — the honest signal is "when did something last get restored," not "when did a full backup specifically land." **Confidence:** high.
- **Decision:** Hide the gap card until this session has scanned, rather than adding more background scanning. **Why:** the app already rescans on every load when permission allows — there was no missing automation to add. The actual defect was a silent window where old cached data looked identical to fresh data. Confidence: high.

**Verified** (Playwright, driving the real `handleImportFile` and a stubbed `HubVaultBridge`): restore line reads "never" before any import and "today · Full Backup" immediately after a real one; the gap card is absent before this session's scan completes, `HubVaultBridge.init()` fires exactly once on load, and the card appears with a "checked" note only after. Full smoke (30/30 pages) + flows suites green.

**Files:** `index.html`, `CLAUDE.md`
### ~~Priority 107 — Machi Hub: drop dead KMQT Board link + stale Time Journal label~~ ✓ Done `[group: bugfix]`
User report: "Thinking Hub's Machi Hub is outdated. it still shows the obsolete tools such as KMQT etc." `town-hub.html`'s `HUB_PAGES` registry (a local label lookup for the "Hub Pages" lens — buildings lit by real `hub-activity-v1` log entries) still had a `'kmqt-board'` entry pointing at `kmqt-board.html`, a file deleted in P88. Any user with a historic KMQT activity-log entry got a building whose detail panel offered "Open this tool →" straight to a 404. Also fixed `focus-hub`'s stale label ("Focus Timer" — P100 renamed the tool to "Time Journal" in `index.html` but the Machi registry was never updated).

- Removed the `kmqt-board` entry from `HUB_PAGES`. `hubPageEntities()`'s existing fallback (unmapped `appId` → title-cased generic label + `🛠` icon + no navigation link, since the link map checks `HUB_PAGES[m.appId]`) now handles any lingering historic KMQT activity data gracefully — the building still renders (data isn't hidden), but it no longer offers a dead link.
- `'focus-hub'` label/icon updated to `['Time Journal', '◷', 'Tools & Focus']` to match `index.html`'s current APPS entry.

**Key decisions:**
- **Decision:** Remove the dead-file entry, don't just re-point it. **Why:** the P88 decision to leave this reference alone ("editing Machi risks the stamped-copy rule") doesn't actually apply — `HUB_PAGES` lives in `town-hub.html` itself (the host/adapter file), not in `machi-engine.js`/`machi-achievements.js` (the actual stamped copies from `Vibe_Coding/MachiHub`). That P88 reasoning was overbroad; this file was always safe to edit directly. **Confidence:** high.
- ~~**Decision:** Rely on the existing generic-fallback path rather than special-casing "tool was deleted."~~ **Superseded same-day by the follow-up below** — a real screenshot showed the fallback still renders a visible "Kmqt Board" ghost building (title-cased from the appId), which is exactly the confusion the user was reporting, not a fix for it.

**Follow-up (same day) — hide retired-tool buildings entirely, don't relabel them.** User sent a screenshot: Machi Hub still showed a "Kmqt Board" building (fallback-generated, 🛠 icon, "opened 20× · last 100d ago") plus five more retired tools rendered as normal-looking buildings on the street labels — `log-hub`, `review-hub`, `retro-hub`, `assumptions-hub`, `matrix-hub` were still full `HUB_PAGES` entries, and `blocked-depth` (never in the sidebar `APPS` list to begin with — only reachable as a tab inside Frameworks) was in there too. The P107 fallback fix above was wrong: falling back to a generic label still shows a building for a tool that either doesn't exist or isn't reachable from the sidebar — visually indistinguishable from a live one.

- Removed all six stale `HUB_PAGES` entries (`log-hub`/`review-hub`/`retro-hub`/`assumptions-hub`/`matrix-hub`/`blocked-depth`), leaving only the 23 tools actually in `index.html`'s `APPS` array.
- `hubPageEntities()` now filters `Object.keys(usage)` to `HUB_PAGES[appId]` **before** mapping, instead of falling back to a generic label for unmapped ids. A `hub-activity-v1` log entry for a retired tool no longer produces a building at all — old usage data is untouched (data safety), it's simply not rendered.

**Key decisions:**
- **Decision:** Hide retired-tool buildings entirely rather than show them with a generic/fallback label. **Why:** the fallback approach (first attempt, same day) still failed the actual test — a rendered building with an "Open this tool →" affordance reads as live regardless of label wording. The user's complaint was about buildings existing at all, not about their names. **Alternative rejected:** keep the generic fallback and just make the link visibly disabled — more code for a state (a ghost building for a dead tool) nobody wants to see either way. **Confidence:** high.
- **Decision:** Treat `blocked-depth` the same as the five explicitly-retired tools, even though it was never formally "retired" — it simply never had a top-level `APPS` entry (only reachable as a Frameworks tab). **Why:** the filter's correctness test is "is this id in the current sidebar," not "was this tool ever deprecated" — `HUB_PAGES` should mirror `APPS` exactly, and `blocked-depth` was never in `APPS`. **Confidence:** high.
- **Decision:** Filter at read time (`hubPageEntities()`), not by pruning `hub-activity-v1` itself. **Why:** matches this repo's standing data-safety rule — never destroy historical usage data on a tool's retirement; only its *display* changes. **Confidence:** high.

**Files:** `town-hub.html`, `CLAUDE.md`

---

### ~~Priority 108 — Machi Hub: two civic landmarks (Vault Gap Signpost + Calibration Courthouse)~~ ✓ Done `[group: machi-hub]`
Follow-up to P107's cleanup — user asked what to add now that the town shows only real, live tools. Picked two ideas grounded in the 2026-09-03 esen-vault usage audit (same session): both read data the Hub already has and reflect a gap that's currently invisible in the town.

- **Vault Gap Signpost** — a new "Civic" district building showing how many real vault work-days haven't reached the Hub (Vault Bridge, P104). Reads `hub-vault-bridge-v1.unrecordedDays` directly — `dismissDay()` already removes a day from that array in storage, so the raw count is exactly the still-open gap, no need to load `hub-vault-bridge.js` in `town-hub.html` at all. Only appears when the gap is > 0. Clicking it doesn't navigate the iframe (there's no standalone Vault Bridge page — it's a modal in the shell); it posts `{type:'hub-open-vault-bridge'}` to the parent, which `index.html` now listens for and calls the existing `openVaultReview()`.
- **Calibration Courthouse** — a second Civic building that only appears once Decision Hub has real decisions, and only rises (`tier`) as real outcomes get scored. Uses the exact same criteria as Decision Hub's own `⚖ Calibration` modal (`outcome.result` set and not `'tooearly'`), so the two never disagree. `shipped` (flag on the roof) flips true the moment anything is scored; `staleness`/`activity` track the scored ratio.
- Both wired into `showDetail()`'s `m.lens` branches + the `links` map (Calibration → `decision-hub.html`, same pattern as every other lens).

**Key decisions:**
- **Decision:** Read `hub-vault-bridge-v1` raw via `HubStorage.get()` instead of loading `hub-vault-bridge.js` in `town-hub.html`. **Why:** the module's `getState()`/`status()` depend on in-memory handle state populated by `init()`, which never runs outside `index.html`; the stored `unrecordedDays` array is already the right number (dismissed days are removed from it at dismiss time, not filtered at render time) so a raw read is both simpler and correct. Avoids a new script-load-order dependency for one field. **Confidence:** high.
- **Decision:** Vault Gap Signpost only appears when `gapDays > 0`; Calibration Courthouse only appears when `decision-hub-v1` has at least one decision. **Why:** matches this file's "unknown ≠ stale/neglected" convention (P90) — no vault connected or no decisions logged yet is a different state from "caught up," and showing an empty-but-present landmark in either case would misreport which one it is. **Confidence:** high.
- **Decision:** Didn't add a custom `incident` for either building (no 'fire' on an overdue calibration, etc.), even though the engine supports it. **Why:** the only two building incidents the engine defines (`fire`/`crane`) carry hardcoded label text ("Gone cold — untouched 60+ days") that doesn't accurately describe either landmark's actual condition; the `d-status`/`d-note` lines already say the real numbers, so a mismatched incident label would be actively misleading rather than informative. **Confidence:** high.
- **Decision:** Vault Gap uses a postMessage handoff to the shell instead of a normal `<a href>` link (every other lens's pattern). **Why:** Vault Bridge has no standalone page — it's a modal inside `index.html` — so a relative-href link (which navigates the *iframe*, per every other lens's existing, slightly-imperfect pattern) can't reach it at all. This is a new, small, justified exception, not a rewrite of the existing link convention. **Confidence:** high.

**Verified** (Playwright against the pre-installed Chromium, seeded `hub-vault-bridge-v1` + `decision-hub-v1`): both entities appear in `_machiTown.entities` with correct math (2 of 6 decisions scored → tier 1, `shipped:true`, `activity:0.33`; 5-day gap → `staleness:0.36`); clicking the signpost renders the correct detail text and fires the exact `{type:'hub-open-vault-bridge'}` postMessage on button click; clicking the courthouse renders the correct detail text and links to `decision-hub.html`. Zero console errors from the app itself.

**Files:** `town-hub.html`, `index.html`, `CLAUDE.md`

---

### ~~Priority 110 — Machi Hub: delete Hi-Res Town + Canvas Hub: typed, live-linked nodes~~ ✓ Done `[group: canvas-structure]`
Two-part request. Part 1 finishes the Machi retirement pattern; Part 2 is the first step of a "make Canvas Hub roadmap-true" brainstorm the user asked for (Miro-inspired, connecting Roadmap ↔ Projects ↔ R&D instead of "totally random projects" on a blank whiteboard).

**Part 1 — Machi Hub: delete Hi-Res Town.** Third of three Machi visual-redesign experiments (Neon District, Fantasy Realm, now Hi-Res Town) tried in real use and confirmed not worth keeping ("we tested but normal town is enough"). Removed the Town/Hi-Res Town tab switcher, the `#view-hires` panel (and its stale adopt/trial/assess/hold legend), the `machi-hires.js` script tag, and all Hi-Res-only JS (`hires`, `activeView`, `HIRES_SCALE`, `activeEngine()`/`activeCanvasEl()`/`colsForHiresContainer()`/`ensureHiresInit()`/`switchMainView()`). `markUsedNow()`/`positionDetail()` now read the town engine/canvas directly instead of through the now-dead dual-view indirection. Deleted `machi-hires.js`; removed it from `sw.js` PRECACHE (85 → 84 entries).

**Part 2 — Canvas Hub: typed nodes + live Project/Goal links.** From a brainstorm of five options (typed nodes, live-linked nodes, swim-lane Roadmap Mode, typed edges, multi-board), the user picked the first two as the starting scope.

- **Node kinds** — a node can now be `note` (unchanged default sticky), `goal` 🎯, `project` 📌, or `rd` 🧪 (R&D bet — dashed border, no link). Toggled via 4 new icon buttons at the front of the existing action bar; switching kind is a full node-rebuild (infrequent action, not drag-perf-critical). Goal/Project kinds get a fixed background/border by kind (overriding the freeform color swatches, which are hidden for those two kinds since their identity is fixed) — the 6-color picker still applies to Note and R&D bet nodes.
- **Live links** — a Goal or Project node gets a small in-node strip: a `<select>` listing every real Goals Hub objective / Project Hub project (built fresh at render time via `liveGoalItems()`/`liveProjectItems()`, which replicate `objProgress()`/`projectProgress()`'s exact math locally so status/percent always matches the source tool), plus a "↗ open" button (`HubLinks.navigateTo`) and a one-line live status ("Active · 50%", "Q3 2026 · 75%"). `node.link = {tool, id, label}` is the only thing persisted — status is always read fresh, never stale-copied, so a rename or status change in the source tool shows up next render. An unresolvable `link.id` (source item deleted) renders "(item removed)" instead of silently vanishing.
- **"+ From Projects/Goals" import picker** — new toolbar button opens a `.ui-modal` checklist of every real project and goal objective (with live status shown inline); confirming drops each checked item as a correctly-kinded, correctly-linked node in a cascading grid at the current viewport center. This is the actual fix for "not totally random projects" — real roadmap items get dragged onto the canvas instead of retyped as sticky notes.
- **Drive-by bugfix** — the `hub-highlight` postMessage handler (the code path Cmd+K search uses when a user clicks a canvas-node result) referenced undefined `canvas-wrap`/`offsetX`/`scale` variables left over from a copy-paste and would have thrown on every use; it was silently unreachable in practice since nothing had exercised it. Fixed to use the real `viewport`/`db.panX`/`db.panY`/`db.zoom` state, so clicking a canvas result from Cmd+K now actually pans to and flashes the right node.
- `HubLinks.resolveItems('canvas-hub')` now shows a kind-specific subtitle (🎯 Goal / 📌 Project / 🧪 R&D bet) and uses the linked item's cached label when the node's own text is empty.

**Key decisions:**
- **Decision:** Live status is read fresh from the source tool's storage at every render, with only `{tool, id, label}` persisted on the node. **Why:** the whole point of "not random projects" is that the canvas reflects real state — copying a percentage onto the node would just recreate the staleness problem the brainstorm was trying to solve. **Confidence:** high.
- **Decision:** Goal/Project nodes hide the freeform color picker (their color is fixed by kind) rather than letting `node.color` fight with the kind CSS. **Why:** two visual identity systems on the same node (kind-color vs. freeform-color) would need a tie-break rule users can't discover; kind wins outright once assigned, keeping "what kind is this" always legible at a glance. **Confidence:** high.
- **Decision:** No new field to disambiguate a Project Hub id from a Goals Hub objective id in `node.link` — `tool` + `id` is enough, matching the existing app-wide convention (e.g. Priority 56's project/task linking) of not prefixing ids since collisions are negligible at personal-app scale. **Confidence:** high.
- **Decision:** Fix the dead `hub-highlight` handler in the same pass rather than filing it separately. **Why:** discovered directly while touching this exact code area for the new live-link "open" button, and it's the same kind of "canvas node identity" plumbing this feature depends on — Cmd+K → canvas result → pan-to-node is now a real, working path instead of a silent throw. **Confidence:** high.
- **Deferred (from the original 5-option brainstorm, not requested yet):** swim-lane Roadmap Mode (C), typed/meaning-carrying edges (D), and multiple named canvas boards (F) — offered as natural next layers once this base is used for a while.

**Verified** (Playwright, seeded `project-hub-v1` + `goals-hub-v1`): import picker lists both items with correct live status text (`Active · 50%`, `Q3 2026 · 75%`); confirming creates two nodes with the exact expected `kind`/`link` shape; the project node's kind badge (📌) and status line render correctly; clicking "↗ open" fires the exact `{type:'hub-navigate', tool:'project-hub', itemId:'p1'}` message; switching a plain note to R&D via the action bar sets `kind:'rd'` and applies the `k-rd` (dashed) CSS class. Zero console errors. Full smoke (30/30 pages) + flows suites green throughout both parts.

**Files:** `town-hub.html`, `sw.js`, `canvas-hub.html`, `CLAUDE.md` · **Deleted:** `machi-hires.js`

---

### ~~Priority 111 — Canvas Hub: multiple named boards + typed connections~~ ✓ Done `[group: canvas-structure]`
Second and third options from P110's 5-option brainstorm, both picked by the user in one go: swim-lane Roadmap Mode and multi-board weren't asked for; typed edges (D) and multiple named boards (F) were.

**F — Multiple named boards.** `canvas-v1` now stores `{boards: [{id, name, createdAt, nodes, edges, panX, panY, zoom}], activeBoardId}` instead of one flat `{nodes, edges, panX, panY, zoom}`. `db` — the variable every existing function already reads (`db.nodes`, `db.edges`, `db.panX`, …) — stays a *reference* to the active board object, so the entire rest of the file (drag, resize, pan/zoom, connect mode, PNG export, the P110 kind/link code) needed zero changes; only load/save/switch had to change. `migrateShape(raw)` wraps a legacy flat save into a single board named "Canvas" on first read, so nobody's existing canvas is disturbed. A new top-left board bar (`<select>` + New/Rename/Delete buttons, mirroring Reflection Board's established `.board-select` pattern) switches boards; deleting the last remaining board is refused (`alert`) rather than silently leaving zero boards, matching Reflection Board's own "always at least one" invariant.
- `hub-links.js`'s `resolveItems('canvas-hub')` and `achievements-hub.html`'s "Canvas Painter" node count both read `canvas-v1` directly — both updated to iterate `boards[]` (with a fallback for the pre-migration flat shape, since HubStorage can still legitimately hold a not-yet-touched legacy save), so Cmd+K search and the achievement now correctly aggregate across every board instead of only ever seeing one.
- The `hub-highlight` postMessage handler (fixed for the active-board case in P110) now also searches every board for the target node and calls `switchBoard()` first if it lives elsewhere, so a Cmd+K result on a non-active board actually lands on the right node instead of silently failing to find it.

**D — Typed connections.** Edges gained a `relType` (`relates` / `blocks` / `depends-on` — same vocabulary Dependency Graph's manual links already use, P75) instead of being one undifferentiated dashed line. `relates` stays the original thin dashed accent line; `blocks`/`depends-on` render solid, colored (`--accent-nope` / `--accent2`), with an SVG arrowhead marker showing which way the relationship points. Clicking a connection now opens a small fixed-position popover (type picker + delete) instead of instantly deleting it on click — the old "click = delete" behavior was a single destructive action with no way to express meaning; the popover keeps delete available (a clearly separate red row) while adding the type choice.

**Key decisions:**
- **Decision:** Keep `db` as a live reference into `fullState.boards`, rather than routing every existing node/edge/pan/zoom access through a new `activeBoard()` accessor. **Why:** the file already had ~40 call sites reading `db.nodes`/`db.edges`/`db.panX` etc. before this session even started; reassigning what `db` points to (instead of rewriting every read site) makes board-switching a two-line operation with zero risk to the P110 work just shipped. **Confidence:** high.
- **Decision:** Storage key stays `canvas-v1` — only its internal shape changes. **Why:** `index.html`'s `SCOPE_KEYS.full`/`EXPORT_KEY_LABELS`/`APP_FILE_STORAGE_KEYS` reference storage keys by name; changing the key would need updates across the backup system for zero benefit, and per-board dynamic keys (the alternative considered) would make Full Backup silently incomplete unless every board's key were separately enumerated — the exact P81 bug class this repo has twice already fixed. One key, whole shape, always exported correctly. **Confidence:** high.
- **Decision:** Click-to-delete became click-to-open-a-popover, not click-cycles-type. **Why:** cycling would make "which type is this now" invisible until you'd clicked enough times to notice, and would remove the ability to delete without also cycling through every type first. A popover shows all options plus delete in one glance. **Confidence:** high.
- **Decision:** Deleting the app's last remaining canvas board is refused outright, with no auto-recreate. **Why:** unlike Reflection Board (which auto-creates a fresh blank board when archiving the last one, because *archiving* is non-destructive), deleting a canvas board **destroys its nodes/edges permanently** — silently replacing it with an empty board would hide that the delete already happened. Refusing first ("create another before deleting this one") keeps the destructive action a deliberate two-step, matching this repo's data-safety convention of never silently discarding user content. **Confidence:** high.

**Verified** (Playwright): a seeded legacy flat `canvas-v1` value correctly migrates into one board named "Canvas" with its original node intact; creating a second board via the rename/create prompts, adding a node to it, and switching back to board 1 shows the original board's node untouched and the new board's node invisible on it; `resolveItems('canvas-hub')` (after the save debounce flushes) returns nodes from **both** boards with board-name-prefixed subtitles; deleting the active board switches to the remaining one and deleting the sole remaining board is refused with the expected alert text. For edges: connecting two nodes defaults to `relType:'relates'`; clicking the connection opens the popover showing all three type options; picking "Blocks" sets `relType:'blocks'` and renders with the `arrow-blocks` marker; reopening the popover and choosing delete removes the edge. Zero console errors. Full smoke (30/30 pages) + flows suites green.

**Files:** `canvas-hub.html`, `hub-links.js`, `achievements-hub.html`, `CLAUDE.md`

---

### ~~Priority 112 — Canvas Hub: replace the bulk import modal with a lightweight right-click add + Tool node kind~~ ✓ Done `[group: canvas-structure]`
Closes E from the original 5-option brainstorm — but reshaped per explicit user feedback into something lighter than the plan originally sketched. The user rejected the bulky checklist-modal shape outright: keep free empty-node creation exactly as-is, and add real items one at a time via right-click, "in a lighter and more flexible way... don't wanna make it too complicated."

- **Removed** the "+ From Projects/Goals" toolbar button and its `.ui-modal` checklist overlay entirely (`openImportPicker`/`closeImportPicker`/`confirmImportPicker`, `_importItems`, `_importUntrap`), per the user's explicit choice to replace rather than keep both.
- **New: right-click quick-add menu.** Right-clicking empty canvas opens a small menu: 📝 Empty note, 📌 Project…, 🎯 Goal…, 🛠 Tool…, 🧪 R&D bet. Note/R&D bet create instantly at the click position (same `createNode()` used by double-click, now taking an optional `kind`). The three "…" items open a second-level searchable popover (`add-picker`, live-filtered as you type, auto-focused) listing every real item from that source with its status; picking one drops a live-linked node at the original right-click position via the existing `createLinkedNode()`. Double-click-to-create-a-blank-note is completely unchanged.
- **New node kind: Tool 🛠** (`node.kind === 'tool'`), styled `--node-yellow`/`--border-yellow`, linkable to a real Tool Portfolio entry via the same `node.link = {tool:'tool-portfolio', id, label}` pattern as Goal/Project. `liveToolItems()` reads `tool-portfolio-v1` fresh at render time. `buildKindStrip()` and the action-bar kind toggle were generalized from a project/goal special-case to read from a small `KIND_TOOL_LABEL`/`KIND_PICK_LABEL` map, so adding Tool (and any future kind) doesn't need new branches.
- **Favicon on the Tool node itself** (the user's explicit follow-up ask): the node's kind badge renders the linked tool's real favicon — the identical fetch-with-emoji-fallback pattern Tool Portfolio's own `toolIconHtml()` uses (`https://www.google.com/s2/favicons?domain=<host>&sz=32`, `onerror` → the tool's own emoji) — instead of a generic wrench, so a Tool node reads instantly as "this specific tool," matching the picker row's icon.
- `hub-links.js`'s canonical `resolveItems('canvas-hub')` (used by the shell's own Cmd+K, separate from canvas-hub's in-page override used only when linking from inside the tool) had its `.filter(n => n.text)` widened to also include nodes with no text but a `link.label` (a linked Goal/Project/Tool node with an empty body would previously have been invisible to search).

**Key decisions:**
- **Decision:** Replace the bulk modal outright rather than keep both, per the user's explicit pick when asked. **Why:** two ways to add the same thing (a big checklist vs. one-at-a-time) is exactly the "too complicated" the user was steering away from; the lightweight flow covers the same job at the cost of one extra click per item when adding several at once. **Confidence:** high (explicit user choice).
- **Decision:** Tool Portfolio uses `--node-yellow`/`--border-yellow` for its kind color. **Why:** the only unclaimed node-color/border-color token pair among the six the theme defines — Goal already took the secondary accent, Project took blue, R&D bet took purple(dashed); yellow keeps every kind visually distinct with zero new hex values. **Confidence:** high.
- **Decision:** Real bug found and fixed mid-build — opening the second-level picker from inside the first-level menu's own `mousedown` handler must defer hiding the first menu with `setTimeout(fn, 0)`, not hide it synchronously. **Why:** hiding `#add-menu` synchronously mid-mousedown removes it from hit-testing before the browser's paired `click` event (fired moments later at the same screen coordinates) is dispatched, so that click silently re-targets whatever's underneath (the canvas body) instead of the menu item — which then made the generic outside-click closer treat the click as "outside" and immediately close the picker that had just opened. Deferring the hide by one tick lets the same physical click finish being processed against the still-visible menu first. **Confidence:** high.
- **Decision:** The outside-click closer's guard for `#add-picker` was widened to also treat a click still landing inside `#add-menu` as "not outside" (`!closest('#add-menu') && !closest('#add-picker')`). **Why:** without it, the very click that opens the picker (bubbling up through the menu item that triggered it) would read as an outside-click against the picker and close it on the same interaction — a structurally identical failure mode to the setTimeout fix above, both stemming from one physical click legitimately targeting two different popovers in sequence. **Confidence:** high.

**Verified** (Playwright, seeded a project/goal/tool): the old bulk button is gone; right-click renders all 5 menu items; picking "Tool…" opens the picker showing the seeded tool, live-filters correctly on typing "git", and clicking the row creates a node with the exact expected `{kind:'tool', link:{tool:'tool-portfolio', id, label}}` shape whose kind badge attempts to load `https://www.google.com/s2/favicons?domain=github.com&sz=32`; "Empty note" and "R&D bet" create instantly with no link. Full smoke suite green including two updated favicon-scoping checks (`canvas-hub.html` added as a third opted-in favicon-fetching page alongside Tool Portfolio and Stakeholder Map) + full flows suite green.

**Files:** `canvas-hub.html`, `hub-links.js`, `tests/smoke.js`, `PRIVACY.md`, `CLAUDE.md`

---

### ~~Priority 113 — Bugfix: Connect mode did nothing when clicking a node's center~~ ✓ Done `[group: bugfix]`
User report: "connect was not really working. Nothing was happening when clicking nodes." Root cause was pre-existing (not introduced by P110–112, but only exposed once real usage tried Connect mode): `.node-body`'s own `mousedown` listener unconditionally called `e.stopPropagation()` (added originally so dragging never starts from inside the editable text), which meant a click on the body — the part of the node covering most of its visible surface — never reached the outer `.node`'s `mousedown` handler at all, and **that** handler is where all of Connect mode's source/target logic lives. A real user's natural click (anywhere on the node) landed on the body and silently did nothing; only clicking the thin 12px header strip worked.

**Fix:** the body's listener now only calls `stopPropagation()` when Connect mode is off; the outer node handler's early-return for body clicks is likewise skipped while Connect mode is on, and the click also gets `preventDefault()`'d in that branch so it doesn't also drop a text caret into the body while you're just picking source/target nodes.

**Key decisions:**
- **Decision:** Gate both the body's `stopPropagation()` and the node's `e.target === body` early-return on `connectMode`, rather than adding a separate click target (e.g. requiring users to click the header). **Why:** clicking anywhere on a node is the obvious, discoverable interaction; carving out a special "must click here" zone is the opposite of easy-to-use, and this repo's own D/E-feature test scripts earlier in the session had already worked around this exact limitation by deliberately avoiding the body — a sign the underlying behavior was wrong, not just under-documented. **Confidence:** high.
- **Decision:** Add `e.preventDefault()` in the Connect-mode branch. **Why:** without it, clicking the body still places a text caret (a contentEditable's default mousedown behavior isn't stopped by `stopPropagation` alone) — cosmetically confusing while a user is trying to pick nodes to connect, not edit them. **Confidence:** high.

**Verified** (Playwright): double-clicking to create two notes, entering Connect mode, then clicking dead-center of each node (not the header) creates the edge; the body never actually receives focus during that flow; text editing outside Connect mode is unaffected. Full smoke (30/30 pages) + flows suites green.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 114 — Canvas Hub: right-click a node to arm Connect from here~~ ✓ Done `[group: canvas-structure]`
Follow-up ask, right after fixing P113's Connect-mode bug: right-click a node itself (not empty canvas) to start a connection from it directly, instead of always going through the toolbar "Connect" button first.

- Every node now has its own `contextmenu` handler (`e.preventDefault()` + `e.stopPropagation()` so the browser's native menu and the canvas's own empty-space add-menu never also appear) opening a one-item `#node-menu` popover: **🔗 Connect from here**.
- Picking it calls `armConnectFrom(nodeId)` — turns Connect mode on if it wasn't already (same visual state as clicking the toolbar button: `#connect-btn` gets `.active`, the viewport gets the crosshair cursor), sets `connectSource` to this node, and highlights it. From there the flow is identical to the existing Connect mode: just left-click the target node like normal (this is also what P113 just fixed — a plain click on the node body now reaches that logic).
- `closeNodeMenu()` wired into every existing "something else happened, dismiss transient popovers" spot (document outside-click, Escape, starting a pan, starting a node drag) alongside the edge/add-menu/add-picker closers already there.

**Key decisions:**
- **Decision:** One menu item, not a fuller node context menu (delete/link/rename etc.). **Why:** those actions already exist and are one click away via the node's own action bar (select the node, use the toolbar that appears above it) — duplicating them into a second menu would be two ways to do the same thing for no benefit. Connect was the one action that had no per-node shortcut at all before this. **Confidence:** high.
- **Decision:** Reuse the exact same `connectMode`/`connectSource` state and visual language the toolbar Connect button already drives, rather than a separate "armed from right-click" mode. **Why:** it's the same underlying action (pick a source, click a target) — a parallel state machine for the same behavior would be pure duplication and a second place for the P113 bug class to hide. **Confidence:** high.

**Verified** (Playwright): right-clicking a node (with Connect mode initially off) shows the one-item menu; picking "Connect from here" turns Connect mode on and highlights that node as the source; a plain follow-up left-click on a second node creates the edge and resets `connectSource`. Full smoke (30/30 pages) + flows suites green.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 115 — Bugfix: right-click Project/Goal/Tool picker closed itself instantly~~ ✓ Done `[group: bugfix]`
User report: "right click, project, goal or tool is showing the menu and closing immediately. Without I could [do] anything from there." Real, and directly caused by P112's own fix for a *different* symptom — the `setTimeout(closeAddMenu, 0)` added there to stop the add-picker from closing itself was based on a false read of why the Playwright test had shown that failure.

**Root cause:** picking "Project…"/"Goal…"/"Tool…" fires on `mousedown`, hides `#add-menu`, and opens `#add-picker` — all synchronous. A **real** human click has a natural gap (tens of ms) between `mousedown` and `mouseup`/`click`; P112's `setTimeout(fn, 0)` reliably fires inside that gap. Once `#add-menu` is hidden mid-gesture, the browser's hit-test for the paired `click` event (fired at the same screen coordinates) no longer finds the now-invisible menu item — it finds whatever is underneath instead — so `click` fires there, and the old bubble-phase `document` "outside click" listener read that as a click outside `#add-picker` and closed it **the instant it had opened**. Playwright's `page.click()` had masked this because it dispatches `mousedown`/`mouseup`/`click` back-to-back with no gap for the timer to fire in between — a real click is not that, which is exactly why this shipped looking verified and then broke for the actual user.

**Fix:** the popover-dismissal logic no longer listens on bubbling `click` at all. It now runs on `mousedown` in the **capture phase** — before any popover's own button handler has mutated anything — so the decision "is this outside the popover?" is made while everything is still in its original position, with no gap for a hit-test to go stale in. `openAddPicker()`'s `closeAddMenu()` call went back to being a plain synchronous call now that nothing depends on `#add-menu` surviving until a later event. As a related correctness fix found while re-reading this code, a node's own `mousedown` handler now ignores non-primary buttons outright (`e.button !== 0`), since right-click is the `contextmenu` event's job (P114) and was previously falling through into the same select/drag-start logic used for a real left-click.

**Key decisions:**
- **Decision:** Move the generic "click outside → close" listener from bubble-phase `click` to capture-phase `mousedown`, rather than patching the timing of the one place that broke. **Why:** the underlying hazard — a mousedown handler visually moving/hiding something, then a same-click bubbling `click` event reading the post-mutation DOM as "outside" — applies to *any* popover-opens-another-popover interaction, not just this one; P112's own verification note even said the fix "worked," which was true only because the test tool's synthetic click sequence couldn't reproduce the real race. Deciding at mousedown-capture time removes the race by construction instead of by luck of dispatch timing. **Confidence:** high.
- **Decision:** Verify with a hand-rolled `mouse.down()` → `waitForTimeout(80ms)` → `mouse.up()` sequence, not `page.click()`. **Why:** this is the exact category of bug `page.click()` cannot surface (it doesn't leave the gap a real human click does) — P112's own "verified in a real browser" claim was true of the harness, not of real usage. A test that can't reproduce the failure mode it exists to guard against isn't verification, so this fix's test deliberately reintroduces that gap. **Confidence:** high.

**Verified** (Playwright, using the realistic-gap click helper described above): right-clicking empty canvas still opens the add-menu; clicking "Tool…" with an 80ms mousedown→mouseup gap keeps the add-picker open and showing the seeded tool (previously closed instantly); clicking that row with the same gap correctly creates the linked node and the picker closes only then. Re-ran the P113 (toolbar Connect, center-click) and P114 (right-click node → Connect from here) flows to confirm neither regressed from the button-guard change — both still create edges correctly. Full smoke (30/30 pages) + flows suites green.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 116 — Bugfix: Connect still silently failed under normal timing + alphabetize the add-picker lists~~ ✓ Done `[group: bugfix]`
Two more user reports right after P115 shipped: "connect is still not working. I click connect and nothing happens" and "projects, tools etc are not sorted. Please sort by alphabetically."

**Sorting — straightforward.** `liveItemsFor(kind)` (feeds both the right-click add-picker and a linked node's in-node `<select>`) returned Projects/Goals/Tools in whatever order their source tool's storage array happened to hold them, not alphabetically. Sorted once inside `liveItemsFor()` (`a.label.localeCompare(b.label)`) so every consumer gets alphabetical order for free, instead of sorting at each call site.

**Connect — a real, reproducible race, distinct from P115's.** Reproduced with the same realistic `mouse.down()` → wait → `mouse.up()` technique P115's fix required (`page.click()` again could not show it): create two nodes in quick succession, turn on Connect, click the first node — the click *does* register (`connectSource` is set correctly in memory, confirmed via instrumentation) but the visual highlight never appears, so it looks exactly like "nothing happened." Root cause: `pulseSave()` debounces writes 500ms after the last node edit; if that timer lands while a Connect-mode click is being processed, `HubStorage.set()` fires `HubStorage.subscribe(STORAGE_KEY, …)`, which calls `renderAll()` — and `renderAll()` unconditionally tears down and rebuilds every `.node` element from the underlying data, which has no `connect-source` field (it's a transient CSS class, not app state). The rebuilt element comes back clean, silently erasing the highlight the click had just added a moment earlier, even though `connectSource` itself is still correctly set. Creating two nodes and immediately trying to connect them — the single most natural way to use this feature — is exactly the timing that lands inside that ~500ms window.

**Fix:** `renderAll()` now checks `connectMode && connectSource` after rebuilding, and re-applies the `.connect-source` class to whichever rebuilt node matches (`layer.querySelector('.node[data-id="..."]')`) — a one-line repair that makes a debounced-save-mid-gesture a no-op instead of a silent, confusing reset.

**Key decisions:**
- **Decision:** Fix by reapplying the highlight class after `renderAll()`, not by suppressing the rebuild during Connect mode (e.g. skipping `HubStorage.subscribe`'s `renderAll()` while `connectMode` is true). **Why:** skipping the rebuild would let the DOM drift from the just-saved data (a different tab's edit, or another debounced write, would go unrendered until Connect mode ends) — a correctness regression to fix a cosmetic one. Reapplying the one transient class after every rebuild keeps `renderAll()` a true "reflect current state" function while still surviving the specific interaction it was breaking. **Confidence:** high.
- **Decision:** Sort inside `liveItemsFor()` rather than at each of its two call sites (`openAddPicker`, `buildKindStrip`'s `<select>`). **Why:** one sort point can't be forgotten if a third consumer is added later, and both existing call sites already just wanted "the real items, ready to display" — sorting is part of that contract, not a per-caller concern. **Confidence:** high.

**Verified** (Playwright, using the same realistic mousedown→gap→mouseup helper P115's fix needed — `page.click()` cannot reproduce this bug either): seeded distinctly-cased projects/goals/tools and confirmed all three add-picker lists render alphabetically. Reproduced the exact debounce-window race (two dblclicks 300ms apart, Connect clicked 150ms later, first node clicked with an 80ms real-click gap) — before the fix, `renderAll()` fired mid-gesture and the highlight count was 0; after the fix, it's 1, and clicking the second node correctly creates the edge (confirmed via the in-memory board state, not just localStorage, since the edge write is itself debounced). Full smoke (30/30 pages) + flows + vault-bridge suites green throughout.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 117 — Bugfix: a THIRD Connect-mode race (kind-strip stopPropagation) + Goal/Project/Tool nodes redesigned as display-only cards~~ ✓ Done `[group: canvas-structure]`
User, right after P116 shipped: "Connect is still not working. There were maybe multiple bugs?" — yes. Also asked to simplify Goal/Project/Tool nodes: no editable "Type here…" text box, just show what they're linked to; Tool nodes especially should lead with the icon (favicon) and the tool's name.

**The third Connect bug.** P113 fixed the plain-note body swallowing clicks; P116 fixed a debounced-save race. Neither covered Goal/Project/Tool nodes, whose `buildKindStrip()` `<select>` and "↗ open" button called `e.stopPropagation()` on `mousedown`/`click` **unconditionally** — including while Connect mode was on. Since that strip covers most of a linked node's clickable area, clicking almost anywhere on a Project/Goal/Tool node never reached the outer node handler where Connect's source/target logic lives, so it looked exactly like "nothing happens" — the same symptom as P113's bug, in a sibling piece of code P113 never touched. Fixed the same way: `stopPropagation()` is now gated on `!connectMode`, so a Connect-mode click bubbles up to the real logic instead of being eaten by the select/button.

**The redesign, which incidentally makes this whole bug class moot for these nodes going forward.** Goal/Project/Tool nodes no longer have an editable text body at all — `node.text` was always `''` for them anyway (nothing ever wrote to it), so the "Type here…" placeholder was dead UI, not a feature. `buildKindStrip()` now renders an icon + the linked item's live name as the node's actual content (`.nk-head`/`.nk-icon`/`.nk-name`); the select-to-relink and "↗ open" row is demoted to `.node.selected .nk-row` — hidden until the node is clicked once, so the resting card just *shows* what it's linked to, exactly as asked, and editing controls appear only when you mean to change them. The small corner "kind badge" (previously duplicating the icon in miniature) is now only rendered for R&D bets, which still have a free-text body and no strip. For Tool nodes specifically the icon is the real favicon at a larger size (24px, up from the old 14px corner badge) so it reads as the dominant visual, per the ask — "icon as main."

**Key decisions:**
- **Decision:** Gate the kind-strip's `stopPropagation()` calls the identical way the note body's already were (`!connectMode`), rather than inventing a different guard. **Why:** it's the exact same hazard in a second location — a descendant unconditionally eating clicks that the ancestor node needs for Connect mode — so the established fix pattern applies verbatim. **Confidence:** high.
- **Decision:** Remove the editable body for these three kinds entirely rather than keep it (empty, hidden, or otherwise). **Why:** `node.text` was never populated for a linked node by any code path — `createLinkedNode()` always sets `text: ''` — so it was pure placeholder chrome with no real use, and removing it is also what directly fixes "only show, don't show a type-here box." **Confidence:** high.
- **Decision:** Hide the select/open row behind `.node.selected`, not behind a separate hover-only or always-visible treatment. **Why:** matches the existing `.node-actions` action-bar precedent in this same file (visible only when selected) — one already-familiar interaction convention, not a second one to learn. **Confidence:** high.

**Verified** (Playwright): seeded already-existing (no pending debounce) Project and Tool nodes; confirmed zero `.node-body` elements exist for them, the icon+name render correctly, and the select/open row is hidden until the node is selected (`display:none` → `flex`). Turned Connect mode on and clicked directly on the `.nk-head` (icon+name) area of each — first click armed the source (`.connect-source` class applied), second click created the edge — reproducing and then fixing the exact "click does nothing" symptom the user reported for these node types specifically. Confirmed the select still works normally to relink an item when the node is selected and Connect mode is off. Full smoke (30/30 pages) + flows + vault-bridge suites green.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 118 — Investigation: "Target node is not selected and no connection is still made" — no code bug found; forced a cache-bust instead~~ ✓ Done `[group: canvas-structure]`
Immediately after P117 shipped, the user reported the two-click Connect flow (arm source → click target) doing nothing at all. Given three prior "fixed" claims (P113/P115/P116) had each turned out incomplete, this was investigated exhaustively before touching any code again.

**What was tested, with the same realistic-click technique this whole saga required (`mouse.move` → `mouse.down` → `waitForTimeout(80)` → `mouse.up`, never `page.click()`):**
1. Right-click a node → "Connect from here" → click a second node (the flow P114/P117 exercise). **Passed** — source armed, target click created exactly one edge.
2. The plainer, more common flow: click the toolbar **Connect** button → click a first node → click a second node. **Also passed** once the test waited long enough — see below.

**A real finding, but in the test, not the app.** The toolbar-flow test's *first* pass showed the edge missing from `localStorage` after clicking the target — looking exactly like the reported bug. Instrumentation (temporary `console.log`s in the mousedown handler, reverted before commit) showed `createEdge('n1','n2')` **was** called correctly; the edge just hadn't reached `localStorage` yet, because `createEdge()` calls `pulseSave()`, which debounces writes ~500ms after the last edit (documented in P89's `touchProject`-era save pattern and reused here) — and the test had only waited 200ms before reading storage. Re-run with a 700ms wait: the edge is there, correctly shaped (`{id, from:'n1', to:'n2', relType:'relates'}`). So the underlying Connect logic — arm source, click target, create edge, persist — is confirmed correct for both entry points, with no reproducible bug in either.

**Conclusion and the one change made.** With the code verified correct twice over and no further bug found on inspection (viewport click/contextmenu listeners, window mousemove/mouseup, `renderAll()`'s P116 highlight-reapply, edges-svg's `pointer-events:none` z-order — all re-checked, all fine), the leading explanation for the user seeing "still broken" immediately after each of the last several fixes is `sw.js`'s stale-while-revalidate caching: it serves the *previously cached* `canvas-hub.html` instantly on load and only refreshes the cache in the **background**, so the very first open after any deploy can still run pre-fix code — self-healing only on a *second* open/reload once that background refetch has landed. Four consecutive "still not working" reports arriving right after four consecutive real fixes is consistent with this pattern. Bumped `sw.js`'s `CACHE` constant (`thinking-hub-v1` → `thinking-hub-v2`) — since `sw.js`'s own bytes changed, the browser will detect the update and run a full, immediate `install`/`activate` cycle (fresh `addAll()` of every precached asset, then delete the old-named cache), instead of relying on the fetch-triggered background revalidation having already happened to run at least once.

**Key decisions:**
- **Decision:** Do not touch `canvas-hub.html`'s Connect logic again without a reproduced failure. **Why:** two independent, realistic-timing reproductions of both Connect entry points came back correct; changing working code to chase a symptom that can't be reproduced risks introducing a real regression while not actually fixing whatever the user is hitting. **Confidence:** high.
- **Decision:** Treat the SW cache-bust as a one-time, justified exception to `sw.js`'s own documented design ("no build step, so no per-deploy version bumps needed" — i.e., SWR's 1-extra-reload self-heal is normally considered sufficient by design), not a new standing process. **Why:** four consecutive false "still broken" reports in a row is a real cost worth a one-time forced invalidation for this specific batch of fixes; bumping the cache name on every future edit would defeat the whole point of the no-version-bump architecture. **Confidence:** med. **Revisit when:** if stale-cache confusion keeps recurring across ordinary edits (not a rapid-fix burst like this one), reconsider the SWR design itself rather than bumping the cache name each time.
- **Note for the user, not a code fact:** if the Connect flow still looks broken after this deploy, the next diagnostic step is to fully close and reopen the Canvas Hub tab (or check DevTools → Application → Service Workers that the active worker is the new one) before assuming a code bug — the logic itself is now doubly verified against real click timing.

**Verified:** full `smoke` + `flows` + `vault-bridge` suites green (same counts as P117: 30/30 pages, all flow/vault-bridge checks). No `canvas-hub.html` change in this entry — `sw.js`'s `CACHE` constant is the only diff.

**Files:** `sw.js`, `CLAUDE.md`

---

### ~~Priority 119 — Bugfix: a FOURTH Connect-mode bug — the visual cursor never showed crosshair over a node~~ ✓ Done `[group: canvas-structure]`
The user gave the missing clue right after P118: *"cursor becomes plus mark after click connect but when I try to choose a node it becomes text input cursor. So I can not ever select a node without entering it's text input mode."* This is a real, distinct bug from P113/P115/P116/P117 — none of those were about the *visual cursor*, only click-handling logic, and P118's exhaustive click-logic reproduction correctly found nothing wrong there because the underlying JS was never the problem this time.

**Root cause.** `.viewport.connect-mode { cursor: crosshair; }` sets the crosshair only over the viewport's own background. `.node-body` has its own hardcoded `cursor: text` (so typing into a sticky note shows a normal text caret) with no exception for Connect mode — and a per-element CSS `cursor` always wins over whatever an ancestor sets, regardless of when the ancestor's class was added. So hovering a node's body (its largest visible area, and the only reachable content for a plain note or R&D-bet node) always showed the text-edit caret, Connect mode or not — even though the click *itself* (confirmed twice over in P118) correctly ran the Connect source/target logic and never actually entered edit mode. The user had no way to visually tell the difference between "about to click-select this node for Connect" and "about to start typing in it," which reads exactly like "I can never select a node without entering text-input mode."

**Fix:** added `.viewport.connect-mode .node, .viewport.connect-mode .node-body, .viewport.connect-mode .nk-head { cursor: crosshair; }` — narrower selectors than the ancestor rule, so they win the same way `.node-body`'s own rule always did, just now scoped to when Connect mode is armed.

**Key decisions:**
- **Decision:** Override the cursor for the specific descendants that carry their own `cursor` declaration (`.node-body`'s `text`, plus `.node`'s own `grab` for completeness), rather than relying on inheritance from `.viewport.connect-mode`. **Why:** CSS `cursor` on a more specific/nested selector always overrides whatever the ancestor sets, no matter which rule was added later or which class toggled when — the only fix is a selector that's *at least as specific* on the actual element being hovered. **Confidence:** high.
- **Decision:** Added `.nk-head` to the override list even though it has no explicit `cursor` of its own (so it was already inheriting `.node`'s `grab`, not text). **Why:** defensive completeness — Goal/Project/Tool nodes (P117's display-only cards) route almost all of their clickable surface through `.nk-head`, and explicitly listing it removes any doubt about inheritance order for that node kind too. **Confidence:** med.
- **Lesson for this whole saga:** P113/P115/P116/P117's bug class was "a descendant's `stopPropagation()` swallows the click before Connect's real logic ever runs" — a *functional* bug. This one looked identical from the user's description ("I can't select a node") but was purely *visual* — the click was firing correctly the whole time. The tell in hindsight: P118's realistic-timing reproduction of the exact click sequence passed cleanly, which is strong evidence the bug isn't in the click-handling code at all — the next thing to check should have been what the user *sees*, not what the code *does*, once functional reproduction comes back clean twice in a row.

**Verified** (Playwright): `getComputedStyle('.node-body').cursor` reads `text` before Connect mode and `crosshair` immediately after arming it via the toolbar button; `.node` itself also reads `crosshair`. Full smoke (30/30 pages) + flows + vault-bridge suites green.

**Files:** `canvas-hub.html`, `CLAUDE.md`

---

### ~~Priority 120 — Declutter: delete Reflection Board, Frameworks, Argument Hub~~ ✓ Done `[group: declutter]`
User's own instinct, prompted by a screenshot of Project Hub's mostly-empty Concept Matrix: "I'm thinking to remove the hubs I'm not using at all... by purging little, we might improve to focus on used hubs instead." Reflection Board, Frameworks, and Argument Hub were named as unused; Time Journal was also floated but kept — it's load-bearing for 6 other tools' data (task time badges, Today dashboard, Achievements XP, Journal/Weekly Review, hub-search, hub-links), so removing it would silently blank those out rather than just removing an island. This is the same P50/P88 pattern (delete confirmed-unused tools outright, keep their data) applied to a third round of tools.

**What was deleted:** `reflection-hub.html`, `frameworks-hub.html`, `argument-hub.html`. Removed from every wiring point: `index.html` (APPS entries, Strategy mode's tool list, `APP_FILE_STORAGE_KEYS`, `HEALTH_RESOLVABLE_TOOLS`, AI Context curated key list), `hub-links.js` (`TOOL_NAMES` + both `resolveItems()` branches), `hub-search.js` (Cmd+K `TOOLS`), `hub-tags.js` (Reflection Board's `TAG_SOURCES` entry — matches the P61 precedent of removing a retired tool's tag source outright, not special-casing it), `hub-ai.js` (the Reflection Board rich-context block), `sw.js` (PRECACHE, plus a cache-version bump per the P118 lesson so the removal isn't masked by stale-while-revalidate), `town-hub.html` (`HUB_PAGES` — Machi buildings for these three now render nothing, per the P107 pattern), `journal-hub.html` (the "→ Reflection Q" button and its `rhSendToReflection()` function — a real, working cross-tool bridge into a tool that no longer exists), `help-hub.html` (all three tool cards; framework `tools:` arrays for Scrum/Kaizen/Agile-Retrospectives/KPT-Retrospective/Systems-Thinking/Critical-Path-Method/Pyramid-Principle/SCQA/MECE emptied of the deleted tool per the P50 "keep the framework, drop the dead tool reference" rule; the Weekly Rhythm and Decision Sprint workflow guides had their Reflection-Board/Argument-Hub steps removed, and Idea → Delivery's closing retrospective step was re-pointed to Journal Hub instead of dropped outright, since ending that workflow with no reflection step at all felt like a regression), `README.md`, `ai-upload-guide.md`.

**What was deliberately kept:** `argument-hub-v1`/`reflection-hub-v1` stay in `SCOPE_KEYS.full`, `MCP_SYNC_KEYS`, and `EXPORT_KEY_LABELS` in `index.html` — same data-safety precedent as `scrum-hub-v1`/`hub-warroom-v1` (P50) and `kmqt_current_v2` (P88): code deletion is reversible via git, silent data loss on a backup is not. Removed only from `SCOPE_KEYS.curated` (AI Context — no reason to keep feeding a dead tool's data into AI prompts) and `APP_FILE_STORAGE_KEYS` (the "Current Tool" export scope needs a live file to export from; there isn't one anymore).

**`blocked-depth.html` was left as-is, now more orphaned than before.** It was already unreachable from the sidebar (P107 noted it "never had a top-level `APPS` entry — only reachable as a Frameworks tab"); with `frameworks-hub.html` gone, it has no host at all. Not in scope to fix or delete — the user asked for three specific tools, and this file's own reachability was already a pre-existing, documented condition, not something this change created.

**A real bug found and fixed along the way:** `journal-hub.html`'s "→ Reflection Q" button (`rhSendToReflection()`) actually wrote free-form weekly notes into `reflection-hub-v1` as Question-column cards — a genuine, working integration, not a dead reference like most of what else needed removing. Deleting Reflection Board without also removing this button would have left a working button whose destination silently vanished (worse than the tool being gone outright — the button would still *look* functional).

**Key decisions:**
- **Decision:** Keep Time Journal, delete the other three, per explicit user choice after being shown the tradeoff (Time Journal's 6 downstream consumers vs. the other three being self-contained islands). **Why:** matches this repo's own "solo test" lesson from P50 — a tool nobody opens weekly should go, but a tool that's silently load-bearing for *other* screens the user does use is a different risk profile entirely; removing it would look like fixing clutter but actually blank out data in Project Hub, the home dashboard, and Achievements. **Confidence:** high (explicit user call).
- **Decision:** Repoint framework reference entries (Scrum, Kaizen, Agile Retrospectives, KPT Retrospective, Pyramid Principle, SCQA, MECE, Critical Path Method, Systems Thinking) to an empty `tools:` array rather than deleting the framework entries themselves. **Why:** direct continuation of the P50 decision — these are real, named methodologies with independent reference value in Help & Guide, valid whether or not a tool in this app currently demonstrates them. **Confidence:** high.
- **Decision:** Bump `sw.js`'s `CACHE` constant for this change. **Why:** P118 already established that a batch of file removals/reference changes risks looking "still there" to a user on the first load after deploy under stale-while-revalidate — a deleted tool that still opens (from cache) would be a confusing, avoidable repeat of that exact saga. **Confidence:** high.
- **Decision:** Re-point Idea → Delivery's closing "reflect after delivery" workflow step to Journal Hub instead of removing it outright, while the other two workflows' Reflection-Board steps were removed with no replacement. **Why:** a workflow guide that ends mid-step (triage → explore → decide → build → *nothing*) reads as incomplete in a way the other two workflows' mid-sequence steps don't; Journal Hub is this app's other retrospective surface and was already doing double duty elsewhere in the same guide. **Confidence:** med.

**Verified:** full `npm test` green — `smoke` (27/27 pages now, was 30; sidebar drops from 23 to 20 nav items; no dead egress/CSP/precache regressions), `flows` (Full Backup still restores all 29 keys byte-identical, confirming the orphaned `argument-hub-v1`/`reflection-hub-v1` keys ride along correctly), `vault-bridge` (unaffected, 27/27). A real syntax error (a leftover duplicate `{` from the help-hub.html tool-card deletion) was caught by the smoke suite's per-page JS-error check before being missed — exactly the kind of mechanical slip this suite exists to catch.

**Files:** `index.html`, `hub-links.js`, `hub-search.js`, `hub-tags.js`, `hub-ai.js`, `sw.js`, `town-hub.html`, `journal-hub.html`, `help-hub.html`, `README.md`, `ai-upload-guide.md`, `CLAUDE.md` · **Deleted:** `reflection-hub.html`, `frameworks-hub.html`, `argument-hub.html`

---

### ~~Priority 121 — Project Hub: Concept Matrix transposed to rows=projects + per-project quick-tag drawer~~ ✓ Done `[group: project-ux]`
Follow-up to P120's decluttering pass — the user flagged Concept Matrix itself as unused ("it's all one direction after all"), i.e. purely manual cell-by-cell entry with zero live-data population, which is exactly why every project showed `0` depth in the real screenshot that started this conversation. Considered and rejected reframing it as a live Project × Tool matrix (driven by Tool Portfolio's real "Enabled Projects" links) — the user said tool-overlap isn't the useful axis, the abstract-concept framing is, so the fix targets the actual friction (first-time manual entry) instead of the framing.

**Two changes, requested together:**
- **Axis swap — projects are now rows, concepts are now columns.** Projects will typically outgrow concepts in count, and a tall table scrolls vertically far more comfortably than a wide one scrolls horizontally (the user's own reasoning). `cmSortedConcepts()` was replaced with `cmSortedProjects()` — the existing Sort control ("Most connected"/"Name") now orders projects (rows); concept columns render in a fixed alphabetical order (fewer of them, no need to reorder for scanning). The row-level `∑` badge is now a project's total concept count (previously the footer-only "Project depth" row); the footer is now per-concept "Concept reach →" totals (previously the row-level `∑`). The hover cross-highlight in `attachCmCellEvents()` was flipped from `data-pid` to `data-cid` so hovering a cell now highlights the whole *concept* column (the more useful "where else does this concept show up" comparison, now that concepts are the fewer, narrower axis) instead of the project row, which is already visually distinct as its own `<tr>`.
- **Per-project quick-tag drawer** — a new 🏷 icon on every project row (same slot/style as the old per-concept ✎ edit icon) opens a focused checklist: every concept, each with a None/Related/Core three-button toggle, all in one sitting — instead of hunting individual cells across a wide grid. Prev/Next buttons step through projects in the same sorted order as the grid, so a first-time pass through the whole matrix is N short screens instead of N×M random clicks. Toggling saves immediately (same debounce-free `saveState()` pattern as the grid's own click-to-cycle) and re-renders only the drawer's own list; closing the drawer (`closeProjectTagDrawer()`) re-renders the full grid once to pick up everything changed during the session.

**A real, pre-existing bug found and fixed along the way:** `cm-modal-overlay` (Project Hub's own "New/Edit Concept" modal, unrelated to this session's changes until now) toggled visibility via `element.style.display`, but the shared `.ui-modal-overlay` CSS primitive (`theme.css`) only lifts `opacity:0`/`pointer-events:none` when the element also carries an `.is-open` class — a class this modal's `openConceptModal()`/`closeConceptModal()` never added. The modal has therefore been genuinely unusable by mouse since it shipped: `display:flex` made it occupy layout space, but `opacity:0` kept it invisible and `pointer-events:none` made every button inside it unclickable — only the auto-focused name `<input>` plus Enter-to-submit ever worked. This likely contributed to Concept Matrix looking unused: the CONCEPT_SEEDS quick-add chips (which bypass the modal entirely) were the only way anyone could actually add a concept by mouse. Fixed by switching both `openConceptModal`/`closeConceptModal` to the correct `.is-open` class-toggle pattern already used correctly by the sibling `mx-modal-overlay` (Priority Matrix) — and built the new drawer the same (correct) way from the start, after first reproducing the identical failure by copying the broken pattern and catching it via a real-click Playwright test.

**Key decisions:**
- **Decision:** Swap which axis is rows vs. columns, don't rebuild the interaction model. **Why:** the grid's click-to-cycle semantics, insights panel, and legend were never the complaint — only which axis scrolls how. Reusing the exact same CSS classes (`.cm-proj-th`/`.cm-rotate`/`.cm-label-cell` etc.) for whichever axis they now represent kept the diff to render-function logic only, no new stylesheet surface beyond the drawer itself. **Confidence:** high.
- **Decision:** Sort control now orders projects; concept columns are always alphabetical, with no separate sort control for them. **Why:** matches the user's own framing — projects are the axis expected to grow and need active triage (most-connected-first helps spot which are still empty while scrolling); concepts are few enough that a stable, guessable order (alphabetical) is enough, and a second sort control for the smaller axis would be a UI cost for a rarely-needed capability. **Confidence:** med.
- **Decision:** Fix the pre-existing `cm-modal-overlay` bug in the same pass rather than filing it separately. **Why:** discovered directly while building the drawer (copying its exact — broken — display-toggle pattern first, since it looked like the established local convention), and it's the same modal-visibility plumbing this feature depends on; leaving a second broken modal next to a newly-fixed one in the same file would be an obvious inconsistency. **Confidence:** high.
- **Decision:** Verify with real mouse clicks through Playwright (`locator.click()` on the actual Save/toggle buttons), not just state inspection. **Why:** this exact bug class — an element that occupies layout and *looks* interactable in a static read of the HTML/JS but is actually `pointer-events:none` — is invisible to code review and to a test that only checks `display` or calls functions directly; only a real click reproduces it. This is the same "verification must reproduce the actual failure mode" lesson the Canvas Hub Connect-mode saga (P113–P119) already established for timing races — here it applied to visibility/interactability instead. **Confidence:** high.

**Verified** (Playwright, real mouse clicks throughout — not direct function calls): seeded 3 projects + 2 concepts (one pre-tagged); confirmed rows render as projects in most-connected-first order and columns render as concepts; clicked the "+ Concept" button and the modal's real Save button (previously impossible) and confirmed the new concept persisted; opened the drawer via a project's 🏷 icon, confirmed the correct project title and full opacity/clickability, toggled a concept to "Related" via a real button click and confirmed `{p2:1}` persisted to `project-hub-v1`, used Next to step to a different project, and confirmed closing the drawer refreshed the main grid to show the change. Full `smoke` + `flows` suites green throughout.

**Files:** `project-hub.html`, `styles/project-hub.css`, `CLAUDE.md`

---

### ~~Priority 122 — Declutter: delete the Everything/Strategy/Project/Core Mode switcher~~ ✓ Done `[group: declutter]`
User noticed the sidebar's `Everything / Strategy / Project / Core` chip row (P53's "Mode" — renamed from "Profile") while looking at a screenshot, and asked whether it's still needed now that the app is simpler. Checked first: the filtering was still real (Strategy hides 5 tools, Project narrows to 10, Core to 8 — not hollowed out by P120's tool deletions), so this wasn't a case of "the feature became pointless by attrition" the way it might look. Asked the user directly whether they actually switch modes, per this repo's standing "confirm real non-use before deleting" rule (P50/P88/P120) — they confirmed they only ever use Everything. Fourth round of the same pattern, this time on a UI feature rather than a whole tool.

**What was removed (`index.html`, `styles/index.css`):** the `MODES` object and all filtering logic (`buildSidebar()`/`buildHomeDashboard()`/`buildStatusWidgets()` now always show every tool — no `mode.tools` filter); the `#mode-strip` sidebar chip row and its `buildModeStrip()` renderer; `_activeMode` and its `hub-session-v1.mode` read/write; `START_STEPS`'s three per-mode variants collapsed into one fixed onboarding-step list (kept the `everything` set's content, since that's the only one anyone ever saw); the welcome modal's "What best describes your work?" role-card grid (4 buttons: Strategy/DX, Project/BIM, Engineering/IT, Show everything) and its `selectWelcomeMode()`/`_applyWelcomeMode()`/`_welcomeMode` plumbing — the modal now goes straight from the privacy note to the Load-sample-data / Start-fresh buttons. `.mode-strip`/`.mode-chip` CSS (base + mobile media-query override) removed from `styles/index.css`.

**What was deliberately left alone:** `hub-session-v1`'s stored `mode` field (and the older `profile` field it was itself migrated from, P53) — both are inert now, but `hub-session-v1` was never in Full Backup/AI-Context/MCP-sync to begin with (it's ephemeral session state), so there's no backup surface to clean and no data-safety question; a stale key sitting unread in a session-only store costs nothing. No new storage key, no data to preserve — this deletion has no P50-style "keep the localStorage key" step because there was never real user *content* in the mode field, only a UI preference.

**Key decisions:**
- **Decision:** Ask the user directly whether they use the other three modes, rather than inferring from the P120 tool-count math. **Why:** the filtering was still substantively real post-decluttering (not a case where deleted tools happened to hollow out the mode lists to nothing) — an "is this now pointless?" question can't be answered by counting tools alone; only actual usage settles it, and this repo's whole deletion history (P50, P88, P120) is built on that same discipline of confirming non-use before removing something. **Confidence:** high (explicit user call).
- **Decision:** Collapse `START_STEPS` to the single `everything` variant's content, not a re-authored generic list. **Why:** every user of this app going forward only ever sees the Everything view, so the `everything` set's copy (Project → Goal → Learning Hub) is already the correct, tested onboarding sequence — the dx/bim/dev variants were dead code the instant the modes themselves were gone. **Confidence:** high.
- **Decision:** Simplify the welcome modal to drop role selection entirely rather than keep a vestigial single "Show everything" choice. **Why:** with only one outcome possible, a button that always does the same thing regardless of which "role" is picked is UI theater — removing the whole section is more honest than keeping a choice that no longer chooses anything. **Confidence:** high.

**Verified** (Playwright, real browser): sidebar builds all 20 nav items with no `.mode-strip` element present; home dashboard renders all 20 app cards; a fresh (cleared-storage) load shows the welcome modal with zero `.wlc-role-card` elements and no console errors. Full `smoke` (20-item sidebar count updated from the mode-strip era) + `flows` suites green.

**Files:** `index.html`, `styles/index.css`, `CLAUDE.md`

---

### ~~Priority 123 — Bring Time Journal into Journal Hub as a third tab~~ ✓ Done `[group: tool-consolidation]`
User: "Next how about bringing Time Journal inside Journal Hub as a tab?" Journal Hub already combines two previously-standalone tools (Daily Log + Weekly Review) under one `.jh-tab-bar`, and Time Journal was the last remaining single-purpose daily-ritual tool sitting in its own sidebar slot — same A1/A2 consolidation shape (Assumptions Hub → Decision Hub tab, Priority Matrix → Project Hub view), just applied a third time.

- **`journal-hub.html`** gained a third `◷ Time Journal` tab (`#panel-time`, lazy-inited via a `tjInited` flag exactly like the existing `lhInited`/`rhInited` pattern). The panel is a two-column layout — a 280px `.tj-side` (session history + 7-day histogram + AI Energy Insights, ported verbatim) and a scrollable `.tj-main-scroll` holding the "Log a work block" form, Today's timeline, and the collapsed live-timer `<details>` — rather than reusing focus-hub's original outer `.sidebar`/`.main` shell, since Journal Hub already owns its own topbar+tab-bar chrome. Every ported JS function/CSS class name was checked against journal-hub's existing globals first (`lh*`/`rh*`/`_rhEsc`/etc.) and confirmed non-colliding, so almost everything ported verbatim; only the two most generic names (`data`/`loadData`/`saveData`) were renamed to `tjData`/`tjLoadData`/`tjSaveData` as a defensive precaution. Reads/writes the exact same `focus-hub-v1` session shape (`{sessions:[...]}`), so all 6 documented downstream consumers (Project Hub `⏱ Xm` badges, index.html Today dashboard, Achievements XP, this file's own weekly AI digest, hub-search, hub-links) are unaffected.
- **`index.html`** — removed the `{id:'focus-hub', ...}` line from `APPS` (retires it from the sidebar/home grid, per the established convention: file stays on disk, storage key/tool id untouched, everything else that references `focus-hub`/`focus-hub-v1` by id is left alone). The home Overview "Time Today" widget's `id` (used for its click-through `openApp(w.id)`) was repointed from `'focus-hub'` (now unresolvable, since `openApp` no-ops for any id missing from `APPS`) to `'journal-hub'`.
- **`help-hub.html`** — deleted the standalone "Time Journal" tool card outright (matching the precedent that `log-hub`/`review-hub` never got their own cards once absorbed into Journal Hub's one card); folded its feature list into Journal Hub's card (desc/whenToUse/features/sample updated to mention the new tab) and its two framework `tools:` references (GTD, Pomodoro Technique) + the Systems-Thinking `tools:` entry + the Weekly Rhythm workflow step, all repointed `'Time Journal'` → `'Journal Hub'`.
- **`town-hub.html`** — removed the `focus-hub` `HUB_PAGES` entry, per the P107 rule that this registry mirrors `APPS` exactly (a Machi building for a sidebar-retired tool would read as a live one).
- **`README.md`** — Journal Hub's one-liner now mentions time journaling; removed the standalone "Time Journal" row from the Tools & Focus table, the `focus-hub.html` line from the file-tree listing (retired tool files aren't listed there, matching `log-hub.html`/`review-hub.html`'s absence), and repointed the GTD framework-table row to Journal Hub.

**Key decisions:**
- **Decision:** Two-column layout for the new tab (side history/insights + main log form), not a reuse of focus-hub's original full-page `.sidebar`/`.main` shell. **Why:** Journal Hub's own topbar+tab-bar already occupies the "outer shell" role; nesting a second independent sidebar/logo/mobile-drawer chrome inside one tab would duplicate navigation structure the user never asked for. A locally-scoped two-column split (mirroring Daily Log's own `.lh-sidebar`/`.lh-main` split one level in) keeps the same information architecture with none of the redundant chrome. **Confidence:** high.
- **Decision:** Port function/class names verbatim wherever they don't collide, renaming only the handful of dangerously generic ones (`data`→`tjData`, etc.) rather than blanket-prefixing every symbol with `tj`/`fh`. **Why:** the file already established this exact pattern for its `lh`/`rh` modules — checking for real collisions first and renaming only what's actually ambiguous keeps the diff traceable against the original focus-hub.html source (useful if the two ever need reconciling) without an unnecessary global rename pass. **Confidence:** high.
- **Decision:** Delete Time Journal's standalone help-hub card and fold its content into Journal Hub's, rather than keeping a card that says "now accessed via Journal Hub → Time Journal tab". **Why:** direct precedent — `log-hub.html`/`review-hub.html` never got separate cards once merged into Journal Hub; help-hub's Tools list already tracks *live, independently-reachable* surfaces, and a tab isn't one. **Confidence:** high.
- **Decision:** Repoint the home dashboard's "Time Today" widget click-target to `journal-hub` instead of leaving it pointed at the now-unreachable `focus-hub` id. **Why:** `openApp(id)` silently no-ops when `id` isn't in `APPS` — leaving the old id would make a real, populated widget's "Open →" affordance quietly do nothing, the exact regression class already fixed for other retired-tool widgets (e.g. Priority 74's `retro-hub` widget still points at a live id). **Confidence:** high.
- **Decision:** Did NOT delete `focus-hub.html` from disk or strip it from `hub-search.js`/`hub-links.js`/`sw.js` PRECACHE — this is the lighter "retire from sidebar" pattern (A1/A2/P100), not the fuller "declutter — delete" pattern (P50/P88/P120). **Why:** the user asked to bring the tool *into* Journal Hub as a tab, not to delete it; the standalone file staying live and directly openable, plus every non-APPS reference continuing to resolve, matches exactly how `log-hub.html`/`review-hub.html`/`assumptions-hub.html`/`matrix-hub.html` were each handled. **Confidence:** high.

**Verified** (Playwright, real browser, local static server): seeded a Project Hub task, opened Journal Hub, clicked the new "◷ Time Journal" tab — the log form and timer markup render with zero console errors; setting duration via a real chip click + selecting the seeded task + a note, then clicking "+ Add to today's log," wrote the exact expected `focus-hub-v1` session shape (`{taskId, taskTitle, projectName, projectId, durationMin:45, elapsedSec:2700, completed:true, logged:true, startedAt, endedAt, energy:'', context:'', note:'wrote the intro', pomodoroEst:1}`) and the Today timeline + session-history sidebar both reflected it immediately; switching to Daily then Weekly and back over confirmed no regression to the existing two tabs. Separately: `index.html`'s sidebar now builds 19 nav items with no `focus-hub` entry and no `Time Journal` label anywhere in the sidebar; clicking the home Overview's real "Time Today" stat-card (seeded with a `focus-hub-v1` session) correctly opened `journal-hub.html` in the iframe (previously would have silently done nothing). Full `smoke` (27/27 pages incl. `focus-hub.html` itself still loading standalone with zero errors) + `flows` + `vault-bridge` suites green throughout.

**Files:** `journal-hub.html`, `index.html`, `help-hub.html`, `town-hub.html`, `README.md`, `CLAUDE.md`

---

### ~~Priority 124 — Canvas Hub: a real Connect-mode bug (toolbar click-swallowing) + Undo/Redo~~ ✓ Done `[group: canvas-structure]`
User: "First connect is not working. Your almost 10 times attempt didn't fix anything. Second I want to undo and redo. With ctrl+z and ctrl+y and icons maybe." The prior fixes (P113/P115/P116/P117/P119) were each individually verified with real-click-timing tests and are still correct for the scenarios they covered — but a fresh, from-scratch investigation (not a repeat of any prior fix) found a **sixth, previously-undiscovered bug in the same feature**, distinct in kind from all of them.

**The bug: `.controls` and `.board-bar` silently swallow clicks to any node underneath them.** Both are `position:absolute; z-index:100` bars sitting at fixed screen coordinates (bottom-left / top-left), siblings of `.viewport` rather than children of it — so they stack **above the entire canvas**, since a plain `<div>` occupies its full rectangular hit-box (including the *gaps* between its buttons) regardless of whether anything is visually drawn there. Any node that ends up positioned under one of these bars — which happens naturally as a board fills up through ordinary panning and dragging over real use — becomes **completely unclickable**: `document.elementFromPoint()` at such a spot resolves to the toolbar `<div>`, never the node, so a Connect-mode click there does nothing at all, indistinguishable from "Connect is broken." This is not a race or a stopPropagation bug like P113–P119; it's a stacking-order/hit-testing bug that would affect *any* interaction with an affected node (drag, select, Connect alike), and it would never surface in a test that (like every prior investigation, including P118's exhaustive one) places its seeded nodes safely away from the screen edges. Reproduced directly: `elementFromPoint` at the gap between two toolbar buttons returned the toolbar `BUTTON`, and a scripted two-click Connect sequence on a node placed exactly there left `connectSource` stuck on the first click with zero edges created — while an identical node placed away from any toolbar connected correctly on the first try.

**Fix:** `pointer-events: none` on `.controls` and `.board-bar` themselves, `pointer-events: auto` restored only on their actual buttons/select (`.controls > button`, `.board-bar > *`) — the standard pattern for a toolbar floating over an interactive canvas. `#minimap` (pure display, no click behavior of its own) got the same treatment outright, no exceptions needed. Re-verified with the exact repro above: `elementFromPoint` in the gap now correctly returns the node, and the two-click Connect sequence succeeds.

**Undo/Redo, added from scratch (no prior code to build on):** a per-board history stack (`historyByBoard`, keyed by board id — matches the multi-board architecture, P111; switching boards never lets an undo reach across board boundaries) of full `{nodes, edges}` snapshots, `pushHistory()` called immediately before each mutating action (node create/delete/color/kind/link-change, edge create/type-change/delete). Drag and resize are captured as **one history entry per gesture**, not per pixel: the pre-gesture snapshot is taken at mousedown but only committed to the stack at mouseup, and only if a `moved` flag (set inside the mousemove handler) is true — so a plain click-to-select with zero movement never pollutes the stack with a no-op entry. Text edits get one entry per focus→blur session (captured at focus, committed at blur only if the text actually changed), for the same reason. **Ctrl+Z / Ctrl+Y** (plus Ctrl+Shift+Z as the conventional alt-redo) drive `undo()`/`redo()`, guarded so they don't fire while a real form control or an *actively-dirty* node body has focus — a new `textEditDirty` flag (set on the body's `input` event, cleared on `focus`) lets the guard tell "the caret happens to be sitting in a note" apart from "there's unsaved typing to protect with native text-undo instead": a brand-new node auto-focuses its empty body so typing can start immediately, and without this distinction Ctrl+Z pressed right after creating a note (the single most natural moment to want "undo that") would silently do nothing. Two `↶`/`↷` icon buttons were added to the `.controls` bar (disabled/dimmed when their respective stack is empty), per the "icons maybe" ask.

**Key decisions:**
- **Decision:** Investigate from a completely fresh read of the current file rather than re-testing any of P113–P119's already-fixed scenarios. **Why:** the user's report ("almost 10 times... didn't fix anything") means either a new root cause exists or none of the prior fixes hold up in practice; re-confirming already-verified fixes would burn effort without addressing what's actually still broken. Deliberately looked for a *different category* of bug (stacking/hit-testing, not event-propagation) given that five propagation-class bugs in the same feature had already been found and fixed. **Confidence:** high.
- **Decision:** `pointer-events: none`/`auto` split, not a z-index/layout rework. **Why:** the toolbars' fixed screen position relative to the whole document (not `.viewport`) is intentional and correct — they should always be reachable regardless of pan/zoom. The bug is specifically that their *empty space* blocks clicks; the standard, minimal fix for "a floating control bar over a canvas" is exactly this pattern, and it requires no change to how nodes are drawn or stacked. **Confidence:** high.
- **Decision:** Undo/redo snapshots cover only node/edge content, never pan/zoom or the board list itself. **Why:** reverting the camera or resurrecting/deleting a whole board on an undo keystroke would surprise a user who only meant to undo a content edit — matches how most whiteboard/canvas tools scope undo to content, not viewport state. **Confidence:** high.
- **Decision:** Coalesce drag/resize/text-edit into one history entry per gesture (via a `moved`/dirty flag checked at the *end* of the gesture, not a push at the start), rather than pushing at mousedown/focus unconditionally. **Why:** first-draft code pushed at mousedown, which meant a plain click-to-select (mousedown+mouseup with zero movement — a very common interaction) queued a no-op undo entry; caught this via the same "verify with real click timing" discipline this feature's whole bug history depends on, not by inspection alone. **Confidence:** high.
- **Decision:** Gate the Ctrl+Z/Ctrl+Y guard on `textEditDirty` (has this focus session had a real edit?), not merely on "is a node body focused?". **Why:** the naive version was caught by the same real-usage-shaped test: a freshly created node auto-focuses its body, so a naive focus-only guard made Ctrl+Z immediately after creating a note do nothing (native text-undo has nothing to undo in an untouched body) — exactly the kind of silent dead-end this whole task exists to eliminate. **Confidence:** high.

**Verified** (Playwright, `mouse.move → mouse.down → wait 80ms → mouse.up`, never `page.click()`, per this feature's established testing lesson): reproduced the toolbar-swallow bug directly, then confirmed the fix resolves it in place, then confirmed the standard two-node Connect flow (nodes placed on-screen away from any toolbar) still works unchanged; separately verified — via real Ctrl+Z/Ctrl+Y keypresses and real mouse drags, not direct function calls — node create/undo/redo, delete/undo, color-change/undo, a plain click NOT pushing history, a real drag reverting to the exact pre-drag position on undo, edge create/undo/redo, Ctrl+Z while actively typing correctly deferring to native text-undo instead of touching canvas history, the undo/redo buttons' disabled state tracking stack depth, and a freshly created second board starting with its own empty (disabled) history rather than inheriting the first board's stack. Full `smoke` (27/27 pages) + `flows` + `vault-bridge` suites green throughout. Also bumped `sw.js`'s `CACHE` constant (`v3` → `v4`) per the P118 lesson, so this fix reaches an open tab on the very next load instead of only after a background stale-while-revalidate refetch.

**Files:** `canvas-hub.html`, `sw.js`, `CLAUDE.md`

---

### ~~Priority 125 — Canvas Hub: connections were created but never drawn + local-date export filenames~~ ✓ Done `[group: bugfix]`
The real Connect bug. P113–P124 fixed how a connection gets *created*. Creating always worked. The user's 2026-09-29 backup proved it: it held a real `from/to` edge made in the app.

The line was never *painted*. `#edges-svg` was sized `width:0; height:0` with `overflow:visible`. Per the SVG spec, a zero width or height disables rendering of the whole `<svg>`. `overflow:visible` does not override that. So every edge sat in the DOM, invisible.

- `#edges-svg` is now `1px × 1px`. Lines paint.
- "Relates" lines moved from `--accent-glow` (faint) to `--accent`. Hover is now `--text`.
- Export filenames (Full Backup, AI Context, Current Tool, Canvas PNG) use `HubUtils.todayLocal()`, not `toISOString()`. UTC gave yesterday's date before 09:00 JST.
- `sw.js` cache `v4` → `v5`.
- New smoke check: edge layer has non-zero size. It fails on the old code.

**Key decisions:**
- **Decision:** Test against the user's real backup data, not seeded fixtures. **Why:** six rounds of click-logic fixes all passed tests. None checked whether a line appeared on screen. The backup split "create" from "display" in one look. **Confidence:** high.
- ~~**Decision:** Fix only the export filenames for the date bug.~~ Superseded by P126, which fixed the rest.
- The backup also holds two old edges using `source/target` keys that point at nodes that no longer exist. They are inert and were left alone.

**Files:** `canvas-hub.html`, `index.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 126 — Local day everywhere, not UTC day~~ ✓ Done `[group: bugfix]`
Follow-up to P125. The app used `toISOString().slice(0,10)` as "today" in about 70 places. That is the UTC day. In Tokyo it is yesterday until 09:00.

The fix had two sides. Fixing only "today" would make things worse. Code compares "today" with slices of saved UTC timestamps (`startedAt.slice(0,10)`). Both sides must move to local time together.

- New helpers in `hub-utils.js`: `localYmd(date)` and `isoToLocalDay(value)`. `todayLocal()` now uses `localYmd`.
- `isoToLocalDay` turns a full UTC timestamp into its local day. A plain `YYYY-MM-DD` is already local and passes through unchanged.
- Replaced across 14 pages and 3 modules: "today", dates built from local `Date` objects, and slices of stored timestamps (`createdAt`, `updatedAt`, `startedAt`, `completedAt`, activity `ts`).
- Vault Bridge now credits Hub activity to the local day. Daily-note filenames are local dates, so early-morning work used to count for the wrong day.
- Goals Hub quarter dates: `new Date(y, m, 1).toISOString()` gave the previous day in JST (Q start 06-30, not 07-01). Now correct.
- Weekly Review ranges: Monday 00:00 local was read as Sunday in UTC. Weeks are now Mon–Sun, not Sun–Sat.
- `sw.js` cache `v5` → `v6`.
- New smoke check pins the browser to 07:30 JST and checks all helpers.

**Key decisions:**
- **Decision:** Leave Meeting Hub's `ymdFromDate`/`dateFromYMD` in UTC. **Why:** they pair `Date.UTC` with `toISOString` for ICS date math. They are internally consistent, not a bug. **Confidence:** high.
- **Decision:** Don't migrate existing saved data. **Why:** Daily Log entries saved before 09:00 may sit under the previous day's key. We can't tell which ones. Moving them would be guessing. New entries are correct. **Confidence:** high.
- **Decision:** Week keys (`YYYY-Wnn`) unchanged. **Why:** they already use local week numbers, so stored weekly reviews stay findable. **Confidence:** high.

**Files:** `hub-utils.js`, `hub-ai.js`, `hub-snapshots.js`, `hub-vault-bridge.js`, `achievements-hub.html`, `decision-hub.html`, `focus-hub.html`, `goals-hub.html`, `graph-hub.html`, `idea-swiper.html`, `index.html`, `journal-hub.html`, `log-hub.html`, `meetings-hub.html`, `project-hub.html`, `review-hub.html`, `schedule.html`, `town-hub.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 127 — Canvas Hub: layout tools + multi-select~~ ✓ Done `[group: canvas-structure]`
User asked for layout options: align, place nodes regularly.

- **Select several:** Shift+click toggles a node. Shift+drag on empty canvas draws a selection box. Ctrl+A selects all.
- **Move together:** dragging any selected node moves the whole selection.
- **Delete** removes all selected nodes as one undo step.
- **Layout ▾** menu in the bottom bar:
  - Align: Left / Center / Right / Top / Middle / Bottom (2+ selected).
  - Spread evenly: Across / Down, equal gaps, ends stay put (3+ selected).
  - Tidy grid: regular grid, keeps the current reading order.
  - By type: one block per node kind (KINDS order), A–Z inside.
  - Fit to screen: zoom and pan so every node is visible.
  - Snap to grid: 20px, matches the dot grid. Saved as `canvas-v1.snapToGrid`.
- With 2+ selected, nodes get an outline and hide their action bars.
- Every action is one undo step.

**Bug fixed on the way (predates this change):** `HubStorage` notifies listeners synchronously, including for the page's own save. Canvas Hub reloaded its own write as fresh objects. A drag in progress kept moving the old objects, so a save landing mid-drag lost the final position. Own writes no longer reload. Changes from other tabs still do.

**Key decisions:**
- **Decision:** Tidy grid / By type use the whole board when fewer than 2 nodes are selected. Align / Spread need a selection. **Why:** arranging everything is the common first step on a messy board. Aligning "everything" to one edge is never what anyone wants. **Confidence:** high.
- **Decision:** Snap saved in `canvas-v1`, not session-only. **Why:** it's a working preference you set once. It rides the existing key, so no backup-list change. **Confidence:** med.
- **Decision:** Shift for multi-select, not Ctrl. **Why:** Ctrl+click is right-click on macOS, and Shift-to-add is the common whiteboard convention. No existing Shift binding in this tool. **Confidence:** high.
- **Decision:** Skip reloads from own writes rather than patch drag references after each reload. **Why:** the reload was the root cause. A re-link patch would still leave the drag moving orphaned node objects. **Confidence:** high.

**Verified** on the user's real 24-node board from the 2026-09-29 backup, with real mouse timing. 22 checks: selection, align, spread, group drag, undo, tidy grid with no overlaps, fit to screen, box select, snap + persistence, by type, Ctrl+A/Delete/undo, Shift+click on a note body, Connect. Separate race test: a save landing mid-drag keeps data and drawing in sync. New smoke check. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 128 — Canvas Hub: node menu, Focus mode, Find~~ ✓ Done `[group: canvas-structure]`
User asked for canvas improvements now that boards are in real use. Group 1 of a ranked shortlist.

- **Right-click a node:** Open in Project Hub / Goals Hub / Tool Portfolio (linked cards), Focus on connections, Connect from here, Duplicate, Color, Delete.
  - With a multi-selection, Duplicate / Color / Delete act on the whole selection.
  - Duplicate also copies lines between the duplicated nodes.
  - No color row for Goal/Project/Tool cards; their color is fixed by kind (P110).
- **Double-click a linked card** opens the real item.
- **Focus mode:** the node and its direct connections stay bright; everything else fades, lines too.
  - Start from the menu or press F with a node selected.
  - Esc, clicking empty space, or switching boards exits.
- **Find (Ctrl+F):** search box top-right. This board first, then other boards.
  - Ranking: named cards, then note titles, then note details.
  - Enter or click pans to the node, selects it and flashes it; switches board if needed.
- `panToNode()` now shared by Find and the existing `hub-highlight` handler.
- `sw.js` cache `v7` → `v8`. New smoke check.

**Key decisions:**
- **Decision:** Focus shows one hop only. **Why:** one hop answers "what does this touch?" without new controls. **Alternative:** a hop slider. Rejected for now. **Confidence:** med.
- **Decision:** Find searches every board, current board first. **Why:** the same project sits on several framework boards; you often want "where else is IS05?". **Confidence:** high.
- **Decision:** Rank linked cards above notes that only mention the name. **Why:** a test on the real board showed a blocker note beating the IS05 card for "IS05". **Confidence:** high.

**Verified** on the user's real R&D boards with realistic mouse timing: 26 checks (menu items per kind, open/double-click navigation, focus counts and exits, F key, duplicate + undo, selection duplicate with lines, color, delete, find ranking, cross-board jump, Connect from the menu). Full smoke + flows + vault-bridge green.

**Next candidates:** all done — ~~frames, labels on lines, dim by status~~ (P129), ~~duplicate board, copy/paste, single-board export/import~~ (P130).

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 129 — Canvas Hub: frames, labels on lines, fade parked~~ ✓ Done `[group: canvas-structure]`
Group 2 of the canvas shortlist. Made for the framework boards.

- **Frames:** a node with `kind: 'frame'`. A labelled area drawn behind everything.
  - Right-click empty canvas → **Frame**. Or right-click a selection → **Wrap in frame**.
  - Drag the title to move the frame and everything inside it.
  - Double-click the title to rename. Right-click it: Rename, Select contents, Color, Delete frame (keeps contents).
  - The frame body lets clicks through. Double-click, pan and Shift+drag still work inside a frame.
  - "Inside" means a node's centre is in the frame, or a smaller frame fits fully inside.
  - Layout tools and Focus mode ignore frames. Marquee picks a frame only when fully inside the box.
  - Drawn under the lines, largest at the back. Minimap shows frames as outlines.
- **Labels on connections:** `edge.label`. Click a line: a label box sits at the top of the popover, already focused.
  - Saved when the popover closes, however it closes. Esc reverts.
  - Drawn at the line's midpoint. Click the label to edit.
- **Fade parked items:** Layout menu checkbox. Fades on-hold/done/archived projects and retired tools.
  - Status is read live. Saved as `canvas-v1.dimParked`.
- **Bug fixed (from P128):** Space and Backspace/Delete fired canvas shortcuts while typing in the Find box. Backspace could delete the selected node. New `isTyping()` guard covers inputs, selects and editable text.
- Find and label boxes now focus at once, not after a delay. Fast typing could land before focus.
- `sw.js` cache `v8` → `v9`. New smoke check.

**Key decisions:**
- **Decision:** Frames are nodes (`kind: 'frame'`), not a separate array. **Why:** undo, save, backup, Find, delete and selection work with no new plumbing. **Alternative:** `db.frames`. Rejected; every one of those paths would need a second branch. **Confidence:** high.
- **Decision:** Only the title and resize handle take the mouse. **Why:** a frame covers a large area. If its body caught clicks, you could no longer add notes, pan or box-select inside it. **Confidence:** high.
- **Decision:** Contents are worked out when the drag starts, from position. No stored membership. **Why:** move a node out of a frame and it simply stops belonging. Nothing to keep in sync. **Confidence:** high.
- **Decision:** "Parked" = project on hold, done or archived; tool retired. Maintenance is not parked. **Why:** maintenance projects are still running, just lightly. **Confidence:** med.

**Verified** on the user's real Dependency Map board with realistic mouse timing: 26 checks (frame create, click-through, rename, wrap, drag with contents, undo, select contents, delete keeps contents, tidy ignores frames, label add/draw/click/undo, typing guards, fade parked matches live status and persists, Connect still works). Group 1's 26 checks still pass. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 130 — Canvas Hub: copy/paste, duplicate board, board export/import~~ ✓ Done `[group: canvas-structure]`
Group 3 of the canvas shortlist. Removes the need to edit a Full Backup to hand over a board.

- **Copy / cut / paste:** Ctrl+C, Ctrl+X, Ctrl+V. Right-click a node → Copy. Right-click empty canvas → "Paste N here".
  - The clipboard lives in memory, so it survives a board switch.
  - Paste lands under the pointer; otherwise offset 30px per paste. Lines between copied nodes come along.
  - Copying a frame copies what is inside it.
  - Pasted items get new ids. Linked cards keep their live link.
- **Board menu (⋯ next to the board picker):**
  - Duplicate board → "<name> (copy)", new ids throughout, same view.
  - Export board file → `canvas-<name>-<date>.json`, format `thinking-hub-canvas-board` v1.
  - Export as Markdown → one section per frame (node goes under the smallest frame holding it), "Not in a frame", then Connections with blocks/needs and labels.
  - Import board file → always a new board with a unique name and fresh ids. Toast says how many linked items don't exist here.
- **Import is treated as untrusted:** note HTML keeps only simple formatting tags, every attribute is removed, scripts/styles/iframes are dropped. Unknown kinds, colors and line types fall back to defaults. Board names and labels are rendered as text.
- `sw.js` cache `v9` → `v10`. New smoke check.

**Key decisions:**
- **Decision:** Imports always create a new board, never merge into the open one. **Why:** a merge can't be undone cleanly and could mix two maps. Deleting an unwanted board is one click. **Confidence:** high.
- **Decision:** Clean note HTML on import with an allowlist. **Why:** board files are meant to be shared, and notes render as HTML. A shared file must not be able to run code. Full Backup import is trusted-self and unchanged. **Confidence:** high.
- **Decision:** In-memory clipboard, not the system clipboard. **Why:** the system clipboard needs permissions and would mix canvas data with text. Copying between boards in one session is the real use. **Revisit when:** the user wants to paste between two browser tabs. **Confidence:** med.
- **Decision:** Markdown, not Mermaid. **Why:** Markdown reads well in the vault as-is. Mermaid of a 60-node board is unreadable. **Confidence:** med.

**Verified** on the user's real boards with realistic mouse timing: 23 checks (duplicate with fresh ids and original untouched, copy/paste across boards under the pointer, live links kept, undo, Paste here, frame copy includes contents, cut, Ctrl+C in Find box stays text, export/import round-trip with unique name and fresh ids, hostile file: no script runs and HTML is cleaned, fallbacks, missing-link count, non-board file refused, Markdown grouping and connections). Groups 1–2 (52 checks) still pass. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CLAUDE.md`

---

### ~~Priority 131 — Canvas Hub: box-select mouse model + column/row layers~~ ✓ Done `[group: canvas-structure]`
User: plain left-drag panned; they wanted a mouse box-select instead. Also wanted long column/row guides for big boards. Their idea: frames for the column headers, or a "layer" feature. Layers were chosen as a visual guide, not a container.

**Mouse model:**
- Drag on empty canvas draws a selection box. It replaces the selection. Shift adds.
- Pan: right-drag or middle-drag anywhere (also over nodes), or Space+drag.
- In Connect mode, left-drag still pans.
- A right press that doesn't move opens the menu as before.
- All context menus go through `gateMenu()`. It handles both event orders: `contextmenu` on press (macOS/Linux) and on release (Windows).
- A plain click on empty canvas still clears the selection. A tiny box no longer swallows that click.
- Canvas cursor is now the arrow, not the hand.

**Layers:**
- `board.lanes = [{id, axis:'col'|'row', label, start, size, color}]`, stored in `canvas-v1` with the board.
- Add: right-click empty → Column layer / Row layer. Or right-click a selection → Column/Row layer around (fits the nodes).
- Bands are drawn in screen space (`#lane-bands`, behind the canvas). They run the whole length at any zoom.
- Headers (`#lane-heads`) stay pinned: columns at the top, rows at the left. They follow the band sideways.
- Header: drag to move, double-click to rename, right-click for Rename / Select nodes in layer / Color / Delete.
- Click a header to show edge grips for resizing. Pressing empty canvas hides them. Delete key removes the active layer.
- Undo covers layers. Duplicate board, board file export/import (cleaned) and Markdown export include them. Minimap shows them.
- `sw.js` cache `v10` → `v11`. New smoke check.

**Key decisions:**
- **Decision:** Layers are a visual guide. They never own or move nodes. **Why:** columns and rows cross, so every node would sit in two containers; dragging one would tear nodes out of the other. The user agreed: "it didn't need to be parent like a group or frame." **Alternative:** frames for the columns, rejected for the same reason. Frames stay the tool for rows or groups that should move together. **Confidence:** high.
- **Decision:** Draw bands and headers in screen space, not inside the zoomed canvas layer. **Why:** a band must look endless, and headers must pin to the screen edge. Screen space does both without giant elements. **Confidence:** high.
- **Decision:** Right-drag pans, and a right-click without movement still opens the menu. **Why:** it's the Miro convention and keeps one hand on the mouse. A 4px threshold separates the two. **Alternative:** a hand/select tool toggle, rejected as an extra mode to remember. **Confidence:** med. **Revisit when:** right-drag feels awkward on a trackpad.
- **Decision:** Edge grips only while a layer is active. **Why:** full-length grips always on would catch box-selects that start near a band edge. **Confidence:** high.

**Verified** with realistic mouse timing on the user's real R&D board (2026-09-30 export): 16 mouse-model checks (box select, click clears, Shift adds, right/middle/Space pan, no menu after a pan in both event orders, right-click menus, Connect mode, double-click note, node drag) and 27 layer checks (create, centre, pinned headers, full-height band, move/resize/undo, select nodes, color, fit around selection, box select through a band, delete/undo, rename, reload, per board, duplicate, export/import with hostile values, Markdown). Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 132 — Canvas Hub: jump list, saved views, present mode~~ ✓ Done `[group: canvas-structure]`
Step 3 of the big-board navigation plan (P131 was steps 1–2).

- **Jump ▾** (bottom bar): Present, Save this view…, Saved views, Frames, Columns, Rows.
  - Frame: fits it to the screen. Layer: centres it and keeps the other axis.
- **Saved views:** `board.views = [{slot 1–9, name, cx, cy, zoom}]`.
  - Shift+1–9 saves, 1–9 jumps. ✕ in the Jump menu deletes.
  - Keys are ignored while typing.
- **Present:** frames in reading order; with no frames, saved views.
  - →/Space/Enter next, ←/Backspace back, Home/End, Esc exits and returns to where you were.
  - Toolbars, board bar, minimap and help hide. Delete/Backspace never delete while presenting.
- Camera moves animate (380 ms, ease-out). They are instant under reduced motion. A timer lands the move even if the browser pauses animation frames.
- Duplicate board and board file export/import carry views (cleaned on import).
- `sw.js` cache `v11` → `v12`. New smoke check.

**Key decisions:**
- **Decision:** Store a view as its centre point + zoom, not pan. **Why:** the same view then looks right on any window size. **Confidence:** high.
- **Decision:** Views are camera state, not in undo. **Why:** undo is for content (P124). Undoing a camera jump would surprise. **Confidence:** high.
- **Decision:** Digits 1–9 without Ctrl. **Why:** Ctrl+1–9 switches browser tabs and can't be caught reliably. **Confidence:** high.
- **Decision:** Present uses frames first, views as fallback. **Why:** frames are already the named sections of a board. No separate slide list to maintain. **Revisit when:** someone wants a custom order across frames and views. **Confidence:** med.

**Verified** with realistic input on the user's real boards: 22 checks (save/jump, empty slot, typing guard, resolution independence, Jump list contents, frame fit, layer centre, named save, delete, present open/next/stop/back, Delete blocked, Esc returns, views fallback, reload, per board, export/import cleaning, duplicate). The same 22 pass with animation on. P131's 43 checks still pass. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 133 — Canvas Hub: whole-board, high-quality PNG export~~ ✓ Done `[group: canvas-structure]`
User: the exported PNG looked different from the canvas. Zooming out to fit the whole board made it blurry.

Two causes:
- html2canvas captured only the visible screen, at screen resolution. Zoomed out = few pixels per card.
- html2canvas redraws the page with its own copy of CSS, so fonts and details drift.

New export (`buildBoardPng()`):
- Always the whole board. Bounds come from all nodes, plus a 60px margin.
- 2× resolution, independent of zoom. Scale drops only to stay under browser canvas limits (16000px side, 120M px area).
- The board layer is cloned at 100% into an SVG `<foreignObject>`. The browser's own CSS engine draws it, so it matches the canvas.
- Page CSS is inlined. Fonts are fetched and embedded as data URLs, built once per session. Theme tokens are resolved, so dark / light / ink all match.
- Layers are drawn across the whole image. Their names get their own margin (top for columns, left for rows), so they never cover a card.
- Selection, focus fade and flash states are removed. "Fade parked" stays, as it's a board setting.
- Favicons are copied in when the browser allows; otherwise the node's emoji shows.
- Filename: `canvas-<board>-<date>.png`. A toast gives the pixel size.
- If the browser blocks this (e.g. Safari), it falls back to the old visible-area html2canvas capture, with a toast saying so.
- `sw.js` cache `v12` → `v13`. New smoke check.

**Key decisions:**
- **Decision:** SVG foreignObject with the browser's own renderer, not html2canvas at a higher scale. **Why:** html2canvas re-implements CSS, which is why the style looked different. Scaling it up would still look different. **Alternative:** draw the board by hand on a 2D canvas. Rejected: it would duplicate every style and note formatting. **Confidence:** high.
- **Decision:** Keep html2canvas as a fallback, not remove it. **Why:** Safari taints foreignObject images, so export would fail there. A visible-area PNG beats no PNG. **Revisit when:** no user needs Safari; then drop the vendor file. **Confidence:** med.
- **Decision:** Whole board always, no "visible area" option. **Why:** that is what was asked, and a crop is easy afterwards. **Confidence:** med.

**Verified** in a real browser on the user's boards, exported while zoomed to 30%: R&D map 4960×8248 px in ~3 s, Dependency Map 4040×3128, Enterprise Map 4840×4560 (ink theme). Visual check: fonts, colors, frames, layers, line labels and the dot grid match the canvas. A 100% crop is sharp. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 134 — Canvas Hub: live cards for more hubs + Obsidian Canvas~~ ✓ Done `[group: canvas-structure]`
User picked Group 1 (interoperability) and the Obsidian item of Group 4 from the upgrade shortlist.

- **More live card types:** Task ☑, Decision ⚖, Risk ⚠, Meeting ▣, Stakeholder 👤.
  - One table, `LINKED`, lists every linked kind: its tool id, hub name and reader.
  - Readers are fresh at render time, like Project/Goal/Tool (P110).
  - Right-click empty canvas → **Task, decision, risk…** opens one mixed, searchable list.
  - Archived items are left out of pickers but still resolve on existing cards.
  - Colors use existing tokens only. By type layout uses `KIND_ORDER`.
  - Fade parked also fades done tasks, closed risks and archived items.
- **Make it a real item:** right-click a note → Make it a task… (pick a project) / decision / risk.
  - First line → title. For a decision, the other lines → summary.
  - For a task or risk with more lines, a confirm says only the first line is copied.
  - Record shapes match each hub's own create function.
  - The note keeps its text and becomes a live card.
- **On boards:** Project Hub's project panel and Tool Portfolio's detail show "On boards: …". A chip opens that card on the Canvas.
- **Send to Dependency Graph:** click a line between two live cards → Send. Or board menu → Send lines to Dependency Graph. Type, direction and label carry over (`HubLinks.addLink`).
- **Obsidian Canvas (.canvas, JSON Canvas 1.0):** board menu export; import through the same file picker.
  - Notes → text nodes (HTML → Markdown). Frames and layers → groups, drawn first.
  - Live cards → text with icon, name, status, and `[[note]]` when the item has one.
  - Lines: arrows for blocks/depends-on, labels kept; depends-on labelled "needs".
  - A `thinkingHub` field restores kinds, links, line types and layers on re-import. Obsidian may drop it; import still works.
  - Import: group → frame, file → `[[path]]` note, link → plain text. Everything passes the P130 cleaner.
- **Bugs found on the way:** picker lost typing when opened from a menu (focus moved back to the menu button); picker kept focus after closing, so Ctrl+Z and Delete were ignored.
- `sw.js` cache `v13` → `v14`. New smoke check.

**Key decisions:**
- **Decision:** Leave Assumptions out. **Why:** no sidebar tool to open them (retired into Decision Hub), and the user's store is empty. **Alternative:** add them anyway, with a dead "Open" link. **Revisit when:** assumptions are used again. **Confidence:** high.
- **Decision:** Undo reverts the card only, not the new hub item. **Why:** deleting a record in another hub from a canvas keystroke is a hidden destructive action. **Confidence:** high.
- **Decision:** Canvas lines go to the graph only on request, never synced. **Why:** a line on a thinking board isn't always a real dependency. An explicit send keeps Critical Path honest. **Alternative:** live two-way sync, rejected as surprising. **Confidence:** high.
- **Decision:** Layers export as Obsidian groups spanning the board. **Why:** it keeps the look. Obsidian has no layer concept. **Confidence:** med.
- **Decision:** Imported Obsidian lines become "relates" unless the label is blocks/needs or the `thinkingHub` field says otherwise. **Why:** Obsidian's default arrow doesn't mean "blocks". **Confidence:** high.

**Verified** with realistic mouse timing on the user's real data (2026-09-30 export): 48 checks (picker contents and archive filter, card rendering, double-click open, parked, all three conversions with exact record shapes, cancel, undo, placements in both hubs, graph send single and board-wide, graph reads it, By type order, Obsidian export structure, full round trip, hostile .canvas, file-picker import). Earlier canvas scripts: same results as before this change. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `hub-links.js`, `project-hub.html`, `tool-portfolio.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 135 — Canvas Hub: Expand, paste outline/Mermaid, Flow layout~~ ✓ Done `[group: canvas-structure]`
Group A of the second upgrade shortlist ("build boards faster"). The user skipped the age/staleness ideas: *"I don't really use age outdated etc kind info usually."*

- **Expand a project card:** right-click → Expand. Adds open tasks, goals (objectives with `projectId`), decisions, open risks, meetings and stakeholders as live cards.
  - One column per kind, to the right of the card. Columns wrap after 8 cards.
  - Each new card gets a `relates` line from the project.
  - Items already on the board are not duplicated. They only get a line if they had none.
  - Over 40 new cards asks first. One undo step.
- **Paste outline / Mermaid:** right-click empty canvas, board menu (⋯), or plain Ctrl+V on the canvas when nothing is copied on the canvas.
  - Opens a dialog with the text, a live count and a direction choice. Ctrl+Enter creates.
  - Markdown: headings and bullets (any indent, numbered, checkboxes). Parent → child lines. Headings bold.
  - Mermaid `flowchart`/`graph`: node shapes, quoted labels, `&`, chained arrows, `|label|`, `-- label -->`. `blocks` / `needs` labels become line types. `subgraph` becomes a frame.
  - Subgraphs are laid out as blocks, so a frame never covers outside cards.
  - Text passes through `markdownToHtml` (escaped). Max 300 cards. One undo step. New cards stay selected.
- **Layout → Flow → / Flow ↓:** layered layout along the lines (`flowLayout`). Breaks cycles, ranks by longest path, orders layers by neighbours. Cards with no lines go in a grid after the flow.
- **Bug avoided:** the dialog opened from a menu lost focus to the menu button (same as P134's picker). Focus is set again on the next tick.
- `sw.js` cache `v14` → `v15`. New smoke check.

**Key decisions:**
- **Decision:** "A depends on B" places B first in Flow. **Why:** matches how Critical Path reads dependencies (P75). **Confidence:** high.
- **Decision:** Expand only on project cards, open items only. **Why:** a project is the hub's gravity centre; done items would bury the live ones. **Alternative:** expand any card, include done. **Revisit when:** the user wants to expand a goal or a meeting. **Confidence:** med.
- **Decision:** Pasted text opens a dialog, never creates cards silently. **Why:** Ctrl+V on the canvas could be an accident; the dialog shows what will be made. **Confidence:** high.
- **Decision:** Mermaid arrows without `blocks`/`needs` become `relates` lines. **Why:** same rule as the Obsidian import (P134); a plain arrow is not a dependency. **Confidence:** high.

**Verified** with realistic mouse timing on the user's 2026-09-30 data: 36 checks (flow order, `depends-on` direction, loose cards, cycles, no overlaps, undo; expand contents and exclusions, lines, no duplicates, re-expand, undo, the real CDI project with 37 cards and no overlaps; dialog focus and count, keys stay in the text box, outline structure, bold, HTML shown as text, Mermaid shapes/quotes/`&`/labels/subgraph frame, paste event, Esc, paste inside a note ignored). Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 136 — Canvas Hub: templates, System map, pull graph links~~ ✓ Done `[group: canvas-structure]`
Group C of the second upgrade shortlist.

- **New board menu ("+"):** Blank board · System map · 5 built-in templates · your templates (✕ deletes).
  - Built-ins follow the user's framework boards: Wardley, Capability, Dependency, Enterprise, R&D Transformation.
  - Each has layers for its axes (R&D uses frames for pathways), a "Read me" frame with a guide note, and view 1 = Whole map.
  - The Read me sits in the top-left corner (x < 0, y < 0), so pinned column and row names never cover it.
- **Save board as template…** (board menu): keeps frames, notes, lines between them, layers and saved views. Live cards are left out. Stored in `canvas-v1.templates`, so Full Backup carries them. Same name asks to replace.
- **System map** (from "+"): one board with `board.systemMap = true`.
  - Columns: Goals · Projects · Tools. One row layer per project group, in Project Hub's group order; "No group" last.
  - Projects: not done/archived. Goals: objectives linked to them. Tools: not retired, enabled on them (a tool sits in the row of its first project).
  - Lines: goal → project, project → tool.
  - Opens on the first rows at a readable size; view 1 = whole map.
  - Building again reuses the board: live cards and layers are rebuilt; notes and frames you added stay. One undo step. Board menu shows "Rebuild system map" on that board.
- **Pull lines from Dependency Graph** (board menu): every `hub-links-v1` link between two live cards on the board becomes a line (type and note kept). Existing lines are not doubled. The reverse of Send (P134).
- The old name-prompt `createBoard()` now calls `newBoardFrom(null)`.
- `sw.js` cache `v15` → `v16`. New smoke check.

**Key decisions:**
- **Decision:** Templates leave live cards out. **Why:** live cards belong to one map; a template is structure (axes, frames, guide notes). **Confidence:** high.
- **Decision:** Rebuild replaces all live cards on the System map, keeps notes and frames. **Why:** the map must match current data; hand notes are the user's own thinking. Expanded tasks are rebuilt away; Expand again. **Alternative:** merge and keep positions — rejected as fragile. **Confidence:** med.
- **Decision:** System map shows goals, projects and tools only, no tasks. **Why:** tasks would add hundreds of cards; Expand (P135) shows a project's tasks on demand. **Confidence:** high.
- **Decision:** One System map per hub. **Why:** a second build should refresh, not multiply boards. **Confidence:** high.

**Verified** on the user's 2026-09-30 data (after layers): 27 checks (menu contents, template board name/layers/Read me/view/fit, unique names, cancel, save template from the real Dependency Map (12 kept, 16 live left out), board from own template with fresh ids, reload, delete; System map 39 projects / 8 goals / 26 tools in 8 group rows, every card in its column and row, no overlaps, rebuild reuses the board and keeps a hand note, undo, Rebuild item only on that board; pull adds typed lines with notes, second pull adds none). Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 137 — Canvas Hub: speaker notes, slides export, interactive HTML~~ ✓ Done `[group: canvas-structure]`
Group B of the second upgrade shortlist ("show your work to others").

- **Speaker notes:** `node.notes` on frames only (plain text, max 4000).
  - Right-click a frame → Add / Edit speaker notes. Ctrl+Enter saves, Esc cancels. One undo step.
  - Frames with notes show 🗒 after the title (not in exports).
  - Present mode shows them in a panel under the frame. The frame fits above the panel. N or the 🗒 button hides them.
  - Kept by duplicate, copy/paste, templates, board file, Markdown (as a quote under the frame) and Obsidian (`thinkingHub.notes`).
  - Import keeps notes on frames only. Always rendered as text.
- **Export frames as slides** (board menu): one PNG per frame, 2×, in Present order.
  - Slide = the frame plus its title and a 40px margin. Layer bands shown, layer names not.
  - Bundled in one `.zip` (store-only writer, `makeZip`, no library) with `slides.md` (numbered titles + notes).
- **Export interactive HTML** (board menu): one file, `canvas-<board>-<date>.html`.
  - Same scene as the PNG export (`buildExportScene`, split out of `buildBoardPng`): inlined CSS, fonts, tokens and favicons.
  - Viewer (`thxViewer`, embedded via `toString()`): drag pans, wheel zooms, Fit, ◀ ▶ and a frame picker, click a card for kind, status, text and its connections, Esc clears.
  - CSP `default-src 'none'` plus inline only. Buttons, inputs, handlers and non-http links are stripped.
  - Asks before including speaker notes.
- Edge `<g>` elements now carry `data-from` / `data-to`.
- `sw.js` cache `v16` → `v17`. New smoke check.

**Key decisions:**
- **Decision:** One `.zip` for slides, not one download per slide. **Why:** many downloads trigger a browser prompt and clutter the folder. A store-only ZIP is ~40 lines and needs no library. **Alternative:** sequential downloads. **Confidence:** high.
- **Decision:** Speaker notes are frame-only and never drawn into PNGs. **Why:** frames are the slides; notes are for the presenter, not the audience. **Confidence:** high.
- **Decision:** The HTML file asks before including notes. **Why:** the file is meant to be passed on; notes can hold things you say, not show. **Confidence:** high.
- **Decision:** HTML export reuses the static scene, not a live canvas. **Why:** it matches the PNG look exactly and needs no app code in the file. Cards can't be edited there. **Alternative:** embed the board data and a mini renderer. **Revisit when:** someone needs to edit in the shared file. **Confidence:** med.
- **Decision:** The interactive file is a local download only. **Why:** P84/P93 — no upload, no hosting. The user decides who gets it. **Confidence:** high.

**Verified** on the user's R&D Transformation Map (2026-09-30 data) with realistic mouse timing: 36 checks (notes menu, dialog focus, save, undo/redo, Esc, Present panel and fit, N key, Markdown, board file, hostile notes as text, Obsidian round trip, duplicate; zip CRC, 8 slides in Present order, 2× size, slides.md; HTML with and without notes, CSP, no handlers, no network requests when opened offline, fit, card click with connections, connection jump, Esc, pan, zoom, frame stepping). Visual check of a slide and the viewer. P134–P136 scripts still pass. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 138 — Vault notes → tasks, meeting decisions/actions + suggested links~~ ✓ Done `[group: vault-bridge]`
Group A of the overall-hub idea list. Reshaped after checking real data (2026-09-30 backup + esen-vault):
- Meeting Hub "notes" were nearly all calendar invite text. Real meeting notes are vault files.
- Daily notes held only 3 checkboxes. The ~170 open tasks live in vault project notes.
- Matching hub projects to notes by name is unreliable (IS04/IS05/IS06 all match "Autodesk").

So each record links its note once, and the hub reads that note.

- **Project Hub ⟡:** `proj.obsidianNote` (Settings → Vault note, or the dialog). Open checkboxes not already tasks → "Add task". Boxes ticked in the note whose task is open here → "Mark done". Header badge shows the waiting count.
  - Note suggestions rank rarer name words higher, so "Autodesk IS04" prefers IS04 notes.
  - Task "Obsidian note" field now gets vault note suggestions (it called `HubObsidian` without loading it before).
- **Meeting Hub ⟡:** `obsidianNote` on the meeting, or on the week's log entry for a series. Suggested by the meeting date in the note name.
  - Decisions: canonical `**Decision:**` blocks, plus top-level bullets under a "…decisions" heading → `HubVaultBridge.accept()` (Decision Hub, meeting's project) and a register row marked `inHub` (shows ✓ Hub; "→ Hub" also sets it now).
  - Actions: open checkboxes, bullets under Asks/Follow-ups/Next steps/宿題 headings (bold lead or first sentence), and table rows there. Rows whose State says Done/Closed are skipped. Owner column is appended.
- **Dependency Graph 💡 Suggested:** `HubLinks.suggestLinks()` — decisions, meetings, risks, learning items and tasks whose text names a project they don't belong to and aren't linked to. Link adds a `relates` link; Ignore is stored in `hub-settings-v1.linkSuggestIgnored`.
- `HubVaultBridge`: `init({scan:false})` / `reconnect({scan:false})` for iframes; new `readNote/listNotes/normNotePath/parseChecklist/parseMeetingNote/itemKey/markSeen/isSeen/normTitle`.
- New `hub-vault-notes.js` (shared dialog). `sw.js` cache `v17` → `v18`. New smoke check.

**Key decisions:**
- **Decision:** Link a note explicitly per project/meeting; never guess by name. **Why:** name matching gave wrong hits on real data. One link, set once, is reliable. **Alternative:** auto-match by name — rejected. **Confidence:** high.
- **Decision:** Propose, never auto-import; ignored items stay hidden via the bridge's `seen` map. **Why:** same rule as P104 — a parser reading prose must not write unattended. Reusing `seen` means backups keep the dedupe. **Confidence:** high.
- **Decision:** Hub → vault writes are not built (the hub never ticks a box in the note). **Why:** the File System Access handle is read-only by design here, and the vault is the source. **Revisit when:** the user wants two-way ticking. **Confidence:** med.
- **Decision:** Suggested links need a case-exact match for one-word names ("ONES", "CDI"), and ignore case for multi-word names. **Why:** keeps common words from firing; on real data this gave 20 suggestions, nearly all right. **Confidence:** med.
- **Decision:** A shared dialog module, not two copies. **Why:** Project Hub and Meeting Hub need the same connect/link/review flow. **Confidence:** high.

**Verified** with the user's real vault notes and 2026-09-30 backup, realistic mouse timing: 33 checks. Kit-of-Parts suggested first, 16 tasks offered, add/ignore/badge/Esc, ticked box → Mark done. The CDI AU Script Review meeting found by date: 4 decisions and 6 actions, owners kept, ✓ Hub. Graph: 20 suggestions, link/ignore, ignore kept after reload. Full smoke + flows + vault-bridge green.

**Files:** `hub-vault-bridge.js`, `hub-vault-notes.js` (new), `hub-links.js`, `project-hub.html`, `meetings-hub.html`, `graph-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 139 — Machi Hub: cleanup after the tool deletions~~ ✓ Done `[group: machi-hub]`
Asked after P120/P123 removed tools. `HUB_PAGES` was already correct. The leftovers were elsewhere.

- **Legend was wrong:** it said adopt/trial/assess/hold (Radar rings). Buildings are colored by Portfolio *status*. Now: using / piloting / exploring / retired.
- **Retired tools no longer catch fire.** Not using a retired tool is the goal, not neglect.
- **Civic lens updates live:** added `decision-hub-v1` and `hub-vault-bridge-v1` to the subscribe list.
- Removed the dead `Reflection & Methods` group color. Icons synced with `APPS` (🕸️, ✏️).
- Intro rewritten short. It said "six lenses"; there are seven. Legend gains 🏛 civic.
- **New smoke check:** `HUB_PAGES` ids must equal `index.html` `APPS` ids. A deleted tool can't linger as a building again.
- `sw.js` cache bump (merged with P138 → `v20`).

**Key decisions:**
- **Decision:** Guard with a smoke test, not by reading `APPS` from the parent at runtime. **Why:** Machi also opens standalone, where there is no parent shell. **Alternative:** postMessage the list from the shell. **Confidence:** high.
- **Decision:** Retired tools stay visible, just never burn. **Why:** they are real history in the Portfolio; hiding them would misreport it. **Confidence:** med.

**Verified:** real browser — a `reflection-hub` activity entry makes no building; a 100-day-old retired tool has no fire while a using one does; scoring a decision adds the courthouse without reload. Full smoke + flows + vault-bridge green.

**Files:** `town-hub.html`, `tests/smoke.js`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 140 — Machi Hub: tool buildings with a life of their own + pigeons~~ ✓ Done `[group: machi-hub]`
User picked ideas 4, 5, 7 and a reworked 1, plus pigeons. Standing direction from Onur: *"make machi hub more fun and cute not more useful … I won't open it to see usage insights."* So: no new stats, only playful life driven by real data.

- **Library** (Learning Hub building): one floor of books per finished item. A lit lamp per item with a key insight. Readers on the steps for items in progress. Golden dome when finished items outgrow the floors.
- **Post office** (Capture Hub): red building, mailbox, mail sacks (1 per 3 inbox items, max 6). Inbox zero → a napping cat. Inbox smaller than last visit → delivery vans drive off.
- **Bus stop** (Meeting Hub): each weekly series is a bus that runs on its day and stops to let riders off. Today's one-off meetings are taxis. No bus today → one sleepy bus with zzz. Click the stop for the week's timetable.
- **Art studio** (Spatial Canvas): paint splatters, colour-cycling gallery windows (more cards, more lights), bunting per line, one easel per board painted in its card colours, a painter in a beret. Click an easel for that board.
- **Pigeons:** the 6 newest Dependency Graph links fly letters between the two tools' buildings. Seal colour = relationship. Click one to read the letter.
- **Sparkles** (hearts and pixels) wherever you click.
- These four buildings appear once they have data, even if never opened. Never-opened = unknown, not "haunted".
- Engine: new generic `Town.setDecorator(fn)` hook. All Thinking-Hub drawing lives in `machi-fun.js`.
- Subscribes to learning/capture/meetings/canvas/links keys. `sw.js` cache → `v20` (after merging P138's `v18`). Two smoke checks.

**Key decisions:**
- **Decision:** Add one generic hook to the stamped engine, not the features themselves. **Why:** the canonical repo (`Vibe_Coding/MachiHub`) isn't reachable here, and the engine must stay host-agnostic. **Alternative:** draw on a second overlay canvas — rejected; no click boxes, hover or day/night timing. **Revisit when:** next re-copy from Vibe_Coding — port `setDecorator()` there first. **Confidence:** med.
- **Decision:** Decorate the existing tool buildings instead of adding buildings per board/meeting. **Why:** user asked for #1 to work like #7 — effects on one building, not one building per item. **Confidence:** high.
- **Decision:** Pigeons fly tool-to-tool, not item-to-item. **Why:** items aren't on the map; tools are. Max 6, newest first, keeps the sky cute not crowded. **Confidence:** med.
- **Decision:** Van trigger compares with the last visit (`machi-milestones-v1.inboxSeen`). **Why:** you rarely have Machi open while triaging; the van should greet you next time. Key stays ephemeral (P81C). **Confidence:** high.

**Verified** in a real browser with seeded data: all four buildings, 2 pigeons, bus + taxi, 2 vans after inbox 13 → 7, popover text for pigeon/stop/easel/bus/library, no "haunted" on a never-opened building, no JS errors. Visual check of a close-up. Full smoke + flows + vault-bridge green.

**Files:** `machi-fun.js` (new), `machi-engine.js`, `town-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Enterprise-readiness roadmap ("free tool that passes IT/security/legal review")~~ ✓ GROUPS A–D DONE `[group: enterprise-readiness]` — recorded 2026-07-21
User wants Thinking Hub usable inside enterprises despite being a free tool (context: at work they'd normally need enterprise licenses). No code written yet — this is the ranked checklist to work through when ready.

**The reframe (the whole point):** "enterprise-ready" ≠ "paid" and ≠ "has a sales team" — it means **passing an IT security + legal + procurement review** (see VS Code / Obsidian / free-tier Postman). A free tool clears that bar routinely. **Thinking Hub's local-first architecture (P84 no-cloud) is a massive head start** — no server means no data-residency question, no breach surface, no vendor-trust problem, no DPA to negotiate, and SSO is *moot* (there are no accounts). The P84 decision, made for the user's own reasons, is also the single best enterprise-readiness feature the app has. Most SaaS tools fail review on exactly the things this app gets for free.

**Repo scan findings (updated during P96, 2026-07-21):** legal/reviewer baseline present (`LICENSE`, notices, SECURITY, PRIVACY, deployment/release/AI-provider guides). Fonts, icons, and runtime libraries are self-hosted; no Google Fonts, Google favicon, or JavaScript CDN request remains. Anthropic direct is the only automatic application API egress and is deployment-disableable. Microsoft Copilot handoff is user-mediated clipboard/navigation with local preview and no Microsoft API or stored credential. Automated tests + CI, offline PWA, CSP on all pages, accessibility pass, API-key-stripped exports, no telemetry/analytics.

**Tier 1 — Non-negotiable legal blockers:** ✓ Done (P91)
1. ~~**Add a LICENSE file.**~~ ✓ Apache License 2.0.
2. ~~**Third-party license inventory.**~~ ✓ `THIRD-PARTY-NOTICES` covers runtime, remote, font, and development dependencies.

**Tier 2 — What a security review asks for:**
3. ~~**Written security & privacy posture.**~~ ✓ `SECURITY.md` + `PRIVACY.md` (P92).
4. ~~**Eliminate non-user-initiated external calls.**~~ ✓ P93/P96: fonts self-hosted, favicon fetches removed, SDK/CDN dependency eliminated; optional Anthropic remains explicit, while Copilot is previewed user-mediated clipboard/navigation with no API call.
5. ~~**`SECURITY.md` with a vulnerability-reporting path.**~~ ✓ P92; private GitHub advisory route plus safe fallback, no invented SLA.
6. ~~**Content-Security-Policy.**~~ ✓ Tested meta CSP on all 30 pages (P93); deployment guide documents the remaining `unsafe-inline` and header-level `frame-ancestors` boundary.

**Tier 3 — Trust & operability signals:**
7. ~~**Deployment/admin guide.**~~ ✓ `docs/DEPLOYMENT.md` (P92).
8. ~~**Org-level kill-switch for the AI feature.**~~ ✓ `enterprise-config.js` policy + fail-closed HubAI guard + hidden surfaces (P93).
9. ~~**Versioned releases + changelog**~~ ✓ P94: canonical version, changelog, tested tag gate, checksummed immutable release archive, and pin/verify/rollback guidance.
10. ~~**Surface existing strengths in the README**~~ ✓ Final reviewer front door links the complete release/security/privacy/deployment/legal package (P91/P94).

**Honest caveats to disclose (don't hide them):**
- Anthropic API key is stored in **plaintext localStorage** — fine for personal use; flag it, and the Tier-3 AI kill-switch is the mitigation.
- No SSO / no central admin console — but both are *moot* with no accounts/server; state that rather than leaving it unaddressed.

**Status:** Groups A–D are ✓ Done (P91–P94). The v1.1.0 tag must be created only after these changes are committed, reviewed, pushed to `main`, and CI passes; the tag then activates the release workflow. Workspaces remains explicitly parked until the user reopens it.


---

### ~~Priority 142 — Canvas Hub: Connect rubber-band line + Schedule day tags~~ ✓ Done `[group: canvas-structure]`
Ported the one valuable part of stale PR #159 (branch from 2026-09-28). The rest of that PR was already in main under other work.

- **Connect preview line:** a dashed `--accent` line follows the cursor from the armed source card.
  - Own `#connect-preview-svg`, so `renderEdges()` never wipes it. Hidden on cancel, Esc, undo, board switch and when the edge is made.
  - Right-click → "Connect from here" also starts it.
- **Schedule day tags:** Telework 💻, Seminar 🎤, Training 🎓 added to `DAY_TAGS`.

**Decision:** Port by hand onto current code, not merge PR #159.
**Why:** it was written before P125–P140; the file had moved a lot.
**Decision:** Preview svg is 1px, not 0px.
**Why:** the PR used 0×0 and could not see its own line in a screenshot. It blamed the sandbox. It was the same zero-size bug as P125. **Confidence:** high.

**Files:** `canvas-hub.html`, `schedule.html`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 144 — Tool Portfolio: icons for github.io tools + own icon upload~~ ✓ Done `[group: bugfix]`
User's own tools (ONEXUS, Thinking Hub, Kotoba Lab, Kit of Parts) all showed a grey globe.

Cause: Google's favicon service looks at the host root only. A project site like `onuresen.github.io/onexus/` has no root icon. Google then returns its generic globe as a normal image (HTTP 200), so `onerror` never fires and the emoji fallback never shows.

- `_isSharedHost()`: github.io, gitlab.io, pages.dev, netlify.app, vercel.app skip the Google call and show the emoji.
- **Upload icon…** in the tool detail: image is resized to 64px PNG and stored as `tool.iconImg` (data URL, local only). **Remove** clears it. Own icon wins over everything.
- Preview tag reads `own icon`, `emoji` or `auto`.
- No new egress. `data:` is already allowed in CSP `img-src`.

**Decision:** Upload, not "fetch the site's own favicon". **Why:** fetching from arbitrary hosts needs CSP and egress for every domain (P93 boundary). **Confidence:** high.
**Decision:** Hard-code the shared-host list. **Why:** the globe cannot be detected from the page (cross-origin image). **Revisit when:** another host shows the globe; add it to the list. **Confidence:** med.

**Files:** `tool-portfolio.html`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 145 — Project tags: chips with suggestions~~ ✓ Done `[group: tags-hub]`
The project Tags field was a plain comma box. A native `<datalist>` can't suggest per item in a comma list, so nothing was suggested.

- New `HubTags.attachTagInput(input)` in `hub-tags.js`. Reusable for any tag field.
  - Chips with ×. Backspace on an empty box removes the last chip.
  - Suggestions come from the registry plus every tag in use, most used first, existing ones only.
  - A near-miss ("shop-dr", "Shop-drawing") lists the existing tag first. The last row is `Create "…"`.
  - Enter or Tab picks the highlighted row. A comma commits the text. Blur commits half-typed text.
  - The original input stays in the page, hidden, and always holds the CSV. `saveProjectSettings` is unchanged and still runs `HubTags.ensure()`, so casing is canonical.
- Used in Project Hub → project Settings → Tags.
- `sw.js` cache `v23` → `v24`.

**Decision:** Chip input in `hub-tags.js`, hidden CSV input kept. **Why:** the other tag fields (Decision Hub, Learning Log) can adopt it with one call, and no save code changes. **Alternative:** build it inside Project Hub only. **Confidence:** high.
**Decision:** Compare tags by lowercase letters and digits only. **Why:** catches the common duplicates (case, spaces, hyphens). It does not catch real typos ("Autodsk"). **Revisit when:** those still slip through. **Confidence:** med.

**Files:** `hub-tags.js`, `project-hub.html`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 155 — Delete Priority Matrix and Local MCP Sync~~ ✓ Done `[group: declutter]`
Lean pass #4. Both were unused.

- **Priority Matrix** (Project Hub view): it auto-copied every open task into "Fill-in", so its 122 items were never triaged. Removed the sidebar item, view, modal, `syncMxWithTasks` and ~4 KB of `.mx-*` CSS.
- `matrix-hub-v1` stays in Full Backup (data kept), removed from AI Context. Help: Eisenhower framework kept, tool link removed.
- **Local MCP Sync** (Settings → Data): wrote `thinking-hub-data.json` to a picked folder. Data moves by Full Backup instead. Removed the panel and `pickMcpFolder` / `syncToMcpFile` / `loadFromMcpFile`.
- `MCP_SYNC_KEYS` is gone. The "backup + sync key lists" mentioned in older entries now means `SCOPE_KEYS.full` only.
- PRIVACY, SECURITY and DEPLOYMENT no longer mention MCP file sync. `sw.js` cache `v33`.

**Decision:** Delete, keep data. **Why:** same rule as P50/P88/P120. **Confidence:** high.

**Files:** `project-hub.html`, `styles/project-hub.css`, `index.html`, `help-hub.html`, `README.md`, `PRIVACY.md`, `SECURITY.md`, `docs/DEPLOYMENT.md`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 153 — Home: 4 tabs → 2 (Today · Overview)~~ ✓ Done `[group: declutter]`
Lean pass #2. Today, Overview, Exec and Analytics showed overlapping counts.

- **Overview** = Exec's 3 headline cards (Projects · OKRs · Risks) → the tool cards (`buildStatusWidgets`) → Pulse.
- `buildExecView` → `buildOverviewKpis` (cards only). `buildAnalyticsView` → `buildOverviewPulse` (Pulse only).
- Dropped: Exec's Attention / Active Projects / Recent Decisions lists, Analytics' focus heatmap, tasks-per-week chart, capture breakdown and top stat row.
- A saved `dashView` of `exec` / `analytics` opens Overview.
- 56 unused `.ev-* / .an-* / .hm-*` CSS rules removed from `styles/index.css`.

**Decision:** Keep only views that don't repeat. **Why:** the lists repeated Today (overdue) and the tool cards (projects, decisions); the charts had almost no data (1 time-journal session, 5 capture items). **Revisit when:** Time Journal is used again and a heatmap is wanted. **Confidence:** med.

**Files:** `index.html`, `styles/index.css`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 154 — Canvas: one Export menu, one graph Sync~~ ✓ Done `[group: declutter]`
Lean pass #3. The board menu (⋯) had 15 items; 5 were exports and a 6th export sat in the bottom bar.

- Bottom bar **Export ▾** (`#export-menu`): PNG, slides, interactive HTML, Markdown, Obsidian Canvas, board file. Closes on Esc / outside click.
- Board menu: Duplicate, Sync, Color key, Save as template, (Rebuild system map), Paste outline, Import.
- **Sync lines with Dependency Graph** (`syncBoardWithGraph`) replaces Send + Pull. It pulls first, then sends, so drawn lines are not sent back. `pullGraphLinks()` now returns a count and no longer toasts.
- The per-line "Send to Dependency Graph" button in the line popover stays.
- `sw.js` cache `v32`.

**Decision:** One Sync, both directions. **Why:** Send and Pull were always used as a pair. It still only runs on click (P134 rule kept). **Alternative:** keep two items. **Confidence:** med.

**Verified:** 16 browser checks with real mouse timing — 6 downloads, menu on screen, Esc / outside close, sync, second sync adds nothing. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 152 — Delete 7 unreachable standalone pages~~ ✓ Done `[group: declutter]`
Lean pass #1. These pages had no sidebar entry. Their features already live as tabs elsewhere.

- Deleted: `focus-hub`, `log-hub`, `review-hub`, `retro-hub`, `assumptions-hub`, `matrix-hub`, `blocked-depth` (~4,500 lines).
- Removed from `sw.js` PRECACHE (cache `v31`) and `APP_FILE_STORAGE_KEYS`.
- Home Overview: removed the Retro widget. It opened a page with no UI.
- Cmd+K: no search over `retro-hub` / `focus-hub`. The `focus` quick action opens Journal Hub.
- Smoke: AI policy check runs on Journal Hub only.

**Kept:** all storage keys, backup/sync lists, `HubLinks` resolvers and the health-check tool list. Old links still resolve; old data still restores.

**Decision:** Delete the files, keep the data. **Why:** git keeps the code; backups keep the data. Same rule as P50/P88/P120. **Confidence:** high.

**Files:** `index.html`, `hub-search.js`, `sw.js`, `tests/smoke.js`, `README.md`, `CHANGELOG.md`, `CLAUDE.md` · **Deleted:** 7 pages above

---

### ~~Priority 151 — Canvas Hub: per-board color key~~ ✓ Done `[group: canvas-structure]`
Boards explained their colors in hand-written legend notes (Capability Map, Wardley, Digital Census), each with a different meaning. Onur: keep it easy and useful, no feature creep.

- `board.colorKey = { 'c-green': 'In place', … }`, named colors only (`cleanColorKey`, 40 chars). Stored in `canvas-v1` with the board.
- Board menu (⋯) → **Color key…**: one box per color. Enter saves, Esc cancels. Blank all → key removed.
- **Key panel** (`#color-key`, bottom-left above the toolbar): only when ≥1 color is named. Lists named colors, then the line types this board uses (relates / blocks / needs). ✎ edits, ▾ folds (session only). Hidden in Present mode.
- Click a color → its cards light up, others soften. Reuses the Tag highlight (`tagHitIds`, `keyHi`). Picking a tag turns it off, and the other way round. Cleared on board switch.
- Card color menu lists named colors by meaning; swatch tooltips show the name.
- Carried by duplicate, board file export/import (cleaned), Markdown (`## Color key`), own templates, and the export scene (PNG, slides, interactive HTML) as a strip in its own bottom margin.
- Capability Map template comes with In place / Being tested / Gap / Not started.
- `sw.js` cache `v29` → `v30`. New smoke check.

**Key decisions:**
- **Decision:** Existing legend notes are left alone. **Why:** reading meaning out of notes is guessing; the user deletes them once the key looks right. **Confidence:** high.
- **Decision:** Line types are listed automatically, only those used. **Why:** they mean the same on every board, so nothing to type. **Confidence:** high.
- **Decision:** Live cards are not in the key. **Why:** their color is fixed by kind; color carries meaning on notes and frames. **Revisit when:** someone asks for card kinds in the key. **Confidence:** med.
- **Decision:** No undo for the key. **Why:** undo is for content (P124); the key is board meta, like saved views. **Confidence:** med.

**Verified** in a real browser on the Digital Census board with real mouse timing: 28 checks (panel hidden until named, dialog focus, only named saved, rows in color order, auto line types, highlight on/off, tag clears key, menu by meaning, tooltips, fold, reload, per board, Markdown, board file round trip with hostile values, duplicate, both templates, blank removes, export strip with its own margin, PNG renders, Esc cancels, Present hides). Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 150 — Canvas Hub: paste a table as columns + hover a card's lines~~ ✓ Done `[group: canvas-structure]`
Two ideas found while building the Digital Census board by hand (59 cards placed by coordinate, ~30 crossing lines).

- **Paste a table:** Markdown table, or tab-separated cells copied from Excel.
  - Detected in `parseTable()` inside `parseOutlineText()`, before the outline parser. Mermaid still wins on its header.
  - Each header → a column layer (`TPL_COL_W`/`TPL_COL_STEP`, max 20 columns). Each non-empty cell → a card in its column.
  - Rows line up: each row is as tall as its tallest card (measured after one render). Empty cells leave a gap.
  - `<br>` in a cell → line break; `\|` → a pipe; `**bold**` kept; HTML shown as text (`markdownToHtml`).
  - Same dialog, entry points and limit (`OUTLINE_MAX`). Direction select is disabled for tables. One undo step (cards + layers).
- **Hover highlight:** mouse over a card → its lines get `hover-hl` (3px), other lines fade to 0.18, cards at the other end get `hover-peer`.
  - `pointerover` on the viewport, `pointerType === 'mouse'` only, so touch taps never leave the board faded.
  - A card with no lines changes nothing. Reapplied at the end of `renderEdges()`, so it survives drags and full re-renders.
  - Export clones strip the hover classes.
- `sw.js` cache `v28` → `v29`. New smoke check.

**Key decisions:**
- **Decision:** No lines between table cells. **Why:** a table says "same row", not "depends on"; drawing lines would invent relationships. **Revisit when:** a "connect each row left to right" option is asked for. **Confidence:** med.
- **Decision:** Hover dims other lines, never other cards. **Why:** cards carry the reading; fading them on every mouse move would flicker the board. Focus mode (F) already does the stronger version. **Confidence:** high.
- **Decision:** Mouse only. **Why:** on touch there is no "hover out", so a tap would leave the board faded until the next tap. **Confidence:** high.

**Verified** in a real browser with real mouse moves: 30 checks (Markdown and Excel tables, bold, escaped pipe, row alignment with a long wrapping cell, no overlaps, every card inside its column, one undo, outline/Mermaid still detected, HTML stays text, Ctrl+V opens as a table; hover highlight, neighbor outline, fade, 3px, clears on empty canvas, incoming lines, during drag, after re-render, no-line card, touch tap). Visual check on the real Digital Census board. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `help-hub.html`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 149 — Phones: no cut-off buttons, Graph and Machi fit~~ ✓ Done `[group: mobile]`
Group 3 of the phone review. Per-tool media queries at 640–700px.

- Graph Hub: header wraps, bottom button bar scrolls sideways, dialog has no fixed min-height. Page was 433px, now 390.
- Machi Hub: topbar wraps, subtitle hidden, stats row smaller. Page was 426px, now 390.
- Decision, Goals, Risk Hub: topbar wraps. Archive/Delete and the filter/add buttons were off-screen.
- Project Hub: the project panel was 420px wide on a 390px screen. It is now full width and its header wraps.
- `sw.js` cache `v28`. New smoke check.

**Decision:** Wrap toolbars, scroll only the Graph button bar. **Why:** the Graph bar has ~10 equal buttons, like Canvas (P147); the others have few. **Not done:** HTML5 drag-and-drop on touch (kanban, Groupings, org drag) — untested, may not work. **Confidence:** med.

**Verified** at 390px with the real reconciled data: every page measured for buttons beyond the right edge; only closed off-screen drawers remain.

**Files:** `graph-hub.html`, `town-hub.html`, `decision-hub.html`, `goals-hub.html`, `risk-hub.html`, `styles/project-hub.css`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 148 — Touch screens: hover-only buttons + 40px targets~~ ✓ Done `[group: mobile]`
Group 2 of the phone review. One shared block at the end of `theme.css`, selectors prefixed with `html` so tool CSS can't undo it.

- `(hover: none)`: 14 hover-reveal controls get `opacity:1`; Project Hub `.task-item-actions` shows (`display:flex`).
- `(pointer: coarse)`: `.btn`, tag chips, schedule view buttons, Portfolio tabs, task action buttons, menu button, Journal tabs, topbar controls are 40px min.
- `sw.js` cache `v27`. New smoke check.

**Decision:** Shared rules in `theme.css`, not per-tool edits. **Why:** 15 tools had the same pattern; one block is easy to extend. **Not done:** cut-off right-edge buttons, Graph/Machi width (Group 3). **Confidence:** med.

**Files:** `theme.css`, `sw.js`, `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 147 — Canvas Hub on phones: touch gestures + toolbar~~ ✓ Done `[group: mobile]`
A phone review (390×844, real touch events, real data) found Canvas Hub unusable: no pan, zoom, tap or menu on touch, and the bottom bar was 635px wide, so the page grew to 655px and Layout/Tags/Jump/Export were out of reach.

- **Gestures** (`touchLayer()` in `canvas-hub.html`): one finger on empty canvas = pan. Two fingers = pinch zoom + pan. Tap = select/open (the browser's own click does it). Double-tap on empty canvas = new note. Hold 550ms = the right-click menu (card or empty). Drag a *selected* card = move it. In Connect mode a drag pans.
- Card drag reuses the mouse code by sending it mouse events, so undo, snap and group drag work the same.
- `touch-action: none` on the viewport; `maximum-scale=1` so the page itself doesn't zoom.
- **Bottom bar** at ≤700px: scrolls sideways, buttons never wrap, 40px high. Help line hidden. On touch screens the board bar, card action buttons and menu rows are bigger. A one-line hint shows once per session.
- `clampIntoView()` keeps every button-anchored menu on screen.

**Decision:** Only a drag that starts on an already-selected card moves it. **Why:** one finger has to pan most of the time; moving a card by accident on every touch would be worse. **Alternative:** drag any card. Rejected. **Confidence:** med.
**Decision:** Reuse the mouse handlers by dispatching mouse events for card drag, not a second drag implementation. **Why:** undo, snap, group move and edge redraw already live there. **Confidence:** high.
**Not built:** box-select, multi-select and layer/frame dragging on touch. Layout menu actions that need a selection still work from the menu.
**Test note:** Chrome snaps a tap to the nearest card within about 24px, so a tap near a card selects it. That is normal phone behaviour.

**Verified** on your real Dependency Map at 390px with real touch events: 14 checks (fits width, bar scrolls, pan, pinch in/out, tap selects, selected card drags and undoes, tap empty clears, double-tap note, hold menus on empty and card, Tags menu on screen). New smoke check. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `sw.js` (v26), `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 146 — Canvas Hub: tag highlight + group by tag~~ ✓ Done `[group: canvas-structure]`
Onur tags projects with concepts (door, joinery, maker…) to find common topics, gaps and direction. Canvas could not show tags.

- **🏷 Tags** (bottom bar): pick tags, matching cards get an accent outline and glow. Other cards drop to 50% opacity. Nothing is hidden. Lines are never faded; a line between two matches gets thicker.
  - Tags are read live from the hubs: projects, decisions, meetings. Tasks and goals use their project's tags. Notes, tools, risks, stakeholders have none.
  - Counts in the menu are cards on this board. Several tags = any match. Session only, not saved.
  - Survives renders, board switches and PNG export.
- **Layout → By tag** (also in the Tags menu): one block per tag shared by 2+ cards, each in a frame named after the tag (`autoTag`). "No shared tag" last. One undo step. Running it again replaces its own frames.

**Decision:** Highlight, not isolate. **Why:** Onur: isolating would break connection understanding. **Alternative:** a filter that hides non-matches. Rejected. **Confidence:** high.
**Decision:** By tag gives each card to the biggest shared tag first. **Why:** assigning to the rarest tag split real topics into 10 tiny blocks on the real Dependency Map; biggest-first gave 4 blocks. **Confidence:** med.
**Decision:** Read tags at render time, store nothing on cards. **Why:** retagging in Project Hub shows on the board at once. **Confidence:** high.

**Verified** on the real 2026-10-02 reconciled backup (Dependency Map, 27 cards): 5 `cdi` cards highlight, 22 soften, 0 lines faded, no overlaps after grouping, undo restores. New smoke check. Full smoke + flows + vault-bridge green.

**Files:** `canvas-hub.html`, `sw.js` (v25), `tests/smoke.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 143 — Concept Matrix: readable column widths~~ ✓ Done `[group: project-ux]`
After P121 (projects as rows) the table stretched. Extra width went to the project column. Concept columns stayed 48px with tilted, clipped names.

- Table is `width:auto` with `table-layout:fixed`. Spare width no longer goes to the project column.
- Project column 220px. Names wrap to 2 lines before the ellipsis.
- Concept columns 90px. Names are flat, wrap on spaces, never abbreviated.
- ∑ column is sticky on the right, so it stays visible when columns scroll sideways.
- `sw.js` cache `v22` → `v23`.

**Decision:** Flat wrapped names, not tilted. **Why:** 45° text at 11px was the hard-to-read part. 90px fits two-word names on two lines. **Alternative:** wider tilted columns — rejected, still clipped long names. **Confidence:** high.

**Files:** `project-hub.html`, `styles/project-hub.css`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

### ~~Priority 141 — Project tags + "Spatial Canvas" → "Canvas Hub"~~ ✓ Done `[group: project-ux]`
User asked how to tag a project. Project Hub had no tags field.

- **Project tags:** Settings → Tags (comma separated). Stored as `proj.tags` (array) in `project-hub-v1`.
  - New `project-hub` entry in `hub-tags.js` `TAG_SOURCES`. Tags Hub, rename, merge and delete now cover projects.
  - Typed tags go through `HubTags.ensure()`, so casing matches existing tags.
  - Dependency Graph adds a dotted tag edge from each project.
  - Overview search also matches tags.
- **Rename:** the sidebar label, Help & Guide (tool card + framework lists), Machi, README, tab title and the Canvas Painter text now say "Canvas Hub". Tool id `canvas-hub` and key `canvas-v1` are unchanged.
- `sw.js` cache `v20` → `v21`.

**Decision:** Tags field in Settings only, not on the project card or the new-project dialog.
**Why:** light touch, matches how Group and Vault note are set. **Revisit when:** you want to filter the Overview by tag chips. **Confidence:** med.

**Files:** `hub-tags.js`, `project-hub.html`, `graph-hub.html`, `tags-hub.html`, `index.html`, `help-hub.html`, `town-hub.html`, `canvas-hub.html`, `machi-fun.js`, `achievements-hub.html`, `README.md`, `sw.js`, `CHANGELOG.md`, `CLAUDE.md`

---

## Machi Hub history (condensed — ported from AGENTS.md, Codex-agent work)
A second agent (Codex, reading `AGENTS.md`) built **Machi Hub** (`town-hub.html` + `machi-engine.js` + `machi-achievements.js`) across its own Priorities 79–86, which lived only in AGENTS.md until P81 consolidated docs. Condensed record of the decisions that still bind:

- **What it is:** a living pixel-city visualization of real Hub data — six lenses (Hub page activity from `hub-activity-v1`, Tool Portfolio buildings, projects, people, achievements, risk response). Buildings catch fire only on *evidence* of neglect (a real `lastUsedAt` ≥60 days old — missing history is "unknown", never "neglected"). Sidebar group: People & Network.
- **Architecture:** `machi-engine.js` is a host-agnostic canvas engine whose **canonical source is `Vibe_Coding/MachiHub`** — the copies here are stamped ("edit there, re-copy here"). `machi-achievements.js` same. Adapters/hosts own all Thinking-Hub-specific data mapping.
- **Visual experiments retired:** a Neon District tab (`machi-neon.js`) and a Fantasy Realm theme (+ asset atlas) were built, tried in real use, and deleted from this repo same-session — "our normal town seems best." The Hi-Res Town tab (`machi-hires.js`, a finer-pixel-grid sprite-detail experiment sharing only entity data with the main Town view) got the same verdict after testing — deleted along with its tab, its own switchMainView plumbing, and its dead `activeEngine()`/`activeCanvasEl()` dual-view indirection. Isolation-by-tab is the established pattern for trying Machi visual redesigns at zero risk to the real view; three-for-three retired confirms the normal Town rendering is the one worth keeping.
- **Standing direction (Onur, 2026-10-01): Machi is for fun, not insight.** "I won't open it to see usage insights … seeing it interactive with my usage data is just fun." Add playful, data-driven life; don't add stats, health scores or dashboards here.
- **`machi-milestones-v1` is deliberately ephemeral** (milestone dedupe/baseline state) — excluded from backup/sync per Codex P81C; do not add it to export key lists.

**Also ported — Codex P86 (Dependency Graph fixes, `graph-hub.html` + `hub-links.js`):** bottleneck detection got its own narrow causal-only adjacency (`_bottleneckAdjacency()`, `blocks`/`depends-on` only — intentionally narrower than Impact Analysis's, permanently); View Options panel is always-visible-collapsed at `bottom:60px;left:20px` (repositioned after it silently absorbed canvas clicks at top-left); node-drag pauses physics so drag-to-quick-link works; "+ New Link" modal has a note textarea (`HubLinks.addLink(..., {note})`); relTypes consolidated 4→3 (`leads-to` merged into `blocks`, with an idempotent `_migrateLegacyRelTypes()` in `hub-links.js` rewriting stored data on load); auto-generated edges show a read-only info panel (`showAutoEdgePanel()`) instead of doing nothing.

---

## Decision Log Convention
<!-- decision-schema v1 · canonical: esen-vault/work/playbook/Decision Schema (Canonical).md -->
Formalizes the "Record decisions, not just outcomes" rule under Workflow Conventions
above into a shared schema used across all repos. When a non-obvious choice is made
(a tradeoff, "why this over that", a convention to follow or avoid), record it — as a
"Key decisions" bullet under the backlog entry / in the Decision Hub — using:
- **Decision:** what was chosen
- **Why:** the reasoning (the cause behind the effect)
- **Alternative:** what was rejected, and why
- **Revisit when:** the condition that would reopen this *(optional)*
- **Confidence:** low / med / high

Only for decisions that are hard to reverse or likely to recur. Skip mechanical changes.
