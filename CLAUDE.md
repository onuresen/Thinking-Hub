# Thinking Hub — Claude Context

Short on purpose. Full priority history (P1–P157, every decision and verification note): `docs/HISTORY.md`. Grep it when you need the "why" behind old code.

## Work on `main`

- Commit and push straight to `main`. No session branches, no pull requests.
- This also holds for cloud sessions and worktrees that start on another branch. Push them with `git push origin HEAD:main`.
- Before each push, run `git pull --rebase origin main`. If it conflicts, keep both sides' work. Never force-push.
- Use a branch only when Onur asks for one. If a change looks risky, say so before you start.
- A push to `main` updates the live site. Run `node smoke.js`, `node flows.js` and `node vault-bridge.js` in `tests/` first.

## What this is
Multi-tool personal productivity web app for one user. **No build step, no Node.js.** Pure HTML/CSS/JS loaded directly in the browser. `index.html` (shell) loads each tool in `<iframe id="app-frame">`; tools share state through `HubStorage` (localStorage).

## ⛔ Standing decision: NO cloud sync (P84)
The app holds **confidential work data**. No Supabase, Firebase or any server persistence, telemetry, or feature that sends user data to a server. Supabase was built once and deliberately removed. Fonts and libraries are self-hosted. Optional AI is deployment-controlled: Anthropic direct is the only automatic API egress; Copilot handoff only previews/copies locally and opens a browser tab after confirmation. Durability is local: Full Backup export/import + IndexedDB snapshots (`hub-snapshots.js`).

## File map
Sidebar tools (21; sidebar order and groups set in P203: Work, Think, Overview, Direction, People, You & help; must match `APPS` in `index.html` and `HUB_PAGES` in `town-hub.html` — smoke-tested):

