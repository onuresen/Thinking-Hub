# Thinking Hub — Personal Productivity Suite

<div align="center">

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-green.svg)](LICENSE)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-no_framework-f7df1e)
![No Build Step](https://img.shields.io/badge/build-none-lightgrey)
![Tools](https://img.shields.io/badge/tools-21-blueviolet)
![Obsidian](https://img.shields.io/badge/Obsidian-integrated-483699)
![Local First](https://img.shields.io/badge/storage-local-3ecf8e)

*A place for today’s tasks, the people and dates you care about, and thoughts you want to come back to.*

**[Open Thinking Hub](https://onuresen.github.io/Thinking-Hub/)**

</div>

---

## What is Thinking Hub?

Start on Home. Write a thought in Capture, add a birthday in Schedule or check an application in Projects. Use Evening to look back on today and see what is coming tomorrow. Open Help for short answers and buttons that take you straight to the right place.

Works fully offline as an installable PWA. **Deliberately local-first:** application records stay in browser storage — there is no cloud database, third-party sync, account, telemetry, or analytics. Fonts, icons, and runtime libraries are self-hosted. Move data between machines with Full Backup export/import in Settings → Export & Import. Optional AI can use a reviewed Microsoft Copilot copy/open handoff with no key or an explicitly triggered direct Anthropic request, subject to deployment policy.

For managed deployments, use a published [versioned release](https://github.com/onuresen/Thinking-Hub/releases) and verify its SHA-256 checksum. The canonical source version is in [`VERSION`](VERSION), with release impact recorded in [`CHANGELOG.md`](CHANGELOG.md).

---

## Tools

The sidebar has 21 destinations. Search opens from any of them.

| Group | Where to start |
|---|---|
| Work | **Projects** keeps tasks, milestones and application history. **Schedule** brings together appointments, birthdays, religious days and leave. **Meetings** shares dated notes with Schedule. **Tools** shows which projects use each tool. |
| Think | **Learning** keeps reading highlights. Send one to **Ideas** to review before voting. **Canvas** connects sketches and live cards. **Journal** combines Daily, Weekly Review and Time Journal. **Capture** holds thoughts until you choose a destination. |
| Overview | **Graph** traces dependencies. **Machi** offers a walk through your records. **Signals** collects readings and topics to follow. **Cabinet** brings back past writing, kept postcards and projects. |
| Direction | **Decisions** records choices, open questions and assumptions. **Goals** tracks quarterly objectives and key results. **Risks** tracks potential problems, owners and review dates. |
| People | **People** keeps contacts and team roles. **Stakeholders** groups organizations and tracks what you are waiting for. |
| You & help | **Profile** shows your identity and milestones. **Tags** manages shared topics. **Help** opens everyday guides, tool descriptions, suggested workflows and optional frameworks. |

### Try a handoff

- **An application came back.** Open Projects → Applications, choose **Sent back** on the waiting item and record what needs changing. After sending it again, choose **Resubmitted** on that same item.
- **You need to follow up after a meeting.** Pick the line in Schedule. Choose a project or **Keep in Inbox**. The meeting shows **In Capture** until you promote or dismiss the capture. A promoted task keeps the link.
- **You want to keep a moment from this week.** Open Journal → Weekly Review → **A postcard from this week**. Choose **Keep in Cabinet** to save a copy.

### Built-in AI assistance

The floating AI assistant (`Ctrl+Shift+Space`) supports **capture**, **query**, and confirmation-gated **act** flows. Choose Microsoft Copilot handoff (no key) or Anthropic direct in ⚙️ Settings → Integrations.

> **AI boundary:** Microsoft Copilot handoff prepares and previews a prompt locally, then copies it and opens Microsoft 365 Copilot only after confirmation; Thinking Hub stores no Microsoft credential and submits nothing automatically. Anthropic direct remains optional: its key is plaintext browser localStorage and requests go directly to Anthropic. Current Full Backups strip the key and bulky Obsidian index. Organizations can allow only approved providers—or disable every AI surface—through `enterprise-config.js`. See [AI providers and Copilot handoff](docs/AI-PROVIDERS.md).

## Architecture

```
index.html  (shell — sidebar, home dashboard, iframe router, data/AI settings)
    │
    ▼
<iframe id="app-frame">  (one tool loaded at a time)
    │
    ▼
HubStorage  (localStorage — local-only by design)
    │
postMessage ◄────────────────────────────────────────────────────► hub-links.js
                              cross-tool linking, picker modal, badges
```

### Shared modules (load order is enforced)

| Module | Role |
|--------|------|
| `hub-storage.js` | Storage adapter — `get / set / subscribe`, quota guard |
| `hub-utils.js` | Shared escaping, focus, and record-timestamp utilities |
| `hub-tasks.js` | Project defaults, task transitions and handoffs |
| `hub-meetings.js` | Occurrence notes, previous actions and decision transfers |
| `hub-changes.js` | Check and apply selected changes against current records |
| `hub-vault-notes.js` | Review linked notes in Projects and Meetings |
| `hub-starter-data.js` | First-run sample-data seeder (shell only) |
| `hub-obsidian.js` | Obsidian vault reader — File System Access API, index notes, autocomplete |
| `hub-vault-bridge.js` | Read-only vault-to-Hub proposal engine with explicit acceptance |
| `hub-tags.js` | Central tag/topic registry and cross-tool rename support |
| `hub-links.js` | Cross-tool linking via postMessage, picker modal, badges |
| `hub-search.js` | Search across indexed records, with keyboard access from each tool |
| `hub-tutorial.js` | Shell onboarding and workflow tour |
| `hub-toast.js` | Lightweight toast notifications |
| `hub-bootstrap.js` | Init coordinator — call last in each tool |
| `enterprise-config.js` | Deployment-owned policy; can disable every AI surface and call without browser storage |
| `hub-ai.js` | Optional AI assistant — direct Anthropic Messages API client, loaded by the shell and manual AI surfaces |
| `hub-snapshots.js` | IndexedDB rolling snapshots and point-in-time restore (shell only) |

See [script load order](CLAUDE.md#script-load-order-required) for module dependencies.

---

## Key Features

### Cross-tool linking
Items across supported tools (projects, decisions, canvas nodes, meetings, risks, goals, and others) can be linked to one another. The `hub-links.js` picker adds links. Select a linked badge to open the other record.

### Search
Choose **Search**, or press Ctrl+K or ⌘K in any tool. Try a few words from a title or note. Switch to **All** to include archived items. Select a result to open it or press Escape to return to your editor.

### Obsidian vault integration
`hub-obsidian.js` uses the browser's File System Access API (`showDirectoryPicker()`) to read your vault folder directly — no backend, no Obsidian running. It indexes note titles, frontmatter, and tags for autocomplete. The optional **Vault Bridge** stays read-only: it turns vault signals into reviewable Hub proposals, and nothing changes until you explicitly accept an item. **Change files** are small JSON files of changes aimed at items by id. Apply a change file from Settings → Data → Apply changes. You review each change first.

### Scoped data export
Open **Settings → Export & Import**. If the active editor cannot save, the download stops so you can retry. See the [export guide](ai-upload-guide.md) for field details and privacy checks.

| Scope | Contents | Restorable |
|-------|----------|-----------|
| **Full Backup** | Saved sections including pending ideas and private writing. Settings omit the Anthropic key and vault index | ✓ Yes |
| **AI Context** | Preview of open projects and tasks, goals and decision titles with selected metadata. Check titles for private details before sharing | Read-only |
| **Current Tool** | Active tool's key(s) only | Read-only |

### Local-only data (a feature, not a gap)
Application records live in your browser's localStorage, with automatic daily snapshots in IndexedDB for point-in-time restore. Thinking Hub has no application backend, accounts, cloud persistence, telemetry, or analytics. Cloud sync was prototyped once and intentionally removed. Optional AI is deployment-controlled: Anthropic direct is the only automatic application API egress; Microsoft Copilot handoff previews and copies locally, then opens Copilot only after user confirmation without automatic submission.

### Optional reading

Open **Help** for the framework reference. For quick answers, try “birthday”, “day off” or “applications” in Search help.

---

## Getting Started

This project runs entirely in the browser — no build step, no install required.

Use the hosted site or serve the repository from a stable local address so every tool shares the same browser storage. Changing the host, port or browser profile opens a different workspace. Back up before moving.

```bash
npx http-server -a 127.0.0.1 -p 5500 .
# then open http://localhost:5500
```
Or with Python:
```bash
python -m http.server 5500 --bind 127.0.0.1
```

**First run**
1. Choose sample data or an empty workspace. Use the tour button to look around.
2. Create your first project in **Projects** to kick off the workflow tour (covers Schedule, Ideas, Decisions, Graph and Search).
3. Optional: pick your Obsidian vault folder via Settings → Integrations to enable note autocomplete.

<details>
<summary>Keyboard shortcuts</summary>

| Key | Action |
|-----|--------|
| `Cmd/Ctrl+K` | Open Search from any tool |
| `Escape` | Close Search and return to the previous control |

</details>

---

## Directory Structure

```
index.html              # Shell — sidebar, iframe router, onboarding
theme.css               # Global CSS token source — dark/light/ink
hub-storage.js          # Storage adapter (localStorage, quota guard)
hub-utils.js            # Shared utilities (HubUtils.esc)
hub-obsidian.js         # Obsidian vault reader (File System Access API)
hub-vault-bridge.js     # Read-only vault signal proposals
hub-tags.js             # Central tags and cross-tool rename support
hub-links.js            # Cross-tool linking (postMessage + picker modal)
hub-search.js           # Global Cmd+K search
hub-toast.js            # Toast notifications
hub-bootstrap.js        # Init coordinator
hub-ai.js               # Optional AI assistant and provider handoffs
hub-snapshots.js        # IndexedDB point-in-time snapshots
hub-data.js             # Read API for project/task/member data

project-hub.html        # Project + task tracking
schedule.html           # Calendar / timeline
meetings-hub.html       # Meeting notes + action items
capture-hub.html        # Fast capture inbox
journal-hub.html        # Daily reflection and journal
idea-swiper.html        # Rapid idea triage (swipe)
decision-hub.html       # Decisions, open questions, assumptions and calibration
canvas-hub.html         # Infinite canvas
graph-hub.html          # Task dependency graph (vis-network)
people-hub.html         # People directory and follow-ups
town-hub.html           # Machi living pixel city
signals-hub.html        # Readings, brief and followed signals
cabinet-hub.html        # Past writing, projects, topics and postcards
goals-hub.html          # OKR / quarterly goals
learning-hub.html       # Reading & learning log
stakeholder-hub.html    # Stakeholder power/interest grid
risk-hub.html           # Risk register
achievements-hub.html   # Profile (identity) + milestones & achievements
tags-hub.html           # Topic registry
tool-portfolio.html     # Tool/vendor directory (Technology Radar)
help-hub.html           # Help, framework reference, workflow guides
```

---

## Design Principles

- Serve the static files together. Each tool runs in an iframe and shares local records through `HubStorage`.
- Use `theme.css` tokens for the dark, light and ink themes.
- Route navigation and highlights through the shell. Register delayed saves with `HubStorage.onFlush` so navigation and exports can wait for the editor.

## Enterprise-readiness foundation

- **Local-first and serverless** — no Thinking Hub backend, accounts, cloud persistence, telemetry, or analytics.
- **Offline-capable PWA** — the shell, tools, and pinned runtime libraries are precached for offline use.
- **Self-hosted runtime** — fonts and vis-network are stored locally; optional Anthropic AI uses a small direct API client rather than a runtime SDK/CDN.
- **Deployment policy** — `enterprise-config.js` can allow only Microsoft Copilot handoff, only Anthropic direct, both, or no AI. Disabled providers fail before clipboard or network activity.
- **Content Security Policy** — all application pages restrict scripts, styles, fonts, images, frames, workers, forms, and connections to the documented boundary.
- **Automated safeguards** — GitHub Actions runs auto-discovered page smoke tests, service-worker coverage checks, and interaction flows on every pull request and push to `main`.
- **Data recovery** — full export/import, a read-only backup verifier, storage quota warnings, and IndexedDB point-in-time snapshots.
- **Secret-aware exports** — current Full Backups strip the Anthropic API key and bulky Obsidian index.
- **Accessibility baseline** — keyboard focus trapping, semantic modal/navigation attributes, and global reduced-motion support.

The current external-service boundary and architectural decisions are documented in [`CLAUDE.md`](CLAUDE.md). Published releases are immutable, checksummed snapshots; administrators can pin a reviewed version instead of following `main`.

### Security and deployment documents

- [Security policy and vulnerability reporting](SECURITY.md)
- [Privacy and network-egress statement](PRIVACY.md)
- [Enterprise deployment and administration guide](docs/DEPLOYMENT.md)
- [AI providers and Microsoft Copilot handoff](docs/AI-PROVIDERS.md)
- [Release, verification, and rollback process](docs/RELEASING.md)
- [Version history and security-relevant changes](CHANGELOG.md)
- [Third-party notices](THIRD-PARTY-NOTICES) and [CycloneDX SBOM](sbom.cdx.json)
- [Accessibility statement](docs/ACCESSIBILITY.md)
- [Security contact (`/.well-known/security.txt`, RFC 9116)](.well-known/security.txt)

---

## Contributing

Issues, ideas, and PRs are welcome.

- Keep tool files self-contained — no new shared dependencies without updating `hub-bootstrap.js` and the script load order in all HTML files.
- Use CSS variables from `theme.css` only — never hardcode hex values.
- Add new localStorage keys to the `EXPORT_KEY_LABELS` and `SCOPE_KEYS` maps in `index.html` so they appear in the export system.
- Update `CLAUDE.md` if you add a new tool, storage key, or architectural decision.

For AI-assisted development, see [`CLAUDE.md`](CLAUDE.md) for project conventions, file map, and script load order.

---

## License

Thinking Hub is licensed under the [Apache License 2.0](LICENSE). Third-party components and fonts remain under their own permissive licenses; see [THIRD-PARTY-NOTICES](THIRD-PARTY-NOTICES).

More public projects: [Onur Esen's builder portfolio](https://onuresen.github.io/).