| File | Role |
|------|------|
| `project-hub.html` | Projects + tasks with searchable context. Application reminders are separate from approval steps. Attention states: Active, Maintaining, Resting, Incubating, Complete (P188). Attention view and project-level Schedule goal lines use reflection without overdue state (P190). Constellation + Project Weather derive a non-ranking living map from existing activity and relationships (P192); stable Project Creatures grow from that same history without care mechanics (P195). A project's panel shows the next step of its Signals plan and any ready draft, with **Add as task** (P246). Views: Overview (Cards show the Next line, P165; or Compact tiles with Jump to, P182), Constellation, Attention, Groupings, All Tasks, Applications (Board by whose turn it is, or Timeline: one route per application, open and finished, with dated stops and days between them, P238; the deadline is the task due date, so Schedule shows it; stamp passport of finished tasks and reusable lessons, P236), Milestones, Goals, Concept Matrix. Kanban, One-Pager, linked vault note review |
| `schedule.html` | Calendar (yearly observances via HubUtils.scheduleOccurrences, dated religious list preview, month / hourly week grid with drag-resize, ‹ › moves either) + Timeline: open projects with milestones, tasks, meetings and Schedule's own items, plus a "No project" group (P184). Toggleable Commitments, Personal, Observances, Goal lines and Focus windows keep one calendar without mixing meanings (P188). Project goal lines are reflection points and never overdue (P190). Meetings carry their time and project color; the panel edits dated notes, shows previous follow-ups and sends lines to Projects or Decisions. Empty slots can create meetings (P222) |
| `meetings-hub.html` | Meetings: list grouped by date or project (P184), notes left and decisions + actions right, type templates, attendee roles, weekly series, .ics import (project guess, P164), linked vault note review |
| `capture-hub.html` | Brain-dump inbox with routing to other tools. Also the PWA share target |
| `journal-hub.html` | Tabs: Daily Log (`log-hub-v1`), Weekly Review (`review-hub-v1`), Time Journal (`focus-hub-v1`). Tiny Rituals are optional one-click local-day gestures stored on the day's log entry, with no streak or completion semantics (P194) |
| `graph-hub.html` | Graph: dependency graph (vis-network): critical path, reasoning/impact trace, shortest path, suggested links, tag nodes |
| `people-hub.html` | Personal contacts and team roster, org tree, load matrix, "Me View". Birthday dates live in Schedule only, linked by personId. Home previews seven days of observances and waiting or returned applications. |
| `stakeholder-hub.html` | Organizations roster (default) + Power/Interest grid |
| `tool-portfolio.html` | Tool directory: radar ring, Freshness × Mastery matrix, own icon upload. Insights tab links tools to active projects, Signals readings and Learning; it never changes status, ring or mastery (P200) |
| `town-hub.html` | Machi — pixel city from hub data. Fun, not insight (see below) |
| `learning-hub.html` | Title or link and key insight first. Reading & learning log. Optional abridged-copy link and reading-progress file import (forward only); highlights may carry a chapter `ref` (P199) |
| `cabinet-hub.html` | Cabinet, four rooms (P191–P196, P201–P202, P216): Then & now includes a discovery drawer for past writing and Learning highlights. Then & now (past Journal entries, Decisions and saved notes that name an active project or a recent Signals name, each with its reason; empty when nothing links), Done (completed projects, milestones), Paused (on hold, planning, no change for 45 days), Topics (project names, tags, tools and Signals names in your writing: new / steady / fading; themes from your own writing, never project words). `cabinet-v1` items have no room but are kept |
| `idea-swiper.html` | Swipe triage of ideas. Learning highlights wait separately until a vote (P231) |
| `canvas-hub.html` | Canvas — boards, live cards with per-draw source indexes, frames, layers, color key. See "Canvas" below |
| `decision-hub.html` | Choice, reason and alternatives with autosave. Decision log + Assumptions tab (`assumptions-hub-v1`) + Calibration |
| `goals-hub.html` | OKRs by quarter |
| `risk-hub.html` | Risk register + heat map |
| `signals-hub.html` | Signals (P175–P177, P183, P189, P239): Today, **Projects** (plans and new ideas from `projects.json`), **Radar** (partners, communities, events, people from `radar.json`; events as a month calendar, **Add to Schedule** makes a linked Commitment with `sourceTool: 'signals-hub'`, P240; partners and people link to Stakeholders, P241), Library, Brief from morning readings and news, and **Mine**. Plan steps can become Projects tasks (source key `signals-step:<plan>/<step>`); a linked step follows its task (P241), and the task in Projects opens its step (**From Signals**, P245). A taken new idea can become an Incubating project with its first test as a task (source key `signals-idea:<id>`, P243). Steps can show a weak-point badge for an open bet and a ready draft with Copy (P244). Status picks on Projects and Radar go into `choices` in `hub-state.json`; the morning run applies them. A banner shows when the data is stale (no reading for 8 days; full readings come on Mondays, P242). Today preserves the canonical reading's World, My projects and New ideas groups behind compact doors without copying engine tools. Natural comments steer later readings; **Take forward** is the explicit Prove boundary. Reads the month files of the mailbox (`readings-YYYY-MM.json`, `news-YYYY-MM.json`; old folders too). Writes comments, choices and active signals to `hub-state.json` in the mailbox. No server, no fetch |
| `achievements-hub.html` | Profile (identity) + achievements |
| `tags-hub.html` | Central tag registry: rename, merge, delete everywhere |
| `help-hub.html` | Help: everyday guides, tool cards, optional frameworks and workflows. The shell supplies tool labels and handles guide destinations. |

Shared modules and other files:

| File | Role |
|------|------|
| `index.html` | Shell: sidebar, home (Today · Overview), iframe router, Settings in 3 tabs (P173): Export & Import (default) · Integrations (AI, Obsidian/Vault Bridge) · Snapshots & Reset, Cmd+K |
| `theme.css` | **Only** global CSS — every tool uses its tokens. Dark + light + ink themes |
| `hub-storage.js` | Loads first. `set` reports write success. Use `editor` and `onFlush` for delayed saves and navigation. |
| `hub-meetings.js` | Shared occurrence notes, previous follow-ups and Decision transfers in Schedule and Meetings. Schedule remembers the view for two hours in tab-local session storage (`schedule-position-v1`). |
| `hub-tasks.js` | Shared task scope, legacy readers, source links, destination picker and storage writes. `HubTasks.plans`: Signals plan step status, next step and draft, used by Signals and Projects (P246). See [everyday use roadmap](docs/ROADMAP.md). |
| `hub-utils.js` | `esc`, `trapFocus`, timestamp helpers (P90), local-day helpers (P126), Journal memories and postcard rendering, AI visibility pref (P109) |
| `hub-data.js` | Read API for `project-hub-v1` (`getProjects`, `getProjectsSorted` for grouped lists only) |
| `hub-links.js` | Cross-tool links, per-render `countsFor(tool)`, recent project suggestions, tab bookmarks, picker, `resolveItems(tool)`, `suggestLinks`, canvas placements |
| `hub-tags.js` | Tag registry + `TAG_SOURCES` (every tool with `tags`) + `attachTagInput` chip input |
| `hub-search.js` | Cmd+K text and archive search, excerpts, source navigation + quick actions (`task:`, `capture:`, `decide:`, `focus`) |
| `hub-obsidian.js` | Vault index for note autocomplete |
| `hub-vault-bridge.js` | Vault Bridge (P104, P186): persisted vault handle, read-only `Now.md` current direction, unrecorded-day scan, decision-block parser, propose/accept queue, applied change-file record (`changeSets`) |
| `hub-changes.js` | Change files (P163): status + apply of a pass on top of live data. No DOM; the review modal is in `index.html`. Opened only from Settings → Data → Apply changes (P169) |
| `hub-vault-notes.js` | Linked-note review dialog (P138) for Projects + Meetings |
| `hub-snapshots.js` | Daily IndexedDB snapshots of all localStorage + restore |
| `hub-starter-data.js` | First-run sample data |
| `hub-tutorial.js`, `hub-toast.js`, `hub-bootstrap.js` | Tour, toasts, init (call last) |
| `enterprise-config.js` + `hub-ai.js` | Immutable AI policy + provider-neutral AI (Anthropic direct, Copilot handoff) |
| `machi-engine.js`, `machi-achievements.js` | ⚠ STAMPED COPIES from `Vibe_Coding/MachiHub` — edit there. Local `setDecorator()` (P140) and `hostDrawn` (P161) not yet upstream |
| `machi-fun.js` | Thinking-Hub-only Machi life: a landmark per Hub page (`LANDMARKS` → `meta.look`), tool trees, police box/hospital/festival, seasonal festivals, pigeons, Journal Line train. Street drawing lives here |
| `machi-iso.js` | Thinking-Hub-only Machi bird's-eye view (P160). Same methods as `MachiHub.Town`. On trial next to Street; one gets retired |
| `sw.js` | Service worker, stale-while-revalidate. ⚠ New app files go in `PRECACHE`; bump `CACHE` for bigger changes |
| `styles/` | `fonts.css` + extracted CSS for index, project-hub, idea-swiper, schedule, meetings-hub |
| `vendor/` | `vis-network.min.js` 9.1.9 + OFL font subsets |
| `tests/` | Dev-only Node + Playwright: `smoke.js` (every page, CSP, egress, PRECACHE, shell), `flows.js`, `vault-bridge.js`. Run `npm test` in `tests/`; CI runs all three |
| `VERSION`, `CHANGELOG.md`, `docs/RELEASING.md`, `.github/workflows/release.yml` | Release contract (tag = `v` + `VERSION`) |
| `SECURITY.md`, `PRIVACY.md`, `docs/DEPLOYMENT.md`, `docs/AI-PROVIDERS.md`, `docs/ACCESSIBILITY.md`, `THIRD-PARTY-NOTICES`, `sbom.cdx.json`, `.well-known/security.txt` | Reviewer package |
| `favicon.svg`, `icons/`, `manifest.json`, `scripts/render-icons.js` | App identity + PWA |

Deleted tools (code in git history, data handling in `docs/HISTORY.md`): KMQT Board, Scrum Board, War Room, Reflection Board, Argument Hub, Frameworks, Blocked Depth, standalone Daily Log / Weekly Review / Time Journal / Retro / Assumptions / Priority Matrix pages, Priority Matrix view, Local MCP Sync.

## Script load order (required)
`hub-storage.js` → `hub-utils.js` → `hub-tasks.js` (task handoffs and views) → `hub-meetings.js` (Schedule and Meetings) → `hub-starter-data.js` (index.html only) → `hub-obsidian.js` → `hub-vault-bridge.js` (index.html, project-hub, meetings-hub) → `hub-changes.js` (index.html only) → `hub-vault-notes.js` (project-hub, meetings-hub) → `hub-tags.js` (tools with tag inputs + `tags-hub.html`) → `hub-links.js` → `hub-search.js` → `hub-toast.js` → `hub-bootstrap.js` → `enterprise-config.js` → `hub-ai.js` (last two on index.html + tools with a manual AI feature)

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
Backed up (`SCOPE_KEYS.full` in `index.html`): `project-hub-v1`, `goals-hub-v1`, `decision-hub-v1`, `review-hub-v1`, `risk-hub-v1`, `meetings-hub-v1`, `assumptions-hub-v1`, `schedule-v1`, `learning-hub-v1`, `matrix-hub-v1` (no UI since P155, data kept), `stakeholder-hub-v1`, `focus-hub-v1`, `log-hub-v1`, `canvas-v1`, `ideaswipe_history_v6`, `ideaswipe_pending_v1`, `hub-links-v1`, `hub-activity-v1`, `hub-settings-v1` (API key stripped on export), `tool-portfolio-v1`, `hub-tags-v1`, `capture-hub-v1`, `people-hub-v1`, `hub-vault-bridge-v1` (its `seen` map dedupes imports and `changeSets` records applied change files, so it must be backed up), `signals-hub-v1` (Signals readings, news, comments, choices and Mine signals; the morning run reads this state too), `cabinet-v1` (curious fragments, optional source links and user-confirmed mythology motifs).

Not backed up (ephemeral UI state): `hub-session-v1`, `th-theme`, `tutorial-seen-v1`, `quick-tour-seen-v1`, `hub-resurface-v1`, `hub-last-backup-v1`, `hub-briefing-v1`, `ai-drawer-pos-v1`, `machi-milestones-v1`.

Retired (P157, `RETIRED_KEYS`): `kmqt_current_v2`, `argument-hub-v1`, `reflection-hub-v1`, `hub-warroom-v1`, `scrum-hub-v1`, `retro-hub-v1`, `rb-*`. Dropped from the browser once after a `retired-keys` snapshot; skipped on import.

Adding a key: add it to `SCOPE_KEYS.full` and `EXPORT_KEY_LABELS`. `tests/flows.js` round-trips every full-backup key.

## Runtime dependencies
| Component | Used in | Source |
|-----|---------|---------|
| DM Sans, Fraunces, JetBrains Mono, Syne | All pages via `styles/fonts.css` | Self-hosted WOFF2 + OFL in `vendor/fonts/` |
| vis-network 9.1.9 | graph-hub.html | `vendor/vis-network.min.js` |
| Anthropic Messages API | Manual AI features | Direct fetch in `hub-ai.js`, no SDK |
| Microsoft 365 Copilot | Manual AI features | Preview → clipboard → open tab. No API |

## What NOT to do
- **Do not add cloud sync or any server-side persistence** — standing P84 decision (confidential work data); see the ⛔ section at the top
- Do not add new color hex values — extend `theme.css` tokens instead
- Do not use `var(--font-m)` — it doesn't exist, use `var(--font-mono)`
- Do not use `color-mix()` without a fallback property above it
- Do not break `hub-storage.js` load order
- Do not hardcode colors in JS-injected CSS strings
- Do not load runtime libraries or fonts from a CDN; keep the P93 zero-egress boundary. Favicon fetches are allowed only in Tool Portfolio, Stakeholders and Canvas (P101–P112; smoke-tested)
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


## 📅 Local day (P126)
"Today" is the **local** day. Use `HubUtils.todayLocal()` / `localYmd(date)` / `isoToLocalDay(iso)`. Never `toISOString().slice(0,10)` — in Tokyo that is yesterday until 09:00. Compare local days with local days on both sides.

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
- **Keep docs in sync.** Each shipped item gets a short entry at the top of `docs/HISTORY.md` (Priority number, what, key decisions, files). Update this file only when a rule, the file map or the key list changes.
- **Record decisions, not just outcomes.** When a completed item involves a non-obvious choice (a tradeoff, a "why this approach over the alternative", a convention that future work should follow or avoid), add a **"Key decisions"** bullet list under that backlog entry — one line per decision, framed as *what was chosen* + *why* (not just what changed). Skip this for purely mechanical changes (typo fixes, simple wiring) where the "why" is self-evident. This is what lets future sessions reuse reasoning instead of re-litigating it.
- **Search for existing bindings before adding shortcuts.** Grep for the key combo across all HTML files to avoid collisions.
- **Always edit the main project files, never the worktree copies.** Worktrees live at `.claude/worktrees/*/` — these are isolated git branches for sandboxed work and changes there do NOT affect the real app. Always confirm you are editing `C:\Users\onure\Documents\GitHub\Thinking-Hub\*.html` (or equivalent), not a path containing `.claude/worktrees/`.

---


## Audit follow-up

P230–234 implemented. P235 refreshes the README, export guide and changelog. See `docs/HISTORY.md` for export safeguards, handoffs, meeting receipts, decision ratings, search navigation and everyday guides. Keep Help links keyed by tool ID.

## Key decisions that still bind
- **Build for the solo user.** Ask "would one person open this weekly?" Team-cadence tools (War Room, Scrum) were built and deleted. Board-shaped "thinking boards" (KMQT, Reflection) never stuck.
- **Lean (P152–P157, Onur 2026-10-06):** keep code and flows lean. Prefer removing a surface over adding one. Keep the AI layer and Journal/Schedule hubs for now.
- **Delete the code, keep the data** for one release, then retire the keys with a snapshot (P157 pattern).
- **Propose, never auto-import** anything parsed from vault prose (P104, P138).
- **Current direction has one owner (P186).** `Now.md` owns the chosen item and next actions. Home reads it through the local Vault Bridge and never writes a second priority list.
- **Proof status returns through the same owner (P187).** Home may show the current row's proof status, but it never advances or replaces the row itself.
- **Passes arrive as change files (P163).** Never hand Onur a full backup to import for a pass; Import Backup replaces everything and is for restore. Build files with esen-vault `scripts/hub_changes.py`. They live in the private repo `esen-inbox`; Onur applies them by hand (Settings → Data → Apply changes). No Home card, no folder scan (P169). Status logic lives in `hub-changes.js` and that script; change both together.
- **Tool names are plain nouns (P184).** "Hub" is the app's name only: Projects, Meetings, Capture, Journal, People, Stakeholders, Machi, Learning, Canvas, Decisions, Goals, Signals, Help, Tools, Ideas, Risks, Graph (P203). Names that already say what the tool is stay (Schedule, Profile, Tags). Only labels changed: file names, tool ids (`project-hub`…) and storage keys keep `-hub`, because links and backups use them. A new tool gets a plain noun.
- **UI text says what a feature does, not Onur's routine (P170).** No repo, branch or service names, no "for X" purpose labels. His workflow belongs in the vault, not the app.
- **Feedback loop:** Onur's corrections live in esen-vault `meta/Feedback-Loop.md` § Register, each with a strength (Rule / Default / One-off / Signal). Follow Rules; apply Defaults quietly and break them when they don't fit. A choice for one project is not a preference. Add an entry when he corrects you.
- **Missing timestamp = unknown age, never stale** (P90).
- **One CSP for every page** (P93). Favicon egress only in the three opted-in pages. `frame-src` is `'self'` only (P175 removed the P174 Signals frame); smoke-tested.
- **Rejected, don't re-propose:** Stakeholders inside Projects; People → Profile; multi-device folder sync (P84).
- **Parked:** Workspaces (Model A, in-browser switcher). Do not start until Onur asks.
- **Parked:** Signals for other users (2026-12-04). Readings come only from Onur's own morning run; no in-hub reading maker until a real second user appears.
- **Test UI with real mouse timing** (`mouse.down` → 80 ms → `mouse.up`), not `page.click()`. Six Canvas Connect bugs hid behind synthetic clicks (P113–P124).

## Canvas (most-edited file)
- `canvas-v1 = { boards: [{ id, name, nodes, edges, lanes, views, colorKey, panX, panY, zoom, shelved? }], activeBoardId, templates, snapToGrid, dimParked }`. Shelved boards (P165) sit in a "Shelved" optgroup. `db` is a live reference to the active board.
- Node kinds: note, rd, frame, and live cards (`LINKED` table: project, goal, tool, task, decision, risk, meeting, stakeholder) with `link: {tool, id, label}`. Status is read fresh at render; only the link is stored.
- Edges: `{from, to, relType: relates|blocks|depends-on, label}`. Frames are nodes. Layers (`lanes`) are visual guides, never containers.
- Menus: right-click via `gateMenu()`; popovers close on capture-phase `mousedown`. Every content change is one undo step (`pushHistory`).
- Bottom bar: Undo/Redo, Zoom, Reset, Connect, Layout ▾, Tags, Jump ▾, Export ▾. Board menu (⋯): Duplicate, Sync with graph, Color key, Template, Paste outline/table, Import.
- PNG export uses SVG `foreignObject` (`buildExportScene`). No fallback since html2canvas was removed (P156).
- Imported board files are untrusted: note HTML is cleaned with an allowlist.

## Machi
Built by a Codex agent (history in `docs/HISTORY.md`). **For fun, not insight** (Onur, 2026-10-01): add playful, data-driven life; no stats or dashboards. Buildings burn only on evidence of neglect (real `lastUsedAt` ≥ 60 days). `machi-milestones-v1` stays out of backups.
Take a walk (P229) uses seven shared stops and leaves activity statistics unchanged. Two views behind a tab (P160): Street (`machi-engine.js` + `machi-fun.js`) and Bird's-eye (`machi-iso.js`). New Machi features go in both until Onur retires one. The tab choice lives in `machi-milestones-v1.view`. Places carry `meta.look`; each view draws its own version of a look. The shared festival ground appears for recent project completions, today's Schedule observances except memorials, or today's Tiny Rituals (P194). Both views use MachiFun.festivalArt for seasonal colors and occasion signs.

## Decision Log Convention
<!-- decision-schema v1 · canonical: esen-vault/work/playbook/Decision Schema (Canonical).md -->
Formalizes the "Record decisions, not just outcomes" rule under Workflow Conventions
above into a shared schema used across all repos. When a non-obvious choice is made
(a tradeoff, "why this over that", a convention to follow or avoid), record it — as a
"Key decisions" bullet under the backlog entry / in Decisions — using:
- **Decision:** what was chosen
- **Why:** the reasoning (the cause behind the effect)
- **Alternative:** what was rejected, and why
- **Revisit when:** the condition that would reopen this *(optional)*
- **Confidence:** low / med / high

Only for decisions that are hard to reverse or likely to recur. Skip mechanical changes.

